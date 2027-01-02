<a id="A8"></a>
# A8 Merging trees

How the Strom app merges two family trees: a GEDCOM file with a tree, two trees, or a view with a tree. Describes the
app 3.21.2; changes from a later version carry its number. From app 3.32.0 every merge is led by the guide **Merge
trees** ([A8.5](#A8.5) to [A8.13](#A8.13)), and joining trees is offered by **Change structure…**
([A14.5](A14-trees-and-structure.md#A14.5)). Merging a duplicate person within one tree is a different matter
([A5.6](A5-tree-check.md#A5.6)).

<a id="A8.1"></a>
## A8.1 A merge always creates a new tree

No longer valid from app 3.32.0, replaced by [A8.5](#A8.5): the guide writes into the chosen tree or creates a new one.

The result of a merge is saved as a **new tree**. Both original trees and the file stay unchanged.

| From | Controls |
|---|---|
| a GEDCOM file | **Import → Import GEDCOM → Merge with existing** |
| another tree | tree management, at the tree **Merge tree** → **Select target tree** → **Start merge** |
| the people shown in the view right now | **Merge this view into…** and the choice of another tree |

- Before saving, the app asks for the name of the merged tree (default "target + source"). After the merge it shows
  the number of merged and added people and offers to switch to the new tree.
- **Limits:** an empty view cannot be merged; a view is merged only into another tree.
- **Since:** app 1.0.0; Merge this view into… app 1.19.0

<!-- zdroj: app:src/merge/ui.ts:1421 newTreeNamePrompt, :1447 TreeManager.createTree · src/ui/merge-ui.ts:595 mergeViewInto · strings.ts merge.newTreeNamePrompt, merge.switchToNewTree, merge.mergeViewInto, merge.mergeViewEmpty, merge.mergeViewNoTarget, treeManager.mergeSourceTree, treeManager.selectTargetTree, treeManager.startMerge, importDialog.mergeExisting · git v1.19.0 (cf43bde) -->

<a id="A8.2"></a>
## A8.2 Pairing people

For each person from the merged source the app looks for a person in the target tree and gives the pair a match
score.

- The score is computed from the similarity of the name, the date and place of birth, the date of death, and from the
  match of parents and partners. The sex must not contradict.
- **High** is a match of 85 and more, **Medium** 55 and more, otherwise **Low**. A person without a match is **New**.
- The wizard gives the reason for a match (for example "Name and birth year", "Child of matched person").
- **Limits:** placeholder persons (an empty place for an unknown parent) are not paired. A person without a given name
  paired through a relative always goes to review.
- **Since:** app 1.0.0
- **From app 3.26.0:** people are also paired by program ID (`_UID` = `UID`, `_FSFTID` = `EXID` with the address
  familysearch.org), with the reason **Same ID in the file**. Such a match is certain only with a similar name, sex
  not man against woman, years of birth at most 3 apart and no differing global ID; otherwise it is a proposal with a
  score of at most 79. The record identifier and `RIN` add 25 points to a name match only for files of the same
  program. Families are not paired by ID ([S6.7](S6-tree-from-another-program.md#S6.7)).
- **From app 3.27.0:** a program's ID (`_UID`, `UID`, `_FSFTID`, `AFN`, `EXID`) that more than one person in
  the tree carries does not say which of them it is: it does not make a match by itself, it only offers it.
- **From app 3.32.0:** a pair with a score of 80 and more is joined in advance, with a lower score a person decides; a
  person without a match is new ([A8.7](#A8.7)). The labels **High**, **Medium** and **Low** are no longer shown. In
  an app newer than 3.41.0 the guide does not show the score either, only what is the same and what differs.
- **An app newer than 3.41.0:** a person with the same name and dates but a different sex is offered as a pair. The
  pair is never joined by itself ([A8.7](#A8.7)).

<!-- zdroj: app:src/merge/matching.ts:318 findMatches, :781 (85 high, 55 medium), :790 calculateMatchScore, :618 UNKNOWN_NAME_MATCH_SCORE · strings.ts merge.highConfidence, merge.mediumConfidence, merge.lowConfidence, merge.matchReasons · 3.27.0: app:b5595ca1 src/merge/matching.ts idNamesSeveral (víc osob stromu se stejným silným ID → jen idCandidate), findDirectMatches · src/merge/id-match.ts STRONG_TAGS · CHANGELOG.cs.md 3.27.0 · spec 066 K3.2 -->

<a id="A8.3"></a>
## A8.3 What a person decides

The wizard **Merge data** shows the matches, conflicts and new people. Each match can be decided.

| Option | What happens to the person from the source |
|---|---|
| **Confirm** | merged with the person in the tree |
| **Reject** | added as a new person |
| **Skip** | not brought over at all |
| **Match to existing** | merged with a person chosen by hand |

- An undecided match with a score of 50 and more is confirmed by itself in the merge; an undecided one under 50 is
  added as a new person. When undecided uncertain matches remain, the app asks before the merge.
- **Only update existing people (don't add new)** completes the paired people and adds no new person.
- A fact that both sides have differently is a conflict: **Keep existing** or **Use from import**; the more precise
  date or the more complete value is **suggested**. For a couple this covers the status of the relationship, the date
  and place of marriage and the end date. A fact on one side only is filled in.
- A merge in progress can be kept on closing with **Save for later**; it comes back as **Pending merges**.
- **Since:** app 1.0.0; couple conflicts app 3.0.0; Skip and Only update existing people app 1.19.0
- **From app 3.26.0:** an undecided match is confirmed by itself only from a score of 80 (confirmed in advance in the
  wizard, ✓). A match of 50–79 is only offered (?) and without a person's decision it is added as a new person: a
  doubled person can be merged later, a wrong merge cannot be undone.
- **From app 3.32.0:** the decisions are made in the guide: pairs in the step **Same people** ([A8.7](#A8.7)),
  differing details in the step **What applies** ([A8.9](#A8.9)). The options **Confirm**, **Reject**, **Skip** and
  **Only update existing people** are replaced by **Yes, the same person**, **No, a different person**, **Do not add**
  and the scope **Only complete existing people**. In addition:
  - a pair with a score under 80 is not joined without a person's decision; the remaining undecided ones can be added
    as new or left out at once ([A8.7](#A8.7)). Each person of the import ends up exactly once: joined, added, or left
    out by an explicit choice;
  - the import's suggestion is only advice: a differing detail without a person's choice keeps the tree's value;
  - a merge in which something would be lost is not saved: before writing, the totals of people, couples, links,
    sources, photos and files and the references are checked; when they do not match, it says “The totals do not
    match: nothing was saved.” and what does not match;
  - a source of the import with an ID that the tree already has for another source comes as a new source;
  - success is reported only after the actual write to storage.

<!-- zdroj: app:src/merge/executor.ts:78 AUTO_CONFIRM_SCORE, :110 detectPartnershipConflicts, :302 toAdd (updateOnly, skip, reject), :792 mergePersonData · src/merge/ui.ts:1408 pendingGate · strings.ts merge.confirm, merge.reject, merge.skip, merge.manualMatch, merge.updateOnlyLabel, merge.keepExisting, merge.useImport, merge.suggestedPrecise, merge.partnershipFields, merge.closeSave, merge.pendingMerges · git v3.0.0 (2218cea), v1.19.0 (cf43bde) -->

<a id="A8.4"></a>
## A8.4 What comes along with the tree

Besides people and relationships, the lists that belong to the whole tree are merged too.

- **Sources:** the same source (the same call number, otherwise the same description) is not doubled; citations are
  moved to the kept source and a missing transcription and date are filled in.
- **From app 3.27.0:** a source that differs from the kept one only in its default reliability is the same source and
  is not doubled; the moved citations keep their reliability ([A2.6.1](A2-loading-a-family-tree.md#A2.6.1)). Another
  record date or other lines of the citation still give a source of its own.
- **Places:** coordinates, place records and other names of places are joined; where both trees know the same place,
  the target tree wins.
- **Surname spellings** ([A4.5](A4-surnames-and-families.md#A4.5)) are joined; groups that overlap are combined.
- The new tree starts without a default person and view ([A6.1.1](A6-views.md#A6.1.1)).
- Before the merge the app says how many problems of the check both trees have, and after the merge it offers the
  check when the merge brought new ones ([A5](A5-tree-check.md)).
- **Limits:** a repeated import of the research's file into the research's tree is covered by
  [S1](S1-connecting-app-and-research.md).
- **Since:** app 1.0.0; reporting problems of the check app 1.19.0
- **From app 3.26.0:** notes of a person, a relationship and a source are not doubled in a merge. Before the merge a
  backup of the tree is saved ([S6.5](S6-tree-from-another-program.md#S6.5)). After merging another program's file
  the app shows the card **What next** ([S6.4](S6-tree-from-another-program.md#S6.4)). A manual merge of two people
  ([A5.6](A5-tree-check.md#A5.6)) does not join notes.
- **From app 3.28.0:** shared events ([A10.1](A10-shared-events.md#A10.1)) are not doubled: they are paired with
  the events of the target tree and take over its shared event; a custom event “Census” is paired with a census. The
  summary “Shared events: n joined” ([A10.6](A10-shared-events.md#A10.6)).
- **From app 3.32.0:**
  - the guide takes the backup **Before merge** for every input and always, even with automatic backups turned off
    ([A8.10](#A8.10), [S6.5](S6-tree-from-another-program.md#S6.5));
  - a merge in progress saved for later recognizes that the tree has changed meanwhile: the suggestions are
    recalculated, the decided pairs stay ([A8.5](#A8.5));
  - the card **What next** shows only after a merge that creates a new tree; after a merge into an existing tree the
    data check is in the step **Done** (**Check the tree**, [A8.11](#A8.11));
  - the tree keeps a record of its merges (data version 26); older app versions open such a tree read-only.
- **From app 3.33.0:** an app tree merged in is an import: it gets its own import record (the program **Strom**, the
  name of the tree or file, the day of the merge) and its values carry the mark **From family tree**, not ✓. Values
  from the merged tree's own import keep their record; changed and confirmed values and the target tree's values get
  no mark. **Undo** takes back the record and the marks too ([S6.10](S6-tree-from-another-program.md#S6.10)).

<!-- zdroj: app:src/merge/executor.ts:211 executeMerge (mergeSourceCatalogs, places, mergePlaceRecords, mergePlaceAliases, addSurnameGroup, delete defaultPersonId/defaultView) · src/merge/ui.ts countNewMergeIssues · strings.ts merge.preValidationWarning, merge.newIssues · git v1.19.0 (00e5d38) · 3.27.0: app:dde0151a src/merge/executor.ts sourceKey bez quality, takeCitationQuality, remapCitations; app:5721b016 unionCitations · 3.28.0: app:80c2ffb9 src/merge/* (shareId, Census ↔ census), strings.ts merge.sharedJoined · 3.33.0: app:46973902 src/merge/merged-import.ts, src/import-origin.ts · research:f19661bb (origin.import) -->

<a id="A8.5"></a>
## A8.5 The Merge trees guide

Every import of a family tree into a tree and every merge of two trees is led by one guide. It shows only the steps
where there is something to do. Nothing is written to the tree until the write is confirmed in the step **Summary**.

| From | Guide | Controls |
|---|---|---|
| a GEDCOM file | **Import a family tree** | **Import → Import GEDCOM**; from Manage trees it starts with the option **New tree** |
| another tree | **Merge trees** | **Change structure…** › **Add people from this tree to another…** › **The whole tree** ([A14.5](A14-trees-and-structure.md#A14.5)); the target is the open tree, for the open tree another one |
| a selection of the tree's people (family line, list, line, view, by hand) | **Merge trees** | **Change structure…** › **Add people from this tree to another…** › **A selection…** |
| a GEDCOM or Strom (JSON) file into the open tree | **Import a family tree** | **Change structure…** › **Add from a file to this tree…** |
| another tree into the open tree | **Merge trees** | **Change structure…** › **Add people from another tree here…** ([A14.5](A14-trees-and-structure.md#A14.5)) |
| a GEDCOM file or a Strom tree (`.json`) dropped on the app's window | **Import a family tree** | dragging the file onto the window; the target is the open tree ([A8.5.1](#A8.5.1)) |
| a file dropped on a tree's row in Manage trees, a tree's row dragged onto another row | **Import a family tree** / **Merge trees** | Manage trees; the target is the tree of the row it was dropped on ([A8.5.1](#A8.5.1)) |
| changes sent from another Strom, a reply to a shared tree | **Received changes** | the preview of received changes → **Review in detail**; the reply window → **Review and merge** ([A8.5.2](#A8.5.2)) |

- **Steps:** **From where to where** ([A8.6](#A8.6)), **Same people** ([A8.7](#A8.7)), **Whom to add**
  ([A8.8](#A8.8)), **What applies** ([A8.9](#A8.9)), **Summary** ([A8.10](#A8.10)) and after the write **Done**
  ([A8.11](#A8.11)). The first step and **Summary** are always there, the others only when there is something to
  decide in them:
  - **Same people**, when at least one pair was found;
  - **Whom to add**, when a new group of people has no link to the tree, or when only some people are being chosen;
  - **What applies**, when the trees contradict each other in parents, a partner or a marriage, and with the scope
    **Decide detail by detail** when details differ.

  A step left out can be opened from the summary. A decision can add a step; a step already on the way does not
  disappear from it.
- At the top stand the step's task in one sentence, how much is left to decide and “Step 2 of 3 · Same people”; a
  click shows all the steps. The main button leads to the next undecided one (“Next to decide (4)”), then to the next
  step or **Continue to the summary**, and at the end it writes.
- Comparing a large tree shows progress and an estimate of time. **Stop** loses nothing: the choices of the first step
  stay and the comparison can be run again.
- A guide closed before the write says “Nothing was written. 12 of 40 pairs are decided; this can be saved and
  finished later.” and the decisions can be kept with **Save for later**. The saved merge waits in Manage trees under
  its target tree as an **Unfinished merge** ([A14.1](A14-trees-and-structure.md#A14.1)). When the target tree has
  changed meanwhile, the guide says so on continuing; the suggestions are recalculated, the decided pairs stay.
- A merge that did not finish last time (a closed window, a crash) is reported by the app on the next opening: the
  tree and the file are unchanged.
- **Limits:** a GEDCOM file into an empty tree is still inserted through **Insert into tree** without the guide
  ([A2](A2-loading-a-family-tree.md)). Merging two people of one tree is a different matter
  ([A5.6](A5-tree-check.md#A5.6)).
- **Since:** app 3.32.0; only the steps needed and their present names in an app newer than 3.41.0 (before, always six
  steps). Before 3.32.0 a merge always created a new tree ([A8.1](#A8.1)). The earlier **Merge into another tree…** in
  ⋯ of Manage trees and **Merge view into…** were replaced in the same version by **Change structure…**.

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/wizard-steps.ts (cesta), wizard-task.ts (úkol a zbytek), wizard-ui.ts (hlavní tlačítko, zavření) · strings.ts mergeWizard.steps, stepOf, stepsAll, btnNextPending, btnToSummary, closeMsg, structure.optInto, optFrom · dirigent:spec/204 -->
<!-- zdroj: app:debf50cc (3.32.0) src/merge/ui.ts startMerge, repeatLine, resume, step6Env · src/merge/wizard-steps.ts stepInfo (přeskočené kroky) · src/merge/wizard-ui.ts title (titleImport, titleTrees, titleShare, titleCompare) · src/ui/import-export.ts openGedcomGuide (prázdný strom → showGedcomResultDialog), src/ui/merge-ui.ts (crashed, pendingMergeFound) · src/ui/share-ui.ts reviewChangePacketInMerge · strings.ts mergeWizard.steps, cntJoined, cntNew, cntSkipped, cntPending, cntTotal, comparing, comparingNote, stop, closeMsg, savedLater, resumeChanged, crashed, treeManager.mergeInto, menu.mergeViewInto, shareDiff.reviewDetail, merge.pendingMerges · CHANGELOG.cs.md 3.32.0 · dirigent:spec/134-bezpecne-slouceni-stromu §1–§13 · dirigent:test/vysledek-1123-scenare-app.md · app:52171573 (dotaz 10: větší okno, lišta kroků s počty, pod 1100 px číslem) · 6e36ad08 (V-N4: cílový strom v nadpisu, stavovém řádku, Porovnat, řádku rozpracovaného) · a9bc0b6b, f0c5a3fb (139: Sloučit do jiného stromu a Sloučit pohled do… nahrazené Změnit strukturu; mergeViewInto bez volajícího) · strings.ts structure.pendingRow -->

<a id="A8.5.1"></a>
### A8.5.1 A file or tree dropped with the mouse

A GEDCOM file and a Strom tree (`.json`) can be brought into the guide by dragging: onto the app's window, or onto a
tree's row in Manage trees. What happens is decided by the file and by the place where it is dropped.

- **On the app's window:**
  - one `.ged` file opens the guide **Import a family tree** with the target in the open tree (**New tree**, **Add to
    a tree**, **Only compare**);
  - one `.json` file is read first. A tree opens the same guide; an encrypted tree asks for the password first.
    The backup **Export all** and a package of changes from another Strom go the way of the JSON import. Another
    `.json` file is material for a research that accepts batches ([R11.4](R11-material-from-the-user.md#R11.4));
    otherwise the app says “{file} is not a readable family tree file (.json). Nothing changed.”;
  - several files at once go into a batch with a research that accepts batches; otherwise the first file decides;
  - while dragging, one file of the JSON type is taken as a tree: the banner above the window says that the guide
    opens, not a batch;
  - any other file is refused by the window: “Only GEDCOM files (.ged) and Strom trees (.json) can be dropped here.”
    The empty screen offers “Drop a .ged or .json file to open it”.
- **On a tree's row in Manage trees:**
  - a `.ged` or `.json` file dropped on a row opens the guide with the option **Add to a tree** and the tree of that
    row as the target. The open tree stays open; closing the guide returns to Manage trees;
  - a tree's row dragged with the mouse onto another row opens the guide **Merge trees**: the dragged tree is the
    import, the tree under it the target;
  - the row under a dragged file has a dashed outline and says what the drop does: “Drop: add {file} to the tree
    {tree}”;
  - a tree that cannot be written to now (locked, followed live, from a newer app version) does not become the target:
    the guide stays at the option **Add to a tree** with no target chosen, and the tile of that tree in the first step
    says why. No other tree is chosen by itself;
  - a row dropped on itself, a drop by touch, or a drop in an app open read-only does nothing. The row's ⋯ menu
    stays.
- **Limits:** nothing is written without the guide; the write counts as any merge and can be undone ([A8.12](#A8.12)).
- **Controls:** dragging a file onto the window or onto a row of Manage trees; dragging a tree's row onto another row.
- **Since:** app 3.32.0

<!-- zdroj: app:b907d506 src/drop-route.ts dropRoute (guide-ged, json, batch, refuse), jsonDropKind (tree / šifrovaný, app-file: záloha Exportovat vše a balíček změn, other), dragLooksLikeJson · strings.ts onlyGedcom, dropHint, unreadableJson · app:73ee4625 src/tree-drop.ts treeRowDrop (sám na sebe, jen ke čtení nic), treeRowFileRoute, počáteční cíl (blokovaný strom nevybrán, důvod na dlaždici kroku 1, keepAdd) · src/ui/tree-management.ts (čárkovaný řádek, dotyk nic, ⋯ zůstává) · strings.ts mergeWizard.dropOnTree · dirigent:spec/134 K10.2, K10.3 -->

<a id="A8.5.2"></a>
### A8.5.2 A reply to a shared tree

A file that a relative returns to **Send to a relative** ([S11.4](S11-protecting-living-people.md#S11.4)) is
recognised by the app, which offers to merge it into the tree it was shared from. It recognises a whole returned file
as well as a change packet (**Only the changes since the last share**).

- **Whole file:** the window “{sender} returned the tree” with the sender's message: “This file replies to the shared
  tree “{tree}”. Merge their additions into it?” **Review and merge** switches to that tree and opens the guide
  **Received changes** ([A8.5](#A8.5)); **Import as a new tree** makes a new tree from the file; **Just look first**
  closes the window. Without the sender's name it says “A relative”.
- **Change packet:** the preview “{sender} sent changes” over the tree it was shared from. **Accept changes** writes
  them as one undo step, **Review in detail** leads them through the guide. Without that tree or without the share's
  saved content, the app says that the whole file has to be asked for. A packet opened again: “These changes are
  already in the tree — nothing to apply.”
- **From app 3.38.0:**
  - **even after another share:** the tree remembers each of its files (the last 50), not only the last one. A reply
    to an earlier share and a change packet to it are recognised even when the tree was shared again meanwhile. Of
    shares made by an older app version the tree knows only the last file;
  - **the same person:** a person of the reply is joined in the guide first with the person of the tree it came from,
    and is joined automatically, with the reason “the same person of the shared tree” ([A8.7](#A8.7)). Only when both
    are placeholders “?”, or neither is, and the sex does not conflict. A person added by the relative is new and is
    paired like any other;
  - **protected living people:** when the share protected the living (a mode other than **Full details**,
    [S11.2](S11-protecting-living-people.md#S11.2)), the tree's living people are protected in the reply as in a
    protected file ([S11.6](S11-protecting-living-people.md#S11.6)): joined, they do not overwrite names or dates in the
    tree, initials are not written as another form of the name and a birth year does not replace a date. This holds
    for the whole file and for the change packet. After a share with **Full details** no one is protected;
  - **unknown protection** (a share from an older app version that does not remember the protection mode): those of
    the tree's living people are protected who look protected in the reply: the given name only of initials, empty or
    “Living person”, the birth date at most a year and no place of birth or death. The reply window and the first step
    say so: “The original share’s protection is not known (older version); names from initials and shortened dates
    will not overwrite the tree’s details.”;
  - **edits not taken over:** what the relative changed at protected living people is not in the file (the share did
    not have it). The change packet carries at whom and which details changed, never the values; it is made even when
    it has no other changes. The packet's preview shows them in the part “Not taken over: protected living people”
    (“The share protected the living, so these changes are not in the file.”) row by row “{name} — changed: {fields}”,
    and such a packet does not report that the changes are already in the tree. In the guide, the detailed list shows
    them in the group **Not taken over** ([A8.10](#A8.10)); for a whole file by comparison with the shared content. An
    older app skips this part of the packet;
  - **protected houses:** in the same way the changes of houses the share protected with their living residents
    (name, location) are not taken over. The packet's preview then has them in the part “Not taken over: protected
    living people and houses” (“The share protected the living and their houses, so these changes are not in the
    file.”) with the house's row “protected house, changed: Location”. A whole returned file carries the same list. A
    house location the relative hid does not delete the location in the tree; only that it is hidden is taken over;
  - **the reply window** counts what the file brings against the share: “The file replies to the share “Horák family”
    with Marie (Dec 3) and brings 2 new people and changes to 3 people (date, place); 1 detail to decide.” **Review and
    merge** leads to the guide; **Import as a new tree** is a link under it;
  - **fixes to people already in the tree:** the guide starts with the scope **Changes from the share: new people and
    fixes** ([A8.5.3](#A8.5.3)). The packet's preview has a part “To decide: N” ([A8.5.3](#A8.5.3));
  - **a file of another share:** a change packet that follows another share of the same tree is not used
    ([A7.10.1](A7-book-pages-and-export.md#A7.10.1)).
- **An app newer than 3.41.0 – a reply without the kept state** (a gift with **Allow for additions from relatives**
  off, [A7.9.3](A7-book-pages-and-export.md#A7.9.3), or a deleted state,
  [S6.5](S6-tree-from-another-program.md#S6.5)):
  - a whole file can be opened and merged like another tree, only without the comparison with what was sent. The window
    says so; names from initials and shortened dates still do not overwrite the tree's details;
  - a change packet cannot be opened: the whole tree from the sender can be merged instead.
- **Limits:** the reply is recognised by the app on the device where the share was made: the tree and the share's
  saved content are there.
- **Controls:** opening the returned file, or importing it into the app; the reply window, the change packet's
  preview.
- **Since:** app 1.6.0; change packet app 1.8.0

<!-- zdroj: app:79039ce6 src/ui/share-ui.ts · strings.ts share.replyNoBaseline, share.baselineMissing -->
<!-- zdroj 3.38.0: app:24a07080 src/share.ts replyProtectedIds (privacy null → looksProtected), looksProtected · src/ui/share-ui.ts replyProtection (balíček i celý soubor, replyUnknownPrivacy: privacy === null), replyCountsText, replyHeldHouses, importChangePacket (otherShare) · src/share-diff.ts heldBack domů, keepBackedDetails · strings.ts share.replyCounts, replyUnknownPrivacy, shareDiff.sectionHeldBackHouses, heldBackNoteHouses, heldHouse, sectionToDecide · CHANGELOG.cs.md 3.38.0 · dirigent:spec/179 K5.1–K5.3 · dirigent:prace/1210-app-179-poslat-rodine-2, 1210-app-179-opravy -->
<!-- zdroj: app:a1418f4b (1.6.0), 60e374bc (1.8.0) · src/share.ts classifyShareFile, replyProtectedIds · src/ui/share-ui.ts maybeShowShareSurface, handleImportedShareEnvelope, showShareReplyDialog, shareReplyMerge (MergerUI.startMerge kind share, replyProtection), shareReplyImport, importChangePacket (treeNotFound, baselineMissing, alreadyApplied jen bez účinku a bez heldBack) · index.html share-reply-modal · strings.ts share.replyTitle, replyIntro, replyMerge, replyView, replyImport, unknownSender, shareDiff.previewTitle, accept, reviewDetail, treeNotFound, baselineMissing, alreadyApplied · 3.38.0: app:9096145a src/tree-manager.ts setLastExportId (sharedExportIds, SHARED_EXPORT_IDS_KEPT 50), findTreeBySharedExportId · 84c91a83 src/merge/matching.ts matchSharedTree (isPlaceholder, gendersCompatible, MERGED_BEFORE_SCORE), strings.ts merge.matchReasons.shared_tree · 0001db69 src/share.ts replyProtectedIds (privacy ≠ full, livingPersonIds), share-baselines getBaselinePrivacy · 7aeea9b2, 51dce35c src/share-diff.ts heldBack, src/ui/share-ui.ts replyProtection, strings.ts shareDiff.sectionHeldBack, heldBackNote, changedFields, mergeWizard.heldBackLabel, heldBackItem · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-ux-opravy C4, C5, C8, C9 -->

<a id="A8.5.3"></a>
### A8.5.3 A relative's fixes to people already in the tree

For a reply to a shared tree ([A8.5.2](#A8.5.2)) whose share's state is kept, the guide decides by what the relative
changed against the share. What the relative left as they got it does not count; the owner's edits since the share
stay.

- **From where to where:** the default scope is **Changes from the share: new people and fixes**: “Takes what does not
  make the tree’s details worse; differing values are decided in What applies.” Under it the counts: “Against the
  share of Dec 3 the file brings: 2 new people · fixes to people already in the tree 3 (date, place) · to decide 1 ·
  not taken over 2 (protected living people and houses).” The other scopes are under **More options**.
- **Another scope:** at **Only missing people** and **Only complete existing people** the guide warns “The file
  changes 4 details of people already in the tree; the option “Only missing people” does not take them over.”, at
  **Missing people and empty details** “… takes over only empty details.”

| A detail the relative changed and the tree has otherwise | Default |
|---|---|
| a detail the tree has a reason for: marked “documented”, “confirmed” or “from the research”, a fact with the status proven or probable, a cited source at birth or death | to decide in the step **What applies**, until then the tree's applies |
| given name, surname, married surname, titles, sex | only a refinement is taken over; another value to decide in the step **What applies** |
| date, place and other details | the relative's fix is taken over |
| portrait | added beside the tree's portrait |
| an empty detail of the tree | filled in |

- **What applies** has the default rule **More precise, if not contradicting** and the note “For a reply to a share
  the default is “More precise, if not contradicting”: what does not make the tree’s detail worse is taken. A
  differing detail the tree has a source or confirmation for waits here.” ([A8.9](#A8.9)).
- **The detailed list** in the summary has the groups **Fixes to people already in the tree** (each fix taken over as
  one row “Birth date: 1950 → 12 Mar 1950”; at a living person only the detail's name) and **Decided in What applies**
  (differences decided by a narrower rule, by choosing a value or by the tree's reason, with the summary “the tree’s
  1 · the file’s 2”) ([A8.10](#A8.10)).
- **The change packet:** **Accept changes** writes the fixes by the same rule. A detail of the name, sex or birth and
  death (dates and places) the tree has a reason for and the packet changes stays as in the tree. The preview shows it
  in the part “To decide: 1”: “The tree has another detail with a source. Accept changes keeps it as the tree has it;
  Review in detail lets it be chosen.” row by row “Birth date: the tree 12 Mar 1950, the change 1950”; after accepting
  “1 detail kept as in the tree”.
- **A smaller photo:** a smaller copy of a tree's photo ([A7.10.2](A7-book-pages-and-export.md#A7.10.2)) is not a
  change.
- **Limits:** without the share's kept state (a share from an older app version, a deleted share record) there is no
  scope **Changes from the share** and the guide starts as for any other file. Protected living people and protected
  houses are not taken over ([A8.5.2](#A8.5.2)).
- **Controls:** the guide **Received changes**: the steps **From where to where**, **What applies** and **Summary**;
  the change packet's preview.
- **Since:** app 3.38.0
- **From app 3.44.0:** a change of a place that cannot be assigned to a place of the tree with certainty (two places
  were written alike in the share) is not guessed, and the tree keeps its own. A change packet shows it in the part
  “To decide: N”: a detail of a person can be chosen in **Review in detail**, a place stays. For a whole file it is in
  the summary in the group **Not taken over** as “places written alike in the share” or “places and houses the tree
  keeps”.

<!-- zdroj 3.44.0: app:ad926be69, a79c8c270 · strings.ts (K rozhodnutí, Strom nepřevezme) -->
<!-- zdroj 3.38.0: app:24a07080 src/merge/plan-rules.ts SHARE_ASKED, treeBacks (protectionOf, factStatusOf proven/probable, factSourceIds narození/úmrtí), resolveShareField (photo both, walk, isRefinement), changedSinceShare (zmenšená kopie není změna), shareDifferences · src/merge/plan.ts keepUnchangedSinceShare · src/merge/wizard-ui.ts freshChoices (scope s, pravidlo all precise při baseline) · src/merge/steps/step1-what.ts scopeHtml (dlaždice s, shareCounts, scopeLoses, scopeBFills, moreOptions) · index.html .merge-s1-scopes.has-share (Další možnosti jen na úzké obrazovce) · src/merge/steps/step5-plan.ts shareGroups (gFixes, gDecided, decidedSum, living jen název) · src/share-diff.ts keepBackedDetails · src/ui/share-ui.ts toDecide (sectionToDecide, toDecideNote, toDecideRow), appliedKept · strings.ts mergeWizard.scopeS, scopeSDesc, shareCounts, shareHeldWhat, scopeLoses, scopeBFills, shareRuleNote, gFixes, gDecided, decidedSum, moreOptions · dirigent:spec/179 K5.1, K5.2 · dirigent:prace/1210-app-179-poslat-rodine-2, 1210-app-179-opravy -->

<a id="A8.6"></a>
## A8.6 The From where to where step

The first step says which tree changes and which one stays, and in it is chosen what to do with the import and what
happens to a person already in the tree.

- **Direction:** “People from the tree Vlkovi will be added to the tree Horákovi.” At each side stands what happens to
  it: “changes”, “stays unchanged”, at a file “the file is not changed”. With two trees, **Swap direction** reverses
  what is added into what; each direction keeps its own decisions. Another target is offered by **Another tree…**.

| Option | What happens |
|---|---|
| **Add to a tree** | the import's people are added to the chosen tree |
| **Make a new tree from it** | a new tree with the import's people is created; it will not be linked to a research; existing trees stay unchanged |
| **Only compare (nothing is written)** | the same steps are gone through, but nothing is written (the tree, backups or files); the list can be saved at the end |
| **Save as JSON** | **Download JSON** downloads the converted data as a `.json` file; nothing is written to a tree |

- **What happens to people already in the tree:** the guide starts with the scope **Only missing people**. The other
  scopes and the options from the table are under **More options**.

  | Scope | For joined people | New people |
  |---|---|---|
  | **Only missing people** (recommended) | details are not overwritten unless that is chosen explicitly | added |
  | **Missing people and empty details** | only empty details are filled in | added |
  | **Decide detail by detail** | the differences are chosen in the step **What applies** ([A8.9](#A8.9)) | added |
  | **Only complete existing people** | details according to the step **What applies** | no one new is added |

- **The tree will not take over:** what the app does not take over from the file is listed with a count and an
  example; **Save list…** saves the list. None of it is lost silently.
- **A copy of a tree:** when the target tree already has all the people and the merge would bring nothing, the guide
  says “All 45 people are already in the tree Horákovi. The merge brings nothing; nothing will be written.”
- The same file merged into the tree again is recognized by the guide, which says how many people are new; the people
  joined last time are not doubled. So only the people left out last time are added. The same holds for a tree: “The
  tree Horákovi was already merged into this one (12. 11. 2026). Only 5 people are new; 40 are joined with that
  earlier merge and will not be duplicated.”
- **Rules by program:** a GEDCOM file from a program for which a rule is saved has the scope and the choices of the
  step **What applies** filled in: “Filled in from the rule saved for files from {program} (can be changed).”
  ([A8.6.1](#A8.6.1))
- A copy of a tree and a tree without a research have in the first step the description “copy of the tree “{name}” ·
  no research”; at a target without a research stands “{tree} has no research: nothing is sent after the merge.”
  ([S1.10](S1-connecting-app-and-research.md#S1.10)).
- **Limits:** the target cannot be a locked tree (it can be unlocked in Manage trees) or a tree from a newer app
  version. A tree on which live following of the research is running right now (◎ **Follow the agent in the tree**) is
  read-only; for it the guide offers **Turn off following and merge here**: a backup is saved before writing, sending
  to the research is paused and the changes go there only after the choice in the last step. A copy of the research's
  tree and a tree without a research can be the target even while live following runs elsewhere. From a tree open
  read-only the import is possible only as a new tree.
- **Controls:** the button “Compare 45 people with the tree Horákovi”; **More options**, **Swap direction**.
- **Since:** app 3.32.0; the direction in one sentence, the scopes under **More options** and names without the
  letters a)–d) in an app newer than 3.41.0
- **From app 3.33.0:** a file with living people protected ([S11.6](S11-protecting-living-people.md#S11.6)) starts
  with the choice of a new tree, also from JSON; a file dropped on a tree's row in Manage trees has that tree as its
  target. The first step says “The file is protected ({mode}): the details of N living people are missing from it.”,
  with **Add to a tree** also “The living are added as protected (without details).” A protected person joined with a
  person of the tree does not overwrite their names or dates. The new tree is named “{file} (protected copy)”.
- **From app 3.38.0:** a reply to a shared tree whose share protected the living has the tree's living people
  protected the same way, even without the mark of a protected file ([A8.5.2](#A8.5.2)). A reply with the share's kept
  state starts with the scope **Changes from the share: new people and fixes** with the counts against the share
  ([A8.5.3](#A8.5.3)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step1-what.ts (routeOf, scopeHtml: defaultScope a, Další možnosti, ways), src/merge/direction.ts (každý směr svá rozhodnutí) · strings.ts mergeWizard.taskRoute, route*, swap, otherTree, optNewTree, optCompare, scopeA–scopeD, taskCopy, stateCopy, btnCompare · dirigent:spec/204 -->
<!-- zdroj 3.38.0: app:0001db69 src/share.ts replyProtectedIds, src/ui/share-ui.ts replyProtection → startMerge protectedIds · dirigent:prace/1210-app-ux-opravy C9 -->
<!-- zdroj: app:debf50cc src/merge/steps/step1-what.ts (mode, scope, notTaken, swap, repeat), src/merge/ui.ts repeatLine (isRepeatOf podle otisku souboru, importedBefore), src/merge/plan.ts:715–717 (d: updateOnly, a: joinedDetails none, b: empty) · strings.ts mergeWizard.modeNew, modeNewDesc, modeAdd, modeAddDesc, modeCompare, modeCompareDesc, modeJson, modeJsonDesc, btnJson, whichTree, existingWhat, scopeA–scopeD, scopeADesc–scopeDDesc, notTaken, notTakenNote, saveList, swap, repeat, blockLive, blockLiveAction, blockLocked, blockReadOnly, blockNewer · app:166fbffd, 5c4bcc0c (1123-134 bod 10: blokuje jen strom s běžícím sledováním, kopie stromu výzkumu jde; nabídka Vypnout sledování a sloučit sem) src/live-follow-block.ts · CHANGELOG.cs.md 3.32.0 („tentýž soubor sloučený znovu přidá jen osoby, které se minule vynechaly“) · spec 134 K0.7 · app:7b967fd8 strings.ts mergeWizard.repeatTree (134 N1 doplněk) · bcb2a0fa strings.ts research.copyOf, structure.mergeNoResearch · app:02165311 strings.ts mergeWizard.repeat, repeatTree (datum dřívějšího sloučení v závorce) · app:fcddfcab (Jen porovnat: otisk všech stromů, záloh a souborů před a po; writePlan/applyPlan plán porovnání odmítnou) src/merge/write.ts · app:ad0ea45a strings.ts mergeWizard.prefilledFrom · 3.33.0: app:47500acc, 0ad8f5e9 src/merge/ui.ts:233 (initialMode new bez cíle), :726 protectedIds, src/merge/plan.ts:306, :496, src/merge/write.ts:106 newTreeName, src/merge/steps/step1-what.ts merge-s1-protected, merge-s1-protected-merge, strings.ts privacy.importProtected, importProtectedMerge, protectedCopyName -->

<a id="A8.6.1"></a>
### A8.6.1 Rules for the files of one program

The scope from the first step and the rules of the step **What applies** can be remembered for GEDCOM files from the
same program. The next file from that program starts the guide with them; they can be changed.

- **Saving:** in the step **Summary**, under **Detailed list…**, stands the checkbox “Remember for files from
  {program}: Decide detail by detail, My tree wins” (with rules by kind of detail “…, with exceptions by kind of
  detail”). Under it: “Next time the first step is filled in with it (can be changed). Saved rules are in Settings →
  Data and privacy.” The checkbox is unticked by default, even with a filled-in first step.
- **When it is saved:** only after the write; with **Only compare** after **Save the list…**. A closed guide saves
  nothing.
- **What is saved:** the scope and the rules for the whole merge and by kind of detail. Rules for one person or one
  value are not saved: they belong to the people of one tree. One rule holds for one program; a newer one replaces
  the older one.
- **Where:** in the settings of this device, not in the tree. **Settings** → **Data and privacy** → **Saved import
  rules** (“Fill in the first step of the import guide for files from the same program.”) has a row for each program
  (scope · rules) with **Remove**. Without a saved rule the group is not shown.
- **Prefilling:** the first step of the next file from the same program has the scope and the rules from the saved
  rule, and under the scope the sentence “Filled in from the rule saved for files from {program} (can be changed).” An
  unfinished merge keeps its choices.
- **Limits:** only a GEDCOM file that names the program that created it (the file's header, `HEAD.SOUR`), and only
  with **Add to a tree** and **Only compare**. A tree, a selection and a `.json` file name no program; **New tree** has
  neither a scope nor rules.
- **Controls:** the step **Summary** › **Detailed list…**; **Settings** → **Data and privacy** → **Saved import
  rules**.
- **Since:** app 3.32.0

<!-- zdroj: app:ad0ea45a src/merge/saved-rules.ts sourceProgram (jen ged s program), canRemember (add | compare, ne json), ruleFromChoices (scope, rules.all, rules.kind; ne osoba ani hodnota), applySavedRule, rememberLabel, savedRuleDetail · src/merge/steps/step5-plan.ts:549 (políčko nad tlačítkem, rememberNote) · strings.ts mergeWizard.rememberRules, rememberNote, rememberKinds, prefilledFrom, settings.rulesSetting, rulesSettingHint, rulesRowDetail, rulesRemove, groupData · dirigent:spec/134 K10.4 -->

<a id="A8.7"></a>
## A8.7 The Same people step

The step asks about one pair after another: “Is it the same person?” A join that is written is always visible and can
be undone.

| Answer (key) | What happens to the person of the import |
|---|---|
| **Yes, the same person** (S) | joined with the person of the tree |
| **No, a different person** (N) | added as new |
| **Pick another person…** (A) | joined with another person of the tree |
| **Do not add** (X) | not brought over |

- **Pair:** both records stand side by side, each with its tree or file, and under them **Same:** and **Differs:**.
  The arrows ↑ ↓ move to the next pair. **Change** returns a decided pair to the question. How the pairs are looked
  for is described in [A8.2](#A8.2).
- **Joined automatically:** a pair with a score of 80 and more is joined in advance and the guide does not ask about
  it: “8 people were recognised automatically.” It can be changed in the overview.
- **Overview:** **Show all N people** opens a list by the groups **Waiting for a decision**, **Decided**, **Joined
  automatically** and **New**, with search and **Undo the joins of the selected**; **Back to the pairs** leads back.
  When no pair waits, the step opens straight in the overview.
- **A different sex:** a pair with the same name and dates but a different sex is offered, but it is never joined by
  itself or in bulk. After “Yes, the same person” the guide asks “Which sex applies?” (keys 1 and 2). Until it is
  chosen, the pair is not decided; **Undo “Yes”** takes the answer back. The chosen sex is written with the whole
  merge at any scope, and undoing the merge brings it back. Without this choice the sex of the tree's person does not
  change.
- A decision recalculates the suggestions for relatives; decided pairs do not change.
- **Repeated merge:** merging the same source a second time recognises the people an earlier merge that was not undone
  brought or joined. They are joined automatically with the reason “already joined from this source before”, and
  nothing is doubled.
- **At once:** from 10 waiting pairs the rest can be settled by one choice: **Add all as new (N)** (the guide warns
  that this can duplicate people already in the tree), or **Add none (N)**; both can be taken back. Pairs with the
  same parents, child or partner and pairs with a different sex are left out of the bulk choice: those need deciding
  one by one.
- While an undecided pair remains, the merge cannot be written.
- **Partner of a joined person:** when a person of the import is joined and their shared children are too, their
  partner from the import is offered in a pair with the other parent of those children in the tree, with the reason
  “the partner and the children are the same people”, even with a different surname (birth × married). Conditions: the
  sex does not differ and one given name is the same (an initial or a short form of the name only with a similar
  surname, or when it is the partner's married surname). The score is under the threshold of 80, so a person decides.
  A weaker pair of another person without such evidence (a namesake, a sister-in-law) gives way. A husband confirmed
  or chosen by hand brings the wife this way too.
- A pair joined in the step **What applies** with **The same person** ([A8.9](#A8.9)) has here the reason “same
  person, chosen in What applies”.
- **Limits:** the step is not there with a new tree and when no one was recognised: all people are new.
- **Controls:** the step **Same people**; the overview **Show all N people**.
- **Since:** app 3.32.0; one question per pair, the overview and pairs with a different sex in an app newer than
  3.41.0
- **From app 3.38.0:** in a reply to a shared tree, a person who came from a person of the tree is joined with them
  first and automatically, with the reason “the same person of the shared tree” ([A8.5.2](#A8.5.2)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step2-who.ts (dvojice, přehled, hromadně od 10), src/merge/matching.ts findSexDiffering, sameButSex, GENDER_DIFF_SCORE · strings.ts mergeWizard.taskPairsQ, decSame, decNew, decOther, decSkip, decKeys, whySame, whyDiff, showAllPeople, backToPairs, grpWaiting, grpDecided, grpAuto, grpNew, unjoinSel, genderAsk, genderUndo, genderWait, restAdd, restSkip, whyReasons · dirigent:spec/204 -->
<!-- zdroj 3.38.0: app:84c91a83 src/merge/matching.ts matchSharedTree (MERGED_BEFORE_SCORE 100) · strings.ts merge.matchReasons.shared_tree · dirigent:prace/1210-app-ux-opravy C5 -->
<!-- zdroj: app:debf50cc src/merge/steps/step2-who.ts pairRows (AUTO_CONFIRM_SCORE → same, jinak maybe), decisions, recalc, rest · src/merge/executor.ts AUTO_CONFIRM_SCORE = 80 · src/merge/wizard-steps.ts stepInfo (step2 skip newTree, person-pending blokuje) · strings.ts mergeWizard.grpMaybe, grpSame, grpNew, rows, whyYes, whyNo, decSame, decNew, decOther, decSkip, decKeys, keysHint, recalc, restLabel, restAdd, restSkip, restAddWarn, sameNote · spec 134 §4 · app:1046e99b (1123-134 N1, N3) strings.ts merge.matchReasons.merged_before, exact_name, exact_name_gender_birthdate, name_gender_birthyear · app:878f29b7, f6dc2c4f strings.ts mergeWizard.restOneByOne (134 N2: stejní rodiče, dítě, partner) · 0af3e450, 642b2d05 (dotaz 10: řádek ovládání, candidatesIn, importCol, recordsMore, recordsLess, pairsHide, pairsShow, zbytek v patě) · app:e1c98f45 (K10.5: otevření na první nerozhodnuté dvojici Možná stejní, jinak skupina naposled; K rozhodnutí N a · N k rozhodnutí jako tlačítka, jen nenapojené → krok 3, při 0 a po zápisu nic) strings.ts mergeWizard.cntPending, subPending · app:fd66ae63 (K10.6: partner spojené osoby se společnými spojenými dětmi, pod AUTO_CONFIRM_SCORE, pohlaví, jedno křestní jméno, iniciála či zkrácený tvar jen při podobném příjmení nebo příjmení po sňatku; slabší dvojice ustoupí; manžel potvrzený v kroku 2 přivede manželku) strings.ts merge.matchReasons.partner_shared_children · app:d6333eab strings.ts mergeWizard.joinedInStep4 · dirigent:spec/134 K10.5, K10.6 -->

<a id="A8.8"></a>
## A8.8 The Whom to add step

New people linked to the tree are all added. The guide asks only about groups of people whom nothing links to the
tree, and choosing only some people is optional.

- **A group with no link to the tree:** one question is asked about each: “12 people with the surname Vlkovi have no
  link to the people of the tree Horákovi.” Without an answer the merge is not written; **Change** takes back an
  answer given.

  | Answer | What happens to the group |
  |---|---|
  | **Add anyway** | added without a link to the tree |
  | **Link to a person…** | a person of the tree is chosen whose parent, child or partner a person of the group is |
  | **Separate tree** | a tree of its own is made of it after the write |
  | **Do not add** | not brought over |

- **Choose only some…** opens the selection: **All new**, **Only linked, within N steps** (only people linked to the
  tree through at most N relatives), **Ancestors of…**, **Descendants of…** (with the number of generations), **Family
  / surname…** and **By hand**. Selecting ancestors, descendants or a family unticks the other new people.
- **Linked new:** a list of the new people with their path to the tree (“links via …”), search, **Filters**
  (**Surname**, **Years**, **Place**, **With a source**, **Linking**, **Living**), **Leave out living (N)** and a
  **Preview** of the branch.
- Unticking a person through whom others link to the tree asks: **Leave them out too**, **Keep them as unlinked**,
  **Keep …** or **Keep as “?”** (a linking “?” without details stays in the person's place and the relatives stay
  linked).
- **Limits:** a link that would give a child a third parent is not written. The scope **Only complete existing
  people** adds no one new and does not have the step; a new tree takes all people.
- **Controls:** the step **Whom to add**; when it is not on the way, **Choose only some…** leads to it from the
  summary.
- **Since:** app 3.32.0; the question by groups and the optional selection in an app newer than 3.41.0

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step3-whom.ts (otázka na skupinu, pickSome) · strings.ts mergeWizard.groupLine, groupLabel, gLoose, gLooseSub, gConnect, gOwn, gOwnSub, gSkip, pickSome · dirigent:spec/204 §6 -->
<!-- zdroj: app:debf50cc src/merge/steps/step3-whom.ts, step3-model.ts, src/merge/plan-select.ts (scope d → 'scope', :392), src/merge/wizard-steps.ts (step3 skip allNew, group-pending) · strings.ts mergeWizard.vAll, vLinked, vAnc, vDesc, vRod, vManual, variants, pickAnc, pickDesc, pickRod, generations, tabLinked, tabGroups, linksVia, skipLiving, s3Tools, fSurname, fYears, fPlace, fSource, fLinking, fLiving, previewBtn, branchPreview, unlinkTitle, unlinkAll, unlinkLoose, unlinkKeep, unlinkQ, unlinkQDesc, groupsLead, gConnect, gLoose, gOwn, gSkip, relParent, relChild, relPartner, connectThird, groupsWhy · spec 134 §5, §6 -->

<a id="A8.9"></a>
## A8.9 The What applies step

The step decides what applies when the joined people differ. Without a person's choice the tree wins.

- **Parents, partner, marriage:** each conflict is a question with the names from both trees: “Who are the parents of
  Marie Horáková?”, “Who is the partner of …?”, “Which marriage details of … apply?” The answers name the people and
  where they are from: “Jan and Anna Horákovi (tree Horákovi)”, “Josef and Anna Horákovi (tree Vlkovi)”, or **Both**.
  The target tree is chosen in advance.
- **The same for all:** from two conflicts of the same kind the answer can be given once, as in one tree or the other;
  exceptions can be changed person by person. **Both** is chosen only one by one. From four conflicts the first of
  them and the exceptions are shown, the others are expanded by “and 5 more differences with the same question”.
- **Children of one couple** whose parents have the same conflict are one question and are decided once for all of
  them.
- An ancestor–descendant **loop** is only reported and is never written.
- **Unknown parents “? + ?”:** where the tree has empty “?” in place of parents and the import has real parents, the
  real parents replace them without a question, for siblings too. The summary says so in a sentence, “Unknown parents
  “? + ?” will be replaced by real ones: …”, and **Keep “? + ?”** cancels it; undoing the merge brings the “?” back. A
  “?” that carries a detail of its own or another relationship stays a question, and so does the case when the import
  gives the siblings different parents.
- **The same person:** at a third parent or a second partner who is new to the tree, when on the other side stands one
  person of the tree whom the import does not know, there is in addition the choice “The same person: A = B”. It joins
  both people as a decision of the step **Same people** (a pair chosen by hand). Conflicts that this removes
  disappear. Under the questions stands “Joined as the same person: {person of the import} = {person of the tree}”
  with **Undo** (it restores the decision that held before). It is not offered with a different sex, at a person of
  the tree already joined with someone else, at a join that would make a loop, nor at a linking “?”.
- **Other details** are said in one sentence with an example: “The tree Horákovi applies: differing details of joined
  people stay – e.g. …” **Rules by kind of detail…** expands it into the rules: **My tree wins** (default), **The
  import wins**, **Keep both** (the import's value is saved beside it, “The import says: …”), **More precise, if not
  contradicting** and **Decide one by one**.
- A rule can be given to the whole merge, to a kind of detail (**Name**, **Birth**, **Death**, **Places**,
  **Events**, **Notes**, **Photos**, **Sex**, **Marriage**), to a person and to a single value. A narrower rule wins:
  whole → kind of detail → person → value. Each rule shows how many differences stay, change or are saved beside.
- **Protected details:** a detail in the tree marked “proven”, “confirmed” or “from the research” is not changed by a
  bulk choice; it can be changed only one by one. Overwriting a proven detail asks **Overwrite a proven detail?**;
  after the write the detail is “From a family tree” and the record stays with the person as a source.
- **Limits:** with the scopes **Only missing people** and **Missing people and empty details** the step shows only the
  conflicts of parents, partners and marriages; without them it is not on the way. A new tree never has it.
- **Controls:** the step **What applies**; when it is not on the way, it can be opened from the summary.
- **Since:** app 3.32.0; questions with names, one answer for all and the replacement of “? + ?” in an app newer than
  3.41.0 (before, each conflict was chosen separately as **Keep mine**, **From the import** or **Both**)
- **From app 3.38.0:** for a reply to a shared tree with the scope **Changes from the share** the default rule is
  **More precise, if not contradicting** and the step shows only what the relative changed against the share. A detail
  the tree has a reason for (a source, a confirmation, a fact's status) and another name or sex wait here for a
  decision; until then the tree's applies ([A8.5.3](#A8.5.3)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step4-rules.ts relRowHtml, relationsHtml (REL_SHOWN, hromadně jen strom nebo import), src/merge/real-parents.ts (FamilyFill, BLANK_PERSON_KEYS, namedElsewhere) · strings.ts mergeWizard.relQParents, relQPartner, relQMarriage, relOption, relBoth, relSame, relAsk, relAllSame, relExceptions, relMoreSame, relKeepUnknown, sumPlaceholders, ruleDefaultLine, rulesMore · dirigent:spec/204 §7 -->
<!-- zdroj: app:debf50cc src/merge/steps/step4-rules.ts (relOnly, s4SkippedTitle, protected), src/merge/plan.ts:438 relationConflicts, :534 (scope a), :542 (scope b jen prázdné) · src/merge/wizard-steps.ts step4 (newTree, scope a/b skip) · strings.ts mergeWizard.ruleAll, ruleOrder, rMine, rImport, rBoth, rPrecise, rEach, rDefault, importSays, kinds, protectedLine, protKinds, protTitle, protText, protAfter, relConf, relKinds, relAlways, keepMine, fromImport, both, loopNever, step4Skipped, s4SkippedTitle, relOnly · spec 134 §7, K0.3 · app:d6333eab (K10.7, K10.8: děti jednoho páru se stejným rozporem jeden řádek, počet řádků; Stejná osoba u třetího rodiče či druhého partnera, spojení jako rozhodnutí kroku 2, Zpět; ne jiné pohlaví, osoba spojená s jiným, smyčka, „?“) strings.ts mergeWizard.relChildren, samePerson, samePersonTitle, joinedSame, undoSame · dirigent:spec/134 K10.7, K10.8 -->

<a id="A8.10"></a>
## A8.10 The summary and the write

The step **Summary** says in a few sentences what happens after the write. The write happens only with its button, and
only what it shows.

- **Sentences:** “3 people will be added to the tree Horákovi.”, “8 people will be joined with people already there (6
  automatically, 2 decided).”, for how many people and couples details are filled in or changed, how many links are
  added, how many people are not added and which tree or file does not change. Each sentence expands into a list of
  people; **Change** leads to the step where it was decided.
- **Detailed list…** shows all the changes by group (**Back to the summary** closes it): **New**, **Joined**, **Detail
  changes**, **Filled-in details**, **Filled-in details of couples**, **Joined sources**, **Couples and links**,
  **Sources**, **Places**, **Photos and files**, **Not added** (for each person why: the step and the choice) and
  **Not taken over**. An item can be unticked. **Save the list…** saves it as text (`.txt`) and as data (`.json`); the
  text ends with the counts in words (“Joined 40 · New 5 · Not added 0 · To decide 0 · = 45 people in the import”).
  Details written for living people are not in the saved list: for them only the name of the detail stands there.
- **Filled-in details** (only when there are some): empty details of joined people that the write fills in, row by
  row person · detail (e-mail, other forms of the name, events, sources, an open question…).
- **Joined sources:** a source of the source tree is joined only with the same source of the target tree (the same
  research number, citation, or title, archive and place): “1 source joined with an existing one”. The group
  **Sources** lists only new ones. The sources of the source tree are not joined with each other: two records of one
  register that differ only in the research's source number stay two. So the result has the same sources whatever the
  direction (**Swap direction**).
- **The totals match everywhere:** new couples and detail changes are the same number in the summary, in the step
  **Done**, in the merge's record and in the undo dialog as what is written. A linking “?” without children and the
  scope **Only complete existing people** neither add nor report a couple; two people of the import joined with one
  person change a detail once (in the step **What applies** too).
- Another photo with the same name and size is in **Detail changes** as “Photo: photo (3222) → another photo of the
  same name and size” (in the step **What applies**, in Merge history, in the undo and in the saved list too).
- **Where to write** (in the detailed list): **Write into …**, or **Write into a new tree** (a copy of the target tree
  with the import; the target tree stays unchanged).
- **Backup:** before writing into the tree the backup **Before merge** is made, always, even with automatic backups
  turned off. It stays as long as the merge can be undone; backup rotation does not delete it. When there would be no
  room for it, the guide asks (**Keep both (over the limit)** or **Delete the oldest other backup**). Without a backup
  nothing is written: “The backup failed, so nothing was written.”
- **Safeguards:** when the target tree has changed meanwhile, the list is recalculated and nothing is written
  blindly. Before saving, the totals and the references are checked; when they do not match: “The totals do not
  match: nothing was saved.” Closing the window during the write breaks nothing: the write finishes, or nothing is
  written.
- The write is one **Undo** step.
- **Remember rules:** at a GEDCOM file that names its program, in the detailed list stands “Remember for files from
  {program}: …” ([A8.6.1](#A8.6.1)).
- **Limits:** with **Only compare** the main button is **Save the list…**: it saves the list and closes the guide.
  Nothing is written: the tree, backups and files stay as they were, and the app does not let a comparison plan
  through to the write. The check does not count the empty details filled in by the scope **Missing people and empty
  details** into **Detail changes**.
- **Controls:** the button “Add 3 people and join 8” (without new people “Join 8 people”), for a new tree “Create a
  tree with N people”.
- **Since:** app 3.32.0; the sentences of the summary, **Detailed list…** and a saved list without the details of the
  living in an app newer than 3.41.0
- **From app 3.38.0:** for a reply to a shared tree whose share protected the living, **Not taken over** also names
  the edits of protected living people: the person's row “protected living person, changed in the reply: {fields}”, in
  the summary “protected living people N”. The values are not in the file, so none of them is written
  ([A8.5.2](#A8.5.2)). In the same way it names protected houses: “protected house, changed in the reply: Location”,
  in the summary “protected houses N”. With the scope **Changes from the share** the list also has the groups **Fixes
  to people already in the tree** and **Decided in What applies** ([A8.5.3](#A8.5.3)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/summary.ts (věty), src/merge/steps/step5-plan.ts, src/merge/plan-export.ts protectedPlan (údaje žijících, příklady nepřevzatých řádků) · strings.ts mergeWizard.sum*, sumDetail, sumBack, gCoupleFills, btnWriteSum · dirigent:spec/204 §8 -->
<!-- zdroj 3.38.0: app:7aeea9b2, 51dce35c src/merge/steps/step5-plan.ts (held, heldBackItem, heldBackLabel) · src/ui/share-ui.ts replyProtection · strings.ts mergeWizard.heldBackLabel, heldBackItem · dirigent:prace/1210-app-ux-opravy C8 -->
<!-- zdroj: app:debf50cc src/merge/steps/step5-plan.ts (skupiny, retentionAsk, targetChanged), src/merge/write.ts (backupBeforeMerge keepFor, storageFull, badTotals, one undo step strings.undo.mergeTrees) · src/data.ts:2047 backupBeforeMerge (bez ohledu na automatické zálohy, keepFor mimo rotaci) · src/snapshots.ts planRetention (keepFor se nesmaže) · strings.ts mergeWizard.gNew, gJoined, gFields, gLinks, gSources, gPlaces, gMedia, gSkipped, gNotTaken, skipWhy, whereTo, writeInto, writeNew, writeNewDesc, backupLine, savePlan, btnWrite, btnNewTree, backupFailed, retentionAsk, keepBoth, dropOldest, targetChanged, replanned, writingSafe, badTotals · dirigent:test/vysledek-1123-scenare-app.md N1 (doplněná prázdná pole se v kroku 5 nepočítají) · spec 134 §8, K0.2, K0.4, K0.5 · app:235afcd5 (134 N4, S-N2, S-N1: gFills, btnWrite …, doplnit F, jeden počet párů a údajů) · 834ceab8 (134 S-N3: gSourcesJoined, sourcesJoinedSum, prameny zdroje se mezi sebou nespojují) · a2567f81 strings.ts mergeWizard.otherPhoto · app:fcddfcab (K10.1) src/merge/write.ts (plán compare se nezapíše), src/merge/plan-export.ts exportPlan (počty slovy cntTotal), src/merge/ui.ts savePlan (.txt a .json), src/merge/wizard-ui.ts primary (compare: savePlan, finishCompare) · app:ad0ea45a step5-plan.ts merge-s5-remember -->

<a id="A8.11"></a>
## A8.11 The Done step and Merge history

After the write, the step **Done** says what happened, and the merge stays in the tree as a record that can be
returned to later.

- **What happened:** “Merged into the tree …”, the sentences of the summary in the past tense and “The totals match: N
  people in the import = joined + new + not added”; the backup **Before merge** is in Backups.
- **Actions:** **Show in the tree**, **Save as a list of people** ([A11](A11-lists-of-people.md)), **Check the tree**
  ([A5](A5-tree-check.md)), **Undo the merge…** ([A8.12](#A8.12)) and **Detailed list…**.
- After merging another program's file into an existing tree the card **What next** does not show; the data check is
  here. A new tree from another program's file gets the card ([S6.4](S6-tree-from-another-program.md#S6.4)).
- The detailed list and Merge history also give **Filled-in details** and the number of joined sources, with the same
  numbers as before the write.
- **Merge history:** each merge into the tree with its date, source, counts (new, joined, details) and the state
  **stands**, **partly undone** or **undone**. At a merge **Open the list** and **Undo…**; in the window also
  **Backups…** and **Change history…**. Backups restore the whole tree; here only what one merge brought can be
  undone.
- **Limits:** the tree carries the record of merges from data version 26; older app versions open such a tree
  read-only. Merges from before app 3.32.0 are not in the history.
- **Controls:** the tree's actions → **Merge history…** (only for a tree that has merges); Manage trees, ⋯ at the tree
  → **Merge history…**.
- **Since:** app 3.32.0; the sentences in the past tense in an app newer than 3.41.0

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step6-done.ts · strings.ts mergeWizard.doneTitle, sum*Past, undoMerge, stPartial, stUndone, undoEllipsis -->
<!-- zdroj: app:debf50cc src/merge/steps/step6-done.ts (notes inHistory, noNextCard), src/merge/ui.ts step6Env (noNextCard = !newTree && gedcom) · src/ui/tree-actions.ts:199 menuHistory (jen se záznamy) · src/ui/merge-history-ui.ts · strings.ts mergeWizard.doneTitle, doneTotals, doneBackup, showInTree, saveAsList, checkTree, undoMerge, inHistory, noNextCard, menuHistory, histTitle, histLead, stValid, stPartial, stUndone, histCounts, openList, undoEllipsis, histBackups, histChanges · CHANGELOG.cs.md 3.32.0 (datová verze 26) · spec 134 §9 · app:235afcd5, 834ceab8 (doplněné údaje a spojené prameny v kroku 6 a historii) -->

<a id="A8.12"></a>
## A8.12 Undoing a merge

**Undo the merge** takes back only what one merge brought. Work done after the merge does not disappear.

- **What is undone:** **Removed**: the new people of the merge with its couples, sources, places and files;
  **Restored**: the changed details, back to their value before the merge; **Restored in the tree**: the tree's
  couples, people, sources and files the merge linked to, as they were before it; **Joins undone**: the tree's people
  stay, only without the details of the merge.
- **Stays because it changed since:** a person or a detail edited after the merge, a confirmed detail, a person with
  a new relative, a thing a later merge builds on, and a thing cited by something that stays. For each item
  **Keep** or **Undo** can be chosen.
- A picture the merge replaced is brought back only by the backup **Before merge**. The guide also shows the
  difference from restoring the backup: the backup would also revert everything else done in the tree since the
  merge.
- **Undo everything**, or **Choose only some…** (only what is ticked is undone). A partly undone merge can be undone
  further. The undo takes the backup **Before undoing a merge**, always, even with automatic backups turned off;
  rotation does not delete it while the merge can be redone. The undo is in the change history and can be reverted
  (**Redo the merge**).
- A separate tree that the merge made of a group with no link ([A8.8](#A8.8)) stays; the dialog names it.
- **Limits:** in a locked tree the merge can be undone after unlocking in Manage trees; in a read-only tree once it
  can be edited. When a later merge builds on the merge, the guide says so. Undoing a merge that is already in the
  research is described in [A8.13](#A8.13).
- **Controls:** the step **Done** → **Undo the merge…**; **Merge history…** → **Undo…**; the button “Remove N people”.
- **Since:** app 3.32.0

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d strings.ts mergeWizard.undoTitle, uWhat, undoLead, undoOwnTrees, segUndo, pickAll, pickLead, redo, backups pre-merge-undo -->
<!-- zdroj: app:debf50cc src/merge/undo-plan.ts, src/merge/undo-view.ts, src/ui/merge-history-ui.ts (zápis se zálohou write.ts writeUndo, AuditLogManager, toast s redo) · strings.ts mergeWizard.undoTitle, undoLead, uRemove, uRestore, uUnjoin, uRemoveDesc, uRestoreDesc, uUnjoinDesc, uKeepHead, uEdited, uProven, uRelative, uLaterMerge, uUsed, uPicture, segKeep, segUndo, vsBackup, pickSome, pickAll, pickLead, btnUndo, builtOn, partlyDone, lockedUndo, undoReadOnly, undoNothing, undone, redo · spec 134 §10 · app:235afcd5 strings.ts mergeWizard.uTree, uTreeDesc · e2a6d712 strings.ts backups pre-merge-undo „Před odvoláním sloučení“ (134 N5, keepFor) -->

<a id="A8.13"></a>
## A8.13 A merge into a tree with a research

Into a tree linked to a research the merge is written in the app, and nothing goes to the research by itself. A person
decides about sending in the step **Done**.

- The tree's link to the research stays. New people and links wait in the app (“not sent to the research · N people”)
  until **Send to the research…** is chosen; without that they stay only in the app.
- Details go to the research as “From a family tree (unverified)”, never proven. The research's people keep their
  numbers, the state of their details and their citations. The research gets the changes through the bridge; no
  agent is started. When the agent is working right now, sending waits until it finishes its step.
- A research of an older version does not know sending after a merge: the whole tree is sent via **What will be
  sent** ([S1](S1-connecting-app-and-research.md)).
- **What will be sent:** the opening sentence has the same numbers as the list below it: “To the research Horákovi:
  5 new people, 2 other people changed, 3 couples, 4 sources.” A linking “?” is not a new person; a new couple is
  counted with its partners, and **Couples** are only the couple's own changes. Without an exact list the sentence
  stays with what the merge brought.
- **Undo before sending:** the research gets nothing. **After sending:** in the app it is undone at once, and what the
  undo removes goes to the research with the next send as any other deletion
  ([S2.6](S2-edits-from-the-app.md#S2.6)). The undo in the app also removes the people to whom the sending gave a
  research number (the number is not an edit).
  - The dialog says “The merge was sent to the research on {date}, so the research has its people. What the undo removes
    in the app goes to the research with the next send: the research removes it too, or asks first – when a record
    supports it, when it was changed there since, or when many people are missing at once.”
  - The step in the terminal is only another option: “In the app the undo happens at once. The whole send can also be
    taken back in one step in the research’s terminal:” with the command `strom sync undo I0042` and **Copy**; with a
    known input number also **Take back in the research**, which the notice “Merge undone…” offers too. Without a known
    number it shows `I…`, where to find the number (`strom input list`), and a link to the help **A person removed in
    the app** ([S2.6](S2-edits-from-the-app.md#S2.6)).
  - A research 1.45.0 or older does not remove the people by itself. The dialog says so (“An undo in the app does not
    remove them there.”) and the step in the terminal is needed; until then the research brings the people back with
    its next version and the app offers them for removal.
- **Limits:**
  - a **New tree** from an import will not be linked to a research; writing into a new tree (a copy of the target with
    the import) is a copy without a research ([S1.10](S1-connecting-app-and-research.md#S1.10));
  - a copy of a tree from the research and a tree without a research send nothing after the merge;
  - when the source is linked to a research and the target is not, the link does not carry over to the target; the
    guide offers to swap the direction;
  - when both trees are linked, neither the source's link nor its numbers carry over, and the source's people are new
    in the target's research;
  - when the same people are also in another tree linked to a research, the guide points this out.
- **Since:** app 3.32.0
- **From app 3.33.0 with research 1.38.0:** "From family tree" also holds for a tree that had no import record of
  its own (an older tree, a tree written by hand, a Strom file): the merge creates one for it. The research holds such
  values as from a family tree, not as confirmed by a person ([S6.10](S6-tree-from-another-program.md#S6.10)).

<!-- zdroj: app:debf50cc src/merge/ui.ts step6Research (mergeHold, unsentMerges), src/merge/research-hold.ts, research-marks.ts, same-people.ts · strings.ts mergeWizard.researchKept, resStep5, resPending, sendRes, keepLocal, notSent, resSendLead, resSendNote, resSent, resUndoStep, resUndoHelp, resUndoHelpLink, resComesBack, copy, resAgent, resOld, resNewTree, resSwap, resSwapBtn, resTwo, resSamePeople, modeNewDesc · src/help/topics.ts:38 HELP_LINKS.mergeUndoResearch = 'S2.6' · undoResearchStep (jen záznam I\d+) · research:src/commands/sync.ts:627 sync undo · spec 134 K9.1–K9.6 · app:7a317a1e resSendLeadList (134 V-N5) · 20fb4782 (134 V-N3: číslo výzkumu není úprava, resSent, resUndoStep) · fd794063, 023879dd src/ui/research-undo-step.ts (Kopírovat, undoStepInput, undoStepRun, hlášení odvolání) · f3c66503 (zápis do nového stromu = kopie bez výzkumu) · 3.33.0: app:46973902 src/merge/merged-import.ts, src/import-origin.ts · research:f19661bb (origin.import) · app:7508fd23 src/merge/undo-view.ts undoResearchView (deletionsGo: resSentGoes, resUndoStepChoice; jinak resSent, resUndoStep, resComesBack), src/ui/deleted-things-ui.ts deletionsTakenByResearch (sync.deleted) -->
