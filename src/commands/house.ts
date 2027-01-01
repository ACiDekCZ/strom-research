// strom house: the houses of a family tree (spec 030 "the history of a house") — the list, one house whole, a house
// made by the person, what the agent writes of a house item by item, what the person confirms of it, and a research of
// a house the person made themselves taken in (core/houses.ts, core/houseimport.ts).

import { assertNotLeftOut } from "../core/houseleftout.ts";
import { HOUSE_STORY_GENERATIONS, HOUSE_STORY_PEOPLE, askHouseStory } from "../core/housestory.ts";
import fs from "node:fs";
import path from "node:path";
import { register, type CommandDef, type OptionDef } from "../cli/registry.ts";
import type { Context } from "../cli/context.ts";
import { lines, table, truncate } from "../cli/format.ts";
import { ui } from "../cli/ui.ts";
import { humanCost } from "../cli/human.ts";
import { NeedsInputError, UsageError } from "../core/errors.ts";
import {
  HOUSE_CERTAINTIES,
  HOUSE_EVENT_KINDS,
  HOUSE_FAMILY_OUTCOMES,
  HOUSE_FAMILY_RELATIONS,
  HOUSE_HOLDER_HOWS,
  HOUSE_LOCATION_HOWS,
  HOUSE_LOOK_NEXT,
  HOUSE_READ_EXTENTS,
  HOUSE_MAP_KINDS,
  HOUSE_NUMBER_CERTAINTIES,
  HOUSE_RESIDENT_ROLES,
  REGION_SOURCE_KINDS,
  type House,
  type HouseCertainty,
  type HouseOrigin,
  type HouseReadRange,
  type HousePassed,
  type Session,
  type HouseStreet,
  type Hypothesis,
  type Input,
  type Person,
  type Place,
  type Task,
} from "../core/model.ts";
import { appHouseKey } from "../core/streets.ts";
import { foldText } from "../core/text.ts";
import { manualLeft } from "../core/housemanual.ts";
import { regionsOf, sourceChecklist } from "../core/housesources.ts";
import { houseSourceStates, scopeShare, sourceRef, sourcesGoneThrough, type HouseScopeAsk, type HouseSourceState } from "../core/housescope.ts";
import { askRegions, regionEstimate, regionsNow } from "../core/houseregions.ts";
import { addressWrong, assertNew, assertRev } from "../core/regionsourcesview.ts";
import { settleRegion } from "../core/sourceregion.ts";
import { assertNotLiving, yearsIn } from "../core/houseliving.ts";
import { listsApart, addRegionGap, addRegionSource, assertListMade, FAILED_DAYS, findRegion, gapSaid, isOfRegion, joinedInto, joinRegions, kindsLacking, listOf, editRegionSource, markRegionSource, removeRegionSource, type RegionSourceChange, nameRegion, REGION_KIND_SAID, regionListLines, regionName, refusalSaid, regionRows, regionsOfPlace, shippedSources, wayOfRow } from "../core/regionsources.ts";
import { sourceWay, WAITS_DECISION, waySaid } from "../core/sourceroute.ts";
import { siteRefusedSince, webDomain, webRequestsOf } from "../core/metrics.ts";
import { MEASURED_AGENTS } from "../core/houseauto.ts";
import {
  addHouse,
  addHouseItem,
  confirmHouse,
  dropNoMoreLook,
  findHouse,
  findTown,
  freeLicence,
  houseRows,
  housesOfTask,
  houseSources,
  houseView,
  houseWork,
  listRow,
  recordOf,
  replaceable,
  setHouse,
  streetText,
  townRecordOf,
  townView,
  type HouseConfirm,
  type HouseRow,
} from "../core/houses.ts";
import { inputPath } from "../core/media.ts";
import { ImportQuestions, planImport, writeImport, type ImportQuestion } from "../core/houseimport.ts";
import { locateBasis, locateNothingNew } from "../core/housestreet.ts";
import { create, listOpt, normId, update } from "../core/records.ts";
import { isAgent } from "../core/which.ts";
import { askHousesExtend, askHousesLocate, askHousesRequest, askHousesStory, HOUSE_BULK_MAX, previewHouses, type BulkKind } from "../core/housebulk.ts";
import { askHouse, askHouseExtend, extendCheck, houseEstimate, askHousePicture, askHousePictureFind, HOUSE_FIND_MAX, HOUSE_GROUP_MAX, houseAskEstimate, LOCATE_MAX, houseManualPanorama, houseTaskForMaterial, locateHand, scopeAsked, scopeSaid, townOfFactsName } from "../core/houseauto.ts";
import { askReread, liveReread, noContradiction, rereadHouse, rereadRefusal, rereadResult, rereadSource, settleContradiction, yearSpan, yearsOk, yearsWritten } from "../core/housereread.ts";
import { cutLayer, cutName, cutOf, fetchCut, findCandidates, findPoint, guideLayers, mapChance, mapPointOk, type FindReport } from "../core/housefind.ts";
import { FUNDS_MAX, findFunds, fundsText } from "../core/housefunds.ts";
import { fetchHousePicture, HOUSE_PICTURE_MAX, pictureInput, putLookImage } from "../core/housepicture.ts";
import { mapKindOf, mapLayer, mapLayers } from "../core/maplayers.ts";
import { rankTasks } from "../core/queue.ts";
import { actsAsArchive } from "../core/state.ts";
import { currentSession } from "../core/session.ts";
import { phrase } from "../core/phrases.ts";
import { endWindow, EXTEND_DIRS, houseWindowOf, liveHistoryOf, windowYearsKnown, type ExtendDir } from "../core/housewindow.ts";
import { addFamilyHypothesis, familyCheckRefusal, familyCheckTask, familyFind, familyItem, familyLink, familyResult, itemHypothesis, recentItem } from "../core/housefamily.ts";
import { sameLink, unlinkItem } from "../core/housepeople.ts";
import { now, type Tree } from "../core/tree.ts";
import { idOrder } from "../core/idorder.ts";

function oneOf<T extends string>(v: unknown, allowed: readonly T[], name: string): T {
  if (!allowed.includes(v as T)) throw new UsageError(`${v === undefined ? "missing" : "invalid"} --${name}${v === undefined ? "" : ` "${String(v)}"`}`, { code: "house.body", hint: allowed.join(", ") });
  return v as T;
}
const maybe = <T extends string>(v: unknown, allowed: readonly T[], name: string): T | undefined => (v === undefined ? undefined : oneOf(v, allowed, name));
const text = (v: unknown, name: string, max: number): string => {
  const s = typeof v === "string" ? v.normalize("NFC").trim() : "";
  if (!s) throw new UsageError(`missing --${name}`, { code: "house.body" });
  if (s.length > max) throw new UsageError(`--${name} is longer than ${max} characters`, { code: "house.body" });
  return s;
};
/** The houses named are several, one too (the Strom app's list): those that need it, the others skipped, never refused. */
const MANY: OptionDef = { name: "many", type: "boolean", description: "the houses named as several (one too): those that need it, the others skipped (house.…)" };

const opt = (v: unknown): string | undefined => (typeof v === "string" && v.trim() ? v.normalize("NFC").trim() : undefined);

/** A word of a command said back, quoted when it is more than letters, digits and a few marks. */
const shellWord = (w: string): string => (/^[\p{L}\p{M}\p{N}|._:\/-]+$/u.test(w) ? w : JSON.stringify(w));

/** The state of a house in the research language. */
const stateWord = (lang: string, s: HouseRow["state"]) => ui(lang, `ui.house.state.${s}`);

// ── list and show ───────────────────────────────────────────────────────────────────────────────────────────────

/** How the house's research came: asked for by the person, or by itself (the history of the houses on); its place in the queue. */
function taskWords(tree: Tree, row: HouseRow): string {
  const t = row.task ? tree.get<Task>(row.task) : undefined;
  if (!t || (row.work !== "house" && row.work !== "town")) return "";
  const lang = tree.lang;
  const by = ui(lang, t.asked ? "ui.house.by.asked" : "ui.house.by.auto");
  let at = 0;
  if (row.state === "queued") at = rankTasks(tree, tree.list<Task>("task")).findIndex((r) => r.task.id === t.id) + 1;
  return ` (${by}${at > 0 ? `, ${ui(lang, "ui.house.queue.at", { n: at })}` : ""})`;
}

/** A municipality's skeleton (strom house show --town). */
function townText(tree: Tree, v: Record<string, unknown>): string {
  const lang = tree.lang;
  const place = v.place as { id: string; name: string };
  const list = <T>(key: string) => (v[key] as T[] | undefined) ?? [];
  const part = (key: Parameters<typeof ui>[1], items: string[]) => (items.length ? [ui(lang, key), ...items.map((x) => `  ${x}`)].join("\n") : undefined);
  return lines(
    `${v.id ? `${String(v.id)} ` : ""}${ui(lang, "ui.house.town")}: ${place.id} ${place.name}${v.done ? ` — ${ui(lang, "ui.house.town.done", { day: String(v.done) })}` : ""}${v.task ? ` · ${String(v.task)} ${String(v.state)}` : ""}`,
    v.text ? `${ui(lang, "ui.house.town.summary")}: ${String(v.text)}` : undefined,
    part("ui.house.maps", list<{ id: string; kind: string; label?: string; url?: string }>("maps").map((m) => `${m.id} ${m.kind}${m.label ? ` ${m.label}` : ""}${m.url ? ` ${m.url}` : ""}`)),
    part("ui.house.passed", list<{ id: string; what: string; url?: string }>("passed").map((x) => `${x.id} ${x.what}${x.url ? ` ${x.url}` : ""}`)),
    part("ui.house.manual", list<{ id: string; what: string; url?: string }>("manual").map((x) => `${x.id} ${x.what}${x.url ? ` ${x.url}` : ""}`)),
    part("ui.house.fieldNames", list<{ id: string; name: string; kind?: string; house?: string; lat?: number; lon?: number }>("fieldNames").map((x) => `${x.id} ${x.name}${x.kind ? ` (${x.kind})` : ""}${x.house ? ` · ${x.house}` : ""}${x.lat !== undefined ? ` · ${x.lat}, ${x.lon}` : ""}`)),
    part("ui.house.streets", list<HouseStreet>("streets").map((x) => `${x.id} ${streetText(x)}${x.url ? ` ${x.url}` : ""}`)),
    part("ui.house.pictures", list<{ id: string; url: string; license: string; shows: string }>("pictures").map((x) => `${x.id} ${x.shows} · ${x.license} ${x.url}`)),
    part("ui.house.unknown", list<{ id: string; text: string }>("unknown").map((x) => `${x.id} ${x.text}`)),
    part("ui.house.archiveOnly", list<{ id: string; archive: string; fond?: string; signature?: string }>("archiveOnly").map((a) => `${a.id} ${[a.archive, a.fond, a.signature].filter(Boolean).join(", ")}`)),
    !v.id ? ui(lang, "ui.house.empty") : undefined,
  );
}

function showText(tree: Tree, row: HouseRow, v: Record<string, unknown>, person = false): string {
  const lang = tree.lang;
  // a contradiction the person may have read again: how, said to them alone (never to an agent)
  const again = (u: string) => {
    const r = person ? (v.unknown as { id: string; reread?: { offer?: boolean; years?: { from: number; to: number } } }[]).find((x) => x.id === u)?.reread : undefined;
    return r?.offer ? [`  ${ui(lang, "ui.house.reread.how", { command: `strom house reread ${row.id} --item ${u} --from ${r.years?.from ?? "…"} --to ${r.years?.to ?? "…"}` })}`] : [];
  };
  const h = row.record ? tree.get<House>(row.record.id) : undefined;
  const src = (s: { source?: string; page?: string; url?: string }[] | undefined) => (s?.length ? ` [${s.map((x) => [x.source, x.page, x.url].filter(Boolean).join(" ")).join("; ")}]` : "");
  const span = (x: { from?: string; to?: string }) => (x.from || x.to ? ` ${x.from ?? ""}–${x.to ?? ""}` : "");
  const by = (o: HouseOrigin) => (o === "research" ? "" : ` (${ui(lang, `ui.house.origin.${o}`)})`);
  const sure = (c: HouseCertainty | "probable") => ui(lang, `ui.house.certainty.${c}`);
  const part = (key: Parameters<typeof ui>[1], items: string[]) => (items.length ? [ui(lang, key), ...items.map((x) => `  ${x}`)].join("\n") : undefined);
  // who named it: the person (in the Strom app, by hand), an import — the research's own name says nothing more
  const named = row.name && h?.name && (h.nameBy === "user" || h.nameBy === "import") ? ` (${ui(lang, `ui.house.nameBy.${h.nameBy}`)})` : "";
  const head = `${row.id ? `${row.id} ` : ""}${row.place.name} ${row.house}${row.name ? ` „${row.name}“${named}` : ""} — ${stateWord(lang, row.state)}${row.task ? ` ${row.task}` : ""}${taskWords(tree, row)}`;
  const people = row.tree ? [...row.tree.persons].sort(idOrder) : [];
  return lines(
    head,
    `${ui(lang, "ui.house.key")}: ${row.key}`,
    row.keys?.length ? `${ui(lang, "ui.house.keys")}: ${row.keys.join(", ")}` : undefined,
    // what a record held by its key of an older strom (1219) though its facts are of another place: told, never torn off
    part("ui.house.joined", row.joined ?? []),
    people.length ? `${ui(lang, "ui.house.persons")}: ${people.join(", ")}${row.years ? ` (${row.years.from === row.years.to ? row.years.from : `${row.years.from}–${row.years.to}`})` : ""}` : undefined,
    row.question ? `${ui(lang, "ui.house.question")}: ${row.question.id} ${row.question.text}` : undefined,
    // the houses the person joined with this one, and those they told apart from it (the app's _SAME, _NOTSAME)
    part("ui.house.same", ((v.same as { id: string; key: string }[] | undefined) ?? []).map((x) => `${x.id} ${x.key}`)),
    part("ui.house.notSame", ((v.notSame as { id: string; key: string }[] | undefined) ?? []).map((x) => `${x.id} ${x.key}`)),
    part("ui.house.numbers", (h?.numbers ?? []).filter((n) => !n.notSame).map((n) => `${n.id} ${n.number}${span(n)} · ${sure(n.certainty)}${n.proposed ? ` · ${ui(lang, n.confirmed ? "ui.house.confirmed" : "ui.house.proposed")}` : ""}${n.text ? ` — ${n.text}` : ""}${src(n.sources)}${by(n.origin)}`)),
    h?.location
      ? part("ui.house.location", [`${h.location.lat}, ${h.location.lon} · ${h.location.how} · ${sure(h.location.certainty)}${h.location.confirmed ? ` · ${ui(lang, "ui.house.confirmed")} ${h.location.confirmed}` : ""}${src(h.location.sources)}${by(h.location.origin)}`])
      : undefined,
    part("ui.house.timeline", (h?.timeline ?? []).map((e) => `${e.id} ${e.date ?? "?"} ${e.kind}: ${e.text} · ${sure(e.certainty)}${h?.sensitive?.includes(e.id) ? ` · ${ui(lang, "ui.house.sensitive")}` : ""}${src(e.sources)}${by(e.origin)}`)),
    part("ui.house.holders", (h?.holders ?? []).map((x) => `${x.id} ${x.name}${x.person ? ` (${x.person})` : ""}${span(x)}${x.died ? ` †${x.died}` : ""} · ${x.how} · ${sure(x.certainty)}${src(x.sources)}${by(x.origin)}`)),
    part("ui.house.residents", (h?.residents ?? []).map((x) => `${x.id} ${x.name}${x.person ? ` (${x.person})` : ""} · ${x.role}${span(x)}${x.died ? ` †${x.died}` : ""}${x.certainty ? ` · ${sure(x.certainty)}` : ""}${src(x.sources)}${by(x.origin)}`)),
    h?.look ? part("ui.house.look", [`${h.look.text} · ${sure(h.look.certainty)}${(h.look.images ?? []).map((i) => ` [${[i.url, i.file, i.license].filter(Boolean).join(" ")}]`).join("")}`]) : undefined,
    // none: what is not known of its look says it (Not known), once
    h?.lookCheck && !(h.lookCheck.next === "none" && (h.unknown ?? []).some((u) => u.about === "look"))
      ? part("ui.house.lookCheck", [`${ui(lang, `ui.house.lookNext.${h.lookCheck.next}`)}: ${h.lookCheck.text}`])
      : undefined,
    part("ui.house.maps", (h?.maps ?? []).map((m) => `${m.id} ${m.kind}${m.label ? ` ${m.label}` : ""}${m.sheet ? ` (${m.sheet})` : ""}${m.url ? ` ${m.url}` : ""}${m.manual ? ` · ${ui(lang, "ui.house.byhand")}` : ""}`)),
    part("ui.house.passed", (h?.passed ?? []).map((p) => `${p.id} ${p.what}${p.source ? ` ${p.source}` : ""}${p.url ? ` ${p.url}` : ""}${p.found === true ? ` · ${ui(lang, "ui.house.found")}` : p.found === false && !p.range ? ` · ${ui(lang, "ui.house.notfound")}` : ""}${by(p.origin)}`)),
    part("ui.house.manual", manualLeft(tree, h).map((m) => `${m.id} ${m.what}${m.url ? ` ${m.url}` : ""}${m.why ? ` (${m.why})` : ""}${by(m.origin)}`)),
    part("ui.house.unknown", (h?.unknown ?? []).flatMap((u) => [`${u.id} ${u.text}${u.question ? ` (${u.question})` : ""}${u.settled ? ` · ${ui(lang, "ui.house.reread.settled", { date: u.settled.at })}` : ""}`, ...(u.reads ?? []).map((r) => `  ${ui(lang, "ui.house.reread.read", { years: yearSpan(r), result: ui(lang, r.found ? "ui.house.found" : "ui.house.notfound"), text: r.text })}${src([r])}`), ...again(u.id)])),
    part("ui.house.archiveOnly", (h?.archiveOnly ?? []).map((a) => `${a.id} ${[a.archive, a.fond, a.signature].filter(Boolean).join(", ")}${a.what ? ` — ${a.what}` : ""}${a.url ? ` ${a.url}` : ""}`)),
    part("ui.house.materials", ((v.materials as { id: string; title: string; kind: string }[]) ?? []).map((m) => `${m.id} ${m.title}${m.kind === "own-research" ? ` (${ui(lang, "ui.house.ownresearch")})` : ""}`)),
    h && !h.timeline.length && !h.holders.length && !h.residents.length && !h.numbers.length ? ui(lang, "ui.house.empty") : !h ? ui(lang, "ui.house.empty") : undefined,
  );
}

