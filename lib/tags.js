// Reads the information stored inside most MP3 files (ID3 tags):
// title, artist, album, cover picture and lyrics.
const synchsafe = (b, at) => (b[at] << 21) | (b[at + 1] << 14) | (b[at + 2] << 7) | b[at + 3];
const bigEndian = (b, at) => ((b[at] << 24) | (b[at + 1] << 16) | (b[at + 2] << 8) | b[at + 3]) >>> 0;

const ENCODINGS = ["iso-8859-1", "utf-16", "utf-16be", "utf-8"];

function decode(bytes, encoding) {
  return new TextDecoder(ENCODINGS[encoding] || "utf-8").decode(bytes).replace(/\0+$/, "").trim();
}

// Finds where a zero-terminated piece of text ends.
function endOfText(bytes, start, encoding) {
  const wide = encoding === 1 || encoding === 2;
  for (let i = start; i < bytes.length; i += wide ? 2 : 1) {
    if (bytes[i] === 0 && (!wide || bytes[i + 1] === 0)) return { end: i, next: i + (wide ? 2 : 1) };
  }
  return { end: bytes.length, next: bytes.length };
}

export async function readTags(file) {
  const tags = {};
  try {
    const header = new Uint8Array(await file.slice(0, 10).arrayBuffer());
    const version = header[3];
    if (String.fromCharCode(...header.slice(0, 3)) !== "ID3" || (version !== 3 && version !== 4)) return tags;

    const bytes = new Uint8Array(await file.slice(0, 10 + synchsafe(header, 6)).arrayBuffer());
    let at = 10;
    if (header[5] & 0x40) at += version === 4 ? synchsafe(bytes, 10) : bigEndian(bytes, 10) + 4;

    while (at + 10 <= bytes.length) {
      const id = String.fromCharCode(...bytes.slice(at, at + 4));
      const size = version === 4 ? synchsafe(bytes, at + 4) : bigEndian(bytes, at + 4);
      if (!/^[A-Z0-9]{4}$/.test(id) || size <= 0 || at + 10 + size > bytes.length) break;
      const body = bytes.subarray(at + 10, at + 10 + size);
      const encoding = body[0];

      if (id === "TIT2") tags.title = decode(body.subarray(1), encoding);
      else if (id === "TPE1") tags.artist = decode(body.subarray(1), encoding).split("\0")[0];
      else if (id === "TALB") tags.album = decode(body.subarray(1), encoding);
      else if (id === "USLT") {
        const description = endOfText(body, 4, encoding);
        tags.lyrics = decode(body.subarray(description.next), encoding).replace(/\r\n?/g, "\n");
      } else if (id === "APIC" && !tags.picture) {
        const mime = endOfText(body, 1, 0);
        const type = decode(body.subarray(1, mime.end), 0);
        const description = endOfText(body, mime.next + 1, encoding);
        if (/^image\/(jpe?g|png|webp|gif)$/i.test(type)) {
          tags.picture = new Blob([body.slice(description.next)], { type });
        }
      }
      at += 10 + size;
    }
  } catch {
    // A damaged tag is ignored; the file name is used instead.
  }
  return tags;
}

// "Artist - Title.mp3" is understood when a file has no tags.
export function guessFromName(fileName) {
  const base = fileName.replace(/\.[^.]+$/, "").replace(/_/g, " ").trim();
  const parts = base.split(/\s+[-–—]\s+/);
  if (parts.length < 2) return { title: base, artist: "" };
  const artist = parts[0].replace(/^\d+[.)]?\s*/, "");
  return { artist, title: parts.slice(1).join(" - ") };
}
