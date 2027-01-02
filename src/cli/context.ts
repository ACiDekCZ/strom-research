// Per-invocation context: environment, settings, IO, and lazy access to the
// tree. Asking the user happens only here, and only on a terminal.

import { devicesOn } from "../core/devices.ts";
import { beatSession } from "../core/holds.ts";
import { writesAsPerson } from "../core/transcriptguard.ts";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { Writable } from "node:stream";
import { Settings, type Flags } from "../core/config.ts";
import { configDir, displayPath, expandHome, ISOLATED_HOME, type Env } from "../core/paths.ts";
import { backupsDir } from "../core/backup.ts";
import { insideProgram } from "../core/self.ts";
import { Cancelled, InputEnded, NeedsConsentError, NeedsInputError, StromError, UsageError } from "../core/errors.ts";
import { migrate } from "../core/migrate.ts";
import { Tree, VERSION, findTreeUpwards, isTreeDir, knownTreesIn } from "../core/tree.ts";
import { saidAgain, theirsView } from "../core/theirs.ts";
import { otherVersionsAtWork } from "../core/workers.ts";
import { SCHEMA_VERSION, type AnyRecord, type AppClient, type Task, type TreeConfig } from "../core/model.ts";
import { recordBeforeTask } from "../core/taskchanges.ts";
import { settledRecord } from "../core/validate.ts";
import { isInstruction } from "../core/instruction.ts";
import { takeBackOf } from "../core/takeback.ts";
import { canonicalize, readJsonIfExists } from "../core/json.ts";
import { foldText } from "../core/text.ts";
import { currentSession } from "../core/session.ts";
import { isAgent } from "../core/which.ts";
import { viaDevice, viaTaken } from "../core/devicevia.ts";
import { DevicePreview, fromDevice, markAsking } from "../core/deviceagent.ts";
import { updateChannel } from "../core/update.ts";
import { stateOf, treeAgentHere } from "../core/state.ts";
import { canShowDialog, systemDialog, WAIT_SECONDS, type ChoiceText, type DialogText } from "../core/dialog.ts";
import { UI, ui, type UIKey } from "./ui.ts";
import { WriteClock } from "../core/writeclock.ts";
import { DEFAULT_LIMIT } from "./format.ts";
import { crumbLine, line, optionLines, PLAIN, saidLines, shortLabel, type Option, type Style } from "./screen.ts";

export interface IO {
  stdout: (s: string) => void;
  stderr: (s: string) => void;
  /** Interactive terminal on both ends. */
  tty: boolean;
  /** Test hook: scripted answers instead of reading stdin. */
  answers?: string[];
  /** Text piped into strom (for `strom batch`); undefined on a terminal. */
  stdinText?: () => string;
  stdin?: NodeJS.ReadableStream;
  /** Test hook: the answer of the window of a consent (true yes, false no, undefined no window). */
  dialog?: (text: DialogText) => boolean | undefined;
  /** Test hook: the answer of a window with choices (the key chosen, null none — later, Esc, no answer —, undefined no window). */
  choice?: (text: ChoiceText) => string | null | undefined;
  /** How a person's terminal shows the menu (cli/screen.ts): colours, width; none — plain text, never wrapped. */
  style?: Style;
  /**
   * When strom's process started (ms since the epoch; the entry, cli.ts, gives it): a slow hook's whole time, Node's start
   * included (K059). None (strom run inside another process, a test): the command's own time alone.
   */
  processStartedAt?: number;
  /** Run from the guided menu, which goes to the family tree chosen or made in it (Context.follow). */
  menu?: boolean;
}

/** An option of ctx.choose: its label, and on the same line its state (value) and what it holds (extra). */
export interface Choice {
  key?: string;
  label: string;
  value?: string | undefined;
  extra?: string | undefined;
  /** The part of the way to the screen it opens (subMenu): else its label up to its first aside. */
  crumb?: string | undefined;
}

export interface ChooseOptions {
  /** "0" with this label added last: nothing changes. */
  back?: string;
  /** Said faintly after the back option ("nothing changes", "the rest waits"). */
  backExtra?: string;
  /** What Enter does in the prompt (else the suggested option's label up to its first aside). */
  enter?: string;
  /** At most two lines above the options: what happens, how many, free or paid. */
  summary?: string[];
  /** The longer text behind [?] Details: said on ? and the same question asked again. */
  details?: () => string;
  /** Under the options (more than the options can be done here). */
  footer?: string[];
  /** A screen of its own (a submenu): the way to it shown each time, not only when it changed. */
  screen?: boolean;
}

export interface KnownTree {
  name: string;
  root: string;
  lang: string;
}

