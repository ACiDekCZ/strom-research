// What a process keeps in its memory of a folder (a research, the shared folder): asked once, worked out once, read once.
// Each strom is a process of its own and a research stays in its folder, so nothing here ever needs to be forgotten in
// use. The tests run many commands in one process and give a research again in the folder where another one like it lay
// (test/ready.ts): what was remembered of that one would be said of this one.

interface Keyed {
  keys(): Iterable<string>;
  delete(key: string): boolean;
}

const memories: ((part: string) => void)[] = [];

/** A memory whose keys name the folder it is of. */
export function ofFolder<M extends Keyed>(memory: M): M {
  memories.push((part) => {
    for (const key of [...memory.keys()]) if (key.includes(part)) memory.delete(key);
  });
  return memory;
}

/** A memory of one thing at a time, whatever folder it is of: how it is emptied. */
export function ofOne(empty: () => void): void {
  memories.push(empty);
}

/** Forget what is remembered of the folders whose path holds `part`. */
export function forgetFolder(part: string): void {
  for (const forget of memories) forget(part);
}
