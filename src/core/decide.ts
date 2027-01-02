// What the Strom app decides of the person's own (spec 174 U3): a conflict of the user's edit by side, a conflict
// between sources by a claim or the person's own words with a reason (spec 177), a hypothesis by
// a variant (none holds, as proposed, the proposal not taken), several at once — the same command and commit as the
// link of the app confirmed in the terminal (strom conflict resolve --take --from-app, strom hypothesis decide
// --from-app). Shared by the bridge for the app paired on this computer (device/x on 127.0.0.1) and the gateway of the
// devices of the home network: the bodies they take, what is refused before a strom runs (decided meanwhile, a link
// that stays, a person removed without a confirmation), how a decided record says who decided it, and what a decision
// of a hypothesis wrote on the tree as the app reads it (wrote / notWritten with codes).

import type { Conflict, Family, Hypothesis, HypothesisWrote, Source, VariantLink } from "./model.ts";
import type { Tree } from "./tree.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { actsAsArchive } from "./state.ts";
import { chosenValue, claimResolution, isEditConflict, sideEffect, sideTaken } from "./conflicts.ts";
import { claimText } from "./people.ts";
import { settledClaim } from "./labels.ts";
import { agentDecided, changeKeeps, moveOffer, whyNotWritten } from "./hypolinks.ts";
import { humanDay } from "../cli/human.ts";

/** The most a reason of a decision may be (characters, NFC). */
export const DECIDE_TEXT_MAX = 500;
/** The most items one bulk decision takes. */
export const DECIDE_BULK_MAX = 50;

/** The words of a body each decision takes (any other: only on the computer's terminal). */
export const DECIDE_TAKES: Record<"X" | "H", readonly string[]> = {
  X: ["take", "reasoning", "confirm", "claim", "resolution", "claims", "was"],
  H: ["variant", "decision", "proposed", "abandon", "keepOpen", "confirm", "was"],
};

/** A text of the app (a reason, a decision, a variant): NFC, no control character, at most 500 — none: undefined, else null. */
export function decideText(v: unknown): string | undefined | null {
  if (v === undefined) return undefined;
  if (typeof v !== "string") return null;
  const t = v.normalize("NFC").trim();
  if (/\p{Cc}/u.test(t) || [...t].length > DECIDE_TEXT_MAX) return null;
  return t || undefined;
}

/** Where a decision was made, as the app is told it. */
export type DecidedBy = "terminal" | "app" | "device" | "agent";

/** Who decided a conflict or a hypothesis, and on which device (the device's name as it was). */
export function decidedWho(r: Conflict | Hypothesis): { by: DecidedBy; device?: { id: string; name?: string } } {
  const agent = r.type === "conflict" ? r.decidedBy === "agent" : agentDecided(r);
  if (agent) return { by: "agent" };
  if (r.decidedVia) return { by: "device", device: r.decidedVia };
  return { by: r.decidedIn === "app" ? "app" : "terminal" };
}

/** How a decided conflict or hypothesis stands, for a 409 of the app (decided meanwhile elsewhere). */
export function decidedOf(tree: Tree, r: Conflict | Hypothesis): Record<string, unknown> {
  const who = decidedWho(r);
  const at = r.decidedAt ?? r.updated;
  // the value it chose, where its conclusion is a fact's (spec 196 §G.1: the Strom file's _STROM_VALUE)
  const value = r.type === "conflict" ? chosenValue(tree, r)?.value : undefined;
  if (r.type === "conflict") return { resolution: r.resolution ?? "", ...(value ? { value } : {}), ...(r.taken ? { take: r.taken } : {}), ...who, at };
  return { state: r.state, ...(r.chosen ? { variant: r.chosen } : {}), decision: r.decision ?? "", ...who, at };
}

/** A refusal of a decision in the research's language (error and text alike, as the history's), its code and fields. */
export function decideRefusal(tree: Tree, key: UIKey, code: string, values: Record<string, string> = {}, extra: Record<string, unknown> = {}): Record<string, unknown> {
  const text = ui(tree.lang, key, values);
  return { error: text, code, text, ...(Object.keys(values).length ? { params: values } : {}), ...extra };
}

/** "in the terminal", "in the Strom app", "on the device …" — an archive never says an agent. */
export function bySaid(tree: Tree, r: Conflict | Hypothesis): string {
  const who = decidedWho(r);
  if (who.by === "agent") return ui(tree.lang, actsAsArchive(tree) ? "ui.decide.by.research" : "ui.decide.by.agent");
  if (who.by === "device") return ui(tree.lang, "ui.decide.by.device", { name: who.device?.name ?? who.device?.id ?? "" });
  return ui(tree.lang, who.by === "app" ? "ui.decide.by.app" : "ui.decide.by.terminal");
}

