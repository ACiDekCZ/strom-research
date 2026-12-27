// The Strom app (https://stromapp.info) — a web app, often installed from the
// browser as an app of its own. strom notices it quietly and never asks: the
// app says so when it starts strom (STROM_APP), or its shortcut is found among
// the apps the browser installed (only names are looked at — never the
// browser's history). What strom does with it: say which file to import into
// the app. The user can say yes or no for good (strom config set strom.app).

import fs from "node:fs";
import path from "node:path";
import type { Env } from "./paths.ts";
import { desktopDir, userHome } from "./paths.ts";
import { appUrlInvalid, checkValue, settingDef, Settings } from "./config.ts";
import { UsageError } from "./errors.ts";
import { foldText, oneLineName } from "./text.ts";
import { compareVersions, updateChannel } from "./update.ts";

export const STROM_APP_URL = "https://stromapp.info/run/";
/** The Strom app's beta: the copy a strom of the beta channel opens unless strom.app.url says another. */
export const STROM_APP_BETA_URL = "https://beta.stromapp.info/run/";

/**
 * The copy of the Strom app strom opens when strom.app.url says none: its beta for a strom of the beta channel (the
 * beta of the research goes with the app's beta), else stromapp.info. Back on the releases: stromapp.info again.
 */
export function defaultAppUrl(env: Env): string {
  return updateChannel(env) === "beta" ? STROM_APP_BETA_URL : STROM_APP_URL;
}

/**
 * A version of the Strom app as it says it — 3.9.0, its beta 3.10.0-beta.6, a build 3.10.0+a1b2: nothing else (3.9
 * is none). The same from its header to the bridge and from the setting strom.version (STROM_APP_VERSION); a gate
 * takes a pre-release as its version (3.10.0-beta.6 reads what 3.10.0 does: the app's betas get it at once).
 */
export function isAppVersion(v: string): boolean {
  return /^\d{1,4}\.\d{1,4}\.\d{1,6}(?:-[0-9A-Za-z.-]{1,40})?(?:\+[0-9A-Za-z.-]{1,40})?$/.test(v);
}

/**
 * The first Strom app that writes a person of no name and no surname "? //" — before it "? /Unknown/" (its N13; the
 * research's T08b). A real pre-release, not a gate: its own betas before it wrote the old way.
 */
export const APP_WRITES_NO_SURNAME_EMPTY = "3.10.0-beta.7";

/**
 * Does a file of the Strom app mean "? /Unknown/" as a person of no surname? Yes from an app before 3.10.0-beta.7, or
 * one whose version the file does not say (its HEAD's 2 VERS under 1 SOUR STROM missing, or no version of the app —
 * the app writes "1.0" there); from 3.10.0-beta.7 on it is the surname Unknown the user typed. Semver precedence:
 * 3.10.0-beta.6 < 3.10.0-beta.7 < 3.10.0-beta.10 < 3.10.0-rc.1 < 3.10.0.
 */
export function appUnknownIsNoSurname(version: string | undefined): boolean {
  const v = version?.trim();
  return !v || !isAppVersion(v) || compareVersions(v, APP_WRITES_NO_SURNAME_EMPTY) < 0;
}

/**
 * The first Strom app whose sex "unknown" is a sex of its own (its data version 12): it writes SEX U where the sex is
 * unknown in its tree, never a guess — before it, it read SEX U as a husband male and anyone else female and wrote
 * that guess back. A real pre-release, not a gate: its own betas before it guessed. Its file says so also by the
 * header's 1 _STROM_SEX_U Y, but only in a tree linked to a research (U01).
 */
export const APP_WRITES_SEX_UNKNOWN = "3.10.0-beta.11";

/** The data version of the Strom app's JSON from which its gender "unknown" is a sex of its own (its 3.10.0-beta.11, U01). */
export const APP_DATA_SEX_UNKNOWN = 12;

/** Is SEX U in a file of the Strom app of this version (its HEAD's 2 VERS) the sex the user left unknown? From 3.10.0-beta.11 on; no version said: no. */
export function appWritesSexUnknown(version: string | undefined): boolean {
  const v = version?.trim();
  return !!v && isAppVersion(v) && compareVersions(v, APP_WRITES_SEX_UNKNOWN) >= 0;
}

/**
 * The first Strom app that keeps a period and an age as the research wrote them (its 3eae0d3, the research's 1028): a
 * period FROM x TO y (FROM x, TO y) apart from the range BET x AND y (AFT x, BEF y), an age with its units of nothing
 * ("0y 2m 26d"). Before it the app sent a period back as a range and an age without its zero units, which strom sync
 * takes in the research's own form (core/appshapes.ts) — from it on such a change is the user's edit like any other. A
 * real pre-release, not a gate: its own betas before it could not keep them.
 */
export const APP_KEEPS_PERIODS = "3.17.0-beta.9";

/** Does a file of the Strom app of this version (its HEAD's 2 VERS) keep a period and an age as the research wrote them? From 3.17.0-beta.9 on; no version said: no. */
export function appKeepsPeriods(version: string | undefined): boolean {
  const v = version?.trim();
  return !!v && isAppVersion(v) && compareVersions(v, APP_KEEPS_PERIODS) >= 0;
}

/**
 * The Strom app whose file gives a fact back whole — its date, place and words of every kind the research writes, each
 * sent there and back by the tests (test/cli/sync-one-edit.test.ts, B091): what a fact of its file lacks, the person took
 * off. Of an older one nobody can tell a part taken off from one it lost: asked about. Not a gate: released since.
 */
export const APP_WRITES_WHOLE = "3.41.0";

/** Does a file of the Strom app of this version (its HEAD's 2 VERS) give a fact back whole? From 3.41.0 on; no version said: no. */
export function appWritesWhole(version: string | undefined): boolean {
  const v = version?.trim();
  return !!v && isAppVersion(v) && compareVersions(v, APP_WRITES_WHOLE) >= 0;
}

/** The pages of the Strom app — on the web, its beta, a copy on this computer (its development): the only ones strom opens with a research, and the only ones its bridge lets in. */
export function isStromAppOrigin(origin: string): boolean {
  return origin === "https://stromapp.info" || origin === "https://beta.stromapp.info" || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

/**
 * The copy of the Strom app the person installed strom from, when it is another than stromapp.info (its beta, its
 * development): the line it shows carries its address (STROM_APP_URL beside STROM_FROM_APP). Only the app's own pages.
 */
export function appUrlFromInstall(env: { STROM_FROM_APP?: string | undefined; STROM_APP_URL?: string | undefined }): string | undefined {
  const raw = env.STROM_FROM_APP?.trim() ? env.STROM_APP_URL?.trim() : undefined;
  return raw ? appCopyUrl(raw) : undefined;
}

/** An address of another copy of the Strom app (its beta, its development) as the app says it; undefined: stromapp.info itself, or no copy of it. */
export function appCopyUrl(raw: string): string | undefined {
  try {
    const u = new URL(raw);
    if (!/^https?:$/.test(u.protocol) || !isStromAppOrigin(u.origin) || u.username || u.password) return undefined;
    const url = u.href;
    return url === STROM_APP_URL ? undefined : url;
  } catch {
    return undefined;
  }
}

/**
 * Installed from the Strom app: which copy — its address (its beta, its development), null for stromapp.info itself (its
 * line carries no address), undefined when not installed from the app or the address is no copy of it.
 */
export function appCopyOfInstall(env: { STROM_FROM_APP?: string | undefined; STROM_APP_URL?: string | undefined }): string | null | undefined {
  if (!env.STROM_FROM_APP?.trim()) return undefined;
  const raw = env.STROM_APP_URL?.trim();
  if (!raw) return null;
  const copy = appUrlFromInstall(env);
  if (copy) return copy;
  try {
    return new URL(raw).href === STROM_APP_URL ? null : undefined;
  } catch {
    return undefined;
  }
}

/**
 * The name of the app's tree the line of the app carries (STROM_FROM_APP_NAME): what the research is called unless the
 * person says another — plain text only, one line, at most 80 characters.
 */
export function appTreeNameFromInstall(env: { STROM_FROM_APP?: string | undefined; STROM_FROM_APP_NAME?: string | undefined }): string | undefined {
  if (!env.STROM_FROM_APP?.trim()) return undefined;
  return oneLineName(env.STROM_FROM_APP_NAME, 80) || undefined;
}

/** strom.app.url as it is said here (appUrlSetting): `invalid` when it says no address of the Strom app. */
export interface AppUrlSetting {
  /** The copy of the app strom names: the setting's, or the channel's default where the setting says none or no address of the app. */
  url: string;
  /** The setting says no address of the app (not one, or one the bridge does not let in): its value and where it was said. */
  invalid?: { value: string; source: "env" | "config" };
}

/**
 * The setting strom.app.url (STROM_APP_URL) read and checked as strom config set checks it — from the variable, and
 * from the config file however it got there (written by hand) — never failing: an invalid one is said as `invalid`
 * beside the channel's default, which is what is named then (help, doctor) — never what is opened (stromAppUrl).
 */
export function appUrlSetting(settings: Settings): AppUrlSetting {
  const fallback = defaultAppUrl(settings.env);
  let said;
  try {
    said = settings.resolve("strom.app.url");
  } catch (err) {
    if (!(err instanceof UsageError)) throw err;
    return { url: fallback, invalid: { value: String(settings.env.STROM_APP_URL ?? ""), source: "env" } };
  }
  if (said === undefined || said.value === "") return { url: fallback };
  if (said.source === "env") return { url: String(said.value) };
  try {
    return { url: String(checkValue(settingDef("strom.app.url"), String(said.value), (p) => p, settings.env)) };
  } catch (err) {
    if (!(err instanceof UsageError)) throw err;
    return { url: fallback, invalid: { value: String(said.value), source: "config" } };
  }
}

/**
 * The Strom app's address strom opens and builds its addresses on (?live=, ?import-url=, ?send=, ?adopt= carry the
 * bridge's secret address): the setting strom.app.url (STROM_APP_URL) points strom at another copy of it (its beta, its
 * development). One that says no address of the app — from the variable, or written by hand into the settings — is
 * refused with how to put it right: nothing is opened, no address built on it (B1-c).
 */
export function stromAppUrl(settings: Settings): string {
  const said = appUrlSetting(settings);
  if (said.invalid) throw appUrlInvalid(said.invalid.value, said.invalid.source, settings.env);
  return said.url;
}

/** The copy of the Strom app a help names (appUrlShown): `invalid` when strom.app.url says no address of it. */
export interface ShownAppUrl {
  url: string;
  invalid?: true;
}

/**
 * The copy of the Strom app a help names (help app, app --help, commands --json): the one `strom app` opens — and where
 * strom.app.url (STROM_APP_URL) says no address of the app (not one, or one the bridge does not let in), the channel's
 * default with `invalid`: the help never fails on a setting (B1-b); `strom app` itself refuses it.
 */
export function appUrlShown(settings: Settings): ShownAppUrl {
  const said = appUrlSetting(settings);
  return said.invalid ? { url: said.url, invalid: true } : { url: said.url };
}

/**
 * The Strom app's address the texts for an agent name — the guide, a tree's AGENTS.md, what strom agents install
 * teaches the agents: the one `strom app` opens (appUrlShown: strom.app.url, else the channel's default — the beta its
 * beta, the releases stromapp.info), read when the text is written (B1-i).
 */
export function agentAppUrl(env: Env): string {
  return appUrlShown(new Settings(env, {})).url;
}

/** The Strom app's site beside its address in a text for an agent: https://stromapp.info, its beta's, a copy's (its origin). */
export function appSite(url: string): string {
  try {
    return new URL(url).origin;
  } catch {
    return url;
  }
}

/** Is the copy of the app another than stromapp.info (its beta, its development)? Never failing on the setting: an invalid one is none. */
function anotherCopy(settings: Settings): boolean {
  return appUrlSetting(settings).url !== STROM_APP_URL;
}

/**
 * The Strom app opens a research by itself (from its version 3.0.0; its import
 * contract, docs/GEDCOM-IMPORT.md in the Strom repository): ?import-url=<the
 * tree's GEDCOM on this computer> opens that tree — created the first time,
 * updated after — and ?live=<the bridge> follows it while it goes on (see
 * core/live.ts). On since stromapp.info runs 3.0.0; another copy of the app
 * (strom.app.url: a beta, its development) is taken as current too.
 */
export const APP_OPENS_RESEARCH = true;

export function appOpensResearch(settings: Settings): boolean {
  return APP_OPENS_RESEARCH || anotherCopy(settings);
}

/**
 * The Strom app sends the user's edits back (?send=<the bridge>, POST <bridge>/sync — the app's spec
 * docs/ZADANI_SYNC_Z_APLIKACE.md): the first version of stromapp.info that does (3.3.0, 2026-09-27).
 * Another copy of the app (its beta, its development: strom.app.url) is taken as current.
 */
export const APP_SENDS_CHANGES: string | undefined = "3.3.0";

export function appSendsChanges(settings: Settings): boolean {
  return APP_SENDS_CHANGES !== undefined || anotherCopy(settings);
}

/**
 * The Strom app opens strom-research:// links (the app's spec docs/ZADANI_VYZKUM_ODKAZY_Z_APLIKACE.md): it reads
 * each excerpt's mark (_STROM_CLIP) and the links a research offers (_STROM_LINKS in the GEDCOM the bridge serves).
 * The first version of stromapp.info that does (3.4.0, 2026-09-27); another copy of the app (its beta, its
 * development: strom.app.url) is taken as current. An app of a known version (strom.version) goes by it.
 */
export const APP_OPENS_LINKS: string | undefined = "3.4.0";

export function appOpensLinks(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_OPENS_LINKS) return false;
  if (!version) return true;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_OPENS_LINKS)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The Strom app shows where the tree ends (the app's spec docs/ZADANI_VYZKUM_kraj-stromu.md): per person above whom
 * the tree does not go on, what the research knows there (_STROM_EDGE), and the families nothing links to the tree
 * (_STROM_ISLAND). The first version of stromapp.info that does (3.6.0, 2026-09-30); another copy of the app (its
 * beta, its development: strom.app.url) is taken as current. An app of a known version (strom.version) goes by it;
 * an unknown one is taken as today's (an older app only skips the tags).
 */
export const APP_SHOWS_EDGES: string | undefined = "3.6.0";

export function appShowsEdges(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_SHOWS_EDGES) return false;
  if (!version) return true;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_SHOWS_EDGES)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The Strom app keeps a couple's events as events (the app's spec docs/ZADANI_VYZKUM_udalosti-paru.md, its 3.8.0):
 * their residence goes to it as 1 RESI under FAM (before: an EVEN named so — an older app keeps either in the couple's
 * note). stromapp.info from 3.8.0 (2026-10-02); another copy of the app (its beta, its development) is taken as current.
 * An app of unknown version: today's.
 */
