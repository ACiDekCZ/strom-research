// The fix crops-back (1215): before this strom a send of the Strom app took off every crop of the research's portraits
// when the app kept none of them (their sources given to it by name alone: it could not tie a crop to its source, dropped
// it, and its send still said it carries the crops) — the commit said "kept: N crop(s)". Since then a send takes off
// only a crop the app could hold, and never all of them from a file that carries not one (core/apprecords.ts). The crops
// an older strom took off so are put back once by rules:
// - only crops a commit of data/app/crops.json took off two or more at once (the trace of the fault; one alone taken
//   off is the person's removal and stays so);
// - the person has no crop now (one set since, by the person or the app, stays as it is) and had none since it was taken
//   off (one set again and taken off later is the person's decision);
// - the person is in the tree (not taken back, not merged) and their portrait is the same file the crop was of.
// Each crop as it was the moment before it was taken off.
//
// Applied by itself once (settleCropsBack: the first start of this strom, a bridge's start), the research backed up first
// when there is a crop to put back (the backup of a change of channel, core/backup.ts backupTreeOnce), one logged
// operation with the marker in strom.json, one commit. Nothing to put back: nothing written (looked at again next time,
// cheaply: the history of one file). Skipped as the other fixes are (somebody at work, another computer's seal, data
// changed outside strom, a dry run).

import type { Input, Person, TreeConfig } from "./model.ts";
import { VERSION, type Tree } from "./tree.ts";
import * as git from "./git.ts";
import { APP_CROPS_FILE, readAppCrops, type AppCropKept } from "./apprecords.ts";
import { treeMedia } from "./treemedia.ts";
import { stringifyCanonical } from "./json.ts";
import { freshConfig, quiet } from "./hypolinks.ts";
import { writableUnasked } from "./integrity.ts";
import { backupTreeOnce, type BackupRecord } from "./backup.ts";
import { Settings } from "./config.ts";
import { ui } from "../cli/ui.ts";

/** The marker in strom.json: the crops an older strom took off put back once. */
export const CROPS_BACK_SETTLED = "crops-back-1";
/** So many crops taken off by one commit are the trace of the fault (one alone: the person's removal). */
export const CROPS_BACK_MIN = 2;

/** One crop to put back: whose, as it was, and the commit that took it off. */
export interface CropBack {
  person: string;
  crop: AppCropKept;
  commit: string;
}

const settledWith = (c: TreeConfig) => {
  c.settled = [...new Set([...(c.settled ?? []), CROPS_BACK_SETTLED])];
};

/** The crops of the file as a text of it holds them (none: no file, or none readable). */
function cropsIn(text: string | undefined): Record<string, AppCropKept> {
  if (!text) return {};
  try {
    const f = JSON.parse(text) as { crops?: Record<string, AppCropKept> };
    const out: Record<string, AppCropKept> = {};
    if (f.crops && typeof f.crops === "object")
      for (const [k, v] of Object.entries(f.crops)) if (v && typeof v.file === "string" && typeof v.box === "string" && Array.isArray(v.lines)) out[k] = v;
    return out;
  } catch {
    return {};
  }
}

/** The crops to put back, by the rules above (read only). */
export function cropsBack(tree: Tree): CropBack[] {
  const log = git.runGit(tree.root, ["log", "--reverse", "--format=%H", "--", APP_CROPS_FILE]);
  const commits = log.status === 0 ? log.stdout.split("\n").filter(Boolean) : [];
  if (commits.length < 2) return [];
  const states = git.showAtRevs(tree.root, APP_CROPS_FILE, commits).map(cropsIn);
  // walked from the oldest: a crop taken off with others is a candidate till the person has a crop again
  const back = new Map<string, CropBack>();
  let before: Record<string, AppCropKept> = {};
  commits.forEach((commit, i) => {
    const now = states[i]!;
    for (const person of Object.keys(now)) back.delete(person);
    const off = Object.keys(before).filter((p) => !(p in now));
    if (off.length >= CROPS_BACK_MIN) for (const person of off) back.set(person, { person, crop: before[person]!, commit });
    before = now;
  });
  if (!back.size) return [];
  const kept = readAppCrops(tree).crops;
  const media = treeMedia(tree.list<Input>("input"), (id) => tree.get(id));
  return [...back.values()]
    .filter((b) => {
      if (kept[b.person]) return false;
      const p = tree.get<Person>(b.person);
      if (!p || p.type !== "person" || p.retracted || p.mergedInto) return false;
      const portrait = media.persons.get(b.person)?.find((x) => x.first)?.rec;
      return !!portrait && (portrait.sha === b.crop.file || portrait.working?.sha === b.crop.file);
    })
    .sort((a, b) => a.person.localeCompare(b.person, undefined, { numeric: true }));
}

