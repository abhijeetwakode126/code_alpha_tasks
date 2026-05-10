import CryptoJS from 'crypto-js';

/**
 * Client-side AES-256 encryption using the same key as the server.
 *
 * Used for encrypting chat messages before emitting via socket,
 * and decrypting messages received from the REST API.
 *
 * The VITE_ENCRYPTION_KEY must match the server's ENCRYPTION_KEY
 * environment variable exactly.
 */
const KEY = import.meta.env.VITE_ENCRYPTION_KEY || 'fallback-dev-key-32-chars-min!!!';

/**
 * encrypt — converts plain text to AES-256 ciphertext (base64 string).
 */
export const encrypt = (plaintext) => {
  if (!plaintext) return plaintext;
  return CryptoJS.AES.encrypt(String(plaintext), KEY).toString();
};

/**
 * decrypt — converts AES-256 ciphertext back to plain text.
 * Returns the original ciphertext if decryption fails (e.g. system messages).
 */
export const decrypt = (ciphertext) => {
  if (!ciphertext) return ciphertext;
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch {
    return ciphertext;
  }
};