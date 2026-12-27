// strom-research://handover?do=open (spec 201 U9): a task somebody sent, where no research runs to take its file. The
// link carries one fixed word and nothing else; the terminal asks for the file and goes on as strom unpack, on the
// person's yes. Made-up names only.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { hasGit, World } from "../helpers.ts";
import { LINK_ACTIONS, LinkError, linkText, parseLink } from "../../src/core/links.ts";
import { FORMAT_1 } from "./task-open.helpers.ts";

const LINK = "strom-research://handover?do=open";
const opts = { skip: !hasGit || process.platform === "win32" };

test("the link carries its one word: no research, file, address or agent is read of it", () => {
  assert.ok((LINK_ACTIONS as readonly string[]).includes("handover"));
  for (const more of ["", "&file=/etc/hosts", "&file=" + "a".repeat(64), "&tree=0f8c2d4e-1b2a-4c3d-9e8f-7a6b5c4d3e2f", "&url=https://lhota.example/x.zip&yes=1&agent=codex"]) {
    const link = parseLink(LINK + more);
    assert.deepEqual(link, { action: "handover", do: "open" }, more);
    assert.equal(linkText(link as Exclude<typeof link, { action: "menu" }>), LINK);
  }
  for (const bad of ["strom-research://handover", "strom-research://handover?do=accept", "strom-research://handover?do=Open", "strom-research://handover?do=", "strom-research://handover?tree=0f8c2d4e-1b2a-4c3d-9e8f-7a6b5c4d3e2f&decide=agent&source=own"])
    assert.throws(() => parseLink(bad), LinkError, bad);
});

test("in the terminal: the file is asked for, a wrong one again; opened on the person's yes alone", opts, async () => {
  const w = new World();
  try {
    await w.ok(["setup", "--yes"]);
    const trees = path.dirname(w.treeDir("x"));
    const now = () => (fs.existsSync(trees) ? fs.readdirSync(trees).filter((n) => fs.existsSync(path.join(trees, n, "strom.json"))) : []);
    const file = path.join(w.dir, "Křest Vojtěcha Lhotáka.zip");
    fs.copyFileSync(path.join(FORMAT_1, "person.zip"), file);
    const none = await w.run(["link", "open", LINK], { tty: true, answers: ["0"] });
    assert.match(none.out, /Úkol od někoho jiného\nZe souboru ZIP vznikne samostatný výzkum/u);
    assert.deepEqual(now(), []);
    const no = await w.run(["link", "open", LINK], { tty: true, answers: [`'${file}'`, "n", ""] });
    assert.match(no.out, /Křest Vojtěcha Lhotáka/u);
    assert.deepEqual(now(), []);
    // a file that is not there, then the one dragged in with its spaces escaped
    const yes = await w.run(["link", "open", `${LINK}&file=${encodeURIComponent(file)}`], { tty: true, answers: [path.join(w.dir, "nic.zip"), file.replaceAll(" ", "\\ "), "a", ""] });
    assert.equal(now().length, 1, yes.out + yes.err);
    assert.match(yes.out, /je tady jako samostatný výzkum/u);
  } finally {
    await w.cleanup();
  }
});

test("with no terminal one is opened for it, with the link written again from its one word", opts, async () => {
  const w = new World();
  try {
    await w.ok(["setup", "--yes"]);
    const r = await w.ok(["link", "open", `${LINK}&file=/etc/hosts`, "--json"], { env: { STROM_ISOLATED: "1", STROM_TERMINAL_TEST: "script" } });
    assert.deepEqual([r.json.done, r.json.action, r.json.do], [true, "handover", "open"], r.out);
    const found = (fs.readdirSync(w.dir, { recursive: true }) as string[]).filter((f) => f.includes(`${path.sep}open${path.sep}`) && fs.statSync(path.join(w.dir, f)).isFile()).map((f) => fs.readFileSync(path.join(w.dir, f), "utf8"));
    assert.ok(found.some((t) => t.includes(LINK)), JSON.stringify(found));
    assert.ok(!found.some((t) => t.includes("/etc/hosts")));
  } finally {
    await w.cleanup();
  }
});
