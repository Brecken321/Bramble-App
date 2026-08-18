/* ============================================================================
   CLIENT-SIDE PERSISTENCE
   ----------------------------------------------------------------------------
   v1 keeps everything on the device: IndexedDB for the main save blob, with a
   localStorage fallback for private-mode browsers where IDB is unavailable.

   ┌─ FUTURE BACKEND SEAM ────────────────────────────────────────────────────┐
   │ This module is the ONLY place the app touches storage. To add real        │
   │ accounts and cross-device sync in v2:                                     │
   │                                                                           │
   │   1. Keep `load()` / `save()` as the local cache (offline-first).         │
   │   2. Add `pull(userId)` / `push(userId, state)` hitting your API.         │
   │   3. On sign-in: pull remote, merge against local by `updatedAt` per      │
   │      slice, write the merged result back through `save()`.                │
   │   4. Debounce `push` on the same trigger `save()` already uses.           │
   │                                                                           │
   │ The saved shape is versioned (`SAVE_VERSION`) and migrated on load, so    │
   │ server-side records can share the same migration ladder.                  │
   └───────────────────────────────────────────────────────────────────────────┘
   ========================================================================== */

const DB_NAME = 'bramble';
const STORE_NAME = 'state';
const KEY = 'save';
const LS_KEY = 'bramble:save';

/**
 * 1 — initial release
 * 2 — lessons split into parts (`LessonRecord.partsDone`), `introducedWords`
 */
export const SAVE_VERSION = 2;

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      // Safari private mode can hang here rather than erroring.
      setTimeout(() => resolve(null), 2000);
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export async function loadRaw<T>(): Promise<T | null> {
  const db = await openDb();

  if (db) {
    try {
      const value = await new Promise<unknown>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(KEY);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      if (value !== undefined && value !== null) return value as T;
    } catch {
      /* fall through to localStorage */
    }
  }

  try {
    const raw = localStorage.getItem(LS_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function saveRaw(value: unknown): Promise<void> {
  const db = await openDb();

  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(value, KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return;
    } catch {
      /* fall through */
    }
  }

  try {
    localStorage.setItem(LS_KEY, JSON.stringify(value));
  } catch {
    // Quota exceeded or storage disabled — the session still works, it just
    // won't survive a reload. Not worth interrupting the learner over.
    console.warn('[Bramble] Progress could not be saved to this browser.');
  }
}

export async function clearSave(): Promise<void> {
  const db = await openDb();
  if (db) {
    try {
      await new Promise<void>((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).delete(KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch {
      /* ignore */
    }
  }
  try {
    localStorage.removeItem(LS_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * Debounced writer. Progress changes on nearly every exercise, and we don't
 * want an IDB transaction per keystroke.
 */
export function createDebouncedSaver(delay = 400) {
  let timer: number | undefined;
  let pending: unknown = null;

  const flush = () => {
    if (pending !== null) {
      void saveRaw(pending);
      pending = null;
    }
  };

  if (typeof window !== 'undefined') {
    // Don't lose the last few seconds of progress if the tab is closed.
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') flush();
    });
    window.addEventListener('pagehide', flush);
  }

  return (value: unknown) => {
    pending = value;
    window.clearTimeout(timer);
    timer = window.setTimeout(flush, delay);
  };
}
