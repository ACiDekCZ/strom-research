// What a result found that this research has already (spec 201 U5): the same scan by its content, the same archive,
// book, place, house, record or couple. It goes under the number it has here and is never made twice. Certain cases
// only; people are never joined by strom (core/taskplan.ts offers them). Read only.

import { foldText } from "./text.ts";
import { idOrder } from "./idorder.ts";
import type { AnyRecord, Family, House, Input, Media, Place, RecordSet, Repository, Source } from "./model.ts";
import { sameBooks, sameRepository } from "./samebook.ts";
import { recordsBySha } from "./shaindex.ts";
import type { Tree } from "./tree.ts";

type Lookup = (id: string) => string;
const both = (a: string | undefined, b: string | undefined): boolean => !!a?.trim() && !!b?.trim() && foldText(a) === foldText(b);
const apart = (a: string | undefined, b: string | undefined): boolean => !!a?.trim() && !!b?.trim() && foldText(a) !== foldText(b);
const live = <T extends AnyRecord>(tree: Tree, type: T["type"]): T[] => tree.list<T>(type).filter((r) => !r.retracted && !r.mergedInto);

/** The one of them, none where two would do. */
const only = <T>(of: T[]): T | undefined => (of.length === 1 ? of[0] : undefined);

/** Two readings of one entry: most words of the shorter one stand in the other. */
export function oneEntry(a: string | undefined, b: string | undefined): boolean {
  const words = (s: string | undefined) => new Set(foldText(s ?? "").match(/[\p{L}\p{M}\p{N}]+/gu) ?? []);
  const [x, y] = [words(a), words(b)].sort((p, q) => p.size - q.size) as [Set<string>, Set<string>];
  return !x.size || [...x].filter((w) => y.has(w)).length >= x.size * 0.6;
}

function samePlaceRecord(tree: Tree, p: Place, now: Lookup): Place | undefined {
  const names = new Set(p.names.map((n) => foldText(n.name)));
  const parent = p.parent && now(p.parent);
  return only(live<Place>(tree, "place").filter((x) => x.names.some((n) => names.has(foldText(n.name))) && (!parent || !x.parent || x.parent === parent) && (!p.kind || !x.kind || p.kind === x.kind)));
}

function sameBookRecord(tree: Tree, b: RecordSet, images: Media[], now: Lookup): RecordSet | undefined {
  const f = images.find((m) => m.recordset === b.id && m.fetched?.connector)?.fetched;
  const same = sameBooks(tree, { ...(b.url ? { url: b.url } : {}), ...(f ? { connector: f.connector, ...(f.book === undefined ? {} : { book: String(f.book) }) } : {}) })[0];
  if (same) return same.book;
  const at = b.repository && now(b.repository);
  return only(live<RecordSet>(tree, "recordset").filter((x) => !!at && x.repository === at && both(x.title, b.title) && !apart(x.callNumber, b.callNumber)));
}

/** The same entry: on the same scan, or in the same book on the same page; two entries of one page stay two. */
function sameSource(tree: Tree, s: Source, now: Lookup): Source | undefined {
  const scans = new Set((s.media ?? []).map(now));
  const at = s.recordset && now(s.recordset);
  return only(
    live<Source>(tree, "source").filter((x) => {
      const where = (x.media ?? []).some((m) => scans.has(m)) || (!!at && x.recordset === at && both(x.folio, s.folio) && both(x.image, s.image));
      return where && x.kind === s.kind && !apart(x.date, s.date) && oneEntry(x.transcript, s.transcript) && (!!(x.transcript && s.transcript) || both(x.date, s.date) || both(x.title, s.title));
    }),
  );
}

function sameCouple(tree: Tree, f: Family, now: Lookup): Family | undefined {
  const of = f.partners.map(now).sort().join();
  return f.partners.length === 2 ? only(live<Family>(tree, "family").filter((x) => [...x.partners].sort().join() === of)) : undefined;
}

/** In this order: what a later one is told by has its number already. */
const ORDER = ["media", "input", "repository", "place", "recordset", "house", "source", "family"] as const;

/** The new records of a result that are here already: their number there → the one here; `ids`: those known before. */
export function knownHere(tree: Tree, fresh: readonly AnyRecord[], ids: ReadonlyMap<string, string>): Map<string, string> {
  const out = new Map<string, string>();
  const now: Lookup = (id) => out.get(id) ?? ids.get(id) ?? id;
  const images = fresh.filter((r): r is Media => r.type === "media");
  for (const type of ORDER)
    for (const r of fresh.filter((x) => x.type === type).sort((a, b) => idOrder(a.id, b.id))) {
      let same: AnyRecord | undefined;
      if (r.type === "media" || r.type === "input") {
        // a part of an image cut out of it is another one than the image
        const part = r.type === "media" ? !!r.part : false;
        same = r.sha ? recordsBySha<Media | Input>(tree, r.type, r.sha).find((x) => !x.retracted && (x.type !== "media" || !!x.part === part)) : undefined;
      } else if (r.type === "repository") same = sameRepository(live<Repository>(tree, "repository"), r.name, r.url);
      else if (r.type === "place") same = samePlaceRecord(tree, r, now);
      else if (r.type === "recordset") same = sameBookRecord(tree, r, images, now);
      else if (r.type === "house") same = only(live<House>(tree, "house").filter((x) => x.place === now(r.place) && foldText(x.house) === foldText(r.house) && !!(x as { town?: unknown }).town === !!(r as { town?: unknown }).town));
      else if (r.type === "source") same = sameSource(tree, r, now);
      else if (r.type === "family") same = sameCouple(tree, r, now);
      if (same) out.set(r.id, same.id);
    }
  return out;
}
