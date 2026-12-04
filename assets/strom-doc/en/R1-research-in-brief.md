<a id="R1"></a>
# R1 The research in brief

How the research works as a whole, on one page. Each section leads to a chapter with the exact rules. Describes
the research 1.25.2 and the Strom app 3.21.2; changes from a later version carry its number.

<a id="R1.1"></a>
## R1.1 The research is a record, not a conversation

The research is a folder on the computer. An AI agent (for example Claude Code or Codex) writes into it only with the
`strom` command: persons, events, sources, searches made, hypotheses and conflicts. What is not written into the
research is lost when the session ends, so the agent writes as it goes.

- **Limits:** nothing is deleted. A wrong fact is withdrawn with a reason, a changed fact is corrected with a reason,
  and the history keeps the original form too.
- **Since:** research 1.0.0

<!-- zdroj: research:assets/method/core.md „Nothing is deleted“, „Write as you go“ -->

<a id="R1.2"></a>
## R1.2 What the agent works on

What the research investigates is set by its **lines**: the ancestors of a person, the descendants of a person, or one
question. Lines give rise to tasks, and the open tasks form one **queue**. The agent always takes the first task in the
queue. Work on people no line reaches comes after the work on the lines.

- Tasks have kinds, in the order they go when their place in the queue is otherwise equal: material from the user,
  where the records are, proving a link, verification, enriching a person, a request to an archive, a story.
