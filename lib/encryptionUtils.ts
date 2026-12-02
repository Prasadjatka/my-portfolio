const SECRET_KEY = "social_mvp_simple_key"; // A simple fixed key for MVP local obfuscation

export function encryptData(data: any): string {
  try {
    // 1. Stringify and URL-encode to ensure ASCII characters (for emojis etc.)
    const text = encodeURIComponent(JSON.stringify(data));
    let result = '';
    // 2. XOR with secret key
    for (let i = 0; i < text.length; i++) {
        // bitwise XOR 
      result += String.fromCharCode(text.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length));
    }
    // 3. Base64 encode
    return btoa(result);
  } catch (err) {
    console.error("Encryption error:", err);
    return "";
  }
}

export function decryptData(cipherText: string | null): any {
  if (!cipherText) return null;
  
  try {
    // 1. Base64 decode
    const decoded = atob(cipherText);
    let result = '';
    // 2. XOR back
    for (let i = 0; i < decoded.length; i++) {
      result += String.fromCharCode(decoded.charCodeAt(i) ^ SECRET_KEY.charCodeAt(i % SECRET_KEY.length));
    }
    // 3. Decode URI component and parse JSON
    return JSON.parse(decodeURIComponent(result));
  } catch (err) {
    // Fallback for previously unencrypted JSON data
    try {
      return JSON.parse(cipherText);
    } catch (e) {
      return cipherText;
    }
  }
}
