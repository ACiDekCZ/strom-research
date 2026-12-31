// Small previews of the family's material for the Strom app (GET <token>/media/<sha>?thumb=<px>): a JPEG whose longer
// side is at most 128, 256 or 512 pixels, turned as the picture is shown (its EXIF or TIFF orientation). Made by strom
// itself of a JPEG, a PNG, a GIF (its first picture), a BMP and a TIFF (its first page); of a HEIC photo and of a PDF's
// first page through what makes them readable here (core/readable.ts); of a WebP, and of a kind of TIFF strom does not
// read, through what the system converts pictures with (sips, Windows' own decoders, ImageMagick, dwebp). Anything
// else has none (the app shows the kind's icon). The original is never changed: the previews are a cache in
// .strom/thumbs/, by the file's content, made when the app asks (a file that had none before gets one the next time it
// is asked; strom tidy keeps the cache within limits). Made by a strom of its own (strom media thumb), so the bridge
// answers others meanwhile. The photos of the tree itself (GET <token>/image/<sha>?thumb=<px>, POST <token>/images) have
// theirs from here too, thousands at a time: made on the bridge's threads (core/livethumbs.ts).

import fs from "node:fs";
import path from "node:path";
import { threadId } from "node:worker_threads";
import { StromError } from "./errors.ts";
import type { Env } from "./paths.ts";
import { pictureToReadable, readableFile } from "./readable.ts";
import { resize, toRgb, upright, type RawImage } from "../image/image.ts";
import { decodeImage, decodePicture, encodeImage, exifOrientationOf, formatOf, imageSize, pictureKind } from "../image/index.ts";
import { TiffError } from "../image/tiff.ts";
import { writeInto } from "./inside.ts";

/** The sizes asked for (the longer side, in pixels). */
export const THUMB_SIZES = [128, 256, 512] as const;

/** Where the preview of a content of that size is kept. */
export function thumbPath(root: string, sha: string, px: number): string {
  return path.join(root, ".strom", "thumbs", `${sha}-${px}.jpg`);
}

/** The preview made already, touched as used (the newest stay): its path, or undefined. */
export function cachedThumb(root: string, sha: string, px: number): string | undefined {
  const f = thumbPath(root, sha, px);
  try {
    if (!fs.statSync(f).isFile()) return undefined;
  } catch {
    return undefined;
  }
  try {
    const now = new Date();
    fs.utimesSync(f, now, now);
  } catch {
    // read only: nothing lost
  }
  return f;
}

/** Kinds strom decodes itself for a preview; WebP through the system (readable.ts). */
const DECODED = new Set(["jpeg", "png", "gif", "bmp", "tiff"]);

/**
 * A picture decoded for a preview of `px`, and its full size: a JPEG at the smallest of its sizes (1/8, 1/4, 1/2) the
 * preview is still not larger than — a photo ten times faster than whole. Not larger than the preview, only a smaller
 * one wanted: undefined, not decoded where its size is told by its header.
 */
function forPreview(bytes: Uint8Array, px: number, onlySmaller: boolean): { img: RawImage; width: number; height: number } | undefined {
  const known = imageSize(bytes);
  if (onlySmaller && known && Math.max(known.width, known.height) <= px) return undefined;
  const full = formatOf(bytes) === "jpeg" ? known : undefined;
  if (!full) {
    const img = decodePicture(bytes);
    return { img, width: img.width, height: img.height };
  }
  const longer = Math.max(full.width, full.height);
  return { img: decodeImage(bytes, { reduce: ([8, 4, 2] as const).find((r) => longer / r >= px) ?? 1 }), ...full };
}

/**
 * The preview of a file (its content `sha`) made and kept: its path. Throws a StromError `thumb.type` when it is no
 * picture strom makes a preview of here (a document, sound; HEIC, a PDF, a WebP or a TIFF this computer cannot convert),
 * `thumb.failed` when the picture cannot be read.
 */
