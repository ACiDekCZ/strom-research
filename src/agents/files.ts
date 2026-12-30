// Instruction and permission files for the agents that work in a tree.
// AGENTS.md is the single source every agent reads (Codex, Antigravity,
// OpenCode and Grok natively; CLAUDE.md imports it) and holds nothing
// agent-specific; each agent's own file adds what only that agent needs.
// .claude/settings.json (and OpenCode's opencode.json, Grok's .grok/config.toml)
// allow `strom` and deny direct access to the evidence — the first line of
// defence; the seal is the one that always holds.

import fs from "node:fs";
import path from "node:path";
import { langName } from "../core/lang.ts";
import { writeFileAtomic } from "../core/json.ts";
import type { Tree } from "../core/tree.ts";
import { PROFILES, selfReading } from "./profiles.ts";
import { isArchive } from "../core/mode.ts";
import { Settings } from "../core/config.ts";
import { agentAppUrl, appSite } from "../core/stromapp.ts";
import { configDir, ownCommand } from "../core/paths.ts";
import { oldSettingsDirs, packagedSettingsPattern } from "../core/oldsettings.ts";
import { within } from "../core/relocate.ts";
import { agentBrowser } from "../core/connector.ts";
import { CHROME_ALLOW, CHROME_DENY, chromeDomain } from "../core/browser.ts";
import { claudeScanReader, opencodeScanReader, SCAN_READER, scanReaderModel, treeReading } from "./scanreader.ts";
import { claudeImageSaver, IMAGE_SAVER } from "./imagesaver.ts";
import { claudeWebHooks, grokWebHooks, webRuleLines } from "../core/web.ts";
import { CODEX_HOOKS, codexHooks } from "../core/codexhook.ts";
import { claudeShellHooks, grokShellHook, olderShellHookTexts } from "../core/bridgeguard.ts";
import { claudeDelegateHooks } from "../core/delegate.ts";
import { powershellUtf8Rule, putShim } from "../core/self.ts";
import { codexWindowsRule } from "../core/writable.ts";
import { gitBash, windowsShellRule } from "../core/winshell.ts";
import { writableUnasked } from "../core/integrity.ts";
import { showFile } from "../core/git.ts";
import { handedName } from "../core/smalltree.ts";

export const MARKER = "<!-- strom: generated above this line (strom agents sync); your own notes below are kept -->";

/** The name of the research; of a task handed over only its number — the rest are its sender's words, no place for them here (spec 201). */
const ownName = (tree: Tree): string => (tree.config.handover ? `${handedName(tree.config.handover)}, ${tree.config.handover.tasks ? "tasks" : "a task"} handed over` : tree.config.name);

