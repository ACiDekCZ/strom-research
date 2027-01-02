// Every example an agent is shown must work: the examples of every command
// run (as a dry run) on a small tree, and every strom command mentioned in
// the guide, the agent files and the method pack names a real command with
// real options.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { World, hasGit, fakeConnector, pluginDir } from "../helpers.ts";
import { commands, match, optionsOf } from "../../src/cli/registry.ts";
import { splitCommand } from "../../src/cli/main.ts";
import { parseBatch } from "../../src/commands/batch.ts";
import { guideText } from "../../src/commands/guide.ts";
import { STROM_APP_URL } from "../../src/core/stromapp.ts";
import { Tree } from "../../src/core/tree.ts";
import type { Conflict, Input, RecordSet, Task } from "../../src/core/model.ts";
import { create } from "../../src/core/records.ts";
import { inboxFolderFor } from "../../src/core/media.ts";
import { keepSourceReading } from "../../src/core/sourceread.ts";
import { queueRun } from "../../src/core/sort.ts";
import { enterWorker } from "../../src/core/workers.ts";

import { decodeImage, encodeImage } from "../../src/image/index.ts";
import { resize } from "../../src/image/image.ts";
import { makePdf } from "../image-samples.ts";
const opts = { skip: !hasGit };

/** Commands whose examples change the environment or start an agent (checked for syntax below, not run); the tree check's
 * own (health stop, audit …) need its task at work or a finding of the agent: run in test/cli/health.test.ts. */
const NOT_RUN = new Set(["setup", "init", "run", "read", "document read", "document again", "seal adopt", "unpack", "trees remove", "trees forget", "connector add", "connector remove", "connector discard", "connector probe", "allow connector", "allow host", "allow archive", "login", "uninstall", "update", "demo", "gate test", "hook on", "hook test", "phone remove", "history back", "place answer", "place undo", "media save", "repair undo", "house confirm", "house import", "health stop", "audit add", "audit checked", "audit summary", "audit order", "audit accept", "audit dismiss", "audit undo", "task books fix", "task undo", "task hand", "task return", "task accept"]); // uninstall, update, demo, unpack, trees remove, trees forget: the user's yes, the network; gate test, hook on/test: a program of the user's (their own tests); phone remove: a phone paired; history back: a change of the research's own history (its hash known only there) and the person's yes (test/cli/history-back.test.ts); media save: the person's permission "through the browser" and the agent's own browser (test/cli/media-save.test.ts); repair undo: the copies of a repair done (their stamp known only there) and the person's terminal (test/cli/repair-lost.test.ts); house confirm: the person's own judgment at their terminal, house import: a folder of the person's (test/cli/houses.test.ts); task books fix: the waiting tasks of an archive whose whole book the person switched (test/cli/whole-book.test.ts); task undo: a task of the person's instruction worked in an agent's session (test/cli/task-instruction.test.ts)
// task hand, return, accept: a file of one is the other's — run in test/cli/task-hand, task-return, task-accept-cmd.

