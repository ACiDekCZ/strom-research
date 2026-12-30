// The question the Strom app asked for (strom-research://archive?…&do=sign&req=…, spec 206 V4): the person signs, in the
// research's own window, that the agent's browser does at one archive which keeps it for a person's hand what a task
// needs there — searches, opens pages, saves the image open (core/signed.ts) — at their own risk. THE ONE PLACE A PERSON SIGNS — shown only for a request that waits, only to a person at their own terminal
// (core/archivesign.ts mayAsk; never an agent, a script, --json, --yes, a device); to anybody else the window says what it
// says of any archive with nothing to decide. What the archive says stands whole, word for word, before what is let;
// Enter, Ctrl-C, the window closed: no. Nothing else in strom offers it, names it or leads to it (§9.2).

import type { Context } from "./context.ts";
import { ui, type UIKey } from "./ui.ts";
import { humanClock, humanDate, humanWhen } from "./human.ts";
import { secondsIn } from "./format.ts";
import { line, shown, type Span } from "./screen.ts";
import { translator } from "./menu-parts.ts";
import path from "node:path";
import { askNow, declineAsk, mayAsk, openAsk, requeuedAsk, writeSigned, type SignAsk, type SignStep } from "../core/archivesign.ts";
import { archivesView, type ViewItem } from "../core/archivesview.ts";
import { wokenLines } from "../core/archiveasks.ts";
import type { SaidMore } from "../core/knownterms.ts";
import { BROWSER_PACE } from "../core/net.ts";
import { signBasis } from "../core/signed.ts";
import { KeptChanged, keptOf, knownTerms, loadArchives, netsOf } from "../core/terms.ts";
import { stateOf } from "../core/state.ts";
import { Tree } from "../core/tree.ts";
import { syncTrees, treesHere, wakeAfterDecision } from "../commands/archives.ts";
import { agentsNow, followSignedAll } from "../core/signedwait.ts";

type T = ReturnType<typeof translator>;
type Basis = NonNullable<ReturnType<typeof signBasis>>;

/** How long what was typed before the question is thrown away. */
const DRAIN_MS = 300;
/** How often the request is looked at while the question stands (called off in the app: at most a second). */
const LOOK_MS = 400;

/** The question of the request `req` for the archive of `host`, in this window. True: signed. */
export async function signAsked(ctx: Context, lang: string, root: string, host: string, req: string): Promise<boolean> {
  const t = translator(lang);
  const say = (text: string) => void ctx.io.stdout(`${text}\n`);
  const tree = Tree.open(root, ctx.env);
  // nobody to sign here: nothing said of it, nothing written
  if (!ctx.interactive || ctx.devicePreview || !mayAsk(ctx.env) || stateOf(tree) !== "research") {
    say(t("ui.link.archive.none"));
    return false;
  }
  const a = askNow(ctx.env);
  if (!a || a.req !== req || a.host !== host || a.tree.toLowerCase() !== tree.config.id.toLowerCase() || a.state !== "waiting") {
    say(t("ui.sign.over"));
    return false;
  }
  const nets = netsOf(ctx.env, sharedNet(ctx));
  const now = () => standing(ctx, tree, a, nets);
  let on = now();
  if (!on) {
    declineAsk(ctx.env, req);
    say(t("ui.sign.changed", { host }));
    return false;
  }
  // the window closed, strom ended from outside, before an answer: no
  const closed = (code: number) => () => {
    try {
      declineAsk(ctx.env, req);
    } finally {
      process.exit(code);
    }
  };
  const signals = { SIGHUP: closed(129), SIGINT: closed(130), SIGTERM: closed(143) } as const;
  // however strom ends while the question stands (its terminal gone, an error nobody caught): no
  const unanswered = () => void declineAsk(ctx.env, req);
  for (const [s, f] of Object.entries(signals)) process.once(s, f);
  process.once("exit", unanswered);
  try {
    const shownAs = openAsk(ctx.env, req);
    if (shownAs !== "waiting") {
      say(t(endWords(shownAs)));
      return false;
    }
    for (const l of questionLines(ctx, t, lang, on.item, on.basis)) say(l);
    if (!(await drained(ctx))) return no(ctx, t, req);
    let answer: string | undefined;
    try {
      answer = await ctx.waitFor(t("ui.sign.ask"), () => stateOfAsk(ctx, req) !== "waiting", LOOK_MS);
    } catch {
      // Ctrl-C, the input ended: no
      return no(ctx, t, req);
    }
    if (answer === undefined) {
      say(t(endWords(stateOfAsk(ctx, req))));
      return false;
    }
    if (!isYes(lang, answer)) return no(ctx, t, req);
    // written by what holds now, looked at again when something else decided of the archive meanwhile
    let said: SignStep | undefined;
    for (let again = 0; ; again++) {
      const seen = keptOf(loadArchives(ctx.env), on.basis.hosts);
      const still = now();
      if (!still) {
        declineAsk(ctx.env, req);
        say(t("ui.sign.changed", { host }));
        return false;
      }
      on = still;
      try {
        said = writeSigned(ctx.env, { req, seen, hosts: on.basis.hosts, nets });
        break;
      } catch (e) {
        if (!(e instanceof KeptChanged)) throw e;
        if (again < 3) continue;
        declineAsk(ctx.env, req);
        say(t("ui.sign.changed", { host }));
        return false;
      }
    }
    if (said !== "signed") {
      say(t(said === undefined ? "ui.sign.unwritten" : endWords(said)));
      return false;
    }
  } finally {
    for (const [s, f] of Object.entries(signals)) process.off(s, f);
    process.off("exit", unanswered);
  }
  say("");
  say(t("ui.sign.signed", { when: humanWhen(new Date((humanClock.now ?? Date.now)()).toISOString(), lang), title: on.item.name }));
  // the agents' permissions of every research here, the tasks that waited for its images
  let n = 0;
  try {
    // what waited there for a person by hand is the agent's (core/signedwait.ts), then those that waited for the decision alone
    const taken = followSignedAll(ctx.env, treesHere(ctx), ctx.settings.shared()?.value, "take").map((r) => ({ root: r.root, name: r.name, woken: r.ids, inbox: [], kept: [] }));
    const woken = wakeAfterDecision(ctx, on.basis.hosts, "browser", (tree, t) => !!t.awaitsPermission && agentsNow(tree, t));
    syncTrees(ctx);
    n = [...taken, ...woken].reduce((sum, r) => sum + r.woken.length, 0);
    for (const l of wokenLines(lang, [...taken, ...woken], root)) say(l);
  } finally {
    // the app hears "signed" only now, its tasks where they are
    requeuedAsk(ctx.env, req, n);
  }
  return true;
}

