// Help text generated from the registry. Short by design: examples first,
// then arguments and options.

import { GROUPS, GROUP_ALIASES, GLOBAL_OPTIONS, WRITE_OPTIONS, aliasGroup, commands, descriptionOf, match, subcommandsOf, usageLine, type CommandDef, type OptionDef } from "./registry.ts";
import { table } from "./format.ts";
import type { ShownAppUrl } from "../core/stromapp.ts";
import { RENAMED, suggest } from "./execute.ts";
import { UI, ui, type UIKey } from "./ui.ts";
import { docLangOf, docUrl, learnUrl } from "../core/doc.ts";
import { REPORT_TABLE_ARCHIVE } from "../core/report.ts";

function optionRows(opts: OptionDef[]): string[][] {
  return opts.map((o) => [`--${o.name}${o.value ? ` ${o.value}` : ""}${o.multiple ? " (repeatable)" : ""}`, `${o.description}${o.max ? ` (≤${o.max} characters)` : ""}`]);
}

/** Other names a command and its options are taken by: one line, never commands of their own. */
function aliasLine(def: CommandDef, own: OptionDef[]): string | undefined {
  const names = [...(def.aliases ?? []).map((a) => `strom ${a.join(" ")}`), ...own.flatMap((o) => (o.aliases ?? []).map((a) => `--${a} (= --${o.name})`))];
  return names.length ? `Also: ${names.join(" · ")}` : undefined;
}

/**
 * An archive's help (the tree worked on is one): nothing of an agent or AI (Milan's decision, 2026-10-03) — only the
 * commands an archive uses (its data come from the Strom app: what came, what it holds, its history, its checks, this
 * computer's setup), said without them; the research's own work (tasks, sessions, readers, connectors, searches,
 * hypotheses) left out (found on Windows: session, brief, gate, read offered in an archive).
 */
export const AI_WORDS = /\bagents?\b|\bAI\b|Claude|Codex|OpenCode|Grok|Antigravity|\bmodels?\b/i;
/** The research's own work an archive has none of: its tasks, their queue, sessions (found: intake's task, task wake). */
const WORK_WORDS = /\btasks?\b|\bqueue[ds]?\b|\bsessions?\b/i;
/** Said nowhere in an archive's help (English, strom's own texts: \b is safe here). */
const notInArchive = (text: string): boolean => AI_WORDS.test(text) || WORK_WORDS.test(text);
const ARCHIVE_COMMANDS = new Set([
  "help", "menu", "status", "tidy",
  "init", "trees", "trees use", "trees remove", "trees forget", "mode", "lang", "pack", "unpack", "seal adopt", "seal accept", "backup", "sync", "sync undo", "sync discard",
  "intake", "input list", "input show", "conflict list", "conflict show", "conflict resolve",
  "person list", "person show", "person card", "family show", "source list", "source show", "media list", "media show",
  "find", "query", "stats", "pedigree", "recent", "history", "history back", "doc",
  "export gedcom", "gedcom validate", "app", "app install", "live", "live start", "live stop",
  "check", "verify", "repair", "repair undo", "seal adopt", "seal accept", "fixes", "fixes show", "fixes run", "fixes decline", "fixes reopen", "fixes undo",
  "phone", "phone status", "phone on", "phone qr", "phone off", "phone list", "phone remove",
  "setup", "doctor", "error", "update", "config where", "config get", "config set", "config unset", "uninstall", "shortcut",
  "hook list", "hook on", "hook off", "hook test", "link on", "link off", "link status",
]);
/** Beside those of an archive, a research waiting for its agent has a task handed over, worked on by hand, taken in. */
const WAITING_COMMANDS = new Set(["task hand", "task return", "task accept", "task undo"]);
const ARCHIVE_SUMMARY: Record<string, string> = {
  doctor: "Check everything strom needs: the program, git, folders, the Strom app, the current tree",
  mode: "An archive of the data from the Strom app, or a research: show it, or switch (the user alone)",
  recent: "What came in lately: new people, facts added or refined, records, stories",
  stats: "The family tree at a glance: people, facts and how sure they are, the ancestors known in each generation",
  unpack: "Put a family tree someone packed for you in place and take it over on this computer (the person runs this)",
  pack: "Pack the family tree into one ZIP file for someone to go on with it (the tree and the images its records stand on)",
  intake: "Take in material from the family: folders, files, or what they know",
  find: "Full-text search across everything (people, sources, transcripts, notes)",
  "conflict list": "Conflicts to decide: the same fact edited differently in the Strom app and here (or in two browsers)",
  "conflict resolve": "Decide a conflict: the value from the Strom app or the archive's (--take user|research), and why",
  uninstall: "Take strom off this computer: the shortcut, its own git, its PATH lines and the program — the trees and the settings stay",
};
/**
 * An archive's own description of a command whose description tells of the research's work ("" = none): the rest of
 * a description that does is left out whole.
 */
