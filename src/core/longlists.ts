/**
 * Lists as long as the tree (its changes, operations, facts, people). Spread into a call — `f(...list)`,
 * `to.push(...list)`, `Math.max(...list)` — every item is an argument on the stack, and about a hundred thousand of them
 * end in "Maximum call stack size exceeded": a tree of 28 000 people brings 142 000 changes. Here item by item.
 */

/** `more` at the end of `to` (`to.push(...more)`). */
export function addAll<T>(to: T[], more: readonly T[]): void {
  for (let i = 0, n = more.length; i < n; i++) to.push(more[i]!);
}

/** Only the items that pass left in the list itself, in their order (`list.splice(0, list.length, ...list.filter(keep))`). */
export function keepOnly<T>(list: T[], keep: (item: T) => boolean): void {
  let n = 0;
  for (let i = 0; i < list.length; i++) {
    const item = list[i]!;
    if (keep(item)) list[n++] = item;
  }
  list.length = n;
}

/** The least of the numbers (`Math.min(...of)`; none: Infinity). */
export function leastOf(of: Iterable<number>): number {
  let min = Infinity;
  for (const x of of) min = Math.min(min, x);
  return min;
}

/** The greatest of the numbers (`Math.max(...of)`; none: -Infinity). */
export function greatestOf(of: Iterable<number>): number {
  let max = -Infinity;
  for (const x of of) max = Math.max(max, x);
  return max;
}
