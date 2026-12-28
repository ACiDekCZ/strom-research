// The order of records by their IDs: by the number, not as text — IDs are padded to four digits, so that P10000 as text
// comes before P9999. One helper for every list of the research; up to 9999 it orders as the text did.

/** Compare two record IDs (P0001 … P9999, P10000), or the names of their files. Usable as a sort's order as it is. */
export function idOrder(a: string, b: string): number {
  if (a === b) return 0;
  // one kind of record: the longer number is the greater one (no ID has more zeros before it than four digits need)
  if (a[0] === b[0] && a.length !== b.length) return a.length - b.length;
  return a < b ? -1 : 1;
}