const ARCHIVE_DESCRIPTION: Record<string, string> = {
  unpack:
    "The ZIP file of strom pack, or the folder it was unpacked into. The tree goes among the trees (a free name), its\n" +
    "images into the shared folder (each checked against its SHA-256), its connectors into the plugins where there is\n" +
    "none of that name (yours stays); the tree is checked whole and taken over on this computer. It adds connectors:\n" +
    "only the person at the computer runs it.",
  error:
    "The report: this computer and the installation, strom doctor, the connectors, the bridge to the Strom app, the\n" +
    "research in numbers only (counts, strom check, git, downloads) and strom's technical logs of the last days, with\n" +
    "the commands that ended with an error and strom app. Names, places, notes, paths with the user's name and e-mails are replaced\n" +
    "by codes; logins, keys and tokens never go. The ZIP goes to the downloads folder (else the current one); strom\n" +
    "sends nothing — the user sends it. Nothing in the research is written.\n" +
    "\n" +
    REPORT_TABLE_ARCHIVE,
  intake:
    "Every file is registered unchanged as an input (duplicates skipped) and kept with the family tree.\n" +
    "Files up to 20 MB are kept in the tree (and its history); bigger ones in shared/media.\n" +
    "Family trees are imported at once — every person and fact as a lead citing that tree.",
  live:
    "A small web server on this computer only (127.0.0.1, a secret address), that only reads: the Strom app, opened with\n" +
    "strom app --live, takes the tree from it and hears what changes. It runs until strom live stop (or the app's switch)\n" +
    "or the computer goes off, or ends by itself after two hours with nobody asking (live.idleMinutes: minutes, 120 the\n" +
    "default; 0: never). One error does not end it; what it did and what went wrong is in .strom/live.log.\n" +
    "Started again by itself (strom updated) it takes the address it had, so the app following it goes on by itself.",
  phone:
    "A server of its own on this computer's private addresses (Wi-Fi or a cable at home: 10.x, 172.16–31.x, 192.168.x —\n" +
    "never every address, never a VPN's or a virtual machine's), port 47800 (the next free one when another program has\n" +
    "it). It answers only devices of that network that ask it by its own address. On or off is this computer's, the\n" +
    "same for every family tree. Turned on by the user alone (their terminal, or a window of the system); turned off by\n" +
    "anyone, the paired phones stay paired. What it did: phone.log in strom's settings folder.",
};
/**
 * The phone's commands where the gateway of the devices of the home network is on (devices.mode not off, the default:
 * spec 094 K3.11): what they offer beyond a phone — a tablet, another computer, the research in the Strom app on it.
 * Never said where it is off.
 */
const DEVICES_SUMMARY: Record<string, string> = {
  phone: "The connection of devices on the local network: a phone, a tablet or another computer runs the Strom app from this computer (on, off, paired devices)",
  "phone qr": "Show a QR code to connect a device (a phone, a tablet or another computer), in the user's terminal (one device, 10 minutes)",
};
/**
 * The Strom app's item that shows the QR code: Connect phone, with the gateway of the devices on Connect a device — and
 * Devices while the connection is on (the app's phoneMenuItem), as the app says it (phoneDevices.codeBadHow).
 */