register(
  {
    path: ["house", "list"],
    summary: "The houses of the family tree: those the research has a record of (A…) and those the facts name",
    group: "sources",
    tree: true, quotes: true,
    description: [
      "Every house of the research, one row each by its key (the one the Strom app computes: <municipality>|<number>):",
      "the research's records (A…) and the houses the tree's facts give a house number at; with how many people of the",
      "tree lived there, which years, and where its research is: none, queued, running, waiting (a question to the",
      "person), held (put aside), done.",
      "--json: each house's summary counts its events, holders, residents, unknown, materials and passed; summary.located",
      "is true when the research put the house on the map (its location, the person's confirmed one too), summary.locationOk",
      "when that point is good enough (the person's, a confirmed one, one of high or medium certainty), summary.look when",
      "its look is known (the text itself: strom house show), summary.picture {file, sha, at} the picture of the house itself",
      "taken into the research's materials (strom house add look-picture; none without one), summary.lookImage when there",
      "is such a picture (a link or an overview alone is none).",
    ].join("\n"),
    options: [{ name: "town", type: "string", value: "<L…|name>", description: "only the houses of this municipality (its place record)" }],
    examples: ["strom house list", "strom house list --town L0001 --json"],
    run(ctx, { opts }) {
      const tree = ctx.tree();
      const town = opt(opts.town) ? findTown(tree, opt(opts.town)!).id : undefined;
      const rows = houseRows(tree, town ? { town } : {});
      const lang = tree.lang;
      return {
        text: rows.length
          ? table(
              rows.map((r) => [r.id ?? "", r.place.name, r.house, r.name ?? "", String(r.persons), r.years ? (r.years.from === r.years.to ? String(r.years.from) : `${r.years.from}–${r.years.to}`) : "", `${stateWord(lang, r.state)}${r.task ? ` ${r.task}` : ""}`]),
              { header: ui(lang, "ui.house.head").split("|") },
            )
          : ui(lang, "ui.house.none"),
        data: { houses: rows.map((r) => listRow(r)) },
      };
    },
  },
  {
    path: ["house", "show"],
    summary: "One house whole: its numbers in time, point, timeline, holders, residents, what was gone through, material",
    group: "sources",
    tree: true, quotes: true,
    args: [{ name: "house", description: "A…, its key (town|number), or its municipality and number (L… 16, Lhota 16); none with --town", required: false, variadic: true }],
    options: [{ name: "town", type: "string", value: "<L…|name>", description: "the municipality's skeleton instead: its summary, what was gone through, what is only by hand, its maps" }],
    examples: ["strom house show A0001", 'strom house show "lhota|16" --json', "strom house show L0001 16", "strom house show --town L0001"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const townRef = opt(opts.town);
      if (townRef && args.length) throw new UsageError("either a house or --town, not both", { code: "house.body", hint: "strom house show --town L0001" });
      if (townRef) {
        const v = townView(tree, findTown(tree, townRef));
        return { text: townText(tree, v), data: { town: v } };
      }
      if (!args.length) throw new UsageError("which house?", { code: "house.body", hint: "strom house list" });
      const row = findHouse(tree, args.join(" "));
      const v = houseView(tree, row);
      return { text: showText(tree, row, v, !isAgent(ctx.env)), data: { house: v } };
    },
  },
  {
    path: ["house", "sources"],
    summary: "The sources a house's research goes through: a region's list, a municipality's, a house's (yours, never the house's)",
    group: "sources",
    tree: true, quotes: true,
    args: [{ name: "house", description: "A…, its key (town|number), or its municipality and number; none: the regions of the research's houses", required: false, variadic: true }],
    options: [
      { name: "region", type: "string", value: "<key|name>", description: "the list of a region whole, each source with its ID, when it was opened, what is gone or left out" },
      { name: "town", type: "string", value: "<L…|name>", description: "the list of a municipality's skeleton instead" },
      { name: "look", type: "boolean", description: "the list of a house's look instead" },
    ],
    description: [
      "Alone: the regions the houses of the research lie in (a land, a country), whether each has its list of sources,",
      "and the municipalities whose region is not known. A region's list is made once, by a task of its own, and holds for",
      "every municipality and house there; until then the sources strom ships for it, else the general ones, hold.",
      "Of a house: what the brief of its task lists, by the region of its municipality (from its record; its point only",
      "where that says nothing), a special house's besides; with --town the skeleton's, with --look its look's. The list is",
      "for the agent: into the house goes only what said something, one line of what was gone through (strom house add",
      "passed … --checklist) and the steps by hand that belong to it.",
      "Below a house's list how each source stands with it, by its ID in brackets: read, part (read in part), unavailable",
      "(did not open), left (not gone through), new (on the list since its research), unknown (its research did not say of",
      "it) — the person asks for some of them again by strom house request A0001 --source <its ID>.",
      "By itself a list is renewed only where something of it changed: its sources in strom, one gone, a municipality or",
      "years it does not cover; looked for again whole: strom house sources find (the person's word).",
    ].join("\n"),
    examples: ["strom house sources", "strom house sources A0001", "strom house sources --town L0001 --json", "strom house sources A0001 --look", "strom house sources --region cz-bohemia"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const townRef = opt(opts.town);
      if (townRef && args.length) throw new UsageError("either a house or --town, not both", { code: "house.body", hint: "strom house sources --town L0001" });
      const regionRef = opt(opts.region);
      if (regionRef) {
        if (townRef || args.length) throw new UsageError("either a region or a house, not both", { code: "house.body", hint: "strom house sources --region cz-bohemia" });
        return regionShown(tree, regionRef);
      }
      if (!townRef && !args.length) return regionsShown(tree);
      const row = townRef ? undefined : findHouse(tree, args.join(" "));
      const place = townRef ? findTown(tree, townRef).id : row!.place.id;
      const work = townRef ? "town" : opts.look ? "look" : "house";
      const list = sourceChecklist(tree, place, work);
      const regions = regionsOf(place ? tree.get<Place>(place) : undefined, undefined, tree).map((r) => r.id);
      // how each stands with the house (spec 210 K5.4): what its research went through, what is left or came since
      const states = row && work === "house" ? houseSourceStates(tree, row) : [];
      return {
        text: lines(...(list.length ? list : ["no list of sources ships for this"]), ...(states.length && row ? ["", ...statesLines(tree, row, states)] : [])),
        data: { work, ...(place ? { place } : {}), regions, lines: list, ...(row && work === "house" ? { house: row.id ?? row.key, researched: sourcesGoneThrough(tree, row), sources: states.map(({ way, ...s }) => ({ ...s, ...waySaid(way) })) } : {}) },
      };
    },
  },
  {
    path: ["house", "request"],
    summary: "Look for the history of a house (the person's word): its task first of all, the next session — whatever the setting houses says",
    group: "sources",
    tree: true,
    writes: true,
    hidden: true,
    person: "Look for the history of this house (one session of the agent)?",
    description: [
      "Its numbers in time and its point on the map, what happened to it, its holders and residents, its look. Its task",
      "comes first at the next session of strom run; its municipality's skeleton before it when it has none. With the",
      "history of the houses on, its task waiting in the queue moves first; a house researched already is looked for",
      "again (what was gone through is not gone through again). Only a house where somebody of the family tree lived,",
      `its municipality a place record. --with: neighbouring houses of the same family there, in the same session (at most ${HOUSE_GROUP_MAX - 1}).`,
      `Several houses (A… or keys) or --town (spec 145 T18, at most ${HOUSE_BULK_MAX}): only those with no history yet (house.done,`,
      "house.unknown, house.town skipped; one alive given back), grouped as the research groups them by itself — the",
      `neighbouring houses of one family in a municipality together (at most ${HOUSE_GROUP_MAX} a session) —, each municipality's skeleton`,
      "before its houses; --next: on top of the queue in the order asked, else in the queue's own order.",
      "What of its sources (one house; strom house sources A0001 says how each stands): with nothing said by the state of the",
      "house — not researched yet: all of them, the house and its people; researched: those that came onto the list since and",
      "those left, read in part or not opened, both at once; all of them gone through: nothing is asked for and it says so",
      "(house.complete), some or all again are --source and --scope all. What is written of the house stays with every one of",
      "them; a finding that contradicts it is written beside it. A house researched is asked for alone, without its people,",
      "unless --with-people.",
      "The person's: in a terminal it asks with what it takes (--yes: no question); without one --yes is needed.",
    ].join("\n"),
    args: [{ name: "house", description: "A…, its key (town|number), or its municipality and number (several: A… or keys); none with --town", variadic: true }],
    options: [
      { name: "scope", type: "string", value: "<which>", description: "one house, which of its sources: new (on the list since its research), rest (left, read in part, not opened), unpassed (new and rest), all (every one again)" },
      { name: "source", type: "string", multiple: true, value: "<id[,id]>", description: "one house: only these of its sources (their IDs: strom house sources A0001)" },
      { name: "house-only", type: "boolean", description: "one house: the building, its place, maps, chronicles, land registers and holders; no parish registers, no censuses" },
      { name: "with-people", type: "boolean", description: "one house: its residents too, from the parish registers and the censuses" },
      { name: "with", type: "string", multiple: true, value: "<house>", description: `a neighbouring house of the same family in the same municipality (A… or its key; at most ${HOUSE_GROUP_MAX - 1})` },
      { name: "town", type: "string", value: "<L…|name>", description: "every house of the municipality with no history yet" },
      { name: "next", type: "boolean", description: "several houses: on top of the queue (one house always is, unless --in-turn)" },
      { name: "in-turn", type: "boolean", description: "one house: its task waits in the queue in its own turn, not on top" },
      {
        name: "add-town",
        type: "boolean",
        description: "one house whose municipality is no place record yet: the place made from the facts' text of it first (refused where a place of that name is written already: house.town.same)",
      },
      MANY,
    ],
    examples: [
      "strom house request A0001",
      "strom house request A0001 --with A0002 --yes",
      'strom house request "lhota|16"',
      "strom house request A0001 --in-turn --yes",
      "strom house request A0001 --scope all --with-people --yes",
      "strom house request A0001 --source web,pictures --yes",
      'strom house request "lhota|16" --add-town --yes',
      "strom house request --town L0001 --next --yes",
    ],
    refusesFirst(ctx) {
      if (actsAsArchive(ctx.tree())) throw new UsageError("an archive looks for nothing: its research is the person's alone", { code: "house.archive" });
    },
    async run(ctx, { args, opts }) {
      const asked = scopeOf(opts);
      // several houses at once (spec 145 T18)
      if (opt(opts.town) || opts.next === true || opts.many === true || severalHouses(args)) {
        if (asked) throw new UsageError("--scope, --source, --house-only and --with-people go with one house", { code: "house.body", hint: "strom house request A0001 --scope all --yes" });
        if (listOpt(opts.with).length) throw new UsageError("--with goes with one house: several are grouped by the research", { code: "house.body", hint: "strom house request A0001 A0002 --yes" });
        if (opts["in-turn"] === true) throw new UsageError("--in-turn goes with one house: several wait in the queue's own order without --next", { code: "house.body" });
        if (opts["add-town"] === true) throw new UsageError("--add-town goes with one house", { code: "house.body", hint: 'strom house request "lhota|16" --add-town --yes' });
        return bulkHouses(ctx, "request", args, opts);
      }
      const inTurn = opts["in-turn"] === true;
      const addTown = opts["add-town"] === true;
      if (!args.length) throw new UsageError("which house: A…, its key, or its municipality and number", { code: "house.body", hint: "strom house request A0001" });
      const tree = ctx.tree();
      const ref = args.join(" ");
      const withRefs = listOpt(opts.with);
      // checked before the question: a house of the tree, its municipality a place (nothing written)
      const rows = houseRows(tree, { on: true });
      const row = findHouse(tree, ref, rows);
      if (!row.tree?.persons.size) throw new UsageError(`nobody of the tree lived in the house ${row.id ?? row.key} — only such a house is researched`, { code: "house.unknown", hint: "strom house list" });
      // its municipality made from the facts where asked (spec 145 T31 Z2): checked here, made with the task
      if (!row.place.id && addTown) townOfFactsName(tree, row);
      else if (!row.place.id)
        throw new UsageError(`the municipality of the house "${row.key}" is no place record yet`, {
          code: "house.town",
          hint: `strom house request ${shellWord(ref)} --add-town (the place made from the facts), or strom place add "${row.place.name}", then again`,
        });
      const lang = tree.lang;
      const label = `${row.place.name} ${row.house}`;
      // the Strom app that says no scope asks as it always did (spec 210 K5.7)
      const scope = asked ?? (ctx.env.STROM_FOR_APP === "1" ? undefined : {});
      const plan = scope ? scopeAsked(tree, [row, ...withRefs.map((w) => findHouse(tree, w, rows))], scope) : undefined;
      if (plan?.none) {
        const id = row.id ?? row.key;
        // the Strom app asked knowing something was left: said to it as a refusal, the list has changed since
        if (ctx.env.STROM_FOR_APP === "1") throw new UsageError(ui(lang, "ui.house.complete", { house: label }), { code: "house.complete" });
        return {
          text: lines(
            ui(lang, plan.none === "new" ? "ui.house.nonew" : "ui.house.complete", { house: label }),
            plan.unknown ? ui(lang, "ui.house.unsaid", { n: plan.unknown }) : undefined,
            `strom house sources ${shellWord(id)}; some again: strom house request ${shellWord(id)} --source <its ID>; all again: strom house request ${shellWord(id)} --scope all`,
          ),
          data: { house: id, asked: false, reasonCode: "house.complete", none: plan.none, unknown: plan.unknown },
        };
      }
      const share = scopeShare(tree, [row, ...withRefs.map((w) => findHouse(tree, w, rows))], plan?.scope);
      const { minutes, usd, measured } = houseAskEstimate(tree, row.place.id ?? "", 1 + withRefs.length, share);
      const which = plan?.scope ? scopeSaid(lang, plan.scope) : undefined;
      if (!ctx.yes) {
        if (!ctx.interactive)
          throw new NeedsInputError([
            {
              key: "house.request",
              kind: "consent",
              question: ui(lang, "ui.house.ask", { house: label }),
              set: ["strom house request", ...args.map(shellWord), ...withRefs.flatMap((w) => ["--with", shellWord(w)]), ...(inTurn ? ["--in-turn"] : []), ...(addTown ? ["--add-town"] : []), ...scopeArgs(opts), "--yes"].join(" "),
            },
          ]);
        ctx.io.stdout(`${lines(which, ui(lang, "ui.house.minutes", { minutes }), usd !== undefined ? ui(lang, "ui.house.usd", { usd: humanCost(usd, lang) }) : undefined)}\n`);
        if (!(await ctx.confirm(ui(lang, "ui.house.ask", { house: label }), false))) return { text: ui(lang, "ui.house.kept"), data: { house: row.id ?? row.key, asked: false } };
      }
      if (tree.dryRun) return { text: lines(`would look for the history of the house ${row.id ?? row.key}`, which), data: { house: row.id ?? row.key, asked: false, ...(plan?.scope ? { scope: plan.scope } : {}) } };
      const out = askHouse(tree, ref, withRefs, ctx.settings, { top: !inTurn, addTown, ...(scope ? { scope } : {}) });
      return {
        text: lines(
          ...tree.written.map((o) => o.summary),
          ui(lang, out.again && !out.scope ? "ui.house.again" : "ui.house.asked", { house: label }),
          out.kept ? ui(lang, "ui.house.scope.kept") : which,
          inTurn ? `${out.task}: waits in the queue in its own turn (now: strom run --task ${out.task})` : `${out.task}: strom run takes it next (now: strom run --task ${out.task})`,
        ),
        data: { ...out, asked: true, estimate: { minutes, ...(usd !== undefined ? { usd } : {}), measured } },
      };
    },
  },
  {
    path: ["house", "extend"],
    summary: "Look for the history of a researched house further (the person's word): one holder before or after what was studied",
    group: "sources",
    tree: true,
    writes: true,
    hidden: true,
    person: "Look for the history of this house further (one session of the agent)?",
    description: [
      "The research of a house goes through the family's time there (the facts of the tree's people), its holders and",
      "residents then, one holder before and one after — no further by itself. This extends it: --dir past, the one",
      "holder before what was studied (whom it was had from) and the residents of his time; future, the one after; both.",
      "Nothing inside what was studied again. Only a house whose history was researched (house.unresearched), not where",
      "nothing further is that way (house.window.none: its founding or numbering reached, nothing found, or the last",
      "100 years); its task of history alive: given back, moved first. One house: its task first of all, the next",
      `session (--in-turn: in the queue's own turn). Several houses (A… or keys) or --town (at most ${HOUSE_BULK_MAX}): those that can,`,
      "the others skipped; --next: on top of the queue in the order asked, else in the queue's own order.",
      "The person's: in a terminal it asks with what it takes (--yes: no question); without one --yes is needed.",
    ].join("\n"),
    args: [{ name: "house", description: "A…, its key (town|number), or its municipality and number (several: A… or keys); none with --town", variadic: true }],
    options: [
      { name: "dir", type: "string", value: "past|future|both", description: "which way: further into the past, the future, or both (required)" },
      { name: "town", type: "string", value: "<L…|name>", description: "every researched house of the municipality" },
      { name: "next", type: "boolean", description: "several houses: on top of the queue (one house always is, unless --in-turn)" },
      { name: "in-turn", type: "boolean", description: "one house: its task waits in the queue in its own turn, not on top" },
      MANY,
    ],
    examples: ["strom house extend A0001 --dir past", "strom house extend A0001 --dir future --in-turn --yes", "strom house extend --town L0001 --dir both --next --yes"],
    refusesFirst(ctx) {
      if (actsAsArchive(ctx.tree())) throw new UsageError("an archive looks for nothing: its research is the person's alone", { code: "house.archive" });
    },
    async run(ctx, { args, opts }) {
      const dir: ExtendDir = oneOf(opts.dir, EXTEND_DIRS, "dir");
      if (opt(opts.town) || opts.next === true || opts.many === true || severalHouses(args)) {
        if (opts["in-turn"] === true) throw new UsageError("--in-turn goes with one house: several wait in the queue's own order without --next", { code: "house.body" });
        return bulkHouses(ctx, "extend", args, { ...opts, dir });
      }
      if (!args.length) throw new UsageError("which house: A…, its key, or its municipality and number", { code: "house.body", hint: "strom house extend A0001 --dir past" });
      const inTurn = opts["in-turn"] === true;
      const tree = ctx.tree();
      const ref = args.join(" ");
      // checked before the question (nothing written): a researched house, something further that way
      const rows = houseRows(tree, { on: true });
      const row = findHouse(tree, ref, rows);
      const check = extendCheck(tree, row, dir);
      if ("reasonCode" in check) throw new UsageError(check.why, { code: check.reasonCode, hint: check.reasonCode === "house.unresearched" ? `strom house request ${row.id ?? row.key}` : `strom house show ${row.id ?? row.key}` });
      const lang = tree.lang;
      const label = `${row.place.name} ${row.house}`;
      const way = ui(lang, `ui.house.extend.dir.${check.dir}`);
      const per = houseEstimate(tree).perHouse;
      const { minutes, usd } = per;
      const measured = usd !== undefined;
      if (!ctx.yes) {
        const question = ui(lang, "ui.house.extend.ask", { house: label, dir: way });
        if (!ctx.interactive) throw new NeedsInputError([{ key: "house.extend", kind: "consent", question, set: ["strom house extend", ...args.map(shellWord), "--dir", dir, ...(inTurn ? ["--in-turn"] : []), "--yes"].join(" ") }]);
        ctx.io.stdout(`${lines(ui(lang, "ui.house.minutes", { minutes }), usd !== undefined ? ui(lang, "ui.house.usd", { usd: humanCost(usd, lang) }) : undefined)}\n`);
        if (!(await ctx.confirm(question, false))) return { text: ui(lang, "ui.house.kept"), data: { house: row.id ?? row.key, asked: false } };
      }
      if (tree.dryRun) return { text: `would look for the history of the house ${row.id ?? row.key} further (${check.dir})`, data: { house: row.id ?? row.key, dir: check.dir, asked: false } };
      const out = askHouseExtend(tree, ref, dir, { top: !inTurn, rows });
      return {
        text: lines(
          ...tree.written.map((o) => o.summary),
          ui(lang, "ui.house.extend.asked", { house: label, dir: ui(lang, `ui.house.extend.dir.${out.dir}`) }),
          inTurn ? `${out.task}: waits in the queue in its own turn (now: strom run --task ${out.task})` : `${out.task}: strom run takes it next (now: strom run --task ${out.task})`,
        ),
        data: { ...out, asked: true, estimate: { minutes, ...(usd !== undefined ? { usd } : {}), measured } },
      };
    },
  },
  {
    path: ["house", "story"],
    summary: "Ask for the story of a house (the person's word): its task first of all, written from what its research found",
    group: "sources",
    tree: true,
    writes: true,
    hidden: true,
    person: "Write the story of this house from what its research found?",
    description: [
      "The story of the house for the family: its holders, the families in it over the generations, what happened to it,",
      "its numbers in time, its look — each statement on a fact of the house or of its people, what is uncertain said so.",
      "Its task comes first at the next session of strom run, whatever the setting stories says and however much the",
      "house tells. A draft until approved (strom story approve A…); an approved one stays, a new version waits beside it.",
      "Only a house with a record (its research, or something of it written). By itself (the stories on) it comes after",
      `the last step of a house's research when the house tells enough: ${HOUSE_STORY_GENERATIONS} generations of the tree in it or ${HOUSE_STORY_PEOPLE} holders and residents with sources.`,
      `Several houses (A… or keys) or --town (spec 145 T18, at most ${HOUSE_BULK_MAX}): only those whose history was researched and`,
      "with no story yet (house.story.none, house.story.early, house.story.has skipped; one alive given back), on top of the",
      "queue in the order asked.",
      "The person's: in a terminal it asks (--yes: no question); without one --yes is needed.",
    ].join("\n"),
    args: [{ name: "house", description: "A…, its key (town|number), or its municipality and number (several: A… or keys); none with --town", variadic: true }],
    options: [{ name: "town", type: "string", value: "<L…|name>", description: "every house of the municipality with no story yet" }, MANY],
    examples: ["strom house story A0001", "strom house story A0001 --yes", "strom house story --town L0001 --yes"],
    refusesFirst(ctx) {
      if (actsAsArchive(ctx.tree())) throw new UsageError("an archive writes nothing: its research is the person's alone", { code: "house.archive" });
    },
    async run(ctx, { args, opts }) {
      // several houses at once (spec 145 T18)
      if (opt(opts.town) || opts.many === true || severalHouses(args)) return bulkHouses(ctx, "story", args, opts);
      if (!args.length) throw new UsageError("which house: A…, its key, or its municipality and number", { code: "house.body", hint: "strom house story A0001" });
      const tree = ctx.tree();
      const ref = args.join(" ");
      const row = findHouse(tree, ref, houseRows(tree, { on: true }));
      if (!row.id) throw new UsageError(`nothing of the house "${row.key}" is written yet — its story is written from its research`, { code: "house.story.none", hint: `its research first: strom house request "${row.key}"` });
      const lang = tree.lang;
      const label = `${row.place.name} ${row.house}`;
      if (!ctx.yes) {
        if (!ctx.interactive)
          throw new NeedsInputError([{ key: "house.story", kind: "consent", question: ui(lang, "ui.house.story.ask", { house: label }), set: ["strom house story", ...args.map(shellWord), "--yes"].join(" ") }]);
        if (!(await ctx.confirm(ui(lang, "ui.house.story.ask", { house: label }), false))) return { text: ui(lang, "ui.house.kept"), data: { house: row.id, asked: false } };
      }
      if (tree.dryRun) return { text: `would ask for the story of the house ${row.id}`, data: { house: row.id, asked: false } };
      const out = askHouseStory(tree, ref);
      return {
        text: lines(...tree.written.map((o) => o.summary), ui(lang, "ui.house.story.asked", { house: label }), `${out.task}: strom run takes it next (now: strom run --task ${out.task})`),
        data: { ...out, asked: true },
      };
    },
  },
  {
    path: ["house", "locate"],
    summary: "Ask for where houses stand to be found (the person's word): a task a municipality, first of all",
    group: "sources",
    tree: true,
    writes: true,
    hidden: true,
    person: "Find where these houses stand?",
    description: [
      "Where each house stands today (spec 145 T18, as before the search for its picture, T17): one task a municipality for",
      `its houses (at most ${LOCATE_MAX} a task, by their streets) — address books, plans, the cadastre, old maps, renamed streets —`,
      "each house's point with its source and certainty, or why none (strom house add location --none). First at the next",
      "session of strom run, in the order asked; one alive joined or moved there. Skipped: a house whose own point is good",
      "enough (house.located: the person's, or the research's of medium certainty or more), one not found before with",
      "nothing new since (house.locate.nonew), one whose history waits in the queue (house.locate.history: its research",
      "finds where it stands too), a municipality's record or one no place record (house.town), one strom cannot find",
      `(house.unknown). At most ${HOUSE_BULK_MAX} houses at once.`,
      "The person's: in a terminal it asks with what it takes (--yes: no question); without one --yes is needed.",
    ].join("\n"),
    args: [{ name: "house", description: "A… or their keys (several), or its municipality and number; none with --town", variadic: true }],
    options: [{ name: "town", type: "string", value: "<L…|name>", description: "every house of the municipality with no point good enough" }, MANY],
    examples: ["strom house locate A0001 A0002 --yes", "strom house locate --town L0001 --yes"],
    refusesFirst(ctx) {
      if (actsAsArchive(ctx.tree())) throw new UsageError("an archive looks for nothing: its research is the person's alone", { code: "house.archive" });
    },
    async run(ctx, { args, opts }) {
      return bulkHouses(ctx, "locate", args, opts);
    },
  },
  {
    path: ["house", "picture"],
    summary: "Ask for the pictures of a house to be taken in (the person's word): a task of its look that only takes them, first of all",
    group: "sources",
    tree: true,
    writes: true,
    hidden: true,
    person: "Take the pictures of this house into the research's materials?",
    description: [
      "The pictures of the house itself at the addresses its look names, taken into the research's materials (strom house",
      "add look-picture: strom fetches each file): a task of its look that does only that, first at the next session of",
      "strom run. One such task alive: given back (made false). Refused: a house with no address of a picture of it to take",
      "(house.picture.none; an overview is no picture of it), one whose picture is taken in already (house.picture.has).",
      "--find: a picture of the house looked for (spec 145 T15) — a task of its look that only looks for it (strom asks",
      "Wikimedia Commons, Wikidata, old free pictures, else cuts a view from the map; the agent picks and takes one in);",
      `several houses at once (--town: every house of a municipality), at most ${HOUSE_FIND_MAX}, on top of the queue in`,
      "their order; one with a picture of it taken in already is skipped (house.picture.has; a view from the map is none).",
      "The person's: in a terminal it asks (--yes: no question); without one --yes is needed.",
    ].join("\n"),
    args: [{ name: "house", description: "A…, its key (town|number), or its municipality and number (--find: several A… or keys)", variadic: true }],
    options: [
      { name: "find", type: "boolean", description: "look for a picture of the house (no address of one needed)" },
      { name: "town", type: "string", value: "<L…|name>", description: "with --find: every house of the municipality" },
      { name: "points", type: "string", value: "<json>", description: 'with --find: the person\'s points of houses, {"A…": {"lat": …, "lon": …}} — where each task looks, never written into the house', max: 20000 },
    ],
    examples: ["strom house picture A0001", "strom house picture A0001 --yes", "strom house picture A0001 A0002 --find --yes", "strom house picture --find --town L0001 --yes"],
    refusesFirst(ctx) {
      if (actsAsArchive(ctx.tree())) throw new UsageError("an archive writes nothing: its research is the person's alone", { code: "house.archive" });
    },
    async run(ctx, { args, opts }) {
      if (opts.find === true) return findPictures(ctx, args, opts);
      if (opt(opts.town) || opt(opts.points)) throw new UsageError("--town and --points go with --find", { code: "house.body", hint: "strom house picture --find --town <L…> --yes" });
      if (!args.length) throw new UsageError("which house: A…, its key, or its municipality and number", { code: "house.body", hint: "strom house picture A0001" });
      const tree = ctx.tree();
      const ref = args.join(" ");
      const row = findHouse(tree, ref, houseRows(tree, { on: true }));
      const lang = tree.lang;
      const label = `${row.place.name} ${row.house}`;
      if (!ctx.yes) {
        if (!ctx.interactive)
          throw new NeedsInputError([{ key: "house.picture", kind: "consent", question: ui(lang, "ui.house.picture.ask", { house: label }), set: ["strom house picture", ...args.map(shellWord), "--yes"].join(" ") }]);
        if (!(await ctx.confirm(ui(lang, "ui.house.picture.ask", { house: label }), false))) return { text: ui(lang, "ui.house.kept"), data: { house: row.id ?? row.key, asked: false } };
      }
      if (tree.dryRun) return { text: `would ask for the pictures of the house ${row.id ?? row.key} to be taken in`, data: { house: row.id ?? row.key, asked: false } };
      const out = askHousePicture(tree, ref);
      return {
        text: lines(...tree.written.map((o) => o.summary), ui(lang, "ui.house.picture.asked", { house: label }), `${out.task}: strom run takes it next (now: strom run --task ${out.task})`),
        data: { ...out, asked: true },
      };
    },
  },
  {
    path: ["house", "candidates"],
    summary: "The pictures of a house strom finds on the open services (Commons near it, Wikidata, old free pictures) and whether a view from the map can be cut",
    group: "sources",
    tree: true, quotes: true,
    description: [
      "strom asks the services itself — never the agent's web tools: 1 Wikimedia Commons within 150 m of the house's point",
      "and its municipality's category (the house's number), 2 the items of Wikidata near it with an image (a monument, a",
      "church, a mill), 3 old pictures of the municipality free to use (a digital library, where its region has one) —",
      "each request one after another at the service's pace (robots.txt and its rules kept; a busy service waited for,",
      "then said busy). The candidates: those with the house's number first, then the nearest; each with its page, the",
      "address of its file (scaled to 1920 px where it is larger), its licence and author as the source gives them, free",
      "or not. 4 map: whether strom can cut a view from the orthophoto at the house (strom house add look-map) — only a",
      "house whose point is the person's or the research's of medium certainty or more. The point: the person's given",
      "with the task of its picture, else the house's own, else its municipality's (then no step 1 and no map). Take one",
      "in: strom house add look-picture <house> --url <page> --file <file> --credit … --license ….",
    ].join("\n"),
    args: [{ name: "house", description: "A…, its key (town|number), or its municipality and number", required: true, variadic: true }],
    examples: ["strom house candidates A0001", "strom house candidates A0001 --json"],
    async run(ctx, { args }) {
      const tree = ctx.tree();
      const row = findHouse(tree, args.join(" "));
      const h = row.id ? tree.get<House>(row.id) : undefined;
      if (!h || h.town) throw new UsageError(`the house ${row.id ?? row.key} has no record of the research yet — its look first`, { code: "house.body", hint: `strom house add look ${row.id ?? shellWord(row.key)} --text "…" --certainty …` });
      const shared = ctx.settings.shared()?.value;
      if (!shared) throw new UsageError("no shared folder is set — strom keeps the pace of each host there", { code: "house.picture", hint: "strom setup" });
      const report = await findCandidates(tree, h, { shared, env: ctx.env, task: findTask(tree, h.id), privatePictures: ctx.settings.privatePictures(tree.config) });
      return { text: candidatesText(report), data: report as unknown as Record<string, unknown> };
    },
  },
  {
    path: ["house", "funds"],
    summary: "What of a municipality is kept in archives: the fonds a catalogue strom asks names it, each with its archive, number and accessibility",
    group: "sources",
    tree: true,
    description: [
      "strom asks the catalogue of archival fonds of the municipality's region itself (where the list of its sources names",
      "one: strom house sources --town) — never the agent's web tools: one request at the catalogue's pace, its answer kept",
      `a month for the same words. Lists at most ${FUNDS_MAX} fonds that name it (its municipal office, estate, parish, school,`,
      "district court …), each with its archive, its number in the national register of fonds, its years, how accessible",
      "it is and its page; those of its district (its name's qualifier) first, then those that name it. An originator or a",
      "place of the catalogue is no fond and is left out. Another municipality of the same name is told apart by its",
      "district, lordship or parish. Each fond that can hold the houses' holders goes into the skeleton:",
      "strom house add archive-only --town <L…> --archive … --fond \"<fond>, NAD <n>\" --what … --url <its page>.",
    ].join("\n"),
    options: [
      { name: "town", type: "string", value: "<L…|name>", description: "the municipality (its place record)" },
      { name: "name", type: "string", value: "<words>", description: "other words to look for (its old or German name, with its district)" },
    ],
    examples: ["strom house funds --town L0001", 'strom house funds --town L0001 --name "<old name>" --json'],
    async run(ctx, { opts }) {
      const tree = ctx.tree();
      const townRef = opt(opts.town);
      if (!townRef) throw new UsageError("which municipality?", { code: "house.body", hint: "strom house funds --town L0001 · strom house list" });
      const place = findTown(tree, townRef);
      const shared = ctx.settings.shared()?.value;
      if (!shared) throw new UsageError("no shared folder is set — strom keeps the pace of each host there", { code: "house.picture", hint: "strom setup" });
      const words = opt(opts.name);
      const report = await findFunds(place, { shared, env: ctx.env, tree, ...(words ? { words } : {}) });
      return { text: fundsText(report), data: report as unknown as Record<string, unknown> };
    },
  },
  {
    path: ["house", "manual"],
    summary: "Ask for a snapshot of the street panorama at houses, by hand (a task that waits for the person alone)",
    group: "sources",
    tree: true,
    writes: true,
    hidden: true,
    person: "Make the tasks by hand of a snapshot of the street panorama at these houses?",
    description: [
      "--panorama: one waiting task a house (spec 145 T15) with the address of the street panorama at its point (the",
      "person's --points, else the house's own; none: a search of the map for its municipality and number) — a snapshot",
      "of the screen there, inserted into the house's materials by the person. The services of street panoramas let no",
      "tool take their pictures: strom run never takes such a task, no agent wakes it, nothing is ever downloaded. One",
      "alive: given back (made false). --done: the snapshot inserted — the houses' such tasks closed (none: nothing).",
      "The person's: in a terminal it asks (--yes: no question); without one --yes is needed.",
    ].join("\n"),
    args: [{ name: "house", description: "A… or their keys (several), or its municipality and number", variadic: true }],
    options: [
      { name: "panorama", type: "boolean", description: "a snapshot of the street panorama (the one manual task there is)" },
      { name: "done", type: "boolean", description: "the snapshot inserted: the houses' such tasks closed" },
      { name: "town", type: "string", value: "<L…|name>", description: "every house of the municipality" },
      { name: "points", type: "string", value: "<json>", description: 'the person\'s points of houses, {"A…": {"lat": …, "lon": …}}', max: 20000 },
    ],
    examples: ["strom house manual A0001 --panorama --yes", "strom house manual A0001 --panorama --done --yes"],
    refusesFirst(ctx) {
      if (actsAsArchive(ctx.tree())) throw new UsageError("an archive writes nothing: its research is the person's alone", { code: "house.archive" });
    },
    async run(ctx, { args, opts }) {
      if (opts.panorama !== true) throw new UsageError("what by hand: --panorama", { code: "house.body", hint: "strom house manual A0001 --panorama --yes" });
      const tree = ctx.tree();
      const lang = tree.lang;
      const refs = housesAsked(tree, args, opt(opts.town));
      const done = opts.done === true;
      if (!ctx.yes && !done) {
        const question = ui(lang, "ui.house.panorama.ask", { count: String(refs.length) });
        if (!ctx.interactive) throw new NeedsInputError([{ key: "house.manual", kind: "consent", question, set: ["strom house manual", ...args.map(shellWord), "--panorama", "--yes"].join(" ") }]);
        if (!(await ctx.confirm(question, false))) return { text: ui(lang, "ui.house.kept"), data: { tasks: [], skipped: [], closed: [], asked: false } };
      }
      if (tree.dryRun) return { text: `would ${done ? "close" : "make"} the tasks of the panorama of ${refs.length} house(s)`, data: { tasks: [], skipped: [], closed: [] } };
      const out = houseManualPanorama(tree, refs, { points: pointsOf(opts.points), done });
      return {
        text: lines(
          ...tree.written.map((o) => o.summary),
          ...out.tasks.map((t) => `${t.house}: ${t.task}${t.made ? "" : " (alive already)"}`),
          ...out.skipped.map((s) => `${s.house}: skipped (${s.reasonCode})`),
          done && !out.closed.length ? "no task of a panorama alive: nothing closed" : "",
        ),
        data: { ...out, asked: true },
      };
    },
  },
  {
    path: ["house", "add"],
    summary: "Make a house record of a municipality and a number (the person's: listed although nobody of the tree lived there)",
    group: "sources",
    tree: true,
    writes: true,
    description: [
      "Makes the research's record of a house (A…). The municipality is its place record (L…) or the one place of that",
      "name; the number as written (\"16\", \"Dlouhá 12\", \"13/2\"). A municipality of two or more words in quotes.",
      "What the research finds of a house is written by the item commands: strom house add event|holder|resident|",
      "number|location|passed|manual|unknown|archive-only|look|look-picture|map|material|name <house> … (a municipality's skeleton: --town, and summary) — a house of the tree's facts",
      "gets its record by the first of them.",
    ].join("\n"),
    args: [
      { name: "town", description: "the municipality: L… or its name", required: true },
      { name: "number", description: "the house number as written", required: true, variadic: true },
    ],
    options: [{ name: "name", type: "string", value: "<name>", description: "the house's name after a family (\"U Lhotáků\")", max: 200 }],
    examples: ["strom house add L0001 16", 'strom house add "Nová Lhota" 12 --name "U Lhotáků"'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const place = findTown(tree, args[0]!);
      const agent = isAgent(ctx.env);
      const h = addHouse(tree, place, args.slice(1).join(" "), { ...(opt(opts.name) ? { name: opt(opts.name)!, nameBy: agent ? "research" : "user" } : {}), byUser: !agent });
      return { text: lines(...tree.written.map((o) => o.summary), `house ${h.id}: ${place.names[0]?.name ?? place.id} ${h.house}`), data: { house: houseView(tree, findHouse(tree, h.id)) } };
    },
  },
);

