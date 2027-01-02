/**
 * What a device of the home network may ask a tree's bridge through the gateway (POST /device/x): denied unless named
 * here. Reads (the research's finds among them: GET finds, its since and lang in the envelope's query), and what the
 * person writes in the app on the computer (sends, materials, sources, what waits, facts, history and places, lines and
 * the queue, instructions, the houses, stopping or finishing runs) pass; so does what the bridge has its agent do in the background as the app on the computer
 * asks it (spec 094 K3.15: sorting the material, verifying, reading a record or a source, identifying places — the
 * question before it the app's dialog, as on the computer). What opens the agent's terminal goes by the gateway's own
 * device/agent; what changes the research's settings or what only the computer decides is answered 403
 * device.computer-only {action} — and so is any path this table does not know. The bridge checks every write again as
 * it does for the app on the computer.
 *
 * A path is the bridge's own without its secret (`status`, `waiting/T0001`): nothing that climbs (`..`, `%2e`), no
 * doubled or leading slash, no address of its own (`http://…`), no backslash, query or fragment in it, no control
 * character, no encoded slash — and never the bridge's secret.
 */

export type Allowed = { ok: true; path: string } | { ok: false; action: string };

/** A word of a path as the bridge takes it (an id, a hash, a key): letters, digits and a few marks, percent-encoded allowed. */
const SEG = /^[\p{L}\p{M}\p{N}_.~:+@!$&'()*,;=%-]+$/u;
const SHA = /^[0-9a-f]{64}$/;

const deny = (action: string): Allowed => ({ ok: false, action });

/** The path checked as a path (before any route): its words, or the action refused. */
function words(p: string, secret: string | undefined): string[] | undefined {
  if (typeof p !== "string" || !p || p.length > 2048) return undefined;
  // nothing of an address, a query or a fragment, nothing a server reads as a way up or another place
  if (/[\u0000-\u001f\u007f\\?#\s]/u.test(p) || /^[a-z][a-z0-9+.-]*:/iu.test(p) || p.startsWith("/") || p.includes("//")) return undefined;
  if (/%(?:2e|2f|5c|00)/iu.test(p)) return undefined;
  const ws = p.split("/");
  if (ws.some((w) => !w || w === "." || w === ".." || !SEG.test(w))) return undefined;
  // the secret anywhere in it, as it is or percent-encoded (a bridge decodes what it reads)
  if (secret && (p.includes(secret) || decoded(p).includes(secret))) return undefined;
  return ws;
}

/** A path percent-decoded (a broken escape: as it is). */
function decoded(p: string): string {
  try {
    return decodeURIComponent(p);
  } catch {
    return p;
  }
}

type Body = Record<string, unknown> | undefined;

const asBody = (b: unknown): Body => (b && typeof b === "object" && !Array.isArray(b) ? (b as Record<string, unknown>) : undefined);

/**
 * May a device ask this? `m`: the method; `p`: the bridge's path without its secret; `b`: the JSON body (what some
 * routes are judged by: a batch closed to be sorted, what a wait is answered with); `secret`: the bridge's (never in a
 * path). The path passed on is the one checked.
 */
export function deviceAllows(m: string, p: string, b?: unknown, secret?: string): Allowed {
  const ws = words(p, secret);
  if (!ws) return deny("path");
  const [what, sub, act, rest, fifth] = ws as [string, string | undefined, string | undefined, string | undefined, string | undefined];
  const n = ws.length;
  const ok: Allowed = { ok: true, path: ws.join("/") };
  const body = asBody(b);
  if (m === "GET") return readAllowed(what, sub, act, rest, fifth, n) ? ok : deny(computerOnlyRead(what, sub) ?? what);
  if (m === "POST") return writeAllowed(what, sub, act, rest, fifth, n, body) ?? ok;
  if (m === "PUT") {
    // a list of the person's (Add materials: its order); files come by PUT /device/media of their own
    if (what === "lists" && sub && n === 2) return ok;
    return deny(what === "media" ? "media.put" : what === "handover" ? "handover.put" : what);
  }
  return deny(`${m.toLowerCase()}.${what}`);
}

/** What a device may read (GET). */
function readAllowed(what: string, sub: string | undefined, act: string | undefined, rest: string | undefined, fifth: string | undefined, n: number): boolean {
  switch (what) {
    case "status":
      return n <= 2;
    case "tree.ged":
    case "images.ged":
    case "log":
    case "recent":
    case "whats-new":
    case "finds":
    case "glance":
    case "people":
    case "excerpts":
    case "reads":
    case "fixes":
    case "queue":
    case "places":
    case "quality":
    case "surnames":
      return n === 1;
    case "archives":
      // the archives and the way the agent's images go there (spec 206 K1.3), without what is the computer's alone
      return n === 1;
    case "readers":
      // who read the images of a source (spec 193 V4): it only reads
      return n === 1;
    case "diary":
      // the diary, the search in it (spec 142 D3)
      return n === 1 || (n === 2 && sub === "search");
    case "image":
    case "excerpt":
      return n === 2;
    case "media":
      return n === 2 && SHA.test(sub ?? "");
    case "material":
      // its list, what a material is used for, a sort asked (K3.15) — never the list of the sorts
      return n === 1 || (n === 3 && sub !== "sort" && act === "uses") || (n === 3 && sub === "sort");
    case "directions":
      // who is in which line; the suggestions of new lines and those closed (spec 183: shown only)
      return n === 2 && (sub === "people" || sub === "suggest");
    case "history":
      return n === 1 || (n === 2 && sub === "align");
    case "sources":
      return n === 2 && sub === "split";
    case "read":
      // a reading and the pages of its scan
      return n === 2 || (n === 4 && act === "page" && /^\d{1,5}\.jpg$/.test(rest ?? ""));
    case "waiting":
      // a task put aside over its images, to save them by hand (waiting.later); a wait's fix, a send's preview
      return (n === 2 && /^T\d{1,9}$/iu.test(sub ?? "")) || (n === 3 && (act === "fix" || (act === "preview" && ofSend(sub ?? "") !== undefined)));
    case "group":
      return n === 3 && act === "note";
    case "offline":
      return n === 2;
    case "houses":
      // the houses of the research, one house whole (spec 157 K1.1); a region's list of sources is the computer's (spec 210)
      // — and a picture of a house the person chose by hand (spec 145 T38), by its hash
      return n === 1 || (n === 2 && sub !== "sources") || (n === 3 && sub === "portraits" && SHA.test(act ?? ""));
    case "health":
      // the tree check's reports, one of them, the built-in part (spec 091: read only)
      return n <= 2;
    case "review":
      // the tasks to look at again after a change of the tree (spec 194 V2: read only), all the agent decided of them
      return n === 1 || (n === 2 && sub === "decided");
    case "tasks":
      // the tasks of the person's instruction, one, what it changed, what undoing it would do (spec 173: read only);
      // the person's answer whole, to edit it (waiting.answer.whole, 1219)
      return n <= 2 || (n === 3 && (act === "changes" || act === "undo" || act === "answer"));
    case "handover":
      // a result of a task handed over taken in from the phone (spec 201 V4): a file being made, one put aside and what
      // taking it in would do, a scan of it, the agent's look at it, what became of a result — never what would go or return
      if (sub === "jobs" || sub === "results") return n === 3;
      if (sub !== "files" || !SHA.test(act ?? "")) return false;
      return n === 3 || (n === 4 && (rest === "plan" || rest === "review")) || (n === 5 && ((rest === "plan" && fifth === "new") || rest === "scan"));
    default:
      return false;
  }
}

/** The action of a read only the computer has (its name in the refusal). */
function computerOnlyRead(what: string, sub: string | undefined): string | undefined {
  if (what === "material" && sub === "sort") return "material.sort";
  if (what === "sources" && sub === "read") return "sources.read";
  // what would go to somebody, its texts, what would return: the file is made on the computer (spec 201 §5)
  if (what === "handover" && (sub === "preview" || sub === "texts" || sub === "return")) return `handover.${sub}`;
  return undefined;
}

const WAIT_DO = new Set(["sent", "unsent", "answer", "retry", "fix", "unfix", "keep", "unkeep"]);
const IMPORT_DO = new Set(["import", "own"]);
const DELETED_DO = new Set(["take", "keep", "undo"]);
const MISSING_DO = new Set(["keep", "each", "undo"]);
/** A question of a send of the app, by its ID in What waits: people taken over, deletions, people the send lacks. */
const ofSend = (id: string): Set<string> | undefined => (/^W-S-/iu.test(id) ? IMPORT_DO : /^W-D$/iu.test(id) ? DELETED_DO : /^W-N-/iu.test(id) ? MISSING_DO : undefined);
const BRANCH_DO = new Set(["line", "keep", "never"]);

/** A POST a device may send: undefined when it passes, else the refusal. */
function writeAllowed(what: string, sub: string | undefined, act: string | undefined, rest: string | undefined, fifth: string | undefined, n: number, body: Body): Allowed | undefined {
  const only = (cond: boolean, action: string): Allowed | undefined => (cond ? undefined : deny(action));
  switch (what) {
    // what only reads, though asked by POST
    case "duplicates":
    case "images":
      return only(n === 1, what);
    case "media":
      return only(n === 2 && sub === "known", "media");
    // a send from the app, sent again, a send taken back before it is written
    case "sync":
      if (n === 1) return undefined;
      if (n === 3 && act === "again") return undefined;
      return deny(n === 3 && act === "undo" ? "sync.undo" : "sync");
    case "cancel":
      return only(n === 1, "cancel");
    case "batch":
      // closed, and sorted by the agent at once when asked (K3.15: sort.confirm the app's dialog, as on the computer)
      return only(n === 3 && act === "done", "batch");
    case "material":
      // a sort asked, one cancelled (K3.15); what the person decided of its proposals (spec 147 K2)
      if (sub === "sort") return only(n === 2 || (n === 4 && (rest === "cancel" || rest === "decided")), "material.sort");
      // the frames of people and houses on a photo, drawn by touch (spec 188 §12 P1); people and houses found on photos
      // by the agent at once, the question before it the app's (as a sort, K3.15)
      if (sub === "regions") return only(n === 2 || (n === 3 && act === "find"), "material.regions");
      return only(n === 2 && (sub === "assign" || sub === "hide" || sub === "edit" || sub === "save" || sub === "delete"), "material");
    case "read":
      // a record read at once, read again, a reading cancelled (K3.15)
      return only(n === 1 || (n === 3 && (act === "again" || act === "cancel")), "read");
    case "source":
      return only(n === 2 && (sub === "retract" || sub === "restore"), "source");
    case "sources":
      // a source read (K3.15): the whole of it, a document of it made a task
      if (n === 2 && sub === "read") return undefined;
      if (n === 5 && act === "read" && fifth === "task") return undefined;
      if (sub === "read" || act === "read") return deny("sources.read");
      if (n === 2 && (sub === "confirm" || sub === "proposal" || sub === "split")) return undefined;
      return only(n === 3 && sub === "split" && act === "undo", "sources");
    case "waiting":
      if (n !== 2 || !sub) return deny("waiting");
      // a branch that grows (W-B-…) answered; a task's request marked sent, answered, returned to the agent, a finding of
      // its check set right or left (spec 157 K3.2); a send's question (W-S-…, W-D, W-N-…: K3.2, K3.5) — each with what it
      // would change read first (GET waiting/<id>/preview, /fix)
      if (/^W-B-/iu.test(sub)) return only(typeof body?.do === "string" && BRANCH_DO.has(body.do), "waiting.branch");
      return only(typeof body?.do === "string" && (ofSend(sub) ?? WAIT_DO).has(body.do), `waiting.${typeof body?.do === "string" && /^[a-z]{1,12}$/.test(body.do) ? body.do : "do"}`);
    case "group":
      return only(n === 2, "group");
    case "facts":
      return only(n === 2 && (sub === "confirm" || sub === "revert"), "facts");
    case "conflict":
      // kept as it is; the value a decision chose written into the fact (spec 196 §G.4: only that value, onto the fact as
      // the device showed it); deciding it goes by the gateway's own device/conflict/<X>
      return only(n === 2 && (sub === "keep" || sub === "apply"), "conflict.decide");
    case "history":
      if (n === 2 && (sub === "hide" || sub === "skip" || sub === "delete" || sub === "map" || sub === "first" || sub === "align" || sub === "place" || sub === "plan")) return undefined;
      if (n === 3 && sub === "align" && act === "undo") return undefined;
      // (planned only: nothing of the agent's starts by it — the kinds looked for are a setting)
      return deny(sub === "kinds" ? `history.${sub}` : "history");
    case "quality":
      return only(n === 2 && sub === "dismiss", "quality");
    case "browser":
      // the card of the step for the agent's browser hidden or shown again (spec 156 K3.3: kept by the research, so a
      // phone's hide holds on the computer too) — the step itself is set up on the computer
      return only(n === 2 && sub === "fix", "browser");
    case "places":
      // identified (K3.15: queued, free); looked up by the agent goes by device/agent (its link)
      if (n === 2 && (sub === "answer" || sub === "undo" || sub === "identify")) return undefined;
      return deny(sub === "run" ? `places.${sub}` : "places");
    case "directions":
      // a new line, its preview (spec 157, what the person decided): its tasks wait for a run
      if (n === 1 || (n === 2 && (sub === "order" || sub === "preview"))) return undefined;
      if (sub && /^G\d{1,9}$/iu.test(sub)) {
        if (n === 2) return undefined;
        if (n === 3 && act === "state") return undefined;
        if (n === 4 && act === "gather" && rest === "undo") return undefined;
      }
      // a suggestion of a new line closed or offered again (spec 183)
      return only(n === 3 && sub === "suggest", "directions");
    case "queue":
      // a task's turn, put aside, given up, brought back (spec 157 K1.4), or many at once (spec 180 K1, POST /queue) —
      // the bridge checks each as the terminal does
      return only(n === 1 || n === 2, "queue");
    case "houses":
      // the history of a house asked for, the person's word on it, a memory or files given it, its story asked for (spec
      // 157 K1.2, K1.3), its pictures asked to be taken in or looked for (spec 145 T14, T15 V4, as its story), a snapshot of
      // its street panorama by hand (T15), where houses stand and several houses at once (T18, as its story); the history of
      // the houses by itself on or off (POST houses) is a setting: the computer's; its history looked for further (T35,
      // as its history asked for); a contradiction read again (spec 208); its family found and checked, a resident linked to a person of the tree (T34);
      // the picture of a house chosen by hand, for the person's other devices (T38);
      // the sources of regions looked for (POST houses/regions, spec 209), their lists (POST houses/sources, spec 210) as a
      // setting: the computer's; which sources of a house are gone through too — a house asked for without it is anyone's
      if (n === 2 && sub === "request" && (body?.scope !== undefined || body?.what !== undefined)) return deny("houses.scope");
      if (n === 2 && (sub === "request" || sub === "confirm" || sub === "material" || sub === "story" || sub === "picture" || sub === "manual" || sub === "locate" || sub === "extend" || sub === "reread" || sub === "family" || sub === "resident" || sub === "portrait")) return undefined;
      return deny(n === 1 ? "houses.auto" : "houses");
    case "runs":
      // a run asked to stop, or to finish now (spec 157 K3.3: {finish: true})
      return only(n === 2 && sub === "stop", "runs");
    case "verify":
      // asked (its estimate with dry), asked for many, stopped (K3.15)
      return only(n === 1 || (n === 2 && (sub === "stop" || sub === "bulk")), "verify");
    case "settings":
      // only fewer runs at once: the bridge itself refuses more from any app (403 runs.raise, the person's terminal)
      if (n === 2 && sub === "runs") return undefined;
      // a question asked again (sort.confirm, run.confirm: ask) is anyone's; taken away only on the computer (spec 123 P2)
      if (n === 2 && (sub === "sort" || sub === "run")) return only(body?.confirm === "ask" && Object.keys(body).length === 1, `settings.${sub}`);
      // the second reader of the scans (spec 193): only turned off, what holds here ({"mode": "off"} and nothing else)
      if (n === 2 && sub === "second-reader") return only(body?.mode === "off" && Object.keys(body).length === 1, "settings.second-reader");
      // more questions in one reading (spec 212): only turned off ({"on": false} and nothing else)
      if (n === 2 && sub === "read-together") return only(body?.on === false && Object.keys(body).length === 1, "settings.read-together");
      // the default agent, model and effort (spec 181): the person's on the computer, as every setting
      // pictures for private use (spec 145 T15 V4, V7): the person's on the computer, as every setting
      // frames proposed when photos are sorted (spec 188 §9): the person's on the computer, as the intake's
      return deny(sub === "sort" ? "settings.sort" : sub === "agent" ? "settings.agent" : sub === "pictures" ? "settings.pictures" : sub === "regions" ? "settings.regions" : "settings");
    case "tasks":
      // the person's answer to a task set right or taken back while no session took it: as answering, anyone's (spec 185)
      if (n === 3 && act === "answer") return undefined;
      // an instruction given (it waits for a run), its changes undone (spec 173; spec 157, question 5)
      return only(n === 1 || (n === 3 && act === "undo"), "tasks");
    case "lists":
      // a list after the person's request, its description: a task that waits for a run (spec 190; spec 157, question 5)
      return only(n === 2 && sub === "task", "lists");
    case "books":
      // a file of the inbox set aside: which image it is, or into the trash (spec 157 K3.2); the rest a setting
      return only(n === 2 && sub === "aside", "books");
    case "offline":
      // one branch off the lines; the tree's own mode is a setting
      return only(n === 2, "offline");
    case "review":
      // kept, dropped, taken as proposed, undone: the state of tasks, as the queue (spec 194 V8, Q5); the run of the
      // agent over them only on the computer with the research
      if (n === 1) return undefined;
      if (n === 2 && sub === "undo") return undefined;
      return deny(sub === "stop" ? "review.stop" : "review.run");
    case "archives":
      // the way of an archive and the common one: stricter only, which the bridge judges (403 archives.raise {device});
      // what was signed taken back (spec 206 K1.3, P3) — never the request to sign, neither made nor called off
      return only(n === 2 && (sub === "route" || sub === "common" || sub === "revoke"), sub === "sign" ? "archives.sign" : "archives");
    case "handover":
      // a file being made called off, the agent's look at a result started and stopped (the gateway lets it start only
      // where the device may have the bridge's agent), a person to decide the results (spec 201 V4). That the agent
      // decides them is chosen on the computer alone; what the person does with a hand-over goes by the gateway's own
      // device/handover/<act>
      if (n === 4 && sub === "jobs" && rest === "cancel") return undefined;
      if (sub === "files" && SHA.test(act ?? "") && rest === "review" && (n === 4 || (n === 5 && fifth === "stop"))) return undefined;
      if (n === 2 && sub === "decide") return only(body?.decide === "human", "handover.decide");
      return deny(sub && /^[a-z][a-z-]{0,20}$/.test(sub) ? `handover.${sub}` : "handover");
    case "health":
    case "audit":
      // the AI checks asked or stopped, findings decided: only the computer with the research (spec 091 Q9)
      return deny(what === "health" ? (sub === "stop" ? "health.stop" : "health.run") : "audit.decide");
    default:
      // hypotheses, stories, experiments, intake, sourceTask, live, census, adopt, transfer, phone, and anything not known
      return deny(what);
  }
}
