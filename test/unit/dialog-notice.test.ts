// The window with the code to pair the Strom app here (core/dialog.ts noticeByInput, core/herepair.ts): on Windows its
// script goes to PowerShell's stdin, which Windows PowerShell 5.1 reads line by line — a literal over several lines was
// dropped without a word, exit 0, and no window was shown (W142-N1). The script is one line ended by an empty one, its
// words' line ends said as [char]10; a window that ends without saying it was closed was never shown: the pairing ends
// at once (pair.no-window), never ten minutes of asking.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { NOTICE_CLOSED, noticeByInput, psString, winNoticeScript } from "../../src/core/dialog.ts";
import { HerePairing } from "../../src/core/herepair.ts";
import { which } from "../../src/core/which.ts";
import "../helpers.ts"; // run alone too: never the person's home and settings

/** What PowerShell makes of psString's expression: its single-quoted pieces and [char]s joined. */
function evalPs(expr: string): string {
  const body = expr.startsWith("(") ? expr.slice(1, -1) : expr;
  let out = "";
  const re = /'((?:[^'‘’‚‛]|['‘’‚‛]{2})*)'|\[char\](\d+)|\s\+\s/gu;
  let at = 0;
  for (let m = re.exec(body); m; m = re.exec(body)) {
    assert.equal(m.index, at, `nothing else between the pieces: ${body}`);
    at = m.index + m[0].length;
    if (m[1] !== undefined) out += m[1].replace(/(['‘’‚‛])\1/gu, "$1");
    else if (m[2] !== undefined) out += String.fromCharCode(Number(m[2]));
  }
  assert.equal(at, body.length, `the whole expression read: ${body}`);
  return out;
}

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
  ];
  for (const s of cases) {
    const e = psString(s);
    assert.doesNotMatch(e, /[\r\n]/u, JSON.stringify(s));
    assert.equal(evalPs(e), s, JSON.stringify(s));
    // never a number: two line ends alone are [char]10 + [char]10 = 20 in PowerShell
    assert.match(e, /^\(?'/u, JSON.stringify(s));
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
  assert.doesNotMatch(line, /Zavřít/u);
  assert.match(line, /^try \{.*MessageBox\]::Show\(\$f, \$m, \$t, 'OK', 'Information'\).*Write-Output 'strom:notice-closed' \} catch \{ exit 1 \}$/u);
  assert.ok(line.indexOf("::Show(") < line.indexOf(NOTICE_CLOSED));
  // elsewhere no closing is said: the end of the window is the person's
  assert.equal(noticeByInput("Strom", MESSAGE, "Zavřít", {}, "darwin")!.closed, undefined);
  assert.equal(noticeByInput("Strom", MESSAGE, "Zavřít", { STROM_NO_DIALOG: "1" }, "win32"), undefined);
});

test("Windows PowerShell runs the notice's script read from stdin as a whole (the window's words written out)", { skip: process.platform !== "win32" || !which("powershell", process.env) }, () => {
  const r = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", "-"], { input: winNoticeScript("Strom", MESSAGE, true), encoding: "utf8", windowsHide: true, timeout: 60_000 });
  assert.equal(r.status, 0, r.stderr);
  const said = r.stdout.replace(/\r\n/gu, "\n");
  assert.ok(said.includes(MESSAGE.replace(/\r\n/gu, "\n")), said);
  assert.ok(said.trimEnd().endsWith(NOTICE_CLOSED), said);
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
