// The research of sync-deleted.helpers.ts (setUp, withWords, manyPeople) as the Strom app sends it after 59 people, the
// only trade, the only death and the parents of a child were deleted in it: given by the bridge, read by the app's own
// parser, deleted by the app's own data manager, written by its own exporter as a send to the bridge — kept as
// test/fixtures/app-deleted/<version>.ged, the research's ID and head as @TREE@ and @HEAD@. A send made of the
// research's own export has the notes where strom wrote them; the app keeps a marriage's at the couple (1222). Needs a
// checkout of the app at that version with its node_modules:
//
//   STROM_APP_REPO=<a checkout of v3.40.0> node test/fixtures/app-deleted/make.ts

import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { World } from "../../helpers.ts";
import { receiveTree } from "../../../src/core/sync.ts";
import { deletedMany, manyPeople, setUp, withWords } from "../../cli/sync-deleted.helpers.ts";

const repo = process.env.STROM_APP_REPO;
if (!repo) throw new Error("STROM_APP_REPO=<a checkout of the app>");
const version = JSON.parse(fs.readFileSync(path.join(repo, "package.json"), "utf8")).version as string;

const w = await setUp();
const test = path.join(repo, "src", "__tests__", "strom-research-deleted.test.ts");
try {
  await withWords(w);
  const live = async () => {
    const info = (await w.ok(["live", "start", "--json"])).json;
    try {
      // (each its own connection: the bridge may close one kept open)
      const get = (what: string) =>
        new Promise<string>((resolve, reject) => {
          const q = http.get(`${info.url}/${what}?app=${version}`, { agent: false, headers: { Origin: "https://stromapp.info" } }, (res) => {
            let text = "";
            res.setEncoding("utf8").on("data", (d) => (text += d)).on("end", () => (res.statusCode === 200 ? resolve(text) : reject(new Error(`${what}: ${res.statusCode} ${text}`))));
          });
          q.on("error", reject);
        });
      return { given: await get("tree.ged"), features: (JSON.parse(await get("status")) as { features: string[] }).features };
    } finally {
      await w.ok(["live", "stop"]);
    }
  };
  const first = (await live()).given.replace(/^(1 _STROM_HEAD .*\r?\n)/mu, "$11 _STROM_APP_TREE treeA\n1 _STROM_SENT s0\n").replace("1 SOUR STROM_RESEARCH", "1 SOUR STROM");
  const r = receiveTree(w.cwd, w.env, first.replace(/\n(?=0 TRLR)/u, `\n${manyPeople()}\n`), { plan: false });
  await w.ok(["sync", r.file, "--apply", "--json"], { env: { STROM_FOR_APP: "1" } });
  const people = deletedMany(w);
  if (people.length !== 59) throw new Error(`${people.length} people to delete`);
  const { given, features } = await live();
  const [tree, head] = ["TREE", "HEAD"].map((t) => new RegExp(`^1 _STROM_${t} (.+?)\\r?$`, "mu").exec(given)![1]!);
  const [input, output] = [path.join(w.dir, "given.ged"), path.join(w.dir, "back.ged")];
  fs.writeFileSync(input, given);
  fs.writeFileSync(
    test,
    `import fs from "node:fs";
import { it, vi } from "vitest";
import { DataManager } from "../data.js";
import { TreeManager } from "../tree-manager.js";
import { AuditLogManager } from "../audit-log.js";
import { UndoManager } from "../undo.js";
import { parseGedcom, convertToStrom } from "../ged-parser.js";
import { exportToGedcom } from "../ged-exporter.js";
import { researchGedcomTitles, researchMediaOut, researchSendsReadings, researchSendsSourceFields } from "../research-link.js";
import { researchCitationsOut } from "../citation-gates.js";
it("deletes and sends", () => {
  vi.spyOn(TreeManager, "saveTreeData").mockImplementation(() => {});
  vi.spyOn(AuditLogManager, "log").mockImplementation(() => {});
  const M = DataManager as any;
  Object.assign(M, { data: convertToStrom(parseGedcom(fs.readFileSync(${JSON.stringify(input)}, "utf8"))).data, currentTreeId: "treeA", viewMode: false, pendingBefore: null });
  UndoManager.setActiveTree("treeA" as any);
  const at = (refn: string) => { const p = Object.values(M.getData().persons).find((x: any) => x.refn === refn) as any; if (!p) throw new Error(refn); return p; };
  const done = (ok: unknown, what: string) => { if (!ok) throw new Error(what); };
  for (const id of ${JSON.stringify(people)}) done(M.deletePerson(at(id).id), id);
  done(M.removeLifeEvent(at("P0001").id, at("P0001").events.find((e: any) => e.type === "occupation").id), "trade");
  done(M.updatePerson(at("P0002").id, { deathDate: "", deathPlace: "", deathAge: "", deathCause: "" }), "death");
  for (const p of ["P0007", "P0008"]) done(M.removeParentChild(at(p).id, at("P0009").id), "parent " + p);
  const status = { features: ${JSON.stringify(features)} };
  fs.writeFileSync(${JSON.stringify(output)}, exportToGedcom(M.getData(), "Lhotákovi", { research: { id: ${JSON.stringify(tree)}, head: ${JSON.stringify(head)}, appTree: "treeA", sent: "s1" } as any, titles: researchGedcomTitles(status), readings: researchSendsReadings(status), sourceFields: researchSendsSourceFields(status), ...researchCitationsOut(status), ...researchMediaOut(status) }).content);
});
`,
  );
  const run = spawnSync(path.join(repo, "node_modules", ".bin", "vitest"), ["run", test], { cwd: repo, encoding: "utf8" });
  if (run.status !== 0) throw new Error(run.stdout + run.stderr);
  const back = fs.readFileSync(output, "utf8").replaceAll(tree!, "@TREE@").replaceAll(head!, "@HEAD@").replace(/^1 DATE .*$/mu, "1 DATE 3 OCT 2026");
  const out = path.join(import.meta.dirname, `${version}.ged`);
  fs.writeFileSync(out, back);
  console.log(`${path.relative(process.cwd(), out)}: ${back.length} characters`);
} finally {
  fs.rmSync(test, { force: true });
  w.cleanup();
}
