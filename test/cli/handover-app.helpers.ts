// The Strom app as it hands a task over through the bridge (spec 201 V1), for test/cli/handover-*.test.ts: the made-up
// research of task-cut.helpers.ts, its bridge, and the app paired here — its key put into the test's own settings, as a
// pairing the person confirmed leaves it. Made-up names only (Lhoták, Lhota).

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { openResponse, pairHere, responseBody, sealRequest, type RequestEnvelope } from "../../src/core/devices.ts";
import * as git from "../../src/core/git.ts";
import type { Task } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { notBusy, until, World } from "../helpers.ts";
import { world, type Raw } from "./task-cut.helpers.ts";

export const TO = "Žofie Lhotáková";
export const ORIGIN = "https://beta.stromapp.info";
export type Said = Record<string, any>;
export interface Got {
  status: number;
  json: Said;
}

export function ask(method: string, url: string, body?: string | Buffer, headers: Record<string, string> = { Origin: ORIGIN }): Promise<Got> {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, agent: false, headers: { ...(body !== undefined ? { "Content-Length": String(Buffer.byteLength(body)) } : {}), ...headers } }, (res) => {
      const parts: Buffer[] = [];
      res.on("data", (c: Buffer) => parts.push(c));
      res.on("end", () => {
        const text = Buffer.concat(parts).toString("utf8");
        try {
          resolve({ status: res.statusCode ?? 0, json: JSON.parse(text) as Said });
        } catch {
          resolve({ status: res.statusCode ?? 0, json: { text } });
        }
      });
    });
    req.on("error", reject);
    req.end(body);
  });
}

export interface App {
  w: World;
  url: string;
  desk: string;
  root: string;
  /** Asked again while the research is busy (notBusy), as `post`; `ask` alone says what the bridge said. */
  get(path: string): Promise<Got>;
  post(path: string, body: unknown): Promise<Got>;
  /** A request sealed by the key of the pairing, its answer opened. */
  sealed(act: string, body: Said): Promise<Got>;
  /** Another request of the paired app: device/<what>. */
  device(what: string, body: Said): Promise<Got>;
  envelope(act: string, body: Said): RequestEnvelope;
  /** What a preview says, as `expect` of the hand-over. */
  hand(more?: Said, query?: string): Promise<Said>;
  /** A job as it is once `ok` (ended, unless said otherwise). */
  job(id: string, ok?: (j: Said) => boolean): Promise<Said>;
  task(id?: string): Task;
  head(): string;
  files(): string[];
  /** The same computer and app at another research of it: its bridge started. */
  at(root: string): Promise<App>;
}

export const newAsk = (): string => crypto.randomUUID();

/** The research with its bridge and the paired app; `done` ends it. */
export async function app(o: { env?: Record<string, string>; change?: (r: Record<string, Raw>) => void; made?: { w: World }; before?: (w: World) => void | Promise<void> } = {}): Promise<App> {
  const { w } = o.made ?? (await world(o.change));
  const desk = path.join(w.env.HOME!, "Desktop");
  fs.mkdirSync(desk, { recursive: true });
  Object.assign(w.env, { STROM_ISOLATED: "1", STROM_NO_OPEN: "1", ...o.env });
  await o.before?.(w);
  const key = crypto.randomBytes(32);
  const device = pairHere(w.env, { key, name: "Počítač Lhotákových" });
  return opened(w, desk, w.cwd, { key, id: device.id });
}