const CONNECT_PHONE = "Research → Other actions → Connect phone…";
const CONNECT_DEVICE = "Research → Other actions → Connect a device…";
const CONNECT_DEVICE_ON = `${CONNECT_DEVICE} (with the connection on: Devices)`;
const DEVICES_DESCRIPTION: Record<string, string> = {
  phone:
    "Connect a device: the phone's server is also the gateway of the Strom app for a phone, a tablet or another computer\n" +
    "of the same home network — the device opens the research in the app from this computer, sees and edits it as here\n" +
    "(the consents and starting the agent stay on this computer), and sends photos into it. Paired by the QR code\n" +
    "(strom phone qr, or Research → Other actions → Connect a device… in the Strom app), a key of its own, everything between\n" +
    "them encrypted, nothing leaves the home network. On by default; strom config set devices.mode off turns the devices\n" +
    "off (anyone may; the phone's page alone then, the devices stay paired), on again only by the user in their terminal.",
  "phone qr":
    "Where the devices are on (the default): the code connects a phone, a tablet or another computer to the Strom app\n" +
    `from this computer; the app shows the same code: ${CONNECT_DEVICE_ON}.`,
};

/** An archive's own words for an option whose usual ones tell of the research's work ("<command> --<option>"). */
const ARCHIVE_OPTION: Record<string, string> = {
  "intake --person": "the person it is of, as the user says (repeatable): kept with them",
  "find --type": "only one record type: person, family, source, repository, place, conflict, input, media",
  "person list --unproven": "only people no record of their own proves: how each stands, the records naming them",
  "error --about": "details of an area too: fetch, sync, install, windows",
  "error --where": "where the problem happened, as the user says: terminal, app (the Strom app), unknown",
  "error --yes-data": "the user's own yes to --with-data, given beforehand (a script, no terminal to ask)",
};
/** An archive's own values of an option whose usual ones tell of the research's work. */
const ARCHIVE_VALUE: Record<string, string> = {
  "error --where": "<terminal|app|unknown>",
};
/** Options an archive has no use for, though their words say nothing of the work: a research (G…) is the agent's. */
const ARCHIVE_HIDDEN = new Set(["intake --research"]);

function inArchive(def: CommandDef): string | undefined {
  const name = def.path.join(" ");
  if (!ARCHIVE_COMMANDS.has(name)) return undefined;
  const own = ARCHIVE_SUMMARY[name];
  if (own) return own;
  return notInArchive(def.summary) ? undefined : def.summary;
}

/** A command's options as an archive shows them: its own words where it has them, what tells of the work left out. */
function archiveOptions(def: CommandDef, opts: OptionDef[]): OptionDef[] {
  const name = def.path.join(" ");
  return opts.flatMap((o) => {
    const key = `${name} --${o.name}`;
    if (ARCHIVE_HIDDEN.has(key)) return [];
    const own = ARCHIVE_OPTION[key];
    const value = ARCHIVE_VALUE[key];
    if (own) return [{ ...o, description: own, ...(value ? { value } : {}) }];
    return notInArchive(o.description) ? [] : [o];
  });
}

/** A command's examples as an archive shows them: none that tells of the work or uses an option it leaves out. */
function archiveExamples(def: CommandDef): string[] {
  const all = [...(def.options ?? []), ...(def.writes ? WRITE_OPTIONS : [])];
  const kept = new Set(archiveOptions(def, all).map((o) => o.name));
  const gone = all.filter((o) => !kept.has(o.name)).map((o) => o.name);
  return (def.examples ?? []).filter((e) => !notInArchive(e) && !gone.some((n) => new RegExp(`(^|\\s)--${n}(\\s|=|$)`).test(e)));
}

/** Said of a command an archive (or a research waiting for its agent) does not use. */
function notHere(name: string, waiting: boolean): string {
  return waiting
    ? `strom ${name}: not while the research waits for its agent (the person installs or chooses it: strom setup)`
    : `strom ${name}: not in an archive (research is switched on by the user: strom mode research)`;
}