// ── the items ───────────────────────────────────────────────────────────────────────────────────────────────────

const SOURCE_OPTIONS: OptionDef[] = [
  { name: "source", type: "string", value: "<S…>", aliases: ["cite"], description: "the source of the research it is from" },
  { name: "locator", type: "string", value: "<where>", description: "where in the source: folio, page, entry (with --source)", max: 200 },
  { name: "url", type: "string", value: "<address>", description: "a web address it is from (a chronicle, a map, an article)" },
  { name: "from", type: "string", value: "<I…>", description: "the material it was read from: a research of the person's own taken in (origin import)" },
];
/** What a source's reading says in the place of a claim of the research's own taken over unread (spec 145 T7). */
const REPLACES: OptionDef = { name: "replaces", type: "string", value: "<item>", description: "an item of the research's own this one takes the place of, its ID kept (what a source read now says of a claim taken over unread); the person's items stay" };
const replaces = (opts: Record<string, unknown>) => opt(opts.replaces);
const CERTAINTY: OptionDef = { name: "certainty", type: "string", value: "<level>", description: `${HOUSE_CERTAINTIES.join(", ")} (default medium)` };

/** Who writes an item: the material of the person's own research (--from), the person at a terminal, the research. */
function originOf(ctx: Context, tree: Tree, opts: Record<string, unknown>): { origin: HouseOrigin; material?: string } {
  const from = opt(opts.from);
  if (from) {
    const id = normId(from, "input");
    const i = tree.get<Input>(id);
    if (!i) throw new UsageError(`no material ${id}`, { code: "house.body", hint: "strom input list" });
    return { origin: "import", material: id };
  }
  return { origin: isAgent(ctx.env) ? "research" : "user" };
}

/**
 * Whose a look is once it is written anew: a text is one, with one origin. The research's own only added to from a
 * material (--from; every sentence of it still there) stays the research's — a sentence more never makes all of it the
 * person's own research, as the app would say. Written in other words, it is the material's.
 */
function lookOrigin(was: House["look"], opts: Record<string, unknown>, said: HouseOrigin): HouseOrigin {
  if (said !== "import" || was?.origin !== "research") return said;
  const flat = (s: string) => foldText(s).replace(/\s+/gu, " ").trim();
  const now = flat(String(opts.text ?? ""));
  const sentences = flat(was.text).split(/(?<=[.!?…;。])\s*/u).map((s) => s.replace(/[.!?…;。\s]+$/u, "")).filter(Boolean);
  return sentences.length > 0 && sentences.every((s) => now.includes(s)) ? "research" : said;
}

/** Material given to a house (its inputs, not retracted nor hidden). */
function materialAt(tree: Tree, h: House): boolean {
  return tree.list<Input>("input").some((i) => !i.retracted && !i.hidden && (i.houses ?? []).includes(h.id));
}

/**
 * An agent writes nothing of a house from a source the person left out (spec 210 K2.6): asked with the lists as they are
 * now, under the lock of the write. The material of the person's own research (--from) is their word.
 */
function notLeftOut(ctx: Context, tree: Tree, h: Pick<House, "id" | "town" | "place">, opts: Record<string, unknown>): void {
  if (!isAgent(ctx.env) || opt(opts.from)) return;
  const { of, left, source, ...rest } = opts;
  const src = opt(source);
  const texts = Object.values(rest).flatMap((v) => (Array.isArray(v) ? v : [v])).filter((v): v is string => typeof v === "string");
  assertNotLeftOut(tree, h.place, h.town ? `--town ${h.place}` : h.id, { of: idsOpt(of), left: idsOpt(left), ...(src ? { source: normId(src, "source") } : {}), texts });
}

/** The person's points of houses given as JSON ({"A…": {"lat": …, "lon": …}}): only numbers within the globe kept. */
function pointsOf(v: unknown): Record<string, { lat: number; lon: number }> {
  const s = opt(v);
  if (!s) return {};
  let o: unknown;
  try {
    o = JSON.parse(s);
  } catch {
    throw new UsageError("--points is no JSON", { code: "house.body", hint: '--points \'{"A0001": {"lat": 50.1, "lon": 14.4}}\'' });
  }
  if (!o || typeof o !== "object" || Array.isArray(o)) throw new UsageError("--points is an object of houses", { code: "house.body" });
  const out: Record<string, { lat: number; lon: number }> = {};
  for (const [k, p] of Object.entries(o as Record<string, unknown>)) {
    const q = p as { lat?: unknown; lon?: unknown } | null;
    if (q && typeof q.lat === "number" && typeof q.lon === "number" && Number.isFinite(q.lat) && Number.isFinite(q.lon) && Math.abs(q.lat) <= 90 && Math.abs(q.lon) <= 180) out[k] = { lat: q.lat, lon: q.lon };
  }
  return out;
}

/** The houses asked: the arguments as given (A…, keys), or every house of a municipality (--town). */
function housesAsked(tree: Tree, args: string[], town: string | undefined): string[] {
  if (town) {
    const place = findTown(tree, town);
    return houseRows(tree, { town: place.id, on: true }).map((r) => r.id ?? r.key);
  }
  if (!args.length) throw new UsageError("which houses: A… (or their keys), or --town <L…>", { code: "house.body", hint: "strom house picture A0001 --find" });
  // several A… or keys; else the words are one house (its municipality and number)
  return args.every((a) => /^A\d{4,}$/u.test(a) || a.includes("|")) ? args : [args.join(" ")];
}

/** Several houses named (A… or keys, more than one): else the words are one house (its municipality and number). */
const severalHouses = (args: string[]): boolean => args.length > 1 && args.every((a) => /^A\d{4,}$/u.test(a) || a.includes("|"));

/**
 * Several houses asked at once (spec 145 T18): where they stand, their history, their stories — only those that need it
 * (core/housebulk.ts plans it, nothing written), what it takes said and asked in a terminal, then written as planned.
 */
async function bulkHouses(ctx: Context, kind: BulkKind, args: string[], opts: Record<string, unknown>) {
  const tree = ctx.tree();
  const lang = tree.lang;
  const town = opt(opts.town);
  if (town && args.length) throw new UsageError("either houses or --town, not both", { code: "house.body", hint: `strom house ${kind} --town L0001 --yes` });
  const refs = housesAsked(tree, args, town);
  if (refs.length > HOUSE_BULK_MAX) throw new UsageError(`at most ${HOUSE_BULK_MAX} houses at once (${refs.length} asked)`, { code: "house.many" });
  const top = (kind !== "request" && kind !== "extend") || opts.next === true;
  const dir = kind === "extend" ? (opts.dir as ExtendDir) : undefined;
  const plan = previewHouses(tree, kind, refs, dir);
  const skippedLines = plan.skipped.map((s) => `${s.house}: skipped (${s.reasonCode})`);
  const n = plan.houses.length + plan.alive.length;
  const { minutes, usd, measured } = plan.estimate;
  // what it takes in every answer (nothing to ask: nothing, 0 minutes)
  const estimate = { minutes, ...(usd !== undefined ? { usd } : {}), measured };
  if (!n) return { text: lines(...skippedLines, ui(lang, "ui.house.bulk.none")), data: { ...(kind === "locate" ? { locate: [] } : kind === "request" ? { tasks: [], towns: [] } : { tasks: [] }), ...(dir ? { dir } : {}), skipped: plan.skipped, asked: false, estimate } };
  if (!ctx.yes) {
    const one = n === 1 ? (plan.houses[0] ?? plan.alive[0])! : "";
    const question =
      kind === "locate"
        ? ui(lang, one ? "ui.house.locate.ask" : "ui.house.locate.ask.more", { house: one, count: String(n) })
        : kind === "request"
          ? ui(lang, "ui.house.request.ask.more", { count: String(n), tasks: String(plan.tasks) })
          : kind === "extend"
            ? ui(lang, one ? "ui.house.extend.ask" : "ui.house.extend.ask.more", { house: one, count: String(n), tasks: String(plan.tasks), dir: ui(lang, `ui.house.extend.dir.${dir!}`) })
            : ui(lang, "ui.house.story.ask.more", { count: String(n) });
    const set = ["strom house", kind, ...args.map(shellWord), ...(town ? ["--town", shellWord(town)] : []), ...(dir ? ["--dir", dir] : []), ...((kind === "request" || kind === "extend") && top ? ["--next"] : []), ...(opts.many === true ? ["--many"] : []), "--yes"].join(" ");
    if (!ctx.interactive) throw new NeedsInputError([{ key: `house.${kind}`, kind: "consent", question, set }]);
    ctx.io.stdout(`${lines(...skippedLines, minutes ? ui(lang, "ui.house.minutes", { minutes }) : undefined, usd !== undefined ? ui(lang, "ui.house.usd", { usd: humanCost(usd, lang) }) : undefined)}\n`);
    if (!(await ctx.confirm(question, false))) return { text: ui(lang, "ui.house.kept"), data: { skipped: plan.skipped, asked: false, estimate } };
  }
  if (tree.dryRun) return { text: `would ask for ${n} house(s) (${kind})`, data: { ...plan, asked: false } };
  if (kind === "locate") {
    const out = askHousesLocate(tree, refs);
    return {
      text: lines(
        ...tree.written.map((o) => o.summary),
        ...out.locate.map((l) => `${l.houses.join(", ")}: ${l.task}${l.made ? "" : " (alive already)"} — strom run takes it`),
        ...skippedLines,
        ui(lang, "ui.house.locate.asked", { count: String(n) }),
      ),
      data: { ...out, asked: true, estimate },
    };
  }
  if (kind === "request") {
    const out = askHousesRequest(tree, refs, { top });
    return {
      text: lines(
        ...tree.written.map((o) => o.summary),
        ...out.towns.map((t) => `${t.town}: its skeleton ${t.task} before its houses`),
        ...out.tasks.map((t) => `${t.houses.join(", ")}: ${t.task}${t.made ? "" : " (alive already)"} — strom run takes it`),
        ...skippedLines,
        ui(lang, top ? "ui.house.request.asked.top" : "ui.house.request.asked.queue", { count: String(n) }),
      ),
      data: { ...out, asked: true, estimate },
    };
  }
  if (kind === "extend") {
    const out = askHousesExtend(tree, refs, dir!, { top });
    return {
      text: lines(
        ...tree.written.map((o) => o.summary),
        ...out.tasks.map((t) => `${t.house}: ${t.task} (${t.dir})${t.made ? "" : " (alive already)"} — strom run takes it`),
        ...skippedLines,
        ui(lang, "ui.house.extend.asked.more", { count: String(n), dir: ui(lang, `ui.house.extend.dir.${dir!}`) }),
      ),
      data: { ...out, dir, asked: true, estimate },
    };
  }
  const out = askHousesStory(tree, refs);
  return {
    text: lines(
      ...tree.written.map((o) => o.summary),
      ...out.tasks.map((t) => `${t.house}: ${t.task}${t.made ? "" : " (alive already)"} — strom run takes it`),
      ...skippedLines,
      ui(lang, "ui.house.story.asked.more", { count: String(n) }),
    ),
    data: { ...out, asked: true, estimate },
  };
}

/** The live task that looks for the house's picture (its point the person's, where given). */
function findTask(tree: Tree, id: string): Task | undefined {
  return tree.list<Task>("task").find((t) => !t.retracted && t.lookFind && houseWork(t) === "look" && (t.subject ?? []).includes(id) && t.state !== "done" && t.state !== "dropped");
}

/** The candidates as the agent reads them: each step, then each candidate with what takes it in. */
function candidatesText(r: FindReport): string {
  const out: string[] = [];
  out.push(`${r.house}: ${r.point ? `point ${r.point.lat}, ${r.point.lon} (${r.point.from}${r.point.certainty ? `, ${r.point.certainty}` : ""}${r.point.person ? ", the person's" : ""})` : "no point"}`);
  for (const s of r.steps) out.push(`  ${s.step}: ${s.state}${s.note ? ` — ${s.note}` : ""}`);
  if (!r.candidates.length) out.push("no candidate");
  for (const [i, c] of r.candidates.entries()) {
    const facts = [c.dist !== undefined ? `${c.dist} m` : "", c.number ? "its number" : "", c.license ? `${c.license}${c.free ? "" : " (not free)"}` : "licence not given", c.credit ? `by ${truncate(c.credit, 80)}` : "", c.date ? c.date : "", c.item ? c.item : ""].filter(Boolean);
    out.push(`[${i + 1}] ${c.from}: ${truncate(c.title, 120)} — ${facts.join(", ")}`);
    if (c.about) out.push(`    ${truncate(c.about, 200)}`);
    out.push(`    page ${c.page}`);
    if (c.file) out.push(`    file ${c.file}`);
    if (c.catalogue) out.push(`    catalogue ${c.catalogue}`);
  }
  out.push(r.map.can ? `a view from the map can be cut: strom house add look-map ${r.house}` : `no view from the map: ${r.map.why}`);
  out.push(r.privatePictures ? "pictures for private use allowed: one without a free licence taken in with --private (no --license)" : "only a picture under a free licence is taken in; another: its link only (--overview)");
  return out.join("\n");
}

/** strom house picture --find: the person asks for pictures of houses to be looked for (spec 145 T15). */
async function findPictures(ctx: Context, args: string[], opts: Record<string, unknown>) {
  const tree = ctx.tree();
  const lang = tree.lang;
  const refs = housesAsked(tree, args, opt(opts.town));
  if (refs.length > HOUSE_FIND_MAX) throw new UsageError(`at most ${HOUSE_FIND_MAX} houses at once (${refs.length} asked)`, { code: "house.picture.many" });
  const points = pointsOf(opts.points);
  const label = refs.length === 1 ? refs[0]! : `${refs.length}`;
  if (!ctx.yes) {
    const question = ui(lang, refs.length === 1 ? "ui.house.find.ask" : "ui.house.find.ask.more", { house: label, count: String(refs.length) });
    if (!ctx.interactive) throw new NeedsInputError([{ key: "house.picture", kind: "consent", question, set: ["strom house picture", ...args.map(shellWord), "--find", ...(opt(opts.town) ? ["--town", shellWord(opt(opts.town)!)] : []), "--yes"].join(" ") }]);
    if (!(await ctx.confirm(question, false))) return { text: ui(lang, "ui.house.kept"), data: { tasks: [], skipped: [], asked: false } };
  }
  if (tree.dryRun) return { text: `would ask for a picture of ${refs.length} house(s) to be looked for`, data: { tasks: [], skipped: [], asked: false } };
  const out = askHousePictureFind(tree, refs, points);
  // not found before, nothing new since (spec 145 T17, 14 Dec): not looked for again — no task, no session
  const stale = out.tasks.flatMap((t) => {
    const h = tree.get<House>(t.house);
    // the person's point given with it (the Strom app's pin): its picture looked for there
    const day = h && !tree.get<Task>(t.task)?.lookPoint && !out.locate.some((l) => l.houses.includes(h.id)) ? locateNothingNew(tree, h) : undefined;
    return day ? [`${t.house}: where it stands not found ${day}, nothing new since — not looked for again (its picture by its street and number only, no session)`] : [];
  });
  return {
    text: lines(
      ...tree.written.map((o) => o.summary),
      ...out.tasks.map((t) => `${t.house}: ${t.task}${t.made ? "" : " (alive already)"} — strom run takes it`),
      ...out.skipped.map((s) => `${s.house}: skipped (${s.reasonCode})`),
      // where they stand first (spec 145 T17): the searches of their pictures wait for it
      ...out.locate.map((l) => `${l.houses.join(", ")}: where ${l.houses.length === 1 ? "it stands" : "they stand"} first — ${l.task}${l.made ? "" : " (alive already)"}; the search for the picture waits for it`),
      ...stale,
      out.tasks.length ? ui(lang, "ui.house.find.asked", { count: String(out.tasks.length) }) : "",
    ),
    data: { ...out, asked: true },
  };
}

/** The house the item goes to: its record, made for a house of the tree's facts by the first item. */
function target(tree: Tree, ref: string[]): House {
  return recordOf(tree, findHouse(tree, ref.join(" ")));
}

/** A picture only under a free licence (spec 145 T1): else only its link, by hand. */
function notFree(license: string, manual: string): void {
  if (!freeLicence(license))
    throw new UsageError(`"${license}" allows no free use: a picture only under a free licence (public domain, CC0, CC BY, CC BY-SA, GFDL, Free Art License, an open government licence) — never NC, ND or all rights reserved`, {
      code: "house.body",
      hint: `its link only, to be seen by hand: strom house add manual ${manual}`,
    });
}

type ItemRun = (ctx: Context, tree: Tree, h: House, opts: Record<string, unknown>) => { id?: string; what: string; task?: string };

/**
 * What a municipality's skeleton holds (spec 030 part 2: its record of the houses' research, no number): what was gone
 * through, what is only by hand, what is not known, what is only in a reading room, its maps, its summary.
 */
const TOWN_KINDS = new Set(["passed", "manual", "unknown", "archive-only", "map", "summary", "picture", "field-name", "street"]);
/** What only a municipality's skeleton holds (--town, no house): its summary, its pictures, its field names, its streets (spec 145). */
const TOWN_ONLY = new Set(["summary", "picture", "field-name", "street"]);
const TOWN_OPTION: OptionDef = { name: "town", type: "string", value: "<L…|name>", description: "the municipality's skeleton instead of a house (what its houses' research stands on: no house argument)" };

/** How much of a source was read (spec 208 K2.1), as the options say: none said, none supposed. */
function rangeOf(opts: Record<string, unknown>): HouseReadRange | undefined {
  const extent = maybe(opts.range, HOUSE_READ_EXTENTS, "range");
  const years = opt(opts.years)?.replace(/(\p{Nd})\s*-\s*(?=\p{Nd})/gu, "$1–");
  const pages = opt(opts.pages)?.replace(/(\p{Nd})\s*-\s*(?=\p{Nd})/gu, "$1–");
  if (!extent) {
    if (years || pages) throw new UsageError("--years and --pages say what --range was read", { code: "house.body", hint: `--range ${HOUSE_READ_EXTENTS.join("|")}` });
    return undefined;
  }
  if (extent === "targeted" && !years && !pages) throw new UsageError("read for what? the years or the pages of it", { code: "house.body", hint: "--range targeted --years 1790-1810 (or --pages …)" });
  return { extent, ...(years ? { years: text(years, "years", 100) } : {}), ...(pages ? { pages: text(pages, "pages", 200) } : {}) };
}

/** IDs of sources given to an option, by commas or one by one. */
const idsOpt = (v: unknown): string[] => listOpt(v).flatMap((x) => x.split(",")).map((x) => x.trim()).filter(Boolean);