async function opened(w: World, desk: string, root: string, { key, id }: { key: Buffer; id: string }): Promise<App> {
  const { url } = (await w.ok(["live", "start", "--json"], { cwd: root })).json as { url: string };
  const sealing = (what: string, b: Said) => sealRequest(key, id, Date.now(), { m: "POST", p: `device/${what}`, tree: "", b });
  const envelope = (act: string, b: Said) => sealing(`handover/${act}`, b);
  const a: App = {
    w, url, desk, root, envelope,
    get: (p) => notBusy(() => ask("GET", `${url}/${p}`)),
    post: (p, body) => notBusy(() => ask("POST", `${url}/${p}`, JSON.stringify(body))),
    sealed: (act, body) => a.device(`handover/${act}`, body),
    async device(what, body) {
      const e = sealing(what, body);
      const r = await ask("POST", `${url}/device/x`, JSON.stringify(e), { Origin: ORIGIN, "Content-Type": "application/json" });
      if (r.status !== 200) return r;
      const opened = openResponse(key, id, e.n, r.json as never)!;
      return { status: opened.s, json: JSON.parse(Buffer.from(responseBody(opened) ?? "{}").toString("utf8")) as Said };
    },
    async hand(more = {}, query = "") {
      const p = await a.get(`handover/preview?${more.tasks?.length > 1 ? `tasks=${more.tasks.join(",")}` : `task=${more.tasks?.[0] ?? "T0001"}`}&to=${more.to?.kind ?? "person"}${query}`);
      assert.equal(p.status, 200, JSON.stringify(p.json));
      return { ask: newAsk(), tasks: ["T0001"], to: { kind: "person", name: TO }, expect: { bytes: p.json.bytes, texts: p.json.texts.total }, ...more };
    },
    async job(job, ok = (j) => j.state !== "running") {
      let j: Said = {};
      await until(`the job ${job}`, async () => ok((j = (await a.get(`handover/jobs/${job}`)).json)), { ms: 60_000, every: 60, state: () => j });
      return j;
    },
    task: (task = "T0001") => Tree.open(root, w.env).get<Task>(task)!,
    head: () => (git.resetCache(root), git.head(root)!), // (another process commits)
    at: (other) => opened(w, desk, other, { key, id }),
    files: () => fs.readdirSync(desk).sort(),
  };
  return a;
}

export async function done(a: App): Promise<void> {
  await a.w.run(["live", "stop"]);
  await a.w.cleanup();
}

/** A file put aside as the app sends it; its SHA-256. */
export async function putAside(a: App, data: Buffer): Promise<string> {
  const sha = crypto.createHash("sha256").update(data).digest("hex");
  const r = await ask("PUT", `${a.url}/handover/files/${sha}`, data, { Origin: ORIGIN, "Content-Type": "application/zip" });
  assert.ok(r.status === 200 || r.status === 201, JSON.stringify(r.json));
  return sha;
}

/** The research a job opened: its folder. */
export function researchOf(a: App, id: string): string {
  const trees = path.dirname(a.root);
  return fs.readdirSync(trees).map((n) => path.join(trees, n)).find((r) => fs.existsSync(path.join(r, "strom.json")) && JSON.parse(fs.readFileSync(path.join(r, "strom.json"), "utf8")).id === id)!;
}

/** A computer with a research of its own and the app paired: whoever a task is sent to. */
export async function recipient(o: { env?: Record<string, string> } = {}): Promise<App> {
  const w = new World();
  await w.withTree("Zkušební rodina");
  return app({ made: { w }, ...o });
}

export const HOLD = "STROM_TEST_HANDOVER_HOLD";
/** A file a job stands at while it is there. */
export function holding(): { file: string; up: () => void; down: () => void; end: () => void } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom-hold-"));
  const file = path.join(dir, "stoj");
  const up = () => fs.writeFileSync(file, "");
  up();
  return { file, up, down: () => fs.rmSync(file, { force: true }), end: () => fs.rmSync(dir, { recursive: true, force: true }) };
}

/** The small research of a file, opened through the bridge of `a`; its own bridge. */
export async function openedFrom(a: App, pack: Buffer): Promise<App> {
  const job = await a.job((await a.sealed("open", { ask: newAsk(), file: await putAside(a, pack) })).json.job);
  assert.equal(job.state, "done", JSON.stringify(job));
  return a.at(researchOf(a, job.research.id));
}
