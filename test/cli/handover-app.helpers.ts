// The Strom app as it hands a task over through the bridge (spec 201 V1), for test/cli/handover-*.test.ts: the made-up
// research of task-cut.helpers.ts, its bridge, and the app paired here — its key put into the test's own settings, as a
// pairing the person confirmed leaves it. Made-up names only (Lhoták, Lhota).

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { openResponse, pairHere, responseBody, sealRequest, type RequestEnvelope } from "../../src/core/devices.ts";
import * as git from "../../src/core/git.ts";
import type { Task } from "../../src/core/model.ts";
import { Tree } from "../../src/core/tree.ts";
import { until, type World } from "../helpers.ts";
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
  get(path: string): Promise<Got>;
  post(path: string, body: unknown): Promise<Got>;
  /** A request sealed by the key of the pairing, its answer opened. */
  sealed(act: string, body: Said): Promise<Got>;
  envelope(act: string, body: Said): RequestEnvelope;
  /** What a preview says, as `expect` of the hand-over. */
  hand(more?: Said, query?: string): Promise<Said>;
  /** A job as it is once `ok` (ended, unless said otherwise). */
  job(id: string, ok?: (j: Said) => boolean): Promise<Said>;
  task(id?: string): Task;
  head(): string;
  files(): string[];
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
  const { url } = (await w.ok(["live", "start", "--json"])).json as { url: string };
  const envelope = (act: string, b: Said) => sealRequest(key, device.id, Date.now(), { m: "POST", p: `device/handover/${act}`, tree: "", b });
  const a: App = {
    w, url, desk, envelope,
    get: (p) => ask("GET", `${url}/${p}`),
    post: (p, body) => ask("POST", `${url}/${p}`, JSON.stringify(body)),
    async sealed(act, body) {
      const e = envelope(act, body);
      const r = await ask("POST", `${url}/device/x`, JSON.stringify(e), { Origin: ORIGIN, "Content-Type": "application/json" });
      if (r.status !== 200) return r;
      const opened = openResponse(key, device.id, e.n, r.json as never)!;
      return { status: opened.s, json: JSON.parse(Buffer.from(responseBody(opened) ?? "{}").toString("utf8")) as Said };
    },
    async hand(more = {}, query = "") {
      const p = await a.get(`handover/preview?task=${more.tasks?.[0] ?? "T0001"}&to=${more.to?.kind ?? "person"}${query}`);
      assert.equal(p.status, 200, JSON.stringify(p.json));
      return { ask: newAsk(), tasks: ["T0001"], to: { kind: "person", name: TO }, expect: { bytes: p.json.bytes, texts: p.json.texts.total }, ...more };
    },
    async job(id, ok = (j) => j.state !== "running") {
      let j: Said = {};
      await until(`the job ${id}`, async () => ok((j = (await a.get(`handover/jobs/${id}`)).json)), { ms: 60_000, every: 60, state: () => j });
      return j;
    },
    task: (id = "T0001") => Tree.open(w.cwd, w.env).get<Task>(id)!,
    head: () => git.head(w.cwd)!,
    files: () => fs.readdirSync(desk).sort(),
  };
  return a;
}

export async function done(a: App): Promise<void> {
  await a.w.run(["live", "stop"]);
  await a.w.cleanup();
}
