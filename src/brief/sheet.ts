// The commands a task of each level uses, with their exact options and limits — so the agent need not ask
// `strom help` for them in every session (K2/P5). Everything shown comes from the command registry (arguments,
// options, the values an option takes) and from the record schemas (how long a text may be): nothing is written
// twice by hand. Only which commands go with which level, and the few options a task hardly uses, are chosen here.

import { commands, WRITE_OPTIONS, type ArgDef, type CommandDef, type OptionDef } from "../cli/registry.ts";
import { SCHEMAS } from "../core/schema.ts";
import { NOTE_MAX, type RecordType } from "../core/model.ts";
import { INFORMATION } from "../core/evidence.ts";

// (strom grep: a text in the inputs and notes in one call — read in pieces instead, three big files cost a live run
// 110 reads)
const ALL = ["search add", "task add", "note add", "lesson add", "grep"];
const SCANS = ["media view", "read", "fetch"];
// what an entry read in a record writes: its source, its facts and names, the people and families it names
const ENTRY = ["source add", "event add", "event edit", "cite", "name add", "person add", "family add", "family child"];
const LEVELS: Record<string, string[]> = {
  link: [...ALL, ...SCANS, ...ENTRY, "family edit", "recordset add", "hypothesis add", "hypothesis argue", "hypothesis propose", "conflict add", "task wait"],
  verify: [...ALL, ...SCANS, "source add", "source edit", "event edit", "cite", "name add", "conflict add", "hypothesis add", "hypothesis argue", "hypothesis propose"],
  enrich: [...ALL, ...SCANS, ...ENTRY, "hypothesis add", "hypothesis propose", "task wait"],
  locate: [...ALL, "place add", "place jurisdiction", "repo add", "recordset add", "fetch", "task edit", "task wait"],
  intake: [...ALL, "input sort", "input skip", "media view", ...ENTRY.filter((c) => c !== "event edit"), "person merge", "recordset add", "conflict add"],
  request: [...ALL, "task wait", "task sent"],
  narrate: ["task add", "note add", "story set"],
  // a task that links hypotheses to the tree (METHOD_LINKS): it reads the hypotheses and their people, and links
  links: ["hypothesis show", "hypothesis link", "hypothesis argue", "hypothesis variant", "person show", "family show", "task add", "note add", "search add"],
  // a find of people and houses on photos (METHOD_REGIONS, spec 188): it looks and proposes frames, nothing else
  regions: ["media view", "input regions", "input show", "note add"],
  // a task of houses (METHOD_HOUSE, spec 145 T5): what it writes of a house or a municipality's skeleton — no new task
  // from its list of sources
  house: [
    "search add",
    "note add",
    "task wait",
    "house show",
    "house sources add",
    "house sources mark",
    "house sources gap",
    ...["location", "number", "event", "holder", "resident", "look", "look-check", "map", "passed", "manual", "unknown", "archive-only", "summary", "picture", "field-name", "window-end"].map((k) => `house add ${k}`),
    "media view",
    "read",
    "fetch",
    "source add",
    "house family add",
  ],
  // the check of a house's family (spec 145 T34, a task of level verify): the records of the family's time read, what
  // each says of a hypothesis of the house — nothing new into the tree
  "house-family": [...ALL.filter((c) => c !== "task add"), ...SCANS, "source add", "source edit", "house show", "house family result"],
  // the sources of a region's houses (spec 209): its list alone, nothing of a house
  "house-region": [...ALL.filter((c) => c !== "task add"), "house sources", "house sources add", "house sources mark", "house sources region"],
  // a contradiction of a house read again (spec 208): one source, what it says written to the house and its result
  "house-reread": [...ALL.filter((c) => c !== "task add"), "task wait", ...SCANS, "source add", "source edit", "house show", ...["event", "holder", "resident", "number"].map((k) => `house add ${k}`), "house reread result"],
};
/** Options a task hardly uses (another route, a reader's tuning): left out — strom help <command> has them. */
const RARE: Record<string, string[]> = {
  "search add": ["by"],
  // --census: a census task only while census records are on (the method's census page names it, spec 106)
  // --instruction, --material: the person's own instruction, refused inside a session (spec 173)
  "task add": ["research", "anyway", "census", "instruction", "material"],
  "media view": ["scale", "max", "grey", "png", "image", "whole"],
  read: ["context", "batch", "model", "minutes", "max"],
  // a book the research has already: the refusal says --again where it applies; --status and --stop: the method and the brief name them;
  // --task: strom takes the task the agent works on where it is plain, and says --task where it took one
  fetch: ["take", "result", "again", "status", "stop", "task"],
  // the person's own options (an agent decides only with --variant or --abandon and --decision)
  "hypothesis decide": ["proposed", "keep-open"],
  "source add": ["translation", "media"],
  "source edit": ["translation", "media"],
  // a citation the user removed from a fact (spec 095 K3.2): its refusal says --reason where it applies
  cite: ["reason"],
  // --catalog: strom says it where a book is given an address on another site than its archive's
  "recordset add": ["images", "again", "catalog"],
  grep: ["regex", "files"],
  // what a waiting task waits for is said when it is set waiting (task wait); edit fills it for an older one
  "task edit": ["on", "kind", "to", "request", "url"],
  // --take-back: a task of the person's instruction only — its brief says it (brief.ts instructionLines)
  "task wait": ["take-back"],
};
/** Where a source is cited — written once as +cite, the same in every command that takes all of it. */
const CITE = ["cite", "locator", "quote", "information"];
/** The values of an option whose description says them in words. */
const VALUES: Record<string, readonly string[]> = { information: INFORMATION };
/**
 * The commands that change what was known: their reason is asked — every writing command whose registry entry says
 * --reason (its summary, description or examples), so the sheet never drifts from what the command requires.
 */
