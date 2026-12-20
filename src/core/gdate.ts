// Genealogical dates in GEDCOM 5.5.1 form: "24 JUN 1783", "ABT 1783",
// "BET 1811 AND 1812", "BEF MAR 1850", "FROM 1839 TO 1845".
// ISO input ("1783-06-24", "1783-06") is accepted and converted.

export const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"] as const;

const SIMPLE = /^(?:(\d{1,2}) )?(?:(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC) )?(\d{3,4})$/;
const QUALIFIERS = ["ABT", "CAL", "EST", "BEF", "AFT"];

function daysInMonth(month: number, year: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function validSimple(s: string): boolean {
  const m = SIMPLE.exec(s);
  if (!m) return false;
  const [, day, mon, year] = m;
  if (day && !mon) return false;
  if (day && mon) {
    const monthIndex = MONTHS.indexOf(mon as (typeof MONTHS)[number]) + 1;
    const d = Number(day);
    if (d < 1 || d > daysInMonth(monthIndex, Number(year))) return false;
  }
  return true;
}

function fromIso(s: string): string | undefined {
  const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(s);
  if (!m) return undefined;
  const [, y, mo, d] = m;
  if (!mo) return y;
  const mon = MONTHS[Number(mo) - 1];
  if (!mon) return undefined;
  return d ? `${Number(d)} ${mon} ${y}` : `${mon} ${y}`;
}

/** Normalize user input to GEDCOM form, or return undefined if invalid. */
export function normalizeDate(input: string): string | undefined {
  let s = input.trim().toUpperCase().replace(/\s+/g, " ");
  if (s === "") return undefined;
  s = s.replace(/\b(\d{4}(?:-\d{2}){0,2})\b/g, (iso) => fromIso(iso) ?? iso);

  const bet = /^BET (.+) AND (.+)$/.exec(s);
  if (bet?.[1] && bet[2]) return validSimple(bet[1]) && validSimple(bet[2]) ? s : undefined;
  const fromTo = /^FROM (.+?)(?: TO (.+))?$/.exec(s);
  if (fromTo?.[1]) return validSimple(fromTo[1]) && (!fromTo[2] || validSimple(fromTo[2])) ? s : undefined;
  const to = /^TO (.+)$/.exec(s);
  if (to?.[1]) return validSimple(to[1]) ? s : undefined;
  const q = /^([A-Z]{3}) (.+)$/.exec(s);
  if (q?.[1] && q[2] && QUALIFIERS.includes(q[1])) return validSimple(q[2]) ? s : undefined;
  return validSimple(s) ? s : undefined;
}

/** A simple date as [year, month, day] (0 = not given), for putting two in order. */
function simpleKey(s: string): [number, number, number] | undefined {
  const m = SIMPLE.exec(s);
  if (!m) return undefined;
  return [Number(m[3]), m[2] ? MONTHS.indexOf(m[2] as (typeof MONTHS)[number]) + 1 : 0, m[1] ? Number(m[1]) : 0];
}

/**
 * A normalized "BET a AND b" / "FROM a TO b" written later end first: the same date with its ends in order, else
 * undefined. Only where both ends say enough to tell (1850 and MAR 1850 have no order).
 */
export function reversedRange(date: string): string | undefined {
  const m = /^(BET|FROM) (.+) (AND|TO) (.+)$/.exec(date);
  if (!m) return undefined;
  const a = simpleKey(m[2]!);
  const b = simpleKey(m[4]!);
  if (!a || !b) return undefined;
  for (let i = 0; i < 3; i++) {
    if (!a[i] || !b[i]) return undefined;
    if (a[i] !== b[i]) return a[i]! > b[i]! ? `${m[1]} ${m[4]} ${m[3]} ${m[2]}` : undefined;
  }
  return undefined;
}

/** All years mentioned in a GEDCOM date. */
export function dateYears(date: string): number[] {
  return [...date.matchAll(/\b(\d{3,4})\b/g)].map((m) => Number(m[1])).filter((y) => y >= 100);
}

/**
 * Whether a GEDCOM date falls within the years from–to (both ends in): "certain" — a year it names is one of them, or a
 * span FROM a TO b (the whole span, either end first) meets them, or BET a AND b lies within them whole; "possible" —
 * BET a AND b meets them only in part (the event may be in them or beside them); undefined — none of this. A one-sided
 * date (FROM a, TO b, BEF, AFT, ABT) only by the year it names: how far it reaches is not said.
 */
export function dateInYears(date: string, from: number, to: number): "certain" | "possible" | undefined {
  const s = date.trim().toUpperCase().replace(/\s+/g, " ");
  const two = /^(BET|FROM) (.+) (AND|TO) (.+)$/.exec(s);
  if (two && (two[1] === "BET") === (two[3] === "AND")) {
    const a = simpleKey(two[2]!)?.[0];
    const b = simpleKey(two[4]!)?.[0];
    if (a !== undefined && b !== undefined) {
      const lo = Math.min(a, b);
      const hi = Math.max(a, b);
      if (lo <= to && hi >= from) return two[1] === "FROM" || (lo >= from && hi <= to) ? "certain" : "possible";
      return undefined;
    }
  }
  return dateYears(date).some((y) => y >= from && y <= to) ? "certain" : undefined;
}

/** Short year label for listings: "1783", "~1783", "<1850", "1811/1812". */
export function yearLabel(date: string | undefined): string {
  if (!date) return "?";
  const years = dateYears(date);
  if (years.length === 0) return "?";
  if (date.startsWith("FROM") && !date.includes(" TO ")) return `${years[0]}–`;
  if (date.startsWith("TO ")) return `–${years[0]}`;
  if (date.startsWith("BET") || date.startsWith("FROM")) return years.join("/");
  if (/^(ABT|CAL|EST) /.test(date)) return `~${years[0]}`;
  if (date.startsWith("BEF")) return `<${years[0]}`;
  if (date.startsWith("AFT")) return `>${years[0]}`;
  return String(years[0]);
}

/** A simple date's months: the first and the last it may mean (a year: January to December). */
function simpleMonths(s: string): { min: number; max: number } | undefined {
  const k = simpleKey(s.trim());
  if (!k) return undefined;
  const [y, m] = k;
  return { min: y * 12 + (m ? m - 1 : 0), max: y * 12 + (m ? m - 1 : 11) };
}

/**
 * The months a GEDCOM date may mean, read as loosely as it is written (as the Strom app reads it): "ABT 1857" two years
 * either side, "BEF 1850" twenty years before, "AFT 1850" twenty after, "BET 1811 AND 1812" both ends. Undefined for a
 * date it cannot read (a phrase, a dual year).
 */
export function dateMonths(date: string | undefined): { min: number; max: number } | undefined {
  if (!date) return undefined;
  const s = date.trim().toUpperCase().replace(/\s+/g, " ");
  const two = /^(?:BET (.+) AND (.+)|FROM (.+) TO (.+))$/.exec(s);
  if (two) {
    const [a, b] = [simpleMonths(two[1] ?? two[3]!), simpleMonths(two[2] ?? two[4]!)];
    return a && b ? { min: Math.min(a.min, b.min), max: Math.max(a.max, b.max) } : undefined;
  }
  const q = /^(ABT|CAL|EST|BEF|AFT|FROM|TO) (.+)$/.exec(s);
  if (!q) return simpleMonths(s);
  const r = simpleMonths(q[2]!);
  if (!r) return undefined;
  if (q[1] === "BEF" || q[1] === "TO") return { min: r.min - 240, max: r.max };
  if (q[1] === "AFT" || q[1] === "FROM") return { min: r.min, max: r.max + 240 };
  return { min: r.min - 24, max: r.max + 24 };
}

/** One date certainly before another, read as loosely as each is written; never when either cannot be read. */
export function certainlyBefore(a: string | undefined, b: string | undefined): boolean {
  const [x, y] = [dateMonths(a), dateMonths(b)];
  return !!x && !!y && x.max < y.min;
}

/** Birth years further apart than this are two people (duplicates, matching by the IDs of a family tree). */
export const YEARS_CLOSE = 3;

const DAY_MS = 86_400_000;

/** The days of a month (1–12) of any year, also one below 100 (the proleptic Gregorian calendar). */
function monthDays(year: number, month: number): number {
  const at = new Date(0);
  at.setUTCFullYear(year, month, 0);
  return at.getUTCDate();
}

/** A calendar day as days since 1 January 1970, any year; a day past the month's end is its last day. */
function dayNumber(year: number, month: number, day: number): number {
  const at = new Date(0);
  at.setUTCFullYear(year, month - 1, 1);
  return Math.round(at.getTime() / DAY_MS) + Math.min(day, monthDays(year, month)) - 1;
}

/** The same day `years` years later (earlier when negative): 29 Feb of a year without one is 28 Feb. */
function yearsOn(day: number, years: number): number {
  const at = new Date(day * DAY_MS);
  return dayNumber(at.getUTCFullYear() + years, at.getUTCMonth() + 1, at.getUTCDate());
}

/** The day `months` calendar months after a day (dateDays); one past the month's end is its last (31 May + 9: 29 Feb). */
export function addMonths(day: number, months: number): number {
  const at = new Date(day * DAY_MS);
  const total = at.getUTCMonth() + months;
  return dayNumber(at.getUTCFullYear() + Math.floor(total / 12), (total % 12) + 1, at.getUTCDate());
}

/** A simple date's days: the first and the last it may mean (a year: 1 January to 31 December). */
function simpleDays(s: string): { first: number; last: number } | undefined {
  const k = simpleKey(s.trim());
  if (!k) return undefined;
  const [y, m, d] = k;
  if (d && !m) return undefined;
  return { first: dayNumber(y, m || 1, d || 1), last: d ? dayNumber(y, m, d) : dayNumber(y, m || 12, monthDays(y, m || 12)) };
}

/**
 * The days a GEDCOM date may mean (days since 1 January 1970), read as loosely as dateMonths reads it — as the Strom app
 * reads it to the day (spec 196 §A): "ABT 1850" 1 January 1848 to 31 December 1852, "BEF" twenty years before, "AFT"
 * twenty after, "BET a AND b" both ends. Undefined for a date it cannot read.
 */
export function dateDays(date: string | undefined): { first: number; last: number } | undefined {
  if (!date) return undefined;
  const s = date.trim().toUpperCase().replace(/\s+/g, " ");
  const two = /^(?:BET (.+) AND (.+)|FROM (.+) TO (.+))$/.exec(s);
  if (two) {
    const [a, b] = [simpleDays(two[1] ?? two[3]!), simpleDays(two[2] ?? two[4]!)];
    return a && b ? { first: Math.min(a.first, b.first), last: Math.max(a.last, b.last) } : undefined;
  }
  const q = /^(ABT|CAL|EST|BEF|AFT|FROM|TO) (.+)$/.exec(s);
  if (!q) return simpleDays(s);
  const r = simpleDays(q[2]!);
  if (!r) return undefined;
  if (q[1] === "BEF" || q[1] === "TO") return { first: yearsOn(r.first, -20), last: r.last };
  if (q[1] === "AFT" || q[1] === "FROM") return { first: r.first, last: yearsOn(r.last, 20) };
  return { first: yearsOn(r.first, -2), last: yearsOn(r.last, 2) };
}

/** A date exact at least to the month, as it is (no ABT, BEF, AFT, EST, CAL, no range): "MAR 1850", "12 MAR 1850". */
export function monthExact(date: string | undefined): boolean {
  const k = date ? simpleKey(date.trim().toUpperCase().replace(/\s+/g, " ")) : undefined;
  return !!k && k[1] > 0;
}
