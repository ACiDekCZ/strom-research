// The window with the code to pair the Strom app here (core/dialog.ts noticeByInput, core/herepair.ts): on Windows its
// script goes to PowerShell's stdin, which Windows PowerShell 5.1 reads line by line — a literal over several lines was
// dropped without a word, exit 0, and no window was shown (W142-N1). The script is one line ended by an empty one, its
// words' line ends said as [char]10; a window that ends without saying it was closed was never shown: the pairing ends
// at once (pair.no-window), never ten minutes of asking. PowerShell 5.1 decodes that stdin by the console's OEM code
// page (852 on a Czech Windows), never UTF-8: the script is plain ASCII, every other character said as [char]0x…
// (W142-N3, "po─Ź├şta─Źi" in the window). A window shown and closed keeps its pairing until the app asks again: then a
// new code in a new window, the old code refused — never pair.asking with no window left to read the code in (B079).

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { NOTICE_CLOSED, noticeByInput, noticeCommand, psString, winNoticeScript } from "../../src/core/dialog.ts";
import http from "node:http";
import { HerePairing } from "../../src/core/herepair.ts";
import { hereRoutes } from "../../src/core/live-here.ts";
import { deviceKey, fromB64url, pairProof } from "../../src/core/devices.ts";
import { which } from "../../src/core/which.ts";
import { World, hasGit } from "../helpers.ts"; // run alone too: never the person's home and settings

/** What PowerShell makes of psString's expression: its single-quoted pieces and [char]s (decimal or 0x…) joined. */
function evalPs(expr: string): string {
  const body = expr.startsWith("(") ? expr.slice(1, -1) : expr;
  let out = "";
  const re = /'((?:[^']|'')*)'|\[char\](0x[0-9A-F]{4}|\d+)|\s\+\s/gu;
  let at = 0;
  for (let m = re.exec(body); m; m = re.exec(body)) {
    assert.equal(m.index, at, `nothing else between the pieces: ${body}`);
    at = m.index + m[0].length;
    if (m[1] !== undefined) out += m[1].replace(/''/gu, "'");
    else if (m[2] !== undefined) out += String.fromCharCode(Number(m[2]));
  }
  assert.equal(at, body.length, `the whole expression read: ${body}`);
  return out;
}

/** Only characters that read the same in every code page a console may decode a script by. */
const ascii = (s: string) => [...s].every((c) => c.charCodeAt(0) < 0x80);

const MESSAGE = "Aplikace Strom na tomto počítači žádá o rozhodování ve výzkumu Lhotákovi.\n\nKód: 123 456\n\nKód zadat jen v aplikaci Strom; když o to aplikace nežádala, okno zavřít.";

