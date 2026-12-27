// What taking in the result of a task would do (core/taskplan.ts), as a person reads it (spec 201 U5a): first one
// sentence with the numbers, then what comes together, what is only said, and last what waits for a yes or a no. Only
// that has a number in brackets, [3], so it is told apart without a colour. A kind there is nothing of is left out; a
// long list ends with how many more there are (`all`: the whole of it). The words of the result are somebody else's:
// each on one line of strom's own, never one of their own (core/foreign.ts).

import { truncate } from "../cli/format.ts";
import { eventName, humanDate, humanDayHere, humanPlace, statusName } from "../cli/human.ts";
import { ui, UI, type UIKey } from "../cli/ui.ts";
import { recordLabel } from "../core/find.ts";
import { oneLine, quoteInline } from "../core/foreign.ts";
import type { AnyRecord, Citation, Event, RecordType, Source, Task } from "../core/model.ts";
import { displayName, formatName } from "../core/people.ts";
import { placeLabel } from "../core/placehistory.ts";
import { isClip } from "../core/taskdecide.ts";
import { emptyPlan, hasWords, tasksOf, type PlanEntry, type PlanItem, type PlanSort, type PlanTask, type TaskPlan } from "../core/taskplan.ts";
import { isTheirs } from "../core/taskresultin.ts";
import { typeOfId, type Tree } from "../core/tree.ts";

/** Lines of one list, names on one line, characters of one value, of a name, and of a line. */
const LIST = 10;
const NAMED = 6;
const VALUE = 90;
const NAME = 70;
const WIDE = 320;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const nothing = (v: unknown): boolean => v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length) || (isObj(v) && !Object.keys(v).length);
const last = (field: string): string => field.slice(field.lastIndexOf(".") + 1);

/** The new records in the order they are said; a search by what came of it. */
const KINDS = ["person", "family", "source", "media", "input", "found", "vain", "recordset", "repository", "place", "house", "conflict", "hypothesis", "lesson"] as const;
type Kind = (typeof KINDS)[number];
const kindOf = (r: AnyRecord): Kind => (r.type === "search" ? (r.result === "negative" ? "vain" : "found") : (r.type as Kind));
/** Files have no name worth reading: their number says it. */
const COUNTED: ReadonlySet<Kind> = new Set(["media"]);

/** The name of a field where another one says the same. */
const FIELD: Record<string, string> = {
  ages: "age", notes: "note", title: "name", label: "name", names: "name", folio: "page", images: "image", recordset: "book", recordsets: "book", repository: "archive",
  media: "scan", clips: "scan", rule: "lesson", detail: "lesson",
};
/** Short values, said as they are; any other text is quoted. */
const PLAIN: ReadonlySet<string> = new Set(["place", "house", "age", "given", "surname", "prefix", "suffix", "value", "folio", "page", "image", "callNumber", "years", "kind", "name", "language"]);

/** Square brackets are strom's own here (a number to decide by, a record of this research): a stranger's words with one are quoted. */
const BRACKET = /[[\]]/u;

/** What an ask waits for, in the order it is said. */
const SORTS: readonly PlanSort[] = ["change", "both", "user", "gone", "back", "possible", "task"];

/** `short`, `quoted`, `tagged`: how the terminal says a value; the Strom app has it whole, unquoted, its record beside it (commands/acceptapp.ts). */
export class Said {
  readonly tree: Tree;
  readonly plan: TaskPlan;
  readonly lang: string;
  readonly all: boolean;
  protected fresh: Map<string, AnyRecord>;

  constructor(tree: Tree, plan: TaskPlan, lang: string, all: boolean) {
    this.tree = tree;
    this.plan = plan;
    this.lang = lang;
    this.all = all;
    this.fresh = new Map([...plan.fresh, ...plan.items.flatMap((x) => (x.sort === "task" ? [x.to as AnyRecord] : []))].map((r) => [r.id, r]));
  }

  say(key: string, params: Record<string, string | number> = {}): string {
    return ui(this.lang, `ui.task.accept.${key}` as UIKey, params);
  }

  /** A day of the file, on this computer's clock: what is no day is not said. */
  day(iso: string): string {
    return Number.isNaN(Date.parse(iso)) ? "" : humanDayHere(iso, this.lang);
  }

  /** A stranger's words on one line, no longer than there is room for. */
  short(s: string, max: number): string {
    return truncate(oneLine(s), max);
  }

  protected quoted(s: string): string {
    return quoteInline(s);
  }

  /** A record of this research is told by its number too. */
  protected tagged(name: string, id: string): string {
    return `${name} [${id}]`.trim();
  }