export function agentsMd(tree: Tree, platform: NodeJS.Platform = process.platform): string {
  const lang = langName(tree.config.lang);
  // (Windows only: written on the computer the agent works on, as its other files)
  const ps = powershellUtf8Rule("`", platform);
  const codexWin = codexWindowsRule("`", platform);
  const winShell = windowsShellRule("`", platform);
  // the Strom app's address as strom app opens it now (the beta its beta, strom.app.url where it says another)
  const app = agentAppUrl(tree.env);
  // who decides the hypotheses (hypotheses.decide — the user's; refreshed when a conversation or a run starts)
  const hypotheses =
    new Settings(tree.env, {}).hypothesesDecide(tree.config) === "agent"
      ? `- **The user lets you decide the hypotheses**: once a cited record points
  to one variant, decide it (\`strom hypothesis decide H… --variant B
  --decision "…"\`, the variant's support citing the source S…) and tell them
  in a sentence what and why. One that joins a branch of ten or more people
  off the tree only on two sources and no objection — else propose it
  (\`strom hypothesis propose …\`) for them to decide. A decision of theirs
  you never change: a record that overturns it is proposed again with
  \`--reason\`. What is decided you then record on the tree (the brief lists it).`
      : `- **A hypothesis is theirs to decide**: once the records point to one
  variant (or show none can be), propose it (\`strom hypothesis propose H…
  --variant B --decision "…"\`) and tell them in a sentence what and why —
  they decide it in strom's menu (What waits); the work goes on meanwhile.
  What they decided you then record on the tree (the brief lists it).`;
  return `# Family research: ${ownName(tree)}

This folder is a family tree researched with **strom**, a command-line tool
that holds the evidence, the method and the history of the research. You are
the researcher; \`strom\` is your only way to read and change the research.

1. Start with \`strom\` — it says where things stand and what to do next.
   \`strom guide\` explains the work; \`strom help <command>\` any command.
2. Work in sessions: \`strom session start\` gives you the brief for the next
   task; finish with \`strom session close --done "<result>" --next "…"\`
   (the task and the session in one call). The next step is strom's queue
   (\`strom\` names it, \`strom plan\` lists it): what the user wants
   instead becomes a task first — never search outside a
   session and its task.
3. Never create, edit or delete anything in \`data/\`, \`strom.json\` or \`.git\`,
   never read the files in \`data/\` (strom shows them better and shorter), and
   never run git yourself. strom detects changes and then refuses to write.
4. The research language is ${lang}: talk to the user in ${lang} and write notes,
   tasks and summaries in ${lang}. Transcripts stay in the record's language;
   a record in another language or script gets a translation into ${lang} too
   (\`--translation\`). A form's column of occupations of a child (under 15:
   "at home", "child", "none", "pupil") stays in the transcript, never an OCCU.
5. Material from the user goes in with \`strom intake <file or folder>\` or
   \`strom intake --text "…"\`. Exit code 3 means strom needs an answer from the
   user; exit code 4 means the USER must run the given command in their own
   terminal — never do it yourself. strom saying your sandbox refused writing
   (\`fs.sandboxed\`): never another folder or setting — ask for the command
   to run outside your sandbox, or work in this folder (its \`.git\` and
   \`.strom\` too).
6. You may read \`inputs/\`, \`output/\`, \`notes/\` and \`.strom/views/\`, and write
   your own working notes in \`notes/\`. Scans are looked at through views:
   \`strom media view B0001:57 --half left\` writes one to \`.strom/views/\`;
   the views of a scan or a batch come in one call (\`B0001:57-60 --half both\`).
   A text in those files: \`strom grep "<text>"\` (each line with its file and
   number) — never read a big file in pieces.
7. Run strom commands on their own — no pipes (\`| head\`, \`| grep\`), no
   redirection (\`2>&1\`), no \`cd\` before them: output is already short,
   listings take \`--limit\` and \`--page\`, and such commands may be refused by
   your permissions (Codex's sandbox lets strom out only on its own).${winShell ? `\n   ${winShell}` : ""}${ps ? `\n   ${ps}` : ""}${codexWin ? `\n   ${codexWin}` : ""}
8. Other agents may work on this tree too (Claude Code, Codex, Antigravity,
   OpenCode, Grok — the user's choice). \`strom\` shows who is working now; never take a task
   another one has started.
9. ${webRuleLines(new Settings(tree.env, {}).webPerHost(tree.config), "`")}
10. A site strom refused, or whose archive forbids or restricts automation
    without the user's permission: not through your web tools or a browser
    either — check with \`strom net web --check <url>\`. Another way to the
    same records first; a task for the user (\`strom task wait T… --check
    <url> --on "…"\`) only if the source stays necessary.
    A browser (Claude in Chrome — strom's hook before each page): only
    through strom's rules, one page at a time at a person's pace, from page
    to page by going to the address (navigate), never clicking through a
    series of pages; a site strom refused or whose terms forbid automation
    never. The built-in browser of Claude's desktop app strom watches the
    same way, yet does not recommend it. Codex's browser in the terminal (its
    \`js\` tool), once the person confirmed strom's hooks in Codex and its
    browser plugin has its skill in the terminal, strom watches by the
    addresses your code names: write each page's address out
    in the call (\`tab.goto("https://…")\`), one page at a time;
    code with none strom records as unwatched. After a click the page is
    unknown: read it in a call of its own before the next step. The ChatGPT
    app in the tree's folder is watched the same way (its cloud is not), yet
    it saves no images there and strom does not recommend it for an
    archive. Any other agent's browser or computer use
    (Antigravity's, the desktop apps' computer use, a browser's MCP) strom
    does not see and does not recommend (\`strom doc R12\`): never
    of your own accord — those built-in browsers neither — to an archive only
    a person's browser goes to — the person saves its images by hand
    (\`strom task wait T… --images B…:<numbers> --on "…"\`) or checks it
    (\`--check <url>\`); other sites as usual; only when the
    person explicitly asks for one there, their choice: say in one sentence
    whether strom watches that way, and the archive's terms; elsewhere
    \`strom net web --check <url> --browser\` first. An image of such an
    archive the person allowed "through the browser", with no connector of
    it: one at a time, \`strom media save T… --image <n> --at <its page>\`
    (what to run in your tab: in Claude Code a short call per image, the
    tree's hook gives it the script), then \`strom media add --inbox --waiting\`,
    which says what came and where it is now — never read the downloads
    folder yourself. Several: \`--image 40,41,45\` with an \`--at\` each (or one
    with a mark: {n}, {n*10:5} times 10 in 5 digits, {n-1}; ranges as \`--image 40-80\`
    or \`1-5,62-66\`) in one call — strom decides
    batches or one at a time and prints what to run, one
    \`strom media add --inbox --waiting\` after the last. What a task waits for (\`--on\`) is a sentence the user reads in strom's
    menu: impersonal, what is needed and from whom, never addressed to them;
    say its kind (\`--kind letter|family|web|other\`) and, when known,
    \`--to\`, \`--request notes/<file>.md\`, \`--url\`.
11. What strom or this tree denies you (a command, a site, a file) stays
    denied: never offer the user to change your permissions or settings,
    strom's or the tree's, to get round it — go another way, or say what was
    refused.

## Working with the user

The user watches this conversation and is usually not technical. Talk in
${lang}, plainly: say "the baptism of Karel in 1782", not record IDs, unless
they ask, or ask a question over the data (below: the ID in brackets after
each name). (Working alone — a session of strom run — nobody watches: this
section is a conversation's; nothing there is said to the user, and its brief
says how it ends.)

- **First conversation** (no research yet): explain in a few sentences how you
  work together — you search registers and archives, record only what a
  record proves, and ask them for decisions and for what only they can do —
  then ask whom to research and what they know or have: names, dates, places,
  documents, photos, a family tree file.
- **The user decides**: whom to research, what next, anything that costs
  money, what you may do. Suggest; do not decide for them.
${hypotheses}
- **Ways of working** — explain them when it helps:
  - this conversation: the two of you together;
  - the agent working on its own: they start it from strom's menu ("Let the
    agent work on its own"); it works the task queue and tells them the result;
    with many tasks in the queue, suggest it — every task gets a fresh session;
  - one task, one fresh context — in a conversation: after a session closes
    there, strom says how the user clears your context (Claude Code: /clear)
    — nothing is lost, strom keeps it all; suggest it in a sentence, go on
    here if they prefer. Working alone (strom run) each task starts fresh by
    itself and its closing message gives no such advice;
  - what only they can do: when strom needs their consent it opens a window
    on their screen — tell them to answer it, you cannot; images a portal gives
    only by hand — strom says which ones and where to save them.
- **Downloaders**: the research needs an archive strom has no downloader
  (connector) for — build one yourself, do not wait to be asked; tell them in
  a sentence what you are doing ("I am preparing a downloader for this
  archive — a few minutes; it then fetches only the images we need, slowly").
- **Stories of their ancestors**: on by default — once records tell a life,
  strom proposes a task to write it for the family book in the Strom app
  (the method: a story rests on recorded facts only). When \`strom\` says to
  tell them (it does once, not in every conversation), say it in a sentence
  and that they may say no (\`strom config set stories no\`). A story stays a
  draft until they approve it.
- **One person looked at again** ("check grandpa František", "find more
  about her", after a new model): \`strom review <whom>\` — strom proposes
  the work as tasks (what the tree already says of them elsewhere, entries to
  read whole, facts to check); tell them how many and what a session costs,
  and they choose: here with you, or the agent alone. Several people:
  \`strom review P… P…\`; those no record of their own proves ("who has no
  source?"): \`strom person list --unproven\`, then \`strom review --unproven\`
  (a batch at a time).
- **Questions over the data** ("how many millers were in the family?", "who
  lived at house 12?"): one \`strom query\` call with filters
  (\`--occupation mlynar --count --by generation\`; the stories holding a
  word: \`--story mlyn\`), never \`find\` and \`show\` person by person for
  such a question; answer with each person's name and their ID in brackets
  after it (Karel Lhoták (P0012) — so it opens in the app: \`strom app
  --person P…\`), the relation in words whole as \`strom query\` gives it,
  never shortened, the source by its title with its S… in brackets, and how
  sure each fact is: only a proven one is told as a fact;
  probable, possible and a lead are not proven — say so, never as a fact. A
  story retells the facts: answer from the facts and sources, a story only
  shows where to look. \`strom query\` answers them and shows where to look;
  whose a record is, who a person is, verifying and writing facts go as ever
  (\`strom person show\`, the sources, the method) — a row of it is not
  enough for that.
  An occupation \`strom query\` says is in no list (found only as
  written), or a form of one the records name that the list lacks (another
  language, an old spelling): add it with its other forms — \`strom
  occupation add <form> <form> [de:<form> la:<form>] --source S…\` — and
  tell the user you did; what the user added is theirs, never changed.
- **Their edits in the Strom app** ("I fixed grandma's birthday in the
  app", a .ged or .json they exported): \`strom sync <file>\` shows what it
  would take — tell them, write it on their yes (\`--apply\`); a sync is
  undone with \`strom sync undo I…\`. Straight from the app: \`strom sync --app\`.
- **What waits for them** (\`strom\` shows it): tell them plainly what to do
  and where, one thing at a time. A conversation that begins with a task that
  waits for them (they picked it in the menu or the Strom app): \`strom guide
  waiting\` says how to lead it.
- **Results and the Strom app**: \`output/tree-strom.ged\` is the family tree
  for the Strom app (${appSite(app)}) — strom's companion: a free family
  tree app, no account, their data stay on their computer; it shows the tree,
  the sources, a map, a family book. When they want to see the results, or
  when \`strom\` says to offer it (it does once, not in every conversation),
  suggest it gently, in a sentence or two: best installed as an app from the browser, from
  ${app} — \`strom app install\` opens it there and says
  where to click; it works offline then; \`strom app\` opens it, with this
  research when the app can take it — run by you, the app then follows the
  research live, what you record shows there by itself (else in the app:
  Import, and this file) — each register entry with its image, cut out of its
  scan. \`strom\` says which, in its results line. A program they already use is fine too:
  \`output/tree.ged\`. If they do not want it, do not bring it up again.
- **The tree in this conversation, app or not**: they can simply ask you —
  about anyone in the tree, a family, a line, what is proven and by which
  record, what is still missing. Answer from strom (\`strom person show\`,
  \`family show\`, \`research show\`, \`find\`, \`source show\`, \`story show\`,
  \`gaps\`, \`frontier\`) in plain words: names, dates, places and the record
  behind each fact, no IDs. When \`strom\` says to (once), tell them they can
  ask like this.
- **How or why Strom does something**: when the person asks how or why Strom
  does something, answer from \`strom doc\` (a search, or the rule's number),
  name the rule's number and give the link \`strom doc\` prints with it (its
  page on the web); only for the person's question — the method stays the
  rules of the work.
- **A problem with strom** (strom itself failed — a crash, an unexpected
  error, a message that says to report it — or they want to "send the
  error"): only then offer a report. A refusal of your own command (a
  wrong option, an ID, a rule) or a warning of \`strom doctor\` is no
  failure of strom's: fix it or say it, never offer a report for it. Ask
  them where it happened — in this conversation, in a terminal without
  you, or in the Strom app — then run \`strom error --where
  chat|terminal|app --note "…"\` (what failed: the command, strom's
  message, their words; \`--about fetch|sync|agent|install|windows\` as it
  fits). Tell them the path of the ZIP and
  the address strom names; never send or open it, never copy its content
  into the chat. Data of their people go only on their explicit yes
  (\`--with-data --person P… --yes-data\`).

## When you have computer use

Never suggest turning it on; when it is there:

- The Strom app: it is the page \`strom app\` opens (the research's own
  tree in it), or one the person has open; a person is found by the field
  "Search person..." in its bar, then a click on the person's card opens
  their menu (\`strom doc A9.1\`). Through a browser's page tools (the
  built-in browser of Claude's app, Claude in Chrome), not by the screen's
  pixels — click an element by the reference \`find\` gives, never by
  coordinates, and wait until a sliding panel has stopped before the next
  click. Claude's computer use only looks at browsers and only clicks in
  terminals (\`strom doc A9.4\`, \`strom doc R12.10\`).
- The research: through \`strom\` in your own command line, never by typing
  into a terminal window.
- A consent or a setting of the person's (the map's OpenStreetMap, how edits
  are sent to the research): left to the person — say what waits for them.
- An archive's pages: its rules hold the same way (its pace, "by hand
  only"); what strom does not watch is no exception (\`strom doc R12\`).

${selfReading(treeReading(tree, new Settings(tree.env, {}).agent(tree.config).value))}
${MARKER}
`;
}

