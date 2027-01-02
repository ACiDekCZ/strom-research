// Reading and writing image files by their content, not their name.

import fs from "node:fs";
import { bmpCutShort, decodeBmp, isBmp } from "./bmp.ts";
import { decodeGif, gifCutShort } from "./gif.ts";
import { turnsAcross, type RawImage } from "./image.ts";
import { decodeJpeg, type JpegDecodeOptions } from "./jpeg-decode.ts";
import { encodeJpeg } from "./jpeg-encode.ts";
import { decodePng, encodePng } from "./png.ts";
import { decodeTiff, tiffCutShort } from "./tiff.ts";

export type ImageFormat = "jpeg" | "png" | "tiff" | "gif" | "webp" | "heic" | "pdf" | "unknown";

export function formatOf(bytes: Uint8Array): ImageFormat {
  const b = (i: number) => bytes[i] ?? -1;
  if (b(0) === 0xff && b(1) === 0xd8) return "jpeg";
  if (b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47) return "png";
  if ((b(0) === 0x49 && b(1) === 0x49 && b(2) === 0x2a) || (b(0) === 0x4d && b(1) === 0x4d && b(3) === 0x2a)) return "tiff";
  if (b(0) === 0x47 && b(1) === 0x49 && b(2) === 0x46) return "gif";
  if (b(0) === 0x52 && b(1) === 0x49 && b(2) === 0x46 && b(3) === 0x46 && b(8) === 0x57 && b(9) === 0x45) return "webp";
  if (b(4) === 0x66 && b(5) === 0x74 && b(6) === 0x79 && b(7) === 0x70 && [0x68, 0x6d].includes(b(8))) return "heic";
  if (b(0) === 0x25 && b(1) === 0x50 && b(2) === 0x44 && b(3) === 0x46) return "pdf";
  return "unknown";
}

export class ImageFormatError extends Error {}

/**
 * Decode a JPEG or PNG; anything else gets a clear message about what to do. `reduce` (a JPEG only): decoded at 1/2,
 * 1/4 or 1/8 of its size (jpeg-decode.ts); a PNG is decoded whole.
 */
export function decodeImage(bytes: Uint8Array, o: JpegDecodeOptions = {}): RawImage {
  const f = formatOf(bytes);
  if (f === "jpeg") return decodeJpeg(bytes, o);
  if (f === "png") return decodePng(bytes);
  throw new ImageFormatError(
    f === "unknown" ? "not an image strom can read (JPEG or PNG)" : `${f.toUpperCase()} cannot be cropped by strom yet — only JPEG and PNG; convert the file (any image viewer can save it as JPEG)`,
  );
}

/** The kind of a picture as a preview sees it: formatOf, and a Windows bitmap (BMP) besides. */
export function pictureKind(bytes: Uint8Array): ImageFormat | "bmp" {
  const f = formatOf(bytes);
  return f === "unknown" && isBmp(bytes) ? "bmp" : f;
}

/**
 * Decode a picture of any kind strom decodes: JPEG and PNG as decodeImage, the first picture of a GIF, a BMP, a page of
 * a TIFF (the first unless asked, turned as its Orientation says; gif.ts, bmp.ts, tiff.ts). Anything else, or a kind of
 * TIFF strom does not read (tiff.ts says which): an error. Cropping stays with decodeImage (JPEG and PNG).
 */
export function decodePicture(bytes: Uint8Array, page = 1): RawImage {
  const f = pictureKind(bytes);
  if (f === "gif") return decodeGif(bytes);
  if (f === "bmp") return decodeBmp(bytes);
  if (f === "tiff") return decodeTiff(bytes, page);
  return decodeImage(bytes);
}

export function encodeImage(img: RawImage, format: "jpeg" | "png", quality = 88): Uint8Array {
  return format === "png" ? encodePng(img) : encodeJpeg(img, quality);
}

/** Width and height without decoding the whole image (JPEG SOF / PNG IHDR). */
export function imageSize(bytes: Uint8Array): { width: number; height: number } | undefined {
  const f = formatOf(bytes);
  if (f === "png") {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    return { width: v.getUint32(16), height: v.getUint32(20) };
  }
  if (f === "jpeg") {
    let p = 2;
    while (p + 9 < bytes.length) {
      if (bytes[p] !== 0xff) {
        p++;
        continue;
      }
      const m = bytes[p + 1]!;
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { height: (bytes[p + 5]! << 8) | bytes[p + 6]!, width: (bytes[p + 7]! << 8) | bytes[p + 8]! };
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) {
        p += 2;
        continue;
      }
      p += 2 + ((bytes[p + 2]! << 8) | bytes[p + 3]!);
    }
  }
  return undefined;
}

/**
 * Width and height of an image file, read from its header without loading it: a JPEG is walked
 * segment by segment, so metadata of any size before the frame (EXIF, ICC, thumbnails) does not matter.
 */