const needsReason = (def: CommandDef) => Boolean(def.writes) && /--reason(?![\p{L}\p{N}-])/u.test([def.summary, def.description ?? "", ...(def.examples ?? [])].join("\n"));
/** The levels that read records and write facts from them: their sheet says what a status is for. */
const RECORDS = new Set(["link", "verify", "enrich", "intake"]);

const camel = (name: string) => name.replace(/-(\p{L})/gu, (_, c: string) => c.toUpperCase());

/** How long a text may be: a note's, or from the schema of the record an "add" writes ("search add <question>" → search.question). */
function limit(def: CommandDef, name: string): number | undefined {
  if (name === "note" || (def.path[0] === "note" && name === "text")) return NOTE_MAX;
  if (def.path[1] !== "add") return undefined;
  const fields = SCHEMAS[def.path[0] as RecordType];
  const spec = fields?.[camel(name)] as { t?: string; max?: number } | undefined;
  return spec?.t === "string" ? spec.max : undefined;
}

/** The values an option takes when its description is just their list ("found, negative, partial"), else its placeholder. */
function value(def: CommandDef, o: OptionDef): string {
  if (o.type === "boolean") return "";
  // what is in brackets says more of a value ("lead (default without --cite)"): the values are the words before it
  const words = o.description.replace(/\s*\([^()]*\)/gu, "").trim().split(/,\s*/u);
  const max = limit(def, o.name);
  if (VALUES[o.name]) return ` ${VALUES[o.name]!.join("|")}`;
  if (words.length > 1 && words.every((w) => /^[\p{L}\p{N}-]+$/u.test(w))) return ` ${words.join("|")}`;
  const v = o.value ?? "<value>";
  return ` ${max ? v.replace(/>$/u, ` ≤${max}>`) : v}`;
}

function arg(def: CommandDef, a: ArgDef): string {
  const max = limit(def, a.name);
  const name = `${a.name}${max ? ` ≤${max}` : ""}`;
  return a.required ? `<${name}>${a.variadic ? "…" : ""}` : `[${name}]${a.variadic ? "…" : ""}`;
}

function option(def: CommandDef, o: OptionDef): string {
  // what an option needs besides, as its description says it ("required with --result found")
  const needs = /required with (--[\p{L}\p{N}-]+(?: [\p{L}\p{N}-]+)?)/u.exec(o.description)?.[1];
  return `--${o.name}${value(def, o)}${o.multiple ? "…" : ""}${needs ? ` (with ${needs})` : ""}`;
}

/**
 * One command in one line: its arguments and its options, as the registry declares them — all of them, or (in the
 * sheet) those a task uses, the citation's written +cite where the command takes all of it.
 */
export function synopsis(def: CommandDef, sheet = false, add?: CommandDef): string {
  const name = def.path.join(" ");
  const reason = needsReason(def) ? WRITE_OPTIONS.filter((o) => o.name === "reason") : [];
  const opts = [...(def.options ?? []), ...reason].filter((o) => !o.hidden && !(sheet && RARE[name]?.includes(o.name)));
  const cites = sheet && CITE.every((c) => opts.some((o) => o.name === c));
  // an edit shown after its add: the options they share said once, as the add's
  const shared = add ? (add.options ?? []).filter((o) => !o.hidden && !(sheet && RARE[add.path.join(" ")]?.includes(o.name)) && opts.some((x) => x.name === o.name)) : [];
  const theirs = add ? (add.options ?? []).filter((o) => !o.hidden && !(sheet && RARE[add.path.join(" ")]?.includes(o.name)) && !shared.includes(o)) : [];
  const shown = opts.filter((o) => !(cites && CITE.includes(o.name)) && !shared.some((x) => x.name === o.name));
  const at = cites ? opts.findIndex((o) => o.name === "cite") : -1;
  const words = shown.map((o) => option(def, o));
  if (cites) words.splice(opts.slice(0, at).filter((o) => !CITE.includes(o.name) && !shared.some((x) => x.name === o.name)).length, 0, "+cite");
  if (add && shared.length) {
    const not = CITE.every((c) => theirs.some((o) => o.name === c)) ? ["+cite", ...theirs.filter((o) => !CITE.includes(o.name)).map((o) => `--${o.name}`)] : theirs.map((o) => `--${o.name}`);
    words.unshift(`[${add.path.join(" ")}'s options${not.length ? `, not ${not.join(" ")}` : ""}]`);
  }
  return ["strom", ...def.path, ...(def.args ?? []).map((a) => arg(def, a)), ...words].join(" ");
}