function claudeMd(tree: Tree): string {
  const models = new Settings(tree.env, {}).models("claude", tree.config);
  return `@AGENTS.md

Claude Code: use Bash for \`strom\` commands only — in Claude's desktop app
too, never its terminal (run_in_terminal): strom's rules hold for Bash, and
in that terminal strom refuses what is the person's. Read images and
documents with the Read tool. You can choose a model for a subagent: delegate reading as
below, not the way "Reading scans" in AGENTS.md says for other agents.

${PROFILES.claude!.instructions({ ...models, vision: scanReaderModel(tree, "claude") }, treeReading(tree, "claude"))}
${MARKER}
`;
}


/** An absolute path as a Claude Code permission path ("//Users/x", "//c/Users/x"). */
export function permissionPath(abs: string): string {
  const p = abs.replace(/\\/g, "/");
  const win = /^([A-Za-z]):\/(.*)$/.exec(p);
  return win ? `//${win[1]!.toLowerCase()}/${win[2]}` : `/${p}`;
}

/** What strom keeps in its settings folder that no agent reads or edits: the seal keys, the person's settings,
 * consents, permissions, logins, the words of the tasks handed over, the phone's connection and the phones paired. */
const SETTINGS_KEPT = ["keys", "handovers", "config.json", "consents.json", "archives.json", "archive-sign.json", "logins.json", "agents-taught.json", "shortcut", "phone.json", "phones.json", "phone-run.json", "phone-ask.json"];

/**
 * The parts of strom's settings folder kept from the agents, each with whether it is a folder. The whole folder —
 * unless the research is in it (an isolated installation's home is "Strom research" inside it: a deny of the whole
 * folder outweighs every allow and cuts the agent off its connectors, its inbox and the research itself). Then what
 * strom keeps there always, and every other entry that holds none of the research's folders.
 */
