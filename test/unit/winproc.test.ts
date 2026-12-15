// K076: on Windows the number a bridge's note names may since be another program's (a bridge that ended with the
// computer; after the next start Explorer got its number). Windows is asked once what runs under it — its program, its
// command line, when it started — and only a process that says `live serve` (node.exe where the line cannot be read)
// and started no later than the bridge did is the bridge. A system not to be asked says nothing: as before.

import { test } from "node:test";
import assert from "node:assert/strict";
import { askWindows, bridgeOnWindows, parseWinProcess, provesBridge, START_SLACK_MS, winProcessQuery, type WinRun } from "../../src/core/winproc.ts";

const STARTED = Date.parse("2026-11-18T11:00:00.000Z");
const BRIDGE = '"C:\\Users\\Lhoták\\AppData\\Local\\Programs\\Strom\\node\\node.exe" "C:\\Users\\Lhoták\\AppData\\Local\\Programs\\Strom\\app-1.43.0\\dist\\cli.js" live serve';

test("the query's answer read: a process, none of that number (null), or nothing to go by (undefined)", () => {
  assert.deepEqual(parseWinProcess(JSON.stringify({ name: "node.exe", command: BRIDGE, created: STARTED })), { name: "node.exe", command: BRIDGE, created: STARTED });
  assert.deepEqual(parseWinProcess('{"name":"explorer.exe","command":"C:\\\\WINDOWS\\\\Explorer.EXE","created":null}'), { name: "explorer.exe", command: "C:\\WINDOWS\\Explorer.EXE" });
  // a command line Windows does not give (another user's, the system's process): no command
  assert.deepEqual(parseWinProcess('{"name":"svchost.exe","command":null,"created":1}'), { name: "svchost.exe", created: 1 });
  assert.equal(parseWinProcess("null"), null);
  assert.equal(parseWinProcess(""), undefined);
  assert.equal(parseWinProcess("Get-CimInstance : Access denied"), undefined);
  assert.equal(parseWinProcess('{"command":"x"}'), undefined);
});

test("a bridge proved: its command says live serve and it started no later than its note says (a moment of slack) — Explorer, a later node or another program never", () => {
  assert.equal(provesBridge({ name: "node.exe", command: BRIDGE, created: STARTED - 1500 }, STARTED), true);
  assert.equal(provesBridge({ name: "node.exe", command: BRIDGE, created: STARTED + START_SLACK_MS }, STARTED), true, "the clocks read a moment apart");
  assert.equal(provesBridge({ name: "node.exe", command: BRIDGE, created: STARTED + START_SLACK_MS + 1 }, STARTED), false, "started after the bridge did: another one with its number");
  assert.equal(provesBridge({ name: "explorer.exe", command: "C:\\WINDOWS\\Explorer.EXE", created: STARTED - 60_000 }, STARTED), false);
  assert.equal(provesBridge({ name: "node.exe", command: '"C:\\Program Files\\nodejs\\node.exe" C:\\x\\server.js', created: STARTED - 60_000 }, STARTED), false, "another program of Node");
  assert.equal(provesBridge({ name: "node.exe", command: "node C:\\x\\dist\\cli.js live start" }, STARTED), false);
  assert.equal(provesBridge({ name: "node.exe", command: "node C:\\x\\dist\\cli.js live serveless" }, STARTED), false);
  // its line not to be read: its program is what there is
  assert.equal(provesBridge({ name: "NODE.EXE", created: STARTED - 10 }, STARTED), true);
  assert.equal(provesBridge({ name: "svchost.exe", created: STARTED - 10 }, STARTED), false);
  // no start known (on either side): its command alone
  assert.equal(provesBridge({ name: "node.exe", command: BRIDGE }, STARTED), true);
  assert.equal(provesBridge({ name: "node.exe", command: BRIDGE, created: STARTED + 3_600_000 }), true);
  // a research of any script in its path
  assert.equal(provesBridge({ name: "node.exe", command: '"C:\\Users\\Λάμπρος\\node.exe" "C:\\Users\\Λάμπρος\\研究\\dist\\cli.js" live serve' }, STARTED), true);
});

test("Windows asked once: one PowerShell CIM query of that number; a query that fails or says nothing is no answer", () => {
  const calls: string[][] = [];
  const answering = (stdout: string, status: number | null = 0): WinRun => (cmd, args) => {
    calls.push([cmd, ...args]);
    return { status, stdout };
  };
  assert.deepEqual(askWindows(2876, answering('{"name":"explorer.exe","command":"C:\\\\WINDOWS\\\\Explorer.EXE","created":5}')), { name: "explorer.exe", command: "C:\\WINDOWS\\Explorer.EXE", created: 5 });
  assert.equal(calls[0]![0], "powershell.exe");
  assert.ok(calls[0]!.at(-1)!.includes("ProcessId=2876"), "that number only");
  assert.equal(askWindows(2876, answering("null")), null);
  assert.equal(askWindows(2876, answering("", null)), undefined, "not in time, not to be started");
  assert.equal(askWindows(2876, answering("{}", 1)), undefined);
  assert.equal(askWindows(2876, () => { throw new Error("spawn powershell.exe ENOENT"); }), undefined);
  assert.equal(askWindows(-1, answering("null")), undefined, "no number to ask of");
  assert.ok(!winProcessQuery(12.7).includes("12.7"));
});

test("bridgeOnWindows: only on Windows; an answer kept a moment, a fresh one when asked for — a system not to be asked: undefined", () => {
  let asked = 0;
  const explorer: WinRun = () => {
    asked++;
    return { status: 0, stdout: '{"name":"explorer.exe","command":"C:\\\\WINDOWS\\\\Explorer.EXE","created":1}' };
  };
  assert.equal(bridgeOnWindows(424201, STARTED, { platform: "darwin", env: {} }), undefined, "macOS: as before");
  assert.equal(bridgeOnWindows(424201, STARTED, { platform: "linux", env: {} }), undefined, "Linux: as before");
  assert.equal(bridgeOnWindows(424202, STARTED, { platform: "win32", env: {}, exec: explorer }), false);
  assert.equal(bridgeOnWindows(424202, STARTED, { platform: "win32", env: {}, exec: explorer }), false);
  assert.equal(asked, 1, "kept a moment");
  assert.equal(bridgeOnWindows(424202, STARTED, { platform: "win32", env: {}, exec: explorer, fresh: true }), false);
  assert.equal(asked, 2, "asked again when a fresh answer is wanted");
  const bridge: WinRun = () => ({ status: 0, stdout: JSON.stringify({ name: "node.exe", command: BRIDGE, created: STARTED - 2000 }) });
  assert.equal(bridgeOnWindows(424203, STARTED, { platform: "win32", env: {}, exec: bridge }), true);
  assert.equal(bridgeOnWindows(424204, STARTED, { platform: "win32", env: {}, exec: () => ({ status: null, stdout: "" }) }), undefined, "not to be asked: as before");
  assert.equal(bridgeOnWindows(424205, STARTED, { platform: "win32", env: {}, exec: () => ({ status: 0, stdout: "null" }) }), false, "no process of that number");
});
