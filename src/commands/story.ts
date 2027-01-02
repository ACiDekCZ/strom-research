// story set · show — the story of a person or a couple, written from the facts
// for the family. It goes into the GEDCOM as _STORY (Strom sets it in the
// family book after the facts).

import fs from "node:fs";
import { isSharedNumber } from "../core/sharednumber.ts";
import { register } from "../cli/registry.ts";
import { lines, moreLine, paginate, table, truncate } from "../cli/format.ts";
import { approveStory, discardStoryDraft, restoreStory, retractStory, setStory, findEventOwner } from "../core/actions.ts";
import { UsageError } from "../core/errors.ts";
import { isAgent } from "../core/which.ts";
import { csvOpt, normId, textOpt } from "../core/records.ts";
import { displayName, lifespan, resolvePerson } from "../core/people.ts";
import type { Event, Family, House, Person, Place } from "../core/model.ts";
import type { Tree } from "../core/tree.ts";
import { foldText } from "../core/text.ts";
import { storyRev } from "../core/storyapp.ts";
import { checkStoryHistory, historyEventLine } from "../core/pastevents.ts";
import { factLine, leadsUnnamed, sourceLine, storySources, type StoryVersion } from "../core/storykeep.ts";
import { houseFactRef, houseStoryFacts, setHouseStory } from "../core/housestory.ts";

/**
 * The one heading a story has is its title (--title). A first line "# …" is taken as the title when none is given,
 * and dropped when it only repeats it; any other "# …" line stays (the Strom app shows it as a subheading).
 */
function titleOf(text: string, title: string | undefined): { text: string; title?: string } {
  const [first = "", ...rest] = text.replace(/\r\n?/g, "\n").trimStart().split("\n");
  const heading = /^#[ \t]+(.+?)[ \t#]*$/.exec(first)?.[1]?.trim();
  if (!heading) return { text, ...(title ? { title } : {}) };
  if (!title?.trim()) return { text: rest.join("\n"), title: heading };
  return foldText(heading) === foldText(title) ? { text: rest.join("\n"), title } : { text, title };
}

/**
 * What the Strom app shows as plain text (its set: paragraphs, "## " subheadings, "- " bullets, **bold**,
 * *italic*): said, never refused. Numbered lists count only as two such lines in a row — a date may start a line.
 */