export class Context {
  readonly env: Env;
  /** The folder the command works in — in the menu that of the family tree chosen in it (follow). */
  cwd: string;
  /** The folder strom was started in: what a relative path the person types means, whatever tree the menu went to. */
  readonly startedIn: string;
  readonly io: IO;
  readonly settings: Settings;
  readonly json: boolean;
  readonly yes: boolean;
  readonly treeFlag: string | undefined;
  readonly limit: number;
  readonly page: number;
  dryRun = false;
  /** The record IDs the command names (T…, N…, G…): which of an agent's sessions in several researches is its. */
  refs: string[] = [];
  /** The PATH this strom was given (before core/userpath.ts made it fuller): what the terminal it runs in knows. */
  givenPath: string | undefined;
  private opened: Tree | undefined;
  private worksOn: string | undefined;
  /**
   * The backup before another channel or an older version could not be made (cli/backups.ts): no research is brought
   * to this strom's schema meanwhile — reading one that needs it says why, as writing does.
   */
  backupFailed: StromError | undefined;
  /** Running the lines of strom batch: what they write is no reading the person typed (core/readers.ts handReading). */
  inBatch = false;
  /**
   * Only reading (strom error, spec 070 K1.5): a research of an older schema opened as it is, never migrated, and
   * every write of the tree a dry run's — nothing of the research changed.
   */
  readOnly = false;
  /** The language texts are said in, whatever the settings say (strom error's report: English). */
  langShown: string | undefined;
  /**
   * A link's way gone through for a device without doing anything (spec 094 K3.15, core/deviceagent.ts): the first
   * question it comes to says what the terminal would do (DevicePreview) — never asked, never waited for.
   */
  devicePreview = false;
  /**
   * The console window Windows opened for a link of the Strom app (strom link open, K074): it closes with strom — what
   * went wrong stays on the screen until Enter (cli/main.ts after an error, the link's own failures).
   */
  linkWindow = false;
  /** The device whose yes this terminal took instead of its question before the agent starts (spec 094 K3.15). */
  deviceYes: AppClient | undefined;
  /** That yes has answered its question: the next one is asked here. */
  deviceYesUsed = false;
  /**
   * What a writing command leaves for after its commit, once the tree's lock is let go (cli/main.ts): work that
   * writes nothing of data/ (the order kept beside the research) and would only keep the Strom app's writes waiting
   * (1216: strom session close held the research 48–79 s with its tidy, a frame drawn in the app waited for it).
   */
  readonly afterLock: (() => void)[] = [];
  /** Where the time of a writing command goes (strom sync --json `phases`, the bridge's line of a send). */
  readonly clock = new WriteClock();
  /** What a writing command keeps beside the research once its commit is made, the tree's lock still held (strom input save: what a write of the app's did, by its id). */
  readonly afterCommit: (() => void)[] = [];
  /** The way to the screen shown now (Strom › Settings › Maintenance): pushed by within(). */
  crumbs: string[] = [];
  /** The way last shown above a question: said again only when it changed (or a submenu draws its screen). */
  private crumbSaid: string | undefined;

  constructor(opts: {
    env: Env;
    cwd: string;
    io: IO;
    flags: Flags;
    json: boolean;
    yes: boolean;
    tree?: string | undefined;
    limit?: number | undefined;
    page?: number | undefined;
  }) {
    this.env = opts.env;
    this.cwd = opts.cwd;
    this.startedIn = opts.cwd;
    this.io = opts.io;
    this.settings = new Settings(opts.env, opts.flags);
    this.json = opts.json;
    this.yes = opts.yes;
    this.treeFlag = opts.tree;
    this.limit = opts.limit ?? DEFAULT_LIMIT;
    this.page = opts.page ?? 1;
  }

  /** A context from parsed command-line values (global options and settings flags). */
  static fromOptions(o: { env: Env; cwd: string; io: IO; json: boolean; values: Record<string, string | boolean | string[] | undefined> }): Context {
    const v = o.values;
    const str = (k: string) => (typeof v[k] === "string" ? (v[k] as string) : undefined);
    const positive = (k: string) => {
      const raw = str(k);
      if (raw === undefined) return undefined;
      const n = Number(raw);
      if (!Number.isInteger(n) || n < 1) throw new UsageError(`--${k} must be a positive number`, { code: "option.positive", params: { opt: `--${k}`, value: raw } });
      return n;
    };
    return new Context({
      env: o.env,
      cwd: o.cwd,
      io: o.io,
      flags: {
        home: str("home"),
        shared: str("shared"),
        trees: str("trees"),
        lang: str("lang"),
        agent: str("agent"),
        model: str("model"),
        budget: str("budget"),
        minutes: str("minutes"),
      },
      json: o.json,
      yes: Boolean(v.yes),
      tree: str("tree"),
      limit: positive("limit"),
      page: positive("page"),
    });
  }

  /** How the person's terminal shows the menu (colours, width): plain text off a terminal. */
  get style(): Style {
    return this.io.style ?? PLAIN;
  }

  /** What `act` shows is a step further on the way to it (`label`: the option chosen, up to its first aside). */
  async within<T>(label: string, act: () => Promise<T>, crumb?: string): Promise<T> {
    const before = this.crumbs.length;
    // the menu's own screen is Strom's (the first step from it starts the way)
    if (!before) this.crumbs.push("Strom");
    this.crumbs.push(crumb ?? shortLabel(label));
    try {
      return await act();
    } finally {
      this.crumbs.length = before;
      this.crumbSaid = undefined;
    }
  }

  /**
   * The way to the screen above a block a screen prints itself before its question (What waits' thing, a decision):
   * its line, said once for this way (each time with `again` — the screen drawn again after an act); none outside the menu.
   */
  wayHead(again = false): string[] {
    const way = this.crumbs.join(" › ");
    if (!this.crumbs.length || (!again && this.crumbSaid === way)) return [];
    this.crumbSaid = way;
    return [crumbLine(this.crumbs, this.style)];
  }

  /** Can we ask the user a question right now? */
  get interactive(): boolean {
    return (this.io.tty || this.io.answers !== undefined) && !this.yes && !this.json && this.env.STROM_NONINTERACTIVE !== "1";
  }

  async ask(question: string, suggested?: string): Promise<string> {
    if (this.devicePreview) throw new DevicePreview({ kind: "computer", why: "question" });
    // a terminal a device opened (spec 094 K3.15): its question marked as waiting at the computer while it waits
    const marked = fromDevice(this.env) && this.interactive && !isAgent(this.env) ? markAsking(this.askingRoot(), "question", this.env) : undefined;
    try {
      return await this.asked(suggested ? `${question} (Enter = ${suggested})` : question, suggested);
    } finally {
      marked?.();
    }
  }