test("a PowerShell string is one line whatever its words, and says them as they are", () => {
  const cases = [
    MESSAGE,
    "",
    "\n",
    "\n\n",
    "a\n\nb\n",
    "\r\nWindows\r\nřádky\r",
    "it's ‘quoted’ ‚low‛ „české“",
    "Lhoták decomposed (NFD) · Ольга Лхотак · 河北",
    "'' '",
    "Die Strom-App auf diesem Computer möchte entscheiden: Größe, Übung, Straße.",
    "Aplikacja Strom na tym komputerze prosi o decyzję: żółć, źdźbło, Łódź.",
    "😀 emoji, e\u0301 combining, \t tab, \u0000 nul, \u007F del",
  ];
  for (const s of cases) {
    const e = psString(s);
    assert.doesNotMatch(e, /[\r\n]/u, JSON.stringify(s));
    // plain ASCII, printable: read the same by any code page (a round trip through one encoding proves nothing)
    assert.ok(ascii(e) && !/[\x00-\x1F\x7F]/u.test(e), e);
    assert.equal(evalPs(e), s, JSON.stringify(s));
    // never a number: two line ends alone are [char]10 + [char]10 = 20 in PowerShell
    assert.match(e, /^\(?'/u, JSON.stringify(s));
  }
});

test("Windows: a window says a NUL as its picture, never ends its text at it", () => {
  const text = "Lhoták\0 z Lhoty";
  const said = [noticeByInput("Strom", text, "Zavřít", {}, "win32")!.input!, noticeCommand("Strom", text, "Zavřít", {}, "win32")!.args.join(" ")];
  for (const s of said) {
    assert.match(s, /\[char\]0x2400/u);
    assert.doesNotMatch(s, /\[char\]0x0000|\0/u);
  }
});

test("Windows: the notice's script is one line ended by an empty one, its closing said only after the window", () => {
  const c = noticeByInput("Strom", MESSAGE, "Zavřít", {}, "win32")!;
  assert.equal(c.cmd, "powershell.exe");
  assert.deepEqual(c.args, ["-NoProfile", "-NonInteractive", "-Command", "-"]);
  assert.equal(c.closed, NOTICE_CLOSED);
  assert.ok(c.input.endsWith("\n\n"), "an empty line runs what was read");
  const line = c.input.slice(0, -2);
  assert.doesNotMatch(line, /[\r\n]/u, "no literal over several lines");
  // the words with their empty lines, said once; the code in them; the button's word never (MessageBox says OK)
  assert.ok(line.includes(psString(MESSAGE)));
  assert.match(line, /123 456/u);
  assert.ok(ascii(c.input), "the script reads the same in any code page (W142-N3)");
  assert.ok(line.includes("po' + [char]0x010D + [char]0x00ED + 'ta' + [char]0x010D + 'i '"), "počítači said by its codes");
  assert.doesNotMatch(line, /Zav/u);
  assert.match(line, /^try \{.*MessageBox\]::Show\(\$f, \$m, \$t, 'OK', 'Information'\).*Write-Output 'strom:notice-closed' \} catch \{ exit 1 \}$/u);
  assert.ok(line.indexOf("::Show(") < line.indexOf(NOTICE_CLOSED));
  // elsewhere no closing is said: the end of the window is the person's
  assert.equal(noticeByInput("Strom", MESSAGE, "Zavřít", {}, "darwin")!.closed, undefined);
  assert.equal(noticeByInput("Strom", MESSAGE, "Zavřít", { STROM_NO_DIALOG: "1" }, "win32"), undefined);
});

test("Windows PowerShell runs the notice's script read from stdin as a whole: the window's words exactly (their codes written out)", { skip: process.platform !== "win32" || !which("powershell", process.env) }, () => {
  for (const message of [MESSAGE, "Möchte entscheiden: Größe.\nŁódź, żółć — 😀"]) {
    const r = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", "-"], { input: winNoticeScript("Strom", message, true), encoding: "utf8", windowsHide: true, timeout: 60_000 });
    assert.equal(r.status, 0, r.stderr);
    // codes, never the words: what the console's code pages do to output says nothing of what PowerShell read
    const lines = r.stdout.trim().split(/\r?\n/u);
    assert.equal(lines.at(-1), NOTICE_CLOSED, r.stdout);
    const codes = Array.from({ length: message.length }, (_, i) => message.charCodeAt(i)).join(",");
    assert.equal(lines.at(-2), codes, r.stdout);
  }
});

/** Until `ok` holds or `ms` pass. */
async function until(ok: () => boolean, ms = 10_000): Promise<boolean> {
  for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 50))) if (ok()) return true;
  return ok();
}

const TEXT = { title: "Strom", message: (code: string) => `Kód: ${code}`, ok: "Zavřít" };

/** A stand-in of the window: node reading its input and saying `out` before it ends (or staying). */
const standIn = (script: string) => (_t: string, _m: string, _o: string) => ({ cmd: process.execPath, args: ["-e", script], input: "x\n\n", closed: NOTICE_CLOSED });

test("a window that ends without saying it was closed was never shown: the pairing ends at once, pair.no-window", async () => {
  const notes: string[] = [];
  const pairing = new HerePairing({}, Date.now, { onNoWindow: () => notes.push("lost"), notice: standIn("process.stdin.resume(); process.stdin.on('end', () => process.exit(0))") });
  const got = pairing.start(TEXT, "Počítač Lhotáků");
  assert.equal(got.ok, true);
  assert.ok(await until(() => !pairing.asking()), "no ten minutes of asking");
  assert.equal(pairing.windowLost(), true);
  assert.deepEqual(notes, ["lost"]);
  const pairId = got.ok ? got.pairId : "";
  assert.deepEqual(pairing.finish({ pairId, proof: "x", code: "123456" }), { ok: false, status: 409, code: "pair.no-window" });
  assert.deepEqual(pairing.finish({ pairId: "another", proof: "x", code: "123456" }), { ok: false, status: 410, code: "pair.expired" });
  // the next pairing starts afresh
  const again = new HerePairing({}, Date.now, { notice: standIn("setInterval(() => {}, 1000)") });
  assert.equal(again.start(TEXT, undefined).ok, true);
  assert.equal(again.windowLost(), false);
  again.drop();
});

