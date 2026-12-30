// A picture of a house taken into the research's materials (spec 145 T14): strom itself fetches the file the agent
// names (strom house add look-picture), one polite request (core/net.ts: the host's pace, its robots.txt), https only,
// an image only (JPEG, PNG, WebP, GIF, TIFF) of at most HOUSE_PICTURE_MAX bytes. The file becomes a material of the house
// (kind photo, titled in the research language) and an image of its look: {file, sha, mime, house: true, taken: true,
// url: its page, credit?, license?, at}, in the place of an image of the same page, else added. Its licence is written as
// the source gives it and never decides whether it is taken (Milan, 2026-12-12); a link alone stays under a free licence.

import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { politeRequest, NetError } from "./net.ts";
import { formatOf } from "../image/index.ts";
import { UsageError } from "./errors.ts";
import type { House, HouseLook, Input } from "./model.ts";
import { create, update } from "./records.ts";
import { MAX_IN_TREE, sharedMediaPath } from "./media.ts";
import { phrase } from "./phrases.ts";
import { safeFolderName } from "./text.ts";
import { setHouse } from "./houses.ts";
import type { Tree } from "./tree.ts";
import { writeInto } from "./inside.ts";

/** The largest picture strom takes in (25 MB). */
export const HOUSE_PICTURE_MAX = 25 * 1024 * 1024;

/** The types of a picture strom takes in, by its first bytes, with the extension it is kept under. */
const TYPES: Record<string, { mime: string; ext: string }> = {
  jpeg: { mime: "image/jpeg", ext: ".jpg" },
  png: { mime: "image/png", ext: ".png" },
  webp: { mime: "image/webp", ext: ".webp" },
  gif: { mime: "image/gif", ext: ".gif" },
  tiff: { mime: "image/tiff", ext: ".tif" },
};
const MIMES = new Set(Object.values(TYPES).map((t) => t.mime));

/** What strom could not take in: its reason, and the way that is left (a link, or the look's words). */
export function pictureRefused(why: string): UsageError {
  return new UsageError(`the picture was not taken in: ${why}`, { code: "house.picture", hint: "write it as a link only: --overview, or describe it in the look (strom house add look …)" });
}

function loopback(host: string): boolean {
  const h = host.toLowerCase().replace(/^\[|\]$/gu, "");
  return h === "localhost" || h === "::1" || /^127\.\d+\.\d+\.\d+$/u.test(h);
}

/** A web address strom may fetch a picture at: https (a test's loopback http with STROM_TEST_HOSTS=1), no login in it. */
export function pictureUrl(url: string, env: NodeJS.ProcessEnv): URL {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    throw pictureRefused(`"${url.slice(0, 200)}" is not an address`);
  }
  if (u.protocol !== "https:" && !(u.protocol === "http:" && env.STROM_TEST_HOSTS === "1" && loopback(u.hostname))) throw pictureRefused("only https addresses");
  if (u.username || u.password) throw pictureRefused("an address with a login");
  return u;
}

export interface FetchedPicture {
  bytes: Buffer;
  sha: string;
  mime: string;
  ext: string;
  host: string;
  /** The file's own name of its address, safe for a file (its extension the one of its bytes). */
  name: string;
}

function netWhy(e: NetError): string {
  if (e.failure === "robots") return "its robots.txt keeps automated tools off it";
  if (e.failure === "refused") return e.status ? `refused (HTTP ${e.status})` : "refused";
  if (e.failure === "silent") return "no answer";
  if (e.failure === "host") return `it sends to another site (${e.host}), and strom fetches only the address asked`;
  return e.status ? `HTTP ${e.status}` : e.message.slice(0, 120);
}

/** The picture's file name of its address: its last part, decoded, NFC, without its extension; "house" when none. */
function nameOf(u: URL, ext: string): string {
  let last = u.pathname.split("/").filter(Boolean).pop() ?? "";
  try {
    last = decodeURIComponent(last);
  } catch {
    // as it is in the address
  }
  const stem = last.normalize("NFC").replace(/\.[\p{L}\p{N}]{1,5}$/u, "").trim();
  const safe = stem ? safeFolderName(stem).slice(0, 80).trim() : "";
  return `${safe || "house"}${ext}`;
}

