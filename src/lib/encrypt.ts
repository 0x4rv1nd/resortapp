const ENCRYPTION_KEY = process.env.NEXT_PUBLIC_ENCRYPTION_KEY || 'default-dev-key';

function xorEncrypt(text: string, key: string): string {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  }
  return result;
}

export function encryptData(data: object): string {
  const jsonStr = JSON.stringify(data);
  const encrypted = xorEncrypt(jsonStr, ENCRYPTION_KEY);
  return btoa(encrypted);
}

export function decryptData(encrypted: string): object | null {
  try {
    const decrypted = atob(encrypted);
    const jsonStr = xorEncrypt(decrypted, ENCRYPTION_KEY);
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error('Decryption failed:', e);
    return null;
  }
}