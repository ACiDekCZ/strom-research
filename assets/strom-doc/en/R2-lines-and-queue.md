<a id="R2"></a>
# R2 Lines and the queue

What the research agent bases its choice of work on. Describes the research 1.25.2 and the Strom app 3.21.2.
Changes from a later version carry its number.

<a id="R2.1"></a>
## R2.1 A line sets what the research investigates

A line of the research is one goal: the ancestors of a person, the descendants of a person, or one question. Every task
belongs to some line, and the agent works on the tasks of the lines. The app calls a line a *direction*.

- **Controls:** app: the research panel, section **Directions · N active** · terminal: menu **Add to the research →
  A new direction**, command `strom research new`
- **Since:** research 1.0.0

<!-- zdroj: research:src/core/model.ts DIRECTIONS, RESEARCH_STATES · research:src/commands/research.ts · app:strings.ts live.dirTitle -->

<a id="R2.1.1"></a>
### R2.1.1 Kinds of lines and their limits

- **Ancestors of a person**, at most a given number of generations, or only ancestors born before a given year.
- **Descendants of a person**, at most a given number of generations. What the line looks for by itself:
  [R2.1.6](#R2.1.6).
- **One question** (a made-up example: “Who was the father of Marie Vlková?”).
- **A person review** comes from reviewing a person, not from the offer of a new line.
- **Controls:** terminal: `strom research new --direction ancestors|descendants --generations <n> --before <year>
  --question "<question>"`. App: **+ New direction**, with the limits **Generations at most** and **Only before the
  year** (app 3.22.0 with research 1.26.0).
- **Since:** research 1.0.0

<!-- zdroj: research:src/commands/research.ts:79 · assets/lang/cs.json ui.research.kind · app:src/ui/research-directions-ui.ts DIRECTIONS_WRITE_SINCE -->

<a id="R2.1.2"></a>
### R2.1.2 A paused and an ended line

- **Paused:** its tasks wait outside the queue; the agent takes the tasks of other lines.
- **Ended:** its tasks leave the queue. Nothing is deleted and the line can be started again.
- **Controls:** terminal: **Add to the research → The directions of the research: pause, end or take one up again**,
  `strom research pause|done|resume`. App: the Directions section, actions **Pause**, **End**, **Restart**.
  In the app 3.21.2 the action is confirmed in the research terminal; from the app 3.22.0 directly in the panel.
- **Since:** research 1.8.0

<!-- zdroj: research:src/commands/research.ts:168-175 · src/cli/menu-research.ts:233-263 · app:v3.21.2 research-directions-ui.ts:554 -->

<a id="R2.1.3"></a>
### R2.1.3 Who belongs to a line

- An ancestors line: the person, their ancestors within the line's limits, and the spouse of an ancestor.
- A descendants line: the person and their descendants within the line's limits.
- A line with a question: the person the question concerns.
- A task with no line set belongs to the narrowest line its people fall into.
- **Since:** research 1.0.0. Spouses and the person of a question from 1.26.0.
- **From research 1.49.0** a line takes only what belongs to it:
  - a descendants line and a line with a question take only the tasks of their own people (before, tasks about anybody
    in the tree). The tree check and the bulk verification of the line go by its people too
    ([S7.5](S7-reliability-and-verification.md#S7.5));
  - a task about nobody (a house, a book, a source, a place, history) goes to the line whose people it serves: a house
    they lived in or held, with what has to be found out before it; a source or a book their facts cite or an open
    task of the line is to search; the place of their events and the history of its region; a task that names a person
    or a house of the line. It may serve more lines;
  - a task about nobody that serves no line stays in the common queue. The run of a line that has run out of tasks says
    at its end how many are there: “no open tasks in G0002 — 12 tasks in the common queue”;
  - a tree with only one line that has not ended (active or paused): the line takes all tasks about nobody, as before;
  - an open task about an event after the death of somebody else, which an older version put into a descendants or
    question line by mistake, leaves the line and stays in the common queue. Tasks in progress, waiting, parked and
    done do not change, and nothing is deleted.

<!-- zdroj: research:src/core/frontier.ts:159-194 researchPeople/linePeople · src/core/directions.ts:75-82 directionOf · CHANGELOG.cs.md 1.26.0 -->
<!-- zdroj 1.49.0: research:9d9ca9f3 src/core/frontier.ts linePeople, src/core/people.ts descendantGenerations · src/core/directions.ts ofResearch · src/core/linework.ts (hlavička, onlyLine, LineWork.serves: hasRecord, ofHouse, placeOfTask, historyRegionOf, saysName, saysHouse, isBefore) · src/core/health.ts scopePeople, src/core/verify.ts verifyBulk (linePeople) · src/commands/session.ts stopValues.common, cs.json ui.run.stop.empty.line · CHANGELOG.cs.md 1.49.0 · dirigent:prace/1230-research-linie-potomku -->

<a id="R2.1.4"></a>
### R2.1.4 The order of the lines is the order of work

The lines have one order, and work comes to them in it: the first line has precedence.

- **Limits:**
  - a paused and an ended line keep their place; when started again, it is back where it was. A new line goes to the
    end;
  - what the order means for the queue depends on the strategy ([R2.2.1](#R2.2.1)): **balanced** and **depth** give
    the tasks of the first running line a bonus of 2 points, the last 0, the others in proportion; no line stands
    still. **priority** takes the lines strictly in order: the first while it has work, then the next; tasks without
    a line only after them;
  - a research without a saved order ranks the lines by priority, then by the date they were created;
  - a narrower limit of a line (`strom research edit`) deletes nothing: the tasks beyond the limit wait outside the
    line.
- **Controls:** terminal: `strom research list` (in the order of work), `strom research order G… G…`, `strom research
  move G… --to <n>|--up|--down|--first`, `strom research edit G… --name|--question|--generations|--before`. App:
  section **Directions** ([S4.3.1](S4-research-from-the-app.md#S4.3.1)), phone ([S5](S5-phone.md)).
- **Since:** research 1.26.0

<!-- zdroj: research:src/core/order.ts workOrder, orderMode · src/core/queue.ts:237-240 lineBonus, :396 priority lineRank · src/commands/research.ts:215 research edit, :303 research order, :326 research move -->

<a id="R2.1.5"></a>
### R2.1.5 Moving tasks into a narrower line

A line lies inside a wider line when its person belongs to the wider one (the ancestors of a grandfather inside the
ancestors of his grandson). Open tasks of the wider line that concern only people of the narrower line can be moved
into the narrower line. The move is a person's decision and can be undone.

- **Enforced by the code:**
  - only tasks that name the wider line as their own, are open or wait for a person, and whose people all belong to
    the narrower line are moved. A task with no line of its own already counts for the narrowest line
    ([R2.1.3](#R2.1.3));
  - never a task being worked on (started or held by an open session, [R7.9](R7-when-the-agent-works.md#R7.9)), a
    parked or a done task, a task with no people, nor a task with someone outside the narrower line;
  - nothing is moved from a paused wider line;
  - the move is one operation of the history that remembers where each task came from. Undoing takes the line's last
    move and returns each task that still has the line to the line it came from.
- **Limits:**
  - when creating a line inside a wider one: `--move-tasks` moves the tasks, `--keep-tasks` leaves them; without
    either, a person at the terminal is asked (yes proposed). An agent, `--yes` or a run without a terminal leaves the
    tasks and says how many would be moved and that `strom research gather G…` moves them;
  - the agent starts a move only when a person asks for it;
  - for a run of a line ([R7.10](R7-when-the-agent-works.md#R7.10)) this means that the moved tasks are taken by its
    run, not by the run of the wider line.
- **Controls:** terminal: `strom research new … --move-tasks|--keep-tasks`, `strom research gather G…` (`--dry-run`
  shows what would change), `strom research gather G… --undo`. App: the form **New direction**, **Undo the move**
  ([S4.3.1](S4-research-from-the-app.md#S4.3.1)).
- **Since:** research 1.36.0

<!-- zdroj: research:src/core/gather.ts widerLines (bez pozastavených a vzatých zpět), gatherable (MOVABLE open, waiting; ne doing, držené sezením, odložené, hotové, bez lidí, s někým mimo), gatherPreview, gather, lastGather, ungather; operace research.gather / research.ungather · src/commands/research.ts research new --move-tasks|--keep-tasks (dotaz u terminálu, jinak movable {count, from}), research gather [--undo] · src/core/live.ts directions/preview, POST directions moveTasks, gather/undo (409 gather.none) · help research gather, research new · dirigent:spec/126 U11 -->

<a id="R2.1.6"></a>
### R2.1.6 What a descendants line looks for by itself

An active descendants line proposes by itself what its people lack: a marriage, further children and a death. The nearer
generation comes first.

| Looked for | For whom | In which years |
|---|---|---|
| marriage | an adult with no known partner; a couple with no marriage recorded | from the age of 18 to 45, at the latest until the death; for a couple with children from 8 years before the first known child to its birth |
| further children | a known couple, once per family | from the marriage (else from the first child) to the mother's age of 50, or 25 years when her birth is not known; at the latest until the mother's death and a year after the father's death or a divorce |
| death | a person with no death or burial recorded | from the last known fact to the age of 100; when only the baptism is known, first to the age of 18 |

- **Limits:**
  - a line has at most 10 open proposals of its own at once, and one per person. The next comes when one is finished;
  - never for anybody who may be alive (no death recorded and born less than 110 years ago, or no years known); when
    one of a couple may be alive, nothing is looked for about the couple;
  - never in the years archives usually do not open yet: the last 80 years for marriages, 110 for baptisms and 80 for
    deaths. The same holds for every country; the years searched are cut to them;
  - without a place and a year nothing is proposed; nor what an open task of any line already covers or what was
    already searched for in the same book;
  - the limits of the line ([R2.1.1](#R2.1.1)) and the choice **never** of a branch ([R2.3.1](#R2.3.1)) hold.
- **Where it looks:** in a book the research knows for that place and those years. When it knows none, the task first
  finds out where the records are; for one place and its years it asks once.
- **End of the search:** a finished search of a book for further children closes the family, whether it found something
  or not. When no death in childhood is found, the person is taken for an adult, and their marriage and a later death
  are looked for.
- **Example:** Jan Horák (born 1789) has a marriage recorded in 1814 and two children. The line proposes to go through
  the baptisms of the same place for as long as his wife Marie could have children, and then to look for Jan's death.
- **Controls:** none, the run of the line creates the proposals by itself. Terminal: `strom frontier --research G…`
  lists them, with `--apply` it creates them.
- **Since:** research 1.49.0

<!-- zdroj: research:9d9ca9f3 src/core/descend.ts (DESCEND_OPEN_MAX 10, CLOSED_YEARS marriage 80, children 110, death 80, ADULT_AGE 18, MARRIAGE_AGE_MAX 45, MOTHER_AGE_MAX 50, AGE_MAX 100, CHILDREN_YEARS 25; look: living, partner, covered, fresh → link, jinak locate jednou na místo a roky; grown po hledání úmrtí; never neverPeople; limits.before, limits.generations; descendProposals jen state active, busy) · src/core/taskcut.ts livingOfTree · src/commands/session.ts researchProposals, frontier · CHANGELOG.cs.md 1.49.0 · uzavření rodiny po hledání dětí: research:1ddcc518 src/core/descend.ts sought, dirigent:prace/1230-research-linie-nalezy N1 -->

<a id="R2.1.7"></a>
### R2.1.7 Own note of a line

A line can have a note for people only. The agent does not get it, and it stays in the research.

- **Limits:**
  - it is not in the agent's brief or in what commands print, in a GEDCOM export or in a handed-over task, and the
    search of the research does not find it;
  - only a person writes it; strom refuses it from an agent;
  - at most 2,000 characters; an empty text removes the note.
- **Controls:** app: the field **Own note** in the window of a new or edited direction and in its detail
  ([S4.3](S4-research-from-the-app.md#S4.3)); terminal: `strom research new|edit <G…> --own-note "<text>"`, in the
  menu for editing a line **Note for oneself, no agent reads it**.
- **Since:** research 1.49.0, app 3.44.0

<!-- zdroj: research:3820c7df src/core/ownnote.ts (--own-note, 2 000 znaků, jen člověk) · app:a1fc646c7 (Vlastní poznámka ve formuláři a detailu linie) -->

<a id="R2.2"></a>
## R2.2 The queue sets which task comes next

The open tasks of all running lines form one queue. The agent always takes the first task. A task in progress goes
before all others.

- **Limits:** the order is set by these keys, each next one only when the previous ones are equal:
  1. a task in progress;
  2. a manual choice **Do next** / **To the end** ([R2.3.1](#R2.3.1));
  3. local history tasks go after the others, in their own order; when the history is due, its first task goes first;
  4. work off the lines ([R2.3](#R2.3));
  5. short work first: linking hypothesis variants to persons in the tree, and places a person asked to identify;
  6. a story: when it is due, it goes first ([R2.2.2](#R2.2.2)), otherwise after the research;
  7. a task that can be done now before a task waiting for images downloaded by a person;
  8. the queue strategy ([R2.2.1](#R2.2.1));
  9. the kind of task: material → where the records are → proving a link → verification → enriching a person →
     request to an archive → story;
  10. the age of the task.
- **Controls:** terminal: `strom task list` (`--all`: every task in any state, since research 1.33.0),
  `strom task next`. App: section **Queue**.
- **Since:** research 1.0.0 (keys 1, 7–10). Key 6 from 1.1.0, linking hypotheses from 1.17.0, key 3 from 1.22.0,
  key 4 and places on request from 1.25.0. Key 2 from 1.26.0.
- **From research 1.32.0:** the bridge searches the whole queue (a task or person number, the names of persons, the
  words of the task, its book, call number, archive and place, ignoring diacritics), and the text searched for is
  kept nowhere, not even in the bridge's log. In the app: the search field in the **Queue**
  ([S4.2.1](S4-research-from-the-app.md#S4.2.1)).
- **From research 1.35.0:** with `queue.sameBook yes`, between keys 7 and 8 the next task of the book the last
  session worked in goes first ([R2.2.4](#R2.2.4)).
- **From research 1.36.0:** the tasks of a trial of bulk verification (`strom verify bulk --try N`) get a place like
  a task **Do next** ([R2.3.1](#R2.3.1)) and the next session takes them; two trials in a row go in the order they were
  given, the older first ([S7.5.1](S7-reliability-and-verification.md#S7.5.1)). `strom task list --kind <type>` shows
  only the tasks of one kind of work: `verify` (verification), `records` (registers), `material` (material), `places`
  (places), `enrich` (beyond the registers), `request` (requests), `story` (stories), `history` (history), `census`
  (census records, [R9.12](R9-archives.md#R9.12)), `other` (other); an unknown type ends with an error listing the
  types. In the app the row **Task type** in the **Queue** ([S4.2.4](S4-research-from-the-app.md#S4.2.4)).
- **From research 1.37.0:** a task a person returned to the agent from **What waits**
  ([R6.7.3](R6-awaiting-action.md#R6.7.3)) gets a place as a task **Do next** (key 2); several returned at once go
  among themselves in the queue's order. The strategy counts for it only the sessions since the return, and key 7
  does not hold it back while its turn lasts.
- **From research 1.38.0:** `strom task list --kind house` (houses).
- **From research 1.42.0:** tasks with a person's instruction ([R11.8](R11-material-from-the-user.md#R11.8)) form one
  block in key 2, before the other tasks chosen as **Do next**; inside the block the instruction given earlier goes
  first. The task keeps its place in front until it is done, also over several sessions. Type of work `instruction`
  (`strom task list --kind instruction`).

<!-- zdroj: 1.42.0: research:7520279b src/core/queue.ts ownTurn :119–121, instructed :433–435 (blok pokynů), src/core/taskkind.ts instruction · 1.38.0: research:cc83c7f4 taskkind.ts house · strom help task list -->
<!-- zdroj: 1.36.0: research:7116bb60 src/core/taskkind.ts (TASK_KINDS, taskKind; census: research:c7b117cd), src/commands/task.ts list --kind, src/core/verify.ts verifyBulk try (priority 3, queueAt next) · CHANGELOG.cs.md 1.36.0 · research:src/core/queue.ts rankTasks (řazení :374-396), LEVEL_ORDER :52, linksFirst (hypolinks.ts:453), placesFirst · verze klíčů: git log -S na „a.blocked - b.blocked“ (v1.0.0), „a.story - b.story“ (v1.1.0), „a.first - b.first“ (v1.17.0), „a.hist - b.hist“ (v1.22.0), „a.offLine - b.offLine“ a placesFirst (v1.25.0) · 1.32.0: src/core/live.ts searchQueue, queueAsk (GET /queue?q=, q nikdy v logu mostu), funkce queue.search · CHANGELOG.cs.md 1.32.0 · 1.33.0: research:c50f80f5 task list --all (= --state all), strom help task list -->

<a id="R2.2.1"></a>
### R2.2.1 The queue strategy

- **balanced** (default): takes turns between lines. It ranks higher a line with a higher priority, a nearer
  generation, and a line not worked on in the last 4 sessions. It ranks lower a task that has already failed.
- **depth:** stays with the line being worked on.
- **priority:** by the line's priority (1–5, default 3), then by generation.
- **Controls:** terminal: `strom config set queue.strategy balanced|depth|priority`, a line's priority
  `strom research new … --priority <1–5>`.
- **Since:** research 1.0.0
- **From research 1.26.0:** the order of the lines counts too ([R2.1.4](#R2.1.4)); **priority** takes the lines in
  order, within a line by the task's priority and generation.

<!-- zdroj: research:src/core/queue.ts:294-299, RECENT=4 :58 · src/core/config.ts queue.strategy · model.ts priority -->

<a id="R2.2.2"></a>
### R2.2.2 A story is due

Otherwise a story waits until the research has nothing to do. After 5 sessions without a story, though, one waiting
story comes up first (when the agent works alone). This does not apply with the priority strategy.

- **Since:** research 1.1.0
- **From research 1.31.0:** in a story turn only the first story in the order goes first, the others stay behind the
  research. The order in which `strom run` takes the tasks (with the story turn and with history tasks when they are
  due) is shown also by the menu before `strom run` ("Next in the queue, in the order the agent takes them:") and by
  the queue in the Strom app ([S4.2](S4-research-from-the-app.md#S4.2)); the bridge's queue says at a task whether it
  is a story or history. `strom task next` and `strom task list` have the conversation's order: without the story
  turn.

<!-- zdroj: research:src/core/queue.ts STORY_EVERY=5 :61 · 1.31.0: research 5f48cdaf src/core/queue.ts rankTasks (turnStory: jen první vyprávění tahu), RUN_TURNS, runOrder; src/cli/menu.ts (ui.run.next), src/core/live.ts (/status queue[], GET /queue, kind story|history), src/commands/tasks.ts CONVERSATION_ORDER (task next, task list) · CHANGELOG.cs.md 1.31.0 -->

<a id="R2.2.3"></a>
### R2.2.3 Tasks that wait outside the queue

A task is not taken while:
- its line is paused or ended ([R2.1.2](#R2.1.2));
- it concerns only people no family link joins to the tree. The link to the tree must be proven first, then the
  research goes on. A task that verifies that link is taken;
- the images of the book it should read are missing, and a decision on how to get them is awaited;
- the archive it reads from is temporarily unavailable;
- it is work off the lines with the choice **never** ([R2.3](#R2.3));
- it is handed over to another person or computer ([R2.5](#R2.5));
- a change of the tree marked it to reconsider and it is not decided yet ([R2.2.5](#R2.2.5)); a person's
  task stays in the queue.

Material (a task of the kind material) and a task in progress never wait.

- **Controls:** terminal: `strom task list --off-tree` (tasks off the tree).
- **Since:** research 1.9.0 (off the tree); the other reasons by the versions in the rules referred to.
- **From research 1.49.0:** a task whose images were not saved, whose agent had no browser connected, or whose archive did
  not answer stands outside the queue too. Strom parks it and brings it back by itself at a set time
  ([R6.7.5](R6-awaiting-action.md#R6.7.5)).

<!-- zdroj 1.49.0: research:c1e80a1b, b3ee2b79, d45b142a src/core/putoff.ts, src/core/putaside.ts -->
<!-- zdroj: research:src/core/queue.ts:205-210 waits · src/core/kin.ts:98 offTree · assets/method/core.md „The tree first, then above it“ -->

<a id="R2.2.4"></a>
### R2.2.4 The next task of the same book: `queue.sameBook`

With the choice `queue.sameBook yes`, after a session in a book that has images on disk the queue takes the next task
of the same book first. The images are already downloaded and the agent reads them from disk.

- **Enforced by the code:**
  - the book of the last session: the book of its task that has at least one image on disk;
  - the tasks of the same book that can be done now go first (not waiting for images downloaded by a person). Not
    local history tasks;
  - at most 5 sessions in a row in one book, then the queue's own order again;
  - in the order of [R2.2](#R2.2) this is a key between 7 and 8: a task in progress, a manual choice, work off the
    lines, short work and a story when due still go first. In the strategy **priority** it comes only after the
    order of the lines;
  - `no` (default): the order does not change. The agent only gets a sentence saying which other tasks need the book
    ([R6.8](R6-awaiting-action.md#R6.8)).
- **Controls:** terminal: `strom config set queue.sameBook yes|no --for-tree`, the menu **Settings › Archives › Books
  with the most tasks**; `strom task list` gives the reason at such a task ("the same book as the last session …").
  App: **Research for this tree › Books › Downloaded book first** ([S4.4.6](S4-research-from-the-app.md#S4.4.6)).
- **Since:** research 1.35.0

<!-- zdroj: research:b1749433 src/core/queue.ts SAME_BOOK_MAX 5, sameBookTurn (ended[0], kniha se snímky: setsWithImages count > 0; inRow < 5), rankTasks inBook (!blocked, !forHistory), cmp (za a.blocked a lineRank u priority, před score), why „the same book as the last session …“ · src/core/mediaindex.ts setsWithImages · src/core/config.ts queue.sameBook (no výchozí) · CHANGELOG.cs.md 1.35.0 -->

<a id="R2.2.5"></a>
### R2.2.5 Tasks to reconsider after a change of the tree

A task comes from what the tree knew on the day it was created. When the tree then changes, strom itself, free and
without the agent, marks the open tasks the change concerns as "to look at again", with the reason. A marked task
waits outside the queue until the agent or a person decides on it (**Who decides** below). A needless session is not
started that way.

| Change in the tree | Which open tasks it marks | Reason at the task |
|---|---|---|
| a hypothesis decided, abandoned or reopened | tasks about the hypothesis or about its people | hypothesis H… decided: B / abandoned / opened again |
| a conflict resolved | tasks about the conflict or about its people | conflict X… resolved |
| people merged | the tasks of the merged person | P… merged into P… |
| a person taken off the tree, or no longer in any family | the tasks about the person | P… taken off the tree |
| a task done | open tasks of the same work | the same work as T… |
| a book searched with no find | other tasks of the same book and the same people | searched in vain (book) |
| a fact proven by the original | tasks that name the fact (E…) | E… proven by its original |

- **Enforced by the code:**
  - **the same work:** the same level, at least one person in common and a question that reads the same, or almost
    the same when both are in a book; as at `strom task add` ([R2.2](#R2.2)). Several questions about one person in
    one book (a baptism, a marriage) are not the same work. `strom task done` lists such tasks ("open tasks of the
    same work: …");
  - a child moved from one family to another stays in the tree; the child's tasks are not marked;
  - the mark holds at most the last 10 changes; a further change of the same task is added to it. A Strom archive
    marks nothing;
  - **a person's tasks** (a person's instruction, material, a sent request) get the mark but stay in the queue in
    their place. They are dropped and merged only one by one, never in bulk as proposed;
  - a **kept** task loses the mark and the same change does not mark it again; another change does;
  - a **dropped** task carries the reason of the latest change; dropped by the agent, the agent's reason too. If the hypothesis it was dropped
    for is then decided otherwise (or reopened), the dropped task gets the proposal **restore**. What the agent
    dropped the agent restores itself, as long as it still decides; what a person dropped it only proposes;
  - each decision (several tasks at once too) can be undone as a whole, as long as the tasks have not changed
    meanwhile.
- **Reconsidering by the agent:** `strom task review` creates one run of the agent over the marked tasks without a
  proposal and puts it first in the queue; `strom run` takes it. The agent works only on the tree (no archive, images
  or web) and says one sentence why for each task: keep, reword (a new wording), drop, or merge with another open
  task. One run takes at most 60 tasks, the next one the rest. `--dry` says how many tasks
  and an estimate of the agent's minutes of work, and writes nothing; `--stop` puts a waiting run aside, a run in
  progress finishes and the proposals made stay.
- **Who decides** (research newer than 1.46.0): one choice shared with hypotheses, **Who decides hypotheses and tasks
  to look at again** ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)). Up to research 1.46.0 a person always decides.
  - **The AI decides** (the default): what the agent says in the run of reconsidering is done at once. The task is back
    in the queue, or dropped; the decision is marked as the agent's, has a reason and a time, and a person can undo it;
  - **The user decides:** the agent only proposes and the proposal waits for a person;
  - **always a person,** even when the AI decides: a person's task and a merge into a person's task; a task the agent
    is not sure of (it says so, and of what); a task where a person undid the agent's decision; a task that changed
    after the run began; restoring a task a person dropped; and the proposals that already wait, also after the choice
    is switched;
  - the agent does not change a person's decision, and outside a run of reconsidering it cannot decide. In a Strom
    archive it does not decide.
- **By itself before `strom run`:** when at least 3 marked tasks without a proposal wait, marked since the last
  reconsidering, and no reconsidering waits or runs, `strom run` first puts a reconsidering in the queue: "T…: 3 tasks
  a change of the tree marked — looked at again first (proposals only)", or "… the agent decides". When the agent
  decides, 1 task is enough once the queue has nothing to take. A task the run said nothing about gets one more run, then
  it stays with a person; a run a person stopped does not start again by itself. This does not hold for a run with chosen
  tasks, a line, local history only or places only.
- **In a session:** the brief for a task says what changed since it was created: decided hypotheses, resolved
  conflicts and facts of its people proven by a source found since then (at most 8 lines, newest first). The agent
  thus returns a needless task without work in the archive.
- **Controls:** terminal: `strom task list --review` (tasks, changes, proposals and what the agent decided), `strom task review` (the agent's
  run, `--dry`, `--stop`), `--keep T…`, `--drop T…`, `--apply [T…]` (as proposed; without numbers all with a
  proposal), `--undo <id>` (each decision prints the id); the menu **What waits** → **Tasks to look at again**. App:
  [R6.3.6](R6-awaiting-action.md#R6.3.6).
- **Since:** research 1.44.0; decisions by the agent research newer than 1.46.0

<!-- zdroj (rozhoduje agent): research:6a3a7d2f, 381d4688 src/core/taskreview.ts (agentDecides, agentReview LeftToPerson own/unsure/undone/into/changed, review.waits, agentDropped → restored, dueForRun, autoReviewRun idle, undoReview person: true) · src/commands/session.ts autoReviewRun · dirigent:spec/194 K6.1–K6.5 -->
<!-- zdroj: research:14b7bc31, 9d132914 src/core/taskreview.ts (REVIEW_KINDS, marksOf: hypothesis, conflict, merge, detach — dítě v jiné rodině ne, task.done → duplicate, searched — negativní hledání úkolu v knize, proven — úkoly jmenující E…; CHANGES_MAX 10, isHumanTask instruction/intake/sent, awaitsReview, sameWork SAME_QUESTION/SAME_QUESTION_IN_BOOK, decideReview keep/drop/proposal, dropReason, restore u hypotézy rozhodnuté jinak, undoReview, RUN_TASKS_MAX 60, AUTO_REVIEW_FROM 3, autoReviewRun, stopReviewRun, reviewEstimate, changedSince max 8) · src/core/queue.ts awaitsReview mimo frontu · src/commands/session.ts step review · src/commands/tasks.ts task done openLikeDone · src/brief/taskreview.ts REVIEW_WEB_RULE · assets/lang/cs.json ui.taskreview.* · strom help task review · CHANGELOG.cs.md 1.44.0 „Přehodnocení úkolů“ -->

<a id="R2.3"></a>
## R2.3 Work off the lines

In a research with several lines, **work off the lines** is a task about people no line reaches (an ancestor's sister
and her family) that helps no line. Such work comes **after the work on the lines**.

- **Limits:** a task helps a line, and so is not off the lines, when it names a hypothesis or conflict of the line,
  joins people to the tree through a person of the line or that person's partner, or the agent wrote how it helps
  the line (an ancestor's sibling as godparent or witness, the same house, an ancestor's surname). The sibling's own
  family does not help the line: joining people to a side branch (for example to an ancestor's sibling) belongs to that
  branch and comes in turn by its choice ([R2.3.1](#R2.3.1)). A hypothesis of the line and a reason the agent wrote
  still count.
- **Choices:** **at the end, after the lines** (default) · **as the lines' work** · **never** (the tasks are not taken,
  nothing is deleted).
- **Controls:** terminal: **Settings → The agent working alone → Work off the lines**,
  `strom config set queue.offLine last|normal|never`. The app 3.21.2 shows at the task **Waits until the directions'
  work is done · helps no direction**.
- **Since:** research 1.25.0
- **From research 1.26.0:** a new default choice **occasionally, one in a while**: one task off the lines per 10 sessions
  (`queue.offLineShare`), from the nearest branch. The spouse of an ancestor also belongs to work off the lines
  ([R2.1.3](#R2.1.3)).
- **From research 1.31.0:** only joining people to a person of the line or to that person's partner helps the line;
  before, joining them to anyone in the tree was enough, also to an ancestor's sibling. The bridge in `/status` says
  at the task being worked on how it helps the line (the feature `working.helps`). App 3.27.0 shows it in the
  **Research overview** in the row **Now** ("helps the direction … · connects people to the tree", "outside the
  directions · branch …", [S4.1](S4-research-from-the-app.md#S4.1)) and in the introduction of the choice of work
  outside the directions ([S4.3.2](S4-research-from-the-app.md#S4.3.2)).

<!-- zdroj: research:v1.25.2 src/core/config.ts:278 queue.offLine (popis), :715 výchozí last · HEAD model.ts OFF_LINE_CHOICES, config.ts OFF_LINE_SHARE=10 · assets/method/core.md „The lines first“ · app:strings.ts research.queueOffLast · výzkum 1.31.0: src/core/offline.ts (b: joins jen k osobě linie nebo partnerovi, jinak větev; a, c mají přednost), HelpsBy, /status working[].helps, branch · commity 576cf7e5, 2e54c8d5 · CHANGELOG.cs.md 1.31.0 „Připojení rodiny k vedlejší větvi je práce mimo linie“ · spec 036 K1.7 -->

<a id="R2.3.1"></a>
### R2.3.1 A choice for one branch and one task

Besides the choice for the whole research, one branch (also “add to a line”) and one task (**Do next** / **To the
end**) can have their own choice. The narrower choice wins: the task before the branch, the branch before the research.

- **Limits:**
  - a branch: **now and then**, **at the end**, **as usual**, **never** (the tasks wait outside the queue, nothing is
    deleted and no new task is proposed in it), or add it to a line: the branch's tasks then help the line and go
    with it. The choice holds for new tasks of the branch too. Back to the research's choice: the default;
  - a task **Do next** comes next, before the lines, places and history, and only once: after a session on it the
    choice goes by itself. **To the end** holds until the task is done or until the choice is reset. A task the agent
    is working on does not change its place.
- **Controls:** terminal: `strom offline list|show`, `strom offline set B-P… --mode occasional|last|normal|never`,
  `--line G…`, `--default`; `strom task order T… --next|--last|--default`. App 3.22.0:
  **Do next**, **To the end**, the branch's choices ([S4.3.2](S4-research-from-the-app.md#S4.3.2)). App 3.28.0
  with research 1.32.0: **Do next** and **Undo** ([S4.2.2](S4-research-from-the-app.md#S4.2.2)).
- **Since:** research 1.26.0
- **From research 1.32.0:** of several tasks chosen **Do next** the last chosen goes first (one chosen again goes to
  the top); before, the first chosen. The task the agent is working on stays first. `strom task order T… --restore
  next@<time>` (or `last@<time>`) puts the task's choice back exactly as it was: the time is the one the previous
  change gave in `--json` (`was`), at most 30 days old and not later than now.
- **From research 1.43.0:** `strom task bulk next|last|default|park|drop|wake T… T…` does the same for several tasks
  at once (at most 500, also from a file `--tasks-from`, one task per line) as one change of the research: one write
  into the history, one row of the **Diary** (“12 tasks next in the queue”, “Put aside: 3 tasks”). `next` puts the
  tasks in the given order before the tasks chosen **Do next** earlier. A task that does not take the change (the
  agent is working on it, it is not in the queue, it is in a state where the action is not possible) is skipped and
  said; the others are written. `park`, `drop` and `wake` need `--reason`, `--dry-run` only shows what would change.
  `strom task bulk restore` puts the whole change back as it was: the order from `was` and the state by a row of
  `--tasks-from` (a parked task with its date and reason too). Parking because of a decision about an archive cannot
  be put back this way. App: **Select** in the Queue ([S4.2.5](S4-research-from-the-app.md#S4.2.5)).

<!-- zdroj: research:c46f167c, 04c655e5, fedce252 src/commands/tasks.ts task bulk (next|last|default|restore|park|drop|wake, nejvýš 500, --tasks-from, --dry-run, --reason; skipped queue.none, queue.doing, queue.state, queue.permission), src/core/live.ts POST /queue {do, tasks[]} a {do: restore, was[]} (jeden commit, jeden řádek Deníku) · assets/lang/cs.json (Deník: „N úkolů jako další“, „Odloženo: N úkolů“, „Vráceno, jak bylo: N úkolů“) · help task bulk -->
<!-- zdroj: research:src/commands/offline.ts:101 offline set (BRANCH_MODES), :171 task order (next once, queue.doing) · quality/offline.json · 1.32.0: src/core/queue.ts rankTasks (b.nextAt před a.nextAt: naposledy zvolený první; doing první), turnWas, restoredTurn, RESTORE_DAYS=30 · src/commands/offline.ts task order --restore, was · src/core/live.ts POST /queue/<T…> was, {do: restore} · CHANGELOG.cs.md 1.32.0 · spec 052 K5.3, K5.4 -->

<a id="R2.3.2"></a>
### R2.3.2 A growing branch gets a line proposed

When a branch off the lines grows to 10 open tasks or 5 persons, a question appears in **Awaiting action**: add it to
a line, start a line, leave it as it is, or not research it. After the answer “leave it”, it is proposed again only at
double the size. A branch with its own choice, and the choice **never**, get no proposal.

- **Limits:** only a person answers (the app or **What waits**); the research refuses the agent's answer. When the
  line at the branch is paused or ended, the app offers the narrowest running line the branch's person belongs to;
  when there is none, the paused line with the note **(paused)**.
- **Controls:** terminal: **Propose lines for branches that grow** (on/off), `strom offline answer B-P…
  line|keep|never`, `strom config set queue.suggestTasks|queue.suggestPersons <n>`. App: **Awaiting action**,
  the setting **Suggest directions for growing branches** ([S4.3.2](S4-research-from-the-app.md#S4.3.2)).
- **Since:** research 1.26.0

<!-- zdroj: research:src/core/offline.ts:449-455 grows · config.ts SUGGEST_TASKS=10, SUGGEST_PERSONS=5 · cs.json ui.wait.branch.done.keep · src/commands/offline.ts:142 offline answer (person) · app:src/ui/research-offline-ui.ts answerGrowingBranch · strings.ts live.setSuggest, live.branchAddPaused -->

<a id="R2.3.3"></a>
### R2.3.3 Suggested lines: `strom research suggest`

The research suggests new lines from the tree as it is: by rules, without an agent, writing nothing.

| Kind | When it arises |
|---|---|
| end of the tree (S-A-P…) | ancestors of the main person and their partners up to 10 generations without known parents, not covered by any running line; one suggestion for each part of the pedigree without a line, when it has at least two ends or the line would get two tasks right away |
| branch (S-B-P…) | a branch off the lines that has grown, the same as the proposal in **Awaiting action** ([R2.3.2](#R2.3.2)) |

- **Limits:**
  - at most 3 suggestions of one kind and 5 in all, those nearest the main person first;
  - a suggestion a person closes comes back once: after `queue.suggestAgainDays` days at the earliest (default 30, 1
    to 365) and only when the branch has grown to double (ancestors without parents or tasks) or reached a higher
    generation;
  - not in the archive and not with `queue.suggestLines no`;
  - only a person may close and bring back a suggestion.
- **Controls:** terminal: `strom research suggest`, `--closed`, `strom research suggest S-A-P… --close`,
  `--reopen`; a line from a suggestion `strom research new … --person … --direction … --suggestion S-…` (for a branch
  `--branch B-…`); `strom config set queue.suggestAgainDays <n>`. App: **Suggested directions (N)**
  ([S4.3.4](S4-research-from-the-app.md#S4.3.4)).
- **Since:** research 1.44.0

<!-- zdroj: strom help research suggest · research:4bb83f65 src/core/suggest.ts · src/core/config.ts SUGGEST_AGAIN_DAYS 30, SUGGEST_AGAIN_DAYS_MAX 365, queue.suggestLines, queue.suggestAgainDays · CHANGELOG.cs.md 1.44.0 „Navržené linie“ · dirigent:spec/183 -->

<a id="R2.4"></a>
## R2.4 Why a task stands where it stands

Every task in the queue gives the reason for its place: in a line, helps a line (and how), off the lines (and in which
branch), a manual choice, or it waits because the line is paused.

- **Controls:** app 3.22.0: section **Queue**, the line at the task (e.g. “helps the direction N · …”).
- **Since:** research 1.26.0

<!-- zdroj: research:src/core/queue.ts:312-349 · app:strings.ts live.qWhyLine, qWhyHelps, qWhyOut, qWhyManualNext, qWhyPaused -->

<a id="R2.5"></a>
## R2.5 Handing a task over to another person or computer

A task of the queue can be done by somebody else on their computer, or by a second computer of one's own. One ZIP file
goes there and one comes back. Strom sends nothing by itself: a person passes the file on in their
usual way. The steps below are for the terminal; the same in the app is in [R2.5.4](#R2.5.4), several tasks in one
file in [R2.5.5](#R2.5.5).

1. **Hand over:** `strom task hand T0012 --to "Marie Vlková"` shows a preview of what goes and what stays
   ([R2.5.1](#R2.5.1)). With `--yes` it writes the file to the desktop (elsewhere: `--out`) and the task is handed over.
   For a second computer of one's own, `--own "notebook"` replaces `--to`.
2. **Open at the recipient's:** first update strom (`strom update`), then `strom unpack "<file.zip>"`. A small research
   of its own with this task is made; the other researches stay as they are. The recipient allows archives in it anew.
3. **Work:** as in any research, `strom run` or `strom chat`.
4. **Return:** `strom task return` writes the result as a file, `--dry-run` says beforehand what will be in it. An
   unfinished task can be returned too. A later result also holds everything from the earlier one.
5. **Take in:** `strom task accept "<result.zip>"` in the research the task came from: first an overview, then the
   writing ([R2.5.2](#R2.5.2)).

- **Limits:**
  - a task still to be done can be handed over (also one put aside or waiting for a person). A task being worked on,
    a finished task and a person's own decision cannot;
  - nobody else takes a task handed over and it cannot be answered until its result comes back or a person takes it
    back ([R2.5.3](#R2.5.3)). After more than 30 days without a result the terminal mentions it again;
  - a task is not handed on from the small research, only its result is returned;
  - only a person may hand over, open, return, take in and take back, never the agent
    ([R6.6](R6-awaiting-action.md#R6.6)). The exception: the agent may decide a result where a person switched that on
    beforehand ([R2.5.6](#R2.5.6)).
- **Controls:** terminal: the commands above; `strom task list --handed` lists the tasks handed over (to whom, since
  when, how many results came back). App: [R2.5.4](#R2.5.4).
- **Since:** research newer than 1.46.0, app newer than 3.41.0

<!-- zdroj: research:b2a6e64c src/commands/taskhand.ts, taskunpack.ts, taskreturn.ts, taskaccept.ts, tasks.ts (--handed) · src/core/handover.ts (FROM open/parked/waiting, assertNotHanded, takeBack, HANDED_LONG_DAYS 30) · src/core/smalltree.ts · strom help task hand|return|accept|undo, unpack · app:src/task-handed.ts, strings.ts live.waitingHandedKind, waitingHandedTo, waitingHandedResults, taskHanded · dirigent:spec/201 K1.1–K3.7, prace/1226-research-201-u6/cesta.md -->

<a id="R2.5.1"></a>
### R2.5.1 What goes with the file and what stays

Only what the work on the task needs goes with the file: the people of the task and their nearest family, the sources,
books, places, the searches made so far and the scans. The rest of the research, logins, settings, permissions of
archives and the seal key are never in it.

- **For another person** (`--to`):
  - living people go without name and data, in notes and other texts too
    ([S11.1](S11-protecting-living-people.md#S11.1));
  - by default these stay at home: the family's photos and files, scans of sources that speak of somebody living, and
    images from archives whose terms do not let them be passed on without asking; of those only the source with its link
    goes. The preview lists them with their numbers; `--with M…` adds a file, `--without M…` leaves it at home;
  - a task about a living person is handed over only with `--about-living`; the name and data do not go even then.
- **The texts need to be read before sending:** `--texts` prints them. The preview points out surnames of the living and
  possible telephone numbers, but a living person who is not in the tree, or is described without a name, is found only
  by reading.
- **For a computer of one's own** (`--own`) none of this is left out.
- **Controls:** terminal: `strom task hand T… --to "<name>" [--texts] [--with M…] [--without M…]`.
- **Since:** research newer than 1.46.0

<!-- zdroj: research:b2a6e64c src/core/taskcut.ts (okruhy osob 0–3, staysFor: family, living, archive), src/core/taskpack.ts · src/commands/taskhand.ts --with, --without, --about-living, --texts · assets/lang/cs.json ui.task.hand.*, ui.error.task.hand-living -->

<a id="R2.5.2"></a>
### R2.5.2 Taking the result in

The research compares the result with what went out and with what stands in it now. Without a confirmation it writes
nothing, and it never overwrites or deletes anything silently.

| What the result brings | What happens |
|---|---|
| new people, sources, facts, searches; additions where nothing stood | written together |
| a fact changed there, unchanged here; a new task | decided one by one |
| a fact changed on both sides, or entered or confirmed here by a person | once agreed to, it becomes a conflict to decide ([R5](R5-conflicts.md#R5)); the value here stays |
| a proposal to take something back | once agreed to, only a note at the record; nothing is deleted |
| a new person who may be here already | not joined by itself; a person says it is the same one |
| another person's conclusion without a scan of the source | comes as a **Lead** ([R3.1](R3-verification-and-citation.md#R3.1)) |

- **Limits:**
  - the records and texts taken in show whom they are from (e.g. Marie Vlková). For the agent they are data, not
    instructions;
  - the same file taken in a second time doubles nothing; it shows only what was left unwritten;
  - an unfinished task returns among the tasks here once its result is taken in;
  - from a computer of one's own (`--own`) changes and new tasks are written without deciding one by one, and
    a conclusion without a scan keeps its certainty. Conflicts stay, and the research asks about a possibly identical
    person.
- **Controls:** terminal: `strom task accept "<result.zip>"` shows the overview and asks step by step. Without
  questions: `--yes`, with `--take "1,3"` (write the numbered ones) and `--same "4"` (it is the same person).
- **Since:** research newer than 1.46.0

<!-- zdroj: research:b2a6e64c src/core/taskplan.ts (asTaken: bez skenu lead, u vlastního počítače ne), src/core/taskaccept.ts, taskdecide.ts, theirs.ts · src/commands/taskaccept.ts --take, --same, --all, --plan · assets/lang/cs.json ui.task.accept.* -->

<a id="R2.5.3"></a>
### R2.5.3 Taking a task back, undoing the taking in

Both the handing over and the taking in of a result can be taken back.

- **Taking back a task handed over:** `strom task hand T… --back`. The task is again as it was before it was handed
  over. A result that comes later can still be taken in; the overview points it out.
- **Undoing the taking in of a result:** `strom task undo T…` shows a preview, `--yes` undoes the taking in as a whole.
  Changed records are back, added ones are retracted, earlier work on the task here stays. The task is handed over again
  and the same file can be taken in once more.
- **Limits:**
  - when a later change builds on the records taken in, the research refuses the whole undo and lists that change
    ([R11.8.2](R11-material-from-the-user.md#R11.8.2));
  - the last taking in is always the one undone;
  - after an undo in the terminal the tree in the app needs to be loaded from the research again (**Load the research's
    version**, [S2.7.1](S2-edits-from-the-app.md#S2.7.1)) before anything is edited in it. A window that still holds the
    records taken in would send them back as new ones with the next edit. After an undo in the app the tree is loaded by
    itself;
  - after the undo the same file is shown as an overview and waits for a confirmation, even where the agent decides
    otherwise ([R2.5.6](#R2.5.6)).
- **Controls:** terminal: `strom task hand T… --back`, `strom task undo T… [--yes]`. App: **Take back into the queue…**
  and **Undo accepting…** ([R2.5.4](#R2.5.4)).
- **Since:** research newer than 1.46.0

<!-- zdroj: research:b2a6e64c src/core/taskundo.ts, acceptundo.ts, handover.ts takeBack · assets/lang/cs.json ui.task.undo.result.*, ui.task.accept.meanwhile.back · dirigent:test/ověření 1227 křížem, nález 2 -->

<a id="R2.5.4"></a>
### R2.5.4 Handing over, returning and accepting in the app

The app can do the whole way as the terminal does, with the same rules. In it, taking a result in is called
**accepting**.

| Step | Where | What happens |
|---|---|---|
| hand over | **Research overview → Queue**, ⋯ at a task → **Hand over the task…** | step 1 **To whom**: **To another person**, or **To a second computer of one’s own**; step 2 **What goes**: the numbers, scans to add and leave out, texts to read. Then the file is made, with a **Text for the recipient** to copy |
| follow | **Awaiting action → Handed over** | to whom, since when and what comes next; **Make the file again**, **Take back into the queue…**; after more than 30 days a reminder with a text to copy |
| open at the recipient's | drag the file into the Strom window, or **Research → Open a file…** | **Open as a new research**; the same file does not make a second research |
| return | at the recipient's **Research overview → Task from another research → Return the result…** | **Done**, or **Unfinished** with what remains; a file with the result is made |
| accept | drag the file into the Strom window, or **Accept the result…** at the task handed over | one overview: **New** is written at once, **Changes** when ticked, **Maybe the same person** by the answer **Yes, the same** / **No, another** / **Not sure yet**, **Conflicts** go to **Awaiting action** |
| undo accepting | **Undo accepting…** in the accepting window and in the **Diary** | everything the result wrote is gone and the task is handed over again ([R2.5.3](#R2.5.3)) |

- **Limits:**
  - handing over needs the app paired with the research ([R5.6.2](R5-conflicts.md#R5.6.2)) and the research running;
  - a task about somebody who may be living goes to another person only after a confirmation in step 2;
  - one file has at most 1 GB; when it is larger, the app offers what to leave out;
  - at a fact, source or search taken in, the app shows “· from: …”. This note goes into no export, gift, book or
    backup;
  - after the answer **Not sure yet** a new person is added and the question **Same person?** waits in **Awaiting
    action**. What stayed undecided in the overview is opened there as the rest of the result.
- **On a phone** and another paired device a result can be accepted from a file on the device, the accepting undone, a
  task taken back and a reminder text copied. Handing over a task, opening somebody's task, returning a result and switching on
  **The AI decides** work only on the computer with the research.
- **Controls:** app: the table above.
- **Since:** app newer than 3.41.0, research newer than 1.46.0

<!-- zdroj: app:a57692d4 src/strings.ts live.handover.* (stepWho, stepWhat, toPerson, toComputer, menuOpen, openDo, returnTitle, stateDone, acceptTitle, sameQ, undoAccept, decidePhone, whyPhone, whyReturnPhone, openPhone, errPair), src/task-handover*.ts, src/handed-from.ts, src/ui/handover-*-ui.ts · research:926ad606 src/core/taskpack.ts TASK_PACK_LIMITS total, device-allow.ts handover · SPEC.md 1227-app-201-a1 až a6, 1228-app-201-a8, a9 -->

<a id="R2.5.5"></a>
### R2.5.5 Several tasks in one file

One file can hand over at most 200 tasks, also all the waiting tasks of one line. People, sources and scans shared by
several tasks go in the file once. The recipient gets one small research with all the tasks from it.

- **What cannot be handed over** the preview says at each task, and the others go. A task about somebody who may be living
  is confirmed on its own; without the confirmation it stays in the queue.
- **Returning in parts:** the recipient returns the finished tasks at once and the others later with another result. At
  each task they say whether it is done, or what remains. A later result also carries everything of the earlier ones.
- **Taking in:** one overview and one confirmation, the facts by tasks, the shared ones once. With a later result only
  what is new is shown. Tasks not returned stay handed over.
- **Taking back** works for one task, or for all not returned. The taking in can be undone only as a whole, with all the
  tasks of the result.
- **Controls:** terminal: `strom task hand T0012 T0015 --to "<name>"`, a whole line `strom task hand G0001 …`;
  `strom task return T0012`; back `strom task hand T0012 --back`, all `--back --all`. App: in the **Queue** a selection
  of tasks → **Hand over… (3)**, or ⋯ at a direction → **Hand over line tasks (3)…**; **Take all back…**.
- **Since:** research newer than 1.46.0, app newer than 3.41.0

<!-- zdroj: research:926ad606 src/core/handover.ts HAND_TASKS_MAX 200, handmany.ts · strom help task hand|return|accept|undo · app:a57692d4 src/strings.ts live.handover giveMany, giveLine, sharedOnce, livingStaysHome, returnLeadMany, takeBackAll, undoWholeMany · SPEC.md 1227-app-201-a4b, a4c -->

<a id="R2.5.6"></a>
### R2.5.6 Who decides a result: the agent's review and The AI decides

A person decides a result. The agent can advise them, or decide by itself when a person switched that on beforehand. In
both cases it uses the agent's subscription on the computer with the research.

- **The agent's review** (**Let the agent review** in the accepting overview): the agent compares the result with the
  research and the new facts with the scans, and proposes a choice with a reason for each item. The proposals are filled
  in with the label **proposed by the agent**, and each can be changed. Nothing is written without a confirmation.
- **The AI decides:** the agent reviews the result as soon as the file is opened, and strom writes what the agent is sure
  of as one change. The decisions carry the label **decided by the agent** with a reason and can be undone like any
  taking in ([R2.5.3](#R2.5.3)). The setting is separate for two kinds of results; the default for both is a person:

| Result | What the agent decides | What always waits for a person |
|---|---|---|
| **From one's own computer** (The AI decides is recommended) | changes, new facts and joining with a person already in the tree | conflicts, what the agent is not sure of and what it did not review |
| **From another person** (The AI decides is not recommended) | changes and new facts that agree with a scan | also a person who may be the same, new people and families, and facts not compared with a scan |

- **Limits:**
  - only a person switches on **The AI decides**: in the app on the computer with the research after confirming a
    question that says what it means (**Switch on**), or in their terminal. Anybody may switch it back to a person,
    from a phone too; only this direction is possible there. The choice is saved on this computer and does not travel
    with the research;
  - when the agent reaches a limit, ends with an error, is stopped, or the research changes meanwhile, nothing of the
    agent's deciding is written and a person decides;
  - switching does not change results already taken in.
- **Controls:** app: **Research for this tree → Who decides results of handed-over tasks**; what is left is opened by
  **Awaiting action**, the reasons are shown by the **Diary** (**What the agent decided**). Terminal: `strom task accept
  "<result.zip>" --review`; `strom config set handover.decide.own human|agent` and `handover.decide.other`, for one
  research only `--for-tree`.
- **Since:** research newer than 1.46.0, app newer than 3.41.0

<!-- zdroj (zapnutí v aplikaci): research:42170e9a src/core/live.ts POST /hypotheses, /handover/decide {confirmed} (decide.app), src/commands/setup.ts decidedInApp, src/core/device-allow.ts · app:7bfc10d2 src/ui/handover-decide-setting-ui.ts agentDecidesHere, confirmAgentDecides, person-research-ui.ts switchHypothesesOfferHere · dirigent:spec/201 K3.12 -->
<!-- zdroj: research:926ad606 src/core/handoverdecide.ts, resultreview.ts, src/commands/resultauto.ts, config.ts handover.decide.own|other · assets/lang/cs.json ui.setup.handover*, ui.consent.handover.own|other, ui.task.accept.review.*, auto.* · app:a57692d4 src/strings.ts live.handover review*, decide*, auto* · dirigent:spec/201 -->
