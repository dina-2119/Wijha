const DB_NAME = "wijha-memories";
const STORE = "photos";
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function write(run: (s: IDBObjectStore) => void): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite"); run(tx.objectStore(STORE));
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
export const savePhoto = (id: string, blob: Blob) => write((s) => s.put(blob, id));
export const deletePhoto = (id: string) => write((s) => s.delete(id));
export const clearPhotos = () => write((s) => s.clear());
export async function getPhoto(id: string): Promise<Blob | null> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE, "readonly").objectStore(STORE).get(id);
    request.onsuccess = () => { db.close(); resolve(request.result instanceof Blob ? request.result : null); };
    request.onerror = () => { db.close(); reject(request.error); };
  });
}