  /** The research a question or a window waits in: the one opened, else the one this runs in. */
  private askingRoot(): string | undefined {
    return this.opened?.root ?? findTreeUpwards(this.cwd);
  }

  /** The prompt as it is said (what Enter does in it), the answer Enter gives. */
  private async asked(said: string, suggested?: string): Promise<string> {
    const prompt = `${said} `;
    let answer: string;
    if (this.io.answers) {
      this.io.stdout(prompt + "\n");
      answer = this.io.answers.shift() ?? "";
      if (answer === "\u0003") throw new Cancelled(); // Ctrl-C, as a test types it
    } else {
      const rl = readline.createInterface({ input: this.io.stdin ?? process.stdin, output: process.stdout });
      // the input ending before an answer (stdin closed, used up) settles the question too — never a question left
      // open; a moment later, so Ctrl-C at a terminal (it closes the line first) stays the person's Ctrl-C
      const ended = new Promise<never>((_, reject) => rl.once("close", () => setImmediate(() => reject(new InputEnded()))));
      ended.catch(() => undefined);
      try {
        answer = await Promise.race([rl.question(prompt), ended]);
      } catch (err) {
        // Ctrl-C at the question (Node: "Aborted with Ctrl+C", found on Mac as the menu's "that did not work")
        if ((err as { code?: string }).code === "ABORT_ERR") {
          process.stdout.write("\n");
          throw new Cancelled();
        }
        throw err;
      } finally {
        rl.close();
      }
    }
    answer = answer.trim();
    return answer === "" ? (suggested ?? "") : answer;
  }

  /**
   * A question that also ends by itself once `ready()` says so (looked at every `everyMs`): something the person waits
   * for in another window (Apple's installer of git) goes on without a key pressed. undefined: ready (at once too);
   * else the answer typed ("" for Enter). A test's answers used up: "0" — nobody waits on (never a loop).
   */
  async waitFor(prompt: string, ready: () => boolean, everyMs = 3000): Promise<string | undefined> {
    if (this.devicePreview) throw new DevicePreview({ kind: "computer", why: "question" });
    if (ready()) return undefined;
    if (this.io.answers) {
      this.io.stdout(`${prompt} \n`);
      const a = this.io.answers.shift();
      if (a === "\u0003") throw new Cancelled();
      if (ready()) return undefined;
      return a === undefined ? "0" : a.trim();
    }
    const rl = readline.createInterface({ input: this.io.stdin ?? process.stdin, output: process.stdout });
    let settled = false;
    return await new Promise<string | undefined>((resolve, reject) => {
      const done = (fn: () => void) => {
        if (settled) return;
        settled = true;
        clearInterval(timer);
        fn();
        rl.close();
      };
      const timer = setInterval(() => {
        if (!ready()) return;
        process.stdout.write("\n");
        done(() => resolve(undefined));
      }, everyMs);
      rl.question(`${prompt} `).then(
        (a) => done(() => resolve(a.trim())),
        (err: unknown) =>
          done(() => {
            // Ctrl-C at the question: the person's, as ask() says it
            if ((err as { code?: string }).code === "ABORT_ERR") {
              process.stdout.write("\n");
              reject(new Cancelled());
            } else reject(err);
          }),
      );
      // the input ended before an answer (stdin closed): nobody to ask — a moment later, so Ctrl-C stays the person's
      rl.once("close", () => setImmediate(() => done(() => reject(new InputEnded()))));
      // the terminal gone while asked (Linux: its window closed, read EIO, before the signal): ended the same, never a crash
      rl.on("error", () => done(() => reject(new InputEnded())));
    });
  }

  /** A question whose answer is not shown as it is typed (a password): kept as typed, spaces too. */
  async askSecret(question: string): Promise<string> {
    if (this.devicePreview) throw new DevicePreview({ kind: "computer", why: "question" });
    if (this.io.answers) {
      this.io.stdout(`${question} \n`);
      return this.io.answers.shift() ?? "";
    }
    let muted = false;
    const quiet = new Writable({
      write(chunk, encoding, done) {
        if (!muted) process.stdout.write(chunk, encoding);
        done();
      },
    });
    const rl = readline.createInterface({ input: this.io.stdin ?? process.stdin, output: quiet, terminal: true });
    try {
      const answer = rl.question(`${question} `);
      muted = true;
      return (await answer).replace(/[\r\n]+$/, "");
    } finally {
      rl.close();
      process.stdout.write("\n");
    }
  }

  /** The language of the person using strom: the tree's (research language), else theirs. */
  uiLang(): string {
    if (this.langShown) return this.langShown;
    let tree: TreeConfig | undefined;
    try {
      const root = this.locateTree();
      if (root) tree = readJsonIfExists<TreeConfig>(path.join(root, "strom.json"));
    } catch {
      // no tree to say
    }
    return this.settings.lang(tree).value;
  }

  /**
   * An archive here: the tree worked on is one (else, with none, the person's setting for new researches) — what is
   * shown then says nothing of an agent or AI (Milan's decision, 2026-10-03).
   */
  archiveHere(): boolean {
    try {
      const root = this.locateTree();
      if (root) return readJsonIfExists<TreeConfig>(path.join(root, "strom.json"))?.mode === "archive";
    } catch {
      // no tree to say
    }
    return this.settings.config.mode === "archive";
  }