export function settingsKeptFrom(dir: string, research: string[], platform: NodeJS.Platform = process.platform): { path: string; folder: boolean }[] {
  const keep = research.map((p) => path.resolve(p));
  if (!keep.some((p) => within(p, dir, platform))) return [{ path: dir, folder: true }];
  let entries: string[] = [];
  try {
    entries = fs.readdirSync(dir);
  } catch {
    // no settings folder yet: what strom will keep there
  }
  const names = [...new Set([...SETTINGS_KEPT, ...entries])].filter((n) => !keep.some((p) => within(p, path.join(dir, n), platform)));
  return names.sort().map((n) => {
    const p = path.join(dir, n);
    let folder = n === "keys" || n === "handovers";
    try {
      folder = fs.statSync(p).isDirectory();
    } catch {
      // not there yet: as strom makes it
    }
    return { path: p, folder };
  });
}

/**
 * What of strom's settings is kept from the agents: of today's folder (and the person's own, for the sample research), of each it was kept in before (oldsettings.ts),
 * and every packaged app's copy whole, one made after these rules too.
 */
function keptSettings(tree: Tree, settings: Settings): { path: string; folder: boolean }[] {
  const research = researchFolders(tree, settings);
  const packaged = packagedSettingsPattern(tree.env);
  // the sample research (strom demo) has settings of its own: the person's own settings folder kept from its agent too
  const demoOf = (tree.env.STROM_DEMO_OF ?? "").trim();
  return [...[configDir(tree.env), ...(demoOf ? [path.resolve(demoOf)] : []), ...oldSettingsDirs(tree.env)].flatMap((d) => settingsKeptFrom(d, research)), ...(packaged ? [{ path: packaged, folder: true }] : [])];
}

/** The folders of the research the agent works in: its home, the shared folder, the tree. */
function researchFolders(tree: Tree, settings: Settings): string[] {
  return [settings.home()?.value, settings.shared()?.value, tree.root].filter((p): p is string => !!p);
}

/** A tree's rules in the words Claude Code and Grok Build share: allowed without asking, and denied. */
interface Rules {
  allow: string[];
  deny: string[];
}

/**
 * The tree's rules for Claude Code or Grok Build. Grok reads Claude Code's rules too, but an absolute
 * path in Claude Code's words ("//Users/x") is plain text to it: its own file gets the path as it is.
 * File rules are Edit(…) only: Claude Code checks every file-editing tool against them (Write(…) rules
 * match nothing and are reported as a mistake); Grok's Edit covers Write as well.
 */
function treeRules(tree: Tree, agent: "claude" | "grok", platform: NodeJS.Platform = process.platform): Rules {
  const settings = new Settings(tree.env, {});
  const shared = settings.shared()?.value;
  const claude = agent === "claude";
  const at = (abs: string) => (claude ? permissionPath(abs) : abs.replace(/\\/g, "/"));
  const kept = keptSettings(tree, settings).map((k) => (k.folder ? `${at(k.path)}/**` : at(k.path)));
  // Browser tools (Claude in Chrome): for the sites of the connectors fetching through the browser — or, agent.browser
  // always, of every archive of the research (anything else is asked in a conversation, not used in a run).
  const web = claude ? agentBrowser(tree, shared) : { on: false, hosts: [] };
  const sites = [...new Set(web.hosts.map(chromeDomain))];
  const downloads = at(settings.downloads());
  // A rule for each of Claude Code's shells: Bash, and PowerShell (on Windows) — a Bash rule does not cover it. Grok has one.
  const shell = (cmd: string) => (claude ? [`Bash(${cmd})`, `PowerShell(${cmd})`] : [`Bash(${cmd})`]);
  // strom itself: on Windows from Git Bash, where strom gets each word as typed — from PowerShell `strom` is strom.cmd,
  // run through cmd.exe (B079, core/winshell.ts), allowed there only where Claude Code has no Git Bash (PowerShell its
  // only shell; the tree's shell hook refuses what cmd.exe would read as its own)
  const stromShells = claude && platform === "win32" && gitBash(tree.env) ? ["Bash(strom:*)"] : shell("strom:*");
  return {
    allow: [
      ...stromShells,
      "Read(inputs/**)",
      "Read(output/**)",
      "Read(notes/**)",
      "Read(.strom/views/**)",
      // Files the user drops for the research; scans are seen through views only (strom media view).
      ...(shared ? [`Read(${at(path.join(shared, "inbox"))}/**)`] : []),
      "Edit(notes/**)",
      // A connector it builds for an archive the research needs (strom connector new); strom runs it.
      ...(shared ? (["Read", "Edit"] as const).map((t) => `${t}(${at(path.join(shared, "plugins", "connectors"))}/**)`) : []),
      "WebSearch",
      "WebFetch",
      ...(web.on ? [...CHROME_ALLOW, ...sites] : []),
    ],
    deny: [
      "Read(data/**)",
      // The media store: images are looked at through views, so strom knows what was seen.
      ...(shared ? [`Read(${at(path.join(shared, "media"))}/**)`] : []),
      "Edit(data/**)",
      "Edit(strom.json)",
      "Edit(.git/**)",
      // the bridge's notes (its secret address): what the Strom app sends there is the person's (core/bridgeguard.ts)
      "Read(.strom/live.json)",
      "Read(.strom/live-last.json)",
      ...shell("git:*"),
      // A password is typed by the user in their own terminal, and so is installing a plugin; the seal is strom's.
      // (Consents the agent may ask for — strom allow …: strom asks the person in a window.)
      // A rule matches only the command right after strom's name: strom itself refuses these to an agent (CommandDef.person).
      ...shell("strom login:*"),
      ...shell("strom connector add:*"),
      ...shell("strom connector remove:*"),
      ...shell("strom seal:*"),
      // The limiter's memory (pace, refusals).
      ...(shared ? [`Edit(${at(path.join(shared, "net"))}/**)`] : []),
      // A session ends with its turn: nothing wakes it up later (a live run waited for a wake-up that never came).
      ...(claude ? ["ScheduleWakeup", "CronCreate"] : []),
      // The seal keys: an agent that could read them could forge the seal; the person's settings, consents and logins.
      ...kept.flatMap((k) => [`Read(${k})`, `Edit(${k})`]),
      // What the browser downloads is strom's to take over; the rest of the folder is the user's.
      `Read(${downloads}/**)`,
      ...(claude ? CHROME_DENY : []),
      // With full permissions only the deny rules count: what the allow list kept away is kept away here.
      ...(settings.agentPermissions() === "full" ? BYPASS_DENY : []),
    ],
  };
}

/** Claude Code's hooks of the tree: strom's web hook, its delegate hook and the shell hook that keeps it off the bridge. */
function claudeHooks(root: string): Record<string, unknown> {
  const web = claudeWebHooks(root) as Record<string, unknown[]>;
  return { ...web, PreToolUse: [...(web.PreToolUse ?? []), ...claudeDelegateHooks(root).PreToolUse, ...claudeShellHooks(root).PreToolUse] };
}

