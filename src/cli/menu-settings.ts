// The menu's settings: what belongs to this computer and to the person alone —
// the setup wizard (with its model step alone), the agent working alone (its
// time, the condition it works on under, the work off the lines), hooks, logins to archives and the
// consent to downloaders, research or archive, the tuning of the scans, Remote
// Control, maintenance (the check of the installation, disk space, the update)
// and the person's help — each at a number of its own. Only the user changes these; here
// the person at the terminal does, through the ordinary commands.

import path from "node:path";
import type { Context } from "./context.ts";
import { ui, type UIKey } from "./ui.ts";
import { lines } from "./format.ts";
import { claudeHere, LABEL_MAX, pause, shaped, subMenu, translator, type Item, type Run } from "./menu-parts.ts";
import { crumbLine, saidLines, shortLabel } from "./screen.ts";
import { Tree, VERSION } from "../core/tree.ts";
import { replacedOnDisk } from "../core/self.ts";
import { modelStep, shortcutName } from "./wizard.ts";
import { aliasesHere, modelSaid } from "./model-choice.ts";
import { BOOKS_MIN_TASKS, BOOKS_MIN_TASKS_MAX, DEFAULT_RUN_MINUTES, readStored, type HistoryPace } from "../core/config.ts";
import { SAME_BOOK_MAX } from "../core/queue.ts";
import { OFF_LINE_CHOICES, type OffLine, type Person, type Research, type Task, type TreeConfig } from "../core/model.ts";
import { byTree, offLineView, type BranchView } from "../core/offline.ts";
import { displayName } from "../core/people.ts";
import { humanCost, humanTask } from "./human.ts";
import { chooseHistory, historyOfferDue, historySuggested, markHistoryAsked } from "../commands/setup.ts";
import { askGate, capProblem, ensureGatesDir, gateLabel, listGates, loadGate, pointsProblem } from "../core/gate.ts";
import { ensureHooksDir, hooksDir, hookState, listHooks } from "../core/hooks.ts";
import { byHandOnly, listConnectors, routeOf, routesOf, unwritten, type Connector } from "../core/connector.ts";
import { claudeInChrome, CLAUDE_IN_CHROME_URL } from "../core/browser.ts";
import { ADDON_SWITCHES, PROFILES } from "../agents/profiles.ts";
import { loadLogins } from "../core/logins.ts";
import { claudeRemoteAtStartup } from "../agents/global.ts";
import { chooseMode, modeState } from "./menu-mode.ts";
import { agentsHere } from "../core/apps.ts";
import { mb, tidyPlan, TIDY_SAID } from "../core/tidy.ts";
import { calibrationOffer, viewSizesFor } from "../core/viewsizes.ts";
import { archivePermissions, archiveState, browserOnlyHere, signedHere } from "./menu-archives.ts";
import { chooseTerminal, terminalState } from "./terminals.ts";
import { phoneState } from "../core/phone.ts";
import { devicesList, devicesOn } from "../core/devices.ts";
import { decideKey, DECIDES, handoverDecides, type DecideSource } from "../core/handoverdecide.ts";
import { SECOND_MODES, secondChoices, secondReader, secondState } from "../core/secondreader.ts";
import { TOGETHER_DOC, togetherTried } from "../core/together.ts";
import { docLangOf, docUrl } from "../core/doc.ts";
import { fixEnv, pendingCount, pendingFixes, quietCheck } from "../commands/fixchecks.ts";
import { isArchive as archiveHere } from "../core/mode.ts";
import { isAgent } from "../core/which.ts";
import { placesWithCoords } from "../core/placehistory.ts";
import { ALL_KINDS, allKinds, EVENT_KINDS, NO_KINDS } from "../core/eventkinds.ts";
import { kindNames } from "../core/historyalign.ts";
import { pinPlaces, placeCost } from "./menu-links.ts";
import { censusHeldCount } from "../core/census.ts";
import { housesHeldCount } from "../core/houses.ts";
import { houseAuto, houseEstimate } from "../core/houseauto.ts";

