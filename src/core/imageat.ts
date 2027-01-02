// The page of each image of a book in one address (strom media save --at): a mark where the image's number goes.
// An archive's viewer names an image's page by its number as it is (…?image=40: {n}), or as it writes it — times a step,
// with zeros in front, one less (MZA's …-00400.jp2 for image 40: {n*10:5}; a viewer counting from 0: {n-1}). Each image's
// page is the address with its number put in; strom never guesses a page: a list of --at, one each, is as good.

import { shellArg } from "../cli/format.ts";

/** A mark: {n}, {n*M}, {n+K}, {n-K}, {n:W} (W digits, zeros in front) and their mix in this order: {n*10+10:5}. */
const MARK = /\{n(?:\*(\d{1,6}))?(?:([+-])(\d{1,9}))?(?::(\d{1,2}))?\}/gu;
/** Anything that starts like a mark ({n, {N) — one that is not one is said, never taken as text. */
const LIKE = /\{\s*[nN](?![\p{L}\p{N}])[^}]*\}?/u;

/** The address carries a mark where the number goes. */
export function hasMark(at: string): boolean {
  MARK.lastIndex = 0;
  return MARK.test(at);
}

/** What is wrong with a mark that is not one ({N}, {n*}, {n x 10}…), else undefined. */
export function markError(at: string): string | undefined {
  const rest = at.replace(MARK, "");
  const m = LIKE.exec(rest);
  return m ? `"${m[0]}" is no mark strom knows — {n} (the number as it is), {n:5} (5 digits, zeros in front), {n*10} (times 10), {n-1} / {n+1} (one less / more), or all of them in this order: {n*10+10:5}` : undefined;
}

/** The address of image n: each mark with the number put in as it says; undefined when it comes out below 0. */
export function pageOf(at: string, n: number): string | undefined {
  let bad = false;
  const out = at.replace(MARK, (_all, times?: string, sign?: string, plus?: string, width?: string) => {
    let v = n * (times ? Number(times) : 1);
    if (sign && plus) v += sign === "-" ? -Number(plus) : Number(plus);
    if (v < 0) bad = true;
    return width ? String(v).padStart(Number(width), "0") : String(v);
  });
  return bad ? undefined : out;
}

/**
 * One address with a mark for these pages, when they are one: the same address but for one number that goes with the
 * image's (its number times a step, plus or minus, with zeros in front) — checked on every page; else undefined.
 * One page alone: {n} only where its number stands as it is.
 */
export function markOf(pages: { n: number; url: string }[]): string | undefined {
  if (!pages.length) return undefined;
  const parts = (u: string) => u.split(/(\d+)/u);
  const ps = pages.map((p) => parts(p.url));
  const first = ps[0]!;
  if (ps.some((p) => p.length !== first.length)) return undefined;
  // the text between the numbers the same in each
  if (ps.some((p) => p.some((x, j) => j % 2 === 0 && x !== first[j]))) return undefined;
  const tries: number[] = [];
  for (let i = 1; i < first.length; i += 2) tries.push(i);
  // the one number that differs (all of them the same: each number that could be the image's)
  const differ = tries.filter((i) => ps.some((p) => p[i] !== first[i]));
  const at = differ.length === 1 ? differ : differ.length === 0 ? tries : [];
  for (const i of at) {
    const vs = ps.map((p) => p[i]!);
    const nums = vs.map(Number);
    const a = pages[0]!;
    const b = pages.find((p) => p.n !== a.n);
    let times = 1;
    if (b) {
      const step = (nums[pages.indexOf(b)]! - nums[0]!) / (b.n - a.n);
      if (!Number.isInteger(step) || step < 1) continue;
      times = step;
    }
    const plus = nums[0]! - times * a.n;
    if (!b && plus !== 0) continue;
    const same = vs.every((v) => v.length === vs[0]!.length);
    const zeros = vs.some((v) => v.length > 1 && v.startsWith("0"));
    const width = same && zeros ? vs[0]!.length : 0;
    const mark = `{n${times !== 1 ? `*${times}` : ""}${plus > 0 ? `+${plus}` : plus < 0 ? `-${-plus}` : ""}${width ? `:${width}` : ""}}`;
    const tpl = [...first.slice(0, i), mark, ...first.slice(i + 1)].join("");
    if (pages.every((p) => pageOf(tpl, p.n) === p.url)) return tpl;
  }
  return undefined;
}

/** --at for these pages: one address with a mark where they are one, else each in their order. */
export function atArgs(pages: { n: number; url: string }[]): string {
  const tpl = pages.length > 1 ? markOf(pages) : undefined;
  return tpl ? `--at "${tpl}"` : pages.map((p) => `--at ${shellArg(p.url)}`).join(" ");
}

/**
 * The pages of these images as kept beside their numbers: one address with a mark when it gives each of them, else each
 * image's own in the order of `ns` ("" where it is not known). None known: undefined.
 */
export function keptPages(ns: readonly number[], pages: readonly { n: number; url: string }[]): string[] | undefined {
  const own = ns.map((n) => pages.find((p) => p.n === n)?.url ?? "");
  if (!own.some(Boolean)) return undefined;
  const mark = ns.length > 1 && own.every(Boolean) ? markOf(ns.map((n, i) => ({ n, url: own[i]! }))) : undefined;
  return mark && ns.every((n, i) => pageOf(mark, n) === own[i]) ? [mark] : own;
}

/** The page of image n among the pages kept for `ns` (keptPages); not known: undefined. */
export function keptPage(at: readonly string[] | undefined, ns: readonly number[], n: number): string | undefined {
  if (!at?.length) return undefined;
  if (at.length === 1 && ns.length > 1 && hasMark(at[0]!)) return pageOf(at[0]!, n);
  return at[ns.indexOf(n)] || undefined;
}
