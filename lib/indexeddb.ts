import { openDB } from "idb";

// MESSAGE STORE
const DB_NAME = "chat-cache";
const DB_VERSION = 4; // incremented: removed sender_id, added isMine + senderName
const STORE_NAME = "messages";
const SETTINGS_STORE = "settings";

let dbPromise: ReturnType<typeof openDB> | null = null;

export const initDB = async () => {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion, newVersion, transaction) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
          store.createIndex("conversation_id", "conversation_id");
          store.createIndex("created_at", "created_at");
        }
        if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
          db.createObjectStore(SETTINGS_STORE, { keyPath: "key" });
        }
      },
    });
  }
  return dbPromise;
};

import { encryptData, decryptData } from "./encryptionUtils";

const encryptMessage = (msg: Message): Message => {
  return {
    ...msg,
    content: msg.content ? encryptData(msg.content) : msg.content,
    media_url: msg.media_url ? encryptData(msg.media_url) : msg.media_url,
  };
};

const decryptMessage = (msg: Message): Message => {
  return {
    ...msg,
    content: msg.content ? decryptData(msg.content) : msg.content,
    media_url: msg.media_url ? decryptData(msg.media_url) : msg.media_url,
  };
};

// ------------------------
// MESSAGE FUNCTIONS (unchanged)
// ------------------------
export const getMessagesByConversation = async (conversationId: string) => {
  const db = await initDB();
  const messages = await db.getAllFromIndex(STORE_NAME, "conversation_id", conversationId);
  return messages
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .map(decryptMessage);
};

export const getMessagesByConversationPaginated = async (
  conversationId: string,
  offset = 0,
  limit = 15,
  newestFirst = true // NEW param
) => {
  const db = await initDB();
  let messages = await db.getAllFromIndex(STORE_NAME, "conversation_id", conversationId);

  // Sort messages
  messages = messages.sort((a, b) => {
    const timeA = new Date(a.created_at || 0).getTime();
    const timeB = new Date(b.created_at || 0).getTime();
    
    const validA = !Number.isNaN(timeA);
    const validB = !Number.isNaN(timeB);
    
    if (validA && validB) {
      if (timeA !== timeB) {
        return newestFirst ? timeB - timeA : timeA - timeB;
      }
    } else if (validA) {
      return newestFirst ? 1 : -1;
    } else if (validB) {
      return newestFirst ? -1 : 1;
    }
    
    // Stable sort fallback if timestamps are identical or both invalid
    return newestFirst ? b.id.localeCompare(a.id) : a.id.localeCompare(b.id);
  });

  return messages.slice(offset, offset + limit).map(decryptMessage);
};

export const saveMessages = async (messages: Message[]) => {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  for (const msg of messages) tx.store.put(encryptMessage(msg));
  await tx.done;
};

export const saveMessage = async (message: Message) => {
  const db = await initDB();
  await db.put(STORE_NAME, encryptMessage(message));
};

export const deleteMessage = async (messageId: string) => {
  const db = await initDB();
  await db.delete(STORE_NAME, messageId);
};

export const deleteMessagesByConversation = async (conversationId: string) => {
  const db = await initDB();
  const tx = db.transaction(STORE_NAME, "readwrite");
  const index = tx.store.index("conversation_id");
  const keys = await index.getAllKeys(IDBKeyRange.only(conversationId));
  for (const key of keys) {
    await tx.store.delete(key);
  }
  await tx.done;
};

export const getPendingMessages = async (conversationId: string) => {
  const db = await initDB();
  const all = await db.getAllFromIndex(STORE_NAME, "conversation_id", conversationId);
  return all.filter((m) => m.status === "sending").map(decryptMessage);
};

export const updateMessageStatus = async (id: string, status: "sending" | "sent" | "failed", serverCreatedAt?: string) => {
  const db = await initDB();
  const msg = await db.get(STORE_NAME, id);
  if (!msg) return;
  msg.status = status;
  if (serverCreatedAt) {
    msg.created_at = serverCreatedAt;
  }
  await db.put(STORE_NAME, encryptMessage(msg));
};

export interface Message {
  id: string;
  conversation_id: string;
  /** True if this message was sent by the current user */
  isMine: boolean;
  /** Display name of sender — only set for GROUP messages where isMine is false */
  senderName?: string;
  content: string;
  created_at: string;
  status?: "sending" | "sent" | "delivered" | "seen" | "failed";
  message_type?: 'text' | 'image' | 'video' | 'audio' | 'file';
  media_url?: string;
}

// ------------------------
// SETTINGS FUNCTIONS
// ------------------------
export const getSetting = async <T = any>(key: string): Promise<T | null> => {
  const db = await initDB();
  const value = await db.get(SETTINGS_STORE, key);
  return value ? value.value : null;
};

export const setSetting = async (key: string, value: any) => {
  const db = await initDB();
  await db.put(SETTINGS_STORE, { key, value });
};

export const getAllSettings = async (): Promise<Record<string, any>> => {
  const db = await initDB();
  const all = await db.getAll(SETTINGS_STORE);
  const result: Record<string, any> = {};
  all.forEach((item) => (result[item.key] = item.value));
  return result;
};

export const deleteIdb = async () => {
  const db = await openDB(DB_NAME, DB_VERSION);

  // Clears only the messages store (keeps settings intact)
  await db.clear(STORE_NAME);

  db.close();
};