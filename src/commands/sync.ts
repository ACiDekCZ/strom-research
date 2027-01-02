// sync · sync undo · sync discard — a family tree coming back from the Strom app (or another
// program), compared with the research: what the user changed, taken in on
// their yes (core/sync.ts).

import { changes as unsaved } from "../core/git.ts";
import { queueVerify } from "../core/verify.ts";
import { compactSoon } from "../core/history.ts";
import { changeLines } from "../core/changelog.ts";
import fs from "node:fs";
import path from "node:path";
import { register } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { lines, truncate } from "../cli/format.ts";
import { decodingSaid, UI, ui, type UIKey } from "../cli/ui.ts";
import { eventName, humanDate, humanDay, humanPlace } from "../cli/human.ts";
import { EXIT, StromError, UsageError } from "../core/errors.ts";
import type { Family, Input, Person, Source, Task } from "../core/model.ts";
import { decideShorterNote } from "../core/shorternote.ts";
import { fileSha256, MAX_IN_TREE, mimeOf } from "../core/media.ts";
import { create, normId, update } from "../core/records.ts";
import { safeFolderName } from "../core/text.ts";
import { humanAge } from "../core/age.ts";
import { now, Tree } from "../core/tree.ts";
import { actsAsArchive } from "../core/state.ts";
import { detailsOf, appCropsGiven, appItemsHeld, appSendNewest, goneWords, appNotWritten, appPortraitsOf, mendPortraitKinds, appRefsOf, applySync, noteRetried, asksPerson, mediaWritten, guardedChange, houseWords, discardReceived, nothingSince, notWrittenList, removedList, unwrittenOf, withoutImages, planSync, readTreeFile, treeFileKept, receivedAll, receivedPending, receivedSince, receivedOf, removedByItsDecision, settleReceived, writtenCount, countedReceived, planState, type PlanTimes, SYNC_INBOX, syncConflicts, missingOpen, missingSaid, missingWritten, undoReceived, undoSync, keptLines, keptBy, syncOwners, undoFields, clientLabel, type MissingSaid, type UndoKept, type Change, type Plan, type Received, type SFact, type SPart, type Skipped, type Snapshot, type SyncInput, type Applied, type NotWritten, type SyncProposal } from "../core/sync.ts";
import { takeAppRecords } from "../core/apprecords.ts";
import { labels, type LabelKey } from "../gedcom/labels.ts";
import { mediaResolver } from "../core/appmedia.ts";
import { bridgeNotStarted, startLive } from "../core/live.ts";
import { appSendsChanges, sendAppUrl, stromAppUrl } from "../core/stromapp.ts";
import { appWindow, openAppIn, replaceGone } from "../core/appbrowser.ts";
import { isAgent } from "../core/which.ts";
import { answerDeletions, deletionLine, deletionsNoted, deletionsUntold, lookForLeft, undoDeletions } from "../core/deletions.ts";
import { answerMissing, missingAsked, missingItems, undoMissing } from "../core/missing.ts";
import { answerOwn, applySendImport, backupBeforeSendImport, importAnswered, sendInput, sendPlan, undoSendImport, type SendPlan, type SendValue } from "../core/sendimport.ts";
import { displayName } from "../core/people.ts";
import { settleProposals } from "../core/proposalsettle.ts";
import { idOrder } from "../core/idorder.ts";
import type { WritePhase } from "../core/writeclock.ts";
import { writeInto } from "../core/inside.ts";
import { writeFileAtomic } from "../core/json.ts";

/**
 * What was written, line by line (the operations' summaries, in English — for an agent or a script); a person at the
 * terminal reads the sentence in the research's language alone (found on Windows: English lines in a Czech research).
 */
/**
 * What a sync wrote, line by line, for an agent's session or a script — in the research's language, records by their
 * names (the person follows it in the agent's session; found on Windows: an undo told in English). A person at the
 * terminal reads the sentence alone.
 */
/** A task's ID as typed: "12", "t12", "T0012". */
const normTask = (id: string) => id.trim().toUpperCase().replace(/^T?(\d+)$/, (_, n: string) => `T${n.padStart(4, "0")}`);

function opsFor(ctx: Context, tree: Tree): string[] {
  // an archive's tasks wait put aside for research to come: not said
  const ops = actsAsArchive(tree) ? tree.written.filter((o) => !o.op.startsWith("task.")) : tree.written;
  return ctx.interactive && !isAgent(ctx.env) ? [] : changeLines(tree, ops, "", tree.lang).map((l) => l.text);
}

/** A child's tie to each parent as a change says it: "stepchild", or "own child (Marie Nováková), stepchild (Jan Novák)"; a word the research has none for, as the file gave it. */
function tiesText(by: Record<string, string> | undefined, said: string | undefined, lang: string, name: (k: string | undefined) => string): string {
  if (!by) return `„${said ?? ""}“`;
  const word = (r: string) => labels(lang)((r === "unknown" ? "unknownRelation" : r) as LabelKey);
  const words = Object.entries(by).map(([p, r]) => [name(p), word(r)] as const);
  return new Set(words.map((w) => w[1])).size === 1 ? (words[0]?.[1] ?? "") : words.map(([p, r]) => `${r} (${p})`).join(", ");
}

/** Why a change was left out, in the research's language where its code is known (the people by name), else as said. */
function skippedWhy(x: Skipped, lang: string): string {
  const name = (id: string | undefined) => (id ? (x.names?.[id] ? `${x.names[id]} [${id}]` : id) : "?");
  if (x.code === "child.parents-exist") return ui(lang, "ui.sync.skip.parents", { person: name(x.params?.person), family: name(x.params?.family) });
  if (x.code === "child.in-family") return ui(lang, "ui.sync.skip.infamily", { person: name(x.params?.person), family: name(x.params?.family) });
  if (x.code === "event.shared-number") return ui(lang, "ui.sync.skip.shared", { event: x.params?.event ?? "?", facts: x.params?.facts ?? "" });
  return x.why;
}

