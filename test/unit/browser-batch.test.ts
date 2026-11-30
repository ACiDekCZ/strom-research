// Batches of images through the agent's browser, paced by strom (spec 155 story 6): the script of one plan in the
// archive's tab — each image's page loaded in a frame of the tab at the slot the limiter reserved, never earlier, its
// viewer's image saved; stopped at the first image the archive does not give, at a page that does not open in a frame.
// strom's choice of batch or one at a time (K6.2), the size growing and falling (K6.3), the slots reserved, given back
// and shared by two sessions (K6.1). The tab is played here: its clock, its frames, a viewer of one image a page —
// never a network.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { WAIT_CALL_MS } from "../../src/core/browser.ts";
import { BATCH_MIN, BATCH_RECOVER, batchAfter, batchCall, batchCallAnswer, batchChoice, batchMarkOf, batchScript, loadBatch, nextBatchSize, noteFramesRefused, noteHostAnswer, parseBatchAnswer, parseBatchCall, putBatch, stopOf } from "../../src/core/browserbatch.ts";
import { BROWSER_PACE, releaseSlots, reserveSlots } from "../../src/core/net.ts";

const ORIGIN = "https://archive.example";
const PAGE = (n: number) => `${ORIGIN}/scan/9001?img=${n}`;
const START = Date.parse("2026-11-10T09:30:00Z");
const FILE = (n: number) => `strom-3f2a9c1b-T0007-${String(n).padStart(4, "0")}`;

interface PageSays {
  /** The archive's answer to the page (its navigation's status). */
  status?: number;
  /** Its check whether a person is there. */
  check?: boolean;
  /** The page does not open in a frame (X-Frame-Options, frame-ancestors): the frame's document not the page's. */
  noFrame?: boolean;
  /** It shows another page than the one asked. */
  elsewhere?: string;
  /** It goes to another site (a login, a check elsewhere): the browser says so in the frames' box (its frame-src). */
  away?: string;
  /** …only after its load event, a moment later (as the browser may say it). */
  awayLate?: boolean;
}

interface Tab {
  lines: string[];
  saved: { name: string; at: number }[];
  /** Each frame the script opened: its page, when (ms from the start). */
  loads: { url: string; at: number }[];
  /** The rules of each box of frames the script opened in the tab (its Content-Security-Policy). */
  boxes: string[];
}

/**
 * The plan's script run in a tab on `on` (default image `first`'s page) — the first call, then the same call (resume) while it
 * answers "strom-batch working …". `says`: what the archive's page of an image does.
 */