  // ------------------------------------------------------------------------------------------------------ the names

  protected record(id: string): AnyRecord | undefined {
    return this.fresh.get(id) ?? this.tree.get<AnyRecord>(id);
  }

  /** A record of the plan or of this research. */
  known(id: string): AnyRecord | undefined {
    return this.record(id);
  }

  protected named(r: AnyRecord): string {
    if (r.type === "family") return r.partners.map((id) => this.record(id)).map((p) => (p?.type === "person" ? displayName(p) : "?")).join(" & ");
    if (r.type === "place") return placeLabel(r, this.lang);
    if (r.type === "house") {
      const at = this.record(r.place);
      return humanPlace(at?.type === "place" ? placeLabel(at, this.lang) : "", r.house, this.lang);
    }
    if (r.type === "media") {
      const book = r.recordset ? this.record(r.recordset) : undefined;
      return [r.image === undefined ? "" : this.say("image", { n: String(r.image) }), book?.type === "recordset" ? book.title : ""].filter(Boolean).join(", ") || this.kind(r.type);
    }
    return recordLabel(this.tree, r);
  }

  protected kind(type: RecordType): string {
    return ui(this.lang, `ui.task.accept.of.${type}` as UIKey);
  }

  /** A record by its name; its number only where it is one of this research. */
  who(id: string): string {
    const r = this.record(id);
    const name = r ? this.short(this.named(r), NAME) : "";
    if (isTheirs(id)) return BRACKET.test(name) ? this.quoted(name) : name || (r ? this.kind(r.type) : "?");
    return this.tagged(name || (r ? this.kind(r.type) : ""), id);
  }

  field(name: string): string {
    const key = `ui.task.accept.field.${FIELD[name] ?? name}`;
    return key in UI ? ui(this.lang, key as UIKey) : this.say("field", { field: name });
  }

  // ----------------------------------------------------------------------------------------------------- the values

  /** A fact on one line: "birth 12. 3. 1843, Lhota". */
  fact(e: Event): string {
    const where = humanPlace(e.place, e.house, this.lang);
    const rest = [e.date ? humanDate(e.date, this.lang) : "", e.value ? this.value("value", e.value) : "", where].filter(Boolean).join(", ");
    return this.short(`${eventName(e.kind, this.lang, e.label)}${rest ? ` ${rest}` : ""}`, VALUE);
  }

  /** A value as a person reads it, on one line, however it is made. */
  value(field: string, v: unknown): string {
    if (nothing(v)) return this.say("nothing");
    if (Array.isArray(v)) return `${v.slice(0, NAMED).map((x) => this.value(field, x)).join(", ")}${v.length > NAMED ? ` +${v.length - NAMED}` : ""}`;
    if (typeof v === "string") {
      if (field === "date") return this.short(humanDate(v, this.lang), VALUE);
      if (field === "status") return this.short(statusName(v, this.lang), VALUE);
      const sex = `ui.show.sex.${v}`;
      if (field === "sex" && sex in UI) return ui(this.lang, sex as UIKey);
      if (/^[A-Z]\d{4,9}$/u.test(v) && typeOfId(v) && this.record(v)) return this.who(v);
      return PLAIN.has(field) && [...v].length <= VALUE && !BRACKET.test(v) ? this.short(v, VALUE) : this.quoted(this.short(v, VALUE));
    }
    if (!isObj(v)) return String(v);
    const x = v as Obj & { status?: string };
    if (typeof x.kind === "string" && Array.isArray(x.citations) && typeof x.id === "string") return this.fact(x as unknown as Event);
    if (isClip(x)) return this.say("clip", { scan: this.who(x.media) });
    if (typeof x.source === "string") return this.value("source", x.source);
    if (typeof x.person === "string") return this.value("person", x.person);
    if (field === "names" && typeof x.surname === "string") return this.short(formatName(x as unknown as Parameters<typeof formatName>[0]), NAME);
    // the words of it: a note, a story, a decision, a lesson
    for (const f of ["text", "decision", "resolution", "reasoning", "chosen", "rule", "name", "title", "claim", "value"]) if (typeof x[f] === "string" && x[f]) return this.value(f === "name" ? "name" : "text", x[f]);
    const leaves: string[] = [];
    const walk = (y: unknown): void => {
      if (typeof y === "string" || typeof y === "number") leaves.push(String(y));
      else if (Array.isArray(y)) y.forEach(walk);
      else if (isObj(y)) Object.values(y).forEach(walk);
    };
    walk(x);
    return this.short(leaves.join(", "), VALUE);
  }

