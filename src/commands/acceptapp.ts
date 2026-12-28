// What taking in the result of a task would do (core/taskplan.ts), as the Strom app shows it before the person decides
// (spec 201 U5, `strom handover look plan`): the same plan as strom task accept reads, each item with a key that stays
// from reading to reading — the numbers are of one plan alone. Values are words in the research's language, whole
// (core/taskplan.ts cuts nothing, the app shows them as somebody else's); people of this research by their IDs, a new one
// by the name alone: it has no ID here yet. Reads only.

import path from "node:path";
import { humanDate, eventName, humanPlace } from "../cli/human.ts";
import { StromError } from "../core/errors.ts";
import { yearLabel } from "../core/gdate.ts";
import { fileGone, fileRefusal, wholeAside } from "../core/handin.ts";
import { takenResults, type Handover } from "../core/handover.ts";
import type { AnyRecord, Citation, Event, Person, Source, Task } from "../core/model.ts";
import { birthEvent, deathEvent, displayName } from "../core/people.ts";
import { wentOut, type WentOut } from "../core/taskbase.ts";
import { sha256 } from "../core/taskpack.ts";
import { planResult, skippable, tasksOf, type PlanEntry, type PlanItem, type PlanTask, type TaskPlan } from "../core/taskplan.ts";
import { handedOver, isTheirs, openResult, type HandedOver, type ResultFile, type TakenResult } from "../core/taskresultin.ts";
import { clipText } from "../core/text.ts";
import type { KnownTree, Tree } from "../core/tree.ts";
import { Said } from "./taskplansaid.ts";

/** The new ones of one answer; the bytes of an answer; the characters of somebody else's text, and of one when there is too much. */
export const NEW_PAGE = 200;
const ANSWER_MAX = 4 * 1024 * 1024;
const TEXT_MAX = 4000;
const TEXT_LESS = [600, 120];
const NAME_MAX = 120;
const TITLE_MAX = 200;
const REASON_MAX = 240;

type Json = Record<string, unknown>;
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const nothing = (v: unknown): boolean => v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length) || (isObj(v) && !Object.keys(v).length);
const last = (field: string): string => field.slice(field.lastIndexOf(".") + 1);

export interface PlanPerson { id: string | null; name: string; born?: string; died?: string }
export interface PlanChangeSaid extends Json { n: number; key: string; sort: string }
export interface PlanSameSaid extends Json { n: number; key: string }

/** The plan as the app reads it (its `new` whole, however many). */
export interface AppPlan {
  base: string;
  result: { id: string; n: number; done: boolean; from: { name: string; kind: "person" | "computer" }; at: string };
  /** Of several also whether each comes back done, and that one was taken in with an earlier result (`told`). */
  tasks: { id: string; what: string; state: string; done?: boolean; told?: true }[];
  counts: { new: number; changes: number; same: number; conflicts: number; leads: number; notes: number };
  new: Json[];
  changes: PlanChangeSaid[];
  same: PlanSameSaid[];
  conflicts: Json[];
  leads: Json[];
  notes: Json[];
  again: { at: string } | null;
  before: { n: number; at: string; notTaken: number } | null;
  leftOut: number;
}

/** What an item is known by in the app: the same in every reading of the same file. */
export const keySaid = (key: string): string => sha256(key).slice(0, 12);

/** The kinds of facts by the app's words of them. */
const EVENT: Record<string, string> = {
  BIRT: "birth", CHR: "baptism", BAPM: "baptism", DEAT: "death", BURI: "burial", CREM: "cremation", MARR: "marriage", DIV: "divorce", ENGA: "engagement", MARB: "banns",
  MARL: "marriageLicence", MARC: "marriageContract", MARS: "marriageSettlement", DIVF: "divorceFiled", ANUL: "annulment", OCCU: "occupation", RESI: "residence", EMIG: "emigration",
  IMMI: "immigration", EDUC: "education", RELI: "religion", CONF: "confirmation", FCOM: "firstCommunion", BARM: "barMitzvah", BASM: "batMitzvah", ORDN: "ordination", ADOP: "adoption",
  NATU: "naturalization", WILL: "will", PROB: "probate", TITL: "title", NATI: "nationality", CENS: "census", _MILT: "military",
};
const NAMED: Record<string, string> = { names: "name", label: "name" };

