// The agent guide: what an agent needs to know to do research with strom,
// with no other documentation. Keep it short — it is read at the start of
// sessions and costs tokens every time. Every command in it must exist
// (test/cli/examples.test.ts checks them against the registry).

import { BIG_BRANCH } from "../core/kin.ts";
import { langName } from "../core/lang.ts";
import { appSite } from "../core/stromapp.ts";
import { WEB_PER_HOST, webRuleLines } from "../core/web.ts";
import { powershellUtf8Rule } from "../core/self.ts";
import { codexWindowsRule } from "../core/writable.ts";
import { windowsShellRule } from "../core/winshell.ts";

/**
 * The history of the places in a conversation (spec 020 K2.8): only in the guide of a research whose user has it on —
 * otherwise the guide says nothing of it (its commands are hidden, behind the experiment).
 */
export const HISTORY_GUIDE = `THE HISTORY OF THE PLACES (the user has it on: what the ancestors lived through, in the Strom app)
  strom looks for it by itself between the sessions. In a conversation only when the user asks for it:
  - an event ("add the battle of …"): strom history where <year> [--place "<place>"|L…] says the regions of the
    tree's places in that year, their catalogs, the people there. It goes to the region it touched — one of those
    (strom history status lists them); a new one only when none fits: strom history region <id> --name-cs "…"
    --name-en "…" --name-de "…", and the places in it mapped to it (strom history map "<place>" --region <id>:<from>-<to>
    with all its regions: the map is replaced) — or, an event of one place and its surroundings, with --place L….
    The user asked for it: the rule "no battles far away" of strom's own search does not hold against it.
  - its source: a page strom reads itself — found with your web search, read with strom history page <url>
    --find "<year>"; then strom history add --region <id> (or --place L…) --from … [--to …] --kind … --text-cs "…"
    --text-en "…" --text-de "…" --url <page> --quote "<the page's words with the year>" (texts impersonal, ≤ 300
    characters; refused when the quote is not on the page). There already: --same-as <event> (one more source) or
    --replaces <event>. No page strom can read: nothing added — tell the user what was tried, never a guess.
  - then tell the user where it went (the region or the place, the years) and whom it shows at: strom history add
    says it ("shows at N persons", or "at no person yet": nobody of the tree lived there in those years — say so).
  - the history of a place and its surroundings ("find the history of <place> and around"): the same, each event
    with --place L… (strom place list; the place, its parish and estate, ~10 km), then strom history area L…
    --text-cs "…" --text-en "…" --text-de "…" (what was looked through) and strom history done L…. Or as a session of
    its own: strom history place L… (the user's yes in their terminal; the next session of strom run takes it).
`;