async function tab(items: { n: number; at: number; here?: boolean; pause?: number }[], o: { on?: string; says?: Record<number, PageSays>; calls?: number; resumeOnly?: boolean; gap?: number } = {}): Promise<Tab> {
  let clock = START;
  let timers: { at: number; f: () => void }[] = [];
  let kicked = false;
  const step = () => {
    kicked = false;
    if (!timers.length) return;
    const next = timers.reduce((x, y) => (y.at < x.at ? y : x));
    timers = timers.filter((x) => x !== next);
    clock = Math.max(clock, next.at);
    next.f();
    kick();
  };
  const kick = () => {
    if (kicked) return;
    kicked = true;
    setImmediate(step);
  };
  const setTimeout = (f: () => void, ms: number) => {
    if (ms >= 60_000) return; // a saved file's address let go later: not waited for
    timers.push({ at: clock + ms, f });
    kick();
  };
  const saved: Tab["saved"] = [];
  const loads: Tab["loads"] = [];
  const boxes: Tab["boxes"] = [];
  const blobs = new Map<string, Blob>();
  // the tab's URL: an address read as ever, a saved image's address its own
  const URLs = class extends URL {
    static override createObjectURL = (b: Blob) => (blobs.set(`blob:${blobs.size}`, b), `blob:${blobs.size - 1}`);
    static override revokeObjectURL = () => undefined;
  };

  /** A page of the archive: its window (a viewer of one image), its document. */
  const page = (href: string, says: PageSays = {}) => {
    let size = { x: 900, y: 560 };
    const canvas = { width: 900, height: 560, clientWidth: 900, getContext: () => ({}) };
    const rect = (x: number, y: number, w: number, h: number) => ({ x, y, w, h, getTopLeft: () => ({ x, y }), getBottomRight: () => ({ x: x + w, y: y + h }) });
    const item = { source: { dimensions: { x: 6000, y: 4000 } }, getFullyLoaded: () => true, imageToViewportRectangle: (x: number, y: number, w: number, h: number) => rect(x / 6000, y / 6000, w / 6000, h / 6000) };
    let style: string | null = "width:100%;height:560px";
    const element = {
      getAttribute: () => style,
      setAttribute: (_: string, v: string) => (style = v),
      removeAttribute: () => (style = null),
      style: {
        get cssText() {
          return style ?? "";
        },
        set cssText(v: string) {
          style = v;
          const w = [...v.matchAll(/;width:(\d+)px/g)].at(-1);
          const h = [...v.matchAll(/;height:(\d+)px/g)].at(-1);
          if (w && h) {
            size = { x: Number(w[1]), y: Number(h[1]) };
            canvas.width = canvas.clientWidth = size.x;
            canvas.height = size.y;
          }
        },
      },
    };
    class Viewer {
      element = element;
      drawer = { canvas };
      imageLoader = { jobsInProgress: 0 };
      tileSources = ["/tiles/1.dzi"];
      world = { getItemCount: () => 1, getItemAt: () => item };
      viewport = { getContainerSize: () => size, fitBounds: () => undefined, pixelFromPoint: (p: { x: number; y: number }) => ({ x: p.x * size.x, y: p.y * size.x }), goHome: () => undefined };
      currentPage = () => 0;
      goToPage = () => undefined;
      addHandler = () => undefined;
      removeHandler = () => undefined;
    }
    const shown = says.elsewhere ?? href;
    const u = new URL(shown);
    const document: Record<string, unknown> = {
      visibilityState: "visible",
      location: { origin: u.origin, pathname: u.pathname, search: u.search, hash: u.hash, href: shown },
      body: { appendChild: (el: { attached?: () => void }) => el.attached?.() },
      images: [],
      querySelectorAll: () => [],
      querySelector: (sel: string) => (says.check && sel.includes("altcha-widget") ? { tagName: "ALTCHA-WIDGET", getBoundingClientRect: () => ({ width: 0 }) } : null),
      createElement: (kind: string) => {
        if (kind === "canvas") {
          const c = { width: 0, height: 0, getContext: () => ({ drawImage: () => undefined }), toBlob: (cb: (b: Blob) => void) => cb(new Blob([new Uint8Array(c.width * 3)], { type: "image/jpeg" })) };
          return c;
        }
        if (kind === "iframe") return box();
        const a = { href: "", download: "", remove: () => undefined, click: () => blobs.has(a.href) && saved.push({ name: a.download, at: clock - START }) };
        return a;
      },
    };
    const entries = [{ responseStatus: says.status ?? 200 }];
    const window: Record<string, unknown> = says.check
      ? { devicePixelRatio: 1, requestAnimationFrame: (f: () => void) => setTimeout(f, 16), performance: { getEntriesByType: () => entries } }
      : { OpenSeadragon: { Viewer }, viewer: new Viewer(), devicePixelRatio: 1, requestAnimationFrame: (f: () => void) => setTimeout(f, 16), performance: { getEntriesByType: () => entries } };
    return { window, document };
  };
  // the box of the frames in the tab: a blank page of the archive's own, its rules, the browser's word of a frame it did not show
  const box = () => {
    const said: ((e: { effectiveDirective: string; blockedURI: string }) => void)[] = [];
    const bd = {
      head: { appendChild: (m: { httpEquiv: string; content: string }) => m.httpEquiv === "Content-Security-Policy" && boxes.push(m.content) },
      documentElement: { style: { cssText: "" } },
      body: { style: { cssText: "" }, appendChild: (el: { attached?: () => void }) => el.attached?.() },
      addEventListener: (kind: string, h: (typeof said)[number]) => kind === "securitypolicyviolation" && said.push(h),
      createElement: (kind: string) => (kind === "iframe" ? frame(said) : { httpEquiv: "", content: "" }),
    };
    return { style: { cssText: "" }, contentDocument: bd, remove: () => undefined };
  };
  // a frame of the tab: its page loaded a while after it is in the document (600 ms), its load event then
  const frame = (violations: ((e: { effectiveDirective: string; blockedURI: string }) => void)[]) => {
    const listeners: (() => void)[] = [];
    const f: Record<string, unknown> = {
      style: { cssText: "" },
      setAttribute: () => undefined,
      addEventListener: (_: string, h: () => void) => listeners.push(h),
      remove: () => undefined,
      src: "",
      contentDocument: null,
      contentWindow: null,
      attached: () => {
        const url = String(f.src);
        loads.push({ url, at: clock - START });
        setTimeout(() => {
          const n = Number(new URL(url).searchParams.get("img"));
          const says = o.says?.[n] ?? {};
          // gone to another site: not shown in the box (its frame-src), the browser's error page instead — said once
          const away = () => violations.forEach((h) => h({ effectiveDirective: "frame-src", blockedURI: says.away! }));
          if (says.away && !says.awayLate) away();
          if (says.away && says.awayLate) setTimeout(away, 300);
          if (!says.noFrame && !says.away) {
            const p = page(url, says);
            f.contentDocument = p.document;
            f.contentWindow = p.window;
          }
          for (const h of listeners) h();
        }, 600);
      },
    };
    return f;
  };
  const href = o.on ?? PAGE(items[0]!.n);
  const top = page(href, o.says?.[items[0]!.n] ?? {});
  const u = new URL(href);
  const AsyncFunction = Object.getPrototypeOf(async () => undefined).constructor;
  // the tab's clock: Date.now() and new Date(t) (a time said in clock time)
  const FakeDate = class extends Date {
    static override now() {
      return clock;
    }
  };
  const call = (text: string) =>
    new AsyncFunction("location", "document", "URL", "setTimeout", "window", "Date", `return ${text}`)({ origin: u.origin, pathname: u.pathname, search: u.search, hash: u.hash, href }, top.document, URLs, setTimeout, top.window, FakeDate) as Promise<string>;
  const plan = { task: "T0007", key: "k1", origin: ORIGIN, until: START + 3_600_000, gap: o.gap ?? 5_000, items: items.map((i) => ({ ...i, url: PAGE(i.n), file: FILE(i.n) })) };
  const lines: string[] = [];
  for (let i = 0; i < (o.calls ?? 60); i++) {
    lines.push(String(await call(batchScript({ ...plan, resume: !!o.resumeOnly || i > 0 }))));
    if (!lines.at(-1)!.startsWith("strom-batch working")) break;
  }
  return { lines, saved, loads, boxes };
}