async function seeded(): Promise<World> {
  const w = new World();
  await w.ready("seeded", async () => {
    // the agents the examples name (strom chat --agent codex) here, as on every computer the tests run on
    w.agentsHere("codex");
    await w.withTree();
    await w.ok(["research", "new", "Předci Jana Nováka", "--new-person", "Jan /Novák/", "--sex", "M", "--born", "ABT 1905", "--born-place", "Týnec nad Labem"]);
    await w.ok(["event", "edit", "E0001", "--with", "witness:Marie Dvořáková"]); // entered in the wrong role (event edit --without)
    await w.ok(["person", "add", "Josef /Novák/", "--sex", "M", "--born", "ABT 1870"]);
    await w.ok(["person", "add", "Marie /Svobodová/", "--sex", "F", "--born", "ABT 1875"]);
    await w.ok(["person", "add", "Antonín /Brdíšek/", "--sex", "M"]);
    await w.ok(["person", "add", "Marie /Nováková/", "--sex", "F"]);
    await w.ok(["family", "add", "--partner", "P0004", "--partner", "P0005"]);
    await w.ok(["event", "add", "F0001", "MARR", "--date", "1910"]); // E0004
    await w.ok(["family", "add", "--partner", "P0004"]); // the same couple recorded twice (family merge)
    await w.ok(["person", "add", "Josef /Brdíšek/", "--sex", "M"]); // P0006
    await w.ok(["family", "child", "F0002", "P0006"]);
    await w.ok(["repo", "add", "SOA Praha"]);
    await w.ok(["recordset", "add", "Týnec 17", "--repo", "R0001"]);
    await w.ok(["place", "add", "Týnec nad Labem"]);
    await w.ok(["place", "add", "Horní Lhota", "--lat", "49.61", "--lon", "15.23"]); // L0002: place verify, rewrite --to, queue
    await w.ok(["place", "jurisdiction", "L0002", "--kind", "parish", "--name", "Lhotov"]); // place verify --drop-jurisdiction
    await w.ok(["place", "verify", "L0002", "--ok", "--form", "Lhotta", "--why", "a form of the register"]); // place names --drop
    await w.ok(["event", "add", "P0002", "RESI", "--date", "1890", "--place", "H. Lhota"]); // place identify|queue|rewrite
    await w.ok(["event", "add", "P0003", "RESI", "--date", "1895", "--place", "Lhota"]); // place unlocated|propose
    await w.ok(["event", "add", "P0002", "DEAT", "--date", "1930", "--place", "Lhota, Dlouhá"]); // place rewrite --house
    await w.ok(["source", "add", "Křest", "--kind", "baptism", "--form", "original", "--information", "primary"]);
    await w.ok(["source", "add", "Sňatek", "--kind", "marriage"]);
    await w.ok(["intake", "--text", "Děda Jan byl mlynář"]);
    await w.ok(["house", "add", "L0001", "12"]); // A0001: house show|add …
    // e1 of A0001, the research's own, taken over on S0002 unread (house add event --replaces e1)
    await w.ok(["house", "add", "event", "A0001", "--kind", "fire", "--date", "1905-11", "--text", "převzato ze staršího výzkumu", "--certainty", "guess", "--source", "S0002"], { env: { CLAUDECODE: "1" } });
    // gone through with nothing found, p1–p3 (house add unknown --against p3)
    for (const what of ["matriky", "pozemková kniha", "sčítání"]) await w.ok(["house", "add", "passed", "A0001", "--what", what, "--found", "no"], { env: { CLAUDECODE: "1" } });
    // its look, written (house add look-picture: a picture of the house goes with its look)
    await w.ok(["house", "add", "look", "A0001", "--text", "přízemní stavení štítem do návsi", "--certainty", "guess"], { env: { CLAUDECODE: "1" } });
    await w.ok(["event", "add", "P0003", "RESI", "--date", "1897", "--place", "Lhota", "--house", "16"]); // the house "lhota|16" of the facts
    await w.ok(["event", "add", "P0002", "RESI", "--date", "1899", "--place", "Týnec nad Labem", "--house", "16"]); // the house "L0001 16" of the facts (house add L0001 16: its record)
    // family trees coming back from the Strom app (strom sync): its GEDCOM, its JSON, one taken in already (I0002, to undo)
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", path.join(w.cwd, "family.ged")]);
    fs.mkdirSync(path.join(w.env.HOME!, "Downloads"), { recursive: true });
    fs.copyFileSync(path.join(w.cwd, "family.ged"), path.join(w.env.HOME!, "Downloads", "family.ged"));
    const research = { id: JSON.parse(fs.readFileSync(path.join(w.cwd, "strom.json"), "utf8")).id };
    const jan = { id: "a", firstName: "Jan", lastName: "Novák", gender: "male", refn: "P0001" };
    const kids = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`k${i}`, { id: `k${i}`, firstName: `Dítě${i}`, lastName: "Novák", gender: "male", birthDate: `19${30 + i}` }]));
    fs.writeFileSync(path.join(w.cwd, "family.json"), JSON.stringify({ research, persons: { a: jan, ...kids(2) }, partnerships: {} }));
    fs.writeFileSync(path.join(w.dir, "loni.json"), JSON.stringify({ research, persons: { a: jan, k9: { id: "k9", firstName: "Ludmila", lastName: "Nováková", gender: "female" } }, partnerships: {} }));
    await w.ok(["sync", path.join(w.dir, "loni.json"), "--apply"]); // I0002
    fs.writeFileSync(path.join(w.cwd, "zapis.txt"), "Joannes filius Josephi\n");
    fs.writeFileSync(path.join(w.cwd, "pairs.txt"), "P0001 P0002\n"); // person compare --pairs-from
    fs.mkdirSync(path.join(w.cwd, "notes"), { recursive: true });
    fs.writeFileSync(path.join(w.cwd, "notes", "story-P0001.md"), "Jan byl mlynář v Týnci.\n");
    fs.writeFileSync(path.join(w.cwd, "notes", "request-lhota.md"), "Žádost o opis křestního zápisu.\n"); // task wait --request
    fs.writeFileSync(path.join(w.cwd, "inputs", "rodokmen.md"), "Jan Novák, Lhota čp. 12\n"); // a text the user gave (strom grep)
    fs.writeFileSync(path.join(w.cwd, "krest-1885.txt"), 'person add "Karel /Novák/" --sex M #karel\nnote add @karel "z křestního zápisu"\n');
    fs.writeFileSync(path.join(w.cwd, "ids.txt"), "I0003\nI0005\n"); // input unskip --files-from
    fs.writeFileSync(path.join(w.cwd, "items.json"), JSON.stringify([{ id: "I0003", title: "Svatba" }])); // input save --items
    // the agent's proposals of frames on a photo (input regions --propose): of the whole photo, of a tile of it
    fs.writeFileSync(path.join(w.cwd, "proposals.json"), JSON.stringify([{ x: 0.12, y: 0.08, w: 0.3, h: 0.4, confidence: "high" }]));
    fs.writeFileSync(path.join(w.cwd, "tile.json"), JSON.stringify([{ x: 0.2, y: 0.1, w: 0.5, h: 0.6, part: "figure" }]));
    fs.writeFileSync(path.join(w.cwd, "strom-export.json"), JSON.stringify({ persons: {}, partnerships: {} }));
    // scans: registered ones for the views, new ones for media add, one download in the inbox
    const scans = path.join(import.meta.dirname, "..", "fixtures", "images");
    const downloads = path.join(w.env.HOME!, "Downloads", "tynec17");
    fs.mkdirSync(downloads, { recursive: true });
    for (const f of ["s0001.jpg", "s0002.jpg", "s0003.jpg"]) fs.copyFileSync(path.join(scans, f), path.join(downloads, f));
    await w.ok(["media", "add", downloads, "--recordset", "B0001"]);
    // a smaller copy of image 3 (M0004) beside M0003, which the baptism cites (below): the example of media cites --move-to
    const smaller = path.join(w.dir, "s0003-small.jpg");
    const three = decodeImage(fs.readFileSync(path.join(scans, "s0003.jpg")));
    fs.writeFileSync(smaller, encodeImage(resize(three, Math.round(three.width / 2), Math.round(three.height / 2)), "jpeg", 70));
    assert.equal((await w.ok(["media", "add", smaller, "--recordset", "B0001", "--image", "3", "--json"])).json.added[0].id, "M0004", "the copy of the example of media cites");
    // image 60 registered only in its two halves (M0005, M0006): the examples of media view of an image in parts
    for (const [side, id] of [["left", "M0005"], ["right", "M0006"]] as const) {
      const half = path.join(w.dir, `60-${side}.jpg`);
      fs.writeFileSync(half, encodeImage(resize(three, side === "left" ? 300 : 320, 420), "jpeg", 70));
      assert.equal((await w.ok(["media", "add", half, "--recordset", "B0001", "--image", "60", "--half", side, "--json"])).json.added[0].id, id);
    }
    await w.ok(["recordset", "calibrate", "B0001", "--point", "1=110", "--point", "3=114"]);
    // another scan saved as image 3 of B0001, set aside beside it (strom media aside)
    const book = path.join(w.home, "shared", "inbox", inboxFolderFor(Tree.open(w.cwd, w.env).get<RecordSet>("B0001")!));
    fs.mkdirSync(book, { recursive: true });
    fs.copyFileSync(path.join(scans, "base444.jpg"), path.join(book, "3.jpg.other-than-M0003"));
    fs.mkdirSync(path.join(w.home, "shared", "inbox", "register-17"), { recursive: true });
    fs.copyFileSync(path.join(scans, "base420.jpg"), path.join(w.home, "shared", "inbox", "register-17", "s0004.jpg"));
    fs.copyFileSync(path.join(scans, "s0002.jpg"), path.join(w.env.HOME!, "Downloads", "40-left.jpg")); // a half page saved on its own
    fs.mkdirSync(path.join(w.env.HOME!, "Downloads", "rodina"), { recursive: true });
    fs.writeFileSync(path.join(w.env.HOME!, "Downloads", "rodina", "dopis.txt"), "Milá Marie …\n");
    fs.copyFileSync(path.join(scans, "png-bw.png"), path.join(w.env.HOME!, "Downloads", "dopis.png")); // an original as the app sends it
    const boxed = path.join(w.dir, "krabice-foto.png");
    fs.copyFileSync(path.join(scans, "png-rgba.png"), boxed);
    await w.ok(["media", "original", boxed, "--batch", "4f1c2a9e-0b7d-4c55-9a7e-3d2c1b0a9f88", "--path", "Krabice/foto.png"]); // I0003, a batch of the app
    // a connector in the plugins folder, answering from memory (no network in this test)
    await fakeConnector(w, "example-archive");
    const manifest = path.join(pluginDir(w, "example-archive"), "connector.json");
    const m = JSON.parse(fs.readFileSync(manifest, "utf8"));
    fs.writeFileSync(manifest, JSON.stringify({ ...m, can: [...m.can, "part", "locate"], routes: ["direct", "browser"] })); // parts of images too, and through the browser
    const probe = path.join(pluginDir(w, "example-archive"), ".test", "probe"); // a page saved while it was mapped
    fs.mkdirSync(probe, { recursive: true });
    fs.writeFileSync(path.join(probe, "viewer.html"), '<script src="/api/viewer.js"></script>\n<img src="/img/5359/1.jpg">\n');
    // a list of people with the person's request (spec 190; before the session: the request never an agent's)
    await w.ok(["list", "create", "Soldiers of the war", "--request", "muži, kteří sloužili ve válce"]);
    await w.ok(["session", "start"]); // for the example of session close
    await w.ok(["task", "done", "T0001", "--result", "zapsáno"]);
    await w.ok(["task", "add", "Sňatek rodičů", "--level", "link", "--where", "B0001", "--why", "jména rodičů", "--done-when", "zápis nalezen"]); // T0002, open
    await w.ok(["task", "add", "Kde je kniha oddaných", "--level", "locate", "--where", "archiv", "--why", "sňatek", "--done-when", "odkaz"]); // T0003
    await w.ok(["task", "wait", "T0003", "--on", "odkaz na knihu oddaných"]); // waits for the user
    await w.ok(["recordset", "add", "Týnec 18", "--url", "https://www.mza.cz/actapublica/matrika/detail/9001"]); // B0002: an archive whose images' pages a book's list gives (recordset pages)
    await w.ok(["lesson", "add", "Folio = 2 × snímek + 1", "--on", "B0001"]); // K0001, for the examples of lesson edit
    // an approved story with a new version waiting beside it, for the examples of story approve and story discard
    await w.ok(["story", "set", "P0001", "--text", "Jan byl mlynář v Týnci."]);
    await w.ok(["story", "approve", "P0001"]);
    await w.ok(["story", "set", "P0001", "--text", "Jan byl mlynář v Týnci nad Labem."]);
    await w.ok(["search", "add", "Křty Novák 1903–1907", "--recordset", "B0001", "--years", "1903-1907", "--method", "page-by-page", "--result", "negative"]); // Q0001
    // a site that refused strom: the blocked way recorded in the session, then the person's check of it (task wait --check, task wake --check)
    await w.ok(["search", "add", "Kniha oddaných Týnec", "--method", "web", "--result", "inconclusive", "--note", "archive.example.org refused automated access; tried instead: the parish"]); // Q0002
    await w.ok(["search", "add", "Křty Lhoták 1880–1885", "--recordset", "B0001", "--method", "page-by-page", "--result", "partial", "--found", "S0001", "--found", "S0002"]); // Q0003: a source taken off (search edit --drop-found)
    await w.ok(["task", "add", "Ověřit knihu oddaných", "--level", "locate", "--where", "archiv", "--why", "sňatek", "--done-when", "kniha ověřena"]); // T0004
    await w.ok(["task", "wait", "T0004", "--check", "https://archive.example.org/book/5359", "--on", "zda je kniha oddaných 1784–1820 vidět i se snímky"]);
    // a letter that waits for the registry office's reply, which came as a file (intake --answers)
    await w.ok(["task", "add", "Opis křtu z matriky", "--level", "request", "--where", "matrika", "--why", "křest", "--done-when", "opis"]); // T0005
    await w.ok(["task", "wait", "T0005", "--on", "Odpověď matriky na žádost o opis.", "--kind", "letter"]);
    fs.writeFileSync(path.join(w.env.HOME!, "Downloads", "reply.pdf"), "%PDF-1.4\n%%EOF\n");
    // a hypothesis about whose son Josef Brdíšek was, one variant saying what it would connect (hypothesis link --remove)
    await w.ok(["hypothesis", "add", "Čí syn byl Josef?", "--about", "P0006", "--variant", "A: sourozenec Antonína", "--variant", "B: syn Josefa a Marie"]); // H0001
    await w.ok(["hypothesis", "link", "H0001", "A", "--siblings", "P0004", "P0006"]);
    // the agent's proposal the person decides (hypothesis decide --proposed|--keep-open), a second one to propose
    await w.ok(["hypothesis", "propose", "H0001", "--variant", "A", "--decision", "kmotři jsou sourozenci"], { env: { AI_AGENT: "1" } });
    await w.ok(["hypothesis", "add", "Kde se Josef narodil?", "--about", "P0006", "--variant", "A: v Týnci", "--variant", "B: jinde"]); // H0002
    // a decided one, to open again (hypothesis decide --reopen)
    await w.ok(["hypothesis", "add", "Kdy se Josef oženil?", "--about", "P0006", "--variant", "A: 1875", "--variant", "B: 1880"]); // H0003
    await w.ok(["hypothesis", "decide", "H0003", "--variant", "A", "--decision", "oddací zápis"]);
    // a name and a note taken back, a task's note to correct (name retract|restore, note edit|retract|restore)
    await w.ok(["name", "add", "P0002", "Josef /Nowak/", "--kind", "alias"]);
    await w.ok(["name", "add", "P0002", "Josef /Nowack/", "--kind", "alias"]);
    await w.ok(["name", "retract", "P0002", "Josef /Nowack/", "--reason", "přepis"]);
    await w.ok(["name", "primary", "P0002", "Josef /Novák/"]); // shown by a chosen name: name primary --clear has a mark to take off
    await w.ok(["name", "add", "P0002", "Josef /Lhoták/", "--kind", "married"]); // name primary --both: a name after a marriage
    await w.ok(["note", "add", "P0003", "Žila v čp. 37"]);
    await w.ok(["note", "add", "P0003", "Kmotra z Lhoty"]);
    await w.ok(["note", "retract", "P0003", "2", "--reason", "jmenovkyně"]);
    await w.ok(["task", "edit", "T0002", "--note", "Kniha 12 prohledána 1801–1820"]);
    // the forms of a surname: a suggestion (Novák | Nowak), a group (Lhota | Lhotaa), a suggestion rejected (Svobodová | Swobodová)
    const karel = (await w.ok(["person", "add", "Karel /Novák/", "--sex", "M", "--json"])).json.person.id;
    await w.ok(["name", "add", karel, "Karel /Nowak/", "--cite", "S0001"]);
    await w.ok(["surname", "group", "Lhota", "Lhotaa"]);
    await w.ok(["name", "add", "P0003", "Marie /Swobodová/", "--cite", "S0001"]);
    await w.ok(["surname", "reject", "svobod|swobod"]);
    // S0001 read again from its original, differing in a matter of fact nobody decided (source reading S0001 --take queue)
    await w.ok(["source", "edit", "S0001", "--transcript", "Jan, syn Josefa Nováka z Týnce č. 12.", "--reason", "přepis"]);
    {
      const entry = "Jan, syn Josefa Nováka z Týnce č. 13.";
      const result = { id: "D20261107100000-x001", state: "done", version: 1, lang: "cs", at: "2026-11-07T10:00:00Z", since: "2026-11-07T09:59:00Z", doc: {}, readers: { asked: 2, ran: 2, agree: null, who: [{ agent: "claude", model: "claude-opus-5-5" }, { agent: "codex", model: "gpt-5.5" }] }, blind: { doc: {}, entries: [{ id: "b1", page: 1, transcript: entry, of: "e1" }] }, pages: [], entries: [{ id: "e1", page: 1, transcript: entry, persons: [], events: [], relations: [] }] } as never;
      const tree = Tree.open(w.cwd, w.env);
      const kept = tree.withTreeLock(() => keepSourceReading(tree, { id: "S0001" }, result, "ask"));
      fs.mkdirSync(path.join(w.cwd, "notes", "readings"), { recursive: true });
      fs.writeFileSync(path.join(w.cwd, "notes", "readings", "D20261107100000-x001.json"), JSON.stringify({ ...(result as object), source: kept }));
      assert.equal(kept.offer, 1, JSON.stringify(kept));
    }
    // a family tree of another program imported (I0004), its married name (_MARNM) to take in again (input names)
    const ged = ["0 HEAD", "1 SOUR MYHERITAGE", "0 @I1@ INDI", "1 NAME Ludmila /Kopecká/", "2 _MARNM Horká", "1 SEX F", "0 TRLR", ""].join("\n");
    fs.writeFileSync(path.join(w.env.HOME!, "Downloads", "rodokmen.ged"), ged);
    await w.ok(["intake", path.join(w.env.HOME!, "Downloads", "rodokmen.ged"), "--sort"]);
    // a document the user gave as a PDF of two scanned pages (I0005), read page by page (media view I0005:2)
    const scan = (grey: number) => ({ bytes: encodeImage({ width: 30, height: 40, channels: 3, data: new Uint8Array(30 * 40 * 3).fill(grey) }, "jpeg"), width: 30, height: 40 });
    fs.writeFileSync(path.join(w.env.HOME!, "Downloads", "dopis.pdf"), makePdf([{ jpeg: scan(60) }, { jpeg: scan(200) }]));
    await w.ok(["intake", path.join(w.env.HOME!, "Downloads", "dopis.pdf"), "--sort"]);
    // a reading of a document done (strom document show, cancel): its state as strom document read leaves it
    const reads = path.join(w.cwd, ".strom", "reads");
    fs.mkdirSync(reads, { recursive: true });
    const at = "2026-01-01T12:00:00.000Z";
    // a sort of the material kept to be sorted (strom material show, cancel): its state as strom material sort --queue leaves it
    fs.mkdirSync(path.join(w.cwd, ".strom", "sorts"), { recursive: true });
    fs.writeFileSync(path.join(w.cwd, ".strom", "sorts", "sort-20260101120000-ab12.json"), JSON.stringify({ id: "sort-20260101120000-ab12", state: "queued", files: ["I0003"], text: "", lang: "cs", at, since: at }));
    // a run of the Strom app (strom material show, cancel): as its bridge queues one, signed with the tree's key
    const runTree = Tree.open(w.cwd, w.env);
    queueRun(runTree, { files: ["I0003"], text: "" }, { lang: "cs", key: runTree.key!, run: "run-20260101120000-cd34" });
    // a second record of Horní Lhota close by (place merge)
    const dup = (await w.ok(["place", "add", "Nová Lhota", "--lat", "49.611", "--lon", "15.231", "--json"])).json.place.id;
    assert.equal(dup, "L0003", "the place merge example's ID");
    // a second line, the ancestors of Marie Nováková (G0002): Josef Brdíšek, the son of her husband Antonín, is a branch off the lines (strom offline, B-P0006)
    await w.ok(["research", "new", "Předci Marie Novákové", "--person", "P0005"]);
    fs.writeFileSync(path.join(reads, "D20260101120000-ab12.json"), JSON.stringify({ id: "D20260101120000-ab12", state: "done", version: 1, readers: 1, lang: "cs", pages: [{ n: 1, file: "I0005", name: "dopis.pdf", page: 1 }], groups: [[1]], reports: [], at, since: at }));
    // a godmother's note the Strom app 3.29.0 sent shorter than the research's: a task asks the person (strom sync note) — before any fact cites its original, so no sync queues one to verify
    await w.ok(["event", "add", "P0006", "CHR", "--date", "1872", "--with", "godparent:Anna Lhotová (selka z Lhoty, vdova po sedlákovi)"]);
    const shorter = path.join(w.dir, "kratsi.ged");
    await w.ok(["export", "gedcom", "--living", "full", "--for", "strom", "--images-for", "none", "--out", shorter]);
    const cut = fs.readFileSync(shorter, "utf8").replace(/^1 SOUR STROM_RESEARCH\r?\n2 VERS [^\n]*\n/mu, "1 SOUR STROM\n2 VERS 3.29.0\n").replace("selka z Lhoty, vdova po sedlákovi", "selka z Lhoty");
    assert.ok(cut.includes("2 VERS 3.29.0") && !cut.includes("vdova po sedlákovi"), "the app's file with the note cut");
    fs.writeFileSync(shorter, cut);
    await w.ok(["sync", shorter, "--apply"], { env: { STROM_FOR_APP: "1" } });
    const asked = Tree.open(w.cwd, w.env).list<Task>("task").filter((t) => t.origin === "sync:note-shorter").map((t) => t.id);
    assert.deepEqual(asked, ["T0008"], "the sync note example's ID");
    // Jan's birth cited from the original of his baptism on the image M0003 (strom verify facts|bulk|done)
    const baptism = (await w.ok(["source", "add", "Křest Jana", "--kind", "baptism", "--information", "primary", "--media", "M0003", "--json"])).json.source.id;
    assert.equal(baptism, "S0006", "the source of the example of source edit --media-remove");
    await w.ok(["cite", "E0001", baptism]);
    // his name read from the same original (strom verify done P0001.N --proven --image M0003)
    await w.ok(["cite", "P0001", baptism]);
    // Jan's birth cited by the baptism register too (strom event main)
    await w.ok(["cite", "E0001", "S0001", "--locator", "fol. 12"]);
    // two waits for images written in words, as an older strom took them (strom task audit): T0009 to fix, T0010 fixed
    for (const what of ["Křest Josefa", "Křest Marie"]) await w.ok(["task", "add", what, "--level", "link", "--where", "B0001", "--why", "rodiče", "--done-when", "zápis nalezen", "--anyway"]);
    const inWords = Tree.open(w.cwd, w.env);
    inWords.withTreeLock(() => {
      for (const id of ["T0009", "T0010"]) {
        const t = inWords.get<Task>(id)!;
        inWords.put({ ...t, state: "waiting", waitingOn: "Snímky 12–14 z knihy Týnec 17 k ručnímu uložení", updated: new Date().toISOString() }, { op: "task.wait", targets: [id], summary: `${id} waits` });
      }
    });
    inWords.commit("T0009, T0010 wait in words");
    await w.ok(["task", "audit", "T0010", "--fix"]);
    // a source the person deleted (strom source restore) and a decided conflict standing on it, marked (strom conflict keep)
    const copy = (await w.ok(["source", "add", "Opis křtů", "--kind", "baptism", "--json"])).json.source.id;
    const marked = Tree.open(w.cwd, w.env);
    const decided = marked.withTreeLock(() => {
      const c = create<Conflict>(marked, "conflict", { title: "Úmrtí Marie", fact: "DEAT", subject: ["P0003"], claims: [{ source: copy, value: "1931" }, { value: "1932" }], state: "resolved", resolution: "Platí 1931.", decidedBy: "user", notes: [] } as never, (id) => `${id} added`);
      marked.commit(`${c.id} added`);
      return c.id;
    });
    await w.ok(["source", "retract", copy], { dialog: true });
    assert.deepEqual([copy, decided], ["S0007", "X0001"], "the IDs of the examples of source restore, conflict keep");
    // a conflict of Josef's death decided for the baptism register's 1929, his fact holding 1930 (strom conflict apply)
    const applied = Tree.open(w.cwd, w.env);
    const toApply = applied.withTreeLock(() => {
      const c = create<Conflict>(applied, "conflict", { title: "Úmrtí Josefa", fact: "DEAT", subject: ["P0002"], claims: [{ source: "S0001", value: "1929" }, { value: "1930" }], state: "resolved", resolution: "1929 (S0001)", decidedBy: "user", notes: [] } as never, (id) => `${id} added`);
      applied.commit(`${c.id} added`);
      return c.id;
    });
    assert.equal(toApply, "X0002", "the ID of the example of conflict apply");
    // the family tree imported (I0004) and the source made of it: the example of input delete --retract-sources
    assert.equal(Tree.open(w.cwd, w.env).get<Input>("I0004")?.source, "S0004", "the source of the family tree imported");
    // a list of people with an agent's row (spec 190): the examples of list show, add, remove, note
    await w.ok(["list", "add", "Soldiers of the war", "P0002", "--why", "sloužil 1914–1918", "--source", "S0001"]);
    // its description's file (list describe, spec 190 W4): an agent's in the research's folder
    fs.mkdirSync(path.join(w.cwd, "notes"), { recursive: true });
    fs.writeFileSync(path.join(w.cwd, "notes", "list-soldiers.md"), "## Soldiers of the war\n\nThe men of the parish who served, by the sources of the tree.\n");
    // the tree check's built-in part kept as a report (C0001): the examples of health show, audit list --run
    assert.equal((await w.ok(["health", "--save", "--json"])).json.id, "C0001");
  });
  return w;
}