/** A name as the file writes it (Given /Surname/), as a person reads it. */
function shownName(n: string | undefined): string {
  return truncate((n ?? "").replace(/\//g, " ").replace(/\s+/g, " ").trim(), 80);
}

function factText(f: SFact | undefined, lang: string, name: (key: string) => string = (k) => k): string {
  if (!f) return "—";
  return [f.value, humanDate(f.date, lang), humanPlace(f.place, undefined, lang), detailText(f, lang, name)].filter(Boolean).join(", ") || "—";
}

/** What a fact says besides: its house, age (a couple's: each partner's) and cause. */
function detailText(f: SFact | undefined, lang: string, name: (key: string) => string = (k) => k): string {
  if (!f) return "";
  const ages = Object.entries(f.ages ?? {}).map(([who, a]) => `${name(who)} ${humanAge(a, lang)}`);
  return [f.house && houseWords(lang, f.house), f.age && humanAge(f.age, lang), ...ages, f.cause && ui(lang, "ui.sync.cause", { x: f.cause })].filter(Boolean).join(", ");
}

/** A position on the map as a map shows it: degrees, six decimals at most. */
const point = (p: { lat: number; lon: number }) => `${+p.lat.toFixed(6)}, ${+p.lon.toFixed(6)}`;

/** A new source of the app whose transcript counts as the user's reading (the send says evidence, or it is verified). */
function newReads(c: Change, incoming: Snapshot): boolean {
  const s = c.source ? incoming.sources?.get(c.source) : undefined;
  return !!s && s.quay !== 0 && (incoming.transcripts === "evidence" || !!s.verified);
}

/** One change as the user reads it, with what strom does with it. */
function changeLine(tree: Tree, c: Change, incoming: Snapshot, lang: string, readings?: Plan["readings"], decidePerson = false): string {
  // an older window of the app over a newer value: the change as it would be, asked about
  if (c.older) {
    const { older, asked: _a, ...change } = c;
    const line = changeLine(tree, { ...change, action: older.action }, incoming, lang, readings, decidePerson);
    return `${line.slice(0, line.lastIndexOf(" → "))} → ${ui(lang, "ui.sync.do.older")}`;
  }
  // a group of a surname's forms or a rejection the user decided in the app (core/surnames.ts)
  if (c.surname) {
    const sc = c.surname;
    const values = { n: c.n, forms: truncate(c.text ?? "", 160), was: truncate((sc.was ?? []).join(" | "), 160), line: truncate(sc.forms[0] ?? "", 120), why: sc.why ? ui(lang, `ui.sync.surname.why.${sc.why}` as UIKey) : "" };
    const key = sc.how === "warning" ? "ui.sync.surname.warning" : `ui.sync.${c.kind}${sc.how === "add" ? "" : `.${sc.how}`}`;
    const does = sc.how === "warning" ? "ui.sync.do.surname.report" : sc.how === "kept" ? "ui.sync.do.surname.kept" : "ui.sync.do.surname";
    return `${ui(lang, key as UIKey, values)} → ${ui(lang, does as UIKey)}`;
  }
  const name = (key: string | undefined) => {
    if (!key) return "?";
    if (key.startsWith("x:")) return (incoming.persons.get(key)?.names[0] ?? key).replace(/\//g, "").replace(/\s+/g, " ").trim();
    const p = tree.get<Person>(key);
    return p ? `${(p.names[0] ? `${p.names[0].given} ${p.names[0].surname}` : key).trim()} [${key}]` : key;
  };
  // a person's bound of a lineage the user set in the app (core/lineages.ts)
  if (c.line) {
    const key = c.line.mark === "FOUNDER" ? "ui.sync.lineage.founder" : c.line.mark === "NOCARRY" ? "ui.sync.lineage.nocarry" : "ui.sync.lineage.none";
    const does = c.takenBack ? "ui.sync.do.taken" : c.action === "report" ? "ui.sync.do.surname.report" : "ui.sync.do.lineage";
    return `${ui(lang, key, { n: c.n, name: name(c.person) })} → ${ui(lang, does)}`;
  }
  // the name of a lineage they gave in the app, under the person it is kept with (core/lineages.ts)
  if (c.lineName) {
    const l = c.lineName;
    const key = l.damaged ? "ui.sync.lineage.name.damaged" : l.name ? "ui.sync.lineage.name" : "ui.sync.lineage.name.none";
    const does = c.takenBack ? "ui.sync.do.taken" : c.action === "report" ? "ui.sync.do.surname.report" : "ui.sync.do.lineage";
    return `${ui(lang, key, { n: c.n, name: name(c.person), said: l.name ?? "", was: l.was ?? "" })} → ${ui(lang, does)}`;
  }
  // what the person said of a house in the app (core/housesync.ts): its name, a number, two joined or told apart, its point and marks, a municipality or a house unknown
  if (c.house && !c.deleted) {
    const h = c.house;
    const no = h.number;
    const when = no && (no.from || no.to) ? ` (${no.from ?? "?"}–${no.to ?? ""})` : "";
    const key = h.what === "name" && h.was ? "ui.sync.house.rename" : `ui.sync.house.${h.what}`;
    const values = {
      n: c.n,
      town: truncate(h.town, 80),
      house: h.house ? houseWords(lang, h.house) : "",
      name: truncate(h.name ?? "", 80),
      was: truncate(h.was ?? "", 80),
      number: no ? houseWords(lang, no.number) : "",
      when,
      other: h.same ? houseWords(lang, h.same.house) : "",
      at: h.location ? point(h.location) : "",
      items: truncate((h.reveal ?? []).join(", "), 80),
    };
    const does = c.takenBack ? "ui.sync.do.taken" : h.what === "town" ? "ui.sync.do.house.town" : h.what === "unknown" ? "ui.sync.do.house.unknown" : "ui.sync.do.house";
    return `${ui(lang, key as UIKey, values)} → ${ui(lang, does)}`;
  }
  const who = c.partners ? c.partners.map(name).join(" & ") || c.family || "?" : name(c.person);
  // a partner in their age: the given name
  const short = (key: string) => (key.startsWith("x:") ? name(key) : (tree.get<Person>(key)?.names[0]?.given ?? key));
  const kind = (f: SFact | undefined) => (f ? eventName(f.kind, lang, f.label) : "");
  // a file of the app's tree (spec 108): its place, and that it is kept as a record of the material
  if (c.media || c.code === "media.unreadable") {
    const f = c.media ? incoming.media?.get(c.media.file) : undefined;
    // a place taken off: the file of the research's record (the send no longer has it)
    const rec = c.media?.retract && c.media.record ? tree.get<Input>(c.media.record) : undefined;
    const file = truncate(f?.title ?? f?.name ?? rec?.title ?? rec?.name ?? c.text ?? c.media?.file.slice(0, 12) ?? "?", 80);
    const src = c.source ?? c.media?.link?.source;
    const at = c.person || c.partners ? who : src ? `„${truncate(incoming.sources?.get(src)?.title || tree.get<Source>(c.sourceId ?? src)?.title || src, 60)}“` : "?";
    const code = c.code === "media.eventMissing" ? "eventMissing" : c.code === "media.unreadable" ? "unreadable" : undefined;
    // a value of the file taken off in the app, kept in the research (spec 195 K4.1): said, with the commands below
    if (c.code === "gone" && c.kind === "media.edit") {
      const fields = (c.media?.fields ?? []).map((x) => ui(lang, `ui.sync.media.field.${x}` as UIKey)).join(", ");
      return `${ui(lang, "ui.sync.media.edit.gone", { n: c.n, who: at, file, fields })} → ${ui(lang, "ui.sync.do.gone")}`;
    }
    const key = code ? `ui.sync.media.${code}` : (c.kind === "media.link" || c.kind === "media.unlink") && c.media?.link?.type === "event" ? `ui.sync.${c.kind}.event` : `ui.sync.${c.kind}`;
    const fields = (c.media?.fields ?? []).map((x) => ui(lang, `ui.sync.media.field.${x}` as UIKey)).join(", ");
    const does = code === "unreadable" && c.media ? "ui.sync.do.media.garbled" : code ? `ui.sync.do.media.${code}` : c.media?.retract ? "ui.sync.do.media.removed" : c.kind === "media.edit" ? "ui.sync.do.media.edit" : c.media?.replaces ? "ui.sync.do.media.version" : "ui.sync.do.media";
    return `${ui(lang, key as UIKey, { n: c.n, who: at, file, kind: kind(c.fact), fields })} → ${ui(lang, does as UIKey)}`;
  }
  // a field the send says it carries, taken off in the app (_STROM_FIELDS)
  if (c.kind === "field.gone") {
    const x = goneWords(tree, c, incoming);
    return `${ui(lang, "ui.sync.field.gone", { n: c.n, who: x?.who ?? who, what: x?.what ?? "", text: truncate(x?.text ?? c.text ?? "", 80) })} → ${ui(lang, c.kept ? "ui.sync.do.kept" : c.action === "conflict" ? "ui.sync.do.deleted" : "ui.sync.do.remove")}`;
  }
  // a story written, changed or taken off in the app (spec 195 K5.1)
  if (c.story) {
    const said = (x: { title?: string; text?: string } | undefined) => truncate([x?.title, (x?.text ?? "").replace(/\s*\n\s*/gu, " / ")].filter(Boolean).join(": "), 80) || "—";
    const key = c.kind === "story.gone" ? "ui.sync.story.gone" : c.kind === "story.new" ? "ui.sync.story.new" : "ui.sync.story.changed";
    // an agent's sync writes it as a draft the user approves (core/sync.ts applySync): said so
    const draft = isAgent(tree.env) ? ".draft" : "";
    const does = c.action === "pick" ? "ui.sync.do.pick" : c.code === "gone" ? "ui.sync.do.gone" : c.gone ? "ui.sync.do.remove" : c.kind === "story.new" ? (`ui.sync.do.story${draft}` as const) : (`ui.sync.do.story.changed${draft}` as const);
    if (c.deleted) return `${ui(lang, key, { n: c.n, who, text: said(c.story.was), old: "", new: "" })} → ${ui(lang, c.action === "conflict" ? "ui.sync.do.deleted" : "ui.sync.do.remove")}`;
    return `${ui(lang, key, { n: c.n, who, text: said(c.kind === "story.gone" ? c.story.was : c.story), old: said(c.story.was), new: said(c.story) })} → ${ui(lang, does)}`;
  }
  // many people missing at once: one question of them all, or none missing any more
  if (c.kind === "people.missing") {
    const count = c.missing!.people.length;
    return `${ui(lang, count ? "ui.sync.people.missing" : "ui.sync.people.missing.none", { n: c.n, count, of: c.missing!.of })} → ${ui(lang, count ? "ui.sync.do.missing" : "ui.sync.do.deletion.back")}`;
  }
  const role = (r: string) => labels(lang)(r as LabelKey);
  const partWho = (p: SPart | undefined) => (!p ? "" : p.person && (p.person.startsWith("x:") || !p.name) ? name(p.person) : (p.name ?? name(p.person)));
  const v = {
    n: c.n,
    who,
    name: name(c.person),
    kind: kind(c.fact ?? c.was),
    fact: `${kind(c.fact ?? c.was)} ${factText(c.fact ?? c.was, lang, short)}`,
    was: c.kind === "fact.detail" ? detailText(c.was, lang, short) || "—" : factText(c.was, lang, short),
    now: c.kind === "fact.detail" ? detailText(c.fact, lang, short) : factText(c.fact, lang, short),
    when: [humanDate(c.fact?.date, lang), humanPlace(c.fact?.place, undefined, lang)].filter(Boolean).join(", "),
    text: truncate(c.text ?? "", 120),
    old: c.note ? truncate(c.note.was, 80) : c.title ? truncate(c.title.was, 80) || "—" : c.wasTitle !== undefined ? truncate(c.wasTitle, 80) || "—" : c.shown ? shownName(c.wasName) || ui(lang, "ui.conflict.primary.none") : shownName(c.wasName),
    new: c.note ? truncate(c.text ?? "", 80) : c.title || c.wasTitle !== undefined ? truncate(c.text ?? "", 80) || "—" : c.shown ? shownName(c.text) || ui(lang, "ui.conflict.primary.none") : shownName(c.text),
    title: c.title ? ui(lang, c.title.part === "before" ? "ui.conflict.titleBefore" : "ui.conflict.titleAfter") : "",
    child: name(c.child),
    // a child's tie to each parent: one word for both, else each parent's
    ties: c.kind !== "child.relation" ? "" : tiesText(c.child ? c.ties?.[c.child] : undefined, c.text, lang, name),
    kids:
      (c.kind === "family.new" && c.text ? ` + ${c.text.split(" ").filter(Boolean).map((k) => name(k.replace(/:(adopted|foster|step)$/, ""))).join(", ")}` : "") +
      // one partner married to somebody unknown (the app's "?" with no child)
      (c.kind === "family.new" && c.union ? ` (${ui(lang, (c.partners?.length ?? 0) < 2 && !c.text ? "ui.sync.union.alone" : "ui.sync.union.of", { union: ui(lang, `ui.sync.union.${c.union}` as UIKey) })})` : ""),
    union: ui(lang, `ui.sync.union.${c.union ?? "none"}` as UIKey),
    place: c.place?.name ?? "",
    at: c.place ? point(c.place) : "",
    from: c.place?.was ? point(c.place.was) : "",
    role: c.part ? role(c.part.role) : "",
    wasRole: c.wasPart ? role(c.wasPart.role) : "",
    part: partWho(c.part ?? c.wasPart),
    sources: (c.cites ?? (c.sourceId ? [{ source: c.sourceId }] : [])).map((x) => `„${truncate(incoming.sources?.get(x.source)?.title || tree.get<Source>(x.source)?.title || x.source, 60)}“`).join(", "),
  };
  // the note of a fact, or of someone the fact names: as the research has it and as the user wrote it in the app (B1)
  const noteSaid = (t: string | undefined) => truncate((t ?? "").replace(/\s*\n\s*/gu, " / "), 80) || "—";
  if (c.kind === "fact.note") Object.assign(v, { old: noteSaid(c.noteWas), new: noteSaid(c.text) });
  if (c.kind === "fact.detail" && c.gone) {
    const had = detailsOf(c.was ?? {});
    const off = new Set((c.text ?? "").split(" "));
    Object.assign(v, { text: detailText({ ...c.was!, house: off.has("house") ? had.house : undefined, age: off.has("age") ? had.age : undefined, cause: off.has("cause") ? had.cause : undefined, ages: Object.fromEntries(Object.entries(had).filter(([k]) => k.startsWith("ages:") && off.has(k)).map(([k, x]) => [k.slice(5), x])) } as SFact, lang, short) });
  }
  if (c.kind === "fact.part.note") Object.assign(v, { old: noteSaid(c.wasPart?.note), new: noteSaid(c.part?.note) });
  const key =
    // taken off in the app (spec 195): said as gone, kept
    (c.code === "gone" || c.gone) && (c.kind === "fact.note" || c.kind === "fact.part.note")
      ? `ui.sync.${c.kind}.gone`
      : c.kind === "fact.detail" && c.gone
      ? "ui.sync.fact.detail.gone"
      : (c.code === "gone" || c.gone) && c.kind === "name.gone"
      ? "ui.sync.name.other.gone"
      : c.code === "gone" && c.kind === "source.changed"
      ? "ui.sync.source.changed.gone"
      // the author or the archive of a source (spec 195 K5.2): edited, or taken off in the app
      : c.kind === "source.author" || c.kind === "source.archive"
      ? `ui.sync.${c.kind}${c.code === "gone" || c.gone ? ".gone" : ""}`
      // a note of a source: a new one, written over, or taken off in the app
      : c.kind === "source.note"
      ? `ui.sync.source.note${c.code === "gone" || c.gone ? ".gone" : c.note ? "" : ".new"}`
      : c.kind === "place.coords" && !c.place?.was
      ? "ui.sync.place.located"
      : c.kind === "fact.part"
        ? `ui.sync.fact.part${!c.part ? ".gone" : c.wasPart && c.wasPart.role !== c.part.role ? ".role" : c.wasPart ? ".link" : ""}`
        : c.kind === "name.new" && c.married
          ? "ui.sync.name.married"
          : (c.kind === "fact.confirm" || c.kind === "name.confirm") && c.confirm?.on === false
            ? `ui.sync.${c.kind}.back`
            // a value an earlier send wrote as the person's own, the import's as the file marks it (1127)
            : c.kind === "origin.import" && c.imported && c.imported.what !== "fact"
              ? `ui.sync.origin.import.${c.imported.what}`
            : c.kind === "fact.share"
              ? `ui.sync.fact.share${c.shared === "roleAt" ? ".role" : ""}${(c.shared === "roleAt" ? c.fact?.roleAt : c.fact?.share) ? "" : ".gone"}`
              // the main citation and the citations the user removed (spec 095)
              : c.kind === "fact.main"
                ? `ui.sync.fact.main${c.code === "fact.noMatch" ? ".nomatch" : c.mainOff ? ".off" : ""}`
                : c.code === "cite.notCarried"
                  ? "ui.sync.cite.notCarried"
                  : c.kind === "marriage.order" && c.action === "remove"
                    ? "ui.sync.marriage.order.dates"
                    : `ui.sync.${c.kind}`;
  // the app's sources and what a fact takes from them: said what becomes of them (a reading of a record, or a lead)
  // not the person's sync: a value of the user's or an import's only proposed, or not written at all (spec 066 U3)
  const guard = c.kept || c.asked || c.takenBack ? undefined : guardedChange(tree, c, { decidePerson });
  const does =
    c.kept && (c.kind === "family.new" || c.kind === "partner.new")
      ? "ui.sync.do.removed"
      : c.kept
      ? "ui.sync.do.kept"
      : c.deleted && !c.takenBack && !guard
      ? c.action === "conflict" ? "ui.sync.do.deleted" : "ui.sync.do.remove"
      : guard
      ? `ui.sync.do.${guard}`
      : c.asked
      ? `ui.sync.do.${c.asked === "setBack" ? "setback" : "cited"}`
      : c.takenBack
      ? "ui.sync.do.taken"
      // the user's confirmation against the scan (spec 065): the person's alone
      : c.kind === "fact.confirm"
      ? c.action === "report" ? "ui.sync.do.confirm.report" : !tree.personWrites ? "ui.sync.do.confirm.kept" : `ui.sync.do.confirm${c.confirm?.on === false ? ".back" : ""}`
      // …and of the name of their identity (spec 066 P5)
      : c.kind === "name.confirm"
      ? !tree.personWrites ? "ui.sync.do.confirm.kept" : `ui.sync.do.name.confirm${c.confirm?.on === false ? ".back" : ""}`
      : c.kind === "origin.import"
      ? "ui.sync.do.origin.import"
      // the Strom app's mark of a shared event (spec 085): who shares one the person's alone
      : c.kind === "fact.share"
      ? c.action === "add" ? "ui.sync.do.share" : !tree.personWrites ? "ui.sync.do.share.kept" : "ui.sync.do.share.user"
      // why the research keeps what the file changed (spec 095 K3.4)
      : c.code && `ui.sync.do.${c.code}` in UI
      ? `ui.sync.do.${c.code}`
      // taken off in the app as it was given (spec 195 K4.1): taken off with its history
      : c.gone
      ? "ui.sync.do.remove"
      // the main citation and a citation removed (spec 095): the person's alone
      : c.kind === "fact.main"
      ? !tree.personWrites ? "ui.sync.do.main.kept" : `ui.sync.do.main${c.mainOff ? ".off" : ""}`
      : c.kind === "fact.uncite" && c.action === "user"
      ? !tree.personWrites ? "ui.sync.do.uncite.kept" : "ui.sync.do.uncite"
      // the person's contact (spec 134 U11)
      : c.kind === "contact.email"
      ? `ui.sync.do.contact.${c.action !== "remove" ? "add" : tree.personWrites ? "remove" : "kept"}`
      // the order of a person's marriages by hand (spec 152): the user's, back to the dates by the person alone
      : c.kind === "marriage.order"
      ? c.action === "pick" ? "ui.sync.do.pick" : `ui.sync.do.order${c.action !== "remove" ? "" : tree.personWrites ? ".dates" : ".kept"}`
      : c.kind === "ids.add"
      ? "ui.sync.do.ids"
      : c.kind === "child.parents"
      ? "ui.sync.do.parents"
      : c.kind === "person.removed"
      ? `ui.sync.do.removed${c.action === "conflict" ? ".conflict" : ""}`
      : c.kind === "person.back" || c.kind === "couple.back" || c.kind === "deletion.back"
      ? `ui.sync.do.${c.kind}`
      : c.kind === "name.changed" && c.action === "user"
      ? "ui.sync.do.name.user"
      : c.kind === "name.shown"
      ? `ui.sync.do.name.shown${c.action === "conflict" ? ".conflict" : ""}`
      : c.kind === "name.now"
      ? "ui.sync.do.name.now"
      : c.kind === "name.gone"
      ? `ui.sync.do.name.${c.action === "remove" ? "gone" : "kept"}`
      : c.kind === "name.title" && (c.action === "add" || c.action === "user")
      ? `ui.sync.do.title${c.action === "user" ? ".user" : ""}`
      : c.kind === "note.changed" && c.action !== "pick"
      ? "ui.sync.do.note.changed"
      : c.kind === "family.union" && c.action !== "report"
      ? "ui.sync.do.family.union"
      : c.kind === "fact.detail" && c.action === "add"
      ? "ui.sync.do.detail"
      : (c.kind === "fact.note" || c.kind === "fact.part.note") && (c.action === "add" || c.action === "correct")
      ? `ui.sync.do.${c.kind}${c.action === "add" ? ".add" : ""}`
      : c.kind === "fact.part" && (c.action === "add" || c.action === "user")
        ? `ui.sync.do.part${c.action === "user" ? ".user" : ""}`
      : c.kind === "source.title"
        ? `ui.sync.do.source.title${c.action === "add" ? ".beside" : c.action === "user" ? ".user" : ""}`
      : (c.kind === "source.author" || c.kind === "source.archive") && c.action !== "report"
        ? c.action === "pick" ? "ui.sync.do.pick" : `ui.sync.do.source.field${c.action === "user" ? ".user" : ""}`
      : (c.kind === "source.author" || c.kind === "source.archive") && c.code === "gone"
        ? "ui.sync.do.gone"
      : c.kind === "source.note"
        ? c.action === "pick" ? "ui.sync.do.pick" : c.note ? `ui.sync.do.source.field${c.action === "user" ? ".user" : ""}` : "ui.sync.do.source.note.new"
      : c.kind === "source.new" && c.reading?.ok
        ? `ui.sync.do.source.new.reading${c.reading.edited ? ".edited" : ""}`
      : c.kind.startsWith("source.") || c.kind === "fact.cite" || c.kind === "person.cite" || c.kind === "family.cite"
        ? `ui.sync.do.${c.kind}${c.reads || (c.kind === "source.new" && newReads(c, incoming)) ? ".read" : ""}`
        : c.kind === "fact.new" && c.reads
          ? "ui.sync.do.reading"
        // a fact on an entry of the research's reading of a document: as sure as its readers read it
        : c.kind === "fact.new" && c.fact?.cites?.some((x) => readings?.get(x.source)?.ok)
          ? "ui.sync.do.reading.document"
          : `ui.sync.do.${c.action}`;
  // an archive: nobody reads a record there, nor is an agent told — said without it
  const said = actsAsArchive(tree) && `${does}.archive` in UI ? `${does}.archive` : does;
  return `${ui(lang, key as UIKey, v)} → ${ui(lang, said as UIKey)}`;
}

/** The one question of many people missing at once: the person's, no change of the research. */
const asksMissing = (c: Change) => c.kind === "people.missing" && c.action === "conflict";

/** What --json says of that question of this send's (I…) while it waits. */
function missingData(tree: Tree, input: string | undefined): { missing?: MissingSaid } {
  const missing = missingSaid(tree, input);
  return missing ? { missing } : {};
}

function planText(tree: Tree, plan: Plan, incoming: Snapshot, file: string, lang: string, edits: string, decidePerson = false): string {
  const shown = file.includes(" ") ? `"${file}"` : file;
  // the person's questions asked by an earlier send, still waiting: said (never asked again)
  const waiting = plan.waiting?.length ? ui(lang, "ui.sync.waiting", { n: plan.waiting.length, tasks: plan.waiting.join(", ") }) : undefined;
  if (!plan.changes.length) return lines(ui(lang, "ui.sync.nothing", { file: path.basename(file) }), waiting);
  // a question to the person is no change of the research: counted as what it is
  const q = plan.changes.filter((c) => asksPerson(c) || asksMissing(c)).length;
  const n = plan.changes.length - q;
  return lines(
    ui(lang, !q ? "ui.sync.title" : n ? "ui.sync.title.both" : "ui.sync.title.asks", { file: path.basename(file), n, q }),
    waiting,
    plan.base ? ui(lang, "ui.sync.base", { head: plan.head?.slice(0, 8) ?? incoming.since ?? "" }) : ui(lang, plan.head ? "ui.sync.headmissing" : "ui.sync.nobase", { head: plan.head?.slice(0, 8) ?? "" }),
    plan.partial ? ui(lang, "ui.sync.partial") : undefined,
    plan.identity.strangers.length ? ui(lang, "ui.sync.strangers", { ids: plan.identity.strangers.join(", ") }) : undefined,
    "",
    plan.changes.map((c) => `  ${changeLine(tree, c, incoming, lang, plan.readings, decidePerson)}`),
    "",
    goneLines(plan.changes, lang, file, "ui.sync.gone"),
    // an archive mirrors the app whatever the setting says (planSync)
    actsAsArchive(tree) ? ui(lang, "ui.sync.edits.archive") : ui(lang, "ui.sync.edits", { mode: ui(lang, edits === "user" ? "ui.sync.mode.user" : "ui.sync.mode.conflict") }),
    ui(lang, "ui.sync.next", { file: shown }),
  );
}

/**
 * The Strom app at this address, where it opens (core/appbrowser.ts: the installed app first; never Safari: it cannot
 * reach the bridge). `holdsTree`: a tree handed over, in the browser it came from only.
 */
export function openAppAt(ctx: Context, url: string, opts: { holdsTree?: boolean } = {}): boolean {
  const win = appWindow(ctx.settings, ctx.env, process.platform, opts);
  // the browser kept for the app is no longer here: said, the one it opens in now kept instead
  const replaced = replaceGone(ctx.settings, win);
  if (replaced) ctx.io.stdout(ui(ctx.uiLang(), replaced.now ? "ui.app.browser.gone" : "ui.app.browser.gone.none", { gone: replaced.gone, now: replaced.now ?? "" }) + "\n");
  return openAppIn(win, url, ctx.env).opened;
}

/**
 * The Strom app sends the tree itself: the bridge started, the app opened with ?send= (installed from a Chromium
 * browser first, else in such a browser's tab), and the tree waited for. The file it came as, or what to do instead.
 */
async function fromApp(ctx: Context, tree: Tree, lang: string): Promise<{ file?: string; text: string; settled?: boolean; written?: Record<string, unknown> }> {
  const root = tree.root;
  if (!appSendsChanges(ctx.settings)) return { text: ui(lang, "ui.sync.nosend") };
  // a strom.app.url that is no address of the app: refused before the bridge starts — no address built on it (B1-c)
  stromAppUrl(ctx.settings);
  // what the app sends the bridge writes at once (unless the user reviews each send): what came of it is said, not shown to write
  const atOnce = actsAsArchive(tree) || !ctx.settings.syncReview(tree.config);
  const asked = Date.now();
  const info = startLive(root, ctx.env, { current: true });
  if (!info) throw bridgeNotStarted(root, ctx.env, asked);
  const url = sendAppUrl(info.url, ctx.settings);
  const since = Date.now();
  const opened = openAppAt(ctx, url);
  const minutes = Math.max(1, Math.round(Number(ctx.env.STROM_SYNC_WAIT_MS ?? 10 * 60_000) / 60_000));
  ctx.io.stderr(`${opened ? `${ui(lang, "ui.sync.wait", { min: minutes })}\n${ui(lang, "ui.sync.wait.open", { url })}` : ui(lang, "ui.app.url", { url })}\n`);
  const until = since + Number(ctx.env.STROM_SYNC_WAIT_MS ?? 10 * 60_000);
  while (Date.now() < until) {
    if (atOnce) {
      // the newest send since: once written (or nothing new in it), said
      const sent = receivedAll(root).find((r) => Date.parse(r.at) >= since);
      if (sent && sent.state !== "pending" && sent.state !== "replaced") return sentText(tree, sent, lang);
    } else {
      const file = receivedSince(root, since);
      if (file) return { file, text: "" };
    }
    // the app sends nothing: said at once, not after the whole wait
    const why = nothingSince(root, since);
    if (why) return { text: ui(lang, `ui.sync.nothing.${why}` as UIKey), settled: why !== "no-tree" };
    await new Promise((r) => setTimeout(r, 500));
  }
  return { text: ui(lang, "ui.sync.waited", { min: minutes }) };
}

/** So many commands to take off there too what was taken off in the app are listed (the rest: strom sync shows them). */
const GONE_SHOWN = 10;

/**
 * What was taken off in the Strom app and stays in the research (spec 195 K1.1): how many, and the command that takes
 * each off there too (a note of a record or a fact, another name; a participant's note by its fact) — none, nothing said.
 */
export function goneLines(items: readonly { kind: string; code?: string; person?: string; family?: string; noteN?: number; sourceId?: string; text?: string; was?: SFact; fact?: SFact; media?: { record?: string; fields?: string[] }; params?: Record<string, string> }[], lang: string, file: string, head: "ui.sync.gone" | "ui.sync.app.gone"): string[] {
  const gone = items.filter((c) => c.code === "gone" && (c.kind === "note.gone" || c.kind === "fact.note" || c.kind === "fact.part.note" || c.kind === "name.gone" || c.kind === "source.changed" || c.kind === "media.edit" || c.kind === "story.gone" || c.kind === "source.author" || c.kind === "source.archive" || c.kind === "source.note"));
  if (!gone.length) return [];
  const reason = JSON.stringify(ui(lang, "ui.sync.gone.reason"));
  const quote = (s: string) => JSON.stringify(s);
  const command = (c: (typeof gone)[number]): string => {
    const owner = c.params?.person ?? c.params?.family ?? c.person ?? c.family ?? "?";
    const event = c.params?.event ?? c.was?.id ?? c.fact?.id;
    if (c.kind === "note.gone") return `strom note retract ${owner} ${c.params?.note ?? c.noteN ?? "?"} --reason ${reason}`;
    if (c.kind === "fact.note") return `strom note retract ${event ?? "?"} 1 --reason ${reason}`;
    if (c.kind === "story.gone") return `strom story retract ${owner} --reason ${reason}`;
    if (c.kind === "name.gone") return `strom name retract ${owner} ${quote(c.params?.name ?? c.text ?? "")} --reason ${reason}`;
    // a record's words: looked at, never taken off by a sync
    if (c.kind === "source.changed") return `strom source show ${c.params?.source ?? c.sourceId ?? "?"}`;
    // a source's author taken off by "", its archive looked at (spec 195 K5.2)
    if (c.kind === "source.author") return `strom source edit ${c.params?.source ?? c.sourceId ?? "?"} --author ""`;
    if (c.kind === "source.archive") return `strom source show ${c.params?.source ?? c.sourceId ?? "?"}`;
    if (c.kind === "source.note") return `strom note retract ${c.params?.source ?? c.sourceId ?? "?"} ${c.params?.note ?? c.noteN ?? "?"} --reason ${reason}`;
    // a file's title, kind or date taken off by "", its note taken back by its number
    if (c.kind === "media.edit") {
      const rec = c.params?.record ?? c.media?.record ?? "?";
      const fields = (c.params?.fields ?? c.media?.fields?.join(",") ?? "").split(",").filter(Boolean);
      const edit = fields.filter((f) => f !== "note").map((f) => `--${f} ""`);
      return [edit.length ? `strom input edit ${rec} ${edit.join(" ")}` : "", fields.includes("note") ? `strom note retract ${rec} ${c.params?.note ?? c.noteN ?? "?"} --reason ${reason}` : ""].filter(Boolean).join(" ; ");
    }
    return `strom event edit ${event ?? "?"} --reason ${reason}  (strom person show ${owner})`;
  };
  // a record's notes move up a number as one is taken off: the higher first
  const noted = (c: (typeof gone)[number]) => (c.kind === "note.gone" ? (c.person ?? c.family) : c.kind === "source.note" ? (c.params?.source ?? c.sourceId) : undefined);
  const order = [...gone].sort((x, y) => (noted(x) && noted(x) === noted(y) ? Number(y.params?.note ?? y.noteN ?? 0) - Number(x.params?.note ?? x.noteN ?? 0) : 0));
  const commands = [...new Set(order.map(command))];
  return [
    ui(lang, head, { n: gone.length }),
    ...commands.slice(0, GONE_SHOWN).map((x) => `  ${x}`),
    commands.length > GONE_SHOWN ? ui(lang, "ui.sync.gone.more", { n: commands.length - GONE_SHOWN, file: path.basename(file) }) : undefined,
    "",
  ].filter((x): x is string => x !== undefined);
}

/** What became of a send the bridge wrote at once: written (and what waits for the user's decision), or nothing new in it. */
function sentText(tree: Tree, sent: Received, lang: string): { text: string; settled: true; written: Record<string, unknown> } {
  const conflicts = sent.state === "written" && sent.input ? syncConflicts(Tree.open(tree.root, tree.env), sent.input) : [];
  const written = { intake: sent.intake, state: sent.state, changes: sent.changes, ...(sent.input ? { input: sent.input } : {}), conflicts };
  const text =
    sent.state === "written" && sent.input
      ? lines(ui(lang, "ui.sync.app.written", { n: sent.changes, input: sent.input }), conflicts.length ? ui(lang, "ui.sync.app.conflicts", { n: conflicts.length }) : undefined)
      : ui(lang, "ui.sync.app.nothing");
  // what was taken off in the app and stays in the research (spec 195 K1.1): said, never "nothing new"
  const gone = goneLines((sent.notWritten ?? []).map(({ fact: _, ...x }) => x), lang, sent.file, "ui.sync.app.gone");
  if (gone.length && sent.state !== "written") return { text: lines(gone).trimEnd(), settled: true, written };
  return { text: gone.length ? lines(text, gone).trimEnd() : text, settled: true, written };
}

/** A family tree file without the images written into it (core/sync.ts). */
export { withoutImages };

function numbers(v: unknown, max: number): Set<number> | undefined {
  if (v === undefined) return undefined;
  const out = new Set<number>();
  for (const part of String(v).split(/[\s,;]+/).filter(Boolean)) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(part);
    if (!m) throw new UsageError(`--only takes numbers of the list, e.g. 1,3,5-7 — not "${part}"`);
    for (let i = Number(m[1]); i <= Number(m[2] ?? m[1]); i++) {
      if (i < 1 || i > max) throw new UsageError(`--only: there is no change ${i} (1–${max})`);
      out.add(i);
    }
  }
  return out;
}

/**
 * Tests only: a pause once planned, before the count is said and the lock taken (STROM_TEST_SYNC_PLANNED=<file>) — the
 * file made, waited for until it is gone (at most a minute): a test looks at the send being counted, writes meanwhile.
 */
function heldAfterPlan(file: string | undefined): void {
  if (!file) return;
  writeInto(file, "planned\n");
  const until = Date.now() + 60_000;
  const pause = new Int32Array(new SharedArrayBuffer(4));
  while (fs.existsSync(file) && Date.now() < until) Atomics.wait(pause, 0, 0, 50);
}

/** Where a document taken in is kept in inputs/: under its input's ID — beside a copy of that name somebody keeps there (one changed by hand, its write taken back), never over it. */
function freeCopy(root: string, id: string, name: string): string {
  let rel = `inputs/${id}-${name}`;
  for (let n = 2; fs.existsSync(path.join(root, rel)); n++) rel = `inputs/${id}-${n}-${name}`;
  return rel;
}

/** At most this many people (and couples) listed by name in strom sync as-import's preview, each list apart. */
const AS_IMPORT_SHOWN = 40;

/** strom sync as-import's preview for the person: what becomes the family tree's, person by person, and what stays and why. */
function asImportPreview(tree: Tree, plan: SendPlan, lang: string): string {
  const who = (id: string) => {
    const o = tree.get<Person | Family>(id);
    if (o?.type === "person") return `${displayName(o)} [${id}]`;
    if (o?.type === "family") return `${o.partners.map((p) => { const q = tree.get<Person>(p); return q ? displayName(q) : p; }).join(" & ")} [${id}]`;
    return id;
  };
  const what = (v: SendValue) => {
    if (v.what === "name") return ui(lang, "ui.sync.asimport.what.name", { name: shownName(v.name) });
    if (v.what === "sex") return ui(lang, "ui.sync.asimport.what.sex");
    const o = tree.get<Person | Family>(v.owner);
    const e = o?.events.find((x) => x.id === v.ref);
    return [eventName(v.kind, lang, e?.label), humanDate(e?.date, lang)].filter(Boolean).join(" ");
  };
  const byOwner = (list: SendValue[]) => {
    const out = new Map<string, SendValue[]>();
    for (const v of list) out.set(v.owner, [...(out.get(v.owner) ?? []), v]);
    return [...out];
  };
  const change = plan.values.filter((v) => !v.stay && !v.done);
  const stays = plan.values.filter((v) => v.stay);
  const changeLines = byOwner(change);
  const stayLines = stays.map((v) => ui(lang, "ui.sync.asimport.stay.line", { who: who(v.owner), what: what(v), why: ui(lang, `ui.sync.asimport.why.${v.stay!}` as UIKey) }));
  return lines(
    ui(lang, "ui.sync.asimport.head", { input: plan.input, day: humanDay(`${plan.day}T12:00:00.000Z`, lang), persons: plan.persons }),
    plan.answer ? ui(lang, `ui.sync.asimport.answered.${plan.answer}` as UIKey) : undefined,
    change.length ? ui(lang, "ui.sync.asimport.change", { n: plan.change.values, p: plan.change.persons, names: plan.change.names, sexes: plan.change.sexes, facts: plan.change.facts }) : ui(lang, "ui.sync.asimport.change.none"),
    changeLines.slice(0, AS_IMPORT_SHOWN).map(([owner, vs]) => ui(lang, "ui.sync.asimport.line", { who: who(owner), what: vs.map(what).join(", ") })),
    changeLines.length > AS_IMPORT_SHOWN ? ui(lang, "ui.sync.asimport.more", { n: changeLines.length - AS_IMPORT_SHOWN }) : undefined,
    stays.length ? ui(lang, "ui.sync.asimport.stay", { n: plan.stay.values, changed: plan.stay.changed, confirmed: plan.stay.confirmed, was: plan.stay.was, other: plan.stay.other }) : undefined,
    stayLines.slice(0, AS_IMPORT_SHOWN),
    stayLines.length > AS_IMPORT_SHOWN ? ui(lang, "ui.sync.asimport.more", { n: stayLines.length - AS_IMPORT_SHOWN }) : undefined,
    plan.done ? ui(lang, "ui.sync.asimport.done", { n: plan.done }) : undefined,
    change.length ? ui(lang, "ui.sync.asimport.next", { input: plan.input }) : undefined,
  );
}

register(
  {
    path: ["sync"],
    summary: "A family tree coming back (the Strom app, another program): what you changed, into the research — shown first",
    group: "research",
    tree: true,
    writes: true,
    // what a file would bring (no --apply) and the inbox read only: anybody's, also on a research sealed on another
    // computer; --app starts the bridge, which writes what the app sends at once — a write
    writesWith: ({ opts }) => !!opts.apply || !!opts.app,
    // the Strom app may take minutes to send the tree: the tree is locked only while a sync is written
    lock: "sections",
    description:
      "Compares the file with the research and shows what it would take: people, facts, names, notes, families and\n" +
      "children the file has and the research not; facts changed in it; what is no longer in it. A file of the Strom app\n" +
      "names the state of the research it was given (_STROM_HEAD): only what was changed since then counts as your edit;\n" +
      "without it (another program, an older export) only additions are taken, differences wait to be picked (--only).\n" +
      "Nothing is lost without a trace: additions are leads citing one source (this sync), a lead is corrected with the\n" +
      "reason. What you saw in the Strom app, changed there and sent yourself holds at once: a record's fact is withdrawn\n" +
      "with the reason, kept with its source. Where the research changed it since, or it is not certain what you saw (an\n" +
      "agent's strom sync, a file with no _STROM_HEAD), a change to a fact a record proves is a conflict for you to decide —\n" +
      "or, with sync.edits user, your edit wins there too. What you deleted in the Strom app and no record gives is\n" +
      "taken away here too, its history kept, and can be put back; what a record gives is asked about first (What waits).\n" +
      "A file of another research, or one where few people are the research's, is refused. Writes only with --apply; one sync is one commit: strom sync undo I… takes it back.\n" +
      "--app: the Strom app sends the tree itself — strom opens it (the bridge), the user picks the tree and confirms\n" +
      "there, strom waits for it and shows what it brings; then strom sync <the file it names> --apply.\n" +
      "The app may also send on its own (its bridge's address kept): such a tree waits in the inbox — --inbox lists\n" +
      "them, strom sync <the file> --apply writes one, strom sync discard throws it away.\n" +
      "The Strom app's files in the tree it sends (a portrait, a couple's photo, attachments of a person, a couple, an\n" +
      "event or a source) are each one record of the material (strom input), its bytes kept by their hash in the shared\n" +
      "store as they came: what the research lacks is added (the record, its places, a portrait's new version, a title,\n" +
      "kind, date or note) — never a conflict, never a task; an event the research does not have: the file at its person.\n" +
      "A send that says it carries every file of its tree (the bridge's POST /sync?media=app) takes off, against the tree\n" +
      "the bridge gave that copy with its files, a place of a file it no longer has (and a title, kind, date or note\n" +
      "removed); a record with no place left is out of the tree, its file kept. Without that word files only add.",
    args: [{ name: "file", description: "the tree: GEDCOM (.ged) or the Strom app's JSON (none with --app or --inbox)" }],
    options: [
      { name: "app", type: "boolean", description: "straight from the Strom app: it opens, the user sends the tree from it, strom waits for it" },
      { name: "inbox", type: "boolean", description: "the trees the Strom app sent that wait for the user's word" },
      { name: "apply", type: "boolean", description: "write it (without: only show)" },
      { name: "only", type: "string", value: "<numbers>", description: "with --apply: only these changes of the list (1,3,5-7) — a difference is taken only this way" },
      { name: "edits", type: "string", value: "<conflict|user>", description: "this once: a change to a fact a record proves, changed in the research since or not certain to be seen in the app, is a conflict (default) or your edit wins (setting sync.edits)" },
      { name: "force", type: "boolean", description: "the file is the research's though few of its people match" },
      { name: "again", type: "boolean", description: "a file taken in before, once more" },
    ],
    examples: ["strom sync ~/Downloads/family.ged", "strom sync family.ged --apply", "strom sync family.json --apply --only 1,4"],
    async run(ctx: Context, { args, opts }) {
      const tree = ctx.tree();
      const lang = tree.lang;
      if (opts.inbox) {
        const waiting = receivedPending(tree.root);
        const at = (r: { file: string }) => ctx.display(path.join(tree.root, SYNC_INBOX, r.file));
        return {
          text: waiting.length
            ? lines(
                ui(lang, "ui.sync.inbox.title", { n: waiting.length }),
                waiting.map((r) => `  ${r.intake}  ${humanDay(r.at, lang)} ${r.at.slice(11, 16)}  ${ui(lang, "ui.sync.inbox.changes", { n: r.changes })}  ${at(r)}`),
                "",
                ui(lang, "ui.sync.inbox.next", { file: at(waiting[0]!) }),
              )
            : ui(lang, "ui.sync.inbox.none"),
          data: { inbox: waiting.map((r) => ({ intake: r.intake, at: r.at, changes: r.changes, file: path.join(tree.root, SYNC_INBOX, r.file), ...(r.tree ? { tree: r.tree } : {}), ...(r.sent ? { sent: r.sent } : {}), transcripts: r.transcripts })) },
        };
      }
      if (opts.app && args[0]) throw new UsageError("--app takes the tree from the Strom app — no file with it");
      if (!opts.app && !args[0]) throw new UsageError("which tree? a file, or --app (straight from the Strom app)", { hint: "strom sync ~/Downloads/family.ged · strom sync --app · what waits: strom sync --inbox", code: "sync.which", params: {} });
      if (opts.app && opts.apply) throw new UsageError("--app shows what the tree brings; write it then with the file it names", { hint: "strom sync --app, then strom sync <file> --apply" });
      let got: string | undefined;
      if (opts.app) {
        const r = await fromApp(ctx, tree, lang);
        // nothing to show: written at once by the bridge, the app said so (nothing changed, cancelled) — or never
        // answered, or has no tree of this research
        if (!r.file) return { text: r.text, data: { received: null, ...(r.written ? { written: r.written } : {}) }, exitCode: r.settled ? EXIT.ok : EXIT.needsInput };
        got = r.file;
      }
      const shownAs = got ? ctx.display(got) : args[0]!;
      const file = got ?? ctx.resolvePath(args[0]!);
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) throw new UsageError(`no such file: ${args[0]}`);
      const edits = opts.edits === undefined ? ctx.settings.syncEdits(tree.config) : String(opts.edits);
      if (edits !== "conflict" && edits !== "user") throw new UsageError("--edits is conflict or user");
      const sha = fileSha256(file);
      // the very same file as the last sync written: nothing new — the same as an earlier one, with another written
      // since, is compared (it may set back what that one changed; found on Mac: a value set back, "nothing new", lost)
      const syncs = tree.list<SyncInput>("input").filter((i) => i.sync && !i.sync.undone);
      const last = syncs.reduce<SyncInput | undefined>((a, i) => (!a || idOrder(i.id, a.id) > 0 ? i : a), undefined);
      const before = last?.sha === sha ? last : undefined;
      // the bridge that leaves a send to this strom to count (STROM_SYNC_TELL): told as it reads it (a refusal from
      // here on is the send's) and how many changes it brings, once planned — the app hears it while it is written
      // (steps: a taking in of the app's tree, which may last minutes — how much is written, and when it is being saved)
      const steps = ctx.env.STROM_SYNC_TELL === "steps";
      const tell = (steps || ctx.env.STROM_SYNC_TELL === "1") && opts.apply && !tree.dryRun ? (line: string) => ctx.io.stderr(`strom-sync: ${line}\n`) : undefined;
      // the bridge that listens may end meanwhile: nobody to tell is no reason to leave the tree half written
      if (steps) for (const out of [process.stdout, process.stderr]) out.on("error", () => {});
      const writes = !!opts.apply && !tree.dryRun;
      // an archive has no list of what waits that would look through the sends of an older strom, and nothing of them is
      // tidied away before that
      if (writes && actsAsArchive(tree)) lookForLeft(tree);
      // (…but a send of it that left something out: tried again)
      const left = before && writes ? receivedAll(tree.root).some((r) => r.input === before.id && !!r.unwritten?.length) : false;
      if (before && !opts.again && !left) {
        // the app sent the very same tree again: nothing waits of it
        if (writes) {
          countedReceived(tree.root, file, 0);
          tell?.("planned 0");
          settleReceived(tree.root, file, { state: "nothing", changes: 0 });
        }
        return { text: ui(lang, "ui.sync.again", { input: before.id }), data: { input: before.id, changes: [], plans: 0 } };
      }
      // where the time goes (ms; the bridge's line in live.log): the file read, planned (each time), the lock waited
      // for, written, what only the app keeps, the send settled; the start, the check of the data and the commit are
      // cli/main.ts's, into the same clock — planned once: again under the lock only when the research changed meanwhile
      const clock = ctx.clock;
      const planParts: PlanTimes = {};
      let plans = 0;
      const clocked = <T>(phase: WritePhase, fn: () => T): T => clock.time(phase, fn);
      const timing = () => ({ phases: clock.phases, phaseParts: clock.parts, plans, planParts: Object.fromEntries(Object.entries(planParts).map(([k, v]) => [k, Math.round(v ?? 0)])) });
      // the research as the plan finds it: the same under the lock, and the plan holds (nothing written between)
      const planned = writes ? planState(tree) : undefined;
      tell?.("reading");
      // written: the files of the app's tree it carries are kept in the shared store as they are read (spec 108 P8)
      // a file it names by its hash (spec 133) found in the store or the research's own files, as the bridge's check found it
      const store = ctx.settings.shared()?.value;
      const reading = { store, resolve: mediaResolver(tree, store) };
      const incoming = clocked("read", () => readTreeFile(file, tree.config.lang, writes ? { media: reading } : {}));
      // a Windows program's code page it was read in, characters it could not read: said, and in --json
      const said = decodingSaid(lang, path.basename(file), incoming.decoding ?? {});
      const decoding = incoming.decoding ?? {};
      // a send of the Strom app (through the bridge): nobody picks from it
      const sent = !!receivedOf(tree.root, file);
      // the app said it sends every file of its tree (POST /sync?media=app): a place of one it was given and no longer has goes
      const mediaApp = !!receivedOf(tree.root, file)?.mediaApp;
      // a portrait's kind an earlier send took off (the app keeps none of a portrait, 2. 12.): back before it is planned
      if (writes && sent) clock.locked((fn) => tree.withTreeLock(fn), "plan", () => clocked("app", () => mendPortraitKinds(tree)));
      const plan = clocked("plan", () => planSync(tree, incoming, edits, { force: !!opts.force, sent, mediaApp, times: planParts }));
      plans++;
      // what the plan read is that very state (another strom may have committed, or written and taken back, while it read)
      const read = planned !== undefined && tree.readAsOf(planned);
      // what only the app keeps of its tree (spec 168: its lists, views of the table, portraits' crops): kept as it sent
      // them, whatever else the send brings — never a change shown, numbered or asked; what of it is not written, said
      let appLeft: NotWritten[] = [];
      const takeApp = (snap: Snapshot, done: readonly Applied[] = []) => {
        if (!writes || !snap.appRecords) return;
        const refs = appRefsOf(tree, snap, done);
        appLeft = appNotWritten(takeAppRecords(tree, { ...snap.appRecords, ...(snap.head ? { head: snap.head } : {}), held: () => appItemsHeld(tree, snap), newest: () => appSendNewest(tree, snap, file) }, refs, appPortraitsOf(snap, refs), appCropsGiven(tree, snap, store)).left);
      };
      const appSaid = () => (appLeft.length ? { appNotWritten: appLeft } : {});
      if (writes) {
        heldAfterPlan(ctx.env.STROM_TEST_SYNC_PLANNED);
        countedReceived(tree.root, file, plan.changes.length);
        tell?.(`planned ${plan.changes.length}`);
      }
      // a send of the app that brings nothing the research has not: nothing waits of it any more
      if (writes && !plan.changes.length) {
        clocked("app", () => takeApp(incoming));
        clocked("settle", () => settleReceived(tree.root, file, { state: "nothing", changes: 0, ...(appLeft.length ? { notWritten: appLeft } : {}), waiting: plan.waiting, keptByDecision: plan.decided, missing: plan.missing?.people.length ? plan.missing.was : undefined }));
        noteRetried(tree.root, plan);
      }
      if (!opts.apply || !plan.changes.length || tree.dryRun) {
        if (opts.only !== undefined && !opts.apply) throw new UsageError("--only goes with --apply");
        return {
          text: lines(got ? ui(lang, "ui.sync.got") : undefined, said, planText(tree, plan, incoming, shownAs, lang, edits, ctx.settings.hypothesesDecide(tree.config) === "person")),
          data: { ...(got ? { received: got } : {}), ...decoding, base: plan.base, head: plan.head ?? null, partial: plan.partial, changes: plan.changes, strangers: plan.identity.strangers, ...(plan.mended ? { mended: plan.mended } : {}), ...(plan.waiting ? { waiting: plan.waiting } : {}), ...(plan.decided ? { keptByDecision: plan.decided } : {}), ...missingData(tree, plan.missing?.people.length ? plan.missing.was : undefined), ...appSaid(), ...timing() },
        };
      }
      const only = numbers(opts.only, plan.changes.length);
      let input: SyncInput | undefined;
      let applied = 0;
      let again = 0;
      let skipped: Skipped[] = [];
      let proposed: SyncProposal[] = [];
      let retracted: string[] = [];
      let written: Plan = plan;
      clock.locked<void>((fn) => tree.withTreeLock(fn), "write", () => {
        // what another process wrote meanwhile counts: the changes again, now that the tree is ours — the ones picked by
        // number must be the ones shown; all of them are what the file brings now. Nothing written meanwhile (the same
        // commit, nothing of data/ or strom.json apart from it): the plan made holds, with the file as it planned it
        // (nothing waits unsaved where the state is the planned one: nothing more is asked of git)
        const held = read && planState(tree) === planned;
        const now1 = held ? incoming : clocked("read", () => readTreeFile(file, tree.config.lang, { media: reading }));
        const fresh = held ? plan : clocked("plan", () => planSync(tree, now1, edits as "conflict" | "user", { force: !!opts.force, sent, mediaApp, times: planParts }));
        if (!held) plans++;
        let applyFrom = performance.now();
        if (only && (fresh.changes.length !== plan.changes.length || fresh.changes.some((c, i) => c.kind !== plan.changes[i]!.kind || c.person !== plan.changes[i]!.person)))
          throw new UsageError("the research changed while this was shown — look again", { hint: `strom sync ${args[0] ?? file}` });
        written = fresh;
        // nothing to write (only what is said): no input, no commit — a send of the app brought nothing new
        // (a question to the person is written: its task — core/shorternote.ts)
        if (!fresh.changes.some((c) => (only ? only.has(c.n) : c.action !== "pick") && (c.action !== "report" || asksPerson(c)))) return clocked("app", () => takeApp(now1));
        // from its first record to its commit one write: ended by force on the way, all of it is taken back
        tree.begin(ctx.display(file), held ? [] : unsaved(tree.root, ["data/", "strom.json", "history/", "quality/"]));
        const id = tree.peekId("I");
        // the device of the app that sent it (spec 094): named on every operation the send writes, and on its input
        if (now1.client) tree.via = now1.client;
        const size = fs.statSync(file).size;
        // what the app sent through the bridge is not kept as a file: the app sends the whole tree, maybe every few
        // minutes — a copy each time would swell the history; the commit says what it changed
        const fromApp = !!receivedOf(tree.root, file);
        // kept as the document the source cites — without the images in it (the research's own excerpts, back from
        // the app, the files of its tree kept in the shared store: megabytes in the history for nothing), so only as
        // large as it is without them; in UTF-8, as strom keeps every text: its header says so (a Windows program's
        // CHAR ANSI would be wrong now)
        const keptText = !fromApp ? withoutImages(treeFileKept(file)) : undefined;
        const stored = keptText !== undefined && Buffer.byteLength(keptText) <= MAX_IN_TREE ? freeCopy(tree.root, id, safeFolderName(path.basename(file))) : undefined;
        const made = create<SyncInput>(
          tree,
          "input",
          { name: path.basename(file), ...(stored ? { file: stored } : {}), sha, size, mime: mimeOf(file), from: ctx.display(file), kind: "tree", state: "processed" } as never,
          (iid) => `+${iid} input tree "${truncate(path.basename(file), 50)}" (sync)`,
        );
        // (after its record: a strom ended between them leaves no file nobody knows of)
        if (stored) {
          tree.remember(path.join(tree.root, stored));
          fs.mkdirSync(path.join(tree.root, "inputs"), { recursive: true });
          tree.keeps(path.join(tree.root, stored), keptText!);
          writeFileAtomic(path.join(tree.root, stored), keptText!);
        }
        const day = humanDay(now(), lang);
        // the app's sends of one day: one source (each sync its own input and commit)
        const title = fromApp ? ui(lang, "ui.sync.source.app.day", { day }) : ui(lang, incoming.treeId || plan.identity.matched ? "ui.sync.source.app" : "ui.sync.source.file", { file: path.basename(file), day });
        const days = fromApp ? tree.list<Source>("source").filter((s) => s.kind === "family-tree" && s.title === title) : [];
        // the day's one withdrawn by an undo (nothing cited it any more): the same again, never one more (found on
        // Windows: S0004 after an undo)
        const back = days.find((s) => !s.retracted) ? undefined : days.find((s) => /^sync I\d+ undone$/.test(s.retracted?.reason ?? ""));
        if (back)
          update<Source>(tree, back.id, "source", ({ retracted: _r, ...s }) => s as Source, { op: "source.edit", summary: `${back.id} back: the app's edits of the day again` });
        const same = days.find((s) => !s.retracted) ?? (back ? tree.get<Source>(back.id) : undefined);
        const source =
          same ??
          create<Source>(
            tree,
            "source",
            {
              kind: "family-tree",
              title,
              input: made.id,
              information: "secondary",
              form: "authored",
            } as never,
            (sid) => `+${sid} source "${path.basename(file)}" (sync)`,
          );
        // not the person's sync: a change of the user's or an imported tree's value only proposed (the user decides)
        let n = 0;
        let toldAt = 0;
        const tick = () => {
          n++;
          if (Date.now() - toldAt < 500) return;
          toldAt = Date.now();
          tell?.(`written ${n - 1} of ${fresh.changes.length}`);
        };
        const { applied: done, changes, skipped: left, asked, again: openAlready, proposed: open, retracted: gone } = applySync(tree, fresh, now1, source, only, { decidePerson: ctx.settings.hypothesesDecide(tree.config) === "person", input: made.id, ...(steps ? { tick } : {}) });
        if (steps) tell?.("saving");
        applied = changes;
        again = openAlready ?? 0;
        skipped = left;
        proposed = open ?? [];
        retracted = gone ?? [];
        clock.add("apply", performance.now() - applyFrom);
        clocked("app", () => takeApp(now1, done));
        applyFrom = performance.now();
        // many people missing at once: the one question of them all is this send's, in the place of the one that waited
        const missing = missingWritten(fresh, only);
        input = update<SyncInput>(tree, made.id, "input", (i) => ({ ...i, source: source.id, sync: { ...(fresh.head ? { head: fresh.head } : {}), edits: edits as "conflict" | "user", applied: done, ...(asked ? { asked } : {}), ...(now1.client ? { client: now1.client } : {}), ...(missing?.people.length ? { missing: { of: missing.of, people: missing.people } } : {}) } }), {
          op: "input.sync",
          summary: `${made.id} synced: ${changes} change(s)${fresh.head ? ` against ${fresh.head.slice(0, 8)}` : ""}${now1.client ? ` from ${clientLabel(now1.client)}` : ""}`,
        });
        if (missing?.was)
          update<SyncInput>(tree, missing.was, "input", (i) => ({ ...i, sync: { ...i.sync!, missing: { ...i.sync!.missing!, closed: made.id } } }), { op: "input.missing", summary: `${missing.was} its question of ${missing.people.length ? "the people missing" : "those missing"} now with ${made.id}` });
        // a record's fact with the person's edit in its place: an agent's proposal of it whose value the edit says holds
        settleProposals(tree, done.filter((a) => a.do === "event.add" && typeof a.before === "string" && a.before.startsWith("E")).flatMap((a) => tree.factOwners(a.id)));
        // a fact the sync brought with its original cited: queued to be verified against it (core/verify.ts)
        if (changes) queueVerify(tree);
        tree.writtenWhole();
        clock.add("apply", performance.now() - applyFrom);
      });
      if (!input) {
        clocked("settle", () => settleReceived(tree.root, file, { state: "nothing", changes: 0, kept: written.changes.filter((c) => c.kept).length, notWritten: [...notWrittenList(written.changes), ...appLeft], skipped, unwritten: unwrittenOf(written.changes, skipped, []), waiting: written.waiting, keptByDecision: written.decided, missing: written.missing?.people.length ? written.missing.was : undefined }));
        noteRetried(tree.root, written, skipped);
        return { text: lines(said, planText(tree, written, incoming, shownAs, lang, edits), "", ui(lang, "ui.sync.nothing.taken", { file: path.basename(file) })), data: { input: null, ...decoding, applied: [], changes: written.changes, ...missingData(tree, written.missing?.people.length ? written.missing.was : undefined), ...appSaid(), ...timing() } };
      }
      // a send of the app waited in the inbox: written now (the app hears it through the bridge)
      // the app's files it wrote, with the records they are (the bridge's answer: `media`)
      const media = mediaWritten(written.changes, skipped);
      // what the user deleted in the app, taken away with it (an archive mirrors the app: nothing said of it)
      const removed = actsAsArchive(tree) || only ? [] : removedList(written.changes, skipped);
      const unwritten = unwrittenOf(written.changes, skipped, input!.sync?.applied ?? []);
      // (once it is in the history: a strom ended before that leaves the send waiting, never said written)
      ctx.afterCommit.push(() => clocked("settle", () => settleReceived(tree.root, file, { state: "written", input: input!.id, changes: writtenCount(written.changes, skipped.length, again), kept: written.changes.filter((c) => c.kept).length, notWritten: [...notWrittenList(written.changes), ...appLeft], skipped, media, removed, unwritten, waiting: written.waiting, keptByDecision: written.decided, missing: input!.sync?.missing ? input!.id : undefined, ...(retracted.length ? { retracted } : {}), ...(written.mediaCarried ? { mediaSent: written.mediaCarried } : {}) }, input!.sync?.applied ?? [])), () => noteRetried(tree.root, written, skipped));
      // each send of the app a little more history: packed in the background once it has grown
      compactSoon(tree.root, ctx.env);
      // a question to the person is no change of the research: counted as what it is
      const asks = written.changes.filter((c) => (asksPerson(c) || asksMissing(c)) && (!only || only.has(c.n))).length;
      const changed = Math.max(0, applied - asks);
      return {
        text: lines(
          opsFor(ctx, tree),
          "",
          said,
          asks && !changed
            ? ui(lang, "ui.sync.done.asks", { q: asks, file: path.basename(file), input: input.id })
            : ui(lang, "ui.sync.done", { n: changed, file: path.basename(file), input: input.id }),
          asks > 0 && changed > 0 ? ui(lang, "ui.sync.done.asked", { q: asks }) : undefined,
          skipped.map((x) => ui(lang, "ui.sync.skipped", { n: x.n, why: skippedWhy(x, lang) })),
          (proposed.length
            ? [`${proposed.length} change(s) of the user's or an imported family tree's values proposed, not written — the user decides (strom conflict list):`, ...proposed.map((x) => `  change ${x.n}: ${x.line}`)]
            : []),
        ),
        data: { input: input.id, ...decoding, applied: input.sync?.applied ?? [], changes: written.changes, ...(again ? { again } : {}), conflicts: syncConflicts(tree, input.id), ...missingData(tree, input.id), ...(skipped.length ? { skipped } : {}), ...(proposed.length ? { proposed } : {}), ...(media.length ? { media } : {}), ...(removed.length ? { removed } : {}), ...(written.waiting ? { waiting: written.waiting } : {}), ...(written.decided ? { keptByDecision: written.decided } : {}), ...(retracted.length ? { retracted } : {}), ...appSaid(), ...timing() },
      };
    },
  },
  {
    path: ["sync", "undo"],
    summary: "Take a sync back: what it added withdrawn, what it corrected put back (a part another device or the research changed since stays, said), its conflicts closed",
    group: "research",
    person: "Taking back what the user sent or brought is the user's own: the Strom app, or this command in their own terminal — never an agent",
    tree: true,
    writes: true,
    args: [{ name: "input", description: "the sync's input (I…), as strom sync said", required: true }],
    examples: ["strom sync undo I0002"],
    run(ctx: Context, { args }) {
      const tree = ctx.tree();
      const id = args[0]!.toUpperCase().replace(/^I?(\d+)$/, (_, n: string) => `I${n.padStart(4, "0")}`);
      const input = tree.get<SyncInput>(id);
      if (!input || input.type !== "input" || !input.sync) throw new UsageError(`${args[0]} is not a sync`, { hint: "strom input list — a sync's input says so", code: "sync.not-sync", params: { input: args[0]! } });
      if (input.sync.undone) return { text: ui(tree.lang, "ui.sync.wasundone", { input: id }), data: { input: id, undone: 0, undoneAt: input.sync.undone } };
      let n = 0;
      // what another device's send or the research changed since stays as it is (spec 094 K2.3): said
      const kept: UndoKept[] = [];
      // what it changes, part by part (the preview of a device's undo, spec 094): its people and couples as they are
      let fields: ReturnType<typeof undoFields> = [];
      tree.withTreeLock(() => {
        const before = syncOwners(tree, input);
        // (its question of many people missing goes with it: a step of its own)
        n = undoSync(tree, input, kept) + (missingOpen(tree, input) ? 1 : 0);
        fields = undoFields(tree, before);
        update<SyncInput>(tree, id, "input", (i) => ({ ...i, sync: { ...i.sync!, undone: now() } }), { op: "input.sync.undo", summary: `${id} sync undone: ${n} step(s)` });
        // its source cites nothing any more: withdrawn too (the input stays — that it was sent and taken back)
        const src = input.source ? tree.get<Source>(input.source) : undefined;
        const cited = (x: { citations?: { source: string }[] }) => x.citations?.some((c) => c.source === src?.id);
        const used = (o: Person | Family) => !o.retracted && (o.events.some((e) => !e.retracted && cited(e)) || (o.type === "person" && o.names.some(cited)));
        if (src && !src.retracted && ![...tree.list<Person>("person"), ...tree.list<Family>("family")].some(used))
          update<Source>(tree, src.id, "source", (s) => ({ ...s, retracted: { at: now(), reason: `sync ${id} undone` } }), { op: "source.retract", summary: `${src.id} retracted: sync ${id} undone` });
      });
      // a send of the app it wrote: taken back (the app hears it through the bridge) — a dry run tells it nothing (found on
      // Windows: the app told "taken back" of a send nothing was taken back of)
      if (!tree.dryRun) undoReceived(tree.root, id);
      // whom its removal took away on the person's word stays away: said, with the way back
      const still = removedByItsDecision(tree, input);
      // whose each part left is: a send (its device), the person, the research
      const by = keptBy(tree, kept);
      return {
        text: lines(opsFor(ctx, tree), "", ui(tree.lang, "ui.sync.undone", { input: id, n }), keptLines(tree, kept), still.map((r) => ui(tree.lang, "ui.sync.undone.stillRemoved", { name: r.name, person: r.person, id: r.conflict }))),
        data: { input: id, undone: n, fields, ...(kept.length ? { kept: kept.map((k, i) => ({ ...k, ...by[i] })) } : {}), ...(still.length ? { stillRemoved: still.map((r) => ({ person: r.person, conflict: r.conflict, back: `strom conflict resolve ${r.conflict} --take research --reasoning "<why>" --reason "<why>"` })) } : {}) },
      };
    },
  },
  {
    path: ["sync", "as-import"],
    summary: "Tell a send of the Strom app a family tree taken over (an import, a merge): its values unchanged since marked of the family tree, not the user's — shown first",
    group: "research",
    person: "Whether a send was a family tree taken over is the user's own word: this command in their own terminal — never an agent",
    tree: true,
    writes: true,
    // the preview reads as any read does; --apply, --undo and --own write
    writesWith: ({ opts }) => !!opts.apply || !!opts.undo || !!opts.own,
    // the backup before --apply copies the research under its lock: the tree is locked only while it is written
    lock: "sections",
    description:
      "An older Strom app sent the people of a family tree imported or merged in it with no mark of the import: the\n" +
      "research took each value for the user's own (the app shows it confirmed by a person). Neither the app nor the\n" +
      "research can tell it afterwards; the user can, of one send. Without --apply it shows what would change: each value\n" +
      "the send wrote that is the same now (by the research's history: right after the sync's commit, not before it, the\n" +
      "same now), the user's own and nothing more, nothing kept to put back, not confirmed — and what stays and why.\n" +
      "--apply backs the research up first, then marks those values of one source of the send's family tree (made once,\n" +
      "cited first; the send's citation stays); value and status as they are. One commit; --undo puts back what is still\n" +
      "as it set it. --own: the send was written by hand — nothing changes, the answer is kept (not asked again).",
    args: [{ name: "input", description: "the sync's input (I…), as strom sync said", required: true }],
    options: [
      { name: "apply", type: "boolean", description: "write it (the research backed up first)" },
      { name: "undo", type: "boolean", description: "put back what this command set of the send (the answer stays)" },
      { name: "own", type: "boolean", description: "the send was written by hand: nothing changes, the answer kept" },
    ],
    examples: ["strom sync as-import I0002", "strom sync as-import I0002 --apply", "strom sync as-import I0002 --undo", "strom sync as-import I0002 --own"],
    run(ctx: Context, { args, opts }) {
      const tree = ctx.tree();
      const lang = tree.lang;
      if ([opts.apply, opts.undo, opts.own].filter(Boolean).length > 1)
        throw new UsageError("one of --apply, --undo, --own", { hint: `strom sync as-import ${args[0]}`, code: "sync.as-import.options" });
      // what this command set of a send taken back since (strom sync undo) may still be put back
      const input = sendInput(tree, args[0]!, !!opts.undo);
      const id = input.id;
      if (opts.own) {
        const r = tree.withTreeLock(() => answerOwn(tree, sendInput(tree, id)));
        return { text: ui(lang, r.written ? "ui.sync.asimport.own" : "ui.sync.asimport.own.already", { input: id }), data: { input: id, answer: "own", written: r.written } };
      }
      if (opts.undo) {
        const r = tree.withTreeLock(() => undoSendImport(tree, sendInput(tree, id, true)));
        return {
          text: r.restored || r.left ? lines(ui(lang, "ui.sync.asimport.undone", { n: r.restored }), r.left ? ui(lang, "ui.sync.asimport.undone.left", { n: r.left }) : undefined) : ui(lang, "ui.sync.asimport.undone.none", { input: id }),
          data: { input: id, restored: r.restored, left: r.left, persons: r.persons, answer: importAnswered(tree, id) ?? null },
        };
      }
      const plan = sendPlan(tree, input);
      if (opts.apply) {
        // the research backed up first (outside its lock: the backup takes it to copy), only when there is something to write
        const backup = plan.change.values > 0 && !tree.dryRun ? backupBeforeSendImport(tree, id) : undefined;
        const r = tree.withTreeLock(() => applySendImport(tree, sendInput(tree, id)));
        const src = r.source ? tree.get<Source>(r.source) : undefined;
        return {
          text: r.values
            ? lines(
                ui(lang, "ui.sync.asimport.applied", { n: r.values, p: r.persons, source: src ? `${src.title} [${src.id}]` : "" }),
                backup ? ui(lang, "ui.sync.asimport.backup", { path: backup.backup.path }) : ui(lang, "ui.sync.asimport.backup.none"),
                ui(lang, "ui.sync.asimport.back", { input: id }),
              )
            : ui(lang, "ui.sync.asimport.applied.none"),
          data: { input: id, answer: "import", values: r.values, persons: r.persons, ...(r.source ? { source: r.source } : {}), created: r.created, ...(backup ? { backup: backup.backup.path, backupMade: backup.made } : {}), change: r.plan.change, stay: r.plan.stay },
        };
      }
      return { text: asImportPreview(tree, plan, lang), data: { ...plan } };
    },
  },
  {
    path: ["sync", "missing"],
    summary: "Many people missing from a file of the Strom app at once, asked about by one question: them listed; all kept, or a question each",
    group: "research",
    person: "Whether people the Strom app's file lacks stay in the research is the user's own word: strom → What waits, the Strom app, or this command in their own terminal — never an agent",
    tree: true,
    writes: true,
    // the list reads as any read does; --keep, --each and --undo write
    writesWith: ({ opts }) => !!opts.keep || !!opts.each || !!opts.undo,
    description:
      "A send of the Strom app that lacks many people at once (more than ten, and over a tenth of the tree) may come from\n" +
      "a copy that is not whole: nobody goes, and one question asks about all of them. This lists them. --keep keeps all —\n" +
      "that window's next send asks about none of them; --each asks about each of them alone (strom conflict list). A later\n" +
      "send asks in its place; the people back in it, the question closes. --undo takes the answer back while none of its\n" +
      "questions was decided since. Nothing here takes all of them away.",
    args: [{ name: "input", description: "the send that asks (I0001); none: the one that waits" }],
    options: [
      { name: "keep", type: "boolean", description: "keep all of them in the research" },
      { name: "each", type: "boolean", description: "go through them one by one: a question each" },
      { name: "undo", type: "boolean", description: "take the answer back (none named: the last)" },
    ],
    examples: ["strom sync missing", "strom sync missing I0012 --keep", "strom sync missing I0012 --each", "strom sync missing I0012 --undo"],
    run(ctx: Context, { args, opts }) {
      const tree = ctx.tree();
      const lang = tree.lang;
      if ([opts.keep, opts.each, opts.undo].filter(Boolean).length > 1) throw new UsageError("one of --keep, --each, --undo", { hint: "strom sync missing", code: "sync.missing.options" });
      const input = args[0] ? normId(args[0], "input") : undefined;
      if (opts.undo) {
        const r = tree.withTreeLock(() => undoMissing(tree, input));
        return { text: ui(lang, "ui.sync.missing.undone", { n: r.n }), data: { answer: "undo", input: r.input, waiting: r.n } };
      }
      if (opts.keep || opts.each) {
        const how = opts.keep ? "keep" : "each";
        const r = tree.withTreeLock(() => answerMissing(tree, how, input));
        return {
          text: lines(ui(lang, how === "keep" ? "ui.sync.missing.kept" : "ui.sync.missing.each", { n: r.n }), ui(lang, "ui.sync.missing.back", { input: r.input })),
          data: { answer: how, input: r.input, ...(how === "keep" ? { kept: r.n } : { asked: r.n }), undo: `strom sync missing ${r.input} --undo` },
        };
      }
      const w = missingAsked(tree, input);
      if (!w) return { text: ui(lang, "ui.sync.missing.none"), data: { count: 0, items: [] } };
      const items = missingItems(tree, w);
      return {
        text: lines(ui(lang, "ui.waiting.missing", { count: items.length, of: w.of }), items.map((x) => `${x.id}  ${x.name}${x.backed ? ` · ${ui(lang, "ui.wait.deleted.backed")}` : ""}`), "", ui(lang, "ui.sync.missing.next", { input: w.input })),
        data: { input: w.input, day: w.at.slice(0, 10), count: items.length, of: w.of, items },
      };
    },
  },
  {
    path: ["sync", "deleted"],
    summary: "What the user deleted in the Strom app earlier and the research only noted: the list; the chosen taken away, or all kept",
    group: "research",
    person: "Whether something deleted in the Strom app goes from the research too is the user's own word: strom → What waits, the Strom app, or this command in their own terminal — never an agent",
    tree: true,
    writes: true,
    // the list reads as any read does; --take, --keep and --undo write
    writesWith: ({ opts }) => !!opts.keep || !!opts.undo || (Array.isArray(opts.take) && opts.take.length > 0),
    description:
      "A deletion in the Strom app that an older strom only noted (not written: gone) left the thing in the research. This\n" +
      "lists each of those the research still has: whose and what, when it was sent, whether a record gives it. Not listed:\n" +
      "what is gone since, put back in the app, or decided already; an archive mirrors the app and has none. --take takes\n" +
      "away the ones named, each with its history, and keeps every other one of the list; --keep keeps all. Decided once,\n" +
      "never asked again; --undo takes the last answer back: what went is there again and the list waits again.",
    options: [
      { name: "take", type: "string", value: "<key>", multiple: true, description: "take this one away (d…, as listed); the others of the list are kept" },
      { name: "keep", type: "boolean", description: "keep all of them" },
      { name: "undo", type: "boolean", description: "take the last answer back" },
    ],
    examples: ["strom sync deleted", "strom sync deleted --take d1a2b3c4d5 --take d0f9e8d7c6", "strom sync deleted --keep", "strom sync deleted --undo"],
    run(ctx: Context, { opts }) {
      const tree = ctx.tree();
      const lang = tree.lang;
      const take = Array.isArray(opts.take) ? (opts.take as string[]) : [];
      if ([take.length > 0, opts.keep, opts.undo].filter(Boolean).length > 1) throw new UsageError("one of --take, --keep, --undo", { hint: "strom sync deleted", code: "sync.deleted.options" });
      if (opts.undo) {
        const r = tree.withTreeLock(() => undoDeletions(tree));
        return { text: ui(lang, "ui.sync.deleted.undone", { n: r.restored }), data: { answer: "undo", restored: r.restored } };
      }
      if (take.length || opts.keep) {
        const r = tree.withTreeLock(() => answerDeletions(tree, take));
        return {
          text: lines(
            ui(lang, "ui.sync.deleted.done", { n: r.taken, kept: r.kept }),
            r.missing.length ? ui(lang, "ui.sync.deleted.missing", { keys: r.missing.join(", ") }) : undefined,
            ui(lang, "ui.sync.deleted.back"),
          ),
          data: { answer: opts.keep ? "keep" : "take", taken: r.taken, kept: r.kept, ...(r.missing.length ? { missing: r.missing } : {}) },
        };
      }
      const items = deletionsNoted(tree);
      const more = items.length ? deletionsUntold(tree) : 0;
      return {
        text: items.length ? lines(items.map((d) => `${d.key}  ${deletionLine(d, lang)}`), more ? ui(lang, "ui.wait.deleted.more", { n: more }) : undefined, "", ui(lang, "ui.sync.deleted.next")) : ui(lang, "ui.sync.deleted.none"),
        data: { count: items.length, items, ...(more ? { more } : {}) },
      };
    },
  },
  {
    path: ["sync", "note"],
    summary: "Decide a note of someone a fact names the Strom app sent shorter than the research's: take it, or keep the research's",
    group: "research",
    tree: true,
    writes: true,
    person: "Whether a shorter note from the Strom app is taken is the user's own: strom → Waiting, the Strom app, or this command in their own terminal",
    agentMay: {
      when: "the task holds the user's answer (they answered it in the Strom app or at their terminal): carry it out — take or keep as they said",
      check(ctx, { args }) {
        const t = args[0] ? ctx.tree().get<Task>(normTask(args[0])) : undefined;
        return !!t?.shorterNote && !!t.answers?.length;
      },
    },
    description:
      "A note the Strom app sends that is only the beginning of the research's is never taken by a sync: an older app\n" +
      "may have cut it, or it was shortened in the app. The sync asks instead — a task waiting for the user. take writes\n" +
      "the shorter note as the participant's; keep leaves the research's. The task is done either way and not asked again.",
    args: [
      { name: "task", description: "the task (T…) that asks it", required: true },
      { name: "choice", description: "take (the shorter note from the app) or keep (the research's)", required: true },
    ],
    examples: ["strom sync note T0008 keep"],
    run(ctx: Context, { args }) {
      const tree = ctx.tree();
      const choice = args[1]!.toLowerCase();
      if (choice !== "take" && choice !== "keep") throw new UsageError(`take or keep, not ${args[1]}`, { hint: `strom sync note ${args[0]} take|keep`, code: "shorter.choice" });
      const { task, changed } = decideShorterNote(tree, normTask(args[0]!), choice);
      const s = task.shorterNote!;
      return {
        text: ui(tree.lang, choice === "take" ? "ui.wait.shorter.taken" : "ui.wait.shorter.kept"),
        data: { task: task.id, event: s.event, take: choice, changed },
      };
    },
  },
  {
    path: ["sync", "discard"],
    summary: "Throw away a tree the Strom app sent that waits: nothing of it is written (the edits stay in the app)",
    group: "research",
    person: "Throwing away a tree the user sent is the user's own: strom → What waits, or this command in their own terminal — never an agent",
    tree: true,
    description:
      "A tree the Strom app sends waits in the research's inbox until the user writes it (strom sync <file> --apply) or\n" +
      "throws it away here. The app hears that it was thrown away, the edits stay in the app — it may send them again.\n" +
      "The user's decision: an agent never throws away what the user sent.",
    args: [{ name: "intake", description: "the send (R…, as strom sync --inbox lists it); none: every one that waits" }],
    options: [{ name: "reason", type: "string", value: "<text>", description: "why, in the user's words (the app shows it)" }],
    examples: ["strom sync --inbox", 'strom sync discard --reason "sent by mistake"'],
    run(ctx: Context, { args, opts }) {
      const tree = ctx.tree();
      const lang = tree.lang;
      const pending = receivedPending(tree.root);
      if (args[0] && !pending.some((r) => r.intake === args[0])) throw new UsageError(`no tree of the app waits as ${args[0]}`, { hint: "strom sync --inbox lists what waits" });
      const gone = tree.dryRun ? [] : discardReceived(tree.root, args[0] ? [args[0]] : [], typeof opts.reason === "string" ? opts.reason : undefined);
      return { text: ui(lang, gone.length ? "ui.sync.discarded" : "ui.sync.inbox.none", { n: gone.length }), data: { discarded: gone.map((r) => r.intake) } };
    },
  },
);

