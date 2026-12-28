// A phone of the home network beside the app on the computer, at a research whose task was handed over (spec 201 V4): it
// asks through the real gateway (test/paired-device.ts), on the loopback alone. Made-up names only (Lhoták, Lhota).

import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { notBusy, type World } from "../helpers.ts";
import { devicesOn, pairDevice, type PairedDevice } from "../paired-device.ts";
import type { App, Got, Said } from "./handover-app.helpers.ts";

export const FOR = { "X-Strom-For": "handover" };
export const shaOf = (b: Buffer): string => crypto.createHash("sha256").update(b).digest("hex");

export interface Phone {
  dev: PairedDevice;
  get(p: string, q?: Record<string, string>): Promise<Got>;
  post(p: string, body?: Said): Promise<Got>;
  /** What the person does on the phone: POST device/handover/<act>. */
  act(act: string, body: Said): Promise<Got>;
  /** A result sent from the phone; its SHA-256. */
  send(file: Buffer, name?: string): Promise<string>;
}

/** The computer's setting before its bridge starts (`before`), and the phone paired once it runs. */
export function phoned(t: TestContext): { before: (w: World) => Promise<void>; pair: (a: App) => Promise<Phone> } {
  let site: { origin: string; close: () => Promise<void> };
  return {
    async before(w) {
      site = await devicesOn(w);
      t.after(() => site.close());
    },
    async pair(a) {
      const dev = await pairDevice(a.url, site.origin, JSON.parse(fs.readFileSync(path.join(a.root, "strom.json"), "utf8")).id);
      const got = (r: { status: number; body: any; text: string }): Got => ({ status: r.status, json: r.body ?? { text: r.text } });
      const post = async (p: string, body: Said = {}) => got(await dev.x("POST", p, body));
      return {
        dev, post,
        get: (p, q) => notBusy(async () => got(await dev.x("GET", p, undefined, q))),
        act: (act, body) => post(`device/handover/${act}`, body),
        async send(file, name = "výsledek.zip") {
          const r = await dev.put(file, { meta: { ...FOR, "X-Strom-Name": encodeURIComponent(name) } });
          assert.ok(r.status === 200 || r.status === 201, r.text);
          assert.deepEqual(r.body, { file: shaOf(file), bytes: file.length });
          return shaOf(file);
        },
      };
    },
  };
}
