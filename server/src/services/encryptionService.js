const CryptoJS = require('crypto-js');

const KEY = process.env.ENCRYPTION_KEY || 'fallback-dev-key-32-chars-min!!!';

/**
 * Encrypts a plain text string using AES-256.
 * Returns a base64 ciphertext string.
 */
const encrypt = (plaintext) => {
  if (!plaintext) return plaintext;
  return CryptoJS.AES.encrypt(String(plaintext), KEY).toString();
};

/**
 * Decrypts an AES-256 ciphertext string.
 * Returns the original plain text, or the input if decryption fails.
 */
const decrypt = (ciphertext) => {
  if (!ciphertext) return ciphertext;
  try {
    const bytes = CryptoJS.AES.decrypt(ciphertext, KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch {
    // Return as-is if it was never encrypted (e.g. system messages)
    return ciphertext;
  }
};

module.exports = { encrypt, decrypt };