test("every example in the help runs", opts, async () => {
  const w = await seeded();
  const failures: string[] = [];
  for (const def of commands()) {
    if (NOT_RUN.has(def.path.join(" "))) continue;
    for (const example of def.examples ?? []) {
      const lines = parseBatch(example);
      assert.equal(lines.length, 1, example);
      const argv = lines[0]!.argv;
      // Paths outside the test world are only checked for syntax.
      if (argv.some((a) => a.startsWith("/Volumes/"))) continue;
      // the person's own answer (task wake --answer/--check), the QR code to pair a phone (phone qr), a fix decided (fixes
      // run|decline|reopen), a reading again decided (source reading), a report with the data of people (error
      // --with-data): in their terminal — this test's own settings (R8)
      const withData = def.path.join(" ") === "error" && argv.includes("--with-data");
      const person = (def.path.join(" ") === "task wake" && argv.some((a) => a === "--answer" || a === "--check")) || def.path.join(" ") === "phone qr" || withData ||
        ["fixes run", "fixes decline", "fixes reopen", "source reading", "event main", "event revert", "person revert", "sync note", "material sort", "task answer", "agents second"].includes(def.path.join(" "));
      // putting back a family tree's value (the person's): this world imported none — its answer that nothing is to put back
      // a reading again asked about at the person's terminal (no --take): left undecided (0)
      // a report with the data of people: where the problem happened (the default), yes to the data, yes to make it
      // the second reader turned on (agents second): the person's yes
      // paid readings of a sort: the person's Enter says no — nothing sorted
      const answers = def.path.join(" ") === "source reading" ? { answers: ["0", ""] } : withData ? { answers: ["", "y", "y"] } : def.path.join(" ") === "material sort" ? { answers: [""] } : def.path.join(" ") === "agents second" ? { answers: ["y"] } : {};
      // a run at work to be told to stop (strom run stop): present as strom run is, only for its examples
      const leaveRun = def.path.join(" ") === "run stop" ? enterWorker(w.cwd, "run-12345-abc", "Claude Code on its own") : undefined;
      // the person's own instruction (task add --material|--instruction, spec 173): refused inside an agent's session — this
      // world keeps one open (for session close), so given at the person's terminal outside it (no session of its own)
      // …and so the person's request of a list (list task, spec 190)
      // (a list's request: the person's, as the Strom app's bridge runs it — never an agent's, in a session or its shell)
      const outside: { env?: Record<string, string> } = def.path.join(" ") === "list task" ? { env: { STROM_FOR_APP: "1" } } : def.path.join(" ") === "task add" && argv.some((a) => a === "--material" || a === "--instruction") ? { env: { STROM_SESSION: "N9999" } } : {};
      const r = await w.run([...argv, ...(def.writes ? ["--dry-run"] : [])], person ? { tty: true, ...answers } : outside).finally(() => leaveRun?.());
      // a task returned to the agent (task wake --retry): this world has no images the agent's browser could save — its
      // answer that the task is not returned
      const notReturned = def.path.join(" ") === "task wake" && argv.includes("--retry") && /not returned to the agent/.test(r.err + r.out);
      // a wait asking the person's yes to take back (task wait --take-back): only a task of the person's instruction asks —
      // this world's T0002 is none, its answer says so (run whole in test/cli/instruction-take-back.test.ts)
      const notInstruction = def.path.join(" ") === "task wait" && argv.includes("--take-back") && /is not the person's instruction/.test(r.err + r.out);
      // the person's answer set right or taken back (task answer): this world holds none waiting for the agent — its
      // answer says so (run whole in test/cli/waiting-answer-edit.test.ts)
      const noAnswer = def.path.join(" ") === "task answer" && /holds no answer of the person/.test(r.err + r.out);
      // the deletions an older strom only noted (sync deleted --take|--keep|--undo): this world has none — its answer says
      // so (run whole in test/cli/sync-deleted-earlier.test.ts)
      const noDeletion = def.path.join(" ") === "sync deleted" && /no deletion of the Strom app waits|no answer about the deletions/.test(r.err + r.out);
      // many people a send of the Strom app lacks at once (sync missing --keep|--each|--undo): this world has no such send —
      // its answer says so (run whole in test/cli/sync-missing.test.ts)
      const noMissing = def.path.join(" ") === "sync missing" && /asks about no people missing|no question of people missing/.test(r.err + r.out);
      // a suggested line closed or reopened (research suggest S-… --close|--reopen): this world's tree suggests none — its
      // answer says so (run whole in test/cli/directions-suggest.test.ts)
      const noSuggestion = def.path.join(" ") === "research suggest" && /is not suggested now|is not closed/.test(r.err + r.out);
      // a view from the map (house add look-map): this world's houses have no point of their own — its answer says so (run
      // whole in test/cli/house-find.test.ts)
      const noPoint = def.path.join(" ") === "house add look-map" && /has no point of its own/.test(r.err + r.out);
      // tasks to look at again (task review, spec 194): this world marks none — its answer says so (run whole in
      // test/cli/task-review.test.ts); a child moved by a decided hypothesis (hypothesis move): this world's H0001 is open
      // — its answer says so (run whole in test/cli/hypothesis-move.test.ts)
      const noReview = def.path.join(" ") === "task review" && /nothing to look at again|no task T0012|no decision rv-|not marked to look at again/.test(r.err + r.out);
      const notDecided = def.path.join(" ") === "hypothesis move" && /a child is moved only by a decided hypothesis/.test(r.err + r.out);
      // a story put back (story restore, spec 195 K5.1): this world's people have none taken off — its answer says so (run
      // whole in test/cli/sync-story.test.ts)
      const noneTakenOff = def.path.join(" ") === "story restore" && /has no story taken off/.test(r.err + r.out);
      // the history of a house looked for further (house extend, spec 145 T35): this world's houses are not researched yet
      // — its answer says so (run whole in test/cli/house-window.test.ts)
      // …and nothing further of it that way (house add window-end): its A0001 knows no years yet — its answer says so
      const notResearched = (def.path.join(" ") === "house extend" && /is not researched yet/.test(r.err + r.out)) || (def.path.join(" ") === "house add window-end" && /no years of the house A0001 known yet/.test(r.err + r.out));
      // the family of a house (house family add|result, spec 145 T34): this world's A0001 has no holders or residents
      // and no hypothesis of a house — its answer says so (run whole in test/cli/house-family.test.ts)
      const noFamily = (def.path.join(" ") === "house family add" && /no r3 among the holders and residents of A0001/.test(r.err + r.out)) || (def.path.join(" ") === "house family result" && /no hypothesis of a house H0001/.test(r.err + r.out));
      // what a reading of a house's source found (house reread result, spec 208): in this world none is asked for — its
      // answer says so (run whole in test/cli/house-reread.test.ts)
      const noReread = def.path.join(" ") === "house reread result" && /A0001 u3 is not being read again/.test(r.err + r.out);
      // what a region's list does not cover (house sources gap, spec 209): this world has no list made — its answer says
      // so (run whole in test/cli/house-regions-refresh.test.ts)
      const noList = def.path.join(" ") === "house sources gap" && /cz-bohemia has no list made yet/.test(r.err + r.out);
      // the readings read again by the second reader (readings again, spec 193): this world has none on — its answer says so
      // (run whole in test/cli/readings-again.test.ts)
      const noSecond = def.path.join(" ") === "readings again" && /the second reader is off/.test(r.err + r.out);
      // books whose address is a catalogue's entry only (recordset catalog, B100): this world has none on that site — its
      // answer says so (run whole in test/cli/book-catalog.test.ts)
      const noCatalog = def.path.join(" ") === "recordset catalog" && /no book of the research has its address on catalogue\.example\.org/.test(r.err + r.out);
      if (r.code !== 0 && !noCatalog && !noList && !noReread && !noSecond && !notReturned && !notInstruction && !noAnswer && !noDeletion && !noMissing && !noSuggestion && !noPoint && !noReview && !notDecided && !noneTakenOff && !notResearched && !noFamily && !(def.path.at(-1) === "revert" && /nothing to put back/.test(r.err + r.out))) failures.push(`${example}\n    → ${(r.err || r.out).trim().split("\n").slice(0, 2).join(" | ")}`);
    }
  }
  assert.deepEqual(failures, []);
  w.cleanup();
});