/** Which sources of the list what was gone through is of (spec 210 K5.4): --of, --left, --unavailable, and the task it was gone through in. */
function listedOf(ctx: Context, tree: Tree, h: House, opts: Record<string, unknown>, range: HouseReadRange | undefined): Pick<HousePassed, "of" | "left" | "unavailable" | "task"> {
  const [of, left] = [idsOpt(opts.of), idsOpt(opts.left)];
  const checklist = opts.checklist === true;
  const closed = opts.unavailable === true;
  if (!of.length && !left.length && !closed) return {};
  if (left.length && !checklist) throw new UsageError("--left goes with --checklist: the sources of the list not gone through", { code: "house.body" });
  if (closed && (checklist || range || opts.found === "yes")) throw new UsageError("--unavailable: the source did not open — alone, without --checklist, --range and --found yes", { code: "house.body" });
  if (closed && !of.length) throw new UsageError("which source did not open? --of <its ID>", { code: "house.body" });
  if (of.length && !checklist && !range && !closed) throw new UsageError("how much of it was read?", { code: "house.body", hint: "--range whole, --range targeted --years … (or --pages …), --range part, or it did not open: --unavailable" });
  const where = h.town ? `--town ${h.place}` : h.id;
  const all = houseSourceStates(tree, h.town ? { key: "", place: { id: h.place } } : findHouse(tree, h.id));
  const refs = (ids: string[]) => [...new Set(ids.map((x) => sourceRef(all, x, where)))];
  const [o, l] = [refs(of), refs(left)];
  const both = o.filter((x) => l.includes(x));
  if (both.length) throw new UsageError(`${both.join(", ")}: gone through (--of) or not (--left), not both`, { code: "house.body" });
  const task = currentSession(tree, ctx.env, ctx.refs)?.task;
  return { ...(o.length ? { of: o } : {}), ...(l.length ? { left: l } : {}), ...(closed ? { unavailable: true as const } : {}), ...(task ? { task } : {}) };
}

/** What of its sources a house is asked for: none — nothing said. */
function scopeOf(opts: Record<string, unknown>): HouseScopeAsk | undefined {
  const kind = opt(opts.scope) ? oneOf(opts.scope, ["new", "rest", "unpassed", "all"] as const, "scope") : undefined;
  const sources = idsOpt(opts.source);
  if (kind && sources.length) throw new UsageError("either --scope or --source, not both", { code: "house.body" });
  if (opts["house-only"] === true && opts["with-people"] === true) throw new UsageError("either --house-only or --with-people, not both", { code: "house.body" });
  const people = opts["house-only"] === true ? false : opts["with-people"] === true ? true : undefined;
  if (!kind && !sources.length && people === undefined) return undefined;
  return { ...(kind ? { kind } : {}), ...(sources.length ? { sources } : {}), ...(people !== undefined ? { people } : {}) };
}

const scopeArgs = (opts: Record<string, unknown>): string[] => [
  ...(opt(opts.scope) ? ["--scope", shellWord(opt(opts.scope)!)] : []),
  ...idsOpt(opts.source).flatMap((x) => ["--source", shellWord(x)]),
  ...(opts["house-only"] === true ? ["--house-only"] : []),
  ...(opts["with-people"] === true ? ["--with-people"] : []),
];

/** How each source stands with a house, a line of each state. */
function statesLines(tree: Tree, row: HouseRow, states: HouseSourceState[]): string[] {
  const id = row.id ?? row.key;
  const said = (s: HouseSourceState) => {
    const more = [s.years, s.pages && `pages ${s.pages}`].filter(Boolean).join(", ");
    return `${s.ref}${s.state === "part" && more ? ` (${more})` : ""}`;
  };
  if (!sourcesGoneThrough(tree, row) && states.every((s) => s.state === "new")) return [`## How they stand with ${id}: not researched yet`];
  const by = (state: HouseSourceState["state"]) => states.filter((s) => s.state === state && s.by !== "hand").map(said);
  return [`## How they stand with ${id}`, ...(["new", "part", "unavailable", "left", "unknown", "read"] as const).flatMap((k) => (by(k).length ? [`  ${k}: ${by(k).join(", ")}`] : []))];
}

/**
 * A task that goes through the sources of a house again adds and replaces nothing (spec 210 K5.3): its agent's point or
 * look over one written before the task, an item of before in whose place it writes. A guess of the research's own gives
 * way to a surer point or look.
 */
function staysWritten(ctx: Context, tree: Tree, kind: string, h: House, opts: Record<string, unknown>): void {
  if (h.town || !isAgent(ctx.env)) return;
  const s = currentSession(tree, ctx.env, ctx.refs);
  const t = s?.task ? tree.get<Task>(s.task) : undefined;
  if (!t?.scope || !housesOfTask(t).includes(h.id)) return;
  const item = opt(opts.replaces)?.trim();
  const at = kind === "location" && opts.none !== true ? h.location : kind === "look" ? h.look : undefined;
  if (!item && !at) return;
  if (at && at.origin === "research" && at.certainty === "guess" && certainty(opts) !== "guess") return;
  // written in this task: its own to set right
  const sessions = new Set(tree.list<Session>("session").filter((x) => x.task === t.id).map((x) => x.id));
  const what = item ?? (kind === "location" ? "point " : "look");
  const mine = tree.readOps().some((o) => sessions.has(o.by) && o.targets.includes(h.id) && (item ? o.targets.includes(item) && o.op === "house.item" && o.summary.startsWith(`${h.id} +`) : o.summary.startsWith(`${h.id} ${what}`)));
  if (mine) return;
  throw new UsageError(`${item ?? (kind === "location" ? "the point" : "the look")} of ${h.id} was written before this task: it stays, what this task finds is added beside it`, {
    code: "house.scope.stays",
    hint: `strom house add unknown ${h.id} --text "<what the source says instead of ${item ?? (kind === "location" ? "its point" : "its look")}>"`,
  });
}

/** What was gone through with its range said in it (shown whole wherever it is): nothing found is so of what was read alone (K2.2). */
function passedText(lang: string, what: string, range: HouseReadRange | undefined, found: boolean | undefined, closed = false): string {
  if (closed) return shorten(what, 960) + ` – ${phrase(lang, "house.range.closed")}`;
  if (!range) return what;
  const of = [range.years ? phrase(lang, "house.range.years", { years: range.years }) : "", range.pages ? (/^\p{Nd}/u.test(range.pages) ? phrase(lang, "house.range.pages", { pages: range.pages }) : range.pages) : ""].filter(Boolean).join(", ");
  const read = range.extent === "whole" ? [phrase(lang, "house.range.whole"), of].filter(Boolean).join(", ") : of ? phrase(lang, range.extent === "part" ? "house.range.part.of" : "house.range.targeted", { what: of }) : phrase(lang, "house.range.part");
  const said = ` – ${[read, found === false ? phrase(lang, "house.range.none") : ""].filter(Boolean).join("; ")}`;
  return shorten(what, 1000 - said.length) + said;
}

/** A text of at most `max` characters, never cut inside a character. */
const shorten = (s: string, max: number) => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/[\ud800-\udbff]$/u, "")}…`);

/** The years of a contradiction or of its reading (--years): a year or from-to. */
function yearsOpt(v: unknown): { from: number; to: number } | undefined {
  const said = opt(v);
  if (!said) return undefined;
  const years = /^\s*[0-9]{4}\s*(?:[–-]\s*(?:[0-9]{2}|[0-9]{4})\s*)?$/u.test(said) ? yearsWritten(said) : undefined;
  if (!years) throw new UsageError("--years: a year or from-to", { code: "house.body", hint: "--years 1793 or --years 1790-1795" });
  return years;
}

/**
 * A finding that contradicts what was gone through with nothing found (spec 208 K2.3): written to the house whole — the
 * finding, what was read, that it may have been overlooked. No reading, no task, no question comes of it.
 */
function addAgainst(ctx: Context, tree: Tree, h: House, opts: Record<string, unknown>): { id: string; what: string } {
  const against = opt(opts.against)!;
  const p = h.passed.find((x) => x.id === against);
  const show = `strom house show ${h.town ? `--town ${h.place}` : h.id}`;
  if (!p) throw new UsageError(`nothing gone through ${against} at ${h.id}`, { code: "house.body", hint: show });
  if (p.found === true) throw new UsageError(`${against} said something of the house: only what was gone through with nothing found is contradicted so`, { code: "house.body", hint: show });
  if (opt(opts.question) || opts.look === true) throw new UsageError("--against goes without --question and --look: no task and no question comes of it", { code: "house.body" });
  const src = opt(opts.source) ? normId(opt(opts.source)!, "source") : undefined;
  if (src && !tree.get(src)) throw new UsageError(`no source ${src}`, { code: "house.body" });
  const years = yearsOpt(opts.years);
  const said = text(opts.text, "text", 1000);
  const room = 1000 - phrase(tree.lang, "house.against", { text: "", passed: "" }).length;
  // what was read of it stays whole, the source's description is shortened
  const tail = p.range ? p.what.slice(Math.max(0, p.what.lastIndexOf(" – "))) : "";
  const passed = shorten(p.what.slice(0, p.what.length - tail.length), Math.max(400, room - said.length) - tail.length) + tail;
  const { id } = addHouseItem(tree, h.id, "unknown", { text: phrase(tree.lang, "house.against", { text: shorten(said, room - passed.length), passed }), against, ...(src ? { source: src } : {}), ...(years ? { years } : {}), origin: originOf(ctx, tree, opts).origin }, `contradicts ${against}`);
  return { id, what: `it contradicts ${against}; nothing is read again unless the person chooses so` };
}

function itemCommand(kind: string, summary: string, options: OptionDef[], examples: string[], run: ItemRun, description?: string): CommandDef {
  const town = TOWN_KINDS.has(kind);
  const only = TOWN_ONLY.has(kind);
  return {
    path: ["house", "add", kind],
    summary,
    group: "sources",
    tree: true,
    writes: true,
    ...(description ? { description } : {}),
    args: only ? [] : [{ name: "house", description: `A…, its key (town|number), or its municipality and number${town ? " (none with --town)" : ""}`, required: !town, variadic: true }],
    options: town ? [...(only ? [{ ...TOWN_OPTION, description: "the municipality: L… or its name" }] : [TOWN_OPTION]), ...options] : options,
    examples,
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const townRef = town ? opt(opts.town) : undefined;
      if (townRef && args.length) throw new UsageError("either a house or --town, not both", { code: "house.body", hint: `strom house add ${kind} --town <L…> …` });
      if (!townRef && (only || !args.length)) throw new UsageError(only ? "missing --town" : "which house?", { code: "house.body", hint: only ? `strom house add ${kind} --town L0001 …` : "strom house list" });
      const place = townRef ? findTown(tree, townRef) : undefined;
      const out = tree.withTreeLock(() => {
        const h = place ? townRecordOf(tree, place) : target(tree, args);
        notLeftOut(ctx, tree, h, opts);
        staysWritten(ctx, tree, kind, h, opts);
        const r = run(ctx, tree, h, opts);
        return { h, ...r };
      });
      const v = place ? townView(tree, place) : houseView(tree, findHouse(tree, out.h.id));
      return {
        text: lines(
          ...tree.written.map((o) => o.summary),
          out.id ? `${out.id} written to ${out.h.id} (${out.what})` : `${out.h.id}: ${out.what}`,
          out.task
            ? houseWork(tree.get<Task>(out.task) ?? { origin: "" }) === "look"
              ? `${out.task}: the house's look, raised by its material given after its research (the look of the houses is on)`
              : `${out.task}: the house's research, raised by its material (the history of the houses is on)`
            : undefined,
        ),
        data: { house: out.h.id, ...(place ? { town: place.id } : {}), ...(out.id ? { item: out.id } : {}), ...(out.task ? { task: out.task } : {}), view: v },
      };
    },
  };
}

const sources = (tree: Tree, opts: Record<string, unknown>) => houseSources(tree, { ...(opt(opts.source) ? { source: opt(opts.source)! } : {}), ...(opt(opts.locator) ? { page: opt(opts.locator)! } : {}), ...(opt(opts.url) ? { url: opt(opts.url)! } : {}) });
const certainty = (opts: Record<string, unknown>) => maybe(opts.certainty, HOUSE_CERTAINTIES, "certainty") ?? "medium";
const person = (tree: Tree, v: unknown): string | undefined => {
  const p = opt(v);
  if (!p) return undefined;
  const id = normId(p, "person");
  if (!tree.get(id)) throw new UsageError(`no person ${id}`, { code: "house.body", hint: "strom person find <name>" });
  return id;
};
const span = (opts: Record<string, unknown>) => ({ ...(opt(opts.since) ? { from: opt(opts.since)! } : {}), ...(opt(opts.until) ? { to: opt(opts.until)! } : {}), ...(opt(opts.died) ? { died: opt(opts.died)! } : {}) });
/**
 * Today's holders and residents are never written (spec 030 K1.4a, K6.7): an open record (no --until) since a year of
 * the last HOUSE_RECENT years is refused unless it is a person of the tree (--person). To an agent anybody whose time
 * reaches those years and whose death is not documented, and one with no time at all until it is said not to be known
 * (spec 210 K5.6, core/houseliving.ts).
 */
const HOUSE_RECENT = 100;
function notToday(ctx: Context, tree: Tree, h: Pick<House, "id">, opts: Record<string, unknown>, person: string | undefined, what: "holder" | "resident"): void {
  if (isAgent(ctx.env)) {
    // an item written anew keeps the person the user linked it to
    // (one that is never replaced is said first: a year added would not help)
    const old = replaces(opts) ? (replaceable(tree, h.id, `${what}s`, replaces(opts)!) as House["holders"][number]) : undefined;
    const who = person ?? (old?.link?.by === "user" ? old.person : undefined);
    const src = sources(tree, opts);
    if (opts.died !== undefined && !yearsIn(text(opts.died, "died", 40)).length) throw new UsageError("--died: the year of the death", { code: "house.body" });
    if (opts.died !== undefined && !src) throw new UsageError("--died goes with the source that says it: --source or --url", { code: "house.body" });
    return assertNotLiving(tree, { name: text(opts.name, "name", 200), ...span(opts), ...(who ? { person: who } : {}), ...(src ? { sources: src } : {}) }, what, opts.undated === true);
  }
  const s = span(opts);
  const year = Number(/\p{N}{4}/u.exec(s.from ?? "")?.[0] ?? NaN);
  if (person || s.to || !Number.isFinite(year) || year < new Date().getFullYear() - HOUSE_RECENT) return;
  throw new UsageError(`a ${what} since ${s.from} with no end is one of today's — today's holders and residents of a house are never written`, {
    code: "house.body",
    hint: `one who left or died: --until <year>; a person of the family tree: --person P…; otherwise leave them out`,
  });
}

const SPAN: OptionDef[] = [
  { name: "since", type: "string", value: "<year>", description: "from when (a year, a year and month: 1858, 1868-05)", max: 40 },
  { name: "until", type: "string", value: "<year>", description: "until when", max: 40 },
];

const DIED: OptionDef = { name: "died", type: "string", value: "<year>", description: "when they died, as the source given says it: one whose time there reaches the last 100 years an agent writes only so, or as a person of the tree with a recorded death", max: 40 };
const UNDATED: OptionDef = { name: "undated", type: "boolean", description: "when is not known: the source gives no year and has no date (without a year an agent writes nobody unless it says so)" };

/**
 * A picture of the house itself taken into the research's materials (spec 145 T14): strom fetches its file itself, one
 * polite request outside the tree's lock, then writes the material and the look's image under it; an overview (the
 * house among others) only its link. The house's look first (house add look).
 */
function lookPicture(): CommandDef {
  return {
    path: ["house", "add", "look-picture"],
    summary: "Take a picture of the house itself into the research's materials (strom fetches its file), or write an overview's link",
    group: "sources",
    tree: true,
    writes: true,
    lock: "sections",
    description: [
      "A picture of the house itself, at its page on the web (--url: the picture's page, its source; --file: the address",
      "of its file): strom fetches the file itself — one request at the host's pace, its robots.txt kept, https only, a",
      `picture only (JPEG, PNG, WebP, GIF, TIFF), at most ${HOUSE_PICTURE_MAX / 1024 / 1024} MB — and keeps it as a material of the house (a photo, titled`,
      "with its host in the research language) and as an image of its look (house true, taken true). The scaled version",
      "where the source offers one (a larger preview of the file, about 1920 px — Wikimedia Commons scales only to its standard widths: 1280, 1920, 3840), never more than needed. The licence",
      "and the credit are written as the source gives them; they never decide whether it is taken. The same page again:",
      "its image replaced, never two. --overview: a picture that shows the house among others (the green, a street) —",
      "only its link (house false), nothing fetched. The house's look first: strom house add look. A file strom cannot",
      "take in: its link only (--overview), or what it shows in the look's words. --private: a picture without a free",
      "licence taken in for private use — only where the person turned pictures for private use on (houses.privatePictures",
      "on): no licence written, the picture marked private (the research's own outputs show it with its source, what goes",
      "out to others only its link); robots.txt and each site's pace hold as ever.",
    ].join("\n"),
    args: [{ name: "house", description: "A…, its key (town|number), or its municipality and number", required: true, variadic: true }],
    options: [
      { name: "url", type: "string", value: "<address>", description: "the picture's page (its source)" },
      { name: "file", type: "string", value: "<address>", description: "the address of its file, fetched by strom (https)" },
      { name: "overview", type: "boolean", description: "an overview that shows the house among others: only its link, nothing fetched" },
      { name: "credit", type: "string", value: "<text>", description: "whose it is, as the source says", max: 300 },
      { name: "license", type: "string", value: "<licence>", description: "its licence, as the source says", max: 200 },
      { name: "private", type: "boolean", description: "for private use, its licence unknown (only with houses.privatePictures on; no --license)" },
    ],
    examples: [
      'strom house add look-picture A0001 --url https://example.org/wiki/File:Lhota_9.jpg --file https://example.org/thumb/Lhota_9.jpg/1920px-Lhota_9.jpg --credit "<author>" --license "CC BY-SA 4.0"',
      "strom house add look-picture A0001 --url https://example.org/green --overview",
    ],
    async run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const page = text(opts.url, "url", 2000);
      if (!/^https?:\/\/\S/iu.test(page)) throw new UsageError(`"${page.slice(0, 200)}" is no web address`, { code: "house.body" });
      const overview = opts.overview === true;
      const fileUrl = opt(opts.file);
      if (overview === !!fileUrl) throw new UsageError("either --file <the address of its file> or --overview", { code: "house.body", hint: "strom help house add look-picture" });
      const credit = opt(opts.credit)?.slice(0, 300);
      const license = opt(opts.license)?.slice(0, 200);
      const priv = opts.private === true;
      if (priv && license) throw new UsageError("a picture for private use has no licence: --private without --license", { code: "house.body" });
      if (priv && overview) throw new UsageError("--private takes the picture in: with --file, not --overview", { code: "house.body" });
      // the person's choice alone (strom config set houses.privatePictures on --for-tree, the Strom app's settings)
      if (priv && !ctx.settings.privatePictures(tree.config))
        throw new UsageError("pictures for private use are off in this research — only a picture under a free licence is taken in", {
          code: "house.picture.private",
          hint: "its link only: --overview (the person alone turns pictures for private use on)",
        });
      const row = findHouse(tree, args.join(" "));
      const noLook = () => new UsageError(`the house ${row.id ?? row.key} has no look written yet — its pictures go with its look`, { code: "house.body", hint: `strom house add look ${row.id ?? shellWord(row.key)} --text "<what it looked like>" --certainty …` });
      if (!row.id || !tree.get<House>(row.id)?.look) throw noLook();
      const id = row.id;
      notLeftOut(ctx, tree, tree.get<House>(id)!, opts);
      const shared = ctx.settings.shared()?.value;
      if (!overview && !shared) throw new UsageError("no shared folder is set — strom keeps the pace of each host there", { code: "house.picture", hint: "strom setup" });
      if (tree.dryRun) return { text: overview ? `would write the overview ${page} to ${id}` : `would take the picture ${fileUrl} into the materials of ${id}`, data: { house: id } };
      const fetched = overview ? undefined : await fetchHousePicture(fileUrl!, shared!, ctx.env);
      const input = tree.withTreeLock(() => {
        const h = tree.get<House>(id);
        if (!h?.look) throw noLook();
        notLeftOut(ctx, tree, h, opts);
        if (!fetched) {
          putLookImage(tree, id, { url: page, ...(credit ? { credit } : {}), ...(license ? { license } : {}), house: false }, "look");
          return undefined;
        }
        const i = pictureInput(tree, h, fetched, shared!);
        putLookImage(tree, id, { file: i.id, sha: fetched.sha, mime: fetched.mime, house: true, url: page, ...(credit ? { credit } : {}), ...(license && !priv ? { license } : {}), at: now(), taken: true, ...(priv ? { private: true as const } : {}) }, "look");
        return i;
      });
      return {
        text: lines(...tree.written.map((o) => o.summary), input ? `${input.id}: the picture of ${id} taken in (${fetched!.mime}, ${Math.max(1, Math.round(fetched!.bytes.length / 1024))} kB)` : `${id}: an overview's link`),
        data: { house: id, ...(input ? { input: input.id } : {}), view: houseView(tree, findHouse(tree, id)) },
      };
    },
  };
}

/** strom house add look-map --layer: a view of an old aerial photo or of the relief at the house, a material of it to be looked at. */
async function guideView(ctx: Context, tree: Tree, row: HouseRow, layerId: string) {
  const id = row.id;
  const h = id ? tree.get<House>(id) : undefined;
  if (!id || !h) throw new UsageError(`the house ${row.key} has no record yet`, { code: "house.body", hint: `strom house add location ${shellWord(row.key)} …` });
  const point = findPoint(tree, h, findTask(tree, id));
  const chance = mapChance(point);
  // a point good enough, whether today's orthophoto covers it or not
  if (!point || !mapPointOk(point)) throw new UsageError(`no view from the map of ${id}: ${chance.why}`, { code: "house.map.none", hint: `its point first: strom house add location ${id} …` });
  const can = guideLayers(point);
  const layer = can.find((l) => l.id === layerId);
  if (!layer) throw new UsageError(`no view of the layer "${layerId}" at ${id}`, { code: "house.map.none", hint: can.length ? `--layer ${can.map((l) => l.id).join("|")}${cutLayer(point)?.id === layerId ? " — today's orthophoto: strom house add look-map without --layer" : ""}` : "no layer strom can cut such a view from covers its point" });
  const shared = ctx.settings.shared()?.value;
  if (!shared) throw new UsageError("no shared folder is set — strom keeps the pace of each host there", { code: "house.picture", hint: "strom setup" });
  if (tree.dryRun) return { text: `would cut a view of ${layer.id} at ${id}`, data: { house: id } };
  const name = cutName(layer, point, id);
  let input = tree.list<Input>("input").find((i) => !i.retracted && (i.houses ?? []).includes(id) && (i.name === `${name}.jpg` || i.name === `${name}.png`) && fs.existsSync(inputPath(tree, i) ?? ""));
  const had = !!input;
  if (!input) {
    const cut = await fetchCut(layer, point, { shared, env: ctx.env }, id);
    input = tree.withTreeLock(() => pictureInput(tree, tree.get<House>(id)!, cut, shared, phrase(tree.lang, "house.map.title", { credit: `${layer.label[tree.lang] ?? layer.label.en}; ${layer.attribution}` })));
  }
  const file = inputPath(tree, input)!;
  const { metresWide, metresHigh } = cutOf(layer);
  return {
    text: lines(
      `${input.id}: ${had ? "the view cut before" : "a view"} of ${layer.id} at ${id}, a material of the house (${layer.attribution}, ${layer.license})`,
      `  look at it: ${file}`,
      `  ${metresWide} × ${metresHigh} m, the house's point in the middle${layer.crs ? "; its grid is turned a few degrees from north" : ""}. Not looked at: not gone through. ${layer.kind === "relief" ? "A guide where to look, never by itself a proof of its place." : "Its year is the photo's, never a year of building."}`,
    ),
    data: { house: id, input: input.id, file, layer: layer.id, metres: [metresWide, metresHigh], ...(had ? { had: true } : {}) },
  };
}

function lookMap(): CommandDef {
  return {
    path: ["house", "add", "look-map"],
    summary: "Take a view of the house from the map into the research's materials: strom cuts the orthophoto at its point",
    group: "sources",
    tree: true,
    writes: true,
    lock: "sections",
    description: [
      "A view from above at the house's point (spec 145 T15): strom asks a map service it ships for one cut — 120 × 90 m",
      "on the ground, 1024 × 768 px, one request at the service's pace — and keeps it as a material of the house and as an",
      "image of its look (kind map), credited and licensed as the service asks (the orthophoto of ČÚZK: \"ČÚZK – on-line\",",
      "CC BY 4.0). Only a house whose point is the person's or the research's of medium certainty or more, inside the",
      "service's area (strom house candidates says whether it can); a guessed point would show a neighbour's house. The",
      "house's look first: strom house add look. Again: its view replaced, never two.",
      "--layer: a view only to be looked at, of an old aerial photo or of the relief of the terrain (strom help house add",
      "map lists the layers) — 360 × 270 m, the house with its neighbours, a material of the house alone, never a picture",
      "of its look (no look needed first); cut at a point once, then the same file is named again without a request.",
      "Only what was seen in the file is written, and only a view looked at is one gone through.",
    ].join("\n"),
    args: [{ name: "house", description: "A…, its key (town|number), or its municipality and number", required: true, variadic: true }],
    options: [{ name: "layer", type: "string", value: "<id>", description: "an old aerial photo or the relief instead of today's orthophoto, only to be looked at (cz-ortho-1950, cz-relief)" }],
    examples: ["strom house add look-map A0001", "strom house add look-map A0001 --layer cz-ortho-1950"],
    async run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const row = findHouse(tree, args.join(" "));
      if (opt(opts.layer)) return guideView(ctx, tree, row, opt(opts.layer)!);
      const noLook = () => new UsageError(`the house ${row.id ?? row.key} has no look written yet — its pictures go with its look`, { code: "house.body", hint: `strom house add look ${row.id ?? shellWord(row.key)} --text "<what it looked like>" --certainty …` });
      const h = row.id ? tree.get<House>(row.id) : undefined;
      if (!h?.look) throw noLook();
      const id = h.id;
      const point = findPoint(tree, h, findTask(tree, id));
      const chance = mapChance(point);
      if (!chance.can) throw new UsageError(`no view from the map of ${id}: ${chance.why}`, { code: "house.map.none", hint: point?.from === "town" || !point ? `its point first: strom house add location ${id} …` : "describe the house in its look's words" });
      const layer = cutLayer(point)!;
      const shared = ctx.settings.shared()?.value;
      if (!shared) throw new UsageError("no shared folder is set — strom keeps the pace of each host there", { code: "house.picture", hint: "strom setup" });
      if (tree.dryRun) return { text: `would cut a view from the map (${layer.id}) at ${id}`, data: { house: id } };
      const cut = await fetchCut(layer, point!, { shared, env: ctx.env }, id);
      const input = tree.withTreeLock(() => {
        const x = tree.get<House>(id);
        if (!x?.look) throw noLook();
        const i = pictureInput(tree, x, cut, shared, phrase(tree.lang, "house.map.title", { credit: layer.attribution }));
        // one view from the map a house: an earlier one of another point gives way
        if (x.look.images?.some((im) => im.kind === "map" && im.url !== cut.url))
          setHouse(tree, id, (y) => {
            if (y.look?.images) y.look = { ...y.look, images: y.look.images.filter((im) => im.kind !== "map" || im.url === cut.url) };
          }, "look: its earlier view from the map replaced");
        putLookImage(tree, id, { file: i.id, sha: cut.sha, mime: cut.mime, house: true, kind: "map", url: cut.url, credit: layer.attribution, license: layer.license, at: now(), taken: true }, "look");
        return i;
      });
      return {
        text: lines(...tree.written.map((o) => o.summary), `${input.id}: the view of ${id} from the map taken in (${layer.attribution}, ${layer.license})`),
        data: { house: id, input: input.id, layer: layer.id, view: houseView(tree, findHouse(tree, id)) },
      };
    },
  };
}

