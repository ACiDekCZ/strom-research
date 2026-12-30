// Return to the agent from What waits, widened (spec 089 K1.6, K1.7, 30 November 2026): a site the person was to look
// at or check, or another wait by its own address, at an archive the agent's browser may go to (the person's "through
// the browser") is work the agent's browser does now — offered, also for waits written before (read when shown, nothing
// migrated); a viewer media save does not know only read from the screen. Never a letter, the family, a site that wants
// a login or forbids tools, an archive not allowed through the browser, a path strom's list keeps tools off (the census
// of the same archive). A check returned writes no answer of the person's. The shapes of a real queue, synthetic
// (made-up books and texts); strom's own list of archives (MZA's registers, ARON, census) — no request leaves this computer.

import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import https from "node:https";
import http from "node:http";
import { World, hasGit } from "../helpers.ts";
import { grantWay } from "../../src/core/terms.ts";
import { Tree } from "../../src/core/tree.ts";
import { waitingFor } from "../../src/core/waiting.ts";
import { inboxFolderFor } from "../../src/core/media.ts";
import { encodeJpeg } from "../../src/image/jpeg-encode.ts";
import type { RetryView } from "../../src/core/retry.ts";
import type { RecordSet, Task } from "../../src/core/model.ts";

const opts = { skip: !hasGit };

const out: string[] = [];
const keep = { request: https.request, get: https.get, hrequest: http.request, hget: http.get, fetch: globalThis.fetch };
const refuse = (u: unknown) => {
  out.push(String(u));
  throw new Error("no network in this test");
};
before(() => {
  (https as { request: unknown }).request = refuse;
  (https as { get: unknown }).get = refuse;
  (http as { request: unknown }).request = refuse;
  (http as { get: unknown }).get = refuse;
  globalThis.fetch = (u) => Promise.reject(refuse(u));
});
after(() => {
  Object.assign(https, { request: keep.request, get: keep.get });
  Object.assign(http, { request: keep.hrequest, get: keep.hget });
  globalThis.fetch = keep.fetch;
});

const MZA = "https://www.mza.cz";
const BOOK = `${MZA}/actapublica/matrika/detail/90001`;
const BOOK2 = `${MZA}/actapublica/matrika/detail/90002`;

/** The Claude in Chrome extension in a profile of this computer's Chrome (the agent's browser strom keeps). */
function extension(w: World, on = true): void {
  const home = w.env.HOME!;
  const dir =
    process.platform === "darwin"
      ? path.join(home, "Library", "Application Support", "Google", "Chrome")
      : process.platform === "win32"
        ? path.join(w.env.LOCALAPPDATA ?? path.join(home, "AppData", "Local"), "Google", "Chrome", "User Data")
        : path.join(home, ".config", "google-chrome");
  const ext = path.join(dir, "Default", "Extensions", "fcoeoabgfenejglbffodgkkbkcdhcgfn");
  if (on) fs.mkdirSync(ext, { recursive: true });
  else fs.rmSync(ext, { recursive: true, force: true });
}

/** A small grey page as a JPEG. */
function jpeg(to: string, shade: number): void {
  const width = 64;
  const height = 80;
  const data = new Uint8Array(width * height).map((_, i) => (shade + (i % width)) & 0xff);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.writeFileSync(to, encodeJpeg({ width, height, channels: 1, data }, 85));
}

const shared = (w: World) => path.join(w.home, "shared");

/**
 * MZA allowed through the browser, the extension in Chrome. Offered (the queue's shapes): T1 another wait, files of its
 * book set aside (sharper copies); T2 a check of a book page "not a robot"; T3 a site of the registers, its book named,
 * the images not known yet; T4 a book page "a browser's check against robots"; T5 ARON "a browser of this computer
 * needed"; T6 a check of ARON (a volume, its link, its images); T7 a site of a book page in words alone. Not offered:
 * T8 the census of MZA (a path strom's list keeps tools off), T9 FamilySearch (forbids tools, a login), T10 a land
 * survey's archive not allowed through the browser, T11 a letter, T12 the family, T13 another wait with no address.
 */