export function makeThumb(root: string, file: string, sha: string, px: number, env: Env): string {
  return thumbOf(root, file, sha, px, env, false)!;
}

/** makeThumb of a picture larger than the preview; one that is not has none (undefined): the picture itself is as small. */
export function makeSmaller(root: string, file: string, sha: string, px: number, env: Env): string | undefined {
  return thumbOf(root, file, sha, px, env, true);
}

function thumbOf(root: string, file: string, sha: string, px: number, env: Env, onlySmaller: boolean): string | undefined {
  const have = cachedThumb(root, sha, px);
  if (have) return have;
  const head = Buffer.alloc(32);
  const fd = fs.openSync(file, "r");
  try {
    fs.readSync(fd, head, 0, 32, 0);
  } finally {
    fs.closeSync(fd);
  }
  const f = pictureKind(head);
  const name = path.basename(file);
  if (!DECODED.has(f) && f !== "heic" && f !== "pdf" && f !== "webp") throw new StromError(`${name}: no preview of ${f === "unknown" ? "this kind of file" : f.toUpperCase()} here`, { code: "thumb.type", params: { kind: f } });
  const work = path.join(root, ".strom", "thumbs", `.convert-${process.pid}-${threadId}-${sha.slice(0, 12)}`);
  // a picture the system converts (a WebP; a TIFF strom does not read): its JPEG or PNG
  const converted = (kind: "webp" | "tiff"): string => {
    fs.mkdirSync(work, { recursive: true });
    try {
      return pictureToReadable(file, kind, work, { env });
    } catch (e) {
      // no converter here, or one that cannot convert it (a TIFF compressed in a way strom does not read, as LZMA):
      // no preview of this kind here, the app shows its icon
      // (a person reads of a WebP its own sentence, not what the converter said: ui.error.thumb.webp)
      const code = e instanceof StromError ? "thumb.type" : "thumb.failed";
      throw new StromError(`${name}: no preview — ${e instanceof Error ? e.message : String(e)}`, { code, params: { kind, file: name }, ...(kind === "webp" && code === "thumb.type" ? { textCode: "thumb.webp" } : {}) });
    }
  };
  let out: Uint8Array;
  try {
    let source = file;
    if (f === "heic" || f === "pdf") {
      try {
        source = readableFile(root, file, { env, page: 1 }).file;
      } catch (e) {
        throw new StromError(`${name}: no preview — ${e instanceof Error ? e.message : String(e)}`, { code: "thumb.type", params: { kind: f } });
      }
    } else if (f === "webp") source = converted("webp");
    let bytes = new Uint8Array(fs.readFileSync(source));
    let of: ReturnType<typeof forPreview>;
    try {
      of = forPreview(bytes, px, onlySmaller);
    } catch (e) {
      if (!(f === "tiff" && e instanceof TiffError)) throw e;
      bytes = new Uint8Array(fs.readFileSync(converted("tiff")));
      of = forPreview(bytes, px, onlySmaller);
    }
    if (!of) return undefined;
    const scale = Math.min(1, px / Math.max(of.width, of.height));
    if (onlySmaller && scale === 1) return undefined;
    const small = resize(of.img, Math.max(1, Math.round(of.width * scale)), Math.max(1, Math.round(of.height * scale)));
    out = encodeImage(toRgb(upright(small, formatOf(bytes) === "jpeg" ? exifOrientationOf(bytes) : undefined)), "jpeg", 82);
  } catch (e) {
    if (e instanceof StromError) throw e;
    throw new StromError(`${name}: its preview could not be made (${e instanceof Error ? e.message : String(e)})`, { code: "thumb.failed" });
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
  const to = thumbPath(root, sha, px);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  const part = `${to}.${process.pid}-${threadId}.part`;
  writeInto(part, out);
  try {
    fs.renameSync(part, to);
  } catch {
    // another made it meanwhile (Windows does not replace): that one is the same
    fs.rmSync(part, { force: true });
  }
  return to;
}