/** 409 *.decided: decided meanwhile (or the same already) — how, by whom, when; nothing written. */
export function decidedRefusal(tree: Tree, r: Conflict | Hypothesis): { status: number; body: Record<string, unknown> } {
  const what = r.type === "conflict" ? (r.resolution ?? "") : r.state === "abandoned" ? ui(tree.lang, "ui.decide.none") : (r.chosen ?? "");
  const body = decideRefusal(tree, "ui.decide.refused.decided", r.type === "conflict" ? "conflict.decided" : "hypothesis.decided", { id: r.id, by: bySaid(tree, r), day: humanDay(r.decidedAt ?? r.updated, tree.lang), what }, { decided: decidedOf(tree, r) });
  return { status: 409, body };
}

/** A decision asked: the strom command to run, or why it is refused before one runs. */
export type DecideAsk = { argv: string[]; kind: "X" | "H"; id: string; claim?: number } | { status: number; body: Record<string, unknown> };

/** How the decision's reason is said when the app gave none (the computer's app: the link's words; a device: its name). */
export interface DecideDefaults {
  /** The reasoning of a conflict: the app's words (or none: the default) as the research keeps them. */
  conflict: (said: string | undefined) => string;
  /** The decision of a hypothesis the app gave no words for. */
  hypothesis: (how: { variant?: string; abandon?: boolean; again: boolean }) => string;
}

/**
 * The reasons a decision of the Strom app is written with where it gave none — the same shape on the computer and on a
 * device of the home network (N4): a conflict's reason, given or not, said as the user's decision; the device named
 * where it was decided on one.
 */
export function decideDefaults(lang: string, device?: { name?: string; id: string }): DecideDefaults {
  const name = device ? device.name || device.id : undefined;
  return {
    conflict: (why) => ui(lang, "ui.link.conflict.by", { why: why ?? (name !== undefined ? ui(lang, "ui.link.conflict.inAppDevice", { name }) : ui(lang, "ui.link.conflict.inApp")) }),
    hypothesis: (how) => {
      if (name !== undefined) return how.abandon ? ui(lang, "ui.link.hypothesis.abandon.device", { name }) : ui(lang, how.again ? "ui.link.hypothesis.repick.device" : "ui.link.hypothesis.pick.device", { name, variant: how.variant ?? "" });
      return how.abandon ? ui(lang, "ui.link.hypothesis.abandon.default") : ui(lang, how.again ? "ui.link.hypothesis.repick.default" : "ui.link.hypothesis.pick.default", { variant: how.variant ?? "" });
    },
  };
}

const bad = (tree: Tree, shape: string): { status: number; body: Record<string, unknown> } => ({ status: 400, body: { ...decideRefusal(tree, "ui.decide.refused.body", "device.body"), error: shape } });

/**
 * A conflict decided by side ({take, reasoning?, confirm?}): `conflict resolve X --take --from-app --reasoning`.
 * Refused before: no such conflict (404), decided meanwhile (409 conflict.decided, how), no edit of the user's (422
 * conflict.no-edit), a person removed without "confirm": "remove" where it is asked (`removeNeedsConfirm`: the bulk).
 */
export function conflictAsk(tree: Tree, id: string, body: Record<string, unknown>, defaults: DecideDefaults, opts: { removeNeedsConfirm?: boolean } = {}): DecideAsk {
  // a conflict between sources: a claim picked, or the person's own words (spec 177)
  if (body.claim !== undefined || body.resolution !== undefined) return claimAsk(tree, id, body);
  const shape = 'the body: {"take": "user" | "research", "reasoning"?: "…", "confirm"?: "remove"} | {"claim": 1…, "reasoning": "…", "claims"?, "was"?} | {"resolution": "…", "reasoning": "…", "claims"?}';
  if (body.claims !== undefined || body.was !== undefined) return bad(tree, shape);
  const take = body.take;
  if (take !== "user" && take !== "research") return bad(tree, shape);
  const reasoning = decideText(body.reasoning);
  if (reasoning === null) return bad(tree, `reasoning: text of at most ${DECIDE_TEXT_MAX} characters`);
  if (body.confirm !== undefined && body.confirm !== "remove") return bad(tree, shape);
  const c = tree.get<Conflict>(id);
  if (!c || c.type !== "conflict" || c.retracted) return { status: 404, body: decideRefusal(tree, "ui.decide.refused.none", "record.none", { id }) };
  if (c.state === "resolved") return decidedRefusal(tree, c);
  if (!isEditConflict(c)) return { status: 422, body: decideRefusal(tree, "ui.decide.refused.noEdit", "conflict.no-edit", { id }) };
  if (opts.removeNeedsConfirm && sideEffect(c, take) === "remove" && body.confirm !== "remove")
    return { status: 409, body: decideRefusal(tree, "ui.decide.refused.removes", "conflict.removes", { id, person: c.subject[0] ?? "" }) };
  return { kind: "X", id, argv: ["conflict", "resolve", id, `--take=${take}`, "--from-app", `--reasoning=${defaults.conflict(reasoning)}`] };
}