export const APP_SHOWS_COUPLE_EVENTS: string | undefined = "3.8.0";

export function appShowsCoupleEvents(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_SHOWS_COUPLE_EVENTS) return false;
  if (!version) return true;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_SHOWS_COUPLE_EVENTS)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The Strom app reads the titles of a name (the tester's T07; the app's 3.10.0): a name with a title spells its parts
 * out under its NAME line — 2 NPFX, GIVN, SURN, NSFX — and the app keeps the titles apart from the name (titleBefore,
 * titleAfter). The line says the title for every app ("Ing. Jan /Novák/ ml."), so an older one shows it as part of the
 * name and loses nothing; it lists the tags it skips. Another copy of the app (its beta, its development) is taken as
 * current. An app of unknown version: today's (an older one only skips the tags).
 */
export const APP_READS_TITLES: string | undefined = "3.10.0";

export function appReadsTitles(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_READS_TITLES) return false;
  if (!version) return true;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_READS_TITLES)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The Strom app knows a research that is only an archive (the app's spec docs/ZADANI_VYZKUM_app-vstup-dat.md, step F):
 * 1 _STROM_MODE archive in the header of the Strom file (/status says it too: accepts.mode) — it hides what leads to
 * an agent. stromapp.info from 3.9.0; another copy of the app is taken as current. An app of unknown version: none
 * (3.9 always says its version, so one that says none is older — promised to the app at its 3.9).
 */
export const APP_KNOWS_ARCHIVE: string | undefined = "3.9.0";

export function appKnowsArchive(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_KNOWS_ARCHIVE || !version) return false;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_KNOWS_ARCHIVE)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The Strom app shows who read a source (the app's spec docs/ZADANI_VYZKUM_app-vstup-dat.md, step B): 1 _STROM_READ
 * user|research|both on each record the research has (none: nobody read it — the user's transcript a lead), and
 * 1 _STROM_VERIFIED Y on a source of the app whose transcript the user verified. stromapp.info from 3.9.0; another
 * copy of the app (its beta, its development) is taken as current. An app of unknown version: none (3.9 always says
 * its version, so one that says none is older — promised to the app at its 3.9).
 */
export const APP_SHOWS_SOURCE_READS: string | undefined = "3.9.0";

export function appShowsSourceReads(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_SHOWS_SOURCE_READS || !version) return false;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_SHOWS_SOURCE_READS)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The Strom app keeps parents of a child who are no couple (the app's spec docs/ZADANI_VYZKUM_app-vstup-dat.md, P1):
 * 1 _STROM_NO_COUPLE Y on a family of one parent with nothing of a couple (no marriage, events, notes, sources), and
 * on one of two parents the app sent so — without it the app draws a placeholder "?" partner beside the one parent.
 * stromapp.info from 3.9.0; another copy of the app (its beta, its development) is taken as current. An app of
 * unknown version: today's (an older one lists the tag as unsupported and draws the placeholder as before, nothing
 * lost).
 */
export const APP_KNOWS_NO_COUPLE: string | undefined = "3.9.0";

export function appKnowsNoCouple(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_KNOWS_NO_COUPLE) return false;
  if (!version) return true;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_KNOWS_NO_COUPLE)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The Strom app shows how sure each fact is (the app's spec docs/ZADANI_VYZKUM_app-vstup-dat.md, "stav údaje"):
 * 2 _STROM_STATUS lead|possible|probable|proven under each fact, in place of the note "Lead — not proven by a record"
 * (which landed among the user's notes). stromapp.info from 3.9.0 (its betas from 3.9.0-beta.9 read it: a pre-release
 * counts as its version); another copy of the app (its beta, its development) is taken as current. An app of unknown
 * version keeps the note: an older one would lose what the note says.
 */
export const APP_SHOWS_FACT_STATUS: string | undefined = "3.9.0";

export function appShowsFactStatus(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_SHOWS_FACT_STATUS || !version) return false;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_SHOWS_FACT_STATUS)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The first Strom app that opens a reading of a document from its source (spec 013 U6): each source the research made
 * of a reading confirmed in the app carries 1 _STROM_READING D… (2 _STROM_ENTRY e…). An older app lists the tag as one
 * it does not know and loses nothing, so an unknown version gets it. The app's 3.14.0 (2026-10-21) shows it; beta/dev
 * copies of the app get it at once.
 */
export const APP_SHOWS_READINGS: string | undefined = "3.14.0";

export function appShowsReadings(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_SHOWS_READINGS) return false;
  if (!version) return true;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_SHOWS_READINGS)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The first Strom app that says why a source has no image though the research has one, and asks the research for it
 * (spec 014 U5, spec 015 U3; the app's ZADANI_VYZKUM_kontrola-prace-agenta.md and ZADANI_VYZKUM_obrazy-z-vyzkumu.md):
 * 1 _STROM_IMG_OMITTED scope|limit|later|missing under such a source, 2 _STROM_CLIP for each excerpt left out. An older
 * app lists the tag as one it does not know and loses nothing, so an unknown version gets it. The app's 3.14.0
 * (2026-10-21) reads it; beta/dev copies of the app get it at once.
 */
export const APP_SHOWS_OMITTED_IMAGES: string | undefined = "3.14.0";

export function appShowsOmittedImages(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_SHOWS_OMITTED_IMAGES) return false;
  if (!version) return true;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_SHOWS_OMITTED_IMAGES)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The Strom app shows what each variant of an open hypothesis would connect (the app's spec
 * docs/ZADANI_VYZKUM_nejista-spojeni.md, phase 1): 2 _VAR under each 1 _STROM_HYPO with its claim (3 TITL), its links
 * (3 _LINK child|same|partners|siblings with 4 _PERS, _FAM, _PAR) and sources (3 SOUR), and where the tree ends the
 * parents a variant names but nobody linked (2 _END named). From 3.11.0 (2026-10-11); another copy of the app (its
 * beta, its development: strom.app.url) is taken as current. An app of unknown version: today's (an older one only
 * skips the tags).
 */
export const APP_SHOWS_HYPOTHESIS_LINKS: string | undefined = "3.11.0";

