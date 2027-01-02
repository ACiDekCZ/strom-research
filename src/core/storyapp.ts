// A story approved in the Strom app of a paired device (POST device/story/<P…|F…|A…>, spec 157 K3.2): one question on
// the device, no terminal. First what waits is said whole — the draft, or the new version of an approved story — with
// its mark (rev); the person's yes comes back with that mark, and only the very text they read is approved: written
// anew meanwhile, it is asked again. Only through the gateway, sealed with the device's key — no route of the bridge
// approves a story (its address is what an agent here knows). Written by a strom of the person's (story approve |
// discard --expect), its mark judged once more under the tree's lock.

import { ui, type UIKey } from "../cli/ui.ts";
import { refusal } from "./receive.ts";
import type { Family, House, Person, Story } from "./model.ts";
import type { DecideAnswer, DecideRun } from "./decide.ts";
import { canonicalize } from "./json.ts";
import { displayName } from "./people.ts";
import { sha256 } from "./seal.ts";
import type { Tree } from "./tree.ts";
import { houseName } from "./waiting.ts";

type Told = Person | Family | House;

/** The mark of a story as it stands: its text, its state and the new version waiting beside it. */
export function storyRev(st: Pick<Story, "status" | "title" | "text" | "note" | "at" | "draft">): string {
  const of = (s: { title?: string; text: string; note?: string; at: string }) => [s.title ?? "", s.text, s.note ?? "", s.at];
  return sha256(JSON.stringify(canonicalize({ status: st.status, story: of(st), ...(st.draft ? { draft: of(st.draft) } : {}) }))).slice(0, 16);
}

/**
 * The family whose story the Strom app means by its two partners (the app knows no family IDs): of several, the one
 * with a new version waiting, then one with a story, then the first.
 */
export function coupleStory(tree: Tree, a: string, b: string): Family | undefined {
  if (a === b) return undefined;
  const theirs = tree.list<Family>("family").filter((f) => !f.retracted && f.partners.includes(a) && f.partners.includes(b));
  return theirs.find((f) => f.story?.draft) ?? theirs.find((f) => f.story) ?? theirs[0];
}

function whose(tree: Tree, rec: Told): string {
  const name = (id: string) => {
    const p = tree.get<Person>(id);
    return p ? displayName(p) : id;
  };
  return rec.type === "house" ? houseName(tree, rec) : rec.type === "family" ? rec.partners.map(name).join(" & ") : displayName(rec);
}

const idIn = (v: unknown, kinds: string): string | undefined => {
  const m = typeof v === "string" ? new RegExp(`^([${kinds}])(\\d{1,9})$`, "iu").exec(v) : null;
  return m ? `${m[1]!.toUpperCase()}${m[2]!.padStart(4, "0")}` : undefined;
};

/** The person's answer to a story: without a mark what is asked (nothing written), with it approved or kept as it was. */
export function storyOne(open: () => Tree, run: DecideRun, raw: string, body: Record<string, unknown>): Promise<DecideAnswer> {
  const tree = open();
  const no = (status: number, code: string, key: UIKey, values: Record<string, string> = {}): Promise<DecideAnswer> =>
    Promise.resolve([status, { ...refusal(ui("en", key, values), code), text: ui(tree.lang, key, values) }]);
  const bad = () => no(400, "story.body", "ui.decide.refused.body");
  const id = idIn(raw, "PFA");
  const { do: how, partner, rev } = body;
  if (!id || Object.keys(body).some((k) => k !== "do" && k !== "partner" && k !== "rev") || (how !== "final" && how !== "keep") || (rev !== undefined && (typeof rev !== "string" || !/^[0-9a-f]{16}$/u.test(rev)))) return bad();
  const other = partner === undefined ? undefined : idIn(partner, "P");
  if (partner !== undefined && (!other || !id.startsWith("P"))) return bad();
  const rec: Told | undefined = other ? coupleStory(tree, id, other) : tree.get<Told>(id);
  const known = rec && !rec.retracted && (rec.type === "person" || rec.type === "family" || rec.type === "house") ? rec : undefined;
  const who = known ? whose(tree, known) : id;
  const st = known?.story;
  if (!known || !st) return no(404, "story.none", "ui.link.story.none", { person: who });
  if (how === "keep" && !st.draft) return no(409, "story.nonew", "ui.link.story.nonew", { person: who });
  if (!st.draft && st.status === "final") return no(409, "story.final", "ui.link.story.final", { person: who });
  const now = storyRev(st);
  const changed = () => no(409, "story.changed", "ui.story.refused.changed", { person: who });
  if (rev === undefined) {
    const s = st.draft ?? st;
    return Promise.resolve([200, { ask: { who, do: how, kind: st.draft ? "version" : "draft", ...(s.title ? { title: s.title } : {}), text: s.text, ...(s.note ? { note: s.note } : {}), at: s.at }, rev: now }]);
  }
  if (rev !== now) return changed();
  return new Promise((resolve) =>
    run(["story", how === "final" ? "approve" : "discard", known.id, `--expect=${rev}`], (status, said) => {
      if (status === 503) return resolve([503, said, { "Retry-After": String(said.retry ?? 5) }]);
      if (said.code === "story.changed") return void changed().then(resolve);
      if (status !== 200) return resolve([status, said]);
      resolve([200, { done: true, id: known.id, do: how, status: "final", head: said.head, ...(said.parent !== undefined ? { parent: said.parent } : {}) }]);
    }),
  );
}
