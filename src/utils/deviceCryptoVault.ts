/**
 * Strictly on-device End-to-End Encryption (E2EE) Vault using Web Crypto AES-256-GCM.
 *
 * Security guarantees:
 * - Uses a non-extractable 256-bit AES-GCM CryptoKey stored in a dedicated IndexedDB keystore.
 * - Zero plaintext patient data (titles, diagnoses, medicines, transcripts, cycle logs, reminders)
 *   is ever written to localStorage, sessionStorage, or unencrypted IndexedDB columns.
 * - Every record uses a fresh 96-bit CSPRNG IV and authenticated additional data (AAD).
 */

const KEYSTORE_DB = 'vaidyavani_e2ee_keystore_v1';
const KEYSTORE_STORE = 'device_keys';
const PRIMARY_KEY_ID = 'primary_aes256_gcm_v1';

const VAULT_DB = 'vaidyavani_e2ee_vault_v1';
const VAULT_DB_VERSION = 1;
export const VAULT_STORE_RECORDS = 'records';
export const VAULT_STORE_KV = 'kv_secrets';
export const VAULT_STORE_TTS = 'tts_audio';

const LEGACY_DB_NAME = 'vaidyavani_offline_db';
const PURGE_MARKER_KEY = 'vaidyavani_e2ee_clean_v3';
const LEGACY_PURGE_MARKER_KEYS = ['vaidyavani_e2ee_clean_v1', 'vaidyavani_e2ee_clean_v2'];
const EXCLUDED_KV_CACHE_KEYS = [
  'encrypted_medication_reminders_v1',
  'encrypted_womens_cycle_logs_v1',
  'encrypted_recovery_checkins_v1',
  'encrypted_pending_recovery_sync_v1',
];

export interface EncryptedEnvelope {
  v: 1;
  ivB64: string;
  ctB64: string;
  aad: string;
}

export interface EncryptedRecordRow {
  id: string;
  type: string;
  createdAt: string;
  envelope: EncryptedEnvelope;
}

export interface EncryptedKvRow {
  key: string;
  updatedAt: number;
  envelope: EncryptedEnvelope;
}

export interface EncryptedTtsRow {
  cacheKey: string;
  updatedAt: number;
  envelope: EncryptedEnvelope;
}

let inMemoryDeviceKeyPromise: Promise<CryptoKey | null> | null = null;
let purgePromise: Promise<void> | null = null;

export function isDeviceEncryptionSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.crypto !== 'undefined' &&
    typeof window.crypto.subtle !== 'undefined' &&
    typeof window.indexedDB !== 'undefined'
  );
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function deleteIndexedDb(name: string): Promise<void> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.deleteDatabase(name);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    } catch {
      resolve();
    }
  });
}

function openKeystoreDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(KEYSTORE_DB, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(KEYSTORE_STORE)) {
          db.createObjectStore(KEYSTORE_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function openVaultDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(VAULT_DB, VAULT_DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(VAULT_STORE_RECORDS)) {
          const store = db.createObjectStore(VAULT_STORE_RECORDS, { keyPath: 'id' });
          store.createIndex('type', 'type', { unique: false });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
        if (!db.objectStoreNames.contains(VAULT_STORE_KV)) {
          db.createObjectStore(VAULT_STORE_KV, { keyPath: 'key' });
        }
        if (!db.objectStoreNames.contains(VAULT_STORE_TTS)) {
          const audioStore = db.createObjectStore(VAULT_STORE_TTS, { keyPath: 'cacheKey' });
          audioStore.createIndex('updatedAt', 'updatedAt', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function getOrCreateDeviceKey(): Promise<CryptoKey | null> {
  if (!isDeviceEncryptionSupported()) return null;
  if (inMemoryDeviceKeyPromise) return inMemoryDeviceKeyPromise;

  inMemoryDeviceKeyPromise = (async () => {
    const db = await openKeystoreDb();
    if (!db) return null;

    const existing = await new Promise<CryptoKey | null>((resolve) => {
      try {
        const tx = db.transaction(KEYSTORE_STORE, 'readonly');
        const req = tx.objectStore(KEYSTORE_STORE).get(PRIMARY_KEY_ID);
        req.onsuccess = () => {
          const row = req.result as { id: string; key: CryptoKey } | undefined;
          resolve(row?.key ?? null);
        };
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });

    if (existing) {
      db.close();
      return existing;
    }

    // Generate a non-extractable 256-bit AES-GCM key bound strictly to this device origin
    const generated = await window.crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );

    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(KEYSTORE_STORE, 'readwrite');
        tx.objectStore(KEYSTORE_STORE).put({ id: PRIMARY_KEY_ID, key: generated });
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
    db.close();
    return generated;
  })();

  return inMemoryDeviceKeyPromise;
}

export async function encryptVaultData<T>(payload: T, aad: string): Promise<EncryptedEnvelope> {
  const key = await getOrCreateDeviceKey();
  if (!key) {
    throw new Error('On-device encryption is unavailable in this browser context.');
  }

  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  const aadBytes = new TextEncoder().encode(aad);

  const cipherBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: toArrayBuffer(iv),
      additionalData: toArrayBuffer(aadBytes),
    },
    key,
    toArrayBuffer(encoded)
  );

  return {
    v: 1,
    ivB64: bytesToBase64(iv),
    ctB64: bytesToBase64(new Uint8Array(cipherBuffer)),
    aad,
  };
}

export async function decryptVaultData<T>(
  envelope: EncryptedEnvelope | undefined | null,
  expectedAadPrefix?: string
): Promise<T | null> {
  if (!envelope || envelope.v !== 1 || !envelope.ivB64 || !envelope.ctB64) {
    return null;
  }
  if (expectedAadPrefix && !envelope.aad.startsWith(expectedAadPrefix)) {
    return null;
  }
  const key = await getOrCreateDeviceKey();
  if (!key) return null;

  try {
    const iv = base64ToBytes(envelope.ivB64);
    const ct = base64ToBytes(envelope.ctB64);
    const aadBytes = new TextEncoder().encode(envelope.aad);
    const plainBuffer = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: toArrayBuffer(iv),
        additionalData: toArrayBuffer(aadBytes),
      },
      key,
      toArrayBuffer(ct)
    );
    const json = new TextDecoder().decode(plainBuffer);
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

export async function putEncryptedRecord<T>(
  id: string,
  type: string,
  createdAt: string,
  payload: T
): Promise<void> {
  await purgeLegacyPrototypeStateOnce();
  const envelope = await encryptVaultData(payload, `record:${type}:${id}`);
  const db = await openVaultDb();
  if (!db) {
    throw new Error('Encrypted device storage unavailable.');
  }
  const row: EncryptedRecordRow = { id, type, createdAt, envelope };
  await new Promise<void>((resolve, reject) => {
    try {
      const tx = db.transaction(VAULT_STORE_RECORDS, 'readwrite');
      tx.objectStore(VAULT_STORE_RECORDS).put(row);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(new Error('Failed to write encrypted record to device storage.'));
      };
    } catch (err) {
      db.close();
      reject(err instanceof Error ? err : new Error('Failed to write encrypted record.'));
    }
  });
}

export async function listDecryptedRecords<T>(type?: string): Promise<T[]> {
  await purgeLegacyPrototypeStateOnce();
  const db = await openVaultDb();
  if (!db) return [];

  const rows = await new Promise<EncryptedRecordRow[]>((resolve) => {
    try {
      const tx = db.transaction(VAULT_STORE_RECORDS, 'readonly');
      const req = tx.objectStore(VAULT_STORE_RECORDS).getAll();
      req.onsuccess = () => resolve((req.result || []) as EncryptedRecordRow[]);
      req.onerror = () => resolve([]);
    } catch {
      resolve([]);
    }
  });
  db.close();

  const filtered = type ? rows.filter((r) => r.type === type) : rows;
  filtered.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const decrypted: Array<T | null> = await Promise.all(
    filtered.map((row) =>
      decryptVaultData<T>(row.envelope, `record:${row.type}:${row.id}`)
    )
  );
  return decrypted.filter((item): item is T => item !== null);
}

export async function deleteEncryptedRecord(id: string): Promise<void> {
  const db = await openVaultDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(VAULT_STORE_RECORDS, 'readwrite');
      tx.objectStore(VAULT_STORE_RECORDS).delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function getEncryptedRecordCount(): Promise<number> {
  await purgeLegacyPrototypeStateOnce();
  const db = await openVaultDb();
  if (!db) return 0;
  return new Promise<number>((resolve) => {
    try {
      const tx = db.transaction(VAULT_STORE_RECORDS, 'readonly');
      const req = tx.objectStore(VAULT_STORE_RECORDS).count();
      req.onsuccess = () => {
        db.close();
        resolve(req.result || 0);
      };
      req.onerror = () => {
        db.close();
        resolve(0);
      };
    } catch {
      db.close();
      resolve(0);
    }
  });
}



export async function putEncryptedTts(
  cacheKey: string,
  dataUrl: string,
  maxEntries = 45
): Promise<void> {
  if (!dataUrl || dataUrl.length > 900_000) return;
  await purgeLegacyPrototypeStateOnce();
  const envelope = await encryptVaultData({ dataUrl }, `tts:${cacheKey}`);
  const db = await openVaultDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(VAULT_STORE_TTS, 'readwrite');
      const store = tx.objectStore(VAULT_STORE_TTS);
      const row: EncryptedTtsRow = { cacheKey, updatedAt: Date.now(), envelope };
      store.put(row);

      const countReq = store.count();
      countReq.onsuccess = () => {
        if (countReq.result > maxEntries) {
          const cursorReq = store.index('updatedAt').openCursor();
          cursorReq.onsuccess = () => {
            const cursor = cursorReq.result;
            if (cursor) cursor.delete();
          };
        }
      };

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function getEncryptedTts(cacheKey: string): Promise<string | null> {
  await purgeLegacyPrototypeStateOnce();
  const db = await openVaultDb();
  if (!db) return null;
  const row = await new Promise<EncryptedTtsRow | undefined>((resolve) => {
    try {
      const tx = db.transaction(VAULT_STORE_TTS, 'readonly');
      const req = tx.objectStore(VAULT_STORE_TTS).get(cacheKey);
      req.onsuccess = () => resolve(req.result as EncryptedTtsRow | undefined);
      req.onerror = () => resolve(undefined);
    } catch {
      resolve(undefined);
    }
  });
  db.close();
  if (!row) return null;
  const parsed = await decryptVaultData<{ dataUrl?: string }>(row.envelope, `tts:${cacheKey}`);
  return parsed?.dataUrl ?? null;
}

const LEGACY_LOCAL_STORAGE_KEYS = [
  'vaidyavani_saved_records_index_v1',
  'vaidyavani_recovery_checkins_v1',
  'vaidyavani_pending_recovery_sync_v1',
  'vaidyavani_medication_reminders_v1',
  'vaidyavani_womens_cycle_logs_v1',
  'vaidyavani_user_whatsapp',
];

function clearLegacyLocalAndSessionStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    for (const k of LEGACY_LOCAL_STORAGE_KEYS) {
      window.localStorage.removeItem(k);
    }
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (!key) continue;
      if (
        key.startsWith('vaidyavani_womens_pack_') ||
        key.startsWith('vaidyavani_saved_') ||
        key.startsWith('vv_')
      ) {
        keysToRemove.push(key);
      }
    }
    for (const k of keysToRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage access errors
  }

  try {
    window.sessionStorage.clear();
  } catch {
    // Ignore sessionStorage errors
  }
}

async function clearStaleVaultAndExcludedCaches(): Promise<void> {
  const db = await openVaultDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(
        [VAULT_STORE_TTS, VAULT_STORE_KV, VAULT_STORE_RECORDS],
        'readwrite'
      );
      tx.objectStore(VAULT_STORE_TTS).clear();

      const kvStore = tx.objectStore(VAULT_STORE_KV);
      for (const excludedKey of EXCLUDED_KV_CACHE_KEYS) {
        kvStore.delete(excludedKey);
      }

      const recStore = tx.objectStore(VAULT_STORE_RECORDS);
      const cursorReq = recStore.openCursor();
      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (!cursor) return;
        const row = cursor.value as EncryptedRecordRow | undefined;
        if (row && row.type !== 'symptom') {
          cursor.delete();
        }
        cursor.continue();
      };

      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export function purgeLegacyPrototypeStateOnce(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  try {
    if (window.localStorage.getItem(PURGE_MARKER_KEY) === 'done') {
      return Promise.resolve();
    }
  } catch {
    // Proceed with purge
  }

  if (purgePromise) return purgePromise;

  purgePromise = (async () => {
    clearLegacyLocalAndSessionStorage();
    await deleteIndexedDb(LEGACY_DB_NAME);
    await clearStaleVaultAndExcludedCaches();

    if ('caches' in window) {
      try {
        const names = await window.caches.keys();
        await Promise.all(
          names
            .filter((n) => !n.includes('e2ee'))
            .map((n) => window.caches.delete(n))
        );
      } catch {
        // Ignore cache storage errors
      }
    }

    try {
      for (const oldMarker of LEGACY_PURGE_MARKER_KEYS) {
        window.localStorage.removeItem(oldMarker);
      }
      window.localStorage.setItem(PURGE_MARKER_KEY, 'done');
    } catch {
      // Ignore storage errors
    }
  })();

  return purgePromise;
}

export async function purgeAllEncryptedVaultData(): Promise<void> {
  inMemoryDeviceKeyPromise = null;
  clearLegacyLocalAndSessionStorage();
  await deleteIndexedDb(LEGACY_DB_NAME);
  await deleteIndexedDb(VAULT_DB);
  await deleteIndexedDb(KEYSTORE_DB);
}
