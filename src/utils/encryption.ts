import CryptoJS from 'crypto-js';
import JSEncrypt from 'jsencrypt';
import type { EncryptionMethod, RSAKeyPair } from '../types';

// ========== RSA Encryption ==========
export function generateRSAKeyPair(): RSAKeyPair {
  const crypt = new JSEncrypt({ default_key_size: '1024' });
  crypt.getKey();
  return {
    publicKey: crypt.getPublicKey() || '',
    privateKey: crypt.getPrivateKey() || '',
  };
}

export function rsaEncrypt(plaintext: string, publicKeyPem: string): string {
  const crypt = new JSEncrypt();
  crypt.setPublicKey(publicKeyPem);
  const encrypted = crypt.encrypt(plaintext);
  return encrypted || 'ENCRYPTION_FAILED';
}

export function rsaDecrypt(ciphertext: string, privateKeyPem: string): string {
  const crypt = new JSEncrypt();
  crypt.setPrivateKey(privateKeyPem);
  const decrypted = crypt.decrypt(ciphertext);
  return decrypted || 'DECRYPTION_FAILED';
}

// ========== AES Encryption ==========
export function aesEncrypt(plaintext: string, key: string): string {
  if (!key) return 'NO_KEY_PROVIDED';
  const paddedKey = CryptoJS.SHA256(key).toString();
  const iv = CryptoJS.lib.WordArray.random(16);
  const encrypted = CryptoJS.AES.encrypt(plaintext, CryptoJS.enc.Hex.parse(paddedKey), {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return iv.toString(CryptoJS.enc.Base64) + ':' + encrypted.toString();
}

export function aesDecrypt(ciphertext: string, key: string): string {
  if (!key) return 'NO_KEY_PROVIDED';
  try {
    const paddedKey = CryptoJS.SHA256(key).toString();
    const parts = ciphertext.split(':');
    if (parts.length < 2) return 'INVALID_CIPHERTEXT';
    const iv = CryptoJS.enc.Base64.parse(parts[0]);
    const encryptedText = parts.slice(1).join(':');
    const decrypted = CryptoJS.AES.decrypt(encryptedText, CryptoJS.enc.Hex.parse(paddedKey), {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    const result = decrypted.toString(CryptoJS.enc.Utf8);
    return result || 'DECRYPTION_FAILED';
  } catch {
    return 'DECRYPTION_FAILED';
  }
}

// ========== Caesar Cipher ==========
export function caesarEncrypt(plaintext: string, shift: number): string {
  return plaintext
    .split('')
    .map((char) => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        return String.fromCharCode(((code - 65 + shift) % 26) + 65);
      }
      if (code >= 97 && code <= 122) {
        return String.fromCharCode(((code - 97 + shift) % 26) + 97);
      }
      if (code >= 48 && code <= 57) {
        return String.fromCharCode(((code - 48 + shift) % 10) + 48);
      }
      return char;
    })
    .join('');
}

export function caesarDecrypt(ciphertext: string, shift: number): string {
  return caesarEncrypt(ciphertext, 26 - (shift % 26));
}

// ========== Unified Encrypt/Decrypt ==========
export function encryptMessage(
  plaintext: string,
  method: EncryptionMethod,
  options: {
    aesKey?: string;
    caesarShift?: number;
    rsaPublicKey?: string;
  }
): string {
  switch (method) {
    case 'rsa':
      return rsaEncrypt(plaintext, options.rsaPublicKey || '');
    case 'aes':
      return aesEncrypt(plaintext, options.aesKey || '');
    case 'caesar':
      return caesarEncrypt(plaintext, options.caesarShift || 3);
    default:
      return plaintext;
  }
}

export function decryptMessage(
  ciphertext: string,
  method: EncryptionMethod,
  options: {
    aesKey?: string;
    caesarShift?: number;
    rsaPrivateKey?: string;
  }
): string {
  switch (method) {
    case 'rsa':
      return rsaDecrypt(ciphertext, options.rsaPrivateKey || '');
    case 'aes':
      return aesDecrypt(ciphertext, options.aesKey || '');
    case 'caesar':
      return caesarDecrypt(ciphertext, options.caesarShift || 3);
    default:
      return ciphertext;
  }
}

// ========== Hash for integrity ==========
export function computeHash(data: string): string {
  return CryptoJS.SHA256(data).toString();
}

// ========== Method labels ==========
export const METHOD_LABELS: Record<EncryptionMethod, string> = {
  rsa: 'RSA-1024 (Asymmetric)',
  aes: 'AES-256-CBC (Symmetric)',
  caesar: 'Caesar Cipher (Shift)',
};

export const METHOD_DESCRIPTIONS: Record<EncryptionMethod, string> = {
  rsa: 'Uses public/private key pairs. Encrypt with public key, decrypt with private key.',
  aes: 'Uses a shared secret key for both encryption and decryption.',
  caesar: 'Shifts each character by a fixed number of positions.',
};