export function commandHelp(def: CommandDef, shownAsArchive: boolean, appUrl: ShownAppUrl, waiting = false, beta = false, devices = false): string {
  const name = def.path.join(" ");
  const archive = shownAsArchive && !(waiting && WAITING_COMMANDS.has(name));
  const summary = archive ? inArchive(def) : devices && name in DEVICES_SUMMARY ? DEVICES_SUMMARY[name] : def.summary;
  if (summary === undefined) return notHere(name, waiting);
  const out: string[] = [usageLine(def), "", summary];
  const base = archive && name in ARCHIVE_DESCRIPTION ? ARCHIVE_DESCRIPTION[name] : descriptionOf(def, appUrl);
  // the devices on: the app's item that shows the QR code is Connect a device (Research → Other actions; Devices while the
  // connection is on), never Connect phone
  const description = devices ? base?.replaceAll(CONNECT_PHONE, CONNECT_DEVICE_ON) : base;
  if (description && !(archive && notInArchive(description))) out.push("", description);
  const more = devices ? DEVICES_DESCRIPTION[name] : undefined;
  if (more && !(archive && notInArchive(more))) out.push("", more);
  const examples = archive ? archiveExamples(def) : (def.examples ?? []);
  if (examples.length) out.push("", "Examples:", ...examples.map((e) => `  ${e}`));
  if (def.args?.length) out.push("", "Arguments:", table(def.args.map((a) => [`  ${a.name}`, a.description])));
  // an option of the beta channel (strom update --channel) in a beta's help alone
  const all = [...(def.options ?? []), ...(def.writes ? WRITE_OPTIONS : [])].filter((o) => !o.hidden || (beta && o.beta));
  const own = archive ? archiveOptions(def, all) : all;
  if (own.length) out.push("", "Options:", table(optionRows(own).map(([a, b]) => [`  ${a}`, b ?? ""])));
  const also = aliasLine(def, own);
  if (also) out.push("", also);
  out.push("", "Global options: --tree --json --limit --page --lang --yes --debug   (all: strom help)");
  return out.join("\n");
}

export function groupHelp(prefix: string[], archive = false, waiting = false): string {
  const subs = subcommandsOf(prefix).flatMap((c) => {
    const summary = archive && !(waiting && WAITING_COMMANDS.has(c.path.join(" "))) ? inArchive(c) : c.summary;
    return summary === undefined ? [] : [[`  ${c.path.join(" ")}`, summary]];
  });
  if (!subs.length) return notHere(prefix.join(" "), waiting);
  const also = prefix.length === 1 ? Object.entries(GROUP_ALIASES).filter(([, g]) => g === prefix[0]).map(([a]) => `strom ${a} <command>`) : [];
  return [
    `strom ${prefix.join(" ")} <command>`,
    "",
    table(subs),
    "",
    `Details: strom help ${prefix.join(" ")} <command>`,
    ...(also.length ? [`Also: ${also.join(" · ")}`] : []),
  ].join("\n");
}

/** Words joined with " · ", wrapped to lines of about `width`, the next ones indented. */
function wrapped(head: string, words: string[], width = 110): string {
  const out: string[] = [];
  let line = head;
  for (const w of words) {
    const next = line.endsWith(": ") ? `${line}${w}` : `${line} · ${w}`;
    if (next.length > width && !line.endsWith(": ")) {
      out.push(line);
      line = `    ${w}`;
    } else line = next;
  }
  out.push(line);
  return out.join("\n");
}

/**
 * Overview of all commands, grouped — their names only (an agent reads it whole: a few kB, never the whole catalog);
 * each with its summary: strom commands [<group>], one command: strom help <command>.
 */
