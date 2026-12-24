// The items of the Strom app's lists of houses and of the material (spec 191) as the research knows them now: only
// read — such a list is edited in the app, the research keeps it and gives it back as it came (core/apprecords.ts).
// An item names its house by the app's key (`<town>|<house>`, or the research's record as `id`), its file by the
// SHA-256 of its bytes (or the research's record as `file`); one the research has not is said (known: false), never an
// error, and nothing is guessed for it.

import { findHouse, houseRows, type HouseRow } from "./houses.ts";
import type { Input, Media } from "./model.ts";
import { inputsByWorkingSha, recordsBySha } from "./shaindex.ts";
import type { Tree } from "./tree.ts";
import type { ListView } from "./applists.ts";

/** One item of a list of houses or of the material: as the app named it, and what the research has of it. */
export interface ListItem {
  /** The app's key of the house. */
  house?: string;
  /** The SHA-256 of the file. */
  sha?: string;
  name: string;
  /** Whether the research has it now. */
  known: boolean;
  /** The research's record: a house's A… (where it has one), a file's I… (or M…). */
  id?: string;
  note?: string;
}

const str = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.trim() : undefined);

function houseOf(tree: Tree, key: string | undefined, id: string | undefined, rows: HouseRow[]): HouseRow | undefined {
  // the key first (a house's other keys too), then the record: a key changes with its place or number, the record's ID never
  for (const ref of [key?.includes("|") ? key : undefined, id && /^A\d+$/u.test(id) ? id : undefined]) {
    if (!ref) continue;
    try {
      return findHouse(tree, ref, rows);
    } catch {
      // none, or more of them: the next way
    }
  }
  return undefined;
}

function fileOf(tree: Tree, sha: string | undefined, file: string | undefined): string | undefined {
  const there = (i: Input | undefined): i is Input => !!i && i.type === "input" && !i.retracted;
  if (sha && /^[0-9a-f]{64}$/iu.test(sha)) {
    const s = sha.toLowerCase();
    const found = recordsBySha<Input>(tree, "input", s).find(there) ?? recordsBySha<Media>(tree, "media", s).find((m) => !m.retracted) ?? inputsByWorkingSha(tree, s).find(there);
    if (found) return found.id;
  }
  const i = file && /^I\d+$/u.test(file) ? tree.get<Input>(file) : undefined;
  return there(i) ? i.id : undefined;
}

/** The items of a list of houses or of the material (another list: none), in the person's order. */
export function listItems(tree: Tree, v: Pick<ListView, "of" | "items">): ListItem[] {
  if (v.of === "houses") {
    const rows = v.items.length ? houseRows(tree) : [];
    return v.items.map((x) => {
      const key = str(x.house);
      const row = houseOf(tree, key, str(x.id), rows);
      return { ...(key ? { house: key } : {}), name: str(x.name) ?? row?.name ?? key ?? "", known: !!row, ...(row?.id ? { id: row.id } : {}), ...(str(x.note) ? { note: str(x.note) } : {}) };
    });
  }
  if (v.of === "media")
    return v.items.map((x) => {
      const sha = str(x.sha);
      const id = fileOf(tree, sha, str(x.file));
      return { ...(sha ? { sha } : {}), name: str(x.name) ?? "", known: !!id, ...(id ? { id } : {}), ...(str(x.note) ? { note: str(x.note) } : {}) };
    });
  return [];
}