export async function settingsMenu(ctx: Context, run: Run, lang: string, root: string | undefined, newer?: string): Promise<"quit" | void> {
  const t = translator(lang);
  return subMenu(
    ctx,
    lang,
    () => {
      ctx.settings.reload();
      const shared = ctx.settings.shared()?.value;
      const tree = root ? Tree.open(root, ctx.env).config : undefined;
      const minutes = ctx.settings.number("run.minutes", tree, DEFAULT_RUN_MINUTES);
      const gate = ctx.settings.runGate();
      const on = ctx.settings.config.hooks ?? [];
      const anyHook = shared ? listHooks(shared).length > 0 : false;
      // Each item keeps its number (fixed): what shows only sometimes leaves a gap where it is not — the numbers a person
      // knows never move. An archive: nothing of an agent — working alone, the downloaders, the tuning of the scans,
      // Remote Control not shown.
      const archive = ctx.actsAsArchive();
      // the model the agent does the research with (every agent: its strong ones offered) — not in an archive, nor
      // while the research's agent is not on this computer (nothing of an agent the person does not use)
      const agent = ctx.settings.agent(tree).value;
      const modelShown = !archive && !!PROFILES[agent] && agentsHere(ctx.env).some((a) => a.id === agent);
      const items: Item[] = [
        {
          key: "1",
          ...shaped(t(archive ? "ui.settings.wizard.archive" : "ui.settings.wizard"), { swap: true }),
          act: async () => {
            // the setup's model step alone, the terminal for the research's windows, or the whole setup (Enter); 0 back
            // with nothing changed (the menu has nine items: these are steps of the setup)
            const parts: { label: string; act: () => Promise<void> }[] = [];
            if (modelShown) {
              const kept = ctx.settings.resolve("model.lead", tree, agent);
              // the model with what an alias (or the agent's own) last ran on, where a research here saw it ("opus (now Opus 5.5)")
              const said = modelSaid(lang, agent, kept ? String(kept.value) : undefined, aliasesHere(ctx), t("ui.settings.model.own"));
              parts.push({ label: t("ui.settings.model", { agent: PROFILES[agent]!.name, model: said }), act: () => modelStep(ctx, run, lang, agent, tree) });
            }
            // macOS: the terminal chosen here; Windows: the system decides it, said where
            if (process.platform === "darwin" || process.platform === "win32")
              parts.push({ label: t(archive ? "ui.settings.terminal.archive" : "ui.settings.terminal", { state: terminalState(ctx, lang) }), act: () => terminalStep(ctx, run, lang) });
            // the phone connection: this computer's, an archive's too (photos into it)
            // (the gateway of the devices on — the default: a phone, a tablet or another computer, named so)
            parts.push({ label: t(devicesOn(ctx.env) ? "ui.settings.phone.devices" : "ui.settings.phone", { state: phoneLabel(ctx, lang) }), act: () => phoneStep(ctx, run, lang) });
            // who decides the hypotheses (the uncertain links between people): not in an archive, nor while the
            // research's agent is not on this computer (nobody researches there) — shown only sometimes: last
            if (!archive) {
              const decide = ctx.settings.hypothesesDecide(tree);
              parts.push({ label: t("ui.settings.hypotheses", { state: t(decide === "agent" ? "ui.hypotheses.decide.agent" : "ui.hypotheses.decide.person") }), act: () => hypothesesStep(ctx, run, lang, root) });
              // the question before the agent starts from the Strom app's links (run.confirm, spec 123): this computer's
              parts.push({ label: t("ui.settings.runconfirm", { state: t(ctx.settings.runConfirm() === "no" ? "ui.runconfirm.no" : "ui.runconfirm.ask") }), act: () => runConfirmStep(ctx, run, lang) });
              // census records as a source of this research (spec 106): the person's switch, with the census tasks held while off
              if (root) parts.push({ label: censusLabel(ctx, lang, root), act: () => censusStep(ctx, run, lang, root) });
              // the history of the houses by itself (spec 030 part 2): the person's switch, its tasks held while off
              if (root) parts.push({ label: housesLabel(ctx, lang, root), act: () => housesStep(ctx, run, lang, root) });
              // the batches from the app sorted by the agent by themselves (spec 130): the person's switch, off by default
              if (root) parts.push({ label: t("ui.settings.intake", { state: t(ctx.settings.intakeAuto(Tree.open(root, ctx.env).config) ? "ui.settings.on" : "ui.settings.off") }), act: () => intakeStep(ctx, run, lang, root) });
              // the second reader of the scans (spec 193): the person's switch, off by default
              if (root) parts.push({ label: t("ui.settings.second", { state: secondState(lang, secondReader(ctx.settings, root), ctx.env) }), act: () => secondStep(ctx, run, lang, root) });
            }
            if (parts.length) {
              const i = await ctx.choose(t("ui.settings.wizard.what"), [shaped(t("ui.settings.wizard.all")), ...parts.map((p) => shaped(p.label, { as: "value" }))], 0, { back: t("ui.browse.back") });
              if (i === undefined) return;
              if (i > 0) return void (await parts[i - 1]!.act());
            }
            // After the wizard the menu starts afresh: the research may be in another folder now.
            await run(["setup"]);
            return true;
          },
        },
        ...(archive ? [] : [{ key: "2", ...shaped(t("ui.settings.alone", { minutes, gate: gate ? gateLabel(shared, gate) : t(ctx.settings.runGateOff() ? "ui.settings.gate.off" : "ui.settings.gate.none") }), { as: "value" }), act: async () => alone(ctx, run, lang, root) }]),
        {
          key: "3",
          ...shaped(t("ui.settings.hooks", { state: on.length ? on.join(", ") : t(anyHook ? "ui.settings.off" : "ui.hooks.nothing") }), { as: "value" }),
          act: async () => (shared ? hooks(ctx, run, lang, shared) : undefined),
        },
        ...(archive ? [] : [{ key: "4", ...shaped(t("ui.settings.archives")), act: async () => archives(ctx, run, lang, shared, root) }]),
      ];
      // the research of the tree worked on: with an agent (or waiting for one), or only an archive of the data from the
      // Strom app — and what a new research on this computer is (no tree yet: that one alone)
      items.push({
        key: "5",
        ...shaped(
          root
            ? t("ui.settings.mode", { state: t(modeState(ctx, root)) })
            : t("ui.settings.newmode", { state: t(ctx.settings.config.mode === "archive" ? "ui.mode.archive" : "ui.mode.research") }),
          { as: "value" },
        ),
        act: async () => chooseMode(ctx, run, lang, root),
      });
      // the size of the scan views tuned for this agent and model on the research's own records (paid: the person's yes
      // after the cost is said) — shown where the model can be chosen
      if (root && modelShown) {
        const views = viewSizesFor(ctx.settings, agent, tree, undefined, root);
        const other = calibrationOffer(ctx.settings, agent, tree, root);
        items.push({
          key: "6",
          ...shaped(
            t("ui.settings.views", {
              state: views.calibrated ? t("ui.settings.views.done", { date: views.calibrated.at }) : t(other ? "ui.settings.views.other" : "ui.settings.views.default"),
            }),
            { as: "value" },
          ),
          act: async () => {
            await run(["media", "calibrate"]);
            await pause(ctx, lang);
          },
        });
      }
      if (!archive && claudeHere(ctx, tree)) {
        // Claude Code may do it for its conversations itself (its own setting): what holds is said as it is — conversations
        // only, never working alone (Claude Code has no Remote Control with --print, K069).
        const own = claudeRemoteAtStartup(ctx.env);
        const remote = ctx.settings.agentRemote();
        items.push({
          key: "7",
          ...shaped(t("ui.settings.remote", { state: t(remote || own ? "ui.settings.remote.chats" : "ui.settings.off") }), { as: "value", to: t(remote ? "ui.switch.off" : "ui.switch.on") }),
          act: async () => {
            ctx.io.stdout(t(own ? "ui.settings.remote.own" : "ui.settings.remote.about") + "\n");
            // on: the command asks the person's yes itself (Enter says no) — asked once
            if (!remote) await run(["config", "set", "agent.remote", "on"], true);
            else if (await ctx.confirm(t("ui.settings.remote.off"), false)) await run(["config", "set", "agent.remote", "off"], true);
          },
        });
      }
      // maintenance: the check of the installation, disk space, the newer strom when one is out (said on its line)
      const disk = root ? tidyPlan(Tree.open(root, ctx.env)) : undefined;
      items.push({
        key: "8",
        ...shaped(t("ui.settings.maintenance")),
        ...(newer
          ? { value: t("ui.settings.maintenance.new", { version: newer }) }
          : disk && disk.frees >= TIDY_SAID
            ? { value: t("ui.settings.maintenance.free", { size: mb(disk.frees, lang) }) }
            : {}),
        act: async () => maintenance(ctx, run, lang, root, newer),
      });
      // a person's help in their language (strom help --human)
      items.push({
        key: "9",
        ...shaped(t("ui.settings.help")),
        act: async () => {
          await run(["help", "--human"]);
          await pause(ctx, lang);
        },
      });
      return { title: t("ui.settings.title"), items };
    },
    { fixed: true },
  );
}

/** The terminal for the research's windows: picked among those here (0 back, nothing changed); Windows: where the system decides it. */
async function terminalStep(ctx: Context, run: Run, lang: string): Promise<void> {
  if (process.platform === "win32") {
    ctx.io.stdout(translator(lang)("ui.terminal.windows") + "\n");
    return pause(ctx, lang);
  }
  const now = ctx.settings.terminal() ?? "system";
  const picked = await chooseTerminal(ctx, lang, now, { back: translator(lang)("ui.browse.back") });
  if (picked === undefined || picked === now) return;
  await run(picked === "system" ? ["config", "unset", "terminal"] : ["config", "set", "terminal", picked], true);
}

/**
 * Who decides the hypotheses (hypotheses.decide): the person or the agent, the difference in a sentence; 0 back with
 * nothing changed. The research's own value where it has one (the Strom app sets it for the research), else this
 * computer's. The agent deciding them: what it means said, and the person's second yes (strom config set takes the
 * person at the terminal as the one who consents). The results of tasks handed over (spec 201 U19), of this research
 * on this computer, are asked one step further: the setup's list is full (nine at most) and its numbers never move.
 */
async function hypothesesStep(ctx: Context, run: Run, lang: string, root: string | undefined): Promise<void> {
  const t = translator(lang);
  const tree = root ? Tree.open(root, ctx.env).config : undefined;
  const now = ctx.settings.hypothesesDecide(tree);
  const values = ["person", "agent"] as const;
  const parts = [{ label: t("ui.hypotheses.decide.person") }, { label: t("ui.hypotheses.decide.agent") }, ...(root ? [{ label: t("ui.settings.handover", { state: handoverState(ctx, lang, root) }) }] : [])];
  const i = await ctx.choose(t("ui.setup.hypotheses"), parts, values.indexOf(now), { back: t("ui.browse.back") });
  if (i === 2) return handoverStep(ctx, run, lang, root!);
  if (i === undefined || values[i] === now) return;
  // the agent deciding: what it means, and the person's second yes (no: nothing changed)
  if (values[i] === "agent" && !(await ctx.confirm(t("ui.consent.hypotheses.agent"), false))) return;
  const own = !!tree && readStored(tree, "hypotheses.decide", "") !== undefined;
  await run(["config", "set", "hypotheses.decide", values[i]!, ...(own ? ["--for-tree"] : [])], true);
}

/** Who decides the results of tasks handed over in this research, of both kinds. */
function handoverState(ctx: Context, lang: string, root: string): string {
  const t = translator(lang);
  const { own, other } = handoverDecides(ctx.settings, root);
  const who = (v: string) => t(v === "agent" ? "ui.handover.decide.agent" : "ui.handover.decide.human");
  return t("ui.handover.decide.state", { own: who(own), other: who(other) });
}

/**
 * Who decides the results of tasks handed over: which ones first, then the person or the agent; 0 back with nothing
 * changed. What the agent deciding means is said and asked by strom config set itself (the person's own yes).
 */
async function handoverStep(ctx: Context, run: Run, lang: string, root: string): Promise<void> {
  const t = translator(lang);
  const now = handoverDecides(ctx.settings, root);
  const who = (v: string) => t(v === "agent" ? "ui.handover.decide.agent" : "ui.handover.decide.human");
  const sources: DecideSource[] = ["own", "other"];
  const s = await ctx.choose(t("ui.setup.handover"), sources.map((x) => ({ label: t(x === "own" ? "ui.setup.handover.own" : "ui.setup.handover.other", { state: who(now[x]) }) })), 0, { back: t("ui.browse.back") });
  if (s === undefined) return;
  const source = sources[s]!;
  const i = await ctx.choose(t("ui.setup.handover.who"), [{ label: t("ui.hypotheses.decide.person") }, { label: t("ui.hypotheses.decide.agent") }], DECIDES.indexOf(now[source]), { back: t("ui.browse.back") });
  if (i === undefined || DECIDES[i] === now[source]) return;
  await run(["config", "set", decideKey(source), DECIDES[i]!, "--for-tree"], true);
}