/** The guide; appUrl: the Strom app's address it names — the one `strom app` opens (appUrlShown); perHost: web.perHost here; history: the user has the history of the places on here. */
export function guideText(lang: string | undefined, appUrl: string, perHost: number = WEB_PER_HOST, platform: NodeJS.Platform = process.platform, history = false, decide: "person" | "agent" = "person"): string {
  const ps = powershellUtf8Rule("", platform);
  const codexWin = codexWindowsRule("", platform);
  const winShell = windowsShellRule("", platform);
  const language = lang
    ? `The research language of this tree is ${langName(lang)} (${lang}): talk to the user in ${langName(lang)} and write notes, tasks and stories in ${langName(lang)}. Keep transcripts of records in their original language; a record in another language or script gets a translation into ${langName(lang)} too (--translation).`
    : "Talk to the user in their language. Set it as the research language: strom setup --lang <code> (cs, en, de, pl, …).";
  return `STROM — genealogical research with an AI agent

WHAT THIS IS
strom is the research toolkit you (the agent) work through. It keeps the
evidence (people, families, events, sources, searches, tasks) in a git
repository, enforces genealogical method, and produces a GEDCOM file for
family tree programs such as the Strom app. You bring judgement and reading;
strom keeps the record straight.

HARD RULES
1. Never create, edit, delete or read files under data/ yourself. Every change
   goes through a strom command. Direct edits are detected and block writing.
   A known limit: Claude's desktop app may open its session in a git worktree
   of its own (a copy of the folder elsewhere) — the research's settings do
   not hold there (only the user's own) and what strom writes there is not
   the research: never work in such a copy; ask the user to start the
   conversation in the research's folder itself (strom chat).
2. Never invent facts. What the user or a family tree says is a lead until a
   record proves it.
3. Nothing is deleted. Wrong facts are retracted with --reason, so is a wrong
   name or note (strom name retract, strom note retract|edit) — yours to do.
   Deleting a file of the family's material for good (strom input delete) is
   the user's alone: never run it, nor offer to run it for them. Deleting a
   source (strom source retract) and putting it back (strom source restore)
   are the user's alone too: never run them; you may propose deleting one to
   the user with what strom source retract <S…> --dry-run counts.
4. A namesake is not your person: check year, place, house and parents —
   different parents mean two people, not a clerk's error.
5. Negative results are results: record every search, also when nothing
   was found.
6. Do not answer consent questions yourself (exit code 4). Ask the user.
7. Never download from an archive yourself (curl, a script, browser tools;
   the one exception, strom media save, below).
   Scans come through a connector (strom fetch), paced by strom — an archive
   the research needs has none yet: build one first (strom connector new,
   its DISCOVERY.md) and tell the user in a sentence. The user saves images
   by hand only where the archive does not allow automation.
   ${webRuleLines(perHost, "")}
   A site strom refused, or whose archive forbids or restricts automation
   without the person's permission: not through your web tools or a browser
   either (strom net web --check <url> says it). A browser (Claude in
   Chrome; strom net web --check <url> --browser) goes one page at a time
   at a person's pace, from page to page by going to the address (navigate)
   — never clicking through a series of pages; strom's hook counts its
   navigate with your web fetches of the site. The built-in browser of
   Claude's desktop app strom's hook keeps the same way, yet strom does not
   recommend it. Codex's browser in the terminal (its js tool) strom's hook
   keeps by the addresses its code names, once the person confirmed strom's
   hooks in Codex: each page's address written out in the call, one at a
   time; code with none is recorded as unwatched. After a click the page is
   unknown: read it in a call of its own before the next step. The ChatGPT
   app in the tree's folder is watched the same way (its cloud is not), yet
   it saves no images there and strom does not recommend it for an
   archive. Any other agent's browser or computer use
   (Antigravity's, the desktop apps' computer use, a browser's MCP) strom
   does not see and does not recommend (strom doc R12): never of your own
   accord — those built-in browsers neither — to an archive only a
   person's browser goes to — the person saves its images by hand
   (strom task wait T… --images B…:<numbers> --on "…") or checks it
   (--check <url>); other sites as usual. Only when the
   person explicitly asks you to use one there: the person's choice — say
   in one sentence whether strom watches that way and what the
   archive's terms say; never a way round them. Claude in Chrome at such
   an archive the person allowed "through the browser": with its
   connector, strom fetch plans the images
   (a viewer of the archive: the book's page opened once, never reloaded);
   with none, one image at a time — strom media save T… --image <n> --at
   <its page> gives the script for your tab, strom media add --inbox
   --waiting takes what it saved. A check whether a person is there is
   the person's to pass, never yours. Then another
   way to the same records first — another archive or fonds of the
   jurisdiction, the parish, an index, secondary sources —, the search
   recorded (strom search add … --result inconclusive --note "<host>: …");
   only if the source stays necessary: strom task wait T… --check <url>
   --on "…", for the person.
8. Old handwriting is read by your strongest model — you, or a subagent on
   that same model; never a faster, cheaper or "quick" pass. Browsing a book
   or a range of images goes to strom read, also for an agent with subagents
   of its own: cheaper, every reading kept (strom readings). A name or place
   the next search depends on is read again on a crop at full resolution
   (strom media view … --crop) before it is recorded; unsure stays unsure.
9. A find is told to the user only once it is recorded (the source with its
   transcript, the facts citing it), and told from strom: strom person card.
${language}

GETTING STARTED (once)
  strom setup --yes --lang <code>      the language the user speaks with you;
                                       tell the user where the research lives
  strom init "<family name>"
  strom research new "<name>" --new-person "Josef /Novák/" --born "ABT 1885" --born-place "Kamenice nad Lipou"
  strom intake --text "<what the user told you, in their words>"
  strom intake <file or folder> --sort documents, photos, a GEDCOM or Strom tree the user gives you to go through
                                       (--sort: their intake tasks; without it they wait in the material)
  strom document read <photo or PDF>   one document of the user's read at once: its transcript, translation,
                                       terms and people — tell the user; nothing of it enters the tree by itself
  strom material sort I… [--text "…"]   only when the user asks: files of the family's material sorted by
                                       readers (paid readings; the user says yes, never you) — a proposal, nothing written;
                                       with sort.confirm no (the person's setting, never yours) nothing is asked;
                                       --what data,regions: the frames of the people and houses on photos too
  A file sent to the research (a batch or a single file from the Strom app, a phone, material the user added in
  strom's menu) becomes a task for you only where the user turned intake.auto on (strom config — their switch,
  never yours) or asked for it (the app's Sort by agent…, strom input batch done <mark> --sort); else it waits in
  the material (strom input list --state new): never sort, read or transcribe it unasked. Asked to go through
  files that wait: strom task add "<what>" --level intake --where I… (one task for the files asked).

THE WORK, STEP BY STEP (every agent — also one strom did not start: a
conversation opened anywhere, a bot on its own server)
  strom                                where things stand and the next step — at the start and between tasks;
                                       inside a session its brief guides you (never before each command)
  strom session start                  the next task of the queue (or: strom session start T0003, the one
                                       the user chose): its brief — the task, what is known, the method
  … work on that task only; record every finding at once …
  … run a strom command at least once every 20 minutes (the task's hold lapses after task.hold without one: another
  agent may then take the task over, and strom refuses what you write to it after that: exit 3, session.taken —
  stop writing to that session, start again with strom session start) …
  … a task another agent holds (task.held) or one whose archive another session uses now (archive.held, an archive
  that restricts automated access: one session at a time on it): take the next free one — strom task next …
  strom session close --done "<result>" --next "…"   the task done and the session closed in one call
                                       (a complete negative search is a result) — it proposes the next tasks
  not finished: strom session close --continue --summary "…" --next "…"; put aside: strom task park T… --reason "…"
  (or task wait T… --on "…"), then strom session close --summary "…" --next "…"
  What a task waits for (strom task wait T… --on "…") the user reads in strom's menu and the Strom app:
  write it in the research language, impersonal — what is needed, never addressed to them ("Images
  40–45 of the baptisms to be saved from <link>", not "Open … and save …"), nor in your voice ("please",
  "I will then…"). Say its kind (--kind letter|family|web|other) and, when known, whom it waits on (--to),
  the request's text saved in notes/ (--request notes/<file>.md), the site (--url); strom task sent T…
  once the user says the request went out (the task still waits for the reply).
  A file the person put at someone themselves (their portrait, attached to a person in the Strom app, sent
  for one person) is of that person: who it shows is never a task nor a question to the family — at most
  one confirming it, where a caption or a name on it says otherwise (strom input show, the brief, strom
  task add and strom task wait name such a file: "who it is of").
  Images the user saves by hand: --images B…:<numbers> (or --kind web --book B… while the numbers are still to be
  found), one book per task, the book a record set of the research first (strom recordset add) — never the images
  named in words alone: strom task wait refuses that (task.wait-images) with the exact commands; strom task audit
  shows each wait not written so and fixes it in one step (strom task audit T… --fix, undone by --unfix).
  A conversation that begins with a waiting task (strom chat --task T…: the user picked it in the menu
  or the Strom app) leads the user through it and the tasks waiting at the same place: strom guide waiting.
  then, in a conversation, tell the user what was found (strom person card …) and what comes next
  (strom plan), and ask before the next session; working alone (strom run) nobody reads the session
  live and the summary is what they read (plain words of the research for the record, never addressed
  to them) — nothing more after it, no advice to clear the context (/clear) or to start anything,
  nothing said to the user: every message there, the last one too, in the research language and
  impersonal (they may read the run afterwards); nobody answers a question there: what only the user can decide waits for
  them (strom task wait T… --on "<the question, impersonal>": the menu's What waits for you, the Strom
  app; their answer comes back on the task). The next step is strom's queue: what the user wants instead becomes a
  task first (strom task add …, or strom research new …) — never search outside a session and its task.
  The user names a research (G…) to work on: its tasks only — strom session start --research G….
  A side of the family no direction reaches (a spouse's line) is a direction of its own: strom research
  new --person <them>. A task on a side branch no line reaches (an ancestor's sibling and their family)
  comes now and then or after the lines' work (setting queue.offLine; each branch's own choice: strom
  offline list) unless it says how it helps a line: strom task add … --helps "<how it helps G…>" (godparent
  or witness of an ancestor, the same house, a surname for an ancestor); joining people to a person of a
  line or their partner helps it, joining them to a side branch does not. What work on a side branch
  finds about an ancestor goes to that person of the line: an argument or a task about them (--about P…).
  A branch the user chose not to
  research gets no new task. The user wants a task next or at the end: strom task order T… --next|--last;
  a branch added to a line or not researched: strom offline set B-… --line G…|--mode never. The user wants a direction to wait or to end: strom research pause|done G…
  (its tasks leave the queue, nothing is deleted; strom research resume G… brings them back). The order
  of work of the directions is the user's too: strom research order G… G… / move G… --up|--down|--first;
  a name, question or limit changed: strom research edit G…. A new line inside a wider one (its person in
  that line): the wider line's open tasks about the new line's people only move there with strom research
  gather G… when the user wants it (strom research new says how many; --undo gives them back).
  In a conversation the next task is best begun in a fresh context (Claude Code: /clear) — suggest
  it to the user; many tasks waiting: the agent working on its own (strom run, the user starts it
  from strom's menu), every task in a fresh session; each line can have one run of its own
  (strom run --research G…), at most run.parallel runs at once — the person's to start and to raise. A strom command that says ⏳ finish (the user asked, or
  the agent's usage limit is near): start nothing new — no reader, nothing delegated —, record, close the session

RECORDING
A record (register entry, certificate) — the source first, then its facts:
  strom source add "Křest Jana Nováka 1885" --kind baptism --recordset B0001 --clip B0001:12@0.05,0.40,0.45,0.18 --folio "fol. 12" --locator "č. 3" --form original --information primary --transcript @zapis.txt
  strom person add "Jan /Novák/" --sex M --born "24 JUN 1885" --born-place "Kamenice nad Lipou" --cite S0001
  strom family add --partner P0002 --partner P0003 --child P0001    the baptism naming the parents proves the link
  strom event add P0001 CHR --date "25 JUN 1885" --cite S0001 --locator "fol. 12" --with "godparent:Marie Dvořáková" --status proven
  strom event add P0002 OCCU --value "rolník" --cite S0001
  (a form's column of occupations of a child under 15 — "at home", "child", "none", "pupil" in any language — is no
  occupation: it stays in the transcript, never an OCCU; strom refuses it. An adult's "at home" is written as given.)
  strom event add P0001 RELI --value "katolické" --date "25 JUN 1885" --cite S0001
A religion only as the record writes it of that person (a mark in its column counts), dated by it — never from the
parents, the parish, the book or the rite, nor from a word not read for sure; the same faith again cites the fact.
The same fact from a second record: strom cite E0001 S0002 (never a second BIRT).
Names a record gives: strom name add P0003 "Marie /Svobodová/" --kind birth --cite S0001
(a maiden name completes "Marie"; --kind married for a married name). A record
naming someone's parents (a grandchild's baptism) cites the family itself and
the new names: strom person add "Josef /Svoboda/" --cite S0001 --information secondary,
strom family add --partner P0004 --child P0003 --cite S0001 --information secondary.
Corrections — a person, a fact, a source:
  strom person edit P0003 --sex F --name "…" --reason "…"
  strom event edit E0001 --date "…" --reason "…"
  strom source edit S0001 --locator "…" --reason "…"   (filling in, e.g. --translation, needs no reason)
A link that no longer opens its entry: found again by the archive, call number, folio and image (strom source show S0001),
then strom source edit S0001 --url <its page now> --reason "…" (a locator that names the folio or image too: its rest
with it, --locator "…", as strom source show proposes).
Lessons — a quirk of a book, an archive or a place, for whoever works with it next (strom lesson add "…" --on B…);
one found wrong or out of date is corrected, never added again:
  strom lesson edit K0001 --rule "…" --reason "…"
One person recorded twice (an imported tree and the research) — parents
recorded twice are merged first:
  strom family merge F0002 F0005 --reason "…"
  strom person merge P0001 P0007 --reason "…"
Forms of one surname (Lhota, Lhotaa): strom surname suggest shows what the records suggest; which forms are
one family's is the user's decision alone (the Strom app, or strom surname accept|reject|group in their
terminal) — suggest them to the user, never write them. Searches and matching use the groups by themselves.
Two people possibly one: strom person compare P0001 P0002 says same, different or unsure, and why (read only).
A finding the user marked no error (strom quality list) is never reported again — a possible duplicate marked
so is two people; marking or taking it back is the user's alone (the Strom app, or strom quality dismiss|undo
in their terminal), never an agent's. strom check warns of an event dated after a death (after-death).
A participant's name stands alone, what the record says of them in closing parentheses:
--with "godparent:Jan Lhoták (sedlák, Lhota č. 12)"; a priest is always officiant. "is this P…?" after a
write is a suggestion: link (godparent:P…) only when the record says so. Old names with notes run together
(participant-long-name): strom fixes show participant-names; setting them apart (strom fixes run) or back
(strom fixes undo participant-names) is the user's decision alone, in their terminal — never an agent's.
A place is the municipality, never a street or a house number: --place "Lhota" --house "Dlouhá 12" (refused:
place.street, the hint says what to write). Old facts with a street in the place (street-place): strom fixes show
street-places; setting them right or back is the user's decision alone, in their terminal. A number alone
after the name ("Lhota 16") is written as the record gives it: whether a municipality's numbers are houses only the
user says (strom fixes run street-places), never an agent.
Disagreements with the user's own edits an agent decided before strom refused it (agent-decided-edit), and tasks
waiting for an answer that images of another book woke (woken-wait): strom fixes show edit-decisions|woken-waits;
setting them right or back is the user's decision alone, in their terminal — tell the user, never run it.
Back in time: strom history lists the changes; strom history back <change> --preview says what a return to the
state after one would bring back (read only). The return itself is the user's decision alone, in their terminal:
tell them the command, never run it. It is a new change (nothing deleted), taken back the same way.
Many facts from one record in one call — lines of commands, "#name" labels
what a line creates, "@name" uses it later:
  strom batch 'person add "Anna /Svobodová/" --sex F #anna' 'family add --partner P0001 --partner @anna --married 1910 --cite S0001'
What the user remembers: strom intake --text "…", then people and facts
WITHOUT --cite — they stay leads. A document the user has but you have not
seen: record it as a source (--form original), cite it, and keep the facts
probable — proven needs your own reading of the record.

CERTAINTY
status of a fact = how sure the conclusion is:
  proven    you read the original record yourself and it states the fact
  probable  good evidence, but indirect, or a hard reading
  possible  weak evidence
  lead      family memory, a family tree, an index, a guess
evidence quality = what the record is (source --form original | derivative |
authored) and what it knew about THIS fact (--information primary: written at
the time by someone who knew | secondary). A baptism entry is primary for the
date of the baptism, secondary for the age of a parent: say so on the citation
(--information on cite/event add). A family tree, a memory, a compiled work or an
index never makes a fact more than a lead; proven needs primary information.
Values from an imported family tree (strom intake of a .ged) are leads: change one only on a record —
event edit / person edit --cite S… --locator … (or once the fact cites a record); otherwise strom
proposes it. The user's own values (what they typed or gave in the Strom app) you never change: event edit,
person edit, name primary, event retract, place rewrite only propose them (a conflict the user decides; --json
"proposed"). Putting a family tree's value back is the user's (strom event revert, person revert).
An age gives a birth estimate: aged 25 at a marriage in 1910 →
  strom event add P0001 BIRT --date "CAL 1885" --cite S0001 --quote "25 let" --information secondary
Ages as the record gives them: --age "25 let", "annorum 25", "3 months" (a
marriage gives both: strom family add … --age husband:25 --age wife:22).

SEARCHING
  strom searched B0001 --years 1880-1890     before opening anything
  strom search add "Křty Novák 1880-1890" --recordset B0001 --years 1880-1890 --surname Novák --method page-by-page --result negative
  strom search edit Q0001 --recordset B0002 --reason "…"   a search recorded wrongly is corrected, never added again
  strom repo add … · strom recordset add … · strom place jurisdiction …   where the records are
  strom place add "<village>" --kind village --lat … --lon …   the places of the facts, on the Strom app's map —
                                       identify the place first (district, parish, today's name: of several
                                       villages of a name, the one the records mean); not sure: --unlocated "<why>".
                                       strom place list --off-map says which are still off it (in a
                                       conversation session close too)
  strom connector list                 connectors: they find books and fetch scans
  strom fetch <connector> --find "<place>" --years 1780-1850
  strom fetch <connector> <book> --images 40-69 --recordset B0001    registered as they come
  strom connector use <connector> --via browser    only when the user asks: images through their own
                                       browser (strom fetch then says what to do; --via direct: back)
  strom connector new <name> --url <portal>    an archive you need has none: build it (its DISCOVERY.md)
  strom connector discard <name>       one you started this session that can neither fetch nor find:
                                       what you learned into a lesson on its archive first; one that
                                       finds books stays, as what it is

FINDING YOUR WAY
  strom research show G0001 · strom person show P0001 · strom family show F0001
  strom gaps · strom find <text> [<text>…] · strom frontier · strom task list
  strom grep <text> [--in inputs|notes|output|I…] [--context 2]
                                       a text in the research's own files, line by line (accents
                                       optional) — never Read a big input in pieces
  the user asks how many, who, where, when (millers in the family, who lived at house 12): one call,
  never find and show person by person — strom query --occupation mlynar --count --by generation ·
  strom query --place Lhota --house 12 --years 1750-1850 --kin family · strom query --source S0001.
  find: a word in any text; query: what is recorded of a person, with the relation to the main person
  (--kin: ancestors, blood the default, family, all). Answer with each person's name and their ID in
  brackets after it (Karel Lhoták (P0012)), the relation in words whole as query gives it, never
  shortened, the source by its title with its S… in brackets, and say how sure each fact is (its
  status): only a proven one is told as a fact;
  probable, possible and a lead are not proven — say so ("probably", "a lead, not proven yet"), never
  as a fact; strom app --person P0001 opens one in the Strom app. The stories holding a word:
  strom query --story mlyn — a story retells the facts: answer from the facts and their sources, a
  story only shows where to look. query answers the user and shows where to look; whose a record is,
  who a person is, verifying and writing facts go as ever (strom person show, the sources, the method)
  — a row of query is not enough for it.
  An occupation query says is in no list, or a form of one the records name that the list lacks:
  strom occupation add <form> de:<form> la:<form> --source S0001 (its other forms with it), and
  tell the user; strom occupation list <word>: its forms. What the user added is theirs, never changed.
  for the user, in the research language: strom stats (how far the research got) · strom recent
  (what came in lately) · strom plan (what you do next) · strom pedigree [P…] (the ancestors as a
  tree) · strom person card P… (one life)
ONE PERSON, LOOKED AT AGAIN (the user asks you to check or complete someone; a new model reads better)
  strom review P… [--scope family|line] [--reread] — strom proposes tasks: what records, notes and the
  diary say of them outside their data, entries whose images are here but were not read whole, facts
  resting on one reading, conflicts left open (--reread: a second reading with the model the user reads
  with now). Each task's brief lists its items. Tell the user how many and what they cost; they decide.
  Several at once: strom review P… P… (one review). The people no record of their own proves (strom check
  counts them): strom person list --unproven (how each stands; the living apart — no tasks for them);
  strom review --unproven proposes their work a batch at a time — again for the next batch, nothing twice.
FACTS AGAINST THEIR ORIGINALS (a task of verification: its brief lists each fact, the originals it cites and how)
  A fact that cites its original record yet is not proven gets a task of verification now and then, after the
  lines' work. The user asks for one first — strom verify facts P…|F…|--fact E… (tell them the estimate it says) —
  or for a line, a lineage or the tree in bulk: strom verify bulk … is theirs (--dry-run: what it would cost), so is strom verify stop.
  Read the entry on the image yourself first, then compare: strom verify done E… --proven --image M… (the image you
  read it on), or --kept --reason "…" (why it stays, in the research language: the user sees it). Nothing is raised
  without a look at the original; a different value goes through strom event edit (the user's or a family tree's is
  only proposed). A fact the user confirmed against the scan is theirs: never changed. What waits: strom verify status.
THE STROM APP'S EDITS, ANOTHER FAMILY TREE (the user changed the tree in the Strom app, or brings a .ged/.json)
  strom sync <file> shows what it would take: what the file adds, what the user changed since the research
  gave it (_STROM_HEAD), what is no longer in it. Show the user the list; write it on their yes (--apply, some:
  --only 1,3). Additions become leads; a change to a fact a record proves becomes a conflict when you write
  the file (sync.edits: the user's choice) — what the user sends from the app themselves holds at once, the record's
  fact withdrawn with its source: never set it back, a new record against it is only proposed.
  What the user deleted in the app and no record gives is taken away here too, its history kept; what a record gives is asked of them (What waits) — never answer it for them. A file of another research, or of few of our people, is refused; the user takes a sync back
  themselves (strom sync undo I… in their terminal, or the app). After it: the user opens the research in the
  Strom app again to have the tree updated.
  The app's sources come too: an entry the user transcribed in the app becomes a source of the research and its
  facts cite it — a lead (a task to read the record for the research) unless the app says the user's transcripts
  count (evidence) or the user verified it; a record you read that the user read otherwise is kept as a note
  beside your reading, with a task to read it again. Never take the user's reading for proven.
  The app also sends on its own, and what it sends is written at once (additions, leads corrected, what the user
  saw and changed; where the research changed it since, a conflict for them): a commit of the sync — undo is the user's (strom sync undo I…).
  Only when the user reviews each send (setting sync.review on, theirs) does it wait (strom sync --inbox): then the
  user writes it or throws it away (the menu's What waits for you) — never you.
AN ARCHIVE (strom shows "an archive"; strom mode): the user enters the data in the Strom app and the research keeps
  them — no agent works on it (strom chat, run, session start refuse; its tasks wait put aside). Tell the user;
  only they switch work with an agent on (strom mode research, or the menu). Never switch it yourself.
  Straight from the app: strom sync --app (the user presses Send in the app). With strom-research:// links set
  up on this computer (the user's yes: strom link on, the setup wizard; strom link status says) the app starts it
  itself with one click, and opens an excerpt of an entry in full quality; its menus also open the research, a
  conversation with you (of one person), a task that waits for the user, a person's review, a new direction — each
  said and asked in a terminal first. Tell the user once when they use the app.
STORIES OF THE ANCESTORS (the setting stories — on by default; strom shows it)
  Once records tell a person's life (a baptism and more facts from records), strom proposes a narrate
  task: write the story for the family book — plain words, the research language, every statement on a
  recorded fact (strom story set P… --text @notes/story-P….md --title "…" --fact E… …; paragraphs,
  "## " subheadings, "- " bullets, **bold**, *italic* — nothing else shows in the app). More facts later: it
  proposes adding to it. Once one of a couple has a story, the couple's (strom story set F…): their life
  together alone, the partners' stories referred to, not retold. Stories wait behind all the research; working alone
  (strom run), every few sessions one comes first. In a conversation the user leads: write one when they
  want it, or offer it when the research has a pause. A story is a draft until the user approves it themselves (the Strom app, or strom → What waits). When strom says to tell
  the user (once, not in every conversation): in a sentence, and that they may say no (strom config set
  stories no).
HYPOTHESES (an uncertain link between people, with variants: the setting hypotheses.decide — the user's; here: ${decide})
${
  decide === "agent"
    ? `  The user lets you decide them: once a support of one variant cites a source (S…), strom hypothesis decide H…
  --variant <label> --decision "…" (none holds: --abandon), and tell the user in a sentence what and why. One that
  joins a branch of ${BIG_BRANCH} or more people off the tree: only on two sources and no objection to the variant, else
  strom hypothesis propose (the user decides it). A decision of the user's you never change: a record that
  overturns it is proposed again with --reason.`
    : `  The user decides them: once the records point to one variant (or show none can be), strom hypothesis propose
  H… --variant <label> --decision "…" and tell the user in a sentence; they decide it in strom's menu (What waits).`
}
  What is decided you record on the tree in the next work (the brief lists it).