function outsideSet(text: string): string[] {
  const found: string[] = [];
  const lns = text.split("\n");
  if (/\[[^\]\n]+\]\([^)\n]+\)/.test(text)) found.push("links");
  if (lns.filter((l) => /^\s*\|.*\|\s*$/.test(l)).length >= 2) found.push("tables");
  if (lns.some((l) => /^\s*>/.test(l))) found.push("quotes (> )");
  if (/`[^`\n]+`/.test(text)) found.push("code");
  if (lns.some((l, i) => /^\s*\d+[.)]\s/.test(l) && /^\s*\d+[.)]\s/.test(lns[i + 1] ?? ""))) found.push("numbered lists");
  // "* 1831" is the sign of a birth, no bullet
  if (lns.some((l) => /^\s*[*+]\s+(?!\d)/.test(l))) found.push('bullets other than "- "');
  return found;
}

/** --drop "E0003 told in the couple's story": what (up to the first space), then why. */
function dropOpt(v: unknown): { ref: string; why: string }[] {
  return (Array.isArray(v) ? v : v === undefined ? [] : [v]).map((x) => {
    const t = String(x).trim();
    const at = t.search(/\s/u);
    const [ref, why] = at < 0 ? [t, ""] : [t.slice(0, at), t.slice(at + 1).trim()];
    return { ref: /^https?:/iu.test(ref) ? ref : normId(ref), why };
  });
}

/**
 * What a version of a story rests on, as lines: each fact with the sources it cites, then the background's sources. A
 * house's (events: its facts, houseStoryFacts): an item of the house said as the house's, with what it says.
 */
function restsOn(tree: Tree, v: StoryVersion & { history?: string[] }, history: (ids: string[] | undefined) => string[], events?: Map<string, Event>, house?: string): string[] {
  const sources = storySources(tree, v, events);
  const facts = v.facts.flatMap((f) => {
    const its = sources.filter((s) => s.facts.includes(f));
    let owner = "";
    const item = house && events?.get(f) && !/^E\d+$/u.test(f) ? events.get(f) : undefined;
    if (item) return [`  ${f} ${house} ${item.kind}${item.date ? ` ${item.date}` : ""}${item.value ? ` ${truncate(item.value, 80)}` : ""} [${item.status}]`, ...its.map((s) => `      ← ${sourceLine(s)}`)];
    try {
      owner = findEventOwner(tree, f).owner.id;
    } catch (e) {
      if (isSharedNumber(e)) return [`  ${(e as Error).message.replace(/ — nothing done$/u, "")}`];
      return [`  ${f} (no longer exists)`];
    }
    const [id, ...rest] = factLine(tree, f, events).split(" ");
    return [`  ${id} ${owner} ${rest.join(" ")}`, ...its.map((s) => `      ← ${sourceLine(s)}`)];
  });
  const background = sources.filter((s) => s.background);
  const named = sources.filter((s) => s.named);
  return [
    v.facts.length ? "rests on" : "rests on no recorded fact",
    ...facts,
    ...(background.length ? ["the background of place and time from", ...background.map((s) => `  ${sourceLine(s)}`)] : []),
    ...(named.length ? ["named in the text", ...named.map((s) => `  ${sourceLine(s)}`)] : []),
    ...(v.sources ?? []).filter((s) => !background.some((b) => b.id === s)).map((s) => `  ${s} (no longer exists)`),
    ...history(v.history),
    ...(v.dropped?.length ? ["left out on purpose of the version before", ...v.dropped.map((d) => `  ${d.ref}: ${d.why}`)] : []),
  ];
}

function owner(tree: Tree, ref: string): string {
  if (/^A\d+$/i.test(ref.trim())) return normId(ref, "house");
  return /^F\d+$/i.test(ref.trim()) ? normId(ref, "family") : resolvePerson(tree, ref).id;
}

/** The story the person read (its mark, --expect): written anew meanwhile, nothing is approved or turned down. */
function asRead(tree: Tree, id: string, expect: unknown): void {
  if (typeof expect !== "string") return;
  const st = tree.get<Person | Family | House>(id)?.story;
  if (!st || storyRev(st) !== expect.trim()) throw new UsageError(`the story of ${id} is not the one that was read: it changed meanwhile`, { hint: `strom story show ${id}`, code: "story.changed", params: { id } });
}

/** The facts of a house's story (its items and the facts of its people), when the record is a house. */
function houseFacts(tree: Tree, id: string): Map<string, Event> | undefined {
  const h = /^A\d+$/u.test(id) ? tree.get<House>(id) : undefined;
  return h?.type === "house" ? houseStoryFacts(tree, h) : undefined;
}

const WHO = "person (ID or name), family (F…) or house (A…)";

register(
  {
    path: ["story", "set"],
    summary: "Write the story of a person, a couple or a house from the facts (a draft until the user approves it)",
    group: "people",
    tree: true,
    writes: true,
    description:
      "Every statement rests on a recorded fact: list them with --fact. Paragraphs are separated by a blank line.\n" +
      "Kept: \"## subheading\" lines, \"- \" bullet lines, **bold**, *italic*; anything else shows as plain text in the\n" +
      "Strom app. The title goes in --title (a first line \"# …\" is taken as it). Writing it again replaces it (the\n" +
      "history keeps the old one). A story the user approved is locked: written again, the new version waits beside it\n" +
      "for their approval (strom story approve), or goes (strom story discard) — the approved one stays until then.\n" +
      "Written again, nothing of the version before is lost without a word: each fact (--fact), each source of its\n" +
      "background (--source), each source and link its text named stays — a source also when a fact of the new one cites\n" +
      "it — or goes on purpose with the reason (--drop \"E… <why>\"), kept with the story; else it is refused with the list.\n" +
      "A fact told from a lead (no record read) names where it comes from in the text: the source's title.\n" +
      "A house's story (A…): its facts are the house's items (n… numbers, e… events, h… holders, r… residents: strom house\n" +
      "show A…) and the facts of the tree's people in it (E…).",
    args: [{ name: "who", description: WHO, required: true }],
    options: [
      { name: "text", type: "string", value: "<text|@file>", description: "the story, in the research language" },
      { name: "title", type: "string", value: "<text>", description: "a heading" },
      { name: "fact", type: "string", multiple: true, value: "<E…|h…>", description: "a fact it leans on — of a house also its items n…, e…, h…, r… (repeatable)" },
      { name: "source", type: "string", multiple: true, value: "<S…>", description: "a source of the background of place and time it tells — not a fact of the person (repeatable)" },
      // the history of the places in the stories (stories.history): the brief of the story says it, nothing else does
      { name: "history", type: "string", multiple: true, value: "<event>", hidden: true, description: "an event of the history of the places it tells as the background of its time, from the brief (repeatable)" },
      { name: "note", type: "string", value: "<text>", description: "your caveat: what is inferred, what is unknown" },
      { name: "drop", type: "string", multiple: true, value: "<E…|h…|S…|link> <why>", description: "written again: a fact, source or link of the version before left out on purpose, and why (repeatable)" },
      { name: "final", type: "boolean", description: "the user approved it (the user's own: refused to an agent — they approve it in the Strom app or strom → What waits)" },
    ],
    examples: [
      'strom story set P0001 --text @notes/story-P0001.md --title "The miller of Týnec" --fact E0001 --fact E0002 --note "The house is inferred from the census."',
      'strom story set P0001 --text @notes/story-P0001.md --fact E0001 --fact E0002 --drop "E0003 told in the couple\'s story"',
      'strom story set A0001 --text "The house burned down, perhaps in 1905." --title "The house by the pond" --fact e1',
    ],
    run(ctx, { args, opts }) {
      // approved is the user's word alone: an agent writes a draft, the user approves it themselves
      if (opts.final && isAgent(ctx.env))
        throw new UsageError("--final is the user's approval: an agent writes the story as a draft, the user approves it themselves", { hint: "write it without --final; tell the user it waits for their approval (the Strom app, or strom → What waits)", code: "story.final" });
      const tree = ctx.tree();
      const given = textOpt(opts.text, (p) => fs.readFileSync(ctx.resolvePath(p), "utf8"));
      if (!given?.trim()) throw new UsageError("--text is required", { hint: "--text @notes/story.md (a file) or the text itself" });
      const { text, title } = titleOf(given, opts.title as string | undefined);
      const who = owner(tree, args[0]!);
      const house = /^A\d+$/u.test(who);
      if (house && csvOpt(opts.history).length) throw new UsageError("a house's story takes no --history: what happened to the house is its timeline (e…)", { code: "story.history.house" });
      const history = house ? [] : checkStoryHistory(tree, ctx.settings.shared()?.value, who, csvOpt(opts.history), ctx.settings);
      const input = {
        text,
        title,
        sources: csvOpt(opts.source).map((s) => normId(s)),
        note: opts.note as string | undefined,
        final: Boolean(opts.final),
        drop: dropOpt(opts.drop),
      };
      const rec = house
        ? setHouseStory(tree, who, { ...input, facts: csvOpt(opts.fact).map(houseFactRef) })
        : setStory(tree, who, { ...input, facts: csvOpt(opts.fact).map((f) => normId(f)), history });
      const events = house ? houseFacts(tree, who) : undefined;
      const written = rec.story!.draft ?? rec.story!;
      const missing = written.facts.length === 0 ? "note: no --fact given — say which facts the story rests on" : undefined;
      const outside = outsideSet(written.text);
      const locked = rec.story!.draft
        ? `the user approved the story before: it stays as it is, the new version waits for them — tell them what is new in it: they approve it or keep the old one themselves (the Strom app, or strom → What waits)`
        : undefined;
      const plain = outside.length ? `note: the Strom app shows ${outside.join(", ")} as plain text — keep to paragraphs, "## " subheadings, "- " bullets, **bold**, *italic*` : undefined;
      const leads = leadsUnnamed(tree, written, events);
      const unnamed = leads.length
        ? `note: told from a lead, the text does not say where it comes from — name the source (its title) in the text:\n${leads.map((l) => `  ${l.fact} ← ${l.sources.map((x) => sourceLine(x)).join("; ")}`).join("\n")}`
        : undefined;
      return { text: lines(...tree.written.map((o) => o.summary), locked, missing, plain, unnamed), data: { story: rec.story, sources: storySources(tree, written, events) } };
    },
  },
  {
    path: ["story", "approve"],
    summary: "The user approved the story as it is: no longer a draft, locked — or the new version waiting beside it takes its place",
    group: "people",
    tree: true,
    writes: true,
    person: "Approving a story is the user's own: the Strom app, or strom → What waits — never an agent",
    description:
      "Only on the user's word (they read it and said it is right): the text stays, the draft becomes the story of the family book —\n" +
      "locked: written again, the new version waits beside it for the user. With a new version waiting, that one is approved in its place.",
    args: [{ name: "who", description: WHO, required: true }],
    options: [{ name: "expect", type: "string", value: "<mark>", description: "only the story as it was read (the Strom app's mark of it) — changed meanwhile, nothing is written" }],
    examples: ["strom story approve P0001"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const id = owner(tree, args[0]!);
      asRead(tree, id, opts.expect);
      const was = tree.get<Person | Family | House>(id)?.story;
      const rec = approveStory(tree, id);
      return { text: was?.status === "final" && !was.draft ? `${id} story was approved already` : lines(...tree.written.map((o) => o.summary)), data: { story: rec.story } };
    },
  },
  {
    path: ["story", "discard"],
    summary: "The new version of an approved story is not wanted: the approved one stays",
    group: "people",
    tree: true,
    writes: true,
    person: "Turning down the new version of an approved story is the user's own: the Strom app, or strom → What waits — never an agent",
    description: "Only on the user's word: the new version written beside the story they approved goes (the history keeps it).",
    args: [{ name: "who", description: WHO, required: true }],
    options: [{ name: "expect", type: "string", value: "<mark>", description: "only the story as it was read (the Strom app's mark of it) — changed meanwhile, nothing is written" }],
    examples: ["strom story discard P0001"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const id = owner(tree, args[0]!);
      asRead(tree, id, opts.expect);
      const rec = discardStoryDraft(tree, id);
      return { text: lines(...tree.written.map((o) => o.summary)), data: { story: rec.story } };
    },
  },
  {
    path: ["story", "retract"],
    summary: "Take a story off: kept apart with the reason, shown nowhere, put back by strom story restore",
    group: "people",
    tree: true,
    writes: true,
    person: "Taking a story off is the user's own: the Strom app (its send), or strom on the user's word — never an agent",
    description: "Only on the user's word (a story taken off in the Strom app and kept in the research, strom sync says it): seen again with strom story show <who> --history.",
    args: [{ name: "who", description: "person (ID or name) or family (F…)", required: true }],
    examples: ['strom story retract P0001 --reason "removed in the Strom app"'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const rec = retractStory(tree, owner(tree, args[0]!), opts.reason as string | undefined);
      return { text: lines(...tree.written.map((o) => o.summary)), data: { retractedStories: rec.retractedStories ?? [] } };
    },
  },
  {
    path: ["story", "restore"],
    summary: "Put back a story taken off or written over (the one there now kept apart in its place)",
    group: "people",
    tree: true,
    writes: true,
    person: "Putting a story back is the user's own: strom on the user's word — never an agent",
    description: "The last one taken off, or the n-th of strom story show <who> --history. Nothing is lost: the story there now is kept apart.",
    args: [
      { name: "who", description: "person (ID or name) or family (F…)", required: true },
      { name: "n", description: "its number among those taken off (strom story show <who> --history; the last one when none)" },
    ],
    examples: ["strom story restore P0001", 'strom story restore F0002 1 --reason "the old text was right"'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const n = args[1] === undefined ? undefined : Number(args[1]);
      const rec = restoreStory(tree, owner(tree, args[0]!), n, opts.reason as string | undefined);
      return { text: lines(...tree.written.map((o) => o.summary)), data: { story: rec.story } };
    },
  },
  {
    path: ["story", "list"],
    summary: "The stories written: whose, approved or a draft, a new version waiting for the user",
    group: "people",
    tree: true, quotes: true,
    options: [{ name: "draft", type: "boolean", description: "only those waiting for the user: drafts and new versions of approved ones" }],
    examples: ["strom story list", "strom story list --draft"],
    run(ctx, { opts }) {
      const tree = ctx.tree();
      const people = tree.list<Person>("person").filter((p) => !p.retracted && p.story);
      const families = tree.list<Family>("family").filter((f) => !f.retracted && f.story);
      const houses = tree.list<House>("house").filter((h) => !h.retracted && !h.town && h.story);
      const nameOf = (id: string) => {
        const p = tree.get<Person>(id);
        return p ? displayName(p) : id;
      };
      const all = [
        ...people.map((p) => ({ id: p.id, whose: `${displayName(p)}${lifespan(p) ? ` ${lifespan(p)}` : ""}`, story: p.story! })),
        ...families.map((f) => ({ id: f.id, whose: f.partners.map(nameOf).join(" & ") || f.id, story: f.story! })),
        ...houses.map((h) => ({ id: h.id, whose: `${tree.get<Place>(h.place)?.names[0]?.name ?? h.place} ${h.house}${h.name ? ` (${h.name})` : ""}`, story: h.story! })),
      ].filter((x) => !opts.draft || x.story.status === "draft" || !!x.story.draft);
      const page = paginate(all, ctx.limit, ctx.page);
      const rows = page.items.map((x) => [
        x.id,
        truncate(x.whose, 50),
        x.story.status,
        x.story.at.slice(0, 10),
        x.story.draft ? "new version waits" : "",
        x.story.title ? truncate(x.story.title, 40) : "",
      ]);
      return {
        text: all.length ? lines(table(rows), moreLine(page, `strom story list${opts.draft ? " --draft" : ""}`) || undefined, "one of them: strom story show <P…|F…|A…>") : opts.draft ? "no story waits for the user" : "no stories yet",
        data: {
          total: page.total,
          stories: page.items.map((x) => ({ id: x.id, whose: x.whose, status: x.story.status, at: x.story.at, ...(x.story.title ? { title: x.story.title } : {}), ...(x.story.draft ? { draft: { at: x.story.draft.at } } : {}), facts: x.story.facts.length })),
        },
      };
    },
  },
  {
    path: ["story", "show"],
    summary: "The story of a person, a couple or a house, with the facts it rests on and the sources under each (title, address)",
    group: "people",
    tree: true, quotes: true,
    args: [{ name: "who", description: WHO, required: true }],
    options: [{ name: "history", type: "boolean", description: "the stories taken off or written over (spec 195), numbered for strom story restore" }],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const id = owner(tree, args[0]!);
      const rec = tree.get<Person | Family | House>(id);
      if (!rec || rec.retracted) throw new UsageError(`no ${id.startsWith("A") ? "house" : "family"} ${id}`, { code: "record.none", params: { kind: id.startsWith("A") ? "house" : "family", id: id } });
      if (opts.history) {
        const off = rec.type === "house" ? [] : (rec.retractedStories ?? []);
        return {
          text: off.length
            ? lines(...off.map((x, i) => `${i + 1}. ${x.retracted.at.slice(0, 10)} · ${x.retracted.reason}${x.title ? ` · ${x.title}` : ""}\n   ${truncate(x.text.replace(/\s*\n\s*/gu, " / "), 200)}`), `put one back: strom story restore ${id} <n>`)
            : `${id} has no story taken off`,
          data: { retractedStories: off },
        };
      }
      const st = rec.story;
      const events = houseFacts(tree, id);
      if (!st) return { text: `${id} has no story yet → strom story set ${id} --text @file --fact ${events ? "h…" : "E…"}`, data: { story: null } };
      const historyLines = (ids: string[] | undefined) =>
        ids?.length ? ["the history of the places it tells", ...ids.map((e) => `  ${e} ${historyEventLine(tree, ctx.settings.shared()?.value, e) ?? "(no longer exists)"}`)] : [];
      return {
        text: lines(
          `${id} story · ${st.status} · ${st.at.slice(0, 10)}${st.title ? ` · ${st.title}` : ""}`,
          "",
          st.text,
          "",
          ...restsOn(tree, st, historyLines, events, events ? id : undefined),
          st.note ? `\nnote: ${st.note}` : undefined,
          ...(st.draft
            ? [
                "",
                `── a new version (${st.draft.at.slice(0, 10)}) waits for the user: strom story approve ${id} (it takes the place of the one above) · strom story discard ${id} (the one above stays)`,
                st.draft.title ? `“${st.draft.title}”` : undefined,
                "",
                st.draft.text,
                "",
                // what it rests on and of the history it tells, as of the version above (found 2026-10-28: only the
                // approved one's said; 2026-11-03: its facts and sources too)
                ...restsOn(tree, st.draft, historyLines, events, events ? id : undefined),
                st.draft.note ? `\nnote: ${st.draft.note}` : undefined,
              ]
            : []),
        ),
        data: { story: st, sources: storySources(tree, st, events), ...(st.draft ? { draftSources: storySources(tree, st.draft, events) } : {}) },
      };
    },
  },
);