test("a window shown and closed by the person keeps the pairing (its code may have been read)", async () => {
  const pairing = new HerePairing({}, Date.now, { notice: standIn(`process.stdin.resume(); process.stdin.on('end', () => { console.log(${JSON.stringify(NOTICE_CLOSED)}); process.exit(0) })`) });
  assert.equal(pairing.start(TEXT, undefined).ok, true);
  // give the window its time to end
  await new Promise((r) => setTimeout(r, 1500));
  assert.equal(pairing.asking(), true);
  assert.equal(pairing.windowLost(), false);
  pairing.drop();
});

/** A stand-in window that records the code it was given (its message, "Kód: 123 456"), its end by `script`. */
function recording(script: string, how: { closed?: string; closedAt0?: true } = { closed: NOTICE_CLOSED }) {
  const codes: string[] = [];
  const notice = (_t: string, message: string) => {
    const m = /(\d{3}) (\d{3})/u.exec(message);
    if (m) codes.push(`${m[1]}${m[2]}`);
    return { cmd: process.execPath, args: ["-e", script], input: "x\n\n", ...how };
  };
  return { codes, notice };
}

const CLOSES = `process.stdin.resume(); process.stdin.on('end', () => { console.log(${JSON.stringify(NOTICE_CLOSED)}); process.exit(0) })`;
const STAYS = "process.stdin.resume(); setInterval(() => {}, 1000)";

/** The proof and the code of a pairing started (start's answer). */
function proofOf(got: ReturnType<HerePairing["start"]>, code: string): { pairId: string; proof: string; code: string } {
  assert.ok(got.ok);
  const key = deviceKey(fromB64url(got.secret, 32)!, got.pairId);
  return { pairId: got.pairId, proof: pairProof(key, got.pairId), code };
}

test("a window shown and closed: its code holds until the app asks again — then a new code in a new window, the old code refused (B079)", async () => {
  const w = recording(CLOSES);
  const pairing = new HerePairing({}, Date.now, { notice: w.notice });
  const first = pairing.start(TEXT, "Počítač Lhotáků");
  assert.equal(first.ok, true);
  assert.equal(w.codes.length, 1);
  assert.ok(await until(() => pairing.windowClosed()), "the window's close seen");
  assert.equal(pairing.asking(), true, "the pairing holds after its window was closed");
  assert.equal(pairing.windowLost(), false);
  const again = pairing.start(TEXT, undefined);
  assert.equal(again.ok, true, JSON.stringify(again));
  assert.ok(again.ok && first.ok && again.pairId !== first.pairId);
  assert.equal(again.ok && again.replaced, true);
  assert.equal(w.codes.length, 2, "a new window with the new code");
  assert.equal(pairing.windowClosed(), false, "the new window is open (until it says otherwise)");
  // the old pairing's code: refused as any expired one, whatever code it says
  assert.deepEqual(pairing.finish(proofOf(first, w.codes[0]!)), { ok: false, status: 410, code: "pair.expired" });
  assert.deepEqual(pairing.finish(proofOf(first, w.codes[1]!)), { ok: false, status: 410, code: "pair.expired" });
  // the new one pairs by its own code
  const done = pairing.finish(proofOf(again, w.codes[1]!));
  assert.equal(done.ok, true, JSON.stringify(done));
  assert.equal(pairing.asking(), false);
});

test("a closed window's code still pairs while the app asks no other (B079)", async () => {
  const w = recording(CLOSES);
  const pairing = new HerePairing({}, Date.now, { notice: w.notice });
  const got = pairing.start(TEXT, undefined);
  assert.ok(await until(() => pairing.windowClosed()));
  assert.equal(pairing.finish(proofOf(got, w.codes[0]!)).ok, true);
  assert.equal(pairing.windowClosed(), false);
});