export function appShowsHypothesisLinks(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_SHOWS_HYPOTHESIS_LINKS) return false;
  if (!version) return true;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_SHOWS_HYPOTHESIS_LINKS)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The Strom app shows who decided a hypothesis (spec 060, the app's ZADANI_VYZKUM_kdo-rozhoduje-hypotezy.md §3): under a
 * decided or abandoned 1 _STROM_HYPO, 2 _BY agent (only an agent's decision; none: the person's), 2 DECI (the decision
 * as the research wrote it) and 2 _AT (its day) — and an agent's decision is sent even with no _LINK of its variants.
 * From 3.25.0 (2026-11-07); another copy of the app (its beta, its development: strom.app.url) gets it at once; an app
 * of unknown version is today's (an older one only skips the tags).
 */
export const APP_SHOWS_HYPOTHESIS_DECIDER: string | undefined = "3.25.0";

export function appShowsHypothesisDecider(settings: Settings, version?: string, gate: string | undefined = APP_SHOWS_HYPOTHESIS_DECIDER): boolean {
  if (anotherCopy(settings)) return true;
  if (!gate) return false;
  if (!version) return true;
  return compareVersions(version, gate) >= 0;
}

/**
 * The Strom app decides a conflict of the user's edit by side (the app's spec docs/ZADANI_VYZKUM_rozpory-v-aplikaci.md,
 * phase 1; the side picked in the app, decided in the terminal through the link conflict&do=decide&take=, never through
 * the bridge): 2 _STROM_TAKE Y under each open one it may (a fact's value, a name, a title, a sex — never a child's
 * parents), 3 _STROM_SIDE user|research under each of its values (2 VAL, empty when the side's value is), a sex also
 * as 3 _STROM_RAW M|F|U. From 3.11.0 (2026-10-11); another copy of the app (its beta, its development: strom.app.url)
 * is taken as current. An app of unknown version: today's (3.10.1 only skips the tags).
 */
export const APP_DECIDES_CONFLICTS: string | undefined = "3.11.0";

export function appDecidesConflicts(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_DECIDES_CONFLICTS) return false;
  if (!version) return true;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_DECIDES_CONFLICTS)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The Strom app turns an excerpt cut from a picture that lies on its side (2 _STROM_ORIENT 2–8, a phone's photo): from
 * 3.9.0 (the app's spec docs/ZADANI_VYZKUM_app-vstup-dat.md); another copy of the app is taken as current. An app of
 * unknown version (one older than 3.9 says none) gets the excerpt turned already, without the tag — it would show it
 * lying on its side.
 */
export const APP_TURNS_EXCERPTS: string | undefined = "3.9.0";

export function appTurnsExcerpts(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_TURNS_EXCERPTS || !version) return false;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_TURNS_EXCERPTS)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The Strom app shows the new version of a story the user approved, waiting beside it (the app's spec
 * docs/ZADANI_VYZKUM_vypraveni-zamek.md): 2 _DRAFT under _STORY, and in the bridge's waiting (kind story). stromapp.info
 * from 3.7.0 (2026-10-02); another copy of the app (its beta, its development: strom.app.url) is taken as current, so it
 * can be built. An app of unknown version: today's.
 */
export const APP_SHOWS_STORY_DRAFTS: string | undefined = "3.7.0";

export function appShowsStoryDrafts(settings: Settings, version?: string): boolean {
  if (anotherCopy(settings)) return true;
  if (!APP_SHOWS_STORY_DRAFTS) return false;
  if (!version) return true;
  const n = (v: string) => v.split(".").map((x) => Number.parseInt(x, 10) || 0);
  const [a, b] = [n(version), n(APP_SHOWS_STORY_DRAFTS)];
  for (let i = 0; i < 3; i++) if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * The first Strom app that carries the groups of a surname's forms and the suggestions the person rejected over
 * without loss (spec 021; the app's ZADANI_VYZKUM_kvalita-dat.md, §B): it reads both header notes of the Strom file —
 * 1 NOTE Strom surname-variant groups and 1 NOTE Strom surname-variant rejections (2 CONT a group, its forms apart by
 * " | ") —, keeps them in the tree, sends them back, and takes the research's when it loads a new version of it. The
 * app reads the markers from its 3.17.0-beta.7 (data version 13), but no app before it merged them, and an older one
 * drops the rejections (the research would take their absence for the person's "unreject"): the first production
 * app that carries them is 3.17.0. An app of unknown version (strom app from a terminal) stays off — it says nothing
 * of what it keeps; another copy of the app (its beta, its development) gets them at once, as every gate, from the
 * version that reads them (APP_READS_SURNAME_MARKERS).
 */
export const APP_READS_SURNAME_GROUPS: string | undefined = "3.17.0";

/** The first app (its beta) that reads the header notes of a surname's forms: another copy of the app gets them from it. */
export const APP_READS_SURNAME_MARKERS = "3.17.0-beta.7";

export function appReadsSurnameGroups(settings: Settings, version?: string, gate: string | undefined = APP_READS_SURNAME_GROUPS): boolean {
  const v = version?.trim();
  if (!v || !isAppVersion(v)) return false;
  if (anotherCopy(settings)) return compareVersions(v, APP_READS_SURNAME_MARKERS) >= 0;
  return !!gate && compareVersions(v, gate) >= 0;
}

/**
 * The first Strom app that knows which name a person is shown by (spec 024, the app's ZADANI_VYZKUM_soucasne-prijmeni.md):
 * it writes 2 _STROM_PRIMARY Y under the NAME the user chose (its Person.primaryName birth | married, the JSON's field
 * of that name) and none where the user chose none. The research writes the mark to every app (an older one skips it in
 * silence and loses nothing); a mark an app sends is the user's choice whatever its version — but a mark missing is
 * the user's "none" only from an app of this version on: from an older one, or one that says no version, nothing
 * changed. Released with the app 3.18.0; another copy of the app (its beta, its development) gets it from
 * APP_PRIMARY_NAME_BETA.
 */
export const APP_KNOWS_PRIMARY_NAME: string | undefined = "3.18.0";

/** The first beta of the app that writes the mark (another copy of the app gets it from it); undefined: none yet. */
export const APP_PRIMARY_NAME_BETA: string | undefined = "3.18.0-beta.2";

/** Does a file of the Strom app of this version say every choice of the name a person is shown by — a mark missing the user's "none"? */
export function appKnowsPrimaryName(settings: Settings, version?: string): boolean {
  const v = version?.trim();
  if (!v || !isAppVersion(v)) return false;
  if (anotherCopy(settings) && APP_PRIMARY_NAME_BETA) return compareVersions(v, APP_PRIMARY_NAME_BETA) >= 0;
  return !!APP_KNOWS_PRIMARY_NAME && compareVersions(v, APP_KNOWS_PRIMARY_NAME) >= 0;
}

/**
 * The first Strom app that knows both surnames as one official name (spec 192, the app's ZADANI_VYZKUM_dvojite-prijmeni.md):
 * it writes 2 _STROM_PRIMARY BOTH under the name after a marriage (its Person.primaryName both) and reads it back. The
 * research writes BOTH to every app (an older one skips it in silence: it sees no choice and shows the name after the
 * marriage); a BOTH an app sends is the user's choice whatever its version, and an app that sends one knows them — but
 * from an older one the research's both is compared as the "none" it saw (its own choice of a name then the user's).
 * The app 3.39.0; another copy of the app gets it from APP_PRIMARY_BOTH_BETA.
 */
export const APP_KNOWS_PRIMARY_BOTH: string | undefined = "3.39.0";

/** The first beta of the app that writes BOTH (another copy of the app gets it from it); undefined: none yet. */
export const APP_PRIMARY_BOTH_BETA: string | undefined = undefined;

/** Does a file of the Strom app of this version know both surnames (spec 192) — a BOTH missing its user's choice? */
export function appKnowsPrimaryBoth(settings: Settings, version?: string): boolean {
  const v = version?.trim();
  if (!v || !isAppVersion(v)) return false;
  if (anotherCopy(settings) && APP_PRIMARY_BOTH_BETA) return compareVersions(v, APP_PRIMARY_BOTH_BETA) >= 0;
  return !!APP_KNOWS_PRIMARY_BOTH && compareVersions(v, APP_KNOWS_PRIMARY_BOTH) >= 0;
}

/**
 * The first Strom app that keeps the person's own bounds of a lineage (spec 028; the app's ZADANI_VYZKUM_rody.md):
 * it reads 1 _STROM_LINE FOUNDER|NOCARRY on a person and 1 _STROM_LINES Y in the header of the Strom file, keeps them
 * as its lineageOverrides and sends them back. An older app skips the tags and sends none back (a send of it says
 * nothing of them: no header mark). Released with the app 3.19.0; an app of unknown version (strom app from a
 * terminal) stays off, as the groups of a surname's forms; another copy of the app (its beta, its development) gets
 * them from APP_READS_LINES_BETA.
 */
export const APP_READS_LINES: string | undefined = "3.19.0";

/** The first beta of the app that reads and writes the bounds of a lineage (another copy of the app gets them from it). */
export const APP_READS_LINES_BETA: string | undefined = "3.19.0-beta.4";

/** Does the Strom app of this version keep the bounds of a lineage the person set (_STROM_LINE, _STROM_LINES)? */
export function appReadsLines(settings: Settings, version?: string, gate: string | undefined = APP_READS_LINES): boolean {
  const v = version?.trim();
  if (!v || !isAppVersion(v)) return false;
  if (anotherCopy(settings) && APP_READS_LINES_BETA) return compareVersions(v, APP_READS_LINES_BETA) >= 0;
  return !!gate && compareVersions(v, gate) >= 0;
}

/**
 * The first Strom app that keeps the name the person gave a lineage by hand (spec 207; the app's ZADANI_VYZKUM_rody.md,
 * "Název rodu"): 1 _STROM_LINE_NAME on a person, 1 _STROM_LINE_NAMES Y in the header of the Strom file — always, no name
 * too: the file says them all. An older app skips the tags and sends none back (no header mark: nothing said). An app of
 * unknown version: not, as APP_READS_LINES.
 */
export const APP_READS_LINE_NAMES: string | undefined = "3.42.0";
export const APP_READS_LINE_NAMES_BETA: string | undefined = "3.42.0-beta.11";

/** Does the Strom app of this version keep the names of lineages given by hand (_STROM_LINE_NAME, _STROM_LINE_NAMES)? */
export function appReadsLineNames(settings: Settings, version: string | undefined, gate: string | undefined = APP_READS_LINE_NAMES, beta: string | undefined = APP_READS_LINE_NAMES_BETA): boolean {
  return appFrom(settings, version, false, gate, beta);
}

/**
 * The first Strom app that reads the research's place records (spec 034; the app's ZADANI_VYZKUM_ztotozneni-mist.md,
 * point 10): 0 @L…@ _STROM_PLACE with its names, position, jurisdictions, parent, who put it on the map and why, and
 * 3 _STROM_PLACE @L…@ under each PLAC of a fact that belongs to one — in the Strom file and the bridge's /tree.ged.
 * An older app counts an unknown record as unsupported: the app reads them from 3.21.0 (the names' kinds, 2 TYPE form|alt,
 * from the same release); an app of unknown version stays off; another copy of the app (its beta, its development) from
 * APP_READS_PLACE_RECORDS_BETA.
 */
export const APP_READS_PLACE_RECORDS: string | undefined = "3.21.0";

/** The first beta of the app that reads the place records (another copy of the app gets them from it). */
export const APP_READS_PLACE_RECORDS_BETA: string | undefined = "3.21.0-beta.2";

/** Does the Strom app of this version read the research's place records (0 @L…@ _STROM_PLACE, 3 _STROM_PLACE)? */
export function appReadsPlaceRecords(settings: Settings, version?: string, gate: string | undefined = APP_READS_PLACE_RECORDS, beta: string | undefined = APP_READS_PLACE_RECORDS_BETA): boolean {
  const v = version?.trim();
  if (!v || !isAppVersion(v)) return false;
  if (anotherCopy(settings) && beta) return compareVersions(v, beta) >= 0;
  return !!gate && compareVersions(v, gate) >= 0;
}

/**
 * The first Strom app that lets the user confirm the research's transcript of a source (spec 022 P2; the app's
 * ZADANI_VYZKUM_potvrzeni-prepisu.md): under 1 _STROM_READ of each source with a transcript, 2 _TXT <mark> (the
 * wording the research has, core/readers.ts transcriptMark — the app gives it back through POST /sources/confirm) and
 * 2 _CONF <day> while the user's confirmation of that wording holds. From 3.25.0 (2026-11-07); another copy of the app
 * (its beta, its development) gets them at once, from APP_CONFIRMS_TRANSCRIPTS_BETA once that is set; an app of unknown
 * version is today's (an older one skips the tags and keeps _STROM_READ).
 */
export const APP_CONFIRMS_TRANSCRIPTS: string | undefined = "3.25.0";

/** The first beta of the app that confirms a transcript (another copy of the app gets the marks from it; none: at once). */
export const APP_CONFIRMS_TRANSCRIPTS_BETA: string | undefined = undefined;

/** Does the Strom app of this version confirm the research's transcripts (2 _TXT, 2 _CONF under 1 _STROM_READ)? */
export function appConfirmsTranscripts(settings: Settings, version?: string, gate: string | undefined = APP_CONFIRMS_TRANSCRIPTS, beta: string | undefined = APP_CONFIRMS_TRANSCRIPTS_BETA): boolean {
  const v = version?.trim();
  if (anotherCopy(settings)) return !beta || !v || !isAppVersion(v) || compareVersions(v, beta) >= 0;
  if (!gate) return false;
  if (!v) return true;
  return isAppVersion(v) && compareVersions(v, gate) >= 0;
}

/**
 * The first Strom app that reads a source again from its original through the bridge (spec 059 P3; the app's
 * ZADANI_VYZKUM_cteni-modely.md point 6, O3): 1 _STROM_ORIG Y under SOUR where the research has the source's original on
 * this computer and a transcript to hold a new reading against (core/sourceread.ts readsAgain), never in an archive.
 * From 3.25.0 (2026-11-07); another copy of the app (its beta, its development) gets it at once, from
 * APP_READS_SOURCES_AGAIN_BETA once that is set; an app of unknown version is today's (an older one lists the tag as one
 * it skips and loses nothing).
 */
export const APP_READS_SOURCES_AGAIN: string | undefined = "3.25.0";

/** The first beta of the app that reads a source again (another copy of the app gets the mark from it; none: at once). */
export const APP_READS_SOURCES_AGAIN_BETA: string | undefined = undefined;

/** Does the Strom app of this version read a source again from its original (1 _STROM_ORIG Y under SOUR)? */
export function appReadsSourcesAgain(settings: Settings, version?: string, gate: string | undefined = APP_READS_SOURCES_AGAIN, beta: string | undefined = APP_READS_SOURCES_AGAIN_BETA): boolean {
  const v = version?.trim();
  if (anotherCopy(settings)) return !beta || !v || !isAppVersion(v) || compareVersions(v, beta) >= 0;
  if (!gate) return false;
  if (!v) return true;
  return isAppVersion(v) && compareVersions(v, gate) >= 0;
}

/**
 * The first Strom app that shows where a value came from (spec 066 U3; the app's ZADANI_VYZKUM_puvod-importu.md, point
 * 3): `2 _STROM_ORIGIN import Ix [parts] | user | tree | research` under each fact and NAME, `1 _STROM_SEX_ORIGIN` on a person,
 * `2 _STROM_WAS` (the family tree's value an agent changed on a record, with `3 _STROM_IMPORT`, `3 _PART`, `3 _REF`),
 * `1 _STROM_IMPORT` in the header, `2 _STROM_KIND import|user` under a proposal's conflict — in the Strom file and the
 * bridge's /tree.ged. From the app's 3.26.0; an app of unknown version stays off (today's file, without the marks); another
 * copy of the app (its beta, its development) from APP_SHOWS_ORIGIN_BETA. `tree` (the user's family tree taken in,
 * unchanged by the person since; `user` the person's own change — the app's Dotazy 3, 2026-11-09) goes by the same gate:
 * an app before the word reads no origin of such a value (its mark by the status), nothing else is lost.
 */
export const APP_SHOWS_ORIGIN: string | undefined = "3.26.0";

/** The first beta of the app that shows where a value came from (another copy of the app gets the marks from it). */
export const APP_SHOWS_ORIGIN_BETA: string | undefined = "3.26.0-beta.1";

/** Does the Strom app of this version show where a value came from (_STROM_ORIGIN, _STROM_WAS, _STROM_KIND)? */
export function appShowsOrigin(settings: Settings, version?: string, gate: string | undefined = APP_SHOWS_ORIGIN, beta: string | undefined = APP_SHOWS_ORIGIN_BETA): boolean {
  const v = version?.trim();
  if (!v || !isAppVersion(v)) return false;
  if (anotherCopy(settings) && beta) return compareVersions(v, beta) >= 0;
  return !!gate && compareVersions(v, gate) >= 0;
}

/**
 * The first Strom app that shows the verification of facts against their originals (spec 065, the app's
 * ZADANI_VYZKUM_spolehlivost.md): under each fact of a person and of a family `2 _STROM_EID E…` (right after its line;
 * `3 _TXT <mark>` under it, the mark of what the fact says, given back by POST /facts/confirm), `2 _STROM_CONFIRMED <day>` (the user's confirmation against the scan), `2 _STROM_VERIFY wait|asked|images|permission`
 * (with `3 _POS n` for wait|asked: its task's place in the queue) and `2 _STROM_CHECKED proven|kept` (`3 DATE`, `3 _WHY`,
 * `3 _READERS 2`) — in the Strom file and the bridge's /tree.ged. From the app's 3.26.0; an app of unknown version stays off;
 * another copy of the app (its beta, its development) from APP_SHOWS_VERIFY_BETA.
 */
export const APP_SHOWS_VERIFY: string | undefined = "3.26.0";

/** The first beta of the app that shows the verification of facts (another copy of the app gets the marks from it). */
export const APP_SHOWS_VERIFY_BETA: string | undefined = "3.26.0-beta.2";

/** Does the Strom app of this version show the verification of facts (_STROM_EID, _STROM_CONFIRMED, _STROM_VERIFY, _STROM_CHECKED)? */
export function appShowsVerify(settings: Settings, version?: string, gate: string | undefined = APP_SHOWS_VERIFY, beta: string | undefined = APP_SHOWS_VERIFY_BETA): boolean {
  return appShowsOrigin(settings, version, gate, beta);
}

/**
 * The first Strom app that shows the research in its table (the app's ZADANI_VYZKUM_tabulka-vyzkum.md, its §16.10): in
 * the header 1 _STROM_DIRECTION per line (2 NAME, 2 TYPE, 2 _FOCUS, 2 STAT) and 1 _STROM_BRANCH per branch off the
 * lines (2 _VIA with 3 TYPE, 2 _NEAREST, 2 _DIRECTION, 2 _MODE); under each person 1 _STROM_DIRECTION per place among
 * the lines (2 TYPE line|partner|branch|island, 2 _BRANCH), 1 _STROM_WAIT per waiting task about them (2 TYPE, 2 TITL,
 * 2 _GROUP with 3 TYPE and 3 _KEY, 2 STAT, 2 _SENT, 2 _PRIO) and 1 _STROM_ADDED <when> on a person the research added
 * — in the Strom file and the bridge's /tree.ged. Production: from the app's version set here (3.27.0, out 2026-11-12); another copy
 * of the app (its beta, its development) from APP_SHOWS_RESEARCH_TABLE_BETA (3.27.0-beta.4); an app of unknown version
 * stays off (today's file), in production and in another copy alike.
 */
export const APP_SHOWS_RESEARCH_TABLE: string | undefined = "3.27.0";

/** The first beta of the app that shows the research in its table (another copy of the app gets the tags from it). */
export const APP_SHOWS_RESEARCH_TABLE_BETA: string | undefined = "3.27.0-beta.4";

/** Does the Strom app of this version show the research in its table (_STROM_DIRECTION, _STROM_BRANCH, _STROM_WAIT, _STROM_ADDED)? */
export function appShowsResearchTable(settings: Settings, version?: string, gate: string | undefined = APP_SHOWS_RESEARCH_TABLE, beta: string | undefined = APP_SHOWS_RESEARCH_TABLE_BETA): boolean {
  return newTagsFor(settings, version, gate, beta);
}

/**
 * The first Strom app that decides a hypothesis by a pick (spec 074; the app's ZADANI_VYZKUM_rozhodnout-hypotezu.md,
 * V11): under each _STROM_HYPO 2 _BY app (the person's decision through the app's link), 2 _PICK Y (decided by a pick
 * of a variant there), 2 _PREV B|none (the decision before, 3 _BY, 3 DECI, 3 _AT), 2 _REOPEN no (it cannot be taken
 * back: 3 TYPE tree — an agent recorded its links —, or work — other work stands on what the decision wrote —, 3 _COUNT, 3 _STAYS <label>: each variant a pick of which changes nothing on the tree, the old link staying and its own not written), 2 _PROP B|none (the agent's proposal, 3 DECI, 3 _AT; never in an archive), 2 _LEFT
 * (left open), under each 2 _VAR 3 _AGAINST (4 SOUR) and 3 _PEOPLE (people off the tree it joins); in /status the
 * features hypothesis.decide.link, hypotheses.accept.link and the hypotheses that wait. Production: from the app's
 * version set here (3.27.0, out 2026-11-12); another copy of the app (its beta, its development) from APP_DECIDES_HYPOTHESES_BETA
 * (3.27.0-beta.4); an app of unknown version stays off (today's file), in production and in another copy alike.
 */
export const APP_DECIDES_HYPOTHESES: string | undefined = "3.27.0";

/** The first beta of the app that decides a hypothesis by a pick (another copy of the app gets it from it). */
export const APP_DECIDES_HYPOTHESES_BETA: string | undefined = "3.27.0-beta.4";

/** Does the Strom app of this version decide a hypothesis by a pick (_PICK, _PREV, _PROP, _AGAINST, _PEOPLE; the hypotheses in /status.waiting)? */
export function appDecidesHypotheses(settings: Settings, version?: string, gate: string | undefined = APP_DECIDES_HYPOTHESES, beta: string | undefined = APP_DECIDES_HYPOTHESES_BETA): boolean {
  return newTagsFor(settings, version, gate, beta);
}

/**
 * The first Strom app that reads a source's location field by field (spec 075; the app's
 * ZADANI_VYZKUM_citace-pole.md): on each source after its PAGE (composed of them, as every app gets it) 1 _STROM_FOLIO,
 * 1 _STROM_IMAGE (also one only the registered images give) and 1 _STROM_LOCATOR (the rest of the location) — in the
 * Strom file and the bridge's /tree.ged. An older app leaves them out of the research's file and counts them as tags it
 * left out. Production: from the app's version set here (3.27.0, out 2026-11-12); another copy of the app (its beta, its development)
 * from APP_READS_SOURCE_FIELDS_BETA (3.27.0-beta.5); an app of unknown version stays off (today's file), in
 * production and in another copy alike.
 */
export const APP_READS_SOURCE_FIELDS: string | undefined = "3.27.0";

/** The first beta of the app that reads a source's location field by field (another copy of the app gets them from it). */
export const APP_READS_SOURCE_FIELDS_BETA: string | undefined = "3.27.0-beta.5";

/**
 * The first Strom app that keeps a source's location field by field (its answer, 11 Nov 2026: 3.27.0-beta.5) — a real
 * pre-release, not a gate: a file of it (its HEAD's 2 VERS) without a field the app was given says the user removed it.
 */
export const APP_KEEPS_SOURCE_FIELDS = "3.27.0-beta.5";

/** The data version of the Strom app's JSON from which a source keeps its folio, image and call number (its answer: 18, U3). */
export const APP_DATA_SOURCE_FIELDS = 18;

/** Does a file of the Strom app of this version (its HEAD's 2 VERS) keep a source's location field by field? No version said: no. */
export function appKeepsSourceFields(version: string | undefined): boolean {
  const v = version?.trim();
  return !!v && isAppVersion(v) && compareVersions(v, APP_KEEPS_SOURCE_FIELDS) >= 0;
}

/**
 * The first Strom app that decides which people share an event (spec 085 K1.3; the app's
 * ZADANI_VYZKUM_sdilena-udalost.md, 6.4): a sync of its file takes the app's mark of a fact the research has as the
 * user's — set or changed, or taken off where the app was given it (the person separated from the shared event since)
 * — `2 _STROM_SHARE` and `2 _STROM_ROLE` of its GEDCOM (HEAD 1 SOUR STROM, 2 VERS), `shareId` and `roleAt` of its JSON
 * (by its data version, APP_DATA_EVENT_SHARES). Before it (an older app, a version unknown) a sync only adds a mark to a
 * fact that has none; the marks are written, kept and given back whatever the version. The app's answer (its
 * ZADANI_VYZKUM_sdilena-udalost.md, "Strom 3.28.0-beta.7 je venku"): 3.28.0, its JSON from data version 20.
 * Another copy of the app (its beta, its development) from APP_DECIDES_SHARES_BETA = 3.28.0-beta.7.
 */
export const APP_DECIDES_SHARES: string | undefined = "3.28.0";

/** The first beta of the app that decides which people share an event (another copy of the app from it; none: never). */
export const APP_DECIDES_SHARES_BETA: string | undefined = "3.28.0-beta.7";

/** The data version of the Strom app's JSON from which it decides which people share an event (shareId); none: never. */
export const APP_DATA_EVENT_SHARES: number | undefined = 20;

/**
 * Does the Strom app of this version decide which people share an event (a mark of a fact set, changed or taken off by
 * a sync of its GEDCOM)? An app of unknown version: no; a gate not set: no, in production and in another copy alike.
 */
export function appDecidesShares(settings: Settings, version?: string, gate: string | undefined = APP_DECIDES_SHARES, beta: string | undefined = APP_DECIDES_SHARES_BETA): boolean {
  // as appShowsOrigin, never through it: a gate not set given there is its own default (APP_SHOWS_ORIGIN)
  const v = version?.trim();
  if (!v || !isAppVersion(v)) return false;
  if (anotherCopy(settings) && beta) return compareVersions(v, beta) >= 0;
  return !!gate && compareVersions(v, gate) >= 0;
}

/** Does the Strom app's JSON of this data version decide which people share an event (shareId)? None said: no. */
export function appDataDecidesShares(dataVersion: number | undefined, gate: number | undefined = APP_DATA_EVENT_SHARES): boolean {
  return gate !== undefined && typeof dataVersion === "number" && dataVersion >= gate;
}

/**
 * The first Strom app that reads the main citation of a fact (spec 095 K2; the app's ZADANI_VYZKUM_hlavni-citace.md,
 * oddíl 6): from it the file for it carries `3 _STROM_MAIN Y` under the user's main citation and `1 DATA / 2 EVEN` on a
 * source, the bridge says `citations.main`, and a file of it without the main citation it was given says the user
 * cancelled it. None (the app has not said its version yet): nothing of it, in production and in another copy alike —
 * the order of the citations (K1.1) goes to every app at once.
 */
export const APP_READS_MAIN_CITATION: string | undefined = "3.29.0";

/** The first beta of the app that reads the main citation (another copy of the app from it; none: never). */
export const APP_READS_MAIN_CITATION_BETA: string | undefined = "3.29.0-beta.3";

/**
 * The first Strom app whose file without a citation it was given says the user removed it from the fact (spec 095 K3,
 * oddíl 4.1) — a real version, not a gate, as APP_KEEPS_SOURCE_FIELDS: an older app (or a version unknown) leaves a
 * citation out of what it carries, so nothing is removed and the difference is only reported (`cite.olderApp`).
 * None (the app has not said it yet): never.
 */
export const APP_SENDS_UNCITE: string | undefined = "3.29.0";

/**
 * The first Strom app whose file gives the note of someone a fact names whole (the app's full check of 3.29.0, N1: the
 * 3.28.0 reads a longer note of a participant in part and sends it cut short) — a real version, not a gate, as
 * APP_SENDS_UNCITE: from it the user's edit of such a note comes back into the research (fact.part.note); of an older
 * app, or one that says no version, nothing of it. None (not set yet): never. A tree the app has kept since 3.28.0
 * gives the note cut short under 3.29.0 too: a note that is the beginning alone of the research's (or of what the app
 * was given) is never taken as an edit (core/sync.ts cutShort) — nothing guessed.
 */
export const APP_SENDS_PART_NOTES: string | undefined = "3.29.0";

/**
 * The data version of the Strom app's JSON that gives a participant's note whole (as APP_SENDS_PART_NOTES): its answer,
 * 21 — its JSON never cut it, but a tree it read from a GEDCOM in its 3.28 keeps the note cut short there too, so a note
 * that is the beginning alone is never taken as an edit (core/sync.ts cutShort), as of its GEDCOM. None: never.
 */
export const APP_DATA_PART_NOTES: number | undefined = 21;

/** Does a file of the Strom app of this version (its HEAD's 2 VERS) give the note of someone a fact names whole? No version said: no. */
export function appSendsPartNotes(version: string | undefined, gate: string | undefined = APP_SENDS_PART_NOTES): boolean {
  const v = version?.trim();
  return !!gate && !!v && isAppVersion(v) && compareVersions(v, gate) >= 0;
}

/** Does the Strom app's JSON of this data version give the note of someone a fact names whole? None said: no. */
export function appDataPartNotes(dataVersion: number | undefined, gate: number | undefined = APP_DATA_PART_NOTES): boolean {
  return gate !== undefined && typeof dataVersion === "number" && dataVersion >= gate;
}

/** The data version of the Strom app's JSON with the main citation of a fact (citationMain) and a source's events (its answer: 21). */
export const APP_DATA_MAIN_CITATION: number | undefined = 21;

/** Does the Strom app of this version read the main citation of a fact (_STROM_MAIN, 1 DATA / 2 EVEN)? Unknown or no gate: no. */
export function appReadsMainCitation(settings: Settings, version?: string, gate: string | undefined = APP_READS_MAIN_CITATION, beta: string | undefined = APP_READS_MAIN_CITATION_BETA): boolean {
  // as appDecidesShares, never through it: a gate not set given there is its own default (APP_DECIDES_SHARES); a gate
  // not set passes nothing, not even another copy of the app (unlike newTagsFor)
  const v = version?.trim();
  if (!v || !isAppVersion(v)) return false;
  if (anotherCopy(settings) && beta) return compareVersions(v, beta) >= 0;
  return !!gate && compareVersions(v, gate) >= 0;
}

/**
 * The Strom app version that reads how sure a name is and confirms it (spec 066 P5): under a NAME the Strom file's
 * `_STROM_STATUS`, and under the name of a person's identity `_STROM_EID P….N` (+ `_TXT`), `_STROM_CONFIRMED` and
 * `_STROM_CHECKED` (+ `_STROM_VERIFY`): the app's 3.31.0 (out 2026-11-22).
 */
export const APP_READS_NAME_STATUS: string | undefined = "3.31.0";
/** The beta of the Strom app that reads them first (another copy of the app: anotherCopy; its answer: 3.31.0-beta.5). */
export const APP_READS_NAME_STATUS_BETA: string | undefined = "3.31.0-beta.5";

/** Does the Strom app of this version read how sure a name is and confirm it (APP_READS_NAME_STATUS)? Unknown or no gate: no. */
export function appReadsNameStatus(settings: Settings, version?: string, gate: string | undefined = APP_READS_NAME_STATUS, beta: string | undefined = APP_READS_NAME_STATUS_BETA): boolean {
  // as appReadsMainCitation: a gate not set passes nothing, not even another copy of the app
  const v = version?.trim();
  if (!v || !isAppVersion(v)) return false;
  if (anotherCopy(settings) && beta) return compareVersions(v, beta) >= 0;
  return !!gate && compareVersions(v, gate) >= 0;
}

/**
 * The Strom app version that runs on another device of the home network from the gateway of this computer (spec 094,
 * devices.mode): it pairs by the code after # of the QR code and seals every request to the research (core/devices.ts,
 * strom-device/1). The app's answer: 3.32.0 (released 2026-11-25) — a copy of this version or newer from the app's site
 * is served. devices.mode is on by default (strom 1.38.0, spec 094 K3.11); off only where the person turned it off.
 */
export const APP_DEVICE_MODE: string | undefined = "3.32.0";
/**
 * The beta of the Strom app that runs on the devices first (its answer: 3.32.0-beta.4): a copy downloaded from the
 * app's beta site (https://beta.stromapp.info) of this version or newer is served before APP_DEVICE_MODE is set — never
 * a copy of the app's site or a development copy.
 */
export const APP_DEVICE_MODE_BETA: string | undefined = "3.32.0-beta.4";

/**
 * May the gateway serve the copy of the Strom app of this version (downloaded by core/deviceapp.ts from `from`, the
 * origin of its site)? From the app's beta site: from APP_DEVICE_MODE_BETA; else from APP_DEVICE_MODE. A gate pending,
 * a version unknown: no.
 */
export function deviceAppServable(version: string | undefined, gate: string | undefined = APP_DEVICE_MODE, from?: string, beta: string | undefined = APP_DEVICE_MODE_BETA): boolean {
  const v = version?.trim();
  if (!v || !isAppVersion(v)) return false;
  if (beta && from === new URL(STROM_APP_BETA_URL).origin && compareVersions(v, beta) >= 0) return true;
  return !!gate && compareVersions(v, gate) >= 0;
}

/** Does a file of the Strom app of this version (its HEAD's 2 VERS) say a citation left out was removed by the user? No version said: no. */
export function appSendsUncite(version: string | undefined, gate: string | undefined = APP_SENDS_UNCITE): boolean {
  const v = version?.trim();
  return !!gate && !!v && isAppVersion(v) && compareVersions(v, gate) >= 0;
}

/** Does the Strom app's JSON of this data version carry the main citation of a fact (citationMain)? None said: no. */
export function appDataMainCitation(dataVersion: number | undefined, gate: number | undefined = APP_DATA_MAIN_CITATION): boolean {
  return gate !== undefined && typeof dataVersion === "number" && dataVersion >= gate;
}

/** Does the Strom app of this version read a source's location field by field (_STROM_FOLIO, _STROM_IMAGE, _STROM_LOCATOR)? */
export function appReadsSourceFields(settings: Settings, version?: string, gate: string | undefined = APP_READS_SOURCE_FIELDS, beta: string | undefined = APP_READS_SOURCE_FIELDS_BETA): boolean {
  return newTagsFor(settings, version, gate, beta);
}

/**
 * A gate of new tags an older app would count as unsupported: an app of unknown version (strom app from a terminal, an
 * app that says none) gets nothing, in production and in another copy of the app alike — today's file; another copy of
 * the app (its beta, its development) of a known version from the beta gate (none set: at once), production from the gate.
 */
function newTagsFor(settings: Settings, version: string | undefined, gate: string | undefined, beta: string | undefined): boolean {
  const v = version?.trim();
  if (!v || !isAppVersion(v)) return false;
  if (anotherCopy(settings)) return !beta || compareVersions(v, beta) >= 0;
  return !!gate && compareVersions(v, gate) >= 0;
}

/** The address that opens the Strom app to send the user's edited tree to the bridge. */
export function sendAppUrl(bridge: string, settings: Settings): string {
  return `${stromAppUrl(settings)}?send=${encodeURIComponent(bridge)}`;
}

/** The address that opens the Strom app to hand one of its trees to a new research (strom-research://new). */
export function adoptAppUrl(bridge: string, settings: Settings): string {
  return `${stromAppUrl(settings)}?adopt=${encodeURIComponent(bridge)}`;
}

/** The address that opens the Strom app following a research through its bridge — said, never failing: none where strom.app.url says no address of the app. */
export function liveAppUrlShown(bridge: string, settings: Settings): string | undefined {
  return appUrlSetting(settings).invalid ? undefined : liveAppUrl(bridge, settings);
}

/** The address that opens the Strom app following a research through its bridge. */
export function liveAppUrl(bridge: string, settings: Settings): string {
  return `${stromAppUrl(settings)}?live=${encodeURIComponent(bridge)}`;
}

/** The address that opens a research's GEDCOM (served on this computer) in the Strom app. */
export function importAppUrl(file: string, settings: Settings): string {
  return `${stromAppUrl(settings)}?import-url=${encodeURIComponent(file)}`;
}

/** The page for people starting research with an AI agent: what an agent is, which one, how to install it. */
export const RESEARCH_URL = "https://stromapp.info/research/";
/** The same page of the beta channel. */
export const BETA_RESEARCH_URL = "https://beta.stromapp.info/research/";
/** The first strom that opens a task handed over (spec 201): the app says it of the file that goes out. */
export const HANDOVER_SINCE = "1.47.0";

/** That page in the user's language (it speaks en, cs, de, pl), at a section: "agents". */
export function researchUrl(lang: string, section?: string): string {
  return `${RESEARCH_URL}${["cs", "de", "pl"].includes(lang) ? `?lang=${lang}` : ""}${section ? `#${section}` : ""}`;
}

export interface InstalledApp {
  /** What to open to start it (an .app, a shortcut, a .desktop entry). */
  path: string;
  /** Where it was found, for the user: "Chrome app", "Safari web app", … */
  kind: string;
  /** Installed from a Chromium browser: that browser, and the app's id there (and its profile, when the shortcut says it). */
  browser?: string;
  appId?: string;
  profile?: string;
}

/** A Chromium web app's id: 32 letters a–p. */
const APP_ID = /--app-id=([a-p]{32})/;
const PROFILE = /--profile-directory=(?:"([^"]+)"|(\S+))/;
/** The browser a folder of web apps belongs to. */
const BROWSER_OF: Record<string, string> = { Chrome: "Google Chrome", Edge: "Microsoft Edge", "Brave Browser": "Brave", Chromium: "Chromium", Vivaldi: "Vivaldi" };

function read(file: string, encoding: BufferEncoding = "utf8"): string {
  try {
    return fs.readFileSync(file, encoding);
  } catch {
    return "";
  }
}

/** The id and profile a shortcut starts the app with (a .lnk keeps its arguments in UTF-16, a .desktop entry in its Exec line). */
function launchOf(text: string): { appId?: string; profile?: string } {
  // the arguments first; else the icon Chrome keeps for it on Windows (User Data\<profile>\Web Applications\_crx_<id>\…)
  const id = APP_ID.exec(text)?.[1] ?? ICON_ID.exec(text)?.[1];
  const p = PROFILE.exec(text) ?? ICON_PROFILE.exec(text);
  return { ...(id ? { appId: id } : {}), ...(p ? { profile: p[1] ?? p[2] } : {}) };
}

const ICON_ID = /Web Applications[\\/]_crx_([a-p]{32})/;
const ICON_PROFILE = /User Data[\\/]([^\\/]+)[\\/]Web Applications/;

/**
 * What a Windows shortcut (.lnk, MS-SHLLINK) says: the program it starts, its arguments and its icon — read by its
 * structure (the strings lie wherever the parts before them end, at an odd byte as often as not: a file read as
 * UTF-16 from its start garbles them then), and the text at both alignments besides, for a shortcut read wrong.
 */
export function lnkText(buf: Buffer): string {
  const said: string[] = [];
  try {
    if (buf.length >= 76 && buf.readUInt32LE(0) === 0x4c) {
      const flags = buf.readUInt32LE(20);
      const unicode = (flags & 0x80) !== 0;
      let at = 76;
      if (flags & 0x01) at += 2 + buf.readUInt16LE(at);
      if (flags & 0x02) {
        const size = buf.readUInt32LE(at);
        const header = buf.readUInt32LE(at + 4);
        const local = buf.readUInt32LE(at + 16);
        const localW = header >= 0x24 ? buf.readUInt32LE(at + 28) : 0;
        if (localW) said.push(cString(buf, at + localW, true));
        else if (local) said.push(cString(buf, at + local, false));
        at += size;
      }
      // NAME, RELATIVE_PATH, WORKING_DIR, ARGUMENTS, ICON_LOCATION — each when its flag is set
      for (const bit of [0x04, 0x08, 0x10, 0x20, 0x40]) {
        if (!(flags & bit)) continue;
        const n = buf.readUInt16LE(at);
        const len = unicode ? n * 2 : n;
        said.push(buf.subarray(at + 2, at + 2 + len).toString(unicode ? "utf16le" : "latin1"));
        at += 2 + len;
      }
    }
  } catch {
    // cut short: what the text says below
  }
  return [...said, buf.toString("utf16le"), buf.subarray(1).toString("utf16le"), buf.toString("latin1")].join("\n");
}

function cString(buf: Buffer, at: number, wide: boolean): string {
  if (!wide) {
    const end = buf.indexOf(0, at);
    return buf.subarray(at, end < 0 ? undefined : end).toString("latin1");
  }
  let end = at;
  while (end + 1 < buf.length && (buf[end] !== 0 || buf[end + 1] !== 0)) end += 2;
  return buf.subarray(at, end).toString("utf16le");
}

/** The browser a shortcut starts (its program, or its icon in the browser's folder): chrome_proxy.exe, msedge_proxy.exe… */
function browserOfLnk(text: string): string | undefined {
  const t = text.toLowerCase();
  if (/microsoft[\\/]edge|msedge/.test(t)) return "Microsoft Edge";
  if (/bravesoftware|brave(_proxy)?\.exe/.test(t)) return "Brave";
  if (/vivaldi/.test(t)) return "Vivaldi";
  if (/[\\/]chromium[\\/]/.test(t)) return "Chromium";
  if (/google[\\/]chrome|chrome(_proxy)?\.exe/.test(t)) return "Google Chrome";
  return undefined;
}

function readBuf(file: string): Buffer {
  try {
    return fs.readFileSync(file);
  } catch {
    return Buffer.alloc(0);
  }
}

/** "Strom", "Strom - Family Tree" — not this tool ("Strom Research"). */
export function isStromName(name: string): boolean {
  const n = foldText(name).trim();
  // (Windows: a shortcut of another profile's copy may carry the profile's name in brackets — "Strom (Work)")
  return /^strom(\s*[-–:|]\s*.*)?(\s*\(.*\))?$/u.test(n) && !/research|vyzkum/u.test(n);
}

function entries(dir: string): string[] {
  try {
    return fs.readdirSync(dir);
  } catch {
    return [];
  }
}

function originOf(url: string): string {
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}

/**
 * The Strom app installed from a browser, if there is one — the copy at `url`
 * (default: stromapp.info; its beta installed beside it is another app). A
 * shortcut that says its address (macOS: the app's Info.plist; Linux: --app=)
 * is matched by it; one that does not (Windows, Safari) is taken by its name,
 * and only for stromapp.info itself. `prefer`: the browser whose app is
 * taken first when it was installed from several.
 */
export function installedStromApp(env: Env, platform: NodeJS.Platform = process.platform, url: string = STROM_APP_URL, prefer?: string): InstalledApp | undefined {
  const all = installedStromApps(env, platform, url);
  // the one installed from that browser (its own window), else the first that says the app's id, else the first
  return (prefer ? all.find((a) => a.appId && a.browser === prefer) : undefined) ?? all.find((a) => a.appId) ?? all[0];
}

/** Every copy of the Strom app at `url` installed here (installedStromApp), in the order strom looks for them. */
export function installedStromApps(env: Env, platform: NodeJS.Platform = process.platform, url: string = STROM_APP_URL): InstalledApp[] {
  const home = userHome(env);
  const found: InstalledApp[] = [];
  const want = originOf(url);
  const byName = want === originOf(STROM_APP_URL);
  /** Is it that copy: its address when the shortcut gives one, else its name. */
  const isIt = (name: string, address: string | undefined): boolean => (address ? originOf(address) === want : byName && isStromName(name));
  if (platform === "darwin") {
    const apps = path.join(home, "Applications");
    const browsers: [string, string][] = [
      ["Chrome Apps.localized", "Chrome app"],
      ["Chrome Apps", "Chrome app"],
      ["Edge Apps.localized", "Edge app"],
      ["Brave Browser Apps.localized", "Brave app"],
      ["Chromium Apps.localized", "Chromium app"],
      ["Vivaldi Apps.localized", "Vivaldi app"],
    ];
    for (const [dir, kind] of browsers)
      for (const f of entries(path.join(apps, dir))) {
        if (!f.endsWith(".app")) continue;
        const at = path.join(apps, dir, f);
        const plist = read(path.join(at, "Contents", "Info.plist"));
        const address = /<key>CrAppModeShortcutURL<\/key>\s*<string>([^<]+)<\/string>/.exec(plist)?.[1];
        if (!isIt(f.slice(0, -4), address)) continue;
        const id = /<key>CrAppModeShortcutID<\/key>\s*<string>([a-p]{32})<\/string>/.exec(plist)?.[1];
        const browser = BROWSER_OF[dir.replace(/ Apps(\.localized)?$/, "")];
        found.push({ path: at, kind, ...(id && browser ? { browser, appId: id } : {}) });
      }
    // Safari: File → Add to Dock puts the web app straight into ~/Applications.
    if (byName) for (const f of entries(apps)) if (f.endsWith(".app") && isStromName(f.slice(0, -4))) found.push({ path: path.join(apps, f), kind: "Safari web app" });
    return found;
  }
  if (platform === "win32") {
    if (!byName) return found;
    // The Start menu (Chrome: its folder Chrome Apps; Edge and others: the Programs folder itself), then the desktop
    // (a shortcut the person kept there only). The first that says the app's id wins; else the first by its name.
    const programs = path.join(env.APPDATA ?? path.join(home, "AppData", "Roaming"), "Microsoft", "Windows", "Start Menu", "Programs");
    const places: [string, string | undefined][] = [
      [path.join(programs, "Chrome Apps"), "Google Chrome"],
      [path.join(programs, "Edge Apps"), "Microsoft Edge"],
      [programs, undefined],
      ...[...new Set([desktopDir(env, "win32"), path.join(home, "Desktop")])].map((d): [string, undefined] => [d, undefined]),
    ];
    for (const [d, folderBrowser] of places)
      for (const f of entries(d)) {
        if (!f.toLowerCase().endsWith(".lnk") || !isStromName(f.slice(0, -4))) continue;
        const at = path.join(d, f);
        const text = lnkText(readBuf(at));
        const launch = launchOf(text);
        const browser = browserOfLnk(text) ?? folderBrowser ?? (d === programs ? "Google Chrome" : undefined);
        const short = Object.entries(BROWSER_OF).find(([, b]) => b === browser)?.[0]?.replace(/ Browser$/, "");
        found.push({ path: at, kind: short ? `${short} App` : "app", ...(launch.appId && browser ? { browser, ...launch } : {}) });
      }
    return found;
  }
  const dir = path.join(env.XDG_DATA_HOME ?? path.join(home, ".local", "share"), "applications");
  for (const f of entries(dir)) {
    if (!f.endsWith(".desktop")) continue;
    let text = "";
    try {
      text = fs.readFileSync(path.join(dir, f), "utf8");
    } catch {
      continue;
    }
    const name = /^Name=(.*)$/m.exec(text)?.[1];
    const exec = /^Exec=(.*)$/m.exec(text)?.[1] ?? "";
    if (name && /--app-id=|--app=/.test(text) && isIt(name, /--app=(?:"([^"]+)"|(\S+))/.exec(exec)?.slice(1).find(Boolean))) {
      const browser = /edge/.test(exec) ? "Microsoft Edge" : /brave/.test(exec) ? "Brave" : /vivaldi/.test(exec) ? "Vivaldi" : /chromium/.test(exec) ? "Chromium" : /chrome/.test(exec) ? "Google Chrome" : undefined;
      const launch = launchOf(exec);
      found.push({ path: path.join(dir, f), kind: "browser app", ...(launch.appId && browser ? { browser, ...launch } : {}) });
    }
  }
  return found;
}

export type StromAppState = "yes" | "no" | "seen" | "unknown";

/** What strom knows of the Strom app: the user's word first, then what it noticed. */
export function stromAppState(settings: Settings): StromAppState {
  const said = settings.config.stromApp;
  if (said === "yes" || said === "no") return said;
  return settings.config.stromAppSeen ? "seen" : "unknown";
}

/**
 * Notice the Strom app and remember it (quietly, in the user config). `look`
 * also checks the apps installed from browsers — a few folder listings, done
 * where it is cheap to do (setup, the menu), not on every command.
 */
export function noticeStromApp(settings: Settings, env: Env, opts: { look?: boolean } = {}): InstalledApp | undefined {
  if (settings.config.stromApp === "no") return undefined;
  const at = new Date().toISOString();
  if (env.STROM_APP) {
    const version = env.STROM_APP_VERSION;
    const seen = settings.config.stromAppSeen;
    if (!seen || seen.via !== "started strom" || seen.version !== version) {
      settings.config.stromAppSeen = { via: "started strom", at, ...(version ? { version } : {}) };
      settings.save();
    }
  }
  if (!opts.look) return undefined;
  // only a look: an invalid strom.app.url (strom app refuses it) looks for the default copy
  const app = installedStromApp(env, process.platform, appUrlSetting(settings).url);
  if (app && !settings.config.stromAppSeen) {
    settings.config.stromAppSeen = { via: app.kind, at };
    settings.save();
  }
  return app;
}

/**
 * The first Strom app that shows the story of a house (spec 145 T4; the app's ZADANI_VYZKUM_145-domy.md, "T4 vyprávění o
 * domě"): a story of a house waiting for the person in the bridge's waiting (kind story with house: its key, no person) —
 * an older app takes a story's item for a person's. 3.33.0, set when that app was out (strom:je-venku-brany); the house's
 * story in GET /houses/<ref>, POST /houses/story and feature house.story are there for every app (an older one ignores
 * them). Beta and development copies from APP_SHOWS_HOUSE_STORY_BETA (the app's 3.33.0-beta.5 shows it; undefined: today's).
 */
export const APP_SHOWS_HOUSE_STORY: string | undefined = "3.33.0";
export const APP_SHOWS_HOUSE_STORY_BETA: string | undefined = "3.33.0-beta.5";

/**
 * The first Strom app that keeps a person's order of marriages by hand (spec 152; the app's ZADANI_DEV_poradi-manzelstvi.md
 * §0, §5): it reads and writes `1 _STROM_FAMS_ORDER MANUAL` under INDI (its JSON's marriageOrderManual, data version
 * APP_DATA_FAMS_ORDER) and writes FAMS in the person's order. The FAMS in the person's order go to every app (an older
 * one keeps its own order); the mark too, to an app of unknown version (an older one skips the line: it has no order
 * by hand to lose). A file without the mark is the user's "by the dates" only of an app from it — an older one
 * never says it. 3.33.0, set when that app was out (strom:je-venku-brany); beta and development copies from
 * APP_KNOWS_FAMS_ORDER_BETA.
 */
export const APP_KNOWS_FAMS_ORDER: string | undefined = "3.33.0";
export const APP_KNOWS_FAMS_ORDER_BETA: string | undefined = "3.33.0-beta.8";
/** The app's JSON data version with marriageOrderManual (spec 152: its STROM_DATA_VERSION 28). */
export const APP_DATA_FAMS_ORDER = 28;

/**
 * Does the Strom app of this version keep a person's order of marriages by hand (spec 152)? `unknown`: what an app of no
 * version, or one not of the app's, is taken for (writing the mark: yes, nothing lost; reading its absence: no).
 */
export function appKnowsFamsOrder(settings: Settings, version: string | undefined, unknown: boolean, gate: string | undefined = APP_KNOWS_FAMS_ORDER, beta: string | undefined = APP_KNOWS_FAMS_ORDER_BETA): boolean {
  const v = version?.trim();
  if (!v || !isAppVersion(v)) return unknown;
  if (anotherCopy(settings)) return !beta || compareVersions(v, beta) >= 0;
  return !!gate && compareVersions(v, gate) >= 0;
}

/**
 * The first Strom app that reads its houses back from a GEDCOM file (spec 030 U4b; spec 170 K1.1): `0 @Hn@ _HOUSE` with
 * PLAC, _NUM (+ DATE), NAME, _SAME, _STROM_KEY — the person's name of a house and the houses joined, given back by
 * the research (core/housesync.ts writeHouses). Its 3.33.0 (beta 3.33.0-beta.3: the commit "Houses (030 U4b)"); an app
 * of unknown version gets them (nothing lost: an older one leaves a record it does not know).
 */
export const APP_READS_HOUSES: string | undefined = "3.33.0";
export const APP_READS_HOUSES_BETA: string | undefined = "3.33.0-beta.3";

/**
 * The first Strom app that reads the lines spec 170 adds to its `_HOUSE` (the app's ZADANI_VYZKUM_dum-house.md):
 * _NOTSAME <key>, _LOC (LATI, LONG, _HOW manual|confirmed), _HIDE_LOC Y, _REVEAL <id>. Its 3.37.0 (beta 3.37.0-beta.2); the
 * research reads them from any app. Beta and development copies from APP_READS_HOUSE_MORE_BETA.
 */
export const APP_READS_HOUSE_MORE: string | undefined = "3.37.0";
export const APP_READS_HOUSE_MORE_BETA: string | undefined = "3.37.0-beta.2";

/**
 * The first Strom app that reads back what only it keeps of its tree (spec 168 U3, the app's
 * ZADANI_VYZKUM_strom-na-zarizeni.md): its lists of people (`_STROM_LIST`), saved views of the table (`_STROM_VIEW`) and
 * the crop of a portrait (`_STROM_CROP`), with the header's `_STROM_LISTS`/`_STROM_VIEWS`/`_STROM_CROPS`
 * (core/apprecords.ts). Its 3.37.0 (beta 3.37.0-beta.5, spec 168 U5); the research takes them from any app (the
 * bridge's feature `app.records`). Beta and development copies from APP_READS_APP_RECORDS_BETA. An app of unknown version: not (it would keep its own for nothing said).
 */
export const APP_READS_APP_RECORDS: string | undefined = "3.37.0";
export const APP_READS_APP_RECORDS_BETA: string | undefined = "3.37.0-beta.5";

/** Does the Strom app of this version read its lists, views of the table and portraits' crops back from a GEDCOM file? */
export function appReadsAppRecords(settings: Settings, version: string | undefined, gate: string | undefined = APP_READS_APP_RECORDS, beta: string | undefined = APP_READS_APP_RECORDS_BETA): boolean {
  return appFrom(settings, version, false, gate, beta);
}

/**
 * The first Strom app that decides the conflicts of a child's parents (FAMC) and of a person removed on one side
 * (PERSON) itself (spec 174 U3, the app's ZADANI_VYZKUM_rozhodnuti-v-aplikaci.md): the Strom GEDCOM gives such a
 * conflict `_STROM_TAKE` with its sides, the child (`_STROM_CHILD`), each side's family and parents (`_STROM_FAM`,
 * `_STROM_PARENT`), a person's side its effect (`_STROM_EFFECT keep|remove`) and the send that removed them
 * (`_STROM_SENT`); /status `waiting` carries `take`, `fact`, `person` (and `sides`) on such a conflict. Its 3.37.0 (beta
 * 3.37.0-beta.6). Beta and development copies from APP_DECIDES_HERE_BETA. An app of unknown version: not (it would be offered a choice it cannot send).
 */
export const APP_DECIDES_HERE: string | undefined = "3.37.0";
export const APP_DECIDES_HERE_BETA: string | undefined = "3.37.0-beta.6";

/** Does the Strom app of this version decide the conflicts of a child's parents and of a person removed itself? */
export function appDecidesHere(settings: Settings, version: string | undefined, gate: string | undefined = APP_DECIDES_HERE, beta: string | undefined = APP_DECIDES_HERE_BETA): boolean {
  return appFrom(settings, version, false, gate, beta);
}

/**
 * The first Strom app that decides a conflict between sources itself (spec 177, the app's
 * ZADANI_VYZKUM_rozpor-pramenu.md): the Strom GEDCOM gives each decided conflict, under its DECI, the person's reason
 * (`_STROM_WHY`, without "(the user's decision)"), who decided it (`_BY` terminal | app | device | agent — never agent
 * in an archive) with the device's name (`_STROM_DEVICE`) and the day (`_AT`); /status `waiting` carries an open
 * conflict between sources where the terminal has it (an archive, a research waiting for its agent) with `claims`,
 * `fact`, `person`. Its 3.37.0 (beta 3.37.0-beta.8). Beta and development copies from APP_DECIDES_CLAIMS_BETA. An app of unknown version: not (it would be offered a choice it cannot send).
 */
export const APP_DECIDES_CLAIMS: string | undefined = "3.37.0";
export const APP_DECIDES_CLAIMS_BETA: string | undefined = "3.37.0-beta.8";

/** Does the Strom app of this version decide a conflict between sources itself (a claim, or its own words, with a reason)? */
export function appDecidesClaims(settings: Settings, version: string | undefined, gate: string | undefined = APP_DECIDES_CLAIMS, beta: string | undefined = APP_DECIDES_CLAIMS_BETA): boolean {
  return appFrom(settings, version, false, gate, beta);
}

/** Does the Strom app of this version read its houses (`_HOUSE`) back from a GEDCOM file? `unknown`: an app of no version. */
export function appReadsHouses(settings: Settings, version: string | undefined, unknown: boolean, gate: string | undefined = APP_READS_HOUSES, beta: string | undefined = APP_READS_HOUSES_BETA): boolean {
  return appFrom(settings, version, unknown, gate, beta);
}

/**
 * The app of this version from a gate (and its beta for a beta or development copy); none set: no production app, every
 * other copy. No defaults: a gate not set yet stays shut (appKnowsFamsOrder would take its own for undefined).
 */
function appFrom(settings: Settings, version: string | undefined, unknown: boolean, gate: string | undefined, beta: string | undefined): boolean {
  const v = version?.trim();
  if (!v || !isAppVersion(v)) return unknown;
  if (anotherCopy(settings)) return !beta || compareVersions(v, beta) >= 0;
  return !!gate && compareVersions(v, gate) >= 0;
}

/** Does the Strom app of this version read the lines of spec 170 in its `_HOUSE` (_NOTSAME, _LOC, _HIDE_LOC, _REVEAL)? */
export function appReadsHouseMore(settings: Settings, version: string | undefined, gate: string | undefined = APP_READS_HOUSE_MORE, beta: string | undefined = APP_READS_HOUSE_MORE_BETA): boolean {
  return appFrom(settings, version, false, gate, beta);
}

/** Does the Strom app of this version show a house's story waiting for the person (the bridge's waiting, kind story with house)? */
export function appShowsHouseStory(settings: Settings, version?: string, gate: string | undefined = APP_SHOWS_HOUSE_STORY, beta: string | undefined = APP_SHOWS_HOUSE_STORY_BETA): boolean {
  const v = version?.trim();
  if (anotherCopy(settings)) return !beta || !v || !isAppVersion(v) || compareVersions(v, beta) >= 0;
  if (!gate) return false;
  if (!v) return false;
  return isAppVersion(v) && compareVersions(v, gate) >= 0;
}

/**
 * The Strom app reads the kinds of a house's pictures (spec 145 T15, the app's ZADANI_VYZKUM_145-domy.md, its
 * 3.39.0-beta.2): look.images[].kind (photo | map) and private, summary.picture's kind and private. An app before: no
 * picture for private use at all (nor its material), a view from the map in look.images only — never its
 * summary.picture. The app 3.39.0; beta and development copies from APP_SHOWS_PICTURE_KIND_BETA. An app of unknown version: not (it would show a picture for private use as any other).
 */
export const APP_SHOWS_PICTURE_KIND: string | undefined = "3.39.0";
export const APP_SHOWS_PICTURE_KIND_BETA: string | undefined = "3.39.0-beta.2";

/** Does the Strom app of this version read the kinds of a house's pictures (map, private)? */
export function appShowsPictureKind(settings: Settings, version: string | undefined, gate: string | undefined = APP_SHOWS_PICTURE_KIND, beta: string | undefined = APP_SHOWS_PICTURE_KIND_BETA): boolean {
  return appFrom(settings, version, false, gate, beta);
}

/**
 * The first Strom app that shows the tasks to look at again after a change of the tree itself (spec 194 V2, V7, the
 * app's ZADANI_VYZKUM_prehodnoceni-ukolu.md: its group in What waits, /status.review, GET /review): an older one gets one
 * item of What waits instead (kind other, W-review: how many and the terminal's command), so they never vanish unsaid
 * (Q7). The app 3.39.0; beta and development copies from APP_READS_REVIEW_BETA. An app of unknown
 * version: not (the item says them; an app that shows them loses nothing but the item twice).
 */
export const APP_READS_REVIEW: string | undefined = "3.39.0";
export const APP_READS_REVIEW_BETA: string | undefined = undefined;

/** Does the Strom app of this version show the tasks to look at again itself (no item W-review needed)? */
export function appReadsReview(settings: Settings, version: string | undefined, gate: string | undefined = APP_READS_REVIEW, beta: string | undefined = APP_READS_REVIEW_BETA): boolean {
  return appFrom(settings, version, false, gate, beta);
}

/**
 * The Strom app shows the move of a child after a hypothesis's decision (spec 194 K5.1, the app's
 * ZADANI_VYZKUM_prehodnoceni-ukolu.md V6–V7): the item of What waits kind "move" with its "Move" / "Leave". An app
 * before: the same offer as an item "other" with its sentence and the terminal's command. The app 3.39.0; beta and
 * development copies from APP_SHOWS_MOVE_BETA. An app of unknown version: not.
 */
export const APP_SHOWS_MOVE: string | undefined = "3.39.0";
export const APP_SHOWS_MOVE_BETA: string | undefined = undefined;

/** Does the Strom app of this version show the move of a child after a decision (What waits, kind move)? */
export function appShowsMove(settings: Settings, version: string | undefined, gate: string | undefined = APP_SHOWS_MOVE, beta: string | undefined = APP_SHOWS_MOVE_BETA): boolean {
  return appFrom(settings, version, false, gate, beta);
}

/**
 * The Strom app shows many people missing from its file at once as one question (the app's
 * ZADANI_VYZKUM_neuplny-soubor.md: What waits, kind "missing", W-N-I…; `missing` in the answer to POST /sync and in
 * /status sends): a send of it asks so. A send of an app before asks about each of them, as ever; a question that waits
 * already is an item "other" there, with its sentence and the terminal's command. The app 3.42.0; beta and development
 * copies from APP_ASKS_MISSING_BETA. An app of unknown version: not.
 */
export const APP_ASKS_MISSING: string | undefined = "3.42.0";
export const APP_ASKS_MISSING_BETA: string | undefined = "3.42.0-beta.2";

/**
 * The Strom app leads from a task that waits off the lines to its branch ("Show the branch", spec 050): it looks for it
 * in /status offLine.branches, so a branch whose tasks only wait for the person is listed there too. An app before counts
 * the branches it gets and leads to none: it gets those with an open task or a choice, as ever. The app 3.42.0; beta and
 * development copies from APP_LEADS_TO_BRANCH_BETA. An app of unknown version: not.
 */
export const APP_LEADS_TO_BRANCH: string | undefined = "3.42.0";
export const APP_LEADS_TO_BRANCH_BETA: string | undefined = "3.42.0-beta.2";

/**
 * The Strom app shows what a result of a task handed over left to decide (spec 201 V3): What waits, kinds `same`
 * (whether two people are one, over its hypothesis) and `result-left`. An app before: the hypothesis as any other, the
 * rest an item "other" with its sentence and the terminal's command. The same app reads whom a fact, a source and a
 * search came from (`_STROM_FROM` in /tree.ged, core/handedfrom.ts); one before gets none. The app 3.42.0; beta and development copies from
 * APP_SHOWS_HANDOVER_BETA. An app of unknown version: not.
 */
export const APP_SHOWS_HANDOVER: string | undefined = "3.42.0";
export const APP_SHOWS_HANDOVER_BETA: string | undefined = "3.42.0-beta.10";

/** Does the Strom app of this version show what a result left to decide (What waits, kinds same and result-left)? */
export function appShowsHandover(settings: Settings, version: string | undefined, gate: string | undefined = APP_SHOWS_HANDOVER, beta: string | undefined = APP_SHOWS_HANDOVER_BETA): boolean {
  return appFrom(settings, version, false, gate, beta);
}

/** Does the Strom app of this version lead from a task that waits to its branch off the lines? */
export function appLeadsToBranch(settings: Settings, version: string | undefined, gate: string | undefined = APP_LEADS_TO_BRANCH, beta: string | undefined = APP_LEADS_TO_BRANCH_BETA): boolean {
  return appFrom(settings, version, false, gate, beta);
}

/** Does the Strom app of this version show many people missing at once as one question (What waits, kind missing)? */
export function appAsksMissing(settings: Settings, version: string | undefined, gate: string | undefined = APP_ASKS_MISSING, beta: string | undefined = APP_ASKS_MISSING_BETA): boolean {
  return appFrom(settings, version, false, gate, beta);
}
