// A source of the region's list the person left out (strom house sources mark --off, spec 210 K2.6) is not used by an
// agent, left out in the middle of its research too: what it writes of a house from it is refused — named by its ID
// (--of), or by its address alone (--url, a source of the research, an address in the words). Told by the address: the one
// of the source or beneath it, where no source that stands on the list has it as closely — never a whole host for a
// source that is one page of it, and in doubt nothing is refused. What the person writes is never asked, what was
// written before stays.

import { UsageError } from "./errors.ts";
import { listsAt, sourceRefOf, sourcesFor, SOURCE_PARTS } from "./housesources.ts";
import type { Place, Source } from "./model.ts";
import { shippedSources } from "./regionsources.ts";
import type { Tree } from "./tree.ts";

/** A source the person left out: how it is named (sourceRefOf), every name it has or had, its address where it has one. */
interface LeftOut {
  ref: string;
  names: string[];
  what: string;
  why?: string;
  url?: string;
}

/** An address taken apart to be compared: no scheme, no www., no slash at its end. */
interface Address {
  host: string;
  path: string[];
  query: string[];
  hash: string;
}

const ADDRESS = /(?:https?:\/\/)?(?:[\p{L}\p{M}\p{N}_-]+\.)+\p{L}[\p{L}\p{M}\p{N}-]+(?::\p{N}+)?(?:[/?#][^\s<>"'“”„‘’«»]*)?/giu;

const decoded = (s: string): string => {
  try {
    return decodeURIComponent(s).normalize("NFC");
  } catch {
    return s.normalize("NFC");
  }
};

function address(said: string): Address | undefined {
  try {
    const u = new URL(/^https?:\/\//iu.test(said) ? said : `https://${said}`);
    return {
      host: u.hostname.toLowerCase().replace(/\.$/u, "").replace(/^www\./u, ""),
      path: u.pathname.split("/").filter(Boolean).map(decoded),
      query: [...u.searchParams].filter(([k, v]) => k || v).map(([k, v]) => `${k}=${v}`.normalize("NFC")),
      hash: decoded(u.hash.slice(1)),
    };
  } catch {
    return undefined;
  }
}

/** The addresses in a text, one of a site alone too. */
const addressesIn = (text: string): Address[] => (text.match(ADDRESS) ?? []).flatMap((x) => address(x.replace(/[.,;:!?)\]}]+$/u, "")) ?? []);

/** Whether an address is this one or lies beneath it (its path's, with all its query says). */
const within = (x: Address, of: Address): boolean =>
  x.host === of.host && of.path.every((p, i) => x.path[i] === p) && of.query.every((q) => x.query.includes(q)) && x.hash.startsWith(of.hash);
const same = (a: Address, b: Address): boolean => within(a, b) && within(b, a);
/** How closely an address says where: the longer way of two that both hold it. */
const closeness = (a: Address): number => a.path.length + a.query.length + (a.hash ? 1 : 0);

/** The sources the person left out of the lists of a municipality's regions. */
function leftOut(tree: Tree, place: Place | undefined): LeftOut[] {
  return listsAt(tree, place).flatMap((l) =>
    l.sources.flatMap((s): LeftOut[] => {
      if (!s.off || s.none) return [];
      const item = s.of ? shippedSources(l.key).find((x) => x.item.id === s.of)?.item : undefined;
      // (words that name more places are no address of it)
      const where = item?.where && /^\S+\.\S+$/u.test(item.where.trim()) ? item.where.trim() : undefined;
      const url = s.url ?? item?.url ?? where;
      const ref = s.of ?? `${l.key}:${s.id}`;
      return [{ ref, names: [ref, s.id, `${l.key}:${s.id}`, ...(s.ids ?? [])], what: s.what ?? item?.what ?? s.of ?? s.id, ...(s.off.why ? { why: s.off.why } : {}), ...(url ? { url } : {}) }];
    }),
  );
}

/** What an agent says it writes from: the IDs of sources (--of, --left), the source of the research, whatever else holds an address. */
export interface WrittenFrom {
  of?: string[];
  left?: string[];
  source?: string;
  texts: string[];
}

/** Refused: an agent's finding of a house from a source the person left out. */
export function assertNotLeftOut(tree: Tree, placeId: string | undefined, where: string, from: WrittenFrom): void {
  const place = placeId ? tree.get<Place>(placeId) : undefined;
  const out = leftOut(tree, place);
  if (!out.length) return;
  const items = SOURCE_PARTS.flatMap((part) => sourcesFor(place, part, undefined, tree).flatMap((g) => g.items.map((x) => ({ x, ref: sourceRefOf(g, x) }))));
  const listed = (id: string) => items.some(({ x, ref }) => ref === id || x.id === id);
  const named = (ids: string[] | undefined) => (ids ?? []).map((x) => x.normalize("NFC").trim()).filter((x) => !listed(x)).flatMap((x) => out.find((o) => o.names.includes(x)) ?? [])[0];
  const no = named(from.of);
  if (no) throw refusal(no, where);
  const left = named(from.left);
  if (left) throw refusal(left, where, true);
  const source = from.source ? tree.get<Source>(from.source) : undefined;
  const said = [...from.texts, ...(source?.type === "source" && source.url ? [source.url] : [])].flatMap(addressesIn);
  if (!said.length) return;
  const stands = items.flatMap(({ x }) => [x.url, x.where].flatMap((s) => (s ? addressesIn(s) : [])));
  for (const o of out) {
    const its = o.url ? address(o.url) : undefined;
    if (!its) continue;
    // a site or a section of it another source of the list lies in: the address itself alone is of this one
    const shared = stands.some((v) => within(v, its));
    if (said.some((x) => (shared ? same(x, its) : within(x, its)) && !stands.some((v) => within(x, v) && closeness(v) >= closeness(its)))) throw refusal(o, where);
  }
}

function refusal(o: LeftOut, where: string, left = false): UsageError {
  const head = `the person left the source ${o.ref} "${o.what}" out of the list${o.why ? ` ("${o.why}")` : ""}`;
  return left
    ? new UsageError(`${head}: it is no part of this research any more`, { code: "house.sources.left-out", hint: "the same without it in --left" })
    : new UsageError(`${head}: nothing of it is written to a house, under another option, address or wording neither`, {
        code: "house.sources.left-out",
        hint: `leave out what comes from it and go on with another source: strom house sources ${where}`,
      });
}
