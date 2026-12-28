// The matrix of deletions of the Strom app: every kind of thing a person can take off in the app (a row: how the app's
// file looks without it) held to the same rules (test/cli/sync-delete-matrix*.test.ts), the whole research compared —
// IDs, statuses, sources, the order, the counts —, never one field picked. The files are as the app itself writes them:
// its own numbers (@I1@, @F1@, the families numbered anew in every file and without the research's ID, a parent left
// alone last), its version, what its data stand on. Made-up names only.

import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { after, test } from "node:test";
import { World, hasGit } from "../helpers.ts";
import { fixedClock } from "../fixed-clock.ts";
import { Tree } from "../../src/core/tree.ts";
import { exportGedcom } from "../../src/gedcom/export.ts";
import { receiveTree, receivedAll } from "../../src/core/sync.ts";
import { markServedWithMedia } from "../../src/core/treemedia.ts";
import type { Conflict } from "../../src/core/model.ts";

// a source of the app's edits is one per day: a run over midnight UTC made a second one, and nothing was "the same"
// (CI, 28 Dec 2026). The commits of this clock too: what was taken back is told by the time of the commit it stands on.
// From the making of the world on: a test with a world of its own keeps the computer's.
let clock: ReturnType<typeof fixedClock> | undefined;
after(() => clock?.stop());

export const PERSON = { tty: true };
const FROM_APP = { env: { STROM_FOR_APP: "1" } };
/** An agent's sync of the file: a record's fact or a child's parents changed there are asked about (the person's own send writes them, B091). */
export const ASKS = { env: { CLAUDECODE: "1" } };
const images = path.join(import.meta.dirname, "..", "fixtures", "images");

export const open = (w: World) => Tree.open(w.cwd, w.env);
export const head = (w: World) => execFileSync("git", ["rev-parse", "HEAD"], { cwd: w.cwd, encoding: "utf8" }).trim();
export const waits = (w: World) => open(w).list<Conflict>("conflict").filter((x) => x.state === "open" && !x.retracted);

// ── the file ─────────────────────────────────────────────────────────────────

const records = (t: string) => t.split(/\n(?=0 )/u);
/** One record of the file, edited (its number the research's: @P0001@, @F0001@). */
export const inRecord = (t: string, id: string, edit: (r: string) => string) => {
  const out = records(t).map((r) => (r.startsWith(`0 @${id}@ `) ? edit(r) : r)).join("\n");
  assert.ok(out !== t, `an edit of ${id}`);
  return out;
};
/** The first block of a record like this (its line and what is under it) out. */
export const without = (r: string, line: RegExp) => {
  const lines = r.split("\n");
  const i = lines.findIndex((l) => line.test(l));
  assert.ok(i >= 0, `${line} in ${r}`);
  const level = Number(lines[i]![0]);
  let j = i + 1;
  while (j < lines.length && Number(lines[j]![0]) > level) j++;
  return [...lines.slice(0, i), ...lines.slice(j)].join("\n");
};
export const off = (id: string, ...lines: RegExp[]) => (t: string) => inRecord(t, id, (r) => lines.reduce(without, r));
export const withoutRecord = (id: string) => (t: string) => {
  const out = records(t).filter((r) => !r.startsWith(`0 @${id}@ `)).join("\n");
  assert.ok(out !== t, `${id} in the file`);
  return out;
};
/** Someone deleted in the app: their record and every line that names them, what their partnerships had; a family of one alone goes too. */
export const withoutPerson = (id: string) => (t: string) =>
  records(withoutRecord(id)(t))
    .map((r) => (new RegExp(`\\n1 (?:HUSB|WIFE) @${id}@`, "u").test(r) ? r.replace(OF_COUPLE, "") : r))
    .map((r) => r.split("\n").filter((l) => !new RegExp(`^1 (HUSB|WIFE|CHIL) @${id}@$`, "u").test(l)).join("\n"))
    .filter((r) => !/^0 @[^@]+@ FAM/u.test(r) || (r.match(/\n1 (?:HUSB|WIFE|CHIL) /gu) ?? []).length > 1)
    .join("\n");
/** What a family has as a couple: its facts, notes, story, files. */
const OF_COUPLE = /\n1 (?:MARR|DIV|NOTE|_STORY|OBJE)[^\n]*(?:\n[2-9] [^\n]*)*/gu;
/** The partnership of parents deleted: nothing of a couple, the app's mark. */
export const noCouple = (id: string) => (t: string) => inRecord(t, id, (r) => `${r.replace(OF_COUPLE, "")}\n1 _STROM_NO_COUPLE Y`);
/** A partner taken from a family: what the partnership had goes with them, the other stays with the children. */
export const withoutPartner = (id: string, partner: string) => (t: string) => {
  const out = inRecord(t, id, (r) => r.replace(new RegExp(`\\n1 (?:HUSB|WIFE) @${partner}@`, "u"), "").replace(OF_COUPLE, ""));
  return /\n1 CHIL /u.test(records(out).find((r) => r.startsWith(`0 @${id}@ `))!) ? out : withoutRecord(id)(out);
};
export const add = (id: string, lines: string) => (t: string) => inRecord(t, id, (r) => `${r}\n${lines}`);

