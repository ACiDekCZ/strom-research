<a id="R5"></a>
# R5 Conflicts

How a conflict arises in the research, who decides it, what the agent must not overwrite, and where a conflict is
shown and decided. Describes the research 1.25.2 and the Strom app 3.21.2.

<a id="R5.1"></a>
## R5.1 A conflict records that the sources disagree

When the records about one person differ (name, date, age), the agent does not silently pick one of them. It writes
a conflict: both claims with their sources and the question that needs deciding. The conflict stays open until
someone decides it with a reasoning ([R5.3](#R5.3)).

- **Limits:**
  - a conflict has at least 2 claims and concerns at least one person or another record;
  - the fact it concerns is written with a GEDCOM tag (BIRT, DEAT, NAME, SEX…). The app then shows the conflict at
    that fact;
  - a conflict also arises when two independent readings of the same cell differ (see
    [R3](R3-verification-and-citation.md));
  - what would decide the conflict is written as a task for the conflict;
  - an open conflict at a person with documented facts is reported by the tree check as a warning.
- **Controls:** terminal: `strom conflict add "<question>" --about P… --fact BIRT --claim "S…: …" --claim "S…: …"`,
  `strom conflict list [--about P…] [--all]`, `strom conflict show X…`, a task for the conflict
  `strom task add … --about X…`, the check `strom check`.
- **Since:** research 1.0.0

<!-- zdroj: research:assets/method/recording.md:69-85 · assets/method/core.md:38-41 „Nothing is deleted“ · assets/method/verify.md:11-12 · src/commands/analysis.ts:470-512 conflict add, :601 list, :626 show · src/core/check.ts:98 open-conflict -->

<a id="R5.1.1"></a>
### R5.1.1 Other parents mean two persons, not a conflict

Two records that give the same name other parents (another mother) describe **two persons**. This holds even in the
same house and with the same father's name. The difference is not explained by a scribe's error and is not decided
by a majority of records.

- **Limits:** “Is it the same woman?” is a hypothesis, not a conflict. It is one person with a conflict only when
  another record shows it. A made-up example: two baptisms of Marie Vlková in the same village, once with the mother
  Horáková, once with another mother. These are two Maries and a hypothesis whether they are one.
- **Controls:** terminal: `strom hypothesis add`.
- **Since:** research 1.0.0

<!-- zdroj: research:assets/method/core.md:15-22 „A namesake is not your person“ · assets/method/recording.md:74-76 -->

<a id="R5.2"></a>
## R5.2 An edit from the app to a fact a record documents

The research writes edits sent from the Strom app so that nothing it relies on disappears. Up to research 1.46.0 a
change to a fact that a record documented does not overwrite the fact, and a conflict arises between the value from
the app and the value of the research. In a newer research the edit holds at once, and a conflict arises only in the
cases listed (below).

- **Limits:** what happens to an edit from the app:
  1. a new fact or person: written as a **Lead** with the source “Edits in the Strom app (…)”;
  2. a change to a fact no record documents: the fact is corrected (with a reason);
  3. a refinement of a fact a record documents (a place where there was none, a day to a year, a more detailed
     place): added to the fact, without a conflict;
  4. any other change to a fact a record documents: up to research 1.46.0 a **conflict**, in a newer one the edit
     holds. The same for the name, the title before and after the name, and sex;
  5. a child placed with other parents than those the research has as the child's birth parents: always a “parents”
     conflict;
  6. a person removed in one copy of the app and edited elsewhere meanwhile (in another copy or in the research): a
     conflict whether the person stays in the tree;
  7. a fact, a tie or a person deleted in the app: the research retracts it, or asks whether to remove it
     ([S2.6](S2-edits-from-the-app.md#S2.6));
  8. a window of the app that has not loaded a newer value sends a different one: a conflict with both values, the
     newer one is not overwritten. The other edits of the window are written.
- A fact a record documents is a fact in the state **Proven** or **Probable** that cites a source other than a family
  tree, family memory or the author's own text.
- Until the decision, the app keeps the value from the app, and the research keeps its own in that place.
- The same edit sent again does not open a new conflict. An edit changed in another way only overwrites the app's side
  in the open conflict when it comes from the window that knows its value there; another window with another value
  opens a conflict of its own.
- **From a research newer than 1.46.0:** an edit from the app holds at once, also at a fact a record documents. The
  original fact is set aside with its source and can be brought back (`strom sync undo I…`).
  - **A question stays when:**
    - the research itself has changed the fact since the last handover;
    - a person deleted in the app a fact a record documents;
    - a part of the fact (date, place, description) is missing from the edit and it cannot be told that a person
      removed it: the file comes from an app older than 3.41.0 or names no version, or the part is missing at all
      facts of the same kind;
    - the research has meanwhile written beside it another birth, baptism, death, burial, cremation, marriage or
      divorce.
  - **Not counted as an edit:** merely another form of writing, or words moved to a note.
  - A fact deleted in the app whose edit already has a question waiting has one question, not two.
  - **Older open questions** that would not arise under these rules are closed by the research itself at its first
    start. It makes a backup first; when it cannot, it closes nothing and tries again next time. A question where the
    edit only lacks a date, a place or a description stays open. Back: `strom fixes undo app-edits`.
- **Controls:** app: after sending **Written, N conflicts to decide** and **Show**. Terminal: the `strom sync`
  output says at each change **a conflict to decide (the research has it from a record)** or **a conflict to decide
  (the research gives other parents)**. A send can be undone: `strom sync undo I…`.
- **Since:** research 1.5.0. Refinement without a conflict and the parents conflict from 1.12.0, the conflict of a
  removed person from 1.20.0, points 7 and 8 and another window's own conflict in a research newer than 1.45.0.

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 · research:src/core/sync.ts:1-19, recordBacked :2238, výběr akce :2406-2520 (refine :2511, addsTo :3475), parentsConflict :2848, openConflict :3486, conflictOfEdit :4888 · src/core/conflicts.ts:19 isEditConflict · cs.json ui.sync.do.conflict, ui.sync.do.parents, ui.sync.do.refine, ui.sync.source.app.day · app:strings.ts sync.flyConflict, sync.showConflicts, sync.writtenConflictsSub · CHANGELOG.cs.md 1.20.0 · research:c8d30936, 01301cbd, bb64db20, b0f1f301, a93df659, f985f54d, 466566ba, 84946a33, acd382c5, b113e568, da48a5c6 src/core/sync.ts sameFactShapes -->

<a id="R5.2.1"></a>
### R5.2.1 When the edit from the app wins

A tree setting decides what happens to a change of a fact a record documents:

- **a conflict to decide** (default): the research keeps the value from the record and opens a conflict;
- **the edit wins:** the fact from the record is withdrawn with a reason and the edit holds. Nothing is deleted; it
  stays in the history.
- **From a research newer than 1.46.0** an edit from the app holds even without this setting ([R5.2](#R5.2)). The
  setting then decides only about a fact the research itself has changed meanwhile: **a conflict to decide** asks,
  **the edit wins** takes the edit.
- **Limits:** a Strom archive and a research waiting for its agent always take edits from the app as valid. The
  parents conflict and the conflict of a removed person arise there too.
- **Controls:** terminal: `strom config set sync.edits conflict|user`. The setting holds for one tree. Only a person
  may switch on **the edit wins**: strom asks “Let edits in the Strom app win over what a record says?”.
- **Since:** research 1.5.0; the Strom archive and the question to a person from 1.12.0.

<!-- zdroj: research:v1.25.2 src/core/config.ts:283 sync.edits · src/commands/setup.ts:1163-1167 syncDecisions requireHuman · src/core/sync.ts:2283-2285 mirror · src/core/state.ts:44 actsAsArchive · cs.json ui.sync.mode.conflict, ui.sync.mode.user, ui.sync.edits.archive, ui.consent.edits.user · research:c8d30936 -->

<a id="R5.3"></a>
## R5.3 Who decides a conflict

A conflict between sources is decided by the agent when the sources allow a conclusion. A conflict from an edit in
the app waits for a person. In a Strom archive and in a research waiting for its agent, a person decides all
conflicts. Every decision has a conclusion and a reasoning: which evidence outweighed which.

- **Limits:**
  - a decision without a conclusion or without a reasoning is not written;
  - the decision records who decided: the user (the terminal without an agent, a link from the app) or the agent
    (its session). From the menu and from a link, the reasoning ends with “(the user's decision)”;
  - a person can also decide a conflict between sources: they pick the claim that holds, or write their own
    conclusion;
  - a decided conflict can be decided again only with a reason. The earlier decision stays in the conflict's note
    (“earlier decided by the user…”, “earlier decided in the research…”).
- **Controls:** terminal: `strom conflict resolve X… --resolution "…" --reasoning "…"`, again with `--reason "…"`.
  Where it is decided in the menu and in the app: [R5.6](#R5.6).
- **Since:** research 1.0.0. A second decision only with a reason from 1.6.0, the record of who decided from 1.14.0.
- **From research 1.26.0:**
  - only a person decides a conflict from an edit. The research refuses the agent's decision until a person leaves it
    to the agent (`strom conflict leave X…`, in the app **Leave it to the agent**); `strom conflict leave` is for a
    person only;
  - conflicts from edits the agent decided earlier are opened again by the fix `strom fixes show|run|undo
    edit-decisions`. The agent's decision stays in the conflict's note, the facts do not change. Only a person runs
    the fix in the terminal; it is not in a Strom archive. Until it has run, `strom check` points such conflicts out.
- **From research 1.42.0 (app 3.37.0):** a person decides a conflict between sources in the app too: a claim or an own
  conclusion and a required reason, written as from the link ([R5.6.6](#R5.6.6)).

<!-- zdroj: research:assets/method/recording.md:76-78 · src/commands/analysis.ts:515-598 conflict resolve (by :561, poznámka „earlier decided“ :572-573, zápis :581) · src/core/conflicts.ts:105-113 againAllowed conflict.decided · src/core/conflicts.ts:27 conflictsToDecide · src/cli/context.ts:577 actor · cs.json ui.link.conflict.by, ui.conflict.earlier.* · 1.26.0: src/commands/analysis.ts:525, :572 conflict.users, :625 conflict leave (commit 1189532f) · src/commands/fixes.ts edit-decisions, strom check agent-decided-edit (commit 740e1893) -->

<a id="R5.3.1"></a>
### R5.3.1 A conflict from an edit is decided by a side

A conflict from an edit in the app has two sides: the value from the app and the value of the research. It is
decided by picking a side.

- **The value from the app:** written into the fact. The fact from the record is withdrawn with a reason and stays
  in the history. The value from the app stands beside it as **Possible**. A lead is corrected directly.
- **The value of the research:** the fact in the research stays as it is. The app gets the research's value after
  loading its version (a backup is saved first).
- **Limits:** a conclusion that matches the value of one side exactly counts as picking that side. A conclusion that
  matches neither side closes the conflict but does not change the fact; the output says how to take the value from
  the app. Parents conflict: the value from the app moves the child to the parents from the app.
- **Controls:** terminal: `strom conflict resolve X… --take user|research --reasoning "…"`.
- **Since:** research 1.12.0

<!-- zdroj: research:src/core/sync.ts:4771-4800 takeSide · src/commands/analysis.ts:543-550 (strana podle závěru), :596 ui.conflict.left · cs.json ui.conflict.left · app:strings.ts conflict.keepNote, conflict.takeNote -->

<a id="R5.4"></a>
## R5.4 A person's decision holds

What a person decided (in the app, by a link from it, or in the terminal) holds. The agent decides it again only on
the strength of a source the decision has not yet weighed, and with a reason. A new reading of the same record changes
nothing.

- **Limits:**
  - the weighed sources are the sources of all claims of the conflict, and for a conflict from an edit also the
    sources of the edited fact;
  - the same rule holds for a new conflict about the same fact of the same person: the agent opens it only with a new
    source and a reason;
  - a side once taken cannot be taken again; the fact is then changed with the commands for facts. The exception:
    whether a person stays in the tree can be decided again in both directions;
  - the agent can decide again a decision of the agent with a reason, without a new source.
- **Controls:** terminal: `strom conflict resolve X… --resolution "…" --reasoning "…" --source S… --reason "<what
  the new record shows>"`. Without a new source strom refuses and proposes asking a person.
- **Since:** research 1.14.0

<!-- zdroj: research:src/core/conflicts.ts:89-98 weighedSources, :100-132 againAllowed (conflict.taken, conflict.user-decided) · src/commands/analysis.ts:495-509 conflict add · assets/method/recording.md:78-82 -->

<a id="R5.5"></a>
## R5.5 What the agent does not overwrite

Some things are a person's word. The agent does not overwrite them even when it finds something else. It writes the
difference beside them, or asks.

- **A user's transcription:** the agent reads a record transcribed in the app blind, on its own. A match: a note at
  the source that the research read it too. A difference: a conflict with both readings. A user's transcription is
  not overwritten and is not taken as documented. This is a rule of the agent's method.
- **An approved story:** once a person approves it, it is locked. The agent writes a new version beside it, and that
  waits for a person: approve it in place of the old one, or keep the old one.
- **A hand-placed position of a place:** a position placed by hand does not change. When the records say otherwise,
  the question **Location conflict** appears in **Awaiting action** ([R4.3](R4-places.md#R4.3)).
- **A person's decision in a conflict:** [R5.4](#R5.4).
- **Controls:** terminal: `strom story approve P…`, `strom story discard P…`; the menu **What waits**.
- **Since:** a user's transcription research 1.12.0, an approved story 1.10.0, a position by hand 1.25.0.
- **From research 1.26.0:** only a person runs `strom story approve|discard`. The research also refuses the agent
  writing a story as approved straight away (`strom story set --final`).

<!-- zdroj: research:assets/method/verify.md:19-24 · src/commands/story.ts:94-96, :103 story approve, :121 story discard (1.26.0 person only, story.final) · src/core/placeid.ts:714 personsHand, :805-808 place.manual, :924 · app:strings.ts places.dialog.whoHand, places.waiting.kind.conflict -->

<a id="R5.6"></a>
## R5.6 Where conflicts are seen and where they are decided

In the app, conflicts are seen at the person and at their facts. The decision, though, is always written in the
research, on the computer where the research runs. The app opens the research in a terminal, and that asks for
confirmation and a reason.

- **The app – where a conflict is seen:**
  - the person's menu **What the research knows** with the number of conflicts, in the dialog the section
    **Conflicts** (open and decided);
  - the research panel, section **What the research knows**: a row for each open conflict;
  - in editing a person, the tag **conflict ›** at the field;
  - on the person's card, a conflict tag (switched on in **Show on card → Conflicting sources**).
- **The app – a conflict from an edit:** a card with the sides **From the app** and **In the research** and the
  choices **Keep the value from the app** and **Take the research's value**. A choice opens the research. Away from
  the computer with the research, the card says **Decided in a terminal on the computer with the research: strom →
  What waits.**
- **The app – a conflict between sources:** “The sources disagree here; this is decided in the research.” The choices
  **Decide in the research** (terminal: **Which is right?**, a claim or **Something else (I write it)**, then
  **Why? (what decides it)**) and **Leave it to the agent** (a conversation with the agent; strom says beforehand that
  the agent works on the subscription or AI credit). In a Strom archive there is no **Leave it to the agent**.
- **Terminal:** the menu **What waits**, the group **Conflicts to decide**, oldest first. The choices **The value from
  the Strom app holds**, **The research's value holds** (in an archive **The Strom archive's value holds**), **Leave
  it open**. A conflict between sources offers the claims as in the link.
- **Limits:** in a research with an agent, **What waits** shows only conflicts from edits in the app. Conflicts between
  sources are there only in a Strom archive and in a research waiting for an agent. Otherwise the terminal shows them
  only in `strom conflict list`. Conflicts are not in the app's **Awaiting action**.
- **Controls:** see above; in the terminal also `strom conflict show X…`.
- **Since:** app 3.4.0 (**What the research knows**, **conflict ›**, **Decide in the research**, **Leave it to the
  agent**), the section in the research panel and the tag on the card from app 3.5.0. Picking a side from app 3.11.0
  with research 1.14.0. Conflicts in **What waits** from research 1.20.0.
- **From research 1.26.0:**
  - the app offers **Leave it to the agent** also for a conflict from an edit; the link first leaves the conflict to
    the agent (`strom conflict leave`);
  - a side picked in the app is only confirmed in the terminal, the reason is optional (**Why? (what decides it;
    Enter: no reason, 0: nothing decided)**). Without a reason, “picked in the Strom app” is written;
  - **What waits** offers the choices in the app's words: **Keep the value from the app**, **Take the research's
    value** (in an archive **Take the Strom archive's value**), **Leave it open**.
- **From research 1.36.0:** with **Starting the agent from the Strom app: without the question** **Leave it to the
  agent** starts without asking ([S4.5.5](S4-research-from-the-app.md#S4.5.5)).
- **From app 3.37.0 (research 1.42.0):** a conflict from an edit is decided right in the app, without the terminal,
  when the app is paired with the research ([R5.6.2](#R5.6.2)): the choice of a side, an optional **Reason** and
  **Send** ([R5.6.3](#R5.6.3)), several conflicts at once in **Awaiting action** ([R5.6.4](#R5.6.4)). A conflict
  between sources is decided in the app by a claim or an own conclusion with a required reason ([R5.6.6](#R5.6.6),
  [R5.6.7](#R5.6.7)). The terminal stays when the research is not running, cannot show the window with the code, or it
  is an older research ([R5.6.5](#R5.6.5)).

<!-- zdroj 3.37.0: app:982ba692, e45c6855, 937e2914 src/research-decide.ts decideMode (here | pair | link | device | none) · CHANGELOG.cs.md 3.37.0 · research:c8e74f30, 5bff8324 CHANGELOG.cs.md 1.42.0 „Rozhodování v aplikaci Strom na tomto počítači“ · dirigent:spec/174 -->
<!-- zdroj: research:src/core/waiting.ts:127 TERMINAL_ONLY, :443-449 · src/cli/menu-waiting.ts:486-513 decideConflictHere · src/cli/menu-links.ts:510-561 decideConflict, pickClaim · src/commands/links.ts:235-246 · src/core/live.ts:2063 decide.link · src/core/stromapp.ts APP_DECIDES_CONFLICTS="3.11.0" · app:v3.21.2 strings.ts research.knows, research.conflicts, research.conflictTag, research.decide, research.leaveToAgent, conflict.*, cardDensity.cardConflict · ui/person-research-ui.ts:139-150, :178-210 · ui/conflict-decide-ui.ts · research-decide.ts:55 canDecideInApp · 1.26.0: research:cs.json ui.wait.conflict.take.*, ui.link.conflict.whyMaybe, ui.link.conflict.inApp (commit 1189532f) · app:src/research-conflict-card.ts conflictCardView (agent u rozporu z úpravy) -->

<a id="R5.6.1"></a>
### R5.6.1 What can be decided by a side from the app

The app offers picking a side only for an open conflict from an edit that has both sides and concerns a person of
the research.

- **Limits:**
  - it concerns the value of an event (date, place, value) of a person or a couple, the name, the title before and
    after the name, sex;
  - at least one side has a value; an empty side shows as **(empty)**;
  - a parents conflict cannot be decided by the app's side. The app shows only **Decide in the research** for it, or
    it is decided in the terminal in **What waits**;
  - a person removed or edited in another window: the app asks **Return to the tree** / **Keep removed**, or **Remove
    from the tree** / **Keep in the tree**. The choice also opens the research in a terminal.
- **Since:** app 3.11.0 with research 1.14.0
- **From app 3.32.0 (research 1.37.0):** a conflict of two sends from different browsers shows the sides as **Edit
  from this browser** and **Edit from Chrome · Mac** (the name of the browser that sent,
  [S2.2.1](S2-edits-from-the-app.md#S2.2.1)) with the choice **Keep the edit from …** at each; the Research menu and
  the sentences under the choices speak of both edits. A send that named no browser is "an earlier send" / "the later
  send".
- **From app 3.37.0 (research 1.42.0):**
  - **a child's parents** can be decided by a side. The card shows the **Parents** of both sides (**In the app**,
    **In the research**; a missing parent “unknown mother” / “unknown father”, a couple the research does not have
    “a new couple the research does not have yet”). **Keep the parents from the app** moves the child in the research
    to the parents from the app: into their family, and when the research does not have it, into a new family of the
    couple. The original family is removed reversibly only when after the move it has no second parent, event, note
    or other child; the citation of the child's link goes with the child. **Take the research's parents** writes
    nothing in the research, and after loading the research's version the app shows the child with its parents from
    the research;
  - **a person deleted in one copy** (the sides **Edited** and **Deleted**): **Keep the person in the tree** or
    **Delete the person**. The deletion is confirmed once more in the app; in the research it is reversible and the
    decision can be changed the other way too;
  - the app offers both only with a research that sends it these conflicts with their sides (the features
    `decide.parents` and `decide.person` in the bridge's `/status`); otherwise **Decide in the research** stays;
  - the research does not create a conflict about a partner: a partner added or removed in the app is written to the
    research directly and can be undone like another send (about a removed partner a record documents a research newer
    than 1.45.0 asks);
  - in **Awaiting action** a conflict has the sides in the research's words ("From the app: … · In the research: …");
    a person no longer in the app's tree has the name and the year of birth from the research ("Jan Horák (b. 1820)").

<!-- zdroj 3.37.0: app:f90cc1b7, 8b98cb8d src/research-decide.ts DECIDE_FACTS (FAMC s decide.parents, PERSON s decide.person; nikdy FAMS, HUSB, WIFE), canDecideInApp · src/ui/conflict-decide-ui.ts · strings.ts conflict.parentsHead, keepParents, takeParents, parentUnknownMother, parentUnknownFather, newPair, moveInResearch, moveInApp, personHead, sideEdited, sideDeleted, keepPerson, deletePerson, deletePersonAsk · research:92d093d0, 7576afcb src/core/decide.ts (FAMC take user: rodina páru nebo nová, stará vyřazena vratně jen bez druhého rodiče, události, poznámky a dítěte; take research nic nezapíše; PERSON _STROM_EFFECT keep/remove, vratně) · ZADANI_VYZKUM_rozhodnuti-v-aplikaci odpověď V2, V4, V5 -->
<!-- zdroj 3.37.0 (strany a osoba): research:5d187c35 src/core/conflicts.ts conflictForApp (values, u PERSON name, born, sent) · app:5d40004f src/research-link.ts waitingConflictPerson, values · strings.ts conflict.waitingSides, personBorn -->
<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 strings.ts goneRemove, goneKeep, olderTake, olderKeep · 3.32.0: app:src/conflict-devices.ts conflictDeviceWords, deviceWords, conflictKeepWords · src/ui/conflict-decide-ui.ts:137-147, 224-303 researchConflictDevices · src/ui/conflict-panel-ui.ts:265 · strings.ts conflict.device, conflict.sideFrom, conflict.keepFrom, conflict.keepNoteFrom, conflict.takeNoteFrom · CHANGELOG.cs.md 3.32.0 Práce s výzkumem -->
<!-- zdroj: research:src/core/conflicts.ts:48-62 BY_SIDE, sidesOf · app:v3.21.2 research-decide.ts:28-66 DECIDE_FACTS, canDecideInApp · ui/research-removed-ui.ts:97-125 · strings.ts conflict.person.* -->
- **A research newer than 1.45.0 (an app newer than 3.40.0):**
  - **deleted in the app** ([S2.6](S2-edits-from-the-app.md#S2.6)): **Remove from the research too**, or **Keep in the
    research**. What is removed stays in the history of the research with the reason; what is kept comes back to the
    app with the research's version;
  - **a value from an older window:** **Use the value from the older window**, or **Keep the newer value**. The used
    one is written and the newer one stays in the history with the reason.

<a id="R5.6.2"></a>
### R5.6.2 Pairing the app with the research

For the app on the computer with the research to decide conflicts and hypotheses without the terminal, it is paired
with the research once, with a code from a system window. A program that knows only the bridge's address decides
nothing without the pairing; neither does the agent.

- **Enforced by the code:**
  - pairing starts only from the Strom app's pages. The research shows a system window **Strom** with
    a six-digit code: “The Strom app on this computer asks to decide in the research … Code: … The code goes only into
    the Strom app; if the app did not ask for it, this window is to be closed.” Only the research knows the code, in
    memory;
  - the code holds for 10 minutes and 5 tries. Only one pairing waits at a time;
  - the paired app is recorded in the research as a device (in `strom phone list` the row “Strom app here”). It holds
    only for the bridge on this computer, even when the connection of devices ([S5.1](S5-phone.md#S5.1)) is not
    turned on;
  - deciding goes only through the pairing. A plain request to the bridge with its address decides neither a conflict
    nor a hypothesis.
- **App:**
  - after the research connects, it offers once “Conflicts and hypotheses can be decided right in the app once it is
    paired with the research.” with **Pair** (not on a device and not in the sample tree). Otherwise the card of
    a conflict or a hypothesis pairs with the button **Pair and send**: “Once on this computer: the research shows
    a code in a window titled “Strom”, typed here. The choice and the reason are sent then.”;
  - “Waiting for the research…”, then the field **Code from the “Strom” window** (“The research shows a code in
    a window titled “Strom”; it goes here:”) and **Cancel**;
  - a wrong code: “The code does not match. 2 tries left.”; after 10 minutes or the last try “The code expired.”;
    when another pairing waits: “The research is already waiting for the code of another pairing. It works in
    a moment.”; when the research cannot show the window: “The research cannot show a window with the code on this
    computer; this is decided in the terminal.” with **Decide in the research**;
  - after pairing “The app is paired with the research.” and the choice with the reason is sent straight away.
- **State in the research panel:** with a research that tells the pairing's state, the research panel has a row under
  the status: **Paired with the research** with **Unpair**, or **Not paired with the research** with **Pair** (bubble:
  “Paired, conflicts, hypotheses and checks of sites are decided right in the app.”):
  - **Pair** pairs the same way as **Pair and send**, with the code from the window **Strom**, only nothing is sent;
  - **Unpair** cancels the pairing in the research and in the app (“The app is no longer paired with the
    research.”);
  - the app asks the research whether the pairing holds at most once in 5 minutes. A pairing cancelled in the terminal
    shows as **Not paired with the research**; when the research does not answer, the pairing holds;
  - the row is only on the computer: not on a device on the home network, in the sample tree or in the phone's strip.
- **Revoking:** in the terminal `strom phone list` shows the pairing and `strom phone remove dv_…` cancels it. At the
  next decision the app then says “The pairing with the research no longer holds; the decision was not sent.” and
  offers to pair again. There is no separate choice of the research that would switch deciding from the app on: the
  consent is the code copied from the research's window. With the paired app checks of sites can be answered too
  ([R6.2.2](R6-awaiting-action.md#R6.2.2)).
- **Limits:** only the app on the computer where the research runs. A phone, a tablet and another computer decide
  through the connection of devices ([R5.6.3](#R5.6.3), [S5.12](S5-phone.md#S5.12)).
- **Controls:** app: **Pair** in the notice and in the research panel, **Pair and send** on the card, **Unpair** in
  the research panel; the system window **Strom** with the code. Terminal: `strom phone list`,
  `strom phone remove dv_…`.
- **Since:** app 3.37.0 with research 1.42.0
- **From research 1.43.0:** the window **Strom** closed without typing the code no longer blocks the next pairing.
  Its code holds until the app asks again (**Pair**, **Pair and send**). Then the research ends that pairing and shows
  a new code in a new window; the app reports the old code as “The code expired.”. “The research is already waiting
  for the code of another pairing. It works in a moment.” stays only while the window is open. On Linux the research
  does not notice a window closed with Esc or its cross: a further attempt there gets the same sentence until the
  code expires.
- **From app 3.38.0:** the code can be typed into the field **Code from the “Strom” window** on the card of
  a conflict or a hypothesis with the space too, as the window shows it (“939 712”); the space does not count.

<!-- zdroj: 1.43.0: research:4f859b72 src/core/herepair.ts (zavřené okno → další POST device/here ukončí párování, 410 pair.expired pro starý kód, nový kód, 200; otevřené okno 409 pair.asking), src/core/dialog.ts (Windows značka strom:notice-closed, macOS osascript 0, Linux zenity 0; Esc/X zenity 1 = okno neukázáno), src/core/live-here.ts windowClosed v GET device/here, live.log „asked to pair again after the window of its code was closed“ · CHANGELOG.cs.md 1.43.0 „Spárování aplikace Strom“ · app:src/research-here.ts (200 → kód, 410 → pairExpired) · dirigent:prace/1208-vyzkum-b079-win bod 2 -->
<!-- zdroj: 3.38.0: app:3474a84f src/ui/conflict-decide-ui.ts, src/ui/hypothesis-decide-ui.ts (pole kódu maxlength 7, pattern [0-9 ]*, nečíslice se při kontrole zahodí) · e2e/research-conflict-decide-pair.spec.ts · CHANGELOG.cs.md 3.38.0 „Kód párování s mezerou“ -->
<!-- zdroj: research:c8e74f30, 5bff8324 src/core/live-here.ts (POST device/here jen ze stránek aplikace, jinak 403 app.only; kód jen v paměti; device/here/pair; 10 min, 5 pokusů → 410 pair.expired; 409 pair.asking; 409 pair.no-window) · src/core/device-gateway.ts (kind computer, here: true, jen most na 127.0.0.1, nezávisle na devices.mode) · src/core/live.ts POST /conflict/X → 403 decide.link · assets/lang/cs.json ui.here.window.message, ui.phone.kind.here · help phone remove (dv_…) · app:982ba692, e45c6855 src/research-here.ts · src/ui/conflict-decide-ui.ts researchConflictFootHtml (pairSend, toTerminal při noWindow) · strings.ts conflict.pairOffer, pairOfferAction, pairSend, pairNote, pairAsking, pairCode, pairCodeLabel, pairWrong, pairExpired, pairNoWindow, pairBusy, pairLost, pairCancel, pairedToast · research-here.ts listHereDevices, removeHereDevice (bez UI) · dirigent:spec/174 rozhodnutí 1 -->
<!-- zdroj panel: research:5d187c35 src/core/live-here.ts device/me (401 device.unpaired), features here.state · app:5d40004f src/ui/here-pair-ui.ts herePairRowShown (ne skončené sezení, telefon, zařízení, ukázka; jen here.state), HERE_STATE_RECHECK_MS 5 min, pairHereFromPanel, unpairHereFromPanel · src/research-here.ts hereState (401 → unpaired, jinak unknown a klíč drží), unpairHere · strings.ts conflict.herePaired, hereUnpaired, hereUnpair, hereUnpairedToast, hereHint, pairOfferAction · app:57de9ad9 pairNote, pairCode, pairCodeLabel „Strom“ · dirigent:spec/175 K4.1, K4.2 -->

<a id="R5.6.3"></a>
### R5.6.3 Deciding in the app: choice, Reason, Send

A conflict is decided in the app in two steps: the choice of a side, then **Send**. The research writes it just as if
a person had decided in the terminal. Hypotheses the same way ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3)).

- **The conflict card:** the choices **Keep the value from the app** and **Take the research's value** (for parents
  and for a deleted person their own choices, [R5.6.1](#R5.6.1)); under them the field **Reason (optional)** (“e.g. the
  baptism register names other parents”), at most 200 characters (a counter from 160), and **Send**.
- **Enforced by the code:**
  - the record is a person's decision, like `strom conflict resolve`. The reason stays with the decision in the
    research with the addition “(the user's decision)”; without a reason “picked in the Strom app (the user's
    decision)”;
  - on a device (a phone, a tablet, another computer, [S5.12](S5-phone.md#S5.12)) deciding goes the same way. The
    reason is written as it is; without a reason “decided on the device …” with the device's name;
  - before its own write the terminal reads the conflict again; when the app decided it meanwhile, it says so and
    writes nothing.
- **After the decision:**
  - **Keep the value from the app** does not change the tree in the app;
  - taking over, parents, a person and a hypothesis: the app loads the research's version and saves a backup first.
    When the research's version has other changes too, it asks (**Load**);
  - a notice with **Show**; Ctrl+Z does not undo the decision.
- **Controls:** app: **What the research knows** → **Conflicts**, in editing a person **conflict ›**, the conflict card
  in the research panel; **Send**.
- **Since:** app 3.37.0 with research 1.42.0

<!-- zdroj: app:937e2914, 8b98cb8d, f90cc1b7 src/ui/conflict-decide-ui.ts (volba + Odeslat, důvod, výsledek, load verze) · src/ui/decide-reason.ts (NOTE_MAX 200, počítadlo od 160) · src/research-conflict-card.ts · strings.ts conflict.keepLink, takeLink, send, reasonLabel, reasonHint, show · research:92d093d0 src/core/decide.ts (conflict resolve --take --from-app --reasoning; DECIDE_TEXT_MAX 500; každá položka vlastní commit) · assets/lang/cs.json ui.link.conflict.by („{why} (rozhodnutí uživatele)“), why „vybráno v aplikaci Strom“, device.decided · terminál čte znovu před zápisem (odpověď V3) · dirigent:spec/174 rozhodnutí 2 -->

<a id="R5.6.4"></a>
### R5.6.4 Several conflicts or hypotheses at once

In **Awaiting action** several conflicts or several hypotheses can be selected and decided with one choice.

- **App:**
  - a checkbox at each conflict and hypothesis, **Select all conflicts** / **Select all hypotheses**, “3 selected”,
    **Clear selection**. Selecting works only within one group (“Only one group can be selected at a time: …”), at
    most 50 (“At most 50 can be selected”);
  - **Decision for the selected:** for conflicts **Keep from the app** or **Take from the research**, for hypotheses
    **Accept the agent's proposals** or **Leave open**; hypotheses without a proposal are skipped (“2 of 5 have no
    proposal and are skipped.”). One optional **Reason** for all, then **Decide**;
  - when the choice deletes a person, the app asks once more (“Decide 3 conflicts?”) and says what happens (for
    example “2 children move to other families, 1 person is deleted (Josef Horák)” and “A backup is saved first.”):
    **Delete and decide** or **Back**;
  - the progress “Writing to the research…”; at each item **Decided**, “Already decided (…)” or “Failed –” with
    **Try again**; the summary “Decided 5 of 6 · 1 already decided elsewhere” and the notice “Conflicts decided: 5 of
    6.”
- **Enforced by the code:** the research takes at most 50 items at once and writes each separately, as a single
  decision. An item that deletes a person it writes only with a confirmation of the deletion; otherwise it refuses
  that item and writes the others.
- **Limits:**
  - an app that is not paired is paired before the first decision of several at once ([R5.6.2](#R5.6.2));
  - conflicts are in **Awaiting action** (chip **Decisions**) only with a research that sends them to the app;
    hypotheses as before ([S3.5.2](S3-what-the-research-knows.md#S3.5.2));
  - on a device the selection goes as one request when the connection of devices can do that, otherwise item by
    item;
  - a conflict between sources is not part of the selection: in **Awaiting action** it has “one by one” instead of a
    checkbox and the research does not write it in bulk ([R5.6.7](#R5.6.7)).
- **Controls:** app: **Research overview** → **Awaiting action**, the checkboxes and the selection bar at the bottom
  of the group.
- **Since:** app 3.37.0 with research 1.42.0

<!-- zdroj: app:6f4029cf, f730e1d5 src/ui/decide-bulk-ui.ts decideBatch (výběr jedné skupiny, ≤ 50, potvrzení jen když volba maže osobu, pair dialog, výsledek po položkách) · src/research-waiting.ts waitingSection (conflict → decide) · strings.ts conflict.decideSelectAll, decideSelected, decideClear, decideOneGroup, decideMax, decideKeep, decideTake, decideAcceptAll, decideLeaveAll, decideChoiceLabel, decideSkip, decideRun, decideWriting, decideItemDone, decideItemAlready, decideItemFailed, decideResult, decideBatchToast, decideConfirmTitle, decideConfirmDelete, decideConfirmBack, bulkChildrenTake, bulkRemoved, bulkBackup · research:11208e18 src/core/decide.ts device/decide (DECIDE_BULK_MAX 50, 400 decide.too-many; 409 conflict.removes bez confirm: remove) · src/core/live.ts /status.waiting conflictsApp · dirigent:spec/174 rozhodnutí 3, 4 -->

<a id="R5.6.5"></a>
### R5.6.5 When deciding in the app is not possible

What the research does not accept, the app says at the conflict, with the reason; nothing is written.

- **Refused by the research:**
  - decided meanwhile elsewhere: “Already decided in the research: …” and in brackets who and when (“in the
    terminal”, “in the app”, “on …”, “by the agent”);
  - a conflict between sources is not decided by a side: in the app by a claim or an own conclusion
    ([R5.6.6](#R5.6.6)), with an older research in the terminal;
  - parents: “Not possible: the child's parents changed in the research meanwhile.”, “Not possible: the child would
    be its own ancestor.”, “Not possible: one of the parents is no longer in the research.”;
  - the research is writing right now, or another session holds the tree in the research: “The research is writing
    right now. It works in a moment.” and **Try again**.
- **The research not running or elsewhere:**
  - the research is not running on this computer: “The research is not running; this is decided in the terminal.”;
  - a browser on another computer and a device that cannot decide: “Decided on the computer with the research or on
    a paired device.”;
  - an older research: the choice opens the research's terminal as before ([R5.6](#R5.6)).
- **Reason:** when someone decided elsewhere meanwhile, the app does not lose the reason typed: “The reason typed was
  not sent: “…”” with **Copy the reason**.
- **Since:** app 3.37.0 with research 1.42.0

<!-- zdroj: app:f90cc1b7, 5a2ae6d0, 5c6f9c5e src/research-decide.ts (refused: unpaired, busy 409/503, locked 423, conflict.no-edit, conflict.refused reasonCode) · src/research-conflict-card.ts (busy a locked → decideBusy, retry) · src/ui/conflict-decide-ui.ts · strings.ts conflict.decidedElsewhereBy, decidedBy, notPossible, refused.parents.moved, family.own-ancestor, parents.person-gone, decideBusy, decideDown, decideAway, reasonNotSent, copyReason · research:src/core/decide.ts (404 record.none; 409 conflict.decided s decided {by, device, at}; 422 conflict.no-edit; 422 conflict.refused; 423; 503 research.busy) · assets/lang/cs.json ui.decide.refused.decided -->

<a id="R5.6.6"></a>
### R5.6.6 A conflict between sources in the app: claim, Another conclusion, Reason

A conflict between sources can be decided in the app without the terminal: by picking the claim that holds, or by
writing a conclusion, always with a reason. Deciding a conflict between sources does not change the person's fact; the
research writes the conclusion and the reason. From app 3.40.0 the app offers the correction of the fact separately
after the decision ([R5.6.8](#R5.6.8)).

- **Where:**
  - **What the research knows** → **Conflicts**: the first conflict that can be decided is open as a card with the
    choices. The others have a table of claims with the sentence “The sources disagree here. Pick the claim that holds,
    or write a conclusion.” and the button **Decide**, which opens the card in place;
  - the mark **≠** on the person's card and **Awaiting action** open **What the research knows** at the card of that
    conflict;
  - the person page: at a conflict the button **Decide** instead of **Open in research**; it opens **What the
    research knows** at the card of the conflict;
  - **Leave it to the agent** stays beside it (not in a Strom archive).
- **The card:**
  - each claim is one choice, in the research's order: the text of the claim and its source under it. The source opens
    in the app; a claim without a source has “no source”, a claim whose source was retracted in the research has
    “source retracted” and the sentence “The source of this claim was retracted in the research.”, a source the file
    does not have only its number (S…). A long claim is cut to 4 lines with **Full text** / **Less**;
  - the last choice **Another conclusion** with a field for one's own words (“e.g. about 1812–1813; the exact date is not
    recorded”);
  - no choice is picked beforehand. Under the choices the sentence “The decision closes the conflict; the person's fact
    stays as it is.”;
  - the field **Reason** is required (“e.g. the age at marriage is usually more exact than at death”). The own
    conclusion and the reason have at most 200 characters, a counter from 160;
  - **Send** works once a choice is picked. Without a reason “A reason is needed.” stands under the field, without an
    own conclusion “A conclusion is needed.”; nothing is sent. **Cancel** discards the choice and the written text;
  - an app that is not paired has the button **Pair and send** instead of **Send** ([R5.6.2](#R5.6.2)).
- **Enforced by the code:**
  - the app offers the card only for an open conflict between sources (not from an edit, not an agent's proposal) of a
    research person that has 2 to 20 claims, and only with a research that can do it (the features `decide.claims` and
    `decide.here` in the link's `/status`);
  - the app sends the position of the claim and its text as it showed them; the research builds the conclusion the
    same way as the terminal: the text of the claim with the number of the source in brackets (“1813 (S…)”), without a
    source only the text. An own conclusion is written as it is;
  - it is written as a person's decision, like `strom conflict resolve X… --resolution "…" --reasoning "…"` from the
    app's link: the reason with the addition “(the user's decision)”, with where it was decided recorded (the app, a
    device with its name). The person's fact changes neither in the research nor in the app. The agent overrides
    such a decision only under [R5.4](#R5.4);
  - without a reason the research writes nothing and adds no default reason. A side for a conflict between sources,
    or a claim for a conflict from an edit, the research does not take;
  - a conflict between sources is decided one at a time, never in bulk ([R5.6.4](#R5.6.4)).
- **Controls:** the app: **What the research knows** → **Conflicts** → **Decide**, a choice, **Reason**, **Send**; the
  person page **Decide**. The terminal: `strom conflict resolve X… --resolution "…" --reasoning "…"`.
- **Since:** app 3.37.0 with research 1.42.0

<!-- zdroj 3.37.0: app:b6c4739d src/research-decide.ts canDecideInApp → canDecideClaimsInApp (open, ne conflictFromEdit, ne kind, researchConflictRef, researchPersonRef, 2 ≤ values ≤ CLAIMS_MAX 20, DECIDE_CLAIMS_FEATURE decide.claims + DECIDE_HERE_FEATURE), DEVICE_CONFLICT_CLAIMS_ACTION conflict.claims · src/ui/conflict-claims-ui.ts researchClaimsDialogOpening, researchClaimsFoldedHtml, researchClaimSourceHtml, researchClaimsCardHtml, researchClaimsMeasure, researchClaimsReady, researchClaimsBody · src/ui/conflict-decide-ui.ts researchConflictFootHtml · src/ui/decide-reason.ts (NOTE_MAX 200, REASON_COUNT_FROM 160) · src/person-page.ts researchItems (research:claims, decideClaims) · strings.ts conflict.claims*, claimOther*, reasonRequiredLabel, reasonNeeded, personPage.decideClaims · research:47e319a6 src/core/decide.ts claimAsk, src/commands/analysis.ts conflict resolve · docs/ZADANI_VYZKUM_rozpor-pramenu.md Odpověď výzkumu V1–V8 · dirigent:spec/177 K1.1–K1.3, K1.7, rozhodnutí 7. 12. 1–4, N2, N3; ZADANI_DEV_rozpor-pramenu D3 -->

<a id="R5.6.7"></a>
### R5.6.7 A conflict between sources after the decision and when it fails

After sending, the card says what holds and why. When the research does not take the decision, nothing is written and
the choice and the text stay in the card.

- **After the decision:**
  - the card has the tag **Decided**, the row **Valid** with the text of the claim and the title of the source (for an
    own conclusion only its words), under it “Decided 8 Dec 2026 in the app · …” with the reason and “The person's fact
    stayed as it was: …”;
  - no notice is shown. The conflict stops being open and the mark **≠** is recounted at once. The app takes the
    research's version without the notice of a newer version, because nothing changes in the tree. Ctrl+Z does not
    undo the decision;
  - after a while the card folds into the row of the decided conflict. Under the conclusion it shows the day, where it
    was decided and the reason (“8 Dec 2026 in the app · …”; also “in the terminal”, “on …” (a device), “by the agent”). This holds
    for every decided conflict the research sends a reason for.
- **When it fails:**
  - decided meanwhile elsewhere (the terminal, the agent, another window, a device): “Already decided in the research:
    … (who, when).”, the row **Valid** with the research's conclusion and “The reason typed was not sent: “…””
    with **Copy the reason**. A written own conclusion is not copied;
  - the claims changed in the research meanwhile (another number, or another text of the one picked): the card shows the
    claims as they are now and “The claims changed in the research meanwhile; the choice was cleared, the reason kept.”;
  - the conflict is no longer in the research: “The conflict is no longer in the research.”;
  - the research is writing right now: “The research is writing right now. It works in a moment.” and **Try
    again**; a refusal with its reason: “Not possible: …”.
- **Where deciding is not possible:**
  - the research is not running on this computer: the table of claims, “The research is not running; this is
    decided in the terminal.”, **Decide in the research** and **Leave it to the agent**;
  - a browser on another computer, or a device that cannot decide: “Decided on the computer with the research
    or on a paired device.”, without choices;
  - an older research: as before “The sources disagree here; this is decided in the research.” with **Decide in the
    research** ([R5.6](#R5.6)).
- **Awaiting action:** a conflict between sources is there only where the terminal has it too: in a Strom archive and
  in a research that waits for its agent. Not in a research with an agent; on the card and the person page it is
  always decided. The row carries the person and the claims separated by “ · ”, “one by one” instead of a checkbox; a
  click opens the card of the conflict.
- **Devices:** a phone, a tablet and another computer decide with the same card when the research's gate allows it;
  the record carries the device's name ([S5.12](S5-phone.md#S5.12)).
- **The Strom file:** under the decision (`2 DECI`) of each decided conflict the research sends the app the reason in
  the person's or the agent's words, without “(the user's decision)” (`3 _STROM_WHY`), who decided (`3 _BY`
  `terminal`, `app`, `device`, `agent`; in a Strom archive never `agent`), the device's name (`3 _STROM_DEVICE`) and
  the day of the decision by the computer's calendar (`3 _AT`). Only to an app that can decide a conflict between
  sources. The app's protected outputs protect these texts ([S11.2](S11-protecting-living-people.md#S11.2)); the
  research's protected file carries no conflicts at all.
- **The terminal:** `strom conflict show X…` shows the conclusion (“decision”) and the reason (“why”) together with
  “(the user's decision)”; where it was decided is said only by the output `--json` (`decidedIn`, for a device
  `decidedVia`).
- **Since:** app 3.37.0 with research 1.42.0
- **From app 3.38.0:** a card decided on a paired device names the device instead of “in the app”: “Decided
  8 Dec 2026 on the device … · …”; without a name “on another device”.
- **From app 3.40.0 (research 1.45.0):** where the person's fact differs from the decision, the offer of a correction
  ([R5.6.8](#R5.6.8)) stands instead of “The person's fact stayed as it was: …”; where it matches, “The person's fact
  matches the decision: …”.

<!-- zdroj 3.37.0: app:b6c4739d src/ui/conflict-claims-ui.ts researchClaimsAnswered, researchClaimsCardHtml (decidedTag, valid, claimsDecidedLine + claimsInApp, claimsFactKept, decidedElsewhereBy, reasonNotSent, copyReason, claimsChanged, claimsGone), researchClaimsFoldLater (DECIDED_CARD_MS) · src/ui/person-research-ui.ts researchConflictWhyHtml · researchClaimsFoldedHtml (decideDown, decideAway) · src/ui/research-overview-ui.ts (waitingClaims, claimsCount) · src/ui/decide-bulk-ui.ts (prs-nobox, claimsOneByOne) · a4e46310 src/gift-research-trace.ts protectResearchRefs (rozpory) · research:47e319a6, 8fa00a01 src/core/decide.ts, src/core/waiting.ts archiveWaiting, src/gedcom/export.ts DECI › _STROM_WHY, _BY, _STROM_DEVICE, _AT localDayOf, src/core/stromapp.ts APP_DECIDES_CLAIMS · src/commands/analysis.ts conflict show · dirigent:spec/177 K1.4–K1.6, N1, N4 -->
<!-- zdroj: 3.38.0: app:d19fd91a src/ui/conflict-claims-ui.ts claimsDecidedWhere (inDeviceMode → strings.conflict.claimsOnDevice(pairingNow().name), jinak claimsInApp) · strings.ts conflict.claimsOnDevice · src/__tests__/research-conflict-claims.test.ts · CHANGELOG.cs.md 3.38.0 „Rozpory pramenů na telefonu“ · dirigent:spec/177 -->

<a id="R5.6.8"></a>
### R5.6.8 Correcting the person's fact after a decided conflict

Deciding a conflict does not change the person's fact ([R5.6.6](#R5.6.6)). When a decided conflict chose a date or
place that differs from the person's fact, the app offers to correct the fact. Nothing is corrected by itself: a
person confirms the correction and the research writes it.

- **When it is offered:**
  - the conflict is decided (between sources and from an edit) and the research sent a value with the decision: a
    date or place by the side taken, the claim picked or an own conclusion that is a whole date. A name, sex, parents
    and a conclusion in words have no value;
  - the fact is the date or place of the person's event (birth, death and other events) or of a marriage or divorce.
    The person has only one event of that kind; for a marriage and a divorce the person has only one union;
  - the value differs from the fact. A date written differently is the same date; a place is compared without
    differences in spaces. Where they match, the card has “The person's fact matches the decision: …”.
- **Where:**
  - **What the research knows** → **Conflicts**: the card of the decided conflict shows “Person's fact: 1850 · per
    the decision: 1851” and the button **Correct the fact to 1851**. The card does not fold while the offer or its
    state lasts. The row of a decided conflict has “The person's fact differs: 1850” with the link **Correct the fact
    to 1851**;
  - the person page: at the conflict “decided 1851, the person's fact 1850” and **Correct the fact**, which opens
    **What the research knows** at the offer.
- **Confirmation:** in place of the offer “Birth – Jan Horák: 1850 → 1851.” (for a marriage both partners) and the
  sentence “The correction is written to the research with the source of the chosen claim (…). The app then takes
  the research's new version; a backup is saved first.” (without a source “… as a decision. …”). **Correct** sends
  the correction, **Cancel** and Escape discard it. In one tree only one fact is corrected at a time; the other offers
  are turned off until then.
- **The answer:**
  - written: “Fact corrected: birth 1851.” and “Taking the research's new version…”;
  - the fact changed in the research meanwhile: “The person's fact changed in the research meanwhile; nothing was
    corrected.” and under it the offer by the new version, if there is something to correct;
  - the conflict is no longer in the research: “The conflict is no longer in the research.”; the conflict is open
    again: “The conflict is open again in the research.”;
  - the research is writing: “The research is writing right now. It works in a moment.”; no answer: “The research did
    not answer; nothing was corrected.”; both with **Try again** and **Cancel**;
  - a refusal: “Not possible: …” in the app's words when the decision has no date or place to write or when the
    research cannot be written to on this computer (a seal with another computer's key, a folder without the right to
    write, a consent waiting in the terminal); another refusal in the research's words.
- **Where correcting is not possible:**
  - the research is not running on this computer: the values, “The research is not running; this is corrected in the
    terminal.” and **Correct in the research**, which opens the research's terminal; the correction is confirmed
    there;
  - a paired device that the research's gate does not allow the correction: the values and “Corrected on the
    computer with the research.”;
  - a read-only tree shows only the values, the sample tree greys the offer out. An older research gives no offer.
- **Enforced by the code (research):**
  - the research writes the value into the date or place of the fact as a fact from a person and cites the source of
    the chosen claim. The old value stays in the fact's history;
  - another record of the same fact that carries the value (a second birth, an alternative record from the app
    [A5.3.1](A5-tree-check.md#A5.3.1)) the research withdraws with a reason and moves its citations to the fact;
    nothing is deleted;
  - the app sends the value and the fact as it showed them. When they now differ in the research, the research writes
    nothing. A fact that already has the value does not change. Only a person writes the correction, never the agent;
  - after the decision `strom conflict resolve` says how to correct the fact when it differs from the decision.
- **Controls:** the app: **Correct the fact to …**, **Correct**, **Cancel**; the person page **Correct the fact**;
  **Correct in the research**. The terminal: `strom conflict apply X…` (`--dry-run` shows what would change).
- **Since:** app 3.40.0 with research 1.45.0

<!-- zdroj: app:7b9e7308 src/research-conflict-card.ts conflictFixFact (BIRT, DEAT, MARR, DIV, tagy událostí; ne NAME, NPFX, NSFX, SEX, FAMC, PERSON, EVEN), conflictFixSlot (jedna událost druhu, jeden svazek), conflictFixValues (decided.value, celé datum, same), conflictFixStateOf (conflict.changed, no-match, open, research.busy, device.unpaired), src/ui/conflict-decide-ui.ts researchConflictFixHow (showcase, read, device conflict-apply, bridge, terminal), researchConflictFixOffer, researchConflictFixLocked, researchConflictFixHolds, researchConflictFactLineHtml (fixMatches), researchConflictFixHtml, researchConflictFixOtherHtml, src/source-retract.ts conflictApplyOffered, conflictApplyDown · app:4050ae9d src/person-page.ts, src/ui/person-page-ui.ts (decidedDiffers, fixFact) · app:ac1fcc7f conflictFixRefusedText (fixNoValue, fixReadonly podle reasonCode) · strings.ts conflict.fix*, claimsGone, decideBusy, notPossible, personPage.decidedDiffers, fixFact · research:69491cd9 _STROM_VALUE pod 2 DECI, 5cf25203 src/core/conflictapply.ts, strom conflict apply (--value, --expect, --from-app, --dry-run), POST /conflict/apply (conflict.apply), conflict&do=apply · CHANGELOG.cs.md 3.40.0 „Oprava údaje po rozhodnutém rozporu“, výzkum 1.45.0 „Rozhodnutí do údaje“ · dirigent:spec/196 K1.2 -->
