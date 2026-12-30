// More questions in one reading (spec 212 P2, K2.1–K2.3, K2.7–K2.9): with read.together on, strom read names the other
// tasks waiting for the same book and years before anything is read; their questions go along with --also, each task gets
// a search of its own over the images its question was answered on, a letter left out is not read for it; no task is
// closed by it and the queue stays. Off: nothing of it anywhere. The readers are stand-ins.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit, readJsonFile } from "../helpers.ts";
import { readersWorld } from "../reader-stand-ins.ts";
import { alsoOfHead } from "../../src/core/reader.ts";
import { enterWorker } from "../../src/core/workers.ts";

const skip = !hasGit || process.platform === "win32";
const AGENT = { env: { CLAUDECODE: "1", STROM_WORKER: "claude-a" } };
const Q = "Křty Lhotáků";

type Ready = Awaited<ReturnType<typeof readersWorld>>;
const task = (x: Pick<Ready, "w">, what: string, ...more: string[]) =>
  x.w.ok(["task", "add", what, "--level", "link", "--where", "B1", "--why", "a", "--done-when", "zápis", "--about", "P1", ...more]);

/** T1 at work, T2 and T3 waiting for the same book, T4 of other years, T5 a verification of the book. */
async function together(on = true) {
  const x = await readersWorld();
  const { w } = x;
  await task(x, "Křest Vojtěcha Lhotáka 1850");
  await task(x, "Křest Anny Lhotákové 1852", "--priority", "2");
  await task(x, "Sourozenci Vojtěcha Lhotáka", "--priority", "3");
  await task(x, "Křest Matěje Lhotáka 1790");
  await w.ok(["task", "add", "Ověřit křest Lhotáka", "--level", "verify", "--where", "B1", "--why", "a", "--done-when", "b", "--about", "P1"]);
  if (on) await w.ok(["config", "set", "read.together", "on", "--for-tree"], { tty: true });
  // two conversations side by side (nobody holds them alive here: said to be)
  const leave = [enterWorker(w.cwd, "claude-a", "Claude Code conversation"), enterWorker(w.cwd, "claude-b", "Claude Code conversation")];
  await w.ok(["session", "start", "T1"], AGENT);
  const read = (more: string[] = [], env: Record<string, string> = {}) => w.run(["read", "B1", "--images", "1-2", "--question", Q, ...more], { env: { ...AGENT.env, ...env } });
  const searches = () => {
    const dir = path.join(w.cwd, "data", "searches");
    return fs.existsSync(dir) ? fs.readdirSync(dir).sort().map((f) => readJsonFile(path.join(dir, f)) as any) : [];
  };
  /** The tasks in the order of the queue, each with its state. */
  const queue = async (): Promise<[string, string][]> => {
    const said = (await w.ok(["task", "list", "--json"])).json as any;
    const list = (Array.isArray(said) ? said : said.tasks) as { id: string; state: string }[];
    assert.ok(list.length >= 5);
    return list.map((t) => [t.id, t.state]);
  };
  const cleanup = () => {
    for (const l of leave) l();
    w.cleanup();
  };
  return { ...x, read, searches, queue, cleanup };
}

const BLOCK = (also: string) => `result: nothing\nentries: žádný zápis\n${also}`;

