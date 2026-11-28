// Saves whole songs on the device (IndexedDB) so they play without internet.
const DB_NAME = "sawtlb-offline";
const STORE = "tracks";

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function runTransaction(mode, action) {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE, mode);
      const request = action(transaction.objectStore(STORE));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}

export const listSavedTracks = () => runTransaction("readonly", (store) => store.getAll());
export const deleteSavedTrack = (id) => runTransaction("readwrite", (store) => store.delete(id));
export const clearSavedTracks = () => runTransaction("readwrite", (store) => store.clear());

export async function downloadTrack(id, url, quality, onProgress) {
  // "no-store" skips the browser's own cache, which may hold a copy from normal
  // playback that the browser refuses to hand to a download.
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Download failed (${response.status})`);

  const type = response.headers.get("content-type") || "audio/mpeg";
  if (type.startsWith("text/")) throw new Error("The link did not return an audio file");

  let blob;
  const total = Number(response.headers.get("content-length")) || 0;
  if (response.body && total) {
    const reader = response.body.getReader();
    const chunks = [];
    let received = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
      onProgress(Math.min(99, Math.round((received / total) * 100)));
    }
    blob = new Blob(chunks, { type });
  } else {
    blob = await response.blob();
  }
  if (!blob.size) throw new Error("The downloaded file is empty");

  const record = { id, blob, size: blob.size, quality, savedAt: Date.now() };
  await runTransaction("readwrite", (store) => store.put(record));
  // Ask the browser not to delete saved songs when space runs low.
  navigator.storage?.persist?.().catch(() => {});
  return record;
}

export function formatSize(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
