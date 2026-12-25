<a id="A5"></a>
# A5 Tree check

What the app watches in a tree, with what thresholds, and what can be done with a finding: fix it, mark it **Not an
error**, or let the research assess it. Describes the Strom app 3.21.2 (and the research 1.25.2); what came later
carries its version number. The **Tree check** with its report and AI checks ([A5.1](#A5.1) to [A5.1.9](#A5.1.9)), the
checks of houses ([A5.10](#A5.10)) and `strom health` with `strom audit` ([A5.9](#A5.9), [A5.9.1](#A5.9.1)) describe
the app 3.33.0 and the research 1.38.0, as does the explanation of each check ([A5.11](#A5.11) to [A5.13](#A5.13)).
The research has its own check `strom check` ([R5](R5-conflicts.md)). It is not described here, except where the two
agree.

**What happens during the Tree check:**

1. The choice **Tree check** sets the scope: the whole tree, a direction or a person ([A5.1.2](#A5.1.2)). For a tree
   with the research running it offers the AI checks too ([A5.1.6](#A5.1.6)).
2. **Start check** (without AI checks **Create report**): the app at once works out the data check and the built-in
   checks ([A5.11](#A5.11)), in the browser, without AI and free.
3. At the same time it asks the running research for its rows and steps ([A5.12](#A5.12)). The research works them
   out itself, without an agent; the app waits at most 4 s.
4. From both it puts together the report: the summary, what holds the tree back, the suggested steps in a fixed
   order, the data issues and the rows of the checks ([A5.1](#A5.1)).
5. With AI checks ticked it sends the research one task at the start of the queue. The research agent does it in its
   next session and uses the AI subscription for it ([A5.13](#A5.13)). The findings show in the report as they come.

- **What is stored:** the report in the tree's data: the scope, the counts, the rows of the checks and the steps. The
  tree keeps the new report and one earlier one ([A5.1.5](#A5.1.5)), from app 3.39.0 two of each scope
  ([A5.1.10](#A5.1.10)). The list of data issues is not stored; it is
  worked out again each time the report opens. The AI check, its findings and the decisions on them are in the
  research (report C…); the report in the app only points to it.
- **What does not change:** neither the tree nor the research. A fix is made by a person, or by the agent only after a
  finding is accepted, as a task in the queue ([A5.1.8](#A5.1.8)).

<a id="A5.1"></a>
## A5.1 The check and its findings

The **Tree check** goes through the tree and puts together a report: what holds the tree back, which steps it
suggests and which data issues it found. It does not change the tree. It keeps the report in the tree's data
([A5.1.5](#A5.1.5)).

| Report section | What it shows |
|---|---|
| **Summary** | one sentence: "The check found nothing holding the tree back.", "The check suggests 3 steps.", or "Nothing holds the tree back; the data issues have items to review." |
| **What holds the tree back** | unconnected families ("2 families are not connected with the tree", **Structure ›**) and the steps the research is stuck on ([A5.1.4](#A5.1.4)) |
| **Suggested steps** | what to do and in what order ([A5.1.3](#A5.1.3)) |
| **Data issues** | the findings of the data check ([A5.2](#A5.2) to [A5.6](#A5.6), [A5.10](#A5.10)) |
| **AI findings** | the research's AI check at work and its findings to accept or dismiss ([A5.1.7](#A5.1.7), [A5.1.8](#A5.1.8)) |
| **Built-in checks** | a row for each check with its result ([A5.1.3](#A5.1.3), [A5.1.4](#A5.1.4)) |
| **Since the last check** | what changed since the last report of the same scope ([A5.1.5](#A5.1.5)) |

Each finding in **Data issues** has a severity:

| Severity | Subsection | Meaning |
|---|---|---|
| error | **Errors** | the data contradict each other or are broken ([A5.2](#A5.2), [A5.3](#A5.3), [A5.4](#A5.4)) |
| to check | **To check** | an unusual value, unlikely but possible; worth checking |
| info | **Leads** | "Not errors. Leads that may help the research." ([A5.5](#A5.5), [A5.6](#A5.6)) |

- **Limits:**
  - The data check runs every time the report is opened. The findings in **Data issues** are always from that
    moment.
  - Above the findings stand a summary ("2 errors, 1 to check, 3 leads."), **Fix all (n)** ([A5.1.1](#A5.1.1)) and the
    choice **All** · **Errors** · **To check** · **Leads** with counts. A choice without findings shows "Nothing to
    review."
  - Findings of the same kind form a group, sorted by severity, size and name. Only a group with an error is open.
    Over 50 findings, more are shown 20 at a time. On a phone (up to 640 px) **Leads** are collapsed when there are
    errors or findings to check too.
  - Placeholder persons are not reported. A finding marked **Not an error** ([A5.7](#A5.7)) is neither counted nor
    shown.
  - A read-only tree only shows findings ("The tree is read-only. Findings can be viewed but not fixed or marked.").
    The report can be read, its steps cannot be started. For a tree other than the open one, a fix or a mark opens the
    tree first.
  - **From app 3.27.0:** the severity formerly called "warning" is called **to check**, in summaries and counts too.
    The Table view shows findings right in the cells, and a finding marked **Not an error** as **unusual**
    ([A6.7.5](A6-views.md#A6.7.5)).
  - **From app 3.27.0:** the section of errors and findings to check is called **To check** (formerly **Problems**).
    A tree without them has "Nothing to check", with leads "Nothing to check. 3 leads."
  - **From app 3.28.0:** **To check** holds the group **Shared events**: copies of one shared event whose common
    details differ, with **Make all match…** and **Separate the differing copy**
    ([A10.3](A10-shared-events.md#A10.3)).
  - **From app 3.33.0:** errors have their own subsection **Errors**. **To check** keeps the findings to check.
  - **From app 3.33.0:** in view mode the **Tree check** does not open, not by a key or a link either;
    the **Tree overview** has no section **Data quality** ([A9.9](A9-using-the-app.md#A9.9)). From app 3.39.0 a
    saved report can be read in view mode ([A5.1.10](#A5.1.10)).
  - **From app 3.39.0:** **Actions** have **Tree check** instead of **Data quality**; the counts read the same
    everywhere ("2 errors, 7 to check · 11 leads") and a tree with only leads has the summary "The check found nothing
    holding the tree back." ([A5.1.10](#A5.1.10)).
- **Controls:** **Actions › Tree check** ([A5.1.10](#A5.1.10)); **Tree overview → Data quality → Tree check**
  ([A5.8](#A5.8)): **Check the tree…** (only in the open tree) and **Reports ›**. Straight to **Data issues** lead
  **Show in the report ›** and "n leads ›" (only **Leads**) in the block **Data issues** and the card with errors in
  **Where to focus**. Checking a person and a direction: [A5.1.2](#A5.1.2).
  From app 3.27.0 also **Data quality ›** in a finding's bubble in the Table view: it opens **Data issues** at that
  finding's group (for a finding marked **Not an error** at the list of marked findings).
  After an import and after a merge: [A5.4](#A5.4).
- **Since:** app 1.0.0; the sections **Problems** and **Leads** app 3.17.0; the name **to check** and the link from the
  Table view app 3.27.0; the section **To check** and "Nothing to check" app 3.27.0; the **Tree check** with its
  report and the subsection **Errors** app 3.33.0 (formerly the dialog **Tree validation**)

<!-- zdroj: app:src/validation.ts:83 validateTreeData, :1370 groupValidationIssues · strings.ts treeManager.valProblems, valLeads, leadsIntro, valReadOnly, valShowMore · 3.27.0: app:59a8eed0 strings.ts treeManager.validationWarnings „k ověření“, summaryErrors, summaryNoErrors, treeOverview.countWarnings · src/ui/table-view/table-bubble.ts (Kvalita dat ›) · table.sev.* · commit e530019b · „K ověření“: strings.ts treeManager.valProblems, commit 79764eba; „Nic k ověření“: validationPassed, summaryLeadsOnly, commit b1cbe546 (T54 G15) · 3.33.0: app:988b0f86 src/tree-health.ts buildBuiltinReport, healthSummary · src/ui/tree-health-ui.ts openTreeHealthReport (validateTreeData při každém otevření, storeHealthReport), oddíly secSummary…secCompare, holdsParts · src/ui/tree-health-errors-ui.ts (LONG_GROUP 50, GROUP_STEP, isPhone 640 px, chipy filterAll/filterErrors/filterWarnings/filterLeads, pododdíly error/warning/trace, nothingToCheck) · src/ui/tree-overview.ts health, health-report, validation, validation-leads · strings.ts health.* · CHANGELOG.cs.md 3.33.0 „Kontrola stromu“ · commity 2ecf9e43, 1b446bf4 · režim prohlížení: app:ae207f3a src/ui/tree-health-dialog-ui.ts guardEdit('check'), tree-overview.ts BROWSE_HIDDEN quality -->

<a id="A5.1.1"></a>
### A5.1.1 One-click fix

Some findings have a button **Fix**; the summary above the findings has **Fix all (n)** for all findings that can be
fixed. A fix is one step back ("a tree check repair") and is written into the change history.

- Under **Fix all (n)** stands what is fixed, with counts, only for the kinds the tree has: "Fixes: broken links
  between people and unions (2); a union of a person with themselves – removed (1); a duplicate union – merged into
  the first, children kept (1); a place written several ways – unified to the most used spelling (3). Other findings
  stay unchanged." In a read-only tree neither the button nor the line is there.
- **From app 3.33.0:** **Fix** and **Fix all (n)** are in the report's section **Data issues**; the step back is
  called "a tree check repair" (formerly "fix from validation").

| Finding | What the fix does |
|---|---|
| Reference to a non-existent record, a participant without a person | removes the reference |
| A parent without a reference to the child, a child to the parent, a person to the partnership | adds the missing reference (parents only to a child with fewer than 2 parents) |
| Self-partnership | removes it |
| Duplicate partnership | keeps the first, moves the children to it |
| One place written several ways | rewrites all spellings to the most frequent one |

- **Since:** app 1.1.0; fixing places 1.10.0; the line under **Fix all (n)** app 3.27.0

<!-- zdroj: app:src/data.ts:4071 FIXABLE_TYPES, :4097 repairValidationIssue · strings.ts treeManager.valFix, valFixAll · řádek: src/ui/tree-stats.ts fixAllNoteText (orphaned*/missing* → links, selfPartnership, duplicatePartnership, placeSpelling), strings.ts treeManager.valFixAllNote, jen bez ro, commit 79764eba (T54 G15) · 3.33.0: app:988b0f86 src/ui/tree-health-errors-ui.ts validation-fix-all-btn, fixAllNoteText · strings.ts undo.repairedIssue „oprava z Kontroly stromu“ -->

<a id="A5.1.2"></a>
### A5.1.2 Scope and where the check starts

**Check the tree…** opens the choice **Tree check**: the tree's name, the number of people (for a tree from the
research "· research linked"), **Scope**, the list **Built-in checks** ("Always on, no AI, free, instant.") and the
section **AI checks** ([A5.1.6](#A5.1.6)). **Create report** runs the check and opens the report; with an AI check
ticked the button is called **Start check**.

| Scope | What the check goes through |
|---|---|
| **Whole tree** | the whole tree (default) |
| **Direction ▾** ("Choose a direction") | the person of a research direction and their ancestors, or their descendants; for a one-person direction the person, their parents, children and partners |
| **Person ▾** ("Choose a person for the check") | one person |

- **Limits:**
  - **Direction ▾** is only there for a tree from the research that has directions and is running now. **Person ▾** works only
    in the open tree, not in saved HTML ([A7.7](A7-book-pages-and-export.md#A7.7)).
  - A narrower scope narrows **Data issues**, **Completeness and evidence** and the number of people. **Structure**,
    **Data safety**, **Places to identify** and **Houses** stay for the whole tree. Research rows for the whole tree
    carry "whole tree" ([A5.1.4](#A5.1.4)).
  - A direction whose person the tree does not know is checked as the whole tree.
  - A person without a research number (P…) has no research rows.
  - The list **Built-in checks** has **Houses** only in a tree with house numbers ([A5.10](#A5.10)).
  - A report after an import or a merge also has the scope **What the import added** or **What the merge added** in
    the choice (**Check again…**) ([A5.4](#A5.4)).
- **Controls:**
  - **Tree overview → Data quality → Tree check → Check the tree…**;
  - in the person menu **Check this person…** (scope **Person**);
  - on the person page in the research section **Person check ›** with "last check 12 Mar 2025" when the person
    already has a report (scope **Person**);
  - in a direction's **⋯** menu **Check the direction…** (scope **Direction**).
  - from app 3.39.0 **Actions › Tree check** › **Check…**; on the person page the row **Person check** with
    **Check…** ([A5.1.10](#A5.1.10)).
  - **Check this person…** and **Person check ›** are only there for a tree from the research, not in saved HTML
    and from app 3.33.0 not in view mode either ([A9.9](A9-using-the-app.md#A9.9)).
    **Check this person…** is not there for a placeholder person. The saved person page has no row.
- **Since:** app 3.33.0

<!-- zdroj: app:988b0f86 src/ui/tree-health-dialog-ui.ts openTreeHealthDialog, healthDialogHtml (seg tree/line/person, line jen meta.research && treeLines, person disabled !active, builtinsTitle, builtinsNote, dlgSub), healthCheckAgain · src/ui/tree-health-ui.ts scopePeople, healthFacts (people → errors, noSource, persons) · src/tree-health.ts healthSourcesFor (narrowing errors, evidence, ancestors; safety, places, houses celý strom) · app:63230199 src/ui/tree-health-dialog-ui.ts (srcHouses jen hasNumberedHouse) · app:33725830 strings.ts health.startCheck · ověřeno na app:c10e7295 · src/research-health.ts healthBuiltinScopeParam (person:P…, line:G…) · src/ui/research-directions-ui.ts directionPersonIds, directionHealthItem · src/ui/context-menu.ts menuPerson · src/ui/card-signals-ui.ts · src/ui/person-page-ui.ts health:person, pageRow, pageLast · strings.ts health.scopeLabel, segTree, segLine, segPerson, pickLine, pickPerson, menuPerson, menuLine, pageRow, createReport · commit 1b446bf4 -->

<a id="A5.1.3"></a>
### A5.1.3 Built-in checks and suggested steps

The app's built-in checks always run. Each has a row in the report; where it found something, it gives a suggested
step.

| Check | Row in the report | Suggested step · button |
|---|---|---|
| **Data issues** | counts ("… (without "not an error")"), **Data issues ›** | "3 errors in the data" · **Show errors**; errors only, not findings to check and leads |
| **Completeness and evidence** | "without a source 12 of 80 people", **Data quality ›** | "12 people without a source" · **Show in tree** |
| **Structure** | "24 unions · 2 unconnected parts", or "24 unions. All people are connected into one family.", **Data quality ›** | "Unconnected parts: 2" · **Split into families** |
| **Data safety** | "backup file 4 Feb 2025", "not saved to a file yet", or "unknown on this device" | "The tree has not been saved to a file for 40 days" · **Save a backup** |
| **Ancestor coverage** | "from Jan Horák: great-grandparents 5 of 8 known", "from Jan Horák: no known generation has a gap", or "no person chosen", **Ancestors ›** | "Grandparents of Jan Horák: 3 of 4 known" · **Show ancestors** |
| **Places to identify** | the number of places without a location, or "every place has a location", **Places ›** | "4 places without a location" · **Identify places** |
| **Houses** | "every house with history has a location", or "2 to check, 1 lead", **Data issues ›** ([A5.10](#A5.10)) | – |

- **Limits:**
  - **Data safety** gives a step from 30 days without saving to a file, and only when the tree has unsaved changes.
    The days count from the last save to a file, otherwise from the tree's creation. In saved HTML the state is
    unknown.
  - **Ancestor coverage** looks for the first generation with ancestors missing. In the scope **Person** it counts
    from the person checked, in the scope **Direction** from the direction's start person, otherwise from the person
    in focus in the open tree, and without one from the default person. The step is only up to the
    great-grandparents (3rd generation).
  - **Houses** is there only in a tree with house numbers. It counts the findings of the house checks as **Data
    issues** shows them, without findings marked **Not an error**.
  - Order of steps: data safety first, then what holds the research back, then reliability, last growing the tree:
    backup · direction stuck · old requests · decisions · empty queue · data issues · Strom fixes · verifying a direction ·
    research consistency · people without a source · branch ends · materials · ancestors · places · unconnected
    parts. The research's steps are in [A5.1.4](#A5.1.4). After a finished AI check the AI may change the order
    ([A5.1.9](#A5.1.9)).
  - The first 10 steps are shown, more behind "and 4 more steps ›".
- **In the choice:** the list **Built-in checks** in the choice **Tree check** ([A5.1.2](#A5.1.2)) names the checks
  in this order: **Data issues**, **Completeness and evidence**, for a tree from a research that sends its rows the 10
  rows of the research from **Certainty of research facts** to **Tree growth** ([A5.1.4](#A5.1.4)), then
  **Structure**, **Data safety**, **Ancestor coverage**, **Places to identify** and, in a tree with house numbers,
  **Houses**. With the research's rows that is 16 items (17 with houses), without them 6 (7). Since app 3.37.0 the
  research's rows in the list are greyed when the research is off.
- **Controls:** what each check looks for and what can be done with a finding: [A5.11](#A5.11).
- **Since:** app 3.33.0

<!-- zdroj: ve volbě: app:c10e7295, a4d0487a src/ui/tree-health-dialog-ui.ts healthDialogHtml (app: secErrors, srcEvidence, srcStructure, srcSafety, srcAncestors, srcPlaces, srcHouses jen hasNumberedHouse; withResearch part ok|off: app[0..1] + RESEARCH_HEALTH_ROWS + app[2..]; off zašedlé bb85891d, v3.37.0; researchRows 1b446bf4, v3.33.0) · src/research-health.ts RESEARCH_HEALTH_ROWS (10) · strings.ts health.builtinsTitle, builtinsNote -->
<!-- zdroj: app:988b0f86 src/tree-health.ts HEALTH_BACKUP_DAYS 30, HEALTH_STEPS_SHOWN 10, ANCESTOR_STEP_MAX_GEN 3, STEP_ORDER, buildBuiltinReport, healthSteps (errors jen report.errors.errors) · src/ui/tree-health-ui.ts healthFacts (fileCopyAt ?? createdAt, hasUnsavedChanges, isViewMode → null, ancestorGenerations, collectPlaces), rootOf (focus, defaultPersonId) · strings.ts health.src*, step*, link*, moreSteps · commit 2ecf9e43 · app:44031fb6 src/tree-health.ts healthScopeRoot (osoba, linie personIds[0]), src/ui/tree-health-ui.ts rootOf · app:63230199 src/tree-health.ts HEALTH_SOURCES houses, healthSourcesFor (count overlap + noTown, traces noLocation), src/ui/tree-health-ui.ts healthFacts houses (hasNumberedHouse, shown.issues), case 'houses' (linkErrors), strings.ts health.srcHouses, srcHousesOk, srcHousesValue · ověřeno na app:c10e7295 -->

<a id="A5.1.4"></a>
### A5.1.4 The research's rows and steps

For a tree from the research that is running and can do it, the research adds its own rows and steps to the report.
The app asks it for them at every check and waits at most 4 s.

| Row | What it shows |
|---|---|
| **Certainty of research facts** | "8 facts to confirm" / "all confirmed" |
| **Awaiting action and task audit** | requests sent over 30 days ago and tasks with an audit finding / "nothing old" |
| **Directions and queue** | directions, how many are stuck, open and parked tasks of the queue |
| **Strom fixes** | "2 waiting" / "none waiting" |
| **Verification against originals** | citations without a page and without an image / "every citation has a page and an image" |
| **Decisions** | "3 waiting" / "none waiting" |
| **Branch ends** | "6 not searched" / "all searched" |
| **Material and batches** | unsorted in batches and without a person / "everything sorted" |
| **Research consistency** | errors and warnings of `strom check` / "no problems" |
| **Tree growth** | "in 30 days +12 people, +40 facts, +9 sources" |

| Research step | Why | Button |
|---|---|---|
| "Direction Horákovi is stuck" | "No task of the direction is moving." | **Open**: the conversation with the direction's agent; when the direction has tasks waiting, the direction's **Awaiting action** |
| "2 requests sent over 30 days ago without an answer" | "An answer may have come by post or email." | **Record the answer** |
| "3 items wait for a decision" | "Hypotheses, conflicts and imports the research does not decide alone." | **Open** |
| "The research queue is empty" | "The agent has nothing to work on." | **Open the research** |
| "2 Strom fixes wait" | "Repairs the research offers for the tree's data." | **Run the fix** |
| "5 facts to verify against originals · direction" | "Facts taken from indexes, not from the original record." | **Verify the direction** |
| "Research consistency: 2 problems" | "The research's own check found records that do not fit together." | **Open the research** |
| "6 branch ends not searched" | "People at the end of a branch whose records have not been looked for." | **New direction** |
| "4 materials not sorted" | "Files and batches without a person." | **Open Materials** |

- **Limits:**
  - A direction is stuck when it is active and has no task in the queue. An empty queue is a step only with an active
    direction.
  - The research sends at most 10 steps. A stuck direction, old requests, decisions and an empty queue also go into
    **What holds the tree back** (**Suggested steps ›**).
  - In a narrower scope, **Strom fixes**, **Material and batches**, **Research consistency** and **Tree growth** are
    for the whole tree (the row carries "whole tree").
  - An archive and the sample research have no directions, queue, requests, direction verification, branch ends or
    task waiting.
  - Without research rows the choice says why: "The research's own checks come with a newer Strom Research." (the
    research cannot do it), when the research is not running the mark **Research off · Switch on** with "The research’s
    own checks complete once the research runs." (since app 3.37.0; after switching on only the research's checks
    complete, [S1.11](S1-connecting-app-and-research.md#S1.11)), for a tree without research "More built-in checks come with a linked Strom Research."
  - When the research is not running, a research step has its button disabled ("The research is not running now.").
    After an import the check is not sent to the research.
- **Controls:** terminal `strom health` ([A5.9](#A5.9)); connecting with the research
  [S1](S1-connecting-app-and-research.md); what each row looks for and what can be done with a finding:
  [A5.12](#A5.12).
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:988b0f86 src/research-health.ts HEALTH_FEATURE 'health', researchHealthRows (wholeTree fixes, material, consistency, growth), healthBuiltinScopeParam (import → null), HEALTH_BUILTIN_TIMEOUT_MS 4000, fetchResearchHealthBuiltin GET /health/builtin, parseResearchHealthBuiltin steps.slice(0, 10) · src/ui/tree-health-ui.ts healthResearchPart (none/off/old/ok), researchStepRow (actWork/actOpen…), researchOff · src/ui/tree-health-dialog-ui.ts builtinsMore, builtinsWhyOld, builtinsWhyOff · strings.ts health.srcConfirm…srcGrowth, stepLineStuck…stepMaterial, act* · research:d8742230, 3f541f54, 818a015b src/core/health.ts builtin, stepsOf (stuck = active && queued 0, queue-empty jen s aktivní linií, archive), SENT_OLD_DAYS 30, STEPS_MAX 10 · src/core/live.ts GET /health/builtin, BRIDGE_FEATURES health · CHANGELOG.cs.md 1.38.0 „Kontrola stromu“ -->

<a id="A5.1.5"></a>
### A5.1.5 Older reports, print and Save HTML

The report is kept in the tree's data, so it also goes into the backup and JSON. The tree holds the new report and
one before it.

- **Limits:**
  - It is kept only for the open tree that is not read-only. Otherwise the report's footer says "The report is not
    kept: the tree is read-only or not open." Keeping it has no step back.
  - **Since the last check** compares the report with the last report of the same scope: "Last check 4 Feb 2025:
    errors 3 → 1, to check 5 → 5, leads 2 → 4, 1 new step, 2 steps gone.", "… no change.", or "This is the first
    check."
  - **Older reports ▾** shows the kept reports ("4 Feb 2025 · whole tree · built-in · 3 suggested steps"), otherwise
    "No older report." An older report has its steps read-only ("An older report from 4 Feb 2025; the current state
    may differ.") and does not show data issues ("The data issues of an older report are not kept; checking again
    shows the current ones.").
  - Dates in the report have no year when they are from this year ("12 Mar").
  - **From app 3.39.0:** instead of **Older reports ▾** there is the list **Reports** with two reports of each scope,
    and an older report has **Open the current one** ([A5.1.10](#A5.1.10)).
  - **Save HTML** saves the file "Tree check – Horákovi – 2026-03-12.html" without buttons and with all sections
    expanded. It replaces the names of living people with "…" and adds "Living people are hidden as the output
    settings say." Who is a living person: [S11.1](S11-protecting-living-people.md#S11.1).
  - **From app 3.33.0:** a report with an AI check is kept with it: its row in **Older reports ▾** has "built-in + AI"
    and an older report shows the findings of its own AI check without actions ([A5.1.8](#A5.1.8)). Two reports of
    one day also have the time in their rows.
  - **From app 3.33.0:** **Save HTML** protects the living by **Settings › Data and privacy › Protecting living people
    in outputs** ([S11.3](S11-protecting-living-people.md#S11.3)) and the one rule of who is living, with the birth
    year inferred from the tree too. With **Full details** it leaves no name out and the sentence is missing. Every
    other mode replaces the whole name of a living person with "…".
  - **From app 3.36.0:** **Print** prints the same protected document as **Save HTML**, never the window with full
    names. The living are named in the file and in the print by the mode from Settings as in the other text outputs
    (**Leave out the living** as **Hide names**); "…" stays only where the mode leaves no name. Instead of the
    sentence on hidden people the document has the line "The output includes 3 living people: Initials + birth
    year". The report's window with living people has the line "Print and Save HTML: The output includes 3 living
    people: Initials + birth year · default from Settings". The report's lines come from the protected tree: under
    **Hide names** without the birth year of the living, under **Leave out the living** without a finding that
    concerns only living people ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Controls:** in the report's header **Older reports ▾** (from app 3.39.0 the list **Reports**), **Print**, **Save HTML**, **Check again…**; on a phone in
  the menu **…**. **Check again…** on a report after an import keeps the scope **What the import added**, with
  **Whole tree** a click away. An import without people of its own (a JSON file into a new tree, for example) is
  checked again as the whole tree.
- **Since:** app 3.33.0; protected print and names of the living by the mode app 3.36.0

<!-- zdroj: 3.36.0: app:de24f68d src/ui/tree-health-dialog-ui.ts healthReportFile (privacyCountText), printHealthReport (iframe srcdoc), healthPrivacyLineHtml (outputsLine, originSettings) · src/tree-health-file.ts healthLivingReplacements (namedAsLiving, textPrivacyMode; „…“ bez jména) · strings.ts health.outputsLine, privacy.outputCount, outputOmitted (livingHidden odstraněno) · 64a62a22 src/output-privacy.ts OUTPUT_STEPS treeHealth (textNames) · dirigent:spec/151 O2, N12; spec/166 K1.5 -->
<!-- zdroj: app:988b0f86 src/tree-health.ts keepHealthReports (nová + jedna před ní), sameScope, compareReports, sanitizeHealthReports · src/data.ts storeHealthReport (bez undo) · src/ui/tree-health-ui.ts healthDay (letos bez roku), stored, older (at > 0), olderNote, olderErrors, footStored, footNotStored · src/ui/tree-health-dialog-ui.ts openOlderHealthReports, saveHealthReportHtml (fileName, livingHidden, saved), moreActs · strings.ts health.olderReports, olderRow, olderNone, print, saveHtml, checkAgain, compareLine, compareSame, firstCheck · commit 1b446bf4 · app:4dbf982e src/tree-health-file.ts healthLivingNames (full → [], inferBirthUpperBounds, isLivingPerson), src/ui/tree-health-dialog-ui.ts healthLivingNames(SettingsManager.getOutputPrivacy()) · app:44031fb6 src/ui/tree-health-dialog-ui.ts healthCheckAgain (import s healthScopePeople, jinak tree) · app:33725830 src/ui/tree-health-findings-ui.ts healthAiSetReportRun (report.ai, aiRun, storeHealthReport), strings.ts health.olderRow (zabudované + AI), src/tree-health.ts healthReportDays · ověřeno na app:c10e7295 -->

<a id="A5.1.6"></a>
### A5.1.6 AI checks in the choice

AI checks are done by the research agent: it reads the data and finds what the built-in checks do not see, but fixes
nothing itself; every finding is a suggestion that gets into the work only when accepted, and the agent's work uses
the AI subscription.

For a tree from the research that is running and can do it, the choice **Tree check** has the section **AI checks**:
"The research agent reads the data and suggests fixes. Nothing changes until accepted. Uses the subscription." The
research gets the ticked checks as one task at the start of the queue ([A5.1.7](#A5.1.7)). The built-in checks always
run, and at once.

| Code | Check | What it looks for | Default |
|---|---|---|---|
| G | **Where to search next** | at branch ends and stalled directions it suggests a register, parish, archive, census or land register | recommended |
| A | **Stories and notes** | a story without facts, text that contradicts the facts, a note promising what is missing | recommended |
| B | **Hypotheses and conflicts** | an open hypothesis or conflict the data already settled; a task done elsewhere | recommended |
| C | **Unfinished import** | records marked "taken over", unprocessed parts of inputs, links to missing records | recommended |
| D | **Places** | the same place written differently, a place in another parish than its records | recommended |
| H | **Sources** | a fact without a source, a citation without a page or image, a source from another parish | recommended |
| I | **Names in a family line** | the same name written inconsistently; a suggestion only, values stay | recommended |
| L | **Houses** | a person in a house without a source, impossible overlaps of residents | recommended; only in a tree with house numbers |
| E | **Possible duplicates** | name variants and Latin or German forms the built-in checks do not see | **demanding** |
| F | **Citation against transcript** | a fact whose cited record, by its transcript, speaks of another person or year | **demanding** |
| J | **Families and gaps** | a gap between children's baptisms, siblings of the same name, a marriage after the children's births | **demanding** |
| K | **Life and time** | a godparent after death, a residence in the transcript against the facts | **demanding** |

Examples of findings (made up; a real finding names the people and records and has **Evidence ▸** with verbatim
quotations, [A5.1.8](#A5.1.8)) and the task type an accepted finding creates in the **Queue**
([S4.2.4](S4-research-from-the-app.md#S4.2.4)):

| Code | Example finding · suggestion | Accepted finding |
|---|---|---|
| G | "The father of P… (branch end) was born about 1835 in Lhota; the research knows the birth register 1830–1850 but has not searched it." · "Search the birth register 1830–1850." | a **Registers** task |
| A | "The story of P… says 'he was born in Lhota', the birth fact has Dolní Lhota." · "Correct the story by the fact." | a **Stories** task |
| B | "The hypothesis about the father of P… is open, but the marriage record S… names the father." · "Decide the hypothesis by the marriage record." | a **Beyond the registers** task; the hypothesis is then decided by whoever the choice **Who decides the hypotheses** gives it to ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)) |
| C | "3 images in the photo batch have not been gone through by anyone." · "Go through the remaining images of the batch." | a **Material** task |
| D | "'Lhota' and 'Lhota u Dolní Lhoty' at the baptisms of one family are most likely one place." · "Unify the place." | a **Beyond the registers** task |
| H | "The death of P… in Lhota cites the register of another parish (S…)." · "Find the record in the register of the parish of Lhota." | a **Beyond the registers** task |
| I | "Sisters from one family have the surnames 'Horáková' (P…) and 'Horák' (P…)." · "Unify the form of the surname." | a **Beyond the registers** task, by the method only a suggestion |
| L | "P… lives in Lhota No. 12 in 1850–1870 and no source says so." · "Support the residence with a source." | a **Beyond the registers** task |
| E | "P… 'Joannes Horak' and P… 'Jan Horák' have the same year of birth and the same parents." · "Compare the two people; if they are one, merge them." | a **Registers** task; merging by [R10.2](R10-people-and-hypotheses.md#R10.2) |
| F | "The birth of P… in 1864 cites the record S…, whose transcript speaks of another person and the year 1846." · "Find the right record and correct the citation." | a **Registers** task |
| J | "Between the baptisms of the children of family F… there is a gap 1858–1866." · "Look for a child in the birth register 1858–1866." | a **Registers** task |
| K | "By the transcript S…, P… is a godparent in 1885, but died in 1880." · "Check whether the godparent is another person of the same name." | a **Beyond the registers** task |

- **Accepting** (the same for every check): the finding becomes a task of the research queue. The task's goal is the
  finding's suggestion, its subject the finding's records; the task belongs to the report's direction, otherwise to
  the active direction the records belong to. Accepting changes nothing in the tree; the agent makes the fix in its
  regular run, with history and reversibly. The task type in the table is the default for the check; the agent may
  give the task another when it writes the finding. At a finding **suggestion only** (a value the user wrote or
  confirmed, or one that came from a family tree) the task says "— proposed to the user only (the user's values and
  the family tree's are never changed)".
- **Dismissing** (the same for every check): nothing happens in the tree or in the queue. The agent never writes the
  same finding (the same check, the same records, the same kind of problem) again in any later run. Dismissing an
  accepted finding drops its task, if it has not started. **Undo** at an accepted and at a dismissed finding:
  [A5.1.8](#A5.1.8).

- **Limits:**
  - **Recommended** ticks the recommended checks, **None** clears them all. A check marked **demanding** is never
    ticked by itself. The choice is remembered for each tree on this device; a tree without one starts with the
    recommended checks.
  - **From app 3.39.0:** the choice starts with no AI check ticked, with **Recommended (n)** and **As last time (n AI
    checks)**, and above the button it says what will happen ([A5.1.11](#A5.1.11)).
  - **Estimate:** over the buttons "Built-in at once. AI: about 20–45 min of agent work, at most 30 findings.", at
    each check "about 5–10 min". The research gives the estimate by the number of people in the scope (until then
    "AI: the estimate comes from the research."). It asks again after every change of the choice.
  - **Only what changed since 12 Mar** is there only where the scope already has a finished AI check. The agent then
    goes only through the records changed since it.
  - A whole tree of more than 2000 people: "The whole tree is large; one direction is quicker."
  - An AI check of a person needs a person with a research number (P…), an AI check of a direction a research
    direction.
  - **Start check** opens the report with the built-in checks and sends the AI check to the research. A research that
    does not take the check says so in the report: "The research did not take the AI check: …". When an AI check of
    the same scope is already waiting or running, the report shows that one.
  - **After an import** no AI check runs: "The AI check did not run this time: after an import only the built-in
    checks run." The link **Check the import with AI ›** in **AI findings** of the report after an import opens the
    choice with the scope **Whole tree** and **Only what changed since …** ticked (when there is a past AI check).
- **When the AI section is missing:**
  - a tree without research: "AI checks work with a tree linked to Strom Research." and **What is Strom Research ›**;
  - the research is not running: "AI checks need the research running.";
  - an older version of the research (without AI checks): "This version of the research cannot run AI checks yet."
    and in the open tree **Update the research** ([S1](S1-connecting-app-and-research.md)). There is no catalogue and
    no checkboxes, the button is **Create report**;
  - a phone, tablet or another computer connected to the research over the network: the catalogue is shown greyed and
    cannot be ticked, with the sentence "Running an AI check and deciding findings is possible on the computer with
    the research." ([S5.7](S5-phone.md#S5.7)).
- **Controls:** **Check the tree…**, **Check this person…**, **Check the direction…** ([A5.1.2](#A5.1.2)) › section
  **AI checks** › **Start check** · terminal `strom health --ai` ([A5.9.1](#A5.9.1)). What each AI check looks
  for, who does it and how long it takes: [A5.13](#A5.13).
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:33725830, 19ca7c42, c10e7295 src/research-health-ai.ts AUDIT_TYPES (G, A, B, C, D, H, I, L, E, F, J, K), HEALTH_AI_CATALOG (heavy E, F, J, K; L houses), healthAiOffered, healthAiRecommended, healthAiPickOf, researchRunsHealthAi (health + health.ai), healthRunScopeOf (person P…, line G…, import null), lastDoneRun, postHealthRun, postHealthDry · src/ui/tree-health-dialog-ui.ts healthDialogAiGate (ready, gated: researchDeviceAllows health-run), healthDialogAiRead, healthDialogEstimate (250 ms), healthDialogAiHtml (importAiNote, is-off, ai-rec, ai-none, aiChanged jen s lastDone, aiBigTree HEALTH_BIG_TREE 2000 nebo est.large), healthDialogEstimateHtml, healthDialogHtml (aiNoResearch, aiWhatIs, aiOff, aiPhone, aiOld, aiUpdate jen active), healthDialogWithAi · src/ui/tree-health-findings-ui.ts healthAiStart (health.running → běžící), healthAiSectionHtml (import, data-kai import → scope tree, aiChanged) · src/research-link.ts health-run na zařízení ne · strings.ts health.aiTitle, aiNote, aiRecommended, aiNone, aiHeavy, aiTypes, aiChanged, aiMinutes, aiEstimate, aiEstimateWait, estBuiltin, aiBigTree, startCheck, aiAskFailed, importAiNote, importAi · research:d8742230 src/core/health.ts AUDIT_CATALOG, estimate (per100, LARGE_SCOPE 2000), changedOf (lastAiReport, changedSince) · src/core/live.ts POST /health {ai, scope, changed, dry}, 409 health.running · dirigent:ZADANI_UIX_091 Dotazy D1 · CHANGELOG.cs.md 3.33.0 „Kontrola stromu“ -->
<!-- zdroj: ukázky a přijetí/odmítnutí: research:cc83c7f4 (1.38.0), 6c6106e9 src/core/audit.ts LEVEL_OF (A narrate, B enrich, C intake, D enrich, E link, F link, G locate, H enrich, I enrich, J locate, K enrich, L enrich; strom audit add --level jiný), decide (accept: úkol level nálezu, what = fix, subject records, linie zprávy nebo directionOf; dismiss: ruší otevřený úkol, audit.started), findingId (typ, záznamy, code) · src/core/taskkind.ts taskKind (narrate → story, intake → material, enrich → enrich, locate/link → records) · src/commands/health.ts findingTaskWords (doneWhen audit.done.suggest u suggestOnly) · assets/lang/cs.json audit.done.suggest · assets/method/audit.md (I --suggest-only jen metodika; E strom person compare) · assets/method/core.md:93 a R10.3.2 hypotheses.decide · app: strings.ts názvy druhů (S4.2.4) -->

<a id="A5.1.7"></a>
### A5.1.7 The AI check at work

The research agent does the AI check in its next session, as a task at the start of the queue. It only reads and
suggests; it changes neither the tree nor the research. The report and the **Tree overview** show how far it is.

| State | Row in **AI findings** |
|---|---|
| queued | "AI check waiting in the research queue (2 tasks before it)", **Stop** |
| running | "AI check running · 3 of 7 checks done" with a bar, under it "about 25 min left · 4 findings so far", **Stop** |
| done | "Done 12 Mar 2026 10:42 · 6 findings" |
| stopped | "Stopped 12 Mar 2026 10:42 · 2 findings from finished checks", **Check with AI…** |
| not finished | "Not finished: "…"" with the research's reason, **Try again** |

- **Limits:**
  - "3 of 7 done" counts the checks the agent has already gone through. The whole AI check is done when the agent
    finishes its task. One run writes at most 30 findings ("The agent reports at most 30 findings; the next check
    finds more.").
  - The research does not start a second AI check of the same scope until the first one has ended.
  - **Stop:** a check in the queue is put aside and ends as stopped. A check at work is marked stopped by the
    research, which asks its session to finish; what it already found stays.
  - Not finished is a check whose task is gone, was dropped, waits for an answer or is put aside without a date. **Try
    again** sends the same checks again.
  - A report without an AI check has "No AI check ran for this report." and **Check with AI…**.
  - **Done:** when the check finishes, the app shows the notice "Tree check finished: 6 findings" (10 s) with **Open
    the report**, also over an open report. In an open report of that tree **Open the report** moves to **AI
    findings**, otherwise it opens the kept report of that check (without one the newest) at **AI findings**.
  - A research that is not running: "The findings are in the research; they show while it runs."
  - **Stop** is not there for an older report, in a read-only tree, and on a phone, tablet or another computer.
  - **From app 3.39.0 (research 1.44.0):** an AI check can start right away alongside the running research, in its
    terminal ([A5.1.11](#A5.1.11)).
- **Controls:** the section **AI findings** of the report; the row **Tree check** in **Tree overview → Data quality**
  ([A5.8](#A5.8)) · terminal `strom health list`, `strom health stop` ([A5.9.1](#A5.9.1)).
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:33725830 src/ui/tree-health-findings-ui.ts healthAiRunHtml (queued runQueued before, running runRunning done/total, runLeft status.left, runSoFar, canStop !older !readOnly health-stop, done runDone, stopped runStopped + aiCheckWith, failed runFailed + runRetry), healthAiSectionHtml (aiNotRun, aiCheckWith, fUnreachable), healthAiStop (health.none se nehlásí), healthAiStatusChanged (doneToast 10000, openReport: scrollTreeHealthTo findings, kept aiRun → reportId, section findings), healthAiFindingsHtml (fLimit AUDIT_MAX 30) · src/research-health-ai.ts postHealthStop, runInProgress · strings.ts health.runQueued…runStopFailed, doneToast, openReport, fLimit, fUnreachable · research:d8742230 src/core/audit.ts startRun (health.running, task enrich, queueAt next, origin health:C…), runState (built/queued/running/done/stopped/failed), stopRun (queued → park „the tree check stopped by the user“, running → stopped + askFinish), addFinding (audit.limit AUDIT_MAX 30), src/core/health.ts healthStatus (before, left) · src/commands/health.ts health stop · dirigent:ZADANI_UIX_091 Dotazy D5 -->

<a id="A5.1.8"></a>
### A5.1.8 AI findings and decisions

Each AI finding is a suggestion. Nothing in the tree changes until a person accepts it. An accepted finding becomes a
task in the research queue; the agent then does the fix in its regular run, with history and reversibly. A dismissed
finding is not reported again.

- **Findings:** the choice **Open** (default) · **Accepted** · **Dismissed** · **All** with counts. Groups by check in
  the catalogue's order ([A5.1.6](#A5.1.6)), with the code and a count. A finding shows at most 3 people (the name as a
  link, otherwise the record's number), what is wrong, "Suggestion: …", the estimate "about 5–10 min", the mark
  **suggestion only** at values of the user or of a family tree, and **Evidence ▸** with the records and their
  verbatim quotes.
- **Language:** the text of a finding is in the research's language, as the agent wrote it; the app does not
  translate it.
- **Decisions:**
  - **Accept** / **Dismiss** at a finding; **…** offers **Discuss with the agent** (a chat about the finding's task or
    about the person) and **Show in the tree**;
  - a group with more than one open finding has **Accept all (n)** and **Dismiss all**; on a phone they are in the
    group's **…**. A bulk decision asks first ("Accept 4 findings in G Where to search next?" · "Each accepted
    finding adds a task to the research queue. Nothing changes right away.", for dismissing "Dismissed findings are
    not reported again."), then shows the notice "4 findings accepted" or "4 findings dismissed" with **Undo** (6 s).
    The whole group goes to the research in one write;
  - an accepted finding has the chip **Accepted · task T0123 in the queue ›**, "The fix runs in the agent's regular
    run (history, reversible)." and **Undo**. The chip closes the report and opens the **Research overview** at
    **Queue** with the cursor in its search ([S4.2.1](S4-research-from-the-app.md#S4.2.1));
  - a dismissed finding has **Dismissed**, "It will not be reported again." and **Undo**.
- **What the research does:**
  - **accept:** a queue task with its subject in the finding's records; the suggested fix is its goal. The task
    belongs to the report's direction, otherwise to the active direction the records belong to. At a finding marked
    **suggestion only**, values of the user and of a family tree never change;
  - **dismiss:** the finding is never reported again. A finding has the same number in every run (the check, the
    records and the kind of problem), so the agent cannot write it again; an accepted one neither. Dismissing an
    accepted finding drops its task, if it has not started;
  - **Undo:** the finding is open again; the task of an accepted finding is dropped, if it has not started. When the
    task has started, **Undo** is not there and the research refuses it ("The task of this finding has already
    started; it can be taken back only by dropping the task in the queue.").
- **Limits:**
  - Only a person decides, never the agent.
  - A decision shortly after another counts with the state the research returned last. When the findings changed in
    the meantime, the app asks once more with the new state. A busy research is asked once more after the time the
    research says (1–10 s, otherwise 5 s).
  - A decision the research does not take: "The decision did not reach the research: …" with the reason in the app's
    language, for example "The research was writing something else at that moment; asking again is possible in a
    moment." or "The research no longer has this finding."
  - Without actions: an older report ("The findings of an earlier report are shown without actions."), a read-only
    tree, a phone, tablet or another computer ("Running an AI check and deciding findings is possible on the computer
    with the research.").
  - Without research: "Nothing. AI checks and research suggestions are available only for a tree linked to Strom
    Research."; with an older version of the research: "Nothing. This version of the research cannot run AI checks."
  - The newest report of the tree shows the last AI check of its scope, an older report only its own.
- **Controls:** the section **AI findings** of the report; in **Tree overview → Data quality** "3 AI findings to
  decide" ([A5.8](#A5.8)) · terminal `strom audit list`, `accept`, `dismiss`, `undo` ([A5.9.1](#A5.9.1)).
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:33725830, 19ca7c42 src/ui/tree-health-findings-ui.ts decideGate (older, off, device audit-decide, readOnly), healthAiSum, healthAiSectionHtml (findingsNoResearch, findingsOldResearch), healthAiFindingsHtml (FINDING_FILTERS, findingsByType, bulk open.length > 1, grp-more, fOlder, aiPhone, readOnly), healthAiFindingHtml (records.slice(0, 3), saidText, aiMinutes, fSuggestOnly, fProof, fAccepted / fAcceptedNoTask, undo ne při taskStarted, fFixLater, fDismissed, fDismissedNote), healthAiFindingMenu (fDiscuss task chat / chat person, fShowInTree), healthAiGroupMenu, healthAiClick task (closeTreeHealthReport, closeTreeOverview, openQueueSearch), healthAiDecide (fFailed), healthAiBulk (showConfirm fBulkAsk/fBulkNote, fBulkDismissAsk/fBulkDismissNote, toast 6000 fUndo), healthAiLoad (newestAiRun jen u nejnovější) · src/research-health-ai.ts saidText, postAuditDecide (POST /audit/<id>, POST /audit {ids}), auditExpectRev, decideAudit (health.rev znovu s novým rev, research.busy Retry-After 1–10 s, výchozí 5), healthRefusalText (busy, started, unknown, rev, body, archive, none, report, locked, appOnly, diskFull, sealForeign, notDownloaded, failed, other) · src/ui/research-overview-ui.ts openQueueSearch · strings.ts health.fFilter…fUnreachable, refused.* · research:d8742230 src/core/audit.ts decide (accept: úkol s úrovní nálezu, priorita 4 u chyby, jinak 3, původ audit:<id>, předmět records, linie zprávy nebo directionOf; dismiss ruší otevřený úkol, audit.started; undo), findingId (typ, seřazené záznamy, code), addFinding (audit.dismissed, audit.accepted) · src/commands/health.ts audit accept/dismiss/undo (person: PERSON, --expect) · src/core/live.ts POST /audit/<id>, POST /audit (jeden commit) · assets/lang/cs.json audit.done.suggest · dirigent:ZADANI_UIX_091 Dotazy D3, D4 -->

<a id="A5.1.9"></a>
### A5.1.9 Summary and order of steps by the AI

A finished AI check can give the report its own summary and order of steps. The steps stay the steps of the built-in
checks and of the research ([A5.1.3](#A5.1.3), [A5.1.4](#A5.1.4)); the AI only reorders them and says why.

- **Summary:** the agent's sentence replaces the **Summary** sentence ([A5.1](#A5.1)), in the research's language.
- **Order:** a step the agent named (the kind, possibly its direction or fix) goes to the front in the agent's order
  and has its reason. The other steps stay behind it in their order. The agent names at most 10 steps.
- Under the steps stands "Order adjusted by the AI check on 12 Mar.", only when the AI check placed at least one step
  of the report.
- **Limits:** this holds only for the finished AI check of that report (for the newest report the last finished check
  of its scope). A stopped, unfinished or running check does not change the order.
- **Controls:** the section **Suggested steps** of the report · terminal `strom health show C…` prints the agent's
  steps ([A5.9.1](#A5.9.1)).
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:33725830, c10e7295 src/ui/tree-health-findings-ui.ts healthAiOrder, healthAiOrderDay (aiOrderPlacesSteps), healthAiSummary (state done) · src/research-health-ai.ts orderedSteps, aiOrderPlacesSteps · src/ui/tree-health-ui.ts healthSummaryHtml (lead = healthAiSummary ?? …), healthStepsHtml (byAi orderByAi) · strings.ts health.orderByAi · research:d8742230 src/commands/health.ts audit order (nejvýš 10; line-stuck, sent-old, decide, queue-empty, fix, verify-line, edge, material, check), audit summary -->

<a id="A5.1.10"></a>
### A5.1.10 Reports in one place and the dot of new findings

**Actions › Tree check** opens a window with the list **Reports** on the left and one report on the right. A tree
without a report has **Check the tree…** in the menu instead.

| Where | What it shows |
|---|---|
| **Reports** | every kept report: the scope (**Whole tree**, "Person Jan Horák", "Direction …", "Import …"), the date, "built-in + 3 AI", the state of the AI ("AI running · 2 of 7 checks", "done · 6 findings, 2 new", "AI check stopped", "AI check failed"), at an older report of the same scope "older"; at the top **Check…** and the filter **All** · **Tree** · **People** · **Directions** · **Import** |
| **Actions › Tree check** | the report with unread AI findings, otherwise the newest report of the whole tree, otherwise the newest report of any scope |
| person page › **For researchers** | the row **Person check** with its state ("none yet", the day and steps of the last report, "AI waiting", "AI running · 2 of 7", "done · 2 new findings"), **Report ›** and **Check…** |
| person card, a direction's **⋯** | **Person check report ›**, **Direction check report ›**: the last report without a new check; the direction's row "AI running" while its AI check waits or runs |

- **Dot:** a finished AI check with new findings puts a dot at **Tree check**, at **Actions** and at the tree's row
  (with the number of such reports, "Finished AI checks with new findings: 2"), at a direction's **⋯** and at the row
  **Person check**. It goes once the report is opened. While an AI check waits or runs, **Tree check** has "running"
  in the menu.
- **How many reports:** the last two of each scope, at most 20 in the tree ("Reports are kept in the tree’s data
  (backup and JSON); the last two of each scope."). A report with an AI check running, unread or undecided is not
  dropped.
- **Report:** it starts with "First:" and the first step with its button. Under a button that changes something
  elsewhere stands what: "Changes the tree’s data; can be undone." or "Adds a task to the research queue.". A greyed
  button has its reason beside it.
- **A report of a person or a direction** shows only its own steps and **Data issues** only of its people; the steps
  of the whole tree are only counted ("Whole-tree steps: 4", **Whole-tree report ›**). A person or direction no longer
  in the tree: "Person (no longer in the tree)", "Direction (no longer there)", "The person is no longer in the tree.".
- **An older report** is read-only: "Older report from 4 Feb, read only. The steps and their actions are in the current
  report." with **Open the current one**. Its AI findings can still be decided.
- **The counts read the same** in the Tree overview, on the card in **Where to focus**, in the summary and in the
  report's section: "2 errors, 7 to check · 11 leads", without errors "no errors". Leads are not added to the errors.
- A tree with only leads left has the summary "The check found nothing holding the tree back.".
- **Phone:** the window shows the list of reports first, after a tap the report with **Back to Reports**. On a phone,
  tablet or another computer connected over the network AI findings cannot be decided ("Findings can be decided on
  the computer with the research.").
- **View mode:** a saved report can be read, a check cannot be started.
- **Controls:** **Actions › Tree check**; **Tree overview → Data quality → Tree check → Reports ›**
  ([A5.8](#A5.8)); person page › **Person check**; person card; a direction's **⋯**.
- **Since:** app 3.39.0

<!-- zdroj: app:44aadd70 src/tree-health.ts keepHealthReports (2 na rozsah, 20 celkem, běžící/nepřečtená/nerozhodnutá AI se nevyřadí), pickMenuReport (D2), healthCountsText · 2c226c60 src/ui/tree-health-dialog-ui.ts (seznam zpráv, firstStep, effectData, effectTask, olderReadOnly, openCurrent, telefon backToReports) · 3db05bd1 src/ui/tree-actions.ts healthRows (health.title/checkTree, healthMenuSignal unread → dot, menuUnread, menuRunning) · eed850ab src/ui/person-page-ui.ts (pageTitle, pageNone, pageOpen, pageCheck, pageNew, pageQueued, pageRunning), menuPersonReport · a71f3f7b menuLineReport, lineRunning · 412d19a3 · 2a7fe47c · strings.ts health.reportsTitle, checkDots, olderTag, repMeta, repDone, repRunning, repStopped, repFailed, repsFilter, footKept, treeSteps, treeReport, repPersonGone, repLineGone, personGone, deviceDecide · app:ee8531f4 · CHANGELOG.cs.md 3.39.0 „Kontrola stromu na jednom místě“ · dirigent:spec/184 -->

<a id="A5.1.11"></a>
### A5.1.11 An AI check now or after the current task

The choice **Check…** starts with no AI check ticked. **Recommended (n)** ticks the recommended ones, **As last time
(n AI checks)** the choice of the last check. Above the button stands what will happen: "Built-in checks only: right
away and free. The report opens.", or the scope, the number of AI checks, the estimate and "uses the subscription"
("Whole tree · 3 AI checks · about 20–45 min · uses the subscription. The findings arrive in this report; when done, a
dot at “Tree check” shows them.").

With an AI check and a research that is working right now, the choice offers **Starts**:

| Option | What happens |
|---|---|
| **Now (alongside the running research)** (default) | the research terminal opens and a second agent starts at once; both use the same subscription |
| **After the current task** | the task goes to the start of the research queue: "Starts after the current task (2 tasks ahead, in about 20 min)." |

- **Limits:**
  - A research that is idle has no choice: "The research is idle: the check starts right away in the research
    terminal."
  - When the most agents at once are already running ([S4.4.12](S4-research-from-the-app.md#S4.4.12)), **Now** is
    off: "2 agents are already running (at most 2). The check starts after the current task (…)."
  - A large check over several sessions, with a research that does not finish it in the same run: "Large check: the
    research finishes the rest after the current task." Research 1.44.0 and later takes a check returned unfinished
    at its time limit again in the same run, at most up to its estimate and one more session.
  - A phone, a tablet, another computer and an older research have no choice; the check goes to the queue as before.
  - An AI check of the same scope that already waits or runs opens instead of a second one ("AI check already
    running · open", "AI check already waiting · open"). While it runs, only the built-in checks can be recalculated
    right away.
  - After the press the report shows "AI check being set up…". A research that does not answer in time: "The
    research did not answer in time. If it set up the AI check, it shows here." (not an error). A check started right
    away has in **AI findings** "AI check running in the research terminal · 3 of 7 checks done".
- **Controls:** **Check…** › **AI checks** › **Starts**.
- **Since:** app 3.39.0 (research 1.44.0: the run alongside the running research and continuing in the same run)

<!-- zdroj: app:d909fd5e, 2b94f7c0 src/research-health-ai.ts healthWhenOffer (choose/idle/after, limit, finishes = health.now), healthWhenDefault (now, kromě limitu), healthStartMark (now → work, after → health-run) · src/ui/tree-health-dialog-ui.ts healthDialogWhenHtml, healthDialogEstimateHtml, healthDialogAfterWait, aiLast, aiRecommended · src/ui/tree-health-findings-ui.ts runInTerminal, aiTimeout · strings.ts health.estBuiltinOnly, estWithAi, estBusy, whenLabel, now, after, nowTwoAgents, nowOpens, afterWait, idleNow, nowLimit, nowBigA, effectQueue, aiBusyOpen, aiWaitOpen, aiCreating, aiTimeout · research 1.44.0 CHANGELOG.cs.md „Kontrola stromu vedle výzkumu v práci“ (research:4bb83f65) -->

<a id="A5.2"></a>
## A5.2 Family links

The check looks for links that cannot hold. All are errors, except a duplicate partnership (to check).

| Finding in the app | When |
|---|---|
| **Ancestor cycle detected** | a person is their own ancestor; only the first cycle is reported |
| **Self-partnership** / **Duplicate partnership** | the partner is the same person / two partnerships of the same couple |
| **Parent missing child reference**, **Child missing parent reference**, **Partnership child mismatch** | the link is recorded from one side only |
| **Reference to non-existent record** | a parent, child, partner or partnership is missing |
| **Event participant links to a person who no longer exists** | a godparent or witness (also a marriage witness) is a deleted person |
| **More than 2 parents** | |
| **Person at multiple generations** | counting generations runs into a contradiction; a partner is in the same generation |
| **Partner is also parent / child**, **Sibling is also parent / child** | |

- **Since:** app 1.0.0; event participant 1.16.0
- **From app 3.33.0:** **Marriage order set by hand does not match the dates** (to check): a person whose marriages
  were given an order by hand that goes against their dates. One finding per person ("Jan Horák: the marriage order
  set by hand does not match the dates"). Under it is the first pair out of order ("3rd Marie Vlková (⚭ 1885)
  after 2nd Anna Horáková (children from 1888)", with more "… and 1 more"; instead of the wedding year the year of the
  first child or "end 1870"). The button **Relationships…** on the row opens the person's relationships,
  where the order is moved or put back by dates; there is nothing to fix here. **Not an error** holds for that order
  ([A5.7](#A5.7)). Marriage order set by hand: [A6.1.7](A6-views.md#A6.1.7).

<!-- zdroj: app:35ac39dd, 1590aa10 src/validation.ts checkMarriageOrders (marriageOrderManual, marriageOrderClash, warning, jeden na osobu, marriageOrder jako předmět) · src/marriage-order-text.ts marriageClashText (marriageClashDetail, první dvojice, more) · strings.ts marriageOrder.clashDetail, endFrom, personPage.tree.kidsFrom · src/ui/tree-health-errors-ui.ts marriageOrderRowExtra (openRelationships), qualityMarkWhat (marriageOrderClash) · strings.ts validation.marriageOrderClash, treeManager.openRelationships · ověřeno na app:c10e7295 -->
<!-- zdroj: app:src/validation.ts:142 checkCycles, :200, :223, :255, :293, :346-464 orphaned*, :471 tooManyParents, :554 generationConflict, :621 · strings.ts treeManager.val* -->

<a id="A5.3"></a>
## A5.3 Dates and age

The check reports only what certainly does not hold. It counts an incomplete or approximate date over its whole
possible range: without a month January to December, "about" ± 2 years, "before" up to 20 years earlier, "after" up to
20 years later, a range up to its end. Only when the violation holds over the whole range is it a finding. The
exception are the milder limits to check from app 3.27.0 (below): there it is enough when the limit is crossed by one
end of the possible age.

| Finding in the app | Severity | When |
|---|---|---|
| **Death date is before birth date** | error | |
| **Implausibly long lifespan** | to check | more than 115 years |
| **Parent younger than child** | error | by date of birth |
| **Parent very young / very old at birth** | to check | under 12 / over 80 years; birth dates only |
| **Mother younger than 16 at the birth** / **… older than 45 at the birth** | to check | from app 3.27.0, see below |
| **Father younger than 18 at the birth** / **… older than 60 at the birth** | to check | from app 3.27.0, see below |
| **Event dated before birth** | to check | |
| **Event dated after death** | to check | except: Burial, Cremation, Exhumation (from app 3.40.0), Will, Probate |
| **Child born after the mother's death** | error | more than 1 month after the death; own parents only |
| **Child born long after the father's death** (… **a parent's**, sex unknown) | to check | more than 10 months |
| **Wedding dated before a partner's birth** | error | |
| **Wedding dated after a partner's death** | to check | |
| **Married as a child** | to check | under 14 years |
| **Married under the age of 16** | to check | from app 3.27.0, see below |
| **Recorded age differs by more than 2 years** | to check | from app 3.27.0, see below |
| **Extreme age difference between partners** | info (**Leads**) | 40 years and more |
| **Birth/death recorded as a life event** | error | birth or death in the list of events |
| **Custom event has no label** / **Event has an invalid date** | to check | |

- **Limits:** the research's `strom check` has the same exceptions after death. A parent without a type of
  relationship counts as biological.
- **From app 3.27.0:** milder limits to check:
  - a **mother** younger than 16 or older than 45 and a **father** younger than 18 or older than 60 at a child's
    birth. Only a biological parent of known sex, the age from both dates of birth;
  - a **marriage** at an age under 16;
  - it is enough when the limit is crossed by one end of the possible age (an age "15–16" is under 16). A date with
    **about** counts as an estimate of the age; a date with **before** or **after** is not compared;
  - only the stricter finding is reported: where **Parent younger than child**, **Parent very young / very old** or
    **Married as a child** already holds, the milder finding is not;
  - the **recorded age** (at a marriage the age of each of the couple, at death, at birth) is compared with the age
    from the date of birth and the date of the event. It is a finding when it is outside the possible range by more
    than 2 years. An age written in words or with about, before, after is not compared, nor when one of the dates is
    only an estimate;
  - the row of the finding shows the dates and the age ("* 1850 → * 1866: 15–16", "⚭ 1872: 30 ≠ 26–27").
- **Since:** app 1.0.0 (age of parents); 1.4.0 (events); 1.7.0 (dates and death); a child after the death of a parent
  of unknown sex 3.10.0; four exceptions after death 3.17.0 (before only burial); milder limits for the age of
  parents and of marriage and the recorded age 3.27.0
- **From app 3.40.0 (research 1.45.0):**
  - **Exhumation** is a type of event ([A2.7](A2-loading-a-family-tree.md#A2.7)). After death it is not a finding,
    not even when it came from another program's file without a type. The research's `strom check` does not report it
    after death either;
  - an alternative record of the birth and death ([A5.3.1](#A5.3.1)) and siblings ([A5.3.2](#A5.3.2)) have findings
    of their own.

<!-- zdroj 3.40.0: app:ed9c045b src/types.ts LifeEventType exhumation, src/validation.ts AFTER_DEATH_EVENT_TYPES (+exhumation), app:7fa27502 src/ged-parser.ts bareExhumation (1 EVEN Exhumace bez TYPE), strings.ts events.types.exhumation · research:dd13c277, cf04a686 src/core/labelkind.ts isExhumation, src/core/afterdeath.ts · CHANGELOG.cs.md 3.40.0 „Exhumace“, výzkum 1.45.0 „Exhumace“ · dirigent:spec/196 K5.1 -->
<!-- zdroj: app:src/validation.ts:493 checkAgePlausibility MIN_PARENT_AGE MAX_PARENT_AGE, :863 checkDateConsistency MAX_LIFESPAN_YEARS CHILD_MARRIAGE_YEARS PARTNER_AGE_GAP_YEARS POSTHUMOUS_FATHER_MONTHS AFTER_DEATH_EVENT_TYPES, :120 checkLifeEvents · monthRange, certainlyBefore · research:src/core/afterdeath.ts AFTER_BY_NATURE · strings.ts treeManager.val* · 3.27.0: app:59a8eed0 src/validation.ts MOTHER_MIN_AGE 16, MOTHER_MAX_AGE 45, FATHER_MIN_AGE 18, FATHER_MAX_AGE 60, checkParentAgeLimits (gender female/male, parentRelTypes biological, jen když není parentYoungerThanChild/parentTooYoung/parentTooOld), ageSpan (< > → null; ~ approxAgeBetween), spanText, MARRIAGE_MIN_YEARS 16 (else za childMarriage), checkRecordedAges SLACK_YEARS 2 (Partnership.ages, deathAge, birthAge), src/dates.ts recordedAgeGap, ageRangeBetween · strings.ts treeManager.valMotherTooYoung16, valMotherTooOld45, valFatherTooYoung18, valFatherTooOld60, valMarriageUnder16, valRecordedAgeMismatch, validationWarnings, countWarnings, summaryErrors · spec 073 §7.6 · CHANGELOG.cs.md 3.27.0 -->

<a id="A5.3.1"></a>
### A5.3.1 Alternative record of the birth or death

Besides the birth or death a person can also have the event **Birth (alternative record)** or **Death (alternative
record)**: a second birth or death from a GEDCOM file, or both values from a merge. When the date of the alternative
record cannot be the date of the main fact, it is the finding **Alternative birth record with another date**
(**Alternative death record with another date**), to check.

- **Limits:**
  - the dates are compared as the days they can mean, as loosely as in [A5.3](#A5.3) ("about" ± 2 years, "before"
    and "after" 20 years, a range up to its end). It is a finding only where they do not overlap: "1850" and
    "12 Mar 1850" give no finding, "12 Mar 1850" and "14 Mar 1850" do;
  - without a date of the main fact or of the alternative record there is no finding. Nor is there one where the
    research has an open conflict about that fact of the person: the conflict already shows the difference
    ([R5.6](R5-conflicts.md#R5.6));
  - one finding for each earliest year of the alternative dates; the row shows both dates ("* 1850 / 1852");
  - an alternative record is not reported as **Event dated before birth** or **Event dated after death**;
  - the label of an alternative record is recognised in any language of the app.
- **In the research:** `strom check` gives the same warning; it also takes a second birth or death in the research as
  an alternative record.
- **What can be done with it:** correct the fact, or **Not an error** ([A5.7](#A5.7)). The **Table** view marks the
  date of birth or death.
- **Controls:** **Tree check** › **Data issues** ([A5.11.1](#A5.11.1)).
- **Since:** app 3.40.0 with research 1.45.0

<!-- zdroj: app:5a9d8a1e src/validation.ts checkAltRecords, altRecordOf, altRecordLabels (gedcomNotes.altBirth/altDeath en/cs/de/pl), dayRange, checkDateConsistency (alt !== 'birth' / 'death'), qualityFinding (rok), src/ui/table-view/table-checks.ts issueTargets (bDate, dDate) · strings.ts treeManager.valAltBirthDiffers, valAltDeathDiffers, gedcomNotes.altBirth, altDeath · research:7d220c3e, 8fa29bc0 src/core/treechecks.ts altRecords (e.kind === kind i altRecordOf), src/core/quality.ts ALT_BIRTH_DIFFERS · test/fixtures/quality/cases.json · dirigent:spec/196 K1.1, K1.3 -->

<a id="A5.3.2"></a>
### A5.3.2 Siblings of the same name and siblings born close together

Two findings to check look among biological siblings for what is often an error of entry or two entries of one child.

- **Siblings with the same given name (no death of the elder before the younger's birth):** siblings with the same
  whole given name, the elder of whom has no death, or certainly died only after the younger's birth. Example: Josef
  Horák *1801 without a death and Josef Horák *1809 is a finding; Josef *1801 †1802 and Josef *1803 is not.
- **Siblings born less than 9 months apart (same mother):** two children of the same mother whose dates of birth are
  certainly less than 9 calendar months apart. A difference of at most 2 days is twins, not a finding.
- **Limits:**
  - siblings are children of at least one shared biological parent (without a type of relationship, or biological).
    An adoptive, step or foster relationship does not make siblings; a placeholder person is neither a parent nor a
    sibling;
  - the name is compared without upper and lower case and diacritics. The year of birth is taken as for a possible
    duplicate ([A5.6](#A5.6)): the birth, without it the baptism, without it the death with the age. The elder must
    certainly be older; a pair that may be a possible duplicate does not give this finding. Incompatible sex gives no
    finding. The death is the date of death, without it a burial or cremation with a date;
  - for the mother only a date of birth with a month counts, without "about", "before", "after" and without a range.
    A year alone or a baptism gives no finding. Each pair of children is judged, not only neighbouring ones;
  - the row of the finding shows the years of birth ("* 1801 / * 1809"; from a baptism "~", from a death "†" with
    the age) or the dates of birth of both.
- **In the research:** `strom check` gives both warnings; it also takes a child with an undetermined relationship to
  the parent as a biological child.
- **What can be done with it:** correct the fact, merge the people ([A5.6.3](#A5.6.3)), or **Not an error**
  ([A5.7](#A5.7)). The **Table** view marks the names, or the dates of birth of both.
- **Controls:** **Tree check** › **Data issues** ([A5.11.1](#A5.11.1)).
- **Since:** app 3.40.0 with research 1.45.0

<!-- zdroj: app:5a9d8a1e src/validation.ts ownChildrenByParent (rel bez typu nebo biological, bez zástupných), checkSameNameSiblings, sameNameSiblingPair (givenNameKey, gendersCompatible, birthYears, STAND_IN_YEARS_SLACK, deathRecord, bornDate, certainlyBefore), checkSiblingsTooClose (gender female, month, bez qualifier/end/period, SIBLING_MIN_MONTHS 9, TWIN_DAYS 2, addMonths, každá dvojice), src/ui/table-view/table-checks.ts issueTargets (name, bDate) · strings.ts treeManager.valSameNameSibling, valSiblingsTooClose · research:8fa29bc0 src/core/treechecks.ts sameNameSiblings, siblingsTooClose (relationTo birth|unknown) · dirigent:spec/196 K2.1, K2.2, K3.1; prace/1219-vyzkum-196-u3 Výsledek „Rozdíly proti aplikaci“ -->

<a id="A5.4"></a>
## A5.4 Sources, attachments and merges on import

| Finding in the app | Severity | When |
|---|---|---|
| **Citation points to a missing source** | to check | a citation at a person, event, partnership or attachment |
| **Attachment has no usable data** | to check | the data are neither an image nor a PDF (an attachment with an original only is not reported) |
| **Photo is not a supported image** | to check | a format other than JPEG, PNG, WebP, GIF |
| Two people probably merged into one when a GEDCOM file was imported (Strom 3.8.1 and older) … | error | see below |

Older versions could give two people the same ID on import. The check reports it on a clear sign (more than 2 parents,
a person who is their own parent, child or partner), or when a child is born less than 12 years after a parent and in
addition there are parents or a partner of the same sex. Parents of the same sex alone do not give a finding. The
remedy is in the text of the finding: import the original file again as a new tree.

- **Since:** app 1.7.0 (sources and attachments); 3.0.0 (photos); 3.9.0 (merges on import)
- **From app 3.33.0:** the check after an import and after a merge is the report **Tree check** (formerly the question
  "Data check"):
  - a file from another program with the card **What next**: the card has the row **Tree check** ("Found 3 things
    worth a look. Nothing is corrected automatically." or "The tree check found nothing to review in the import.")
    with **Open the report** ([S6.4](S6-tree-from-another-program.md#S6.4));
  - another import: the report **What the import added** opens right at **Data issues**. When the check finds
    nothing, only the notice "The tree check found nothing to review in the import." with **Report ›** shows (8 s).
    After the report is closed, the app may ask about splitting into families;
  - the report after an import goes through the people the file brought (by the import record). A file without an
    import record (JSON, for example) or an import whose people are no longer in the tree goes through the whole
    tree. It is not sent to the research;
  - a merge: **Check the tree** in the wizard's last step and in the merge history opens the report **What the merge
    added** with the added and joined people and **‹ Back to the merge** ([A8.11](A8-merging-trees.md#A8.11)).

<!-- zdroj: app:src/validation.ts:982 checkSourceIntegrity, checkPhotoData, :1199 checkImportMerges · strings.ts treeManager.valCitationMissingSource, valAttachmentNoData, valPhotoUnsafeData, valImportMerge · 3.33.0: app:988b0f86 src/ui/import-export.ts afterImport (offerImportNextCard, path merge, openTreeHealthReport section errors, quietWhenClean, scope import bez personIds, offerPostImportSplit) · src/ui/tree-health-ui.ts quietWhenClean → importClean 8000 ms, action report · src/ui/import-next-ui.ts řádek check (checkFound, checkClean, openReport) · src/research-health.ts healthBuiltinScopeParam (import → null) · app:44031fb6 src/tree-health.ts healthScopePeople (scope.importId → Person.importId bez zástupných, bez osob null = celý strom; personIds sloučení), src/ui/tree-health-ui.ts · src/merge/ui.ts:1786, src/ui/merge-history-ui.ts:173 scope import merge personIds added + joined, backToMerge · strings.ts health.scopeImport, scopeMerge, importClean, openReport, treeManager.postImportCheckTitle, importNext.checkFound, checkClean · commit ea094193 -->

<a id="A5.5"></a>
## A5.5 Leads: godparents and spellings of places

**Leads** are not errors. They show where there may be kinship or an inconsistent spelling.

- **A godparent who keeps turning up — often a relative:** the same godparent or witness is at the events of at least
  2 people who are not related to each other, and those people belong to at least 2 groups of siblings. The row
  shows at how many events and people. Example: Marie Vlková is godmother to the Horák children and to the children of
  their neighbours.
- **One place written several ways:** spellings that differ only in upper and lower case, diacritics, or a full stop
  or comma, e.g. "Brno" and "brno.". The row shows each spelling with a count; the fix is in [A5.1.1](#A5.1.1).
- **Limits:** relatives are people at most 3 steps apart through parents, children and partners. Counted are the
  participants of a person's events, marriage witnesses and the participants of a couple's shared events. **Leads**
  also hold the age difference of partners ([A5.3](#A5.3)).
- **Since:** app 1.10.0 (places); 1.16.0 (godparents); groups of siblings and officials 3.17.0
- **From app 3.28.0:** **Leads** also hold:
  - the same event recorded separately for several people, with **Join into one event** or **Review one by one**
    ([A10.4](A10-shared-events.md#A10.4));
  - godparents and witnesses recorded by name who match a person in the tree, with **Review one by one**
    ([A10.5.2](A10-shared-events.md#A10.5.2)).

<!-- zdroj: app:src/godparents.ts:42 RECURRING_THRESHOLD, :188 recurringParticipants, :270 siblingGroupCount, :300 godparentLeads · src/validation.ts:1034 checkPlaceSpellings, checkRecurringGodparents · strings.ts treeManager.valRecurringGodparent, valRecurringGodparentDetail, valPlaceSpelling, leadsSkipped -->

<a id="A5.5.1"></a>
### A5.5.1 How the same godparent is recognised

- A person linked to the tree is recognised by the record. A name that is only written is compared as text; the row
  then has "matched by name".
- From the entry the name is taken up to the first comma, lower-case letter or digit. Titles and forms of address
  (godfather, Mr., Mgr. …) are left out, particles (von, de …) stay, text in brackets is a note. Comparison ignores
  diacritics and upper and lower case.
- The name must have at least 2 words. A given name alone never matches.
- Whoever is at the event by office is not reported: the officiant, the midwife and the clergy (parish priest,
  chaplain, Pfarrer, parochus …). A cleric recorded as a godparent is reported.

<!-- zdroj: app:src/godparents.ts:48 NAME_PARTICLES, :54 NAME_PREFIXES, :80 participantName, :117 CLERGY_WORDS, :121 MIDWIFE_WORDS, :134 attendsByOffice · strings.ts treeManager.valRecurringGodparentByName -->

<a id="A5.5.2"></a>
### A5.5.2 Birth surname after the husband

A woman whose birth surname is the same as her husband's surname and who has no father in the tree gets the lead
**Birth surname may be the husband's surname (no father in the tree)**. It is a pointer, not an error: the surname
after the marriage may have been written as the birth surname, and the father it would be checked by is missing.

- **Limits:**
  - the surname is the same, or it is the feminine form of the husband's by the tree's form rules (Horák → Horáková)
    ([A4.5](A4-surnames-and-families.md#A4.5)). It is compared without upper and lower case and diacritics;
  - the union is or was a marriage (also a divorced one); partners without a marriage give no lead;
  - the father is a biological parent who is a man; a placeholder person is not a father;
  - one lead for each such husband; the row shows both surnames ("Horáková ~ Horák");
  - the lead is in **Leads** (level info): it counts neither among errors nor among findings to check and gives no
    recommended step.
- **In the research:** `strom check` shows it separately as a tip, never as a warning. The research takes feminine
  forms by its own rules of name forms, not by the tree's rules.
- **What can be done with it:** add the birth surname ([A4.6](A4-surnames-and-families.md#A4.6)) or the father, or
  **Not an error** ([A5.7](#A5.7)). The **Table** view marks the name and the birth surname.
- **Controls:** **Tree check** › **Data issues** › **Leads**.
- **Since:** app 3.40.0 with research 1.45.0

<!-- zdroj: app:5a9d8a1e src/validation.ts checkSurnameAsHusband (married|divorced, female + male, surnameKey NFC, feminineFormIn, hasFather: rel bez typu nebo biological, male, ne isPlaceholder; 'info'; jen bez opts.summary), src/surnames.ts surnameKey, src/ui/table-view/table-checks.ts issueTargets (name, birthSurname) · strings.ts treeManager.valSurnameAsHusband · research:8fa29bc0 src/core/treechecks.ts surnameAsHusband (surnameForms, foldText; partners/separated ne), src/core/check.ts (info, tip zvlášť) · CHANGELOG výzkum 1.45.0 „Kontroly jako v aplikaci Strom“ · dirigent:spec/196 K4.1, rozhodnutí 19. 12.; prace/1219-vyzkum-196-u3 „Rozdíly proti aplikaci“ -->

<a id="A5.6"></a>
## A5.6 Possible duplicate person

Two people may be the same when they have the same surname and the same given name and were born in the same years.
Comparison ignores upper and lower case and diacritics. The finding is in **Leads** in the group **Possible duplicate
person**.

- **Limits:**
  - Year of birth: the date of birth; without it the baptism (the year of baptism or the year before it); without it
    the death or burial with the age at death. When both years come from births, they must overlap. Otherwise they
    may be 2 years apart.
  - When one person lacks a given name, the surname and the years are enough.
  - People without a date are paired only with exactly the same name. A person with a date is not paired with a
    person without one.
  - Not reported: placeholder and unnamed persons, incompatible sex, parent and child, and pairs where one person
    certainly died before the other's birth (or baptism).
- **Controls:** **Two different people** ([A5.7](#A5.7)); at a verdict of the research **Merge…**
  ([A5.6.1](#A5.6.1)).
- **Since:** app 1.9.9; years from baptism and death 3.17.0
- Merging two people of one tree is a different thing from merging two trees or importing a family tree into a
  tree ([A8](A8-merging-trees.md)): that is led by a guide and can be undone ([A8.12](A8-merging-trees.md#A8.12)).
- **From app 3.38.0:** in the window **Merge people** the former **Preview** is called **Compare relatives**: it shows
  the relatives of both people in the tree side by side. Differing dates in the window stand as a date (“10 Aug 1851”,
  “about 1850”), not in the stored form. What the window preselects and what the merge carries over:
  [A5.6.3](#A5.6.3).

<!-- zdroj 3.38.0: app:f012451c index.html person-merge-compare-btn, src/ui/merge-ui.ts previewPersonMerge (TreeCompare.showComparison), shownConflictValue (formatFlexDate) · strings.ts personMerge.compareSurroundings · dirigent:prace/1210-app-ux-opravy O5 -->
<!-- zdroj: app:src/validation.ts:1084 birthYears, :1127 checkPossibleDuplicates STAND_IN_YEARS_SLACK · strings.ts treeManager.valGroupPossibleDuplicate, twoPeople · odkaz na A8: spec 134 (dokumentace „A5.6 odkaz“) -->

<a id="A5.6.1"></a>
### A5.6.1 The research's verdict

For a tree from the research, the app asks the research about all pairs when the check opens. The check does not
wait for the answer. The research assesses only people who have its number (P…). The first rule that applies decides:

| Order | The research found | Verdict in the app |
|---|---|---|
| 1 | it does not know the person | none |
| 2 | it has already merged the people | **Merged in the research** |
| 3–9 | two people marked by a person; different sex; parent and child; birth or baptism more than 3 years apart; one died before the other was born; siblings (the second child was given the name of the one who died); different parents | **Two people** |
| 10 | the names differ in the research | **Uncertain** |
| 11–12 | the same parents and known years; the same entry in a source for both | **Probably the same person** |
| 13–14 | close years and nothing more; no date for one person | **Uncertain** |

- **Limits:**
  - Pairs with the verdict **Probably the same person** and **Merged in the research** go to the top, then
    **Uncertain**, then those without a verdict.
  - Pairs **Two people** go aside into the row **Told apart by the research: n** and are not counted.
  - A verdict that arrives into an open group only adds a label. It is re-sorted at the next opening.
  - Under the group is **The research is assessing…** or **Assessed by the research**. When the research that assessed
    at the last connection is not running: the mark **Research off · Switch on** with "The research adds its assessment
    of the pairs once it runs." (since app 3.37.0, [S1.11](S1-connecting-app-and-research.md#S1.11)). A research
    that cannot assess is not mentioned.
- **Controls:** at a verdict **Merge…** (merging people) or **Load the new version** · terminal:
  `strom person compare P… P…`, for many pairs `--pairs-from`. Connection with the research:
  [S1](S1-connecting-app-and-research.md).
- **Since:** app 3.17.0 (research 1.22.0)

<!-- zdroj: app:src/duplicate-verdicts.ts:18 MAX_JUDGE_PAIRS, :54 issueResearchPair, :142 verdictRank, :154 verdictsMode, :192 verdictReasonText · src/quality-bridge.ts:172 postDuplicates · strings.ts treeManager.verdict*, reason* · research:src/core/duplicates.ts judge YEARS_CLOSE · src/core/live.ts:168-192 · src/commands/quality.ts person compare -->

<a id="A5.6.2"></a>
### A5.6.2 Warning when entering a person

When a new person is entered, the app shows at most 3 similar people ("Similar people already exist:"). It compares
differently from [A5.6](#A5.6): by a similarity score as in merging, never with incompatible sex.
- **Controls:** **Go to person**, **Use existing** · turned off by **Settings → Notifications → Duplicate
  suggestions**.
- **Since:** app 1.4.0
- **From app 3.38.0:** at **Add child** the warning also says that a similar person is already a child of the person:
  “{name (*year)} is already a child of this couple.”, or “… is already a child of {parent}.”
  ([A9.11](A9-using-the-app.md#A9.11)).
- **From app 3.38.0:**
  - each similar person also has **It’s the same person – don’t add**: in the dialog **Add …** after **Use
    existing**, in the editor of a new person before **Go to person**. It closes the form without saving and without
    asking about unsaved changes; the tree shows the existing person in the centre and highlights them;
  - a new person saved although the warning showed a similar person gets, in the notice with **Undo**, also **Merge
    with Jan Horák…** (the first person of the warning). It opens **Merge people** with both people; which one to keep
    the window preselects ([A5.6.3](#A5.6.3)). This holds for the editor of a new person and the dialog **Add …**;
    after **Add and another child** and **Add and another sibling** (the dialog stays open) it is not offered.

<!-- zdroj 3.38.0: app:445ac752 src/ui/duplicate-suggest.ts renderDuplicateSuggest (buttons: person notAdd + main, relation main + notAdd; shownCandidate = results[0]), notAddSuggestedPerson (forceCloseModal / closeRelationModal, setFocus, centerOnPerson, highlightPerson), offerDuplicateMerge (addUndoToastAction), src/ui/misc.ts addUndoToastAction, src/ui/person-modal.ts (createdFirstId), src/ui/relation-modal.ts (keepOpen return před offerDuplicateMerge; jen batchOpen = nová osoba) · strings.ts duplicates.notAdd, duplicates.mergeWith · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p1 -->
<!-- zdroj 3.38.0: app:471774be src/ui/duplicate-suggest.ts alreadyChildNotes (druhý rodič z rel-other-parent-select) · strings.ts duplicates.alreadyChildOfCouple, alreadyChildOf · dirigent:prace/1210-app-ux-opravy Z12 -->
<!-- zdroj: app:src/ui/duplicate-suggest.ts:22 MAX_SUGGESTIONS, :75 runDuplicateCheck · findSimilarPersons SIMILAR_PERSON_THRESHOLD · strings.ts duplicateSuggest.settingLabel, useExisting -->

<a id="A5.6.3"></a>
### A5.6.3 Merge people

The window **Merge people** joins two people of one tree into one. It preselects which person to keep and which fact
applies in a conflict; the user can change it. A fact only one of the people has is not lost.

- **Which one to keep:** **Keep** holds the person with more data and links (filled facts, story, forms of the name,
  e-mails, parents, partners, children, events, cited sources, photos and documents); on a tie the person from which
  the window was opened. When the window keeps the other one, under **Keep** stands “more data and links · opened
  from Jan Horak”. **Swap** (⇄) keeps the other person and computes the conflicts' defaults again. Another person
  chosen in **Merge with** sets the defaults again: the person with more data is kept, on a tie the one in **Keep**.
- **Without a second person:** a window opened for one person only fills **Merge with** with the most similar person
  of the tree, with the note “most similar person – another can be picked”. It does not offer a stand-in person, nor
  the person's parents or children; without a similar enough person the field stays empty.
- **What happens:** the window's sentence, e.g. “Jan Horak will be merged into Jan Horák. Links, sources and photos
  move over.”
- **Conflicts:** only the given name, surname, date and place of birth and date and place of death, when both people
  have them and they differ. Each has **Keep** or **Use from other**; the preselected choice carries a reason. The
  first that applies decides:
  1. name, facts of birth and death: the fact of one person is confirmed (by hand, by the research, or the status
     proven or probable) or has a cited source and the other's fact none of these: that fact, “confirmed” or “has a
     source”;
  2. dates: the more precise date (day, then month, then year, then an estimate or a range): “more precise”;
  3. given name and surname: the person with more data: “more data”;
  4. otherwise **Keep** without a reason.
- **A form not taken over:** under a conflict of the name stands e.g. “Jan Horak will be kept as another form of the
  name.” The form goes whole to the other forms of the name (the surname not taken over with the resulting given name
  and vice versa) as **Other spelling** ([A4.7.1](A4-surnames-and-families.md#A4.7.1)); it is not saved when the person
  already has it or it equals the resulting name.
- **Gaps are filled:** an empty fact of the kept person takes the other's value: given name (also instead of “?”),
  surname, sex instead of unknown, date, place, address and age of birth and death, cause of death, titles, question,
  deceased, the research number (REFN) with its type, story (not joined), portrait with its crop and date, the status
  of a fact with the value taken over and also the manual confirmation of such a fact, the date as written in a GEDCOM
  file. E-mails, other forms of the name with their kind, further parents and tags of another program are joined, each
  once. It does not matter which person the window keeps.
- **Controls:** app: the person menu › **More** › **Merge with…**; the person editor **Merge with…**; at a verdict of
  the research **Merge…** ([A5.6.1](#A5.6.1)); after saving a new person **Merge with Jan Horák…** ([A5.6.2](#A5.6.2)).
  In the window **Keep**, **Merge with**, ⇄ **Swap**, **Compare relatives** ([A5.6](#A5.6)), **Merge people**.
- **Since:** app 3.38.0

<!-- zdroj 3.38.0: app:445ac752 src/person-merge-defaults.ts personRichness, defaultKeep, backing (factConfirmation, researchConfirmation, STRONG_STATUS proven/probable → confirmed; factIsCited → source), datePrecision, defaultConflictChoice, namesNotTaken, src/ui/merge-ui.ts showPersonMergeDialog (bestDuplicateOf), setPersonMergePair, swapPersonMerge, updatePersonMergeHints, updatePersonMergeVariantNotes, updatePersonMergePreview (personMerge.into, why jen u předvybrané volby), detectFieldConflicts, src/merge/matching.ts bestDuplicateOf (SIMILAR_PERSON_THRESHOLD, bez zástupných, rodičů a dětí) · app:35b79ab8 src/person-merge-fill.ts fillMergeGaps (TEXT_GAPS, STATUS_OF, gedcomDates, isDeceased, refn, emails, addNameForms, story, photo, alsoChildOf, gedcomExtra, potvrzení) · src/ui/context-menu.ts, person-modal.ts btn-merge, duplicate-verdicts-ui.ts, duplicate-suggest.ts offerDuplicateMerge · strings.ts personMerge.* · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p1, 1210-app-178-p2, 1211-app-178-p3 -->

<a id="A5.7"></a>
## A5.7 Not an error

A finding that is not an error is marked. Then it is no longer reported, even when the tree is checked again.
The mark is a change of the tree: it has a step back and an entry in the change history. For a possible duplicate the
button is called **Two different people**.

- **Limits:**
  - The app recognises the same finding by its kind, people and subject. The subject is the year for an event or
    wedding after death, the name for a godparent and the most frequent spelling for a place. When any of these
    changes, the finding shows again.
  - For a tree from the research, the mark is sent to the research when all people of the finding have a research
    number (at most 20 people). The research's GEDCOM file does not carry the marks; when a new version is loaded they
    are taken over from the old version of the tree.
  - The research respects marks at an event and a wedding after death: `strom check` does not report them and the
    agent does not investigate them.
  - State of a mark: **Sent to the research**, **Waiting for the research** (the research is not running, it is sent
    at the next connection), **In the app only** (the research did not take it or the people have no number; it is
    not sent again), **Marked in the research**.
  - A mark at a place has no people, so it is not sent to the research. When a part of the tree is separated, only
    marks whose people all stay are kept.
  - The app knows a mark written in the research only for an open tree from the research, when the research is
    running.
  - **From app 3.27.0:** the subject for **Married under the age of 16** is the year of the marriage, for **Recorded
    age differs by more than 2 years** the fact (birth, marriage, death) and for a marriage its year. The Table view
    shows a marked finding as **unusual**, and from there it can be marked and restored too
    ([A6.7.5](A6-views.md#A6.7.5)).
  - **From app 3.33.0:** a mark at a house (**House numbers overlap in time**, **House with history without a
    location**, [A5.10](#A5.10)) keeps the house's id, not people, and the list shows the house as it is written now.
    It is not sent to the research. A mark at **Marriage order set by hand does not match the dates** holds for that
    order of marriages; another order set by hand shows the finding again.
  - **From app 3.37.0 (research 1.42.0):** a mark at a house goes to the research by the house number, without
    people. Marks at houses that earlier stayed **In the app only** are sent again. A device that opens the tree
    from the research has the marks of people and houses as the computer does ([S5.18](S5-phone.md#S5.18)). The
    export **To share with others** with the mode **Full data** and the whole tree carries the marks, and the file
    loaded back into Strom brings them back ([S6.6](S6-tree-from-another-program.md#S6.6)); the file from the
    research still does not carry them.
  - **From app 3.40.0 (research 1.45.0):** the subject at an alternative record of the birth or death
    ([A5.3.1](#A5.3.1)) is the earliest year of its date; at siblings ([A5.3.2](#A5.3.2)) and at a birth surname after
    the husband ([A5.5.2](#A5.5.2)) only the people. The research respects these marks the same way: `strom check`
    does not report them.
- **Controls:** in the row of a finding **Not an error** / **Two different people**, for 6 s the offer **Undo**. The
  list **Marked as not an error: n** under the findings (from app 3.33.0 at the end of **Data issues** in the report
  [A5.1](#A5.1)), at each mark a date or **Marked in the research**, the button
  **Restore** · terminal: `strom quality list`, `strom quality dismiss possibleDuplicate P… P…`,
  `strom quality dismiss eventAfterDeath P… --subject 1861`, `strom quality dismiss sameNameSibling P… P…` (from
  research 1.45.0), `strom quality undo …`. Only a person writes a mark, never the agent.
- **Since:** app 3.17.0 (research 1.22.0)

<!-- zdroj: app:c34a8e7a src/quality-dismiss.ts QUALITY_HOUSE_FEATURE quality.house (persons [], subject = id domu), qualityReleaseHouseMarks · src/ged-lists.ts _STROM_NOTERR (noErrMarks, jen soubor) · src/ui/import-export.ts wholeFile · research:9e415881, 1d553cdc src/core/live.ts quality.house, src/core/apprecords.ts (_STROM_NOTERR projde, značky jen /quality) · dirigent:prace/1207-app-168-u4 (e2e e4562735: značka domu houseNoLocation až do dat zařízení) · spec/168 O1 -->
<!-- zdroj: app:src/validation.ts:1415 qualityFinding (3.27.0: marriageUnder16 rok, recordedAgeMismatch field + rok) · src/ui/table-view/table-bubble.ts · src/quality-dismiss.ts:47 sanitizeQualityDismissed, :152 dismissalFor, :186 dismissBody, mergeResearchMarks, carryOverTreeDecisions, dismissalsWithin · src/quality-bridge.ts:74 dismissReply · src/ui/quality-ui.ts:155 flushQuality, :257 readQualityMarks · src/data.ts:1674 dismissQualityFinding · src/ui/tree-stats.ts:104 DISMISS_TOAST_MS (3.33.0: app:988b0f86 src/ui/tree-health-errors-ui.ts DISMISS_TOAST_MS, qualityDismissedHtml) · 3.33.0: app:63230199 src/ui/tree-health-errors-ui.ts qualityMarkWhat (houseNumbersOverlap, houseNoLocation: id domu · čísla, houseTitle), app:35ac39dd qualityMarkWhat (marriageOrderClash: pořadí jako klíč) · strings.ts treeManager.notAnError, twoPeople, dismissedRow, sentToResearch, waitingForResearch, appOnly, markedInResearch · research:src/commands/quality.ts PERSON · src/core/afterdeath.ts -->
<!-- zdroj 3.40.0: app:5a9d8a1e src/validation.ts qualityFinding (altBirthDiffers/altDeathDiffers: rok), src/ui/tree-health-errors-ui.ts qualityMarkWhat (dated) · research:8fa29bc0 src/commands/quality.ts (altBirthDiffers / altDeathDiffers --subject, sameNameSibling, siblingsTooClose, surnameAsHusband), src/core/quality.ts · dirigent:spec/196 „Všechny nové nálezy jde označit“ -->

<a id="A5.8"></a>
## A5.8 Tree overview → Data quality

The section sums up the check and the completeness of the tree. It counts the same way as **Data issues**
([A5.1](#A5.1)), without marked findings and without pairs the research told apart.

| Block | What it shows |
|---|---|
| **Tree check** | "Last 12 Mar · whole tree · 3 recommended steps" (from app 3.39.0 the report that **Actions › Tree check** opens, with its scope) or "No report yet"; **Reports ›**, **Check the tree…** ([A5.1.2](#A5.1.2)); only a tree with people. The state of the research's AI check: "AI check waiting in the queue", "AI check running · 3 of 7" with a bar, "AI check done · 2 new findings" with a dot, or "2 AI findings to decide" ([A5.1.7](#A5.1.7)) |
| **Data issues** (up to app 3.38.0 **Consistency**) | from app 3.39.0 only the counts ("2 errors, 7 to check · 11 leads", otherwise "no errors"), **Show in the report ›** and "11 leads ›". Up to app 3.38.0 a summary, the 5 most serious errors and findings to check, "and n more…", at a house finding "House: Lhota čp. 12" ([A5.10](#A5.10), [S10.11](S10-houses.md#S10.11)) |
| **Data completeness** | the share of people with **Birth date**, **Date of death (deceased)**, **Birthplace**, **Photo**; under 50 % highlighted; "Tree content:" (photos, events, sources, attachments) |
| **Certainty of research facts**, **Where evidence is missing** | evidence, see [R3.8](R3-verification-and-citation.md#R3.8) and [A3](A3-evidence-in-the-app.md) |
| **Structure** | the number of unions; unconnected parts, or "All people are connected into one family." |
| **Quick actions** | **Clean up orphaned places (n)**, **Split into families**; up to app 3.38.0 also **Data issues ›** |

- **Limits:**
  - Over 10 MB of photos and attachments a notice is added ("Media exceed 10 MB. The tree file saves and shares more
    slowly."). An orphaned place is a place nothing refers to.
  - An unconnected part has no path to the main family; it can be separated (**Separate unconnected parts**).
  - The card in **Where to focus** shows the number of errors and the most frequent kind. It has the button **Fix**
    (open tree) or **Data issues ›**; both open the report at **Data issues**.
  - **Check the tree…** works only in the open tree. **Report ›** is there once the tree has a report of the whole
    tree.
  - **From app 3.33.0:** the block **Tree check**; **Data issues ›** and the row "n leads ›" open the report
    (formerly **Validation details** and the dialog **Tree validation**).
  - **From app 3.33.0:** the block shows the state of the AI check only in the open tree, when the research of the
    same tree is running. It is the research's last AI check; it counts the open findings once the check has ended.
  - **From app 3.39.0:** **Show in the report ›** and "n leads ›" do not create a new report: they recalculate the
    built-in checks of the last report of the whole tree in place (the same report and date, "built-in checks
    recalculated 14:05") and leave its AI findings. They create a new report only when the tree has no report of the
    whole tree. The same goes for the card in **Where to focus** and the link from the Table view. The report has
    **Tree overview ›** back.
- **Controls:** **Tree overview → Data quality**; in the tree menu up to app 3.38.0 also **Data quality** directly,
  from app 3.39.0 **Tree check** in its place ([A5.1.10](#A5.1.10)).
  Actions that change data work only in the open tree.
- **Since:** app 3.13.0; leads and marks 3.17.0; "to check" instead of "warning" 3.27.0; the block **Tree check**
  3.33.0; the block **Data issues** with counts only and **Show in the report ›** 3.39.0

<!-- zdroj: app:src/ui/tree-overview.ts:101 TOP_ISSUES, :108 LOW_SHARE, :1882 treeOverviewQualityHtml, :925 selectFocusCards · src/ui/tree-actions.ts:191 overview-quality · strings.ts treeOverview.consistencyTitle, completenessTitle, field*, contentLabel, mediaWarning, structureTitle, allConnected, quickActions, actValidation, actCleanPlaces, actSplitFamilies, cardValidation · 3.33.0: app:988b0f86 src/ui/tree-overview.ts blok check (q.persons === 0 → bez bloku, last = healthReports scope tree, lastRun, stepsCount, notRun, report, checkTree jen st.active, disabledHint), akce health, health-report, validation, validation-leads · strings.ts health.title, lastRun, notRun, report, checkTree, treeOverview.actValidation „Chyby v datech ›“ · app:33725830 src/ui/tree-overview.ts aiRun (st.active, liveSession health.last, !ended, treeId), rowQueued, rowRunning, rowFindings (counts.new) · app:63230199 src/ui/tree-overview.ts consistencyFindingSubject (findingHouse, houseNumberNoTown subject) · ověřeno na app:c10e7295 · 3.39.0: app:44aadd70 src/ui/tree-overview.ts treeOverviewQualityHtml (errorsRow, healthCountsHtml, showInReport, overviewLeads), openTreeHealthErrors (rebuiltAt) · 3db05bd1 overviewLast, noReport, reports, rowDoneNew · strings.ts treeOverview.errorsRow, showInReport, health.linkQuality, rebuiltAt · app:ee8531f4 -->

<a id="A5.9"></a>
## A5.9 `strom health` in the terminal

`strom health` prints the built-in part of the tree check as the research knows it. It is the same part the research
sends into the report in the app ([A5.1.4](#A5.1.4)). It changes nothing.

| Output line | What it shows |
|---|---|
| "Tree check · the whole tree · …" | the scope and the state of the research's history |
| "Data check: in order" / "Data check: PROBLEM" | the state of `strom check`: errors, warnings, people without evidence |
| "Grew in 30 days: …" | new people, facts and sources |
| "Lines: …", "Queue: 4 open, 1 put aside" | lines (in the queue, waiting, STANDS STILL) and the queue ("EMPTY") |
| "Sent with no reply for long: …" | requests sent over 30 days ago |
| "Waits for a decision: 3", "Fixes of strom's waiting: …" | decisions and Strom fixes |
| "Facts to verify: 5" | facts to verify against the original, by line |
| "Branch ends never searched: 6" | branch ends; it lists at most 8 people |
| "Material waiting to be sorted: 4" | material without a person and open batches |
| "Tasks waiting not as strom needs them: 1" | tasks with an audit finding |
| "Citations of originals: 2 without a page, 7 without an image" | citations without a page and without an image |
| "Next steps:" | at most 10 steps, each with a command ("1. the queue is empty → strom run") |
| "The AI checks: strom health --ai default --dry (what they take), then strom health --ai default" | how to start the AI checks ([A5.9.1](#A5.9.1)); not with `--save`, in an archive or in the sample research |

| Step | Command |
|---|---|
| the data check found errors | `strom check` |
| a line stands still, tasks waiting / nothing in its queue | `strom task list --research G… --state waiting` / `strom run --research G…` |
| requests with no reply for long | `strom task list --state waiting` |
| waits for a decision | `strom status` |
| the queue is empty | `strom run` |
| a fix of strom's | `strom fixes show …` |
| facts to verify in a line | `strom verify bulk --scope line --of G… --dry-run` |
| branch ends never searched | `strom edge` |
| material waiting to be sorted | `strom input list` |

- **Limits:**
  - Order of steps: research consistency, lines that stand still, old requests, decisions, an empty queue, Strom
    fixes, verification by line (most facts first), branch ends, material.
  - A line stands still when it is active and has no task in the queue. An empty queue is a step only with an active
    line.
  - An archive and the sample research leave out lines, the queue, requests, verification, branch ends and task
    waiting.
  - The output is in the research's language, with `--lang` in another.
- **Controls:** terminal:
  - `strom health` the whole tree; `--scope line:G…` one line, `--scope person:P…` one person;
  - `--json` output for programs;
  - `--save` keeps the output as a report C… (state "built");
  - `strom health list` the kept reports from the newest, the 10 newest (`--all` all of them);
    without a report "no report yet …";
  - `strom health show C…` one report.
- **Since:** research 1.38.0

<!-- zdroj: research:d8742230, 3f541f54, 818a015b src/commands/health.ts (register health, health list, health show; builtinLines; stepWords → příkazy; „  1. {what} → {command}“; edges.people.slice(0, 8)) · src/core/health.ts builtin (archive), stepsOf (pořadí, stuck, queue-empty), SENT_OLD_DAYS 30, STEPS_MAX 10, EDGE_PEOPLE_MAX 50 · src/core/live.ts GET /health/builtin · assets/lang/cs.json ui.health.head, check.ok, check.problem, growth, lines, line.*, queue, queue.empty, sent, decide, fixes, verify, edges, material, batches, tasks, citations, steps, step.*, saved, list.none, run.state.built · help: strom help health, health list, health show · CHANGELOG.cs.md 1.38.0 „Kontrola stromu“ -->

<a id="A5.9.1"></a>
### A5.9.1 AI checks in the terminal: `strom health --ai` and `strom audit`

An AI check can be started, followed, stopped and decided in the terminal too. It is the same check with the same
findings as in the app ([A5.1.6](#A5.1.6) to [A5.1.9](#A5.1.9)); what is decided in the terminal shows in the app and
the other way round.

| Command | What it does |
|---|---|
| `strom health --ai default --dry` | the estimate only: minutes of agent work and the number of sessions; writes nothing |
| `strom health --ai default` | a task of the AI checks at the start of the queue and a report C…; the next session does it |
| `strom health --ai G,A --scope person:P0001` | chosen checks of one person (`--scope line:G…` of one line) |
| `strom health --ai default --changed` | only what changed since the last AI check of the same scope |
| `strom health list` | reports with their state: built, queued, running, done, stopped, failed; for an AI check the checks done, the findings and how many are new, accepted and dismissed |
| `strom health show C0002` | one report: the state, the agent's order of steps, the findings with the suggested fix and the built-in part of that time |
| `strom health stop` | stops the AI check that is queued or at work (`strom health stop C0002` one of them) |
| `strom audit list` | AI findings; `--run C0002` of one report, `--state new\|accepted\|dismissed` only those so decided |
| `strom audit accept A-1a2b3c4d` | accepts a finding: it becomes a task of the queue |
| `strom audit dismiss A-1a2b3c4d` | dismisses a finding: it is not reported again |
| `strom audit undo A-1a2b3c4d` | takes a decision back: the finding is new again, an accepted one's task is dropped if it has not started |

- **Limits:**
  - `--ai default` is G, A, B, C, D, H, I, and L when houses are on; `all` all of A to L; `none` the built-in part
    alone. The codes of the checks are in [A5.1.6](#A5.1.6).
  - `--changed` needs `--ai`. Without an earlier AI check of the same scope it goes through everything.
  - The agent only reads and suggests; it changes neither the tree nor the research. One run writes at most 30
    findings.
  - The research does not start an AI check of the same scope a second time while the first has not ended.
  - A Strom archive and the sample research run no AI check.
  - `strom audit accept`, `dismiss` and `undo` are for a person only, never the agent. Several findings go to the
    research all or none, in one write. `--expect` refuses the decision when the findings changed in the meantime.
  - An accepted finding cannot be taken back or dismissed once its task has started.
- **Controls:** terminal; in the app the sections **AI checks** in the choice and **AI findings** in the report.
- **Since:** research 1.38.0

<!-- zdroj: research:d8742230, 3f541f54, 818a015b src/commands/health.ts (health --ai, --scope, --changed, --dry; health list, health show, health stop; audit list --run --state; audit accept, dismiss, undo --expect, person PERSON; audit add, checked, summary, order jen agent) · src/core/audit.ts AUDIT_MAX 30, startRun (health.running, health.archive), decide (vše nebo nic, audit.started), stopRun · src/core/health.ts estimate (sessions), changedOf · assets/lang/cs.json ui.health.ai, run.state.* · help: strom help health, health stop, audit list, audit accept, audit dismiss, audit undo (výzkum fc7eb632) · CHANGELOG.cs.md 1.38.0 -->

<a id="A5.10"></a>
## A5.10 Houses in the check

In a tree with house numbers ([S10.1](S10-houses.md#S10.1)) the data check looks for three findings at houses.
**Data issues** ([A5.1](#A5.1)) shows them and the row **Houses** of the built-in checks counts them
([A5.1.3](#A5.1.3)).

| Finding in the app | Severity | When | Buttons on the row |
|---|---|---|---|
| **House numbers overlap in time** | to check | two numbers of one house (its own, joined by hand or from the research) hold at the same time for more than 1 year; "čp. 9 (1820–1880) and čp. 16 (1872–1915)" | **House ›** (numbers in time), **Split the house…** |
| **House number without a town** | to check | a fact with a house number and without a place; "Residence 1851: čp. 27", "the place is missing, no house is made" | **Edit…** |
| **House with history without a location** | info (**Leads**) | a house with history has no location by hand and the research did not place it; "1872–1915 · 5 people · no location set by hand or by the research" | **House ›** (map) |

- **Limits:**
  - A tree without a single house has none of these findings.
  - **House ›** opens the house page over the report; after closing it the report is back. A house of another tree
    opens after switching the tree.
  - **Split the house…** opens the **Houses** window with the split of the house ([S10.2](S10-houses.md#S10.2)). Only
    in the open tree that can be edited, not in saved HTML and not with houses read-only.
  - **Edit…** opens the editing of that fact at the person; not in a read-only tree.
  - The check knows the research's location only for the open tree, when the research is running and has already
    loaded its list of houses. Until then it does not report **House with history without a location**. A tree
    without research, or a research without houses, counts only a location by hand.
  - A list of houses of the research that arrives after the report opened shows only at the next opening.
  - **Not an error** at a house keeps the house's id, not people ([A5.7](#A5.7)).
- **Controls:** the report **Tree check** › **Data issues**; **Tree overview → Data quality** › **Consistency**
  ("House: Lhota čp. 12", [A5.8](#A5.8)).
- **Since:** app 3.33.0

<!-- zdroj: app:63230199 src/validation.ts checkHouses (collectHouses prázdné → nic, HOUSE_OVERLAP_YEARS 1, withResearchNumbers, overThreshold, data.houses location, research 'unknown' → nic, row.located !== false, houseNumberWithoutTown, placeFactLabel) · src/ui/house-state-ui.ts houseValidationResearch (null bez výzkumu nebo funkce house, 'unknown') · src/ui/tree-health-errors-ui.ts houseCheckRowExtra (openHouse numbers/map, canSplit !ro !isViewMode active !housesReadOnly, editHouseFact !ro), openHouseFromHealth, splitHouseFromHealth, qualityMarkWhat · src/__tests__/validation-houses.test.ts · strings.ts treeManager.valHouseNumbersOverlap, valHouseNumberNoTown, valHouseNoLocation, editHouseFact, houses.integration.overlapDetail, noTownSubject, noTownDetail, noLocationDetail, splitHouse, searchHouse · ověřeno na app:c10e7295 -->

<a id="A5.11"></a>
## A5.11 What each built-in check of the app looks for

The app works out the seven built-in checks itself in the browser: without AI, without the network and free ("Always
on, no AI, free, instant."). They run with every report and cannot be turned off. Each has a row in the report
([A5.1.3](#A5.1.3)), and when it finds something, it gives a suggested step. It does not change the tree; each step
only opens the place where the thing is fixed.

| Check | Scope | Step | Explanation |
|---|---|---|---|
| **Data issues** | people of the scope | only with an error | [A5.11.1](#A5.11.1) |
| **Completeness and evidence** | people of the scope | with 1 person without a source | [A5.11.2](#A5.11.2) |
| **Structure** | whole tree | with 2 parts or more | [A5.11.3](#A5.11.3) |
| **Data safety** | whole tree | from 30 days without a backup and with changes | [A5.11.4](#A5.11.4) |
| **Ancestor coverage** | from one person | a gap up to great-grandparents | [A5.11.5](#A5.11.5) |
| **Places to identify** | whole tree | with 1 place without a location | [A5.11.6](#A5.11.6) |
| **Houses** | whole tree | none | [A5.11.7](#A5.11.7) |

- **Limits:** the scope **Direction** or **Person** narrows only **Data issues**, **Completeness and evidence** and
  **Ancestor coverage**. The other checks count the whole tree. None of them counts placeholder people.
- **Controls:** the report **Tree check** › **Built-in checks**; the row and the step each have their own button.
- **Since:** app 3.33.0

<!-- zdroj: app:5591f0d7 src/tree-health.ts HEALTH_SOURCES, healthSourcesFor (narrowing errors, evidence, ancestors), buildBuiltinReport, healthSteps · src/ui/tree-health-ui.ts healthFacts · src/ui/tree-health-dialog-ui.ts builtinsNote · strings.ts health.builtinsNote -->

<a id="A5.11.1"></a>
### A5.11.1 Data issues

The tree's data check: links, dates and age, sources and import, leads, duplicates and houses ([A5.2](#A5.2) to
[A5.6](#A5.6), [A5.10](#A5.10)). The row adds up all its findings; it gives a step only for an error.

- **What it looks for:** the rules and thresholds in [A5.2](#A5.2) to [A5.6](#A5.6), for example parents younger than
  12 or older than 80 at a child's birth, a life longer than 115 years, a marriage before a partner's birth. It is
  worked out over the whole tree and shows what concerns the people of the scope.
- **Example:** Josef Horák was born in 1862, his mother Marie Vlková died in 1860. The row "1 error (without "not an
  error")", the step "1 error in the data" with the reason **Child born after the mother's death**.
- **What can be done with it:** fix the fact at the person, for some findings **Fix** with one click
  ([A5.1.1](#A5.1.1)), or mark the finding **Not an error** ([A5.7](#A5.7)). A marked finding is no longer counted or
  shown until the mark is removed.
- **Limits:**
  - a step only for an error; findings to check and leads give no step, they stay in **Data issues**;
  - the step's reason names at most 2 kinds of the first errors;
  - **Show errors** and **Data issues ›** both scroll to the section **Data issues** of the report.
- **In the research:** the research has its own check `strom check` ([R5](R5-conflicts.md)); its result is the row
  **Research consistency** ([A5.12.9](#A5.12.9)).
- **Controls:** the report › **Data issues**; **Tree overview → Data quality** ([A5.8](#A5.8)).
- **Since:** app 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts openTreeHealthReport (validateTreeData(data) při každém otevření), healthFacts (healthErrorsShown s osobami rozsahu, validationCounts), healthStepParts case 'errors' (kinds.slice(0, 2)), runHealthStep case 'errors' scrollTreeHealthTo · src/tree-health.ts healthSteps (errors jen report.errors.errors > 0) · strings.ts health.srcErrorsValue, stepErrors, stepErrorsAct, linkErrors · src/validation.ts -->

<a id="A5.11.2"></a>
### A5.11.2 Completeness and evidence

Counts the people with no source at all.

- **What it looks for:** a person with no cited source on themselves, on any of their events or on any of their
  unions. A marriage's source thus backs both partners. Placeholder people are not counted.
- **Example:** Anna Horáková has a birth date from family memory and no citation. The row "without a source 12 of 80
  people", the step "12 people without a source" ("People with no source at all.").
- **What can be done with it:** **Show in tree** closes the report and highlights the people without a source in the
  tree ("People without a source: 12 people"). The count is worked out again as sources are added, and from there it
  is possible to go back to the report. A source is added with a citation ([A3.2](A3-evidence-in-the-app.md#A3.2)).
  There is no **Not an error** here.
- **Limits:** in the scope **Direction** or **Person** it counts only the people of the scope. **Data quality ›**
  opens the **Tree overview** at the section **Data quality** ([A5.8](#A5.8)).
- **In the research:** the research counts its people without evidence in `strom check` and `strom health` ("Data
  check"); the AI check **Sources** also looks for citations without a page or image ([A5.13.6](#A5.13.6)).
- **Controls:** the step **Show in tree**; the row **Data quality ›**.
- **Since:** app 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts noSource (computeEvidenceGaps(data).noSource, osoby rozsahu, isPlaceholder), runHealthStep case 'noSource' (highlightGroup kind noSource, recount, returnTo openTreeHealthReport section steps), healthSourceRow case 'evidence' (link quality) · src/evidence.ts computeEvidenceGaps · strings.ts health.srcEvidenceValue, stepNoSource, stepNoSourceWhy, stepNoSourceAct, treeOverview.hlNoSource · research:1b3685e0 src/core/health.ts builtin check.unproven -->

<a id="A5.11.3"></a>
### A5.11.3 Structure

Finds out whether all the people of the tree are connected into one family.

- **What it looks for:** groups of people not linked to each other by parents, children or partnership. A single
  person without any link is a part too. Only groups with a real person count.
- **An app newer than 3.41.0:** also a couple that arose only by adding a parent and has no children
  ([A9.11](A9-using-the-app.md#A9.11)).
- **Example:** the family of Marie Vlková's sister was added to the Horák tree, but nobody connected it. The row
  "24 unions · 2 unconnected parts", the step "Unconnected parts: 2" ("1 family without a link to the rest of the
  tree."), in **What holds the tree back** "1 family is not connected with the tree".
- **What can be done with it:** add the missing link at a person, or **Split into families** opens **Split**
  ([A14.4](A14-trees-and-structure.md#A14.4)) and the separate families can be saved as trees of their own. There is
  no **Not an error** here.
- **Limits:**
  - the count in the row and in the step's title includes the main family; the reason and **What holds the tree
    back** do not count it;
  - it always counts the whole tree, in the scope **Direction** or **Person** too;
  - **Structure ›** in **What holds the tree back** scrolls to **Built-in checks**; **Data quality ›** at the row
    opens the **Tree overview** at the section **Data quality**.
- **Controls:** the step **Split into families**; the row **Data quality ›**.
- **Since:** app 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts parts (findComponents(data).filter(c => c.count > 0)), healthStepParts case 'parts' (stepParts(count), stepPartsWhy(count - 1)), healthHoldsLines (holdsParts(count - 1), linkStructure → builtins), healthSourceRow case 'structure' (unions · qualityParts, allConnected, link quality), runHealthStep case 'parts' showSplitDialog · src/components.ts findComponents, describe (count = skutečné osoby) · src/tree-health.ts buildBuiltinReport (structure found při parts > 1) · strings.ts health.stepParts, stepPartsWhy, stepPartsAct, holdsParts, linkStructure, treeOverview.unions, qualityParts, allConnected -->

<a id="A5.11.4"></a>
### A5.11.4 Data safety

Watches when the whole tree was last saved to a file. A tree in the browser can vanish with the browser's data
([S8.1](S8-where-the-data-are.md#S8.1)); the file is a backup outside it.

- **What it looks for:** the days since the whole tree was last saved to a file, and when it was never saved, since
  it was created. It gives a step from 30 days, and only when the tree has changed since it was saved.
- **Example:** the Horák tree was last saved to a file on 4 Feb and people have been added since. 40 days later the
  row "backup file 4 Feb" and the step "The tree has not been saved to a file for 40 days" ("A backup file protects
  against losing the whole tree.").
- **What can be done with it:** **Save a backup** saves the whole tree to a file: to the file the tree is linked
  with, encrypted with encryption on, otherwise as a new copy. There is no **Not an error** here.
- **Limits:**
  - a tree without changes since it was saved gives no step, not even after 30 days;
  - in view mode and in a saved HTML the state is "unknown on this device"; a tree never saved yet has "not saved to
    a file yet";
  - the row has no link; saving works only in the open tree, another tree is opened first.
- **Controls:** the step **Save a backup**; the indicator **Only in browser** ([S8.4](S8-where-the-data-are.md#S8.4)).
- **Since:** app 3.33.0

<!-- zdroj: app:5591f0d7 src/tree-health.ts HEALTH_BACKUP_DAYS 30, buildBuiltinReport safety (days >= 30 && unsaved) · src/ui/tree-health-ui.ts healthFacts backup (fileCopyAt ?? createdAt, hasUnsavedChanges, isViewMode → null), healthSourceRow case 'safety' (faint), runHealthStep case 'backup' (healthOpenTree, saveTreeCopy) · src/ui/file-copy-ui.ts saveTreeCopy (activeFileHandleName → saveActiveTreeToFile, isEncryptionEnabled → saveTreeCopyEncrypted, exportTreeJSON full ALL_CONTENT) · strings.ts health.stepBackup, stepBackupWhy, stepBackupAct, srcSafetySaved, srcSafetyNever, srcSafetyUnknown -->

<a id="A5.11.5"></a>
### A5.11.5 Ancestor coverage

Finds the nearest generation of one person's ancestors in which someone is missing.

- **What it looks for:** generation by generation (parents, grandparents, great-grandparents, further) it compares
  the known places of the ancestors with the full number 2, 4, 8 … Only biological parents count, not placeholder
  people. An ancestor reached by more than one path fills more places. The first generation with a place missing is
  the finding.
- **From whom:** in the scope **Person** from the person checked, in the scope **Direction** from the direction's
  start person, otherwise from the person in the foreground of the open tree and without one from the tree's default
  person.
- **Example:** Jan Horák knows his parents and three of the four grandparents; Marie Vlková's father is missing. The
  row "from Jan Horák: grandparents 3 of 4 known", the step "Grandparents of Jan Horák: 3 of 4 known" ("The nearest
  generation with ancestors missing.").
- **What can be done with it:** **Show ancestors** and **Ancestors ›** both open the **Tree overview** at that
  person's ancestors. The missing ancestor can be added, or left for the research to look for (branch ends,
  [A5.12.7](#A5.12.7)).
- **Limits:**
  - a step only up to great-grandparents (3rd generation); a gap further out only in the row;
  - when each generation up to the oldest known ancestor is full: "from Jan Horák: no known generation has a gap";
  - without a person "no person chosen"; a person without parents has "parents 0 of 2 known".
- **Controls:** the step **Show ancestors**; the row **Ancestors ›**.
- **Since:** app 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts ancestors (ancestorGenerations, první g.filled < g.expected, jinak poslední plná, bez generací n 1 0 z 2), rootOf, healthSourceRow case 'ancestors' (srcAncestorsNone, srcAncestorsFull, srcAncestorsValue), runHealthSource ancestors (showTreeOverview section ancestors) · src/tree-overview.ts ancestorGenerations (bioParents, expected 2 ** n, filled po cestách, deepest), ancestorGenerationLabel · src/tree-health.ts ANCESTOR_STEP_MAX_GEN 3, healthScopeRoot · strings.ts health.stepAncestors, stepAncestorsWhy, stepAncestorsAct, linkAncestors, treeOverview.ancestorGeneration -->

<a id="A5.11.6"></a>
### A5.11.6 Places to identify

Counts the places of the tree that do not have a location on the map yet.

- **What it looks for:** each place written at births, deaths, people's events, marriages, divorces and union events
  that has no location in the tree. Places written the same way are one place; capitals, diacritics, full stops,
  commas and spaces do not matter.
- **Example:** the baptisms of the Horák children have "Dolní Lhota", which the map has not found yet. The row
  "4 places without a location", the step "4 places without a location" ("Places without a location are missing on
  the map.").
- **What can be done with it:** **Identify places** and **Places ›** both open the **Places** window with only the
  places without a location ([A6.5.10](A6-views.md#A6.5.10)). The location can be picked on the map, found by the
  map, or looked up in the research ([A6.5.2](A6-views.md#A6.5.2)). There is no **Not an error** here.
- **Limits:** it always counts the whole tree. The **Places** window opens only in the open tree that can be edited.
- **In the research:** a place gets the location the research knows from the research ([R4.1](R4-places.md#R4.1));
  the AI check **Places** looks for places written differently ([A5.13.5](#A5.13.5)).
- **Controls:** the step **Identify places**; the row **Places ›**.
- **Since:** app 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts placesUnplaced ([...collectPlaces(data).keys()].filter(k => !geos[k])), runHealthSource places (healthOpenTree, showPlacesManager unplaced), healthSourceRow case 'places' (r.active && found) · src/places.ts placeKey (NFD, lowercase, [.,;], mezery), forEachPlaceFact, collectPlaces · strings.ts health.stepPlaces, stepPlacesWhy, stepPlacesAct, srcPlacesOk, linkPlaces -->

<a id="A5.11.7"></a>
### A5.11.7 Houses

In a tree with house numbers it adds up the findings of the house checks ([A5.10](#A5.10)).

- **What it looks for:** **House numbers overlap in time** and **House number without a town** (to check), **House
  with history without a location** (lead). Findings marked **Not an error** are not counted.
- **Example:** the Horák house in Lhota has no. 9 (1820–1880) and no. 16 (1872–1915). The row "1 to check", or
  "every house with history has a location" when it finds nothing.
- **What can be done with it:** **Data issues ›** scrolls to the house findings; at them **House ›**, **Split the
  house…**, **Edit…** and **Not an error** ([A5.10](#A5.10)).
- **Limits:** only a tree with at least one house has the row; it gives no step.
- **In the research:** the research keeps houses itself ([S10](S10-houses.md)); the AI check **Houses** looks in the
  houses for what the data check does not see ([A5.13.8](#A5.13.8)).
- **Controls:** the row **Data issues ›**.
- **Since:** app 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts houses (hasNumberedHouse, shown.issues houseNumbersOverlap, houseNumberNoTown, houseNoLocation), healthSourceRow case 'houses' (linkErrors) · src/tree-health.ts buildBuiltinReport houses (count overlap + noTown, traces noLocation), healthSteps (houses žádný krok) · strings.ts health.srcHouses, srcHousesOk, srcHousesValue -->

<a id="A5.12"></a>
## A5.12 What the research's rows look for

The research works out its rows ([A5.1.4](#A5.1.4)) itself from its data, without an agent and without AI, and
changes nothing while doing so. They are in the report for a tree from the research that is running and can do it;
otherwise they are missing and the choice says why. `strom health` lists the same figures ([A5.9](#A5.9)).

| Row | Finding when | Scope | Explanation |
|---|---|---|---|
| **Certainty of research facts** | at least 1 fact waits for verification | of the scope | [A5.12.1](#A5.12.1) |
| **Awaiting action and task audit** | an old request or a task with an audit finding | of the scope | [A5.12.2](#A5.12.2) |
| **Directions and queue** | a direction is stuck or the queue is empty | of the scope | [A5.12.3](#A5.12.3) |
| **Strom fixes** | at least 1 fix waits | whole tree | [A5.12.4](#A5.12.4) |
| **Verification against originals** | a citation of an original without a page or image | of the scope | [A5.12.5](#A5.12.5) |
| **Decisions** | at least 1 item waits | of the scope | [A5.12.6](#A5.12.6) |
| **Branch ends** | a branch end not searched | of the scope | [A5.12.7](#A5.12.7) |
| **Material and batches** | a material or batch without a person | whole tree | [A5.12.8](#A5.12.8) |
| **Research consistency** | `strom check` found an error | whole tree | [A5.12.9](#A5.12.9) |
| **Tree growth** | never | whole tree | [A5.12.10](#A5.12.10) |

- **Limits:**
  - The Strom archive and the sample research have no directions, queue, requests, verification, branch ends or task
    audit.
  - Research steps have a button only in the open tree while the research is running; another tree is opened first.
  - The research sends at most 10 steps, in this order: research consistency, stuck directions, old requests,
    decisions, empty queue, Strom fixes, verification of directions, branch ends, materials.
- **Controls:** the report › **Built-in checks** and **Suggested steps**; terminal `strom health`.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows (found/ok, wholeTree) · research:1b3685e0 src/core/health.ts builtin (archive, lineOk, inScope), stepsOf (pořadí, STEPS_MAX 10) · src/core/live.ts GET /health/builtin -->

<a id="A5.12.1"></a>
### A5.12.1 Certainty of research facts

Counts the facts the research took over from an index or a copy and that wait for verification against the original
record.

- **What it looks for:** facts in verification tasks still waiting in the research
  ([S7.6](S7-reliability-and-verification.md#S7.6)). It gives a step for each direction with such facts, the direction
  with the most facts first.
- **Example:** in the direction Horákovi 5 births taken from an index wait. The row "5 facts to confirm", the step
  "5 facts to verify against originals · Horákovi" ("Facts taken from indexes, not from the original record.").
- **What can be done with it:** **Verify the direction** opens the bulk verification of facts
  ([S7.5](S7-reliability-and-verification.md#S7.5)). The agent then does the verification in the queue. There is no
  **Not an error** here.
- **In the research:** `strom verify bulk --scope line --of G… --dry-run`.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows confirm (verify.waiting) · src/ui/tree-health-ui.ts runHealthResearchStep verify → showVerifyBulkDialog · research:1b3685e0 src/core/health.ts builtin verify (verifyWaiting, byLine), stepsOf verify-line (facts sestupně) · src/commands/health.ts step verify-line → strom verify bulk · strings.ts health.srcConfirmValue, stepVerifyLine, stepVerifyLineWhy, actVerify -->

<a id="A5.12.2"></a>
### A5.12.2 Awaiting action and task audit

Watches requests that have had no answer for a long time, and tasks that do not wait the way the research needs.

- **What it looks for:** a request to an archive or parish sent more than 30 days ago without an answer, and tasks
  with a finding of the waits audit (`strom task audit`, [R6.9](R6-awaiting-action.md#R6.9)).
- **Example:** a request for an extract from the Lhota register went out 45 days ago. The row "1 request sent over
  30 days ago · 0 tasks with an audit finding", the step "1 request sent over 30 days ago without an answer" ("An
  answer may have come by post or email.").
- **What can be done with it:** **Record the answer** opens the research's **Awaiting action**
  ([S4.4](S4-research-from-the-app.md#S4.4)), where the answer is recorded. A task with an audit finding can be fixed
  there too ([S4.4.8](S4-research-from-the-app.md#S4.4.8)). Only old requests give a step.
- **In the research:** `strom task list --state waiting`, `strom task audit`.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows waiting (sentOld + tasksAudit) · research:1b3685e0 src/core/health.ts SENT_OLD_DAYS 30 (days > 30), sentOld, tasksAudit (auditTasks), stepsOf sent-old · app:5591f0d7 src/ui/tree-health-ui.ts researchStepTarget (waiting, decide → waiting), runHealthResearchStep (openWaitingScope, openResearchOverview showWaiting) · strings.ts health.srcWaitingValue, stepSentOld, stepSentOldWhy, actAnswer -->

<a id="A5.12.3"></a>
### A5.12.3 Directions and queue

Shows whether the agent has something to work on.

- **What it looks for:** an active direction without a single task in the queue (the direction is stuck) and an empty
  queue when at least one direction is active ([R2.2](R2-lines-and-queue.md#R2.2)). It lists open and parked tasks
  too.
- **Example:** the direction Horákovi is active, but all its tasks wait for an answer. The step "Direction Horákovi is
  stuck" ("No task of the direction is moving.").
- **What can be done with it:** at a stuck direction **Open**: when the direction has tasks waiting, it opens that
  direction's **Awaiting action**, otherwise the conversation with the direction's agent. An agent can be put on the
  direction from the direction too ([S4.3.3](S4-research-from-the-app.md#S4.3.3)). With an empty queue **Open the
  research** opens the research in the terminal.
- **Limits:** in the scope **Direction** only that direction.
- **In the research:** `strom run --research G…`, `strom task list --research G… --state waiting`, `strom run`.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows lines · research:1b3685e0 src/core/health.ts builtin lines (stuck = active && queued 0, lineOk), queue (open, parked, empty), stepsOf line-stuck, queue-empty (jen s aktivní linií) · stepsOf line-stuck action (waiting?research= / work?research=) · app:5591f0d7 src/ui/tree-health-ui.ts researchStepTarget (work → chat, open → open), healthStepParts line-stuck (target.link === 'work' ? actWork : actOpen → vždy actOpen), queue-empty actResearch · strings.ts health.srcLinesValue, stepLineStuck, stepQueueEmpty, actOpen, actResearch -->

<a id="A5.12.4"></a>
### A5.12.4 Strom fixes

Bulk data fixes the research offers after a new version of Strom: what an earlier version left in the research and the
new one does differently.

- **What it looks for:** fixes not yet decided on that find something in the research. Steps come first for fixes that
  do not read scans again, then by the number found.
- **Example:** the row "2 waiting", the step "2 Strom fixes wait" ("Repairs the research offers for the tree's
  data.").
- **What can be done with it:** **Run the fix** opens the **Tree fixes** window. A fix can be run, left without a
  change or decided later; confirming and undoing take place in the research.
- **Limits:** it always counts the whole research. A fix that reads scans again uses the subscription.
- **In the research:** `strom fixes show …`, `strom fixes run …`, `strom fixes decline …`, `strom fixes undo …`.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows fixes (wholeTree) · src/ui/tree-health-ui.ts runHealthResearchStep fixes → showResearchFixesDialog · src/ui/research-fixes-ui.ts · strings.ts research.fixes.title, intro · research:1b3685e0 src/core/health.ts builtin fixes (state pending && count > 0), stepsOf fix (paid až po zdarma, count sestupně) · src/commands/fixchecks.ts paid („readers read again“) · help: strom help fixes -->

<a id="A5.12.5"></a>
### A5.12.5 Verification against originals

Watches citations of original sources by which the record cannot be found again.

- **What it looks for:** a citation of a source in the form of an original that has no page or no image. The row
  counts the two separately.
- **Example:** Josef Horák's baptism cites the Lhota register without a page. The row "1 citation without a page ·
  3 without an image".
- **What can be done with it:** add the page or image in the citation ([A3.2](A3-evidence-in-the-app.md#A3.2)). It
  gives no step; verification of a direction is given by [A5.12.1](#A5.12.1).
- **In the research:** `strom health` ("Citations of originals: …"); the AI check **Sources** ([A5.13.6](#A5.13.6)).
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows originals (citations.noPage + noImage) · research:1b3685e0 src/core/health.ts builtin citations (jen form original) · assets/lang/cs.json ui.health.citations · strings.ts health.srcOriginalsValue -->

<a id="A5.12.6"></a>
### A5.12.6 Decisions

Counts what waits in the research for a person's decision.

- **What it looks for:** the items of the decisions section in **Awaiting action**: hypotheses, conflicts and imports
  the research does not decide alone ([R6.3](R6-awaiting-action.md#R6.3)).
- **Example:** two hypotheses about Marie Vlková's father and one conflict in a marriage date. The row "3 waiting",
  the step "3 items wait for a decision".
- **What can be done with it:** **Open** opens the research's **Awaiting action**, where the decision is made
  ([S4.4](S4-research-from-the-app.md#S4.4), [R10.3.1](R10-people-and-hypotheses.md#R10.3.1)).
- **In the research:** `strom status`.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows decide · research:1b3685e0 src/core/health.ts builtin decide (waitingFor section decide po druzích), stepsOf decide · strings.ts health.srcDecideValue, stepDecide, stepDecideWhy -->

<a id="A5.12.7"></a>
### A5.12.7 Branch ends

Looks for people at the end of a branch who have not been searched for yet and for whom the research has no next step
planned.

- **What it looks for:** a branch end in the state **Not searched yet**, **No known registers of the place** or
  **Birthplace unknown** and without a next step ([S3.3](S3-what-the-research-knows.md#S3.3)), among the people of the
  scope.
- **Example:** Marie Vlková's father is missing and his records have not been looked for. The row "6 not searched",
  the step "6 branch ends not searched" ("People at the end of a branch whose records have not been looked for.").
- **What can be done with it:** **New direction** opens the research in the terminal
  ([S4.5](S4-research-from-the-app.md#S4.5)). A direction for a branch end can be started in the app too
  ([S4.3.1](S4-research-from-the-app.md#S4.3.1)). Where to search is suggested by the AI check **Where to search
  next** ([A5.13.1](#A5.13.1)).
- **In the research:** `strom edge`; `strom health` lists at most 8 people.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows edges · research:1b3685e0 src/core/health.ts builtin edgePeople (end unsearched, no-books, no-place, next none, inScope), EDGE_PEOPLE_MAX 50 · src/commands/health.ts edges.people.slice(0, 8) · stepsOf edge action open · app:5591f0d7 src/ui/tree-health-ui.ts researchStepTarget (open → odkaz open), healthStepParts edge actNewLine · strings.ts health.srcEdgesValue, stepEdge, stepEdgeWhy, actNewLine, tree end.unsearched, noBooks, noPlace -->

<a id="A5.12.8"></a>
### A5.12.8 Material and batches

Counts material from the app or the phone that nobody has put with a person yet.

- **What it looks for:** files sent from the app or the phone in the state new (not taken back) and unsorted parts of
  batches ([R11.4](R11-material-from-the-user.md#R11.4)). The step takes the larger of the two numbers.
- **Example:** four photos of the Horák gravestones sent from the phone. The row "0 unsorted in batches · 4 without a
  person", the step "4 materials not sorted" ("Files and batches without a person.").
- **What can be done with it:** **Open Materials** ([A3.5](A3-evidence-in-the-app.md#A3.5)) and sort them, or leave
  the sorting to the agent.
- **Limits:** it always counts the whole research.
- **In the research:** `strom input list`.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows material (wholeTree) · research:1b3685e0 src/core/originals.ts materialWaiting (state new, ne retracted, from app/phone), src/core/health.ts batches, stepsOf material (max(unlinked, unsorted)) · strings.ts health.srcMaterialValue, stepMaterial, stepMaterialWhy, actMaterials -->

<a id="A5.12.9"></a>
### A5.12.9 Research consistency

The result of the research's own check `strom check` ([R5](R5-conflicts.md)).

- **What it looks for:** records of the research that do not fit together. The row lists errors and warnings; it is a
  finding only with an error.
- **Example:** an event points to a source that is not in the research. The row "1 error, 2 warnings", the step
  "Research consistency: 1 problem" ("The research's own check found records that do not fit together.").
- **What can be done with it:** **Open the research** opens the research in the terminal; `strom check` lists what
  and where.
- **Limits:** it always counts the whole research. The step is first in the research's order.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows consistency (found jen !ok nebo errors > 0, wholeTree) · research:1b3685e0 src/core/health.ts checkPart (errors level error, warnings warn), stepsOf check první · strings.ts health.srcConsistencyValue, stepCheck, stepCheckWhy -->

<a id="A5.12.10"></a>
### A5.12.10 Tree growth

Shows what was added in the research in the last 30 days. It is never a finding and gives no step.

- **Example:** "in 30 days +12 people, +40 facts, +9 sources".
- **Limits:** it always counts the whole research.
- **In the research:** `strom health` ("Grew in 30 days: …").
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows growth (vždy ok, wholeTree) · research:1b3685e0 src/core/health.ts growthOf (days 30) · strings.ts health.srcGrowthValue -->

<a id="A5.13"></a>
## A5.13 What each AI check does

The AI checks ([A5.1.6](#A5.1.6)) are done by the research agent. It reads the research's data and writes only
findings with proof; a person decides on each one ([A5.1.8](#A5.1.8)).

- **Who and when:** **Start check** gives the research one task at the start of the queue. It does not start the
  agent: the task is done by the agent's next session, started in the terminal (`strom run`,
  [R7.1](R7-when-the-agent-works.md#R7.1)) or from the app through **Work on the queue…**
  ([S4.2.3](S4-research-from-the-app.md#S4.2.3)). The agent's work uses the AI subscription
  ([R7.6](R7-when-the-agent-works.md#R7.6)).
- **How long:** the estimate per 100 people of the scope is given with each check below; one check takes at least
  3–5 min. The estimate of sessions divides the upper bound by the session's time (default 60 min,
  [R7.2](R7-when-the-agent-works.md#R7.2)). Checks a session does not manage are finished by the next session; checks
  gone through are not repeated.
- **In parts:** the agent goes through the checks in the order G, A, B, C, D, H, I, L, E, F, J, K. A scope with more
  than 200 people is gone through by directions and people, the oldest generation first. With **Only what changed
  since …** it gets only the records changed since the last AI check of the same scope.
- **What the agent may do:** read the research with `strom` commands (people, families, sources, stories, places,
  houses, `strom find`, `strom edge`, `strom check`). It may write only findings, checks gone through, the summary and
  the order of steps.
- **What the agent may not do:** add, change, retract or merge anything in the check's session. What looks wrong is a
  finding, not a fix. A value the user wrote or confirmed or that came from a family tree it only suggests
  (**suggestion only**).
- **Finding:** one problem with the records and literal proof, what is wrong and a suggested fix in one sentence in
  the research's language, an estimate of 5–15 min. At most 30 findings for the whole run; G and A come first. The
  agent does not write a dismissed finding again.
- **Result:** **AI findings** of the report, **Tree overview → Data quality**, terminal `strom health show C…` and
  `strom audit list` ([A5.9.1](#A5.9.1)). An accepted finding is a task in the queue; the agent then makes the fix
  with ordinary commands, with history and undoable.
- **Enforced by the code:** a finding only in the session of the check's task, only the checks asked for, with proof;
  at most 30; neither a dismissed nor an accepted finding arises again; only a person may decide.
- **Method only:** the ban on writing to the research in the check's session, **suggestion only** at values of the
  user and of a family tree, the order of the checks and G and A first.
- **Controls:** the choice **Tree check** › **AI checks** · terminal `strom health --ai`, `strom audit`.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md (Rules: Read only, proof, --suggest-only, at most 30, G a A first, one finding one problem, dismissed; Reading the tree) · src/core/audit.ts AUDIT_MAX 30, startRun (task enrich, queueAt next, origin health:C…), addFinding (audit.no-run, audit.type, proof, audit.dismissed, audit.accepted, audit.limit), checked, decide · src/brief/audit.ts PEOPLE_NAMED 200, checkText (gone through, --minutes 5-15, --severity), peopleText (changedSince), dismissed.slice(-100), closing · src/core/health.ts AUDIT_ORDER, AUDIT_CATALOG per100, LEAST [3, 5], estimate (sessions = ceil(hi / run.minutes), DEFAULT_RUN_MINUTES 60) · src/core/live.ts POST /health · assets/lang/cs.json ui.health.ai.queued · app:5591f0d7 strings.ts health.aiNote -->

<a id="A5.13.1"></a>
### A5.13.1 G · Where to search next

At branch ends and stuck directions it suggests a concrete source for the place and time.

- **What it looks for:** by the jurisdictions of places, the research's books (`strom recordset list`), lessons,
  earlier searches and the archives Strom knows: a register, parish, archive, census or land register. What the
  research does not know (it knows no register for a place) it says, and finding that out is the suggested fix.
- **Example:** "Marie Vlková's father: born about 1835 in Lhota; Lhota belonged to the parish of Dolní Lhota, the
  birth register 1830–1850 is in the research's books. Suggestion: search it."
- **Default:** recommended; about 2–4 min per 100 people.
- **In the research:** branch ends `strom edge` ([A5.12.7](#A5.12.7)); an accepted finding is a search task.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md G · src/core/health.ts AUDIT_CATALOG G per100 [2, 4] · app:5591f0d7 src/research-health-ai.ts HEALTH_AI_CATALOG · strings.ts health.aiTypes.G -->

<a id="A5.13.2"></a>
### A5.13.2 A · Stories and notes

Compares stories and notes with the facts.

- **What it looks for:** a story that rests on no fact; a story or note that says something other than the facts
  (another year, place, partner); a note that promises what is not in the research.
- **Example:** Jan Horák's story says "he was born in Lhota", the birth fact has Dolní Lhota.
- **Default:** recommended; about 1–3 min per 100 people.
- **In the research:** `strom story show P…`; a story keeps its sources ([R3.9](R3-verification-and-citation.md#R3.9)).
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md A · src/core/health.ts AUDIT_CATALOG A per100 [1, 3] -->

<a id="A5.13.3"></a>
### A5.13.3 B · Hypotheses and conflicts

Looks for open questions the data have already settled.

- **What it looks for:** an open hypothesis or conflict the records already decide (the finding names which); a task
  that waits although its goal has been met elsewhere.
- **Example:** the hypothesis "Marie Vlková is the daughter of Josef Vlk" is open, but a new marriage record names him
  as the father.
- **Default:** recommended; about 1–2 min per 100 people.
- **In the research:** decisions ([R6.3](R6-awaiting-action.md#R6.3)), hypotheses
  ([R10.3](R10-people-and-hypotheses.md#R10.3)), conflicts ([R5](R5-conflicts.md)). An accepted finding is a task; the
  hypothesis is then decided by whoever the choice **Who decides the hypotheses** gives it to
  ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)).
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md B · src/core/health.ts AUDIT_CATALOG B per100 [1, 2] -->

<a id="A5.13.4"></a>
### A5.13.4 C · Unfinished import

Looks for what was left half done after a conversion or import.

- **What it looks for:** records of a conversion or import still marked as taken over; input files with parts nobody
  has gone through; notes with numbers of records that do not exist.
- **Example:** 3 images in the batch of Horák photos were left unchecked.
- **Default:** recommended; about 0.5–1.5 min per 100 people.
- **In the research:** `strom input list`; material and batches ([R11.4](R11-material-from-the-user.md#R11.4)).
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md C · src/core/health.ts AUDIT_CATALOG C per100 [0.5, 1.5] -->

<a id="A5.13.5"></a>
### A5.13.5 D · Places

Looks for places that do not fit.

- **What it looks for:** one place written in different ways; a place written in another parish or estate than its
  records show.
- **Example:** "Lhota" and "Lhota u Dolní Lhoty" at the baptisms of the same family are most likely one place.
- **Default:** recommended; about 1–2 min per 100 people.
- **In the research:** `strom place show L…`; the research's places ([R4](R4-places.md)). Locations on the map are
  counted by the built-in check **Places to identify** ([A5.11.6](#A5.11.6)).
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md D · src/core/health.ts AUDIT_CATALOG D per100 [1, 2] -->

<a id="A5.13.6"></a>
### A5.13.6 H · Sources

Checks what backs the facts.

- **What it looks for:** a fact without a source; a citation without a page or image; a source from another parish
  than the place of its event.
- **Example:** Jan Horák's death in Lhota cites the register of another parish.
- **Default:** recommended; about 1–3 min per 100 people.
- **In the research:** `strom source show S…`; citations without a page and image are also counted by the row
  **Verification against originals** ([A5.12.5](#A5.12.5)), people without a source by the check **Completeness and
  evidence** ([A5.11.2](#A5.11.2)).
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md H · src/core/health.ts AUDIT_CATALOG H per100 [1, 3] -->

<a id="A5.13.7"></a>
### A5.13.7 I · Names in a family line

Looks for given names and surnames written inconsistently in a family line.

- **What it looks for:** variants of a name, female forms, a description instead of a name. Each finding is only a
  suggestion; the values do not change.
- **Example:** "Horáková" for one sister and "Horák" for the other, from one family.
- **Default:** recommended; about 0.5–1.5 min per 100 people.
- **In the research:** a person's names ([R10.5](R10-people-and-hypotheses.md#R10.5)); the tree's surname forms
  ([A4.7](A4-surnames-and-families.md#A4.7)).
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md I (--suggest-only) · src/core/health.ts AUDIT_CATALOG I per100 [0.5, 1.5] · app:5591f0d7 strings.ts health.aiTypes.I -->

<a id="A5.13.8"></a>
### A5.13.8 L · Houses

Checks the research's houses.

- **What it looks for:** a person in a house without a source; a house without a location; residents of a house who
  overlap in it at an impossible time.
- **Example:** Josef Horák lives in Lhota no. 12 in 1850–1870 and no source says so.
- **Default:** recommended, only in a tree with house numbers; about 1–2 min per 100 people.
- **In the research:** `strom house show H…`; houses ([S10](S10-houses.md)); house checks in the app [A5.10](#A5.10).
- **Since:** app 3.33.0 (research 1.38.0)
- **From research 1.45.0:** a task from an accepted finding counts as a house task and in the app's **Queue** stands
  under **Houses** (app 3.40.0). <!-- zdroj: research:54b8a35f (nález L → kind house) · app:5b27feee (skupina z taskKind) · CHANGELOG.cs.md 3.40.0, výzkum 1.45.0 -->

<!-- zdroj: research:1b3685e0 assets/method/audit.md L (i „a house with no position“) · src/core/health.ts AUDIT_CATALOG L per100 [1, 2], houses · app:5591f0d7 src/research-health-ai.ts HEALTH_AI_CATALOG L houses · strings.ts health.aiTypes.L (bez domu bez polohy) -->

<a id="A5.13.9"></a>
### A5.13.9 E · Possible duplicates

Looks for pairs of people who may be one person and whom the data check does not see.

- **What it looks for:** name variants and Latin or German forms. The agent compares each pair with `strom person
  compare` before it writes a finding.
- **Example:** "Joannes Horak" and "Jan Horák" with the same birth year and parents.
- **Default:** **demanding**, not ticked by itself; about 4–8 min per 100 people.
- **In the research:** possible duplicates in the app [A5.6](#A5.6); identifying people [R10](R10-people-and-hypotheses.md).
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md E · src/core/health.ts AUDIT_CATALOG E heavy, per100 [4, 8] -->

<a id="A5.13.10"></a>
### A5.13.10 F · Citation against transcript

Compares a fact with the transcript of the cited record.

- **What it looks for:** a fact whose cited record, by its transcript, speaks of another person or another year. It
  does not compare with the image; that is verification ([S7](S7-reliability-and-verification.md)).
- **Example:** Anna Horáková's birth in 1864 cites an entry whose transcript reads Anna Vlková 1846.
- **Default:** **demanding**, not ticked by itself; about 4–8 min per 100 people.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md F · src/core/health.ts AUDIT_CATALOG F heavy, per100 [4, 8] -->

<a id="A5.13.11"></a>
### A5.13.11 J · Families and gaps

Looks in families for what suggests a missing child or a wrong record.

- **What it looks for:** an unusual gap between children's baptisms (a child to look up); two siblings of the same
  name without the elder one's death; a marriage after the children's births without legitimation.
- **Example:** between the baptisms of the children of Jan Horák and Marie Vlková there is a gap 1858–1866.
- **Default:** **demanding**, not ticked by itself; about 3–6 min per 100 people.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md J · src/core/health.ts AUDIT_CATALOG J heavy, per100 [3, 6] -->

<a id="A5.13.12"></a>
### A5.13.12 K · Life and time

Looks in texts for what contradicts a person's life.

- **What it looks for:** only what the texts say: a witness or godparent recorded after their death, a residence in
  the transcript against the facts.
- **Example:** Jan Horák is a godparent in 1885, but he died in 1880.
- **Default:** **demanding**, not ticked by itself; about 3–6 min per 100 people.
- **Since:** app 3.33.0 (research 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md K · src/core/health.ts AUDIT_CATALOG K heavy, per100 [3, 6] -->
