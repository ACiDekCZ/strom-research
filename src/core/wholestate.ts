// The person's word on the whole book an archive's terms offer or allow (spec 105 K6.2): read and written here, kept
// beside the archive's permission in the user's settings folder (core/terms.ts ArchiveRecord.wholeBook) — core/books.ts
// reads it for each book's way to download (core/wholebook.ts sets the tasks right after a switch).

import type { Env } from "./paths.ts";
import { loadArchives, updateArchives, wholeBookFor } from "./terms.ts";
import { shippedTerms } from "./knownterms.ts";

/** What the archive's terms say of a whole book, and the person's word on it. */
export interface WholeState {
  /** The host of strom's list that says it (the key of the setting). */
  host: string;
  /** The archive's name in strom's list. */
  name?: string;
  how: "offered" | "allowed";
  zip?: true;
  login?: true;
  /** Whether the person has the whole book at once: their word, else as the terms say (true). */
  have: boolean;
  /** Their word, when they gave one. */
  own?: { have: boolean; at: string; by: "terminal" | "app" };
}

/** The person's words on whole books, by host, read once (core/terms.ts ArchiveRecord.wholeBook). */
export type WholeWords = Map<string, { have: boolean; at: string; by: "terminal" | "app" }>;

export function wholeWords(env: Env): WholeWords {
  const out: WholeWords = new Map();
  for (const [h, r] of Object.entries(loadArchives(env).archives)) {
    const w = r?.wholeBook;
    if (w && typeof w.have === "boolean") out.set(h, { have: w.have, at: String(w.at ?? ""), by: w.by === "app" ? "app" : "terminal" });
  }
  return out;
}

/**
 * The whole book of a host as its terms and the person say: only where strom's list says the archive offers or allows
 * it (else undefined — nothing to switch).
 */
export function wholeState(env: Env, host: string, words: WholeWords = wholeWords(env)): WholeState | undefined {
  const t = wholeBookFor(env, host);
  if (!t || (t.how !== "offered" && t.how !== "allowed")) return undefined;
  const own = words.get(t.host);
  const name = shippedTerms().find((k) => k.host === t.host)?.name;
  return {
    host: t.host,
    ...(name ? { name } : {}),
    how: t.how,
    ...(t.zip === true ? { zip: true as const } : {}),
    ...(t.login === true ? { login: true as const } : {}),
    have: own ? own.have : true,
    ...(own ? { own } : {}),
  };
}

/** The person's word written (undefined: as the terms say again). False when nothing changed. */
export function setWhole(env: Env, host: string, have: boolean | undefined, by: "terminal" | "app"): boolean {
  let changed = false;
  updateArchives(env, (s) => {
    const r = s.archives[host];
    if (have === undefined) {
      if (!r?.wholeBook) return;
      delete r.wholeBook;
      if (!Object.keys(r).length) delete s.archives[host];
      changed = true;
      return;
    }
    if (r?.wholeBook?.have === have) return;
    (s.archives[host] ??= {}).wholeBook = { have, at: new Date().toISOString(), by };
    changed = true;
  });
  return changed;
}

