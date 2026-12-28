// The bridge's part of the Strom app paired on this computer (spec 174 U3, V1 A): the pairing (POST <token>/device/here,
// POST <token>/device/here/pair), the app's sealed requests (POST <token>/device/x — a decision of a conflict or a
// hypothesis, several at once, the answer to a check of a site, the app's own state, its name, its unpairing) and the person's list of them (GET <token>/device/here,
// DELETE <token>/device/here/<id>). A plain POST <token>/conflict/<X> stays refused (decide.link): the token and an
// Origin are what any program here may say — the key of a pairing the person confirmed by the code of a window is not.

import os from "node:os";
import http from "node:http";
import type { Env } from "./paths.ts";
import { Tree } from "./tree.ts";
import { ui } from "../cli/ui.ts";
import { forApp, refusal, stromBy, type Receiver } from "./receive.ts";
import { spawnRun } from "./warmwriter.ts";
import {
  hereDeviceById,
  hereDevicesList,
  keyOf,
  NonceMemory,
  openRequest,
  pairHere,
  parseRequestEnvelope,
  removeDevice,
  renameDevice,
  responseOf,
  sawDevice,
  sealPair,
  sealResponse,
  wantsIdentity,
  deviceName,
  type DeviceRequest,
} from "./devices.ts";
import { HerePairing, HERE_TRIES } from "./herepair.ts";
import type { noticeByInput } from "./dialog.ts";
import type { HandoverRoutes } from "./live-handover.ts";
import { DEVICE_TICKET, takeTicket, TICKET_ENV, TICKET_HEADER } from "./handkept.ts";
import { viaChecked } from "./devicevia.ts";
import { StromError } from "./errors.ts";
import { checkOne, checkTaskId } from "./checkapp.ts";
import { decideBulk, decideDefaults, decideOne, moveOne, type DecideAnswer, type DecideDefaults } from "./decide.ts";
import type { ChildProcess } from "node:child_process";

/** The most an envelope of the app here may be (a bulk of DECIDE_BULK_MAX decisions with their reasons, sealed). */
const HERE_BODY_MAX = 256 * 1024;
/** The most a pairing's body may be. */
const PAIR_BODY_MAX = 4096;
/** How long a decision waits for another write of the app's before it is busy (the app waits 30 s for its answer). */
const HERE_WAIT_MS = 20_000;

/** What the bridge lends: its tree, its busy writes, its log, its children, its head. */
export interface HereBridge {
  root: string;
  env: Env;
  note: (text: string) => void;
  track: (child: ChildProcess) => void;
  head: () => string;
  /**
   * A decision's turn among the writes of the app's (a send, an adoption, another write being written; others waiting
   * before it, in the order they came — 1221 N1): "go" once it is first and nothing holds the research, the decision
   * then held already (what) so nothing else of the app's is written meanwhile; "busy" past ms; "gone" once gone() says
   * the app stopped waiting (nothing written).
   */
  turn: (what: string, ms: number, gone: () => boolean) => Promise<"go" | "busy" | "gone">;
  /** The write of a decision let go (undefined), after its turn: the next write of the app's goes. */
  hold: (what: string | undefined) => void;
  /** What of handing tasks over is the person's (core/live-handover.ts): POST device/handover/<act>, sealed. */
  handover?: HandoverRoutes["act"];
  /** The window with a pairing's code (a test's stand-in; noticeByInput otherwise). */
  notice?: typeof noticeByInput;
}

type Json = Record<string, unknown>;

function send(res: http.ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}): void {
  if (!res.headersSent) res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers }).end(JSON.stringify(body));
}

function readBody(req: http.IncomingMessage, max: number, done: (text: string | "large") => void): void {
  const chunks: Buffer[] = [];
  let size = 0;
  let over = false;
  req.on("data", (c: Buffer) => {
    size += c.length;
    if (size > max) over = true;
    else chunks.push(c);
  });
  req.on("end", () => done(over ? "large" : Buffer.concat(chunks).toString("utf8")));
}