/** Is this line a real command with real options? (placeholders like <…> and … are fine) */
function problemsOf(line: string): string | undefined {
  let argv: string[];
  try {
    argv = parseBatch(line)[0]?.argv ?? [];
  } catch {
    return undefined;
  }
  if (argv.length === 0) return undefined;
  const { words } = splitCommand(argv);
  const found = match(words);
  if (!found || found.used !== words.length) return `no such command: strom ${argv.slice(0, 2).join(" ")}`;
  const known = new Set(optionsOf(found.def).map((o) => `--${o.name}`));
  const own = argv.indexOf("--") >= 0 ? argv.slice(0, argv.indexOf("--")) : argv; // after "--": for the agent CLI
  const bad = own.filter((a) => /^--[a-z]/.test(a) && !known.has(a.split("=")[0]!));
  return bad.length ? `strom ${found.def.path.join(" ")}: no option ${bad.join(" ")}` : undefined;
}

/** Every "strom …" command mentioned in a text (inline `code` or indented lines). */
function mentions(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/`(strom [^`]+)`/g)) out.push(m[1]!);
  for (const line of text.split("\n")) {
    const m = /^\s*(strom\s.+)$/.exec(line);
    if (!m) continue;
    // "strom a · strom b" and a comment after two or more spaces
    for (const part of m[1]!.split(/\s+·\s+/)) out.push(part.replace(/\s{2,}\S.*$/, "").trim());
  }
  return out.filter((c) => !/^strom (is|keeps|detects)\b/.test(c));
}

/** The words of a shell line outside quotes that zsh takes as a pattern (?, *, [): "no matches found", nothing runs. */
function globWords(line: string): string[] {
  const out: string[] = [];
  let word = "";
  let quote = "";
  let glob = false;
  for (const ch of `${line} `) {
    if (quote) {
      if (ch === quote) quote = "";
    } else if (ch === "'" || ch === '"') quote = ch;
    else if (ch === " ") {
      if (glob) out.push(word);
      word = "";
      glob = false;
      continue;
    } else if ("?*[".includes(ch)) glob = true;
    word += ch;
  }
  return out;
}

test("1130 V4b2: no example has a word zsh takes as a pattern (an address with ? quoted)", () => {
  assert.deepEqual(globWords(`strom media save T0007 --image 40 --at https://a.example/v?image=40`), ["https://a.example/v?image=40"]);
  const bad = commands().flatMap((d) => (d.examples ?? []).filter((e) => globWords(e).length).map((e) => `${e} → ${globWords(e).join(" ")}`));
  assert.deepEqual(bad, []);
});

