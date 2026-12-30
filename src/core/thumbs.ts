// Small previews of the family's material for the Strom app (GET <token>/media/<sha>?thumb=<px>): a JPEG whose longer
// side is at most 128, 256 or 512 pixels, turned as the picture is shown (its EXIF or TIFF orientation). Made by strom
// itself of a JPEG, a PNG, a GIF (its first picture), a BMP and a TIFF (its first page); of a HEIC photo and of a PDF's
// first page through what makes them readable here (core/readable.ts); of a WebP, and of a kind of TIFF strom does not
// read, through what the system converts pictures with (sips, Windows' own decoders, ImageMagick, dwebp). Anything
// else has none (the app shows the kind's icon). The original is never changed: the previews are a cache in
// .strom/thumbs/, by the file's content, made when the app asks (a file that had none before gets one the next time it
// is asked; strom tidy keeps the cache within limits). Made by a strom of its own (strom media thumb), so the bridge
// answers others meanwhile.

import fs from "node:fs";
import path from "node:path";
import { StromError } from "./errors.ts";
import type { Env } from "./paths.ts";
import { pictureToReadable, readableFile } from "./readable.ts";
import { resize, toRgb, upright, type RawImage } from "../image/image.ts";
import { decodePicture, encodeImage, exifOrientationOf, formatOf, pictureKind } from "../image/index.ts";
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
 * The preview of a file (its content `sha`) made and kept: its path. Throws a StromError `thumb.type` when it is no
 * picture strom makes a preview of here (a document, sound; HEIC, a PDF, a WebP or a TIFF this computer cannot convert),
 * `thumb.failed` when the picture cannot be read.
 */
export function makeThumb(root: string, file: string, sha: string, px: number, env: Env): string {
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
  const work = path.join(root, ".strom", "thumbs", `.convert-${process.pid}-${sha.slice(0, 12)}`);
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
    let img: RawImage;
    try {
      img = decodePicture(bytes);
    } catch (e) {
      if (!(f === "tiff" && e instanceof TiffError)) throw e;
      bytes = new Uint8Array(fs.readFileSync(converted("tiff")));
      img = decodePicture(bytes);
    }
    const scale = Math.min(1, px / Math.max(img.width, img.height));
    const small = resize(img, Math.max(1, Math.round(img.width * scale)), Math.max(1, Math.round(img.height * scale)));
    out = encodeImage(toRgb(upright(small, formatOf(bytes) === "jpeg" ? exifOrientationOf(bytes) : undefined)), "jpeg", 82);
  } catch (e) {
    if (e instanceof StromError) throw e;
    throw new StromError(`${name}: its preview could not be made (${e instanceof Error ? e.message : String(e)})`, { code: "thumb.failed" });
  } finally {
    fs.rmSync(work, { recursive: true, force: true });
  }
  const to = thumbPath(root, sha, px);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  const part = `${to}.${process.pid}.part`;
  writeInto(part, out);
  try {
    fs.renameSync(part, to);
  } catch {
    // another made it meanwhile (Windows does not replace): that one is the same
    fs.rmSync(part, { force: true });
  }
  return to;
}