/** The claims of a conflict as the Strom file gives them (VAL, its source in the file, a source deleted): a 409 conflict.changed. */
export function claimsNow(tree: Tree, c: Conflict): Record<string, unknown>[] {
  return c.claims.map((x) => {
    const source = settledClaim(tree, c, x).source;
    const s = source ? tree.get<Source>(source) : undefined;
    const there = !!s && s.type === "source";
    return { value: claimText(tree, c, x), ...(there && !s.retracted ? { source } : {}), ...(there && s.retracted ? { retracted: source } : {}) };
  });
}

/** A text as the app and the research compare it: NFC, its spaces one. */
const sameText = (a: string, b: string): boolean => a.normalize("NFC").replace(/\s+/gu, " ").trim() === b.normalize("NFC").replace(/\s+/gu, " ").trim();

/**
 * A conflict between sources decided in the Strom app (spec 177): a claim picked by its place among the file's VAL
 * ({claim: 1…, reasoning, claims?, was?}) — the conclusion said as the terminal's link says it (claimResolution) — or the
 * person's own words ({resolution, reasoning, claims?}): `conflict resolve X --resolution --from-app --reasoning`, the
 * fact never changed. The reason is the person's, never a default (400 conflict.needs-reasoning). Refused before: no
 * such conflict (404), decided meanwhile (409 conflict.decided), a conflict of the user's edit (422 conflict.by-side:
 * a side is taken), the claims changed since the app showed them (409 conflict.changed, the claims now).
 */
function claimAsk(tree: Tree, id: string, body: Record<string, unknown>): DecideAsk {
  const shape = 'the body: {"claim": 1…, "reasoning": "…", "claims"?: n, "was"?: "…"} | {"resolution": "…", "reasoning": "…", "claims"?: n}';
  const extra = Object.keys(body).filter((k) => !["claim", "resolution", "reasoning", "claims", "was"].includes(k));
  if (extra.length || (body.claim !== undefined) === (body.resolution !== undefined)) return bad(tree, shape);
  const n = body.claim;
  if (n !== undefined && (typeof n !== "number" || !Number.isInteger(n) || n < 1 || n > 1000)) return bad(tree, shape);
  if (body.claims !== undefined && (typeof body.claims !== "number" || !Number.isInteger(body.claims) || body.claims < 0 || body.claims > 1000)) return bad(tree, shape);
  if (body.was !== undefined && (n === undefined || typeof body.was !== "string" || [...body.was].length > DECIDE_TEXT_MAX)) return bad(tree, shape);
  const own = decideText(body.resolution);
  if (own === null) return bad(tree, `resolution: text of at most ${DECIDE_TEXT_MAX} characters`);
  if (n === undefined && own === undefined) return { status: 400, body: decideRefusal(tree, "ui.decide.refused.needsResolution", "conflict.needs-resolution", { id }) };
  const reasoning = decideText(body.reasoning);
  if (reasoning === null) return bad(tree, `reasoning: text of at most ${DECIDE_TEXT_MAX} characters`);
  const c = tree.get<Conflict>(id);
  if (!c || c.type !== "conflict" || c.retracted) return { status: 404, body: decideRefusal(tree, "ui.decide.refused.none", "record.none", { id }) };
  if (c.state === "resolved") return decidedRefusal(tree, c);
  if (isEditConflict(c)) return { status: 422, body: decideRefusal(tree, "ui.decide.refused.bySide", "conflict.by-side", { id }) };
  // the claims changed since the app showed them: how many, the one picked (its place, its words)
  const picked = n !== undefined ? c.claims[n - 1] : undefined;
  if ((body.claims !== undefined && body.claims !== c.claims.length) || (n !== undefined && !picked) || (picked && typeof body.was === "string" && !sameText(body.was, claimText(tree, c, picked))))
    return { status: 409, body: decideRefusal(tree, "ui.decide.refused.changed", "conflict.changed", { id }, { claims: claimsNow(tree, c) }) };
  // why: the person's own, said — no default for a conflict between sources (spec 177, the decision 2)
  if (!reasoning) return { status: 400, body: decideRefusal(tree, "ui.decide.refused.needsReasoning", "conflict.needs-reasoning", { id }) };
  const resolution = picked ? claimResolution(tree, c, picked) : own!;
  return { kind: "X", id, argv: ["conflict", "resolve", id, `--resolution=${resolution}`, "--from-app", `--reasoning=${ui(tree.lang, "ui.link.conflict.by", { why: reasoning })}`], ...(n !== undefined ? { claim: n } : {}) };
}

