// What agents type that strom does not take (live run, 2026-11-14): the option or command they meant said in the error,
// another name taken only where it can mean nothing else — query --person (--of), history read (history show · list),
// task view (task show), search add --about (--task, --surname), recordset list --repo-of (--repo).

import { test } from "node:test";
import assert from "node:assert/strict";
import "../../src/commands/index.ts";
import { checkArgs, parseOptions, resolveCommand } from "../../src/cli/execute.ts";
import { commands, match } from "../../src/cli/registry.ts";
import { UsageError } from "../../src/core/errors.ts";

/** The error a line gives: its message and hint. */
function mistake(f: () => unknown): { message: string; hint: string } {
  try {
    f();
  } catch (e) {
    assert.ok(e instanceof UsageError, String(e));
    return { message: e.message, hint: e.hint ?? "" };
  }
  assert.fail("no error");
}

const def = (...words: string[]) => match(words)!.def;

test("an option agents type for another: the one meant, with what it takes — several when it may be either", () => {
  const person = mistake(() => parseOptions(def("query"), ["--person", "P0001"]));
  assert.equal(person.message, "unknown option --person for strom query");
  assert.match(person.hint, /^meant: --of <P…> — the person the relations are to/);
  const about = mistake(() => parseOptions(def("search", "add"), ["Křty Lhoták", "--about", "P0001"]));
  assert.equal(about.message, "unknown option --about for strom search add");
  assert.match(about.hint, /^meant: --surname <name> — surnames looked for \(repeatable\) · --task <T…> — task this search served/);
});

test("another name of an option, taken as it: --repo-of for recordset list's --repo, wake's --note for --reason", () => {
  assert.equal(parseOptions(def("recordset", "list"), ["--repo-of", "R0001"]).values.repo, "R0001");
  assert.equal(parseOptions(def("recordset", "list"), ["--repo-of=R0002"]).values.repo, "R0002");
  assert.equal(parseOptions(def("task", "wake"), ["T0001", "--note", "znovu"]).values.note, "znovu");
  assert.equal(parseOptions(def("task", "list"), ["--all"]).values.all, true);
});

test("a command a group does not have: another word for one of its commands, a group that is a command too, its commands behind a gate", () => {
  // a group that is a command of its own (strom history): a word after it is no argument but a command it lacks
  const read = mistake(() => resolveCommand(["history", "read"]));
  assert.equal(read.message, 'unknown command "strom history read"');
  assert.equal(read.hint, "similar command: strom history show · strom history list");
  assert.equal(mistake(() => resolveCommand(["history", "lst"])).hint, "similar command: strom history list");
  // another word for show
  assert.equal(mistake(() => resolveCommand(["task", "view", "T0001"])).hint, "similar command: strom task show T0001 · strom task list");
  assert.equal(mistake(() => resolveCommand(["person", "get", "P0001"])).hint, "similar command: strom person show P0001 · strom person list");
  // what was taken stays taken: the group alone, its options, its own commands; a typo still the near one
  assert.deepEqual(resolveCommand(["history", "--limit", "3"]).def.path, ["history"]);
  assert.deepEqual(resolveCommand(["history", "list", "--event", "x"]).def.path, ["history", "list"]);
  assert.equal(mistake(() => resolveCommand(["person", "ad"])).hint, "similar command: strom person add");
});