function parse(text: string): unknown {
  try {
    return text.trim() ? JSON.parse(text) : {};
  } catch {
    return undefined;
  }
}

/** The bridge's routes of the app here: `answer` takes a request of them (true) or leaves it (false). */
export function hereRoutes(b: HereBridge): { answer: (req: http.IncomingMessage, res: http.ServerResponse, origin: string | undefined, sub: string | undefined, act: string | undefined, rest: string | undefined) => boolean; decideLink: (id: string) => Json; stop: () => void } {
  const pairing = new HerePairing(b.env, Date.now, { onNoWindow: () => b.note("the window with the code of a pairing of the Strom app here was never shown: the pairing ended"), ...(b.notice ? { notice: b.notice } : {}) });
  const nonces = new NonceMemory();
  const tree = () => Tree.open(b.root, b.env);
  const lang = () => {
    try {
      return tree().lang;
    } catch {
      return "en";
    }
  };
  /** A refusal in the research's language (error and text alike) with its code. */
  const said = (key: Parameters<typeof ui>[1], code: string, values: Record<string, string> = {}, extra: Json = {}): Json => {
    const text = ui(lang(), key, values);
    return { error: text, code, text, ...(Object.keys(values).length ? { params: values } : {}), ...extra };
  };

  // ——— the pairing ———

  const start = (req: http.IncomingMessage, res: http.ServerResponse) =>
    readBody(req, PAIR_BODY_MAX, (text) => {
      const body = text === "large" ? undefined : parse(text);
      if (!body || typeof body !== "object" || Array.isArray(body)) return send(res, 400, refusal('the body: {"name"?: "…"}', "device.body"));
      const name = deviceName((body as Json).name) || undefined;
      const t = tree();
      const got = pairing.start({ title: ui(t.lang, "ui.here.window.title"), message: (code) => ui(t.lang, "ui.here.window.message", { name: t.config.name ?? "", code }), ok: ui(t.lang, "ui.here.window.ok") }, name);
      if (!got.ok) {
        b.note(got.code === "pair.asking" ? "the Strom app here asked to pair while a pairing waits: refused" : "the Strom app here asked to pair: no window of the system to show its code");
        return send(res, got.status, said(got.code === "pair.asking" ? "ui.here.refused.asking" : "ui.here.refused.noWindow", got.code));
      }
      b.note(got.replaced ? "the Strom app here asked to pair again after the window of its code was closed: the pairing before ended, a new code shown in a window of the system" : "the Strom app here asked to pair: its code shown in a window of the system");
      send(res, 200, { pairId: got.pairId, secret: got.secret, expiresAt: got.expiresAt, tries: HERE_TRIES });
    });

  const finish = (req: http.IncomingMessage, res: http.ServerResponse) =>
    readBody(req, PAIR_BODY_MAX, (text) => {
      const body = text === "large" ? undefined : parse(text);
      if (!body || typeof body !== "object" || Array.isArray(body)) return send(res, 400, refusal('the body: {"pairId", "proof", "code", "name"?}', "device.body"));
      const r = body as Json;
      const got = pairing.finish({ pairId: r.pairId, proof: r.proof, code: r.code });
      if (!got.ok) {
        if (got.code === "pair.code") return send(res, 403, said("ui.here.refused.code", "pair.code", { left: String(got.left ?? 0) }, { left: got.left ?? 0 }));
        if (got.code === "device.bad") return send(res, 403, { code: "device.bad" });
        if (got.code === "pair.no-window") return send(res, 409, said("ui.here.refused.noWindow", "pair.no-window"));
        b.note("a pairing of the Strom app here ended: its code expired or typed wrong too often");
        return send(res, 410, said("ui.here.refused.expired", "pair.expired"));
      }
      const device = pairHere(b.env, { key: got.key, name: deviceName(r.name) || got.name, ...(got.test ? { test: true } : {}) });
      b.note(`the Strom app here paired (${device.id})`);
      const answer = { device: { id: device.id, name: device.name, kind: device.kind }, computer: { name: os.hostname() }, trees: [] };
      send(res, 200, sealPair(got.key, String(r.pairId), answer));
    });

  // ——— the app's sealed requests ———

  /** The reason the app gave none of: the words of the link (the terminal's, the same command). */
  const defaults = (): DecideDefaults => decideDefaults(lang());

  /** A strom of the person's for the app (no device named: the app on this computer), its answer as stromBy says it. */
  const runner = (): ((argv: string[], reply: (status: number, said: Json) => void) => void) => {
    const run = spawnRun(b.root, forApp(b.env, b.root), b.track);
    const receiver: Receiver = { root: b.root, env: b.env, note: b.note, track: b.track, head: b.head, safely: (_q, _s, fn) => fn(), run };
    return (argv, reply) => stromBy(receiver, argv, reply);
  };

  /**
   * A decision (or several) written while nothing else of the app's writes: another one being written (a send, an
   * adoption, another decision) waited for within the app's own wait for its answer (HERE_WAIT_MS; as live.ts waits for a
   * write of the app's, 21. 12.), in its turn among the writes of the app's that wait (1221 N1), then written; still
   * held: busy, 503 as any write of the app's; the app gone meanwhile: nothing written, no answer (1221 N2).
   */
  const writing = async (what: string, gone: () => boolean, fn: () => Promise<DecideAnswer>): Promise<DecideAnswer | undefined> => {
    const n = Number(b.env.STROM_APP_WAIT_MS);
    const turn = await b.turn(what, b.env.STROM_APP_WAIT_MS !== undefined && Number.isFinite(n) && n >= 0 ? n : HERE_WAIT_MS, gone);
    // the app gone while the decision waited (1221 N2): nothing written, nobody to answer
    if (turn === "gone") {
      b.note(`${what} of the Strom app here was not written: the app stopped waiting`);
      return undefined;
    }
    if (turn === "busy") return [503, said("ui.here.refused.busy", "research.busy", {}, { retry: 5 }), { "Retry-After": "5" }];
    try {
      return await fn();
    } finally {
      b.hold(undefined);
    }
  };

  const action = (r: DeviceRequest, deviceId: string, gone: () => boolean): DecideAnswer | Promise<DecideAnswer | undefined> => {
    const [first, ...rest] = r.p.split("/");
    const parts = first === "device" ? rest : [];
    const unknown: DecideAnswer = [404, refusal("no such action of the app here", "device.unknown-action", { action: r.p.slice(0, 80) })];
    if (r.m !== "POST" || !parts.length) return unknown;
    let body: unknown = {};
    if (r.b !== undefined) body = r.b;
    else if (r.b64 !== undefined) body = parse(Buffer.from(r.b64, "base64url").toString("utf8"));
    if (!body || typeof body !== "object" || Array.isArray(body)) return [400, refusal("the body: a JSON object", "device.body")];
    const json = body as Json;
    const [what, raw, ...more] = parts;
    if (what === "rename" && !raw) {
      const name = deviceName(json.name);
      if (!name) return [400, said("ui.here.refused.name", "device.name")];
      const renamed = renameDevice(b.env, deviceId, name, { here: true });
      if (!renamed) return [401, { code: "device.unpaired" }];
      b.note(`the Strom app here (${deviceId}) renamed`);
      return [200, { device: { id: renamed.id, name: renamed.name, kind: renamed.kind } }];
    }
    if (what === "unpair" && !raw) {
      removeDevice(b.env, deviceId, { here: true });
      nonces.forget(deviceId);
      b.note(`the Strom app here (${deviceId}) unpaired itself`);
      return [200, { unpaired: true }];
    }
    // the app's own state here (spec 175 K4.1): paired while its key opens this (a key taken back: 401 before it)
    if (what === "me" && !raw) {
      const d = hereDeviceById(b.env, deviceId);
      if (!d) return [401, { code: "device.unpaired" }];
      return [200, { device: { id: d.id, name: d.name, kind: d.kind, pairedAt: d.pairedAt, lastSeenAt: d.lastSeenAt } }];
    }
    // the person's answer to a check of a site (spec 175 K1): as strom task wake T… --check in their terminal
    if (what === "check" && raw && !more.length) {
      const id = checkTaskId(raw);
      if (!id) return [400, refusal("the path names a task by its ID: T0001", "device.id", { id: raw.slice(0, 40) })];
      return writing(`check ${id}`, gone, () => checkOne(tree, runner(), id, json));
    }
    // a task handed over, taken back, its file shown (spec 201 U1)
    if (what === "handover" && b.handover) return b.handover([raw ?? "", ...more], json, (name, fn) => writing(name, gone, fn));
    if (what === "decide" && !raw) return writing("decide", gone, () => decideBulk(tree, runner(), json, defaults(), b.head));
    // a child moved after a decision of a hypothesis, or left where it is (spec 194 K5.1): as strom hypothesis move
    if (what === "hypothesis" && raw && more.length === 1 && more[0] === "move") {
      const m = /^H(\d{1,9})$/iu.exec(raw);
      if (!m) return [400, refusal("the path names a record by its ID: H0001", "device.id", { id: raw.slice(0, 40) })];
      const id = `H${m[1]!.padStart(4, "0")}`;
      return writing(`move ${id}`, gone, () => moveOne(tree, runner(), id, json));
    }
    if ((what === "conflict" || what === "hypothesis") && raw && !more.length) {
      const kind = what === "conflict" ? "X" : "H";
      const m = new RegExp(`^${kind}(\\d{1,9})$`, "iu").exec(raw);
      if (!m) return [400, refusal(`the path names a record by its ID: ${kind}0001`, "device.id", { id: raw.slice(0, 40) })];
      const id = `${kind}${m[1]!.padStart(4, "0")}`;
      return writing(`decide ${id}`, gone, () => decideOne(tree, runner(), kind, id, json, defaults()));
    }
    return unknown;
  };

  const sealed = (req: http.IncomingMessage, res: http.ServerResponse) =>
    readBody(req, HERE_BODY_MAX, (text) => {
      if (text === "large") return send(res, 413, { code: "device.large" });
      const envelope = parseRequestEnvelope(parse(text));
      if (!envelope) return send(res, 400, { code: "device.bad" });
      // only the app paired here: a device of the home network is no device of the bridge's
      const device = hereDeviceById(b.env, envelope.d);
      if (!device) {
        nonces.forget(envelope.d);
        return send(res, 401, { code: "device.unpaired" });
      }
      const key = keyOf(device);
      const r = openRequest(key, envelope);
      if (!r) return send(res, 400, { code: "device.bad" });
      const fresh = nonces.check(device.id, envelope.t, envelope.n, Date.now());
      if (!fresh.ok) return send(res, 409, { code: "device.clock", now: fresh.now, replay: fresh.replay });
      sawDevice(b.env, device);
      const identity = wantsIdentity(r);
      const reply = ([status, body, headers]: DecideAnswer) => send(res, 200, sealResponse(key, device.id, envelope.n, responseOf(status, { "Content-Type": "application/json; charset=utf-8", ...(headers ?? {}) }, Buffer.from(JSON.stringify(body)), { identity })));
      // the app stopped waiting for its answer (its own time limit, closed): a decision still waiting is not written (1221 N2)
      let gone = false;
      res.once("close", () => {
        if (!res.writableFinished) gone = true;
      });
      const got = action(r, device.id, () => gone);
      if (Array.isArray(got)) return reply(got);
      got.then(
        (a) => {
          if (a) reply(a);
        },
        (e: unknown) => {
          b.note(`a request of the Strom app here failed: ${(e as Error).message}`);
          reply([500, said("ui.here.refused.failed", "device.failed")]);
        },
      );
    });

  // ——— a device of the home network ———

  /**
   * POST device/handover/<act> of a device (spec 201 V4): the gateway opened its sealed request and says it in a ticket
   * signed with the research's seal key (core/handkept.ts) — the action, its body and the device, whole. The body of this
   * request is never read: the address and an Origin are what any program here may say, a ticket is not.
   */
  const ofDevice = (req: http.IncomingMessage, res: http.ServerResponse, act: string) => {
    req.resume();
    let gone = false;
    res.once("close", () => {
      if (!res.writableFinished) gone = true;
    });
    const nonce = req.headers[TICKET_HEADER];
    let asked: Json;
    try {
      asked = takeTicket(tree(), { ...b.env, [TICKET_ENV]: typeof nonce === "string" ? nonce : "" }, DEVICE_TICKET);
    } catch (e) {
      return send(res, 403, refusal(e instanceof StromError ? e.message : "no request of a device", "handover.person"));
    }
    const { act: said, body, device } = asked as { act?: unknown; body?: unknown; device?: unknown };
    const via = viaChecked(device);
    if (said !== act || !via || !body || typeof body !== "object" || Array.isArray(body)) return send(res, 403, refusal("the ticket is of another request", "handover.person"));
    void b.handover!([act], body as Json, (name, fn) => writing(name, () => gone, fn), via).then(
      (a) => a && send(res, ...a),
      (e: unknown) => {
        b.note(`a request of the device ${via.id} failed: ${(e as Error).message}`);
        send(res, 500, refusal("the request failed on the computer", "device.failed"));
      },
    );
  };

  // ——— the person's list ———

  const list = () => ({ devices: hereDevicesList(b.env).map((d) => ({ id: d.id, name: d.name, kind: d.kind, pairedAt: d.pairedAt, lastSeenAt: d.lastSeenAt })), asking: pairing.asking(), ...(pairing.windowLost() ? { noWindow: true } : {}), ...(pairing.windowClosed() ? { windowClosed: true } : {}) });

  const answer = (req: http.IncomingMessage, res: http.ServerResponse, origin: string | undefined, sub: string | undefined, act: string | undefined, rest: string | undefined): boolean => {
    if (sub === "x" && !act && req.method === "POST") {
      // sealed: its key is what it is, whatever its Origin says (the gateway's envelopes, the same)
      sealed(req, res);
      return true;
    }
    if (sub === "handover" && act && !rest && req.method === "POST" && b.handover) return ofDevice(req, res, act), true;
    if (sub !== "here") return false;
    if (req.method === "GET" && !act) {
      req.resume();
      send(res, 200, list());
      return true;
    }
    // what pairs or unpairs: the app's pages alone (as any write of the app's)
    if (!origin) {
      req.resume();
      send(res, 403, said("ui.here.refused.appOnly", "app.only"));
      return true;
    }
    if (req.method === "POST" && !act) {
      start(req, res);
      return true;
    }
    if (req.method === "POST" && act === "pair" && !rest) {
      finish(req, res);
      return true;
    }
    if (req.method === "DELETE" && act && !rest) {
      req.resume();
      const gone = removeDevice(b.env, decodeURIComponent(act), { here: true });
      if (!gone) {
        send(res, 404, said("ui.here.refused.unknown", "device.unknown", { id: act.slice(0, 40) }));
        return true;
      }
      nonces.forget(gone[0]!.id);
      b.note(`the Strom app here (${gone[0]!.id}) unpaired`);
      send(res, 200, list());
      return true;
    }
    return false;
  };

  /**
   * A plain decision of a conflict through the bridge refused (decide.link): the error the agent's (English, what to do
   * instead), the text the person's (the research's language) — the app shows it.
   */
  const decideLink = (id: string): Json => ({ ...refusal(`a conflict is decided in the terminal, through the link strom-research://conflict?…&id=${id}&do=decide — or by the Strom app paired here (POST device/here, then device/x) — not through the bridge`, "decide.link", { id }), text: ui(lang(), "ui.here.refused.link", { id }), pair: "device/here" });

  return { answer, decideLink, stop: () => pairing.drop() };
}
