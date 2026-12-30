// A device of the home network in a test: paired with a research's bridge as the Strom app pairs, it asks through the
// real gateway (POST /device/x, sealed with its key) and follows its stream (GET /device/events). The phone's server on
// the loopback alone, the app's site a stand-in on 127.0.0.1 — never the internet, never the home network.

import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import path from "node:path";
import { until, type World } from "./helpers.ts";
import { b64url, deviceKey, eventsProof, fromB64url, openEvent, openPair, openResponse, pairProof, responseBody, sealMediaBody, sealRequest, type DeviceRequest, type StreamEvent } from "../src/core/devices.ts";

const VERSION = "3.99.0";

const portOf = (s: net.Server) => (s.address() as net.AddressInfo).port;
const listening = (s: net.Server) => new Promise<number>((ok, no) => void s.on("error", no).listen(0, "127.0.0.1", () => ok(portOf(s))));

async function freePort(): Promise<number> {
  const s = net.createServer();
  const port = await listening(s);
  await new Promise<void>((ok) => s.close(() => ok()));
  return port;
}

function ask(method: string, url: string, body: string | Buffer | undefined, headers: Record<string, string>): Promise<{ status: number; json: any; text: string }> {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method, agent: false, headers: { ...(body !== undefined ? { "Content-Length": String(Buffer.byteLength(body)) } : {}), ...headers } }, (res) => {
      let text = "";
      res.setEncoding("utf8");
      res.on("data", (d: string) => (text += d));
      res.on("end", () => resolve({ status: res.statusCode ?? 0, text, json: /^\s*[[{]/.test(text) ? JSON.parse(text) : undefined }));
    });
    req.on("error", reject);
    req.end(body);
  });
}

export interface PairedDevice {
  id: string;
  /** A request in the tunnel: what the gateway answered inside it (its status, its body as text and read). */
  x(m: DeviceRequest["m"], p: string, b?: unknown, q?: DeviceRequest["q"], h?: Record<string, string>): Promise<{ status: number; body: any; text: string; headers: Record<string, string> }>;
  /** A file sent in sealed blocks (PUT /device/media/<sha>), its blocks from `from`+1 to `to`; what was answered inside. */
  put(file: Buffer, o?: { meta?: Record<string, string>; from?: number; to?: number; size?: number; sha?: string }): Promise<{ status: number; body: any; text: string; headers: Record<string, string> }>;
  /** The request of such a file as a test sends it by itself: where, its headers and sealed body, how its answer opens. */
  sealed(file: Buffer, o?: { meta?: Record<string, string>; from?: number; to?: number; size?: number; sha?: string }): { url: string; headers: Record<string, string>; body: Buffer; sha: string; read(answer: any): { status: number; body: any; text: string; headers: Record<string, string> } };
  /** The stream followed: its events as they come. */
  follow(): Promise<{ events: StreamEvent[]; close: () => void }>;
}

/** What a world's bridge needs for devices, before it starts: the setting on, a port of its own, everything of the loopback. */
export async function devicesOn(w: World): Promise<{ origin: string; close: () => Promise<void> }> {
  const files: Record<string, [string, string]> = {
    "/run/index.html": ["text/html; charset=utf-8", `<!doctype html><html><head><link rel="manifest" href="manifest.json"><title>Strom</title></head><body><span id="about-version">${VERSION}</span></body></html>`],
    "/run/manifest.json": ["application/manifest+json", JSON.stringify({ name: "Strom", start_url: "./", scope: "./", icons: [] })],
  };
  const site = http.createServer((req, res) => {
    const f = files[req.url ?? ""];
    res.writeHead(f ? 200 : 404, { "Content-Type": f?.[0] ?? "text/plain" }).end(f?.[1] ?? "not here");
  });
  const port = await listening(site);
  Object.assign(w.env, { STROM_ISOLATED: "1", STROM_TERMINAL_TEST: "script", STROM_PHONE_TEST_ANSWER: "yes", STROM_PHONE_TEST_ANSWER_MS: "200", STROM_DEVICE_APP_GATE: VERSION, STROM_DEVICE_LOCAL_NAME: "lhota-pc" });
  await w.ok(["config", "set", "devices.mode", "on"], { tty: true });
  fs.writeFileSync(path.join(w.env.STROM_CONFIG_DIR!, "phone.json"), JSON.stringify({ on: false, port: await freePort() }));
  return {
    origin: `http://127.0.0.1:${port}`,
    close: () =>
      new Promise<void>((ok) => {
        site.closeAllConnections();
        site.close(() => ok());
      }),
  };
}