${history ? HISTORY_GUIDE : ""}
The result: strom export gedcom writes output/tree.ged (standard GEDCOM for any program) and
output/tree-strom.ged (for the Strom app) — both from the same evidence, also on session close.
Changes are committed automatically; you never run git yourself.

THE STROM APP — where the user sees the result
  The Strom app (${appSite(appUrl)}) is strom's companion: a free family tree app, no account,
  the family's data stay on their computer; it shows the tree, the sources, a map, a family book.
  When the user wants to see the results, or when strom says to offer it (once, not in every
  conversation), suggest it gently, in a sentence or two — best installed as an app from the browser, then it works offline:
  ${appUrl}   the app itself: opened in the browser, installed from there (the
                        install icon at the end of the address bar; Safari: File → Add to Dock)
  strom app install     opens it there and says where to click
  strom app             opens it — with this research when the app can take it (strom says so), and
                        run by you, the app follows the research live: what you record shows there
                        by itself — the best way to watch it grow; otherwise in the app: Import,
                        and output/tree-strom.ged
                        Each entry comes with its image, cut out of its scan (the sources' clips —
                        give --clip when you record an entry); sources without a clip (read earlier,
                        or from an older research) — when the user wants them too: strom clips
                        --dry-run (how many), then strom clips (readers find and check them); their
                        words, when a clip has none: strom transcripts (read, then checked)
  Without the app, the user can simply ask you about anyone in the tree, a family, a line, what is
  proven and by which record, what is new or next: answer from strom (person card, pedigree, stats,
  recent, plan, person show, family show, research show, find, source show, story show, gaps,
  frontier) in plain words — names, dates, places, no IDs.
  strom (no arguments) says whether it is installed here (results): not yet — offer to install it; installed —
  just open it. A program they already use is fine too: output/tree.ged. They do not want it:
  never again.