/** What the app shows is whole and unquoted: whose words they are it says beside them. */
export class SaidToApp extends Said {
  private readonly files: ReadonlySet<string>;
  /** The number here → the one in the file, of a scan known here already. */
  private readonly inFile: ReadonlyMap<string, string>;

  constructor(tree: Tree, plan: TaskPlan, files: ReadonlySet<string>) {
    super(tree, plan, tree.lang, true);
    this.files = files;
    this.inFile = new Map(plan.known.map((k) => [k.is, k.id]));
  }

  override short(s: string, _max = 0): string {
    return s.normalize("NFC").replace(/\r\n?/gu, "\n").replace(/(?!\n)\p{Cc}/gu, " ").trim();
  }
  protected override quoted(s: string): string {
    return s;
  }
  protected override tagged(name: string): string {
    return name;
  }

  name(id: string, max = NAME_MAX): string {
    return clipText(this.who(id).replace(/\s+/gu, " "), max).text;
  }

  person(id: string): PlanPerson {
    const r = this.record(id);
    const p = r?.type === "person" ? r : undefined;
    const [b, d] = p ? [birthEvent(p)?.date, deathEvent(p)?.date].map((x) => (x ? yearLabel(x) : undefined)) : [];
    return { id: p && !isTheirs(id) ? id : null, name: clipText(p ? displayName(p) : this.who(id), NAME_MAX).text || "?", ...(b ? { born: b } : {}), ...(d ? { died: d } : {}) };
  }

  /** Whose it is, by the name alone: the years are said only where two people are told apart. */
  about(id: string): PlanPerson {
    const { id: is, name } = this.person(id);
    return { id: is, name };
  }

  scanOf(s: AnyRecord | undefined): string | undefined {
    const all = s?.type === "source" ? [...(s.clips ?? []).map((c) => c.media), ...(s.media ?? [])] : s?.type === "media" ? [s.id] : [];
    return all.map((m) => (this.files.has(m) ? m : this.inFile.get(m))).find((m) => m !== undefined && this.files.has(m));
  }

  sourceOf(s: Source, locator?: string): Json {
    const book = s.recordset ? this.record(s.recordset) : undefined;
    const page = s.folio ?? s.locator ?? locator ?? s.image;
    return { title: clipText(this.short(book?.type === "recordset" ? book.title : s.title).replace(/\s+/gu, " "), TITLE_MAX).text, ...(page ? { page: clipText(this.short(page), 80).text } : {}) };
  }

  /** What a value rests on: its first source, and its scan where the file has one. */
  rests(cites: readonly Citation[] | undefined): Json {
    const all = (cites ?? []).flatMap((c) => {
      const s = this.record(c.source);
      return s?.type === "source" ? [{ s, c }] : [];
    });
    const x = all.find(({ s }) => this.scanOf(s)) ?? all[0];
    if (!x) return {};
    const scan = this.scanOf(x.s);
    return { source: this.sourceOf(x.s, x.c.locator), ...(scan ? { scan } : {}) };
  }

  /** The field by a code of the app's: "birth.date", "names.given", "source.folio". */
  code(x: Pick<PlanEntry, "type" | "kind" | "field">): string {
    const f = last(x.field);
    const name = NAMED[f] ?? f;
    if (x.kind) return `${EVENT[x.kind] ?? "custom"}${x.field === "events" ? "" : `.${name}`}`;
    return x.type === "person" || x.type === "family" ? name : [x.type, name].filter(Boolean).join(".");
  }

  /** Whom or what it is about: a person, two partners by their names, any other record by its name. */
  subject(x: Pick<PlanEntry, "id" | "type">): Json {
    return x.type === "person" || x.type === "family" ? { person: this.about(x.id) } : { title: this.name(x.id, TITLE_MAX) };
  }

  said(field: string, v: unknown): string | undefined {
    // a whole fact: what it is says `field`
    if (last(field) === "events" && isObj(v) && typeof v.kind === "string") return this.ofFact(v as unknown as Event).value;
    return nothing(v) ? undefined : this.value(last(field), v) || undefined;
  }

  /** A fact without its name, which `field` says: "14. 3. 1843, Lhota". */
  ofFact(e: Event): { field: string; value?: string } {
    const said = [["date", e.date ? humanDate(e.date, this.lang) : ""], ["value", e.value ? this.value("value", e.value) : ""], ["place", humanPlace(e.place, e.house, this.lang)]].filter(([, v]) => v) as [string, string][];
    const value = said.map(([, v]) => v).join(", ");
    const kind = EVENT[e.kind] ?? "custom";
    return { field: said.length === 1 && said[0]![0] !== "value" ? `${kind}.${said[0]![0]}` : kind, ...(value ? { value } : {}) };
  }
}

