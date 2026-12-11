import type { FileKind } from "@backend/catalog/types";

export const IDB_NAME = "getthisshitdone-local";
export const IDB_VERSION = 3;

export type StoreName =
  | "kv"
  | "favorites"
  | "recents"
  | "projects"
  | "files"
  | "pdfSessions"
  | "pdfBlobs";

export interface FavoriteRecord {
  toolId: string;
  addedAt: number;
}

export interface RecentToolRecord {
  toolId: string;
  usedAt: number;
  count: number;
}

export interface RecentFileRecord {
  id: string;
  name: string;
  size: number;
  type: string;
  kind: FileKind;
  format: string;
  toolId: string;
  openedAt: number;
  thumb?: string;
  blob?: Blob;
}

const STORE_CONFIG: Record<StoreName, string | undefined> = {
  kv: undefined,
  favorites: "toolId",
  recents: "toolId",
  projects: "id",
  files: "id",
  pdfSessions: "id",
  pdfBlobs: "id",
};

class MemoryStore {
  private readonly maps = new Map<StoreName, Map<string, unknown>>();

  private bucket(store: StoreName): Map<string, unknown> {
    let map = this.maps.get(store);
    if (!map) {
      map = new Map<string, unknown>();
      this.maps.set(store, map);
    }
    return map;
  }

  get<T>(store: StoreName, key: string): T | undefined {
    return this.bucket(store).get(key) as T | undefined;
  }

  put<T>(store: StoreName, value: T, key?: string): void {
    const keyPath = STORE_CONFIG[store];
    const resolvedKey =
      key ?? (keyPath ? String((value as Record<string, unknown>)[keyPath]) : "");
    if (resolvedKey) {
      this.bucket(store).set(resolvedKey, value);
    }
  }

  del(store: StoreName, key: string): void {
    this.bucket(store).delete(key);
  }

  getAll<T>(store: StoreName): T[] {
    return Array.from(this.bucket(store).values()) as T[];
  }

  clear(store: StoreName): void {
    this.bucket(store).clear();
  }
}

const memoryFallback = new MemoryStore();
let dbPromise: Promise<IDBDatabase | null> | null = null;
let usingMemory = false;

export function isUsingMemoryStore(): boolean {
  return usingMemory;
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") {
    usingMemory = true;
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const request = indexedDB.open(IDB_NAME, IDB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        for (const [name, keyPath] of Object.entries(STORE_CONFIG) as [
          StoreName,
          string | undefined,
        ][]) {
          if (!db.objectStoreNames.contains(name)) {
            db.createObjectStore(name, keyPath ? { keyPath } : undefined);
          }
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };
      request.onerror = () => {
        usingMemory = true;
        resolve(null);
      };
      request.onblocked = () => {
        dbPromise = null;
        resolve(null);
      };
    } catch {
      usingMemory = true;
      resolve(null);
    }
  });

  return dbPromise;
}

function runTx<T>(
  store: StoreName,
  mode: IDBTransactionMode,
  executor: (objectStore: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openDatabase().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        if (!db) {
          reject(new Error("IDB unavailable"));
          return;
        }
        try {
          const tx = db.transaction(store, mode);
          const os = tx.objectStore(store);
          const req = executor(os);
          let settled = false;
          if (mode === "readwrite") {
            let result!: T;
            req.onsuccess = () => {
              result = req.result;
            };
            tx.oncomplete = () => {
              if (!settled) {
                settled = true;
                resolve(result);
              }
            };
            tx.onabort = () => {
              if (!settled) {
                settled = true;
                reject(tx.error ?? new Error("IDB transaction aborted"));
              }
            };
            tx.onerror = () => {
              if (!settled) {
                settled = true;
                reject(tx.error ?? new Error("IDB transaction error"));
              }
            };
          } else {
            req.onsuccess = () => resolve(req.result);
          }
          req.onerror = () => {
            if (!settled) {
              settled = true;
              reject(req.error ?? new Error("IDB request error"));
            }
          };
        } catch (err) {
          reject(err);
        }
      })
  );
}

export async function idbGet<T>(store: StoreName, key: string): Promise<T | undefined> {
  if (usingMemory) return memoryFallback.get<T>(store, key);
  try {
    const db = await openDatabase();
    if (!db) return memoryFallback.get<T>(store, key);
    return await runTx<T | undefined>(store, "readonly", (os) => os.get(key));
  } catch {
    usingMemory = true;
    return memoryFallback.get<T>(store, key);
  }
}

export async function idbPut<T>(
  store: StoreName,
  value: T,
  key?: string
): Promise<void> {
  if (usingMemory) {
    memoryFallback.put(store, value, key);
    return;
  }
  try {
    const db = await openDatabase();
    if (!db) {
      memoryFallback.put(store, value, key);
      return;
    }
    await runTx(store, "readwrite", (os) =>
      key !== undefined ? os.put(value, key) : os.put(value)
    );
  } catch {
    usingMemory = true;
    memoryFallback.put(store, value, key);
  }
}

export async function idbDelete(store: StoreName, key: string): Promise<void> {
  if (usingMemory) {
    memoryFallback.del(store, key);
    return;
  }
  try {
    const db = await openDatabase();
    if (!db) {
      memoryFallback.del(store, key);
      return;
    }
    await runTx(store, "readwrite", (os) => os.delete(key));
  } catch {
    usingMemory = true;
    memoryFallback.del(store, key);
  }
}

export async function idbGetAll<T>(store: StoreName): Promise<T[]> {
  if (usingMemory) return memoryFallback.getAll<T>(store);
  try {
    const db = await openDatabase();
    if (!db) return memoryFallback.getAll<T>(store);
    return await runTx<T[]>(store, "readonly", (os) => os.getAll());
  } catch {
    usingMemory = true;
    return memoryFallback.getAll<T>(store);
  }
}

export async function idbClear(store: StoreName): Promise<void> {
  if (usingMemory) {
    memoryFallback.clear(store);
    return;
  }
  try {
    const db = await openDatabase();
    if (!db) {
      memoryFallback.clear(store);
      return;
    }
    await runTx(store, "readwrite", (os) => os.clear());
  } catch {
    usingMemory = true;
    memoryFallback.clear(store);
  }
}

export async function clearAllStores(): Promise<void> {
  for (const store of Object.keys(STORE_CONFIG) as StoreName[]) {
    await idbClear(store);
  }
}

export async function getStorageSummary(): Promise<{
  favoritesCount: number;
  recentToolsCount: number;
  recentFilesCount: number;
  totalFileBytes: number;
  usingMemory: boolean;
}> {
  const [favorites, recents, files, pdfBlobs] = await Promise.all([
    idbGetAll<FavoriteRecord>("favorites"),
    idbGetAll<RecentToolRecord>("recents"),
    idbGetAll<RecentFileRecord>("files"),
    idbGetAll<{ id: string; blob?: Blob }>("pdfBlobs"),
  ]);
  const totalFileBytes =
    files.reduce((sum, item) => sum + (item.blob ? item.blob.size : 0), 0) +
    pdfBlobs.reduce((sum, item) => sum + (item.blob ? item.blob.size : 0), 0);
  return {
    favoritesCount: favorites.length,
    recentToolsCount: recents.length,
    recentFilesCount: files.length,
    totalFileBytes,
    usingMemory,
  };
}

export function resetIdbForTests(): void {
  dbPromise = null;
  usingMemory = false;
  for (const store of Object.keys(STORE_CONFIG) as StoreName[]) {
    memoryFallback.clear(store);
  }
}
