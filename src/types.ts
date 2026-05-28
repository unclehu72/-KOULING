/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface EncryptedMessage {
  id: string;              // Client-generated unique UUID
  senderId: string;        // Client session fingerprint (anonymous hash stored in localStorage)
  payload: string;         // E2E encrypted ciphertext (JSON string containing text, files, type, etc., encrypted in AES-GCM or customized cipher)
  iv: string;              // Initialization vector for AES-GCM or encryption configuration details
  timestamp: number;       // Server-assigned timestamp
  burnAfterRead: boolean;  // Mark if it should burn after reading
  burnDelay?: number;      // Countdown timer in seconds (0 = burn immediately, e.g., 10 = burn 10 seconds after viewing)
  burnTriggeredAt?: number;// When the countdown started (for synchronizing timer across devices)
  expiresAt?: number;      // Hard expiration timestamp for server pruning
}

export interface DecoyConfig {
  code: string;            // The trigger passcode
  type: 'todo' | 'notes' | 'calculator'; // What to show
  notes: Array<{ id: string; title: string; content: string; date: string }>;
  todos: Array<{ id: string; text: string; completed: boolean }>;
}

export interface ShareNote {
  encryptedContent: string;
  iv: string;
  lastUpdated: number;
  updatedBy: string;
}

export interface SpaceRoomState {
  spaceId: string;         // Cryptographic derivation from secret code (SHA-256 of code)
  messages: EncryptedMessage[];
  sharedNote?: ShareNote;
  status: 'active' | 'wiped';
  userCount: number;       // Rough presence estimation
}

// Client decrypted representations
export interface DecryptedMessage {
  id: string;
  senderId: string;
  text?: string;
  imageUrl?: string;       // Decrypted base64 image data
  fileName?: string;       // Decrypted secure attached file name
  fileData?: string;       // Decrypted file download URI or base64
  timestamp: number;
  isSelf: boolean;
  burnAfterRead: boolean;
  burnDelay?: number;
  burnTriggeredAt?: number;
  isTriggered: boolean;
}
