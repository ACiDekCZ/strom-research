// The downloads folder a browser saves into, on Windows the one its known folders name (win139 N1: a Downloads folder the
// person moved — another drive, Properties → Location — was never taken, the images waited there for good). The
// registry is read through `reg export` (UTF-16) once a process; what it writes is read here as plain text, on any
// system.

import { test } from "node:test";
import assert from "node:assert/strict";
import { DOWNLOADS_FOLDER_ID, downloadsDir, downloadsFolder, expandWindowsVars, knownDownloadsOf, regExportValue, windowsDownloads } from "../../src/core/paths.ts";

const KEY = "[HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders]";

/** A REG_EXPAND_SZ as reg export writes it: hex(2) of its UTF-16LE bytes and the closing NUL, 25 bytes a line. */
function hex2(name: string, value: string): string {
  const bytes = [...Buffer.from(`${value}\0`, "utf16le")].map((b) => b.toString(16).padStart(2, "0"));
  const head = `"${name}"=hex(2):`;
  const rows: string[] = [];
  for (let i = 0; i < bytes.length; i += 25) rows.push(bytes.slice(i, i + 25).join(","));
  return head + rows.join(",\\\r\n  ");
}

/** The file reg export writes: its header, the key, its values (a line of the old name too, as Windows keeps it). */
function exported(...values: string[]): string {
  return ["\uFEFFWindows Registry Editor Version 5.00", "", KEY, '"AppData"=hex(2):25,00,55,00,53,00,45,00,52,00,50,00,52,00,4f,00,46,00,49,00,4c,00,45,00,25,00,00,00', ...values, ""].join("\r\n");
}

const WIN = { USERPROFILE: "C:\\Users\\Lhoták", HOME: "C:\\Users\\Lhoták", SystemRoot: "C:\\Windows" };

test("reg export read: an expandable string over several lines, a plain string, the name without case — any script kept as it is", () => {
  assert.equal(regExportValue(exported(hex2(DOWNLOADS_FOLDER_ID, "%USERPROFILE%\\Downloads")), DOWNLOADS_FOLDER_ID), "%USERPROFILE%\\Downloads");
  assert.equal(regExportValue(exported(hex2(DOWNLOADS_FOLDER_ID.toLowerCase(), "D:\\Stažené soubory")), DOWNLOADS_FOLDER_ID), "D:\\Stažené soubory");
  assert.equal(regExportValue(exported(`"${DOWNLOADS_FOLDER_ID}"="E:\\\\Загрузки \\"Лхотак\\""`), DOWNLOADS_FOLDER_ID), 'E:\\Загрузки "Лхотак"');
  // decomposed as the folder is named: never composed (a path is never normalized)
  const nfd = "D:\\Stažené".normalize("NFD");
  assert.equal(regExportValue(exported(hex2(DOWNLOADS_FOLDER_ID, nfd)), DOWNLOADS_FOLDER_ID), nfd);
  assert.equal(regExportValue(exported(), DOWNLOADS_FOLDER_ID), undefined, "no such value");
  assert.equal(regExportValue(exported(`"${DOWNLOADS_FOLDER_ID}"=dword:00000001`), DOWNLOADS_FOLDER_ID), undefined, "another kind");
});

test("%NAME% from the environment, its name without case; one it has not: no folder guessed", () => {
  assert.equal(expandWindowsVars("%userprofile%\\Downloads", WIN), "C:\\Users\\Lhoták\\Downloads");
  assert.equal(expandWindowsVars("%OneDrive%\\Stažené", { ...WIN, OneDrive: "C:\\Users\\Lhoták\\OneDrive" }), "C:\\Users\\Lhoták\\OneDrive\\Stažené");
  assert.equal(expandWindowsVars("%LHOTA%\\Downloads", WIN), undefined);
  assert.equal(expandWindowsVars("D:\\Downloads", WIN), "D:\\Downloads");
});

test("the known folder of a reg export: expanded, with a drive or a share — else none", () => {
  assert.equal(knownDownloadsOf(exported(hex2(DOWNLOADS_FOLDER_ID, "%USERPROFILE%\\Downloads")), WIN), "C:\\Users\\Lhoták\\Downloads");
  assert.equal(knownDownloadsOf(exported(hex2(DOWNLOADS_FOLDER_ID, "D:\\Stažené soubory\\")), WIN), "D:\\Stažené soubory\\");
  assert.equal(knownDownloadsOf(exported(hex2(DOWNLOADS_FOLDER_ID, "\\\\server\\Lhota\\Downloads")), WIN), "\\\\server\\Lhota\\Downloads");
  assert.equal(knownDownloadsOf(exported(hex2(DOWNLOADS_FOLDER_ID, "Downloads")), WIN), undefined, "relative");
  assert.equal(knownDownloadsOf(exported(hex2(DOWNLOADS_FOLDER_ID, "%NOPE%\\Downloads")), WIN), undefined, "a variable not there");
  assert.equal(knownDownloadsOf("not a reg file at all", WIN), undefined);
});

test("Windows: a Downloads folder the person moved is the browser's while it is there; else USERPROFILE\\Downloads; an isolated installation never asks", () => {
  const moved = () => "D:\\Stažené soubory";
  const there = (d: string) => d === "D:\\Stažené soubory";
  assert.deepEqual(downloadsFolder(WIN, "win32", moved, there), { dir: "D:\\Stažené soubory", from: "system" });
  assert.deepEqual(downloadsFolder(WIN, "win32", moved, () => false).from, "default", "the drive gone");
  assert.deepEqual(downloadsFolder(WIN, "win32", () => undefined, there).from, "default");
  let asked = false;
  const isolated = downloadsFolder({ ...WIN, STROM_ISOLATED: "1" }, "win32", () => ((asked = true), "D:\\Stažené soubory"), there);
  assert.equal(isolated.from, "default");
  assert.equal(asked, false);
  // the folder strom error leaves its report in: the moved one first
  assert.equal(downloadsDir(WIN, "win32", there, moved), "D:\\Stažené soubory");
  // macOS: the profile's own
  assert.deepEqual(downloadsFolder({ HOME: "/Users/lhotak" }, "darwin", moved, there).from, "default");
});

test("the registry is the profile's strom runs as: a test's or a guard's own USERPROFILE never reads the person's", () => {
  let read = 0;
  assert.equal(windowsDownloads({ USERPROFILE: "C:\\strom-test\\Lhota" }, () => ((read += 1), exported(hex2(DOWNLOADS_FOLDER_ID, "D:\\Downloads")))), undefined);
  assert.equal(read, 0);
});