/** Fetch a picture of a house (one polite request; outside the tree's lock). */
export async function fetchHousePicture(url: string, shared: string, env: NodeJS.ProcessEnv): Promise<FetchedPicture> {
  const u = pictureUrl(url, env);
  let res;
  try {
    res = await politeRequest(u.href, {
      stateDir: path.join(shared, "net"),
      hosts: [u.hostname],
      robots: true,
      headers: { accept: "image/jpeg, image/png, image/webp, image/gif, image/tiff;q=0.9" },
    });
  } catch (e) {
    if (e instanceof NetError) throw pictureRefused(netWhy(e));
    throw pictureRefused((e as Error).message.slice(0, 200));
  }
  if (res.status < 200 || res.status >= 300) throw pictureRefused(`HTTP ${res.status}`);
  const type = (res.contentType.split(";")[0] ?? "").trim().toLowerCase();
  if (!MIMES.has(type)) throw pictureRefused(`not a picture (${type || "no type"}): only JPEG, PNG, WebP, GIF or TIFF`);
  if (res.body.length > HOUSE_PICTURE_MAX) throw pictureRefused(`larger than ${HOUSE_PICTURE_MAX / 1024 / 1024} MB`);
  if (!res.body.length) throw pictureRefused("an empty file");
  const kind = TYPES[formatOf(res.body.subarray(0, 16))];
  if (!kind) throw pictureRefused(`its content is no picture (${type} said): only JPEG, PNG, WebP, GIF or TIFF`);
  return { bytes: res.body, sha: crypto.createHash("sha256").update(res.body).digest("hex"), mime: kind.mime, ext: kind.ext, host: u.hostname, name: nameOf(u, kind.ext) };
}

/**
 * The picture's material (inside the lock): the one of the same content taken before (the house added to it), else a
 * new one — inputs/I…-<name> (larger than MAX_IN_TREE: the shared store, media:…), kind photo, titled in the research
 * language with its host, processed.
 */
export function pictureInput(tree: Tree, h: House, p: FetchedPicture, shared: string, title?: string): Input {
  const had = tree.list<Input>("input").find((i) => i.sha === p.sha && i.retracted?.reason !== "deleted");
  if (had)
    return (had.houses ?? []).includes(h.id)
      ? had
      : update<Input>(tree, had.id, "input", (i) => ({ ...i, houses: [...(i.houses ?? []), h.id] }), { op: "input.houses", summary: `${had.id} of ${h.id}` });
  const id = tree.peekId("I");
  let file: string;
  if (p.bytes.length <= MAX_IN_TREE) {
    file = `inputs/${id}-${p.name}`;
    if (!tree.dryRun) {
      const abs = path.join(tree.root, file);
      tree.remember(abs);
      fs.mkdirSync(path.dirname(abs), { recursive: true });
      writeInto(abs, p.bytes);
    }
  } else {
    const dest = sharedMediaPath(shared, p.sha, p.ext);
    if (!tree.dryRun && !fs.existsSync(dest)) {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      writeInto(dest, p.bytes);
    }
    file = `media:${path.relative(shared, dest)}`;
  }
  return create<Input>(
    tree,
    "input",
    {
      name: p.name,
      file,
      sha: p.sha,
      size: p.bytes.length,
      mime: p.mime,
      from: "research",
      kind: "photo",
      state: "processed",
      houses: [h.id],
      title: (title ?? phrase(tree.lang, "house.picture.title", { host: p.host })).slice(0, 300),
    },
    (iid) => `+${iid} input photo "${p.name.slice(0, 50)}" of ${h.id}`,
  );
}

type LookImage = NonNullable<HouseLook["images"]>[number];

/** An image of a house's look in the place of the one of the same page, else added at the end (never twice). */
export function putLookImage(tree: Tree, houseId: string, image: LookImage & { url: string }, what: string): void {
  setHouse(
    tree,
    houseId,
    (x) => {
      if (!x.look) return;
      const images = [...(x.look.images ?? [])];
      const at = images.findIndex((i) => i.url === image.url);
      if (at >= 0) images[at] = image;
      else images.push(image);
      x.look = { ...x.look, images };
    },
    what,
  );
}
