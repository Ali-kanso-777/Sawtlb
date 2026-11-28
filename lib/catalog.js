import { TRACKS as BUILT_IN } from "@/data/tracks";
import { PLAYLISTS } from "@/data/playlists";
import { GENRES } from "@/lib/i18n";

export { PLAYLISTS };

// Every song the app knows about: the ones in data/tracks.js plus the files the
// listener added on this device. These lists are rebuilt when that changes.
export let TRACKS = [];
export let ARTISTS = [];
export let ALBUMS = [];
export let USED_GENRES = [];
let byId = new Map();
let searchIndex = [];

// Makes searching forgiving: ignores capital letters, punctuation, French
// accents, Arabic vowel marks and the spellings of alef / taa marbouta.
export function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ًͯ-ٰٟـ]/g, "")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export const albumKey = (artist, album) => `${artist}|||${album}`;

export function setImportedTracks(imported) {
  TRACKS = [...BUILT_IN, ...imported];
  byId = new Map(TRACKS.map((track) => [track.id, track]));

  ARTISTS = [...new Set(TRACKS.map((track) => track.artist))].map((name) => {
    const tracks = TRACKS.filter((track) => track.artist === name);
    return {
      name,
      nameAr: tracks.find((track) => track.artistAr)?.artistAr || "",
      colors: tracks[0].colors,
      cover: tracks.find((track) => track.cover)?.cover || "",
      tracks,
    };
  });

  const albums = new Map();
  for (const track of TRACKS) {
    if (!track.album) continue;
    const key = albumKey(track.artist, track.album);
    if (!albums.has(key)) {
      albums.set(key, { id: key, title: track.album, artist: track.artist, colors: track.colors, cover: "", tracks: [] });
    }
    const album = albums.get(key);
    album.tracks.push(track);
    album.cover ||= track.cover;
  }
  ALBUMS = [...albums.values()];

  USED_GENRES = Object.keys(GENRES).filter((genre) => TRACKS.some((track) => track.genres.includes(genre)));

  searchIndex = TRACKS.map((track) => ({
    track,
    names: normalize(
      [
        track.title,
        track.titleAr,
        track.artist,
        track.artistAr,
        track.album,
        ...track.genres.flatMap((genre) => [genre, ...Object.values(GENRES[genre] || {})]),
      ].join(" "),
    ),
    lines: String(track.lyrics || "")
      .split("\n")
      .map((line) => ({ line: line.trim(), text: normalize(line) }))
      .filter(({ text }) => text),
  }));
}

setImportedTracks([]);

export const getTrack = (id) => byId.get(id) || null;
export const getTracks = (ids) => ids.map(getTrack).filter(Boolean);
export const getPlaylist = (id) => PLAYLISTS.find((playlist) => playlist.id === id) || null;
export const getArtist = (name) => ARTISTS.find((artist) => artist.name === name) || null;
export const getAlbum = (id) => ALBUMS.find((album) => album.id === id) || null;

// Looks through names first, then lyrics. Each result says which lyric line
// matched. If nothing contains every word (common with voice search, which can
// mishear), songs containing most of the words are returned instead.
export function searchTracks(query) {
  const words = normalize(query).split(" ").filter(Boolean);
  if (!words.length) return [];

  const scored = searchIndex.map(({ track, names, lines }) => {
    const everything = `${names} ${lines.map(({ text }) => text).join(" ")}`;
    const found = words.filter((word) => everything.includes(word)).length;
    const inNames = words.every((word) => names.includes(word));
    let line = "";
    if (!inNames) {
      let best = 0;
      for (const candidate of lines) {
        const hits = words.filter((word) => candidate.text.includes(word)).length;
        if (hits > best) {
          best = hits;
          line = candidate.line;
        }
      }
    }
    return { track, line, inNames, share: found / words.length };
  });

  let matches = scored.filter(({ share }) => share === 1);
  if (!matches.length && words.length >= 3) matches = scored.filter(({ share }) => share >= 0.6);
  return matches.sort((a, b) => Number(b.inNames) - Number(a.inNames) || b.share - a.share);
}
