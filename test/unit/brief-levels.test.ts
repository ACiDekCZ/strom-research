// The brief by level: the method's parts a level uses and no others, the writing commands of its sheet with their
// usage from the registry, and the size of both — what every session of that level carries on every turn.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import "../../src/commands/index.ts";
import { assetPath, CENSUS_CONDITIONS, FRAMES_CONDITION, HOUSE_CONDITIONS, STORY_CONDITIONS, HOUSE_TAKEOVER, methodFor, methodPage, METHOD_CONDITIONS, METHOD_LINKS } from "../../src/core/assets.ts";
import { commandSheet } from "../../src/brief/sheet.ts";
import { TASK_LEVELS } from "../../src/core/model.ts";
import { guideText } from "../../src/commands/guide.ts";

const EVERY = [...METHOD_CONDITIONS];
const sheet = (level: string) => commandSheet(level, { connectors: [{ name: "example-archive", archive: "Example Archive", serves: true }, { name: "other-archive", serves: false }] });
const line = (text: string, command: string) => text.split("\n").find((l) => l.startsWith(`  strom ${command} `)) ?? "";

test("method pages: every mark names levels or conditions, is closed, and none nests", () => {
  const known = new Set<string>([...TASK_LEVELS, METHOD_LINKS, ...METHOD_CONDITIONS, ...CENSUS_CONDITIONS, ...HOUSE_CONDITIONS, ...STORY_CONDITIONS, FRAMES_CONDITION]);
  for (const file of fs.readdirSync(assetPath("method")).filter((f) => f.endsWith(".md"))) {
    let open = false;
    for (const l of fs.readFileSync(assetPath("method", file), "utf8").split("\n")) {
      const mark = /^<!-- for ([^>]*?) -->$/u.exec(l);
      if (mark) {
        assert.ok(!open, `${file}: a mark inside a mark`);
        open = true;
        for (const w of mark[1]!.trim().split(/\s+/u)) assert.ok(known.has(w), `${file}: unknown "${w}"`);
      } else if (l === "<!-- end -->") {
        assert.ok(open, `${file}: an end without its mark`);
        open = false;
      } else assert.doesNotMatch(l, /<!--/u, `${file}: a mark not on its own line`);
    }
    assert.ok(!open, `${file}: a mark not closed`);
  }
  // nothing of the marks reaches a brief
  for (const level of TASK_LEVELS) assert.doesNotMatch(methodFor(level, EVERY), /<!--/u);
});

