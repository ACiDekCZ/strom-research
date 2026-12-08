// A conflict of the user's edit in the Strom app with what the research holds: its two sides, the user's and the
// research's — what `strom conflict resolve --take user|research` decides by.

import type { AppClient, Conflict, Family, Person } from "./model.ts";
import { ui, type UIKey } from "../cli/ui.ts";
import { UsageError } from "./errors.ts";
import type { Tree } from "./tree.ts";
import { birthEvent, claimText, gedcomName, primaryName } from "./people.ts";
import { dateYears } from "./gdate.ts";
import { settledClaim } from "./labels.ts";
import { actsAsArchive } from "./state.ts";
import { PROPOSAL_NOW } from "./origin.ts";

type Claim = Conflict["claims"][number];

/** The note on the user's claim of a conflict of their edit (core/sync.ts conflictOfEdit). */
export const USER_EDIT = "the user's edit";

/**
 * A conflict of the user's edit in the Strom app: a fact's, a child's parents, a name's, a title's or a sex's — or a
 * person removed by one send whom another copy edited (PERSON: whether they come back).
 */
export function isEditConflict(c: Conflict): boolean {
  // an agent's proposal to change a value of the user's or an import's (core/origin.ts) is the user's to decide alike
  return Boolean(c.proposal || c.edit || c.parents || (["NAME", "SEX", "NPFX", "NSFX", "PERSON"].includes(c.fact ?? "") && c.claims.some((x) => x.note === USER_EDIT)));
}

/**
 * The open conflicts the person decides (the menu's What waits, the overview): every open one where no agent works (an
 * archive, a research waiting for its agent), else those of the person's own edits in the Strom app — the oldest first.
 */
export function conflictsToDecide(tree: Tree): Conflict[] {
  const all = actsAsArchive(tree);
  return tree
    .list<Conflict>("conflict")
    .filter((c) => c.state === "open" && !c.retracted && (all || isEditConflict(c)))
    .sort((a, b) => a.created.localeCompare(b.created) || a.id.localeCompare(b.id));
}

/** Which side a claim of a conflict of the user's edit is: the user's, the research's; none in any other conflict. */
export function sideOf(c: Conflict, claim: Claim): "user" | "research" | undefined {
  if (!isEditConflict(c)) return undefined;
  if (claim.note === USER_EDIT) return "user";
  // a proposal (core/origin.ts): the value now is the user's side, the one proposed the research's
  if (c.proposal && claim.note?.startsWith(PROPOSAL_NOW)) return "user";
  if (claim.note?.startsWith("the research")) return "research";
  return undefined;
}

/** The claim of a side of a conflict of the user's edit. */
export function claimOf(c: Conflict, side: "user" | "research"): Claim | undefined {
  return c.claims.find((x) => sideOf(c, x) === side);
}

/** The kinds of fact a conflict of the user's edit is decided by side (a child's parents: spec 174 U3). */
const BY_SIDE = new Set(["NAME", "SEX", "NPFX", "NSFX", "PERSON"]);

/**
 * The two sides of a conflict of the user's edit decided by side (the link conflict&do=decide&take=, strom conflict
 * resolve --take): a fact's value (date, place, value — not its details or the people it names, which carry no edit), a
 * name, a title before or after it, a sex, a person removed on one side, a child's parents (FAMC with the parents the user
 * gave — what --take user writes; spec 174 U3: given to the Strom app only from APP_DECIDES_HERE). None for a conflict
 * between sources, a child's parents the user named none of, or one without both sides.
 */
export function sidesOf(c: Conflict): { user: Claim; research: Claim } | undefined {
  if (!isEditConflict(c)) return undefined;
  if ((c.fact === "FAMC" || c.parents) && !c.parents?.partners.length) return undefined;
  // an agent's proposal (core/origin.ts), its retraction too: the value now against the one proposed
  if (!c.edit && !c.proposal && !c.parents && !BY_SIDE.has(c.fact ?? "")) return undefined;
  const user = claimOf(c, "user");
  const research = claimOf(c, "research");
  return user && research ? { user, research } : undefined;
}

/**
 * What taking a side of a person removed on one side (PERSON) does to the person (spec 174 U3 V5): kept or removed. The
 * user's side "removed" (an older copy removed them, another edited them since): the user's removes, the research's
 * keeps; the user's side "edited" (an earlier send removed them, this copy edited them): the user's keeps, the
 * research's removes — as takeSide in core/sync.ts writes them. None for any other conflict.
 */
export function sideEffect(c: Conflict, side: "user" | "research"): "keep" | "remove" | undefined {
  if (c.fact !== "PERSON" || !sidesOf(c)) return undefined;
  const userRemoves = claimOf(c, "user")?.value === "removed";
  return (side === "user") === userRemoves ? "remove" : "keep";
}