const sharedNet = (ctx: Context): string | undefined => {
  const dir = ctx.settings.shared()?.value;
  return dir ? path.join(dir, "net") : undefined;
};

/** The request as it stands: a newer one in its place, it was called off. */
const stateOfAsk = (ctx: Context, req: string): SignStep => {
  const a = askNow(ctx.env);
  return a?.req === req ? a.state : "cancelled";
};

/** What the window says of a request that ended without its answer. */
const endWords = (s: SignStep | undefined): UIKey => (s === "cancelled" ? "ui.sign.cancelled" : s === "signed" || s === "declined" ? "ui.sign.elsewhere" : "ui.sign.over");

function no(ctx: Context, t: T, req: string): false {
  const s = declineAsk(ctx.env, req);
  ctx.io.stdout(`\n${t(s === "cancelled" ? "ui.sign.cancelled" : "ui.sign.declined")}\n`);
  return false;
}

/** The archive as it may be signed for now, by the words the app asked about; else undefined. */
function standing(ctx: Context, tree: Tree, a: SignAsk, nets: readonly string[]): { item: ViewItem; basis: Basis } | undefined {
  const shared = ctx.settings.shared()?.value;
  const row = archivesView({ env: ctx.env, tree, person: true, ...(shared ? { shared } : {}) }).rows.find((r) => r.item.key === a.key);
  if (!row?.item.signable || !row.hosts.includes(a.host)) return undefined;
  const basis = signBasis(knownTerms(ctx.env), a.host, nets);
  return basis && basis.basis.terms === a.terms ? { item: row.item, basis } : undefined;
}

/** Only the language's own yes, its letter or its word: anything else is no. */
function isYes(lang: string, answer: string): boolean {
  const a = answer.normalize("NFC").trim().toLowerCase();
  return a === ui(lang, "ui.sign.yes").toLowerCase() || a === ui(lang, "ui.sign.yes.word").toLowerCase();
}