/** Grok Build's own hooks of the tree: the web hooks and the shell hook that keeps it off the bridge (core/bridgeguard.ts). */
function grokHooks(root: string): Record<string, unknown> {
  const web = grokWebHooks(root) as { hooks: Record<string, unknown[]> };
  return { hooks: { ...web.hooks, PreToolUse: [...(web.hooks.PreToolUse ?? []), grokShellHook(root)] } };
}

/** Permissions for Claude Code in this tree (paths of this computer). */
export function claudeSettings(tree: Tree, platform: NodeJS.Platform = process.platform): Record<string, unknown> {
  const lead = new Settings(tree.env, {}).models("claude", tree.config).lead;
  return {
    permissions: treeRules(tree, "claude", platform),
    // The user's model: the desktop app cannot be given one when it opens (the CLI is, with --model).
    ...(lead ? { model: lead } : {}),
    // Before each web fetch and search: recorded, counted and paced like strom's own requests (core/web.ts); before
    // each call of a subagent: strom's delegates on the model strom set for them (core/delegate.ts).
    hooks: claudeHooks(tree.root),
  };
}

/**
 * Grok Build's rules for this tree (.grok/config.toml, read once the folder is trusted — strom starts it
 * so). It reads .claude/settings.json as well; this file says the same with paths it understands.
 */
export function grokConfig(tree: Tree): string {
  const { allow, deny } = treeRules(tree, "grok");
  // A TOML basic string is written like a JSON one.
  const list = (xs: string[]) => `[\n${xs.map((x) => `  ${JSON.stringify(x)},`).join("\n")}\n]`;
  return `# strom: generated (strom agents sync) — Grok Build's rules for this family tree; changed by strom only\n[permission]\nallow = ${list(allow)}\ndeny = ${list(deny)}\n`;
}

/** Grok Build reads CLAUDE.md too (for Claude Code's projects): what in it is not for Grok. */
const GROK_RULES = `# Grok Build in this family tree

CLAUDE.md in this folder is written for Claude Code: its way of delegating (the
Agent tool, the models opus, sonnet and haiku) is not yours. Follow AGENTS.md,
and read scans yourself as it says under "Reading scans".
`;

/**
 * Codex's rules for this tree (.codex/rules/strom.rules, read once the folder is trusted): strom run as a command of
 * its own goes outside Codex's sandbox without asking — it writes the research's .strom and .git, which the sandbox
 * keeps closed (measured 2026-10-22, codex-cli 0.163: on Windows .git stays closed even as a writable root, and nothing
 * runs at all without a rule; on macOS too) — what the person decides stays forbidden, and git itself. Only strom's
 * command alone: one in a pipe or after `cd` runs in the sandbox (Codex's rules match a plain command). Codex keeps
 * .codex closed to the agent itself.
 * The whole of strom is allowed, as for Claude Code (Bash(strom:*)): what strom writes outside the research (strom
 * export --out, strom init <folder>) is strom's own decision, and what is the person's it refuses to an agent itself.
 * The forbidden rules match only the command right after strom's name (strom --json seal adopt is not matched — a
 * value-taking option cannot be listed): they are the second layer and give the agent the reason; the first is strom
 * refusing the user's own commands to any agent, whatever comes before them (CommandDef.person).
 */
export function codexRules(tree: Tree): string {
  const own = ownCommand(tree.env);
  const names = JSON.stringify(["strom", "strom.cmd", ...(own ? [own, `${own}.cmd`] : [])]);
  const rule = (pattern: string, decision: string, why: string) => `prefix_rule(pattern = [${pattern}], decision = "${decision}", justification = ${JSON.stringify(why)})`;
  return [
    "# strom: generated (strom agents sync) — Codex's rules for this family tree; changed by strom only",
    rule(names, "allow", "strom writes the research (its .strom and .git) and keeps its rules"),
    rule(`${names}, ["login", "seal"]`, "forbidden", "a login and the seal are the user's own"),
    rule(`${names}, "connector", ["add", "remove"]`, "forbidden", "installing a plugin is the user's own"),
    rule('"git"', "forbidden", "strom keeps the history: never git itself"),
    "",
  ].join("\n");
}

export const CODEX_RULES = path.join(".codex", "rules", "strom.rules");

/**
 * Codex's settings for this tree (.codex/config.toml) as strom's sources wrote them for a while before 1.27.0 (never
 * released): the browser and computer use of Codex's desktop app switched off. Nothing of them is switched off now
 * (core/browser.ts): strom agents sync takes back only strom's lines — its header, and the sections of those servers and
 * plugins with nothing in them but what strom wrote; a line of the person's stays, a file without strom's header is the
 * person's alone.
 */
const OLD_CODEX_HEADER = "# strom: generated (strom agents sync) — Codex's settings for this family tree; changed by strom only";
const OLD_CODEX_COMMENTS = [
  OLD_CODEX_HEADER,
  "# The browser and computer use of Codex's desktop app stay off in a research: strom keeps no watch before them,",
  "# so an archive's terms, robots.txt and pace could not be kept there.",
];
const OLD_CODEX_SECTIONS = new Set([
  ...["node_repl", "cua_repl", "computer-use", "computer_use"].map((n) => `[mcp_servers.${n}]`),
  ...["browser", "chrome", "computer-use", "unified-computer-use"].map((p) => `[plugins."${p}@openai-bundled"]`),
]);
const OLD_CODEX_LINES = new Set(['command = "strom-off"', "enabled = false"]);