/** Words out of a note, an answer, a decision or a lesson. */
const textOf = (v: unknown): string => {
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.map(textOf).filter(Boolean).join("\n");
  if (!isObj(v)) return "";
  const said = ["text", "decision", "resolution", "reasoning", "chosen", "rule", "detail"].map((k) => v[k]).filter((x): x is string => typeof x === "string" && x.trim() !== "");
  return said.join("\n");
};

/** `max`: the characters of one text of somebody else's. */
function saidWith(tree: Tree, plan: TaskPlan, h: Handover, r: Pick<TakenResult, "files" | "notes">, max: number): AppPlan {
  const s = new SaidToApp(tree, plan, new Set(r.files.map((f) => f.id)));
  const used = new Set<string>();
  const key = (of: string): string => {
    let k = keySaid(of);
    for (let i = 1; used.has(k); i++) k = keySaid(`${of}#${i}`);
    used.add(k);
    return k;
  };
  /** The values, `cut` when one of them is not whole. */
  const values = (all: Record<string, string | undefined>): Json => {
    const out: Json = {};
    for (const [k, v] of Object.entries(all)) {
      if (v === undefined) continue;
      const c = clipText(v, max);
      out[k] = c.text;
      if (c.cut) out.cut = true;
    }
    return out;
  };
  /** Of several tasks in one result: whose of them it is; of more of them it is said once. */
  const of = (x: Parameters<typeof tasksOf>[1]): { tasks?: string[] } => (plan.tasks ? { tasks: [...tasksOf(plan, x)] } : {});
  const status = (x: PlanEntry): Json => (x.status && !x.field.endsWith("status") ? { status: { ...(nothing(x.status.from) ? {} : { now: s.value("status", x.status.from) }), proposed: s.value("status", x.status.to) } } : {});

  // ---- what comes as a lead alone is no new one too
  const lowered = new Set(plan.lowered.map((x) => `${x.id}/${x.fact ?? ""}`));
  const leads = plan.lowered.map((x) => {
    const at = s.name(x.id, TITLE_MAX);
    const fact = plan.facts.find((f) => f.fact.id === x.fact)?.fact ?? (plan.fresh.find((y) => y.id === x.id) as Person | undefined)?.events?.find((e) => e.id === x.fact);
    const what = fact ? s.fact(fact) : x.kind ? eventName(x.kind, tree.lang) : "";
    return { key: key(`lead:${x.id}/${x.fact ?? ""}`), title: clipText([at, what].filter(Boolean).join(", "), TITLE_MAX).text, why: "noScan", ...of(x) };
  });
  const freshOnes = plan.fresh.filter((x) => !lowered.has(`${x.id}/`));
  const shown = new Set(freshOnes.flatMap((x) => (x.type === "source" ? [...(x.media ?? []), ...(x.clips ?? []).map((c) => c.media)] : [])));
  /** Whether it may be left out by itself: what `skip` of the acceptance takes. */
  const single = new Set([...skippable(plan).keys()].map(keySaid));
  const skips = (k: string): { key: string; skippable: boolean } => ({ key: k, skippable: single.has(k) });
  const fresh: Json[] = [
    // a scan is said with the source it is of
    ...freshOnes.filter((x) => x.type !== "media" || !shown.has(x.id)).map((x) => {
      const scan = s.scanOf(x);
      const src = x.type === "source" ? s.sourceOf(x) : undefined;
      const title = src ? clipText(s.short(x.type === "source" ? x.title : "").replace(/\s+/gu, " "), TITLE_MAX).text : s.name(x.id, TITLE_MAX);
      return { ...skips(key(`new:${x.id}`)), kind: x.type, title: title || x.type, ...(src?.page ? { source: src } : {}), ...(scan ? { scan } : {}), ...of(x) };
    }),
    ...plan.facts.filter((f) => !lowered.has(`${f.id}/${f.fact.id}`)).map((f) => {
      const { field, value } = s.ofFact(f.fact);
      return { ...skips(key(f.key)), kind: "fact", person: s.about(f.id), field, ...values({ value }), ...s.rests(f.fact.citations), ...of(f) };
    }),
    ...plan.added.map((x) => ({ ...skips(key(x.key)), kind: x.type === "person" || x.type === "family" ? "fact" : x.type, ...s.subject(x), field: s.code(x), ...values({ value: s.said(x.field, x.to) }), ...s.rests(x.cites), ...status(x), ...of(x) })),
  ];

  const items = plan.items;
  const changes = items.filter((x) => ["change", "gone", "back", "task"].includes(x.sort)).map((x): PlanChangeSaid => {
    const base = { n: x.n, key: key(x.key), sort: x.sort, ...of(x) };
    if (x.sort === "task") {
      const t = x.to as Task;
      const who = t.subject?.[0];
      return { ...base, ...(who && s.known(who) ? { person: s.about(who) } : { title: clipText(s.short(t.what).replace(/\s+/gu, " "), TITLE_MAX).text }), field: "task", ...values({ proposed: t.what }) };
    }
    return {
      ...base, ...s.subject(x), ...(x.field ? { field: s.code(x) } : {}), ...values({ now: s.said(x.field, x.from), proposed: x.sort === "back" ? undefined : s.said(x.field, x.to) }), ...s.rests(x.cites), ...status(x),
      ...(x.reason ? { reason: clipText(s.short(x.reason), REASON_MAX).text } : {}), ...(x.into ? { into: s.about(x.into) } : {}),
    };
  });
  const same = items.filter(isOffered).map((x): PlanSameSaid => {
    const p = s.known(x.id) as Person | undefined;
    const { id: _id, ...theirs } = s.person(x.id);
    const sources = new Set((p?.events ?? []).flatMap((e) => e.citations.map((c) => c.source)));
    return { n: x.n, key: key(x.key), tree: s.person(x.like!), result: theirs, brings: { facts: p?.events.length ?? 0, sources: sources.size }, ...of(x) };
  });
  const conflicts = items.filter((x) => x.sort === "both" || x.sort === "user").map((x) => ({
    n: x.n, key: key(x.key), why: x.sort === "user" ? "person" : "both", ...s.subject(x), ...(x.field ? { field: s.code(x) } : {}), ...values({ now: s.said(x.field, x.from), proposed: s.said(x.field, x.to) }), ...s.rests(x.cites), ...status(x), ...of(x),
  }));
  const from = clipText(s.short(plan.from), NAME_MAX).text;
  const notes = [
    // of several tasks each brings its own words
    ...(plan.tasks?.map((t) => ({ w: t as TaskPlan["work"], at: `work/${t.id}`, more: { tasks: [t.id] } })) ?? [{ w: plan.work, at: "work", more: {} }]).flatMap(({ w, at, more }) => [
      ...(w.result === undefined ? [] : [{ of: `${at}/result`, text: w.result, ...more }]),
      ...[...w.notes, ...w.answers].map((x) => ({ of: at, text: textOf(x), ...more })),
    ]),
    ...plan.notes.map((x) => ({ of: x.key, text: x.why === "short" || x.why === "reading" ? (s.said(x.field, x.to) ?? "") : textOf(x.to), ...s.subject(x), ...of(x) })),
    ...plan.texts.map((x) => ({ of: `notes/${x.name}`, text: r.notes.find((n) => n.name === x.name)?.text ?? "", ...(plan.tasks ? { tasks: [] } : {}) })),
  ].flatMap(({ of, text, ...more }) => {
    const v = values({ text: s.short(text) });
    return v.text ? [{ key: key(`note:${of}:${sha256(text).slice(0, 16)}`), ...v, from, ...more }] : [];
  });
  const since = plan.since && takenResults(h).find((x) => x.seq === plan.since!.seq);
  const task = tree.get<Task>(plan.task)!;
  /** Where a task stands; one taken in with an earlier result (`told`) as it is here now: nothing more becomes of it. */
  const standing = (t: { id: string; meanwhile?: PlanTask["meanwhile"]; told?: true }): string => {
    if (!t.told) return t.meanwhile === "back" ? "open" : (t.meanwhile ?? "handed");
    const { state } = tree.get<Task>(t.id)!;
    return state === "done" || state === "dropped" ? state : "open";
  };
  return {
    base: plan.hash,
    result: { id: plan.result.id, n: plan.result.seq, done: plan.result.finished, from: { name: from, kind: plan.audience === "own" ? "computer" : "person" }, at: plan.result.created },
    tasks: plan.tasks?.map((t) => ({ id: t.id, what: tree.get<Task>(t.id)!.what, state: standing(t), done: t.finished, ...(t.told ? { told: true as const } : {}) }))
      ?? [{ id: task.id, what: task.what, state: standing({ id: task.id, meanwhile: plan.meanwhile }) }],
    counts: { new: fresh.length, changes: changes.length, same: same.length, conflicts: conflicts.length, leads: leads.length, notes: notes.length },
    new: fresh, changes, same, conflicts, leads, notes,
    again: plan.again ?? null, before: since ? { n: since.seq, at: since.at, notTaken: since.refused?.length ?? 0 } : null, leftOut: plan.leftOut.length + plan.absent.length,
  };
}