/**
 * A hypothesis decided ({variant, decision?, confirm?, was?} | {proposed: true, decision?} | {abandon: true, decision?}
 * | {keepOpen: true}): `hypothesis decide H … --from-app`. `was`: the state the app showed ("open", a variant's label,
 * "abandoned") — another now: decided meanwhile (409). The same variant already: 409 (nothing to do). A change whose
 * earlier link stays (other work stands on it) and whose new one cannot be written: 409 hypothesis.stays until
 * "confirm": "stays". Opening one again: the terminal's alone.
 */
export function hypothesisAsk(tree: Tree, id: string, body: Record<string, unknown>, defaults: DecideDefaults): DecideAsk {
  const shape = 'the body: {"variant", "decision"?, "confirm"?: "stays", "was"?} | {"proposed": true, "decision"?} | {"abandon": true, "decision"?} | {"keepOpen": true}';
  const keys = Object.keys(body).filter((k) => k !== "was");
  const decision = decideText(body.decision);
  if (decision === null) return bad(tree, `decision: text of at most ${DECIDE_TEXT_MAX} characters`);
  const variant = decideText(body.variant);
  if (variant === null) return bad(tree, shape);
  if (body.confirm !== undefined && body.confirm !== "stays") return bad(tree, shape);
  if (body.was !== undefined && (typeof body.was !== "string" || body.was.length > 40)) return bad(tree, shape);
  const how = keys.length === 1 && body.keepOpen === true ? "keep" : body.proposed === true && keys.every((k) => k === "proposed" || k === "decision") ? "proposed" : body.abandon === true && keys.every((k) => k === "abandon" || k === "decision") ? "abandon" : variant !== undefined && keys.every((k) => k === "variant" || k === "decision" || k === "confirm") ? "variant" : undefined;
  if (!how) return bad(tree, shape);
  const h = tree.get<Hypothesis>(id);
  if (!h || h.type !== "hypothesis" || h.retracted) return { status: 404, body: decideRefusal(tree, "ui.decide.refused.none", "record.none", { id }) };
  // decided meanwhile: the state the app showed (was) is not the state now — a decided one changed only by an app
  // that says what it showed (an older one, and one that did not see the decision, are told how it stands)
  const now = h.state === "open" ? "open" : h.state === "abandoned" ? "abandoned" : (h.chosen ?? h.state);
  if (body.was !== undefined ? body.was !== now : h.state !== "open") return decidedRefusal(tree, h);
  const again = h.state !== "open";
  if (how === "keep") {
    // left open: an open one only (a decided one is opened again in the terminal alone)
    if (again) return decidedRefusal(tree, h);
    return { kind: "H", id, argv: ["hypothesis", "decide", id, "--keep-open"] };
  }
  if (how === "proposed") {
    if (!h.proposal) return { status: 400, body: decideRefusal(tree, "ui.decide.refused.noProposal", "hypothesis.no-proposal", { id }) };
    return { kind: "H", id, argv: ["hypothesis", "decide", id, "--proposed", ...(decision ? [`--decision=${decision}`] : []), ...(again ? [`--reason=${decision ?? h.proposal.decision}`] : []), "--from-app"] };
  }
  if (how === "abandon") {
    if (h.state === "abandoned") return decidedRefusal(tree, h);
    const said = decision ?? defaults.hypothesis({ abandon: true, again });
    return { kind: "H", id, argv: ["hypothesis", "decide", id, "--abandon", `--decision=${said}`, ...(again ? [`--reason=${said}`] : []), "--from-app"] };
  }
  const v = h.variants.find((x) => x.label === variant);
  if (!v) return { status: 400, body: decideRefusal(tree, "ui.decide.refused.noVariant", "hypothesis.no-variant", { id, variant: variant ?? "", labels: h.variants.map((x) => x.label).join(", ") }) };
  if (h.state === "decided" && h.chosen === v.label) return decidedRefusal(tree, h);
  const { kept, blocked } = changeKeeps(tree, h, v);
  if (blocked.length && body.confirm !== "stays")
    return { status: 409, body: decideRefusal(tree, "ui.decide.refused.stays", "hypothesis.stays", { id, variant: v.label }, { stays: kept.map((w) => wroteItem(w)), blocked: blocked.map((l) => linkItem(l)) }) };
  const said = decision ?? defaults.hypothesis({ variant: v.label, again });
  return { kind: "H", id, argv: ["hypothesis", "decide", id, `--variant=${v.label}`, `--decision=${said}`, ...(again ? [`--reason=${said}`] : []), "--from-app"] };
}

