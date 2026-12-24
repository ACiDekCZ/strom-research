// An answer that comes slowly (24. 12.: a scan of 5 MB at 58 kB/s, cut at the 60th second of the whole request): taken
// in for as long as it comes. One that stops, breaks off or takes too long is an answer that did not come whole —
// asked once more, slower, the host never left alone for it. Over HTTP/1.1 and HTTP/2.

import { test, after, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import http2 from "node:http2";
import type { AddressInfo } from "node:net";
import { politeGet, hostState, NetError, testHooks } from "../../src/core/net.ts";

const WHOLE = Buffer.alloc(40_000, 7);
const stops: (() => void)[] = [];
after(() => stops.forEach((s) => s()));
afterEach(() => {
  delete testHooks.bodyQuietMs;
  delete testHooks.bodyMaxMs;
});

/** /slow: whole, in pieces `every` ms apart; /quiet: a part, then nothing; /broken: a part, then the connection ends; /once: broken, then whole. */
async function server(h2: boolean, every = 30): Promise<{ base: string; hits: string[] }> {
  const hits: string[] = [];
  const handler = (req: http.IncomingMessage, res: http.ServerResponse) => {
    const p = req.url!;
    hits.push(p);
    if (p === "/quick" || (p === "/once" && hits.filter((x) => x === p).length > 1)) return void res.end(WHOLE);
    res.writeHead(200, { "content-type": "image/jpeg", "content-length": String(WHOLE.length) });
    if (p === "/slow") {
      let at = 0;
      const next = () => {
        if (res.destroyed) return;
        res.write(WHOLE.subarray(at, at + 4000));
        at += 4000;
        if (at < WHOLE.length) setTimeout(next, every);
        else res.end();
      };
      return next();
    }
    res.write(WHOLE.subarray(0, 10_000));
    if (p === "/broken" || p === "/once") setTimeout(() => (h2 ? (res as unknown as http2.Http2ServerResponse).stream.close(http2.constants.NGHTTP2_INTERNAL_ERROR) : res.destroy()), 20);
  };
  const s = h2 ? http2.createServer(handler as unknown as (req: http2.Http2ServerRequest, res: http2.Http2ServerResponse) => void) : http.createServer(handler);
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  s.unref();
  stops.push(() => s.close());
  return { base: `http://127.0.0.1:${(s.address() as AddressInfo).port}`, hits };
}

for (const h2 of [false, true]) {
  const over = h2 ? "HTTP/2" : "HTTP/1.1";
  const setUp = async (every?: number) => {
    const srv = await server(h2, every);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "strom slow "));
    // a host known to speak HTTP/2 only
    if (h2) fs.writeFileSync(path.join(dir, "127.0.0.1.json"), JSON.stringify({ recent: [], http2: true }));
    const waits: number[] = [];
    return { ...srv, dir, waits, opts: { stateDir: dir, hosts: ["127.0.0.1"], sleep: async (ms: number) => void waits.push(ms) } };
  };

  test(`${over}: an answer longer than the quiet allowed comes whole while it keeps coming, and is a sign of life`, async () => {
    const s = await setUp();
    testHooks.bodyQuietMs = 200; // the whole takes about 300 ms, each piece 30
    let pieces = 0;
    const res = await politeGet(`${s.base}/slow`, { ...s.opts, onBody: () => void pieces++ });
    assert.equal(res.body.length, WHOLE.length);
    assert.ok(res.body.equals(WHOLE));
    assert.ok(pieces > 1, "told as it came");
    assert.deepEqual(s.hits, ["/slow"], "asked once");
    assert.equal(hostState(s.dir, "127.0.0.1").slowdown, undefined, "a slow answer is no trouble");
  });

  test(`${over}: an answer that stops is asked for once more, then said — the host is not left alone`, async () => {
    const s = await setUp();
    testHooks.bodyQuietMs = 60;
    await assert.rejects(politeGet(`${s.base}/quiet`, s.opts), (e: NetError) => {
      assert.ok(e instanceof NetError);
      assert.equal(e.failure, "http");
      assert.equal(e.cut, "quiet");
      assert.match(e.message, /^127\.0\.0\.1 stopped sending in the middle of an answer \(10 kB of 40 kB came, then nothing more\), twice$/);
      return true;
    });
    assert.deepEqual(s.hits, ["/quiet", "/quiet"]);
    assert.ok(s.waits.length >= 1 && s.waits[0]! >= 8000, `after the pause of any other retry: ${s.waits}`);
    const st = hostState(s.dir, "127.0.0.1");
    assert.ok((st.slowdown ?? 1) > 1, "slower from now on");
    assert.equal(st.blockedUntil, undefined);
    assert.equal((await politeGet(`${s.base}/quick`, s.opts)).body.length, WHOLE.length, "the next request goes");
  });

  test(`${over}: an answer broken off once comes whole the second time`, async () => {
    const s = await setUp();
    assert.equal((await politeGet(`${s.base}/once`, s.opts)).body.length, WHOLE.length);
    assert.deepEqual(s.hits, ["/once", "/once"]);
    await assert.rejects(politeGet(`${s.base}/broken`, s.opts), (e: NetError) => e instanceof NetError && e.cut === "broken" && /broke off in the middle of an answer/.test(e.message));
  });

  test(`${over}: an answer still coming after the most one may take is let go, and not asked for again`, async () => {
    const s = await setUp(100);
    testHooks.bodyMaxMs = 250;
    await assert.rejects(politeGet(`${s.base}/slow`, s.opts), (e: NetError) => e instanceof NetError && e.cut === "slow" && /sends slowly: \d+ kB of 40 kB came/.test(e.message));
    assert.deepEqual(s.hits, ["/slow"]);
  });

  test(`${over}: a run stopped lets an answer still coming go at once`, async () => {
    const s = await setUp();
    const stop = new AbortController();
    const t0 = performance.now();
    await assert.rejects(politeGet(`${s.base}/quiet`, { ...s.opts, stop: stop.signal, onBody: () => stop.abort() }), (e: NetError) => e instanceof NetError && /^stopped while/.test(e.message));
    assert.ok(performance.now() - t0 < 20_000, "never the whole quiet of a minute");
    assert.deepEqual(s.hits, ["/quiet"]);
  });
}