/** Whether the person is asked: a person the result brought, one of this research. Of two new ones it is asked once both are here. */
export const isOffered = (x: PlanItem): boolean => x.sort === "possible" && !!x.like && !isTheirs(x.like);

/** The plan for the app: long texts are cut more only where the whole would be too long an answer. */
export function appPlan(tree: Tree, plan: TaskPlan, h: Handover, r: Pick<TakenResult, "files" | "notes">): AppPlan {
  let said = saidWith(tree, plan, h, r, TEXT_MAX);
  for (const max of TEXT_LESS) if (Buffer.byteLength(JSON.stringify(planPage(said))) > ANSWER_MAX) said = saidWith(tree, plan, h, r, max);
  return said;
}

/** GET …/plan: the first of the new ones, how many more there are. */
export function planPage(p: AppPlan): Json {
  const more = p.new.length - NEW_PAGE;
  return { ...p, new: p.new.slice(0, NEW_PAGE), ...(more > 0 ? { newMore: more } : {}) };
}

/** The plan is another one than the app has: what it is now. */
export const movedError = (p: AppPlan): StromError =>
  new StromError("the research changed since the plan was looked at: this is what it is now", { code: "result.moved", hint: "look at it again", details: { plan: planPage(p) } });

/** GET …/plan/new?base=&from=: the following ones. */
export function planMore(p: AppPlan, base: string, from: number): Json {
  if (base !== p.base) throw movedError(p);
  const next = from + NEW_PAGE;
  return { new: p.new.slice(from, next), next: next < p.new.length ? next : null };
}