/** A link of a variant as the app reads it: its kind, its person (the child; the first of a couple), the others. */
function linkItem(l: VariantLink): Record<string, unknown> {
  if (l.kind === "child") return { kind: "child", person: l.person, ...(l.family ? { family: l.family } : {}), ...(l.parents?.length ? { parents: [...new Set(l.parents)] } : {}) };
  return { kind: l.kind, person: l.persons[0] ?? "", persons: l.persons };
}

function wroteItem(w: HypothesisWrote): Record<string, unknown> {
  return { ...linkItem(w.link), family: w.family };
}

/**
 * What a decision of a hypothesis wrote on the tree and what it did not, as the app reads them (spec 174 2.4):
 * wrote [{kind, person, family}], notWritten [{kind, person, code, family?, move?}] — codes merge | siblings | parents |
 * ancestor | other (whyNotWritten); a child with birth parents in another family the research can move: move {from,
 * to, fromParents, toParents} (spec 194 K5.1, POST device/hypothesis/<H…>/move).
 */
export function hypothesisWrote(tree: Tree, data: Record<string, unknown>): Record<string, unknown> {
  const h = data.hypothesis as Hypothesis | undefined;
  const fresh = h ? tree.get<Hypothesis>(h.id) : undefined;
  const wrote = (fresh?.wrote ?? h?.wrote ?? []).map(wroteItem);
  const left = Array.isArray(data.notWritten) ? (data.notWritten as { link?: VariantLink }[]) : [];
  const notWritten = left.flatMap((x) => {
    if (!x?.link) return [];
    const why = whyNotWritten(tree, x.link);
    const o = why.code === "parents" ? moveOffer(tree, x.link) : undefined;
    const move = o ? { from: o.from, to: o.to, fromParents: o.fromParents, toParents: o.toParents } : undefined;
    return [{ ...linkItem(x.link), code: why.code, ...(why.family ? { family: why.family } : {}), ...(move ? { move } : {}) }];
  });
  return { wrote, notWritten };
}

/** The family a child is in now with the user's parents (the one named, or the one made for the pair). */
function parentsNow(tree: Tree, p: NonNullable<Conflict["parents"]>): string | undefined {
  const pair = [...p.partners].sort().join(" ");
  const of = (f: Family | undefined) => !!f && f.type === "family" && !f.retracted && f.children.some((c) => c.person === p.child);
  if (p.to && of(tree.get<Family>(p.to))) return p.to;
  return tree.list<Family>("family").find((f) => of(f) && [...f.partners].sort().join(" ") === pair)?.id;
}

/**
 * The answer of a decision written, as the app reads it: decided, take or variant, the record's people, what a
 * hypothesis wrote — beside the command's own data (head and parent are the caller's).
 */
export function decidedAnswer(tree: Tree, ask: { kind: "X" | "H"; id: string; claim?: number }, data: Record<string, unknown>): Record<string, unknown> {
  if (ask.kind === "X") {
    const c = tree.get<Conflict>(ask.id);
    const person = c?.parents?.child ?? c?.subject.find((s) => /^P\d+$/u.test(s));
    // the family a child's parents went to: the one the research wrote (a new one of the pair, or `to`)
    const family = typeof data.family === "string" ? data.family : c?.parents ? (sideTaken(c) === "user" ? parentsNow(tree, c.parents) : c.parents.from) : c?.subject.find((s) => /^F\d+$/u.test(s));
    // the conclusion as it was written (the app shows it before it reads the file again), the claim picked (spec 177)
    // …and the value it chose, where the conclusion is a fact's (spec 196 §G.1: what strom conflict apply writes)
    const value = c ? chosenValue(tree, c)?.value : undefined;
    return { ...data, decided: ask.id, ...(c?.resolution !== undefined ? { resolution: c.resolution } : {}), ...(value ? { value } : {}), ...(ask.claim !== undefined ? { claim: ask.claim } : {}), ...(c?.taken ? { take: c.taken } : {}), ...(person ? { person } : {}), ...(family ? { family } : {}), ...(c?.parents ? { child: c.parents.child } : {}) };
  }
  const h = tree.get<Hypothesis>(ask.id);
  return { ...data, decided: ask.id, ...(h?.chosen ? { variant: h.chosen } : {}), ...(h ? { state: h.state } : {}), ...hypothesisWrote(tree, data) };
}