const STATUS = "Vodítko — nedoloženo záznamem.";
/** The facts whose note the app keeps with the owner's own notes, and the words it says there. */
const NOTED: Record<string, string> = { BIRT: "Birth: ", DEAT: "Death: ", MARR: "", DIV: "Divorce: " };
/** The facts the app has no field for: a line of the owner's note, "Retirement: <value> · <date> · <place>". */
const LINES: Record<string, string> = { RETI: "Retirement" };
/** The kinds it writes by another name. */
const TAG: Record<string, string> = { CHR: "BAPM", CHRA: "BAPM", GRAD: "EDUC" };
/** What of these facts it has no field for: a line of the note … */
const TO_NOTE: Record<string, Record<string, string>> = { BIRT: { CAUS: "Cause: " }, MARR: { CAUS: "Cause: " }, DIV: { ADDR: "Address: ", CAUS: "Cause: " } };
/** … or left out (a divorce's witnesses, the partners' ages at it). */
const LEFT_OUT: Record<string, RegExp> = { DIV: /\n2 (?:_WITN|_GODP|HUSB|WIFE|_ASSO|ASSO)\b[^\n]*(?:\n[3-9] [^\n]*)*/gu };
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const dateWords = (d: string) => d.replace(/^BEF /u, "before ").replace(/\b([A-Z]{3})\b/gu, (m) => MONTHS.find((x) => x.toUpperCase() === m) ?? m);
/** A person or a family as the app writes it back (its 3.41.0, compared record by record): what only the research writes left out, the rest in its words. */
function appRecord(r: string): string {
  if (!/^0 @[^@]+@ (?:INDI|FAM)/u.test(r)) return r;
  const [head, ...parts] = r.split(/\n(?=1 )/u);
  const notes: string[] = [];
  const cites: string[] = [];
  let named = 0;
  const out = parts.flatMap((p) => {
    const tag = p.split(/[ \n]/u)[1]!;
    // the fingerprint of a text and the words of a fact's status: the app sends its own mark of the status
    const status = /\n3 QUAY [23]/u.test(p) ? "probable" : "lead";
    let x = p.replace(/\n[23] _TXT [^\n]*/gu, "").replace(new RegExp(`\\n2 NOTE ${STATUS}(?:\\n3 CONT ([^\\n]*))?`, "gu"), (_, more?: string) => (more ? `\n2 NOTE ${more}` : ""));
    if (/^1 NOTE /u.test(x) && x.includes(STATUS)) return [];
    if (tag === "NAME") {
      cites.push(...[...x.matchAll(/\n2 SOUR [^\n]*(?:\n[3-9] [^\n]*)*/gu)].map((m) => m[0]));
      x = x.replace(/\n2 SOUR [^\n]*(?:\n[3-9] [^\n]*)*/gu, "");
      return named++ ? [`${x.replace(/^1 NAME ([^\n]*)/u, (_, n: string) => `1 NAME ${n.replace(/\//gu, "")}`).replace(/\n2 TYPE [^\n]*/u, "")}\n2 TYPE aka`] : [x];
    }
    if (tag === "EMAIL" || tag === "PHON") return [`1 RESI\n${x.replace(/^1/u, "2")}`];
    if (!/\n2 _STROM_EID /u.test(x)) return [x];
    // (a page of a record is its locator: the app keeps it once)
    if (tag in LINES) {
      const at = (sub: string) => new RegExp(`\\n2 ${sub} ([^\\n]*)`, "u").exec(x)?.[1];
      const first = [/^1 \S+ ([^\n]+)/u.exec(x)?.[1], at("ADDR"), at("NOTE"), at("DATE") && dateWords(at("DATE")!), at("PLAC")].filter((v) => !!v);
      notes.push(`${LINES[tag]}: ${first.join(" · ")}`);
      return [];
    }
    x = `${x.replace(/^1 (\S+)/u, (_, k: string) => `1 ${TAG[k] ?? k}`).replace(/^(1 (?!DEAT)\S+) Y(?=\n|$)/u, "$1").replace(/\n2 _STROM_ORIGIN [^\n]*/gu, "").replace(/\n3 DATA\n4 TEXT [^\n]*/gu, "")}\n2 _STROM_STATUS ${status}`;
    if (LEFT_OUT[tag]) x = x.replace(LEFT_OUT[tag], "");
    for (const [sub, word] of Object.entries(TO_NOTE[tag] ?? {}))
      x = x.replace(new RegExp(`\\n2 ${sub} ([^\\n]*)`, "u"), (_, v: string) => {
        notes.push(`${NOTED[tag] ?? ""}${word}${v}`);
        return "";
      });
    if (tag in NOTED)
      x = x.replace(/\n2 NOTE ([^\n]*)((?:\n3 [^\n]*)*)/gu, (_, first: string, more: string) => {
        notes.push(`${NOTED[tag]}${first}${more.replace(/\n3 CON([TC]) /gu, (_l, c: string) => (c === "T" ? "\n" : ""))}`);
        return "";
      });
    if (tag === "DEAT" && /\n2 (?!_STROM_)/u.test(x)) x = x.replace(/^1 DEAT Y/u, "1 DEAT");
    // the people of a birth's or a death's entry: said with an entry of its own beside it too
    const people = x.match(/\n2 _(?:WITN|GODP) [^\n]*(?:\n[3-9] [^\n]*)*/gu);
    if ((tag === "BIRT" || tag === "DEAT") && people) return [x, `1 EVEN${(x.match(/\n2 (?:DATE|PLAC) [^\n]*/gu) ?? []).join("")}${people.join("")}\n2 TYPE ${tag === "BIRT" ? "Birth" : "Death"} record`];
    // (nothing of it left: a birth, a residence known only to have been)
    return (tag === "BIRT" || (tag === "RESI" && head!.endsWith("INDI"))) && !/\n2 (?!_STROM_)/u.test(x) && !/^1 \S+ /u.test(x) ? [] : [x];
  });
  if (notes.length) {
    const at = out.findIndex((x) => /^1 NOTE /u.test(x));
    const all = [...notes, ...(at < 0 ? [] : [out[at]!.slice(7).replace(/\n2 CON([TC]) /gu, (_, c: string) => (c === "T" ? "\n" : ""))])].join("\n");
    const line = `1 NOTE ${all.replace(/\n/gu, "\n2 CONT ")}`;
    if (at < 0) out.push(line);
    else out[at] = line;
  }
  out.push(...cites.map((c) => c.slice(1).replace(/^(\d)|\n(\d)/gu, (_, a?: string, b?: string) => (a ? `${+a - 1}` : `\n${+b! - 1}`))));
  return [head, ...out].join("\n");
}
/** A family of one parent as the app has it: a family for each child, what was said of the couple with the first. */
const eachChild = (r: string): string[] => {
  const kids = r.match(/\n1 CHIL [^\n]*(?:\n[2-9] [^\n]*)*/gu) ?? [];
  if (kids.length < 2 || (r.match(/\n1 (?:HUSB|WIFE) /gu) ?? []).length !== 1) return [r];
  const one = r.replace(/\n1 CHIL [^\n]*(?:\n[2-9] [^\n]*)*/gu, "");
  const bare = one.split("\n").filter((l) => /^0 |^1 (?:HUSB|WIFE) /u.test(l)).join("\n");
  return kids.map((k, i) => (i ? `${bare.replace(/^0 @([^@]+)@/u, `0 @$1-${i}@`)}${k}` : `${one}${k}`));
};

/**
 * The file as the app writes it (compared with its own exporter, 23. 12.): its own numbers, a family's ID of the research
 * nowhere, one parent's families last and one for each child, and its own words (`appRecord`) — a test that sends the
 * research's export back proves nothing of the app's.
 */
export function asApp(t: string): string {
  // (a military service named in English whatever language the app runs in)
  let all = records(t.replace(/\n+$/u, "").replace(/^2 TYPE Vojenská služba$/gmu, "2 TYPE Military service")).map(appRecord).flatMap((r) => (/^0 @[^@]+@ FAM/u.test(r) ? eachChild(r) : [r]));
  const isFam = (r: string) => /^0 @[^@]+@ FAM/u.test(r);
  const alone = (r: string) => (r.match(/\n1 (?:HUSB|WIFE) /gu) ?? []).length < 2;
  const fams = all.filter(isFam).map((r) => r.replace(/\n1 REFN [^\n]*(?:\n2 [^\n]*)*/gu, ""));
  const at = all.findIndex(isFam);
  const sorted = [...fams.filter((r) => !alone(r)), ...fams.filter(alone)];
  if (at >= 0) all = [...all.slice(0, at), ...sorted, ...all.slice(at).filter((r) => !isFam(r))];
  const names = new Map<string, string>();
  const count: Record<string, number> = {};
  for (const r of all) {
    const m = /^0 @([^@]+)@ (INDI|FAM|SOUR)/u.exec(r);
    if (!m) continue;
    const l = { INDI: "I", FAM: "F", SOUR: "S" }[m[2]!]!;
    names.set(m[1]!, `${l}${(count[l] = (count[l] ?? 0) + 1)}`);
  }
  const lines = new Map<string, string[]>();
  for (const r of sorted) {
    const id = /^0 @([^@]+)@/u.exec(r)![1]!;
    for (const [, tag, who] of r.matchAll(/\n1 (HUSB|WIFE|CHIL) @([^@]+)@/gu)) lines.set(who!, [...(lines.get(who!) ?? []), `1 ${tag === "CHIL" ? "FAMC" : "FAMS"} @${id}@`]);
  }
  return `${all
    .map((r) => {
      const who = /^0 @([^@]+)@ INDI/u.exec(r)?.[1];
      const whole = who ? [r.replace(/\n1 FAM[SC] [^\n]*(?:\n2 [^\n]*)*/gu, ""), ...(lines.get(who) ?? [])].join("\n") : r;
      return whole.replace(/^(\d+ (?:[A-Z_]+ )?)@([^@\n]+)@(?= |$)/gmu, (l, a: string, x: string) => (names.has(x) ? `${a}@${names.get(x)}@` : l));
    })
    .join("\n")}\n`;
}

const inHead = (t: string, line: string) => t.replace(/^(1 _STROM_APP_TREE .*\n)/mu, `$1${line}\n`);
const FIELDS = "1 _STROM_FIELDS contact,titles,source.fields,citation.main,media.date,houses,place.map";
/** The research as the app is given it: the app's head, the research's numbers still (asApp comes last, at a send). */
export function given(w: World, tree = "treeA"): string {
  const t = exportGedcom(open(w), { for: "strom", head: head(w), verify: new Map(), noCouple: true }).text.replace(/\r\n/gu, "\n");
  return inHead(t.replace(/^1 SOUR STROM_RESEARCH\n(?:2 .*\n)*/mu, "1 SOUR STROM\n2 VERS 3.41.0\n").replace(/^(1 _STROM_HEAD .*\n)/mu, `$11 _STROM_APP_TREE ${tree}\n`), FIELDS);
}
/** The window's state said with a send: the last send of its tree, what its data hold. */
export const on = (t: string, since: string, base: string | undefined = since) => inHead(base ? inHead(t, `1 _STROM_BASE ${base}`) : t, `1 _STROM_SINCE ${since}`);

let sent = 0;
export interface Sent { changes: any[]; input?: string; intake: string }
/** A send of the app, all its files with it, written as the bridge writes it. */
export async function send(w: World, text: string, as: { env: Record<string, string> } = FROM_APP): Promise<Sent> {
  const r = receiveTree(w.cwd, w.env, asApp(inHead(text, `1 _STROM_SENT s${++sent}`)), { plan: false, mediaApp: true });
  const out = (await w.ok(["sync", r.file, "--apply", "--json"], as)).json;
  const input = receivedAll(w.cwd).find((x) => x.intake === r.intake)?.input;
  return { changes: out.changes ?? [], ...(input ? { input } : {}), intake: r.intake };
}
/** The facts of each person of a file there may be more of (a burial, a home, an occupation…), each by what it says. */
function saidFacts(t: string): Map<string, Map<string, number>> {
  const out = new Map<string, Map<string, number>>();
  for (const r of records(t)) {
    const id = r.match(/^0 @([^@]+)@ INDI/u)?.[1];
    if (!id) continue;
    const says = new Map<string, number>();
    for (const f of r.split(/\n(?=1 )/u).slice(1)) {
      const [first, ...under] = f.split("\n");
      if (!/^1 (?:BURI|RESI|OCCU|EDUC|EVEN)\b/u.test(first!)) continue;
      const k = [first!.replace(/ Y$/u, ""), ...under.filter((l) => /^2 (?:DATE|PLAC|ADDR) \S/u.test(l)).sort()].join(" | ");
      says.set(k, (says.get(k) ?? 0) + 1);
    }
    out.set(id, says);
  }
  return out;
}
/** The people a send asked or said something of: what the research has of them may differ from the window. */
const spokenOf = (w: World, changes: any[]) =>
  new Set([...waits(w).flatMap((x) => x.subject), ...changes.filter((c) => c.action === "conflict" || c.action === "report").map((c) => c.person)]);
/**
 * Facts the window has and the research has not after a send, nothing of the person asked or said: lost without a word
 * (1223 G1–G5). None: an empty list.
 */
export function lostFacts(w: World, text: string, changes: any[]): string[] {
  const [has, said] = [saidFacts(given(w)), spokenOf(w, changes)];
  return [...saidFacts(text)].flatMap(([id, says]) => (said.has(id) || !has.has(id) ? [] : [...says.keys()].filter((k) => !has.get(id)!.has(k)).map((k) => `${id} lost: ${k}`)));
}
/** Facts the research has more of after a send than the window: written twice (1223 I2–I4). None: an empty list. */
export function doubledFacts(w: World, text: string, changes: any[]): string[] {
  const [window, said] = [saidFacts(text), spokenOf(w, changes)];
  return [...saidFacts(given(w))].flatMap(([id, says]) => (said.has(id) || !window.has(id) ? [] : [...says].filter(([k, n]) => n > (window.get(id)!.get(k) ?? 0)).map(([k, n]) => `${id} ${n}×, ${window.get(id)!.get(k) ?? 0}× in the window: ${k}`)));
}
export const undo = (w: World, input: string) => w.ok(["sync", "undo", input], PERSON);

// ── the research ─────────────────────────────────────────────────────────────

/** Of a record what tells when, by which send and from what it changed, not what the research holds. */
const PASSING = new Set(["created", "updated", "at", "input", "upd", "sync", "noteEdits"]);
function clean(v: any): any {
  if (Array.isArray(v)) return v.filter((x) => !x?.retracted && !x?.cleared).map(clean);
  if (!v || typeof v !== "object") return v;
  return Object.fromEntries(Object.entries(v).filter(([k, x]) => !PASSING.has(k) && !(Array.isArray(x) && !clean(x).length)).map(([k, x]) => [k, clean(x)]));
}
/**
 * Everything the research holds, one line each: a record, and its facts, names, notes, citations… by their place. What
 * is withdrawn is not there; a send's own record and what was asked and answered are no part of it (asked: `waits`).
 */
export function state(w: World): string[] {
  const out: string[] = [];
  const line = (at: string, v: any) => {
    if (Array.isArray(v)) v.forEach((x, i) => line(`${at} ${x?.id ?? `#${i + 1}`}`, x));
    else if (v && typeof v === "object") {
      const plain: Record<string, unknown> = {};
      for (const [k, x] of Object.entries(v)) if (Array.isArray(x) && x.some((y) => y && typeof y === "object")) line(`${at} ${k}`, x);
        else plain[k] = x;
      out.push(`${at} ${JSON.stringify(plain)}`);
    } else out.push(`${at} ${JSON.stringify(v)}`);
  };
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) {
        if (e.name !== "ops" && e.name !== "conflicts") walk(p);
        continue;
      }
      if (!e.name.endsWith(".json") || e.name === "_counters.json") continue;
      const r = JSON.parse(fs.readFileSync(p, "utf8"));
      if (r.retracted || r.sync || (r.type === "input" && !(r.links ?? []).some((l: any) => !l.retracted))) continue;
      line(r.id ?? path.relative(w.cwd, p), clean(r));
    }
  };
  walk(path.join(w.cwd, "data"));
  return out;
}
/** What is in one state and not in the other. */
export const changed = (a: string[], b: string[]) => ({ gone: a.filter((x) => !b.includes(x)), came: b.filter((x) => !a.includes(x)) });

// ── the world ────────────────────────────────────────────────────────────────

export interface Matrix { w: World; text: string; intake: string }

function obje(level: number, file: string, titl: string, more: string[] = []): string {
  const url = `data:image/jpeg;base64,${fs.readFileSync(path.join(images, file)).toString("base64")}`.match(/.{1,180}/gsu)!;
  return [`${level} OBJE`, `${level + 1} FILE ${url[0]}`, ...url.slice(1).map((p) => `${level + 2} CONC ${p}`), `${level + 1} FORM jpg`, `${level + 1} TITL ${titl}`, ...more.map((m) => `${level + 1} ${m}`)].join("\n");
}

/** A list of the app as its file has it, or its deletion: the later time is the one that holds. */
const LIST = (time: number, gone: boolean) =>
  `0 @L1@ _STROM_LIST\n1 _STROM_ID l-1\n1 _UPD 2026-11-${20 + time}T10:00:00Z\n1 ${gone ? "_DEL Y" : '_DATA {"id":"l-1","name":"Tkalci","persons":["P0001"]}'}`;
const list = (time: number, gone: boolean) => (t: string) => t.replace(/0 @L1@ _STROM_LIST(?:\n[1-9][^\n]*)*/u, LIST(time, gone));

/** The research and the app's window on it, everything of the rows in both: made once, each case works on its copy. */
async function build(): Promise<Matrix> {
  clock = fixedClock(new Date(2026, 11, 10, 12, 0, 0).getTime(), { commits: true });
  const w = new World();
  Object.assign(w.env, clock.env);
  await w.withTree("Lhotákovi");
  const by = (...args: string[]) => w.ok(args, PERSON);
  await by("lang", "cs");
  await by("source", "add", "Narození Josefa Lhotáka 1812", "--kind", "birth", "--transcript", "Josef, syn Jana Lhotáka."); // S0001
  await by("source", "add", "Křest Karla Lhotáka 1840", "--kind", "baptism", "--transcript", "Karel, syn Josefa Lhotáka."); // S0002
  await by("source", "add", "Rodokmen od tety Lhotské", "--kind", "family-tree", "--transcript", "Josef a Anna, svatba 1835."); // S0003
  await by("source", "add", "Svatba Tomáše Lhotského 1866", "--kind", "marriage", "--transcript", "Tomáš a Eva."); // S0004
  await by("source", "add", "Rodokmen Lhotických", "--kind", "family-tree", "--transcript", "Norbert a Hedvika, svatba 1901."); // S0005
  for (const [n, s] of [
    ["Josef /Lhoták/", "M"], ["Anna /Lhotecká/", "F"], ["Karel /Lhoták/", "M"], ["Marie /Lhotáková/", "F"], ["Jan /Lhoták/", "M"], // P0001–P0005
    ["Petr /Lhotský/", "M"], ["Dora /Lhotská/", "F"], // P0006, P0007: a couple of nothing
    ["Matěj /Lhotka/", "M"], ["Eliška /Lhotková/", "F"], ["Vít /Lhotka/", "M"], // P0008–P0010: parents of nothing
    ["Šimon /Lhotan/", "M"], ["Běta /Lhotanová/", "F"], // P0011, P0012: a wedding and a divorce
    ["Rozálie /Lhotníková/", "F"], // P0013: Josef's second wife
    ["Tomáš /Lhotský/", "M"], ["Eva /Lhotská/", "F"], // P0014, P0015: a wedding a record gives
  ] as const) await by("person", "add", n, "--sex", s);
  await by("event", "add", "P1", "BIRT", "--date", "1812", "--place", "Lhota", "--cite", "S1"); // E0001
  await by("event", "add", "P1", "OCCU", "--value", "tkadlec", "--date", "1850"); // E0002
  await by("event", "add", "P1", "DEAT", "--date", "1880", "--place", "Lhota", "--note", "Zemřel doma.", "--cite", "S3", "--locator", "list 4", "--status", "lead"); // E0003
  await by("event", "add", "P2", "BIRT", "--date", "1815", "--place", "Lhota"); // E0004
  await by("event", "add", "P2", "DEAT", "--date", "1870", "--place", "Lhota", "--age", "55", "--cause", "souchotiny"); // E0005
  await by("event", "add", "P3", "CHR", "--date", "1840", "--place", "Lhota", "--cite", "S2", "--with", "godparent:Matěj Lhotský"); // E0006
  await by("event", "add", "P4", "RESI", "--date", "1869", "--place", "Lhota", "--house", "21"); // E0007
  await by("event", "add", "P5", "EDUC", "--value", "obecná škola"); // E0008
  await by("name", "add", "P1", "Joseph /Lhottak/", "--cite", "S1");
  await by("name", "add", "P1", "Jozef /Lhotak/");
  await by("note", "add", "P2", "Pocházela z mlýna pod Lhotou.");
  await by("family", "add", "--partner", "P1", "--partner", "P2", "--child", "P3", "--child", "P4"); // F0001
  await by("event", "add", "F1", "MARR", "--date", "1835", "--place", "Lhota", "--with", "witness:Václav Lhotský", "--cite", "S3", "--status", "lead"); // E0009
  await by("note", "add", "F1", "Žili na výměnku.");
  await by("family", "add", "--partner", "P6", "--partner", "P7"); // F0002
  await by("family", "add", "--partner", "P8", "--partner", "P9", "--child", "P10"); // F0003
  await by("family", "add", "--partner", "P11", "--partner", "P12"); // F0004
  await by("event", "add", "F4", "MARR", "--date", "1860", "--place", "Lhota", "--cite", "S3", "--status", "lead"); // E0010
  await by("event", "add", "F4", "DIV", "--date", "1868"); // E0011
  await by("family", "add", "--partner", "P1", "--partner", "P13"); // F0005
  await by("event", "add", "F5", "MARR", "--date", "1872"); // E0012
  await by("family", "add", "--partner", "P14", "--partner", "P15"); // F0006
  await by("event", "add", "F6", "MARR", "--date", "1866", "--place", "Lhota", "--cite", "S4"); // E0013
  for (const [n, s] of [["Ondřej /Lhoťan/", "M"], ["Klára /Lhoťanová/", "F"], ["Alois /Lhoťan/", "M"]] as const) await by("person", "add", n, "--sex", s); // P0016–P0018
  await by("family", "add", "--partner", "P16", "--partner", "P17", "--child", "P18"); // F0007
  await by("event", "add", "F7", "MARR", "--date", "1890", "--place", "Lhota"); // E0014
  await by("event", "add", "P9", "BIRT", "--date", "1830"); // E0015
  // couples without children: everything of a couple; a divorce a record gives; a divorce alone
  for (const [n, s] of [["Norbert /Lhotický/", "M"], ["Hedvika /Lhotická/", "F"], ["Ota /Lhotovský/", "M"], ["Irma /Lhotovská/", "F"], ["Emil /Lhotinský/", "M"], ["Olga /Lhotinská/", "F"]] as const) await by("person", "add", n, "--sex", s); // P0019–P0024
  await by("family", "add", "--partner", "P19", "--partner", "P20"); // F0008
  await by("event", "add", "F8", "MARR", "--date", "1901", "--place", "Lhota", "--with", "witness:Václav Lhotický", "--cite", "S5", "--status", "lead"); // E0016
  await by("event", "add", "F8", "DIV", "--date", "1909"); // E0017
  await by("note", "add", "F8", "Bydleli u mlýna.");
  await by("family", "add", "--partner", "P21", "--partner", "P22"); // F0009
  await by("event", "add", "F9", "MARR", "--date", "1903"); // E0018
  await by("event", "add", "F9", "DIV", "--date", "1911", "--cite", "S4"); // E0019
  await by("family", "add", "--partner", "P23", "--partner", "P24"); // F0010
  await by("event", "add", "F10", "DIV", "--date", "1912"); // E0020
  for (const [n, s] of [["Bohumil /Lhotenský/", "M"], ["Cecílie /Lhotenská/", "F"], ["Adam /Lhotenský/", "M"], ["Berta /Lhotenská/", "F"], ["Cyril /Lhotenský/", "M"]] as const) await by("person", "add", n, "--sex", s); // P0025–P0029
  await by("family", "add", "--partner", "P25", "--partner", "P26", "--child", "P27", "--child", "P28", "--child", "P29"); // F0011
  // what the app keeps itself, written by its first send: the files, the stories, a contact, a house
  let t = given(w);
  const h = /^1 _STROM_HEAD (\S+)/mu.exec(t)![1]!;
  markServedWithMedia(w.cwd, h);
  t = add("P0001", [obje(1, "s0001.jpg", "Josef.jpg", ["_STROM_KIND photo"]), obje(1, "grey.jpg", "list.jpg"), "1 _STORY", "2 TYPE vypraveni", "2 TEXT Josef byl tkadlec."].join("\n"))(t);
  t = add("F0001", [obje(1, "base420.jpg", "svatba.jpg", ["_PRIM Y"]), obje(1, "base444.jpg", "pozvanka.jpg"), "1 _STORY", "2 TYPE vypraveni", "2 TEXT Vzali se ve Lhotě."].join("\n"))(t);
  t = add("F0008", [obje(1, "restart.jpg", "oddaci.jpg", ["_PRIM Y"]), "1 _STORY", "2 TYPE vypraveni", "2 TEXT Potkali se na pouti."].join("\n"))(t);
  t = add("P0005", "1 EMAIL jan@@example.org")(t);
  t = add("P0015", "1 OCCU švadlena")(t);
  t = t.replace(/\n(?=0 TRLR)/u, "\n0 @H1@ _HOUSE\n1 PLAC Lhota\n1 _NUM čp. 21\n1 NAME U Lhotáků\n" + `${LIST(0, false)}\n`);
  t = inHead(t, "1 _STROM_LISTS Y");
  await send(w, t);
  await by("source", "add", "Kronika obce Lhota", "--kind", "book", "--transcript", "O rodu Lhotáků nic."); // S0007: nothing cites it
  t = t.replace(/\n(?=0 TRLR)/u, `\n${records(given(w)).find((x) => x.startsWith("0 @S0007@"))!}\n`);
  // the window loaded anew, everything in the research's own state, and one edit of it sent
  const now = head(w);
  markServedWithMedia(w.cwd, now);
  t = t.replace(/^1 _STROM_HEAD \S+/mu, `1 _STROM_HEAD ${now}`);
  t = add("P0015", "1 RELI římskokatolické")(t);
  const r = await send(w, t);
  assert.equal(r.changes.length, 1, JSON.stringify(r.changes));
  return { w, text: t, intake: r.intake };
}

let made: Promise<Matrix> | undefined;
/** A copy of the world for one case: its own folder, its own home. */
export async function matrix(before?: Row["before"]): Promise<Matrix> {
  const from = await (made ??= build());
  const m = { w: copyOf(from.w), text: from.text, intake: from.intake };
  return before ? before(m) : m;
}
export function copyOf(from: World): World {
  const w = new World();
  Object.assign(w.env, clock?.env);
  fs.rmSync(w.dir, { recursive: true, force: true });
  fs.cpSync(from.dir, w.dir, { recursive: true });
  w.cwd = path.join(w.dir, path.relative(from.dir, from.cwd));
  return w;
}

// ── the rows ─────────────────────────────────────────────────────────────────

export interface Row {
  /** What the person takes off in the app. */
  what: string;
  /** The file without it (`turn`: of the two cycles, for what has a time of its own). */
  off: (t: string, turn?: number) => string;
  /** How it is put back, where that is no plain return of the file. */
  back?: (t: string, turn?: number) => string;
  /** What the research has before it (data of an older strom). */
  before?: (m: Matrix) => Promise<Matrix>;
  /** A record gives it (or someone's own record speaks of them): so many questions instead of the deletion (rule g). */
  asks?: number;
  /**
   * An older window sends its old value: the research cannot tell it from a new edit, so it asks, this many questions,
   * and writes nothing (1.46.0; 1.45.0 wrote the old value back unasked). Another browser says nothing of a deletion.
   */
  olderAsks?: number;
  /** The same after the question was answered as the user's deletion. */
  answeredAsks?: number;
  /** The person's own is written beside what a record gives (B091): made anew each time, it has another number the second time — all else the same. */
  anew?: true;
  /** What is not so on purpose: the rules (their names in `broken`), the lines of the state it is about (none: all), why. */
  but?: { rules: RegExp; lines?: RegExp; why: string }[];
}

/** Another browser, its own data: what it has and the research not is no edit of the person's. */
const BROWSER = (t: string) => t.replace("_STROM_APP_TREE treeA", "_STROM_APP_TREE treeB");
/** The windows that have the thing from before its deletion, as each app says it: what a send of theirs is on. */
const OLDER: [string, (t: string, before: string, after: string) => string][] = [
  ["its data said older", (t, before, after) => on(t, after, before)],
  ["its data not sure", (t, _before, after) => on(t, after, "unsure")],
  ["an app before the word (3.40)", (t, _before, after) => on(t, after, "").replace("2 VERS 3.41.0", "2 VERS 3.40.0").replace(/^1 _STROM_FIELDS .*\n/mu, "")],
  ["another browser", BROWSER],
];

/** Every rule of a row, each looked at; what does not hold, by rule. */
export async function broken(row: Row): Promise<Record<string, unknown>> {
  const out: Record<string, unknown> = {};
  const meant = (rule: string) => (row.but ?? []).filter((b) => b.rules.test(rule));
  /** A difference said, but what the row means. */
  const say = (rule: string, d: unknown) => {
    if (!meant(rule).some((b) => !b.lines)) out[rule] ??= d;
  };
  const same = (rule: string, w: World, is: string[], start?: string[]) => {
    const less = (x: string[]) => x.filter((l) => !meant(rule).some((b) => b.lines?.test(l)));
    // (`start`: what was there before — a number not of it is only "a new one")
    const had = new Set(start?.join("\n").match(/(?<!\p{L})[EF]\p{N}{4,}/gu));
    const unnumbered = (x: string[]) => (row.anew && start ? x.map((l) => l.replace(/(?<!\p{L})([EF])\p{N}{4,}/gu, (id, k) => (had.has(id) ? id : `${k} new`))).sort() : x);
    const [a, b] = [unnumbered(less(is)), unnumbered(less(state(w)))];
    if (JSON.stringify(a) !== JSON.stringify(b)) say(rule, changed(a, b));
  };
  const none = (rule: string, r: Sent) => {
    if (r.changes.length) say(`${rule} changes`, r.changes.map((c) => `${c.kind} ${c.action} ${c.family ?? c.person ?? ""}`));
  };
  const quiet = (rule: string, w: World, n = 0) => {
    const x = waits(w);
    if (x.length !== n) say(`${rule} waits`, x.map((c) => c.title));
  };
  const back = row.back ?? ((t: string) => t);
  const start = () => matrix(row.before);
  const asks = row.asks ?? 0;

  // taken off, sent, put back, sent; twice; and nothing sent in between
  {
    const { w, text, intake } = await start();
    try {
      const was = state(w);
      const idle = await send(w, on(text, intake));
      none("unsent", idle);
      same("unsent", w, was);
      let at = idle.intake;
      let away: string[] | undefined;
      for (const [n, turn] of ["", "twice "].entries()) {
        const gone = await send(w, on(row.off(text, n), at));
        quiet(`${turn}sent`, w, asks);
        if (asks) same(`${turn}asked`, w, was);
        else if (away) same("twice sent", w, away, was);
        else if (JSON.stringify(state(w)) === JSON.stringify(was)) say("sent", "nothing taken off");
        away ??= state(w);
        if (!asks && !n) {
          const d = changed(was, away);
          const place = (l: string) => l.slice(0, l.indexOf(" {"));
          const took = [...d.gone.map(place), ...d.came.map((l) => `+ ${place(l)}`)];
          if (JSON.stringify(took) !== JSON.stringify(TAKES[row.what] ?? [])) say("takes", took);
        }
        const again = await send(w, on(row.off(text, n), gone.intake));
        none(`${turn}again`, again);
        same(`${turn}again`, w, away, was);
        quiet(`${turn}again`, w, asks);
        const r = await send(w, on(back(text, n), again.intake));
        same(`${turn}back`, w, was);
        quiet(`${turn}back`, w);
        const more = await send(w, on(back(text, n), r.intake));
        none(`${turn}backAgain`, more);
        same(`${turn}backAgain`, w, was);
        at = more.intake;
      }
      const check = await w.run(["check"]);
      if (check.code !== 0) out.check = check.out;
    } finally {
      w.cleanup();
    }
  }
  // the first send of a window that only loaded the research (no send of its tree yet): never passed over in silence —
  // taken off or asked — and put back it is all as before
  for (const answer of [false, true]) {
    const { w, text } = await start();
    try {
      const was = state(w);
      const now = head(w);
      markServedWithMedia(w.cwd, now);
      const t = text.replace(/^1 _STROM_HEAD \S+/mu, `1 _STROM_HEAD ${now}`).replace("_STROM_APP_TREE treeA", "_STROM_APP_TREE treeC");
      const gone = await send(w, row.off(t));
      const asked = waits(w);
      if (!answer && !asked.length && JSON.stringify(state(w)) === JSON.stringify(was)) say("first", "nothing taken off, nothing asked");
      if (answer && !asked.length) continue;
      if (answer) for (const x of asked) await w.ok(["conflict", "resolve", x.id, "--take", "user", "--reasoning", "je to tak"], PERSON);
      const rule = answer ? "first answered" : "first";
      const r = await send(w, on(back(t), gone.intake));
      same(`${rule}, back`, w, was);
      quiet(`${rule}, back`, w);
      none(`${rule}, back again`, await send(w, on(back(t), r.intake)));
      same(`${rule}, back again`, w, was);
    } finally {
      w.cleanup();
    }
  }
  // a window with the data from before: neither the same tree nor another edit brings it back or takes more
  {
    const { w: first, text, intake } = await start();
    const was = state(first);
    try {
      const gone = await send(first, on(row.off(text), intake));
      for (const [who, said] of OLDER) {
        const w = copyOf(first);
        try {
          let at = gone.intake;
          for (const edit of [false, true]) {
            const before = state(w);
            const words = `older: ${who}${edit ? ", another edit" : ""}`;
            const r = await send(w, said(edit ? add("P0006", "1 OCCU mlynář")(text) : text, intake, at));
            at = r.intake;
            quiet(words, w, asks + (said === BROWSER ? 0 : (row.olderAsks ?? 0)));
            const d = changed(before, state(w));
            const mine = d.came.filter((x) => !(edit && /^P0006 events E\d+ /u.test(x)) && !meant(words).some((b) => b.lines?.test(x)));
            d.gone = d.gone.filter((x) => !meant(words).some((b) => b.lines?.test(x)));
            if (d.gone.length || mine.length || (edit && !d.came.some((x) => /^P0006 events E/u.test(x)))) say(words, d);
          }
        } finally {
          w.cleanup();
        }
      }
      // the undo of the deletion
      if (!gone.input) say("undo", "no input to undo");
      else {
        await undo(first, gone.input);
        same("undo", first, was);
        quiet("undo", first);
      }
    } finally {
      first.cleanup();
    }
  }
  // the undo of its return
  {
    const { w, text, intake } = await start();
    try {
      const gone = await send(w, on(row.off(text), intake));
      const away = state(w);
      const r = await send(w, on(back(text), gone.intake));
      if (!r.input) say("undoBack", "no input to undo");
      else {
        await undo(w, r.input);
        same("undoBack", w, away);
        quiet("undoBack", w, asks);
      }
    } finally {
      w.cleanup();
    }
  }
  // asked: put back after each answer
  if (asks)
    for (const take of ["user", "research"]) {
      const { w, text, intake } = await start();
      try {
        const was = state(w);
        const gone = await send(w, on(row.off(text), intake));
        for (const x of waits(w)) await w.ok(["conflict", "resolve", x.id, "--take", take, "--reasoning", "je to tak"], PERSON);
        const now = JSON.stringify(state(w)) === JSON.stringify(was);
        if (now === (take === "user")) out[`answered ${take}`] = now ? "still there" : changed(was, state(w));
        const r = await send(w, on(back(text), gone.intake));
        same(`answered ${take}, back`, w, was);
        quiet(`answered ${take}, back`, w);
        none(`answered ${take}, back again`, await send(w, on(back(text), r.intake)));
        same(`answered ${take}, back again`, w, was);
      } finally {
        w.cleanup();
      }
    }
  // asked and taken off by the answer: a window with the data from before does not bring it back, with another edit either
  if (asks) {
    const { w: first, text, intake } = await start();
    try {
      const gone = await send(first, on(row.off(text), intake));
      for (const x of waits(first)) await first.ok(["conflict", "resolve", x.id, "--take", "user", "--reasoning", "je to tak"], PERSON);
      for (const [who, said] of OLDER) {
        const w = copyOf(first);
        try {
          let at = gone.intake;
          for (const edit of [false, true]) {
            const before = state(w);
            const words = `answered user, older: ${who}${edit ? ", another edit" : ""}`;
            const r = await send(w, said(edit ? add("P0006", "1 OCCU mlynář")(text) : text, intake, at));
            at = r.intake;
            quiet(words, w, said === BROWSER ? 0 : (row.answeredAsks ?? 0));
            const d = changed(before, state(w));
            const mine = d.came.filter((x) => !(edit && /^P0006 events E\d+ /u.test(x)));
            if (d.gone.length || mine.length || (edit && !d.came.some((x) => /^P0006 events E/u.test(x)))) say(words, d);
          }
        } finally {
          w.cleanup();
        }
      }
    } finally {
      first.cleanup();
    }
  }
  return out;
}

/** The wedding of F0007 withdrawn and written once more, as a strom before 1.46.0 left it when its couple came back. */
async function weddingAgain({ w, text, intake }: Matrix): Promise<Matrix> {
  await w.ok(["event", "retract", "E14", "--reason", "odebráno v aplikaci Strom"], PERSON);
  const e = (await w.ok(["event", "add", "F7", "MARR", "--date", "1890", "--place", "Lhota", "--json"], PERSON)).json;
  const id = /E\d{4}/u.exec(JSON.stringify(e))![0];
  const now = head(w);
  markServedWithMedia(w.cwd, now);
  const t = text.replace(/^1 _STROM_HEAD \S+/mu, `1 _STROM_HEAD ${now}`).replace("_STROM_EID E0014", `_STROM_EID ${id}`);
  const r = await send(w, on(t, intake));
  assert.deepEqual(r.changes, []);
  return { w, text: t, intake: r.intake };
}

const H1 = (t: string) => t.replace(/\n0 @H1@ _HOUSE(?:\n[1-9][^\n]*)*/u, "");
// What is not so on purpose, or was so before these rules (1.45.0 the same) and only says more, loses nothing:
/** A part of a fact taken off and put back is an edit and an edit back: the fact stands and cites the app's sync from then on. */
const EDITED = [{ rules: /^(twice )?(sent|again|back|backAgain)$|^undoBack$|^first( answered)?, back( again)?$/u, lines: /^P0002 events E000[45] citations #1 .*"source":"S0006"/u, why: "an edit of a value of the app cites its sync, the edit back too (the undo takes it off again)" }];
/** A source cited again after it was taken off reads as the person's own reading of the record: noted at it, the research is to read it. */
const READ = [{ rules: /./u, lines: /^(S0003 notes #1|T000[1-4]) /u, why: "a citation the user gives a record is a reading of theirs: a note at the source, tasks to verify it" }];
/** A source is the research's: the app taking it out with every citation is said, never written. */
const SOURCE = [{ rules: /^(twice )?sent$|changes$|^undo(Back)?$|^first$/u, why: "a source of the research deleted whole in the app is only reported (cite.sourceRemoved)" }];
/** An app before _STROM_BASE says nothing of a file: one it has and the research not is a new one, as in 1.45.0. */
const FILES = [{ rules: /^older: an app before the word \(3\.40\)$/u, lines: /^I000[2-5] /u, why: "a file of an app before 3.41 cannot be told from one added again" }];
/** Lists are the app's own records, the later time holds: a send of nothing else writes no input. */
const LISTS = [{ rules: /^undo(Back)?$/u, why: "lists are merged by their time (apprecords.ts), no part of a send's undo" }];

/** A fact with every field emptied, as the app sends one it deleted that something is left of: its kind, sources and witnesses. */
const emptied = (ref: string, tag: string) => (t: string) =>
  inRecord(t, ref, (r) => r.replace(new RegExp(`\\n1 ${tag}(?: Y)?(?:\\n[2-9][^\\n]*)*`, "u"), (fact) => fact.replace(/\n2 (?:DATE|PLAC|CAUS|AGE|NOTE|_HOUSE)\b[^\n]*(?:\n[3-9][^\n]*)*/gu, "")));

export const ROWS: Row[] = [
  // facts
  { what: "a plain fact", off: off("P0005", /^1 EDUC/u), olderAsks: 1 },
  { what: "an occupation", off: off("P0001", /^1 OCCU/u), olderAsks: 1 },
  { what: "a birth", off: off("P0002", /^1 BIRT/u), olderAsks: 1 },
  { what: "a birth a record gives", off: off("P0001", /^1 BIRT/u), asks: 1, answeredAsks: 1 },
  { what: "a death", off: off("P0002", /^1 DEAT/u), olderAsks: 1 },
  { what: "a death with its place, note and cited source", off: off("P0001", /^1 DEAT/u), olderAsks: 1 },
  { what: "the date of a death", off: (t) => inRecord(t, "P0002", (r) => r.replace(/\n2 DATE 1870/u, "")), olderAsks: 1, but: EDITED },
  { what: "the place of a birth", off: off("P0002", /^2 PLAC Lhota/u), olderAsks: 1, but: EDITED },
  { what: "the cause of a death", off: off("P0002", /^2 CAUS/u), olderAsks: 1, but: EDITED },
  // what the app leaves of a fact with sources (1223 N5)
  { what: "a birth a record gives, its fields emptied", off: emptied("P0001", "BIRT"), asks: 1, answeredAsks: 1 },
  { what: "a wedding a record gives, its fields emptied", off: emptied("F0006", "MARR"), asks: 1, answeredAsks: 1 },
  { what: "a wedding with a witness and a source, its fields emptied", off: emptied("F0001", "MARR"), olderAsks: 1 },
  { what: "the date of a birth a record gives", off: (t) => inRecord(t, "P0001", (r) => r.replace(/\n2 DATE 1812/u, "")), olderAsks: 1, anew: true },
  // names, notes, sources
  { what: "another name", off: off("P0001", /^1 NAME Jozef/u) },
  { what: "another name a record gives", off: off("P0001", /^1 NAME Joseph/u), asks: 1 },
  { what: "a note of a person", off: off("P0002", /^1 NOTE/u) },
  { what: "a note of a fact", off: (t) => inRecord(t, "P0001", (r) => r.replace("\n3 CONT Zemřel doma.", "")), olderAsks: 1 },
  { what: "a note of a couple", off: off("F0001", /^1 NOTE/u) },
  { what: "a citation", off: off("P0001", /^2 SOUR @S0003@/u), olderAsks: 2, but: READ },
  { what: "the citation of a wedding", off: off("F0008", /^2 SOUR @S0005@/u), olderAsks: 1 },
  { what: "a source with its citations", off: (t) => withoutRecord("S0003")(t.replace(/\n2 SOUR @S0003@(?:\n[3-9][^\n]*)*/gu, "")), but: SOURCE },
  { what: "a source nothing cites", off: withoutRecord("S0007"), but: SOURCE },
  { what: "an e-mail", off: off("P0005", /^1 EMAIL/u), olderAsks: 1 },
  // files, stories, houses, lists
  { what: "a portrait", off: off("P0001", /^1 OBJE/u), but: FILES },
  { what: "an attachment", off: (t) => inRecord(t, "P0001", (r) => r.replace(/\n1 OBJE(?:\n[2-9][^\n]*)*\n2 TITL list\.jpg/u, "")), but: FILES },
  { what: "a photo of a couple", off: off("F0001", /^1 OBJE/u), but: FILES },
  { what: "a story of a person", off: off("P0001", /^1 _STORY/u), olderAsks: 1 },
  { what: "a story of a couple", off: off("F0001", /^1 _STORY/u), olderAsks: 1 },
  { what: "a residence", off: off("P0004", /^1 RESI/u), olderAsks: 1 },
  { what: "the name of a house", off: (t) => t.replace("\n1 NAME U Lhotáků", ""), olderAsks: 1 },
  { what: "a house", off: H1, olderAsks: 1 },
  { what: "a list", off: (t, turn = 0) => list(1 + 2 * turn, true)(t), back: (t, turn = 0) => list(2 + 2 * turn, false)(t), but: LISTS },
  // (the app's undo of its deletion gives a list its old time back)
  { what: "a list, back by an undo", off: (t, turn = 0) => list(1 + turn, true)(t), but: LISTS },
  // couples
  { what: "a wedding", off: off("F0001", /^1 MARR/u), olderAsks: 1 },
  { what: "a wedding a record gives", off: off("F0006", /^1 MARR/u), asks: 1, answeredAsks: 1 },
  { what: "a divorce", off: off("F0004", /^1 DIV/u), olderAsks: 1 },
  { what: "a couple of nothing", off: withoutRecord("F0002") },
  { what: "a couple with a wedding and a divorce", off: withoutRecord("F0004") },
  { what: "a second marriage", off: withoutRecord("F0005") },
  { what: "a couple a record gives", off: withoutRecord("F0006"), asks: 1 },
  { what: "a couple with children", off: noCouple("F0003") },
  { what: "a couple with children, a wedding, a note, a story and files", off: noCouple("F0001"), olderAsks: 2, but: FILES },
  // families
  { what: "a partner of parents", off: withoutPartner("F0003", "P0008") },
  { what: "a partner of parents with a wedding, a note, a story and files", off: withoutPartner("F0001", "P0002"), asks: 1 },
  { what: "the partner of two marriages out of the first", off: withoutPartner("F0001", "P0001"), asks: 1 },
  { what: "a child", off: off("F0001", /^1 CHIL @P0004@/u), olderAsks: 1 },
  { what: "a child a record gives", off: off("F0001", /^1 CHIL @P0003@/u), asks: 1, answeredAsks: 1 },
  { what: "the only child: both parents off it", off: off("F0003", /^1 CHIL/u), olderAsks: 1 },
  { what: "one parent off a child", off: (t) => off("F0001", /^1 CHIL @P0004@/u)(t).replace(/\n(?=0 TRLR)/u, "\n0 @X9@ FAM\n1 WIFE @P0002@\n1 CHIL @P0004@\n"), olderAsks: 1, anew: true },
  { what: "two children off their parents, the couple with the third", off: (t) => noCouple("F0011")(off("F0011", /^1 CHIL @P0027@/u, /^1 CHIL @P0028@/u)(t)), olderAsks: 2 },
  { what: "all children off their parents, and their partnership", off: withoutRecord("F0011") },
  // people
  { what: "someone without a family", off: withoutPerson("P0005") },
  { what: "a child of a family", off: withoutPerson("P0010") },
  // (their marriage without children goes with them, as in the app; one a record gives: with the answer about them)
  { what: "a partner without children", off: withoutPerson("P0012") },
  // (its photo stays with the withdrawn couple, as a removed person's files with them: out of the file, back with it)
  { what: "a partner without children, with a wedding, a divorce, a note, a story and a photo", off: withoutPerson("P0020") },
  { what: "a partner without children, with a divorce alone", off: withoutPerson("P0024") },
  { what: "a second wife without children", off: withoutPerson("P0013") },
  { what: "a partner without children, the wedding a record gives", off: withoutPerson("P0015"), asks: 1 },
  { what: "a partner without children, the divorce a record gives", off: withoutPerson("P0021"), asks: 1 },
  { what: "a man of two marriages, the second without children", off: withoutPerson("P0001"), asks: 1 },
  { what: "a mother with her family", off: withoutPerson("P0002"), asks: 1 },
  { what: "someone a record gives", off: withoutPerson("P0003"), asks: 1 },
  // two deletions of one send
  { what: "the only child off its parents, and their marriage", off: withoutRecord("F0007") },
  { what: "the same, the wedding there once more from before 1.46.0, taken back", off: withoutRecord("F0007"), before: weddingAgain },
  { what: "a child and the partnership of its parents", off: (t) => noCouple("F0001")(off("F0001", /^1 CHIL @P0004@/u)(t)), olderAsks: 3, but: FILES },
  { what: "a wedding and a divorce of one couple", off: off("F0004", /^1 MARR/u, /^1 DIV/u), olderAsks: 2 },
  { what: "someone, and a couple of others", off: (t) => withoutRecord("F0002")(withoutPerson("P0012")(t)) },
  { what: "both of a couple without children", off: (t) => withoutPerson("P0012")(withoutRecord("P0011")(t).replace("\n1 HUSB @P0011@", "")) },
  { what: "a partner without children, and their wedding", off: (t) => withoutPerson("P0012")(off("F0004", /^1 MARR/u)(t)) },
  { what: "a father and his only child", off: (t) => withoutPerson("P0016")(withoutPerson("P0018")(t)) },
  { what: "a partner of parents, and the birth of the other", off: (t) => off("P0009", /^1 BIRT/u)(withoutPartner("F0003", "P0008")(t)), olderAsks: 1 },
];

/** What each deletion takes, and nothing else: the lines of the state gone, and come (+, what is left of a record). */
export const TAKES: Record<string, string[]> = {
  // (the record's birth is kept withdrawn with its source, the person's own of no source of the record's in its place)
  "the date of a birth a record gives": ["P0001 events E0001 citations #1", "P0001 events E0001", "+ P0001 events E0023 citations #1", "+ P0001 events E0023"],
  "one parent off a child": ["F0001 children #2", "+ F0012 children #1", "+ F0012 citations #1", "+ F0012"],
  "a plain fact": ["P0005 events E0008"],
  "an occupation": ["P0001 events E0002"],
  "a birth": ["P0002 events E0004"],
  "a death": ["P0002 events E0005"],
  "a death with its place, note and cited source": ["P0001 events E0003 citations #1", "P0001 events E0003"],
  "the date of a death": ["P0002 events E0005", "+ P0002 events E0005 citations #1", "+ P0002 events E0005"],
  "the place of a birth": ["P0002 events E0004", "+ P0002 events E0004 citations #1", "+ P0002 events E0004"],
  "the cause of a death": ["P0002 events E0005", "+ P0002 events E0005"],
  "another name": ["P0001 names #3"],
  "a note of a person": ["P0002 notes #1"],
  "a note of a fact": ["P0001 events E0003", "+ P0001 events E0003"],
  "a note of a couple": ["F0001 notes #1"],
  "a citation": ["P0001 events E0003 citations #1", "+ P0001 events E0003 uncited #1"],
  "the citation of a wedding": ["F0008 events E0016 citations #1", "+ F0008 events E0016 uncited #1"],
  "a wedding with a witness and a source, its fields emptied": ["F0001 events E0009 citations #1", "F0001 events E0009 participants #1", "F0001 events E0009"],
  "an e-mail": ["P0005", "+ P0005"],
  "a portrait": ["I0002 links #1", "I0002"],
  "an attachment": ["I0003 links #1", "I0003"],
  "a photo of a couple": ["I0004 links #1", "I0004", "I0005 links #1", "+ I0005 links #1"],
  "a story of a person": ["P0001", "+ P0001"],
  "a story of a couple": ["F0001", "+ F0001"],
  "a residence": ["P0004 events E0007"],
  "the name of a house": ["A0001", "+ A0001"],
  "a house": ["A0001", "+ A0001"],
  "a list": ["data/app/lists.json items l-1", "+ data/app/lists.json items l-1"],
  "a list, back by an undo": ["data/app/lists.json items l-1", "+ data/app/lists.json items l-1"],
  "two children off their parents, the couple with the third": ["F0011 children #1", "F0011 children #2", "F0011 children #3", "F0011", "+ F0011 children #1", "+ F0011"],
  "all children off their parents, and their partnership": ["F0011 children #1", "F0011 children #2", "F0011 children #3", "F0011"],
  "a wedding": ["F0001 events E0009 citations #1", "F0001 events E0009 participants #1", "F0001 events E0009"],
  "a divorce": ["F0004 events E0011"],
  "a couple of nothing": ["F0002"],
  "a couple with a wedding and a divorce": ["F0004 events E0010 citations #1", "F0004 events E0010", "F0004 events E0011", "F0004"],
  "a second marriage": ["F0005 events E0012", "F0005"],
  "a couple with children": ["F0003", "+ F0003"],
  "a couple with children, a wedding, a note, a story and files": ["F0001 events E0009 citations #1", "F0001 events E0009 participants #1", "F0001 events E0009", "F0001 notes #1", "F0001", "I0004 links #1", "I0004", "I0005 links #1", "I0005", "+ F0001"],
  "a partner of parents": ["F0003", "+ F0003"],
  "a child": ["F0001 children #2"],
  "the only child: both parents off it": ["F0003 children #1"],
  "someone without a family": ["P0005 names #1", "P0005 events E0008", "P0005"],
  "a child of a family": ["P0010 names #1", "P0010"],
  "a partner without children": ["F0004 events E0010 citations #1", "F0004 events E0010", "F0004 events E0011", "F0004", "P0012 names #1", "P0012"],
  "a partner without children, with a wedding, a divorce, a note, a story and a photo": ["F0008 events E0016 citations #1", "F0008 events E0016 participants #1", "F0008 events E0016", "F0008 events E0017", "F0008 notes #1", "F0008", "P0020 names #1", "P0020"],
  "a partner without children, with a divorce alone": ["F0010 events E0020", "F0010", "P0024 names #1", "P0024"],
  "a second wife without children": ["F0005 events E0012", "F0005", "P0013 names #1", "P0013"],
  "both of a couple without children": ["F0004 events E0010 citations #1", "F0004 events E0010", "F0004 events E0011", "F0004", "P0011 names #1", "P0011", "P0012 names #1", "P0012"],
  "a partner without children, and their wedding": ["F0004 events E0010 citations #1", "F0004 events E0010", "F0004 events E0011", "F0004", "P0012 names #1", "P0012"],
  "a father and his only child": ["F0007 children #1", "F0007 events E0014", "F0007", "P0016 names #1", "P0016", "P0018 names #1", "P0018"],
  "the only child off its parents, and their marriage": ["F0007 children #1", "F0007 events E0014", "F0007"],
  "the same, the wedding there once more from before 1.46.0, taken back": ["F0007 children #1", "F0007 events E0023", "F0007"],
  "a child and the partnership of its parents": ["F0001 children #2", "F0001 events E0009 citations #1", "F0001 events E0009 participants #1", "F0001 events E0009", "F0001 notes #1", "F0001", "I0004 links #1", "I0004", "I0005 links #1", "I0005", "+ F0001"],
  "a wedding and a divorce of one couple": ["F0004 events E0010 citations #1", "F0004 events E0010", "F0004 events E0011"],
  "someone, and a couple of others": ["F0002", "F0004 events E0010 citations #1", "F0004 events E0010", "F0004 events E0011", "F0004", "P0012 names #1", "P0012"],
  "a partner of parents, and the birth of the other": ["F0003", "P0009 events E0015", "+ F0003"],
};

/** The rows of one file of the matrix (they run side by side): every rule holds, or the row says why not. */
export function runs(part: number, parts: number): void {
  for (const row of ROWS.filter((_, i) => i % parts === part))
    test(`deleted in the app and put back, the whole research the same: ${row.what}`, { skip: !hasGit, timeout: 180_000 }, async () => {
      assert.deepEqual(await broken(row), {});
    });
}

// ── sequences ────────────────────────────────────────────────────────────────

/** Numbers from a seed, always the same (mulberry32). */
export function random(seed: number): (n: number) => number {
  let a = seed * 0x9e3779b1;
  return (n) => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) % n;
  };
}
/** The rows that may meet in one file: put back by the plain return of the file, nothing of theirs different on purpose. */
const MEET = ROWS.filter((r) => !r.but && !r.back && !r.before);

/**
 * Deletions and returns of a window by chance: of several things at once, sent or not in between, some questions
 * answered. With everything back the research is as it was, nothing asks and a repeated send says nothing. What does not
 * hold, with the steps that led there; undefined: all holds.
 */
export async function sequence(seed: number, steps = 6): Promise<Record<string, unknown> | undefined> {
  const pick = random(seed);
  const { w, text, intake } = await matrix();
  const did: string[] = [];
  try {
    const was = state(w);
    let at = intake;
    let off: Row[] = [];
    // (no children left and no couple, or children of nobody: the app has no such family)
    // (nor one who names somebody deleted)
    const file = (rows: Row[]) => {
      const text1 = rows.reduce((t, r) => r.off(t), text).replace(/\n+$/u, "");
      const there = new Set([...text1.matchAll(/^0 (@[^@]+@) INDI/gmu)].map((m) => m[1]!));
      return `${records(text1.replace(/\n1 (?:HUSB|WIFE|CHIL) (@[^@]+@)(?:\n[2-9][^\n]*)*/gu, (l, who: string) => (there.has(who) ? l : ""))).filter((r) => !/^0 @[^@]+@ FAM/u.test(r) || (/\n1 (?:HUSB|WIFE) /u.test(r) && (/\n1 CHIL /u.test(r) || !/\n1 _STROM_NO_COUPLE/u.test(r)))).join("\n")}\n`;
    };
    const go = async (rows: Row[]) => {
      off = rows;
      const r = await send(w, on(file(off), at));
      at = r.intake;
      const lost = lostFacts(w, file(off), r.changes);
      if (lost.length) return { steps: did, lost };
      const left = state(w);
      const again = await send(w, on(file(off), at));
      at = again.intake;
      if (again.changes.length) return { steps: did, again: again.changes.map((c) => `${c.kind} ${c.action} ${c.code ?? ""} ${c.family ?? c.person ?? ""}`) };
      if (JSON.stringify(left) !== JSON.stringify(state(w))) return { steps: did, again: changed(left, state(w)) };
      return undefined;
    };
    for (let i = 0; i < steps; i++) {
      let next = [...off];
      for (let n = 1 + pick(3); n; n--) {
        const back = next.length > 0 && pick(5) < 2;
        const row = back ? next[pick(next.length)]! : MEET[pick(MEET.length)]!;
        if (!back && next.includes(row)) continue;
        const tried = back ? next.filter((x) => x !== row) : [...next, row];
        // (two that touch one thing do not go together: the second finds nothing to take off)
        try {
          if (!back && file(tried) === file(next)) continue;
          file(tried);
        } catch {
          continue;
        }
        next = tried;
        did.push(`${back ? "back" : "off"}: ${row.what}`);
      }
      const bad = await go(next);
      if (bad) return bad;
      did.push("sent");
      for (const x of waits(w))
        if (pick(3) === 0) {
          const take = pick(2) ? "user" : "research";
          const r = await w.run(["conflict", "resolve", x.id, "--take", take, "--reasoning", "je to tak"], PERSON);
          did.push(`answered ${take}: ${x.title}${r.code ? ` → ${r.err.slice(0, 200)}` : ""}`);
        }
    }
    did.push("everything back");
    const bad = await go([]);
    if (bad) return bad;
    const d = changed(was, state(w));
    if (d.gone.length || d.came.length) return { steps: did, ...d };
    if (waits(w).length) return { steps: did, waits: waits(w).map((x) => x.title) };
    return undefined;
  } finally {
    w.cleanup();
  }
}