/** Census records in this research: on, off, or off with the census tasks held (spec 106). */
function censusLabel(ctx: Context, lang: string, root: string): string {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const on = ctx.settings.census(tree.config);
  const held = censusHeldCount(tree.list<Task>("task"), on);
  return t("ui.settings.census", { state: on ? t("ui.settings.on") : held ? t("ui.settings.census.held", { n: held }) : t("ui.settings.off") });
}

/**
 * Census records as a source of this research (spec 106): what they are said first, then the person's yes to switch them
 * on or off (Enter: nothing changed). Off: the census tasks held, back by themselves once on again — said with their
 * number. Written for this research (--for-tree): the tree's own value wins both ways.
 */
async function censusStep(ctx: Context, run: Run, lang: string, root: string): Promise<void> {
  const t = translator(lang);
  const on = ctx.settings.census(Tree.open(root, ctx.env).config);
  ctx.io.stdout(t("ui.settings.census.about") + "\n");
  if (!(await ctx.confirm(t(on ? "ui.settings.census.off" : "ui.settings.census.on"), false))) return;
  if ((await run(["config", "set", "census", on ? "off" : "on", "--for-tree"], true)) !== 0 || !on) return;
  ctx.settings.reload();
  const tree = Tree.open(root, ctx.env);
  const held = censusHeldCount(tree.list<Task>("task"), ctx.settings.census(tree.config));
  if (held) ctx.io.stdout(t("ui.settings.census.back", { n: held }) + "\n");
}

/** The history of the houses in this research: on, off, or off with the tasks of the houses held (spec 030 part 2). */
function housesLabel(ctx: Context, lang: string, root: string): string {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const on = ctx.settings.houses(tree.config);
  const held = housesHeldCount(tree, on);
  const look = ctx.settings.housesLook(tree.config);
  return t("ui.settings.houses", { state: on ? t(look ? "ui.settings.on" : "ui.settings.houses.nolook") : held ? t("ui.settings.houses.held", { n: held }) : t("ui.settings.off") });
}

/**
 * The history of the houses by itself (spec 030 part 2): what it is said first, and before it is switched on how many
 * houses in how many municipalities it would take and what it would take (the price only once measured), then the
 * person's yes (Enter: nothing changed). Off: its tasks held, back once on again — said with their number. Written for
 * this research (--for-tree): the tree's own value wins both ways.
 */
async function housesStep(ctx: Context, run: Run, lang: string, root: string): Promise<void> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const on = ctx.settings.houses(tree.config);
  // on: the look of the houses (spec 145 T1, the follow-up tasks) or the switch off — 0 back with nothing changed
  if (on) {
    const look = ctx.settings.housesLook(tree.config);
    const i = await ctx.choose(t("ui.settings.houses.what"), [{ label: t("ui.settings.houses.look", { state: t(look ? "ui.settings.on" : "ui.settings.off") }) }, { label: t("ui.settings.houses.switch.off") }], 0, { back: t("ui.browse.back") });
    if (i === undefined) return;
    if (i === 0) {
      ctx.io.stdout(t("ui.settings.houses.look.about") + "\n");
      if (await ctx.confirm(t(look ? "ui.settings.houses.look.off" : "ui.settings.houses.look.on"), false)) await run(["config", "set", "houses.look", look ? "off" : "on", "--for-tree"], true);
      return;
    }
  }
  ctx.io.stdout(t("ui.settings.houses.about") + "\n");
  if (!on) {
    const auto = houseAuto(tree);
    const est = houseEstimate(tree, auto);
    const said =
      est.houses || est.towns
        ? lines(t("ui.settings.houses.count", { houses: est.houses, towns: est.towns, minutes: est.minutes }), est.usd !== undefined ? t("ui.settings.houses.usd", { usd: humanCost(est.usd, lang) }) : undefined)
        : t("ui.settings.houses.none");
    ctx.io.stdout(said + "\n");
  }
  if (!(await ctx.confirm(t(on ? "ui.settings.houses.off" : "ui.settings.houses.on"), false))) return;
  if ((await run(["config", "set", "houses", on ? "off" : "on", "--for-tree"], true)) !== 0 || !on) return;
  ctx.settings.reload();
  const after = Tree.open(root, ctx.env);
  const held = housesHeldCount(after, ctx.settings.houses(after.config));
  if (held) ctx.io.stdout(t("ui.settings.houses.back", { n: held }) + "\n");
}

/**
 * The batches from the Strom app sorted by the agent by themselves in this research (spec 130): what it means said first,
 * then the person's yes to switch it (Enter: nothing changed). Written for this research (--for-tree).
 */
async function intakeStep(ctx: Context, run: Run, lang: string, root: string): Promise<void> {
  const t = translator(lang);
  const on = ctx.settings.intakeAuto(Tree.open(root, ctx.env).config);
  ctx.io.stdout(t("ui.settings.intake.about") + "\n");
  if (!(await ctx.confirm(t(on ? "ui.settings.intake.off" : "ui.settings.intake.on"), false))) return;
  await run(["config", "set", "intake.auto", on ? "off" : "on", "--for-tree"], true);
}

/**
 * When the condition of working alone would not start work started by hand (run.gate.anyway): "start anyway?" asked
 * (the default) or started without the question; 0 back with nothing changed. strom config set asks the person's own
 * yes itself (an agent never turns the question off); asking again is anyone's, at once.
 */
async function gateAnywayStep(ctx: Context, run: Run, lang: string): Promise<void> {
  const t = translator(lang);
  const now = ctx.settings.runGateAnyway();
  const values = ["ask", "start"] as const;
  const i = await ctx.choose(t("ui.alone.anyway.pick"), [{ label: t("ui.alone.anyway.choice.ask") }, { label: t("ui.alone.anyway.choice.start") }], values.indexOf(now), { back: t("ui.browse.back") });
  if (i === undefined || values[i] === now) return;
  if (values[i] === "ask") return void (await run(["config", "unset", "run.gate.anyway"], true));
  ctx.io.stdout(t("ui.alone.anyway.about") + "\n");
  await run(["config", "set", "run.gate.anyway", "start"], true);
}

/**
 * The question before the agent starts from the Strom app's links (run.confirm): asked first (the default) or not; 0
 * back with nothing changed. Without the question: what still asks said, and strom config set asks the person's own
 * yes itself (an agent never turns it off). Asked again: anyone's, at once.
 */
async function runConfirmStep(ctx: Context, run: Run, lang: string): Promise<void> {
  const t = translator(lang);
  const now = ctx.settings.runConfirm();
  const values = ["ask", "no"] as const;
  const i = await ctx.choose(t("ui.runconfirm.pick"), [{ label: t("ui.runconfirm.choice.ask") }, { label: t("ui.runconfirm.choice.no") }], values.indexOf(now), { back: t("ui.browse.back") });
  if (i === undefined || values[i] === now) return;
  if (values[i] === "ask") return void (await run(["config", "unset", "run.confirm"], true));
  ctx.io.stdout(t("ui.runconfirm.about") + "\n");
  await run(["config", "set", "run.confirm", "no"], true);
}

/**
 * The second reader of the scans (strom agents second, spec 193): off, smart or always, then who reads and with which
 * model (what is chosen now first offered; its effort the agent's own choice, strom agents second --effort for another).
 * Changed where what holds here comes from: this research's own value, or the computer's.
 */