  /** Where a value stands: "Josef Lhoták [P0031], birth – date". */
  where(x: PlanEntry): string {
    const own = (this.record(x.id) as { events?: Event[] } | undefined)?.events?.find((e) => e.id === x.fact);
    const name = last(x.field);
    const fact = x.kind && x.field !== "events" ? eventName(x.kind, this.lang, own?.label) : "";
    // one of several of its kind is told by its year
    const at = fact && own?.date && name !== "date" ? ` ${humanDate(own.date, this.lang)}` : "";
    return `${this.who(x.id)}${fact ? `, ${oneLine(fact + at)}` : ""}${x.field && x.field !== "events" ? ` – ${this.field(name)}` : ""}`;
  }

  private cites(x: PlanEntry): string {
    if (!x.cites?.length) return "";
    const of = (c: Citation) => {
      const s = this.record(c.source) as Source | undefined;
      return `${this.who(c.source)} (${this.say(s?.media?.length || s?.clips?.length ? "scan" : "noscan")})`;
    };
    return `; ${this.say("source", { list: x.cites.slice(0, 2).map(of).join(", ") + (x.cites.length > 2 ? ` +${x.cites.length - 2}` : "") })}`;
  }

  private status(x: PlanEntry): string {
    return x.status ? `; ${this.field("status")}: ${this.value("status", x.status.from)} → ${this.value("status", x.status.to)}` : "";
  }

  // ------------------------------------------------------------------------------------------------------ the lines

  item(x: PlanItem): string {
    const f = last(x.field);
    const v = (y: unknown) => this.value(f, y);
    const more = [x.reason ? quoteInline(truncate(oneLine(x.reason), VALUE)) : "", x.into ? this.say("into", { who: this.who(x.into) }) : "", x.before ? this.say("before") : ""].filter(Boolean).map((s) => `; ${s}`).join("");
    const said = (): string => {
      // the same scan on both sides: only where on it the entry is
      if (isClip(x.from) && isClip(x.to)) return `${this.where(x)}: ${this.say("clip.changed")}`;
      if (x.sort === "possible") return `${this.who(x.id)} ~ ${this.who(x.like!)}`;
      if (x.sort === "task") return this.value("text", (x.to as { what?: string }).what);
      if (x.sort === "back") return `${this.where(x)}${nothing(x.from) ? "" : `: ${v(x.from)}`}`;
      if (x.sort === "gone") return `${this.where(x)}${nothing(x.to) ? "" : nothing(x.was) ? `: ${v(x.to)}` : `: ${v(x.was)} → ${v(x.to)}`}`;
      if (x.sort === "change") return `${this.where(x)}: ${v(x.from)} → ${v(x.to)}`;
      const was = nothing(x.was) || v(x.was) === v(x.from) ? "" : ` (${this.say("was", { value: v(x.was) })})`;
      return `${this.where(x)}: ${this.say("here", { here: v(x.from), there: v(x.to) })}${was}`;
    };
    return `[${x.n}] ${said()}${this.cites(x)}${this.status(x)}${more}`;
  }

  /** What comes to a place where nothing stood: "Josef Lhoták [P0031]: birth 12. 3. 1843, Lhota". */
  comes(x: PlanEntry): string {
    return `${this.where(x)}: ${this.value(last(x.field), x.to)}`;
  }

  /** The lines of a list, the rest of a long one only counted. */
  list(items: readonly string[], indent: string): string[] {
    const shown = this.all ? items : items.slice(0, LIST);
    return [...shown.map((s) => `${indent}${truncate(s, WIDE)}`), ...(items.length > shown.length ? [`${indent}${this.say("more", { n: items.length - shown.length })}`] : [])];
  }

  /** A heading with its number, and its list. */
  block(key: string, items: readonly string[], n = items.length): string[] {
    return items.length ? [this.say(key, { n }), ...this.list(items, "  ")] : [];
  }

  private some(names: readonly string[], between = ", "): string {
    const max = this.all ? names.length : NAMED;
    return `${names.slice(0, max).join(between)}${names.length > max ? ` +${names.length - max}` : ""}`;
  }