test("method by level: a level gets the parts it uses, never the parts it does not", () => {
  const has = (level: string, re: RegExp, conditions: string[] = EVERY) => re.test(methodFor(level, conditions));
  // reading and recording entries: the levels that read records
  for (const level of ["link", "verify", "enrich"]) {
    assert.ok(has(level, /# Method: recording an entry/), level);
    assert.ok(has(level, /# Method: reading scans/), level);
    assert.ok(has(level, /Extract everything the first time/), level);
    assert.ok(has(level, /Say what a hypothesis would connect/), level);
    // the delegation rule and the premise check stay with them
    // a range is browsed by strom read (in halves where the script is small), a subagent reads only crops of the
    // entries found — the same model, about a dollar or two less a run (found in a live run of beta.7)
    assert.ok(has(level, /\*\*Browsing a book or a range is a reader's job\*\*: `strom read B0001\n {2}--images 40-69 --question "…"` \(small script: `--half both`\)/), level);
    // for every agent, also one with subagents of its own: its subagents on a range cost about three times as much
    assert.ok(has(level, /notes\/readings\/\. For every agent, also one with subagents of its own: a\n {2}third of their cost, every reading kept\./), level);
    assert.ok(has(level, /A subagent \(strom-scan-reader, called without `model`\) reads only crops of the\n {2}entries found, about six scans each with the whole question — never a range\n {2}`strom read` can browse\./), level);
    // a reader writes down only what it is told to, and a reader's "unclear" holds a negative back
    assert.ok(has(level, /\*\*A reader is told exactly what to write down\*\* — page numbers\n {2}and headings only, one surname's entries, one entry whole — and transcribes\n {2}nothing else\./), level);
    assert.ok(has(level, /every place a reader\n {2}found unclear looked at closer \(else `--result inconclusive`, the place in\n {2}`--note`\)/), level);
    assert.ok(has(level, /Check the premise first/), level);
    // a whole view finds, a crop is read; an entry not found on a whole view is looked at in halves first
    assert.ok(has(level, /\*\*Transcribe only from a crop\*\*[\s\S]*`--half both` before calling it not found/), level);
  }
  assert.ok(has("intake", /# Method: reading scans/) && !has("intake", /# Method: recording an entry/));
  // locating books identifies people and searches, but reads no entry whole and connects nobody
  assert.ok(has("locate", /A namesake is not your person/));
  assert.ok(has("locate", /Negative results are results/));
  assert.ok(has("locate", /The tree first, then above it/));
  assert.ok(!has("locate", /Extract everything the first time/));
  assert.ok(!has("locate", /Say what a hypothesis would connect/));
  assert.ok(!has("locate", /# Method: reading scans|# Method: recording an entry/));
  // a story and a request: the premise, the task, the handover — no searching, no namesakes, no images
  for (const level of ["narrate", "request"]) {
    assert.ok(has(level, /Check the premise first/), level);
    assert.ok(has(level, /Stay within the task\.\*\* New questions become new tasks/), level);
    assert.ok(has(level, /Hand over cleanly/), level);
    for (const re of [/A namesake is not your person/, /Negative results are results/, /The tree first/, /Going through many images/, /A new task whose images are not here/])
      assert.ok(!has(level, re), `${level}: ${re}`);
  }
  assert.ok(has("narrate", /Certainty is explicit/));
  assert.ok(!has("request", /Certainty is explicit/));
  // no task: the whole method
  assert.match(methodFor(undefined), /A namesake is not your person[\s\S]*Say what a hypothesis would connect/);
});

test("method by the task's books: how images come is said for the way they come", () => {
  const connector = methodFor("link", ["connector"]);
  assert.match(connector, /\*\*No images here yet:\*\* the book's connector fetches them through strom/);
  assert.doesNotMatch(connector, /The archive has no connector yet: build one|Write `--on` for the\s+user|Too small to read\?/);
  // never your own download, whatever the way
  assert.match(connector, /You never download from an archive yourself \(curl, a script, your browser\n {2}tools\) — only through a connector, paced by strom; the one exception, where\n {2}the brief names it: `strom media save`/);
  assert.match(methodFor("link", ["connector", "part"]), /Too small to read\?/);
  const none = methodFor("link", ["no-connector"]);
  assert.match(none, /The archive has no connector yet: build one — now, you\./);
  assert.match(none, /Write `--on` for the\n {2}user, impersonal \(never "you"\), in the research language/);
  assert.doesNotMatch(none, /No images here yet:|Too small to read\?/);
  // a connector that only finds books, or an archive that allows no automation: by hand, nothing to build
  const hand = methodFor("link", ["by-hand"]);
  assert.match(hand, /Write `--on` for the\n {2}user, impersonal \(never "you"\), in the research language/);
  assert.match(hand, /where its connector only finds books/);
  assert.doesNotMatch(hand, /build one — now, you|No images here yet:/);
  // a level that fetches nothing gets none of it
  for (const level of ["intake", "locate", "narrate"]) assert.doesNotMatch(methodFor(level, EVERY), /build one — now, you|Too small to read\?/, level);
  // the calibration is said once: a link task's own page has it
  assert.equal(methodFor("link", EVERY).match(/strom recordset calibrate/gu)?.length, 1);
  assert.match(methodFor("verify", EVERY), /Page ↔ image: `strom recordset calibrate/);
  // one page, one mark: the level and a condition both needed
  const page = "a\n<!-- for link connector -->\nb\n<!-- end -->\nc";
  assert.equal(methodPage(page, "link", ["connector"]), "a\nb\nc");
  assert.equal(methodPage(page, "link", []), "a\nc");
  assert.equal(methodPage(page, "verify", ["connector"]), "a\nc");
});

test("sheet by level: the writing commands a level uses, with their usage from the registry", () => {
  const link = sheet("link");
  // where a source is cited: said once, then +cite in each command that takes all of it
  assert.match(link, /^ {2}\+cite = --cite <S…> --locator <where> --quote <text> --information primary\|secondary\|unknown — the record the line writes from$/m);
  assert.match(line(link, "event add"), /^ {2}strom event add <who> <kind> --date <date> --place <place> --house <no\.> .*--age <age\|who:age>… \+cite --with <role:who>… --status lead\|possible\|probable\|proven\|disproven --note <text ≤500>$/);
  // an edit after its add: what they share said as the add's, what is its own besides, and its reason
  assert.equal(line(link, "event edit"), "  strom event edit <event> [event add's options] --without <role:who>… +cite --reason <text>");
  assert.match(line(link, "cite"), /^ {2}strom cite <what> <source> --locator <where> --quote <text> --information primary\|secondary\|unknown --status <status>$/);
  assert.match(line(link, "name add"), /^ {2}strom name add <person> <name> --kind birth\|married\|religious\|alias --primary --prefix <title> --suffix <title> \+cite --status <status>$/);
  assert.match(line(link, "person add"), /--sex M\|F\|U .*\+cite --status/);
  assert.match(line(link, "family add"), /^ {2}strom family add --partner <who>… --child <who>… .*\+cite/);
  assert.match(line(link, "family child"), /^ {2}strom family child <family> <child> --relation birth\|adopted\|step\|foster\|unknown \+cite$/);
  assert.match(line(link, "family edit"), /--remove <who> --reason <text>$/);
  assert.match(line(link, "source add"), /^ {2}strom source add <title ≤300> --kind <kind> .*--information primary\|secondary\|unknown --form original\|derivative\|authored .*--clip <M…@x,y,w,h>…/);
  assert.match(line(link, "recordset add"), /--access online-free\|online-login\|onsite\|request\|lost\|unknown/);
  // the rules of a status, once: a fact's only, proven only on primary information
  assert.match(link, /^ {2}--status is a fact's \(E…\) or a name's \(P…\), never a family's; proven only with a record of the time read directly \(--information primary\), else probable$/m);
  // the connectors after fetch
  assert.match(link, /\n {2}strom fetch <connector> \[book\] [^\n]*\n {2}connectors of these places: example-archive = Example Archive · others: other-archive — books of a place: strom fetch <connector> --find "<place>" --years <from-to>\n/);
  // what a task hardly uses is left to strom help — but readers at the same time are said (one read of 40 used it)
  assert.doesNotMatch(link, /--minutes|--take|--png/);
  assert.match(line(link, "read"), /--parallel <n>/);
  // several parts of one image in one call, not a loop of the shell (refused in a run: turns lost)
  assert.match(line(link, "media view"), /several crops of an image: --crop … --crop … \(no loop\)/);
  assert.match(methodFor("link", EVERY), /At most 12 images and 24 views in one call: with 4 views an\n {2}image \(halves and crops\), 6 images a call\./);
  assert.match(link, /all options: strom help <command>\)/);

  // a text in the inputs and notes: strom grep in one call, in every sheet that reads or records (a delegate read three
  // big inputs in 110 pieces for want of it)
  for (const level of ["link", "verify", "enrich", "locate", "intake", "request"])
    assert.equal(line(sheet(level), "grep"), "  strom grep <text>… --in <where>… --context <n> --all — never Read inputs/ or notes/ in pieces", level);

  // locating: places, archives and books, the task pointed at the book — no facts
  const locate = sheet("locate");
  for (const c of ["place add", "place jurisdiction", "repo add", "recordset add", "fetch", "task edit"]) assert.ok(line(locate, c), `locate: ${c}`);
  assert.match(line(locate, "place jurisdiction"), /--kind parish\|civil\|diocese\|manor\|district\|county\|state\|other/);
  for (const c of ["event add", "cite", "family add", "media view"]) assert.equal(line(locate, c), "", `locate: ${c}`);
  assert.doesNotMatch(locate, /--status is a fact's/);
  // a story records no entry, a request little
  const narrate = sheet("narrate");
  assert.ok(line(narrate, "story set"));
  for (const c of ["event add", "source add", "search add", "fetch", "cite"]) assert.equal(line(narrate, c), "", `narrate: ${c}`);
  const request = sheet("request");
  for (const c of ["source add", "event add", "fetch"]) assert.equal(line(request, c), "", `request: ${c}`);
  assert.ok(line(request, "task wait"));
  // an input: its people and their facts, merged into the researched ones
  const intake = sheet("intake");
  for (const c of ["source add", "person add", "event add", "family add", "person merge", "input sort"]) assert.ok(line(intake, c), `intake: ${c}`);
  assert.match(line(intake, "person merge"), /--reason <text>$/);
  // verify: the readings and what they change
  const verify = sheet("verify");
  for (const c of ["source edit", "event edit", "cite", "conflict add", "read"]) assert.ok(line(verify, c), `verify: ${c}`);
  assert.match(line(verify, "source edit"), /^ {2}strom source edit <source> \[source add's options, not --input\]/);
});

test("the sheet says --reason wherever the command asks it: source edit, input skip and sort, as the registry says", () => {
  // found in a live run: source edit refused a change without --reason the sheet never showed
  assert.match(line(sheet("verify"), "source edit"), /--reason <text>$/);
  const intake = sheet("intake");
  assert.match(line(intake, "input skip"), /--reason <text>$/);
  assert.match(line(intake, "input sort"), /--reason <text>$/);
  // never on a command that has no reason to give
  for (const c of ["source add", "event add", "person add", "cite"]) assert.doesNotMatch(line(sheet("link"), c), /--reason/, c);
  // every writing command in any sheet whose registry asks --reason shows it
  for (const level of TASK_LEVELS)
    for (const l of sheet(level).split("\n").filter((x) => x.startsWith("  strom ")))
      if (/^ {2}strom (event edit|family edit|person merge|source edit|input skip|input sort) /u.test(l)) assert.match(l, /--reason <text>/u, `${level}: ${l}`);
  // the guide's corrections and putting a task aside: with the reason they ask
  const guide = guideText("en", "https://stromapp.info/");
  assert.match(guide, /strom source edit S0001 --locator "…" --reason "…"/u);
  assert.match(guide, /strom task park T… --reason "…"/u);
  assert.doesNotMatch(guide, /task park\|wait/u);
});

test("the guide: a session Claude's desktop app opens in a git worktree of its own is a known limit — never worked in", () => {
  const guide = guideText("en", "https://stromapp.info/");
  assert.match(guide, /A known limit: Claude's desktop app may open its session in a git worktree\n {3}of its own/u);
  assert.match(guide, /never work in such a copy; ask the user to start the\n {3}conversation in the research's folder itself \(strom chat\)/u);
});

test("brief size by level: the method and the commands every session of a level carries stay within their budget", () => {
  // Characters of the method (every part a level can get) and the command sheet. 1.13.1 carried only the method:
  // link 16 083, verify 15 729, enrich 16 698, locate 5 690, intake 12 263, request 4 438, narrate 5 607 — the levels
  // that record entries carry more now, for the writing commands of the sheet (2.9 help calls a session before), and reading from a crop only (whole views are reduced for finding), several crops in one call; --reason on the input commands that ask it (intake +23); grep --all and the crops of each image in one media view call (+20), the budget of a search beyond the registers one with the web rule (enrich); a site that refused strom or restricts automation: another way first, the person's check last (locate +310, link +210, verify +195, enrich +320: task wait --check, the method's lines); an index read before 30 images of a book are browsed (+11, link, verify, enrich +22); the time strom's to say, apart from a filling context (+101 each); images fetched as the archive allows — sparing on a restricted one, batches where automation is allowed (link, verify, enrich, locate +765) — and nothing denied got round through the agent's permissions (+184 each); what a task waits for said with its kind, whom, the request's text and the site (task wait --kind/--to/--request/--url: link, enrich +81; locate +602 with the method's rule of an impersonal --on; request +1 166 with task sent); a place read uncertainly a lead that decides no parish, book or task until settled (link, verify, enrich +449, locate +104); readers at the same time said in the sheet (read --parallel: link, verify, enrich +15); a read that may follow a fetch at work, sooner and never more (link, verify, enrich, locate +70); images the session reads later fetched in the background (fetch --background and the method's line: link, verify, enrich, locate +145); a reading that stops at the find of one entry, and when never (read --until-found: link, verify, enrich +366); strom read the way to browse for every agent, also one with subagents of its own (link, verify, enrich, intake +95); nothing fetched for a later session, the session that reads a book fetches it (link, verify, enrich, locate +73); a wrong name or note taken back or corrected, the method's line (name retract, note retract, note edit: link, verify, enrich, intake, locate +95); an archive unavailable for now never waited for in a loop of fetches (exit 7: link, verify, enrich, locate +201); a digital library's own search, fetched as given (enrich +134); what to call a file and when, said while sorting (input sort --title --date: intake +26); a participant's name alone, what the entry says of them in parentheses, a priest the officiant (link, verify, enrich +211); a street with its number the house, never the place (link, verify, enrich +40); a task off the lines of a research only when it helps one, said with task add --helps (the method's line and the sheet: +336 each); a conflict of the user's own edit the agent's only once the user left it so (the method's line, conflict resolve --from-app: link +33, verify +37, enrich +34); the one exception to never downloading from an archive yourself, strom media save where the brief names it (link, verify, enrich, intake +146); a hypothesis proposed to the user, who decides it, and a translation beside the transcript of a record in another language (hypothesis propose in the sheet and the method's lines: link +510, verify +410, enrich +420, intake +120); the agent deciding the hypotheses when the user lets it, the method's line (hypotheses.decide: link, verify, enrich, intake +153); a person's decision on the tree at once, the brief listing only what is left (link, verify, enrich, intake +26); where an entry stands field by field — folio, image, call number — and a link that no longer opens its entry found again by them (source add --folio/--image/--call-number and the method's lines: link, verify, enrich +761, intake +369); a locator that still names the folio or image, its rest taken with them, the method's line (link, verify, enrich, intake +69); older sources whose locator names them split by the person, offered, never confirmed by the agent (source split, the method's line: link, verify, enrich +151); a search that found something recorded after its source, in this order (the method's lines and the sheet: link, verify, intake +291, enrich +396, locate +408, request +67); the book a waiting task is to be searched in, not the book of the trail (task wait|edit --book and the method's line: locate +95, request +83, link, enrich +12); census records off, the line to propose them once (link, enrich, locate +215); a hypothesis's question and claims naming people by name and ID, the method's line (link, verify, enrich, intake +108); a name cited with how sure it is (cite P… --status, name add --status, person add --name-status: the method's line and the sheet, link, verify, enrich +734, intake +41); the name of a person's identity verified with its baptism, P….N, the method's line and the help of verify done (verify +672); scans asked for whose numbers are not certain: the book with --kind web, never a guessed count, what the numbers mean said (the method's line, spec 141: link, verify, enrich +75); a whole book on disk: its count written, never the highest number saved (the method's line, 1126: link, verify +324, enrich +322, intake +314); the day a request really went out (task sent --date, spec 149: request +20); the range a task needs saved through the agent's browser at strom's pace, and a wait for the agent's browser (task wait --browser, 1129: link, verify, enrich, locate +133, request +31); a birth surname in a baptism agrees with a name of a marriage, a name citing no birth's original cited to it first (the method's line, K062: verify +290); a wait for a sharper copy of images registered (task wait --again in the sheet, 1202: link, enrich, locate, request +8); the images of a fetch in the background at an archive's limit never read sooner (the method's line, 1207: link, verify, enrich, locate +47); a form's column of occupations of a child never an OCCU (the method's line, 1211 T5: link, verify, enrich +350); a source's author (source add --author, spec 195 K5.2: link, verify, enrich +16); a source's --url the page of the entry's image, never the book's address (the method's line, 1221: link, verify, enrich +128); an entry owed a second reading (the method's line, 1224: verify +110); a view tidied away made again by its command (the method's line, 1225: link, verify, enrich, intake +23); an imported family tree's notes at its citations are somebody else's, its images only the user takes in (the method's lines, spec 214: intake +157); a catalogue that does not answer now is put aside, never asked of the person (locate +100). Each budget: the measured size rounded up to the next ten.
  const BUDGET: Record<string, number> = { link: 31_360, verify: 30_840, enrich: 31_720, locate: 11_690, intake: 19_320, request: 4_940, narrate: 5_607 };
  for (const level of TASK_LEVELS) {
    // census records off (the default, spec 106): the one line that lets the agent propose them (link, enrich, locate
    // +215, the budgets raised by it)
    const size = methodFor(level, [...EVERY, "census-off"]).length + sheet(level).length;
    assert.ok(size <= BUDGET[level]!, `${level}: ${size} > ${BUDGET[level]}`);
  }
  // a census task while census records are on: their page besides (spec 106), within its own budget
  for (const level of TASK_LEVELS) assert.ok(methodFor(level, [...EVERY, "census"]).length - methodFor(level, EVERY).length <= 3_100, level);
});

test("the research of a house taken over (spec 030): its page only for its task, besides the level's — no other task, no level", () => {
  for (const level of TASK_LEVELS) assert.doesNotMatch(methodFor(level, EVERY), /taking over the research of a house/u, level);
  assert.match(methodFor("intake", [...EVERY, HOUSE_TAKEOVER]), /# Method: processing an input[\s\S]*# Method: taking over the research of a house[\s\S]*strom house show A0001/u);
  assert.doesNotMatch(methodFor(undefined), /taking over the research of a house/u);
});

test("the tasks of houses (spec 030 part 2): a municipality's skeleton and a house's research each their own part of house.md, never the takeover's nor the other's; the guide's page whole", () => {
  const town = methodFor("enrich", [...EVERY, "house-town"]);
  const house = methodFor("enrich", [...EVERY, "house-research"]);
  const takeover = methodFor("enrich", [...EVERY, HOUSE_TAKEOVER]);
  assert.match(town, /# Method: the history of a house[\s\S]*## A municipality's skeleton[\s\S]*house add summary --town L0001[\s\S]*## Sources, and what never goes out/u);
  assert.doesNotMatch(town, /## A house \(|taking over the research|house add holder/u);
  assert.match(house, /# Method: the history of a house[\s\S]*## A house[\s\S]*--how today-number[\s\S]*--proposed[\s\S]*strom task wait[\s\S]*high[\s\S]*guess[\s\S]*## Sources, and what never goes out/u);
  assert.match(house, /archives\.json/u);
  assert.match(house, /died more than a hundred years ago/u);
  assert.doesNotMatch(house, /## A municipality's skeleton|taking over the research/u);
  assert.doesNotMatch(takeover, /# Method: the history of a house|## Sources, and what never goes out/u);
  for (const level of TASK_LEVELS) assert.doesNotMatch(methodFor(level, EVERY), /the history of a house/u, level);
  // no server named in the method (spec K4.3): a map service allowed in archives.json, never its name
  const page = fs.readFileSync(assetPath("method", "house.md"), "utf8");
  assert.doesNotMatch(page, /(?:https?:\/\/)?(?!example\.org)[\p{L}\p{N}-]+\.(?:cz|de|pl|sk|at|com|net|eu|gov)\b/u);
  assert.doesNotMatch(page, /RÚIAN|ČÚZK|ÚAZK|Mapy\.|Kramerius|Wikimedia/u);
  const guide = methodPage(page, undefined);
  for (const part of ["## A municipality's skeleton", "## A house", "# Method: taking over the research of a house"]) assert.ok(guide.includes(part), part);
});

test("census records (spec 106, K1.2): their page only for a census task while on; off, one line to propose them once — no level, no condition: neither", () => {
  for (const level of TASK_LEVELS) {
    assert.doesNotMatch(methodFor(level, EVERY), /census/iu, level);
    assert.doesNotMatch(methodFor(level, [...EVERY, "census"]), /Census records are off/u, level);
    assert.match(methodFor(level, [...EVERY, "census"]), /# Method: census records[\s\S]*strom census add --source S…/u, level);
  }
  for (const level of ["link", "enrich", "locate"]) assert.match(methodFor(level, [...EVERY, "census-off"]), /Census records are off[\s\S]*strom census propose --why/u, level);
  for (const level of ["verify", "intake", "request", "narrate"]) assert.doesNotMatch(methodFor(level, [...EVERY, "census-off"]), /census/iu, level);
  assert.doesNotMatch(methodFor(undefined), /census/iu);
  assert.match(methodFor(undefined, ["census-off"]), /strom census propose/u);
  // general, any country: no year, no archive, no country of its own in the page
  const page = fs.readFileSync(assetPath("method", "census.md"), "utf8");
  assert.doesNotMatch(page, /(?<!\p{N})1[89]\p{N}{2}(?!\p{N})|Czech|Austria|Bohemia|Moravia|archiv[a-z]*\.(cz|de|pl)/iu);
});

test("method of a task that links hypotheses: the core it uses — premise, certainty, namesakes, what a hypothesis would connect — and nothing of reading, recording or getting images", () => {
  const method = methodFor(METHOD_LINKS, EVERY);
  for (const part of ["Check the premise first", "Certainty is explicit", "A namesake is not your person", "Say what a hypothesis would connect", "Read each variant whole", "--remove", "Stay within the task", "Hand over cleanly"])
    assert.ok(method.includes(part), part);
  for (const part of ["# Method: reading scans", "# Method: recording an entry", "# Method: enriching a person", "Extract everything the first time", "gets them now: through the archive's connector", "Lessons belong where they apply"])
    assert.ok(!method.includes(part), part);
  // its own part is no other level's, nor of a brief with no task
  for (const level of [...TASK_LEVELS, undefined]) assert.doesNotMatch(methodFor(level, EVERY), /Read each variant whole/u, String(level));
  // its commands: the hypotheses and their people, no scan, fetch or entry
  const commands = sheet(METHOD_LINKS);
  for (const c of ["hypothesis show", "hypothesis link", "hypothesis argue", "person show", "family show", "task add", "note add", "search add"]) assert.ok(line(commands, c), c);
  for (const c of ["media view", "read", "fetch", "event add", "source add", "lesson add"]) assert.equal(line(commands, c), "", c);
});

test("method: images fetched as the archive allows — sparing on a restricted archive, batches on one that allows automation — and nothing denied got round through the agent's permissions", () => {
  for (const level of ["link", "verify", "enrich", "locate"]) {
    const m = methodFor(level, ["connector"]);
    // a restricted archive: an index by halving, only the letter's images, a page calibrated by 1–2 images, an entry ±1
    assert.match(m, /restricts automation[^]*an index searched by halving[^]*only the images of the\s+name's letter fetched/u, level);
    assert.match(m, /by one or two images, never a batch of ten; an entry: its image ±1/u, level);
    // an archive that allows automation: batches as usual
    assert.match(m, /An archive that allows automation: batches as\s+usual \(about ±5 around the target, an index in batches\)/u, level);
    assert.match(m, /An image known exactly from another source[^]*start with it/u, level);
    // nothing fetched ahead for a later session: the session that reads a book fetches it
    assert.match(m, /Nothing for a\s+later session: the session that reads a book fetches it\./u, level);
  }
  assert.doesNotMatch(methodFor("link", ["by-hand"]), /Fetch only what you read/u, "no connector: nothing fetched");
  // never offered to the person: their settings or the agent's permissions changed to get round what is denied
  for (const level of [...TASK_LEVELS, METHOD_LINKS]) assert.match(methodFor(level, EVERY), /Never offer the user to\s+change your permissions or settings, strom's or the tree's, to get round it/u, level);
});

test("method: a place read uncertainly is a lead — no parish, book or task from it until settled, a hypothesis while unsure (N0289)", () => {
  for (const level of ["link", "verify", "enrich"]) {
    const m = methodFor(level, EVERY);
    assert.match(m, /\*\*A place read uncertainly is a lead, not a place\*\* \(readers differ, a `\[\?\]`,\s+nothing else confirms it\): no parish, book or task follows from it until it\s+is settled/u, level);
    assert.match(m, /never from today's municipality/u, level);
    assert.match(m, /`strom hypothesis add` with the readings as variants, and a\s+task that tests it \(`--about H…`\), never one naming the place as settled/u, level);
  }
  assert.match(methodFor("locate", EVERY), /A place only read uncertainly \(readers\s+disagree, `\[\?\]`\) gives no parish or book until it is settled/u);
  assert.doesNotMatch(methodFor("intake", EVERY), /A place read uncertainly/u, "an intake reads the family's material, it locates nothing");
});

test("the method knows both ways of deciding a hypothesis (hypotheses.decide): the user's, proposed; the agent's, decided — never over the user's", () => {
  const core = fs.readFileSync(assetPath("method", "core.md"), "utf8").replace(/\s+/gu, " ");
  assert.match(core, /The user decides a hypothesis\*\*; you propose it/u);
  assert.match(core, /strom hypothesis propose H… --variant B/u);
  assert.match(core, /unless the user lets you decide them \(`hypotheses\.decide agent`\): then `strom hypothesis decide` as the brief says/u);
  assert.match(core, /a decision of the user's never/u);
});

test("method: where an entry stands field by field, and a link that no longer opens its entry found again by them through strom (spec 075)", () => {
  for (const level of ["link", "verify", "enrich"]) {
    const m = methodFor(level, EVERY);
    assert.match(m, /`--folio` the page or folio as the book numbers it/u, level);
    assert.match(m, /`--image` the image's number only for an entry with no registered\s+image/u, level);
    assert.match(m, /\*\*A link that no longer opens its entry\*\*: find it again by the archive,\s+call number, folio and image/u, level);
    assert.match(m, /strom source\s+edit S… --url\s+<its page now> \[--image <n>\] --reason "…"`,\s+with the locator's rest where strom proposes it/u, level);
  }
  assert.match(guideText("en", "https://stromapp.info/"), /A link that no longer opens its entry: found again by the archive, call number, folio and image/u);
  assert.match(guideText("en", "https://stromapp.info/"), /a locator that names the folio or image too: its rest\s+with it, --locator "…", as strom source show proposes/u);
});

test("the brief says a search that found something is recorded after its source, in this order — source add, then search add --found (1114 C10)", () => {
  for (const level of ["link", "verify", "enrich", "locate", "intake"]) {
    const m = methodFor(level, EVERY).replace(/\s+/gu, " ");
    assert.match(m, /`strom source add …` → `strom search add … --result found --found <S…>`/u, level);
  }
  for (const level of ["link", "verify", "enrich", "locate"])
    assert.match(line(sheet(level), "search add"), /— found: in this order — strom source add … → strom search add … --result found --found <S…> \(in a batch source add … #s, then --found @s\)$/u, level);
});

test("the frames of an intake task's photos (spec 199): its part only for a task that has them", () => {
  const part = /## People and houses on the photos of this task/u;
  assert.match(methodFor("intake", [FRAMES_CONDITION]), part);
  assert.doesNotMatch(methodFor("intake", []), part);
  assert.doesNotMatch(methodFor("link", [FRAMES_CONDITION]), part);
});

test("the method of houses (spec 208 K2.2, K2.3, K3.1–K3.4, K4.1, K4.2, K5.1): how much was read, numbers, aerial photos, the sketch's colours — each only where a task reads it", () => {
  const flat = (condition: string) => methodFor("enrich", [...EVERY, condition]).replace(/\s+/gu, " ");
  const [town, house, look] = [flat("house-town"), flat("house-research"), flat("house-look")];
  for (const t of [town, house, look]) {
    assert.match(t, /nothing found is so of that alone — never "the house did not stand"/u);
    assert.match(t, /nothing is read again for it, no task, no question: only the person chooses that/u);
  }
  // the numbers: a house's research alone
  for (const said of [/one family alone rather moved/u, /only on two independent matches with the same shift/u, /the person confirms it/u, /A low number is no proof of age/u, /the first baptism with it no year of building/u, /is its owner's, not of a house there/u, /Parts of a municipality may number each by itself; a series of its own/u, /written only with a source that says it/u]) {
    assert.match(house, said);
    if (said.source !== "the person confirms it") assert.doesNotMatch(town + look, said);
  }
  // the photos and the sketch: a house's research and its look
  for (const said of [/a shadow or a roof shows a building, never a bright patch/u, /without one more year it is "possibly"/u, /never a year of building/u, /Legend_for_Franciscan_Cadastral_Maps_1824\.jpg/u, /no clear colour: "uncertain"/u]) {
    assert.match(house, said);
    assert.match(look, said);
    assert.doesNotMatch(town, said);
  }
});