async function secondStep(ctx: Context, run: Run, lang: string, root: string): Promise<void> {
  const t = translator(lang);
  const now = secondReader(ctx.settings, root);
  const back = { back: t("ui.browse.back") };
  const together = ctx.settings.readTogether(Tree.open(root, ctx.env).config);
  // more questions in one reading (spec 212): after them — the list of the settings itself is full, its numbers stay
  const m = await ctx.choose(t("ui.second.pick"), [...SECOND_MODES.map((mode) => ({ label: t(`ui.second.choice.${mode}`) })), { label: t("ui.settings.together", { state: t(together ? "ui.settings.on" : "ui.settings.off") }) }], SECOND_MODES.indexOf(now.mode), back);
  if (m === undefined) return;
  if (m === SECOND_MODES.length) return togetherStep(ctx, run, lang, root);
  const mode = SECOND_MODES[m]!;
  const where = now.from === "tree" ? ["--for-tree"] : [];
  if (mode === "off") return now.mode === "off" ? undefined : void (await run(["agents", "second", "off", ...where], true));
  const offered = secondChoices(Tree.open(root, ctx.env), ctx.settings, ctx.env);
  // nobody to choose from: the command says what is missing
  if (!offered.length) return void (await run(["agents", "second", mode, ...where], true));
  const a = await ctx.choose(t("ui.second.who"), offered.map((x) => ({ label: x.name })), Math.max(0, offered.findIndex((x) => x.id === now.reader?.agent)), back);
  if (a === undefined) return;
  const agent = offered[a]!;
  const kept = now.reader?.agent === agent.id ? now.reader.model : agent.default.model;
  const models = [...new Set([kept, ...agent.models.map((x) => x.id), ""])];
  const said = (id: string) => (id === "" ? t("ui.second.model.own") : (agent.models.find((x) => x.id === id)?.name ?? id));
  const i = await ctx.choose(t("ui.second.model"), models.map((id) => ({ label: said(id) })), 0, back);
  if (i === undefined) return;
  await run(["agents", "second", mode, `--with=${agent.id}`, ...(models[i] === kept ? [] : [`--model=${models[i]}`]), ...where], true);
}

/**
 * More questions in one reading of a book in this research (spec 212 P2): what it means, brings and costs said first,
 * whether it was tried with this research's reader, where the documentation says all of it; then the person's yes to
 * switch it (Enter: nothing changed). Written for this research (--for-tree).
 */
async function togetherStep(ctx: Context, run: Run, lang: string, root: string): Promise<void> {
  const t = translator(lang);
  const tree = Tree.open(root, ctx.env);
  const on = ctx.settings.readTogether(tree.config);
  ctx.io.stdout([t("ui.together.about"), ...(togetherTried(tree, ctx.settings) ? [] : [t("ui.together.untried")]), docUrl(docLangOf(lang).lang, TOGETHER_DOC)].join("\n") + "\n");
  if (!(await ctx.confirm(t(on ? "ui.together.off" : "ui.together.on"), false))) return;
  await run(["config", "set", "read.together", on ? "off" : "on", "--for-tree"], true);
}

/**
 * The phone connection as the settings say it: off, or on with the phones paired (an error: said as one) — with the
 * gateway of the devices on, the devices paired too (an icon of a home screen with its device: one).
 */
function phoneLabel(ctx: Context, lang: string): string {
  const t = translator(lang);
  const s = phoneState(ctx.env);
  if (s.state === "on" && devicesOn(ctx.env)) return t("ui.settings.phone.devices.on", { n: s.phones.length + devicesList(ctx.env).filter((d) => !d.of).length });
  if (s.state === "on") return t("ui.settings.phone.on", { n: s.phones.length });
  if (s.state === "error") return t("ui.settings.phone.error");
  return t("ui.settings.off");
}

/**
 * The phone connection: off — turned on on a yes (the person's, in their terminal: strom phone on; its QR code then);
 * on — a device connected by the QR code (the gateway of the devices on), turned off, or a phone taken off the paired
 * ones; 0 back with nothing changed.
 */
async function phoneStep(ctx: Context, run: Run, lang: string): Promise<void> {
  const t = translator(lang);
  const s = phoneState(ctx.env);
  if (s.state !== "on" && s.state !== "error") {
    // strom phone on asks the person itself (Enter: no, nothing changed)
    await run(["phone", "on"]);
    await pause(ctx, lang);
    return;
  }
  // a device connected by the QR code (strom phone qr): second, where the gateway of the devices is on and the server
  // reachable — turning off keeps its number
  // (the gateway of the devices on — the default: its title and its turning off say the devices, as strom phone does)
  const devices = devicesOn(ctx.env);
  const connect = s.state === "on" && devices;
  const said = s.state === "on" ? "on" : s.error?.waiting ? "waiting" : "error";
  const i = await ctx.choose(
    t(devices ? (`ui.phone.${said}.devices` as const) : (`ui.phone.${said}` as const), { urls: s.addresses.map((a) => a.url).join(", "), why: t(`ui.phone.why.${s.error?.code ?? "bind-failed"}` as UIKey) }),
    [{ label: t(devices ? "ui.phone.menu.off.devices" : "ui.phone.menu.off") }, ...(connect ? [{ label: t("ui.phone.menu.connect") }] : []), ...s.phones.map((p) => ({ label: t("ui.phone.menu.remove", { name: p.name || p.id, date: p.pairedAt.slice(0, 10) }) }))],
    0,
    { back: t("ui.browse.back") },
  );
  if (i === undefined) return;
  if (i === 0) await run(["phone", "off"]);
  else if (connect && i === 1) await run(["phone", "qr"]);
  else await run(["phone", "remove", s.phones[i - (connect ? 2 : 1)]!.id]);
  await pause(ctx, lang);
}

/** Maintenance: the check of the installation, what strom keeps beside the research (disk space), the newer strom when one is out, what to back up. */
async function maintenance(ctx: Context, run: Run, lang: string, root: string | undefined, newer: string | undefined): Promise<"quit" | void> {
  const t = translator(lang);
  return subMenu(
    ctx,
    lang,
    () => {
      const items: Item[] = [
        {
          key: "1",
          label: t("ui.menu.doctor"),
          act: async () => {
            const code = await run(["doctor"]);
            if (code !== 0 && (await ctx.confirm(t("ui.menu.fix"), true))) await run(["doctor", "--fix"]);
            await pause(ctx, lang);
          },
        },
      ];
      // what strom keeps beside the research: shown, then the person's yes (strom tidy)
      if (root) {
        const plan = tidyPlan(Tree.open(root, ctx.env));
        items.push({
          key: "2",
          ...shaped(plan.frees >= TIDY_SAID ? t("ui.menu.settings.tidy", { size: mb(plan.frees, lang) }) : t("ui.maintenance.tidy", { size: mb(plan.size.strom, lang) }), { as: "value" }),
          act: async () => {
            await run(["tidy"]);
            await pause(ctx, lang);
          },
        });
      }
      // what a fix of strom's left behind in this research: what it is, then the person's choice (strom fixes run)
      if (root) {
        const tree = Tree.open(root, ctx.env);
        // an archive: only what is rewritten by rules (participant-names, app-shapes, street-places) — nobody reads there,
        // nothing of an agent said (edit-decisions, woken-waits are of an agent's work)
        const archive = archiveHere(tree);
        const waits = (pendingFixes(tree, fixEnv(ctx, tree)) ?? []).filter((s) => !archive || quietCheck(s.check)).reduce((n, s) => n + pendingCount(s), 0);
        items.push({
          key: "3",
          ...shaped(t("ui.maintenance.fixes", { state: waits ? t("ui.maintenance.fixes.waits", { n: waits }) : "" }), { as: "value" }),
          act: async () => {
            // (an archive: its checks are those that rewrite alone) — the way here above it: the command runs on its own
            ctx.io.stdout(`\n${crumbLine(ctx.crumbs, ctx.style)}\n\n`);
            await run(waits ? ["fixes", "run"] : ["fixes"]);
            await pause(ctx, lang);
          },
        });
      }
      if (newer)
        items.push({
          key: "4",
          label: t("ui.menu.update", { version: newer }),
          act: async () => {
            if ((await run(["update"])) !== 0) return;
            // this menu is still the old strom: the new one starts with the next strom
            if (!replacedOnDisk(VERSION)) return;
            ctx.io.stdout(t("ui.update.restart", { shortcut: shortcutName(lang) }) + "\n");
            return "quit";
          },
        });
      // what to back up: the one folder with every research and the shared images, its size, or a research packed (strom backup)
      items.push({
        key: "5",
        ...shaped(t("ui.maintenance.backup")),
        act: async () => {
          await run(["backup"]);
          await pause(ctx, lang);
        },
      });
      // a problem to report: one ZIP to send, nothing of the family tree's people (strom error asks where and what)
      items.push({
        key: "6",
        ...shaped(t("ui.maintenance.report")),
        act: async () => {
          await run(["error"]);
          await pause(ctx, lang);
        },
      });
      return { title: t("ui.maintenance.title"), items };
    },
    { fixed: true },
  );
}

/**
 * The condition the agent works alone under (run.gate), picked by the person: the gates there are (strom's claude-usage
 * only where Claude Code is), what each is given, none — set through strom config (the person's yes). The settings'
 * item, and the Strom app's link to work on the queue where none is set.
 */