  /** What comes together: the new records by their kinds, the new facts by whose they are. */
  together(): string[] {
    const { fresh, facts } = this.plan;
    if (!fresh.length && !facts.length) return [];
    const kinds = KINDS.flatMap((k) => {
      const of = fresh.filter((r) => kindOf(r) === k);
      if (!of.length) return [];
      const names = COUNTED.has(k) ? "" : ` (${this.some(of.map((r) => this.who(r.id)))})`;
      const line = `${this.say(`new.${k}`, { n: of.length })}${names}`;
      return [`  ${this.all ? line : truncate(line, WIDE)}`];
    });
    const whose = [...new Set(facts.map((f) => f.id))];
    const lines = whose.map((id) => `${this.who(id)}: ${this.some(facts.filter((f) => f.id === id).map((f) => this.fact(f.fact)), "; ")}`);
    return [this.say("new", { n: fresh.length + facts.length }), ...kinds, ...(facts.length ? [`  ${this.say("new.facts", { n: facts.length })}`, ...this.list(lines, "    ")] : [])];
  }

  /** The conclusions that come as leads. */
  lowered(): string[] {
    const events = (id: string): Event[] => [...this.plan.facts.filter((f) => f.id === id).map((f) => f.fact), ...((this.record(id) as { events?: Event[] } | undefined)?.events ?? [])];
    return this.block("lowered", this.plan.lowered.map((l) => {
      const e = events(l.id).find((x) => x.id === l.fact);
      return `${this.who(l.id)}${e ? `, ${this.fact(e)}` : l.fact ? `, ${eventName(l.kind ?? "", this.lang)}` : ` – ${this.field("name")}`}: ${statusName(l.from, this.lang)} → ${statusName("lead", this.lang)}`;
    }));
  }

  /** The words that come beside the values: of the task, of the records, the files of notes. */
  words(): string[] {
    const { work, notes, texts } = this.plan;
    const text = (v: unknown, f: string) => this.value("text", isObj(v) ? v[f] : v);
    return [
      ...(work.result === undefined ? [] : [this.say("work.result", { text: this.value("text", work.result) })]),
      ...this.block("work.notes", work.notes.map((x) => text(x, "text"))),
      ...this.block("work.answers", work.answers.map((x) => text(x, "answer"))),
      ...this.block("notes", notes.map((x) => `${this.record(x.id) ? `${this.where(x)}: ` : ""}${this.value(last(x.field), x.to)} (${this.say(`why.${x.why}`)})`)),
      ...(texts.length ? [`${this.say("texts", { n: texts.length })} (${this.some(texts.map((t) => truncate(oneLine(t.name), NAME)))})`] : []),
    ];
  }

  /** The sentence it all starts with: how much is new, what waits for a decision. */
  head(): string {
    const { plan } = this;
    const fresh = plan.fresh.length + plan.facts.length + plan.added.length;
    const changes = plan.items.filter((x) => x.sort === "change").length;
    const asked = plan.items.length;
    const what = [
      fresh ? this.say("head.new", { n: fresh }) : "",
      changes ? this.say("head.changes", { n: changes }) : "",
      asked - changes ? this.say("head.decide", { n: asked - changes }) : "",
    ].filter(Boolean).join(", ") || this.say(emptyPlan(plan) ? "head.nothing" : "head.words");
    const day = this.day(plan.result.created);
    return this.say(plan.tasks ? "head.many" : "head", { n: plan.result.seq, task: plan.tasks?.map((t) => t.id).join(", ") ?? plan.task, who: oneLine(plan.from), day: day ? ` (${day})` : "", what });
  }

  /** What became of the task, there and here. */
  state(): string[] {
    const { result: r, task, meanwhile, again, since, items, tasks } = this.plan;
    return [
      ...(tasks ? [] : this.ended({ ...r, id: task, ...(meanwhile ? { meanwhile } : {}) })),
      ...(again ? [this.say(items.length ? "again" : "again.nothing", { day: this.day(again.at), n: items.length })] : []),
      ...(since ? [this.say("since", { n: since.seq, day: this.day(since.at) })] : []),
    ];
  }

  /** Whether a task was finished there, in whose words, and what became of it here since. */
  private ended({ id: task, meanwhile, ...r }: Pick<PlanTask, "id" | "finished" | "summary" | "left" | "meanwhile">): string[] {
    return [
      this.say(r.finished ? "finished" : "unfinished", { task }),
      ...(r.summary.trim() ? [`  ${this.say("summary", { text: quoteInline(truncate(oneLine(r.summary), WIDE)) })}`] : []),
      ...(r.left.trim() ? [`  ${this.say("left", { text: quoteInline(truncate(oneLine(r.left), WIDE)) })}`] : []),
      ...(meanwhile ? [this.say(`meanwhile.${meanwhile}`, { task })] : []),
    ];
  }