  /**
   * Shown as an archive here: an archive, or the research worked on waiting for its agent (not on this computer) —
   * nothing offered that needs the agent (its working alone, the downloaders), the way to the agent offered instead.
   */
  actsAsArchive(): boolean {
    if (this.archiveHere()) return true;
    try {
      const root = this.locateTree();
      if (root) return !treeAgentHere(readJsonIfExists<TreeConfig>(path.join(root, "strom.json")), this.env);
    } catch {
      // no tree to say
    }
    return false;
  }

  /**
   * How help is shown here (Milan, 2026-10-23): an archive's help in an archive, and in a research waiting for its
   * agent too (nothing offered it would refuse) — never to an agent strom is run by, which always reads its whole
   * catalog where research is on (the agent there makes it research again).
   */
  helpShown(): { archive: boolean; waiting: boolean; beta: boolean; devices: boolean } {
    // the gateway of the devices of the home network on (devices.mode not off): the phone's help offers it
    return { ...this.helpPlace(), devices: devicesOn(this.env) };
  }

  private helpPlace(): { archive: boolean; waiting: boolean; beta: boolean } {
    // a strom on the beta channel shows that channel's options too (strom update --channel); the releases never
    const beta = updateChannel(this.env) === "beta";
    if (this.archiveHere()) return { archive: true, waiting: false, beta };
    if (isAgent(this.env)) return { archive: false, waiting: false, beta };
    try {
      const root = this.locateTree();
      const config = root ? readJsonIfExists<TreeConfig>(path.join(root, "strom.json")) : undefined;
      if (root && config && stateOf({ config, env: this.env, root }) === "waiting") return { archive: true, waiting: true, beta };
    } catch {
      // no tree to say
    }
    return { archive: false, waiting: false, beta };
  }