export async function chooseGate(ctx: Context, run: Run, lang: string, root: string | undefined): Promise<void> {
  const t = translator(lang);
  const out = (line: string) => ctx.io.stdout(line + "\n");
  ctx.settings.reload();
  const shared = ctx.settings.shared()?.value;
  if (!shared) return;
  const tree = root ? Tree.open(root, ctx.env).config : undefined;
  const set = ctx.settings.runGate();
  ensureGatesDir(shared);
  // strom's claude-usage asks Claude Code: offered only where it is
  const claude = claudeHere(ctx, tree);
  const gates = listGates(shared).filter((g) => g.name !== "claude-usage" || claude || loadGateName(set ?? "") === g.name);
  out(t("ui.alone.gate.about"));
  // none, and switched off by the person (run.gate off: nothing watches the use; the yes to it asked by strom config)
  const off = ctx.settings.runGateOff();
  const current = set ? gates.findIndex((g) => g.name === loadGateName(set)) : off ? gates.length + 1 : gates.length;
  const i = await ctx.choose(
    t("ui.alone.gate.pick"),
    [...gates.map((g) => ({ label: g.manifest.title ?? g.name })), { label: t("ui.settings.gate.none") }, { label: t("ui.settings.gate.off") }],
    current >= 0 ? current : gates.length + 2,
    {
      back: t("ui.browse.back"),
    },
  );
  if (i === undefined) return;
  if (i === gates.length) {
    if (set || off) await run(["config", "unset", "run.gate"], true);
    return;
  }
  if (i === gates.length + 1) {
    if (!off) await run(["config", "set", "run.gate", "off"], true);
    return;
  }
  const g = gates[i]!;
  const had = set && loadGateName(set) === g.name ? set.trim().split(/\s+/u).slice(1).join(" ") : undefined;
  let given = "";
  for (;;) {
    given = (await ctx.ask(t(g.name === "claude-usage" ? "ui.alone.gate.claude" : "ui.alone.gate.args"), had ?? (g.name === "claude-usage" ? "10" : ""))).trim();
    // claude-usage takes a whole number of points (0–99), as the gate reads it; anything else would stop every run
    if (pointsProblem(g.name, given.split(/\s+/u).filter(Boolean)) === undefined && capProblem(given.split(/\s+/u).filter(Boolean)) === undefined) break;
    out(t("ui.alone.gate.bad"));
    if (ctx.io.answers !== undefined && ctx.io.answers.length === 0) return;
  }
  if (given === "0" && g.name !== "claude-usage") return;
  const spec = [g.name, given].filter(Boolean).join(" ");
  if (spec !== set) await run(["config", "set", "run.gate", spec], true);
}