  /** The part of a plan that is of one of several tasks; none: what they share, once. */
  private partOf(t?: PlanTask): Said {
    const { tasks: _t, ...plan } = this.plan;
    const mine = (x: Parameters<typeof tasksOf>[1]): boolean => ((of) => (t ? of.length === 1 && of[0] === t.id : of.length !== 1))(tasksOf(this.plan, x));
    const part = new Said(this.tree, {
      ...plan,
      fresh: plan.fresh.filter(mine), facts: plan.facts.filter(mine), added: plan.added.filter(mine), items: plan.items.filter(mine), notes: plan.notes.filter(mine), lowered: plan.lowered.filter(mine),
      known: plan.known.filter((k) => mine({ id: k.is })),
      work: t ? { notes: t.notes, answers: t.answers, ...(t.result === undefined ? {} : { result: t.result }) } : { notes: [], answers: [] },
      ...(t ? { texts: [], absent: [], leftOut: [] } : {}),
    }, this.lang, this.all);
    part.fresh = this.fresh;
    return part;
  }

  /** What there is to say of a plan, or of the part of one task: what comes, the words, what waits. */
  private body(): string[][] {
    const { plan } = this;
    const known = plan.known.map((k) => this.who(k.is));
    return [
      this.together(),
      this.block("added", plan.added.map((x) => `${this.comes(x)}${this.cites(x)}${this.status(x)}`)),
      [
        ...this.words(),
        ...this.lowered(),
        ...(known.length ? [truncate(`${this.say("known", { n: known.length })} (${this.some(known)})`, this.all ? Infinity : WIDE)] : []),
        ...(plan.absent.length ? [this.say("absent", { n: plan.absent.length })] : []),
        ...this.block("leftout", plan.leftOut.map((l) => oneLine(l))),
      ],
      this.asked(),
    ];
  }

  /** Several tasks: each by itself under its number, last what is of more of them. */
  private byTasks(tasks: readonly PlanTask[]): string[][] {
    const name = (t: PlanTask): string => ((what) => `— ${t.id}${what ? ` ${this.quoted(this.short(what, NAME))}` : ""} —`)(this.tree.get<Task>(t.id)?.what ?? "");
    const shared = this.partOf().body().filter((p) => p.length);
    return [
      ...tasks.map((t) => [name(t), ...(t.told ? (hasWords(t) ? [] : [this.say("told")]) : this.ended(t)), ...this.partOf(t).body().flat()]),
      ...(shared.length ? [[`— ${this.say("shared")} —`, ...shared.flat()]] : []),
    ];
  }

  /** What waits for a yes or a no, each with its number. */
  asked(): string[] {
    const { items } = this.plan;
    if (!items.length) return [];
    return [
      this.say("asked", { n: items.length }),
      ...SORTS.flatMap((sort) => {
        const of = items.filter((x) => x.sort === sort);
        return of.length ? [`  ${this.say(`asked.${sort}`, { n: of.length })}`, ...this.list(of.map((x) => this.item(x)), "    ")] : [];
      }),
    ];
  }

  lines(asks = false): string[] {
    const parts = [
      [this.head(), ...this.state()],
      ...(this.plan.tasks ? this.byTasks(this.plan.tasks) : this.body()),
      ...(asks ? [] : [this.how()]),
    ].filter((p) => p.length);
    return parts.flatMap((p, i) => (i ? ["", ...p] : p));
  }

  /** That nothing is written yet, and how it is. */
  how(): string[] {
    const { plan } = this;
    return [
      this.say("plan", { hash: plan.hash }),
      ...(emptyPlan(plan) ? [] : [this.say("how", { hash: plan.hash })]),
      ...(plan.items.some((x) => ["change", "gone", "back", "task"].includes(x.sort)) ? [this.say("how.take")] : []),
      ...(plan.items.some((x) => x.sort === "possible") ? [this.say("how.same")] : []),
    ];
  }
}

/** The lines of a plan in a language; `all`: no list shortened; `asks`: without how it is written, the person is asked next. */
export const planSaid = (tree: Tree, plan: TaskPlan, lang: string, all = false, asks = false): string[] => new Said(tree, plan, lang, all).lines(asks);

/** Its last lines alone: nothing is written, and how it is. */
export const howSaid = (tree: Tree, plan: TaskPlan, lang: string): string[] => new Said(tree, plan, lang, false).how();

/** One numbered line of it, as the plan says it: what a question at the terminal is about. */
export const itemSaid = (tree: Tree, plan: TaskPlan, lang: string, x: PlanItem): string => new Said(tree, plan, lang, false).item(x);

/** A new detail on one line, without what it rests on. */
export const newSaid = (tree: Tree, plan: TaskPlan, lang: string, x: PlanEntry): string => new Said(tree, plan, lang, false).comes(x);