async function world(): Promise<World> {
  const w = new World();
  await w.ready("world", async () => {
    await w.withTree("Lhotákovi");
    assert.ok(grantWay(w.env, ["www.mza.cz"], "browser", { by: "terminal" }));
    extension(w);
    await w.ok(["research", "new", "X", "--new-person", "Jan /Lhoták/"]);
    await w.ok(["recordset", "add", "Lhota N 1784–1820", "--url", BOOK]); // B1
    await w.ok(["recordset", "add", "Lhota O 1790–1830", "--url", BOOK2]); // B2
    const add = (what: string, where: string) => w.ok(["task", "add", what, "--level", "link", "--where", where, "--why", "rodiče", "--done-when", "zápis nalezen", "--anyway"]);
    // T1: image 5 of B1 registered, a sharper copy of it set aside — another wait asks which to keep
    const first = path.join(w.dir, "in", "5.jpg");
    jpeg(first, 40);
    await w.ok(["media", "add", first, "--recordset", "B1"]);
    const b1 = Tree.open(w.cwd, w.env).get<RecordSet>("B0001")!;
    jpeg(path.join(shared(w), "inbox", inboxFolderFor(b1), "5.jpg.other-than-M0001"), 120);
    await add("Ostřejší kopie knihy Lhota", "B0001"); // T1
    await w.ok(["task", "wait", "T1", "--kind", "other", "--on", "Rozhodnutí: převzít ostřejší kopii snímku 5 místo snímku obrazovky (starou kopii žádný zdroj necituje)"]);
    await add("Křest Jana Lhotáka", "B0001"); // T2
    await w.ok(["search", "add", "Křest Jana", "--method", "web", "--result", "inconclusive", "--task", "T2", "--note", "www.mza.cz: stahovač zastavilo ověření"]);
    await w.ok(["task", "wait", "T2", "--check", BOOK, "--on", "Ověření „nejste robot“ – stahovač nevydá snímky 62–66 a 1–5"]);
    await add("Oddíl Lhota", "B0002"); // T3
    await w.ok(["task", "wait", "T3", "--kind", "web", "--book", "B0002", "--url", `${MZA}/actapublica/`, "--on", "Uložit snímky prohlížečem tohoto počítače; čísla snímků ještě nejsou známa"]);
    await add("Úmrtí Jana Lhotáka", "B0001"); // T4
    await w.ok(["task", "wait", "T4", "--kind", "web", "--url", BOOK, "--on", "Ruční uložení snímků – prohlížeč chrání ověření proti robotům"]);
    await add("Pozemková kniha Lhota", "pozemkové knihy"); // T5
    await w.ok(["task", "wait", "T5", "--kind", "web", "--url", `${MZA}/aron`, "--on", "Je potřeba prohlížeč tohoto počítače: připojeny jsou dva prohlížeče"]);
    await add("Svazek pozemkové knihy", "pozemkové knihy"); // T6
    await w.ok(["search", "add", "Svazek", "--method", "web", "--result", "inconclusive", "--task", "T6", "--note", "www.mza.cz/aron: jen v prohlížeči"]);
    await w.ok(["task", "wait", "T6", "--check", `${MZA}/aron/apu/90003`, "--on", "Dohledat svazek, odkaz a počet snímků"]);
    await add("Sňatek Jana Lhotáka", "B0002"); // T7
    await w.ok(["task", "wait", "T7", "--on", `Snímky sňatku na ${BOOK2} – jen v prohlížeči archivu`]);
    // not offered
    await add("Sčítání Lhota 1880", "sčítací operáty"); // T8
    await w.ok(["search", "add", "Sčítání", "--method", "web", "--result", "inconclusive", "--task", "T8", "--note", "www.mza.cz/scitacioperaty: automatický přístup nepovolen"]);
    await w.ok(["task", "wait", "T8", "--check", `${MZA}/scitacioperaty/`, "--on", "Automatický přístup tam strom nepovoluje"]);
    await add("Katalog FamilySearch", "katalog"); // T9
    await w.ok(["task", "wait", "T9", "--kind", "web", "--url", "https://www.familysearch.org/search/catalog/1", "--on", "Katalog po přihlášení"]);
    await add("Mapa Lhota", "mapy"); // T10
    await w.ok(["task", "wait", "T10", "--kind", "web", "--url", "https://uazk.cuzk.gov.cz/archiv/", "--on", "Císařský otisk Lhoty"]);
    await add("Opis oddacího zápisu", "matrika Lhota"); // T11
    await w.ok(["task", "wait", "T11", "--kind", "letter", "--to", "Matriční úřad Lhota", "--url", BOOK, "--on", "Odpověď matriky na žádost o opis"]);
    await add("Vzpomínky na Jana", "rodina"); // T12
    await w.ok(["task", "wait", "T12", "--kind", "family", "--on", "Vzpomínky rodiny na Jana"]);
    await add("Který Jan", "B0002"); // T13
    await w.ok(["task", "wait", "T13", "--kind", "other", "--on", "Který z obou Janů je otec?"]);
  });
  return w;
}

const retries = (w: World): Record<string, RetryView | undefined> =>
  Object.fromEntries(
    waitingFor(Tree.open(w.cwd, w.env), { shared: shared(w) })
      .filter((x) => x.task)
      .map((x) => [x.task!.id, x.item.retry as RetryView | undefined]),
  );
const task = async (w: World, id: string): Promise<Task> => (await w.ok(["task", "show", id, "--json"])).json.task;