- **The tree first, then above it:** a family found in the records that no proven link joins to the tree is not
  researched further until the link is proven ([R10.4](R10-people-and-hypotheses.md#R10.4)).
- What the research does with material from the user: [R11](R11-material-from-the-user.md).
- In detail: [R2](R2-lines-and-queue.md).

<!-- zdroj: research:src/core/queue.ts LEVEL_ORDER · assets/method/core.md „The tree first, then above it“ -->

<a id="R1.3"></a>
## R1.3 How the agent works: sessions

The agent works in **sessions**. One session is one task with a time limit. At the end the agent writes what is done
and what should come next, and closes the session. When working alone, session follows session as long as there is
work and the condition set by a person allows it (for example the pace of the weekly subscription limit).

- A research can also be only a **Strom archive**, which the agent does not work on:
  [R7.8](R7-when-the-agent-works.md#R7.8).
- In detail: [R7](R7-when-the-agent-works.md).
- Where the agent is talked to (the terminal, the Claude or ChatGPT app) and what strom watches where: [R12](R12-where-the-agent-works.md).
- What the sessions found day by day and what stays open: `strom diary` ([R1.11](#R1.11)).

<!-- zdroj: research:src/commands/run.ts · assets/method/core.md „The time is strom's to say“ -->

<a id="R1.4"></a>
## R1.4 How the research weighs evidence

The agent works by the **Genealogical Proof Standard** (GPS): a reasonably exhaustive search, a citation for every fact,
analysis and correlation of the evidence, resolution of conflicts, and a written conclusion another researcher can follow.

- Every fact has a degree of certainty: **Lead**, **Possible**, **Probable**, **Proven**. A family tree, family
  memory and an index are always only a lead: an index leads to the entry, only the entry itself proves it (the code
  enforces the index from research 1.28.0). In detail: [R3](R3-verification-and-citation.md).
- A namesake is not the person sought. A person is identified by year, place, house, occupation, spouse and parents.
  Two records with the same name and different parents are two persons. Identifying persons, their names and
  competing hypotheses: [R10](R10-people-and-hypotheses.md).
- A search that finds nothing is a result. What exactly was searched is written down, so the same book is not searched
  twice.
- When records differ, the agent does not choose silently: it writes a **conflict**. In detail: [R5](R5-conflicts.md).
- A place gets a position on the map only when it is certain which place it is. In detail: [R4](R4-places.md).

<!-- zdroj: research:assets/method/core.md (úvod, „Certainty is explicit“, „A namesake is not your person“, „Negative results are results“) · src/core/evidence.ts isWeak (rejstřík od 1.28.0) -->

<a id="R1.5"></a>
## R1.5 What a person decides

Some decisions belong to a person only. The research asks about them in **Awaiting action**, and the agent does not
answer for the person.

- What waits for a person (letters, images to download, questions about places, conflicts, hypotheses, stories to
  approve) and where it is dealt with: [R6](R6-awaiting-action.md).
- A person decides a hypothesis and the agent proposes the decision (from research 1.28.0):
  [R10.3.1](R10-people-and-hypotheses.md#R10.3.1). From research 1.29.0 this is a choice of the research: without a
  saved choice the agent decides (**The AI decides**), **The user decides** a person chooses:
  [R10.3.2](R10-people-and-hypotheses.md#R10.3.2).
- A person's decision holds. The agent changes it only on the strength of a new source: [R5.4](R5-conflicts.md#R5.4).
- A place position set by a person does not change: [R4.3](R4-places.md#R4.3).
- Settings that change what the agent may do are confirmed by a person (for example the condition for working alone,
  [R7](R7-when-the-agent-works.md)).

<!-- zdroj: research:assets/method/waiting.md · src/core/conflicts.ts againAllowed · src/core/placeid.ts personsHand · src/core/config.ts run.gate · src/commands/analysis.ts hypothesis decide (person, od 1.28.0) -->

<a id="R1.6"></a>
## R1.6 The research and the Strom app

The Strom app shows the research as a family tree: persons, facts with their degree of certainty, sources and conflicts,
and, while the agent works, the work in progress. Edits in the app are sent back to the research. An edit of a fact a
record proves does not overwrite it but becomes a conflict ([R5](R5-conflicts.md)). Part S will describe how the app
and the research work together.

<!-- zdroj: research:src/core/sync.ts:1-19 · app:strings.ts research.knows -->

<a id="R1.7"></a>
## R1.7 How the research reads scans

Most facts come from scans of parish registers and other books. The research first determines the book, downloads
images only through the archive's downloader and only those needed. A book is browsed by **readers** (`strom read`):
separate agents, each with a batch of images. An entry that will be cited the main agent reads itself from a crop at
full resolution and records it with a clip and a transcription. Reading by an AI model is not one hundred per cent;
important facts should ideally be verified by a person as well.

- In detail, step by step: [R8](R8-reading-scans.md).
- **Since:** research 1.0.0

<!-- zdroj: research:assets/method/reading.md · assets/method/locate.md · assets/method/recording.md · src/commands/read.ts:183-200 -->

<a id="R1.8"></a>
## R1.8 How Strom works: `strom doc`

This documentation is carried in the research and can be read offline too. `strom doc` lists the contents,
`strom doc R10.1` one rule together with the rules under it, and `strom doc <words>` searches the headings, the
glossary and the text.

- **Limits:**
  - a number can also be written in small letters or with a hyphen (`r4.3`, `R4-3`). An unknown number ends with an
    error that gives the nearest numbers;
  - the search ignores diacritics and letter case. It shows at most 10 rules, the best first, and how many more there
    are (`--limit` another count);
  - the text is in the language of the research (`--lang` another). A language the documentation is not translated
    into gets English with a note;
  - each rule has a link to the same rule on stromapp.info;
  - it works outside a research and in a Strom archive too, and writes nothing.
- **Method only:** to a person's question how or why Strom does something, the agent answers from `strom doc`: with
  the number of the rule and with the link that `strom doc` prints.
- **From research 1.40.0:** `strom doc <code>` explains a message of strom by its code (as `--json` gives it in the
  field `code`): what the message says, what to do, and its rules in this
  documentation ("Its rules in How Strom works:"). The rules are those strom assigned to the message (for example
  [R14.1](R14-seal-and-integrity.md#R14.1) to the messages about a tree changed outside strom and a seal with another key) and those whose text names
  the code. `--json` gives the code, the message, the advice and the rules.
- **Controls:** terminal: `strom doc`, `strom doc R2.3`, `strom doc hypothesis --lang en`,
  `strom doc <code>`, `--json`. The help for
  a person (`strom help --human`) ends with a pointer to `strom doc`. The app has the same documentation in **How
  Strom works** ([A1.7](A1-the-app-in-brief.md#A1.7)).
- **Since:** research 1.28.0; a message by its code research 1.40.0

<!-- zdroj: research:402a0af7, a7318b03 src/core/doc.ts CODE_RULES (tree.changed-outside→R14.1, tree.git-damaged→R14.1, tree.index-leftovers→R14, seal.other-key→R14.1, tree.history-reverted→R14.1.1; pravidla, jejichž text kód jmenuje) · src/commands/doc.ts (kód: message, hint, rules; --json) · assets/lang/cs.json ui.docs.code, ui.docs.code.rules · strom help doc (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Nápověda Stromu v rozhovoru“ -->
<!-- zdroj: research:src/commands/doc.ts (SEARCH_ROWS=10, --limit, ui.docs.fallback, docUrl) · src/core/doc.ts · assets/strom-doc/ (PIN) · src/agents/files.ts:188 "answer from `strom doc`" · src/cli/help.ts (help --human, poslední řádek) · CHANGELOG.cs.md 1.28.0 · commity 314ab218, 4acfb170 -->

<a id="R1.9"></a>
## R1.9 Questions over the tree's data: `strom query`

A question over the tree's data (how many millers are in the family, who lived at house 12, who was born in one place
in one century) is answered by one call of `strom query`. It prints a row for each fact of a person: who it is and how
they are related to the main person, what the fact says, where, when, how certain it is and on what source. The
command only reads: it verifies nothing and writes nothing.

- **Limits:**
  - a fact of a family (a marriage) has a row for each partner. Retracted persons and facts never, disproven facts
    only with `--status disproven`;
  - the relation to the main person (the setting `main.person`, else `--of P…`) is in words in the language of the
    research, with the side and the generation, for example **grandfather, father's side (G3)**. G1 is the main
    person, G2 their parents. Without a main person, or with a retracted one, `strom query` refuses and says how to
    go on (`strom config set main.person P…`, or `--of P…`);
  - whose facts (`--kin`): `ancestors` the main person and the direct line; `blood` (the default) the ancestors and
    all their descendants, the side branches too; `family` the blood relatives and their partners; `all` the whole
    tree;
  - the filters all apply together: `--kind` (the kind of fact: OCCU, RESI, BIRT …; an unknown kind is refused with
    the list of valid ones), `--occupation`, `--value` (repeated: any of the words), `--place`, `--house` (12 also
    finds č. 12 and Nr. 12), `--years` (1750-1850 or one year), `--surname` (the other forms of the surname too:
    Horáková), `--source` (S… or words of the title), `--status`;
  - a word is looked for at the start of a word in the fact's value, label or cause, not in the note, ignoring
    diacritics. An occupation is also looked for in its Czech, German, Latin and Polish forms (mlynar also finds
    Müller and molitor) and in the research's own forms ([R1.9.2](#R1.9.2)); the head of the listing names the
    forms. An occupation no list knows is looked for only as written, and the listing says so. `--exact` looks for the word itself only;
  - `--count` prints only the numbers of persons and facts; `--by generation|kin|place|decade|surname` splits them
    into groups (by generation the side branches have a group of their own), without `--count` the rows by group. The
    rows come in pages (`--limit`, at most 100, `--page`); `--json` also gives each person the link that opens them in
    the Strom app;
  - persons who have the word only elsewhere (a name, a note) are counted apart, with the `strom find` command that
    finds them. When nothing is found, the listing offers `strom find` and a wider `--kin`.
- **Method only:** to a question over the data the agent answers with one call of `strom query`, not by searching
  person by person. It names a person by name with the ID in brackets (Jan Horák (P0012)), the relation whole as
  `strom query` gave it, never shortened, and a source by its title with the S… in brackets. For each fact it says how
  certain it is: only a proven one as a fact; a probable or possible fact and a lead are not proven. A row of
  `strom query` is not enough to tell whose a record is or who is who, nor to verify or record a fact: that goes on
  from the sources and by the method ([R3](R3-verification-and-citation.md), [R10](R10-people-and-hypotheses.md)).
- **Controls:** terminal: `strom query`, for example `strom query --occupation mlynar --count --by generation`;
  `strom app --person P…` opens the Strom app at the person (an app before 3.21 opens the tree). `strom find` still
  looks for a word in any text of the research ([R1.13](#R1.13)), and its help points to `strom query`. `strom facts …` does nothing:
  it says **"strom facts" is now "strom query" (the same options)** and the whole call with `strom query`.
- **Since:** research 1.32.0

<!-- zdroj: research:src/commands/query.ts (popis, volby, KIN_SETS, FACT_GROUPS, LIST_PAGE_MAX=100, elsewhereOf, tries) · src/core/query.ts (hlavička, kinSet, SHOWN_STATUSES, ASKED_STATUSES) · src/core/occupations.ts · src/commands/analysis.ts help find („the facts recorded of people … strom query“) · src/cli/execute.ts RENAMED, renamedCommand · src/agents/files.ts AGENTS.md „Questions over the data“ · src/commands/start.ts app --person · cs.json ui.query.*, ui.error.command.renamed · test/cli/query.test.ts · CHANGELOG.cs.md 1.32.0 · spec 081 K1–K7 · query bez hlavní osoby / odvolaná: src/commands/query.ts ofPerson (query.no-main, query.retracted), cs.json ui.error.query.*, commit 6cdab11b -->

<a id="R1.9.1"></a>
### R1.9.1 Stories: `strom query --story`

- `--story <word>` lists the persons and couples whose story holds the word: a row for each story, with the sentence
  the word is in and the sources the sentence rests on.
- **Limits:**
  - the word is looked for as with `--value` (ignoring diacritics, with the forms of an occupation, `--exact`);
    repeated: any of them;
  - a long sentence is shortened around the word. A story waiting for approval (also a new version of an approved
    one) has **draft**;
  - the sources of the sentence are those the sentence names, else the sources of the story's facts from the years
    the sentence mentions. When they cannot be told, the row shows **the story's sources**;
  - a couple's story has a row for each partner. The other filters choose the persons (those with a matching fact);
    `--by` only `generation`, `kin`, `surname`.
- **Method only:** a story retells the facts. The agent answers from the facts and sources; a story only shows where
  to look.
- **Since:** research 1.32.0

<!-- zdroj: research:src/commands/query.ts (--story, --by place|decade odmítnuto, storyText, storyData) · src/core/query.ts findStories (hlavička: sourcesNamed, storySources, basis sentence|story) · cs.json ui.query.story.* · src/agents/files.ts „A story retells the facts“ · CHANGELOG.cs.md 1.32.0 -->

<a id="R1.9.2"></a>
### R1.9.2 The research's own forms of occupations: `strom occupation`

The built-in list of occupations (83 occupations, each in Czech, German, Latin and Polish forms) can be extended by
the research's own forms: another language, an old spelling or an occupation the list does not know.
`strom query --occupation` ([R1.9](#R1.9)) then finds all the forms as one occupation, also with `--exact`, `--count`
and `--story` ([R1.9.1](#R1.9.1)).

- **Limits:**
  - `strom occupation add` takes at least two forms of one occupation. A form the list knows joins the others to it
    (another form of a miller); forms the list does not know make a new occupation. A form is in the research's
    language, another language is written with its code before the form: `de:Ölschläger`. When the forms are one
    occupation already, nothing is written;
  - each group keeps who added it (the person by hand, or the agent during the research), the day and, with
    `--source`, the source the form was met in;
  - the person adds and takes out forms in their own terminal, without an agent, and may take out any of the
    research's own forms. The agent takes out only a form an agent added; what the person added it never changes or
    takes out. The built-in list stays as it is;
  - `strom query` says when the occupation asked for is in no list (only the form as written is looked for) and gives
    the command that adds its forms: “{word}: not in the list of occupations, found only as written; its other forms:
    strom occupation add {word} <form> [la:<form> …]”;
  - the research's own list is the research's file `quality/occupations.json` under the seal
    ([R14](R14-seal-and-integrity.md)). When it cannot be read, `strom query` and `strom occupation list` look only in
    the built-in list and say so in one line with `strom repair`; `add` and `remove` write nothing over it.
- **Method only:** an occupation `strom query` finds in no list, or a form from a source the list lacks, the agent
  adds with `strom occupation add … --source S…` together with its other forms and tells the user.
- **Controls:** terminal: `strom occupation add olejník de:Ölschläger`; `strom occupation list` (the research's
  groups: who, when, sources), `strom occupation list mlynar` (the forms of one occupation, the research's own marked
  `*`), `strom occupation list --all` (every occupation); `strom occupation remove de:Ölschläger`.
- **Since:** research 1.32.0

<!-- zdroj: research:src/commands/occupation.ts (add: aspoň dva tvary, --source ověřený pramen, by human | agent podle tree.personWrites; list: bez slova skupiny s by/at/sources, se slovem tvary s * u vlastních, --all; remove: agent jen své, persons, builtin, unknown) · src/core/occupations.ts (OCCUPATIONS_FILE quality/occupations.json, parseForm kód jazyka, addOccupation: nic se nezapíše, když už jedno povolání; mergeOccupations, ownOrRefuse: nečitelný soubor → UsageError strom repair; writeOwn putFile zapečetěná operace) · src/commands/query.ts:254–265 (ui.query.occupation.unknown, ui.occupation.unreadable) · assets/terms/occupations.json (83 skupin) · src/agents/files.ts AGENTS.md „An occupation strom query says is in no list“ · cs.json ui.occupation.*, ui.query.occupation.unknown · commity 84e7fc0e, 0abe8793 · CHANGELOG.cs.md 1.32.0 -->

<a id="R1.10"></a>
## R1.10 The research's menu in the terminal

The command `strom` on its own opens the research's menu. Every screen of the menu has the same shape, so that it is
clear what is a choice, what is text and what is a command to copy. The shape carries the meaning, not the colour.

- **The shape of a screen:**
  - at the top the way to the screen: **Strom › Settings › Maintenance**; a long name is cut short with "…" in it;
  - under it a short summary and sections with a heading;
  - choices as `[1]  Label   value  extra`: the key in square brackets, the label, in a column the state or count
    (**off**, **60 min**, **4**) and, faint, what the choice holds. A long label wraps under itself, the value stays
    in its column. A switch says how it is now and, after an arrow, what it switches to (**off  → turn on**);
  - **[0]** is always last, after a blank line: **Back**, in the main menu **Quit**;
  - the prompt says what Enter does: **Choice (Enter = 0 Back):**. In the main menu Enter is the first choice
    (**Choice (Enter = 1 Continue):**);
  - a command to copy stands on a line of its own: `$ strom …`, never in the middle of a sentence;
  - where an explanation is longer, it is behind **[?]  Details**.
- **Limits:**
  - the screen is as wide as the terminal, at least 60 and at most 100 characters; off a terminal nothing wraps;
  - colours only add to the shape: keys and headings bold, the way and the extras faint, a command cyan, ✓ green,
    ✗ red. They are only on a person's terminal: never with the variable `NO_COLOR`, with `FORCE_COLOR=0`, with
    `TERM=dumb`, for an agent or off a terminal;
  - in the old Windows console window (not Windows Terminal) without faint text and with the marks `+` and `x`
    instead of ✓ and ✗;
  - outputs for an agent and for scripts (`--json`, `strom fixes list`, help) keep their earlier shape.
- **Controls:** terminal: `strom`; to turn colours off: the variable `NO_COLOR`.
- **Since:** research 1.38.0

<!-- zdroj: research:0a1e3780, a9b88a54, ccb2942f, 99d46a56 src/cli/screen.ts (Role, SGR key 1, crumb 2, crumbLast 1, heading 1, dim 2, command 36, ok 32, err 31; MAX_WIDTH 100, MIN_WIDTH 60, widthOf; oldConsole, asciiMarks ✓→+ ✗→x; terminalStyle: tty, NO_COLOR, FORCE_COLOR 0/false, TERM dumb, agent; commandLine „$ “; optionLines LABEL_MAX 40; crumbLine CRUMB_MAX 32) · src/cli/context.ts choose (ui.choose.enter, details → [?] ui.details) · cs.json ui.choose.enter, ui.details · test/fixtures/screens/menu-cs-80.txt, waiting-cs-80.txt · CHANGELOG.cs.md 1.38.0 „Přehlednější menu v terminálu“ · dirigent:spec/144 K1–K4, K7 -->

<a id="R1.11"></a>
## R1.11 The research diary: `strom diary`

`strom diary` shows day by day, the newest on top, what the research worked on: where it looked, what it found and
what stays open. It is made only of what the research already has written down (the sessions, their searches and the
log of changes): no AI, it writes nothing and costs nothing.

- **Day:**
  - the first line: the date, the number of sessions, tasks done and put aside, new people and new facts; when the
    sessions gave their cost, the day's cost too ("+" when some session did not give it);
  - below it two to four sentences: whom the work was about (for a session without a task, the person of its line;
    when nobody, "Sessions without a task about one person: n."), what was found (the new people and the first three
    new facts) or "Nothing new was found.", what was searched in vain and what stays open (the next step of the last
    session of each line whose task is not done, at most two, and how many sessions wait for scans). A sentence names
    at most three names, the rest as a count ("and n more").
- **Session:** under the day each one on its own, by line and then by time:
  - the time of its start and end, the line (for a session without a line, for example in an older research, "no
    line"), the session's cost when it gave one;
  - the task in plain words, not just its number, and how it ended: **done**, **put aside**, **waiting**, **goes on
    next time**, **dropped**, **in progress**;
  - each search: the question, the book with its archive, the images and how it ended (**found**, **nothing found**,
    **partly found**, **inconclusive**);
  - the people the session added to the tree, with their years ("Added to the tree: …"), and new facts with date,
    place and level of certainty; at most five facts, the rest as a count;
  - the result: **found**, **waits for a scan** (the task waits for scans) or **not found**; none for a session
    without searches and without a find. A session that searched is **found** only when at least one search ended
    with a find, also a partial one (or it wrote a find at a house); otherwise **not found**, even when it added
    people (say a session continued later). A session without searches is **found** with a new person or a new
    fact. **From research 1.40.0**; before, every new person or fact made the result **found** and the line of
    people read "New people: …";
  - the session's summary whole, not shortened; a session that ended without a summary has "Interrupted, nothing
    written.", a running one "Still going on.";
  - the next step.
- **Only in `--json` and for the app** (the terminal listing does not have them):
  - at a new fact, where it was found: the source, book, archive, folio and image. A family's fact names both
    partners. A fact of a person later merged into another stands at the person it was merged into;
  - at a task still waiting, what it waits for: images (the book and which images), a reply to a letter (to whom),
    an answer from the family, a website, a check, permission, the agent's browser or something else;
  - the sources and stories the session added (for a story its title, draft or final, and whom it is about), and
    their counts at the day.
- **Period:** `--from <YYYY-MM-DD>` is the first day of a period ending with the day `--day`; instead of `--days`,
  not both at once. A period has at most 366 days. `--brief` gives only the days' counts, people, facts and
  searches, without the day's sentences, summaries, next steps and the searches' findings: for a long period.
- **Search in the whole research:** `strom diary --search <text>` searches regardless of the day and the line:
  - it finds only people, facts, searches and tasks that an agent's session added or worked on; not imports and
    edits by hand;
  - a person by name; a fact by its kind, date, value, place, house number, description, cause, cited source, book
    and archive (a person's name only together with a word of the fact; a name alone finds the person); a search by
    its question, book, places and surnames; a task by its text and books;
  - every word has to match, regardless of capitals and diacritics. The text has 1–200 characters and at least one
    letter or digit;
  - a match's row: day · kind (**person**, **fact**, **searched**, **task**): text, for a person its number. Newest
    on top, at most 50 ("Only the newest 50 shown: more words narrow the search."); nothing: "Nothing found in the
    sessions of the research."
- **Bridge for the app:** the diary of a day or of at most 31 days back, a from–to period of at most 92 days at
  once and the brief form like `--brief`; the search in the whole research like `--search`. The log of changes for
  the period chosen (the view **Changes**, [S4.1.9](S4-research-from-the-app.md#S4.1.9)) gives at most the 500
  newest changes and says when the period has more. A research without an agent offers neither the diary nor the
  search.
- **Limits:**
  - a day is a day on this computer's clock. A session over midnight belongs to the day it started; its records from
    the following days count for at most 2 days;
  - only the records of the days asked for are read, so a research of thousands of sessions answers for one day as
    fast as a small one;
  - days without a session are left out. When none of the days has a session, it says so ("No session on ….") and
    shows the last day with work together with the command that lists it (`strom diary --day 2026-11-18`);
  - a Strom archive ([R7.8](R7-when-the-agent-works.md#R7.8)) keeps no diary: the command says that the data come
    from the Strom app;
  - the texts are in the research's language (`--lang` another); `--json` gives the same with the records' numbers
    for a program and the Strom app.
- **Controls:** terminal: `strom diary` (today); `--day <YYYY-MM-DD|today|yesterday>` the last day shown (default
  today); `--days <n>` how many days back from it (default 1, at most 366); `--line <G…>` only the sessions of one
  line; `--from <YYYY-MM-DD>`; `--brief`; `--search <text>`; `--json`. The command is in the help for a person
  (`strom help --human`). In the research's menu it is the last item of "Look through the family tree: …": "The
  research diary (what was worked on, day by day)" shows today like `strom diary`; in a Strom archive it is not
  there. App: the section **Diary** in the **Research overview** ([S4.1.9](S4-research-from-the-app.md#S4.1.9)).
- **Since:** research 1.39.0
- **From research 1.40.0 (houses, [S10](S10-houses.md)):**
  - at a session the row "Houses: …": the houses of its task (also the town skeleton) and the houses it wrote to,
    with the house's name (its own name, otherwise the town and the number) and the record number `A…`;
  - below it "Of the houses:" the house's items the session wrote, with their kind: **house number**, **on the map**,
    **holder**, **resident**, **event**, **look**, **map**, **only in a reading room**, **not known**, **gone
    through**, **by hand**, at a town **picture** and **field name**; at an event the date, at an item with a source
    the book and folio. At most five items, the rest as a count;
  - a house's item is a find, except **gone through**, **not known** and **by hand**: a session with such a find has
    the result **found**, a session with only the other items **not found**;
  - the day's first line has "houses: n"; the sentence about the finds names the houses with a find ("of houses (n):
    …"), after the people;
  - `--search` also finds a house: by its name, town, numbers (also earlier ones) and the words of its items, only
    a house an agent's session wrote to or whose task it worked on. The match's row **house**: the house's name and
    its number `A…`;
  - `--json` and the bridge give the same to the Strom app (at an item also the web address it cites).

<!-- zdroj: research:6d54d6b5, 90cd53ea src/commands/diary.ts (MAX_DAYS 366, FACTS 5, --day today|yesterday|YYYY-MM-DD, --days, --line resolveResearch, actsAsArchive → ui.diary.archive, ui.diary.none.day/none.days, ui.diary.last; cost „+“ costPartial) · src/core/diary.ts (localDay, session.start ve dni = jeho den, AFTER_MS 2 dny, OpsReader jen složky dnů, lineOf: vlastní linie nebo linie úkolu, OUTCOME_OPS, result found|waiting-images|not-found|none, interrupted, about: úkol nebo focus linie, daySummary NAMES 3, vain cut 80, next cut 140 nejvýš 2, images; lastWorkDay; diaryAsked DIARY_DAYS_MAX 31) · src/cli/help.ts HUMAN_COMMANDS diary · cs.json ui.diary.*, ui.help.cmd.diary · CHANGELOG.cs.md 1.39.0 „Deník výzkumu“ · dirigent:spec/142 K1.1–K1.5 · research:04be7cd0, 163bab5b, 9a619ca4 src/core/diary.ts (DiaryWhere source, book, archive, folio, image; DiaryFact partners; liveOwner sloučení; task.awaits kind images|letter|family|web|check|permission|other|browser, book, pages, to; sources, stories title status about; briefDay; daysBetween; diaryAsked DIARY_DAYS_MAX 31, DIARY_RANGE_MAX 92 ?from ?to ?brief) · src/commands/diary.ts (--from s --days ne, MAX_DAYS 366; --brief; --search DIARY_SEARCH_LONGEST 200; entryText bez where, awaits, sources, stories) · src/core/diarysearch.ts (DIARY_SEARCH_MAX 50, searchWords foldText, jen sezení agenta, hits newest first) · src/core/live.ts GET diary/search, logPeriodAsked ?since ?until LOG_MAX 500 cut, BRIDGE_FEATURES diary.range, diary.search, log.since, AGENT_FEATURES diary, diary.range, diary.search · cs.json ui.diary.search.* · research:43899c4a src/cli/menu.ts browse (ui.browse.diary, ne v archivu) · cs.json ui.menu.browse, ui.browse.diary · CHANGELOG.cs.md 1.39.0 „Víc v deníku a hledání v něm“ · 1.40.0: research:18e7b12f src/core/diaryhouses.ts (DiaryHouse id, name diaryHouseName: vlastní jméno, jinak obec a číslo; town; DIARY_HOUSE_KINDS; housesOfTaskRecords: subject A…, housesOfTask, townRecord; houseWrites; houseFound bez passed, unknown, manual) · src/core/diary.ts entryOf (houses, houseFacts, result found s houseFound), dayOf (houses, houseFacts počty, about), daySummary ui.diary.sum.houses · src/commands/diary.ts (ui.diary.houses, ui.diary.houseFacts, FACTS 5, ui.diary.day.houses; --search dům [A…]) · src/core/diarysearch.ts (kind house: jméno, obec, čísla bez notSame, slova položek; jen sezení, které do domu zapsalo nebo pracovalo na jeho úkolu) · src/core/live.ts BRIDGE_FEATURES, AGENT_FEATURES diary.houses · cs.json ui.diary.house.kind.*, ui.diary.search.house · test/cli/diary-houses.test.ts · CHANGELOG.cs.md 1.40.0 „Domy v deníku“ · dirigent:spec/145 T11 · research:26dce6c4 src/core/diary.ts entryOf (searched: hledání found|partial; bez hledání found/persons; houseFound), cs.json ui.diary.persons · CHANGELOG.cs.md 1.40.0 „Domy a deník“ -->

<a id="R1.12"></a>
## R1.12 Strom's help in a conversation: `strom ask`

`strom ask` opens a conversation with the person's own agent (on their subscription or AI credit, like `strom chat`),
which answers as Strom's help: how to do something in the research or in the Strom app, why strom refused something,
what a message means. It changes nothing: it explains and gives the exact command, which the person runs.

- **What the agent answers from:** the documentation strom carries (`strom doc`, [R1.8](#R1.8)), the help of the
  commands, the state of this tree and the code of exactly the installed version (the public repositories at its
  version tag, never work in progress). When it does not know the answer, it says so and offers a report for the
  author (`strom error`, [R13](R13-reporting-a-problem.md)). The guide for the agent: `strom guide ask`.
- **It changes nothing:**
  - in the conversation strom refuses every command that writes or starts work; `--dry-run` only reads, `strom doctor
    --fix` is refused;
  - Claude Code runs without the tools for editing files, Codex read-only;
  - it opens also over a tree strom refuses to write into, and writes nothing into it;
  - in the agent's desktop app (`--where app` or the setting `agent.where app`) strom does not enforce the ban on
    writing; only the instruction to the agent applies.
- **A message without its own way on:** at errors that do not themselves say what to do (a tree changed outside
  strom, a damaged history, leftovers in the index, a seal with another key, a history turned back;
  [R14](R14-seal-and-integrity.md)), strom offers under the message: "Explained also by the agent as Strom's help (it
  only reads, changes nothing): strom ask --error <code>". It does not offer it to the agent, with `--json`, in a
  Strom archive or after system errors.
- **Limits:** the Strom app has no link to `strom ask` yet; the options `--app` and `--from` are prepared for it.
- **Controls:** terminal: `strom ask`, `strom ask "Why does the app not show the whole tree?"`, `strom ask --error <code>`,
  `--where app|terminal`, `--print` (prints the agent's command instead of starting it).
- **Since:** research 1.40.0

<!-- zdroj: research:402a0af7, a7318b03, f2180fff, afcbbc2a, 7246cd9b src/commands/start.ts ask, src/core/helpmode.ts, src/commands/delegate.ts (STROM_HELP: zápis a spuštění práce odmítnuto, --dry-run čte, doctor --fix odmítnuto; Claude Code bez nástrojů úprav, Codex read-only; agent.where app jen pokyn; strom ve stavu odmítnutí zápisu) · src/core/doc.ts UNCLEAR_ERRORS (tree.changed-outside, tree.git-damaged, tree.index-leftovers, seal.other-key, tree.history-reverted; ne agent, --json, archiv, systémové chyby) · assets/lang/cs.json ui.ask.* (ui.ask.offer) · strom help ask (97f24e5a) · strom guide ask · CHANGELOG.cs.md výzkumu 1.40.0 „Nápověda Stromu v rozhovoru“ · app:a85c48b3 bez odkazu ask (grep) -->

<a id="R1.13"></a>
## R1.13 Searching the research: `strom find`

`strom find <text…>` finds words in any text of the research's records (names, notes, stories, transcripts,
occupations, tasks…) and shows what it found in groups by type. For people's details (how many millers, who lived in
house no. 12) there is `strom query` ([R1.9](#R1.9)).

- **The query:**
  - the words of one argument must all be in one record, in any fields; diacritics do not matter;
  - text in quotes inside an argument ("…", „…“) is found as written, in one field
    (`strom find '"mill burnt down"' olsinky`);
  - several arguments are several searches at once (for example old codes of a converted research): each has its own
    heading and groups, and those that find nothing are listed in the line "nothing found for: …".
- **Groups** in a fixed order: `person`, `family`, `house`, `source`, `media`, `input`, `hypothesis`, `conflict`,
  `search`, `task`, `place`, `lesson`, `research`, `recordset`, `repository`, `session`. A group's heading
  "person · 12".
  - a row: the record's number, title, the field the text stands in (`name`, `note`, `story`, `transcript`,
    `occupation`, `what`…) and a snippet around the first match (at most 100 characters);
  - order in a group: the record whose number is the query, then records with the query in the title (name), then
    the others in the order of the files. People with the query in any of their names (a variant of the name too)
    come before people who have it only in their text (a story, a note); the search from the app
    ([S4.7](S4-research-from-the-app.md#S4.7)) does not order people so;
  - a house is also found by its municipality; its holders, residents and events are the fields `holder`, `resident`
    and `timeline` (the house's history), a story the field `story`.
- **Cut:** a group shows 5 rows and under them "… 7 more: strom find mlynar --type person". With one type
  (`--type person`) all rows are shown, in pages (`--limit`, `--page`).
- **Types:** `--type person,house` or `--type` several times (also `--kind`); an unknown type is an error with the list
  of types.
- **The research's files:** the end says when the research's files (`inputs/`, `notes/`) have the text too: "12 found
  in 3 types · also in 2 files: strom grep mlynar"; with nothing found in the records "nothing found in the records ·
  in 2 files: strom grep …". `strom grep` shows those lines; `--no-files` does not search the files.
- **`--json`:** `total`, `hits` (number, type, title, snippet, field), `groups` (type and count) and `files` (files and
  lines, only when there are some); with several arguments also `missing` (what found nothing) and `queries` (each
  search separately).
- **Limits:**
  - it does not search texts the research retracted or replaced (retracted names and notes, older wordings), nor the
    titles of people (Ing., Jr.); a wholly retracted record is found by `strom find`, not by the search from the app
    ([S4.7](S4-research-from-the-app.md#S4.7));
  - the listing is in English (headings, the lines of the cut and the summary).
- **Controls:** terminal: `strom find "no. 12"`, `strom find mlynar --type person,house`,
  `strom find "no. 12" "no. 15" mlynar`, `--no-files`, `--json`. App: the field **Search the tree…**
  ([A9.10](A9-using-the-app.md#A9.10), [S4.7](S4-research-from-the-app.md#S4.7)).
- **Since:** research 1.41.0 (the search `strom find` without groups is older)

<!-- zdroj: research:f8f65d02, b38a5073 src/commands/analysis.ts find (FIND_SHOWN 5, row: id, label 34, field, snippet; „… N more: … --type“, jeden typ: paginate, souhrn „N found in M types · also in …“, „nothing found in the records · in …“, „nothing found for: …“, --type/--kind, unknown type, --no-files, data total/hits/groups/files, missing/queries) · src/core/find.ts FIND_ORDER, parseQuery (OPEN/CLOSE uvozovky), snippetOf (100), fieldsOf (obec domu), matchQuery (rank: ID, název, ostatní; opts.live jen most), findInFiles · research:912d0525 peopleNamedFirst, namedSo (osoby s dotazem v kterémkoli jménu před textem; most GET /find drží pořadí matchQuery), test/cli/find-people-named.test.ts, CHANGELOG.cs.md 1.41.0 „Nejdřív lidé toho jména“ · src/core/searchtext.ts searchFields (NOT_SEARCHED retractedNames, retractedNotes, edits, noteEdits; tituly osob ne; fieldOf story, timeline, holder, resident) · strom help find · CHANGELOG.cs.md výzkumu 1.41.0 „Hledání seskupené podle typu“ · dirigent:spec/165 U3 · prace/1204-vyzkum-165-find, -n1 -->
