import imageCompression from 'browser-image-compression'
import { supabase } from './supabase'

export const MAX_FILE_SIZE = 60 * 1024 // 60KB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export async function compressImage(file: File): Promise<File> {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Only JPG, PNG or WEBP images are allowed.')
  }

  // If it's already small enough, just return it (but convert to webp if not already)
  if (file.size <= MAX_FILE_SIZE && file.type === 'image/webp') {
    return file
  }

  const options = {
    maxSizeMB: MAX_FILE_SIZE / 1024 / 1024,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    fileType: 'image/webp' as const,
  }

  try {
    const compressedFile = await imageCompression(file, options)
    if (compressedFile.size > MAX_FILE_SIZE) {
      // If still too large, try more aggressive compression
      const aggressiveOptions = {
        ...options,
        maxSizeMB: (MAX_FILE_SIZE * 0.8) / 1024 / 1024,
        initialQuality: 0.7
      }
      return await imageCompression(file, aggressiveOptions)
    }
    return compressedFile
  } catch (error) {
    console.error('Image compression failed:', error)
    throw error
  }
}

export function getMessageType(file: File): 'image' | 'video' | 'audio' | 'file' {
  if (file.type.startsWith('image/')) return 'image'
  if (file.type.startsWith('video/')) return 'video'
  if (file.type.startsWith('audio/')) return 'audio'
  return 'file'
}

export async function deleteMediaFromBucket(ids: string[]) {
console.log("🗑️ [deleteMediaFromBucket] Called with IDs:", ids);

try {
console.log("🌐 Sending request to Edge Function...");
const res = await fetch(
  "https://vlidhkbbajiqttzttpbe.supabase.co/functions/v1/delete-messages",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZsaWRoa2JiYWppcXR0enR0cGJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEyOTQ3MTAsImV4cCI6MjA4Njg3MDcxMH0.mAclZERMtxtO4rb4aSdN9LmibyD6FK34uyCsG4OLT64",
    },
    body: JSON.stringify({ ids }),
  }
);

console.log("📡 Response status:", res.status);

if (!res.ok) {
  const errText = await res.text();
  console.error("❌ Edge Function Error Response:", errText);
  throw new Error(errText);
}

const data = await res.json();
console.log("✅ Edge Function Success Response:", data);

return data;

} catch (error) {
console.error("🔥 deleteMediaFromBucket FAILED:", error);
throw error;
} finally {
console.log("🏁 deleteMediaFromBucket finished");
}
};