test("a window still open: asking again is pair.asking, its code kept (B079)", async () => {
  const w = recording(STAYS);
  const pairing = new HerePairing({}, Date.now, { notice: w.notice });
  const got = pairing.start(TEXT, undefined);
  assert.equal(got.ok, true);
  await new Promise((r) => setTimeout(r, 1000));
  assert.equal(pairing.windowClosed(), false);
  assert.deepEqual(pairing.start(TEXT, undefined), { ok: false, status: 409, code: "pair.asking" });
  assert.equal(w.codes.length, 1, "no second window over the first");
  assert.equal(pairing.finish(proofOf(got, w.codes[0]!)).ok, true, "the code of the window open still pairs");
});

test("macOS and Linux: a window that ended 0 (its button) was closed — asked again, a new code; any other end changes nothing (B079)", async () => {
  // the commands themselves: osascript and zenity say their close by their end alone
  assert.equal(noticeByInput("Strom", MESSAGE, "Zavřít", {}, "darwin")!.closedAt0, true);
  assert.equal(noticeByInput("Strom", MESSAGE, "Zavřít", {}, "win32")!.closedAt0, undefined);
  const ended0 = recording("process.stdin.resume(); process.stdin.on('end', () => process.exit(0))", { closedAt0: true });
  const pairing = new HerePairing({}, Date.now, { notice: ended0.notice });
  const first = pairing.start(TEXT, undefined);
  assert.ok(await until(() => pairing.windowClosed()));
  assert.equal(pairing.windowLost(), false);
  const again = pairing.start(TEXT, undefined);
  assert.equal(again.ok, true, JSON.stringify(again));
  assert.deepEqual(pairing.finish(proofOf(first, ended0.codes[0]!)), { ok: false, status: 410, code: "pair.expired" });
  pairing.drop();
  // ended 1 (zenity's window closed by Esc, or no window at all — not told apart): as before, pair.asking
  const ended1 = recording("process.stdin.resume(); process.stdin.on('end', () => process.exit(1))", { closedAt0: true });
  const other = new HerePairing({}, Date.now, { notice: ended1.notice });
  assert.equal(other.start(TEXT, undefined).ok, true);
  await new Promise((r) => setTimeout(r, 1500));
  assert.equal(other.windowClosed(), false);
  assert.equal(other.windowLost(), false);
  assert.deepEqual(other.start(TEXT, undefined), { ok: false, status: 409, code: "pair.asking" });
  other.drop();
});

test("GET device/here says windowClosed once the window of the pairing waiting was closed; POST device/here then starts again (B079)", { skip: !hasGit, timeout: 120_000 }, async () => {
  const world = new World();
  const w = recording(CLOSES);
  let server: http.Server | undefined;
  let stop = () => {};
  try {
    const root = await world.withTree("Lhotákovi");
    const here = hereRoutes({ root, env: world.env, note: () => {}, track: () => {}, head: () => "", turn: async () => "go", hold: () => {}, notice: w.notice });
    stop = here.stop;
    server = http.createServer((req, res) => {
      const [, , sub, act, rest] = (req.url ?? "").split("?")[0]!.split("/");
      if (!here.answer(req, res, req.headers.origin, sub, act, rest)) res.writeHead(404).end();
    });
    server.listen(0, "127.0.0.1");
    await new Promise((r) => server!.once("listening", r));
    const base = `http://127.0.0.1:${(server.address() as { port: number }).port}/device/here`;
    const ask = async (method: string, body?: string) => {
      const r = await fetch(base, { method, ...(body !== undefined ? { body, headers: { Origin: "https://beta.stromapp.info", "Content-Type": "application/json" } } : {}) });
      return { status: r.status, json: (await r.json()) as Record<string, unknown> };
    };
    const first = await ask("POST", "{}");
    assert.equal(first.status, 200, JSON.stringify(first.json));
    let listed = await ask("GET");
    for (const end = Date.now() + 10_000; listed.json.windowClosed !== true && Date.now() < end; listed = await ask("GET")) await new Promise((r) => setTimeout(r, 50));
    assert.equal(listed.json.windowClosed, true, JSON.stringify(listed.json));
    assert.equal(listed.json.asking, true);
    assert.equal(listed.json.noWindow, undefined);
    const again = await ask("POST", "{}");
    assert.equal(again.status, 200, JSON.stringify(again.json));
    assert.notEqual(again.json.pairId, first.json.pairId);
    assert.deepEqual(Object.keys(again.json).sort(), ["expiresAt", "pairId", "secret", "tries"], "the answer's shape as before");
    assert.equal(w.codes.length, 2);
  } finally {
    stop();
    server?.close();
    world.cleanup();
  }
});