/** A local date and time for the backup's README. */
function when(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function backupBeforeCrops(tree: Tree, from?: string): BackupRecord | undefined {
  const settings = new Settings(tree.env, {});
  const home = settings.home()?.value;
  if (!home) return undefined;
  const lang = settings.lang(tree.config).value;
  const r = backupTreeOnce({
    home,
    env: tree.env,
    root: tree.root,
    id: tree.config.id,
    transition: { from: from ?? VERSION, to: VERSION },
    readme: ui(lang, "ui.backup.readme.crops", { date: when(new Date()), to: VERSION, tree: tree.config.name }),
    research: [settings.trees()?.value, settings.shared()?.value].filter((p): p is string => !!p),
    record: (made, before) => {
      settings.reload();
      settings.config.backups = [...before, made];
      settings.save();
    },
  });
  // the one made now (a backup of the last day that holds it already: none made, none said)
  return r.made ? r.backup : undefined;
}

/** What settleCropsBack did: the persons whose crop was put back, and the backup made first. */
export interface CropsBackSettled {
  persons: string[];
  backup?: BackupRecord;
}

/**
 * Once per research, at the first start of this strom and at a bridge's start: the crops put back by themselves, in one
 * commit — the research backed up first (`from`: the strom that ran before, for the backup's name). Skipped while
 * somebody is at work on the tree or holds its lock, while strom may not write it unasked, in a dry run; a backup that
 * cannot be made writes nothing (it throws: tried again next time). What it did, else undefined.
 */
export function settleCropsBack(tree: Tree, opts: { from?: string } = {}): CropsBackSettled | undefined {
  const settled = () => !!tree.config.settled?.includes(CROPS_BACK_SETTLED);
  if (tree.dryRun || settled() || !quiet(tree)) return undefined;
  if (!cropsBack(tree).length || !writableUnasked(tree)) return undefined;
  // the research backed up first (outside its lock — the backup takes it to copy)
  const backup = backupBeforeCrops(tree, opts.from);
  let out: CropsBackSettled | undefined;
  tree.atomically(() => {
    if (!freshConfig(tree) || settled() || !writableUnasked(tree)) return;
    const found = cropsBack(tree);
    if (!found.length) return;
    const crops = readAppCrops(tree);
    for (const b of found) crops.crops[b.person] = b.crop;
    const persons = found.map((b) => b.person);
    const commits = [...new Set(found.map((b) => b.commit.slice(0, 10)))];
    tree.putMany(
      [],
      [{ rel: APP_CROPS_FILE, content: stringifyCanonical(crops) }],
      {
        op: "app.records",
        targets: persons,
        summary: `the Strom app's own data: ${persons.length} crop(s) put back (fix crops-back)`,
        reason: `strom ${VERSION}: a send of the Strom app that kept none of the crops took them all off (commit ${commits.join(", ")}); each put back as it was, of the same portrait, where the person has none since`,
      },
      settledWith,
    );
    tree.commit(`Crops of the portraits put back that a send of the Strom app took off all at once: ${persons.join(", ")}`);
    out = { persons, ...(backup ? { backup } : {}) };
  });
  return out;
}