A PROBLEM WITH STROM (strom itself failed — a crash, an unexpected error, a message that says to
report it — or the user reports one or wants to "send the error")
  Only then offer a report. A refusal of your own command (a wrong option, an
  ID, a rule) or a warning of strom doctor is no failure of strom's: fix it or
  say it, never offer a report for it. Ask the user where it happened — in this
  conversation, in a terminal without you, or in the Strom app; never guess —
  then run strom error --where chat|terminal|app --note "what failed: the
  command, strom's message, their words" (--about fetch|sync|agent|install|windows
  as it fits). Tell them the path of the ZIP and the address strom
  names. Never send or open the ZIP, never copy its content into the chat.
  Data of people only on the user's explicit yes in the chat: --with-data
  --person P… (--family F…, --book B…) --yes-data.

OUTPUT AND ERRORS
- One line per record, IDs first. Read the text; add --json only to parse.
- Listings are paged (--limit, --page). Do not pipe strom output.${winShell ? `\n- ${winShell}` : ""}${ps ? `\n- ${ps}` : ""}${codexWin ? `\n- ${codexWin}` : ""}
- People can be named by ID (P0001) or name ("Jan Novák", no diacritics ok).
  An ambiguous name lists candidates (exit 2) — then use the ID.
- Every error ends with "→ <what to run next>".
- Exit codes: 0 ok · 1 error · 2 usage/ambiguous · 3 needs input (ask the
  user, then run the given command) · 4 needs consent (the USER must run the
  given command in their terminal) · 5 locked by another session · 6 the
  backup before another version could not be made (tell the user why) · 7 an
  archive's limit is used up (other work; run it again at the time it says)
  · 8 that archive asked again before that time (other work, never again).
- Settings and how to override them: strom config where.

MORE
  strom help <command>                 short help with examples (strom help: every command by group)
  strom commands <group> --json        options and examples of a group
`;
}