/** What is left of the old .codex/config.toml without strom's lines ("" nothing; undefined: no file of strom's). */
export function withoutOldCodexConfig(text: string): string | undefined {
  if (!text.startsWith(OLD_CODEX_HEADER)) return undefined;
  const parts = text.split(/^(?=\s*\[)/mu);
  const kept: string[] = [];
  for (const part of parts) {
    const lines = part.split(/\r?\n/u);
    const head = lines[0]!.trim();
    const theirs = lines.slice(1).filter((l) => l.trim() && !OLD_CODEX_LINES.has(l.trim()));
    // strom's section: it goes; a comment of the person's below it stays
    const mine = OLD_CODEX_SECTIONS.has(head) && theirs.every((l) => l.trimStart().startsWith("#")) ? theirs.map((l) => l + "\n") : undefined;
    kept.push(mine ? mine.join("") : lines.filter((l) => !OLD_CODEX_COMMENTS.includes(l.trimEnd())).join("\n"));
  }
  const left = kept.join("").replace(/\n{3,}/gu, "\n\n").trim();
  return left ? left + "\n" : "";
}

export const CODEX_CONFIG = path.join(".codex", "config.toml");

/** Denied as well when the user lets the agent do everything else (agent.permissions full). */
export const BYPASS_DENY = [
  // its own permissions and instructions
  "Edit(.claude/**)",
  ...["AGENTS.md", "CLAUDE.md"].map((f) => `Edit(${f})`),
  // (Grok Build's and Codex's own rules and instructions)
  "Edit(.grok/**)",
  "Edit(.codex/**)",
  // downloads round strom's limiter
  "Bash(curl:*)",
  "Bash(wget:*)",
];

/**
 * OpenCode's rules for this tree (opencode.json in the tree folder, found as the
 * project's config): strom commands allowed; the evidence, the seal and git are
 * strom's; a password and installing a plugin the user's own. Paths inside the
 * tree are relative to it; folders outside it (the shared inbox and plugins) are
 * "external directories". Of several matching rules the last one counts, so the
 * general rule comes first.
 */
export function opencodeConfig(tree: Tree): Record<string, unknown> {
  const settings = new Settings(tree.env, {});
  const shared = settings.shared()?.value;
  const abs = (p: string) => p.replace(/\\/g, "/");
  const full = settings.agentPermissions() === "full";
  const users = ["strom login *", "strom seal *", "strom connector add *", "strom connector remove *"];
  // The user's model ("provider/model"): its conversation takes no --model, it reads it here.
  const lead = settings.models("opencode", tree.config).lead;
  const permission = {
    bash: {
      "*": "ask",
      "strom *": "allow",
      ...Object.fromEntries(users.map((c) => [c, "deny"])),
      "git *": "deny",
      ...(full ? { "curl *": "deny", "wget *": "deny" } : {}),
    },
    read: { "*": "allow", "data/*": "deny", ".git/*": "deny" },
    edit: {
      "*": "ask",
      "notes/*": "allow",
      "data/*": "deny",
      ".git/*": "deny",
      "strom.json": "deny",
      // its own rules and instructions
      "opencode.json": "deny",
      ...Object.fromEntries(["AGENTS.md", "CLAUDE.md", ".claude/*"].map((f) => [f, "deny"])),
      // a connector it builds for an archive the research needs (strom connector new), in a run too (ask → deny there)
      ...(shared ? { [`${abs(path.join(shared, "plugins", "connectors"))}/*`]: "allow" } : {}),
    },
    external_directory: {
      "*": "ask",
      ...(shared
        ? {
            [`${abs(path.join(shared, "inbox"))}/*`]: "allow",
            [`${abs(path.join(shared, "plugins", "connectors"))}/*`]: "allow",
            // images are looked at through views, so strom knows what was seen; the limiter's memory is strom's
            [`${abs(path.join(shared, "media"))}/*`]: "deny",
            [`${abs(path.join(shared, "net"))}/*`]: "deny",
          }
        : {}),
      // the seal keys and the person's settings, and what the browser downloads (strom's to take over)
      ...Object.fromEntries(keptSettings(tree, settings).map((k) => [k.folder ? `${abs(k.path)}/*` : abs(k.path), "deny"])),
      [`${abs(settings.downloads())}/*`]: "deny",
    },
    webfetch: "allow",
    websearch: "allow",
  };
  // What would ask is refused when nobody watches: OpenCode 2 ends a whole headless run at the first question
  // it cannot ask (found live), where a refusal only fails that call.
  const refused = (v: unknown): unknown =>
    v === "ask" ? "deny" : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, refused(x)])) : v;
  return {
    $schema: "https://opencode.ai/config.json",
    ...(lead ? { model: lead } : {}),
    permission,
    agent: {
      [OPENCODE_RUN_AGENT]: {
        mode: "primary",
        description: "strom run: the agent working alone, nobody to ask — what the rules do not allow is refused",
        permission: refused(permission),
      },
      // reading scans: the shell for strom and the file reader, nothing else
      [SCAN_READER]: opencodeScanReader(tree, permission, refused),
    },
  };
}

/** OpenCode's agent for a run nobody watches under ask and auto (opencode run --agent). */
export const OPENCODE_RUN_AGENT = "strom-run";

/** Files strom wrote for Gemini CLI (gone: Google ended it for personal accounts) — taken away when they are strom's. */
const OBSOLETE: [string, (text: string) => boolean][] = [
  ["GEMINI.md", (t) => t.startsWith("@./AGENTS.md") && t.includes(MARKER) && t.slice(t.indexOf(MARKER) + MARKER.length).trim() === ""],
  [path.join(".gemini", "strom-policy.toml"), (t) => t.startsWith("# strom: generated")],
];

/** Keep what the user wrote below the marker. */
function withUserPart(file: string, generated: string): string {
  try {
    const old = fs.readFileSync(file, "utf8");
    const i = old.indexOf(MARKER);
    if (i >= 0) return generated + old.slice(i + MARKER.length + 1);
  } catch {
    // new file
  }
  return generated;
}