register(
  itemCommand(
    "event",
    "Write what happened to a house: built, rebuilt, a fire, a flood, a transfer, a renumbering, demolished, an auction",
    [
      { name: "kind", type: "string", value: "<kind>", description: HOUSE_EVENT_KINDS.join(", ") },
      { name: "date", type: "string", value: "<date>", description: "when: a year, a year and month, a day (1781, 1868-05)", max: 40 },
      { name: "text", type: "string", value: "<text>", description: "what happened, in the research language", max: 1000 },
      CERTAINTY,
      { name: "sensitive", type: "boolean", description: "of the 20th century and sensitive (a confiscation, an expulsion): shared outputs hide it" },
      ...SOURCE_OPTIONS,
      REPLACES,
    ],
    ['strom house add event A0001 --kind fire --date 1868-05 --text "<what the chronicle says>" --certainty medium --url https://example.org/chronicle', "strom house add event A0001 --kind transfer --date 1781 --text \"<who bought it>\" --source S0001 --locator \"fol. 12\" --certainty high", 'strom house add event A0001 --replaces e1 --kind fire --date 1905-11 --text "<what the source read now says>" --source S0002 --locator "<page>" --certainty medium'],
    (ctx, tree, h, opts) => {
      const o = originOf(ctx, tree, opts);
      const { house, id } = addHouseItem(tree, h.id, "timeline", {
        kind: oneOf(opts.kind, HOUSE_EVENT_KINDS, "kind"),
        ...(opt(opts.date) ? { date: opt(opts.date)! } : {}),
        text: text(opts.text, "text", 1000),
        certainty: certainty(opts),
        ...(sources(tree, opts) ? { sources: sources(tree, opts)! } : {}),
        ...(o.material ? { material: o.material } : {}),
        origin: o.origin,
      }, "event", replaces(opts));
      if (opts.sensitive === true && !house.sensitive?.includes(id)) setHouse(tree, house.id, (x) => void (x.sensitive = [...(x.sensitive ?? []), id]), `${id} sensitive`);
      return { id, what: String(opts.kind) };
    },
  ),
  itemCommand(
    "holder",
    "Write who held a house, when, and how it came to them",
    [
      { name: "name", type: "string", value: "<name>", description: "the holder as the record names them", max: 200 },
      { name: "person", type: "string", value: "<P…>", description: "the person of the tree, where it is one (people off the tree only named)" },
      ...SPAN,
      UNDATED,
      DIED,
      { name: "how", type: "string", value: "<how>", description: HOUSE_HOLDER_HOWS.join(", ") },
      CERTAINTY,
      ...SOURCE_OPTIONS,
      REPLACES,
    ],
    ['strom house add holder A0001 --name "<holder>" --person P0001 --since 1858 --until 1890 --how marriage --source S0001 --certainty high'],
    (ctx, tree, h, opts) => {
      const p = person(tree, opts.person);
      notToday(ctx, tree, h, opts, p, "holder");
      const { id } = addHouseItem(tree, h.id, "holders", {
        name: text(opts.name, "name", 200),
        ...(p ? { person: p } : {}),
        ...span(opts),
        how: oneOf(opts.how ?? "other", HOUSE_HOLDER_HOWS, "how"),
        certainty: certainty(opts),
        ...(sources(tree, opts) ? { sources: sources(tree, opts)! } : {}),
        origin: originOf(ctx, tree, opts).origin,
      }, "holder", replaces(opts));
      return { id, what: text(opts.name, "name", 200) };
    },
  ),
  itemCommand(
    "resident",
    "Write who lived in a house and as what: farmer, retired, lodger, servant, tenant",
    [
      { name: "name", type: "string", value: "<name>", description: "the resident as the record names them", max: 200 },
      { name: "person", type: "string", value: "<P…>", description: "the person of the tree, where it is one" },
      { name: "role", type: "string", value: "<role>", description: HOUSE_RESIDENT_ROLES.join(", ") },
      ...SPAN,
      UNDATED,
      DIED,
      CERTAINTY,
      ...SOURCE_OPTIONS,
      REPLACES,
    ],
    ['strom house add resident A0001 --name "<resident>" --role lodger --since 1880 --until 1880 --source S0001'],
    (ctx, tree, h, opts) => {
      const p = person(tree, opts.person);
      notToday(ctx, tree, h, opts, p, "resident");
      const { id } = addHouseItem(tree, h.id, "residents", {
        name: text(opts.name, "name", 200),
        ...(p ? { person: p } : {}),
        role: oneOf(opts.role ?? "other", HOUSE_RESIDENT_ROLES, "role"),
        ...span(opts),
        ...(opts.certainty !== undefined ? { certainty: certainty(opts) } : {}),
        ...(sources(tree, opts) ? { sources: sources(tree, opts)! } : {}),
        origin: originOf(ctx, tree, opts).origin,
      }, "resident", replaces(opts));
      return { id, what: text(opts.name, "name", 200) };
    },
  ),
  itemCommand(
    "number",
    "Write a number the house had and when; a renumbering the research only proposes (--proposed) waits for the person",
    [
      { name: "number", type: "string", value: "<no.>", description: "the number as written then", max: 100 },
      ...SPAN,
      { name: "certainty", type: "string", value: "<level>", description: `${HOUSE_NUMBER_CERTAINTIES.join(", ")} (default medium; proposed: probable)` },
      { name: "proposed", type: "boolean", description: "the same family under two numbers: a renumbering the person confirms (strom house confirm)" },
      { name: "text", type: "string", value: "<text>", description: "why: what shows it is the same house", max: 1000 },
      ...SOURCE_OPTIONS,
      REPLACES,
    ],
    ['strom house add number A0001 --number 9 --until 1850 --proposed --text "<the same family under no. 9 and no. 16>" --source S0001'],
    (ctx, tree, h, opts) => {
      const proposed = opts.proposed === true;
      // a renumbering to a house the person said is another (their not-same, the app's _NOTSAME): never proposed again
      if (proposed) {
        const k = appHouseKey(text(opts.number, "number", 100));
        const rec = tree.get<House>(h.id);
        const apart = (rec?.notSameAs ?? []).map((x) => tree.get<House>(x)).find((o) => o && !o.retracted && appHouseKey(o.house) === k);
        if (apart || rec?.numbers.some((n) => n.notSame && appHouseKey(n.number) === k))
          throw new UsageError(`${h.id}: the person said no. ${String(opts.number)} is another house${apart ? ` (${apart.id})` : ""} — not proposed again`, { code: "house.body", hint: `strom house show ${h.id}` });
      }
      const { id } = addHouseItem(tree, h.id, "numbers", {
        number: text(opts.number, "number", 100),
        ...span(opts),
        certainty: maybe(opts.certainty, HOUSE_NUMBER_CERTAINTIES, "certainty") ?? (proposed ? "probable" : "medium"),
        ...(proposed ? { proposed: true as const } : {}),
        ...(opt(opts.text) ? { text: opt(opts.text)! } : {}),
        ...(sources(tree, opts) ? { sources: sources(tree, opts)! } : {}),
        origin: originOf(ctx, tree, opts).origin,
      }, "number", replaces(opts));
      return { id, what: `no. ${String(opts.number)}${proposed ? ", proposed: the person confirms it" : ""}` };
    },
  ),
  itemCommand(
    "location",
    "Put the house on the map: its point, how it was found, how sure",
    [
      { name: "lat", type: "string", value: "<deg>", description: "latitude (49.61)" },
      { name: "lon", type: "string", value: "<deg>", description: "longitude (15.12)" },
      { name: "how", type: "string", value: "<how>", description: HOUSE_LOCATION_HOWS.join(", ") },
      CERTAINTY,
      ...SOURCE_OPTIONS,
      { name: "none", type: "boolean", description: "where it stands was looked for and not found: why (--text) — written as not known of it; a search for its picture asks no more" },
      { name: "text", type: "string", value: "<text>", description: "with --none: why not found, what was looked through (in the research language)", max: 1000 },
      {
        name: "steps",
        type: "string",
        value: "<text>",
        description: "with --none: what the person can do by hand to find it (which map, plan or register, what to look for there; in the research language) — the note of the task by hand it makes",
        max: 1000,
      },
    ],
    [
      "strom house add location A0001 --lat 49.61 --lon 15.12 --how today-number --certainty high --url https://example.org/map",
      'strom house add location A0001 --none --text "<address books and the cadastre looked through: the number not found>" --steps "<the old cadastral map of the municipality: the plot of the number, then its place today>"',
    ],
    (ctx, tree, h, opts) => {
      if (h.location?.confirmed) throw new UsageError(`the person confirmed the point of ${h.id}: it stays`, { code: "house.confirmed", hint: `strom house show ${h.id}` });
      // the task finding where it stands (spec 145 T17), where one is alive: the search said done in it
      const task = tree.list<Task>("task").find((t) => !t.retracted && t.lookLocate && housesOfTask(t).includes(h.id) && !["done", "dropped"].includes(t.state))?.id;
      const at = now();
      if (opts.none === true) {
        if (opts.lat !== undefined || opts.lon !== undefined) throw new UsageError("either a point (--lat --lon) or --none", { code: "house.body" });
        const why = text(opts.text, "text", 1000);
        const steps = opt(opts.steps) ? text(opts.steps, "steps", 1000) : undefined;
        const { id } = addHouseItem(tree, h.id, "unknown", { text: phrase(tree.lang, "house.locate.none", { why }).slice(0, 1000), origin: originOf(ctx, tree, opts).origin }, "not known");
        // what it was looked for from (spec 145 T17, 14 Dec): looked for again only when something new is known since
        const basis = locateBasis(tree, h);
        setHouse(tree, h.id, (x) => void (x.locationSearch = { at, found: false, text: why, ...(task ? { task } : {}), basis, ...(steps ? { steps } : {}) }), "where it stands not found");
        // the person sets it by hand (spec 145 T31 Z3): a task that waits for them alone, the steps its note
        const hand = locateHand(tree, h.id);
        return { id, what: `where it stands not found${hand.task ? ` — ${hand.task} waits for the person to set it by hand` : ""}` };
      }
      if (opts.steps !== undefined) throw new UsageError("--steps goes with --none", { code: "house.body" });
      const lat = Number(opts.lat);
      const lon = Number(opts.lon);
      if (opts.lat === undefined || opts.lon === undefined || !Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180)
        throw new UsageError("--lat (±90) and --lon (±180) in degrees, or --none --text \"<why not found>\"", { code: "house.body" });
      const s = sources(tree, opts);
      const origin = originOf(ctx, tree, opts).origin;
      const sure = certainty(opts);
      setHouse(tree, h.id, (x) => {
        x.location = { lat, lon, how: oneOf(opts.how ?? "other", HOUSE_LOCATION_HOWS, "how"), certainty: sure, origin, ...(s ? { sources: s } : {}) };
        x.locationSearch = { at, found: origin === "user" || sure !== "guess", ...(task ? { task } : {}) };
      }, `point ${lat} ${lon}`);
      return { what: `point ${lat}, ${lon}` };
    },
  ),
  itemCommand(
    "passed",
    "Write what was gone through for the house, found or not: a later task never goes through it again",
    [
      { name: "what", type: "string", value: "<text>", description: "what was gone through (a register and its years, a chronicle)", max: 1000 },
      { name: "found", type: "string", value: "<yes|no>", description: "whether it said something of the house" },
      { name: "source", type: "string", value: "<S…>", description: "the source gone through" },
      { name: "url", type: "string", value: "<address>", description: "the address gone through" },
      { name: "range", type: "string", value: HOUSE_READ_EXTENTS.join("|"), description: "how much of it was read: the whole, only the years or pages named (targeted), a part; nothing found then holds for what was read alone" },
      { name: "years", type: "string", value: "<1790-1810>", description: "with --range: the years read", max: 100 },
      { name: "pages", type: "string", value: "<pages>", description: "with --range: the pages, leaves or images read", max: 200 },
      { name: "from", type: "string", value: "<I…>", description: "the material that says it was gone through (origin import)" },
      { name: "checklist", type: "boolean", description: "the one line naming what of the brief's list of sources was gone through (\"gone through: …\"); what said something is a finding of its own" },
      { name: "of", type: "string", multiple: true, value: "<id[,id]>", description: "which source of the brief's list it is, by its ID in brackets; with --checklist all that were looked up" },
      { name: "left", type: "string", multiple: true, value: "<id[,id]>", description: "with --checklist: the sources of the list not gone through — a house asked for again goes through them" },
      { name: "unavailable", type: "boolean", description: "the source (--of) did not open: nothing of it was read" },
    ],
    ['strom house add passed A0001 --what "<register and its years, entries with no. 16>" --source S0001 --found yes', 'strom house add passed A0001 --what "<the baptisms of the parish>" --source S0001 --found no --range targeted --years 1790-1810 --pages "12-40"', 'strom house add passed A0001 --checklist --what "<gone through: the address register, the field names, the orthophoto>"', 'strom house add passed A0001 --of web --what "<the municipality\'s chronicle on its web>" --found no --unavailable'],
    (ctx, tree, h, opts) => {
      const found = opts.found === undefined ? undefined : oneOf(opts.found, ["yes", "no"] as const, "found") === "yes";
      const src = opt(opts.source) ? normId(opt(opts.source)!, "source") : undefined;
      if (src && !tree.get(src)) throw new UsageError(`no source ${src}`, { code: "house.body" });
      if (opt(opts.url) && !/^https?:\/\//iu.test(opt(opts.url)!)) throw new UsageError(`"${opt(opts.url)}" is no web address`, { code: "house.body" });
      const range = rangeOf(opts);
      const list = listedOf(ctx, tree, h, opts, range);
      const what = passedText(tree.lang, text(opts.what, "what", 1000), range, found, list.unavailable);
      const { id } = addHouseItem(tree, h.id, "passed", { what, ...(range ? { range } : {}), ...(src ? { source: src } : {}), ...(opt(opts.url) ? { url: opt(opts.url)! } : {}), ...(found !== undefined && !list.unavailable ? { found } : {}), ...(opts.checklist === true ? { checklist: true as const } : {}), ...list, origin: originOf(ctx, tree, opts).origin }, opts.checklist === true ? "the list gone through" : "gone through");
      const open = src && found === false && !range;
      return { id, what: opts.checklist === true ? "the list of sources gone through" : `gone through${open ? "; how much of it was read is not said — with the next one: --range whole|targeted|part --years … --pages …" : ""}` };
    },
  ),
  itemCommand(
    "manual",
    "Write a link to be gone through by hand (a site that refuses automated reading): never taken for gone through",
    [
      { name: "what", type: "string", value: "<text>", description: "what it is", max: 1000 },
      { name: "url", type: "string", value: "<address>", description: "its address" },
      { name: "why", type: "string", value: "<text>", description: "why by hand", max: 500 },
      { name: "from", type: "string", value: "<I…>", description: "the material that says so (origin import)" },
    ],
    ['strom house add manual A0001 --what "<cadastral map sheet>" --url https://example.org/sheet --why "<the site refuses automated reading>"'],
    (ctx, tree, h, opts) => {
      // a source whose archive only lacks the person's decision is none by hand: left, and taken once they decide
      if (isAgent(ctx.env) && !opt(opts.from) && opt(opts.url) && sourceWay(tree, { by: "agent", url: opt(opts.url)! }).route === "ask")
        throw new UsageError(`${opt(opts.url)}: not by hand — it ${WAITS_DECISION}, which is only missing yet`, {
          code: "house.manual.waits",
          hint: `go through the other sources; at the end: strom house add passed ${h.town ? `--town ${h.place}` : h.id} --checklist --left "<its ID on the list>" --what "<gone through: …>" — and say in your last words that it waits for the person's decision`,
        });
      const { id } = addHouseItem(tree, h.id, "manual", { what: text(opts.what, "what", 1000), ...(opt(opts.url) ? { url: opt(opts.url)! } : {}), ...(opt(opts.why) ? { why: opt(opts.why)! } : {}), origin: originOf(ctx, tree, opts).origin }, "by hand");
      return { id, what: "by hand" };
    },
  ),
  itemCommand(
    "window-end",
    "Write that nothing further of the house is that way: its founding or first numbering reached, nothing earlier or later found",
    [
      { name: "dir", type: "string", value: "past|future", description: "which way nothing further is (required)" },
      { name: "text", type: "string", value: "<text>", description: "why: what was gone through, in the research language", max: 1000 },
    ],
    ['strom house add window-end A0001 --dir past --text "<the land register looked through from its founding: no holder before>"'],
    (ctx, tree, h, opts) => {
      const dir = oneOf(opts.dir, ["past", "future"] as const, "dir");
      const why = text(opts.text, "text", 1000);
      const row = findHouse(tree, h.id);
      if (!windowYearsKnown(tree, row)) throw new UsageError(`no years of the house ${h.id} known yet (neither the family's facts nor its holders and residents)`, { code: "house.body", hint: `strom house show ${h.id}` });
      const { id } = addHouseItem(tree, h.id, "unknown", { text: phrase(tree.lang, `house.window.end.${dir}`, { why }).slice(0, 1000), origin: originOf(ctx, tree, opts).origin }, "not known");
      endWindow(tree, row, dir, liveHistoryOf(tree, row)?.id);
      const win = houseWindowOf(tree, findHouse(tree, h.id))!;
      return { id, what: `nothing ${dir === "past" ? "earlier" : "later"} of it (${win.from}–${win.to})` };
    },
  ),
  itemCommand(
    "unknown",
    "Write what is not known of the house: an open question, a disputed reading",
    [
      { name: "text", type: "string", value: "<text>", description: "the question, in the research language", max: 1000 },
      { name: "question", type: "string", value: "<T…>", description: "the task asking the person, where there is one" },
      { name: "from", type: "string", value: "<I…>", description: "the material that says so (origin import)" },
      { name: "against", type: "string", value: "<p…>", description: "what was gone through with nothing found that a finding elsewhere contradicts: --text says the finding, strom adds what was read; nothing is read again, no task, no question" },
      { name: "source", type: "string", value: "<S…>", description: "with --against: the source that contradicts it" },
      { name: "years", type: "string", value: "<year|from-to>", description: "with --against: the years it is about, where the finding says them (1793, 1790-1795)", max: 20 },
      { name: "look", type: "boolean", description: "of the house's look: what more of it cannot be found automatically, and why" },
    ],
    ['strom house add unknown A0001 --text "<who held the house from 1856 to 1858?>"', 'strom house add unknown A0001 --look --text "<no picture of the house; the indication sketch only by hand>"', 'strom house add unknown A0001 --against p3 --source S0002 --text "<the land register has the family here in 1795>"'],
    (ctx, tree, h, opts) => {
      if (opt(opts.against)) return addAgainst(ctx, tree, h, opts);
      if (opt(opts.source) || opt(opts.years)) throw new UsageError("--source and --years go with --against", { code: "house.body", hint: "a question without --against: --text alone, the source's ID (S…) in its words — or what was gone through and is contradicted: --against <p…>" });
      const q = opt(opts.question) ? normId(opt(opts.question)!, "task") : undefined;
      if (q && !tree.get<Task>(q)) throw new UsageError(`no task ${q}`, { code: "house.body" });
      const { id } = addHouseItem(tree, h.id, "unknown", { text: text(opts.text, "text", 1000), ...(q ? { question: q } : {}), ...(opts.look === true ? { about: "look" as const } : {}), origin: originOf(ctx, tree, opts).origin }, "not known");
      return { id, what: "not known" };
    },
  ),
  itemCommand(
    "archive-only",
    "Write what is only in an archive's reading room: the archive, the fonds, the call number",
    [
      { name: "archive", type: "string", value: "<name>", description: "the archive", max: 300 },
      { name: "fond", type: "string", value: "<name>", description: "the fonds", max: 300 },
      { name: "signature", type: "string", value: "<no.>", description: "the call number", max: 200 },
      { name: "what", type: "string", value: "<text>", description: "what is there (a land register)", max: 1000 },
      { name: "url", type: "string", value: "<address>", description: "its record online, where there is one" },
      { name: "from", type: "string", value: "<I…>", description: "the material that says so (origin import)" },
    ],
    ['strom house add archive-only A0001 --archive "<district archive>" --fond "<district court>" --signature "<book 12>" --what "<land register>"'],
    (ctx, tree, h, opts) => {
      const { id } = addHouseItem(tree, h.id, "archiveOnly", {
        archive: text(opts.archive, "archive", 300),
        ...(opt(opts.fond) ? { fond: opt(opts.fond)! } : {}),
        ...(opt(opts.signature) ? { signature: opt(opts.signature)! } : {}),
        ...(opt(opts.what) ? { what: opt(opts.what)! } : {}),
        ...(opt(opts.url) ? { url: opt(opts.url)! } : {}),
        origin: originOf(ctx, tree, opts).origin,
      }, "reading room only");
      return { id, what: "reading room only" };
    },
  ),
  itemCommand(
    "look",
    "Write what the house looked like, and its pictures (an address with its licence, or a material I…)",
    [
      { name: "text", type: "string", value: "<text>", description: "what it looked like", max: 2000 },
      CERTAINTY,
      { name: "image", type: "string", multiple: true, value: "<address|I…>", description: "a picture of it: its address, or the material (repeatable)" },
      { name: "license", type: "string", value: "<licence>", description: "the licence of the pictures by address (CC BY 4.0)", max: 200 },
      { name: "credit", type: "string", value: "<text>", description: "whose they are", max: 300 },
      { name: "from", type: "string", value: "<I…>", description: "the material that says so (origin import; a look of the research's only added to stays the research's)" },
    ],
    ['strom house add look A0001 --text "<a ground-floor house, its gable to the green>" --certainty guess --image https://example.org/photo --license "CC BY 4.0"'],
    (ctx, tree, h, opts) => {
      if (opt(opts.license) && listOpt(opts.image).some((x) => /^https?:\/\//iu.test(x))) notFree(opt(opts.license)!, `${h.id} --what "<a picture of it>" --url ${listOpt(opts.image).find((x) => /^https?:\/\//iu.test(x))}`);
      const images = listOpt(opts.image).map((x) => {
        if (/^[Ii]\d+$/u.test(x)) {
          const id = normId(x, "input");
          if (!tree.get(id)) throw new UsageError(`no material ${id}`, { code: "house.body" });
          return { file: id };
        }
        if (!/^https?:\/\//iu.test(x)) throw new UsageError(`"${x}" is neither an address nor a material I…`, { code: "house.body" });
        return { url: x, ...(opt(opts.license) ? { license: opt(opts.license)! } : {}), ...(opt(opts.credit) ? { credit: opt(opts.credit)! } : {}) };
      });
      setHouse(
        tree,
        h.id,
        (x) => {
          // the pictures taken in and the overviews (look-picture, spec 145 T14) stay: a new text never loses them
          const kept = (x.look?.images ?? []).filter((i) => i.house !== undefined);
          const all = [...kept, ...images.filter((i) => !("url" in i) || !kept.some((k) => k.url === i.url))];
          x.look = { text: text(opts.text, "text", 2000), certainty: certainty(opts), ...(all.length ? { images: all } : {}), origin: lookOrigin(x.look, opts, originOf(ctx, tree, opts).origin) };
        },
        "look",
      );
      return { what: "look" };
    },
  ),
  lookPicture(),
  lookMap(),
  itemCommand(
    "look-check",
    "At the end of a house's research: whether its look has more to find — a task of its look follows where it has",
    [
      {
        name: "next",
        type: "string",
        value: "<what>",
        description: "material (given to the house, nobody has read it), picture (a picture of the municipality seems to show the house), source (a source in hand describes the building more than its look says), none (no more automatically)",
      },
      { name: "text", type: "string", value: "<text>", description: "why, in the research language: what there is to read — or, with none, why no more", max: 1000 },
    ],
    ['strom house add look-check A0001 --next picture --text "<the picture of the green shows no. 9>"', 'strom house add look-check A0001 --next none --text "<no picture of it; the indication sketch only by hand>"'],
    (ctx, tree, h, opts) => {
      const next = oneOf(opts.next, HOUSE_LOOK_NEXT, "next");
      const why = text(opts.text, "text", 1000);
      if (next === "material" && !materialAt(tree, h))
        throw new UsageError(`no material lies at ${h.id} — material: only what was given to the house`, { code: "house.body", hint: `strom house show ${h.id} — another --next, or none` });
      const task = currentSession(tree, ctx.env, ctx.refs)?.task;
      const origin = originOf(ctx, tree, opts).origin;
      // no more automatically: what is not known of its look, said once in the research language (spec 145 T1) — the
      // research's own earlier word of it (unknown --look) takes the check's why, the person's or a material's stays;
      // never a second one (no noise, T5)
      const said = next === "none" ? phrase(tree.lang, "house.look.unknown", { why }).slice(0, 1000) : undefined;
      const had = said ? (h.unknown ?? []).find((u) => u.about === "look" && u.origin === "research" && !u.question) ?? (h.unknown ?? []).find((u) => u.about === "look") : undefined;
      setHouse(
        tree,
        h.id,
        (x) => {
          // a check that finds more: the research's own "no more automatically" of an earlier one is gone (N5)
          if (next !== "none") dropNoMoreLook(x, tree.lang);
          x.lookCheck = { next, text: why, ...(task ? { task } : {}), at: now(), origin };
          const own = had && had.origin === "research" && !had.question ? (x.unknown ?? []).find((u) => u.id === had.id) : undefined;
          if (own && said) own.text = said;
        },
        `look check: ${next}`,
      );
      const id = said ? (had?.id ?? addHouseItem(tree, h.id, "unknown", { text: said, about: "look", origin }, "look not known").id) : undefined;
      return { ...(id ? { id } : {}), what: next === "none" ? "look check: no more automatically" : `look check: ${next} — a task of its look follows the research` };
    },
  ),
  itemCommand(
    "picture",
    "Write a picture of the municipality under a free licence: its address, its licence, what it shows",
    [
      { name: "url", type: "string", value: "<address>", description: "the picture's address" },
      { name: "license", type: "string", value: "<licence>", description: "its free licence (CC BY 4.0, public domain)", max: 200 },
      { name: "credit", type: "string", value: "<text>", description: "whose it is", max: 300 },
      { name: "shows", type: "string", value: "<text>", description: "what it shows (the green, a street, a house number where it can be read), in the research language", max: 1000 },
    ],
    ['strom house add picture --town L0001 --url https://example.org/green.jpg --license "CC BY-SA 4.0" --credit "<author>" --shows "<the green from the south, no. 9 readable>"'],
    (ctx, tree, h, opts) => {
      const url = text(opts.url, "url", 2000);
      if (!/^https?:\/\//iu.test(url)) throw new UsageError(`"${url}" is no web address`, { code: "house.body" });
      const license = text(opts.license, "license", 200);
      notFree(license, `--town ${h.place} --what "<what it shows>" --url ${url}`);
      const { id } = addHouseItem(tree, h.id, "pictures", { url, license, ...(opt(opts.credit) ? { credit: opt(opts.credit)! } : {}), shows: text(opts.shows, "shows", 1000), origin: originOf(ctx, tree, opts).origin }, "picture");
      return { id, what: "picture of the municipality" };
    },
  ),
  itemCommand(
    "field-name",
    "Write a field name of the municipality: a mill, a farm, a solitude, with its point and the house it lies at",
    [
      { name: "name", type: "string", value: "<name>", description: "the name as the gazetteer writes it", max: 200 },
      { name: "kind", type: "string", value: "<kind>", description: "what it names (mill, farm, solitude, field)", max: 100 },
      { name: "lat", type: "string", value: "<deg>", description: "latitude" },
      { name: "lon", type: "string", value: "<deg>", description: "longitude" },
      { name: "house", type: "string", value: "<no.>", description: "the house number it lies at, where its point says so", max: 100 },
      { name: "url", type: "string", value: "<address>", description: "where it is written" },
      { name: "source", type: "string", value: "<S…>", description: "the source that names it" },
    ],
    ['strom house add field-name --town L0001 --name "<the mill below the village>" --kind mill --lat 49.61 --lon 15.12 --house 14 --url https://example.org/names'],
    (ctx, tree, h, opts) => {
      const point = opts.lat === undefined && opts.lon === undefined ? undefined : { lat: Number(opts.lat), lon: Number(opts.lon) };
      if (point && (!Number.isFinite(point.lat) || !Number.isFinite(point.lon) || Math.abs(point.lat) > 90 || Math.abs(point.lon) > 180))
        throw new UsageError("--lat (±90) and --lon (±180) in degrees, both", { code: "house.body" });
      if (opt(opts.url) && !/^https?:\/\//iu.test(opt(opts.url)!)) throw new UsageError(`"${opt(opts.url)}" is no web address`, { code: "house.body" });
      const src = opt(opts.source) ? normId(opt(opts.source)!, "source") : undefined;
      if (src && !tree.get(src)) throw new UsageError(`no source ${src}`, { code: "house.body" });
      const { id } = addHouseItem(tree, h.id, "fieldNames", {
        name: text(opts.name, "name", 200),
        ...(opt(opts.kind) ? { kind: opt(opts.kind)! } : {}),
        ...(point ?? {}),
        ...(opt(opts.house) ? { house: opt(opts.house)! } : {}),
        ...(opt(opts.url) ? { url: opt(opts.url)! } : {}),
        ...(src ? { source: src } : {}),
        origin: originOf(ctx, tree, opts).origin,
      }, "field name");
      return { id, what: "field name" };
    },
  ),
  itemCommand(
    "street",
    "Write a street's renaming or the renumbering of its houses into the municipality's skeleton: every house of the street is located with it",
    [
      { name: "name", type: "string", value: "<name>", description: "the street's name today (or its latest), as written", max: 200 },
      { name: "was", type: "string", value: "<name>", description: "an earlier name of it (a renaming)", max: 200 },
      { name: "since", type: "string", value: "<date>", description: "since when the name or the numbering holds", max: 40 },
      { name: "renumbered", type: "string", value: "<text>", description: "how its houses were renumbered (when, old → new numbers), in the research language", max: 1000 },
      { name: "text", type: "string", value: "<text>", description: "anything else of it that locates its houses", max: 1000 },
      { name: "url", type: "string", value: "<address>", description: "where it is written" },
      { name: "source", type: "string", value: "<S…>", description: "the source that says it" },
    ],
    [
      'strom house add street --town L0001 --name "<the street today>" --was "<its earlier name>" --since 1946 --url https://example.org/streets',
      'strom house add street --town L0001 --name "<the street>" --renumbered "<1950: the numbers along the street, old 12 → 34>" --source S0001',
    ],
    (ctx, tree, h, opts) => {
      const name = text(opts.name, "name", 200);
      const was = opt(opts.was);
      const renumbered = opt(opts.renumbered);
      const more = opt(opts.text);
      if (!was && !renumbered && !more)
        throw new UsageError("what of the street: --was (its earlier name), --renumbered or --text", { code: "house.body", hint: `strom house add street --town ${h.place} --name "${name}" --was "<its earlier name>" --url <where it is written>` });
      if (opt(opts.url) && !/^https?:\/\//iu.test(opt(opts.url)!)) throw new UsageError(`"${opt(opts.url)}" is no web address`, { code: "house.body" });
      const src = opt(opts.source) ? normId(opt(opts.source)!, "source") : undefined;
      if (src && !tree.get(src)) throw new UsageError(`no source ${src}`, { code: "house.body" });
      if (!src && !opt(opts.url)) throw new UsageError("where it is written: --source S… or --url", { code: "house.body", hint: `strom house add street --town ${h.place} --name "${name}" … --url <where it is written>` });
      const { id } = addHouseItem(tree, h.id, "streets", {
        name,
        ...(was ? { was: was.slice(0, 200) } : {}),
        ...(opt(opts.since) ? { from: opt(opts.since)!.slice(0, 40) } : {}),
        ...(renumbered ? { renumbered: renumbered.slice(0, 1000) } : {}),
        ...(more ? { text: more.slice(0, 1000) } : {}),
        ...(opt(opts.url) ? { url: opt(opts.url)! } : {}),
        ...(src ? { source: src } : {}),
        origin: originOf(ctx, tree, opts).origin,
      }, "street");
      return { id, what: "street" };
    },
  ),
  itemCommand(
    "map",
    "Write a map of the house: the cadastre, a military survey, an orthophoto — or a link to open by hand",
    [
      { name: "kind", type: "string", value: "<kind>", description: HOUSE_MAP_KINDS.join(", ") },
      { name: "url", type: "string", value: "<address>", description: "its address" },
      { name: "manual", type: "boolean", description: "only a link to open by hand (a site that refuses automated reading)" },
      { name: "sheet", type: "string", value: "<sheet>", description: "its sheet", max: 200 },
      { name: "label", type: "string", value: "<text>", description: "what it is", max: 300 },
      { name: "layer", type: "string", value: "<id>", description: `a map layer strom ships that the Strom app draws over the house's place (${mapLayers().map((l) => l.id).join(", ") || "none"}); --kind then may be left out` },
    ],
    ['strom house add map A0001 --kind cadastre --url https://example.org/sheet --manual --sheet "<sheet 3>"'],
    (ctx, tree, h, opts) => {
      if (opt(opts.url) && !/^https?:\/\//iu.test(opt(opts.url)!)) throw new UsageError(`"${opt(opts.url)}" is no web address`, { code: "house.body" });
      const layer = opt(opts.layer) ? mapLayer(opt(opts.layer)!) : undefined;
      if (opt(opts.layer) && !layer) throw new UsageError(`no map layer "${opt(opts.layer)}" — strom ships: ${mapLayers().map((l) => l.id).join(", ") || "none"}`, { code: "house.body" });
      const { id } = addHouseItem(tree, h.id, "maps", {
        kind: (opts.kind === undefined && layer ? mapKindOf(layer) : undefined) ?? oneOf(opts.kind, HOUSE_MAP_KINDS, "kind"),
        ...(layer ? { layer: layer.id } : {}),
        ...(opt(opts.url) ? { url: opt(opts.url)! } : {}),
        ...(opts.manual === true ? { manual: true as const } : {}),
        ...(opt(opts.sheet) ? { sheet: opt(opts.sheet)! } : {}),
        ...(opt(opts.label) ? { label: opt(opts.label)! } : {}),
        origin: originOf(ctx, tree, opts).origin,
      }, "map");
      return { id, what: String(opts.kind) };
    },
  ),
  itemCommand(
    "summary",
    "Write the short summary of a municipality's skeleton: its lordship and estate, parish, cadastral area, where its land registers are",
    [{ name: "text", type: "string", value: "<text>", description: "the summary, in the research language", max: 2000 }],
    ['strom house add summary --town L0001 --text "<lordship, parish, cadastral area, land registers>"'],
    (_ctx, tree, h, opts) => {
      const t = text(opts.text, "text", 2000);
      setHouse(tree, h.id, (x) => void (x.text = t), "summary");
      return { what: "summary" };
    },
  ),
  itemCommand(
    "material",
    "Make a material of the research (I…) one of the house's — a photo of it, a document of it — or write down a memory of it the person told; no task while the history of the houses is off (on: a house of the tree with none gets its research)",
    [
      { name: "input", type: "string", multiple: true, value: "<I…>", description: "the material (repeatable)" },
      { name: "memory", type: "string", value: "<text>", description: "a memory of the house as told (a material of its own)", max: 20000 },
      { name: "witness", type: "string", value: "<name>", description: "who told the memory (kept only with --witness-consent)", max: 200 },
      { name: "witness-consent", type: "boolean", description: "the witness agreed to be named" },
    ],
    ["strom house add material A0001 --input I0003", 'strom house add material A0001 --memory "<what the family remembers of the house>"'],
    (ctx, tree, h, opts) => {
      const ids = listOpt(opts.input).map((x) => normId(x, "input"));
      const memory = opt(opts.memory);
      if (!ids.length && !memory) throw new UsageError("missing --input <I…> or --memory <text>", { code: "house.body", hint: "strom input list" });
      for (const id of ids) {
        const i = tree.get<Input>(id);
        if (!i || i.type !== "input") throw new UsageError(`no material ${id}`, { code: "house.body" });
        if (!(i.houses ?? []).includes(h.id)) update<Input>(tree, id, "input", (x) => ({ ...x, houses: [...(x.houses ?? []), h.id] }), { op: "input.houses", summary: `${id} of ${h.id}`, targets: [h.id] });
      }
      // the history of the houses on: a house of the tree given material gets its research (spec 030 §4.1 answer 7)
      const raised = () => houseTaskForMaterial(tree, h.id, ctx.settings);
      if (!memory) {
        const task = raised();
        return { what: `material ${ids.join(", ")}`, ...(task ? { task } : {}) };
      }
      if (memory.length > 20000) throw new UsageError("--memory is longer than 20000 characters", { code: "house.body" });
      // the witness's name only with their consent (spec 030 §2.7)
      const witness = opts["witness-consent"] === true ? opt(opts.witness) : undefined;
      const i = create<Input>(
        tree,
        "input",
        { name: truncate(memory, 60), text: memory, kind: "text", state: "new", from: isAgent(ctx.env) ? "research" : "user", houses: [h.id], ...(witness ? { witness } : {}) },
        (iid) => `+${iid} input text, a memory of ${h.id}`,
      );
      const task = raised();
      return { id: i.id, what: `material ${[...ids, i.id].join(", ")}`, ...(task ? { task } : {}) };
    },
  ),
  itemCommand(
    "name",
    "Write the house's name after a family (the person's name of it is never changed by the research)",
    [
      { name: "name", type: "string", value: "<name>", description: "the name (\"U Lhotáků\")", max: 200 },
      { name: "from", type: "string", value: "<I…>", description: "the material that names it (origin import)" },
    ],
    ['strom house add name A0001 --name "<the name after the family>"'],
    (ctx, tree, h, opts) => {
      const o = originOf(ctx, tree, opts);
      const by = o.origin === "import" ? "import" : o.origin === "user" ? "user" : "research";
      if (h.nameBy === "user" && by !== "user") throw new UsageError(`the person named ${h.id} "${h.name}": the name stays`, { code: "house.confirmed" });
      const name = text(opts.name, "name", 200);
      setHouse(tree, h.id, (x) => {
        x.name = name;
        x.nameBy = by;
      }, `name "${name}"`);
      return { what: `name "${name}"` };
    },
  ),
);

// ── what the person confirms ────────────────────────────────────────────────────────────────────────────────────

const CONFIRM_WORDS: Record<string, HouseConfirm> = { renumber: "renumber", location: "location", "not-same": "notSame" };

register({
  path: ["house", "confirm"],
  summary: "The person's word on a house: a renumbering holds, its point is right (or where it is), a number is another house",
  group: "sources",
  tree: true,
  writes: true,
  person: "Confirming a house's renumbering or point is the person's own judgment: the Strom app or their terminal, never an agent",
  description: [
    "renumber <n…>: the renumbering the research proposed holds (the number's item, strom house show);",
    "not-same <n…>: the number proposed is another house — never proposed again;",
    "location [--lat --lon]: the house's point is right, or where it is (the person's point wins over the research's).",
  ].join("\n"),
  args: [
    { name: "house", description: "A…, its key, or its municipality and number", required: true },
    { name: "what", description: "renumber, location or not-same", required: true },
    { name: "item", description: "the number's item (n…), for renumber and not-same" },
  ],
  options: [
    { name: "lat", type: "string", value: "<deg>", description: "the point's latitude (location)" },
    { name: "lon", type: "string", value: "<deg>", description: "the point's longitude (location)" },
  ],
  examples: ["strom house confirm A0001 renumber n2", "strom house confirm A0001 location --lat 49.61 --lon 15.12"],
  run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const what = CONFIRM_WORDS[args[1] ?? ""];
    if (!what) throw new UsageError(`"${args[1] ?? ""}" is none of renumber, location, not-same`, { code: "house.body" });
    const set = ["strom", "house", "confirm", ...args].join(" ");
    // the person's, at their terminal or in the Strom app (the bridge, POST /houses/confirm): nobody to ask anywhere
    // else — exit 4, never decided for them
    if (ctx.env.STROM_FOR_APP !== "1" || isAgent(ctx.env)) ctx.requireHuman("Confirming a house's renumbering or point is the person's own judgment", set, "house", undefined, { window: false });
    const row = findHouse(tree, args[0]!);
    if (!row.id) throw new UsageError(`nothing to confirm of "${row.key}": the research has no record of it yet`, { code: "house.unknown" });
    const lat = opts.lat === undefined ? undefined : Number(opts.lat);
    const lon = opts.lon === undefined ? undefined : Number(opts.lon);
    const h = confirmHouse(tree, row.id, what, { ...(args[2] ? { id: args[2] } : {}), ...(lat !== undefined ? { lat } : {}), ...(lon !== undefined ? { lon } : {}) });
    return { text: lines(...tree.written.map((o) => o.summary)), data: { house: houseView(tree, findHouse(tree, h.id)) } };
  },
});

// ── a research of the person's own ──────────────────────────────────────────────────────────────────────────────

/** Ask the questions at a terminal: the person's answer as --house or --skip. */
async function askQuestions(ctx: Context, tree: Tree, questions: ImportQuestion[]): Promise<{ assign: { file: string; house: string }[]; skip: string[] }> {
  const lang = tree.lang;
  const out = { assign: [] as { file: string; house: string }[], skip: [] as string[] };
  for (const q of questions) {
    const head =
      q.why === "town-unknown" || q.why === "town-not-a-place"
        ? ui(lang, "ui.house.import.ask.town", { name: q.name, town: q.town })
        : ui(lang, q.why === "town-ambiguous" ? "ui.house.import.ask.towns" : "ui.house.import.ask.house", { name: q.name, town: q.town, number: q.number ?? "" });
    const choices = [...q.candidates.map((c) => ({ label: c.make ? ui(lang, "ui.house.import.make", { house: c.label }) : c.label })), { label: ui(lang, "ui.house.import.skip") }];
    const i = await ctx.choose(head, choices, choices.length - 1);
    const c = i === undefined ? undefined : q.candidates[i];
    if (c) out.assign.push({ file: q.file, house: c.house });
    else out.skip.push(q.file);
  }
  return out;
}

register({
  path: ["house", "import"],
  summary: "Take in a research of a house the person made themselves: kept as material of its houses, a task to take it over",
  group: "inputs",
  tree: true,
  writes: true,
  description: [
    "Each text file (.md, .txt) of the folder or the files given: its house read from its first heading and its name",
    '("<municipality> čp. 16 (…) – research"; two numbers: both houses), its text kept as it came — material of the',
    "house (I…), never changed — and a task to take it over waits (level intake): what it says is written into the",
    "house without searching again. Its links are written into the house as gone through (never searched again), those",
    "of a section to go through by hand or only in a reading room as such. Web pages and the images and map data of",
    "subfolders are not taken, only listed in the task; a file of no house is not taken, and said so.",
    "Which house is never guessed: where it is not clear, a terminal asks; else nothing is taken and the exact command",
    "is said (--house <file>=<house>, --skip <file>). The same file taken again adds nothing.",
  ].join("\n"),
  args: [{ name: "path", description: "a file or a folder of a research", required: true, variadic: true }],
  options: [
    { name: "house", type: "string", multiple: true, value: "<file>=<house>", description: "a house of a file besides those its heading names clearly: A…, its key, or <L…|municipality> <number> (made where it is none yet); repeatable, two houses not in the tree twice" },
    { name: "skip", type: "string", multiple: true, value: "<file>", description: "a file not to take (repeatable)" },
  ],
  examples: ["strom house import ~/Research/House", 'strom house import ~/Research/House --house "notes.md=A0001" --skip draft.md'],
  async run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const paths = args.map((a) => ctx.resolvePath(a));
    for (const p of paths) {
      try {
        fs.statSync(p);
      } catch {
        throw new UsageError(`no file or folder ${ctx.display(p)}`, { code: "house.body" });
      }
    }
    const assign = listOpt(opts.house).map((x) => {
      const at = x.lastIndexOf("=");
      if (at <= 0 || at === x.length - 1) throw new UsageError(`--house "${x}": give <file>=<house>`, { code: "house.body" });
      return { file: x.slice(0, at), house: x.slice(at + 1) };
    });
    const skip = listOpt(opts.skip);
    let plan = planImport(tree, paths, { assign, skip });
    if (plan.questions.length) {
      // asked of the person at a terminal; an agent, a script: nothing taken, the commands said
      if (!ctx.interactive || isAgent(ctx.env)) throw new ImportQuestions(plan.questions);
      const answered = await askQuestions(ctx, tree, plan.questions);
      plan = planImport(tree, paths, { assign: [...assign, ...answered.assign], skip: [...skip, ...answered.skip] });
      if (plan.questions.length) throw new ImportQuestions(plan.questions);
    }
    const done = writeImport(tree, plan, (f) => ctx.display(f));
    const lang = tree.lang;
    const said = (why: string, name: string, input?: string) => ui(lang, `ui.house.import.skipped.${why}` as Parameters<typeof ui>[1], { name, id: input ?? "" });
    return {
      text: lines(
        ...done.map((d) =>
          ui(lang, "ui.house.import.taken", {
            name: path.basename(d.file),
            houses: d.houses.map((h) => h.id).join(", "),
            id: d.input,
            passed: d.houses.reduce((n, h) => n + h.passed, 0),
            manual: d.houses.reduce((n, h) => n + h.manual, 0),
            tasks: [...new Set(d.houses.map((h) => h.task).filter(Boolean))].join(", "),
          }),
        ),
        ...plan.skipped.filter((s) => s.why !== "page" && s.why !== "other").map((s) => said(s.why, s.name, s.input)),
        plan.left.length ? ui(lang, "ui.house.import.left", { list: plan.left.slice(0, 12).join(", ") + (plan.left.length > 12 ? ", …" : "") }) : undefined,
        !done.length ? ui(lang, "ui.house.import.nothing") : undefined,
      ),
      data: { taken: done, skipped: plan.skipped.map(({ file, ...s }) => ({ ...s, file: ctx.display(file) })), left: plan.left },
    };
  },
});

// ── a contradiction of a house read again (spec 208 K2.4, K2.5) ────────────────────────────

const yearOpt = (v: unknown): number | undefined => (v === undefined ? undefined : /^[0-9]{1,4}$/u.test(String(v).trim()) ? Number(v) : NaN);

register({
  path: ["house", "reread"],
  summary: "Read again what a finding contradicts (the person's word): one source gone through with nothing found, only the years given",
  group: "sources",
  tree: true,
  writes: true,
  hidden: true,
  person: "Read the source again in these years (one session of the agent), or settle the contradiction?",
  description: [
    "A contradiction of a house (strom house show: Not known, u… — written by house add unknown --against): what was gone",
    "through with nothing found is read again only here, on the person's word — one task, that source and the years",
    "--from to --to alone, once. What it finds is written beside the contradiction; what was gone through and the",
    "contradiction stay as written, and nothing else is read after it by itself. Its reading alive: given back, its years",
    "as they were. On top of the queue (--in-turn: in its own turn). --settled yes: the person settles the contradiction —",
    "not offered to be read any more, its text stays; --settled no takes that back.",
  ].join("\n"),
  args: [{ name: "house", description: "A…, its key, or its municipality and number", required: true, variadic: true }],
  options: [
    { name: "item", type: "string", value: "<u…>", description: "the contradiction of the house (required)" },
    { name: "from", type: "string", value: "<year>", description: "the first year read (required, not with --settled)" },
    { name: "to", type: "string", value: "<year>", description: "the last year read (required, not with --settled)" },
    { name: "settled", type: "string", value: "yes|no", description: "the contradiction settled by the person, or no more: nothing read" },
    { name: "in-turn", type: "boolean", description: "its task waits in the queue in its own turn, not on top" },
  ],
  examples: ["strom house reread A0001 --item u3 --from 1790 --to 1810", "strom house reread A0001 --item u3 --from 1790 --to 1810 --in-turn --yes", "strom house reread A0001 --item u3 --settled yes"],
  refusesFirst(ctx) {
    noArchive(ctx.tree());
  },
  async run(ctx, { args, opts }) {
    const tree = ctx.tree();
    const h = rereadHouse(tree, args.join(" "));
    const item = text(opts.item, "item", 12);
    if (opts.settled !== undefined) {
      const settled = oneOf(opts.settled, ["yes", "no"] as const, "settled") === "yes";
      if (opts.from !== undefined || opts.to !== undefined || opts["in-turn"] === true) throw new UsageError("--settled goes alone: nothing is read", { code: "house.body" });
      if (!h.unknown.find((u) => u.id === item)?.against) throw new UsageError(noContradiction(h, item), { code: "house.reread.none", hint: `strom house show ${h.id}` });
      if (ctx.env.STROM_FOR_APP !== "1" || isAgent(ctx.env)) ctx.requireHuman("Whether a contradiction of a house is settled is the person's own judgment", `strom house reread ${h.id} --item ${item} --settled ${settled ? "yes" : "no"}`, "house", undefined, { window: false });
      const out = settleContradiction(tree, h.id, item, settled);
      return { text: lines(...tree.written.map((o) => o.summary), out.changed ? undefined : `${h.id} ${item}: as it is already`), data: { house: h.id, item, settled } };
    }
    const no = rereadRefusal(h, item);
    if (no) throw new UsageError(no.why, { code: no.reasonCode, hint: `strom house show ${h.id}` });
    const from = yearOpt(opts.from);
    const to = yearOpt(opts.to);
    if (!yearsOk(from, to)) throw new UsageError("which years: --from and --to, whole years, the first not after the last", { code: "house.body", hint: `strom house reread ${h.id} --item ${item} --from 1790 --to 1810` });
    const years = { from: from!, to: to! };
    const inTurn = opts["in-turn"] === true;
    const lang = tree.lang;
    const per = houseEstimate(tree).perReread;
    if (!ctx.yes && !liveReread(tree, h.id, item)) {
      const question = ui(lang, "ui.house.reread.ask", { source: truncate(rereadSource(tree, h, item), 120), years: yearSpan(years) });
      if (!ctx.interactive) throw new NeedsInputError([{ key: "house.reread", kind: "consent", question, set: ["strom house reread", h.id, "--item", item, "--from", String(from), "--to", String(to), ...(inTurn ? ["--in-turn"] : []), "--yes"].join(" ") }]);
      ctx.io.stdout(`${lines(ui(lang, "ui.house.minutes", { minutes: per.minutes }), per.usd !== undefined ? ui(lang, "ui.house.usd", { usd: humanCost(per.usd, lang) }) : undefined)}\n`);
      if (!(await ctx.confirm(question, false))) return { text: ui(lang, "ui.house.kept"), data: { house: h.id, item, asked: false } };
    }
    if (tree.dryRun) return { text: `would have ${h.id} ${item} read again, ${yearSpan(years)}`, data: { house: h.id, item, asked: false } };
    const out = askReread(tree, h.id, item, years, { top: !inTurn });
    const t = tree.get<Task>(out.task)!;
    return {
      text: lines(...tree.written.map((o) => o.summary), inTurn ? undefined : ui(lang, "ui.house.reread.asked", { years: yearSpan(t.reread!) }), `${out.task}: strom run --task ${out.task}`),
      data: { house: out.house, item, task: out.task, made: out.made, asked: true, estimate: per },
    };
  },
});

// ── the list of a region's sources (spec 209) ──────────────────────────────────────────────────────────────────

const REGION: OptionDef = { name: "region", type: "string", value: "<key|name>", description: "the region (strom house sources: cz-bohemia, pl-malopolskie), or its name (required)" };
/** The list as the Strom app read it (GET /houses/sources rev): checked under the lock, another list — nothing written. */
const REV: OptionDef = { name: "rev", type: "string", value: "<rev>", hidden: true, description: "the list the change is made over (the Strom app's bridge): another by now is refused" };
const regionOpt = (tree: Tree, opts: Record<string, unknown>) => findRegion(tree, text(opts.region, "region", 100));

/** The regions of the research's houses (strom house sources). */
function regionsShown(tree: Tree): { text: string; data: unknown } {
  const { regions, unsure } = regionsNow(tree);
  const said = { found: "its list made", running: "its list being made", queued: "its list waits for its turn", none: "no list of its own" } as const;
  const name = (id: string) => tree.get<Place>(id)?.names[0]?.name ?? id;
  const est = regionEstimate(tree);
  const waiting = regions.some((r) => r.state !== "found");
  const apart = listsApart(tree, regions.map((r) => r.key));
  return {
    text:
      lines(
        ...regions.map((r) => `${r.key} ${r.name}: ${said[r.state]}${r.done && r.state !== "found" ? ", made" : ""}${r.done ? ` ${r.done}` : ""}${r.task ? ` (${r.refreshing ? "a part of it renewed: " : ""}${r.task})` : ""}${r.failed ? ", the last try ended without it" : ""}, ${r.sources} own source${r.sources === 1 ? "" : "s"}${r.off ? `, ${r.off} left out` : ""}${r.state === "found" ? "" : r.shipped ? "; the shipped sources hold" : "; the general sources hold"} — houses ${r.houses}, municipalities ${r.places.length}`),
        ...unsure.map((u) => `${u.place} ${name(u.place)}: its region is ${u.regions.length ? `not sure (${u.regions.join(" or ")})` : "not known"} — ${settleRegion(tree.get<Place>(u.place))}`),
        ...apart.map((l) => `${l.key} ${l.name}: ${l.done ? `its list made ${l.done}` : "its list begun"}, ${l.sources} own source${l.sources === 1 ? "" : "s"}${l.used ? "" : " — no municipality of the houses lies in it now"}; ${l.join.length ? `may be one region with ${l.maybe.join(" or ")}: ${l.join.map((j) => `strom house sources region ${j}`).join(" | ")}` : `one region with another? strom house sources region ${l.key} --same-as <key>`}`),
        waiting ? `a list takes about ${est.minutes} min${est.measured ? "" : " (not measured here yet)"}, once for a region: made by a task of its own while the houses are on` : undefined,
        regions.length ? "a list whole: strom house sources --region <key>; looked for again on the person's word: strom house sources find --region <key>" : undefined,
      ) || "no houses of the research yet",
    data: { regions, unsure, ...(apart.length ? { apart } : {}), estimate: est },
  };
}

/** A region's list whole (strom house sources --region). */
function regionShown(tree: Tree, ref: string): { text: string; data: unknown } {
  const r = findRegion(tree, ref);
  const list = listOf(tree, r.key);
  const { rows, none } = regionRows(r.key, list);
  const lacks = kindsLacking(r.key, list);
  const name = list?.name ?? regionName(r, tree.lang);
  const sources = rows.map((x) => {
    const way = wayOfRow(tree, r.key, list, x);
    return { ...x, by: !way.agent ? "hand" : x.by === "hand" ? "agent" : x.by, ...waySaid(way) };
  });
  return {
    text: lines(
      `${r.key} ${name}: ${list?.done ? `its list made ${list.done}` : list ? "its list begun" : "no list of its own"}${rows.length ? "" : "; the general sources hold"}`,
      ...regionListLines(tree, r.key),
    ),
    data: { region: r.key, name, ...(r.country ? { country: r.country } : {}), ...(list?.names?.length ? { names: list.names } : {}), ...(list?.done ? { done: list.done } : {}), sources, none, lacking: lacks },
  };
}

const webUrl = (v: unknown): string => {
  const url = text(v, "url", 2000);
  const wrong = addressWrong(url);
  if (wrong === "url.login") throw new UsageError("a name or a password is in the address: it is kept without them", { code: "house.body", hint: "the address alone; a login is typed by the person in the browser" });
  if (wrong) throw new UsageError(`"${url.slice(0, 200)}" is no web address`, { code: "house.body" });
  return url;
};

/** The agent's word that an address was opened, checked where strom sees its pages: a site of this session. */
function assertOpened(ctx: Context, tree: Tree, url: string, said: boolean): void {
  const s = currentSession(tree, ctx.env, ctx.refs);
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    throw new UsageError(`"${url}" is no web address`, { code: "house.body" });
  }
  if (s && MEASURED_AGENTS.has(s.agent ?? "") && webRequestsOf(tree.root, { session: s.id }).domains.has(webDomain(host))) return;
  if (said && !(s && MEASURED_AGENTS.has(s.agent ?? ""))) return;
  throw new UsageError(`${host} was not opened in this session: a source not opened is not written as one that works`, {
    code: "house.sources.unopened",
    hint: `open it first, then add it${s && MEASURED_AGENTS.has(s.agent ?? "") ? "" : " with --opened"}; what an agent cannot open (a login, a print, a refusal): --by hand`,
  });
}

/** Whether this session is at the region's own task: it settles its list; any other work only notes what it met. */
function atRegion(ctx: Context, tree: Tree, key: string): boolean {
  const s = currentSession(tree, ctx.env, ctx.refs);
  const t = s?.task ? tree.get<Task>(s.task) : undefined;
  return !!t && isOfRegion(t, key, listOf(tree, key));
}

/** The address of a source on a region's list: its own, or the one a shipped one's text says. */
function addressOf(tree: Tree, key: string, ref: string): string | undefined {
  const row = regionRows(key, listOf(tree, key)).rows.find((x) => x.id === ref);
  return row?.url ?? /https?:\/\/[^\s)>\]]+/u.exec(row?.where ?? "")?.[0];
}

/** A refusal is no source gone (spec 209 K4.2): said by the agent's own words, or by strom's record of its pages. */
function assertNoRefusal(ctx: Context, tree: Tree, key: string, ref: string, why: string): void {
  const said = refusalSaid(why);
  const s = currentSession(tree, ctx.env, ctx.refs);
  const url = addressOf(tree, key, ref);
  const site = url && URL.canParse(url) ? webDomain(new URL(url).hostname) : undefined;
  const refused = site && s ? siteRefusedSince(tree.root, site, Date.parse(s.created)) : false;
  if (!said && !refused) return;
  throw new UsageError(`${ref}: a refusal (${said ?? `${site}, by strom's own rules`}) is no source gone — it stays on the list`, {
    code: "house.sources.refused",
    hint: "leave it for another session; gone is only what is not at its address, or does not answer at all",
  });
}

const spanOpt = (v: unknown): { from: number; to: number } => {
  const m = /^\s*(\d{1,4})(?:\s*[-–]\s*(\d{1,4}))?\s*$/u.exec(String(v));
  const from = Number(m?.[1]);
  const to = Number(m?.[2] ?? m?.[1]);
  if (!m || from < 1 || to < from) throw new UsageError(`"${truncate(String(v), 40)}": whole years, the first not after the last`, { code: "house.body", hint: "--years 1650-1700" });
  return { from, to };
};

register(
  {
    path: ["house", "sources", "find"],
    summary: "Have the sources of the history of houses of a region looked for, or looked for again (the person's word)",
    group: "sources",
    tree: true,
    writes: true,
    hidden: true,
    person: "Have the sources of a region looked for (one session of the agent)?",
    description: [
      "One task for each region (strom house sources lists them), for its list whole, on top of the queue — whenever the",
      "person asks, with the history of the houses off too. No agent is started by it, and the list there is holds until the",
      "new one is made; what the person wrote or left out stays. A region whose task waits or runs gets no second one: that",
      "one comes first.",
    ].join("\n"),
    options: [{ ...REGION, multiple: true, description: "the region (strom house sources: cz-bohemia), or its name (required, repeatable)" }],
    examples: ["strom house sources find --region cz-bohemia", "strom house sources find --region cz-bohemia --yes"],
    refusesFirst(ctx) {
      noArchive(ctx.tree());
    },
    async run(ctx, { opts }) {
      const tree = ctx.tree();
      const refs = (opts.region as string[] | undefined) ?? [];
      if (!refs.length) throw new UsageError("which region: --region", { code: "house.body", hint: "strom house sources find --region cz-bohemia" });
      const all = regionsNow(tree).regions;
      const states = [...new Set(refs.map((r) => findRegion(tree, r).key))].map((key) => {
        const s = all.find((r) => r.key === key);
        if (!s) throw new UsageError(`${key}: no house of the research lies there`, { code: "house.sources.region", hint: "strom house sources" });
        return s;
      });
      const lang = tree.lang;
      const names = (of: typeof states) => of.map((s) => s.name).join(", ");
      const fresh = states.filter((s) => !s.task);
      const one = regionEstimate(tree);
      const est = { minutes: one.minutes * fresh.length, ...(one.usd !== undefined ? { usd: one.usd * fresh.length } : {}), measured: one.measured };
      if (!ctx.yes && fresh.length) {
        const question = ui(lang, "ui.house.region.ask", { region: names(fresh) });
        if (!ctx.interactive) throw new NeedsInputError([{ key: "house.region", kind: "consent", question, set: `strom house sources find ${states.map((s) => `--region ${s.key}`).join(" ")} --yes` }]);
        ctx.io.stdout(`${lines(ui(lang, "ui.house.minutes", { minutes: est.minutes }), est.usd !== undefined ? ui(lang, "ui.house.usd", { usd: humanCost(est.usd, lang) }) : undefined)}\n`);
        if (!(await ctx.confirm(question, false))) return { text: ui(lang, "ui.house.kept"), data: { regions: states.map((s) => s.key), asked: false } };
      }
      if (tree.dryRun) return { text: `would have the sources of ${states.map((s) => s.key).join(", ")} looked for`, data: { regions: states.map((s) => s.key), asked: false } };
      const out = askRegions(tree, states);
      const of = (keys: string[]) => names(states.filter((s) => keys.includes(s.key)));
      return {
        text: lines(
          ...tree.written.map((o) => o.summary),
          out.queued.length ? ui(lang, "ui.house.region.asked", { region: of(out.queued) }) : undefined,
          out.alive.length ? ui(lang, "ui.house.region.alive", { region: of(out.alive) }) : undefined,
          `${out.tasks[0]}: strom run --task ${out.tasks[0]}`,
        ),
        data: { ...out, asked: true, estimate: est },
      };
    },
  },
  {
    path: ["house", "sources", "gap"],
    summary: "Say what a region's list of sources does not cover: a municipality, or years — looked for once by a task of the region",
    group: "sources",
    tree: true,
    writes: true,
    description: [
      "Met at the research of a municipality or a house whose region has its list: no source of it says anything of this",
      "municipality, or of the years asked. A task of the region then looks for a source that covers it — that part alone,",
      "at most once in 30 days; the list holds meanwhile, and the work at hand goes on without it. Said once: the same, or",
      "what lies within it, is given back with what came of it.",
    ].join("\n"),
    options: [
      REGION,
      { name: "place", type: "string", value: "<L…|name>", description: "the municipality not covered (this or --years)" },
      { name: "years", type: "string", value: "<years>", description: "the years not covered (1650-1700; this or --place)", max: 20 },
      { name: "why", type: "string", value: "<text>", description: "what is missed, in the research language (required)", max: 500 },
    ],
    examples: ['strom house sources gap --region cz-bohemia --place L0001 --years 1650-1700 --why "<what is missed>"'],
    run(ctx, { opts }) {
      const tree = ctx.tree();
      noArchive(tree);
      const r = regionOpt(tree, opts);
      const town = opt(opts.place) ? findTown(tree, text(opts.place, "place", 200)) : undefined;
      const years = opts.years !== undefined ? spanOpt(opts.years) : undefined;
      if (!town && !years) throw new UsageError("what is not covered: --place, --years, or both", { code: "house.body", hint: `strom house sources gap --region ${r.key} --place L… --why "…"` });
      const why = text(opts.why, "why", 500);
      assertListMade(tree, r);
      if (town) {
        const at = town.id ? regionsOfPlace(tree, tree.get<Place>(town.id)) : undefined;
        if (!at?.sure || !at.regions.some((x) => x.key === r.key)) throw new UsageError(`${town.id ?? opts.place} does not lie in ${r.key}, or its region is not sure`, { code: "house.sources.place", hint: "strom house sources" });
      }
      if (tree.dryRun) return { text: `would note what ${r.key} does not cover`, data: { region: r.key } };
      const { list, gap, made } = addRegionGap(tree, r, { ...(town?.id ? { place: town.id } : {}), ...(years ?? {}), why, origin: isAgent(ctx.env) ? "research" : "user" });
      return {
        text: `${list.key} ${gap.id} not covered: ${gapSaid(tree, gap)}${made ? "" : gap.seen ? ` — looked for already (${gap.seen}); its sources: strom house sources --region ${list.key}` : " — said already, not looked for yet"}`,
        data: { region: list.key, id: gap.id, made, ...(gap.seen ? { seen: gap.seen } : {}) },
      };
    },
  },
  {
    path: ["house", "sources", "add"],
    summary: "Add a source of the history of houses to a region's list (or what a region has not): it holds for every municipality and house there",
    group: "sources",
    tree: true,
    writes: true,
    description: [
      "One source of the region: what it holds, its address, the years, who goes through it — the agent itself, which",
      "opened it in this session, or only the person by hand. Its kind is one of:",
      ...REGION_SOURCE_KINDS.map((k) => `  ${k.padEnd(14)} ${REGION_KIND_SAID[k]}`),
      "--what is read at every house of the region: short, about 250 characters at most, with nothing of one municipality and",
      "no log of what was tried — that, and what is longer, belongs to the municipality's own record.",
      "Nothing of a kind there: --none, with where it was looked for. A shipped source with a new address or other years:",
      "--of its ID. What the person wrote or left out stays: never written over by an agent. A list permits nothing: the",
      "terms of a new site are asked as of any other.",
    ].join("\n"),
    options: [
      REGION,
      { name: "kind", type: "string", value: "<kind>", description: `${REGION_SOURCE_KINDS.join(", ")} (required, but with --of)` },
      { name: "what", type: "string", value: "<text>", description: "what it holds, in the research language, short: about 250 characters (required, but with --of); with --none where it was looked for", max: 1000 },
      { name: "url", type: "string", value: "<url>", description: "its address" },
      { name: "years", type: "string", value: "<years>", description: 'the years it covers ("1785-1791")', max: 100 },
      { name: "by", type: "string", value: "agent|hand", description: "who goes through it (default agent with an address, else hand); at an address its site's own setting decides every time, but for a source the person goes through themselves" },
      { name: "opened", type: "boolean", description: "opened in this session (said by an agent whose pages strom does not see)" },
      { name: "of", type: "string", value: "<id>", description: "a shipped source this corrects (its ID in the list)", max: 60 },
      { name: "none", type: "boolean", description: "the region has nothing of the kind" },
    ],
    examples: [
      'strom house sources add --region cz-bohemia --kind numbering --what "<how houses were numbered and when renumbered>" --by hand',
      'strom house sources add --region cz-bohemia --kind aerial --none --what "<where it was looked for>"',
    ],
    run(ctx, { opts }) {
      const tree = ctx.tree();
      noArchive(tree);
      const r = regionOpt(tree, opts);
      const agent = isAgent(ctx.env);
      const of = opt(opts.of)?.trim();
      if (of && !shippedSources(r.key).some((x) => x.item.id === of)) throw new UsageError(`strom ships no source ${of} of ${r.key}`, { code: "house.sources.unknown", hint: `strom house sources --region ${r.key}` });
      const none = opts.none === true;
      if (none && (of || opts.url !== undefined || opts.by !== undefined)) throw new UsageError("--none stands alone: its kind, where it was looked for (--what)", { code: "house.body" });
      const kind = of && opts.kind === undefined ? undefined : oneOf(opts.kind, REGION_SOURCE_KINDS, "kind");
      const what = of && opts.what === undefined ? undefined : text(opts.what, "what", 1000);
      const url = opts.url !== undefined ? webUrl(opts.url) : undefined;
      if (of && !what && !url && opts.years === undefined && opts.by === undefined) throw new UsageError("what is right of it: --what, --url, --years, --by", { code: "house.body", hint: `opened and good as it is: strom house sources mark ${of} --region ${r.key} --ok` });
      const by = none ? undefined : opts.by !== undefined ? oneOf(opts.by, ["agent", "hand"] as const, "by") : url ? "agent" : of ? undefined : "hand";
      if (by === "agent" && !url && !of) throw new UsageError("a source the agent goes through itself has an address (--url); a printed one, one at an archive: --by hand", { code: "house.body" });
      if (agent && url && by !== "hand") assertOpened(ctx, tree, url, opts.opened === true);
      // the Strom app adds a source of its own, never one more word on another: said to it, the person decides
      if (ctx.env.STROM_FOR_APP === "1" && !agent && !of && !none) assertNew(r.key, listOf(tree, r.key), { ...(kind ? { kind } : {}), ...(what ? { text: what } : {}), ...(url ? { url } : {}) });
      if (tree.dryRun) return { text: `would add to ${r.key}: ${none ? `${kind} not there` : what ?? of}`, data: { region: r.key } };
      const { list, id } = addRegionSource(tree, r, {
        origin: agent ? "research" : "user",
        ...(kind ? { kind } : {}),
        ...(what ? { what } : {}),
        ...(url ? { url } : {}),
        ...(opts.years !== undefined ? { years: text(opts.years, "years", 100) } : {}),
        ...(by ? { by } : {}),
        ...(agent && url && by !== "hand" ? { opened: new Date().toISOString().slice(0, 10) } : {}),
        ...(of ? { of } : {}),
        ...(none ? { none: true as const } : {}),
      });
      const lacks = list.done ? [] : kindsLacking(list.key, list);
      return { text: lines(`${list.key} ${id} ${none ? `${kind}: not there` : what ?? of}`, lacks.length ? `nothing said yet of: ${lacks.join(", ")}` : undefined), data: { region: list.key, id, lacking: lacks } };
    },
  },
  {
    path: ["house", "sources", "mark"],
    summary: "What holds of a source on a region's list: opened and good, or gone — leaving one out is the person's",
    group: "sources",
    tree: true,
    writes: true,
    description: [
      "A shipped source or the region's own, by its ID (strom house sources --region …). --ok: opened now, as it is",
      "written. --gone: it answers no more, or is no source of this region — no brief lists it then. Met at another work than",
      `the region's own task it is noted first, and gone when it does not answer again after ${FAILED_DAYS} days or more; a refusal (403,`,
      "429, a robot check, a consent not given) is no source gone. Moved: strom house sources add --of <id> --url <the new",
      "address>. --off and --on are the",
      "person's alone: left out of every brief of the region, taken back in; an agent never adds again what is left out.",
      "The list strom ships stays as it is: only this research's own is changed.",
    ].join("\n"),
    args: [{ name: "source", description: "its ID: a shipped one (schaller), the region's own (s3)", required: true }],
    options: [
      REGION,
      { name: "ok", type: "boolean", description: "opened now, good as written" },
      { name: "gone", type: "string", value: "<why>", description: "answers no more, or no source of the region", max: 500 },
      { name: "off", type: "string", value: "<why>", description: "left out (the person's word; --off=: no reason said)", max: 500 },
      { name: "on", type: "boolean", description: "taken back in (the person's word)" },
      REV,
    ],
    examples: ['strom house sources mark schaller --region cz-bohemia --gone "<why>"'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      noArchive(tree);
      const how = (["ok", "gone", "off", "on"] as const).filter((k) => opts[k] !== undefined && opts[k] !== false);
      if (how.length !== 1) throw new UsageError("one of --ok, --gone, --off, --on", { code: "house.body", hint: `strom house sources mark ${args[0]} --region <key> --ok` });
      const agent = isAgent(ctx.env);
      const r = regionOpt(tree, opts);
      const ref = args[0]!.trim();
      if (how[0] === "ok" && agent) {
        const url = addressOf(tree, r.key, ref);
        if (url) assertOpened(ctx, tree, url, true);
      }
      const why = how[0] === "gone" || (how[0] === "off" && String(opts.off).trim()) ? text(opts[how[0]], how[0], 500) : undefined;
      assertRev(r.key, listOf(tree, r.key), opts.rev);
      if (how[0] === "gone" && agent) assertNoRefusal(ctx, tree, r.key, ref, why!);
      if (tree.dryRun) return { text: `would mark ${r.key} ${ref} ${how[0]}`, data: { region: r.key, id: ref } };
      const met = how[0] === "gone" && agent && !atRegion(ctx, tree, r.key);
      const { list, id, noted } = markRegionSource(tree, r, ref, how[0]!, { origin: agent ? "research" : "user", ...(why ? { why } : {}), ...(met ? { met } : {}) });
      if (noted) return { text: `${list.key} ${id}: no answer noted (${noted.join(", ")}) — it stays on the list; no answer again after ${FAILED_DAYS} days or more, and it is gone`, data: { region: list.key, id, how: "noted", failed: noted } };
      return { text: `${list.key} ${id}: ${{ ok: "opened, good", gone: "gone", off: "left out", on: "taken back in" }[how[0]!]}`, data: { region: list.key, id, how: how[0] } };
    },
  },
  {
    path: ["house", "sources", "edit"],
    summary: "Set a source on a region's list right (the person's own): theirs whole, a shipped or found one's address and years",
    group: "sources",
    tree: true,
    writes: true,
    person: "Setting a source of a region's list right is the person's own: the Strom app or their terminal, never an agent",
    description: [
      "At once, with no task and no agent; the next brief of a house or a municipality there has it. A source the person",
      "added: its kind, what it holds, its address, the years, who goes through it. One strom ships (schaller) or the",
      "research found: its address and its years only — not wanted, it is left out (strom house sources mark --off). What is",
      "set right here an agent never writes over.",
    ].join("\n"),
    args: [{ name: "source", description: "its ID: the region's own (s3), a shipped one (schaller)", required: true }],
    options: [
      REGION,
      { name: "kind", type: "string", value: "<kind>", description: REGION_SOURCE_KINDS.join(", ") },
      { name: "what", type: "string", value: "<text>", description: "what it holds, short: about 250 characters", max: 1000 },
      { name: "url", type: "string", value: "<url>", description: "its address" },
      { name: "no-url", type: "boolean", description: "no address (a shipped one: the address it ships with)" },
      { name: "years", type: "string", value: "<years>", description: 'the years it covers ("1785-1791")', max: 100 },
      { name: "no-years", type: "boolean", description: "no years said" },
      { name: "by", type: "string", value: "agent|hand", description: "who goes through it" },
      REV,
    ],
    examples: ['strom house sources edit schaller --region cz-bohemia --years "1785-1791"'],
    refusesFirst(ctx) {
      noArchive(ctx.tree());
    },
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const r = regionOpt(tree, opts);
      const ref = args[0]!.trim();
      for (const k of ["url", "years"]) if (opts[k] !== undefined && opts[`no-${k}`] === true) throw new UsageError(`--${k} or --no-${k}, not both`, { code: "house.body" });
      const change: RegionSourceChange = {
        ...(opts.kind !== undefined ? { kind: oneOf(opts.kind, REGION_SOURCE_KINDS, "kind") } : {}),
        ...(opts.what !== undefined ? { what: text(opts.what, "what", 1000) } : {}),
        ...(opts.url !== undefined ? { url: webUrl(opts.url) } : opts["no-url"] === true ? { url: null } : {}),
        ...(opts.years !== undefined ? { years: text(opts.years, "years", 100) } : opts["no-years"] === true ? { years: null } : {}),
        ...(opts.by !== undefined ? { by: oneOf(opts.by, ["agent", "hand"] as const, "by") } : {}),
      };
      if (!Object.keys(change).length) throw new UsageError("what is right of it: --what, --kind, --url, --years, --by", { code: "house.body" });
      assertRev(r.key, listOf(tree, r.key), opts.rev);
      if (tree.dryRun) return { text: `would set right ${r.key} ${ref}`, data: { region: r.key, id: ref } };
      const { list, id, row } = editRegionSource(tree, r, ref, change, isAgent(ctx.env) ? "research" : "user");
      return { text: `${list.key} ${id}: ${row ? [row.what, row.years, row.where].filter(Boolean).join(" — ") : "set right"}`, data: { region: list.key, id, ...(row ? { source: row } : {}) } };
    },
  },
  {
    path: ["house", "sources", "remove"],
    summary: "Delete a source the person added to a region's list (the person's own); any other is left out instead",
    group: "sources",
    tree: true,
    writes: true,
    person: "Deleting a source of a region's list is the person's own: the Strom app or their terminal, never an agent",
    description: [
      "Only a source the person added. One strom ships or the research found is left out (strom house sources mark <id>",
      '--off "<why>"): deleted, it would be found again. What the houses say was gone through in it stays.',
    ].join("\n"),
    args: [{ name: "source", description: "its ID on the region's list (s3)", required: true }],
    options: [REGION, REV],
    examples: ["strom house sources remove s1 --region cz-bohemia"],
    refusesFirst(ctx) {
      noArchive(ctx.tree());
    },
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const r = regionOpt(tree, opts);
      const ref = args[0]!.trim();
      assertRev(r.key, listOf(tree, r.key), opts.rev);
      if (tree.dryRun) return { text: `would delete ${r.key} ${ref}`, data: { region: r.key, id: ref } };
      const { list, removed } = removeRegionSource(tree, r, ref, isAgent(ctx.env) ? "research" : "user");
      return { text: `${list.key} ${removed.id} deleted: ${removed.what ?? removed.kind ?? ""}`, data: { region: list.key, id: removed.id, removed } };
    },
  },
  {
    path: ["house", "sources", "region"],
    summary: "The names a region is said by in the records; two names of one region joined into one list",
    group: "sources",
    tree: true,
    writes: true,
    description: [
      "A region is known by the names the records of the municipalities give it. --also adds one more (another language, an",
      "old name), so a municipality named by it has the same list; --same-as says the region is one the research has already:",
      "their sources stay in one list. --name: its name as it is told the person.",
    ].join("\n"),
    args: [{ name: "region", description: "its key or name (strom house sources)", required: true, variadic: true }],
    options: [
      { name: "also", type: "string", value: "<name>", multiple: true, description: "one more name of it (repeatable)" },
      { name: "name", type: "string", value: "<name>", description: "its name for the person, in the research language", max: 80 },
      { name: "same-as", type: "string", value: "<key|name>", description: "the region it is, under another name" },
    ],
    examples: ['strom house sources region cz-bohemia --also "Bohemia"'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      noArchive(tree);
      const r = findRegion(tree, args.join(" "));
      const same = opt(opts["same-as"] ?? opts.sameAs);
      const also = ((opts.also as string[] | undefined) ?? []).map((n) => text(n, "also", 100));
      const name = opts.name !== undefined ? text(opts.name, "name", 80) : undefined;
      if (!same && !also.length && !name) throw new UsageError("what of it: --also, --name, --same-as", { code: "house.body", hint: `strom house sources region ${r.key} --also "<name>"` });
      if (same && (also.length || name)) throw new UsageError("--same-as stands alone", { code: "house.body" });
      const origin = isAgent(ctx.env) ? ("research" as const) : ("user" as const);
      if (tree.dryRun) return { text: `would name ${r.key}`, data: { region: r.key } };
      if (same) {
        // joined already (one of the two commands strom house sources gave for it was run): said so, never joined on
        const other = findRegion(tree, same);
        const into = joinedInto(tree, args.join(" ")) ?? (other.key === r.key ? joinedInto(tree, same) : undefined);
        const said = into && { region: into.key, name: into.name, names: into.names ?? [], joined: true };
        if (into && other.key === into.key) return { text: `${into.key} ${into.name}: one region already, one list — nothing to do`, data: said! };
        if (into) throw new UsageError(`${args.join(" ")} is joined with ${into.key} (${into.name}) already: one region is not two`, { code: "house.sources.region", hint: `strom house sources --region ${into.key}` });
      }
      const list = same ? joinRegions(tree, r, findRegion(tree, same), origin) : nameRegion(tree, r, { ...(name ? { name } : {}), also, origin });
      return { text: `${list.key} ${list.name}${list.names?.length ? ` (also ${list.names.join(", ")})` : ""}`, data: { region: list.key, name: list.name, names: list.names ?? [] } };
    },
  },
);