/** Images a–z: the first the tab shows (`here`), the rest at slots `gap` apart from 6 s on. */
const slots = (a: number, z: number, gap = 6_000, here = true) => Array.from({ length: z - a + 1 }, (_, i) => ({ n: a + i, at: START + (here ? i : i + 1) * gap, ...(here && i === 0 ? { here: true } : {}) }));

test("a batch of five: the tab's own image at once, each other image's page in a frame of the tab at its slot (never earlier), each saved under its name; the call answers within its time and the same call goes on", async () => {
  const r = await tab(slots(40, 44, 10_000));
  const last = r.lines.at(-1)!;
  assert.match(last, /^strom-batch over 40:200:\d+:\d+ 41:200:\d+:\d+ 42:200:\d+:\d+ 43:200:\d+:\d+ 44:200:\d+:\d+$/u, last);
  assert.deepEqual(r.saved.map((s) => s.name), [40, 41, 42, 43, 44].map((n) => `${FILE(n)}.jpg`));
  assert.deepEqual(r.loads.map((l) => l.url), [41, 42, 43, 44].map(PAGE), "the tab's own image needs no frame");
  for (const [i, l] of r.loads.entries()) assert.ok(l.at >= (i + 1) * 10_000, `image ${41 + i}'s page at ${l.at} ms, its slot ${(i + 1) * 10_000}`);
  assert.ok(r.lines.length >= 2, "40 s of slots never in one call");
  assert.match(r.lines[0]!, /^strom-batch working 40:200:\d+:\d+[ \d:]* — \d of 5 so far(, the next at \d\d:\d\d)?: the same call again in this tab$/u, r.lines[0]);
  assert.ok(WAIT_CALL_MS <= 35_000, "Claude in Chrome ends a call at 40 s");
  // nothing a browser tool holds back in an answer: no address, no "=" with "&" or ";", nothing long and encoded
  for (const l of r.lines) assert.doesNotMatch(l, /https?:|=|&|;|[A-Za-z0-9+/]{20,}/u, l);
  const got = parseBatchAnswer(last);
  assert.equal(got.kind, "over");
  assert.deepEqual(got.results.map((x) => [x.n, x.status]), [[40, 200], [41, 200], [42, 200], [43, 200], [44, 200]]);
});