export function overview(archive = false, working = false): string {
  const out: string[] = [archive ? "strom <command> [options]" : "strom <command> [options]      (strom guide — how to do research with strom)", ""];
  for (const [group, title] of Object.entries(GROUPS)) {
    const names = commands()
      .filter((c) => c.group === group && c.path.length > 0 && (!archive || inArchive(c) !== undefined) && !(working && c.path[0] === "doctor"))
      .map((c) => c.path.join(" "));
    if (names.length === 0) continue;
    out.push(wrapped(`${title} [${group}]: `, names));
  }
  const globals = GLOBAL_OPTIONS.filter((o) => !(archive && notInArchive(o.description)));
  out.push("", "Global options:", table(optionRows(globals).map(([a, b]) => [`  ${a}`, b ?? ""])));
  out.push(
    "",
    "One command — usage, examples, options: strom help <command>",
    archive ? "Each command with what it does: strom commands <group>" : "Each command with what it does: strom commands [<group>] · with options and examples: strom commands <group> --json",
  );
  return out.join("\n");
}

/** A command strom renamed, named in help by its old name alone (strom help facts): the old name and the new one. */
function renamedHelp(words: string[]): { old: string; now: string } | undefined {
  return words.length === 1 && Object.hasOwn(RENAMED, words[0]!) ? { old: words[0]!, now: RENAMED[words[0]!]! } : undefined;
}

export function helpFor(input: string[], archive: boolean, appUrl: ShownAppUrl, waiting = false, beta = false, devices = false, working = false): string {
  // "strom help 'research new'" — one quoted argument with several words.
  const words = input.flatMap((w) => w.trim().split(/\s+/)).filter(Boolean);
  if (words.length === 0) return overview(archive, working);
  const found = match(words);
  if (found && found.used === words.length) return commandHelp(found.def, archive, appUrl, waiting, beta, devices);
  if (subcommandsOf(words).length > 0) return groupHelp(words, archive, waiting);
  const real = aliasGroup(words);
  if (real) return groupHelp(real, archive, waiting);
  // a command strom renamed (strom help facts): said as running it says it, then the help of its new name
  const renamed = renamedHelp(words);
  if (renamed) return `${ui("en", "ui.error.command.renamed", renamed)}\n→ strom help ${renamed.now}\n\n${helpFor([renamed.now], archive, appUrl, waiting, beta, devices)}`;
  const all = commands().filter((c) => c.path.length > 0).map((c) => c.path.join(" "));
  const near = suggest(words.join(" "), all.filter((c) => c.split(" ").length === words.length));
  return `unknown command "${words.join(" ")}"${near.length ? ` — similar command: ${near.map((c) => `strom help ${c}`).join(" · ")}` : ""}\nall commands: strom help`;
}

// ── for a person ────────────────────────────────────────────────────────────
// `strom help --human` speaks the research language (Milan, 2026-10-04: "ty používané"): the commands a person uses,
// one sentence each; one of them: its sentence, usage and examples; any other: a command of the agent. Without it,
// `strom help` is the English catalog an agent reads — the default (Milan, 2026-10-04: "výchozí je pro agenta").

/** The commands a person uses, in the order a person meets them. */
export const HUMAN_COMMANDS = [
  "menu", "status", "setup", "doctor", "error", "update", "uninstall", "shortcut",
  "init", "demo", "trees", "trees use", "trees remove", "trees forget", "lang", "mode",
  "chat", "ask", "run", "session finish", "research new", "research pause", "research resume", "research done", "research edit", "research order", "research move", "research gather", "research suggest", "review", "verify bulk", "verify stop", "readings again",
  "intake", "sync", "sync undo", "sync discard", "sync note", "sync as-import", "sync deleted", "sync missing", "conflict list", "conflict resolve", "conflict leave", "conflict keep", "conflict apply", "event main", "event revert", "person revert", "hypothesis decide", "hypothesis move", "task list", "task manual", "task review", "task wake", "task sent", "task order", "task undo", "story approve", "story discard", "story retract", "story restore",
  "offline list", "offline show", "offline set", "offline answer",
  "stats", "recent", "diary", "plan", "history", "history back", "person card", "person list", "pedigree", "find", "query", "doc",
  "app", "app install", "live", "live start", "live stop", "phone", "phone on", "phone qr", "phone off", "export gedcom", "pack", "unpack", "task hand", "task return", "task accept", "seal adopt", "seal accept", "repair undo", "backup", "tidy", "check",
  "fixes", "fixes show", "fixes run", "fixes decline", "fixes reopen", "fixes undo", "fixes review", "house confirm", "house sources edit", "house sources remove", "media calibrate", "media renumber",
  "surname accept", "surname reject", "surname group", "surname ungroup", "surname unreject", "occupation add", "occupation list", "occupation remove", "quality dismiss", "quality undo", "health", "health list", "health show", "health stop", "audit accept", "audit dismiss", "audit undo", "place answer", "place undo", "source split", "source retract", "source restore",
  "config get", "config set", "login", "connector add", "connector remove", "connector use", "link on", "link off", "hook on", "hook off",
];

