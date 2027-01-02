<a id="R6"></a>
# R6 Awaiting action

What the research needs from a person, where it shows, and how a task returns to the queue once dealt with.
Describes the research 1.25.2 and the Strom app 3.21.2. Changes from a later version carry its number.

<a id="R6.1"></a>
## R6.1 What waits is one list

Everything the research waits for from a person forms one ordered list: tasks set to waiting, questions of archives,
new versions of approved stories, and questions about places. The terminal also shows what is dealt with only there.
The list is worked out from the research each time; nothing is written into it.

- **Limits:** a task that waits only for an archive's permission and has no images belongs to the archive's question.
  A research that serves as an archive has no tasks or places in the list.
- **Controls:** app: the section **Awaiting action** · terminal: the menu **What waits (n)**, the status line
  **Waiting: N** · the page for the phone: **What waits · N**.
- **Since:** research 1.3.0. The list by where things are dealt with, and in the app, from 1.14.0 (app 3.11.0).
- **From research 1.37.0:** images the agent's browser saves ([R9.5](R9-archives.md#R9.5)) are the agent's work.
  While the agent's session saves them, the task is not in the list, nor in the counts, labels and notices; the
  Strom app shows it as work ("agent saving images (k of n)", [S4.1](S4-research-from-the-app.md#S4.1)). Only an
  image the browser held back and saving whose session ended mid-way wait for a person ([R6.2.1](#R6.2.1)). Waits
  written earlier show so by themselves.

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 src/ui/waiting-deleted-ui.ts, strings.ts deletedAsk · src/commands/sync.ts sync deleted · research:src/core/waiting.ts:1-12, waitingFor :303-460 (filtr :321), actsAsArchive (v1.15.0) · src/cli/menu.ts:234, :379 · CHANGELOG.cs.md 1.14.0 · app:src/ui/research-overview-ui.ts research.waiting · 1.37.0: research:81de7cdb src/core/waiting.ts savedByAgentNow (ne ve waitingFor ani v počtech; zadržený snímek a sezení, které už úkol nedrží, čekají na člověka), src/core/ownsave.ts agentSaveWait · aae8f1aa src/cli/menu-waiting.ts (terminál Co čeká bez snímků, které ukládá agent) · 1c8a4380 (vlastní čekání agenta na snímek je hned člověka) -->
- **A research newer than 1.45.0 (an app newer than 3.40.0):** what was deleted in the app earlier, only noted by the
  research and still there, waits in one item **Deleted in the app, still in the research: N** (in the terminal "N
  things deleted in the Strom app earlier, still in the research – take away, or keep?"):
  - the list gives people, facts, children, partners, names, notes and stories, each with the day of the send and
    whether a record gives it. It is complete; the app shows the first 50 and **Show all N**. Below it is the number
    of further changes not written from the same sends of which it is no longer known what they were;
  - nothing is selected beforehand. **Retract selected** retracts the selected ones, the others stay in the research
    and the research does not ask about them again. **Keep all** keeps everything. **Undo** takes either back;
  - what was meanwhile retracted, brought back in the app or already decided is not in the list. A Strom archive does
    not have the item;
  - terminal: **What waits** → the item, or `strom sync deleted`, `--take <key>`, `--keep`, `--undo`. A person
    decides, never the agent.
- **A research newer than 1.46.0 (an app newer than 3.41.0):** when a file sent lacks more than 10 people and also more
  than a tenth of the research's people, one item **Missing from the file sent: N of M people** (in the terminal “N
  people of M missing from the file”) waits instead of a question for each person:
  - usually it is an incomplete copy, not a deletion. Until it is decided, nothing is taken away from the research;
  - **Keep all** keeps all the people and the research does not ask about them again. **Go through one by one** asks a
    question about each of them. Taking all of them away at once is not possible. **Undo** takes the answer back while
    none of those questions has been decided;
  - a further send replaces the item with its own; when the people are back in the file, the item goes by itself;
  - a smaller loss, and a send from an older app, is asked about person by person as before. A Strom archive has the
    item too;
  - terminal: **What waits** → the item, or `strom sync missing`, `--keep`, `--each`, `--undo`. A person decides, never
    the agent.

<!-- zdroj: research:94e3711c src/core/missing.ts (MISSING_LIMIT 10, zároveň > 1/10), src/core/sync.ts people.missing, src/core/waiting.ts missingAskedItems, src/commands/sync.ts sync missing, src/cli/menu-waiting.ts decideMissing · app:78bdac63 src/ui/waiting-missing-ui.ts, strings.ts missingAsk -->

- **Research newer than 1.47.0:** the item **Deleted in the app, still in the research** also gets, once, what was
  added in the app and cancelled again before a research up to 1.46.0 managed to write it: a fact, a person, a child of parents, another name, a note. What a
  source supports, what a person has decided already and what is uncertain is not offered. After **Keep** the research
  does not ask again.

<!-- zdroj: research:b76a3f3a src/core/sync.ts (přidané a zrušené v aplikaci, než to výzkum do 1.46.0 zapsal; jednou) -->

<a id="R6.1.1"></a>
### R6.1.1 The count and what is only in the terminal

- The line **Waiting: N (of these X only here in the terminal, Y waiting for a reply)** splits the count the way the
  app does. The app's number is N without the items for the terminal only and without requests sent.
- Only in the terminal are trees sent from the app (**The Strom app**), questions about reading scans (**The reading of
  scans**), conflicts (**Conflicts to decide**, see [R5](R5-conflicts.md)), hypotheses to decide (from research 1.28.0;
  from 1.31.0 the Strom app that can decide them gets them too, [R6.3.4](#R6.3.4)) and milder terms of an archive. In
  the overview **What waits** they come first under the heading **Only here in the terminal (not in the Strom app)**,
  followed by **Also in the Strom app**.
- The page for the phone only reads: without the items for the terminal only, with stories, 20 items first, at most
  200 at once. It says **Decisions are made on the computer in the Research overview.**
- **Since:** research 1.21.0. The page for the phone from 1.18.0, the remembered count in the menu from 1.22.0.
- **From research 1.42.0 (app 3.37.0):** conflicts from edits also go to a Strom app that can decide them (paired
  with the research, [R5.6.4](R5-conflicts.md#R5.6.4)); in the terminal they are then under **Also in the Strom app**.
  The research sends them only to a version of the app it knows. In a Strom archive and in a research that waits for
  its agent, an app that can do it also gets conflicts between sources; they are decided one by one
  ([R5.6.7](R5-conflicts.md#R5.6.7)).
- **From research 1.42.0:** files of a book set aside ([R9.5.1](R9-archives.md#R9.5.1)) do not count in the number
  **only here in the terminal**; the Strom app deals with them at the book.

<!-- zdroj 1.42.0 (odložené soubory): research:5d187c35 src/core/waiting.ts TERMINAL_ONLY bez aside, waitingFor aside bez terminalOnly (aplikace: /status books.aside) · dirigent:spec/175 K3.1 -->
<!-- zdroj 1.42.0: research:c8e74f30, 11208e18 src/core/live.ts conflictsApp (rozpory v /status.waiting jen aplikaci, kterou zná: stromapp.ts APP_DECIDES_HERE) · src/core/waiting.ts:757 · app:6f4029cf src/research-waiting.ts waitingSection (conflict → decide) -->
<!-- zdroj: research:src/core/waiting.ts:127 TERMINAL_ONLY, :139 waitingSplit, :149 waitingLine · src/cli/menu-waiting.ts:215-232 · src/core/waitkept.ts · src/core/phone-watch.ts WAITING_SHOWN, WAITING_ASKED · assets/lang/cs.json ui.waiting.split*, ui.wait.only.head, ui.phone.page.waiting.where -->

<a id="R6.2"></a>
## R6.2 A task waits for a person

When the agent cannot go on without a person, it sets the task to waiting and writes, impersonally, what is needed.
The kind of waiting sets the section, the group and the possible actions: **images**, **a site to check**, **an
archive's permission**, **letter**, **family**, **web**, **other**.

- **Limits:** `--kind` takes only `letter`, `family`, `web`, `other`; images and checking a site have their own
  options, which do not go together. Without `--kind` the kind is derived from the words: a question to a person is
  **family**, otherwise the first sentence decides, then the whole text when it names exactly one kind; otherwise
  **other**. The research refuses a text that addresses a person. A new setting of waiting erases the previous one and
  the mark of sending.
- **Controls:** terminal: `strom task wait T… --on "<what>" --kind <kind> --to "<to whom>" --request notes/<file>
  --url <address>`, later `strom task edit T… --kind --to --request`.
- **From research 1.26.0:** `--kind images` with `--images` and `--kind check` with `--check` are taken as a repetition, not
  an error.
- **Since:** research 1.0.0. Kinds, `--to` and `--request` from 1.14.0.
- **From research 1.39.0 (the agent's browser first):** the agent writes no wait at an address or book of an archive
  its browser may go to (the permission **through the browser**) and is ready for, as long as its browser opened no
  page there in this session. The command is refused, nothing is written, and the agent hears the way through its
  browser: save or read the images, find the volume and its link. The wait is written when the browser was there and
  could not (a check whether a person is at the computer, a login, the archive stopped it), or when the browser is not
  ready. It does not concern a letter and the family, nor a wait for the browser (`--browser`, [R6.2.3](#R6.2.3)).
- **From research 1.49.0:** images not saved, no browser of the agent connected and an archive that does not answer do not
  wait for a person at once: strom parks the task and tries it again by itself. It asks only when the last try fails too
  ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:c1e80a1b, b3ee2b79, d45b142a src/core/putoff.ts, src/core/putaside.ts -->
<!-- zdroj: research:src/commands/tasks.ts:975-1050 task wait, :497-520 waitOptions, :392-417 stateChange · src/core/model.ts:540 WAIT_KINDS · src/core/waitkind.ts:150 waitKindOf (ASK_USER, firstClause) · assets/method/waiting.md · 1.39.0: research:165dd211 src/commands/tasks.ts refuseOwnBrowserWait (isAgent; ne letter/family; bookBrowserArchive permitted; browserState ready; currentSession; siteAskedSince, lastTabOn; task.wait-own-browser), src/core/metrics.ts siteAskedSince · CHANGELOG.cs.md 1.39.0 (agent už takové snímky či stránky nenechá na člověku dřív, než tam zkusí svůj prohlížeč) -->

<a id="R6.2.1"></a>
### R6.2.1 Images saved by hand

- The research prepares a folder in `inbox/` of the shared folder. A file carries the number of the image (`9.jpg`,
  `9a.jpg`).
- After the images are saved into the research, the task wakes with a note of which images are missing
  ([R6.7.2](#R6.7.2)).
- **Controls:** terminal: `strom task wait T… --images B…:<from>-<to>`, then `strom media add --inbox`; in **What
  waits** **Open the folder (M/N saved)**. App: **Open folder** (from app 3.23.0; before, **Folder**).
- **The list in the terminal** (research newer than 1.46.0): `strom task manual` lists the tasks that wait for files
  saved by hand into a folder: what to do, the link, the book, the image numbers, the folder, the file name and the
  state (what lies in the folder, what is missing, what the research already has). `--short` gives one row a task: its
  number, the site, the missing images and what to do. With task numbers (`strom task manual T0001`) it adds why,
  where, the goal and the notes. Tasks with a site but no folder are only counted. It only reads. With `--all` it adds
  the other waiting tasks by what they wait for (a site with no folder, a letter or an e-mail, the family, other): what
  to find out, the link, the people and books, what is known and how the answer is written. A task only a person does
  is marked; requests sent, sites to check and permissions of archives are only counted.
- Browser-only archives, images from the app and what a person does: [R9.6](R9-archives.md#R9.6), [R9.9](R9-archives.md#R9.9).
- **From app 3.30.0:** the opened item in the app begins with the block **Deliver** (which images and into which
  folder) with the steps **Archive website ↗** → **Open the book’s folder** or **Open folder** → **Add images**
  ([S4.4.7](S4-research-from-the-app.md#S4.4.7)).
- **From research 1.35.0:** a wait for images written otherwise (images only in words, several books, a book the
  research does not have) is not written by `strom task wait`, and `strom task audit` finds such tasks and fixes them
  ([R6.9](#R6.9)).
- **From research 1.37.0:** a file whose image number cannot be told (`000.jpg`) does not hold up the other images:
  it stays lying and is reported once. Files named otherwise (by entries, `001-004.jpg`) are taken in in the folder's
  order when nothing more is saved for 20 minutes; a task to which only part of the images came returns after the
  same time with what came and what is missing ([R9.6](R9-archives.md#R9.6)).
- **From research 1.37.0:** a wait for images the agent's browser saves tells a person only two things: an image
  held back by the browser ("downloading several files from … to be allowed in the browser …") and saving stopped
  by the end of the session ("saving through the agent's browser stopped at image 12 of B0003 …: the agent's session
  ended — the next session goes on with it; or images 12-15 to be saved by hand from … into the task's folder").
  This holds also for waits written by an older research.
  When the obstacle is gone, a person returns the task to the agent ([R6.7.3](#R6.7.3)).
- **From research 1.39.0:** saving stopped by the end of the session returns to the agent by itself at the start of
  its next session ([R6.7.3](#R6.7.3)); it stays in **What waits** only when the task was returned 3 times in
  24 hours already. An image whose saving gave nothing the agent saves again; no waiting for downloads to be allowed
  ([R9.5](R9-archives.md#R9.5)).
- **From research 1.40.0:** when the agent would save the images of an archive only through the browser itself after
  one step (the Claude in Chrome extension, the permission "through the browser", or Claude Code in place of an
  agent whose browser strom does not watch), **What waits**, `strom status` and `strom doctor` say that step
  ([R9.4.3](R9-archives.md#R9.4.3)). At Codex only that the images are saved by hand.
- **Since:** research 1.0.0. Waking after saving from 1.15.0.
- **From research 1.49.0:** an image held back by the browser does not wait for a person at once either. The task is parked
  and tried again; it comes to **What waits** only after the last try, with the choice of allowing downloads or saving
  the images by hand ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:43ad920c, c1e80a1b src/core/saveagain.ts -->
<!-- zdroj: research:src/core/manualtasks.ts manualTask, manualTasks (noFolder) · strom help task manual -->
<!-- zdroj: research:fd3172b6 src/core/browserfix.ts browserFix, browserFixWords · src/commands/tasks.ts fixOf · src/cli/menu-waiting.ts browserFixHere · dirigent:spec/156 -->
<!-- zdroj: research:62e335eb, 6fee0f71 src/core/inboxwait.ts (000.jpg jednou, pořadí složky po 20 min, částečný příchod) · 81de7cdb src/core/waiting.ts waitOnNow, ownSaveSaid (browser.wait.held, browser.wait.stopped) · 1.39.0: research:9cdc7b7e src/core/retry.ts resumeStoppedSaves (retryLimit), src/commands/session.ts resumeStopped · 48d079a1, 476f065d src/commands/media.ts heldSaves (savedNothing), src/core/waiting.ts ownWaitNow · src/commands/tasks.ts:1000-1025 (--images, inbox) · src/commands/media.ts:135-170 wakeWaiting · assets/method/waiting.md · app:src/research-waiting.ts:251 waitingActions (folder) · src/ui/research-overview-ui.ts:1023, src/ui/waiting-task-ui.ts:231 · src/strings.ts waitingTask.openFolder -->

<a id="R6.2.2"></a>
### R6.2.2 A site to check

The task waits until a person looks at a page the agent does not open by itself. The answer is **It works – the book
and its images can be seen**, **Only to be viewed there** or **It does not work**, with an optional note.

- **Limits:** `--check` requires a search written in this session or at the task that names the same site. Only
  a person answers ([R6.6](#R6.6)). The item belongs among **decisions**, not among **web**.
- **Controls:** terminal: `strom task wait T… --check <address> --on "<what>"`; in **What waits** **What is
  there?**, `strom task wake T… --check=works|view|no`.
- **Since:** research 1.14.0
- **From research 1.42.0 (app 3.37.0):** the answer can also be given in the Strom app paired with the research
  ([R5.6.2](R5-conflicts.md#R5.6.2)), on the computer and on a device on the home network ([S5.12](S5-phone.md#S5.12)),
  without the terminal:
  - in the item **What is there?** the research's three choices, the field **Note for the research (optional)** and
    **Send answer**; an app that is not paired has **Pair and send** and pairs first with the code from the window
    **Strom**. The link to the page to check stays;
  - the research writes the answer as `strom task wake T… --check=… --answer "…"` in the person's terminal: the answer
    is at the task, saying it came from the Strom app (from a device also with its name), and the task goes back to
    the queue (“Check saved, the task is back in the queue.”);
  - an item that changed meanwhile elsewhere is not written: “T… changed meanwhile elsewhere. Nothing was written.”
    A task that no longer waits: “T… waits for no answer now. Nothing was written.”;
  - **Enforced by the code:** the answer goes only through the pairing. A request to the bridge with only its address
    (the agent can have it too) is refused by the research: “T… is answered in the terminal through its link, or in
    the Strom app paired on this computer. Nothing was written.”;
  - with an older research the item keeps the link to the terminal.

<!-- zdroj 1.42.0: research:5d187c35 src/core/checkapp.ts checkAsk (check works|view|no, text ≤ ANSWER_MAX, expect; 404 waiting.none, 409 waiting.changed, 409 waiting.no-check → argv task wake --check --answer --expect), src/core/live-here.ts device/check/<T>, src/core/device-gateway.ts (akce check, device.actions waiting.check), src/core/live.ts POST /waiting/T {do:check} → 403 check.link, features waiting.check · assets/lang/cs.json ui.check.refused.* · app:5d40004f src/ui/waiting-answer-form.ts (check: checkPick, checkNoteLabel, answerSend), src/ui/waiting-task-ui.ts waitingAnswerTexts (pairSend bez spárování), src/research-link.ts waiting-check (DEVICE_ALLOWS waiting.check) · strings.ts live.waitingTask.check*, conflict.pairSend · dirigent:spec/175 K1.1–K1.4 -->

<!-- zdroj: research:src/commands/tasks.ts:439-470 checkUrl (task.check-search) · src/core/model.ts:510 CHECK_ANSWERS · src/core/waiting.ts:51-65 SECTION · src/cli/menu-waiting.ts:637 checkSite -->

<a id="R6.2.3"></a>
### R6.2.3 Waiting for the agent's browser

A task needs the agent's browser for an archive only through a person's browser ([R9.5](R9-archives.md#R9.5)), but
no browser is connected, or several are connected and none is on this computer. The task then waits for the browser,
not for images saved by hand.

- **Enforced by the code:**
  - `strom task wait T… --browser none` (none connected): strom writes the text of the wait itself, "the agent's
    browser — none connected now; the task comes back by itself once it opens a page in this research". The task
    returns to the queue by itself after the first page the agent's browser (Claude in Chrome) opens in this research,
    in any session; or a person returns it from What waits (**Return to the agent**, [R6.7.3](#R6.7.3)). Nothing is
    needed from a person;
  - `strom task wait T… --browser "A|B"` (several connected, none on this computer): the task waits for a person's
    answer, "Which browser is the agent to use: A / B? (none of them is on this computer; the answer is kept for this
    computer)". The names are those the list of connected browsers gives, at least two, each at most 200 characters;
  - the answer must name one of the browsers offered: the same name regardless of case and diacritics, or an
    unambiguous part of the name. Otherwise it is refused and nothing is written. The choice is kept as the setting of
    this computer `browser.name` and returns to the queue the other tasks of the research that waited for the choice
    too. The agent's brief then picks this browser when it is connected;
  - `--browser` does not go with `--images` or `--check` and needs no `--on`. The kind of waiting is **other**. A new
    wait of the task removes the wait for the browser.
- **Method only:** the agent never picks a browser of another computer itself; somebody may be working there. In an
  automatic session: several connected, it picks `browser.name`, else the browser on this computer, else a local one;
  none of them, it waits with `--browser "A|B"`; none connected, it waits with `--browser none`; then the session ends.
  In a chat the agent asks the person.
- **Controls:** terminal: `strom task wait T… --browser none|"<name>|<name>"`, the answer in **What waits** or
  `strom task wake T… --answer "<name>"`; `strom config set browser.name "<name>"` and `strom config unset
  browser.name` (the agent asks again), both a person's only. App: the answer at the item in Awaiting action.
- **Since:** research 1.39.0
- **From research 1.49.0:** a task with `--browser none` is parked and strom tries it again by itself, even when the browser
  has opened no page meanwhile. Once it opens one in this research, all such tasks return at once. After the last try one
  single question for the whole research comes to **What waits**: to connect the agent's browser
  ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:b3ee2b79, d45b142a src/core/putaside.ts · cs.json browser.none.later -->
<!-- zdroj: research:e8050986 src/commands/tasks.ts task wait --browser (awaitsBrowser, none|"A|B", ≥ 2 názvy, ≤ 200 znaků, ne s --images/--check, wait.kind other, browserWaitSaid), task wake --answer (chosenBrowser, task.browser-name, saveUserConfig browserName, ostatní waitsForBrowser(true) zpět), stateChange (awaitsBrowser smazáno) · src/core/browserwait.ts waitsForBrowser, chosenBrowser (foldText, jednoznačná část), wakeBrowserWaits · src/core/chromehook.ts answerChromeEvent (post, ne app ani codex → wakeBrowserWaits) · src/core/retry.ts retryOf (awaitsBrowser bez názvů → retry.browser; s názvy ne) · src/core/config.ts browser.name (kind text) · src/commands/setup.ts requireHuman browser.name · src/brief/brief.ts browserRules (chosen, --browser) · assets/lang/cs.json browser.none, browser.which, retry.browser · test/cli/browser-wait.test.ts -->

<a id="R6.3"></a>
## R6.3 Decisions

The section **decisions** gathers the questions that hold the agent up: an archive's permission, downloaders to
confirm, milder terms, a site to check, a story, a place (see [R4](R4-places.md)), a conflict (see
[R5](R5-conflicts.md)), a hypothesis (see [R6.3.4](#R6.3.4)), trees from the app, the reading of scans and a proposed wording of a transcription (group **Transcripts to
decide**, see [R3.4.1](R3-verification-and-citation.md#R3.4.1)). Decisions come first in the list.

- **Controls:** terminal: **What waits** → the item; `strom allow archive --way`, `strom place answer`,
  `strom conflict resolve`, `strom media calibrate --answer`.
- **Since:** research 1.14.0. Conflicts from 1.20.0, places from 1.25.0, hypotheses from 1.28.0, transcriptions from 1.29.0.

<!-- zdroj: research:src/core/waiting.ts:51-65 SECTION, :75 DECIDE_RANK · src/cli/menu-waiting.ts:486 decideConflictHere, :518 decidePlace, :712 decideTune · CHANGELOG.cs.md 1.20.0, 1.25.0 · 1.29.0: src/core/waiting.ts:375-390 (kind transcript, section decide, wait.group.transcripts) -->

<a id="R6.3.1"></a>
### R6.3.1 An archive's permission

- About an archive nobody has decided on, strom does not ask in advance: it goes the default way
  ([R9.2](R9-archives.md#R9.2)). A question arises only when going on needs a person's help: connecting a browser,
  signing in, passing the site's check, or allowing the browser to download several files.
- It is one question for the whole archive. The tasks under it wait without an item of their own and return by
  themselves after the answer; after a browser is connected, at the next start of work. Answers: the help is done and
  the work goes on, by hand only, or leave it.
- Downloaders to approve are in the group **Downloaders**.
- The decision wakes the tasks waiting for this archive in all researches on the computer. With the choice **By hand
  only – the images are saved into a folder made ready**, tasks for images saved by hand go on waiting. A task
  **a site to check** never wakes.
- **Controls:** terminal: What waits, `strom allow archive <site> --done` (the help is done) or `--way`, the archives
  menu. App: a link to the terminal.
- **Since:** research 1.14.0; no question in advance and one question per archive in a research newer than 1.46.0. Up
  to research 1.46.0, and with the setting `archive.way ask` further on, a task waits for the decision as soon as a
  download comes to such an archive
- **From research 1.49.0:** the question stands under the site the book is on, not under the book's archive. A site
  that only lists the books and has no images is not opened: instead, **What waits** offers **Have the addresses of
  the books at their archive found (a task for the agent)**. Nothing is allowed by it. Terminal: `strom recordset
  catalog <site>` (one task, at most 20 books)
- **From research 1.49.0:** when the agent lacks the browser extension, the question is shown only after the time in which
  strom uses up its tries (more than a day unless set otherwise). With an agent whose browser strom does not watch it is
  shown at once. Signing in, a check whether a person is at the computer and the archive's consent are not put off
  ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:src/core/archivewait.ts quietUntil (trouble browser, saveAgainMinutes; agent-without-browser hned) -->
<!-- zdroj 1.49.0: research:789b49d0 src/core/catalogs.ts ADDRESS_BOOKS 20 · assets/lang/cs.json ui.archive.floor.catalog.* · strom help recordset catalog -->
<!-- zdroj (novější než 1.46.0): research:c48ac36d src/core/terms.ts autoWay, src/core/archivetrouble.ts, browsernext.ts · cs.json ui.archive.trouble.* · dirigent:spec/205 -->
<!-- zdroj: research:src/core/archivewait.ts:188-215 wakeForArchive (way "manual", check :205), waitingForDecision · src/core/waiting.ts:303-340 · assets/lang/cs.json wait.group.takeover -->

<a id="R6.3.2"></a>
### R6.3.2 A story to approve

- The list holds only a new version of an already approved story, in the group **Stories**. The choice: **the new
  version, in place of the old one** or **keep the old one (the new version goes)**.
- **Controls:** app: **New version of the story**, **Compare**, the decision by a link to the terminal. Terminal:
  **Which story should the family book have?**, `strom story approve|discard`.
- **Since:** research 1.14.0
- **From research 1.26.0:** only a person decides; the research refuses the agent `strom story approve|discard`
  ([R6.6](#R6.6)).
- **From research 1.38.0:** the same for a new version of the story of a house: “A new version of the story of the
  house <house> — the approved one stays until a decision”, in the app 3.33.0 “The story of house <number> waits for
  approval” with a link to the house page ([S10.14](S10-houses.md#S10.14)). The first draft of the story of a house is
  not in the list; it is approved on the house page.

<!-- zdroj: research:src/core/stories.ts:169 storiesToApprove · src/core/waiting.ts:369-390 · src/cli/menu-waiting.ts:686 decideStory · src/commands/story.ts:102-134 · app:src/ui/story-compare-ui.ts · 1.38.0: research:100aee43 src/core/waiting.ts (story s house, skupina stories, jen nová verze; APP_SHOWS_HOUSE_STORY), assets/lang/cs.json ui.waiting.story.house · app:3473602e strings.ts houses.storyWaiting -->

<a id="R6.3.3"></a>
### R6.3.3 Branches off the lines

- A growing branch off the lines gets a question in the group **Branches off the lines**
  ([R2.3.2](R2-lines-and-queue.md#R2.3.2)): **Add to a line**, **Create a line**, **Leave it as it is**, **Do not
  research**.
- **Limits:** only a person answers ([R6.6](#R6.6)).
- **Controls:** terminal: **What waits** → the item, `strom offline answer`.
- **Since:** research 1.26.0

<!-- zdroj: research:HEAD src/core/waiting.ts:428-451 (group branches) · src/cli/menu-waiting.ts decideBranch · assets/lang/cs.json:2359 wait.group.branches -->

<a id="R6.3.4"></a>
### R6.3.4 Hypotheses to decide

- A hypothesis whose decision the agent proposed ([R10.3.1](R10-people-and-hypotheses.md#R10.3.1)) waits in the
  group **Hypotheses to decide**: the question, the versions and the proposal (“Proposed: variant B — …”). The
  choice: **Decide as proposed**, **Decide otherwise** (another version, or none, with a reason), **Leave it as it is
  (the proposal not taken)**.
- After the proposals, open hypotheses without a proposal wait. The choice: **Decide** (a version, or none, with the
  text of the decision), **Leave it open**. A hypothesis left open shows up in What waits again once the agent proposes
  how to decide it.
- A decided or abandoned hypothesis opened from the menu offers **Change the decision**: the new text of the decision
  is required and is also the reason for the change. When the agent decided it, it carries **Decided by the agent
  (day).**
- **Limits:** this applies when a person decides the hypotheses (the saved choice **The user decides**; without a
  saved choice the AI decides, [R10.3.2](R10-people-and-hypotheses.md#R10.3.2)); only a person decides
  ([R6.6](#R6.6)). When 10 or more open hypotheses wait, the app offers the switch to **The AI decides** in **What the
  research knows** (confirmed in the app, with an older research in the terminal). With **The AI decides** the agent
  decides itself what a cited record supports, and only its proposals wait (decisions it may not make itself). The
  Strom app that can decide hypotheses shows the group too ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)); an older
  app does not get it ([R6.1.1](#R6.1.1)). In a Strom archive the group does not exist.
- **Controls:** terminal: **What waits** → the item, `strom hypothesis decide H… --proposed | --keep-open`. The same
  choices are in the person review: **Add to the research** → **Review one person** → **Hypotheses about the person
  (n)**.
- **An app newer than 3.42.0 with research newer than 1.47.0:** **Decided by the agent** shows the real count and all
  the decisions, 20 at a time down to the oldest; the oldest can be undone too.
  - the search goes through all of them: the wording (the previous one too), the reason, names of people, the number of
    the task and of the person;
  - **What the agent did** narrows the list: **Kept**, **Reworded**, **Dropped**, **Merged**, **Restored**;
  - when the research is not running, the older decisions appear once it runs.
- **Since:** research 1.28.0
- **From research 1.29.0:** also open hypotheses without a proposal (**Decide**, **Leave it open**), **Change the
  decision** and the choice **Who decides the hypotheses**.
- **From research 1.42.0 (app 3.37.0):** a paired app decides a hypothesis without the terminal, with an optional
  reason, also several at once ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3), [R5.6.4](R5-conflicts.md#R5.6.4)).

<!-- zdroj: research:src/core/waiting.ts (kind hypothesis, section decide, DECIDE_RANK 0, open: priority -1 a hypothesesOpen jen při person, leftOpen, TERMINAL_ONLY hypotheses, actsAsArchive) · src/cli/menu-waiting.ts decideHypothesis (proposed / open / decided) · src/cli/menu-research.ts:532 · assets/lang/cs.json wait.group.hypotheses, ui.wait.hypothesis.proposed/accept/other/keep/decide/keepOpen/change/byAgent · CHANGELOG.cs.md 1.29.0 · src/cli/wizard.ts 5c (doporučení) · app:src/ui/person-research-ui.ts HYPOTHESES_OFFER_MIN -->

<!-- zdroj: app:9bb579fc, 77536d53, b5a331ed src/strings.ts reconsider.decided (filter, po 20, hledání) · research:da917b8b, 271617c8 -->

<a id="R6.3.5"></a>
### R6.3.5 Did this come from a family tree?

- A send from the Strom app that added many people written as a person's edits waits in the group **The Strom app**
  with the question whether it came from a family tree (an import, a merge). The choice: **Yes, from a family tree**
  (the facts go from ✓ to ○○, their values stay), **No, written by hand** (nothing changes, the question
  does not come again). When it asks and what exactly changes is in
  [S6.10.1](S6-tree-from-another-program.md#S6.10.1).
- **Limits:** only a person answers ([R6.6](#R6.6)); a research that serves as an archive asks too.
- **Controls:** app: **Awaiting action**; terminal: **What waits** → the item, `strom sync as-import I… --apply |
  --own`.
- **Since:** research 1.38.0

<!-- zdroj: research:dec54543 src/core/waiting.ts (kind import, group app, section decide), src/cli/menu-waiting.ts (sync as-import --apply|--own) · assets/lang/cs.json ui.waiting.import, ui.wait.kind.import · app:strings.ts live.importAsk -->

<a id="R6.3.6"></a>
### R6.3.6 Tasks to reconsider

Tasks a change of the tree marked to reconsider ([R2.2.5](R2-lines-and-queue.md#R2.2.5)) wait in the group **Tasks
to reconsider** (in the terminal **Tasks to look at again**). The terminal shows it as one item with the number and
the command ("3 tasks to look at again after a change of the tree: strom task list --review"), the Strom app task by
task.

- **In the app:** **Awaiting action** → **Tasks to reconsider** ("5 tasks · 3 with the agent's proposal"). At each task
  its wording, when it was created, what changed since then (**Since created:** "Hypothesis H… decided: …", "Conflict
  X… resolved", "People merged: …", "Person detached: …", "Same task: T…", "Fact proven: …", "Book searched, nothing
  found: …") and the agent's proposal with its reason (keep, drop, reword with **New wording:**, merge with T…,
  restore).
  - **Choices:** the agent's proposal first, then the others: **Keep**, **Drop**, **Reword**, **Merge with T…**; at a
    dropped task **Restore** and **Leave dropped**. A task without a proposal: "No proposal – reconsider with the agent
    or decide now.";
  - **several at once:** the selected tasks (**What to do with the selected**) and **All as proposed** with the
    confirmation "Apply the proposals for 5 tasks? … · Skipped: 1." A person's task and a task without a proposal are
    skipped. Selecting works only in one group (conflicts, hypotheses or tasks to reconsider);
  - **a person's task** has the tag "a person's task – stays in the queue"; dropping it asks: "Drop the person's task
    T…? It leaves the queue too.";
  - each decision can be undone (**Undo**); when the tasks have changed meanwhile: "It can no longer be undone: the
    tasks changed meanwhile." A task the agent is working on right now is decided when it is done.
- **Reconsider with the agent** with an estimate ("about 3–7 min") creates a run of the agent. When nothing runs in
  the research terminal, it starts the run there at once ("The review is starting in the research terminal…");
  otherwise the run waits ("The review waits to start…") and **Start now** starts it in the research terminal. During
  the run "Reconsidering 2 of 5" (at the task "The agent is reconsidering it now…") and **Stop**; a reconsidering the
  research started by itself, "The research reconsiders before its next work: 2 of 5". At the end "Proposals for 5
  tasks are ready." A research without an agent: "this research has no agent now".
- **When the agent decides** (app newer than 3.41.0 with research newer than 1.46.0; who decides and what always stays
  with a person: [R2.2.5](R2-lines-and-queue.md#R2.2.5)):
  - only the tasks that wait for a person count as waiting, on the phone too; the others say "2 for the agent to decide"
    and "The agent decides it at its next run; deciding now is possible too.";
  - a proposal the agent is not sure of has "The agent is not sure:" and the reason;
  - **Decided by the agent** is a folded list right after the group, newest first, at most 100 tasks. Nothing in it
    waits. Each task says what became of it (**kept**, **reworded**, **dropped**, **merged with T…**, **restored**), the
    agent's reason and the day; a reworded one also the change of words;
  - **Undo** puts the task back among **Tasks to reconsider** with the agent's proposal and the tag "the agent's decision
    was taken back – a person decides". If the task has changed since: "Undo is no longer possible: the task has changed
    since."
- **Elsewhere in the app:**
  - the **Queue** says "Out of the queue to reconsider: 5" with **Show ›**; a person's task that stays in the queue
    has the tag **to reconsider**;
  - **Table:** a person's bubble lists the person's tasks to reconsider with the tag **to reconsider** and
    **Reconsider ›**;
  - the card of a decided hypothesis: "The decision marked 3 tasks to reconsider ›" opens the group;
  - **phone and other devices:** the group **To reconsider** in **Waiting** with **All as proposed** and the choices at
    the tasks; the agent's run only on the computer ("Reconsidering with the agent works on the computer with the
    research.").
- **Limits:** with research up to 1.46.0 only a person decides and the agent only proposes. An app older than 3.39.0 gets only the item with the
  command for the terminal. A research older than 1.44.0 does not mark tasks and the group does not exist. In a Strom
  archive the group does not exist.
- **Controls:** app: **Awaiting action** → **Tasks to reconsider**; terminal: **What waits**, `strom task review`
  ([R2.2.5](R2-lines-and-queue.md#R2.2.5)).
- **Since:** research 1.44.0 with app 3.39.0; **Decided by the agent** research newer than 1.46.0 with app newer than
  3.41.0

<!-- zdroj (rozhodl agent): app:b2a8e554 src/ui/review-waiting-ui.ts (reviewTodoCount, reviewDecidedOf, reviewDecidedRow, reviewDecidedUndo), strings.ts research.reconsider.sumAgent, byAgentNext, unsure, returned, decided.* · research:6a3a7d2f src/core/taskreview.ts DECIDED_MAX 100, forPerson · dirigent:spec/194 K6.6 -->
<!-- zdroj: research:14b7bc31 src/core/waiting.ts (W-review, wait.group.review, section decide; ne v archivu; APP_READS_REVIEW) · assets/lang/cs.json review.waiting · app:af618ee2, 3399dcde, a7bedeb3, 7231e600, 3a4d8971, fc5d2c76, 1dfba24f src/ui/review-waiting-ui.ts (volby podle návrhu :1070–1088, Vše podle návrhu, askHuman), src/ui/table-view/table-research-bubble.ts (reconsider), src/ui/person-research-ui.ts cardLine, src/ui/phone-research-ui.ts, src/ui/phone-review.ts · strings.ts research.reconsider.*, decideOneGroup · CHANGELOG.cs.md 3.39.0 „Odpověď na úkol a úkoly k přehodnocení v aplikaci“ -->

<a id="R6.4"></a>
## R6.4 Groups and order

Each item belongs to a group by the place where it is dealt with: an archive, an office, the family, the web or
other. The items of one group keep together at the place of their first item, so they can be dealt with in one
message.

- **Limits:** the order is set by these keys, each next one only when the previous ones are equal:
  1. **To do** before **Awaiting a reply**; items sent, the longest sent first;
  2. the section: decisions → images and web → archives and offices, family → other;
  3. within decisions: trees from the app and conflicts → an archive's permission → downloaders → milder terms →
     a site to check → stories and places (and branches) → the reading of scans;
  4. the task's priority, higher first;
  5. age, older first.
- The group of a task: the addressee `--to` (an office or archive of the research) → **Family** → the office from
  the letter → the archive or server from the site's address → the archive of the task's book → the archive by the
  address → the office → the server → **Other**. Fixed groups: **Stories**, **Downloaders**, **The Strom app**,
  **The reading of scans**, **Conflicts to decide**, **Places to identify**, **Branches off the lines**.
- **Controls:** app: **To do** / **Awaiting a reply**, the filter **Show by kind** (**Decisions**, **Images**,
  **Letters** (up to app 3.38.0 **Archives and offices**), **Family**, **Web**, **Other**; from app 3.38.0 several
  at once and with place and phase, [S4.4.16](S4-research-from-the-app.md#S4.4.16)) · terminal: in **What waits**
  the section's letter,
  `?` switches to **Waiting for a reply**.
- **Why by hand** (app newer than 3.42.0 with research newer than 1.47.0): a task a person does has the reason “By
  hand: …” in **To do**, e.g. signing in, paid access or the website's terms ([S10.5.2](S10-houses.md#S10.5.2)).
- **Since:** research 1.14.0
- **From research 1.35.0:** the research sends with an item also its book. The app 3.30.0 can group the items by book
  ([S4.4.4](S4-research-from-the-app.md#S4.4.4)); **What waits** has an overview of the books with the most tasks
  ([R6.8](#R6.8)).
- **From research 1.37.0:** at an item with tasks behind it, it also sends how much dealing with it helps
  ([R6.4.1](#R6.4.1)).
- **From research 1.38.0:** **What waits** in the terminal has the shape of the other screens of the menu
  ([R1.10](R1-research-in-brief.md#R1.10)): at the top **Strom › What waits** and counts (“to do 3 · waiting for a
  reply 1”), under them the line **Kind:** with the keys of the sections and counts (`[o] archives and offices 2
  [f] family 1`), the groups as choices with the count in a column, **[?]  waiting for a reply N** (or **[?]  to do
  N**) and **[b]  books with the most tasks N** on lines of their own and **[0]  Back** last; with a filter
  **[0]  Without the filter**. A group shows the way to itself (**Strom › What waits › Matriční úřad …**, a long name
  cut short with “…”) also after every action. The content and the order have not changed.
- **A research newer than 1.46.0:** in a research with two or more lines, tasks off the lines that help none of them
  stand in **What waits** after the work on the lines, with the reason as in the queue
  ([R2.3](R2-lines-and-queue.md#R2.3)). They are counted apart (“5 + 2”). The app:
  [S4.4](S4-research-from-the-app.md#S4.4).

<!-- zdroj: research:aa7b5630 src/core/signedwait.ts BY_HAND · app:2e7b08de strings „Ručně: …“ · dirigent:spec/211 -->

<!-- zdroj: research:94e3711c src/core/waiting.ts offLines, waitingCounts, ordered, src/core/offline.ts waitStanding, ui.waiting.split.offline -->
<!-- zdroj: research:src/core/waiting.ts:73 SECTION_RANK, :75 DECIDE_RANK, :468 together, :478-492 ordered · src/core/waitkind.ts:238 waitGroupOf · assets/lang/cs.json:2313-2320 wait.group.* (:2359) · src/cli/menu-waiting.ts:205-232 · app:strings.ts:11958 waitingFilterLabel · 1.38.0: research:0a1e3780, ccb2942f, 99d46a56 src/cli/menu-waiting.ts, src/cli/screen.ts listLines, crumbLine · cs.json ui.wait.kinds, ui.wait.f.sent, ui.wait.f.todo, ui.wait.f.back, ui.wait.f.unfilter, ui.wait.c.books, ui.wait.prompt · test/fixtures/screens/waiting-cs-80.txt · dirigent:spec/144 K5 -->

<a id="R6.4.1"></a>
### R6.4.1 What helps most

For each item with tasks behind it, the research works out how much dealing with it grows the family tree, and says
why in a few words. The cost of a download is not weighed; only how much the tree grows counts. Nothing is read,
sent or written.

- **Score:** the sum of parts:
  - **a new generation** (+50): the person the item concerns stands at the edge of the tree without both parents or
    one of them, and the research is heading there (within the line's scope, not beyond its limit, not at a paused,
    finished or probably living person, not at a parent who is only not documented). The part names one such
    person: the highest generation in the line, then the lowest ID;
  - **the direct line** (+30): the person the item concerns is an ancestor of the people the research is for;
  - **tasks** (+10 for each, at most 10): the tasks dealing with it frees – its own, and each open or parked task that
    needs the book of one of them. Other waiting tasks of the same book do not count; each is an item of its own.
    It is said only from two tasks.
- **Reason:** the parts in the research's language joined by " · ": "a new generation: the parents of Jan Horák"
  (or "a new generation: the father of …", "a new generation: the mother of …"), "the direct line", "unblocks 3
  tasks". An item with one task and nothing else has a score without a reason.
- **Limits:** items without tasks (stories, sends, conflicts, places, branches, hypotheses, new wordings of a
  transcription) and items with the score 0 have no score. It is worked out once for the whole **What waits**.
- **Controls:** app: the order **Most helpful** in **Awaiting action** ([S4.4.3](S4-research-from-the-app.md#S4.4.3)).
  Terminal: `strom task list --state waiting --order gain` (only with `--state waiting`, without `--book` and
  `--off-tree`).
- **Since:** research 1.37.0 (app 3.32.0)

<!-- zdroj: research:44d3f750 src/core/waitgain.ts GAIN_POINTS (generation 50, line 30, task 10), UNBLOCKS_MAX 10, waitGains (edgeReach scope in, ne proof; kinship 0; bookOfTask, bookTasks open + parked; část unblocks od n ≥ 2; bez skóre 0), gainSays · src/core/waiting.ts (gain), src/core/live.ts waiting[].gain, feature waiting.gain · src/commands/tasks.ts task list --order gain (task.order) · assets/lang/cs.json wait.gain.* · CHANGELOG.cs.md 1.37.0 „Co nejvíc pomůže“ · dirigent:spec/105 K4.1 -->

<a id="R6.5"></a>
## R6.5 What can be dealt with where

The app by itself writes only a fact: a request went out, it returns among what is to do, a file with the answer
came. Decisions and consents are taken only by the terminal; buttons that need them open the research's terminal on
the computer.

- **Limits:**
  - The app deals by itself with: **Sent** (also for a group), **Back to To do**, **Add a file** (images and PDF
    only), **All queries' text**, and the answer to a question about a place (the window **Awaiting action ·
    Places**).
  - By a link to the terminal: **Answer**, **Chat**, **Query text**, **Folder**, stories, an archive's permission.
  - On a narrow screen the app has no links and says **answered in the research on the computer**; questions about
    places can be answered there too.
- **Controls:** terminal: **What waits** → the group (**The text of all requests at once**, **Sent for the whole
  group**, **A conversation with the agent about the whole group**) or the item.
- **Since:** research 1.14.0 (app 3.11.0). Places from 1.25.0.
- **From research 1.37.0 (app 3.32.0):** the app itself returns to the agent a task waiting for images the agent
  manages by itself (**Retry with the agent**, also for a whole archive's group; [R6.7.3](#R6.7.3),
  [S4.4.14](S4-research-from-the-app.md#S4.4.14)).
- **From research 1.38.0 (app 3.33.0):** **Sent** asks for the day it went out, and the day of a sent item can be
  put right: in the app **Change the day it was sent**, in the terminal **Put right the day it was sent**
  ([R6.7](#R6.7)). In the app the list can be narrowed to one direction or one person
  ([S4.4](S4-research-from-the-app.md#S4.4)).
- **From research 1.42.0 (app 3.37.0):** an app paired with the research decides conflicts from edits and hypotheses
  by itself, without the terminal, one by one or several at once
  ([R5.6.2](R5-conflicts.md#R5.6.2)–[R5.6.4](R5-conflicts.md#R5.6.4)). Reopening a hypothesis is still only possible
  in the terminal.
- **From research 1.42.0 (app 3.37.0):** a paired app also answers a check of a site ([R6.2.2](#R6.2.2)). A proposed
  wording of a transcript opens from its row with the button **Decide at the source**: the source viewer with the
  proposal in the app ([R3.4.1](R3-verification-and-citation.md#R3.4.1)), not the terminal.

<!-- zdroj 1.42.0 (ověření webu, přepis): app:5d40004f src/ui/waiting-task-ui.ts waitingProposalButton (proposal.source → showSourceViewer), src/research-link.ts waitingProposalSource · strings.ts live.waitingTask.proposalOpen · research:5d187c35 · dirigent:spec/175 K1, K2.1 -->
<!-- zdroj: research:src/core/live.ts:60-80 (POST /waiting, /group, PUT /media X-Strom-Task, POST /places/answer, /conflict 403), :2761 · src/core/waiting.ts:78-88 actionsOf · app:src/ui/research-overview-ui.ts · strings.ts:9972, :10078, :11953 · 1.38.0: research:fdfc1f26 src/core/live.ts POST /waiting {"do":"sent","at"}, /group (waiting.sentDay), src/cli/menu-waiting.ts ui.wait.a.redate · 1bc0d87c src/core/waiting.ts personsOf (waiting.persons) · app:6112d1eb src/research-waiting-write.ts waitingWrites (sentDay) · e4360924 src/research-waiting.ts WaitingScope, scopedWaiting -->

<a id="R6.6"></a>
## R6.6 What only a person may do

The agent does not write an answer for a person. When the agent runs a command reserved for a person, the research
asks the person in a system window, or refuses the command.

- **Limits:**
  - only a person: the answer to a waiting task, the answer to checking a site, an archive's permission, the answer
    to a question about reading scans and to a question about a place; the agent does not wake a task waiting for
    a site to be checked without an answer;
  - the agent approves a story and marks **Sent** only on a person's word; this is what the method says.
- **Controls:** terminal: **Answer in words** (at most 300 characters), `strom task wake T… --answer "<text>"`.
- **Since:** research 1.14.0. Places from 1.25.0.
- **From research 1.26.0:** also only a person: approving and discarding a story (`strom story approve|discard`; the
  research also refuses the agent `strom story set --final`), the answer to a growing branch (`strom offline
  answer`), leaving a conflict from an edit to the agent (`strom conflict leave`), undoing and discarding a send from
  the app (`strom sync undo|discard`) and the fixes `strom fixes … edit-decisions|woken-waits`.
- **From research 1.28.0:** only a person also decides a hypothesis (`strom hypothesis decide`, also inside
  `strom batch`); the agent only proposes it ([R10.3.1](R10-people-and-hypotheses.md#R10.3.1)).
- **From research 1.29.0:** this holds with **The user decides**; without a saved choice the AI decides
  ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)). Saving **The AI decides** where **The user decides** is saved, or
  removing that choice, only a person may do. Only a person also decides what to do next with a source read again
  (`strom source reading`, [R8.8.3](R8-reading-scans.md#R8.8.3)), and a proposed wording of a transcription they wrote
  or confirmed (`strom source proposal`, also undoing it, [R3.4.1](R3-verification-and-citation.md#R3.4.1)).
- **From research 1.35.0:** only a person also decides whether to take a participant's shorter note from the app
  (`strom sync note`, [S2.3.2](S2-edits-from-the-app.md#S2.3.2)); the agent only carries out the person's answer to
  that task.
- **From research 1.37.0:** only a person also returns a waiting task to the agent (`strom task wake --retry`,
  [R6.7.3](#R6.7.3)): in the menu **What waits** or in the Strom app through the bridge. The research refuses the
  command to an agent and to a strom inside an agent's session.
- **From research 1.38.0:** only a person also answers whether a send from the app came from a family tree
  (`strom sync as-import`, [S6.10.2](S6-tree-from-another-program.md#S6.10.2)) and requests the story of a house
  (`strom house story`, [S10.14.1](S10-houses.md#S10.14.1)).
- **From research 1.42.0:** a person can also give the answer to a check of a site in the Strom app paired with the
  research ([R6.2.2](#R6.2.2)); the person confirmed the pairing with the code from the research's window. The agent
  cannot give it through the bridge: the research refuses a request with only the bridge's address.

<!-- zdroj: research:src/commands/tasks.ts:897-970 (requireHuman :941, task.check-person :932) · src/commands/archives.ts:586-645 · src/commands/calibrate.ts:320 · src/commands/placeid.ts:343 person · assets/method/waiting.md, narrate.md:26-31 · src/cli/menu-waiting.ts:45 ANSWER_MAX · 1.26.0: userOnly u story approve/discard, offline answer, conflict leave, sync undo/discard (commity 4683a22d, 1189532f, 942c56f9), fixes.ts edit-decisions/woken-waits (person at the terminal) · 1.28.0: analysis.ts hypothesis decide (person), batch.ts def.person (commit 9b12256a) · 1.29.0: setup.ts syncDecisions hypotheses.decide (requireHuman), config.ts hypothesesDecide výchozí agent; strom help source reading („The person's alone … an agent never decides it“), strom help source proposal („Only the person decides it“) · 1.35.0: research:fb94435f src/commands/sync.ts sync note (person, agentMay s odpovědí), src/core/shorternote.ts decideShorterNote (shorter.person) · 1.38.0: research:src/cli/help.ts HUMAN_COMMANDS „sync as-import“, src/commands/sync.ts sync as-import person („never an agent“), src/commands/house.ts house story person, src/cli/main.ts:310 requireHuman -->

<a id="R6.7"></a>
## R6.7 Sent, the answer and the return to the queue

A letter, a request to the family or another request moves to **Awaiting a reply** once sent. The answer returns
the task to the queue, and the agent deals with it in its next work.

- **Limits:** **Sent** is possible only for a waiting task of the kind letter, family or other. After 30 days
  without an answer the terminal says **no reply for over 30 days**.
- **Controls:** app: **Sent**, **Back to To do** · terminal: **Sent**, `strom task sent T…`, back `--undo`.
- **Since:** research 1.14.0
- **From research 1.38.0:** the day the request went out:
  - `strom task sent T… --date 2026-11-24` records the day given. The day must be in the calendar and must not be
    still to come; a day before the task began to wait is accepted. The research refuses `--date` together with
    `--undo`;
  - on a task sent already, `--date` puts the day right and the task still waits. The output says the day before and
    the command back, e.g. “T0003 sent on 2026-11-24 (was 2026-11-28) — back: strom task sent T0003 --date
    2026-11-28”. The same day again changes nothing;
  - a day given is the same day on every clock. A sending recorded without a day given counts as the day by this
    computer's calendar;
  - how long a task waits is counted in days of this computer's calendar, not in 24 hours. **no reply for over 30
    days** appears on the 31st day after the day it was sent;
  - menu **What waits**: after **Sent** and the confirmation it asks “The day it went out (Enter: today; e.g. 24. 11.
    2026 or 2026-11-24)”. It takes a day with dots (without a year it is this year) and the form 2026-11-24; 0 goes
    back and records nothing. A day that is not in the calendar or is still to come the menu says, and asks again.
    **Sent for the whole group** asks once and gives all items of the group the same day;
  - a sent item has the menu choice **Put right the day it was sent** (“The day it really went out …”; Enter or 0
    goes back);
  - a link from the app to the terminal does not ask for the day and records today, as before.
- **From app 3.33.0 with research 1.38.0:** **Sent** in the app opens a small box **Day it went out** under the
  button, with today's day. A day in the future is not possible (“That day is still to come.”). **Record** (or
  Enter) records; **Cancel**, Escape or a click outside the box closes it. For a group the box says how many items
  the day is for (“One day for 3 items”). The notice says the day the research recorded (“Recorded as sent on
  11/24”, with **Undo**):
  - a sent item has, after **Back to To do**, the action **Change the day it was sent**: the same box with the day so
    far. The notice “Day sent changed to 11/24” has **Undo**, which records the day before again;
  - a day of this year is written without the year, a day of another year whole;
  - a day the research does not take: “Not recorded: the research does not take that day (no such day in the
    calendar, or it is still to come).”;
  - on a phone the same;
  - with a research that does not take the day, **Sent** records today as before and **Change the day it was sent**
    is not there.

<!-- zdroj: research:src/commands/tasks.ts:1053-1118 task sent (task.not-waiting, task.not-sendable) · src/core/waitkind.ts:23 SENDABLE · src/cli/menu-waiting.ts:49 NO_REPLY_DAYS, :126 · 1.38.0: research:fdfc1f26 src/core/waitkind.ts sentOn (poledne UTC), sentDay, localDay, daysFrom, givenSentDay · src/commands/tasks.ts task sent --date (--undo s --date odmítnuto; op task.sent.date, „(was …) — back: strom task sent T… --date …“, „already — nothing changed“) · src/cli/menu-links.ts typedDay, askSentDay (Enter dnes, 0 zpět, ui.wait.day.bad), waitingDo (odkaz bez dotazu) · src/cli/menu-waiting.ts sentWords (days > NO_REPLY_DAYS), skupina (ui.wait.group.sent.on.done), ui.wait.a.redate, ui.wait.redate.day, ui.wait.redate.done · assets/lang/cs.json ui.wait.sent.day, ui.wait.sent.on.done · 79b5e917 test/cli menu Co čeká na pevných hodinách · strom help task sent · app:6112d1eb, 0c9d69b8 src/research-waiting-write.ts waitingWrites (waiting.sent + waiting.sentDay), src/ui/waiting-sent-day.ts (dnešek, max dnes, Enter, Escape, klik mimo), src/ui/research-waiting-write-ui.ts askWaitingSentDay, markWaitingSent (sentToast, undo), changeWaitingSentDay (sentDayChangedToast, undo s předchozím dnem), markWaitingGroupSent (groupSentToast), waitingDayShown · src/ui/phone-research-ui.ts · strings.ts live.waitingWrite.sentDayTitle, sentDayGroup, sentDaySave, sentDayCancel, sentDayFuture, changeSentDay, sentDayChangedToast, sentToast, groupSentToast, badDate -->

<a id="R6.7.1"></a>
### R6.7.1 An answer as a file or in words

- **As a file:** the files become material of the task's people, and the task returns to the queue. No task for
  taking in material arises. A file cannot go to a task that is not waiting, or that waits for a site to be checked
  or for an archive's permission.
- **In words:** the answer is saved at the task together with the question, and the task returns to the queue. The
  research refuses `intake --text` with `--answers`: an answer in words is only a person's.
- **Controls:** app: **Add a file** · terminal: **Add a file**, **Answer in words**;
  `strom intake <file> --answers T…`, `strom task wake T… --answer "<text>"`.
- **Since:** research 1.3.0 (in words). As a file from 1.14.0.
- **From research 1.44.0 (app 3.39.0):** an answer in words can also come from the app, with files: the files go
  before the text and the task keeps waiting until the text arrives. An answered task goes first in the queue, and
  until an agent takes it up the answer can be set right or taken back ([R6.7.4](#R6.7.4),
  [S4.4.18](S4-research-from-the-app.md#S4.4.18)).

<!-- zdroj: research:src/commands/intake.ts:164-205 (--answers) · src/core/taskfiles.ts fileRefused · src/commands/tasks.ts:969 answers · src/core/live.ts PUT /media X-Strom-Task -->

<a id="R6.7.2"></a>
### R6.7.2 When a task returns by itself, and parking

- A task returns by itself when the images of the book it waits for or names are saved into the research, or when
  the archive gets a decision ([R6.3.1](#R6.3.1)).
- A parked task is neither in the list nor in the queue. With the date `--until` it returns by itself and is open
  already on that day. Without a date it waits until someone wakes it. Parking requires a reason.
- **Controls:** terminal: `strom task park T… --reason "<why>" --until YYYY-MM-DD`, back `strom task wake T…`.
  App: the section **Queue**, **Park** (a link to the terminal, without a date); from app 3.35.0 with research 1.40.0
  **Park**, **Drop** and **Resume** directly, without the terminal, also from a device
  ([S4.2](S4-research-from-the-app.md#S4.2)). Without a reason the research writes one itself, in the research's
  language. A task parked because of a decision on an archive is brought back only by that decision on the computer.
- **Since:** research 1.0.0. The return after images from 1.15.0, after an archive's decision from 1.14.0.
- **From research 1.26.0:**
  - images return only a task that waits for images of exactly that book. A task waiting for a person to check a
    site they never return. A letter, a request to the family or a site is returned only by the book the task waits
    for, not by a book it only works in;
  - from research 1.27.0 a task waiting for a site (`--kind web`) is also returned by the one book it works in: the
    images saved there are what it waited for. A letter and a request to the family still only by the book they
    wait for;
  - from research 1.35.0 a task waiting for a site is returned, instead of by the one book it works in, by the book
    it waits under ([R6.8.4](#R6.8.4)). A task that waits without a book is returned only by the book it names;
  - tasks that images returned wrongly before are put back to waiting by the fix `strom fixes show|run|undo
    woken-waits`: the task waits as before, including the sending. A task worked on in the meantime stays. Only a
    person runs the fix in the terminal; it is not in a Strom archive. Until it has run, `strom check` points such
    tasks out.
- **From research 1.49.0:** what does not work just now strom parks by itself and brings back by itself; no date is given
  ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:d45b142a src/core/putoff.ts -->
<!-- zdroj: research:src/commands/media.ts:135-170 wakeWaiting (1.26.0: awaits jen ta kniha, check nikdy, letter/family/web jen waitingOn; 1.27.0: web i singleBook) · src/commands/fixes.ts:835 woken-waits (commit 740e1893) · src/core/archivewait.ts:188 wakeForArchive · src/commands/tasks.ts:880-895 task park · src/core/queue.ts:112 effectiveState · app:src/ui/research-ui.ts:3473-3500 -->

<a id="R6.7.3"></a>
### R6.7.3 Return to the agent

A task that waits for images of an archive reached only through a browser is returned to the agent by a person once
the obstacle of the browser is gone (for example downloads were allowed or the extension connected). Nothing is
written as the person's answer, and the task goes first in the queue.

- **Which tasks it concerns:** only waits for images the agent manages by itself:
  - the agent's browser held back the downloads from the archive's website (the profile the agent works in lacks the
    permission to download several files);
  - saving through the agent's browser stopped because the agent's session ended mid-way;
  - images to be saved by hand from a book the agent's browser may go to: an archive reached only through a browser
    with the permission **through the browser** ([R9.2](R9-archives.md#R9.2)), or a connector whose images come
    through the browser;
  - a page in an archive viewer `strom media save` does not know (today ARON of the Moravian Land Archive,
    `www.mza.cz/aron/…`), only with the permission **through the browser**: the agent only reads the images from the
    screen, none is saved;
  - from research 1.39.0 a task that waits for the agent's browser because none was connected (`--browser none`,
    [R6.2.3](#R6.2.3)); the reason "the agent's browser — it goes on once connected". A task that waits for the
    choice of a browser returns only by a person's answer;
  - from research 1.39.0 a website to look at, a check of a site (`--check`) and a wait **other** at an archive the
    agent's browser may go to (the permission **through the browser**), written earlier too: what a person would do
    there, the agent's browser does (saves or reads the images, finds the volume and its link). A wait **other** only
    by the address it gives itself, not by the archive of its book. A check of a site returned writes no answer of the
    person;
  - from research 1.39.0 a wait **other** at a book with files of another scan set aside: the agent decides them
    itself ([R9.5.1](R9-archives.md#R9.5.1)).
- **Never:** a letter, a request to the family, an archive's permission, a request sent, a proposal of a transcript,
  an archive by hand only, images or pages the agent's browser may not go to (a login, an archive without the
  permission **through the browser**, a path strom's list keeps every automated tool off), and nothing in a research
  that serves as an archive. A check of a site belonged here until research 1.38.0.
- **Why it waits now:** for such a task the research says the reason of the current wait, not a text written
  earlier: downloads held back (with the archive's website), saving stopped, the agent's browser reaches the archive
  now, the Claude in Chrome extension is connected in no browser, from research 1.39.0 "the agent's browser reaches … now —
  it looks there itself" (a website, a check of a site, other) and "files of B… set aside (n) — the agent now decides
  itself which is the image", or strom does not watch the browser of the research's
  agent (an agent other than Claude Code, Codex without strom's hook confirmed or without its browser plugin's skill; [R9.4.3](R9-archives.md#R9.4.3)). A task returned before that waits again ends with "tried again 18:40, held
  back again" (or "waits again"); a time older than today comes with its day. The research also says the number of
  images the task still misses, when it knows it.
- **What returning does:**
  - the task is open again and goes first in the queue, as the choice **Do next** ([R2.2](R2-lines-and-queue.md#R2.2));
    several returned at once go among themselves in the queue's order. The task's earlier sessions do not count
    against it in the queue (only the sessions since the return count), and it does not wait behind the work that
    can be done now because of images a person would download;
  - the task gets the note "returned to the agent from What waits; it waited on: …" (from the app "… from What waits
    in the Strom app; …"), so the agent knows what was missing. No answer of the person is written;
  - what the agent's browser was to save for the task and never did is dropped; the next session saves it anew;
  - nothing starts and nothing is paid: a running research (`strom run`) takes the task, otherwise it waits first in
    the queue for the next start;
  - from research 1.39.0 a task whose saving through the agent's browser stopped by the end of the session is
    returned by the research itself, without a person: at the start of the agent's next session (`strom session
    start`, `strom run`), when nothing is held back and no open session holds the task. The task goes first in the
    queue with the note "back to the agent: the session that saved its images through the browser ended mid-way — the
    next one saves them", and counts toward the limit of 3 times in 24 hours.
- **Limits:**
  - one task at most 3 times in 24 hours. Then the research says from when it can go again; when the cause lasts,
    the task ends in **What waits** again and does not loop;
  - several tasks are returned all or none: one that cannot be returned stops the whole return and nothing is
    written;
  - only a person returns it: in the terminal (the menu **What waits**) or in the Strom app through the bridge. The
    research refuses the command to an agent and to a strom inside an agent's session ([R6.6](#R6.6));
  - a task whose wait changed in the meantime is not returned from the app (the research refuses and writes
    nothing).
- **Controls:** terminal: **What waits** → the item: the line **now: …** and the last choice **Return to the agent
  (N images)** (without a known number **Return to the agent**); after returning "✓ Returned to the agent, first in
  the queue: a running research takes it, else the next run." After the limit, in place of the choice "Returned to
  the agent 3 times within a day — again from …". In an archive's group with at least two such tasks **Return all to
  the agent (N tasks, M images)**. Command: `strom task wake T… [T…] --retry`. App: **Retry with the agent**
  ([S4.4.14](S4-research-from-the-app.md#S4.4.14)).
- **Since:** research 1.37.0 (app 3.32.0)
- **From research 1.49.0:** downloads held back and a browser not connected are first tried several times by strom itself
  ([R6.7.5](#R6.7.5)); a person returns the task when they do not want to wait. When one of the tasks that wait for the
  same thing (the browser or the same archive) is returned, all of them return and the tries are counted from the start.

<!-- zdroj 1.49.0: research:26546d8e, e5c059de src/core/putaside.ts, src/commands/tasks.ts -->
<!-- zdroj: research:9d626062 src/core/retry.ts retryOf (held, stopped, screen jen se svolením permitted, ruční awaits jen bookBrowserArchive permitted nebo viaConnector; ne letter/family/check/permission, proposal, awaitsCheck, waitPhaseOf ≠ todo, actsAsArchive), RETRY_MAX 3, RETRY_WINDOW_MS 24 h, when (HH:MM dnes, jinak humanWhen) · src/commands/tasks.ts retryWake (task.retry-answer, task.retry-person: isAgent nebo STROM_SESSION bez STROM_FOR_APP, task.not-waiting, task.changed --expect, task.retry-not, task.retry-limit; vše nebo nic pod zámkem; stateChange open, queueAt {do: next, at} stejný čas, retried {at, by, givenIn app, times}, poznámka retry.note/retry.note.app, saves bez taken zahozené) · src/core/queue.ts rankTasks (tried jen sezení po retried.at; returned → ne lacksImages/blocked) · src/cli/menu-waiting.ts (ui.wait.d.retry, ui.wait.a.retry, ui.wait.retry.until, ui.wait.retry.done, skupina back.length ≥ 2 ui.wait.group.retry) · assets/lang/cs.json retry.* · assets/archives.json mza.cz screenOnly /aron/ · src/core/live.ts POST /waiting/<T…> a /group/<key> {"do":"retry"}, feature waiting.retry · strom help task wake · CHANGELOG.cs.md 1.37.0 · dirigent:spec/089 K1.1–K1.5, K1.2b, K2.1, K3.1 · 1.39.0: research:c696ed2e src/core/retry.ts retryOf (kind letter/family/permission → nic; web/check/other bez awaits u bookBrowserArchive permitted → retry.web, jinak stav prohlížeče; other jen ownUrlOf; aside → retry.aside), resumeStoppedSaves (stopped bez held, heldTasks, retryLimit; open, queueAt next, retried, retry.note.resumed; neuložené SaveRecord zahozeny) · src/commands/session.ts resumeStopped (session start, strom run) · src/core/browserhelp.ts bookBrowserArchive (cesta z knownDisallow) · src/commands/tasks.ts retryWake (task.retry-not: „a letter, the family, an archive's permission, a request sent, a site or images its browser may not go to“), help task wake --retry · assets/lang/cs.json retry.web, retry.aside, retry.note.resumed · commits 165dd211, 9cdc7b7e · CHANGELOG.cs.md 1.39.0 (Zpět agentovi i víc z „Co čeká“) · dirigent:spec/089 K1.6–K1.9 -->

<a id="R6.7.4"></a>
### R6.7.4 The answer first in the queue, set right or taken back: `strom task answer`

A person's answer waits for the agent's next session at the task. Until then the person can set it right or take it
back.

- **First in the queue:** `strom task wake T… --answer "…" --first` puts the answered task at the start of the queue
  like a person's "do next" (behind the tasks put forward earlier). An answer from the app always goes this way.
- **Answered:** `strom task show` writes "answered", `strom task list` marks the task.
- **Setting right:** `strom task answer T… --edit "<text>"` writes the answer anew (at most 4000 characters); the task
  keeps its place in the queue.
- **Taking back:** `--undo` returns the task to waiting as it waited before the answer (what it waited for, the request
  sent and its day); the place at the front of the queue the answer gave goes.
- **Limits:**
  - once a session takes the task up (even if it then returns it), the research refuses both setting right and taking
    back;
  - an answer from the time when the research did not keep the waiting, and the choice of the agent's browser, can
    only be set right, not taken back;
  - `--expect <at>`: only when the answer is still the one given then; otherwise refused;
  - only a person: their terminal or the bridge of the Strom app, never an agent.
- **Controls:** terminal: `strom task answer T… --edit "…"`, `strom task answer T… --undo`; app: **Queue** › **Edit
  answer**, **Take back** ([S4.4.18](S4-research-from-the-app.md#S4.4.18)).
- **Since:** research 1.44.0
- **From research 1.45.0:** the Strom app and the phone load the answer's whole wording before editing, not only
  the beginning shown in the queue ([S4.4.18](S4-research-from-the-app.md#S4.4.18)).

<!-- zdroj 1.45.0: research:1df9c09a GET tasks/<T…>/answer, feature waiting.answer.whole, c6ca1109 i brána zařízení · CHANGELOG.cs.md 1.45.0 „Celá odpověď“ -->
<!-- zdroj: strom help task answer, strom help task wake (--first) · research 1.44.0 CHANGELOG.cs.md „Odpovědi z aplikace Strom“ (research:4bb83f65) · dirigent:spec/185 -->

<a id="R6.7.5"></a>
### R6.7.5 What does not work just now is tried again by itself

When something that may mend by itself stands in the way of a task, strom parks the task and tries it again later by
itself. It asks a person only when the last try has failed too.

| What does not work just now | When the task is parked | What brings it back sooner | The question after the last try |
|---|---|---|---|
| images were not saved through the agent's browser | at once when the browser held the files back; when the saving did not start at all, the task first goes again at once and is parked only the second time | saving the images by hand | allow downloads, or save the images by hand |
| no browser of the agent is connected | after `strom task wait T… --browser none` | the agent's browser opens a page in this research | connect the browser |
| an archive or a catalogue does not answer | after two sessions that wrote nothing, or when the agent writes it at the task | the archive answers again | how to go on with the archive |

- **Enforced by the code:**
  - it is tried again after 1 hour, then after 6 and then after 24 hours; each time is counted from the try before. The
    question therefore comes after the fourth try at the earliest, and after more than a day. The times are changed by the
    setting `browser.again`, which holds for all three rows of the table;
  - one task tries for all: a browser not connected has one clock for the whole research, an archive one for all its
    tasks. When it works for one, all of them return at once;
  - there is then only one question too. With the browser the other tasks stay parked and one of them goes on trying, once
    a day unless set otherwise;
  - a single image saved, or a session that wrote something, starts the count anew.
- **What strom asks about at once:** signing in, a check whether a person is at the computer, paid access, a refusal, the
  archive's consent, a letter, and the choice among several connected browsers. Waiting does not mend these.
- **By hand meanwhile:** images not saved can be saved sooner. `strom task show` gives the page and the folder, the app has
  **Save by hand** beside the time of the next try. Once they are saved, the task is back in the queue.
- **Limits:** a parked task is neither in the queue nor in **What waits**. The reason and the time of the next try stand at
  it in the terminal and in the app. When the time passes and the research is not running, it is tried with the next run.
- **Controls:** terminal: `strom config set browser.again "1h 6h 24h"` (1 to 10 times, each from 5 minutes to 30 days),
  `auto` brings back the default; `strom task show T…`; `strom task park T… --down <address> --reason "<why>"` (the archive
  does not answer, written by the agent). App: **Save by hand** at a parked task in the queue, in a branch and at a
  material ([S4.2](S4-research-from-the-app.md#S4.2)).
- **Since:** research 1.49.0; **Save by hand** app 3.44.0

<!-- zdroj: research:43ad920c, c1e80a1b, b3ee2b79, d45b142a, 26546d8e, e5c059de, 2c16c1b1 src/core/putoff.ts, src/core/putaside.ts, src/core/saveagain.ts, src/core/config.ts DEFAULT_SAVE_AGAIN, parseSaveAgain · src/commands/tasks.ts park --down · cs.json browser.later*, browser.none.later, archive.silent.later · app:ee3dfac70, 5c16e678a, 79e621d18 strings.ts live.laterByHand, laterAt, laterNextRun -->

<a id="R6.8"></a>
## R6.8 Books with the most tasks

The research counts which books most of its tasks need. One download of a book by hand then serves all its tasks at
once. It is an offer, not an item that waits: it does not count into **Waiting: N**, and without a download the agent
goes on reading the book online.

- **Enforced by the code:**
  - the tasks counted are open (also in progress), parked and waiting. The book of a task is a book (B…) the task
    names in where it works, a book whose images it waits for, and at a waiting task the book the agent gave it
    (`--book`, [R6.8.4](#R6.8.4)). A task that names no book is not counted, and no book is guessed for it: the
    counts are a lower bound, not an estimate;
  - a book merged into another counts as that other one, a book retracted as none;
  - the order: the most tasks, on a tie the most waiting, then the book's number;
  - at a book: the archive, the years, the access, how many tasks need it (of these waiting and parked), images in
    total, on disk and missing (in total and missing only where the catalog knows the number of images), the images
    needed that are not on disk yet (the numbers its waiting tasks wait for), the folder in the shared folder and the
    book's address;
  - a book is **offered** for download when at least `books.minTasks` tasks need it (default 5, [R6.8.3](#R6.8.3)),
    the access is free or with a sign-in (`online-free`, `online-login`), it is not whole on disk and there is
    something to offer: the whole book where the archive's terms allow it, otherwise the images needed that are not
    on disk yet ([R6.8.1](#R6.8.1)). A book from which the terms allow downloading nothing is never offered;
  - a Strom archive offers no books ([R7.8](R7-when-the-agent-works.md#R7.8)).
- **The agent at a task:** at the start of a task the agent learns which other tasks need the same book, so as to do
  them together: in the brief at the book and in `strom task show` the line "the same book is needed by N more tasks:
  …". Open ones first, then waiting and parked, at most 10 task numbers, the rest as a count.
- **Controls:** terminal:
  - `strom task books`: the books offered; `--min <n>` another threshold only for this listing (1–999), `--all` every
    book some task needs, `--json`;
  - `strom task list --book B…`: the tasks of one book, open ones first, then parked and waiting; with `--state` only
    the tasks in that state;
  - the menu **What waits**: the key **b** "books with the most tasks N"; when nothing waits, the books show under
    **Nothing waits.** The screen shows at most 9 books, the others `strom task books`.

  App: Awaiting action, groups by book and **Faster by downloading**
  ([S4.4.4](S4-research-from-the-app.md#S4.4.4), [S4.4.5](S4-research-from-the-app.md#S4.4.5)).
- **Why:** images belong to a book, not to a task: one folder and one download serve all the tasks of the book.
- **Since:** research 1.35.0

<!-- zdroj: research:c533bc0e, 198eed31, b1749433 src/core/books.ts needsBooks (open, doing, parked, waiting; ne proposal ani shorterNote), liveBook (mergedInto, retracted), booksOfTask (where B…, awaits.recordset), bookRows (registered, missing jen s images, need = awaits.images bez registrovaných, řazení tasks ↓, waiting ↓, id), offerable (minTasks, DOWNLOADABLE online-free/online-login, missing !== 0, whole nebo range/selected s needCount), tasksOfBook (open, parked, waiting), sameBookLine (SAME_BOOK_IDS_MAX 10) · src/brief/brief.ts sameBookLine u knihy (ne u odhadnutého místa) · src/commands/tasks.ts task books (--min 1–999, --all, --json), task list --book (task.book), taskDetail řádek book · src/cli/menu-waiting.ts booksHere (actsAsArchive → žádné), showBooks (BOOKS_SHOWN 9), ui.wait.c.books · src/cli/menu.ts (Nic nečeká → showBooks) · assets/lang/cs.json ui.wait.c.books, ui.books.* · CHANGELOG.cs.md 1.35.0 „Knihy s nejvíc úkoly“ · dirigent:spec/105-co-nejvic-pomuze K1.1–K1.3 -->

<a id="R6.8.1"></a>
### R6.8.1 What can be downloaded from a book: the archive's terms

What the research offers from a book is set by the archive's terms. The list of archives the tree keeps states at an
archive what a person may download from a book by hand, with a word-for-word quotation of the terms, their page or a
written answer of the archive.

- **Enforced by the code:**

  | The archive's terms | What is offered |
  |---|---|
  | the archive offers the whole book (a button, a ZIP) or its terms allow downloading it | the whole book |
  | only selected images, never the whole book or a substantial part of it | only the images needed that are not on disk |
  | nothing | nothing, the book is not offered |
  | the list does not know the archive | the images needed that are not on disk |

  - the book's address decides, otherwise the address of its archive;
  - only tasks that wait for images know which images are needed. A book without a waiting task is therefore not
    offered, except at archives that allow the whole book.
- **Examples from the list:** the whole book: eBadatelna SOA Praha (registered users may download) and other
  archives whose terms allow it; only selected images: DigiArchiv SOA Třeboň (a written answer of the
  archive); nothing: FamilySearch, Archion. Moravský zemský archiv has no entry in
  the list (the word-for-word quotation is missing): the images needed are offered
  ([R9.10.1](R9-archives.md#R9.10.1)).
- **Limits:** the archive's terms come before the offer. The app and the terminal offer the whole book only when the
  terms say so.
- **From research 1.40.0** a book also says how to get it by hand (the field `get`): **the whole book at once**, at an
  archive that gives it so, "as one ZIP file after logging in to the archive" (eBadatelna SOA Praha), otherwise
  **image by image**. The whole book at once is given by the archive only to an account it approved; whether the
  person has one is said by their switch ([R6.8.5](#R6.8.5)). Without it: "to download: image by image — the whole
  book at once not available with this account (strom task books whole {archive} yes, once it is)". The item in
  **What waits** of a task that waits for a book's images speaks the same way: "Download the whole book … at once as
  one ZIP file, after logging in to the archive into the folder … of the inbox — it holds the images … the task
  needs.", or "Save image by image (a book at once cannot be downloaded from this archive now): …".
- **Controls:** terminal: `strom task books --json` (the field `download`: `whole`, `range`, `selected`, `none`, and
  the quotation `downloadTerms`; from research 1.40.0 `get`: `whole` or `images`). App: "Whole book can be
  downloaded", "Images … can be downloaded", "Selected images … can be downloaded"
  ([S4.4.4](S4-research-from-the-app.md#S4.4.4)).
- **Since:** research 1.35.0; how to get the book research 1.40.0

<!-- zdroj: research:fd3172b6 assets/archives.json (ebadatelna.soapraha.cz wholeBook zip, login) · src/core/books.ts get (whole | images podle přepínače) · src/core/wholestate.ts · assets/lang/cs.json ui.books.get.*, wait.get.whole*, wait.get.images · strom help task books (97f24e5a) -->
<!-- zdroj: research:b1749433 assets/archives.json wholeBook {how offered|allowed|selected|never, says, from terms|termsPage|reply} (ebadatelna.soapraha.cz offered termsPage; digi.ceskearchivy.cz, www.ceskearchivy.cz selected reply; aron./imgx.vychodoceskearchivy.cz, vychodoceskearchivy.cz, www.landesarchiv-nrw.de, apertus.rlp.de allowed terms; agad.gov.pl, agadd*.home.net.pl allowed reply; familysearch.org, www.archion.de never; mza.cz bez wholeBook) · src/core/terms.ts wholeBookFor · src/core/books.ts downloadOf (b.url, jinak repo.url; bez údaje range), offerable · karta prace/1116-vyzkum-105-knihy-a (V4: čísla snímků znají jen čekající úkoly), -b (MZA bez citace, range) · spec 105 rozhodnutí U1 -->

<a id="R6.8.2"></a>
### R6.8.2 Images saved to the book's folder

Images a person saves into a book's folder in the shared folder are taken in by strom by itself, even when no task
waits for the book. They belong to the book, and all its tasks then read them from disk.

- **Enforced by the code:**
  - the folder is the same as when waiting for images, `inbox/<B… book title>` ([R9.6](R9-archives.md#R9.6)). It is
    created by the link **Open folder** in the app, without a terminal; the bridge watches only folders that already
    exist;
  - taking in: at once while the bridge to the Strom app runs (a file only after 3 s without a change); otherwise at
    the start of the next session; or by the command `strom media add --inbox --waiting`. The folders of waiting
    tasks first, then the folders of books;
  - the number of an image is taken **only from the file name** (`40.jpg`), never from the order. A file without a
    number stays lying in the folder, and the listing says how many stayed; the others are taken in. When no file
    has a number, nothing is taken in and the research says how to name the files;
  - JPEG 2000 files (`.jp2`) from the portal of Moravský zemský archiv have the image × 10 in their name: strom
    counts them back. A number that is not a multiple of 10 is not an image number, and the file stays lying;
  - a book that is whole on disk disappears from the offer. Files that lie in the folder and have not been taken in
    yet the app shows as "N files to be taken in";
  - a copy made by the file manager ("33 2.jpg", "33 kopie.jpg") is image 33, and a file that is the same scan as an
    image under another number is put aside as `<file>.same-as-M…` and reported, never silently deleted; the same as
    in the folder of a waiting task ([R9.6](R9-archives.md#R9.6)).
  - **from research 1.40.0** a ZIP file of the whole book, saved into the folder of a book or of a waiting task, is
    first unpacked into the same folder, and its images are then taken by the numbers in their names like the others
    (a name whose number strom does not know stays lying and is reported). It is unpacked only safely, otherwise not
    at all: a name outside the folder, more than 20,000 files, an image over 512 MB or all of them over 32 GB, a file
    compressed far more than a scan can be (a ZIP bomb), two same names, a file of the same name already in the
    folder, too little space on the disk or a ZIP strom cannot read (ZIP64, damaged) leave the whole ZIP lying, and
    strom says why. Of what is unpacked only the images are kept (the ZIP's folders flattened, the rest left out),
    nothing is overwritten; the ZIP then goes to the system's trash (otherwise into the hidden folder
    `.strom-unpacked/` beside it), never deleted for good. A ZIP still being written waits.
- **Limits:** the folders of waiting tasks follow [R9.6](R9-archives.md#R9.6) (there files named otherwise are also
  numbered by their order).
- **Controls:** terminal: `strom media add --inbox --waiting`, the folder in `strom task books`. App: **Open folder**
  at the book ([S4.4.4](S4-research-from-the-app.md#S4.4.4)).
- **Since:** research 1.35.0; the ZIP of the whole book research 1.40.0

<!-- zdroj: research:fd3172b6 src/core/inboxzip.ts (ZIP_IN_MAX_FILES 20 000, ZIP_IN_MAX_FILE 512 MB, ZIP_IN_MAX_TOTAL 32 GB, ZIP_IN_MAX_RATIO 50, ZIP_IN_SPARE, UNPACKED_DIR .strom-unpacked, ZIP_REFUSED, moveToTrash, unsettled) · src/commands/media.ts unpackZips (složky čekajících úkolů i knih), zipLines · src/core/inboxwatch.ts -->
<!-- zdroj: research:b1749433 src/core/inboxwait.ts bookFolders (knihy, které úkoly potřebují, bez čekající složky; nic se nevytváří), imageFileTimesOf (assets/archives.json mza.cz imageFileTimes 10) · edfd2b88 numberBookFiles (jen čísla ze jmen, .jp2 ÷ times, nenásobek → bez čísla, left; žádné číslo → inbox.unnamed), src/commands/media.ts (po čekajících složky knih, book: true, „N file(s) left lying“), src/core/live.ts (live.log) · src/core/inboxwatch.ts (most hlídá i složky knih) · src/commands/links.ts book?tree=&id=&do=folder (mkdir, openForUser, bez terminálu) · src/core/live.ts booksStatus pending · CHANGELOG.cs.md 1.35.0 „Snímky uložené do složky knihy“ · karta prace/1116-vyzkum-105-knihy-c · research:dddeb8a6 numberBookFiles stem = copyless(f), takeFiles same-as (i u knih: asideLine(b, …)) · 18fd10ec -->

<a id="R6.8.3"></a>
### R6.8.3 The books' settings

From how many tasks a book is offered, and whether the queue goes on in the same book, each research has its own.

- **Enforced by the code:**
  - `books.minTasks`: from how many tasks a book is offered ([R6.8](#R6.8)). A whole number from 1 to 999, default 5;
  - `queue.sameBook`: `no` (default: the agent only gets a sentence about the other tasks of the book) or `yes` (after
    a session in a book with images on disk the queue takes the next task of the same book first,
    [R2.2.4](R2-lines-and-queue.md#R2.2.4));
  - a change in the terminal shows in the app and the other way round (the app writes through the bridge with the same
    commands).
- **Controls:** terminal: `strom config set books.minTasks <1–999> --for-tree`,
  `strom config set queue.sameBook yes|no --for-tree`, the default value `strom config unset … --for-tree`; the menu
  **Settings › Archives › Books with the most tasks** (**A book offered to download by hand from N tasks**, **The next
  session in the same book**). App: **Research for this tree › Books** ([S4.4.6](S4-research-from-the-app.md#S4.4.6)).
- **Since:** research 1.35.0

<!-- zdroj: research:b1749433 src/core/config.ts BOOKS_MIN_TASKS 5, BOOKS_MIN_TASKS_MAX 999, SETTINGS books.minTasks, queue.sameBook (tree, no|yes), validace „whole number from 1 to 999“ · src/cli/menu-settings.ts booksSettings (1 ui.books.min, 2 ui.books.same), položka Archivy ui.archives.books (poslední) · src/core/live.ts POST /books (config set/unset --for-tree), booksSettings · assets/lang/cs.json ui.books.settings.title, ui.books.min, ui.books.same · CHANGELOG.cs.md 1.35.0 „Knihy v aplikaci Strom a jejich nastavení“ -->

<a id="R6.8.4"></a>
### R6.8.4 Which book a task waits under

A waiting task belongs under the book that has to be searched, not under the book in which the agent found the trail
(a note in a register of births that leads to the marriages of another parish). The Strom app shows it under that
book in the groups by book ([S4.4.4](S4-research-from-the-app.md#S4.4.4)), and images for a task waiting for a site
are saved into that book's folder.

- **Enforced by the code:** the book of a waiting task, in this order:
  1. the task waits for images with numbers (`--images`): the book of those images;
  2. the book the agent gave the task (`strom task wait|edit --book B…`);
  3. the only book whose number (B…) stands in the text of what the task waits for and that is not among the books
     the task works in. With more numbers: the next points hold;
  4. the task waits for a site or for a check of a site (`--kind web`, `--check`), works in one book and besides it
     names in free text a place or a book that is still to be found: **no book** (in the app under **No book**).
     Record numbers (B…, R…) do not count as free text;
  5. otherwise the only book the task works in; none or more: no book.
- **What it governs:**
  - the book of the item in the Strom app and the counts of books ([R6.8](#R6.8); the book from `--book` is counted
    besides the book the task works in);
  - a task waiting for a site: its folder in the shared folder (in **What waits** **Open the folder**, in the app the
    block **Deliver**, [S4.4.7](S4-research-from-the-app.md#S4.4.7)) and the task's return after images are saved
    into it ([R6.7.2](#R6.7.2)). A task without a book has no folder, and the folder of the book in which the trail
    was found is not offered to it.
- **Limits:**
  - only for waiting tasks. The queue, open and parked tasks stay at the book the task works in;
  - nothing is rewritten: points 3–5 are worked out when reading, the text of the wait and people's answers do not
    change;
  - `--book` only at a waiting task and only with a live book (an unknown or retracted one is an error). With
    `--images` only the same book as for the images, another is an error. A new setting of the wait clears `--book`
    ([R6.2](#R6.2)). An older strom leaves the field be.
- **The agent at a task:** `strom task show` shows the line `book B… — the book to be searched`. When a task waiting
  for a site or for a check of a site has no book, the output of `strom task wait` tells the agent how to give it one
  once it is created (`strom recordset add`, then `strom task edit T… --book B…`).
- **Method only:** the agent's guide: the book to be searched, not the one in which the trail was found: `--book B…`.
- **Why:** better no book than someone else's.
- **Controls:** terminal: `strom task wait T… --kind web --book B… --on "<what>"`, `strom task edit T… --book B…`,
  `strom task show T…`. App: **Awaiting action**, groups by book
  ([S4.4.4](S4-research-from-the-app.md#S4.4.4)).
- **Since:** research 1.35.0

<!-- zdroj: research:8d19d4f6 src/core/books.ts waitTarget (jen waiting bez awaits: wait.book → jediné živé B… ve waitingOn mimo where (BOOK_ID_IN) → null pro web/check s jednou knihou ve where a volným textem (RECORD_ID) → undefined), bookOfTask (awaits → waitTarget → jediná kniha where), booksOfTask (+ wait.book u waiting) · src/core/inboxwait.ts webWaitBook, inboxWaitOf (web) · src/commands/media.ts wakeWaiting (web: named || webWaitBook) · src/core/waiting.ts:441 book · src/core/live.ts:2180 · src/commands/tasks.ts waitOptions --book (requireRecord recordset, liveBook → chyba vzatá zpět, s --images jen táž kniha), task edit (jen waiting, task.not-waiting), taskDetail řádek book, task wait řádek pro web/check bez knihy · src/core/model.ts wait.book · assets/method/core.md (locate, request) „The book to search, not the one the trail was found in: `--book B…`.“ · CHANGELOG.cs.md 1.35.0 „Čekající úkol pod knihou, kterou je třeba prohledat“ · dirigent:prace/1117-vyzkum-kniha-cile (Návrh A–F, „lepší žádná kniha než cizí“), 1117-research-kniha-cile -->

<a id="R6.8.5"></a>
### R6.8.5 Whole book to download: the person's switch and fixing the tasks

An archive whose terms offer or allow the whole book at once (one ZIP after logging in) gives it only to an account it
approved. Whether the person has one is said by their switch for the archive: it applies to all books of the archive
on this computer.

- **Enforced by the code:**
  - `strom task books whole <archive> yes|no|default`: `no` (not to download) – the archive's books image by image;
    `yes` (it is) – the whole book at once again; `default` – by the archive's terms (it is). Without a value it
    prints what is set. The archive is a book (`B…`), a research's archive (`R…`), its address or host. An archive
    whose terms do not offer the whole book has nothing to set;
  - the switch belongs to the person only (their terminal, the tree's menu, the Strom app), never to the agent: the
    agent only reads it and says how to set it. It is kept in the user's settings folder beside the archives'
    permissions, where the agent writes nothing;
  - **fixing the tasks** after switching, `strom task books fix <archive>`: the waiting tasks of the archive's books
    whose words say the opposite way of downloading from what the person has now. The book is to download: a task
    that waits for images by their numbers gets the way of the whole book first (the book's ZIP holds them; it keeps
    waiting for the same images). The book is not to download: a task whose words say the whole book (ZIP) gets the
    way image by image first. A task that waits for pages of a book without image numbers stays as it is, and this
    is said (strom does not know which images those are);
  - without `--apply` the fix is only shown (free, nothing is written), with a stamp; `--apply` writes it in one
    operation, with `--expect <stamp>` only when nothing has changed since the preview. `--undo` gives each fixed
    task back its own words, if nobody has changed them in the meantime. `--task` limits the fix to chosen tasks.
    Only a person may write and undo it;
  - nothing else in a task changes: what it waits for, its book or its folder.
- **Controls:** terminal: `strom task books whole ebadatelna.soapraha.cz no`, `strom task books fix
  ebadatelna.soapraha.cz`, `--apply`, `--undo`. App: **Research for this tree… › Books › Whole book to
  download** ([S4.4.6](S4-research-from-the-app.md#S4.4.6)).
- **Since:** research 1.40.0

<!-- zdroj: research:fd3172b6 src/core/wholebook.ts (záhlaví: K6.1–K6.4, wholeOfArg B…/R…/adresa/host, WHOLE_WORDS), src/core/wholestate.ts setWhole (core/terms.ts ArchiveRecord.wholeBook, složka nastavení uživatele), src/commands/tasks.ts strom task books whole (yes|no|default, jen člověk) a fix (--apply, --undo, --task, --expect, --dry-run) · src/core/live.ts POST /books/whole, POST /books/fix · strom help task books whole, task books fix (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Celá kniha archivu“ · dirigent:spec/105 U7 -->

<a id="R6.9"></a>
## R6.9 Checking how waits are written: `strom task audit`

A task waiting for images that a person saves by hand comes back to the queue by itself only when its wait is written
the way strom needs it: images of one book of the research by number (`--images B…:<numbers>`), or by book
(`--kind web --book B…`). One book per task; the book is in the research (B…) and has a folder in the shared
folder. `strom task audit` finds waiting tasks written otherwise and gives a fix for each.

- **Enforced by the code:**
  - checked are waiting tasks that are not retracted, do not wait for a check or a permission and do not wait for a
    letter, the family or something else;
  - findings:

    | Code | What is wrong |
    |---|---|
    | `images-as-text` | a book's images are only in words, without the book and numbers; also a wait by book whose text names exact image numbers of that book |
    | `several-books` | one wait wants images of two or more books |
    | `book-unknown` | a book the research does not have (B…) |
    | `folder-missing` | the task lacks its folder in the shared folder; only when the wait does not change otherwise |

  - an estimate (“≈ img. 160”, “about”, “approx.”) is not an image number. Words for images are recognised in Czech,
    German, English and Polish;
  - each finding has the fix strom proposes: whole (`whole`), partial (`part`) or none (`none`, the agent writes the
    fix), and the exact commands ([R6.9.1](#R6.9.1));
  - reads only, free, no network. A task whose wait a person left as it is is not listed ([R6.9.1](#R6.9.1)).
- **The agent at a task:** the agent is told the finding when it writes the wait, and strom does not write such a
  wait ([R6.9.2](#R6.9.2)).
- **Controls:** terminal:
  - `strom task audit`: all waiting tasks with a finding; at the end a checklist for waits (`each wait: …`). Without
    a finding “every waiting task's wait is as strom needs it”;
  - `strom task audit T…`: one task; `--all` also the tasks a person left as they are; `--json`.

  App: the mark and the fix in **Awaiting action** ([S4.4.8](S4-research-from-the-app.md#S4.4.8)).
- **Since:** research 1.35.0

<!-- zdroj: research:61c95c53, 1fe47bf3, 15312d00, 6775c199 src/core/taskaudit.ts audited (waiting, ne retracted, awaitsCheck, awaitsPermission, ne letter/family/other), findingsOf (images-as-text, several-books, book-unknown, folder-missing jen se sdílenou schránkou a bez jiného přepisu), fixOf (can whole/part/none), odhad ≈/asi/cca není číslo, slova snímků cs/de/en/pl, WAIT_CHECKLIST · src/commands/tasks.ts task audit (--all, --json, „every waiting task's wait is as strom needs it“, each wait: checklist) · strom help task audit („Reads only, free, no network.“) · CHANGELOG.cs.md 1.35.0 · app:docs/ZADANI_VYZKUM_kontrola-ukolu.md „Odpověď výzkumu (U2)“ · dirigent:spec/109 K1.3 -->

<a id="R6.9.1"></a>
### R6.9.1 The fix in one step and the way back

The fix is written in one operation and can be taken back as long as nothing of it has changed. What a person wants
to leave as it is can be left.

- **Enforced by the code:**
  - `--fix` (operation `task.audit-fix`, one commit): the task waits for images of one book, by number, otherwise by
    book. Each further book gets its own task with the same what, why and done when, split off from the original. The
    wait's text is divided so that no word is lost: the heading of a list goes with each task, the conclusion and the
    parts without a book stay with the original, a book's item stays whole;
  - a book the research does not have stays a wait in words in its own task: first the book
    (`strom recordset add`), then `--images`. When all books are unknown, strom changes nothing and the agent writes
    the fix;
  - the fix creates the folders and takes the images that already lie in them: a task that has all its images comes
    back to the queue;
  - `--expect <stamp>`: writes only a task that is the same as when the fix was proposed, otherwise refuses
    (`audit.changed`). A task that no longer waits, or a fix without a change, is refused (`audit.none`);
  - `--unfix` (operation `task.audit-unfix`) takes the fix back as long as none of its tasks has changed, otherwise
    `audit.changed`. The split-off tasks are retracted (never deleted), the original task waits exactly as before.
    Saved images stay registered;
  - `--keep` (operation `task.audit-keep`): a person leaves the wait as it is. Only a person; for the agent strom
    refuses `--keep` and `--unkeep` (`audit.person-only`). It holds as long as the wait does not change and new
    findings are among those the person left. Who gave it and where (terminal or app) is written. `--unkeep`
    (operation `task.audit-unkeep`) takes it back.
- **Task history:** `strom task show T…` shows the line “audit  kept as it is …” or “fixed by the audit … (T… split
  off) — undone by strom task audit T… --unfix”. From research 1.42.0 the time of the fix is the computer's local time.
- **App:** the bridge gives at a waiting item the finding (`audit`: kinds, fix, stamp), the preview of the fix
  (`GET <token>/waiting/<T…>/fix`) and the write (`POST <token>/waiting/<T…>` with `do: fix|unfix|keep|unkeep` and
  `expect`), feature `tasks.audit`. This holds in a Strom archive too
  ([S4.4.8](S4-research-from-the-app.md#S4.4.8), [S4.4.9](S4-research-from-the-app.md#S4.4.9)).
- **Controls:** terminal: `strom task audit T… --fix`, `--unfix`, `--keep`, `--unkeep`, `--expect <stamp>`,
  `--dry-run`. App: **Fix**, **Undo** in the notice, **Leave as is**.
- **Since:** research 1.35.0

<!-- zdroj: research:9c8ed4ae src/commands/tasks.ts task show localAt (fixed by the audit místním časem) -->
<!-- zdroj: research:61c95c53, 15312d00, 6775c199 src/core/taskaudit.ts fixOf (wait-images / wait-book, split, left book-unknown, jen neznámé → nic), applyAuditFix (atomicky, expect → audit.changed, bez změn audit.none, before, rozdělení textu, splitFrom, op task.audit-fix), takeWaiting, sealAuditFix, undoAuditFix (audit.changed, dropped + retracted, original přesně, snímky zůstanou, op task.audit-unfix), keepAudit (auditKept at, by, givenIn, kinds, wait; podmnožina druhů; op task.audit-keep / task.audit-unkeep) · src/commands/tasks.ts task audit (--fix, --unfix, --keep, --unkeep, --expect jen s fix/keep, audit.person-only, STROM_FOR_APP → by app), task show řádky audit · strom help task audit · app:docs/ZADANI_VYZKUM_kontrola-ukolu.md „Odpověď výzkumu (U2)“ (most, kódy 409/404/503/423/507, i v archivu) · dirigent:spec/109 K1.5 -->

<a id="R6.9.2"></a>
### R6.9.2 A wait is not written wrongly, and the agent learns of it

Strom does not write a wait with a finding and tells the agent what about the task is not yet as it should be.

- **Enforced by the code:**
  - `strom task wait` and `strom task edit` with `--on`, `--kind`, `--url` or `--book` refuse a wait with a finding
    (`task.wait-images`) and give the exact commands. A missing folder is not refused;
  - after `strom task wait` the agent gets the line “check the task's wait: …” with a checklist when the wait is not
    yet as it should be. `strom task park` whose reason names images of a book of the research tells the agent that
    images saved by hand are a wait, not a postponement, with the exact command;
  - `strom session close` says the same for the session's tasks (`--json`: `audit`); `strom session finish` does not;
  - `strom chat --task T…` at a task with a finding begins for the agent with the sentence “Its wait is not written
    the way strom needs it (…). Run `strom task audit T…`, suggest the fix to me and write it only once I agree to it
    here.”
- **Limits:** the agent writes the fix only after the person agrees in the conversation. Only a person may leave a
  wait as it is ([R6.9.1](#R6.9.1)).
- **Controls:** terminal: `strom task wait`, `strom task edit`, `strom task park`, `strom session close`,
  `strom chat --task T…`. App: **Discuss with the agent** at a finding ([S4.4.8](S4-research-from-the-app.md#S4.4.8)).
- **Since:** research 1.35.0

<!-- zdroj: research:61c95c53, 15312d00 src/core/taskaudit.ts refuseWait (task.wait-images, kromě folder-missing, waitCommands), WAIT_CHECKLIST · src/commands/tasks.ts checkWaitLine, parkedForImages · src/commands/session.ts:373 session close (check of each wait, --json audit) · assets/lang/cs.json ui.chat.task.audit.say, ui.chat.task.audit.images/books/unknown/folder.say · CHANGELOG.cs.md 1.35.0 · app:docs/ZADANI_VYZKUM_kontrola-ukolu.md „Odpověď výzkumu (U2)“ K1.1, K1.2, V11 · dirigent:spec/109 K1.1, K1.2 -->
