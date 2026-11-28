// "My Music": audio files the listener adds from their own device. They are
// stored only in this browser (IndexedDB) and are never uploaded anywhere.
import { guessFromName, readTags } from "@/lib/tags";

const DB_NAME = "sawtlb-library";
const STORE = "songs";
const COLORS = [
  ["#e3123a", "#2b0a3d"],
  ["#7c3aed", "#0b1445"],
  ["#0ea5a0", "#10233f"],
  ["#d98a06", "#4a1504"],
  ["#12834a", "#0b1f2a"],
  ["#c0267e", "#2a0a2e"],
];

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

export const listLibrary = async () =>
  (await runTransaction("readonly", (store) => store.getAll())).sort((a, b) => a.addedAt - b.addedAt);

export const deleteFromLibrary = (id) => runTransaction("readwrite", (store) => store.delete(id));

export function isAudioFile(file) {
  const looksLikeAudio = file.type.startsWith("audio/") || /\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i.test(file.name);
  return looksLikeAudio && (!file.type || new Audio().canPlayType(file.type) !== "");
}

// The same file added twice gets the same id, so it is not duplicated.
function fileId(file) {
  let hash = 5381;
  for (const char of `${file.name}|${file.size}`) hash = ((hash * 33) ^ char.codePointAt(0)) >>> 0;
  return `my-${hash.toString(36)}-${file.size.toString(36)}`;
}

export async function addToLibrary(file, unknownArtist) {
  const tags = await readTags(file);
  const guess = guessFromName(file.name);
  const record = {
    id: fileId(file),
    title: tags.title || guess.title || file.name,
    artist: tags.artist || guess.artist || unknownArtist,
    album: tags.album || "",
    lyrics: tags.lyrics || "",
    picture: tags.picture || null,
    blob: file.slice(0, file.size, file.type || "audio/mpeg"),
    addedAt: Date.now(),
  };
  await runTransaction("readwrite", (store) => store.put(record));
  navigator.storage?.persist?.().catch(() => {});
  return record;
}

// Turns a stored file into a song the player understands.
export function toTrack(record) {
  const colorIndex = [...record.artist].reduce((sum, char) => sum + char.codePointAt(0), 0) % COLORS.length;
  return {
    id: record.id,
    title: record.title,
    artist: record.artist,
    // Songs without an album name are grouped into one album per artist.
    album: record.album || record.artist,
    lyrics: record.lyrics,
    genres: [],
    src: URL.createObjectURL(record.blob),
    srcLow: "",
    cover: record.picture ? URL.createObjectURL(record.picture) : "",
    colors: COLORS[colorIndex],
    imported: true,
  };
}