export interface HelpAs {
  /** Shown as an archive: nothing of an agent or of the research's work (an archive, a research waiting for its agent). */
  archive: boolean;
  /** A research waiting for its agent (not on this computer): an archive's help, said as the research's. */
  waiting?: boolean;
  /** An agent at work in a session: the check of the computer is not offered among the commands (the user's). */
  working?: boolean;
  /** A strom on the beta channel: the options of the beta channel shown too (OptionDef.beta). */
  beta?: boolean;
  /** The gateway of the devices of the home network on (devices.mode not off): the phone's help offers a phone, a tablet, another computer. */
  devices?: boolean;
  /** A person's help in `lang` (strom help --human); else the catalog an agent reads — the default, whoever asks. */
  human: boolean;
  lang: string;
  /** The copy of the Strom app `strom app` opens here (appUrlShown): what a command's help names as its address. */
  appUrl: ShownAppUrl;
  /** A person at a terminal reads the agent's help: one line at its end, in their language, says how to get theirs. */
  pointer?: boolean;
}

/** Whether a person's help here has the command: an archive its own, a research waiting for its agent a few more. */
const usedHere = (name: string, as: HelpAs): boolean => !as.archive || ARCHIVE_COMMANDS.has(name) || (!!as.waiting && WAITING_COMMANDS.has(name));

function humanOf(name: string, as: HelpAs): string | undefined {
  if (!HUMAN_COMMANDS.includes(name) || !usedHere(name, as)) return undefined;
  const k = name.replace(/ /g, ".");
  const own = as.archive && !as.waiting && `ui.help.archive.${k}` in UI ? `ui.help.archive.${k}` : as.devices && !as.archive && `ui.help.devices.${k}` in UI ? `ui.help.devices.${k}` : `ui.help.cmd.${k}`;
  return ui(as.lang, own as UIKey);
}

/** Where strom's source code is: the last line of a person's help (GNU AGPL 3.0 or later, its section 13). */
export const SOURCE_URL = "https://github.com/ACiDekCZ/strom-research";