test("a plan's script run late (auto mode: its plan given by a command before the call): its slots passed, each image's page still its own pause after the one before — a pause after so many in a row too — never the floor alone", async () => {
  // slots from a minute before the call: 41–43 6 s apart, a pause of 3 minutes after 43 (twenty in a row), 44 6 s after
  const at = [0, 6_000, 12_000, 192_000, 198_000].map((x) => START - 60_000 + x);
  const items = [40, 41, 42, 43, 44].map((n, i) => ({ n, at: at[i]!, ...(i === 0 ? { here: true } : {}), ...(i > 1 ? { pause: at[i]! - at[i - 1]! } : {}) }));
  const r = await tab(items, { gap: 6_000 });
  assert.match(r.lines.at(-1)!, /^strom-batch over 40:200/u, r.lines.at(-1));
  const t = r.loads.map((l) => l.at);
  assert.equal(t.length, 4);
  assert.ok(t[1]! - t[0]! >= 6_000 && t[2]! - t[1]! >= 180_000 && t[3]! - t[2]! >= 6_000, `the pace kept though late: ${t.join(", ")}`);
});

test("the archive refuses an image's page (HTTP 429): the batch stops there — those before it saved, no page after it asked", async () => {
  const r = await tab(slots(40, 44), { says: { 42: { status: 429 } } });
  const last = r.lines.at(-1)!;
  assert.match(last, /^strom-batch over 40:200:\d+:\d+ 41:200:\d+:\d+ 42:429 — image 42: the archive answered HTTP 429$/u, last);
  assert.deepEqual(r.saved.map((s) => s.name), [`${FILE(40)}.jpg`, `${FILE(41)}.jpg`]);
  assert.deepEqual(r.loads.map((l) => l.url), [PAGE(41), PAGE(42)]);
  assert.equal(stopOf(parseBatchAnswer(last).results.at(-1)!), 429);
});

