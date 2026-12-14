// A file the person put at someone themselves — their portrait, attached to a person in the Strom app, sent for one
// person — is of that person: the agent is told so where it reads the file (strom input show, the brief) and where it
// writes a task or a wait naming it (strom task add|wait), never to ask who it shows — at most to confirm it (spec 145
// T17, 12. 12.: a family's question asked who was on a photo the person had attached to that very person). A reader's
// or an agent's guess (sorted), a person taken off it, a file sent for several people, a text: nothing said.

import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { World, hasGit } from "../helpers.ts";
import { Tree } from "../../src/core/tree.ts";
import { create } from "../../src/core/records.ts";
import type { Input } from "../../src/core/model.ts";

const opts = { skip: !hasGit };
const AT = "2026-12-12T10:44:13.000Z";

test("a file the person put at someone: who it is of taken from there — input show, task add, task wait and the brief say so; a guess, a person taken off, a file of several people, a text: nothing", opts, async () => {
  const w = new World();
  try {
    await w.withTree("Lhotákovi");
    await w.ok(["research", "new", "Lhotákovi z Lhoty", "--new-person", "Václav /Lhoták/", "--born", "1890"]);
    await w.ok(["person", "add", "Anna /Lhotáková/".normalize("NFD"), "--sex", "F", "--born", "1893"]);
    await w.ok(["person", "add", "Евa /Лхотакова/", "--sex", "F"]);
    const tree = Tree.open(w.cwd, w.env);
    const ids: string[] = [];
    tree.withTreeLock(() => {
      const file = (n: string, extra: Partial<Input>) =>
        create<Input>(tree, "input", { name: `${n}.jpg`, file: `inputs/${n}.jpg`, sha: crypto.createHash("sha256").update(n).digest("hex"), mime: "image/jpeg", kind: "photo", state: "new", from: "the Strom app", notes: [], ...extra } as never, (id) => `+${id}`).id;
      // attached to Anna in the app's tree; Václav's portrait; a reader's guess alone; sent for two; Anna taken off
      ids.push(file("lhota-svatba", { links: [{ type: "person", ref: "P0002", order: 0, at: AT, input: "I9000" }], persons: ["P0002"] }));
      ids.push(file("lhota-portret", { links: [{ type: "personPortrait", ref: "P0001", order: 0, at: AT }] }));
      ids.push(file("lhota-skupina", { sorted: { as: "photo", persons: ["P0003"], at: AT, by: "N0001" } }));
      ids.push(file("lhota-dvojice", { persons: ["P0001", "P0002"] }));
      ids.push(file("lhota-sundana", { links: [{ type: "person", ref: "P0002", order: 1, at: AT }], declined: [{ person: "P0002", at: AT, by: "user" }] }));
      // a text sent for Anna alone: who is on it is no question of a text
      ids.push(file("lhota-vzpominka", { name: "lhota-vzpominka.txt", file: "inputs/lhota-vzpominka.txt", mime: "text/plain", kind: "text", persons: ["P0002"] }));
      tree.commit("six files");
    });
    const [attached, portrait, guessed, two, takenOff, text] = ids as [string, string, string, string, string, string];

    // where the agent reads it
    const shown = await w.ok(["input", "show", attached]);
    assert.match(shown.out, /who\s+attached to P0002 in the person's tree \(the person put it so\) — taken from there: never a task or a question to the family to find out who it is or whether it is P0002/);
    assert.doesNotMatch(shown.out, /^of\s/mu, "one person: said once, as the person's placement");
    assert.deepEqual((await w.ok(["input", "show", portrait, "--json"])).json.placed, [{ person: "P0001", as: "portrait" }]);
    for (const id of [guessed, two, takenOff, text]) {
      const r = await w.ok(["input", "show", id, "--json"]);
      assert.equal(r.json.placed, undefined, `${id}: nobody put it at one person`);
    }
    assert.match((await w.ok(["input", "show", two])).out, /^of\s+P0001, P0002$/mu);

    // a task naming it — in its words too ("…, I0001, …"), as a session wrote it on 12. 12.
    const added = await w.ok(["task", "add", "Zjistit, kdo je na fotografii", "--level", "verify", "--where", `rodina Lhotákových, ${attached}, oddací list`, "--why", "Popisek jmenuje jiného manžela.", "--done-when", "Jisté, kdo to je.", "--about", "P0002", "--json"]);
    const a = added.json;
    assert.deepEqual(a.placed, { [attached]: [{ person: "P0002", as: "attachment" }] });
    const plain = await w.ok(["task", "add", "Zjistit, kdo je na fotografii skupiny", "--level", "verify", "--where", `${guessed}, ${two}, ${takenOff}, ${text}`, "--why", "Nikdo neví.", "--done-when", "Jisté.", "--about", "P0003", "--anyway"]);
    assert.doesNotMatch(plain.out, /who it is of/, "a guess, two people, a person taken off, a text: nothing said");

    // the wait for the family: told before it goes out, at most a confirmation
    const waited = await w.ok(["task", "wait", a.task.id, "--on", `Od rodiny: kdo je na fotografii ${portrait}?`, "--kind", "family"]);
    assert.match(waited.out, new RegExp(`· ${attached}: who it is of: attached to P0002 in the person's tree`, "u"));
    assert.match(waited.out, new RegExp(`· ${portrait}: who it is of: P0001's portrait .* at most a question confirming it is P0001`, "u"));
    const wj = (await w.ok(["task", "wait", a.task.id, "--on", `Od rodiny potvrzení, zda je na ${attached} P0002.`, "--kind", "family", "--json"])).json;
    assert.deepEqual(Object.keys(wj.placed), [attached]);

    // the brief of the task: its words name the file, said with the task
    const brief = (await w.ok(["brief", a.task.id])).out;
    assert.match(brief, new RegExp(`· ${attached}: who it is of: attached to P0002`, "u"));
    // an intake task of it: its material says so with the file, once
    const intake = (await w.ok(["task", "add", "Projít fotografii", "--level", "intake", "--where", attached, "--why", "Poslala ji rodina.", "--done-when", "Prošlé.", "--json"])).json;
    const ib = (await w.ok(["brief", intake.task.id])).out;
    assert.equal(ib.split("who it is of: attached to P0002").length - 1, 1, "said once, with the material");
    assert.doesNotMatch(ib, /^of: P0002$/mu);

    // the guide gives the rule
    assert.match((await w.ok(["guide"])).out, /who it shows is never a task nor a question to the family — at most\s+one confirming it/);
  } finally {
    w.cleanup();
  }
});