register({
  path: ["house", "reread", "result"],
  summary: "What reading a source again found: beside the contradiction, which stays as written",
  group: "sources",
  tree: true,
  writes: true,
  description: [
    "The end of a reading the person asked for (its task: strom house reread): whether the source, in the years given,",
    "says anything of the house after all. Written beside the contradiction (u…); that and what was gone through before",
    "stay as they are, and only the person settles it. Found: with its source, what it says also written to the house",
    "(house add event|holder|resident|number). Not all the years read: --years, nothing found holds for them alone.",
  ].join("\n"),
  args: [{ name: "house", description: "A…, its key, or its municipality and number", required: true, variadic: true }],
  options: [
    { name: "item", type: "string", value: "<u…>", description: "the contradiction read again (required)" },
    { name: "found", type: "string", value: "yes|no", description: "whether it says anything of the house (required)" },
    { name: "text", type: "string", value: "<text>", description: "what the source says, or how it was read (required)", max: 1000 },
    { name: "years", type: "string", value: "<year|from-to>", description: "the years read, where not all those asked", max: 20 },
    { name: "source", type: "string", value: "<S…>", aliases: ["cite"], description: "the source of what was found (required with --found yes)" },
    { name: "locator", type: "string", value: "<where>", description: "where in the source: folio, page, entry", max: 200 },
  ],
  examples: ['strom house reread result A0001 --item u3 --found yes --text "<what the entry says>" --source S0001 --locator "fol. 12"', 'strom house reread result A0001 --item u3 --found no --years 1790-1800 --text "<read whole, no entry of the house>"'],
  run(ctx, { args, opts }) {
    const tree = ctx.tree();
    noArchive(tree);
    const h = rereadHouse(tree, args.join(" "));
    const item = text(opts.item, "item", 12);
    const found = oneOf(opts.found, ["yes", "no"] as const, "found") === "yes";
    const said = text(opts.text, "text", 1000);
    const years = yearsOpt(opts.years);
    const cited = houseSources(tree, { ...(opt(opts.source) ? { source: opt(opts.source)! } : {}), ...(opt(opts.locator) ? { page: opt(opts.locator)! } : {}) })?.[0];
    if (found && !cited) throw new UsageError("found: in which source? --source S… (strom source add), --locator where", { code: "house.body" });
    const out = tree.withTreeLock(() => {
      notLeftOut(ctx, tree, tree.get<House>(h.id) ?? h, opts);
      return rereadResult(tree, h.id, item, { found, text: said, ...(years ? { years } : {}), ...(cited?.source ? { source: cited.source } : {}), ...(cited?.page ? { page: cited.page } : {}) });
    });
    return { text: lines(...tree.written.map((o) => o.summary), found ? "what it says of the house also with strom house add event|holder|resident|number, if not yet" : undefined), data: { house: out.house, item, task: out.task, read: out.read } };
  },
});