test("the archive's check whether a person is there in a frame: stopped there, said as its check — never passed", async () => {
  const r = await tab(slots(40, 43), { says: { 41: { check: true } } });
  assert.match(r.lines.at(-1)!, /^strom-batch over 40:200:\d+:\d+ 41:check — image 41: the archive's check whether a person is there$/u);
  assert.deepEqual(r.saved.map((s) => s.name), [`${FILE(40)}.jpg`]);
  assert.equal(stopOf(parseBatchAnswer(r.lines.at(-1)!).results.at(-1)!), "check");
});

test("a page that does not open in a frame of its tab: stopped at once, said so (strom goes one at a time there from then on)", async () => {
  const r = await tab(slots(40, 43), { says: { 41: { noFrame: true } } });
  assert.match(r.lines.at(-1)!, /^strom-batch over 40:200:\d+:\d+ 41:frame — image 41: the archive's page does not open in a frame of its own tab$/u);
  assert.equal(parseBatchAnswer(r.lines.at(-1)!).results.at(-1)!.frame, true);
  // another page shown than the image's (a redirect to the book's first page): failed, nothing saved under its name
  const other = await tab(slots(40, 42), { says: { 41: { elsewhere: PAGE(1) } } });
  assert.match(other.lines.at(-1)!, /^strom-batch over 40:200:\d+:\d+ 41:failed — image 41: the archive showed another page than the image's$/u);
  assert.equal(other.saved.length, 1);
});

test("a page that goes to another site in its frame (a login, a check elsewhere) is said as gone there — never as a page the archive refuses to show in a frame", async () => {
  const r = await tab(slots(40, 43), { says: { 41: { away: "https://login.example" } } });
  assert.match(r.lines.at(-1)!, /^strom-batch over 40:200:\d+:\d+ 41:away — image 41: its page went to https:\/\/login\.example — not the archive's page \(a login or a check there\?\)$/u, r.lines.at(-1));
  const res = parseBatchAnswer(r.lines.at(-1)!).results.at(-1)!;
  assert.equal(res.away, true);
  assert.equal(res.frame, undefined);
  assert.equal(stopOf(res), undefined);
  assert.deepEqual(r.loads.map((l) => l.url), [PAGE(41)], "no page after it asked");
  assert.deepEqual(r.boxes, ["frame-src 'self'"], "one box of the archive's own for the plan's frames, only its pages shown there");
  // the browser says it only after the frame's load event: waited for, still gone there
  const late = await tab(slots(40, 42), { says: { 41: { away: "https://login.example", awayLate: true } } });
  assert.match(late.lines.at(-1)!, / 41:away — image 41: its page went to https:\/\/login\.example/u, late.lines.at(-1));
});

test("a plan no longer at work in the tab (reloaded, left) is lost — never begun again from a later call; a tab of another site does nothing", async () => {
  const lost = await tab(slots(40, 42), { resumeOnly: true });
  assert.match(lost.lines.at(-1)!, /^strom-batch lost — /u);
  assert.deepEqual(lost.saved, []);
  const elsewhere = await tab(slots(40, 42), { on: "https://other.example/x" });
  assert.match(elsewhere.lines.at(-1)!, /^strom: this tab is not on https:\/\/archive\.example — navigate it to the page of image 40/u);
  assert.deepEqual(elsewhere.saved, []);
});

test("the batch's call: the same short line every time, its mark read back; a call with anything else is no batch's", () => {
  const c = batchCall("T0007");
  assert.ok(c.length < 300, c);
  assert.deepEqual(parseBatchCall(c), { task: "T0007" });
  assert.equal(parseBatchCall(`${c}; fetch("/x")`), undefined);
  assert.equal(parseBatchCall("/* strom-batch T0007 */ document.title"), undefined);
  assert.equal(batchMarkOf(batchScript({ task: "T0007", key: "k", origin: ORIGIN, until: START, gap: 1, resume: false, items: [{ n: 1, url: PAGE(1), file: FILE(1), at: START }] })), "T0007");
  assert.deepEqual(parseBatchAnswer('"strom-batch over 7:200:12 8:503 9:login — image 8: …"').results, [{ n: 7, status: 200, bytes: 12 }, { n: 8, status: 503 }, { n: 9, stop: "login" }]);
  assert.deepEqual(parseBatchAnswer("strom-batch over 7:200:12:14 8:200:12:3").results, [{ n: 7, status: 200, bytes: 12, age: 14 }, { n: 8, status: 200, bytes: 12, age: 3 }], "a saved image's age as the answer was given");
  assert.equal(parseBatchAnswer("[BLOCKED: Cookie/query string data]").kind, undefined);
});

test("K6.3: a batch grows 5 → 10 → the pace's in a row (20) and stays there; after a problem one image a batch until three came in a row, then it grows again", () => {
  const pace = BROWSER_PACE;
  const sizes: number[] = [];
  let st = { size: 0, okRun: 0, troubled: false };
  for (let i = 0; i < 5; i++) {
    const s = nextBatchSize(st, pace);
    sizes.push(s);
    st = { ...st, size: s, okRun: st.okRun + s };
  }
  assert.deepEqual(sizes, [5, 10, 20, 20, 20]);
  assert.equal(pace.burst, 20);
  // a problem: one at a time
  st = { size: 20, okRun: 0, troubled: true };
  const after: number[] = [];
  for (let i = 0; i < 5; i++) {
    const s = nextBatchSize(st, pace);
    after.push(s);
    st = { ...st, size: s, okRun: st.okRun + s };
  }
  assert.deepEqual(after, [1, 1, 1, 5, 10]);
  assert.equal(BATCH_RECOVER, 3);
  // a pace of fewer in a row: never more than it
  assert.equal(nextBatchSize({ size: 10, okRun: 20 }, { burst: 8 }), 8);
  assert.equal(nextBatchSize({ size: 0, okRun: 0 }, {}), 5);
});

test("K6.2: strom alone decides batch or one at a time — one at a time for another agent, --full, fewer than five images (ranges with a gap batch as a range: 1130), a slowly drawn tab, a host whose pages do not open in a frame, no session; a trial of one first in a session, of three after a problem or a slowing down", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "strom-batch-"));
  const net = path.join(root, "net");
  try {
    fs.mkdirSync(path.join(root, ".strom"));
    const session = { started: new Date(START - 60_000).toISOString() };
    const ns = [40, 41, 42, 43, 44, 45];
    const base = { host: "archive.example", recordset: "B1", ns, session, claude: true, netDir: net, now: START };
    assert.deepEqual(batchChoice(root, { ...base, claude: false }), { batch: false, why: "tool" }, "Codex: one at a time, no error");
    assert.deepEqual(batchChoice(root, { ...base, full: true }), { batch: false, why: "tool" });
    // a gap between them changes nothing (1130): each image's page is known — the trial first, as for a range
    assert.deepEqual(batchChoice(root, { ...base, ns: [40, 41, 43, 44, 45] }), { batch: false, trial: 1, why: "first" }, "ranges with a gap: no \"not in a row\" any more");
    assert.deepEqual(batchChoice(root, { ...base, ns: [40, 41, 42, 43] }), { batch: false, why: "few" }, `shorter than ${BATCH_MIN}`);
    assert.deepEqual(batchChoice(root, { ...base, tileWait: true }), { batch: false, why: "tileWait" });
    const { session: _s, ...noSession } = base;
    assert.deepEqual(batchChoice(root, noSession), { batch: false, why: "no session" });
    // nothing of the book saved in this session yet: one image first, one at a time
    assert.deepEqual(batchChoice(root, base), { batch: false, trial: 1, why: "first" });
    const saves = path.join(root, ".strom", "browser-saves.json");
    const rec = (n: number, at: number) => ({ task: "T0007", n, recordset: "B1", host: "archive.example", url: PAGE(n), file: FILE(n), at, answers: true, answer: { at, saved: true } });
    // a save before the session began counts not
    fs.writeFileSync(saves, JSON.stringify([rec(39, START - 3_600_000)]));
    assert.deepEqual(batchChoice(root, base), { batch: false, trial: 1, why: "first" });
    fs.writeFileSync(saves, JSON.stringify([rec(39, START - 10_000)]));
    assert.deepEqual(batchChoice(root, base), { batch: true });
    // a problem of the host: three in a row first, one at a time
    noteHostAnswer(root, "archive.example", false, START - 5_000);
    assert.deepEqual(batchChoice(root, base), { batch: false, trial: 3, why: "problem" });
    noteHostAnswer(root, "archive.example", true, START - 4_000);
    assert.deepEqual(batchChoice(root, base), { batch: false, trial: 2, why: "problem" });
    noteHostAnswer(root, "archive.example", true, START - 3_000);
    noteHostAnswer(root, "archive.example", true, START - 2_000);
    assert.deepEqual(batchChoice(root, base), { batch: true });
    // the host slowing strom down (its answers slower): one at a time until three came in a row
    fs.mkdirSync(net, { recursive: true });
    fs.writeFileSync(path.join(net, "other.example.json"), JSON.stringify({ recent: [], slowdown: 2 }));
    fs.writeFileSync(saves, JSON.stringify([{ ...rec(39, START - 10_000), host: "other.example" }]));
    assert.deepEqual(batchChoice(root, { ...base, host: "other.example" }), { batch: false, trial: 3, why: "slowed" });
    // pages that did not open in a frame: one at a time there, for a month
    noteFramesRefused(root, "archive.example", START - 1000);
    fs.writeFileSync(saves, JSON.stringify([rec(39, START - 10_000)]));
    assert.deepEqual(batchChoice(root, base), { batch: false, why: "frames" });
    assert.deepEqual(batchChoice(root, { ...base, now: START + 31 * 24 * 3600_000, session: { started: new Date(START - 60_000).toISOString() } }), { batch: true });
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("K6.1: a batch's slots reserved at once at a person's pace through the browser, its pause after twenty in a row; those it did not use given back — a second session's batch gets them, never a slot closer than the pace to another", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-batch-net-"));
  try {
    const pace = { ...BROWSER_PACE, jitterMs: 0 };
    const asked = { minIntervalMs: pace.minIntervalMs, perHour: pace.perHour, source: "a person's pace (a batch of strom media save)" };
    const now = () => START;
    const a = reserveSlots(dir, "archive.example", asked, 20, { human: pace, now });
    assert.equal(a.length, 20);
    for (let i = 1; i < a.length; i++) assert.ok(a[i]! - a[i - 1]! >= 5_000, `${a[i]! - a[i - 1]!} ms`);
    // the 21st in a row: after the pause (3 min)
    const b = reserveSlots(dir, "archive.example", asked, 1, { human: pace, now });
    assert.ok(b[0]! - a.at(-1)! >= 180_000, `${b[0]! - a.at(-1)!} ms after the twentieth`);
    // the first batch stopped after its fifth: the fifteen it did not use given back (and the one after the pause too)
    assert.equal(releaseSlots(dir, "archive.example", [...a.slice(5), ...b], { now: () => a[4]! + 1 }), 16);
    assert.equal(releaseSlots(dir, "archive.example", a.slice(5), { now: () => a[4]! + 1 }), 0, "given back once");
    // a second session's batch: right after the fifth, at the pace — never at the same time as one kept
    const c = reserveSlots(dir, "archive.example", asked, 5, { human: pace, now: () => a[4]! + 1 });
    assert.ok(c[0]! >= a[4]! + 5_000 && c[0]! <= a[5]!, `${c[0]! - a[4]!} ms after the fifth kept`);
    // two sessions at once: their slots never closer than the pace, wherever they fall
    const d = reserveSlots(dir, "archive.example", asked, 5, { human: pace, now: () => a[4]! + 2 });
    const all = [...a.slice(0, 5), ...c, ...d].sort((x, y) => x - y);
    for (let i = 1; i < all.length; i++) assert.ok(all[i]! - all[i - 1]! >= 5_000, `${all[i]! - all[i - 1]!} ms between two sessions' slots`);
    // a time of another's never given back by a batch that did not reserve it (not one of its own: nothing)
    assert.equal(releaseSlots(dir, "archive.example", [c[0]! + 1], { now: () => a[4]! + 3 }), 0);
    // past slots stay counted (they went to the archive)
    assert.equal(releaseSlots(dir, "archive.example", a.slice(0, 5), { now: () => a[4]! + 4 }), 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("a script run late (auto mode: its plan from a command before the call): the next plan's pause after so many in a row counts from the archive's real requests — at the boundary of two plans and in the middle of one — never from slots already passed", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "strom-batch-late-"));
  try {
    const downloads = path.join(root, "downloads");
    fs.mkdirSync(downloads);
    fs.mkdirSync(path.join(root, ".strom"));
    const items = Array.from({ length: 12 }, (_, i) => ({ n: i + 1, url: PAGE(i + 1), file: FILE(i + 1) }));
    // each image's file came (never taken for held back by the browser)
    for (const i of items) fs.writeFileSync(path.join(downloads, `${i.file}.jpg`), "jpg");
    const base = Math.floor(Date.now() / 1000) * 1000;
    const run = (task: string, pace: { burst: number }, o: { troubled?: boolean; late: number }) => {
      const c = (now: number) => ({ root, netDir: path.join(root, "net", task), pace: { minIntervalMs: 5_000, perHour: 120, burstPauseMs: 180_000, ...pace }, downloads, registered: () => new Set<number>(), runs: (n: number[]) => n.join(","), runsArg: (n: number[]) => n.join(","), now, input: {} });
      putBatch(root, { task, recordset: "B0001", host: "archive.example", origin: ORIGIN, items, at: [`${ORIGIN}/scan/9001?img={n}`], given: base, until: base + 3_600_000, size: 0, okRun: o.troubled ? BATCH_RECOVER - 1 : 0, ...(o.troubled ? { troubled: true } : {}), last: base });
      // the first plan: its slots reserved now, its script run `late` ms after them — each page then, its image saved a second later
      assert.ok(batchCallAnswer({ task }, c(base)).input);
      const first = loadBatch(root, task)!.plan!.items;
      const loads = first.map((i) => i.at + o.late);
      const answered = loads.at(-1)! + 2_000;
      const said = batchAfter(task, `strom-batch over ${first.map((i, x) => `${i.n}:200:41234:${Math.round((answered - loads[x]! - 1_000) / 1000)}`).join(" ")}`, c(answered));
      assert.match(String(said), /saved in this batch, \d+ left/u, said);
      // the agent's next strom media save --next-batch, 10 s after the script's answer
      assert.ok(batchCallAnswer({ task }, c(answered + 10_000)).input);
      return { loads, next: loadBatch(root, task)!.plan!.items.map((i) => i.at) };
    };
    // at the boundary: three in a row (the plan's three, 40 s late as measured in a run), the next plan's first only
    // after the pause — 180 s from the third's real request, never 140 s
    const boundary = run("T0001", { burst: 3 }, { late: 40_000 });
    assert.equal(boundary.loads.length, 3);
    assert.ok(boundary.next[0]! - boundary.loads.at(-1)! >= 180_000, `${(boundary.next[0]! - boundary.loads.at(-1)!) / 1000} s after the third in a row`);
    // in the middle: one image (after a problem), its script 200 s late; the next plan of four — the fourth in a row
    // (that one and three of the next) is its third, its pause before the plan's fourth, never a fifth in a row
    const middle = run("T0002", { burst: 4 }, { troubled: true, late: 200_000 });
    assert.equal(middle.loads.length, 1);
    assert.equal(middle.next.length, 4);
    for (let i = 1; i < 3; i++) assert.ok(middle.next[i]! - middle.next[i - 1]! >= 5_000);
    assert.ok(middle.next[0]! - middle.loads[0]! >= 5_000);
    assert.ok(middle.next[3]! - middle.next[2]! >= 180_000, `${(middle.next[3]! - middle.next[2]!) / 1000} s before the fifth in a row`);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});
