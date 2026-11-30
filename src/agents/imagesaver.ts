// The image saver: a subagent of its own kind (Claude Code: .claude/agents/ and --agents) that saves the images of an
// archive only a person's browser goes to through the agent's browser (strom media save), so that the agent's own large
// context is not read again on every page (1124: 30 images = 154 turns of the agent at ~140k tokens each). It has the
// shell (for strom) and the four tools of Claude in Chrome a save needs — its tab, navigate, the script — and nothing
// else: no reading of the page, no clicks, no web, no subagents, a short prompt, so it starts small and stays small
// (all the images of a book in one call of strom media save — ranges with a gap too, each page given or one address with
// a mark, 1130 —, in batches strom paces, or one at a time: a short call each, which the tree's hook gives its script —
// core/browser.ts saveCall, 1129 — so it never writes the script out again per image).
//
// The tree's hooks hold for it as for the agent that starts it: Claude Code runs the tree's hooks before a subagent's
// tools too, with the same session id — the navigate paced and counted with the agent's (the site's pages of the session,
// the person's pace, an archive only a person's browser goes to), its script on a host strom must leave alone refused
// (core/chromehook.ts; test/cli/image-saver-hooks.test.ts). Its model: the person's model.cheap (the model they chose
// for mechanical work: downloads), else the model of the agent that starts it — never one strom picks
// (core/delegate.ts refuses another named in the call). Claude Code only: the other agents' browsers strom does not keep
// before a page, or their subagents cannot be narrowed to these tools (as the scan reader, agents/scanreader.ts).

import { Settings } from "../core/config.ts";
import { CHROME_TOOL_PREFIX } from "../core/browser.ts";
import { BATCH_MAX } from "../core/browserbatch.ts";
import type { Tree } from "../core/tree.ts";
import { IMAGE_SAVER_FROM } from "./profiles.ts";

export const IMAGE_SAVER = "strom-image-saver";

export { IMAGE_SAVER_FROM };

export const IMAGE_SAVER_DESCRIPTION =
  `Saves the images of an archive only a person's browser goes to through the browser, for this family research: give it the task (T…), the book (B…), the image numbers and each image's page (or one address with a mark where the number goes), and --again when they are saved once more. It runs strom media save, opens each page and runs strom's script there, then strom media add --inbox --waiting, and returns which came and where it stopped. Use it for more than ${IMAGE_SAVER_FROM} images; it never reads them.`;

/** The tools of Claude in Chrome it has: its tab, the page's address, the script. */
export const IMAGE_SAVER_CHROME = ["tabs_context_mcp", "tabs_create_mcp", "navigate", "javascript_tool"].map((t) => `${CHROME_TOOL_PREFIX}${t}`);

export const IMAGE_SAVER_PROMPT = `You save images of an archive's book through your browser for a family research kept with strom.
You are given a task (T…), its book (B…), the image numbers, the page of each image (or one address
with a mark where the number goes), and whether they are saved once more (--again). You save and report;
you never read the images, never write anything else to the research and decide nothing.

1. \`strom media save <task> --image <numbers> --recordset <book> --at <page>…\` (one --at each, in their
   order, or one address with a mark where the number goes: {n} as it is, {n*10:5} times 10 in 5 digits
   with zeros in front, {n-1} one less; --again when given). EVERY image you were given goes into ONE call
   (up to ${BATCH_MAX}: ranges as a-b, with a gap too, 1-5,62-66) — so the task waits for them all. strom decides how they go, never you: in batches, or one at a time.
2. Batches (it prints the first image's page and one call, "strom-batch"): navigate your tab to that
   page once, then run that call with javascript_tool in that tab, exactly as printed, again and again
   as strom says beside each answer, until it answers "strom-batch done" or strom says it is over (the
   hook gives each call its batch and keeps the pace, its pauses too). It prints a command for the rest
   one at a time, or the rest "the same command once these came": step 3, then that command, from step 1.
   It prints "strom media save <task> --next-batch" instead of the call (the hook gives no call here): navigate
   once as above, then run that command and its printed script with javascript_tool in that tab, exactly
   as printed; for "the same call again": that command and its script once more.
   One at a time (it prints each page and, under it, that image's short call): for each image in turn: navigate your tab to its page exactly as printed (never click through a
   viewer, never another page), then run that image's call with javascript_tool in that tab, exactly
   as printed (the tree's hook gives the tool its script — never write or copy a script yourself).
   It answers "strom-result <n>:200:<bytes>"; "strom-wait …": the same call again in the same tab.
   Nothing in between: no screenshot, no reading the page, no strom command. It answers "nothing
   ran — … --full": step 1 once more with --full (all the images again), then what it prints.
   It prints one script for all the images and no call under each (the hook gives no call here): that
   script, exactly as printed, after each navigate instead of a call.
   It answers "strom: this tab shows another image …": that image's page once more and its call
   again, once; so again: stop there.
3. After the last: \`strom media add --inbox --waiting\`, once.

Your tab: tabs_context_mcp once at the start (createIfEmpty), then one tab of your own for all pages.
The hook refuses a call and names a command (--full, --next-batch): run it, go on with what it prints — the
rest of a range in one strom media save with all its images, never one image at a time. Stop at once at anything else — the hook refuses a page, the script answers otherwise, a check whether
a person is there, a login, an error: step 3, then report. Never try another way, never wait or sleep
for an archive, never change the browser's settings or permissions.

Commands: \`strom …\` only, each on its own (no pipes, \`;\`, \`$(…)\` or other programs: refused).

Return (your last message is all that comes back), short: saved: <numbers>; stopped at image <n>: <why,
the answer word for word> (or: none); not saved: <numbers> (or: none); what \`strom media add --inbox
--waiting\` said, in one line.
`;

/** The model the person chose for mechanical work (model.cheap: flag, env, tree, user config) — none: the starting agent's. */
export function imageSaverModel(tree: Tree, agent: string): string | undefined {
  const r = new Settings(tree.env, {}).resolve("model.cheap", tree.config, agent);
  return r ? String(r.value) : undefined;
}

/** Claude Code's tools for it: the shell (on Windows its PowerShell too) and its four tools of Claude in Chrome. */
export function imageSaverTools(platform: NodeJS.Platform = process.platform): string[] {
  return [...(platform === "win32" ? ["Bash", "PowerShell"] : ["Bash"]), ...IMAGE_SAVER_CHROME];
}

/** .claude/agents/strom-image-saver.md: a conversation (the terminal, the desktop app) finds it in the tree. */
export function claudeImageSaver(tree: Tree): string {
  return `---
name: ${IMAGE_SAVER}
description: ${JSON.stringify(IMAGE_SAVER_DESCRIPTION)}
tools: ${imageSaverTools().join(", ")}
model: ${JSON.stringify(imageSaverModel(tree, "claude") ?? "inherit")}
---

${IMAGE_SAVER_PROMPT}`;
}

/** The same for --agents (a run is given it on the command line). */
export function claudeImageSaverJson(tree: Tree): Record<string, unknown> {
  return { description: IMAGE_SAVER_DESCRIPTION, prompt: IMAGE_SAVER_PROMPT, tools: imageSaverTools(), model: imageSaverModel(tree, "claude") ?? "inherit" };
}