  /**
   * A consent is the user's. In their own terminal they gave it by running the
   * command. Anywhere else — an agent's session, the app — the person at the
   * screen is asked in a window of the system, which the agent can neither see
   * nor click. Without a window (no desktop, a run nobody watches) it fails:
   * the user runs the command themselves. `says` is the question in the
   * user's language — all the window shows, so it holds any warning too.
   * `window: false` for what needs the user's terminal (typing a password).
   * What opens the computer outward, costs or runs another's code asks their yes in the terminal too: requireHumanYes.
   */
  requireHuman(question: string, set: string, key: string, says?: string, opts: { window?: boolean } = {}): "terminal" | "window" {
    // a consent stays the person's at the computer: a device's preview of a link ends here (spec 094 K3.15)
    if (this.devicePreview) throw new DevicePreview({ kind: "computer", why: "question" });
    const agent = isAgent(this.env);
    if (this.interactive && !agent) return "terminal";
    // a window only where one can be shown (the test's own answer stands for one): else nothing said to wait in it
    if (this.env.STROM_NONINTERACTIVE !== "1" && opts.window !== false && (this.io.dialog || canShowDialog(this.env))) {
      const lang = this.uiLang();
      const text: DialogText = { title: ui(lang, "ui.dialog.title"), question: says ?? question, yes: ui(lang, "ui.dialog.yes"), no: ui(lang, "ui.dialog.no") };
      // said first where it runs: a window can be behind others, and the command waits for it without a word
      this.io.stderr(`${ui(lang, "ui.dialog.waiting", { minutes: String(WAIT_SECONDS / 60), question: text.question })}\n`);
      // waiting at the computer while the window is up (a device's glance says so, spec 094 K3.15)
      const marked = markAsking(this.askingRoot(), "consent", this.env);
      let answer: boolean | undefined;
      try {
        answer = this.io.dialog ? this.io.dialog(text) : systemDialog(text, this.env);
      } finally {
        marked();
      }
      if (answer === true) return "window";
      // said no: an agent reads the English and what not to do; a person (the app, a script) their language — nothing
      // changed and how to ask again (printError: ui.error.consent.refused), never the agent's English under it
      if (answer === false)
        throw new StromError(ui("en", "ui.error.consent.refused"), { hint: `the user said no to: ${question} — do not ask again unless they want to`, code: "consent.refused", params: { set } });
    }
    // a person (a script, no terminal) reads it in their language; an agent the English it goes by
    // a run nobody watches: nobody to say yes before it ends — a task for it, for the user to see, and on another way
    const run = this.env.STROM_NONINTERACTIVE === "1" && !!this.env.STROM_SESSION;
    const q = (t: string) => `"${t.replace(/["\\$`]/g, "")}"`;
    const task = run
      ? `nobody watches this run to say yes: add a task for it and go on another way — strom task add ${q(`The user's consent: ${set}`)} --level locate --where ${q(set)} --why ${q(question)} --done-when ${q(`the user ran ${set} in their own terminal`)}, then strom task wait <its T…> --on "<for the user, impersonal, in the research language: run ${set} in a terminal>"; never go round it`
      : undefined;
    throw new NeedsConsentError([{ key, kind: "consent", question: `${question}${agent ? " (an agent cannot answer this)" : ""}`, set }], agent ? undefined : says, task);
  }

  /**
   * The person's own yes in their terminal, for a consent that opens this computer outward, costs or runs another's
   * code: a terminal an agent opened round its markers says nothing by the command being run in it. Enter says no.
   * Asked only where requireHuman said "terminal" — `--yes`, `--json` or no terminal never come here (a window then,
   * or needs-input). `text` in the person's language: a question is asked as it is; anything else is said first and
   * `ask` (else "Allow?") asked after it.
   */
  async humanYes(text: string, ask?: string): Promise<boolean> {
    // one prompt: the menu runs its commands with their output hidden, a question never
    if (ask === undefined && /\?\s*$/u.test(text)) return this.confirm(text, false);
    return this.confirm(`${text}\n${ask ?? ui(this.uiLang(), "ui.consent.yesno")}`, false);
  }

  /**
   * requireHuman, and in the person's terminal their own yes too (humanYes): what opens this computer outward, costs
   * or runs another's code. undefined: they said no there — nothing to change. `terminal`/`ask`: what the terminal
   * says and asks, where it is not the window's `says`.
   */
  async requireHumanYes(question: string, set: string, key: string, says: string, opts: { window?: boolean; terminal?: string; ask?: string } = {}): Promise<"terminal" | "window" | undefined> {
    const how = this.requireHuman(question, set, key, says, opts);
    if (how === "window") return how;
    return (await this.humanYes(opts.terminal ?? says, opts.ask)) ? how : undefined;
  }

  /**
   * An agent strom did not start, working outside the research's folder and strom's shared one (a session in
   * another repository, where the agents' global rule lets it run strom without asking): what runs a connector's
   * code or starts paid work is asked in a window there — reading the research is not.
   */
  agentElsewhere(): boolean {
    if (!isAgent(this.env) || this.env.STROM_WORKER || this.env.STROM_SESSION) return false;
    if (findTreeUpwards(this.cwd)) return false;
    const shared = this.settings.shared()?.value;
    const inside = (dir: string, p: string) => {
      const rel = path.relative(dir, p);
      return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
    };
    const real = (p: string) => {
      try {
        return fs.realpathSync(p);
      } catch {
        return path.resolve(p);
      }
    };
    return !(shared && inside(real(shared), real(this.cwd)));
  }

  /** What an agent elsewhere (agentElsewhere) may do only with the person's yes, in a window: `says` in their language. */
  confirmElsewhere(question: string, set: string, key: string, says: string): void {
    if (this.agentElsewhere()) this.requireHuman(question, set, key, says);
  }

  /**
   * One of numbered options (1…n, or keys of their own like "0"); Enter takes
   * the suggested one. Asks again on anything else. `back` adds "0" with that
   * label: the person changes their mind, nothing changes — undefined, as when
   * a test ran out of answers. Drawn as cli/screen.ts says (spec 144): the way
   * to it, the question, `  [1]  Label   value  extra`, [0] last, the prompt
   * saying what Enter does; `details` adds [?] Details.
   */
  async choose(question: string, choices: Choice[], suggested: number, opts: ChooseOptions = {}): Promise<number | undefined> {
    if (this.devicePreview) throw new DevicePreview({ kind: "computer", why: "question" });
    const options: Choice[] = opts.back ? [...choices, { key: "0", label: opts.back, extra: opts.backExtra }] : choices;
    const keys = options.map((o, i) => o.key ?? String(i + 1));
    const lang = this.uiLang();
    const style = this.style;
    const said: string[] = [""];
    // the way here, when it is new above a question (a submenu: each time)
    const way = this.crumbs.join(" › ");
    let lines = question ? question.split("\n") : [];
    if (this.crumbs.length && (opts.screen || this.crumbSaid !== way)) {
      // a title that only says the last part again is the way's (its aside faint after it)
      const last = foldText(this.crumbs[this.crumbs.length - 1]!);
      const first = lines[0] ?? "";
      let aside: string | undefined;
      if (first && foldText(first).startsWith(last)) {
        aside = first.slice(this.crumbs[this.crumbs.length - 1]!.length).trim().replace(/^[:–—-]\s*/u, "") || undefined;
        lines = lines.slice(1);
        // what it asks stays the question under the way ("Archive – how to get the images?")
        if (aside && /[?？]$/u.test(aside)) {
          lines = [aside.charAt(0).toLocaleUpperCase() + aside.slice(1), ...lines];
          aside = undefined;
        }
      }
      said.push(crumbLine(this.crumbs, style, aside), "");
      this.crumbSaid = way;
    }
    // a command a sentence ends with on a line of its own (spec 144 K2)
    for (const [i, l] of lines.entries()) said.push(...saidLines(l, style, { role: i === 0 && !/^\s/u.test(l) ? "heading" : "text" }));
    for (const s of opts.summary ?? []) said.push(...saidLines(s, style, { indent: 2 }));
    // [?] Details before the back option
    const shownOptions: Option[] = options.map((o, i) => ({ key: keys[i]!, label: o.label, value: o.value, extra: o.extra }));
    if (opts.details) {
      const at = keys[keys.length - 1] === "0" ? shownOptions.length - 1 : shownOptions.length;
      shownOptions.splice(at, 0, { key: "?", label: ui(lang, "ui.details"), extra: undefined });
    }
    said.push(...optionLines(shownOptions, style));
    for (const f of opts.footer ?? []) said.push(line([{ text: `  ${f}`, role: "dim" }], style, 2));
    said.push("");
    this.io.stdout(said.join("\n") + "\n");
    const fallback = keys[suggested];
    const prompt = fallback !== undefined ? ui(lang, "ui.choose.enter", { key: fallback, label: opts.enter ?? shortLabel(options[suggested]!.label, 24, true) }) : ui(lang, "ui.choose");
    for (;;) {
      if (this.io.answers && this.io.answers.length === 0) return undefined;
      const a = (await this.choiceAnswer(prompt, fallback)).trim();
      if (a === "?" && opts.details && !keys.includes("?")) {
        // the longer text, then the same question again (its options stay above)
        this.io.stdout(`\n${saidLines(opts.details(), style, { indent: 2 }).join("\n")}\n\n`);
        continue;
      }
      const i = keys.indexOf(a);
      if (i >= 0) return i < choices.length ? i : undefined;
      // asked again in one line, the options stay above it; a command typed here is said where it goes
      const out = options[keys.indexOf("0")];
      const command = /^strom(\s|$)/iu.test(a);
      this.io.stdout(
        (command && out
          ? ui(lang, "ui.bad.command", { key: "0", label: out.label, command: a })
          : command
            ? ui(lang, "ui.bad.command.only", { command: a })
            : ui(lang, "ui.bad.choice", { keys: [...keys, ...(opts.details ? ["?"] : [])].map((k) => `[${k}]`).join(" ") })) + "\n",
      );
    }
  }

  /** The answer to a prompt that says what Enter does itself (choose): asked as ask() asks. */
  private async choiceAnswer(prompt: string, fallback: string | undefined): Promise<string> {
    if (this.devicePreview) throw new DevicePreview({ kind: "computer", why: "question" });
    const marked = fromDevice(this.env) && this.interactive && !isAgent(this.env) ? markAsking(this.askingRoot(), "question", this.env) : undefined;
    try {
      return await this.asked(prompt, fallback);
    } finally {
      marked?.();
    }
  }

  async confirm(question: string, suggested = true): Promise<boolean> {
    const lang = this.uiLang();
    const [yes, no] = [ui(lang, "ui.yes"), ui(lang, "ui.no")];
    const fallback = suggested ? yes : no;
    const a = (await this.choiceAnswer(`${question} (${yes}/${no}, Enter = ${fallback})`, fallback)).toLowerCase();
    return [yes, "y", "yes", "a", "ano", "j", "ja", "t", "tak", "o", "oui", "s", "si"].includes(a);
  }

  display(p: string): string {
    return displayPath(p, this.env);
  }

  resolvePath(p: string): string {
    return path.resolve(this.cwd, expandHome(p, this.env));
  }

  /** The Strom home; asks (TTY) or fails with needs-input. */
  async requireHome(): Promise<string> {
    const home = this.settings.home();
    if (home) return home.value;
    // the default inside strom's program folder (settings lying in node/): refused with --yes, never offered
    const suggested = this.homeSuggestion();
    if (this.yes) {
      this.refuseProgramFolder("home", this.settings.suggestedHome(), { asDefault: true });
      return this.saveHome(suggested);
    }
    if (!this.interactive)
      throw new NeedsInputError([
        {
          key: "home",
          kind: "config",
          question: "Where should Strom keep the research (trees and shared data)?",
          default: this.display(suggested),
          scopes: ["user"],
          set: `strom setup --home "${this.display(suggested)}" --yes`,
        },
      ]);
    const answer = await this.ask(ui(this.uiLang(), "ui.setup.home"), this.display(suggested));
    return this.saveHome(this.resolvePath(answer));
  }

  private saveHome(dir: string): string {
    this.refuseProgramFolder("home", dir);
    this.settings.config.home = dir;
    this.settings.save();
    return dir;
  }

  /**
   * What is the research's and the person's on this computer: the home, its backups, the folder of the trees, the
   * shared folder, every tree known, the settings — what strom update and strom uninstall never take away.
   */
  researchFolders(): string[] {
    const home = this.settings.home()?.value;
    return [
      ...(home ? [home, backupsDir(home)] : []),
      ...[this.settings.trees()?.value, this.settings.shared()?.value].filter((p): p is string => !!p),
      ...this.knownTrees().map((k) => k.root),
      configDir(this.env),
    ];
  }

  /**
   * A folder for the research (home, trees, shared) never inside strom's program folder: an update replaces what is
   * there and an uninstall takes it away (found 2026-10-07: a research inside app/ went with the next update, and the
   * backup made just before it). Refused with what to do; nothing is written.
   */
  refuseProgramFolder(key: "home" | "trees" | "shared", folder: string, opts: { suggested?: string; asDefault?: boolean } = {}): void {
    const program = insideProgram(folder, { settings: configDir(this.env) });
    if (!program) return;
    const home = this.homeSuggestion();
    const suggested = this.display(opts.suggested ?? (key === "shared" ? path.join(home, "shared") : home));
    // the folder strom would take by itself (none named, --yes): the way on is naming one
    throw new UsageError(`${this.display(folder)} is inside strom's program folder ${this.display(program)} — strom update replaces what is there and strom uninstall takes it away, the research with it; nothing was changed`, {
      hint: opts.asDefault ? `pass --home with a folder outside it: strom setup --home "${suggested}" --yes` : `a folder outside it, e.g. ${suggested}`,
      ...(opts.asDefault ? { hintCode: "folder.in-program.default" } : {}),
      code: "folder.in-program",
      params: { folder: this.display(folder), program: this.display(program), key, suggested },
    });
  }

  /**
   * The folder suggested for the research: the usual one (defaultHome) — unless it lies inside strom's program folder
   * (an isolated installation's settings in its node/ or app/: found on a Mac), then one beside that folder.
   */
  homeSuggestion(): string {
    const home = this.settings.suggestedHome();
    const program = insideProgram(home, { settings: configDir(this.env) });
    return program ? path.join(path.dirname(program), ISOLATED_HOME) : home;
  }

  treesDir(): string | undefined {
    return this.settings.trees()?.value;
  }

  /** All trees Strom knows about: folders in the trees dir plus remembered ones. */
  knownTrees(): KnownTree[] {
    return this.allTrees().map(({ name, root, lang }) => ({ name, root, lang }));
  }

  /** The trees known, with their ids — each seen kept in strom's memory (seenTrees) to say one gone from its folder. */
  private allTrees(): ReturnType<typeof knownTreesIn> {
    const all = knownTreesIn(this.treesDir(), this.settings.config.extraTrees ?? []);
    this.remember(all);
    return all;
  }

  /**
   * What was seen, kept: the trees here now, and those gone from their folders and found nowhere else (a tree found in
   * another folder is the same one moved: kept where it is now). Written only when it changed, only with strom set up.
   */
  private remember(all: ReturnType<typeof knownTreesIn>): void {
    if (this.readOnly || !this.settings.home()) return;
    const before = this.settings.config.seenTrees ?? [];
    const ids = new Set(all.map((k) => k.id).filter(Boolean));
    const gone = before.filter((s) => !isTreeDir(s.root) && !ids.has(s.id));
    const now = [...all.filter((k) => k.id).map((k) => ({ root: k.root, id: k.id, name: k.name })), ...gone];
    // the same trees in the same folders: nothing written (the order of their fields aside)
    if (JSON.stringify(canonicalize(now)) === JSON.stringify(canonicalize(before))) return;
    this.settings.config.seenTrees = now;
    try {
      this.settings.saveKey("seenTrees");
    } catch {
      // settings that cannot be written: said again next time
    }
  }

  /** The family trees seen here before and gone from their folders since (moved?), found in no other folder known. */
  missingTrees(): { name: string; root: string; id: string }[] {
    this.allTrees();
    return (this.settings.config.seenTrees ?? []).filter((s) => !isTreeDir(s.root));
  }

  /** The tree meant is gone from its folder: said, with the trees there are — none opened in its place. */
  private moved(gone: { name: string; root: string }): UsageError {
    const known = this.knownTrees();
    return new UsageError(`the family tree "${gone.name}" is no longer in ${gone.root} (moved?) — no other is opened in its place`, {
      hint: `its new folder: strom trees use "<folder>" · another family tree: strom trees use "<name>" · no longer wanted: strom trees forget "${gone.name}"`,
      code: "tree.moved",
      params: { name: gone.name, path: this.display(gone.root) },
      details: { candidates: known.map((k) => ({ label: `${k.name}  (${this.display(k.root)})`, root: k.root })) },
    });
  }

  /** Locate the tree: --tree > STROM_TREE > current folder upwards > `strom trees use` > the only known tree. */
  locateTree(): string | undefined {
    const ref = this.treeFlag ?? this.env.STROM_TREE;
    if (ref) {
      const asPath = this.resolvePath(ref);
      if (isTreeDir(asPath)) return asPath;
      const key = foldText(ref);
      const hits = this.knownTrees().filter((t) => foldText(t.name) === key || foldText(path.basename(t.root)) === key);
      if (hits.length === 1) return hits[0]!.root;
      if (hits.length > 1) throw new UsageError(`tree name "${ref}" is ambiguous`, { hint: "pass the folder path: --tree <dir>", code: "tree.ambiguous", params: { name: ref } });
      throw new UsageError(`no tree "${ref}"`, { hint: "strom trees", code: "tree.unknown", params: { name: ref } });
    }
    const up = findTreeUpwards(this.cwd);
    if (up) return up;
    const current = this.settings.config.currentTree;
    if (current && isTreeDir(current)) return current;
    const all = this.allTrees();
    // the tree worked on last gone from its folder: the same tree in another folder known (its id) is it; else said —
    // never another opened in its place (found in the audit: strom app opened the only tree left)
    if (current) {
      const seen = (this.settings.config.seenTrees ?? []).find((s) => path.resolve(s.root) === path.resolve(current));
      const same = seen ? all.filter((k) => k.id === seen.id) : [];
      if (same.length === 1) return same[0]!.root;
      throw this.moved({ name: seen?.name ?? path.basename(current), root: current });
    }
    // the only tree known, unless another seen here is gone from its folder: which one is meant is not certain then
    const missing = (this.settings.config.seenTrees ?? []).filter((s) => !isTreeDir(s.root));
    if (all.length === 1 && missing.length) throw this.moved(missing[0]!);
    if (all.length === 1) return all[0]!.root;
    return undefined;
  }

  /** The tree this strom was started for outright (--tree, STROM_TREE): it goes before any other choice. */
  get pinnedTree(): string | undefined {
    return this.treeFlag ?? (this.env.STROM_TREE || undefined);
  }

  /**
   * The menu goes on in the family tree chosen or made in it, and so does all it starts: from its folder, as if strom
   * was started there (the folder a person stands in goes before `strom trees use`: found by a user, a tree made in
   * the menu of another one's folder — the conversation opened in the other). False: started for a tree outright
   * (--tree, STROM_TREE), which stays.
   */
  follow(root: string): boolean {
    if (this.pinnedTree) return false;
    this.cwd = root;
    this.opened = undefined;
    return true;
  }

  /** The tree the menu went to gone from its folder (taken off, moved along with the research's folder): the one worked on now, else where strom was started. */
  followGone(): void {
    if (this.cwd === this.startedIn || isTreeDir(this.cwd)) return;
    const current = this.settings.config.currentTree;
    this.follow(current && isTreeDir(current) ? current : this.startedIn);
  }

  /** From now on this command reads the words of somebody else quoted (CommandDef.quotes); it writes nothing. */
  quoteTheirs(): void {
    this.opened = theirsView(this.tree(), isAgent(this.env) ? "en" : this.uiLang());
    this.quoted = true;
  }

  private quoted = false;

  /** The words of somebody else that a writing command or an error repeats, quoted (core/theirs.ts). */
  saidAgain(text: string, typed: readonly string[] = []): string {
    if (!this.opened || this.quoted) return text;
    try {
      return saidAgain(this.opened, text, typed, isAgent(this.env) ? "en" : this.uiLang());
    } catch {
      return text; // a research that cannot be read says why, never that this failed
    }
  }

  /** The research this command opened, if it did (where an error happened, said in its words). */
  openedRoot(): string | undefined {
    return this.opened?.root ?? this.worksOn;
  }

  /** The research a command works on without opening it here (strom app reads it by itself): noted with the command. */
  worksIn(root: string): void {
    this.worksOn = root;
  }

  tree(): Tree {
    if (this.opened) return this.opened;
    const root = this.locateTree();
    if (!root) {
      const known = this.knownTrees();
      if (known.length === 0) throw new StromError("no tree yet", { hint: 'create one: strom init "<tree name>"', code: "tree.none" });
      const names = known.map((t) => `"${t.name}"`).join(", ");
      throw new UsageError("which tree? there are several", { hint: `pass --tree <name>: ${names}`, code: "tree.which", params: { names } });
    }
    const opened = Tree.open(root, this.env);
    if (this.readOnly) {
      opened.dryRun = true;
      this.opened = opened;
      return opened;
    }
    if (this.backupFailed && (opened.config.schema ?? 1) < SCHEMA_VERSION) throw this.backupFailed;
    // An older strom still works here (a run, a conversation started before strom update): its data never brought to
    // a newer schema under it — the next command once its work ends does it (spec 037 K1.2).
    if ((opened.config.schema ?? 1) < SCHEMA_VERSION && otherVersionsAtWork(root, VERSION).length > 0)
      throw new StromError(`an older strom still works in "${opened.config.name}" (a run or a conversation); its data are brought to this version once that work ends`, {
        hint: "wait for the run or the conversation to end (strom status), then run the command again",
        code: "tree.migrate.busy",
        params: { name: opened.config.name },
      });
    this.opened = opened;
    // Data an older strom wrote under an older schema: brought forward first (a dry run too — it is not the command's change).
    // said in the person's language: each step by its own sentence (the commit keeps the English one)
    for (const step of migrate(this.opened)) {
      const to = /^schema (\d+)/.exec(step)?.[1];
      const key = `ui.migrated.${to}` as UIKey;
      this.io.stderr(`${ui(this.uiLang(), "ui.migrated", { step: key in UI ? ui(this.uiLang(), key) : step })}\n`);
    }
    this.opened.dryRun = this.dryRun;
    // A language passed from outside (--lang, STROM_LANG — e.g. by the Strom
    // app) applies to this invocation; the tree keeps its own.
    const lang = this.settings.lang(this.opened.config);
    if (lang.source === "flag" || lang.source === "env") this.opened.langOverride = lang.value;
    // Inside an open session every write is logged under the session's ID;
    // an agent writing outside a session is logged as "agent", never as the user.
    // What the bridge writes for the Strom app (STROM_FOR_APP) is the person's in the app: the user's.
    const session = this.env.STROM_FOR_APP === "1" ? undefined : currentSession(this.opened, this.env, this.refs);
    if (session) this.opened.actor = session.id;
    else if (isAgent(this.env) && this.env.STROM_FOR_APP !== "1") this.opened.actor = "agent";
    // a session of the person's instruction only adds to the research (spec 173 V6, core/addonly.ts)
    const working = session?.task ? this.opened.get<Task>(session.task) : undefined;
    if (working && working.type === "task" && isInstruction(working)) {
      const tree = this.opened;
      // what the person's answers to this task allow it to take back (strom task wait --take-back; D15b)
      const back = takeBackOf(working);
      this.opened.addOnly = {
        task: working.id,
        since: working.instruction!.at,
        ...(back.asked.size ? { asked: back.asked, allowed: back.allowed } : {}),
        original: (r) => {
          const was = recordBeforeTask(tree, working, r.type, r.id);
          try {
            return was === undefined ? undefined : settledRecord(JSON.parse(was) as AnyRecord);
          } catch {
            return undefined;
          }
        },
      };
    }
    // the person's write a device of the home network asked the gateway for (spec 094): the device named on each
    // operation (via), as a send of the app names its own — never an agent's
    const device = viaTaken(this.env) ? viaDevice(this.env) : undefined;
    if (device) this.opened.via = device;
    // every command in a session is its sign of life: its task stays held (core/holds.ts; at most once a minute)
    if (session && !this.dryRun) beatSession(root, session, this.env, { create: true });
    // the person writes: their own terminal, or the Strom app's bridge — only then is what is theirs changed (a
    // transcript they read or confirmed: core/transcriptguard.ts); an agent, known or not, never
    this.opened.personWrites = writesAsPerson(this.env, this.interactive);
    // where the person writes, named on each operation of theirs (a refused undo says it: spec 173, 1206 finding 3):
    // the Strom app's bridge, or their own terminal; a script, an agent or a session: not said
    if (this.opened.actor === "user" && !isAgent(this.env) && !this.env.STROM_SESSION) {
      if (this.env.STROM_FOR_APP === "1") this.opened.from = "app";
      else if (this.io.tty && this.env.STROM_NONINTERACTIVE !== "1") this.opened.from = "terminal";
    }
    return this.opened;
  }

  /** The tree if a command already opened it. */
  current(): Tree | undefined {
    return this.opened;
  }

  /** Use a tree created during this command (e.g. by `init`). */
  adopt(tree: Tree): void {
    tree.dryRun = this.dryRun;
    this.opened = tree;
  }

  hasTree(): boolean {
    try {
      return this.locateTree() !== undefined;
    } catch {
      return false;
    }
  }
}

/** (moved to core/devicevia.ts: the bridge names the device too) */
export { viaDevice } from "../core/devicevia.ts";
