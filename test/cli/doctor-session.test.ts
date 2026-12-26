// strom doctor is the user's: an agent at work in a session is told so at once, the computer not looked over (it ran it
// as the last check of what it wrote, two minutes each time). What a session wrote is looked over when it closes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { World, hasGit } from "../helpers.ts";

const opts = { skip: !hasGit };
const AGENT = { CLAUDECODE: "1", CLAUDE_CODE_SESSION_ID: "lhotak-doctor", STROM_WORKER: "agent-a" };
const SAID = /^Nothing to check here: strom doctor looks over this computer, for the user\./u;

async function working(): Promise<{ w: World; session: string }> {
  const w = new World();
  await w.withTree("Lhota");
  await w.ok(["person", "add", "Karel /Ukázkový/"]);
  await w.ok(["task", "add", "Křest Karla", "--level", "link", "--where", "katalog", "--about", "P1", "--why", "a", "--done-when", "b"]);
  const session = ((await w.ok(["session", "start", "T1", "--json"], { env: AGENT })).json.session as { id: string }).id;
  return { w, session };
}

test("an agent at work: strom doctor checks nothing and says whose it is; the user, a conversation and a help one get it whole", opts, async () => {
  const { w, session } = await working();
  const whole = async (args: string[], o: Parameters<World["run"]>[1] = {}) => {
    const r = await w.run(["doctor", "--json", ...args], o);
    assert.ok((r.json.checks as unknown[]).length > 5, r.out + r.err);
  };
  // a run's session: refused, no way round it offered, whatever is asked
  for (const env of [{ ...AGENT, STROM_SESSION: session }, { STROM_SESSION: session }] as Record<string, string>[])
    for (const more of [[], ["--asked"]]) {
      const r = await w.ok(["doctor", ...more], { env });
      assert.match(r.out, SAID);
      assert.doesNotMatch(r.out, /--asked/u);
    }
  const j = (await w.ok(["doctor", "--json"], { env: { ...AGENT, STROM_SESSION: session } })).json;
  assert.deepEqual([j.skipped, j.session, j.checks], ["session", session, undefined]);
  // a conversation with its session open: the same, with the way when the user asked
  const chat = await w.ok(["doctor"], { env: AGENT });
  assert.match(chat.out, SAID);
  assert.match(chat.out, /The user asked how this computer is: strom doctor --asked/u);
  await whole(["--asked"], { env: AGENT });
  // the user in a terminal; a help conversation; another agent with no session here
  await whole([], { tty: true });
  await whole([], { env: { ...AGENT, STROM_HELP: "1" } });
  await whole([], { env: { CLAUDECODE: "1", STROM_WORKER: "agent-b" } });
  // not offered to the one at work, in the overview nor the catalog read as text; to the others it is
  for (const args of [["help"], ["commands"]]) {
    assert.doesNotMatch((await w.ok(args, { env: AGENT })).out, /(^ {2}|: | · )doctor(?= )/mu, args.join(" "));
    assert.match((await w.ok(args)).out, /(^ {2}|: | · )doctor(?= )/mu, args.join(" "));
  }
  assert.match((await w.ok(["help", "doctor"], { env: AGENT })).out, /^strom doctor/u);
  // the session closed: a conversation asks about the computer as before
  await w.ok(["session", "close", "--done", "nenalezen", "--next", "oddací matrika"], { env: AGENT });
  await whole([], { env: AGENT });
  w.cleanup();
});

test("a session closing says what of its own writes does not fit together, never what was there before it", opts, async () => {
  const w = new World();
  await w.withTree("Lhota");
  for (const [name, born, died] of [["Matěj /Lhoták/", "1800", "1850"], ["Karel /Ukázkový/", "1820", "1880"]] as const)
    await w.ok(["person", "add", name, "--born", born, "--died", died]);
  // an old fault: not this session's
  await w.ok(["event", "add", "P1", "RESI", "--date", "1861", "--place", "Lhota"]);
  await w.ok(["task", "add", "Bydliště Karla", "--level", "link", "--where", "katalog", "--about", "P2", "--why", "a", "--done-when", "b"]);
  await w.ok(["session", "start", "T1"], { env: AGENT });
  const e = (await w.ok(["event", "add", "P2", "RESI", "--date", "1890", "--place", "Lhota", "--json"], { env: AGENT })).json;
  const id = JSON.stringify(e).match(/E\d{4,}/u)![0];
  const r = (await w.ok(["session", "close", "--done", "bydliště nalezeno", "--next", "úmrtí", "--json"], { env: AGENT })).json;
  assert.deepEqual((r.findings as { code: string; id: string }[]).map((f) => [f.code, f.id]), [["after-death", id]]);
  assert.equal(r.session.state, "closed", "said, never in the way");
  // nothing written that does not fit: nothing said
  await w.ok(["task", "add", "Křest Matěje", "--level", "link", "--where", "katalog", "--about", "P1", "--why", "a", "--done-when", "b"]);
  await w.ok(["session", "start", "T2"], { env: AGENT });
  const quiet = await w.ok(["session", "close", "--done", "nenalezen", "--next", "jiná farnost"], { env: AGENT });
  assert.doesNotMatch(quiet.out, /does not fit together/u);
  w.cleanup();
});
