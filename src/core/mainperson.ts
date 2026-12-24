// The main person of a tree worked out from its lines may change — a line added, a relation found, a newer strom that
// works it out better: the files then open on somebody else. Said once by the command that changed it, and for a while
// in the orientation and the menu, never silently (24. 12.: a line outside the family moved it, noticed by chance).
// Kept beside the research (.strom/main-person.json), never in its data: gone, the file for other programs says who it was.

import fs from "node:fs";
import path from "node:path";
import type { Person } from "./model.ts";
import type { Tree } from "./tree.ts";
import { Settings } from "./config.ts";
import { mainPerson } from "./kin.ts";
import { writeJson } from "./json.ts";
import { label } from "./people.ts";
import { ui } from "../cli/ui.ts";

/** How long the orientation and the menu say it. */
const SAID_DAYS = 14;

interface Kept {
  person: string;
  /** Set by hand (main.person) then: the lines' own person after it is no news. */
  set?: true;
  /** Who it was before, and since when it is not. */
  was?: string;
  at?: string;
}

export interface MainPersonChange {
  was: string;
  now: string;
}

const fileOf = (tree: Tree) => path.join(tree.root, ".strom", "main-person.json");

const isSet = (tree: Tree) => {
  const set = new Settings(tree.env, {}).mainPerson(tree.config);
  return !!set && !!tree.get<Person>(set) && !tree.get<Person>(set)!.retracted;
};

/** What is kept; from an older strom the first person of the file it wrote last (its main person then). */
function kept(tree: Tree): Kept | undefined {
  try {
    const k = JSON.parse(fs.readFileSync(fileOf(tree), "utf8")) as Partial<Kept>;
    if (typeof k.person === "string") return k as Kept;
  } catch {
    // none yet
  }
  try {
    const fd = fs.openSync(path.join(tree.root, "output", "tree.ged"), "r");
    try {
      const buf = Buffer.alloc(16 * 1024);
      const id = /^0 @(P\d+)@ INDI\r?$/m.exec(buf.toString("utf8", 0, fs.readSync(fd, buf, 0, buf.length, 0)))?.[1];
      return id ? { person: id } : undefined;
    } finally {
      fs.closeSync(fd);
    }
  } catch {
    return undefined;
  }
}

const recent = (at: string | undefined, now: number) => !!at && now - Date.parse(at) < SAID_DAYS * 24 * 3600_000;

/** The change to say (read only): the lines' main person is not who it was, and nobody set one by hand. */
export function mainPersonChanged(tree: Tree, now = Date.now()): MainPersonChange | undefined {
  const k = kept(tree);
  if (!k || isSet(tree)) return undefined;
  const person = mainPerson(tree);
  if (!person) return undefined;
  if (k.person !== person) return k.set ? undefined : { was: k.person, now: person };
  return k.was && k.was !== person && recent(k.at, now) ? { was: k.was, now: person } : undefined;
}

/** After a write: who the main person is now, kept; a change of the one worked out from the lines returned, to be said once. */
export function followMainPerson(tree: Tree, now = Date.now()): MainPersonChange | undefined {
  const person = mainPerson(tree);
  if (!person) return undefined;
  const set = isSet(tree);
  const k = kept(tree);
  if (k?.person === person && !!k.set === set && fs.existsSync(fileOf(tree))) return undefined;
  const changed = !!k && k.person !== person && !set && !k.set;
  const next: Kept = {
    person,
    ...(set ? { set: true as const } : {}),
    ...(changed ? { was: k!.person, at: new Date(now).toISOString() } : k?.person === person && !set && k.was && k.at ? { was: k.was, at: k.at } : {}),
  };
  writeJson(fileOf(tree), next);
  return changed ? { was: k!.person, now: person } : undefined;
}

/** How the person sets one by hand: the one before, to have it back. */
export const setMainPerson = (id: string) => `strom config set main.person ${id} --for-tree`;

/** The change in words: who it was, who it is, and how the one before is set by hand. */
export function mainPersonLine(tree: Tree, c: MainPersonChange, lang: string): string {
  const who = (id: string) => (tree.get<Person>(id) ? label(tree.get<Person>(id)!) : id);
  return ui(lang, "ui.mainperson.changed", { was: who(c.was), now: who(c.now), command: setMainPerson(c.was) });
}