test("What waits: a site to look at or check, another wait by its address or with files of its book set aside, at an archive the agent's browser may go to — offered, the reason of then one the agent manages now; never the census path, a login, an archive not allowed, a letter, the family, another wait with no address (K1.6, K1.7)", opts, async () => {
  const w = await world();
  try {
    const r = retries(w);
    const offered = Object.entries(r)
      .filter(([, v]) => v)
      .map(([k]) => k)
      .sort();
    assert.deepEqual(offered, ["T0001", "T0002", "T0003", "T0004", "T0005", "T0006", "T0007"]);
    // a site of the registers: the agent's browser looks there itself (the research's language: Czech)
    for (const id of ["T0002", "T0003", "T0004", "T0007"]) {
      assert.deepEqual([r[id]!.why, r[id]!.can, r[id]!.screen], ["web", true, undefined], id);
      assert.match(r[id]!.says, /^prohlížeč agenta k .+ teď dosáhne – podívá se tam sám$/u, id);
    }
    // ARON: only read from the screen
    for (const id of ["T0005", "T0006"]) assert.deepEqual([r[id]!.why, r[id]!.screen], ["screen", true], id);
    // files set aside: the agent decides them itself (K1.9)
    assert.equal(r.T0001!.why, "aside");
    assert.match(r.T0001!.says, /^odložené soubory knihy B0001 \(1\) – který je snímkem, teď rozhodne agent sám$/u);
    // the extension gone: still offered, saying what waits now
    extension(w, false);
    const n = retries(w);
    assert.deepEqual([n.T0002?.why, n.T0005?.why, n.T0001?.why], ["no-extension", "no-extension", "aside"]);
    assert.deepEqual(out, [], "nothing left this computer");
  } finally {
    w.cleanup();
  }
});

test("strom task wake --retry: a check of a site returned writes no answer of the person's — open, first in the queue, the note of what it waited on; the census, a login, a letter refused (K1.1, K1.6)", opts, async () => {
  const w = await world();
  try {
    for (const id of ["T8", "T9", "T10", "T11", "T12", "T13"]) {
      const r = await w.run(["task", "wake", id, "--retry", "--json"]);
      assert.notEqual(r.code, 0, `${id}: ${r.out}`);
      assert.equal(JSON.parse(r.out).code, "task.retry-not", id);
      assert.equal((await task(w, id)).state, "waiting", id);
    }
    const done = (await w.ok(["task", "wake", "T2", "T6", "T1", "--retry", "--json"])).json;
    assert.deepEqual(done.tasks.map((t: Task) => t.id), ["T0002", "T0006", "T0001"]);
    for (const id of ["T2", "T6", "T1"]) {
      const t = await task(w, id);
      assert.equal(t.state, "open", id);
      assert.deepEqual(t.queueAt, { do: "next", at: done.at });
      assert.equal(t.awaitsCheck, undefined, `${id}: the check goes`);
      assert.equal(t.answers, undefined, `${id}: nothing written as the person's answer`);
      assert.equal((t as Task & { checked?: unknown }).checked, undefined, `${id}: no check answered`);
      assert.match(t.notes.at(-1)!.text, /^vráceno agentovi z Co čeká; čekalo na: /u);
    }
    assert.match((await task(w, "T2")).notes.at(-1)!.text, /nejste robot/u);
    const r = retries(w);
    assert.equal(["T0001", "T0002", "T0006"].some((id) => id in r), false, "gone from What waits");
    assert.deepEqual(out, [], "nothing left this computer");
  } finally {
    w.cleanup();
  }
});

test("a sharper copy set aside is the agent's to decide: strom media aside and the brief say how, strom media view shows the file beside the image — no wait for the user (K1.9)", opts, async () => {
  const w = await world();
  try {
    const aside = "5.jpg.other-than-M0001";
    const list = (await w.ok(["media", "aside"])).out;
    assert.match(list, /strom media view 5\.jpg\.other-than-M0001 M0001/u);
    assert.match(list, /Yours to decide — the user's only when you cannot tell \(never a strom task wait for it\)/u);
    assert.doesNotMatch(list, /which one is it\?/u);
    const view = await w.ok(["media", "view", aside, "M0001"]);
    assert.match(view.out, /5\.jpg\.other-than-M0001/u);
    assert.match(view.out, /M0001/u);
    assert.match((await w.ok(["brief", "T1"])).out, /set aside, another scan than the image registered: 5\.jpg\.other-than-M0001 \(M0001\) — yours to decide, never a wait for the user/u);
    assert.match((await w.ok(["help", "media", "aside"])).out, /Another scan is the agent's to decide/u);
    // the agent takes it: the image of its number, the old one withdrawn (no source cites it)
    const took = (await w.ok(["media", "aside", aside, "--take", "--json"])).json;
    assert.deepEqual([took.done, took.image, took.replaced], ["take", 5, ["M0001"]]);
    assert.deepEqual(out, [], "nothing left this computer");
  } finally {
    w.cleanup();
  }
});