/** 403 device.computer-only: a word of a decision only the computer's terminal takes (its action named). */
function computerOnly(tree: Tree, kind: "X" | "H", word: string): Record<string, unknown> {
  const action = `${kind === "X" ? "conflict" : "hypothesis"}.${word.slice(0, 40)}`;
  return { ...decideRefusal(tree, "ui.decide.refused.computerOnly", "device.computer-only", { action }), action };
}

/** One item of a bulk decision: its record and its body (the words of a single decision). */
export type BulkItem = { kind: "X" | "H"; id: string; body: Record<string, unknown> };

/**
 * The items of a bulk decision ({items: [{conflict: "X…", …} | {hypothesis: "H…", …}], note?}): each with its body,
 * the bulk's note its reason where it gives none — or why the whole is refused (400, nothing written).
 */
export function bulkItems(tree: Tree, body: Record<string, unknown>): BulkItem[] | { status: number; body: Record<string, unknown> } {
  const shape = `the body: {"items": [{"conflict": "X…", "take": …} | {"hypothesis": "H…", …}] (1 to ${DECIDE_BULK_MAX}), "note"?: "…"}`;
  const others = Object.keys(body).filter((k) => k !== "items" && k !== "note");
  if (others.length || !Array.isArray(body.items) || !body.items.length) return bad(tree, shape);
  if (body.items.length > DECIDE_BULK_MAX) return { status: 400, body: decideRefusal(tree, "ui.decide.refused.tooMany", "decide.too-many", { most: String(DECIDE_BULK_MAX) }) };
  const note = decideText(body.note);
  if (note === null) return bad(tree, `note: text of at most ${DECIDE_TEXT_MAX} characters`);
  const out: BulkItem[] = [];
  const seen = new Set<string>();
  for (const raw of body.items as unknown[]) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return bad(tree, shape);
    const { conflict, hypothesis, ...rest } = raw as Record<string, unknown>;
    const which = typeof conflict === "string" && hypothesis === undefined ? { kind: "X" as const, raw: conflict } : typeof hypothesis === "string" && conflict === undefined ? { kind: "H" as const, raw: hypothesis } : undefined;
    const m = which ? new RegExp(`^${which.kind}(\\d{1,9})$`, "iu").exec(which.raw) : null;
    if (!which || !m) return bad(tree, shape);
    const id = `${which.kind}${m[1]!.padStart(4, "0")}`;
    if (seen.has(id)) return bad(tree, `${id} is in the items twice`);
    seen.add(id);
    const words = Object.keys(rest).find((k) => !DECIDE_TAKES[which.kind].includes(k));
    if (words !== undefined) return { status: 403, body: computerOnly(tree, which.kind, words) };
    // a conflict between sources: one at a time, each with its own reason (spec 177)
    if (which.kind === "X" && (rest.claim !== undefined || rest.resolution !== undefined)) return { status: 400, body: decideRefusal(tree, "ui.decide.refused.oneByOne", "decide.one-by-one", { id }) };
    // the bulk's note: the reason of each item that gives none
    const reasonKey = which.kind === "X" ? "reasoning" : "decision";
    out.push({ kind: which.kind, id, body: note !== undefined && rest[reasonKey] === undefined && rest.keepOpen === undefined && rest.proposed === undefined ? { ...rest, [reasonKey]: note } : rest });
  }
  return out;
}