function humanOverview(as: HelpAs): string {
  const rows = HUMAN_COMMANDS.flatMap((name) => {
    const said = humanOf(name, as);
    return said ? [[`  strom ${name}`, said]] : [];
  });
  const more = ui(as.lang, as.archive ? "ui.help.more.archive" : "ui.help.more");
  // the last line: "How Strom works", the documentation carried with strom and its pages on the web (spec 051 K2.1)
  const doc = ui(as.lang, "ui.help.doc", { site: docUrl(docLangOf(as.lang).lang).replace(/^https:\/\//u, "") });
  // the guide Genealogy basics on the web (spec 101 U6), in the help the menu's Help shows
  const learn = ui(as.lang, "ui.help.learn", { site: learnUrl(docLangOf(as.lang).lang).replace(/^https:\/\//u, "") });
  return [ui(as.lang, "ui.help.title"), "", table(rows), "", more, learn, ui(as.lang, "ui.help.source", { url: SOURCE_URL }), doc].join("\n");
}

function humanCommand(def: CommandDef, as: HelpAs): string {
  const name = def.path.join(" ");
  const said = humanOf(name, as);
  if (!said) return ui(as.lang, notSaid(def, as), { cmd: name });
  const examples = as.archive && !WAITING_COMMANDS.has(name) ? archiveExamples(def) : (def.examples ?? []);
  // an archive says nothing of an agent: the English details not pointed to there
  return [usageLine(def), "", said, ...(examples.length ? ["", ui(as.lang, "ui.help.examples"), ...examples.map((e) => `  ${e}`)] : []), ...(as.archive ? [] : ["", ui(as.lang, "ui.help.details", { cmd: name })])].join("\n");
}

/**
 * Why a person's help has no sentence for a command: not used here (an archive; a research waiting for its agent), a
 * command an archive uses with its help in English only (never "the agent's" there), or the agent's own.
 */
function notSaid(def: CommandDef, as: HelpAs): UIKey {
  const name = def.path.join(" ");
  if (!usedHere(name, as)) return as.waiting ? "ui.help.notwaiting" : "ui.help.notarchive";
  // the user's own (refused to an agent): never called the agent's, though its help is in English only
  return as.archive || def.person ? "ui.help.english" : "ui.help.agentonly";
}

function humanGroup(prefix: string[], as: HelpAs): string {
  const name = prefix.join(" ");
  const rows = subcommandsOf(prefix).flatMap((c) => {
    const said = humanOf(c.path.join(" "), as);
    return said ? [[`  strom ${c.path.join(" ")}`, said]] : [];
  });
  if (!rows.length) return ui(as.lang, as.archive ? (as.waiting ? "ui.help.notwaiting" : "ui.help.notarchive") : "ui.help.agentonly", { cmd: name });
  return [ui(as.lang, "ui.help.group", { cmd: name }), "", table(rows), "", ui(as.lang, as.archive ? "ui.help.more.archive" : "ui.help.more")].join("\n");
}

/** The line at the end of the agent's help a person at a terminal reads: their own help, in their language. */
function pointer(words: string[], as: HelpAs): string {
  // an archive says nothing of an agent
  return as.pointer ? `\n\n${ui(as.lang, as.archive ? "ui.help.human.archive" : "ui.help.human", { cmd: words.length ? ` ${words.join(" ")}` : "" })}` : "";
}

/**
 * Help: the catalog an agent reads, whoever asks (Milan, 2026-10-04: an agent always finds its whole interface, never
 * a person's shorter help — whether strom knows it is an agent or not, with a terminal or without); a person's in
 * their language with --human.
 */
export function helpAs(input: string[], as: HelpAs): string {
  const words = input.flatMap((w) => w.trim().split(/\s+/)).filter(Boolean);
  if (!as.human) return helpFor(words, as.archive, as.appUrl, as.waiting, as.beta, as.devices, as.working) + pointer(words, as);
  if (words.length === 0) return humanOverview(as);
  const found = match(words);
  if (found && found.used === words.length) return humanCommand(found.def, as);
  if (subcommandsOf(words).length > 0) return humanGroup(words, as);
  const real = aliasGroup(words);
  if (real) return humanGroup(real, as);
  const renamed = renamedHelp(words);
  if (renamed) return `${ui(as.lang, "ui.error.command.renamed", renamed)}\n→ strom help ${renamed.now} --human\n\n${helpAs([renamed.now], as)}`;
  const all = commands().filter((c) => c.path.length > 0).map((c) => c.path.join(" "));
  const near = suggest(words.join(" "), all.filter((c) => c.split(" ").length === words.length));
  return [ui(as.lang, "ui.help.unknown", { cmd: words.join(" ") }), ...near.map((c) => `  strom help ${c} --human`)].join("\n");
}

/** A group's help (`strom research`): the agent's, the line for a person at a terminal at its end. */
export function groupHelpAs(prefix: string[], as: HelpAs): string {
  return as.human ? humanGroup(prefix, as) : groupHelp(prefix, as.archive, as.waiting) + pointer(prefix, as);
}