/** The result a file put aside is, read of this research; a refusal in the app's codes. */
export interface AsideResult {
  file: ResultFile;
  read(tree: Tree): { h: HandedOver; base: WentOut; r: TakenResult };
}

export function resultAside(known: KnownTree[], shared: string, sha: string): AsideResult {
  const at = wholeAside(shared, sha);
  if (!at) throw fileGone();
  try {
    const file = openResult(at);
    return {
      file,
      read(tree) {
        const h = handedOver(tree, file.manifest, known);
        const base = wentOut(tree, h, file.manifest);
        return { h, base, r: file.take(h.audience, base.records) };
      },
    };
  } catch (e) {
    throw fileRefusal(e);
  }
}

/** The plan of a file put aside, with what it was read of. */
export function planOfAside(tree: Tree, aside: AsideResult): { plan: TaskPlan; h: HandedOver; r: TakenResult } {
  try {
    const { h, base, r } = aside.read(tree);
    return { plan: planResult(tree, h, aside.file.manifest, r, base), h, r };
  } catch (e) {
    throw fileRefusal(e);
  }
}

/** The same for the app. */
export function lookPlan(tree: Tree, known: KnownTree[], shared: string, sha: string): AppPlan {
  const { plan, h, r } = planOfAside(tree, resultAside(known, shared, sha));
  return appPlan(tree, plan, h.handover, r);
}

/** A scan of the file as it is in it, its content checked; its bytes for the bridge. */
export function lookScan(tree: Tree, known: KnownTree[], shared: string, sha: string, id: string): { data: Buffer; name: string } {
  const aside = resultAside(known, shared, sha);
  try {
    const { r } = aside.read(tree);
    const f = r.files.find((x) => x.id === id);
    if (!f) throw new StromError("no such scan in the file", { code: "handover.no-scan" });
    return { data: r.read(f), name: path.basename(f.name) };
  } catch (e) {
    throw fileRefusal(e);
  }
}