export function imageSizeOfFile(file: string): { width: number; height: number } | undefined {
  let fd: number | undefined;
  try {
    fd = fs.openSync(file, "r");
    const at = (pos: number, n: number) => {
      const b = Buffer.alloc(n);
      return b.subarray(0, fs.readSync(fd!, b, 0, n, pos));
    };
    const head = at(0, 32);
    const f = formatOf(head);
    if (f === "png") return head.length >= 24 ? { width: head.readUInt32BE(16), height: head.readUInt32BE(20) } : undefined;
    if (f !== "jpeg") return undefined;
    const size = fs.fstatSync(fd).size;
    let pos = 2;
    for (let i = 0; i < 10_000 && pos + 4 <= size; i++) {
      const m = at(pos, 4);
      if (m[0] !== 0xff) return undefined;
      const marker = m[1]!;
      if (marker === 0xff) {
        pos++; // fill byte
        continue;
      }
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        pos += 2;
        continue;
      }
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        const sof = at(pos + 5, 4);
        return sof.length === 4 ? { height: sof.readUInt16BE(0), width: sof.readUInt16BE(2) } : undefined;
      }
      if (marker === 0xd9 || marker === 0xda) return undefined; // the image data came before any frame
      pos += 2 + m.readUInt16BE(2);
    }
    return undefined;
  } catch {
    return undefined;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

/**
 * The orientation a JPEG's EXIF gives (1–8: how a viewer turns the picture as it lies in the file), undefined when it
 * gives none. Views for readers are shown turned so (core/views.ts); clips, excerpts and parts are kept as the picture
 * lies in its file (the app turns what it shows: _STROM_ORIENT).
 */
export function exifOrientation(file: string): number | undefined {
  let fd: number | undefined;
  try {
    fd = fs.openSync(file, "r");
    const head = Buffer.alloc(128 * 1024);
    const n = fs.readSync(fd, head, 0, head.length, 0);
    return exifOrientationOf(head.subarray(0, n));
  } catch {
    return undefined;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

/** The size of a picture as it is shown: a JPEG turned by its EXIF has its sides swapped. */
export function shownSize(bytes: Uint8Array): { width: number; height: number } | undefined {
  const s = imageSize(bytes);
  return s && formatOf(bytes) === "jpeg" && turnsAcross(exifOrientationOf(bytes)) ? { width: s.height, height: s.width } : s;
}

/** exifOrientation of a JPEG's bytes (its beginning is enough: EXIF comes before the picture). */
export function exifOrientationOf(bytes: Uint8Array): number | undefined {
  try {
    const b = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (b[0] !== 0xff || b[1] !== 0xd8) return undefined;
    let p = 2;
    while (p + 4 <= b.length && b[p] === 0xff) {
      const marker = b[p + 1]!;
      const len = b.readUInt16BE(p + 2);
      if (marker === 0xda || marker === 0xd9) return undefined; // the picture begins: no EXIF before it
      if (marker === 0xe1 && b.toString("latin1", p + 4, p + 10) === "Exif\0\0") {
        return orientationAt(b, p + 10);
      }
      p += 2 + len;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/** The orientation an EXIF block gives, its TIFF header at `t` (throws where the block is cut). */
function orientationAt(b: Buffer, t: number): number | undefined {
  const le = b.toString("latin1", t, t + 2) === "II";
  const u16 = (o: number) => (le ? b.readUInt16LE(o) : b.readUInt16BE(o));
  const u32 = (o: number) => (le ? b.readUInt32LE(o) : b.readUInt32BE(o));
  const ifd = t + u32(t + 4);
  const count = u16(ifd);
  for (let i = 0; i < count; i++) {
    const e = ifd + 2 + i * 12;
    if (e + 12 > b.length) return undefined;
    if (u16(e) === 0x0112) {
      const v = u16(e + 8);
      return v >= 1 && v <= 8 ? v : undefined;
    }
  }
  return undefined;
}

/** The orientation the EXIF of a WebP gives (its chunk "EXIF", after the picture), undefined when it gives none. */
export function webpOrientation(bytes: Uint8Array): number | undefined {
  try {
    const b = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (formatOf(b) !== "webp") return undefined;
    for (let p = 12; p + 8 <= b.length; ) {
      const len = b.readUInt32LE(p + 4);
      // some writers keep the JPEG's own mark before the block
      if (b.toString("latin1", p, p + 4) === "EXIF") return orientationAt(b.subarray(p + 8, p + 8 + len), b.toString("latin1", p + 8, p + 14) === "Exif\0\0" ? 6 : 0);
      p += 8 + len + (len & 1);
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/** A JPEG without its EXIF (APP1 "Exif") segments: a picture whose orientation is said elsewhere, or by nobody. */
export function withoutExif(bytes: Uint8Array): Uint8Array {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return bytes;
  const keep: Uint8Array[] = [bytes.subarray(0, 2)];
  let p = 2;
  let dropped = false;
  while (p + 4 <= bytes.length && bytes[p] === 0xff) {
    const marker = bytes[p + 1]!;
    if (marker === 0xda || marker === 0xd9) break;
    const len = (bytes[p + 2]! << 8) | bytes[p + 3]!;
    const exif = marker === 0xe1 && Buffer.from(bytes.subarray(p + 4, p + 10)).toString("latin1") === "Exif\0\0";
    if (exif) dropped = true;
    else keep.push(bytes.subarray(p, p + 2 + len));
    p += 2 + len;
  }
  if (!dropped) return bytes;
  keep.push(bytes.subarray(p));
  return new Uint8Array(Buffer.concat(keep));
}

/**
 * Whether a WebP, TIFF (its page), GIF or BMP is cut short: what is missing would be read as an empty place. (A JPEG and
 * a PNG are held against their end as they come: core/originals.ts, core/connector.ts.)
 */
export function cutShort(bytes: Uint8Array, kind: "webp" | "tiff" | "gif" | "bmp", page = 1): boolean {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (kind === "webp") return bytes.length < 12 || v.getUint32(4, true) + 8 > bytes.length;
  if (kind === "tiff") return tiffCutShort(bytes, page);
  return kind === "gif" ? gifCutShort(bytes) : bmpCutShort(bytes);
}