// ── the family of a house (spec 145 T34) ────────────────────────────────────────────────────────────────────────

const familyHouse = (tree: Tree, args: string[]): House => {
  if (!args.length) throw new UsageError("which house: A…, its key, or its municipality and number", { code: "house.body", hint: "strom house list" });
  const row = findHouse(tree, args.join(" "));
  const h = row.id ? tree.get<House>(row.id) : undefined;
  if (!h) throw new UsageError(`the research has no record of "${row.key}" yet: nothing of its history written`, { code: "house.unknown", hint: "strom house list" });
  return h;
};
const familyHypothesis = (tree: Tree, ref: string): Hypothesis => {
  const x = tree.get<Hypothesis>(normId(ref, "hypothesis"));
  if (!x || x.type !== "hypothesis" || !x.house || x.retracted) throw new UsageError(`no hypothesis of a house ${ref}`, { code: "house.family.unknown", hint: "strom house show <house>" });
  return x;
};
const noArchive = (tree: Tree) => {
  if (actsAsArchive(tree)) throw new UsageError("an archive looks for nothing: its research is the person's alone", { code: "house.archive" });
};

register(
  {
    path: ["house", "family", "add"],
    summary: "A hypothesis of the house's family: someone of its history off the tree a record links to a person of the tree",
    group: "sources",
    tree: true,
    writes: true,
    description: [
      "Someone of the house's holders or residents off the tree (a godparent, a witness, a bride from the house) a record",
      "links to a person of the tree: a hypothesis the person decides — never a new person of the tree. The same surname",
      "alone strom finds itself after the house's research. Not an item of a person of the tree (house.row.linked), one",
      "with a hypothesis already (house.family.exists), one of the last 100 years (house.family.recent).",
    ].join("\n"),
    args: [{ name: "house", description: "A…, its key (town|number), or its municipality and number", required: true, variadic: true }],
    options: [
      { name: "item", type: "string", value: "<h…|r…>", description: "the holder or resident of the house (required)" },
      { name: "to", type: "string", value: "<P…>", description: "the person of the tree it may be of the family of (required)" },
      { name: "relation", type: "string", value: "sibling|parent|child|partner|relative", description: "what of that person (required)" },
      { name: "basis", type: "string", value: "record|surname", description: "a record linking them (default) or the surname" },
      { name: "certainty", type: "string", value: "high|medium|guess", description: "how sure (default medium)" },
      { name: "text", type: "string", value: "<text>", description: "what the record says (required with --basis record)", max: 1000 },
      ...SOURCE_OPTIONS.filter((o) => o.name !== "from"),
    ],
    examples: ['strom house family add A0001 --item r3 --to P0001 --relation sibling --certainty medium --text "<what the record says>" --source S0001 --locator "fol. 12"'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      noArchive(tree);
      const relation = oneOf(opts.relation, HOUSE_FAMILY_RELATIONS, "relation");
      const basis = maybe(opts.basis, ["record", "surname"] as const, "basis") ?? "record";
      const said = basis === "record" ? text(opts.text, "text", 1000) : opt(opts.text);
      const itemId = text(opts.item, "item", 12);
      const out = tree.withTreeLock(() => {
        const h = familyHouse(tree, args);
        notLeftOut(ctx, tree, h, opts);
        const item = familyItem(tree, h, itemId);
        if (item.person) throw new UsageError(`${h.id} ${item.id} is ${item.person}, a person of the tree: no hypothesis of it`, { code: "house.row.linked", hint: `strom house show ${h.id}` });
        const had = itemHypothesis(tree, h.id, item.id);
        if (had) throw new UsageError(`${h.id} ${item.id} has its hypothesis already: ${had.id} (${had.state})`, { code: "house.family.exists", hint: had.state === "open" ? `strom house family result ${had.id} --outcome up|down|refuted …` : `strom hypothesis show ${had.id}` });
        if (recentItem(item)) throw new UsageError(`${h.id} ${item.id} reaches the last 100 years: one of the living is never written a hypothesis of`, { code: "house.family.recent" });
        const toRef = text(opts.to, "to", 20);
        const to = tree.get<Person>(normId(toRef, "person"));
        if (!to || to.type !== "person" || to.retracted) throw new UsageError(`no person ${toRef} in the tree: a hypothesis of a house is of a person of the tree`, { code: "house.person.unknown", hint: "strom person find <name>" });
        const src = sources(tree, opts);
        const x = addFamilyHypothesis(tree, h, item, { to: to.id, relation, basis, certainty: certainty(opts), ...(src ? { sources: src } : {}), ...(said ? { text: said } : {}) });
        return { h, x };
      });
      return { text: lines(...tree.written.map((o) => o.summary), `${out.x.id}: the person decides it (strom's menu, What waits; the Strom app)`), data: { house: out.h.id, hypothesis: out.x } };
    },
  },
  {
    path: ["house", "family", "result"],
    summary: "What the records say of a hypothesis of a house's family: more likely, less likely, refuted",
    group: "sources",
    tree: true,
    writes: true,
    description: [
      "The end of a check of a house's family (its task): what the records of the family's time say of each hypothesis.",
      "up: more likely (a record links them); down: less likely; refuted: a record says they are not related — the",
      "hypothesis stays open and strom proposes to abandon it: the person decides it, never an agent. --certainty: the",
      "hypothesis's now. The records read with --source/--locator or --url.",
    ].join("\n"),
    args: [{ name: "hypothesis", description: "the hypothesis of the house (H…)", required: true }],
    options: [
      { name: "outcome", type: "string", value: "up|down|refuted", description: "what the check found (required)" },
      { name: "certainty", type: "string", value: "high|medium|guess", description: "how sure the hypothesis is now (required)" },
      { name: "text", type: "string", value: "<text>", description: "what the records say (required)", max: 1000 },
      ...SOURCE_OPTIONS.filter((o) => o.name !== "from"),
    ],
    examples: ['strom house family result H0001 --outcome up --certainty medium --text "<what the record says>" --source S0001 --locator "fol. 12"'],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      noArchive(tree);
      const outcome = oneOf(opts.outcome, HOUSE_FAMILY_OUTCOMES, "outcome");
      const sure = oneOf(opts.certainty, HOUSE_CERTAINTIES, "certainty");
      const said = text(opts.text, "text", 1000);
      const x = tree.withTreeLock(() => {
        const h0 = familyHypothesis(tree, args[0]!);
        if (h0.state !== "open") throw new UsageError(`${h0.id} is ${h0.state}: the person decided it`, { code: "house.family.done", hint: `strom hypothesis show ${h0.id}` });
        const task = h0.house!.check?.task ?? currentSession(tree, ctx.env, ctx.refs)?.task;
        if (!task) throw new UsageError(`${h0.id} has no check: the person asks for it (strom's menu, the Strom app)`, { code: "house.family.check" });
        const of = tree.get<House>(h0.house!.house);
        if (of) notLeftOut(ctx, tree, of, opts);
        const src = sources(tree, opts);
        return familyResult(tree, h0, { outcome, certainty: sure, text: said, ...(src ? { sources: src } : {}), task });
      });
      return {
        text: lines(...tree.written.map((o) => o.summary), outcome === "refuted" ? `${x.id}: proposed to abandon — the person decides it` : undefined),
        data: { hypothesis: x },
      };
    },
  },
  {
    path: ["house", "family", "link"],
    summary: "The person's word: a holder or resident of a house is this person of the tree, or is not (a link taken back)",
    group: "sources",
    tree: true,
    writes: true,
    hidden: true,
    person: "Linking someone of a house's history to a person of the tree is the person's own judgment: the Strom app or their terminal, never an agent",
    description: [
      "The item of the house gets its person of the tree (--person, P…). Its open hypothesis of the family is decided",
      "as the person's: of the family (variant A, --relation the relation it holds) or not (--relation none, variant B).",
      "--same: the item is that very person — its open hypothesis of the family is put aside, nothing decided; one strom",
      "linked itself may be another person or confirmed. --unlink: the link taken back (anyone's), the hypothesis open",
      "again; strom never links the item itself again. Nothing is written to the person.",
    ].join("\n"),
    args: [{ name: "house", description: "A…, its key, or its municipality and number", required: true, variadic: true }],
    options: [
      { name: "item", type: "string", value: "<h…|r…>", description: "the holder or resident (required)" },
      { name: "person", type: "string", value: "<P…>", description: "the person of the tree it is (required but for --unlink)" },
      { name: "relation", type: "string", value: "sibling|parent|child|partner|relative|none", description: "of the family of the hypothesis's person as what; none: not of it" },
      { name: "same", type: "boolean", description: "the item is this person: its hypothesis of the family put aside" },
      { name: "unlink", type: "boolean", description: "the item is no longer a person of the tree" },
    ],
    examples: ["strom house family link A0001 --item r3 --person P0007", "strom house family link A0001 --item r3 --person P0007 --relation none", "strom house family link A0001 --item r3 --person P0007 --same", "strom house family link A0001 --item r3 --unlink"],
    run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const set = ["strom", "house", "family", "link", ...args.map(shellWord), "--item", String(opts.item ?? ""), ...(opts.person ? ["--person", String(opts.person)] : []), ...(opts.same === true ? ["--same"] : []), ...(opts.unlink === true ? ["--unlink"] : []), ...(opts.relation ? ["--relation", String(opts.relation)] : [])].join(" ");
      if (ctx.env.STROM_FOR_APP !== "1" || isAgent(ctx.env)) ctx.requireHuman("Linking someone of a house's history to a person of the tree is the person's own judgment", set, "house", undefined, { window: false });
      noArchive(tree);
      const relation = maybe(opts.relation, [...HOUSE_FAMILY_RELATIONS, "none"] as const, "relation");
      const itemId = text(opts.item, "item", 12);
      const h = familyHouse(tree, args);
      const same = opts.same === true;
      const off = opts.unlink === true;
      if ((same && relation) || (off && (same || relation || opts.person !== undefined))) throw new UsageError(off ? "--unlink goes with --item alone" : "--same is the person themselves: no --relation", { code: "house.body", hint: "strom house family link --help" });
      if (same || off) {
        if (off) unlinkItem(tree, h.id, itemId);
        else sameLink(tree, h.id, itemId, normId(text(opts.person, "person", 20), "person"));
        return { text: lines(...tree.written.map((o) => o.summary)), data: { house: houseView(tree, findHouse(tree, h.id)) } };
      }
      const personRef = text(opts.person, "person", 20);
      const out = familyLink(tree, h.id, itemId, normId(personRef, "person"), { ...(relation ? { relation } : {}), fromApp: ctx.env.STROM_FOR_APP === "1" });
      return { text: lines(...tree.written.map((o) => o.summary)), data: { house: houseView(tree, findHouse(tree, h.id)), ...(out.hypothesis ? { hypothesis: out.hypothesis.id } : {}) } };
    },
  },
  {
    path: ["house", "family", "check"],
    summary: "Have a hypothesis of a house's family checked (the person's word): a task reading the records of the family's time",
    group: "sources",
    tree: true,
    writes: true,
    hidden: true,
    person: "Have this hypothesis of the house's family checked (one session of the agent)?",
    description: [
      "One task a house checks its hypotheses (level verify): what the records of the family's time say of each. Its",
      "task alive: the hypothesis added to it (made false). Not a decided or abandoned one (house.family.done), not one",
      "of the last 100 years (house.family.recent). On top of the queue (--in-turn: in its own turn).",
    ].join("\n"),
    args: [{ name: "hypothesis", description: "the hypothesis of the house (H…)", required: true }],
    options: [{ name: "in-turn", type: "boolean", description: "its task waits in the queue in its own turn, not on top" }],
    examples: ["strom house family check H0001", "strom house family check H0001 --in-turn --yes"],
    refusesFirst(ctx) {
      noArchive(ctx.tree());
    },
    async run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const x = familyHypothesis(tree, args[0]!);
      const no = familyCheckRefusal(tree, x);
      if (no) throw new UsageError(no.why, { code: no.reasonCode, hint: `strom hypothesis show ${x.id}` });
      const lang = tree.lang;
      const per = houseEstimate(tree).perFamilyCheck;
      if (!ctx.yes) {
        const question = ui(lang, "ui.house.family.check.ask", { name: x.house!.name });
        if (!ctx.interactive) throw new NeedsInputError([{ key: "house.family.check", kind: "consent", question, set: ["strom house family check", x.id, ...(opts["in-turn"] === true ? ["--in-turn"] : []), "--yes"].join(" ") }]);
        ctx.io.stdout(`${lines(ui(lang, "ui.house.minutes", { minutes: per.minutes }), per.usd !== undefined ? ui(lang, "ui.house.usd", { usd: humanCost(per.usd, lang) }) : undefined)}\n`);
        if (!(await ctx.confirm(question, false))) return { text: ui(lang, "ui.house.kept"), data: { hypothesis: x.id, asked: false } };
      }
      if (tree.dryRun) return { text: `would have ${x.id} checked`, data: { hypothesis: x.id, asked: false } };
      const out = tree.withTreeLock(() => familyCheckTask(tree, x.house!.house, { hypotheses: [x], asked: new Date().toISOString(), top: opts["in-turn"] !== true }));
      if (!out.task) throw new UsageError(`${x.id}: nothing to check`, { code: "house.family.none" });
      return {
        text: lines(...tree.written.map((o) => o.summary), ui(lang, "ui.house.family.check.asked", { name: x.house!.name }), `${out.task.id}: strom run --task ${out.task.id}`),
        data: { house: x.house!.house, hypothesis: x.id, task: out.task.id, made: out.made, asked: true, estimate: per },
      };
    },
  },
  {
    path: ["house", "family", "find"],
    summary: "Find the family in researched houses (the person's word): those of the tree's surnames off the tree, each a hypothesis",
    group: "sources",
    tree: true,
    writes: true,
    hidden: true,
    person: "Find the family of the tree among the people of these houses' history (and have them checked)?",
    description: [
      "What strom finds itself after a house's research, for houses researched before: their holders and residents off",
      "the tree who are a person of the tree for certain linked to it (the name and the spouse, or the years and",
      "a fact of theirs in the house, nobody else it could be; in the municipality alone a candidate); those of a surname of the tree's people in the house, in the",
      "family's time — each a hypothesis the person",
      "decides — and a check of each house's hypotheses (one task a house; --without-check: none). Skipped: a house not",
      "researched (house.family.unresearched), nothing found and nothing to check (house.family.none). --preview: nothing",
      "written, what it would write and what its checks take.",
    ].join("\n"),
    args: [{ name: "house", description: "A… or keys (several)", required: true, variadic: true }],
    options: [
      { name: "without-check", type: "boolean", description: "the hypotheses only, no task checking them" },
      { name: "preview", type: "boolean", description: "nothing written: what it would write" },
      { name: "next", type: "boolean", description: "the checks on top of the queue" },
    ],
    examples: ["strom house family find A0001 A0002 --preview", "strom house family find A0001 --yes"],
    agentMay: { when: "--preview (nothing written: whom it would propose, to show the person)", check: (_ctx, { opts }) => opts.preview === true },
    refusesFirst(ctx) {
      noArchive(ctx.tree());
    },
    async run(ctx, { args, opts }) {
      const tree = ctx.tree();
      const lang = tree.lang;
      const perCheck = houseEstimate(tree).perFamilyCheck;
      const check = opts["without-check"] !== true;
      const refs = args.length === 1 ? [args[0]!] : severalHouses(args) ? args : [args.join(" ")];
      const go = (preview: boolean) => familyFind(tree, refs, { check, preview, top: opts.next === true, perCheck });
      const seen = go(true);
      if (opts.preview === true || tree.dryRun)
        return {
          text: lines(
            ...(seen.count!.links ? [`people of the tree for certain, to be linked: ${seen.count!.links}`] : []),
            `hypotheses: ${seen.count!.hypotheses}, checks: ${seen.count!.tasks}, ${seen.estimate.minutes} min`,
            ...(seen.alive.length ? [`  a check alive already (the hypotheses join it, no new task): ${seen.alive.join(", ")}`] : []),
            ...seen.skipped.map((s) => `  ${s.house}: ${s.reasonCode}`),
          ),
          data: { preview: true, houses: seen.houses, alive: seen.alive, skipped: seen.skipped, hypotheses: seen.count!.hypotheses, links: seen.count!.links, tasks: seen.count!.tasks, estimate: seen.estimate },
        };
      if (!ctx.yes) {
        const question = ui(lang, "ui.house.family.find.ask", { count: seen.houses.length + seen.alive.length });
        if (!ctx.interactive) throw new NeedsInputError([{ key: "house.family.find", kind: "consent", question, set: ["strom house family find", ...args.map(shellWord), ...(check ? [] : ["--without-check"]), ...(opts.next === true ? ["--next"] : []), "--yes"].join(" ") }]);
        if (!(await ctx.confirm(question, false))) return { text: ui(lang, "ui.house.kept"), data: { asked: false } };
      }
      const out = go(false);
      return {
        text: lines(...tree.written.map((o) => o.summary), ...out.skipped.map((s) => `  ${s.house}: ${s.reasonCode}`)),
        data: { hypotheses: out.hypotheses, links: out.links, tasks: out.tasks, skipped: out.skipped, estimate: out.estimate },
      };
    },
  },
);