/** A refusal of a strom that ran (its --json code), as the app is told it: decided meanwhile with how, refused writes. */
export function stromRefused(tree: Tree, ask: { kind: "X" | "H"; id: string }, status: number, said: Record<string, unknown>): { status: number; body: Record<string, unknown> } {
  const code = typeof said.code === "string" ? said.code : "";
  const rec = tree.get<Conflict | Hypothesis>(ask.id);
  if ((code === "conflict.decided" || code === "conflict.taken" || code === "hypothesis.decided") && rec && (rec.type === "conflict" || rec.type === "hypothesis")) return decidedRefusal(tree, rec);
  if (code === "record.none") return { status: 404, body: decideRefusal(tree, "ui.decide.refused.none", "record.none", { id: ask.id }) };
  // the user's parents the research cannot write (the child moved meanwhile, a circle of ancestors, a person gone)
  const refused: Record<string, UIKey> = { "parents.moved": "ui.decide.refused.parentsMoved", "family.own-ancestor": "ui.decide.refused.ownAncestor", "parents.person-gone": "ui.decide.refused.personGone" };
  if (refused[code]) return { status: 422, body: decideRefusal(tree, refused[code]!, "conflict.refused", { id: ask.id }, { reasonCode: code }) };
  return { status, body: said };
}

/** A strom of the person's run for the app (stromBy): 200 with its data, head and parent, else its refusal. */
export type DecideRun = (argv: string[], reply: (status: number, said: Record<string, unknown>) => void) => void;

/** What a decision answers: its status, body and headers (503: when to ask again). */
export type DecideAnswer = [number, Record<string, unknown>, Record<string, string>?];

/** How a strom's answer of one decision becomes the app's (decided, what it wrote; refusals as the app reads them). */
function answered(open: () => Tree, ask: { kind: "X" | "H"; id: string; claim?: number }, status: number, said: Record<string, unknown>): DecideAnswer {
  if (status === 503) return [503, said, { "Retry-After": String(said.retry ?? 5) }];
  const tree = open();
  if (status === 200) return [200, decidedAnswer(tree, ask, said)];
  const r = stromRefused(tree, ask, status, said);
  return [r.status, r.body];
}

/**
 * One conflict (X) or hypothesis (H) decided as the person in the Strom app: checked first (decideAsk), written by a
 * strom of its own (`run`, --from-app, the device named in its environment where one is), answered as the app reads it.
 */
export function decideOne(open: () => Tree, run: DecideRun, kind: "X" | "H", id: string, body: Record<string, unknown>, defaults: DecideDefaults, opts: { removeNeedsConfirm?: boolean } = {}): Promise<DecideAnswer> {
  const tree = open();
  // what only the computer's terminal does (a conflict left to an agent, a resolution of its own, a hypothesis opened
  // again, its support, an objection, a new variant…): any word a decision does not take
  const other = Object.keys(body).find((k) => !DECIDE_TAKES[kind].includes(k));
  if (other !== undefined) return Promise.resolve([403, computerOnly(tree, kind, other)]);
  const ask = kind === "X" ? conflictAsk(tree, id, body, defaults, opts) : hypothesisAsk(tree, id, body, defaults);
  if (!("argv" in ask)) return Promise.resolve([ask.status, ask.body]);
  return new Promise((resolve) => run(ask.argv, (status, said) => resolve(answered(open, ask, status, said))));
}

/**
 * Several decided at once (device/decide, spec 174 2.5): one after another, a commit each — an item refused never stops
 * the next (each its result: {id, ok, status?, …}); the research busy stops the rest (503 for each left). The head and
 * parent of the last commit (none written: the head now, no parent).
 */
export async function decideBulk(open: () => Tree, run: DecideRun, body: unknown, defaults: DecideDefaults, head: () => string): Promise<DecideAnswer> {
  const tree = open();
  if (!body || typeof body !== "object" || Array.isArray(body)) return [400, bad(tree, "the body: a JSON object").body];
  const items = bulkItems(tree, body as Record<string, unknown>);
  if (!Array.isArray(items)) return [items.status, items.body];
  const results: Record<string, unknown>[] = [];
  let last: { head: unknown; parent?: unknown } | undefined;
  let busy: Record<string, unknown> | undefined;
  for (const it of items) {
    if (busy) {
      results.push({ id: it.id, ok: false, status: 503, ...busy });
      continue;
    }
    const [status, said] = await decideOne(open, run, it.kind, it.id, it.body, defaults, { removeNeedsConfirm: true });
    if (status === 200) {
      const { head: h, parent: p, ...rest } = said;
      last = { head: h, ...(p !== undefined ? { parent: p } : {}) };
      results.push({ id: it.id, ok: true, ...rest });
      continue;
    }
    if (status === 503) busy = said;
    results.push({ id: it.id, ok: false, status, ...said });
  }
  const done = results.filter((r) => r.ok).length;
  return [200, { results, decided: done, refused: results.length - done, head: last?.head ?? head(), ...(last?.parent !== undefined ? { parent: last.parent } : {}) }];
}