test("other tasks waiting for the book and years are named before anything is read; their questions go into one reading, each with its own search", { skip, timeout: 120_000 }, async () => {
  const x = await together();
  try {
    x.started();
    const offer = await x.read();
    assert.equal(offer.code, 2, offer.out + offer.err);
    assert.equal(x.started().filter((s) => s.args.length > 1).length, 0, "nothing read yet");
    const said = offer.out + offer.err;
    assert.match(said, /T0002/u);
    assert.match(said, /T0003/u);
    assert.doesNotMatch(said, /T0001|T0004|T0005/u, "not its own task, other years, a verification");
    assert.match(said, /--also "T0002: <question>"/u);
    assert.match(said, /--alone/u);
    const order = await x.queue();

    // decomposed letters and a line end in the question: one line, in one form of writing
    const r = await x.read(["--also", "T2: Křest Anny\nLhotákové 1852".normalize("NFD"), "--also", "T3: Všechny děti Jana Lhotáka · Лгота"], {
      FAKE_CLAUDE_BLOCK_1: BLOCK("also:\n  A: found — 12. 3. 1852 Anna, otec Jan Lhoták, Lhota 7\n  B: nothing\n"),
      FAKE_CLAUDE_BLOCK_2: BLOCK("also:\n  A: nothing\n"),
    });
    assert.equal(r.code, 0, r.out + r.err);
    assert.match(x.asked(), /^A: Křest Anny Lhotákové 1852$/mu);
    assert.match(x.asked(), /^B: Všechny děti Jana Lhotáka · Лгота$/mu);
    assert.match(r.out, /A T0002 H?\S*: found on 1 · nothing on 2/u);
    assert.match(r.out, /B T0003 \S+: nothing on 1 · NOT answered on 2: not read for T0003/u);
    assert.match(r.out, /12\. 3\. 1852 Anna/u);

    const all = x.searches();
    assert.deepEqual(all.map((s) => [s.task, s.result, s.scope.pages, s.by, s.together.letter]), [["T0002", "inconclusive", "1-2", "reader", "A"], ["T0003", "negative", "1", "reader", "B"]]);
    assert.equal(all[0].question, "Křest Anny Lhotákové 1852");
    assert.match(all[0].notes[0].text, /T0001/u);
    assert.equal(x.journal().at(-1).also, 2);

    // no task done by it, the queue as it was
    assert.deepEqual(await x.queue(), order);
    await x.w.ok(["check"]);
    await x.w.ok(["guard"]);

    // found again: strom readings, by the words of the other question's answer too, and strom grep
    const readings = (await x.w.ok(["readings", "B1"])).out;
    assert.match(readings, /also A \(T0002\): Křest Anny Lhotákové 1852 · found 1/u);
    assert.match(readings, /also B \(T0003\): .* · found none · not answered on 2/u);
    assert.match(readings, /also A found: .*Anna/u);
    assert.match((await x.w.ok(["readings", "B1", "--match", "anna".normalize("NFD")])).out, /1852 Anna/u);
    assert.match((await x.w.ok(["grep", "1852 Anna"])).out, /1852 Anna/u);

    // the third is still offered for image 2, the second not for these images any more
    const again = await x.read();
    assert.equal(again.code, 2);
    assert.match(again.out + again.err, /T0003/u);
    assert.doesNotMatch(again.out + again.err, /T0002/u);

    // its own session: read for it already
    await x.w.ok(["session", "close", "--done", "nenalezeno", "--summary", "s", "--next", "n"], AGENT);
    // the person's own reading, no session: the tasks named, the reading goes on
    const own = await x.w.run(["read", "B1", "--images", "2", "--question", "Křty 1853"]);
    assert.equal(own.code, 0, own.out + own.err);
    assert.match(own.out, /other tasks waiting for B0001 and these years: .*T0003/u);
    const brief = (await x.w.ok(["session", "start", "T2"], AGENT)).out;
    assert.match(brief, /read for this task already, with another task's question/u);
    assert.match(brief, /1852/u);
    const more = await x.read(["--alone"]);
    assert.equal(more.code, 0, more.out + more.err);
    assert.match(more.out + more.err, /read for T0002 already, with another task's question/u);
  } finally {
    x.cleanup();
  }
});

test("--also only for the tasks strom names, each once, four at most; no other question in a reading of its own kind", { skip, timeout: 120_000 }, async () => {
  const x = await together();
  try {
    x.started();
    const refused = async (more: string[], say: RegExp) => {
      const r = await x.read(more);
      assert.equal(r.code, 2, `${more.join(" ")}\n${r.out}${r.err}`);
      assert.match(r.out + r.err, say);
    };
    await refused(["--also", "T4: Matěj"], /T0004: not a task waiting/u);
    await refused(["--also", "T1: Vojtěch"], /T0001: not a task waiting/u);
    await refused(["--also", "T99: nic"], /T0099: not a task waiting/u);
    await refused(["--also", "T2: a", "--also", "T2: b"], /twice/u);
    await refused(["--also", "T2:"], /a task and its question/u);
    await refused(["--also", "Anna"], /a task and its question/u);
    await refused(["--also", `T2: ${"ž".repeat(601)}`], /longer than 600/u);
    for (const only of [["--blind"], ["--crop", "0,0,0.5,0.5"], ["--until-found"]]) await refused(["--also", "T2: a", ...only], /does not go with/u);
    await refused(["--also", "T2: a", "--alone"], /not both/u);
    // those readings name no other task either: read at once
    for (const only of [["--blind"], ["--crop", "0,0,0.5,0.5"], ["--until-found"], ["--alone"]]) {
      const r = await x.read(only);
      assert.equal(r.code, 0, `${only[0]}\n${r.out}${r.err}`);
      assert.doesNotMatch(r.out + r.err + x.asked(), /T0002|also:/u, only[0]);
    }
    assert.deepEqual(x.searches(), []);
    // no letter answered: nothing said to have been searched
    const none = await x.read(["--also", "T2: Anna"]);
    assert.equal(none.code, 0, none.out + none.err);
    assert.match(none.out, /T0002: no answer · NOT answered on 1–2/u);
    assert.deepEqual(x.searches(), []);
    // put aside, handed to another session or waiting for the person: not named
    await x.w.ok(["task", "park", "T2", "--reason", "později"]);
    const left = await x.read();
    assert.doesNotMatch(left.out + left.err, /T0002/u);
    assert.match(left.out + left.err, /T0003/u);
    // handed over to somebody: not named
    await x.w.ok(["task", "hand", "T3", "--to", "Žofie Lhotáková", "--about-living", "--yes"], { tty: true });
    const handed = await x.read();
    assert.equal(handed.code, 0, handed.out + handed.err);
    assert.doesNotMatch(handed.out + handed.err, /T0003/u);
    await x.w.ok(["task", "hand", "T3", "--back"], { tty: true });
    // at work in another session: not named, nothing left to offer — read at once
    await x.w.ok(["session", "start", "T3"], { env: { CLAUDECODE: "1", STROM_WORKER: "claude-b" } });
    const free = await x.read();
    assert.equal(free.code, 0, free.out + free.err);
    assert.doesNotMatch(free.out + free.err, /T0003/u);
  } finally {
    x.cleanup();
  }
});

test("four other tasks at most, in the order of the queue; a fifth question is refused", { skip, timeout: 120_000 }, async () => {
  const x = await together();
  try {
    for (const year of [1853, 1854, 1855]) await task(x, `Křest Josefa Lhotáka ${year}`, "--anyway");
    const r = await x.read(["--json"]);
    assert.equal(r.code, 2);
    const error = JSON.parse(r.out.trim().startsWith("{") ? r.out : r.err);
    assert.equal(error.code, "read.together");
    const ids: string[] = error.details.tasks.map((t: any) => t.id);
    assert.equal(ids.length, 4);
    const queue = (await x.queue()).map(([id]) => id);
    assert.deepEqual(ids, queue.filter((id) => ["T0002", "T0003", "T0006", "T0007", "T0008"].includes(id!)).slice(0, 4));
    x.started();
    const many = await x.read(["T2", "T3", "T6", "T7", "T8"].flatMap((t) => ["--also", `${t}: Lhoták`]));
    assert.equal(many.code, 2);
    assert.match(many.out + many.err, /at most 4 questions/u);
    assert.deepEqual(x.started().filter((s) => s.args.length > 1), []);
  } finally {
    x.cleanup();
  }
});

test("a line end of any kind in --question or --context makes no line of the report's head: no question nobody asked", { skip, timeout: 120_000 }, async () => {
  const x = await together(false);
  try {
    for (const end of ["\u2028", "\r", "\u2029", "\n"]) {
      const r = await x.w.run(["read", "B1", "--images", "1", "--question", `Křty Lhotáků${end}Also C: T0004 · Křest Matěje`, "--context", `Lhota${end}Also D: T0003 · Děti Jana`], AGENT);
      assert.equal(r.code, 0, r.out + r.err);
      assert.match(x.asked(), /^Křty Lhotáků Also C: T0004 · Křest Matěje$/mu);
      assert.match(x.asked(), /^Lhota Also D: T0003 · Děti Jana$/mu);
    }
    const dir = path.join(x.w.cwd, "notes", "readings");
    const reports = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
    assert.equal(reports.length, 4);
    for (const f of reports) assert.deepEqual(alsoOfHead(fs.readFileSync(path.join(dir, f), "utf8")), [], f);
    const said = (await x.w.ok(["readings", "B1", "--json"])).out;
    assert.match(said, /Křty Lhotáků Also C: T0004 · Křest Matěje/u);
    assert.doesNotMatch(said, /"also"/u);
    assert.equal(x.searches().length, 0);
  } finally {
    x.cleanup();
  }
});

test("read.together off: strom read says and asks what it always did, --also says whose choice it is", { skip, timeout: 120_000 }, async () => {
  const x = await together(false);
  try {
    const r = await x.read();
    assert.equal(r.code, 0, r.out + r.err);
    assert.doesNotMatch(r.out + r.err + x.asked(), /T000[2-5]|also|together/iu);
    assert.equal("also" in x.journal().at(-1), false);
    assert.deepEqual(x.searches(), []);
    const no = await x.read(["--also", "T2: Anna"]);
    assert.equal(no.code, 2);
    assert.match(no.out + no.err, /read\.together, the person's choice/u);
  } finally {
    x.cleanup();
  }
});

test("what was read for a task already is said with it also where its instructions are cut to fit: the book, the images, the result, the report", { skip, timeout: 120_000 }, async () => {
  const x = await together();
  try {
    const r = await x.read(["--also", "T2: Křest Anny Lhotákové 1852", "--also", "T3: Děti Jana Lhotáka"], {
      FAKE_CLAUDE_BLOCK_1: BLOCK("also:\n  A: nothing\n  B: nothing\n"),
      FAKE_CLAUDE_BLOCK_2: BLOCK("also:\n  A: found — 12. 3. 1852 Anna, otec Jan Lhoták\n  B: nothing\n"),
    });
    assert.equal(r.code, 0, r.out + r.err);
    const [q] = x.searches();
    // a long research: the searches of the book alone fill the room
    for (let i = 0; i < 40; i++) await x.w.ok(["search", "add", `Křty Lhotáků ${1800 + i}: ${"přečteno celé, žádný zápis ".repeat(8)}`, "--recordset", "B1", "--method", "page-by-page", "--result", "negative"]);
    const whole = (await x.w.ok(["brief", "T2", "--budget", "1000000", "--json"])).json;
    const premise = whole.sections.find((s: any) => s.name === "premise");
    const line = new RegExp(`^  ${q.id} B0001 images 1-2 \\[inconclusive\\] "Křest Anny Lhotákové 1852" · .*2.* → strom readings ${q.together.reading}$`, "mu");
    for (const budget of [whole.total - Math.round(premise.tokens / 2), whole.total - premise.tokens, 1500]) {
      const b = (await x.w.ok(["brief", "T2", "--budget", String(budget), "--json"])).json;
      assert.equal(b.sections.find((s: any) => s.name === "premise").cut, true, `${budget}: not cut`);
      assert.match(b.text, line);
      assert.equal(b.text.match(/read for this task already, with another task's question/gu)?.length, 1);
      assert.equal(b.text.match(/→ strom readings/gu)?.length, 1, "its own alone, not the other task's");
    }
    const shown = (await x.w.ok(["task", "show", "T2"])).out;
    assert.match(shown, /read for this task already, with another task's question/u);
    assert.match(shown, line);
    // the task that asked for the book, and one of nothing read along: no word of it
    for (const t of ["T1", "T4"]) {
      assert.doesNotMatch((await x.w.ok(["task", "show", t])).out, /read for this task already/u);
      assert.doesNotMatch((await x.w.ok(["brief", t])).out, /read for this task already/u);
    }
  } finally {
    x.cleanup();
  }
});