/** The facts of a conflict the Strom app is told by their tag; any other is a fact's value. */
const TAGGED = new Set(["NAME", "SEX", "NPFX", "NSFX", "FAMC", "PERSON"]);

/**
 * What a Strom app that decides a conflict itself (APP_DECIDES_HERE, spec 174 U3) is told of it among what waits: that a
 * side is taken, the fact ("value" for a fact's value), the person it is about (a child's parents: the child; a couple's
 * fact: its first partner), for a person removed on one side what each side does to them, and (spec 175, N4) the two
 * sides as the research says them (`values`, the Strom file's VAL) — a person's conflict also with whom it is about
 * (`name`, `born`: their year of birth) where the file has them no more, and the send that removed them (`sent`).
 * None for one not decided by side.
 */
export function conflictForApp(
  tree: Tree,
  c: Conflict,
): { take: true; fact: string; person?: string; sides?: { user: "keep" | "remove"; research: "keep" | "remove" }; values?: { user: string; research: string }; name?: string; born?: number; sent?: string } | undefined {
  if (c.state !== "open" || !sidesOf(c)) return undefined;
  const fact = TAGGED.has(c.fact ?? "") ? c.fact! : "value";
  const family = c.subject.find((s) => s.startsWith("F"));
  const person = c.parents?.child ?? c.subject.find((s) => s.startsWith("P")) ?? (family ? tree.get<Family>(family)?.partners[0] : undefined);
  const user = sideEffect(c, "user");
  const research = sideEffect(c, "research");
  const values = appSides(tree, c, true)?.sides;
  // whom a person's conflict is about, as the research names them (the record kept when they were removed)
  const p = fact === "PERSON" && person ? tree.get<Person>(person) : undefined;
  const name = p?.type === "person" ? gedcomName(primaryName(p)).replace(/\//g, "").replace(/\s+/g, " ").trim() : "";
  const years = p?.type === "person" ? dateYears(birthEvent(p)?.date ?? "") : [];
  // removed by an earlier send (the research's side, as the Strom file's _STROM_SENT): the user's removal names none
  const by = sidesOf(c);
  const sent = fact === "PERSON" && by ? sentOfSide(by.research) : undefined;
  return {
    take: true,
    fact,
    ...(person ? { person } : {}),
    ...(user && research ? { sides: { user, research } } : {}),
    ...(values ? { values } : {}),
    ...(name ? { name } : {}),
    ...(years.length ? { born: Math.min(...years) } : {}),
    ...(sent ? { sent } : {}),
  };
}

/**
 * What a Strom app that decides a conflict between sources itself (APP_DECIDES_CLAIMS, spec 177) is told of an open one
 * among what waits — where the terminal has it too (an archive, a research waiting for its agent: conflictsToDecide):
 * how many claims it has (`claims`, the Strom file's VAL), the fact (its tag as the file's TYPE: EVEN for one named by
 * its title) and the person it is about (a couple's fact: its first partner). None for one decided by side.
 */
export function claimsForApp(tree: Tree, c: Conflict): { claims: number; fact: string; person?: string } | undefined {
  if (c.state !== "open" || isEditConflict(c)) return undefined;
  const family = c.subject.find((s) => s.startsWith("F"));
  const person = c.subject.find((s) => s.startsWith("P")) ?? (family ? tree.get<Family>(family)?.partners[0] : undefined);
  return { claims: c.claims.length, fact: c.fact ?? "EVEN", ...(person ? { person } : {}) };
}

/** The send (I…) a person's side "removed I…" names (PERSON: the earlier send that removed them), else none. */
export function sentOfSide(claim: Claim): string | undefined {
  return /^removed (I\d+)$/u.exec(claim.value.trim())?.[1];
}

/**
 * The conclusion a claim of a conflict picked writes (the terminal's link and the Strom app alike, spec 177): the claim as
 * a person reads it, with the source it rests on after it ("1847 (S0003)") — none: the claim alone.
 */
export function claimResolution(tree: Tree, c: Conflict, claim: Claim): string {
  const source = settledClaim(tree, c, claim).source;
  return `${claimText(tree, c, claim)}${source ? ` (${source})` : ""}`;
}

/**
 * What the person said why, without what the link and the Strom app put around it ("{why} (the user's decision)", in
 * the research's language or English): the Strom file's _STROM_WHY (spec 177 V4). Any other reasoning as it is.
 */
export function reasonWords(lang: string, reasoning: string): string {
  for (const l of new Set([lang, "en"])) {
    const [pre, post] = ui(l, "ui.link.conflict.by", { why: "\u0000" }).split("\u0000") as [string, string?];
    if (post !== undefined && reasoning.length > pre.length + post.length && reasoning.startsWith(pre) && reasoning.endsWith(post)) return reasoning.slice(pre.length, reasoning.length - post.length).trim();
  }
  return reasoning;
}

/**
 * A side's value as the Strom app is given it (the Strom file's VAL, the bridge's sides): in the research's language,
 * an empty value empty (a title the user took off) — never a dash.
 */
export function sideText(tree: Tree, c: Conflict, claim: Claim): string {
  return claim.value.trim() === "" ? "" : claimText(tree, c, claim);
}

/**
 * What the app is told of a conflict it decides by side: both sides' values, a sex also as M, F or U. A child's parents
 * (FAMC) only to an app that decides them (`decideHere`, APP_DECIDES_HERE): an older one is told nothing new.
 */
export function appSides(tree: Tree, c: Conflict, decideHere = false): { take: true; sides: { user: string; research: string }; raw?: { user: string; research: string } } | undefined {
  const s = c.state === "open" && (decideHere || c.fact !== "FAMC") ? sidesOf(c) : undefined;
  if (!s) return undefined;
  return {
    take: true,
    sides: { user: sideText(tree, c, s.user), research: sideText(tree, c, s.research) },
    ...(c.fact === "SEX" ? { raw: { user: sexRaw(s.user.value), research: sexRaw(s.research.value) } } : {}),
  };
}

/** A sex as a program reads it: M, F, else U. */
export function sexRaw(v: string): "M" | "F" | "U" {
  return v === "M" || v === "F" ? v : "U";
}

/** The sources a conflict's decision weighed: those of its claims, and those of the fact of the user's edit. */
export function weighedSources(tree: Tree, c: Conflict): Set<string> {
  const out = new Set(c.claims.map((x) => settledClaim(tree, c, x).source).filter((s): s is string => !!s));
  if (c.edit)
    for (const owner of c.subject) {
      const rec = tree.get<Person | Family>(owner);
      const e = rec && (rec.type === "person" || rec.type === "family") ? rec.events.find((x) => x.id === c.edit!.event) : undefined;
      for (const cite of e?.citations ?? []) out.add(cite.source);
    }
  return out;
}

/**
 * Whether a decided conflict may be decided again (strom conflict resolve), else why not: only with a reason; a side
 * once taken is not taken again (its fact is written: changed with the fact commands); what the user decided, an agent
 * decides again only on a source the decision did not weigh.
 */
export function againAllowed(tree: Tree, c: Conflict, how: { reason?: string | undefined; sources: string[]; by: "user" | "agent"; side?: "user" | "research" | undefined }): void {
  const was = c.resolution ?? "";
  const params = { id: c.id, resolution: was, ...(c.taken ? { take: c.taken } : {}), ...(c.decidedBy ? { by: c.decidedBy } : {}) };
  if (!how.reason)
    throw new UsageError(`${c.id} is decided already: "${was.slice(0, 120)}"${c.decidedBy === "user" ? " — the user's decision" : ""}`, {
      hint: c.decidedBy === "user" ? `the user's decision stands; deciding it again needs a new source and a reason: strom conflict resolve ${c.id} … --source S… --reason "<what the new record shows>"` : `deciding again needs --reason (e.g. "the marriage entry of 1839 overturns it")`,
      code: "conflict.decided",
      params,
    });
  // whether a person stays in the tree (PERSON) is decided again either way: taking the other side puts them back or
  // takes them away (the undo of the send that asked does not — found by the verification of U7)
  if (how.side && c.taken && (c.fact !== "PERSON" || how.side === c.taken))
    throw new UsageError(`${c.id} took the ${c.taken === "user" ? "user's" : "research's"} value already: its fact is written — change the fact with the fact commands (event edit, event retract), then decide it again with --resolution`, {
      hint: `strom conflict show ${c.id}`,
      code: "conflict.taken",
      params,
    });
  if (c.decidedBy === "user" && how.by === "agent") {
    const weighed = weighedSources(tree, c);
    const fresh = how.sources.filter((s) => !weighed.has(s));
    if (!fresh.length)
      throw new UsageError(`${c.id} is the user's decision: an agent decides it again only on a source it did not weigh (${[...weighed].join(", ") || "none"})`, {
        hint: `strom conflict resolve ${c.id} … --source S… --reason "<what the new record shows>" — or ask the user`,
        code: "conflict.user-decided",
        params,
      });
  }
}

/**
 * A conflict of two sends of the Strom app (spec 094 K2.2) as a person reads it: the device of the earlier send whose
 * edit the research holds and of the later one that opened it — a device that named none by its place in time. None in
 * any other conflict (an agent's or a record's value against the user's edit).
 */
export function sentDevices(lang: string, c: Conflict): { earlier: string; later: string } | undefined {
  const research = claimOf(c, "research")?.sent;
  if (!research) return undefined;
  const user = claimOf(c, "user")?.sent;
  const label = (x: AppClient | undefined, none: UIKey) => (x ? (x.name ?? x.id.slice(0, 8)) : ui(lang, none));
  return { earlier: label(research.client, "ui.conflict.device.earlier"), later: label(user?.client, "ui.conflict.device.later") };
}
