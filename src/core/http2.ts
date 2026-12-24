// One request over HTTP/2, answered as fetch() answers. Node's fetch speaks only
// HTTP/1.1, and some servers answer that with 426 (Upgrade Required): their
// image servers, for one. strom then asks them again the way a browser does,
// over HTTP/2 — with the same user agent, the same pace, the same cookies.

import http2 from "node:http2";
import { pipeline, Readable } from "node:stream";
import type { ReadableStream as WebStream } from "node:stream/web";
import zlib from "node:zlib";

export interface H2Init {
  method: string;
  headers: Record<string, string>;
  body?: string;
  signal?: AbortSignal;
}

/** Headers of a connection, not of a request: HTTP/2 has none of them. */
const CONNECTION_HEADERS = new Set(["connection", "keep-alive", "proxy-connection", "transfer-encoding", "upgrade", "host"]);

/**
 * GET, POST or HEAD over HTTP/2 (https: by ALPN, http: by prior knowledge); redirects are not followed. Resolves once
 * the answer begins, its body comes as a stream (as fetch's does): a slow one is read as long as it comes.
 */
export function fetchH2(url: string, init: H2Init): Promise<Response> {
  const u = new URL(url);
  return new Promise<Response>((resolve, reject) => {
    let settled = false;
    const session = http2.connect(u.origin);
    const done = (err: unknown, res?: Response) => {
      if (settled) return;
      settled = true;
      // no more requests on it; the answer that is coming still comes whole
      session.close();
      if (err) reject(err);
      else resolve(res!);
    };
    const headers: http2.OutgoingHttpHeaders = { ":method": init.method, ":path": u.pathname + u.search };
    for (const [k, v] of Object.entries(init.headers)) if (!CONNECTION_HEADERS.has(k.toLowerCase())) headers[k.toLowerCase()] = v;
    const req = session.request(headers);
    const abort = () => {
      const why = init.signal?.reason ?? new Error("aborted");
      done(why);
      req.destroy(why instanceof Error ? why : new Error(String(why)));
      session.destroy();
    };
    // (before the answer: no answer; after it: its body's stream fails, and its reader hears it)
    session.on("error", (e) => (done(e), req.destroy(e)));
    req.on("error", (e) => done(e));
    req.on("aborted", () => req.destroy(new Error("the answer was broken off")));
    req.on("close", () => {
      init.signal?.removeEventListener("abort", abort);
      done(new Error("no answer"));
    });
    if (init.signal?.aborted) return abort();
    init.signal?.addEventListener("abort", abort, { once: true });
    req.on("response", (head) => {
      try {
        const status = Number(head[":status"]);
        const out = new Headers();
        for (const [k, v] of Object.entries(head)) {
          if (k.startsWith(":") || v === undefined) continue;
          for (const one of Array.isArray(v) ? v : [String(v)]) out.append(k, one);
        }
        if (init.method === "HEAD" || status === 204 || status === 205 || status === 304) {
          req.resume();
          return done(undefined, new Response(null, { status, headers: out }));
        }
        // as fetch does: a compressed answer is read uncompressed
        const enc = String(head["content-encoding"] ?? "").toLowerCase();
        const open = enc === "gzip" ? zlib.createGunzip() : enc === "br" ? zlib.createBrotliDecompress() : enc === "deflate" ? zlib.createInflate() : undefined;
        const body: Readable = open ? pipeline(req, open, () => undefined) : req;
        done(undefined, new Response(Readable.toWeb(body) as WebStream as unknown as ReadableStream<Uint8Array>, { status, headers: out }));
      } catch (e) {
        done(e);
        req.destroy();
      }
    });
    if (init.body !== undefined && init.method === "POST") req.end(init.body);
    else req.end();
  });
}