/** The agent working alone: how long one session may take, and the condition it works on under (run.gate). */
async function alone(ctx: Context, run: Run, lang: string, root: string | undefined): Promise<void> {
  const t = translator(lang);
  const out = (line: string) => ctx.io.stdout(line + "\n");
  await subMenu(ctx, lang, () => {
    ctx.settings.reload();
    const shared = ctx.settings.shared()?.value;
    const tree = root ? Tree.open(root, ctx.env).config : undefined;
    const minutes = ctx.settings.number("run.minutes", tree, DEFAULT_RUN_MINUTES);
    const set = ctx.settings.runGate();
    const items: Item[] = [
      {
        key: "1",
        label: t("ui.alone.minutes", { minutes }),
        act: async () => {
          for (;;) {
            const a = (await ctx.ask(t("ui.alone.minutes.ask"), String(minutes))).trim();
            if (a === "0" || a === String(minutes)) return;
            const n = Number(a);
            // a tree with a time of its own: the change is for it, else it would not show
            const own = root ? ctx.settings.resolve("run.minutes", tree)?.source === "tree" : false;
            if (Number.isInteger(n) && n >= 5 && n <= 600) return void (await run(["config", "set", "run.minutes", String(n), ...(own ? ["--for-tree"] : [])], true));
            out(t("ui.alone.minutes.bad"));
            if (ctx.io.answers !== undefined && ctx.io.answers.length === 0) return;
          }
        },
      },
    ];
    if (shared)
      items.push({
        key: "2",
        label: t("ui.alone.gate", { gate: set ? gateLabel(shared, set) : t(ctx.settings.runGateOff() ? "ui.settings.gate.off" : "ui.settings.gate.none") }),
        act: async () => {
          // with a condition set: the condition, or what happens when it would not start work started by hand
          // (run.gate.anyway) — the nine numbers of this menu are taken, so a choice of two here; 0 back
          if (!set) return chooseGate(ctx, run, lang, root);
          const anyway = ctx.settings.runGateAnyway();
          const i = await ctx.choose(
            t("ui.alone.gate.what"),
            [
              { label: t("ui.alone.gate.which", { gate: gateLabel(shared, set) }) },
              { label: t("ui.alone.anyway", { state: t(anyway === "start" ? "ui.alone.anyway.start" : "ui.alone.anyway.ask") }) },
            ],
            0,
            { back: t("ui.browse.back") },
          );
          if (i === undefined) return;
          if (i === 0) return chooseGate(ctx, run, lang, root);
          await gateAnywayStep(ctx, run, lang);
        },
      });
    // Without the person's own add-ons (skills, plugins, MCP servers) — only for an agent that has the switches (nearly
    // always here: before the test of a gate, which shows only with one set); a tree with a value of its own: the
    // change is for it, else it would not show. Enter keeps what is.
    const agent = ctx.settings.agent(tree).value;
    if (ADDON_SWITCHES.includes(agent)) {
      const clean = !ctx.settings.agentAddons(tree);
      items.push({
        key: "4",
        label: t("ui.alone.addons", { state: t(clean ? "ui.settings.on" : "ui.settings.off") }),
        act: async () => {
          out(t("ui.alone.addons.about"));
          if (!(await ctx.confirm(t(clean ? "ui.alone.addons.off" : "ui.alone.addons.on"), false))) return;
          const own = root ? ctx.settings.resolve("agent.addons", tree)?.source === "tree" : false;
          await run(["config", "set", "agent.addons", clean ? "on" : "off", ...(own ? ["--for-tree"] : [])], true);
        },
      });
    }
    // the experiment of history: how often between the family research's sessions, or off — the person's choice here
    // (before the test of a gate, which shows only with one set: the numbers never move)
    const history = ctx.settings.experimentsHistory(undefined);
    items.push({
      key: "5",
      label: t("ui.alone.history", { state: history ? t(`ui.history.pace.${ctx.settings.historyPace(undefined)}` as UIKey) : t("ui.settings.off") }),
      act: () => historyMenu(ctx, run, lang, root),
    });
    // the history of each place with coordinates, looked for by itself (spec 020 K7.4): this computer's, off unless the
    // person turns it on here or from the app's link; a research may have turned it off for itself
    const places = ctx.settings.historyPlacesAuto(tree);
    items.push({
      key: "6",
      label: t("ui.alone.places", { state: t(places ? "ui.settings.on" : "ui.settings.off") }),
      act: async () => {
        if (!places && !ctx.settings.historyPlace(tree)) {
          out(t("ui.alone.places.history"));
          await pause(ctx, lang);
          return;
        }
        const tr = root ? Tree.open(root, ctx.env) : undefined;
        const gps = tr ? placesWithCoords(tr, shared) : undefined;
        out(lines(t("ui.alone.places.about"), gps ? t("ui.link.experiment.places.count", { n: gps.places, done: gps.done }) : undefined, tr ? placeCost(t, lang, tr) : undefined));
        if (!(await ctx.confirm(t(places ? "ui.alone.places.off" : "ui.alone.places.on"), false))) return;
        await run(["config", "set", "experiments.historyPlaces", places ? "off" : "on"], true);
        // turned on here: a research's own off goes with it (this computer's choice is the person's)
        if (!places && root && tree?.experimentsHistoryPlaces === "off") await run(["config", "unset", "experiments.historyPlaces", "--for-tree"], true);
      },
    });
    // work off the lines (spec 036, 038 K7, core/offline.ts): a submenu — when (occasional by default), lines proposed
    // for a branch that grows, the branches and tasks with a choice of their own
    const offLine = ctx.settings.offLine(tree);
    items.push({
      key: "9",
      label: t("ui.alone.offline", { state: t(`ui.alone.offline.${offLine}` as UIKey) }),
      act: () => offLineMenu(ctx, run, lang, root),
    });
    // the two switches of this research (spec 020 K8): its strom.json wins over this computer's both ways
    if (root)
      for (const [key, name, on] of [
        ["7", "experiments.history", ctx.settings.historyRegions(tree)],
        ["8", "experiments.placeHistory", ctx.settings.historyPlace(tree)],
      ] as const)
        items.push({
          key,
          label: t(name === "experiments.history" ? "ui.alone.regions.tree" : "ui.alone.placeHistory.tree", { state: t(on ? "ui.settings.on" : "ui.settings.off") }),
          act: async () => {
            out(t("ui.alone.tree.about"));
            if (!(await ctx.confirm(t(on ? "ui.alone.places.off" : "ui.alone.places.on"), false))) return;
            if (name === "experiments.history" && !(await pinPlaces(run, Tree.open(root, ctx.env), ctx))) return;
            await run(["config", "set", name, on ? "off" : "on", "--for-tree"], true);
          },
        });
    if (set && shared)
      items.push({
        key: "3",
        label: t("ui.alone.test"),
        act: async () => {
          out(t("ui.alone.asking"));
          const tr = root ? Tree.open(root, ctx.env) : undefined;
          const agent = ctx.settings.agent(tr?.config).value;
          let said;
          try {
            said = askGate(loadGate(shared, set), ctx.env, { tree: tr?.root ?? "", lang: tr?.lang ?? lang, agent, model: ctx.settings.models(agent, tr?.config).lead, sessions: 0, costUsd: 0 });
          } catch (err) {
            said = { verdict: "error" as const, reason: (err as Error).message };
          }
          const at =
            said.verdict === "wait" && said.waitMs
              ? new Date(Date.now() + said.waitMs).toLocaleString(lang, { weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" })
              : "";
          out(t(`ui.alone.said.${said.verdict}` as UIKey, { at, reason: said.reason ? ` — ${said.reason}` : "" }));
          await pause(ctx, lang);
        },
      });
    return { title: t("ui.alone.title"), items };
  });
}

/**
 * The books most tasks need (Settings → Archives → Books, spec 105): from how many tasks a book is offered to download
 * by hand (books.minTasks), and whether the next session goes on in the book the last one read (queue.sameBook). Both
 * are the research's own (its strom.json), as the Strom app sets them.
 */
async function booksSettings(ctx: Context, run: Run, lang: string, root: string): Promise<"quit" | void> {
  const t = translator(lang);
  const out = (line = "") => ctx.io.stdout(line + "\n");
  return subMenu(
    ctx,
    lang,
    () => {
      ctx.settings.reload();
      const tree = Tree.open(root, ctx.env).config;
      const min = ctx.settings.booksMinTasks(tree);
      const same = ctx.settings.sameBook(tree);
      return {
        title: t("ui.books.settings.title"),
        items: [
          {
            key: "1",
            label: t("ui.books.min", { n: min }),
            act: async () => {
              out(t("ui.books.min.about", { n: BOOKS_MIN_TASKS }));
              for (;;) {
                const a = (await ctx.ask(t("ui.books.min.ask", { max: BOOKS_MIN_TASKS_MAX }), String(min))).trim();
                if (a === "0" || a === String(min)) return;
                const n = Number(a);
                if (Number.isInteger(n) && n >= 1 && n <= BOOKS_MIN_TASKS_MAX) return void (await run(["config", "set", "books.minTasks", String(n), "--for-tree"], true));
                out(t("ui.books.min.bad", { max: BOOKS_MIN_TASKS_MAX }));
                if (ctx.io.answers !== undefined && ctx.io.answers.length === 0) return;
              }
            },
          },
          {
            key: "2",
            ...shaped(t("ui.books.same", { state: t(same ? "ui.settings.on" : "ui.settings.off") }), { as: "value", to: t(same ? "ui.switch.off" : "ui.switch.on") }),
            act: async () => {
              out(t("ui.books.same.about", { max: SAME_BOOK_MAX }));
              if (!(await ctx.confirm(t(same ? "ui.books.same.off" : "ui.alone.places.on"), false))) return;
              await run(["config", "set", "queue.sameBook", same ? "no" : "yes", "--for-tree"], true);
            },
          },
        ],
      };
    },
    { fixed: true },
  );
}

/**
 * The work off the lines (Settings → the agent working alone → Work off the lines, spec 038 K7): when it comes — each
 * choice with what it does and how many open tasks it decides —, whether a line is proposed for a branch that grows,
 * and the branches and tasks the person gave a choice of their own, each back to the default. A research with a value
 * of its own: the change is for it, else this computer's. The numbers never move: what shows only sometimes comes last.
 */
async function offLineMenu(ctx: Context, run: Run, lang: string, root: string | undefined): Promise<"quit" | void> {
  const t = translator(lang);
  const out = (line = "") => ctx.io.stdout(line + "\n");
  const own = (key: string, tree: TreeConfig | undefined) => (root ? ctx.settings.resolve(key, tree)?.source === "tree" : false);
  out(t("ui.alone.offline.about"));
  return subMenu(
    ctx,
    lang,
    () => {
      ctx.settings.reload();
      const tr = root ? Tree.open(root, ctx.env) : undefined;
      const tree = tr?.config;
      const mode = ctx.settings.offLine(tree);
      const suggest = ctx.settings.suggestLines(tree);
      const view = tr ? offLineView(tr, ctx.settings) : undefined;
      const branches = view?.branches.filter((b) => b.own) ?? [];
      const turns = tr ? tr.list<Task>("task").filter((x) => x.state === "open" && x.queueAt) : [];
      const title = !tr ? t("ui.offline.title") : view ? t("ui.offline.title.tree", { tasks: view.tasks, queued: view.queued }) : t("ui.offline.title.one");
      const items: Item[] = [
        {
          key: "1",
          label: t("ui.offline.when", { state: t(`ui.alone.offline.${mode}` as UIKey) }),
          act: async () => {
            const n = tr && view ? byTree(tr) : undefined;
            const share = ctx.settings.offLineShare(tree);
            const i = await ctx.choose(
              t("ui.alone.offline.pick"),
              OFF_LINE_CHOICES.map((c) => ({ label: capital(t(`ui.alone.offline.${c}` as UIKey)), extra: `${t(`ui.offline.says.${c}` as UIKey, { share })}${n === undefined ? "" : ` · ${t("ui.offline.tasks", { n })}`}` })),
              OFF_LINE_CHOICES.indexOf(mode),
              { back: t("ui.browse.back") },
            );
            if (i === undefined || OFF_LINE_CHOICES[i] === mode) return;
            await run(["config", "set", "queue.offLine", OFF_LINE_CHOICES[i]!, ...(own("queue.offLine", tree) ? ["--for-tree"] : [])], true);
          },
        },
        {
          key: "2",
          label: t(mode === "never" ? "ui.offline.suggest.idle" : "ui.offline.suggest", { state: t(suggest.on ? "ui.settings.on" : "ui.settings.off") }),
          act: async () => {
            // with never nothing off the lines is taken: no branch grows into the queue, nothing proposed — said so
            out(mode === "never" ? t("ui.offline.suggest.never") : t("ui.offline.suggest.about", { tasks: suggest.tasks, persons: suggest.persons, days: suggest.againDays }));
            if (!(await ctx.confirm(t(suggest.on ? "ui.offline.suggest.off" : "ui.offline.suggest.on"), false))) return;
            await run(["config", "set", "queue.suggestLines", suggest.on ? "no" : "yes", ...(own("queue.suggestLines", tree) ? ["--for-tree"] : [])], true);
          },
        },
      ];
      if (tr && branches.length)
        items.push({ key: "3", label: t("ui.offline.branches", { n: branches.length }), act: () => ownBranches(ctx, run, lang, tr, branches, mode) });
      if (tr && turns.length)
        items.push({ key: "4", label: t("ui.offline.turns", { n: turns.length }), act: () => ownTurns(ctx, run, lang, tr, turns) });
      return { title, items };
    },
    { fixed: true },
  );
}

/** A person of a branch for the person reading: "Anna Lhotáková [P0004]". */
const whoIs = (tree: Tree, id: string) => {
  const p = tree.get<Person>(id);
  return p ? `${displayName(p)} [${id}]` : id;
};

/** The branches with a choice of their own: one picked, said how it hangs on a line, back to the tree's choice on a yes. */
async function ownBranches(ctx: Context, run: Run, lang: string, tree: Tree, branches: BranchView[], mode: OffLine): Promise<void> {
  const t = translator(lang);
  const out = (line = "") => ctx.io.stdout(line + "\n");
  const how = (b: BranchView) => (b.mode === "line" ? t("ui.offline.branch.line", { line: tree.get<Research>(b.line ?? "")?.name ?? b.line ?? "" }) : t(`ui.alone.offline.${b.mode}` as UIKey));
  const i = await ctx.choose(
    t("ui.offline.branches.pick"),
    branches.map((b) => ({ label: `${whoIs(tree, b.person)} – ${how(b)} · ${t("ui.offline.tasks", { n: b.tasks.length })}` })),
    branches.length,
    { back: t("ui.browse.back") },
  );
  if (i === undefined) return;
  const b = branches[i]!;
  out(t("ui.offline.via", { who: whoIs(tree, b.via.person), rel: t(`ui.offline.rel.${b.via.rel}` as UIKey) }));
  if (!(await ctx.confirm(t("ui.offline.default.branch", { mode: t(`ui.alone.offline.${mode}` as UIKey) }), false))) return;
  if ((await run(["offline", "set", b.id, "--default"], true)) !== 0) return;
  out(t("ui.offline.default.done"));
}

/** The tasks with a turn of their own (next, last): one picked, back to the queue's own order on a yes. */
async function ownTurns(ctx: Context, run: Run, lang: string, tree: Tree, tasks: Task[]): Promise<void> {
  const t = translator(lang);
  const out = (line = "") => ctx.io.stdout(line + "\n");
  const i = await ctx.choose(
    t("ui.offline.turns.pick"),
    tasks.map((x) => ({ label: `${humanTask(tree, x.what, lang, { asWritten: true })} [${x.id}] – ${t(x.queueAt!.do === "next" ? "ui.offline.turn.next" : "ui.offline.turn.last")}` })),
    tasks.length,
    { back: t("ui.browse.back") },
  );
  if (i === undefined) return;
  if (!(await ctx.confirm(t("ui.offline.default.task"), false))) return;
  if ((await run(["task", "order", tasks[i]!.id, "--default"], true)) !== 0) return;
  out(t("ui.offline.default.done"));
}

/**
 * The history (Settings → the agent working alone → History): how often, the kinds of events looked for (history.kinds,
 * spec 035), and — in a research — the history aligned with them (strom history align: what it would do said first).
 */
async function historyMenu(ctx: Context, run: Run, lang: string, root: string | undefined): Promise<"quit" | void> {
  const t = translator(lang);
  return subMenu(ctx, lang, () => {
    ctx.settings.reload();
    const tree = root ? Tree.open(root, ctx.env).config : undefined;
    const on = ctx.settings.experimentsHistory(undefined);
    const kinds = ctx.settings.historyKinds(tree);
    const items: Item[] = [
      {
        key: "1",
        label: t("ui.history.menu.pace", { state: on ? t(`ui.history.pace.${ctx.settings.historyPace(undefined)}` as UIKey) : t("ui.settings.off") }),
        act: async () => {
          const h = await chooseHistory(ctx, t("ui.setup.history"), historySuggested(ctx), { back: t("ui.browse.back") });
          if (!h) return;
          // the person's answer: the menu's question after an update never comes
          markHistoryAsked(ctx);
          ctx.settings.save();
          await applyHistory(ctx, run, h);
        },
      },
      {
        key: "2",
        label: t("ui.history.menu.kinds", { kinds: kindsLabel(lang, kinds) }),
        act: () => kindsMenu(ctx, run, lang, root),
      },
    ];
    if (root) items.push({ key: "3", label: t("ui.history.menu.align"), act: async () => void (await run(["history", "align"])) });
    // what the history looks for by itself (spec 171 O1): by itself, or only what is planned — for the research when it
    // has a value of its own, else for this computer; by itself again is asked (it costs sessions)
    const mode = ctx.settings.historyMode(tree);
    const own = !!root && ctx.settings.resolve("experiments.historyMode", tree)?.source === "tree";
    items.push({
      key: "4",
      label: t("ui.history.menu.mode", { state: t(`ui.history.mode.${mode}` as UIKey) }),
      act: async () => void (await run(["config", "set", "experiments.historyMode", mode === "auto" ? "planned" : "auto", ...(own ? ["--for-tree"] : [])], true)),
    });
    return { title: t("ui.history.menu.title"), items };
  });
}

/** The kinds looked for, in a few words: all, none, or their names. */
function kindsLabel(lang: string, kinds: readonly string[]): string {
  return !kinds.length ? ui(lang, "ui.history.kinds.none") : allKinds(kinds) ? ui(lang, "ui.history.kinds.all") : kindNames(lang, kinds);
}

/**
 * Each kind of event on or off, one number each (nine kinds: the menu's nine): through strom config set history.kinds,
 * as the person would type it — for the research when it has kinds of its own, else for this computer. A kind turned on
 * is asked (it costs sessions); the value written says what was meant: the kinds looked for, or all but those left out.
 */
async function kindsMenu(ctx: Context, run: Run, lang: string, root: string | undefined): Promise<"quit" | void> {
  const t = translator(lang);
  let told = false;
  return subMenu(
    ctx,
    lang,
    () => {
      ctx.settings.reload();
      const tree = root ? Tree.open(root, ctx.env).config : undefined;
      const own = !!root && ctx.settings.resolve("history.kinds", tree)?.source === "tree";
      if (!told) {
        told = true;
        ctx.io.stdout(`${t(own ? "ui.history.kinds.about.tree" : "ui.history.kinds.about")}\n`);
      }
      const kinds = ctx.settings.historyKinds(tree);
      return {
        title: t("ui.history.kinds.title"),
        items: EVENT_KINDS.map((k, i) => ({
          key: String(i + 1),
          label: t("ui.history.kinds.item", { kind: t(`ui.history.kind.${k}` as UIKey), state: t(kinds.includes(k) ? "ui.settings.on" : "ui.settings.off") }),
          act: async () => {
            const next = kinds.includes(k) ? kinds.filter((x) => x !== k) : EVENT_KINDS.filter((x) => x === k || kinds.includes(x));
            await run(["config", "set", "history.kinds", kindsValue(next), ...(own ? ["--for-tree"] : [])], true);
          },
        })),
      };
    },
    { fixed: true },
  );
}

/** A value of history.kinds for these kinds: all, none, the kinds looked for, or all but the few left out. */
export function kindsValue(kinds: readonly string[]): string {
  if (allKinds(kinds)) return ALL_KINDS;
  if (!kinds.length) return NO_KINDS;
  const off = EVENT_KINDS.filter((k) => !kinds.includes(k));
  return off.length < kinds.length ? [ALL_KINDS, ...off.map((k) => `-${k}`)].join(",") : EVENT_KINDS.filter((k) => kinds.includes(k)).join(",");
}

/**
 * An installation that has never been asked about the history of the places (set up before strom had it): asked once,
 * at the menu of a research with its agent, by a person at a terminal — the setup's question, Enter "not now" (nothing
 * turns on; later in the settings). Kept as asked before the question, whatever comes of it (Ctrl-C too): never again
 * (spec 020 K1.6, Milan 28 Oct 2026). Never for an agent, --yes or STROM_NONINTERACTIVE: nothing asked, nothing kept.
 */
export async function offerHistory(ctx: Context, run: Run, lang: string): Promise<void> {
  if (!ctx.interactive || isAgent(ctx.env) || !historyOfferDue(ctx)) return;
  const t = translator(lang);
  ctx.io.stdout(`\n${t("ui.history.offer")}\n`);
  const h = await chooseHistory(ctx, t("ui.setup.history"), "off", { off: t("ui.history.offer.no") });
  if (h === undefined) return;
  // kept as asked once answered: a terminal closed on the question asks it again (found on Windows)
  markHistoryAsked(ctx);
  ctx.settings.save();
  if (h === "off") {
    ctx.io.stdout(`${t("ui.history.offer.later")}\n`);
    return;
  }
  // said as "not now" is: what turned on, and where it changes
  if (await applyHistory(ctx, run, h)) ctx.io.stdout(`${t("ui.history.offer.on", { pace: t(`ui.history.pace.${h}` as UIKey) })}\n`);
}

/**
 * History on at the pace chosen, or off (the settings): through strom config set, as the person would type it — the
 * pace first, so turning it on asks nothing more. false: a step of it did not go through (it said why).
 */
async function applyHistory(ctx: Context, run: Run, choice: HistoryPace | "off"): Promise<boolean> {
  const on = ctx.settings.experimentsHistory(undefined);
  if (choice === "off") return on ? (await run(["config", "set", "experiments.history", "off"], true)) === 0 : true;
  if (choice !== ctx.settings.historyPace(undefined) || ctx.settings.config.experimentsHistoryPace === undefined)
    if ((await run(["config", "set", "experiments.historyPace", choice], true)) !== 0) return false;
  return on || (await run(["config", "set", "experiments.history", "on"], true)) === 0;
}

/** The gate's name in "claude-usage 10". */
function loadGateName(spec: string): string {
  return spec.trim().split(/\s+/u)[0] ?? "";
}

/** Hooks: which there are, each turned on or off by the person here; none yet: how to make one. */
async function hooks(ctx: Context, run: Run, lang: string, shared: string): Promise<void> {
  const t = translator(lang);
  ensureHooksDir(shared);
  if (!listHooks(shared).length) {
    ctx.io.stdout(t("ui.hooks.none", { readme: ctx.display(path.join(hooksDir(shared), "README.md")) }) + "\n");
    return pause(ctx, lang);
  }
  await subMenu(ctx, lang, () => {
    ctx.settings.reload();
    const items: Item[] = listHooks(shared).map((h, k) => ({ h, k, state: hookState(ctx.settings.config, h, shared) })).map(({ h, k, state }) => ({
      key: String(k + 1),
      label: t(state === "off" ? "ui.hooks.off" : state === "changed" ? "ui.hooks.changed" : "ui.hooks.on", { name: h.manifest.title ?? h.name }),
      act: async () => {
        // on: the command says what it will be told and asks a yes itself (off needs none)
        await run(["hook", state === "on" || state === "unpinned" ? "off" : "on", h.name], true);
      },
    }));
    return { title: t("ui.hooks.title"), items };
  });
}

/** Archives: the person's logins to portals (typed here, kept on this computer), and whether downloaders ask first. */
async function archives(ctx: Context, run: Run, lang: string, shared: string | undefined, root: string | undefined): Promise<void> {
  const t = translator(lang);
  // what an item says before its question: wrapped under its text on a person's terminal, a line apart from the question
  const out = (said: string) => ctx.io.stdout(said.split("\n").flatMap((l) => saidLines(l, ctx.style)).join("\n") + "\n");
  const about = (said: string) => out(`${said}\n`);
  await subMenu(ctx, lang, () => {
    ctx.settings.reload();
    const saved = loadLogins(ctx.env);
    const connectors = listConnectors(shared, ctx.env);
    const consent = ctx.settings.connectorsConsent();
    const treeConfig = root ? Tree.open(root, ctx.env).config : undefined;
    const agent = ctx.settings.agent(treeConfig).value;
    const always = ctx.settings.resolve("agent.browser", treeConfig)?.value === "always";
    const via = (c: Connector) => (byHandOnly(c) ? "manual" : routeOf(ctx.env, c).via);
    // Each downloader on a line of its own: how its images come, and its login where it can use one.
    const lines = connectors.map((c) => {
      const login = !c.manifest.login ? "" : `; ${saved[c.name] ? t("ui.archives.login.saved", { date: saved[c.name]!.at.slice(0, 10) }) : t("ui.archives.login.none")}`;
      // what its archive's terms let it do here, the person's decision and since when, the pace (read only: the commands change it)
      const state = archiveState(ctx, lang, c);
      // an archive only a person's browser goes to: its state says the way (never "directly", a route it cannot take there);
      // a downloader not written yet has none
      const how = (browserOnlyHere(ctx, c) && state) || unwritten(c) ? "" : t(`ui.archives.via.${via(c)}` as UIKey);
      return `  • ${c.manifest.title ?? c.name} — ${[how, login.replace(/^; /, ""), state].filter(Boolean).join("; ")}`;
    });
    // Through the browser: only Claude Code can, with the Claude in Chrome extension — said as it is here.
    const browser = connectors.filter((c) => via(c) === "browser");
    const names = browser.map((c) => c.manifest.title ?? c.name).join(", ");
    const ext = browser.length && agent === "claude" ? claudeInChrome(ctx.env).extension : [];
    const browserLine = !browser.length
      ? undefined
      : agent !== "claude"
        ? t("ui.browser.agent", { names, agent: PROFILES[agent]?.name ?? agent })
        : ext.length
          ? t("ui.archives.browser.ok", { browsers: ext.join(", ") })
          : t("ui.browser.noext", { names, url: CLAUDE_IN_CHROME_URL });
    const withLogin = connectors.filter((c) => c.manifest.login);
    const title = connectors.length
      ? [t("ui.archives.title"), ...lines, "", ...(browserLine ? [browserLine] : []), t(withLogin.length ? "ui.archives.login.how" : "ui.archives.login.nobody"), ""].join("\n")
      : `${t("ui.archives.empty")}\n`;
    // A downloader that can take either way: switched here (the agents' permissions follow).
    const switchable = connectors.filter((c) => via(c) !== "manual" && routesOf(c).includes("browser") && routesOf(c).includes("direct"));
    const items: Item[] = [
      {
        key: "1",
        ...shaped(t("ui.archives.consent", { state: t(consent ? "ui.settings.on" : "ui.settings.off") }), { as: "value", to: t(consent ? "ui.switch.off" : "ui.switch.on") }),
        act: async () => {
          about(t("ui.archives.consent.about"));
          // off: the command asks the person's yes itself (Enter says no) — asked once
          if (consent) await run(["config", "set", "connectors.consent", "off"], true);
          else if (await ctx.confirm(t("ui.archives.consent.on"), false)) await run(["config", "set", "connectors.consent", "on"], true);
        },
      },
      // The browser for the agent in every session: Claude Code's alone, shown only when it does the research and is here.
      ...(claudeHere(ctx, treeConfig)
        ? [
            {
              key: "b",
              ...shaped(t("ui.archives.agentbrowser", { state: t(always ? "ui.archives.agentbrowser.always" : "ui.archives.agentbrowser.archives") }), {
                as: "value",
                to: t(always ? "ui.archives.agentbrowser.archives" : "ui.archives.agentbrowser.always"),
              }),
              act: async () => {
                about(t("ui.archives.agentbrowser.about"));
                if (await ctx.confirm(t(always ? "ui.archives.agentbrowser.off" : "ui.archives.agentbrowser.on"), false))
                  await run(always ? ["config", "unset", "agent.browser"] : ["config", "set", "agent.browser", "always"], true);
              },
            },
          ]
        : []),
      ...switchable.map((c) => {
        const next = via(c) === "browser" ? "direct" : "browser";
        const name = c.manifest.title ?? c.name;
        // the way it takes now first, then where the item switches it — never an action read as the state
        return {
          key: "s",
          // the archive's name (its first 40 characters), the way now in the column of values, where it switches faintly
          label: shortLabel(name, LABEL_MAX),
          value: t(next === "browser" ? "ui.archives.way.direct" : "ui.archives.way.browser"),
          extra: `→ ${t(next === "browser" ? "ui.archives.way.to.browser" : "ui.archives.way.to.direct")}`,
          act: async () => {
            about(t(next === "browser" ? "ui.archives.browser.about" : "ui.archives.direct.about"));
            if (!(await ctx.confirm(t(next === "browser" ? "ui.archives.switch.browser" : "ui.archives.switch.direct"), false))) return;
            if ((await run(["connector", "use", c.name, "--via", next], true)) === 0) out(t(`ui.archives.now.${next}` as UIKey, { title: name }));
          },
        };
      }),
      // the permission for each archive's images: slowly, through the browser, by hand — or forgotten
      ...(connectors.length || signedHere(ctx).length ? [{ key: "p", label: t("ui.archives.permissions"), act: async () => archivePermissions(ctx, run, lang, root) }] : []),
      ...withLogin.map((c) => ({
        key: "l",
        label: t(saved[c.name] ? "ui.archives.login.change" : "ui.archives.login.save", { title: c.manifest.title ?? c.name }),
        act: async () => void (await run(["login", c.name])),
      })),
    ];
    // the books most tasks need (spec 105): from how many tasks one is offered, the next session in the same book —
    // last, so that the numbers of the archives' own items never move; at most nine with it
    const books: Item[] = root && treeConfig
      ? [
          {
            key: "k",
            ...shaped(t("ui.archives.books", { n: ctx.settings.booksMinTasks(treeConfig), state: t(ctx.settings.sameBook(treeConfig) ? "ui.settings.on" : "ui.settings.off") })),
            act: async () => void (await booksSettings(ctx, run, lang, root)),
          },
        ]
      : [];
    return { title, items: [...items.slice(0, 9 - books.length), ...books] };
  });
}

/** A state said as an option's label: its first letter a capital ("never" → "Never"). */
function capital(s: string): string {
  return s.charAt(0).toLocaleUpperCase() + s.slice(1);
}