test("the examples that are not run name real commands and options", () => {
  for (const def of commands().filter((d) => NOT_RUN.has(d.path.join(" "))))
    for (const example of def.examples ?? []) assert.equal(problemsOf(example), undefined, example);
});

test("every command in the guide, the agent files and the method pack exists, with its options", opts, async () => {
  const w = new World();
  await w.withTree();
  // the agent files of a German research too (an agent's instructions whatever the research's language)
  const de = new World();
  de.env.LANG = "de_DE.UTF-8";
  await de.withTree();
  await de.ok(["agents", "sync"]);
  const texts: Record<string, string> = {
    guide: guideText("cs", STROM_APP_URL),
    "AGENTS.md": fs.readFileSync(path.join(w.cwd, "AGENTS.md"), "utf8"),
    "CLAUDE.md": fs.readFileSync(path.join(w.cwd, "CLAUDE.md"), "utf8"),
    "AGENTS.md (de)": fs.readFileSync(path.join(de.cwd, "AGENTS.md"), "utf8"),
    "CLAUDE.md (de)": fs.readFileSync(path.join(de.cwd, "CLAUDE.md"), "utf8"),
  };
  de.cleanup();
  const methodDir = path.join(import.meta.dirname, "..", "..", "assets", "method");
  for (const f of fs.readdirSync(methodDir)) texts[`method/${f}`] = fs.readFileSync(path.join(methodDir, f), "utf8");
  const problems: string[] = [];
  let checked = 0;
  for (const [name, text] of Object.entries(texts)) {
    // the lines of a batch shown in a method (indented, without "strom")
    const batchLines = name.startsWith("method/") ? text.split("\n").filter((l) => /^ {4}[a-z]/.test(l)).map((l) => `strom ${l.trim().replace(/\s+#\w+$/, "")}`) : [];
    for (const cmd of [...mentions(text), ...batchLines]) {
      checked++;
      const p = problemsOf(cmd);
      if (p) problems.push(`${name}: ${cmd}\n    → ${p}`);
    }
  }
  assert.ok(checked > 30, `only ${checked} commands found`);
  assert.deepEqual(problems, []);
  w.cleanup();
});