/** What +cite stands for, from the first command of the sheet that takes it. */
function citeLine(defs: CommandDef[]): string | undefined {
  const def = defs.find((d) => CITE.every((c) => d.options?.some((o) => o.name === c)));
  if (!def) return undefined;
  return `  +cite = ${CITE.map((c) => option(def, def.options!.find((o) => o.name === c)!)).join(" ")} — the record the line writes from`;
}

/** A connector of the task's places (with its archive), or another one installed. */
export interface SheetConnector {
  name: string;
  archive?: string;
  serves: boolean;
  /** Its archive only a person's browser goes to: strom fetch refuses it whole, finding books too (core/byhand.ts). */
  browserOnly?: boolean;
}

/** The connectors, in a line after fetch: those of the task's places first, the others by name. */
function connectorLine(list: SheetConnector[]): string {
  const serving = list.filter((c) => c.serves && !c.browserOnly);
  const others = list.filter((c) => !c.serves && !c.browserOnly);
  const shut = list.filter((c) => c.browserOnly);
  // never a way to find books where strom fetch is refused: the archive's own site, through the agent's browser or the person's
  const closed = shut.length
    ? `${shut.map((c) => `${c.name}${c.archive ? ` = ${c.archive}` : ""}`).join(", ")}: only a person's browser goes to ${shut.length > 1 ? "their archives" : "its archive"} — refused there by strom fetch, --find too; its books on the archive's own site (your browser where the brief allows it, else the person)`
    : "";
  if (!serving.length && !others.length) return closed ? `  connectors: ${closed}` : "  connectors: none installed — an archive's own: strom connector new <name> --url <portal>";
  return `  connectors${serving.length ? ` of these places: ${serving.map((c) => `${c.name}${c.archive ? ` = ${c.archive}` : ""}`).join(", ")}${others.length ? ` · others: ${others.map((c) => c.name).join(", ")}` : ""}` : `: ${others.map((c) => c.name).join(", ")}`} — books of a place: strom fetch <connector> --find "<place>" --years <from-to>${closed ? ` · ${closed}` : ""}`;
}

/** The section of the brief: the commands of this level, or nothing (no level, or no registry — a unit test). */
export function commandSheet(level: string | undefined, extra: { connectors?: SheetConnector[]; without?: readonly string[]; decides?: boolean } = {}): string {
  // (a command that cannot work in this session left out: strom read where no reader can start; the agent the user lets
  // decide the hypotheses — hypotheses.decide agent — decides them where it would propose)
  const names = level ? LEVELS[level]?.filter((n) => !extra.without?.includes(n)).flatMap((n) => (extra.decides && n === "hypothesis propose" ? [n, "hypothesis decide"] : [n])) : undefined;
  if (!names) return "";
  const defs = names.map((n) => commands().find((c) => c.path.join(" ") === n)).filter((d): d is CommandDef => !!d);
  if (!defs.length) return "";
  const cite = citeLine(defs);
  const shutOnly = !!extra.connectors?.length && extra.connectors.every((c) => c.browserOnly);
  return [
    "## Commands for this task (≤n: at most n characters; … repeatable — all options: strom help <command>)",
    // the mistakes that cost a turn most (N0180–N0188): words of one value not quoted, several values after one
    // option, a batch file changed by the shell (refused: only strom changes files from there)
    '  values with spaces in quotes (--note "two words"); a repeatable option once per value (--found S0001 --found S0002); a batch file in notes/: change it with your file-editing tool, not sed',
    // a status asked of a family, proven with no primary information (N0190, N0191): refused, a turn lost
    ...(RECORDS.has(level!) ? ["  --status is a fact's (E…) or a name's (P…), never a family's; proven only with a record of the time read directly (--information primary), else probable"] : []),
    ...(cite ? [cite] : []),
    ...defs.flatMap((d) =>
      // every connector of the task's archives one strom fetch refuses whole: no fetch line to try, only why
      d.path.join(" ") === "fetch" && shutOnly
        ? [connectorLine(extra.connectors!)]
        : [`  ${synopsis(d, true, d.path[1] === "edit" ? defs.find((x) => x.path[0] === d.path[0] && x.path[1] === "add") : undefined)}${d.sheet ? ` — ${d.sheet}` : ""}`, ...(d.path.join(" ") === "fetch" && extra.connectors ? [connectorLine(extra.connectors)] : [])],
    ),
  ].join("\n");
}
