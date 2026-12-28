// What the tests of the archives in the Strom app share (test/cli/archives-app*.test.ts): a list of made-up archives, a
// research with a book and a task at one of them, its bridge, and the app's requests to it.

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import type { World } from "./helpers.ts";

export const app = { Origin: "https://beta.stromapp.info" };
/** A page's fetch in a browser says so (Sec-Fetch-Mode: cors): the Strom app on this computer. */
export const browser = { "Sec-Fetch-Mode": "cors", "Sec-Fetch-Site": "cross-site" };
export const device = { ...browser, "X-Strom-Device": "dv_0123456789abcdef" };

export function request(method: string, url: string, body?: unknown, headers: Record<string, string> = browser): Promise<{ status: number; body: any; text: string; headers: http.IncomingHttpHeaders }> {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : Buffer.from(JSON.stringify(body));
    const req = http.request(url, { agent: false, method, headers: { ...app, ...headers, ...(data ? { "Content-Type": "application/json", "Content-Length": String(data.length) } : {}) } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, body: JSON.parse(text), text, headers: res.headers }));
    });
    req.on("error", reject);
    req.end(data);
  });
}

export const quote = "Snímky slouží ke studiu.";
export const said = { quote, terms: "https://www.lhotka.example/podminky", checked: "2026-11-04" };
export const LIST = [
  { host: "www.lhotka.example", name: "Archiv Lhotka", archive: "lhotka", level: "restricted", ...said },
  { host: "snimky.lhotka.example", name: "Archiv Lhotka (snímky)", archive: "lhotka", level: "restricted", ...said },
  { host: "vesela.example", name: "Archiv Veselá Lhota", level: "restricted", browserOnly: true, ...said },
  { host: "rucni.example", name: "Archiv Ruční Lhota", level: "manual", refuses: { all: true }, ...said, quote: "Stahování programem jen s písemným souhlasem archivu." },
  { host: "zavrena.example", name: "Archiv Zavřená Lhota", level: "forbidden", ...said },
];

/** Lhotákovi with a stand-in Claude Code, its browser connected, a book at the archive Lhotka and its task. */
export async function archivesWorld(w: World, clockEnv: Record<string, string>, o: { archive?: boolean; browser?: false; before?: (w: World) => Promise<void> } = {}): Promise<{ w: World; url: string }> {
  Object.assign(w.env, clockEnv, { STROM_LIVE_POLL_MS: "150", STROM_AGENT: "claude" });
  await w.withTree("Lhotákovi");
  await w.ok(["lang", "cs"]);
  w.env.STROM_ARCHIVES_FILE = path.join(w.dir, "archives-list.json");
  fs.writeFileSync(w.env.STROM_ARCHIVES_FILE, JSON.stringify({ archives: LIST }));
  await w.ok(["recordset", "add", "Lhota N 1784–1820", "--kinds", "baptism", "--url", "https://www.lhotka.example/kniha/1"]);
  await w.ok(["task", "add", "Křest Jana Lhotáka", "--level", "link", "--where", "B1", "--why", "a", "--done-when", "b"]);
  const home = w.env.HOME ?? w.home;
  const profile = process.platform === "darwin" ? path.join(home, "Library", "Application Support", "Google", "Chrome") : path.join(home, ".config", "google-chrome");
  fs.mkdirSync(path.join(profile, "Default", "Extensions", ...(o.browser === false ? [] : ["fcoeoabgfenejglbffodgkkbkcdhcgfn"])), { recursive: true });
  await o.before?.(w);
  if (o.archive) await w.ok(["mode", "archive"], { tty: true, answers: ["a"] });
  await w.ok(["live", "start", "--json"]);
  return { w, url: (JSON.parse(fs.readFileSync(path.join(w.cwd, ".strom", "live.json"), "utf8")) as { url: string }).url };
}
export const item = (list: any, key: string) => list.items.find((i: { key: string }) => i.key === key);

/** The words of a signature for an archive, in each language: said nowhere but in its own window and at an archive signed already. A book's own signature (its call number) is another word. */
export const SIGN_WORDS = /signable|do=sign|archive-sign|archives (?:ask|revoke)|menu-sign|at own risk|own responsibility|podepsat|podpis(?:u|em|y)? (?:u |pro |archiv)|na vlastní odpovědnost|unterschreib|unterschrift|auf eigene Verantwortung|podpisać|podpisan|własną odpowiedzialność/iu;
