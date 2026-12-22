<a id="R4"></a>
# R4 Places

How the research identifies the places in facts, when a place gets a position on the map, and what a person decides
about a place. Describes the research 1.25.2 and the Strom app 3.21.2. Changes from a later version carry its number.

<a id="R4.1"></a>
## R4.1 A place gets a position only when it is certain

The research works out which village of a given name it is from the context of the records: parish, district, years.
A wrong place is worse than none. So identification has three degrees, and only a certain place gets coordinates.

- **Certain:** the parish, district and years of the records agree with a single village. The place gets
  coordinates, names and jurisdiction.
- **Probable:** the research proposes 1 to 3 candidates and a person decides in Awaiting action (see [R4.5](#R4.5)).
- **Cannot be identified:** the place stays off the map. The research writes why it cannot and what would decide.
- **Limits:** at most 3 candidates. The reason and “what would decide” have at most 300 characters each. The research
  searches from cheap to costly: the tree and its sources first, then the rules of the entry, the web last. Only the
  names of places, parishes and districts go to a search, never the names of persons or the dates of their lives.
- **Controls:** app: the place state **Not looked up yet**, **Queued in the research**, **The research is
  looking…**, **To confirm**, **Not identified by the research**, **Suspicious location**; the source of the position
  **Identified by the research**; in the detail **Why here**, **What would decide**, **Source** · terminal:
  `strom place identify`, `strom place propose`, `strom place unlocated` (agent commands)
- **Since:** research 1.25.0, app 3.21.0
- **From app 3.37.0:** the states are called **Not looked up yet** (formerly **Not on the map yet**), **The research
  is looking…** (**Being looked up…**), **Not identified by the research** (**Not identified**) and **Suspicious
  location** (**Check**). The **Places** window orders them by whose turn it is ([A6.5.10](A6-views.md#A6.5.10)).

<!-- zdroj: research:src/commands/placeid.ts:80 identify, :124 unlocated (why/needs ≤300), :144 propose (candidate 1–3) · research:src/brief/places.ts (tři stupně, web až nakonec) · research:assets/lang/cs.json ui.link.places.private · app:src/strings.ts cs places (v3.21.2 :9897) -->

<a id="R4.1.1"></a>
### R4.1.1 The same name, a different place

There are often several villages of the same name. They are told apart by the parish and district from the records,
not by the name itself. A made-up example: the Horák family lived “in Lhota”; the register gives the parish, and the
parish shows which Lhota it is.

- **Limits:** the research must not overlook a record of another place nearer than 1.5 km. Either it is one place and
  the records are joined, or the research states explicitly that it is a different place (a part of the village,
  a neighbour). Only records within 1.5 km can be joined, and a position set by a person takes precedence. The research
  does not join records further apart and asks a person. A name that two records carry must be given by the place
  identifier (L0012).
- **Controls:** terminal: `strom place identify --separate <L…>`, `strom place merge <L…> --into <L…>`
- **Since:** research 1.25.2

<!-- zdroj: research:src/core/placeid.ts NEAR_KM=1.5 (:575), mergePlaces, errors place.near / place.far · research:src/commands/placeid.ts:80 --separate, :203 merge · CHANGELOG.cs.md 1.25.2 -->

<a id="R4.1.2"></a>
### R4.1.2 A place not located comes back by itself

A place that could not be identified is queued again by the research when the tree knows more about it: a fact with
a citation, a jurisdiction or a parent place is added. A person does not need to ask for it.

- **Limits:** such a place does not run first, because a person did not queue it (see [R4.4](#R4.4)).
- **Since:** research 1.25.0

<!-- zdroj: research:src/core/placeid.ts contextOf, requeue of unlocated (K2.3) · placesFirst counts only entries queued by the person · CHANGELOG.cs.md 1.25.0 -->

<a id="R4.2"></a>
## R4.2 The names and jurisdiction of a place

The first name of a place is today's official name in the language of the country where the place lies today. Old
names, names in other languages and other spellings from the sources stand beside it at the place, with language and
years. Jurisdiction says where the place belonged: parish, municipality, district and more, always with years from–to.

- **Limits:** another name has a language and years; a single year means the name is attested in that year. Kinds of
  jurisdiction: parish, civil administration, diocese, manor, district, county, state, other. Only a name that is not
  the first and that no fact uses any more can be removed. The research removes a wrong jurisdiction only with
  a reason.
- **Controls:** app: in the place detail **Today**, **Earlier**, **Other name**, **Other spelling**; the tags **main
  form**, **other spelling**, **old name**, **other name** · terminal: `strom place identify|verify --name --alt
  <name@language:from-to> --form --jurisdiction <kind:name:from-to>`, `strom place names <L…> --drop <name> --why`
- **Since:** research 1.25.0; today's name as the first and `strom place names` from research 1.25.2

<!-- zdroj: research:src/core/placeid.ts todayName, parseJurisdiction, dropPlaceNames · research:src/core/places.ts JURISDICTIONS = parish, civil, diocese, manor, district, county, state, other · research:src/commands/placeid.ts:167 verify, :258 names · research:src/brief/places.ts (today's name rule) · app:src/strings.ts cs places tags/detail -->

<a id="R4.2.1"></a>
### R4.2.1 How facts write a place

In a fact, the place is the village or town. The street and house number belong in the separate house field. When
facts write a place otherwise, the research only proposes the change and a person confirms it with the question
**Entry suggestion**.

- **Limits:** a house already entered is not overwritten. The transcription of a source is never changed.
- **Controls:** app: Awaiting action, **Entry suggestion**, **Yes** / **No** · terminal: **Write the facts so** /
  **Leave the facts as they are**; `strom place rewrite --propose`, `--house`
- **Since:** research 1.25.0

<!-- zdroj: research:src/commands/placeid.ts:225 rewrite · app:src/strings.ts formExplain · research:src/cli/menu-waiting.ts:523–560 (v1.25.2) -->

<a id="R4.3"></a>
## R4.3 The research does not change a position set by a person

A position a person placed by hand belongs to the person. The research does not move it, delete it or mark it as not
located. When the records say something else, it asks in Awaiting action with the question **Location conflict**.

- **Limits:** a position by hand is every position with no record of who set it, and every position from the app. The
  research may only confirm that the records agree, or write that it cannot be decided. It then writes the names and
  jurisdiction and leaves the coordinates. The answer **Keep** holds until the position changes; the research does
  not ask again about the same conflict. Dealing with questions in bulk does not accept a position by hand for the
  person (see [R4.5](#R4.5)).
- **Controls:** app: the origin **Placed by hand**, **Place by hand on the map**; the text “The research never changes
  a hand-placed location; it asks in Waiting if it finds a conflict.” · terminal: the origin “put there by hand”;
  `strom place verify --ok|--undecided`, `strom place propose --conflict` (agent commands)
- **Since:** research 1.25.0, app 3.21.0
- **From app 3.37.0:** the app tells apart the source of a position (**Placed by hand**, **Picked from the map**,
  **Map (OpenStreetMap)** and others, [A6.5.9](A6-views.md#A6.5.9)) and remembers what the map did not find
  ([A6.5.11](A6-views.md#A6.5.11)). The research gets only the coordinates: neither the source of the position nor
  **Not found by the map** goes to it, and so every position from the app stays a position by hand for it, even one
  the map picked by itself.

<!-- zdroj 3.37.0: app:da29d24a e2e/places-zero-send.spec.ts (zdroj a placesMissed nejsou změna pro výzkum) · src/research-changes.ts:533 (místa jen souřadnice) · src/data.ts markPlacesMissed (mimo otisk) -->
<!-- zdroj: research:src/core/placeid.ts personsHand (:714), proposePlace kept → place.kept · research:src/commands/sources.ts place edit ~:976 (agent refused on personsHand) · research:src/core/sync.ts:3401 byPerson · research:assets/lang/cs.json ui.wait.place.by.person · app:src/strings.ts whoHand, pvHand -->

<a id="R4.4"></a>
## R4.4 The places queue

Places to identify are queued by a person. Queuing itself writes nothing and the agent does not work at that moment.
The research works through the queue in sessions by area, where an area is the archive of most of the place's
sources.

- **Limits:** at most 15 places per session; small areas go together. Places for which the app reports
  **Suspicious location** (up to app 3.37.0 **Check**) go first, then by the time they were queued. One queuing holds at most 5000 places. A place already on the map is
  queued only to be checked. A place a session is running on cannot be queued or removed. The estimate of duration
  shows at once, the estimate of cost only after 3 measured sessions. The task of places queued by a person is short
  work that goes first (key 5 in [R2.2](R2-lines-and-queue.md#R2.2)). The task belongs to no line, so it is never
  work off the lines.
- **Controls:** app: **Look up in the research**, **Check in the research**, **Remove from the queue**, **Run now**,
  **Look up all off the map (n)**, **Check all locations (n)** · terminal: the task “Identify the places of the
  facts in the queue (n)”; `strom place queue [--all] [--check]`, `strom place unqueue [--all]`
- **Since:** research 1.25.0, app 3.21.0; sessions by area from research 1.25.2
- **From app 3.37.0:**
  - **Check all locations (n)** (“The research checks the locations on the map, suspicious ones first. Preview
    first.”) leaves out the positions from a person: **Placed by hand**, **Picked from the map** and **Decided in the
    research** (formerly only those by hand);
  - **Look up in the research** and **Look up all off the map** also take places **Not found by the map**
    ([A6.5.11](A6-views.md#A6.5.11));
  - **Look up in the research** and **Check in the research** have the AI badge (the agent's work through the
    bridge), **Remove from the queue** does not. On a phone these steps are not there, only the answers in Waiting.

<!-- zdroj: research:src/core/placeid.ts BATCH_MAX=15 (:31), REQUEST_MAX=5000, BATCH_MINUTES, MEASURED_MIN=3, PLACE_FLAGS, queueOrder (:225), raisePlacesTask (priority 5, level enrich), placesFirst · research:src/core/queue.ts rankTasks first (v1.25.2 :142–280) · research:src/commands/placeid.ts:283 queue, :320 unqueue · app:src/place-check.ts PLACE_FAR_KM=60 -->
<!-- zdroj 3.37.0: app:0f9f5c38, 1f5c4013 (ověřeno na 9acab771) src/research-link.ts (places-queue a places-check bridgeAgent, places-unqueue none, device zakázáno) · src/place-identity.ts bulk check bez hand/pick/decided, bulkLookPreview missed jako none · strings.ts places.research.checkAll, lookAll, menuCheckSub -->

<a id="R4.4.1"></a>
### R4.4.1 When the app reports a suspicious location

The app on its own, without the research, marks a position that does not fit the tree. It changes nothing about it.

- **Limits:** the place lies further than 60 km from all other places of the family within ±20 years; a record of the
  research names another parish or district; the description found is a street or a part of a village; the search
  found several villages of that name. A position answered **Keep** and a position confirmed by the research are not
  reported until they move.
- **Controls:** app: the state **Suspicious location**, on the map a point with **!**, in the person's detail
  **! Suspicious**; **Keep**, **Change location**, **Check in the research** ([A6.5.9](A6-views.md#A6.5.9),
  [A6.5.12](A6-views.md#A6.5.12)).
- **Since:** app 3.21.0; the 60 km limit from app 3.21.1
- **From app 3.37.0:** the state is called **Suspicious location** (formerly **Check**), on the map “Suspicious
  location: …” with the reason. The app does not report a street or a part of a village and several villages of that
  name for a position **Picked from the map** either (formerly only for a position by hand).

<!-- zdroj: app:src/place-check.ts:1–31 PLACE_FAR_KM=60, PLACE_YEARS=20 · app CHANGELOG.cs.md 3.21.1 · 3.37.0: app:43f85293, d18e3f8d src/place-check.ts:300–304 (label a multi ne u hand ani pick) · strings.ts places.state.check, onMap.checkMark, dialog.dCheck -->

<a id="R4.5"></a>
## R4.5 Questions about places in Awaiting action

Only a person answers questions about places, in the app or in the terminal. The agent does not answer them. There
are three kinds of questions: **Where is** (candidates), **Location conflict** (the position on the map against the
records) and **Entry suggestion** (how facts write the place).

| Answer (app) | Terminal | What happens |
|---|---|---|
| **It is A** (B, C) | the candidate's name | The place gets the candidate's position as a position by hand. |
| **None of them** | **None of them** | The place stays off the map. |
| **Don’t know** | **Cannot tell** | The place stays off the map. |
| **Keep** | **Keep the position on the map** | The position stays and the research does not ask again about the same conflict. |
| **Yes** / **No** | **Write the facts so** / **Leave the facts as they are** | The facts are rewritten, or they stay. |

- **Limits:** the research accepts **None of them** and **Don’t know** only for the question **Where is**. An answer is
  not written when the question has changed meanwhile; the app then refreshes Awaiting action. **Accept all suggested
  (n)** takes candidate A for the question **Where is**, and keeps the position for a location conflict. **Keep all
  (n)** keeps the position for conflicts. Accepting in bulk leaves out positions by hand; those go one by one or with
  **Keep all**. One **Undo** reverts the whole bulk step. The order of the questions among the other items in Awaiting action is described in
  [R6](R6-awaiting-action.md).
- **Controls:** app: the window **Awaiting action · Places**, the group **Places**, **Answer**, **By area:** ·
  terminal: **What waits → Places to identify**;
  `strom place answer <L…> --take c1|c2|c3|keep|unknown|none|yes|no|first` with `--dry` and `--expect`
- **Since:** research 1.25.0, app 3.21.0
- **From research 1.26.0:** the small map at a question shows only the question's points and the distance from the proposal
  (app 3.22.0).
- **From research 1.26.0:**
  - the terminal says **Don’t know** and **None of them** in the app's words;
  - **Don’t know** is possible also for a **Location conflict** (the position stays, the question goes, the research
    may ask again) and for an **Entry suggestion** (the facts stay as they are). App 3.22.0 offers it there only with
    research 1.26.0. **None of them** stays only for the question **Where is**;
  - **Accept all suggested (n)** (`--take first`) takes candidate A also for a location conflict. It never overwrites
    a position entered by hand: it leaves such a conflict out.
- **From app 3.37.0:**
  - at the question **Where is** stands “The research suggests candidates; a person decides.” and the candidates
    have the badge **◆ Suggested by the research**;
  - at a **Location conflict** there is the current position with the mark of its source
    ([A6.5.9](A6-views.md#A6.5.9)). For a position from a person also “The research does not change a location set
    by hand; a person decides.”;
  - **Accept all suggested (n)** leaves out in the app all positions from a person: **Placed by hand**, **Picked from
    the map** and **Decided in the research** (“Locations placed or picked by a person (n) stay as they are: those
    only one by one or with Keep all.”).

- **From app 3.40.0 (research 1.45.0):**
  - a question about a place says whom and which years its facts concern: “About 4 people · 1890–1935”, for one person
    “About the person” with the person's name as a link. The research sends the people and the years separately; with
    an older research the line is not there;
  - packing the research's history gives way to writing, so an answer does not wait minutes for it;
  - when the research is busy all the same and says with what, the button counts down (“Again in 4 s”), under the
    candidate stands “The research is busy: another answer. The answer goes again by itself.” and the same answer goes
    again by itself as soon as the research allows, for at most 2 min. Without a word on what holds the research (an
    older research), the app refuses the answer as before.

<!-- zdroj 3.40.0: app:cf4aa826 (placeAboutOne, placeAboutMany z persons/years/person), 5633def2, b3c13976 (holding → busyWaitLine, busyRetrying, znovu sama nejvýš 2 min; bez holding jako dřív), 4f6643f5 · research:f29cb7ae waiting.place.persons (on prázdné, persons, person, years), a1e478d0, 6e0491b3 (zámek kompaktace ustoupí zápisu, 503 s holding, busy.holding) · CHANGELOG.cs.md 3.40.0 „Práce s výzkumem“, výzkum 1.45.0 „Odpovědi bez čekání“ -->
<!-- zdroj: research:src/commands/placeid.ts:345 answer (person only) · research:src/core/placeid.ts PLACE_TAKES, answerOne ~:1195 · research:src/core/waiting.ts:395–420 (v1.25.2) wait.group.places · research:src/cli/menu-waiting.ts:523–560 · app:src/waiting-places.ts placeQuestionChoices :40, bulkAcceptable :140, bulkKeepable, placeAreas · app:src/strings.ts waiting.* · app CHANGELOG.cs.md 3.22.0 · 1.26.0: research:src/core/placeid.ts answerOne (first: locating.by person vynechá; unknown u conflict a form), cs.json ui.wait.place.unknown/none (commit fe59fb40) · app:src/waiting-places.ts PLACES_UNKNOWN_ALL_SINCE, ui/waiting-places-ui.ts:645 take first -->
<!-- zdroj 3.37.0: app:9bf77959 (ověřeno na 9acab771) src/waiting-places.ts conflictOrigin (geoOrigin, originOfBy), isHandConflict (isPersonOrigin), bulkAcceptable · src/ui/waiting-places-ui.ts (who, candBadge, handNote, odznak zdroje) · strings.ts waiting.who, candBadge, handNote, places.research.pvHand -->

<a id="R4.5.1"></a>
### R4.5.1 Undoing a step

Every step with places can be undone: an answer, a removed name, a cleanup of the queue, and a one-off repair of the
place records. Undoing is a matter for a person.

- **Limits:** the last 20 steps, each separately by its identifier. A step cannot be undone when the place has changed
  since.
- **Controls:** app: **Undo** · terminal: `strom place undo <step>`
- **Since:** research 1.25.2 (in research 1.25.0 only the last step)

<!-- zdroj: research:src/core/placeid.ts UNDO_KEPT=20 (:102), undoPlaces · research:src/commands/placeid.ts:399 undo (person only) · CHANGELOG.cs.md 1.25.0 / 1.25.2 -->

<a id="R4.6"></a>
## R4.6 Places from other researches on this computer

The research does not take over coordinates or facts from other trees. It takes over only the assignment of a place
to a history region, and shows the agent the records of other researches as a proposal.

- **Limits:** research 1.24.0 takes over the assignment to a history region only when all researches have it the
  same. The same place is one that lies within 2 km, has the same parish, or the same district or county; beyond 5 km
  it is a different place. Nothing moves from the family. Research 1.25.0 shows, during identification, the parish,
  district and coordinates of the place from another research. The agent uses them only where the parish or district
  agrees.
- **Controls:** terminal: `strom history adopt --dry-run` (only with local history switched on)
- **Since:** research 1.24.0 (regions), research 1.25.0 (the proposal during identification)

<!-- zdroj: research:src/core/placeadopt.ts SAME_KM=2, OTHER_KM=5 · research:src/brief/places.ts othersRecords · research:src/core/placeid.ts PLACE_BY (adopted never written) · CHANGELOG.cs.md 1.24.0 (l.114), 1.25.0 (l.77) -->

<a id="R4.7"></a>
## R4.7 Local history

Local history is documented events in the places where the family lived. It is looked for only when a person
switches it on. For it, the research assigns places to history regions.

- **Limits:** a history task comes up only now and then: roughly every 5th session (default), sparsely roughly every
  10th, or only when no other work is left (key 3 in [R2.2](R2-lines-and-queue.md#R2.2)). Assigning places to regions
  and a place a person asked for go before the research. The history of a place covers the place and its surroundings
  up to roughly 10 km. The agent takes a history task only during `strom run` or `strom task next --history`, not on
  its own in a conversation. A place that cannot be assigned is marked as not located.
- **Controls:** app: **History of places**, **Find local history…**, **Assign region**, the states **Local history:
  waiting**, **Local history: searching**, **The research could not locate the place** · terminal: **Settings → The
  agent working alone → History**; `strom config set experiments.history on`, `strom history place <L…>`,
  `strom history map "<place>" --region <id>[:<from>-<to>]` (once for each region the place belonged to) or
  `--unlocated --why "…"`, `strom history list --event <id>` (one event of history)
- **Since:** research 1.22.0; `history list --event` 1.33.0
- **From research 1.42.0:** history can be planned as tasks of the queue ([R4.7.1](#R4.7.1), [R4.7.2](#R4.7.2)), the
  research can look only for what is planned ([R4.7.3](#R4.7.3)), and many events can be deleted, restored or hidden at
  once ([R4.7.4](#R4.7.4)). The same from the app: the window **History of places**
  ([S4.8](S4-research-from-the-app.md#S4.8)).

<!-- zdroj: research:src/core/pastevents.ts PACE_EVERY (:2621), experiments.historyPace · research:src/core/placehistory.ts · research:src/commands/history.ts place, map --unlocated, adopt · research:assets/lang/cs.json ui.alone.title, ui.alone.history · app:src/strings.ts history.* (v3.21.2 :13121–13235) · CHANGELOG.cs.md 1.22.0 (l.229) · 1.33.0: research:926375ea history list --event · c50f80f5 history map bez --region (nápověda celého řádku) · strom help history map, history list -->

<a id="R4.7.1"></a>
### R4.7.1 History tasks in the queue

History is looked for in tasks of the research's queue. Each task belongs to one region or one place; the app shows
a region's and a place's task with its number (T…) and state.

| Task | What it looks for | When it arises by itself |
|---|---|---|
| region search | the history of a region in the years someone of the tree lived in it | with regional history on, when the region has not been searched yet |
| filling years | the region's years the search has not gone through yet (the tree grew into more years) | at a finished region, when years are added |
| filling kinds | kinds of events added to the search ([A6.3.2](A6-views.md#A6.3.2)) | after a kind is added |
| local history | the place and its surroundings up to roughly 10 km | only with **Local history by itself** ([R4.7.3](#R4.7.3)) |
| place mapping | the places of the facts to regions | whenever there are places without a region |

- **Limits:**
  - a history task comes up by the frequency of the history (key 3 in [R2.2](R2-lines-and-queue.md#R2.2)): roughly
    every 5th session, sparsely every 10th, or only when no other work is left; a task **first** goes ahead
    ([R4.7.2](#R4.7.2));
  - a task a person cancelled is not raised again by the research itself; the region or place then waits until a person
    plans it, returns it to the queue or asks for a new search. A task cancelled by the agent carries no such weight;
  - **Local history by itself** raises no task for a place whose last task was cancelled (by anyone) until a person
    asks for the place again.
- **Controls:** app: the row of a region and a place in the window **History of places**
  ([S4.8.3](S4-research-from-the-app.md#S4.8.3)), the **Queue** with the kind **History**
  ([S4.2.4](S4-research-from-the-app.md#S4.2.4)) · terminal: `strom task list --kind history`, `strom history status`
- **Since:** research 1.42.0 (a cancelled task not raised by itself; tasks at regions and places in the app); history
  tasks research 1.22.0

<!-- zdroj: research:65cf0c95 src/core/pastevents.ts raiseHistoryTasks (:3236 droppedBy person ≥ redo → nic), src/core/model.ts:998 Task.droppedBy, src/commands/tasks.ts:2071 (drop člověkem → droppedBy person), src/core/placehistory.ts raisePlaceTasks (:736 jen historyPlacesAuto a ne planned; dropped kýmkoli ≥ redo → nic), src/core/live.ts:3142 droppedOf · app:strings.ts history.taskWhat (hledání regionu, doplnění let, doplnění druhů, dějiny místa a okolí), queueBackMapping · CHANGELOG.cs.md výzkum 1.42.0 „Dějiny podle plánu člověka“ -->

<a id="R4.7.2"></a>
### R4.7.2 Plan, first, park, cancel

The search for the history of a region or a place can be planned as a task. The task can then be put first, parked
or cancelled like other tasks of the queue.

- **Plan** puts the task in its usual place in the queue. The task is made also where a person cancelled one before,
  and also while the research looks only for what is planned. A task that lives (waiting, running, parked) stays; no
  new one is added.
- **First** puts the task at the start of the whole queue, right after the task running now (several tasks first: the
  newest first); the next session takes it. **Back to its usual place** returns it.
- **Park:** until a date or without one, with a reason or without. **Back to the queue** returns it.
- **Cancel task** cancels only that task: the region or place stays and can be planned again any time. **Do not search
  for this tree** is another choice: the region is not searched for the tree at all, nor its years and kinds; what was
  found stays.
- **Limits:**
  - a finished region or place is searched again only on an explicit word (`--redo`); what was found stays. Without
    it the research refuses (the app: "The search is done already.");
  - a place without a region cannot be planned: assign a region first (`strom history assign`). The local history from
    a place's card in the app ([R4.7](#R4.7)) needs no region;
  - a task already running changes neither its order, parking nor cancelling;
  - planning is the person's word: the agent does not give it.
- **Controls:** app: ⋯ of a region and a place in the window **History of places**
  ([S4.8.4](S4-research-from-the-app.md#S4.8.4)) · terminal: `strom history plan --region <id>` (`--gaps`: only the
  years not looked through), `strom history plan --place <L…>`, `--first` (first), `--redo` (a finished one again);
  `strom history first <region>`; `strom task order <T…> --default` (back to its usual place),
  `strom task park <T…>`, `strom task drop <T…>`, `strom task wake <T…>`
- **Since:** research 1.42.0; `strom history first` research 1.22.0 (from 1.42.0 first in the whole queue)

<!-- zdroj: research:65cf0c95 src/commands/history.ts plan (planRegion, planPlace; --region, --place, --gaps, --first, --redo), 73939b73 src/core/queue.ts (own next i pro úkoly dějin, víc next nejnovější první), askFirst, askPlace firstInQueue, planPlace bez regionu → history.region (nápověda strom history assign), skrytá --without-region jen pro POST /history/place · src/core/live.ts:7469 (úkol i po zrušení, i v planned) · strom help history plan, history first · app:strings.ts history.errTaskDone „Hledání je už hotové.“, taskRunning, taskCancelHint, skipHint · dirigent:spec/171 O4, O-E, prace/1206-vyzkum-171-n1n3 N1, N3 -->

<a id="R4.7.3"></a>
### R4.7.3 What the research looks for by itself: Automatically or Only what is planned

The option `experiments.historyMode` decides whether the research looks for history by itself, or only for what a
person plans.

| Option | What the research looks for |
|---|---|
| **Automatically** (`auto`, default) | regions, their years and kinds not looked through, with **Local history by itself** also places, by the frequency of the history |
| **Only what is planned** (`planned`) | only planned tasks ([R4.7.2](#R4.7.2)); it still maps places to regions by itself |

- **Local history by itself** (`experiments.historyPlaces`): the research itself picks the places with the most people
  of the tree (only places with a location, at most 3 in progress at a time) and looks for their history and
  surroundings. It applies only with **Automatically**.
- **Limits:**
  - switching to **Only what is planned** does not cancel tasks already in the queue; they can be cancelled in the
    **Queue**;
  - planned tasks take their place in the queue by the frequency of the history, except a task first;
  - anyone (the agent too) may switch to **Only what is planned**; back to **Automatically** and turning on **Local
    history by itself** only a person (the search uses up sessions);
  - the option applies to all researches on this computer, with `--for-tree` to one tree only; the tree's value wins.
- **Controls:** app: **Searching** in the window **History of places** ([S4.8.5](S4-research-from-the-app.md#S4.8.5)) ·
  terminal: **Settings → The agent working alone → History → What is looked for**;
  `strom config set experiments.historyMode planned`, `strom config set experiments.historyPlaces on`
- **Since:** research 1.42.0; `experiments.historyPlaces` research 1.22.0

<!-- zdroj: research:65cf0c95, 84e429e7 src/core/config.ts:278, :434–436 experiments.historyMode (auto | planned; planned je kohokoli, auto zpět jen člověka; --for-tree, hodnota stromu vyhrává), historyMode() :1096 · src/core/placehistory.ts:736 raisePlaceTasks (AUTO_OPEN, coords, řazení podle počtu osob) · src/core/live.ts:7563–7580 POST /experiments {historyMode} · research:assets/lang/cs.json ui.history.menu.mode „Co se hledá“, ui.history.mode.auto/planned, ui.consent.history.mode · app:strings.ts history.modeAutoNote, modePlannedNote, placesSelfNote (app:104ddd51: „s polohou na mapě … nejvýš 3 rozpracovaná najednou … Místo se zrušeným úkolem sám znovu nevybere.“), planOnlyQueued, pacePlanned · prace/1206-vyzkum-171-most „Jak vyzkoušet“ 3 (menu Dějiny [4] Co se hledá) -->

<a id="R4.7.4"></a>
### R4.7.4 Deleting, restoring and hiding many events at once

An event of history can be deleted, restored, hidden and shown again one by one and in whole groups.

| Command | What it affects |
|---|---|
| `strom history delete <event> …` | the chosen events (at most 500, also from a file `--events-from`) |
| `strom history delete --region <id>` | all events of the region's catalogue |
| `strom history delete --place <L…>` | the local history and the local events from records at the place; never an event of a region |
| `strom history restore <event> …`, `--all` | the chosen events or all a person deleted |
| `strom history hide` / `show <events> --tree` or `--place <place>` | many events in the whole tree or at a place (at most 500) |
| `strom history hide` / `show --region <id>` | everything of the region |

- **Limits:**
  - an event of a region or a place is deleted from its catalogue, which every research on this computer shares: it
    disappears from all trees. A local event from records (L…) disappears only from this tree;
  - the research does not write a deleted event again until a person restores it; the same kind and years only from a
    page at another address. A catalogue emptied this way is not searched again (a new search:
    `strom history plan --redo`);
  - deleting a whole region or place asks in the person's terminal with the number of events; without a terminal (a
    script) only with `--yes`, otherwise nothing is deleted. The agent may not delete, not even with `--yes`;
  - `restore --all` restores without asking; hiding does not ask (it can be undone);
  - an event the research took back (`strom history retract`) is not deleted by a person: restoring leaves it as it is;
  - an unknown event in the list is reported, the others are done.
- **Controls:** app: **Select** in the detail of a region and a place, **Delete everything of the region…**, **Delete
  everything at the place…**, the tabs **Hidden** and **Deleted** ([S4.8.2](S4-research-from-the-app.md#S4.8.2)) ·
  terminal: the commands in the table
- **Since:** research 1.42.0; deleting and restoring one event at a time research 1.22.0

<!-- zdroj: research:65cf0c95 src/commands/history.ts delete, restore, hide, show (--region, --place, --events-from, nejvýš 500, refuseDeleted), 8d378474 (bez TTY jen --yes, rc 3; agent rc 4; most posílá --yes sám; restore --all bez otázky; hide/show bez otázky) · strom help history delete, restore, hide, show · CHANGELOG.cs.md výzkum 1.42.0 „Víc událostí najednou“, 1.22.0 (smazaná událost se znovu nezapíše) -->