/** The tree's old .codex/config.toml without strom's lines (withoutOldCodexConfig): the file changed, or gone when nothing is left. */
function dropOldCodexConfig(tree: Tree): string | undefined {
  const file = path.join(tree.root, CODEX_CONFIG);
  let text: string;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch {
    return undefined;
  }
  const left = withoutOldCodexConfig(text);
  if (left === undefined || left === text) return undefined;
  if (!tree.dryRun) {
    if (left) writeFileAtomic(file, left);
    else {
      fs.rmSync(file);
      const dir = path.dirname(file);
      if (fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
    }
  }
  return CODEX_CONFIG.split(path.sep).join("/");
}

/** Nothing of strom's left in a JSON value. */
const GONE = Symbol("gone");

/**
 * What is left of `cur` with strom's part (`ours`) taken out: what equals it goes, an object loses strom's keys, a list
 * strom's items — what a person added or changed stays. Nothing left: GONE.
 */
function withoutOurs(cur: unknown, ours: unknown): unknown {
  if (JSON.stringify(cur) === JSON.stringify(ours)) return GONE;
  if (Array.isArray(cur) && Array.isArray(ours)) {
    const theirs = cur.filter((x) => !ours.some((o) => JSON.stringify(o) === JSON.stringify(x)));
    return theirs.length ? theirs : GONE;
  }
  if (cur && ours && typeof cur === "object" && typeof ours === "object" && !Array.isArray(cur) && !Array.isArray(ours)) {
    const left: Record<string, unknown> = { ...(cur as Record<string, unknown>) };
    for (const [k, v] of Object.entries(ours as Record<string, unknown>)) {
      if (!(k in left)) continue;
      const rest = withoutOurs(left[k], v);
      if (rest === GONE) delete left[k];
      else left[k] = rest;
    }
    return Object.keys(left).length ? left : GONE;
  }
  return cur;
}

/**
 * strom's own files of the agents taken out of a tree (an archive): those nobody else wrote in; a JSON file a person
 * changed loses only what strom wrote in it (an agent opened in the folder must not read strom's rules there); the
 * shim the agents' hooks start (.strom/bin, never committed) goes too.
 */
function dropAgentFiles(tree: Tree): string[] {
  const gone: string[] = [];
  if (!tree.dryRun) fs.rmSync(path.join(tree.root, ".strom", "bin"), { recursive: true, force: true });
  const generated: [string, string][] = [
    ["AGENTS.md", agentsMd(tree)],
    ["CLAUDE.md", claudeMd(tree)],
    [path.join(".claude", "settings.json"), JSON.stringify(claudeSettings(tree), null, 2) + "\n"],
    [CLAUDE_SCAN_READER, claudeScanReader(tree)],
    [CLAUDE_IMAGE_SAVER, claudeImageSaver(tree)],
    ["opencode.json", JSON.stringify(opencodeConfig(tree), null, 2) + "\n"],
    [path.join(".grok", "config.toml"), grokConfig(tree)],
    [path.join(".grok", "rules", "strom.md"), GROK_RULES],
    [GROK_HOOKS, JSON.stringify(grokHooks(tree.root), null, 2) + "\n"],
    [CODEX_RULES, codexRules(tree)],
    [CODEX_HOOKS, JSON.stringify(codexHooks(tree.root), null, 2) + "\n"],
  ];
  const codexOld = dropOldCodexConfig(tree);
  if (codexOld) gone.push(codexOld);
  for (const [rel, content] of generated) {
    const file = path.join(tree.root, rel);
    let text: string;
    try {
      text = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    // a person's notes below the mark, or a file changed by hand: theirs, it stays — of a JSON one, what is not strom's
    const at = text.indexOf(MARKER);
    const ours = at >= 0 ? !text.slice(at + MARKER.length).trim() : text === content;
    if (!ours && rel.endsWith(".json") && at < 0) {
      let left: unknown;
      try {
        left = withoutOurs(JSON.parse(text), JSON.parse(content));
      } catch {
        continue; // not JSON a person could keep: theirs
      }
      if (left !== GONE) {
        const next = JSON.stringify(left, null, 2) + "\n";
        if (next === text) continue;
        if (!tree.dryRun) writeFileAtomic(file, next);
        gone.push(rel.split(path.sep).join("/"));
        continue;
      }
    } else if (!ours) continue;
    if (!tree.dryRun) {
      fs.rmSync(file);
      for (let dir = path.dirname(file); dir !== tree.root && fs.readdirSync(dir).length === 0; dir = path.dirname(dir)) fs.rmdirSync(dir);
    }
    gone.push(rel.split(path.sep).join("/"));
  }
  return gone;
}

/** Grok Build's own hooks of the tree: strom's before each web fetch and search (core/web.ts). */
export const GROK_HOOKS = path.join(".grok", "hooks", "strom.json");

/** Claude Code's subagent for reading scans, in the tree. */
export const CLAUDE_SCAN_READER = path.join(".claude", "agents", `${SCAN_READER}.md`);

/** Claude Code's subagent for saving images through the browser, in the tree (agents/imagesaver.ts). */
export const CLAUDE_IMAGE_SAVER = path.join(".claude", "agents", `${IMAGE_SAVER}.md`);

// Antigravity has none of its own here: agy takes its permissions only from the person's settings
// (~/.gemini/antigravity-cli/settings.json, strom's `command(strom)` there: agents/global.ts) and knows no rules file of a
// folder strom could write — it reads AGENTS.md, and in a run alone what its settings do not allow is refused (strom doc R12.7)
export const AGENT_FILES = ["AGENTS.md", "CLAUDE.md", path.join(".claude", "settings.json"), CLAUDE_SCAN_READER, CLAUDE_IMAGE_SAVER, "opencode.json", path.join(".grok", "config.toml"), path.join(".grok", "rules", "strom.md"), GROK_HOOKS, CODEX_RULES, CODEX_HOOKS];

/**
 * strom's files of the agents that name this computer's folders (the tree's own permissions, hooks, the strom they
 * start), as git names them (forward slashes) — the old .codex/config.toml too. strom pack leaves them out of the tree
 * and of its whole history (core/historyfilter.ts): unpacking writes them again for the computer it goes to. The
 * instructions (.md) stay: a person's notes below the mark go along, and they name no folder of a computer.
 */
export const MACHINE_AGENT_FILES = [path.join(".claude", "settings.json"), "opencode.json", path.join(".grok", "config.toml"), GROK_HOOKS, CODEX_RULES, CODEX_HOOKS, CODEX_CONFIG].map((p) => p.split(path.sep).join("/"));

/** strom allowed from PowerShell, as a strom before 1.43.0 wrote it also where Claude Code has Git Bash (B079). */
const STROM_FROM_POWERSHELL = "PowerShell(strom:*)";

/** The deny rules that keep strom's settings from Claude Code (treeRules): one pair for each file there now. */
function keptRules(tree: Tree): string[] {
  return keptSettings(tree, new Settings(tree.env, {})).flatMap((k) => {
    const at = k.folder ? `${permissionPath(k.path)}/**` : permissionPath(k.path);
    return [`Read(${at})`, `Edit(${at})`];
  });
}

/**
 * Claude Code's settings of the tree as an older strom wrote them (B079 n3): strom's form (its JSON as strom writes it),
 * the same as this strom's — the shell's hook with this or an older time limit — but for strom's own rules that changed
 * since: PowerShell(strom:*), which a strom before 1.43.0 allowed also where Claude Code has Git Bash (on Windows `strom`
 * from PowerShell is strom.cmd, run through cmd.exe), and the deny rules of strom's settings files made since it wrote
 * them (the journal of commands, the key of reports: a pair for each file there at the time). A rule the person added
 * or took out, any other change: not an older strom's.
 */
function olderClaudeSettings(cur: string, now: Record<string, unknown>, tree: Tree): boolean {
  let was: unknown;
  try {
    was = JSON.parse(cur);
  } catch {
    return false;
  }
  if (!was || typeof was !== "object" || Array.isArray(was) || JSON.stringify(was, null, 2) + "\n" !== cur) return false;
  const allowed = ((now.permissions as Partial<Rules> | undefined)?.allow ?? []) as string[];
  const kept = new Set(keptRules(tree));
  const strings = (v: unknown): v is string[] => Array.isArray(v) && v.every((r) => typeof r === "string");
  const plain = (o: Record<string, unknown>): string | undefined => {
    const p = o.permissions as Record<string, unknown> | undefined;
    if (!p || !strings(p.allow) || !strings(p.deny)) return undefined;
    const allow = p.allow.filter((r) => r !== STROM_FROM_POWERSHELL || allowed.includes(r));
    return JSON.stringify({ ...o, permissions: { ...p, allow, deny: p.deny.filter((r) => !kept.has(r)) } });
  };
  const mine = plain(was as Record<string, unknown>);
  return mine !== undefined && [JSON.stringify(now, null, 2) + "\n", ...olderShellHookTexts(now)].some((t) => plain(JSON.parse(t) as Record<string, unknown>) === mine);
}

/**
 * At the first run of a new strom: the agents' hooks of a research as this strom writes them — its Claude Code settings
 * and Grok's hooks, only where strom wrote them before (a research no agent worked in keeps none), committed once (K059:
 * the shell's hook got a longer time limit, a research gets it before its next conversation, not only when strom
 * starts one; B079 n3: strom no longer allowed from PowerShell where Claude Code has Git Bash, olderClaudeSettings). Never
 * an archive's (no agent there), never a dry run, never where strom may not write unasked (another
 * computer's seal, something changed outside strom), and only a file exactly as an older strom wrote it and committed
 * (the same, the shell's hook with its older time limit; as git's last commit has it): one a person or another program
 * changed, committed or not, is left as it is — strom chat, run and agents sync write it as they always did. The files
 * committed.
 */
export function settleAgentHooks(tree: Tree, platform: NodeJS.Platform = process.platform): string[] {
  if (tree.dryRun || !tree.key || isArchive(tree)) return [];
  const settings = (v: unknown) => JSON.stringify(v, null, 2) + "\n";
  const claude = claudeSettings(tree, platform);
  const grok = grokHooks(tree.root);
  const files: [string, string, (cur: string) => boolean][] = [
    [path.join(".claude", "settings.json"), settings(claude), (cur) => olderShellHookTexts(claude).includes(cur) || olderClaudeSettings(cur, claude, tree)],
    [GROK_HOOKS, settings(grok), (cur) => olderShellHookTexts(grok).includes(cur)],
  ];
  const stale = () =>
    files.filter(([rel, content, older]) => {
      let cur: string;
      try {
        cur = fs.readFileSync(path.join(tree.root, rel), "utf8");
      } catch {
        return false; // none here: strom never wrote it, nothing to bring up to date
      }
      // as an older strom wrote it, and as committed (an edit not committed yet is the person's)
      return cur !== content && older(cur) && showFile(tree.root, "HEAD", rel) === cur;
    });
  // as they should be (every first run after this one): the tree's lock never waited for — another strom may write long
  if (!stale().length) return [];
  let written: string[] = [];
  tree.atomically(() => {
    const changed = stale();
    if (!changed.length || !writableUnasked(tree)) return;
    for (const [rel, content] of changed) writeFileAtomic(path.join(tree.root, rel), content);
    written = changed.map(([rel]) => rel.split(path.sep).join("/"));
    tree.commit(`Agent hooks: ${written.join(", ")}`, written);
  });
  return written;
}

/**
 * strom's files of the agents written for the tree (only what changed: the files written, to commit). `said.shim`: the
 * shim in .strom/bin was written now (never committed: not among the files).
 */
export function syncAgentFiles(tree: Tree, said: { shim?: boolean } = {}): string[] {
  // an archive: no agent works on it, and nothing of one shows in its folder (Milan's decision, 2026-10-03) — strom's own
  // files of the agents go (what a person wrote in them stays); research switched on writes them again
  if (isArchive(tree)) return dropAgentFiles(tree);
  const written: string[] = [];
  const write = (rel: string, content: string) => {
    const file = path.join(tree.root, rel);
    const next = rel.endsWith(".md") ? withUserPart(file, content) : content;
    let cur: string | undefined;
    try {
      cur = fs.readFileSync(file, "utf8");
    } catch {
      cur = undefined;
    }
    if (cur === next) return;
    if (!tree.dryRun) writeFileAtomic(file, next);
    written.push(rel.split(path.sep).join("/"));
  };
  write("AGENTS.md", agentsMd(tree));
  write("CLAUDE.md", claudeMd(tree));
  write(path.join(".claude", "settings.json"), JSON.stringify(claudeSettings(tree), null, 2) + "\n");
  write(CLAUDE_SCAN_READER, claudeScanReader(tree));
  write(CLAUDE_IMAGE_SAVER, claudeImageSaver(tree));
  write("opencode.json", JSON.stringify(opencodeConfig(tree), null, 2) + "\n");
  write(path.join(".grok", "config.toml"), grokConfig(tree));
  write(path.join(".grok", "rules", "strom.md"), GROK_RULES);
  write(GROK_HOOKS, JSON.stringify(grokHooks(tree.root), null, 2) + "\n");
  write(CODEX_RULES, codexRules(tree));
  // strom's hook before Codex's browser: written only when it changed (each change asks the person to confirm it again)
  write(CODEX_HOOKS, JSON.stringify(codexHooks(tree.root), null, 2) + "\n");
  // what strom wrote there before 1.27.0 left the desktop apps' browser on: taken back
  const codexOld = dropOldCodexConfig(tree);
  if (codexOld) written.push(codexOld);
  // the strom the agent hooks name (the tree's .strom/bin, never committed) — there also for a conversation strom did not start
  if (!tree.dryRun) {
    try {
      said.shim = putShim(tree.root).changed.length > 0;
    } catch {
      // a hook that finds no strom lets the call go
    }
  }
  for (const [rel, ours] of OBSOLETE) {
    const file = path.join(tree.root, rel);
    let text: string;
    try {
      text = fs.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    if (!ours(text)) continue; // the user's own
    if (!tree.dryRun) {
      fs.rmSync(file);
      if (path.dirname(rel) !== "." && fs.readdirSync(path.dirname(file)).length === 0) fs.rmdirSync(path.dirname(file));
    }
    written.push(rel.split(path.sep).join("/"));
  }
  return written;
}