/** A phone paired with the bridge at `url` (its app the stand-in at `origin`), at the research `of` (its id; the first one otherwise). */
export async function pairDevice(url: string, origin: string, of?: string): Promise<PairedDevice> {
  const app = { Origin: origin, "X-Strom-App-Version": VERSION, "Content-Type": "text/plain;charset=UTF-8" };
  const good = async (what: string, r: Promise<{ status: number; json: any; text: string }>) => {
    const got = await r;
    if (got.status !== 200) throw new Error(`${what}: ${got.status} ${got.text}`);
    return got.json;
  };
  await good("phone/on", ask("POST", `${url}/phone/on`, "{}", app));
  let address = "";
  await until("the phone's server", async () => !!(address = (await ask("GET", `${url}/phone`, undefined, app)).json?.addresses?.[0]?.url ?? ""), { ms: 20_000 });
  const code = await good("phone/pair", ask("POST", `${url}/phone/pair`, JSON.stringify({ mode: "app" }), app));
  const [, pairId, secret] = /#([A-Za-z0-9_-]{22})\.([A-Za-z0-9_-]{43})$/.exec(code.url) as unknown as [string, string, string];
  const key = deviceKey(fromB64url(secret, 32)!, pairId);
  const own = { Origin: address, "Content-Type": "application/json" };
  const said = openPair(key, pairId, await good("device/pair", ask("POST", `${address}/device/pair`, JSON.stringify({ pairId, proof: pairProof(key, pairId), name: "Telefon Lhotáků".normalize("NFD"), kind: "phone" }), own)))!;
  const id = said.device.id;
  const tree = of ?? (said.trees[0] as { id: string }).id;
  const phone: PairedDevice = {
    id,
    async x(m, p, b, q, h) {
      const envelope = sealRequest(key, id, Date.now(), { tree, m, p, ...(q ? { q } : {}), ...(h ? { h } : {}), ...(b !== undefined ? { b } : {}) } as DeviceRequest);
      const inner = openResponse(key, id, envelope.n, await good(`device/x ${m} ${p}`, ask("POST", `${address}/device/x`, JSON.stringify(envelope), own)));
      if (!inner) throw new Error(`device/x ${m} ${p}: the answer does not open`);
      const text = responseBody(inner)?.toString("utf8") ?? "";
      return { status: inner.s, text, body: /^\s*[[{]/.test(text) ? JSON.parse(text) : undefined, headers: inner.h };
    },
    sealed(file, { meta = {}, from = 0, to, size = file.length, sha = crypto.createHash("sha256").update(file).digest("hex") } = {}) {
      const t = Date.now();
      const base = crypto.randomBytes(12);
      const n = b64url(base);
      const headers = { Origin: address, "Content-Type": "application/octet-stream", "X-Strom-Device": id, "X-Strom-Time": String(t), "X-Strom-Nonce": n, "X-Strom-Tree": tree, "X-Strom-Size": String(size), "X-Strom-From": String(from), "X-Strom-App-Version": VERSION };
      return {
        url: `${address}/device/media/${sha}`,
        headers,
        body: sealMediaBody(key, id, t, base, sha, meta, file, from, to),
        sha,
        read(answer) {
          const inner = openResponse(key, id, n, answer);
          if (!inner) throw new Error(`device/media ${sha}: the answer does not open`);
          const text = responseBody(inner)?.toString("utf8") ?? "";
          return { status: inner.s, text, body: /^\s*[[{]/.test(text) ? JSON.parse(text) : undefined, headers: inner.h };
        },
      };
    },
    async put(file, o) {
      const r = phone.sealed(file, o);
      return r.read(await good(`device/media ${r.sha}`, ask("PUT", r.url, r.body, r.headers)));
    },
    follow() {
      const t = Date.now();
      const n = b64url(crypto.randomBytes(12));
      const q = new URLSearchParams({ d: id, t: String(t), n, a: eventsProof(key, t, n, tree, undefined), tree });
      const events: StreamEvent[] = [];
      return new Promise((resolve, reject) => {
        const req = http.get(`${address}/device/events?${q}`, { agent: false }, (res) => {
          if (res.statusCode !== 200) return void (res.resume(), reject(new Error(`device/events: ${res.statusCode}`)));
          let buffer = "";
          let seq = 0;
          res.setEncoding("utf8");
          res.on("error", () => {});
          res.on("data", (c: string) => {
            buffer += c;
            for (let i = buffer.indexOf("\n\n"); i >= 0; i = buffer.indexOf("\n\n")) {
              const data = /^data: (.*)$/m.exec(buffer.slice(0, i))?.[1];
              buffer = buffer.slice(i + 2);
              const e = data ? openEvent(key, id, n, seq++, JSON.parse(data)) : undefined;
              if (e) events.push(e);
            }
          });
          resolve({ events, close: () => void req.destroy() });
        });
        req.on("error", (e) => (events.length ? undefined : reject(e)));
      });
    },
  };
  return phone;
}