test("a place looked up as agents type it (live run, 2026-11-25): place find|search <name>, place <name>, place list --match — strom place list <name>", () => {
  const find = mistake(() => resolveCommand(["place", "find", "Lhota"]));
  assert.equal(find.message, 'unknown command "strom place find"');
  assert.equal(find.hint, "similar command: strom place list Lhota");
  assert.equal(mistake(() => resolveCommand(["place", "search", "Nová Ves"])).hint, 'similar command: strom place list "Nová Ves"');
  assert.equal(mistake(() => resolveCommand(["place", "Lhota"])).hint, "similar command: strom place list Lhota");
  assert.equal(mistake(() => resolveCommand(["place", "Лгота"])).hint, "similar command: strom place list Лгота");
  // the word after another word for show goes into it; a list that takes none says none
  assert.equal(mistake(() => resolveCommand(["task", "view", "T0003"])).hint, "similar command: strom task show T0003 · strom task list");
  // a command a few letters away stays the one said
  assert.equal(mistake(() => resolveCommand(["place", "merg", "L0001"])).hint, "similar command: strom place merge");
  const match = mistake(() => parseOptions(def("place", "list"), ["--match", "Lhota"]));
  assert.equal(match.message, "--match is no option of strom place list: <filter> is its argument");
  assert.equal(match.hint, "strom place list <filter>");
});

test("a negative number after an option that takes a value is its value, never an option (--rotate -90, live run 7. 12.)", () => {
  assert.equal(parseOptions(def("media", "view"), ["B1:3", "--rotate", "-90"]).values.rotate, "-90");
  assert.equal(parseOptions(def("media", "view"), ["B1:3", "--rotate=-90"]).values.rotate, "-90");
  // a word after "--" stays as typed; an option that takes no value is not given one
  assert.deepEqual(parseOptions(def("media", "view"), ["B1:3", "--", "-90"]).positionals, ["B1:3", "-90"]);
  assert.match(mistake(() => parseOptions(def("media", "view"), ["B1:3", "--grey", "-90"])).message, /-9|unknown option/);
});

test("what agents typed and the advice did not help (runs of 30 December): an advice that works, or the option taken", () => {
  // several records where one goes: the line once for each, never their IDs as one value in quotes
  const several = (path: string[], line: string[]) => {
    const p = parseOptions(def(...path), line);
    return mistake(() => checkArgs(def(...path), p.positionals, p.fix, "strom", p.values, p.each));
  };
  assert.equal(several(["person", "card"], ["P0001", "P0002"]).hint, "one at a time: strom person card P0001 && strom person card P0002");
  assert.equal(several(["readings"], ["B0001", "B0002", "--match", "Lhoták Jan"]).hint, 'one at a time: strom readings B0001 --match "Lhoták Jan" && strom readings B0002 --match "Lhoták Jan"');
  // words stay one value
  assert.equal(several(["person", "card"], ["Jan", "Lhoták"]).hint, 'as meant: strom person card "Jan Lhoták"');
  assert.equal(several(["person", "card"], ["Јован", "Лхотак"]).hint, 'as meant: strom person card "Јован Лхотак"');
  // the same thing by another name: taken, and said
  const about = parseOptions(def("task", "list"), ["--person", "P0001"]);
  assert.equal(about.values.about, "P0001");
  assert.deepEqual(about.readAs, ["(--person read as --about)"]);
  assert.equal(parseOptions(def("task", "list"), ["--recordset", "B0001"]).values.book, "B0001");
  // what another command does: that one
  const other = (path: string[], line: string[]) => mistake(() => parseOptions(def(...path), line)).hint;
  assert.equal(other(["person", "list"], ["--place", "Lhota"]), 'another command: strom query --place "<name>"');
  assert.equal(other(["person", "edit"], ["P0001", "--note", "x"]), 'another command: strom note add <P…> "<text>"');
  assert.equal(other(["query"], ["--name", "Jan Lhoták"]), 'another command: strom query --surname "<surname>" · strom person list "<name>"');
  assert.equal(other(["source", "list"], ["--match", "křest"]), "strom source list <filter>");
  assert.equal(other(["recordset", "list"], ["--search", "Lhota"]), "strom recordset list <filter>");
  // every such advice names a command there is, with options it has
  for (const c of commands())
    for (const line of Object.values(c.elsewhere ?? {}))
      for (const one of line.split(" · ")) {
        const words = one.replace(/<[^>]*>/gu, "x").replace(/"/gu, "").split(" ").slice(1);
        const r = resolveCommand(words);
        const p = parseOptions(r.def, r.rest);
        checkArgs(r.def, p.positionals, p.fix);
      }
});
