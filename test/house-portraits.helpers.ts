// What the tests of the pictures of houses the person chose share (spec 145 T38): a village, pictures, a source of each kind.

import type { World } from "./helpers.ts";
import { colours } from "./image-samples.ts";
import { encodeImage } from "../src/image/index.ts";

export type Json = Record<string, any>;

/** A JPEG of its own (each `n` another one). */
export const jpeg = (w: number, h: number, n = 0): Buffer => {
  const img = colours(w, h);
  img.data[0] = (n * 37) % 256;
  for (let i = 0; i < Math.min(img.data.length, 4 * 64 * 8); i++) img.data[i] = (img.data[i]! + n * 53) % 256;
  return Buffer.from(encodeImage(img, "jpeg", 85));
};
export const url = (b: Buffer, type = "jpeg"): string => `data:image/${type};base64,${b.toString("base64")}`;

const region = { x: 0.1, y: 0.2, w: 0.5, h: 0.4 };
/** A picture of the web under a free licence. */
export const FREE: Json = { by: "user", from: { kind: "web", url: "https://obrazky.example/lhota-12.jpg" }, region, credit: "Žofie Příkladná", license: "CC BY-SA 4.0" };
/** A snapshot of a street: for private use alone. Its words are looked for in everything that goes out. */
export const STREET: Json = { by: "user", from: { kind: "web", url: "https://ulice.example/pano/tajne-4711" }, region, credit: "Zdenka Uličnická", view: "street", private: true };
/** The person's own photo, without a word of its licence. */
export const OWN: Json = { by: "user", from: { kind: "own" }, region, angle: 1.5 };
/** The view from above beside a snapshot of the street. */
export const MAP: Json = { by: "user", from: { kind: "web", url: "https://mapa.example/dlazdice" }, region, view: "map", license: "CC BY 4.0", credit: "Mapový úřad" };

/** Lhota (L0001) with houses no. 9, 12 and 30. */
export async function lhota(w: World): Promise<void> {
  await w.ok(["place", "add", "Lhota", "--kind", "village"]);
  for (const [who, house] of [["Kapradin /Lhoták/", "9"], ["Mlhoslav /Lhoták/", "12"], ["Hromoslav /Prouzal/", "30"]] as const) {
    const id = (await w.ok(["person", "add", who, "--json"])).json.person.id as string;
    await w.ok(["event", "add", id, "RESI", "--date", "1850", "--place", "Lhota", "--house", house]);
  }
}