/**
 * A child moved after a decision of a hypothesis, or left where it is, as the person in the Strom app
 * (POST device/hypothesis/<H…>/move {person, from, to, do: "move" | "keep" | "undo"}; spec 194 K5.1 — "undo" and "keep"
 * of a child an agent's decision moved, item kind "moved"): `hypothesis move H …` by a
 * strom of its own, answered {ok, head, parent, written?}. Refused: a body of other words (400 move.body), no such
 * hypothesis (404), decided otherwise or opened again meanwhile (409 hypothesis.decided, how), no such offer now (404
 * move.none), the child's parents not those the app saw (409 move.changed), a person gone or a circle of ancestors (422
 * move.refused with reasonCode parents.person-gone | family.own-ancestor).
 */
export function moveOne(open: () => Tree, run: DecideRun, id: string, body: Record<string, unknown>): Promise<DecideAnswer> {
  const tree = open();
  const shape = 'the body: {"person": "P…", "from": "F…", "to": "F…", "do": "move" | "keep" | "undo"}';
  const idOf = (v: unknown, kind: "P" | "F") => (typeof v === "string" && new RegExp(`^${kind}\\d{1,9}$`, "iu").test(v) ? `${kind}${v.slice(1).padStart(4, "0")}` : undefined);
  const person = idOf(body.person, "P");
  const from = idOf(body.from, "F");
  const to = idOf(body.to, "F");
  const how = body.do;
  if (Object.keys(body).some((k) => !["person", "from", "to", "do"].includes(k)) || !person || !from || !to || (how !== "move" && how !== "keep" && how !== "undo"))
    return Promise.resolve([400, { ...decideRefusal(tree, "ui.decide.refused.body", "move.body"), error: shape }]);
  const h = tree.get<Hypothesis>(id);
  if (!h || h.type !== "hypothesis" || h.retracted) return Promise.resolve([404, decideRefusal(tree, "ui.decide.refused.none", "record.none", { id })]);
  const asDecided = (t: Tree, r: Hypothesis): DecideAnswer => {
    const d = decidedRefusal(t, r);
    return [d.status, d.body];
  };
  if (h.state !== "decided") return Promise.resolve(asDecided(tree, h));
  const argv = ["hypothesis", "move", id, `--person=${person}`, `--to=${to}`, `--from=${from}`, ...(how === "keep" ? ["--keep"] : how === "undo" ? ["--undo"] : [])];
  return new Promise((resolve) =>
    run(argv, (status, said) => {
      if (status === 503) return resolve([503, said, { "Retry-After": String(said.retry ?? 5) }]);
      const now = open();
      if (status === 200) {
        const moved = said.moved as { person: string; from: string; to: string } | undefined;
        return resolve([200, { ok: true, head: said.head, ...(said.parent !== undefined ? { parent: said.parent } : {}), ...(moved ? { written: [{ kind: "child", person: moved.person, family: moved.to, from: moved.from }] } : {}) }]);
      }
      const code = typeof said.code === "string" ? said.code : "";
      const params = (said.params ?? {}) as Record<string, string>;
      const values = { id, to };
      if (code === "hypothesis.decided") {
        const r = now.get<Hypothesis>(id);
        return resolve(r && r.type === "hypothesis" ? asDecided(now, r) : [409, said]);
      }
      if (code === "move.none") return resolve([404, decideRefusal(now, "ui.decide.refused.moveNone", code, values)]);
      if (code === "move.changed") return resolve([409, decideRefusal(now, "ui.decide.refused.moveChanged", code, values)]);
      if (code === "move.refused") {
        const reasonCode = params.reasonCode === "family.own-ancestor" ? "family.own-ancestor" : "parents.person-gone";
        return resolve([422, decideRefusal(now, reasonCode === "family.own-ancestor" ? "ui.decide.refused.moveAncestor" : "ui.decide.refused.moveGone", code, values, { reasonCode })]);
      }
      resolve([status, said]);
    }),
  );
}

/** The next letter of a hypothesis's variants: after the last one used (A, B → C), never one before it. */
export function nextLabel(labels: string[]): string {
  const letters = labels.filter((l) => /^[A-Z]$/.test(l)).map((l) => l.charCodeAt(0));
  const next = letters.length ? Math.max(...letters) + 1 : 65;
  if (next <= 90) return String.fromCharCode(next);
  for (let n = labels.length + 1; ; n++) if (!labels.includes(String(n))) return String(n);
}
