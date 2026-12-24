// A scripted "agent" for testing `strom run`: it does what a real agent is
// told to do in the brief, through the strom on its PATH.
import { spawnSync } from "node:child_process";

// Windows: strom is a launcher (strom.cmd) only cmd.exe starts, and the shell option joins the arguments with spaces as
// they are — each one quoted for cmd.exe, else "done by run-…" came as three (found on Windows, W136-T1)
const win = process.platform === "win32";
const cmdQuote = (a: string) => (/^[\p{L}\p{N}_.\-/:=@]+$/u.test(a) ? a : `"${a.replace(/"/g, '""')}"`);
const strom = (...args: string[]) => {
  const r = spawnSync("strom", win ? args.map(cmdQuote) : args, { encoding: "utf8", env: process.env, shell: win });
  process.stdout.write(`$ strom ${args.join(" ")} → ${r.status}\n`);
  if (r.status !== 0) process.stdout.write(r.stdout + r.stderr);
  return r;
};

const prompt = process.env.STROM_PROMPT ?? "";

// A reader (strom read): opens nothing, writes a report — a find on the first image of the batch.
if (process.env.STROM_READER === "1") {
  const { appendFileSync, writeFileSync } = await import("node:fs");
  const report = /Write your report to (.+?) AS YOU GO/.exec(prompt)?.[1];
  // strom clips: where each entry is (every entry found at the same place), then the check (a title with "cizí" is the wrong entry, "úzký" cut off once)
  if (prompt.includes("find that entry on it")) {
    // a title with "prošlé" is a search over many entries, not one entry
    for (const m of prompt.matchAll(/^### (S\d{4}) — (.*)\n(?:(?!###)[\s\S])*?^image (M\d{4}):/gm))
      appendFileSync(report!, m[2]!.includes("prošlé") ? `## ${m[1]} · ${m[3]}\nresult: many\n\n` : `## ${m[1]} · ${m[3]}\nresult: found\nregion: 0.1,0.2,0.5,0.1\n\n`);
    process.exit(0);
  }
  if (prompt.includes("cut-out of a scan")) {
    // "úzký": cut off at the bottom the first time, whole once cut out wider
    const again = /-check\d-\d+\.md$/.test(report!);
    for (const m of prompt.matchAll(/^### (S\d{4}) · (M\d{4}) — (.*)$/gm))
      appendFileSync(report!, `## ${m[1]} · ${m[2]}\nverdict: ${m[3]!.includes("cizí") ? "wrong\nwhy: another child" : m[3]!.includes("úzký") && !again ? "cut\nmissing: bottom\nwhy: the last line is cut off" : "ok"}\n\n`);
    process.exit(0);
  }
  // strom transcripts: the words ("nečitelný" cannot be read), then the check ("oprava": corrected, "cizí": another entry)
  if (prompt.includes("write the entry's words")) {
    for (const m of prompt.matchAll(/^### (S\d{4}) — (.*)$/gm))
      appendFileSync(report!, m[2]!.includes("nečitelný") ? `## ${m[1]}\nresult: unreadable\n\n` : `## ${m[1]}\nresult: read\ntranscript:\nJoannes filius\nJosephi Nowak [?]\n\n`);
    process.exit(0);
  }
  if (prompt.includes("hold the words against it")) {
    for (const m of prompt.matchAll(/^### (S\d{4}) — (.*)$/gm))
      appendFileSync(
        report!,
        m[2]!.includes("cizí")
          ? `## ${m[1]}\nverdict: wrong\ntranscript:\nwhy: another child\n\n`
          : m[2]!.includes("oprava")
            ? `## ${m[1]}\nverdict: fixed\ntranscript:\nJoannes filius\nJosephi Nowák\nwhy: the surname\n\n`
            : `## ${m[1]}\nverdict: ok\ntranscript:\nwhy: as written\n\n`,
      );
    process.exit(0);
  }
  // the prompt kept for the test to read
  if (process.env.READER_PROMPT_OUT) appendFileSync(process.env.READER_PROMPT_OUT, prompt + "\n=====\n");
  const images = [...prompt.matchAll(/^- (M\d{4}) · image (\d+)/gm)].map((m) => ({ id: m[1]!, n: m[2]! }));
  if (process.env.AGENT_MODE === "reader-silent") {
    console.log(`## Image ${images[0]!.n} · ${images[0]!.id}\nresult: nothing`);
    process.exit(0);
  }
  // a reader that writes its report whole, its own head in the research language (strom's head gone)
  if (process.env.AGENT_MODE === "reader-own-head") {
    writeFileSync(report!, `# Čtení ${images[0]!.id} · snímek ${images[0]!.n}\n\nOtázka: celý přepis\n\n## Image ${images[0]!.n} · ${images[0]!.id}\nresult: found\nentries: Franz · 18. Oktober · Haus 13\n\n`);
    process.exit(0);
  }
  // a richer report: a possible match only in what was illegible, a gap in the page numbering
  if (process.env.AGENT_MODE === "reader-rich") {
    images.forEach((img, i) =>
      appendFileSync(
        report!,
        i === 1
          ? `## Image ${img.n} · ${img.id}\nresult: nothing\nentries: —\nillegible: 3. zápis: muž, 58 let, příjmení nečitelné, dům sedí — rodina snad na 50 %\npages: 21–22\ngaps: strany 11–20 chybí: po 10 následuje 21\n\n`
          : `## Image ${img.n} · ${img.id}\nresult: ${i === 0 ? "found" : "nothing"}\nentries: ${i === 0 ? "Franz · 18. Oktober · Haus 13" : "—"}\nillegible: —\n\n`,
      ),
    );
    process.exit(0);
  }
  // nothing found, a possible match on the second image it could not read
  if (process.env.AGENT_MODE === "reader-unclear") {
    images.forEach((img, i) =>
      appendFileSync(report!, i === 1 ? `## Image ${img.n} · ${img.id}\nresult: unclear\nentries: pravý okraj, poznámka: „…ský“, jméno nečitelné\n\n` : `## Image ${img.n} · ${img.id}\nresult: nothing\n\n`),
    );
    process.exit(0);
  }
  images.forEach((img, i) => {
    appendFileSync(report!, `## Image ${img.n} · ${img.id}\nresult: ${i === 0 ? "found" : "nothing"}\nentries: ${i === 0 ? "Franz · 18. Oktober · Haus 13" : "—"}\n\n`);
  });
  console.log(`done: ${images.length} images, found on ${images[0]?.n}`);
  process.exit(0);
}
const task = /## Task (T\d{4})/.exec(prompt)?.[1];
const mode = process.env.AGENT_MODE ?? "work";

if (mode === "limit") {
  console.log("Claude usage limit reached. Your limit resets at 7pm.");
  process.exit(1);
}
// the plan's limit cuts off the first session (resets AGENT_LIMIT_IN ms after it says so, none: no time said), the next ones as echo
if (mode === "limit-once" && !(await import("node:fs")).existsSync(".strom/agent-limit-once")) {
  (await import("node:fs")).writeFileSync(".strom/agent-limit-once", "");
  // (an ISO time without its milliseconds: the agent's words are read up to a dot)
  const at = process.env.AGENT_LIMIT_IN ? new Date(Date.now() + Number(process.env.AGENT_LIMIT_IN)).toISOString().replace(/\.\d{3}Z$/, "Z") : undefined;
  console.log(at ? `Claude usage limit reached. Your limit resets at ${at}.` : "Claude usage limit reached.");
  process.exit(1);
}
// a run of strom task review: each task of its brief dropped ("review"), said not to be sure of ("review-unsure"), or no
// word of any ("review-silent"); then done with it
if (mode.startsWith("review") && task) {
  if (mode !== "review-silent")
    for (const m of new Set([...prompt.matchAll(/^### (T\d+) \(/gm)].map((x) => x[1]!)))
      strom("task", "review", m, "--propose", "drop", "--why", "beze smyslu po rozhodnutí", ...(mode === "review-unsure" ? ["--unsure"] : []));
  strom("session", "close", "--done", "přehodnoceno", "--next", "nic");
  process.exit(0);
}
if (mode === "die") process.exit(0); // leaves the session open
// holds its task (test/cli/holds.test.ts): its first session says who it is (AGENT_DIR/agent.json) and waits, writing
// nothing, until AGENT_DIR/go is there — then a read and two writes, how each ended in AGENT_DIR/after.json; a later
// session as "done"
if (mode === "hold" && task) {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const dir = process.env.AGENT_DIR!;
  let first = true;
  try {
    fs.mkdirSync(path.join(dir, "first"));
  } catch {
    first = false;
  }
  if (first) {
    fs.writeFileSync(path.join(dir, "agent.json.tmp"), JSON.stringify({ pid: process.pid, task, session: process.env.STROM_SESSION }));
    fs.renameSync(path.join(dir, "agent.json.tmp"), path.join(dir, "agent.json"));
    // (never left behind by a test that failed: gone after four minutes)
    const until = Date.now() + 240_000;
    while (!fs.existsSync(path.join(dir, "go")) && Date.now() < until) await new Promise((r) => setTimeout(r, 50));
    const said = (r: ReturnType<typeof strom>) => ({ code: r.status, err: r.stderr });
    const after = {
      read: said(strom("task", "list")),
      note: said(strom("session", "note", "obrazy 1–5 přečteny")),
      done: said(strom("task", "done", task, "--result", "found by the one taken over")),
    };
    fs.writeFileSync(path.join(dir, "after.json.tmp"), JSON.stringify(after));
    fs.renameSync(path.join(dir, "after.json.tmp"), path.join(dir, "after.json"));
    process.exit(0);
  }
}
// runs of lines side by side (test/cli/run-lines.test.ts): each session says which run took which task
// (AGENT_DIR/took-<worker>-<task>) and waits until AGENT_DIR/go is there, then as "done"
if (mode === "wait") {
  const fs = await import("node:fs");
  const path = await import("node:path");
  const dir = process.env.AGENT_DIR!;
  fs.writeFileSync(path.join(dir, `took-${process.env.STROM_WORKER ?? "?"}-${task ?? "none"}`), "");
  const until = Date.now() + 240_000;
  while (!fs.existsSync(path.join(dir, "go")) && Date.now() < until) await new Promise((r) => setTimeout(r, 50));
}
// its task done and the session closed, nothing else written (runs side by side: test/cli/run-race.test.ts)
if (mode === "done" || mode === "hold" || mode === "wait") {
  if (task) strom("task", "done", task, "--result", `done by ${process.env.STROM_WORKER ?? "?"}`);
  strom("session", "close", "--summary", "done", "--next", "nothing");
  process.exit(0);
}
if (mode === "denied") {
  // what an agent reports when its permissions refuse strom (stands in for Claude's permission_denials)
  console.log("denied: Bash: strom input show I0001");
  process.exit(0);
}
if (mode === "denied-ps") {
  // Codex on Windows: strom said through PowerShell, refused by its sandbox (.git closed) — GitHub #8
  console.log(`denied: Bash: "C:\\WINDOWS\\System32\\WindowsPowerShell\\v1.0\\powershell.exe" -NoProfile -Command 'strom.cmd note add P0001 "Lhoták z Lhoty"'`);
  process.exit(0);
}
// a session handed back at once, its time hardly begun: with the reason (strom says the time left otherwise)
if (mode === "denied-once") {
  // one compound command refused (strom … && a loop), the rest of its work through strom as usual
  console.log("denied: Bash: strom fetch x 1 --images 9-9 && for i in 9; strom media view B1:$i; end");
  strom("session", "close", "--continue", "--summary", "read what it could", "--next", "the rest", "--reason", "nothing more to do in this session");
  process.exit(0);
}
if (mode === "sleep-wrap" && process.env.STROM_WRAP_UP === "1") {
  // stopped at its time limit, then resumed: writes down what it found and closes
  const r = strom("task", "list");
  process.stdout.write(r.stderr);
  strom("session", "note", "read images 1-10: nothing yet");
  strom("session", "close", "--continue", "--summary", "wrapped up: images 1-10 read, nothing", "--next", "image 11");
  process.exit(0);
}
if (mode === "sleep" && process.env.STROM_WRAP_UP === "1") process.exit(0); // resumed, it writes nothing down
if (mode === "sleep" || mode === "sleep-wrap") {
  await new Promise((r) => setTimeout(r, 30_000)); // stopped by the session time limit
  process.exit(0);
}
if (mode === "finish") {
  // works on, running strom now and then, until strom says the user asks it to finish: then writes down and closes
  for (let i = 0; i < 300; i++) {
    const r = strom("task", "list");
    if (/the user asks you to finish this session now/.test(r.stderr)) {
      strom("session", "note", "images 1-5 read: nothing");
      strom("session", "close", "--continue", "--summary", "asked to finish: images 1-5 read, nothing", "--next", "image 6");
      process.exit(0);
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  process.exit(0);
}
if (mode === "idle") {
  // works on nothing, hands the task back
  strom("session", "close", "--continue", "--summary", "nothing yet", "--next", "try again", "--reason", "nothing more to do in this session");
  process.exit(0);
}
if (mode === "fetch-wait") {
  // tries an archive whose images wait for the person's decision, records the search and hands the task back
  strom("fetch", "zkusebni", "5359", "--images", "1-2", "--recordset", "B1");
  strom("search", "add", "Křty 1903-1907", "--recordset", "B1", "--years", "1903-1907", "--method", "page-by-page", "--result", "negative");
  strom("session", "close", "--continue", "--summary", "the images wait for the archive", "--next", "images 1-2", "--reason", "the images wait for the person's decision");
  process.exit(0);
}
if (mode === "fetch-background") {
  // an archive's limit: its images fetched in the background, the task handed back; once they are here, read and done
  const here = JSON.parse(strom("media", "list", "--recordset", "B1", "--json").stdout || "{}").total ?? 0;
  if (here >= 2) {
    if (task) strom("task", "done", task, "--result", `images here: ${here}`);
    strom("session", "close", "--summary", "images read", "--next", "nothing");
    process.exit(0);
  }
  strom("fetch", "zkusebni", "5359", "--images", "1-2", "--recordset", "B1", "--background");
  strom("session", "close", "--continue", "--summary", "the images come after the archive's limit", "--next", "images 1-2", "--reason", "the images come only after the archive's limit");
  process.exit(0);
}
if (mode === "echo" || mode === "limit-once") {
  // what the agent got: its arguments and the prompt on stdin
  const stdin = await new Promise<string>((resolve) => {
    let s = "";
    process.stdin.on("data", (d) => (s += d)).on("end", () => resolve(s));
  });
  console.log(`args: ${process.argv.slice(2).join(" ")}`);
  console.log(`stdin: ${stdin.includes("## Task") ? "brief" : "none"}`);
  strom("session", "close", "--continue", "--summary", "echo", "--next", "echo", "--reason", "nothing more to do in this session");
  process.exit(0);
}

strom("source", "add", "Křest Jana Nováka 1905", "--kind", "baptism", "--recordset", "B1", "--locator", "fol. 45", "--form", "original", "--information", "primary", "--transcript", "Joannes filius Josephi");
strom("event", "add", "P1", "CHR", "--date", "25 JUN 1905", "--cite", "S1", "--status", "proven");
strom("search", "add", "Křty Novák 1903-1907", "--recordset", "B1", "--years", "1903-1907", "--surname", "Novák", "--method", "page-by-page", "--result", "found", "--found", "S1");
if (task) strom("task", "done", task, "--result", "baptism found fol. 45");
strom("session", "close", "--summary", "baptism of Jan found", "--next", "marriage of Josef");