/** Words of others on the terminal: no control characters, nothing that turns the direction of the text. */
const plainly = (s: string) => s.replace(/[\p{Cc}\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/gu, " ");

/** What the window shows before it asks: what the archive says, whole; what is let; what may come of it; how long. */
function questionLines(ctx: Context, t: T, lang: string, item: ViewItem, b: Basis): string[] {
  const refuses = item.reason.refuses ?? {};
  const words = (x: { quote: string; source: string; checked?: string }): string[] => [
    ...x.quote.split(/\r?\n/u).map((l, i, all) => `${i === 0 ? t("ui.sign.quote.open") : ""}${plainly(l)}${i === all.length - 1 ? t("ui.sign.quote.close") : ""}`),
    `${x.source}${x.checked ? `, ${t("ui.sign.checked", { date: humanDate(dayOf(x.checked), lang) })}` : ""}`,
  ];
  const from = (x: Pick<SaidMore, "kind" | "url">) => (x.kind === "robots" ? "robots.txt" : x.kind === "letter" ? t("ui.sign.letter") : x.url ? plainly(x.url) : t("ui.sign.terms"));
  const main = { quote: b.basis.quote, source: b.basis.source ? plainly(b.basis.source) : t(item.reason.kind === "letter" ? "ui.sign.letter" : "ui.sign.terms"), ...(b.basis.checked ? { checked: b.basis.checked } : {}) };
  const reason = item.reason;
  const more = [...(reason.quote && reason.kind !== "unknown" ? [{ kind: reason.kind, quote: reason.quote, ...(reason.checked ? { checked: reason.checked } : {}), ...(reason.url ? { url: reason.url } : {}) }] : []), ...(reason.more ?? [])]
    .filter((x) => x.quote !== main.quote)
    .map((x) => ({ quote: x.quote, source: from(x), ...(x.checked ? { checked: x.checked } : {}) }));
  const names = (refuses.ai ?? []).map(plainly);
  const wants = [
    refuses.ai ? (names.length ? t("ui.sign.no.ai", { title: item.name, names: names.join(", ") }) : t("ui.sign.no.ai.any", { title: item.name })) : undefined,
    refuses.slow ? t("ui.sign.no.slow") : undefined,
    refuses.all && !refuses.ai ? t("ui.sign.no.all") : undefined,
    refuses.selectedOnly ? t("ui.sign.no.selected") : undefined,
  ].filter((x) => x !== undefined);
  const pace = { seconds: secondsIn(lang, BROWSER_PACE.minIntervalMs), hour: BROWSER_PACE.perHour ?? 0, burst: BROWSER_PACE.burst ?? 0 };
  const rows: [string, string[]][] = [
    [t("ui.sign.archive"), [`${item.name} (${b.hosts.join(", ")})`]],
    [t("ui.sign.says"), [main, ...more].flatMap(words)],
    [t("ui.sign.no"), [...(wants.length ? wants : [t("ui.sign.no.terms")])]],
    [t("ui.sign.lets"), [t("ui.sign.lets.about", pace), t("ui.sign.lets.tasks")]],
    [t("ui.sign.risk"), [t("ui.sign.risk.about")]],
    [t("ui.sign.person"), [t("ui.sign.person.about"), t("ui.sign.person.files")]],
    [t("ui.sign.agent"), [t("ui.sign.agent.about")]],
    [t("ui.sign.holds"), [t("ui.sign.holds.about", { title: item.name })]],
  ];
  const wide = Math.max(...rows.map(([l]) => shown(l))) + 2;
  const out = ["", line([{ text: t("ui.sign.title"), role: "heading" }], ctx.style), ""];
  for (const [label, texts] of rows)
    texts.forEach((text, i) => {
      const spans: Span[] = [{ text: i === 0 ? label + " ".repeat(wide - shown(label)) : " ".repeat(wide), role: i === 0 ? "dim" : "text" }, { text, role: "text" }];
      out.push(line(spans, ctx.style, wide));
    });
  out.push("");
  return out;
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
/** "2026-11-04" as a date said with its year. */
const dayOf = (iso: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/u.exec(iso);
  return m && MONTHS[Number(m[2]) - 1] ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : iso;
};

/** What was typed before the question thrown away (a yes typed ahead is no answer to it); false: Ctrl-C among it. */
async function drained(ctx: Context): Promise<boolean> {
  const input = process.stdin;
  if (ctx.io.answers || ctx.io.stdin || !input.isTTY) return true;
  let stopped = false;
  const taken = (d: Buffer | string) => void (String(d).includes("\u0003") && (stopped = true));
  input.setRawMode(true);
  input.on("data", taken);
  input.resume();
  await new Promise((r) => setTimeout(r, DRAIN_MS));
  input.off("data", taken);
  input.pause();
  input.setRawMode(false);
  return !stopped;
}
