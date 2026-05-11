export type EncryptionMethod = 'rsa' | 'aes' | 'caesar';

export interface RSAKeyPair {
  publicKey: string;
  privateKey: string;
}

export interface Message {
  id: string;
  timestamp: Date;
  original: string;
  encrypted: string;
  decrypted: string;
  method: EncryptionMethod;
  direction: 'sent' | 'received';
  verified: boolean;
  keysUsed: string;
}

export interface DeviceState {
  name: string;
  messages: Message[];
  inputText: string;
  selectedMethod: EncryptionMethod;
  aesKey: string;
  caesarShift: number;
  rsaKeys: RSAKeyPair | null;
}

export interface TransmissionPacket {
  id: string;
  encryptedData: string;
  method: EncryptionMethod;
  from: 'A' | 'B';
  timestamp: Date;
}
