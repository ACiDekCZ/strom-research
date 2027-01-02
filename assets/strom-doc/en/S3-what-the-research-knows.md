<a id="S3"></a>
# S3 What the research knows

The chapter describes what the app shows about a person from the research: the dialog **What the research knows** with
the sections **Above the person**, **Conflicts**, **Hypotheses** and **Searched**, and the section of the same name in
the research panel. Describes the Strom app 3.21.2 (and the research 1.25.2). Changes from a later version carry its number.

<a id="S3.1"></a>
## S3.1 What the research knows only reads what the research sent

For each person the research adds special blocks to the family tree for the app: conflicts, hypotheses, searched
sources and the edge of the tree above the person. The app only shows them. Nothing in them changes in the app and the
app does not send them back; they live in the research. The dialog's header carries the date of the research "as of
…".

- **Where from:** from the bridge (the family tree the app loads from the running research, see
  [S1](S1-connecting-app-and-research.md)) or from the file `output/tree-strom.ged`. Both come from the same export of
  the research.
- **What the dialog does not show:**
  - levels of certainty of facts ([R3.1](R3-verification-and-citation.md#R3.1)) and evidence
    ([R3.8](R3-verification-and-citation.md#R3.8));
  - **Awaiting action** ([R6](R6-awaiting-action.md));
  - directions and the queue as a whole ([S4](S4-research-from-the-app.md)); the person's directions and tasks are
    only in the section **Above the person** ([S3.3](#S3.3)).
- **Limits:**
  - A family tree from another program and a copy without the research's blocks do not have the dialog.
  - Conflicts may be taken from a newer version of the research that the app has read but not loaded yet
    ([S2](S2-edits-from-the-app.md)). A conflict decided from the app disappears at once, even before the new version
    is loaded. The dialog can thus differ from the loaded data.
- **Controls:** app: nothing to set. Terminal: the file is created at every write of the research.
- **Since:** app 3.4.0 with research 1.6.0

<!-- zdroj: app:src/ged-parser.ts:185-335 _STROM_CONFLICT/_STROM_HYPO/_STROM_SEARCHED/_STROM_EDGE, :2351-2375 _STROM_ASOF · src/ged-exporter.ts (bloky nepíše) · src/ui/research-sync-ui.ts:2908-2937 researchConflictsOf, researchConflictsShown, settledConflicts · research:src/gedcom/export.ts:760-805 known() · src/commands/output.ts:94 · src/core/live.ts (hlavička: "The app never sends them back") -->

<a id="S3.1.1"></a>
### S3.1.1 When the research sends the blocks

The research adds the blocks only to the family tree for the Strom app, and only when the app can show that part. It
follows the version of the app it knows.

| Part | App from | Research from |
|---|---|---|
| conflicts, searched sources, "as of" | 3.4.0 | 1.6.0 |
| **Above the person** | 3.6.0 | 1.9.0 |
| hypotheses with versions and the switch **Show** | 3.11.0 | 1.14.0 |

- **Limits:** an unknown version of the app and another copy of the app (its own address of the app) are taken as
  current.
- **Since:** research 1.6.0

<!-- zdroj: research:src/core/stromapp.ts APP_OPENS_LINKS="3.4.0", APP_SHOWS_EDGES="3.6.0", APP_SHOWS_HYPOTHESIS_LINKS="3.11.0" · src/commands/output.ts:94 appOpensLinks, appShowsEdges -->

<a id="S3.2"></a>
## S3.2 Where What the research knows opens

The dialog opens from the person menu, submenu **Research → What the research knows**. The item is there only when the
research knows something about the person: at least one conflict, hypothesis, searched source, or the section **Above
the person**. It carries open conflicts as a number, e.g. "2 conflicts".

- **Other ways into the dialog** (each opens it at its own place):
  - the mark **conflict ›** at a field when editing a person (at the date and place of birth and death, the name,
    sex, title and name suffix): a single conflict that can be decided by a side opens the conflict card, otherwise
    the dialog;
  - the person menu, the block of signals "n conflicts · n hypotheses" with the link **What the research knows ›**;
  - the stub of the research edge above the card opens the section **Above the person** ([S3.3](#S3.3));
  - at a link shown in the view only, **What research knows about the link**, and the line label "unproven"
    ([S3.5.1](#S3.5.1));
  - the conflict card, **More in What the research knows ›**;
  - a row of the section in the research panel ([S3.7](#S3.7)).
- **Limits:**
  - Reading works everywhere: on a phone, in a locked family tree and in a read-only one.
  - Buttons that open the research are only on a computer (a device without a touch pointer), with **Strom Research
    on this computer** on, and only those the research announced ([S1](S1-connecting-app-and-research.md)).
  - An island alone (a family outside the tree) does not add the item to the menu.
- **Controls:** app: person menu → **Research → What the research knows**.
- **Since:** app 3.4.0
- **From app 3.22.0:** at the top of the submenu **Research** are the directions the person is in.
- **From app 3.31.0:** **What the research knows** is in the submenu **Research** with the number whenever the
  research knows something about the person, even when the block of signals above the menu (conflicts, a question)
  leads to the same dialog. Until now it was missing there in such a case. When **What the research knows** would be
  the only item of **Research** (without a submenu, for example on a phone), it is not repeated right next to the
  signal.

<!-- zdroj: app:src/ui/person-research-ui.ts:140-150 personResearchKnows, markResearchConflicts · src/ui/context-menu.ts personSection · src/ui/card-signals-ui.ts · src/card-signals.ts:171-194 · src/ui/view-links-ui.ts:326 · src/renderer.ts:5479 · src/ui/research-edge-ui.ts:205, :364 · src/ui/conflict-panel-ui.ts:274 · src/ui/research-ui.ts:2119 researchLinkAvailable · HEAD context-menu.ts personInLineItems (spec 038 §5.1) · 3.31.0: app 04185a08 src/ui/context-menu.ts personResearchKnows vždy, researchRowsBesideSignals (jediná položka vedle signálu se neopakuje) · SPEC.md 1120-app-117-smazani (Přibaleno) -->

<a id="S3.3"></a>
## S3.3 Above the person shows where the tree ends and what comes next

The section is at a person above whom the tree does not continue: the person has no parents, only one, or no record
supports the parents. It says why the search stops here and what happens next.

- **Why it ends:** e.g. "Father not named in the entry", "The registers did not survive", "Known registers begin
  1784", "A gap in the registers", "Searched, not found", "An archive remains", "Partly searched", "Not searched
  yet", "Birthplace unknown", "The parents are not documented by a record". A limit of the direction replaces it:
  "The direction's limit ends here", "The direction is paused", "The direction has ended", "Probably living, not
  researched" ([R2.1.2](R2-lines-and-queue.md#R2.1.2)).
- **What next:** "The agent is working on it right now", "Waiting for an answer", "In the queue as no. 3", "A task
  will be added with the next session", "Waiting outside the queue (paused direction)", "Strom has nothing more to
  suggest. A decision is needed.", "Nothing is planned". The app computes it live from what the research is doing
  right now.
- **Timeline "Baptism 1780–1800":** the years where a baptism is searched for, with the legend *searched, not found*
  / *no registers* / *not searched* and an estimate of the year of birth (▲, e.g. "estimate 1790 from the marriage
  1815").
- **Known birth registers** with access: *free online*, *online, login*, *reading room*, *on request*, *not
  preserved*.
- **Tasks:** the position in the queue, or why it stands (*paused direction*, *ended direction*, *family outside the
  tree*, *put off until …*); finished ones under **Tried tasks · n**.
- **Work:** the number of searches, the number of the agent's sessions with the cost, "last …". In an archive
  there are neither sessions nor cost.
- **Hypotheses:** a possible link to another person, a family outside the tree ("family outside the tree, 4
  people"), how many tasks are waiting, which tasks test the hypothesis.
- The link "2 open conflicts ↓" scrolls to the section **Conflicts**.
- **Limits:** "as of …" is in the section header only when the research is older than today.
- **Controls:** app: **Settings → Tree view → Research edge** (*Off* / *To decide* / *All*) controls only the stubs
  above the cards, not this section. The option is only for a family tree from the research. *To decide* is missing
  for a copy that has no queue. Terminal: `strom edge`.
- **Since:** app 3.6.0 with research 1.9.0; several families outside the tree from app 3.13.0 with research 1.16.0

<!-- zdroj: app:src/ui/research-edge-ui.ts researchEdgeSectionHtml, :372-373 stale asOf, :445-448 sessions/cost, edgeOf · :560-600 nastavení · index.html:22496, :22540 · strings.ts researchEdge.* · research:src/core/edge.ts EDGE_MISSING, EDGE_SCOPES, EDGE_ENDS, EDGE_NEXT · CHANGELOG 3.13.0 -->

<a id="S3.3.1"></a>
### S3.3.1 Actions at Above the person

| Button | When it is there | What it opens |
|---|---|---|
| **Chat** (**Decide in the chat** when "A decision is needed") | always | a conversation with the agent about the person |
| **Person review** | always | a review of the person in the research |
| **Resume the direction** | the direction is paused or ended | the terminal with the choice of the direction |
| **Answer** | a task of the person waits for an answer | the task in the research ([R6](R6-awaiting-action.md)) |

- **Limits:** only for a person from the research, only where the research announced the link ([S3.2](#S3.2)). In an
  archive and in a research waiting for an agent there are none, because each leads to the agent.
- **Controls:** app: the buttons under the section.
- **Since:** app 3.6.0
- **From app 3.22.0:** **Resume the direction** resumes the direction right through the bridge when the research can
  do it, without the terminal.

<!-- zdroj: app:v3.21.2 src/ui/research-edge-ui.ts:489-506, :539-548 · HEAD research-edge-ui.ts managesDirections -->

<a id="S3.4"></a>
## S3.4 Conflicts

The section **Conflicts** shows the conflicts of the person and of the families where the person is a partner. Open
ones come first, then decided ones with the row "decided: … (…)". The source can be opened in the source
viewer. What a conflict is, where it is visible and how it is decided is described in [R5.6](R5-conflicts.md#R5.6).
Deciding by a side from the app is described in [R5.6.1](R5-conflicts.md#R5.6.1).

- **Limits:** **Decide in the research** and **Leave it to the agent** are only for a person from the research and
  only where the research announced them.
  **Leave it to the agent** is missing in an archive and in a research waiting for an agent.
- **Controls:** see [R5.6](R5-conflicts.md#R5.6).
- **Since:** app 3.4.0 with research 1.6.0
- **From app 3.22.0:** a conflict that arose from an edit in the app carries the text "An edit made in the app
  differs from the research here; this is decided in the research." (until now always "The sources disagree here;
  this is decided in the research.").
- **From app 3.37.0 (research 1.42.0):** a conflict from an edit is decided right in the section: the choice of a
  side, an optional **Reason** and **Send** ([R5.6.3](R5-conflicts.md#R5.6.3)), for a child's parents and a deleted
  person too ([R5.6.1](R5-conflicts.md#R5.6.1)). An app that is not paired offers **Pair and send**
  ([R5.6.2](R5-conflicts.md#R5.6.2)).
- **From app 3.37.0 (research 1.42.0):** a conflict between sources is decided in the section too: a claim or
  **Another conclusion**, a required **Reason** and **Send**; the other conflicts between sources have **Decide**
  ([R5.6.6](R5-conflicts.md#R5.6.6)). A decided conflict with a reason has under the row “decided: …” the day, where it
  was decided and the reason ([R5.6.7](R5-conflicts.md#R5.6.7)).

<!-- zdroj: app:src/ui/person-research-ui.ts showPersonResearchDialog (Rozpory), activeResearchNoAgent · research:src/gedcom/export.ts:760-805 · HEAD person-research-ui.ts conflictFromEdit, strings.ts conflict.editOnly · HEAD research-decide.ts conflictFromEdit -->

<a id="S3.4.1"></a>
### S3.4.1 Source retracted – to review

A conflict that rested on a source deleted in the research ([R3.10](R3-verification-and-citation.md#R3.10)) has the
tag **to review** next to its status. In the column **Source** the value has "source retracted". An open conflict
carries the sentence "The source of one of the values was retracted; the conflict awaits review."

- A decided conflict with the mark is shown as a card, not as the row "decided: …", with the sentence "The decision
  also rested on the retracted source; it awaits review." and two choices:
  - **Decision stands:** takes the mark off through the bridge (as `strom conflict keep`); the decision stays as it
    is;
  - **Decide again in the research:** opens the decision in the research as **Decide in the research**
    ([R5.6](R5-conflicts.md#R5.6)); a new decision takes the mark off too.
- The mark is visible in **What the research knows**, on the conflict card with the sides, in the panel at a field
  when editing a person and in the Table's bubble. The conflict does not close by itself.
- **Limits:**
  - **Decision stands** is only with a research that can delete sources and with the bridge running. With a
    read-only research it says "The research is read-only; the decision cannot be confirmed here.";
  - **Decide again in the research** only where the research can be opened ([S3.2](#S3.2)), and only at a person
    from the research.
- **Controls:** app: **What the research knows** → **Conflicts** → **Decision stands** / **Decide again in the
  research**; terminal: `strom conflict keep X…`.
- **Since:** app 3.31.0 with research 1.36.0

<!-- zdroj: app:801189d6 src/ui/person-research-ui.ts conflictUnderReview, reviewTagHtml, researchConflictReviewCardHtml (keepOn = conflictKeepOffered, canDecide = researchLinkAvailable + personResearchRef), keepResearchConflict · src/source-retract.ts conflictKeepOffered, keepConflict (/conflict/keep) · src/ui/conflict-decide-ui.ts, conflict-panel-ui.ts, table-view/table-research-bubble.ts · strings.ts research.review.* · research:e6bbfb40 src/commands/analysis.ts conflict keep · spec 117 §8 -->

<a id="S3.5"></a>
## S3.5 Hypotheses

The section **Hypotheses** shows the hypotheses that concern the person: the person is their subject, or some version
names the person. Each hypothesis can be expanded. Under the title are the number and the state: *open*, *decided for
B*, *abandoned*, the number of versions and a note. Open ones are expanded.

- **Row of a version:** the letter and the claim (a long one expands) and what the version does with the tree:
  "shown · + 2 people · Find", "+ 2 people", "The tree records this already", "Text only, cannot be shown.", "no link
  to people in the tree", for a decided one *chosen*, "Now linked for real", "No longer valid: …".
- **Which hypotheses the research sends:** open ones; decided and abandoned ones only those whose versions carry
  links, and to an app that decides hypotheses ([S3.5.2](#S3.5.2)) also those that can be decided in the app, without
  a link too (so that they can be changed and reopened). Withdrawn ones never.
- **Who decided:** a hypothesis the agent decided ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)) carries *decided
  by the agent* with the day and **Reason** (the text of the decision in the research's language; a long one expands).
- **Limits:** a hypothesis can be decided from the app by choosing a version that the research terminal confirms
  ([S3.5.2](#S3.5.2)); otherwise it is decided in the research ([R10.3.1](R10-people-and-hypotheses.md#R10.3.1)). Who
  decides, a person or the agent, is a choice of the research ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)).
- **The offer The AI decides:** with **The user decides** saved and 10 or more open hypotheses in the tree, the
  sentence "N open hypotheses wait for a person to decide; with "The AI decides" the agent decides them itself, each
  with its reason." stands above the hypotheses. The switch is confirmed right in the app, with an older research in
  its terminal ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)).
- **Controls:** app: the switch **Show** at a version ([S3.5.1](#S3.5.1)); **Choose** at a version and the other
  choices ([S3.5.2](#S3.5.2)); **Decide in the research**, at a decided one **Change in the research**, opens the
  hypothesis in the research on this computer; **Switch to "The AI decides"** turns the AI on after a confirmation,
  with an older research it opens its terminal; **Hide** hides the offer for this research.
- **Since:** app 3.11.0 with research 1.14.0 (versions, state, **Show**); the list of hypotheses from app 3.4.0
- **From app 3.25.0:** *decided by the agent* with the reason (with research 1.29.0), **Decide in the research**,
  **Change in the research** and the offer **The AI decides**.
- **From app 3.27.0:** with research 1.31.0 a decision by choosing a version right on the card ([S3.5.2](#S3.5.2)).

<!-- zdroj: app:src/ui/person-research-ui.ts researchHypothesesHtml · strings.ts research.hypo*, hypoByAgent, hypoReason, hypoChange, decideInResearch, viewLinks.*, hypoOfferAgent, hypoOfferSwitch, hypoOfferHide · person-research-ui.ts researchHypothesesOffer (HYPOTHESES_OFFER_MIN = 10) · research:src/gedcom/export.ts:309-325 hypothesisPeople, _BY agent / DECI / _AT (brána APP_SHOWS_HYPOTHESIS_DECIDER) · CHANGELOG 3.11.0, 3.25.0 -->

<a id="S3.5.1"></a>
### S3.5.1 Show: linked in the view only

The switch **Show** draws a version of a hypothesis into the tree as "Linked in the view only". The family tree's data
do not change. The versions of one hypothesis exclude each other; at most one can be on, or none.

- **Limits:**
  - the switch is only at an open hypothesis and only at a version that can be drawn;
  - it is drawn only in the views Family and Descendants ([A6](A6-views.md));
  - the choice belongs to the device and the family tree; it goes with the backup of everything, not with a copy of
    the family tree;
  - with the bridge only when the research sends the links of hypotheses.
- **Controls:** app: **Show** in the dialog; at a drawn link the menu **What research knows about the link**.
- **Since:** app 3.11.0 with research 1.14.0

<!-- zdroj: app:src/view-links.ts strom-view-links:{treeId}, strom-view-links-master:{treeId}, viewLinksAvailable (HYPOTHESIS_LINKS) · src/ui/view-links-ui.ts:326 · strings.ts viewLinks.state -->

<a id="S3.5.2"></a>
### S3.5.2 Deciding a hypothesis in the app

The card of a hypothesis in **What the research knows** lets the hypothesis be decided: each version has **Choose**.
Each choice opens the research terminal, where it is confirmed ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3));
until it is confirmed nothing changes in the app.

- **Card:** versions with **For:** and **Against:** and **Sources (n)** (the sources the version names); the agent's
  proposal ("proposed by the agent: B") with **Accept proposal B**, for abandoning **Accept: no version holds**; under
  the versions **No version holds** and **Leave open**. A version that links 50 or more people has a pill ("links 214
  people"). At a version there can be what it does with the tree: at a version that links no one, "The tree does
  not change; only the decision is recorded." (the same sentence as while waiting and in **Awaiting action**; it
  does not show when changing from a version with a link, the link leaves the tree), at a version whose links the
  tree already has, "The tree stays as it is; the research only records the decision." and at a version where the
  old link remains, "The tree stays as it is: the old link remains, further work stands on it."
- **A hypothesis without a link:** a hypothesis whose versions connect no one to the tree (where a person came from,
  say) is decided the same way. The tree does not change; the research only records the decision.
- **Waiting:** "Waiting for confirmation in the research" and "To be confirmed in the research terminal (Enter = yes):
  decide H0001 for version B. Then the terminal optionally asks for a reason. Nothing changes here until confirmed."
  At a version that connects no one and takes no link of an earlier decision off the tree it adds "The tree
  does not change; only the decision is recorded." After 10 minutes "Not confirmed by the research yet": "Waiting for over 10 minutes. The terminal may have been
  closed; “Open again” asks once more." with **Open again** and **Stop waiting**. When the research meanwhile decided
  otherwise: "Already decided in the research: A".
- **After the confirmation** the app loads the new version of the research (the research wrote the links) and the
  tree refreshes; the message "Hypothesis H0001 decided: B", on the card "decided in the app". When the research's
  version has other changes too, the app asks (**Load**, or **Later**: "the tree stays as it is for now"); before
  loading it saves a backup. After a decision the app turns **Show** ([S3.5.1](#S3.5.1)) off at the other hypotheses
  of the same person; after choosing a version that connects no one they stay shown.
- **A decided hypothesis:** "Holds since {day}: B" and earlier decisions ("before: A, …"). **Change** shows the
  versions again with **Choose** (**Cancel the change**; the terminal asks for the reason of the change). **Reopen**
  says what changes in the tree ("The link of 2 people leaves the tree.", "Nothing changes in the tree."). Where
  reopening is not possible, the reason stands instead of the button ("Cannot be reopened: further work stands on the
  link the decision wrote (2 links). Change is possible.") with the link **Decide in the research**.
- **Awaiting action:** hypotheses to decide are in the group **Hypotheses to decide** (chip **Decisions**, [S4.4](S4-research-from-the-app.md#S4.4)):
  "H0022 · question", the agent's proposal with **Accept proposal B** and **Leave open**, or the versions with
  **Choose**; **More ›** opens the card at the person. With a research that accepts proposals at once: a checkbox at a
  hypothesis with a proposal, **Select all with a proposal**, "n selected." (at a large link "Large link: H0001 → B links 214 people.") and **Accept proposals
  (n)**, at most 50 at once ("At most 50 at once."). The terminal confirms once; the message says how many proposals
  were accepted. At a hypothesis that cannot be decided here: "Only the research decides this one." When no choice of
  a row changes the tree, "The tree does not change; only the decision is recorded." stands under it once; when only
  some versions keep the tree, it stands at each of them.
- **Edge of the tree:** the bubble "?" at an edge with a hypothesis also has **Choose** at the versions.
- **Limits:**
  - the choices are only with a research on this computer that can do them; on a phone, a tablet and in a browser
    elsewhere the card only reads ("Decided on the computer with the research."), a read-only copy too. On a paired
    device the decision is possible from app 3.37.0 ([S5.12](S5-phone.md#S5.12));
  - a version that merges people or makes siblings: "Merging people is decided in the research.";
  - with an older research the card stays as before, with **Decide in the research** ([S3.5](#S3.5)).
- **Controls:** **What the research knows** → **Hypotheses**: **Choose**, **Accept proposal …**, **No version
  holds**, **Leave open**, **Change**, **Reopen**; **Awaiting action** → **Hypotheses to decide**. Choices that open the terminal
  carry its mark ([S4.5.1](S4-research-from-the-app.md#S4.5.1)).
- **Since:** app 3.27.0 with research 1.31.0
- **From app 3.28.0:** **Select all with a proposal** is a checkbox with three states by the hypotheses with
  a proposal in the list: empty (none selected), – (some) and ✓ (all). Empty or – selects the rest, ✓ deselects all.
  It stays when all are selected; it is not there when 50 are selected and some are not selected yet. While searching
  in **Awaiting action** or **What the research knows** it is called **Select found with a proposal (n)** and applies
  only to those found ([S4.4.2](S4-research-from-the-app.md#S4.4.2), [S3.7.1](#S3.7.1)).
- **From app 3.37.0 (research 1.42.0):** a paired app ([R5.6.2](R5-conflicts.md#R5.6.2)) does not open the
  terminal. The choice (**Accept the agent's proposal: …**, a version, **No version holds**, **Leave open**) is
  picked, an optional **Reason** is added and **Send** writes it at once; the card says the result and what is in the
  tree at once ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3)). Deciding works on a paired device too. In
  **Awaiting action** several hypotheses can be selected and their proposals accepted, or they can be left open, with
  one choice ([R5.6.4](R5-conflicts.md#R5.6.4)). An app that is not paired offers **Pair and send**.

<!-- zdroj 3.37.0: app:3fdffb63, 59c1a428, 6f4029cf src/ui/hypothesis-decide-ui.ts · src/ui/decide-bulk-ui.ts · strings.ts research.hypoAcceptRow, conflict.send, reasonLabel, pairSend · CHANGELOG.cs.md 3.37.0 -->
<!-- zdroj: app:src/research-hypothesis-pick.ts hypothesisPickable (pick | old | remote | readonly | merge; HYPOTHESIS_DECIDE_LINK_FEATURE), HYPOTHESIS_BIG_JOIN = 50, hypothesisLinkUrl, hypothesesAcceptUrl, hypothesisChoiceStays, hypothesisCannotReopen · src/ui/person-research-ui.ts (verze s Vybrat, Pro/Proti, Zdroje, návrh, Žádná verze neplatí, Nechat otevřenou, Změnit, Zrušit změnu, Vrátit na otevřenou, nejde vrátit → Rozhodnout ve výzkumu, hypoRemote, hypoMerge) · src/ui/hypothesis-wait-ui.ts, src/research-hypothesis-wait.ts (čekání, 10 min, Otevřít znovu, Zrušit čekání; Načíst / Později se zálohou) · src/ui/hypothesis-waiting-ui.ts (Co čeká: Rozhodnout, Přijmout návrh, Nechat otevřenou, Vybrat, Víc ›, Vybrat vše s návrhem, Přijmout návrhy (n), ≤ 50, Tady rozhoduje jen výzkum.) · src/ui/research-edge-ui.ts (bublina kraje, Vybrat) · strings.ts research.hypoPick, hypoPickAria, hypoNone, hypoLeave, hypoProposal, hypoAccept, hypoAcceptNone, hypoFor, hypoAgainst, hypoSources, hypoWait, hypoWaitAsk, hypoWaitLong, hypoWaitLongText, hypoWaitAgain, hypoWaitStop, hypoChangeReason, hypoDecidedToast, hypoElsewhere, hypoByApp, hypoLoadLater, hypoLoad, hypoChangeHere, hypoChangeCancel, hypoHoldsSince, hypoBefore, hypoReopen, hypoReopenLoss, hypoReopenNone, hypoCannotReopenWork, hypoStaysNote, hypoBig, hypoInTreeNote, hypoKeepsTree, hypoMerge, hypoRemote, hypoAcceptMany, hypoSelectAll, hypoOnlyResearch, hypoAcceptMax, hypoSelected, decide · commity b6cd39f2, 92383f57, 4ed3251a, 8d7f1597, 364df0cd · spec 074 · K1.6 (verze bez vazby): app 91b16655 research-hypothesis-pick.ts hypothesisVariantLinksNobody, hypothesisChoiceKeepsTree (otevřená, zrušená, dřív zvolená verze také bez vazby, _STAYS) · src/research-hypotheses.ts (čekací text + hypoKeepsTree) · src/research-hypothesis-waiting.ts plan.keepsTree, versions[].keepsTree · src/ui/hypothesis-waiting-ui.ts hwr-keeps, hwr-version-note · src/ui/hypothesis-wait-ui.ts researchHypothesisUnlinkOthers (ne u verze bez vazby) · research c769f2eb export.ts (rozhodnuté/zrušené pickableInApp s hypothesisPick) · karta: app 7a222325 src/research-hypothesis-card.ts variantNote (noLink jen když hypothesisChoiceKeepsTree → hypoKeepsTree; hypoNoLinkNote zrušen) · CHANGELOG.cs.md 3.27.0 · 3.28.0: app:cd0030b0 src/ui/hypothesis-waiting-ui.ts hypothesisAcceptHeadEl (input checkbox, indeterminate, aria-checked mixed; all → odznačí; null bez návrhu nebo acceptSelectionFull a ne vše) · src/section-search-filter.ts bulkBoxState · strings.ts research.hypoSelectAll, live.bulkSelectFound · spec 083 K2.2, D3 v ZADANI_UIX_hledani-v-prehledu -->

<a id="S3.6"></a>
## S3.6 Searched

The section **Searched** is a table of searches the research wrote for the person: **Record**, **Years**, **Result**
(*found* / *nothing*). It is sorted by the first year. It includes searches from tasks whose subject is the person.

- **Limits:** the research tells apart more results than the app shows. *found* is only a found record. Everything
  else, a partial search or one without a conclusion too, is *nothing*. What a search without a result is, is
  described in [R3.6](R3-verification-and-citation.md#R3.6).
- **Controls:** app: reading only. Terminal: the agent writes the searches.
- **Since:** app 3.4.0 with research 1.6.0

<!-- zdroj: app:src/ui/person-research-ui.ts (Prohledáno) · src/ged-parser.ts _STROM_SEARCHED (TITL, DATE, RESN, _AT) · research:src/gedcom/export.ts:760-805 RESN found|none · strings.ts research.searched*, found, none -->

<a id="S3.7"></a>
## S3.7 The section What the research knows in the research panel

The research panel has the section **What the research knows** with the summary "3 conflicts · 1 hypothesis". It has
a row for each open conflict ("Marie Vlková · birth: 1790 × 1791") and then for each open hypothesis ("Marie Vlková ·
Hypothesis: Father from the Horák mill"). A click opens the person's dialog at the given conflict or hypothesis.

- **Limits:**
  - the panel is visible only when following live a research that has not ended and belongs to the open family tree
    ([S4](S4-research-from-the-app.md));
  - without open conflicts and hypotheses the section is not there.
- **Controls:** app: the research panel, section **What the research knows**.
- **Since:** app 3.5.0
- **From app 3.28.0:** in the **Research overview** the section has at the top the chips **All**, **Conflicts** and
  **Hypotheses** with counts, only when there are open conflicts and hypotheses both; otherwise there are no chips.
  **All** shows the conflicts at the top and the hypotheses under them. Accepting hypotheses at once
  ([S3.5.2](#S3.5.2)) stands above the hypotheses (in **All** and in **Hypotheses**), in **Conflicts** it is not
  there; **Select all with a proposal** applies to the hypotheses shown. The choice lasts until the overview
  closes, then it is **All** again; it is kept nowhere. From 10 rows the section
  can be searched ([S3.7.1](#S3.7.1)).

<!-- zdroj: app:src/ui/research-overview-ui.ts appendOverviewKnows · strings.ts live.knowsTitle, live.hypothesisRow · commit 228ac6a · 3.28.0: app 4ad34832 (8a10387e) src/knows-kind.ts knowsKindChoice (štítky jen s rozpory i hypotézami), knowsKindShows · src/ui/research-overview-ui.ts appendOverviewKnows (rozpory první, hlavička přijetí nad hypotézami, v Rozporech žádná; knowsKind = 'all' při zavření), knowsKindChips · strings.ts live.knowsKindAll/Con/Hyp · spec 052 K3.1, K3.2 · ZADANI_DEV_fronta-hledani §3 -->

<a id="S3.7.1"></a>
### S3.7.1 Searching What the research knows

The section **What the research knows** in the **Research overview** has the field **Search people, conflicts,
hypotheses…**. The same holds for it as for searching **Awaiting action**
([S4.4.2](S4-research-from-the-app.md#S4.4.2)): the app searches by itself, right while typing, also without
following, when the research is not running, and in the overview's window; every word, regardless of upper and lower
case and diacritics.

- **When the field is there:** in an unfolded section with 10 or more rows (open conflicts and hypotheses). With
  a text typed the field stays even when the rows get fewer.
- **What is found:**
  - a conflict by the person's name and number (`P47`), the fact and the values as the row shows them (the year
    `1791`, for example);
  - a hypothesis by the person's name and number, the hypothesis's title and number (`H22`, a bare `22`).
- **Limits:**
  - the search combines with the chips **All**, **Conflicts** and **Hypotheses** ([S3.7](#S3.7)): the chips show
    the numbers found, a chip without a match is dashed and can still be chosen;
  - "Found n of m", **Nothing found.**, "Nothing found in Hypotheses." with **Search all kinds** and **Clear
    search** as in **Awaiting action**;
  - a match of a hypothesis's or person's number has an amber tag on the row;
  - accepting proposals at once ([S3.5.2](#S3.5.2)): **Select found with a proposal (n)** selects only the
    hypotheses found. Those selected outside the search stay selected, the foot says "n selected, m outside the
    search." with **Deselect outside the search**; **Accept proposals (n)** counts all selected;
  - **Verifying** under the list does not change with the search;
  - a folded section with a search has a magnifier and the searched text in its heading; ×, Escape, ↓, holding until
    the overview closes and a phone as in [S4.4.2](S4-research-from-the-app.md#S4.4.2).
- **Controls:** app: **Research overview → What the research knows**, the search field.
- **Since:** app 3.28.0

<!-- zdroj: app:cd0030b0 src/knows-search.ts knowsSearchSource (jméno, P…, údaj a hodnoty rozporu, název hypotézy, H…), knowsSearchDoc (pn, hn), knowsSearchIndex · src/ui/research-overview-ui.ts appendOverviewKnows (fieldVisible na řádky, knowsKindChoice + chipCount, appendSearchOutcome s knowsKindCon/Hyp, hypoSearch, hypothesisKnowsAccept, searchHitTag h a p, treeVerifyBlock beze změny) · src/ui/hypothesis-waiting-ui.ts hypothesisAcceptHeadEl, hypothesisAcceptFootEl · src/section-search-match.ts, src/section-search-filter.ts, src/ui/section-search-view.ts (jako S4.4.2) · strings.ts live.knowsSearchPlaceholder, knowsSearchAria, sectionSearchFound, sectionSearchNoneKind, sectionSearchAllKinds, bulkSelectFound, bulkSelectedHidden, bulkDeselectHidden, knowsKindAll/Con/Hyp · e2e/overview-knows-search.spec.ts · CHANGELOG.cs.md 3.28.0 (e540e4b5) · spec 083 K2.1, K2.2 -->

<a id="S3.7.2"></a>
### S3.7.2 Houses in What the research knows

In a tree with house numbers the section **What the research knows** in the **Research overview** ends with the
band **Houses**. It has a row for each house of the tree the research knows something about ([S10](S10-houses.md)):
“Bělokamen čp. 16 · 4 holders · 7 residents · look known”.

- **Row:** a part with zero is left out; “look known” only from a research that reports the look of a house. A house
  the research knows nothing about (no record and no look) has no row; a house of the research to which two houses of
  the tree lead is there only once. The rows go in the order of the tree's houses (town, number).
- **A click** on a row opens the house page ([S10.3](S10-houses.md#S10.3)). **What is not known: 3 ›** next to it
  opens the house page at the section on what is not known about the house.
- **The band** is always last, however the section is grouped ([S3.7.3](#S3.7.3)). The summary of the section counts the houses too
  (“3 conflicts · 1 hypothesis · 2 houses”). The chips ([S3.7](#S3.7)) have **Houses** too when the section has at
  least one other kind besides houses; **All** shows the houses at the end. With **Houses** the bulk acceptance of
  hypotheses is not offered.
- **Search** ([S3.7.1](#S3.7.1)) finds a house by town and number, by an older number (of the tree, joined by hand
  and of the research) and by the house's name.
- **The Overview window:** the band, the summary and the search are the same in the **Research overview** in a
  separate window ([S4.1.6](S4-research-from-the-app.md#S4.1.6)). A click on a house there opens its page in the main
  window; a new load of the research's houses reaches the window too.
- **Limits:** a tree without house numbers and a research without houses (a bridge without the feature `house`) have
  no band.
- **Controls:** app: **Research overview → What the research knows → Houses**.
- **Since:** app 3.33.0 (“look known” with research 1.38.0)

<!-- zdroj: app:dd498b1f src/knows-houses.ts houseKnowsSomething (look nebo počet > 0), knowsHouseRows (řádek GET /houses s id, jednou, pořadí domů stromu; words starší čísla a jméno), knowsHouseParts (0 vynechána) · src/knows-kind.ts KNOWS_ROW_KINDS con/hyp/house, knowsKindChoice (štítky od 2 druhů) · src/knows-search.ts house · src/ui/research-overview-ui.ts appendOverviewKnows (KNOWS_HOUSES_BAND poslední, knowsSum s domy, accept null u house), unknown → stránka domu · strings.ts live.knowsHouses, knowsHousesBandAria, knowsHouseHolders, knowsHouseResidents, knowsHouseLook, knowsHouseUnknown, knowsSum · app:a82334f1 src/windows/overview-window.ts extras.houses, src/ui/overview-window-view.ts, src/ui/house-state-ui.ts (open-house, unknown; nové načtení oznámí oknu) · app:385cce37 src/house-bridge.ts summary.located, summary.look (house.located, house.lookKnown; starší výzkum = neznámo) · research:3bfe7c4f src/core/houses.ts, src/core/live.ts (summary.located, summary.look; /status house.located, house.lookKnown) · spec 145 T9 §7 -->

<a id="S3.7.3"></a>
### S3.7.3 Grouping What the research knows

The conflicts and hypotheses in the section **What the research knows** in the **Research overview** can be grouped
into bands: by the research's directions, or by whether the person of the row is in the tree. The button **Group:**
with the choice made (“Group: None ▾”) stands in the bar after the kind chips ([S3.7](#S3.7)); when it does not fit
beside them, it wraps under them.

- **Choices:** **None** (the default: one list as before), **By direction** and **In the tree and outside it**.
  One grouping at a time. With a choice other than **None** the button is highlighted. On a phone the choices open
  as the sheet **Group**.
- **When the choice is there:** in an unfolded section with at least 2 rows of conflicts and hypotheses (houses do
  not count). **By direction** only with a research that has directions. A stored **By direction** in a tree
  without directions shows as **None**; the stored choice stays.
- **By direction:**
  - a band for each direction of the research in the research's order of directions, with the direction's name
    (without a name “Unnamed direction”); an ended direction has a band with “· ended”;
  - a row belongs to the direction of its person just as in the column **Line** of the Table: a person in the
    direction, the partner of a person from the direction, a side branch added to the direction
    ([A6.7.14](A6-views.md#A6.7.14)). The row of a person in more directions is in each of them;
  - rows without a direction (side branches not added to a direction, people outside the tree and the rest) are in
    the band **No direction** at the end;
  - the row of a person outside the tree has the tag “outside the tree”, the first after the amber tags of a search
    match.
- **In the tree and outside it:** the band **In the tree** and under it **Outside the tree**. **Outside the tree**
  holds the row of a person the research keeps as a family outside the tree
  ([R10.4](R10-people-and-hypotheses.md#R10.4)); the tag “outside the tree” is not there, the band says it. A click
  on a row opens the person's dialog as without grouping.
- **Band:**
  - the name and on the right the number of rows; a long name wraps and is shortened with **more** as a band in
    **Awaiting action** ([S4.4](S4-research-from-the-app.md#S4.4));
  - an empty band is not there; when there is only one (only **In the tree**, say), it stays;
  - inside a band the section's order stays: conflicts, then hypotheses.
- **Folding:** a click on a band folds or unfolds it. When the Overview opens, all bands are unfolded, on a phone
  only the first. Folding by hand holds until the Overview is closed. During a search the bands are unfolded; folding
  during a search holds only for that search.
- **With the chips and search:** the bands are made only of the rows the kind chips and the search show
  ([S3.7.1](#S3.7.1)), and the numbers in the bands are their numbers. The head of the bulk acceptance of proposals
  ([S3.5.2](#S3.5.2)) stands once over the first band. The band **Houses** ([S3.7.2](#S3.7.2)) is not grouped and is
  always last.
- **Remembering:** the choice holds for the tree and the app remembers it in this browser, also after the Overview
  is closed; each tree has its own, and it is forgotten when the tree is deleted. In the Overview window
  ([S4.1.6](S4-research-from-the-app.md#S4.1.6)) and in a second tab of the app ([A6.8.3](A6-views.md#A6.8.3)) the
  choice is not stored: it holds only there until the main window changes the settings, then the choice stored for
  the tree holds. A choice made in the main window shows in the Overview window at once.
- **Controls:** app: **Research overview → What the research knows → Group:**.
- **Since:** app 3.32.0

<!-- zdroj: app:bd4c02d2, 8513e1b4, d1b22789 (en/de názvy direction/Richtung) src/knows-group.ts knowsGroupOptions (line jen s liniemi), knowsGroupShown (méně než 2 řádky nebo line bez linií = none, uložené se nepřepíše), knowsGroups (linie v pořadí lines, řádek v každé linii osoby, noLine poslední; tree: in, out podle research.island; prázdné vynechány), isKnowsGroup · src/ui/research-overview-ui.ts appendOverviewKnows (offerGroups = rozbaleno a rows ≥ 2, lineModel researchLinesOf, personLineIds, firstOnly = sheet a isMobile, sectionPartOpen, accept.head jednou, štítek knowsIsland jen u groupBy line, pás Domy po skupinách), knowsGroupButton (is-set, openWaitingChoice, sheet na telefonu, SettingsManager.setKnowsGroupForTree), knowsGroupsOpen.clear při zavření · src/section-search-filter.ts sectionPartOpen, toggleSectionPart · src/ui/table-view/table-research.ts personLineIds (line, partner, branch → line) · src/ui/waiting-order-ui.ts groupTitleMoreEl · src/settings.ts getKnowsGroupForTree, setKnowsGroupForTree (readOnly → localKnowsGroups), watchOtherWindows (localKnowsGroups = null), forgetLifelineDefaults (knowsGroupByTree) · src/main.ts setReadOnly (satellite, second-tab) · strings.ts live.knowsGroup, knowsGroupBtn, knowsGroupNone, knowsGroupLine, knowsGroupTree, knowsGroupNoLine, knowsGroupLineUnnamed, knowsGroupIn, knowsGroupOut, knowsIsland, knowsLineEnded, knowsGroupBandAria · strings-pl/part6.ts · e2e/research-knows-group.spec.ts · CHANGELOG.cs.md 3.32.0 · dirigent:spec/140 K1.1–K1.6, K2.1, K2.2, D1–D5, D6 · prace/1124-app-140-u4 -->
