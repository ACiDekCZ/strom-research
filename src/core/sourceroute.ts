// How a source of a house's history is gone through (spec 211 K3.3, K4.4): by the site it is at — the same way its archive
// has in the archives view, by its terms, the person's setting and consent —, never by a word written at the source. By
// hand for good is only what has no site (a reading room, a book), the street panorama, and a source of the person's own
// they chose to go through themselves. Reckoned each time, never written.

import fs from "node:fs";
import path from "node:path";
import { addressRoutes, type AddressRoute, type HandWhy, type ViewRoute } from "./archivesview.ts";
import { configFile, Settings } from "./config.ts";
import { archivesFile } from "./terms.ts";
import { plainAddress } from "./regionsourcesview.ts";
import type { SignCovers } from "./signed.ts";
import type { Tree } from "./tree.ts";

export interface SourceWay {
  route: ViewRoute;
  /** Only with by hand: the person's consent stopped or ended there. */
  sign?: "paused" | "lapsed";
  /** Only by hand and closed: why. */
  why?: HandWhy | "source" | "place" | "panorama";
  /** Only signed: what the consent covers, the words and order of its archive (images alone: the source is by hand). */
  covers?: SignCovers[];
  /** The archive of its site, by its key in GET archives. */
  archive?: string;
}

/** What of a source says how it is gone through. */
export interface Sourced {
  by: "agent" | "hand" | "strom";
  where?: string;
  /** The site that decides, where the words of `where` are no plain address. */
  url?: string;
  /** Not to be gone through but by a person, whatever the site: the street panorama. */
  hand?: "panorama";
  /** The person's own source they go through themselves: before any setting of its site. */
  own?: true;
}

export interface Way extends SourceWay {
  /** The agent goes through it itself. */
  agent: boolean;
  /** Since when, where the person opened its site after it was by hand. */
  since?: string;
}

/** A source at an archive nobody decided about yet (the setting "ask"): neither open to the agent nor by hand. */
export const WAITS_DECISION = "waits for the person's decision at its archive";

/** How a source is gone through, as the start of its line in a list the agent reads. */
export const wayLead = (by: "agent" | "hand" | "strom", way: Pick<Way, "route"> | undefined): string =>
  by === "hand" ? "by hand: " : by === "strom" ? "asked by strom: " : way?.route === "ask" ? `${WAITS_DECISION}: ` : way?.route === "browser" || way?.route === "signed" ? "through your browser: " : "";

type Env = Tree["env"];
const kept = new WeakMap<object, { stamp: string; of: (url: string) => AddressRoute | undefined }>();

const changed = (file: string): string => {
  try {
    const s = fs.statSync(file);
    return `${s.mtimeMs}:${s.size}`;
  } catch {
    return "";
  }
};

/** The ways of the addresses of a research, looked at once for a state of it and of the person's settings; none: a reader of records alone. */
function routesOf(tree: object | undefined): ((url: string) => AddressRoute | undefined) | undefined {
  const env = (tree as Partial<Tree> | undefined)?.env as Env | undefined;
  if (!env) return undefined;
  const t = tree as Tree;
  const shared = new Settings(env, {}).shared()?.value;
  // (the last: what each site answered — a refusal, a pause)
  const stamp = [t.version, changed(archivesFile(env)), changed(configFile(env)), env.STROM_ARCHIVES_FILE ? changed(env.STROM_ARCHIVES_FILE) : "", shared ? changed(path.join(shared, "net")) : ""].join("|");
  const had = kept.get(t);
  if (had?.stamp === stamp) return had.of;
  const of = addressRoutes({ env, tree: t, ...(shared ? { shared } : {}) });
  kept.set(t, { stamp, of });
  return of;
}

/** How a source is gone through. */
export function sourceWay(tree: object | undefined, x: Sourced): Way {
  if (x.hand) return { route: "manual", why: x.hand, agent: false };
  // a place with no site: what is by hand and has an address of its own is by its site (`url`), its words alone are none
  const url = x.url ?? (x.by === "hand" && !x.own ? undefined : plainAddress(x.where));
  const at = url ? routesOf(tree)?.(url) : undefined;
  if (x.own) return { route: "manual", why: url ? "source" : "place", ...(at?.archive ? { archive: at.archive } : {}), agent: false };
  if (at) return at;
  return x.by === "hand" && !url ? { route: "manual", why: "place", agent: false } : { route: "direct", agent: true };
}

/** The way as the app is told it: without what is strom's own. */
export const waySaid = ({ route, sign, why, covers, archive }: Way): SourceWay => ({ route, ...(sign ? { sign } : {}), ...(why ? { why } : {}), ...(covers ? { covers } : {}), ...(archive ? { archive } : {}) });
