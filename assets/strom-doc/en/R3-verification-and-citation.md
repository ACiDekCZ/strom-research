<a id="R3"></a>
# R3 Verification and citation

How the research sets how certain each fact is, what must hold for a fact to be proven, and how the app shows it.
Describes the research 1.25.2 and the Strom app 3.21.2; changes from a later version carry its number.
The rules separate what **the code enforces** (the `strom` command refuses the entry otherwise) from what is only
**a rule of the method** (an instruction to the agent that the code does not check).

<a id="R3.1"></a>
## R3.1 Degrees of certainty of a fact

Every fact (birth, baptism, marriage, occupation…) has one of four degrees of certainty. The degree says how certain
the conclusion is from all the fact's sources, not how good one source is ([R3.2.1](#R3.2.1)).

| App | Terminal | Meaning by the method |
|---|---|---|
| **Proven** | proven | the agent read the original record itself and the record states the fact directly |
| **Probable** | probable | good evidence, but indirect, or a single reading of hard handwriting |
| **Possible** | possible | weak evidence |
| **Lead** | only a lead | a family story, a family tree, an index or an estimate: something to verify, not a fact |

- **Limits:** a fact can also be disproven (`--status disproven`) or withdrawn (`strom event retract E… --reason "…"`).
  Nothing is deleted. A withdrawn fact is shown nowhere and cannot be cited or edited. `strom person show` shows the
  names in the user's language to a person only; the agent reads `proven`, `probable`, `possible`, `lead` there.
- **Controls:** app: the label at the fact (a person's events, marriage and divorce, a couple's shared events),
  read-only · terminal: `strom person show`, `strom person card`, `strom stats` (the line “Facts: proven … · only
  leads …”); entry `strom event add … --status`, `strom cite E… S… --status`, `strom event edit E… --status …
  --reason "…"`.
- **Since:** research 1.0.0; names in the user's language in the terminal 1.1.0 (for `strom person show` 1.12.0);
  the label in the app 3.9.0
- **From research 1.26.0:** the terminal names the degrees in the app's words: **proven**, **probable**, **possible**,
  **lead**, **disproven**. The summary `strom stats` still writes “only leads”.
- **From research 1.30.0:** `strom event show` and `strom event edit` print the fact for a person in the research's
  language (for example “[lead]”); the agent still gets the output in English.
- **From research 1.36.0:** a person's name has a degree too, except **Disproven** (`strom cite P… S… --status`,
  [R10.5.2](R10-people-and-hypotheses.md#R10.5.2)).

<!-- zdroj: research:src/core/model.ts:36 STATUSES · assets/method/core.md:8-12 · src/cli/human.ts:138 statusName · assets/lang/cs.json ui.st.*, ui.stats.facts · src/commands/people.ts:115 wordsFor · src/core/actions.ts:629 notRetracted · app:src/ui/fact-status.ts · strings.ts factStatus · 1.26.0: src/cli/human.ts:139 STATUS, cs.json ui.st.* (commit fe59fb40) -->

<a id="R3.1.1"></a>
### R3.1.1 The default degree and the citation that raises it

- A fact entered without `--status`: with no citation **Lead**; with a citation of at least one source that is not
  weak ([R3.3](#R3.3)), **Probable**; otherwise Lead. From research 1.28.0 an index is weak too.
- `strom cite` without `--status` raises Lead to Probable when the new source is not weak. It changes no other degree.
- A change of degree with `strom event edit --status` needs `--reason`; a citation with a degree
  (`strom cite … --status`) does not.
- Enforced by the code. **Since:** research 1.0.0

<!-- zdroj: research:src/core/evidence.ts:49 defaultStatus · src/core/actions.ts:636-650 citeEvent, :903-913 event.needs-reason -->

<a id="R3.2"></a>
## R3.2 What the code lets through as Probable and Proven

A degree must not claim more than the fact's citations give. The code checks this at every entry of a degree:
`event add`, `cite`, `event edit`, and for facts that come from the app.

- **Limits (enforced by the code),** in this order:
  1. Probable and Proven need at least one citation.
  2. At least one citation must be from a source that is not weak. Weak are a family tree (`--kind family-tree`),
     a memory (`--kind family-memory`), an authored work (`--form authored`) and from research 1.28.0 an index
     (`--kind index`).
  3. Proven additionally needs a citation of the original record itself (from research 1.29.0, see below).
  4. Among the citations of the original record at least one must have primary information
     (`--information primary`): a record written at the time of the event by someone who knew. The information at a
     citation takes precedence over the information at the source.
- **Method only:** the code does not check that the agent read the record itself, that the record states the fact
  directly, or a blind second reading ([R3.5](#R3.5)).
- **Controls:** terminal: `strom event add P… BIRT --date "…" --cite S… --information primary --status proven`.
  A refusal gives the reason and what to do instead (leave it a Lead, `--status possible`, or `--status probable`).
- **Since:** research 1.0.0
- **From research 1.29.0:** the original record is a source of the form original (`--form original`) that is
  a record (not a weak source, so not an index either) and is not retracted. A source that came from the Strom app
  counts only when it arose from a reading of a document by the research's readers that the user sent into the tree
  in the app (**Suggest for the tree…**, [R8.8](R8-reading-scans.md#R8.8)); the reliability **Original** from the app
  alone ([R3.2.1](#R3.2.1)) does not make an original record. A copy, an index, someone else's transcript or the
  app's word about a source give at most Probable; the refusal has the code `status.original`. Up to research 1.28.0
  Proven passed for any source that is not weak with primary information, a copy too; such facts of older researches
  are set right once by the fix [R3.2.2](#R3.2.2).

<!-- zdroj: research:src/core/evidence.ts:27 isWeak, :32 informationOf, :55-68 checkStatus · src/core/actions.ts:196-209 makeEvent, :648, :906 · src/commands/people.ts:745 · od v1.28.0 evidence.ts isWeak (kind index), checkStatus "… or an index cannot make a fact" · 1.29.0: research:v1.35.0 src/core/evidence.ts isOriginalHere, provesIt, checkStatus (code status.original) · src/core/model.ts Source.reading · CHANGELOG.cs.md 1.29.0 -->

<a id="R3.2.1"></a>
### R3.2.1 A source: form and information

- `strom source add --form original` (default) · `derivative` (a copy, an index; the default for `--kind index` and in
  a book that is only an index) · `authored` (a compiled work).
- `--information primary|secondary|unknown` (default `unknown`) applies at a source; at a citation (`event add`,
  `cite`) only for that fact. A record that names the parents (a grandchild's baptism) is secondary information for
  them (method).
- The quality of a citation goes into GEDCOM as QUAY: 3 an original with primary information · 2 an original
  otherwise, or a copy with primary information · 1 a copy otherwise, or an authored work · 0 a family tree and
  a memory.
- A change of a source's form, information, kind or transcription (`strom source edit`) needs `--reason`; adding one
  does not.
- App: the **Reliability** of a source comes into the research as **Original** = an original with primary
  information, **Copy / index** = an original with secondary information, **Uncertain** = a copy with unknown
  information.
- **Since:** research 1.0.0; Reliability from the app research 1.12.0
- **From app 3.27.0:** the app keeps the reliability at each citation too and writes it into the file for the research
  as that citation's `QUAY` ([A2.6.1](A2-loading-a-family-tree.md#A2.6.1)). The research takes from it only the form
  and information of a new source (the source's default reliability, otherwise the `QUAY` of its first citation); the
  `QUAY` of a citation the research wrote itself does not change on the way through the app.
- **From research 1.49.0:** `strom source add` reminds of a source the research already has: the same book, kind and
  date, and the same folio or image (at most 3). It only says so and records the new source, because one page can hold
  two baptisms of one day. When it is the same entry, the citation belongs to the source already there.

<!-- zdroj 1.49.0: research:42af7f07, 564f1bd2 src/commands/sources.ts alikeSources, src/core/sourcefields.ts -->
<!-- zdroj: research:src/commands/sources.ts:197-198, :221, :837 · src/core/evidence.ts:40 quay · src/core/sync.ts:4660 QUAY_EVIDENCE · assets/method/recording.md:38-46 · app:strings.ts sources.quality1-3, src/ui/sources.ts:76 · 3.27.0: research:ff760309 src/core/sync.ts:1095 (zdroj aplikace a.quality), :963 citedDetails (s.quay z první citace), :4361 QUAY_EVIDENCE · app:5721b016 export QUAY citace · dirigent:test/vysledek-1111-app-spolehlivost-citace.md (round trip QUAY 2/3, sync --dry-run nic nového) -->

<a id="R3.2.2"></a>
### R3.2.2 Proven without the original record in older researches

A research created before version 1.29.0 may have Proven facts without a citation of the original record
([R3.2](#R3.2)). A fix sets them right once by rules; it costs nothing and can be undone.

- **Enforced by the code:**
  - the fix runs by itself once, at the first start of the new version after the research's backup;
  - a fact without a citation of the original record that an agent, or a bulk write (an import, the conversion of an
    old research, a batch), entered as Proven becomes Probable; Possible when no source that is not weak backs it.
    The reason is in the fact's history;
  - a fact a person entered as Proven stays as it is and waits for their review: in What waits as one item with
    a count in the group **Certainty to look at** ("N facts made proven by the user without the original record: keep
    proven, or make probable?"). A fact the person kept after the review is not offered again;
  - only the person decides, in their own terminal, never an agent;
  - a fact with a citation of the original record stays.
- **Controls:** terminal: What waits → **Keep them proven** / **Make them probable**;
  `strom fixes review proven-originals keep|lower [E…]` (without fact IDs all that wait), `strom fixes show
  proven-originals`, `strom fixes undo proven-originals`.
- **Since:** research 1.29.0

<!-- zdroj: research:v1.35.0 src/core/provenfix.ts (PROVEN_SINCE 1.29.0, PROVEN_SETTLED, PROVEN_FIX_FILE quality/proven.json, provenFixes: by user a ne bulkWrites → left, jinak probable/possible podle isWeak) · src/commands/fixchecks.ts PROVEN_ORIGINALS (paid false, "Applied by itself once, at the first start of this strom after its backup") · src/commands/fixes.ts review proven-originals keep|lower · assets/lang/cs.json wait.group.proven, ui.waiting.proven, ui.wait.proven.keep/lower, ui.fixes.proven-originals.* · CHANGELOG.cs.md 1.29.0 -->

<a id="R3.3"></a>
## R3.3 A source, or a lead

A family tree, a memory, an index, a catalogue and an online tree say where to look. They are not evidence of a fact.
A fact from them stays a Lead until a record proves it.

- **Enforced by the code:** a family tree, a memory, an authored work and an index (`--kind index`) are weak
  sources: a fact only from them is never Probable or Proven ([R3.2](#R3.2)). A fact that cites only an index stays
  a Lead until the entry itself is read and cited; with a citation of the entry it is a fact of the entry. A family
  tree taken over: [R11.3](R11-material-from-the-user.md#R11.3).
- **Limits:** for edits from the app an index counts as a record: an edit of a fact backed by an index becomes
  a conflict ([R5.2](R5-conflicts.md#R5.2)); nothing is overwritten silently.
- **Method only:** an index serves only for finding the page; the entry is read in the register. Even an entry
  missing from an index is only a lead: a similar form of the surname is a candidate.
- Material from the user (a document, a photo, a letter, what the user says): [R11.2](R11-material-from-the-user.md#R11.2).
- **Since:** research 1.0.0
- **From research 1.28.0:** the code enforces an index as a weak source (formerly method only: with its citation
  a fact got Probable, and with `--information primary` even Proven passed).

<!-- zdroj: research:assets/method/core.md:8-12 · locate.md:22-24 · link.md:6-12 · intake.md:9-16 · src/core/evidence.ts isWeak (kind index od v1.28.0), isCompiled (sync) · src/core/sync.ts isCompiled · src/core/import.ts:1-7, :113-117 · src/commands/sources.ts:221 · test/cli/index-weak.test.ts · commit 9685fcbe -->

<a id="R3.4"></a>
## R3.4 A citation: clip and transcription

A citation says where exactly in a source the fact stands. A source is one entry; several entries on one page are
several sources.

- **Method only:** every entry from a scan gets `--clip` (the cut-out in which the agent read it) and `--transcript`
  (the words of the entry as they stand, line by line, an unread letter `[?]`), plus `--locator` (folio, page, entry
  number) and, at the fact, `--quote`. A field (`--date`, `--house`, `--age`, a name) takes only what is read with
  certainty; what is uncertain goes into the transcription with `[?]` and into the fact's note.
- **Method only, from research 1.28.0:** an entry in a language or script other than the language of the research
  (Latin, Kurrent, Polish, Cyrillic…) gets, beside the literal transcription, a translation into the language of the
  research (`--translation`). The transcription stays in the language of the entry. The app shows the translation
  folded under the transcription ([A3.1.1](A3-evidence-in-the-app.md#A3.1.1)).
- **Enforced by the code:** at most 3 clips per source (the entry and its continuation across a page break). The code
  does not refuse a missing clip or transcription; it only reminds about it for a source on a scan: after
  `strom source add`, after `strom source edit` with an image or a clip, and at `strom task done` for the sources the
  task entered.
- Older sources: `strom clips` adds the clip, `strom transcripts` the transcription (readers; a second look checks them).
- **Controls:** terminal: `strom source add "…" --clip B…:57@x,y,w,h --transcript @notes/entry.txt --translation
  @notes/translation.txt --locator "…"`; added later with `strom source edit S… --translation "…"`.
  The app shows the clip of the entry beside the transcription.
- **Since:** research 1.1.0 (clip, `strom clips`, `strom transcripts`); transcription 1.0.0
- **From research 1.26.0:** the help of the `--clip` option says “another for each page break, at most 3” (in 1.25.2
  “a second”). The rule does not change.
- **From research 1.31.0:** the place of the entry in the book is written by the fields `--folio`, `--image`,
  `--call-number`; `--locator` holds the rest ([R3.4.3](#R3.4.3)).

<!-- zdroj: research:assets/method/recording.md:19-27, :55-62 · src/core/media.ts:285 MAX_CLIPS, :481 transcriptNote, :492 clipNote · src/commands/sources.ts:183, :214, :250, :893 · src/commands/tasks.ts:366-369 finishTask · src/commands/clips.ts · src/commands/transcripts.ts · HEAD commit 6bc7430b -->

<a id="R3.4.1"></a>
### R3.4.1 Only a person changes a person's transcription

A transcription a person wrote or confirmed is changed by nobody but a person. A different wording from the agent is
only proposed to the person. Reading by an AI model is a proposal; certainty comes from a person's verification.

- **Enforced by the code:**
  - a person's transcription is one written by hand in their terminal, or from the app with **Transcription verified**
    ticked or with the setting **My source transcriptions → Evidence** ([R3.5.1](#R3.5.1)). What imports, conversions
    and batches wrote under the person's account is not a person's transcription;
  - no agent command changes such a transcription: an edit, a batch, a sync, a fix, an undo, an import or a
    conversion. Only their terminal and the bridge of the Strom app may write as the person;
  - a different wording from the agent (`strom source edit S… --transcript …`) is proposed instead: a note at the
    source and one task for the person per source. It waits in **What waits**, group **Transcripts to decide**. No
    queue offers it; the agent does not take it, close it, park it or start it;
  - only the person decides:
    - **Accept the proposal**: the proposed wording becomes the transcription and the person's confirmation moves to
      it;
    - **Keep the current one**: the transcription stays; the proposed wording is rejected and is not proposed again,
      nor its places;
    - **Undo** (after either): the transcription and the confirmation as before, and the proposal waits again. Undo is
      refused when the transcription has changed meanwhile or another proposal waits.
- **A transcription a person did not confirm:** the agent changes it only in a task and only where the record on the
  scan itself shows it, with a reason. A new reading ([R8.8.2](R8-reading-scans.md#R8.8.2)) is only a guide: where the
  scan cannot settle it, the agent writes a note at the source and the transcription stays.
- **Method only:** the agent closes a task from a new reading by looking at the record on the scan itself, next to
  both readings.
- **Controls:** app: source viewer, the block **The agent’s proposal for the transcript** (**Whole text side by
  side**, **Accept the proposal**, **Keep the current one**, **Undo**); for a transcription a person confirmed, after
  a new reading **Set aside for review** ([R8.8.3](R8-reading-scans.md#R8.8.3)). Terminal: **What waits** → **The
  proposed wording** / **The transcript as it is**; `strom source proposal S… --take proposal|keep|undo`.
- **From app 3.37.0 (research 1.42.0):** a proposal in **Awaiting action** (also in the Overview window) has the
  button **Decide at the source**: it opens the source viewer with the block **The agent’s proposal for the
  transcript**, without the terminal. Only in the tree that follows the research right now, and only when the source
  is in the tree.
- **Why:** a person's transcription is their own reading of the record. The project's principle: nothing a person
  confirmed is overwritten; a new result that differs is a task or a proposal to decide.
- **Since:** research 1.29.0, app 3.25.0

<!-- zdroj: research:c2a690ea strom help source proposal (--take proposal|keep|undo, --task, --proposed) · src/core/waiting.ts:375-390 (kind transcript, group transcripts, choices proposal/keep, ne TERMINAL_ONLY) · src/core/sync.ts:3862 (app read = evidence || verified) · assets/lang/cs.json proposal.*, ui.proposal.*, wait.group.transcripts, read.source.why, read.source.done · CHANGELOG.cs.md 1.29.0 („Přepis, který uživatel přečetl nebo potvrdil, je uživatelův“) · commity 284605bf, 8803cd70 · dirigent:prace/1107-vyzkum-drobnosti-ukoly/karta.md Výsledek (Popis chování 4, 5) · app:6bd8609e strings.ts read.pTitle, pWhole, pAccept, pKeep, pUndo, pAccepted2, pKept2, pNote, tReview · src/ui/read-source-state-view.ts proposalHtml · spec 065 K2.3, spec 059 K3.2 -->
<!-- zdroj 3.37.0: app:5d40004f src/ui/waiting-task-ui.ts waitingProposalButton (proposalSource, sezení neskončilo, aktivní strom, pramen ve stromu → showSourceViewer), src/ui/overview-window-view.ts:543 · src/research-link.ts waitingProposalSource (proposal.source S…) · strings.ts live.waitingTask.proposalOpen, proposalOpenHint · dirigent:spec/175 K2.1 -->

<a id="R3.4.2"></a>
### R3.4.2 Overlapping clips are one

Two clips of the same image that overlap a lot are one entry clipped twice. The research joins them into one.

- **Enforced by the code:**
  - two clips of the same image that overlap by at least 30 % of the smaller one are joined into a rectangle over
    both, in the place of the first. Repeatedly: three clips in a row are one;
  - a clip that lies at least 90 % inside a bigger one (a detail of a name or a date, an entry next to the whole page)
    stays. Two nearly identical rectangles (each at least 90 % inside the other) are joined;
  - clips that are apart, only touch or are on other images stay;
  - only what the research wrote is joined (the agent, a session, an agent's batch, `strom clips`); the agent is told
    what was joined. A clip from a person (the terminal, the app) never changes;
  - an older research is joined once, at the first start of the new version or the start of the bridge: only clips
    that the history says the agent or a session wrote, one recorded operation per source. A person's transcription
    and confirmation stay.
- **Why:** a reader cuts off the bottom lines with one clip and the right part with another, and the app then shows
  two nearly identical clips of the same entry.
- **Controls:** none: joining happens by itself when a clip is written (`strom source add|edit --clip` by the agent,
  `strom clips`).
- **Since:** research 1.29.0

<!-- zdroj: research:c2a690ea src/core/clipmerge.ts (hlavička, CLIP_OVERLAP = 0.3, CLIP_NESTED = 0.9, cutTwice, mergeOverlappingClips, handClipped, agentClipped, settleClips, CLIPS_SETTLED) · commity 599f9681, 326bae02 · CHANGELOG.cs.md 1.29.0 · dirigent:prace/1107-vyzkum-drobnosti-ukoly/karta.md Výsledek (Popis chování 6) -->

<a id="R3.4.3"></a>
### R3.4.3 Where the entry stands: folio, image, call number

The research keeps where the entry stands in the book by fields, so that it finds the entry again even when the link
to the image stops opening.

- **Source fields:** `--folio` (the page or folio as the book numbers it, with the word too: "pag. 112", "fol. 12v"),
  `--image` (the image number on the archive's portal), `--call-number` (the call number of the book, for an entry
  outside the research's registered books) and beside them `--locator` for the rest (the entry number, column).
- **Method only:** the agent fills the fields when entering. The folio always, the image only for an entry without a
  registered scan (there the clip gives the image number), the call number only outside a registered book. A link
  that no longer opens the entry the agent looks up by the archive, call number, folio and image from
  `strom source show` (the image number can shift by a few, the folio not), only via strom, and corrects it with
  `strom source edit S… --url … [--image …] --reason "…"`.
- **Enforced by the code:**
  - `strom source show` has a line `find` with the archive, call number, folio and image together (the image also
    from registered scans). For an older source whose locator names a folio or an image it proposes "from its
    locator: --folio … --image … --locator …"; it writes nothing itself;
  - filling an empty field needs no reason, changing a filled one does (`--reason`). `--locator ""` (with a reason)
    empties the locator when nothing but the folio and image from the fields is left in it; `source show` then
    proposes that;
  - GEDCOM: one readable `PAGE` composed of the fields ("pag. 112, no. 3, image 57", in the language of the research)
    for the Strom app and other programs, the call number as `CALN`. The fields themselves (`_STROM_FOLIO`,
    `_STROM_IMAGE`, `_STROM_LOCATOR`) go only to a Strom app that reads them. A source without these fields is
    exported exactly as before;
  - `PAGE` never states two image numbers or two folios. When the locator names another number than the field, the
    field holds in `PAGE`, the locator itself stays, and `source add|edit|show` warns and proposes the rest of the
    locator (`--locator "<rest>"`).
- **Limits:** recognising the folio and image is strom's code, without an agent, the same as in the app
  ([A3.9](A3-evidence-in-the-app.md#A3.9)). Two folios or two images in one locator are not recognised. Existing
  sources stay as they are until a person splits them ([R3.4.4](#R3.4.4)). Edits of the fields from the app and their
  deletion: [S2.2.2](S2-edits-from-the-app.md#S2.2.2).
- **Controls:** terminal: `strom source add "…" --folio "pag. 112" --image 57 --locator "no. 3"`, `strom source edit S…
  --folio … --image … --call-number … [--reason "…"]`, `strom source show S…`; `strom source list <text>` also
  searches in the folio and image.
- **Since:** research 1.31.0
- **From research 1.36.0:** an image number that only the registered scans give has the mark `2 _STROM_DERIVED Y`
  under `_STROM_IMAGE` in the file for the Strom app. The app then adds it to the location and cuts no other image's
  number out of it ([A2.6](A2-loading-a-family-tree.md#A2.6)).
- **From research 1.38.0:**
  - after `strom media renumber` ([R9.5.1](R9-archives.md#R9.5.1)) a source's image number that its images give
    changes with them. The output says the old and the new number; the Strom app gets it with the next sync. A source
    with its own image number (`--image`) keeps it, and the output offers `strom source edit S… --image <number>
    --reason "…"`;
  - an image put to a source by mistake is taken off by `strom source edit S… --media-remove M… --reason "…"`,
    together with that image's clips on that source. The reason is required; `B…:<number>` and several images work
    too. An image the source does not have the research refuses. The output says when the source then cites no
    image, and for an image no source cites any more it offers `strom media retract`.

<!-- zdroj: research:e8ab80d0 src/commands/media.ts media renumber (sourceImage před a po; derived → „(from its images; the Strom app gets it with the next sync)“, vlastní → „keeps its own image number … strom source edit S… --image“) · src/commands/sources.ts source edit --media-remove (mediaRefs, reason.missing, „not among the images“, kept clips bez snímku, „cites no image now“, „cited by no source now … strom media retract“) · 6978b6f9 (příklady v nápovědě) · strom help source edit · CHANGELOG.cs.md 1.38.0 (5651cc28) -->
<!-- zdroj: research:4de28f00 src/core/model.ts Source.folio/image/callNumber, src/core/sourcefields.ts recognizeLocation, composedPage, sourceImage, sourceCallNumber, locatorOverlap · src/commands/sources.ts:117-145 (--reason jen při přepsání), :210 --call-number, :287 filtr list, :330-336 řádky find a „from its locator“, :374 locatorArg · src/gedcom/export.ts:239, :374-379, :723-728 PAGE/CALN/_STROM_* · a0751973 (N1: PAGE bez dvou čísel) · 320a7738 (--locator "") · assets/method/recording.md:25-31, reading.md:85-89 · CHANGELOG.cs.md 1.31.0 „Zápis se najde znovu“ · spec 075 P2 · 1.36.0: research:519951b3 src/gedcom/export.ts (image.derived → 2 _STROM_DERIVED Y), src/core/sourcefields.ts sourceImage derived, src/gedcom/validate.ts · app:2e68d373 src/source-location.ts composePage · CHANGELOG.cs.md 1.36.0 -->

<a id="R3.4.4"></a>
### R3.4.4 Splitting older locators: a preview, the person writes it

Older sources have the locator as one text ("fol. 12, image 3"). The command `strom source split` splits them into
fields at once: code, without an agent and free of charge.

- **Enforced by the code:**
  - without an option it is only a **preview**: how many sources would be split, the first 10 "before → after"
    (`--all` all of them), how many were not recognised, with up to three examples as they are written. Nothing is written. The agent may run the preview too;
  - `--apply` writes the split in one step and prints `undo: strom source split --undo <id>`; `--undo <id>` returns
    all the sources as they were. Both only by a person in their own terminal; strom refuses them to the agent;
  - a filled folio or image stays. An image given by registered scans is not taken. A part the field states
    differently stays in the locator. A locator in which nothing is recognised stays as it is. A source that already
    has a folio or an image is not counted among the unrecognised: the rest of its locator is nothing to split;
  - the last 5 splits can be undone, each by its id. A source changed after the split makes the undo refuse whole.
- **Method only:** the agent offers the split to the person and never confirms it itself.
- **From the Strom app:** the research offers the same split to the app too, while it runs: a preview with the count,
  the split on the person's click in one step by that preview, undo whole ([A3.9.1](A3-evidence-in-the-app.md#A3.9.1)).
  Sources changed in the meantime the preview refuses and shows again. In the Strom archive there is no split.
- **Controls:** terminal: `strom source split`, `strom source split --all`, `strom source split --apply`, `strom source
  split --undo <id>` (the preview prints the id for undoing).
- **Since:** research 1.31.0

<!-- zdroj: research:c6260e50 src/commands/sourcesplit.ts (SHOWN 10, PERSON, agentMay jen bez --apply a --undo), src/core/sourcesplit.ts splitOf, UNDO_KEPT 5, SOURCE_SPLIT_FILE quality/source-split.json, undoSplit (po změně odmítne celé) · c4fe4fac most GET/POST <token>/sources/split, /sources/split/undo, feature sources.split, 409 plan/changed/archive, 503 busy · assets/method/recording.md:30-31 · CHANGELOG.cs.md 1.31.0 · spec 075 K4.1, K4.3 · příklady nerozpoznaných a nic u zbytku vedle pole: research:ff760309 src/core/sourcesplit.ts splitPlan (unrecognizedExamples, EXAMPLES 3, nothing), src/commands/sourcesplit.ts:67 -->

<a id="R3.4.5"></a>
### R3.4.5 The order of a fact's citations and the main citation

The research orders a fact's citations the same way as the app ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2)): first
the main citation the user chose, then the primary record of the event, then the others by reliability. The stored
order does not change; the order holds in every GEDCOM file (for the Strom app, `/tree.ged`, the file for other
programs), in the agent's brief and in the listings of `strom … show`.

- **Enforced by the code:**
  - the order: 1. the main citation; 2. the primary record of the event: an entry of this kind of event (a baptism or
    birth for a birth and a baptism, a death or burial for a death, a burial and a cremation, a marriage for
    a marriage, banns and an engagement, a census for a census), an original with primary information (`QUAY` 3) or
    an original whose information nobody assessed (`QUAY` 2 only for want of the word, [R3.2.1](#R3.2.1)), written at
    most 12 months from the fact; the one written earlier first, one without a date of writing after those with
    a date; a missing or unreadable date does not decide; 3. the other `QUAY` 3; 4. the others by `QUAY`, highest
    first; 5. the numeric part of the source's number (one without a number after the numbered ones), then the order
    of adding;
  - a citation of an entry of another event that has no information of its own has, in the order and in the export,
    the `QUAY` of secondary information (a burial entry for a birth). The fact's degree of certainty does not change
    by this;
  - names and the citations of a person and a family (`1 SOUR`) are ordered without step 2;
  - which events a source records, the export writes as `1 DATA` › `2 EVEN` at the source: always in the file for
    other programs, to the Strom app only to one that reads it;
  - `strom event main <E> <S>` marks the citation of source S as the main one, `--locator "<where>"` picks one of
    several citations of the same source, `--clear` removes the main citation (the research's order holds). Output:
    “the main record of the fact chosen: …”, “the fact without a main record (the research's order): …”, “nothing to
    change: …”;
  - only a person chooses the main citation, in the Strom app ([S2.3.1](S2-edits-from-the-app.md#S2.3.1)) or in
    their own terminal. To the agent `strom event main` refuses (`main.person`) with the advice to tell the user. The
    agent's new citation is ordered after the main one and never replaces it;
  - `strom person show`, `strom family show` and `strom event show` list the citations in this order, the main one
    with “(main, the user's)”; `--json` has `citationOrder`.
- **Limits:** there is no general undo of the main citation from the terminal: it is removed with `--clear`, or the
  previous one is set again.
- **Controls:** terminal: `strom event main E0001 S0001`, `strom event main E0001 S0001 --locator "fol. 12"`,
  `strom event main E0001 --clear`, `strom event show E0001`.
- **Since:** research 1.34.0

<!-- zdroj: research:355df0a5 src/core/citeorder.ts (pořadí K1.1, SOURCE_EVENTS, FACT_RECORDS, monthsApart, quayAt, mainCitation), src/gedcom/export.ts (1 DATA / 2 EVEN, _STROM_MAIN) · ce8dc753 src/commands/people.ts ["event","main"] (personWrites, code main.person, a source or --clear, which source?, --locator not with --clear), core chooseMainCitation · src/core/actions.ts citeEvent (main nikdy) · assets/lang/cs.json ui.event.main, ui.event.main.off, ui.event.main.same, ui.show.main · ZADANI_VYZKUM_hlavni-citace.md Odpověď V1–V3 · dirigent:prace/1115-vyzkum-095-cli-drobnosti (U6: undo není) · spec 095 K1.1, K2.3 -->

<a id="R3.4.6"></a>
### R3.4.6 A citation the user removed

A citation the user removed from a fact ([A3.2.3](A3-evidence-in-the-app.md#A3.2.3),
[S2.3.1](S2-edits-from-the-app.md#S2.3.1)) the research remembers at the fact: the source, the place in it and when.
The agent does not put it back by itself.

- **Enforced by the code:**
  - `strom cite` refuses the agent such a source at the same fact (`cite.removedByUser`: “the user removed S… from
    E… (date): it is not cited there again on its own”) with the advice to cite only with a new reason why the entry
    belongs to the fact: `strom cite E… S… --reason "<why>"`. With a reason the citation is written and the removal
    is closed;
  - a person in their own terminal may always cite; that closes the removal. The Strom app that adds the citation
    again does the same;
  - by place: a removal without a place bars every place of the source; a removal of one place bars that place and
    a citation without a place. Another place of the same source can be cited (one book often holds the baptism and
    the burial of the same person);
  - `strom … show` prints “(removed by the user: S…)” at the fact, the agent's brief the same.
- **Limits:** the method's instructions say nothing about removed citations; only the code enforces them.
- **Controls:** terminal: `strom cite E0001 S0001 --reason "…"`, `strom event show E0001`.
- **Since:** research 1.34.0

<!-- zdroj: research:355df0a5 src/core/citeorder.ts removedByUser (locator), refuseRemoved (cite.removedByUser), clearRemoved · src/core/actions.ts:690 citeEvent (personWrites, --reason) · src/core/model.ts Event.uncited · src/core/sync.ts:5268 (aplikace cituje znovu) · src/brief/brief.ts:169 · assets/lang/cs.json ui.show.uncited · 4cd81f14 (vrácení: značka odebrání patří svému poslání) · spec 095 K3.2, K3.3 -->

<a id="R3.4.7"></a>
### R3.4.7 A source leads to the image of its entry

A source read from a scan should lead to the image the entry stands on, not to the whole book: with the book's
address the Strom app opened the book's first image.

- **New source:** a rule of the method: `--url` is the page of the entry's image. `strom source add|edit` with the
  book's address says so and gives a ready `strom source edit S… --url "<image page>"` when it knows the image page;
  it refuses nothing. A source with a book and an image without `--url` gets the image page straight away when strom
  knows it.
- **Older sources:** `strom fixes image-pages` (free, only on a person's word, also in a Strom archive; one operation
  per source, one commit). The image: from the clip or the cited image, otherwise `--image`, otherwise the single
  image the locator names (“image 250 left”), never a page (“p. 128”). It sets the image page only when it is
  certain, and downloads nothing:
  - the image's own page registered with the book, or the book's list of images (below);
  - an address between the book's known pages, beyond them by the pattern of the archive's file names that all the
    known pages match;
  - for archives where the image page follows from the book's address (by the tree's list of archives: SOA Praha,
    SOA Třeboň, Landesarchiv Berlin), without a list and without an agent;
  - also for a source without an address of its own, only with a book: it gets the address of the image page.
- **Left as it is, with the reason:** a source a person wrote; a source without an image number; a book without
  a known image page (then the list of images helps); known pages that are not one address; an image outside them.
  `strom fixes undo image-pages` puts back the book's address (or takes the address off again) where the page is
  still as the fix wrote it.
- **The book's list of images from the browser:** an archive that lists a book's images only in the browser
  (Moravský zemský archiv, Acta Publica) gives the list once from the book's page. `strom recordset pages B…` gives
  the agent the book's page, strom's script for its tab and the line with which it writes the answer (`--names`).
  On the book strom keeps runs of images; the address of each image is the book's own address and the image page
  pattern from the list of archives, never an address given. A gap in the runs or another registered page: nothing
  is written. When the number of images differs from what strom had, it says so, and the list stays. A list already
  written stays.
- **The list of images from a connector:** a book whose images came through a connector that can say where each
  image is (directly through strom, without a portal that a person's browser must open) gets the list from the
  connector, without an agent and without a browser:
  - one run of the connector, at most 10 requests per book, at the archive's pace, nothing is downloaded; the
    archive's terms, sign-in and a person's permission hold as with `strom fetch` ([R9.2](R9-archives.md#R9.2)). The
    connector finds out the number of images only for a book that does not know it;
  - the list is written only after a check: each image has one page of its own, http(s), at the address of the
    book's archive and on its path, none shared, the known pages agree and the count equals the book's number of
    images. Otherwise nothing is written;
  - `strom recordset pages --connector` takes one by one all books that wait for a list and have such a connector;
    `strom recordset pages B…` takes the connector's way by itself for such a book;
  - with a list from the connector (it knows all the images) `strom fixes image-pages` also replaces the book's own
    link to an image the list does not know: the archive's viewer would show the book's first image on it;
  - the connector's interface does not change; the list carries the connector's name and an older strom leaves it
    alone.
- **A download address is not an image page:** the tree's list of archives knows the addresses from which an archive
  only downloads an image's file. A source whose address is only such leads to the book, and the fix gives it the
  image page. The file for the Strom app and the bridge give, for a source and an image with a download address,
  the image page when it is known, even before the fix.
- **Without a book:** `strom recordset pages` says which books need a list, how many sources it helps, which books
  cannot have a list (and why) and what writing it costs (one page of each book, an agent session); `--tasks` makes
  tasks for the agent of them (at most 10 books per task; a book an open task already names, not again) and says the
  line that runs them.
- **Check:** `strom check` warns at the sources the fix can handle; the others are only a lead, without a task.
- **Controls:** terminal: `strom recordset pages`, `strom recordset pages --connector`, `strom recordset pages
  --tasks`, `strom recordset pages B… [--names "…"] [--dry-run]`, `strom fixes show image-pages`, `strom fixes run
  image-pages`, `strom fixes undo image-pages`.
- **Since:** research 1.45.0

<!-- zdroj: research:358c82ae src/core/imagepages.ts (pageOfImage: vlastní stránka, mezi známými, tvar archivu imageFileTimes; ponechané: člověk, bez čísla, bez stránky, ne jedna adresa, mimo), src/commands/fixes.ts image-pages (zdarma, i v archivu, undo), src/core/check.ts image-pages (varování / vodítko) · aa7bd255, 1aab316b src/commands/imagelist.ts recordset pages (B…, --names, --tasks BOOKS_PER_TASK 10, bez knihy přehled a cena; odmítnutí: mezera, jiná stránka; jiný počet řečen), RecordSet.imagePages · 41b7fe05 assets/archives.json imageAt (SOA Praha, Třeboň, Landesarchiv Berlin), imagePaths MZA /actapublica/ · 381b02ec (prameny bez vlastní adresy, snímek z umístění, ne strana; source add|edit bez --url; GEDCOM a most scanPages) · 0a797a3e src/commands/imagelist.ts connectorOf, fromConnector, everyConnector (--connector, --tasks a --connector ne spolu), src/commands/connectors.ts LOCATE_LIST_REQUESTS 10, locateBook, locatesDirectly, src/core/imagelist.ts (kontrola: http(s), původ a cesta knihy, žádná sdílená, známé souhlasí, počet = images; ImagePages.connector), src/core/imagepages.ts downloadAddress, linksBook (list od konektoru nahradí vlastní odkaz knihy), assets/archives.json downloadPaths · test recordset-pages-connector.test.ts, image-list.test.ts · strom help recordset pages, strom help fixes · CHANGELOG.cs.md 1.45.0 „Prameny u svého snímku“ · dirigent:prace/1221-research-aron-stranky -->

<a id="R3.5"></a>
## R3.5 A blind second reading

A conclusion that rests on one hard-to-read cell (a house number, an age, a given or maiden name) needs a second,
independent reading. A fact goes above Probable only when two independent readings agree.

- **Method only:** the second reader does not know the expected value, the name, the place, or why it matters. One
  cell, one reader. First `strom readings B… --image N`: two readings may already exist. The readings differ: the agent
  looks again; a real difference is a conflict with both readings (see [R5](R5-conflicts.md)), not a choice.
- **Enforced by the code:** `strom read --blind` tells the reader it reads blind (transcribe exactly, add nothing).
  It gives a double page as two sharper halves; the reader's report has “Blind: yes” in its header. The code does
  **not check** that a Proven fact has a blind reading ([R3.2](#R3.2)).
- **When the method wants it:** before Proven for a fact on one hard cell; in a verification task from a person review
  (Probable facts that cite a source with an image: agreement → Proven, difference → conflict); for a user's
  transcription ([R3.5.1](#R3.5.1)); for facts only another model read ([R3.5.3](#R3.5.3)).
- **The review's verification only once (enforced by the code):** the review does not propose for verification a fact
  already verified against its originals (the blind reading agreed, or the fact stayed with a reason,
  [S7.7](S7-reliability-and-verification.md#S7.7)), nor a fact a person confirmed. Again only when the fact cites a
  new original. A verification task and a task of a second reading ([R3.5.3](#R3.5.3)) keep their facts:
  `strom task edit T… --where` does not replace them with a book and refuses it (adding a book to the facts works);
  the session has the books of their records in its brief (`strom brief`). The facts that the text of a review task
  names count as taken, even where an older task was given a book in their place.
- **Controls:** terminal: `strom read M… --blind --crop x,y,w,h --question "…"`; a person review: menu **Review one
  person: check and complete what is known of them**, `strom review`.
- **Since:** research 1.0.0; the verification task from a person review 1.1.0; 1.44.0: the review's verification only
  once, the task keeps its facts

<!-- zdroj: research:assets/method/verify.md:3-18 · recording.md:62-65 · src/commands/read.ts:192, :206, :334, :506 · src/core/reader.ts:194 readerPrompt · src/core/review.ts:205 singleReadings, :269 · src/core/phrases.ts review.verify.* · cs.json ui.menu.review · research:d5af181b src/core/review.ts verifiedAlready (verified.cites ⊇ originály), singleReadings (ne confirmed), factsTaken (where + E… z textu) · src/commands/tasks.ts task edit --where (isCheckedId: ztracené údaje → odmítnutí, rada strom brief) · src/core/frontier.ts taskRecordsets/factRecordsets · CHANGELOG.cs.md 1.44.0 -->

<a id="R3.5.1"></a>
### R3.5.1 Transcriptions and readings from the app

A transcription a user writes in the app is never taken as Proven by the research, and the research does not
overwrite it. How the research counts it is set by the tree setting in the app.

- **My source transcriptions → Lead** (default): a new fact from the transcription is a Lead. The research proposes
  a verification task.
- **My source transcriptions → Evidence**, or **Transcription verified** ticked at the source: the transcription counts
  as a first reading. The facts on it are Probable, not Proven. The choice applies to sources new or changed from the
  next send.
- A document read by the research's readers: one reader → Possible; two blind readers agreeing → Probable;
  a transcription edited in the app, differing readings, an uncertain reader, or a fact the reading does not state →
  Lead.
- **Enforced by the code:** these degrees. Nothing from the app ever becomes Proven.
- **Method only:** in a verification task the agent finds the record, registers the image and reads it blind itself.
  Agreement → a note at the source; difference → a conflict with both readings.
- **Since:** research 1.12.0, app 3.9.0; a document read by the research's readers 1.18.0

<!-- zdroj: research:assets/method/verify.md:19-24 · src/core/sync.ts:220, :824, :3367 readsFor, :3870 reading, :3992 · src/core/readsync.ts:190 readingGrade · cs.json sync.verify.*, read.note.* · app:strings.ts treeSettings.transcripts/guide/evidence/evidenceDesc/notRetroactive, sources.verified -->

<a id="R3.5.2"></a>
### R3.5.2 When the user has read a source

For each source the research keeps who read it: the research (a session's model, the readers of a document), the
user, or both. The user is a reader only from a real reading. A source the user has read is not offered by the
research for reading again.

- **Enforced by the code:** the user's reading is only:
  - a transcription the user wrote in the app or ticked **Transcription verified** at ([R3.5.1](#R3.5.1));
  - a reading of a document the user sent into the tree in the app ([R8.8](R8-reading-scans.md#R8.8));
  - a research transcription the user confirmed in the app (**Confirm transcription**,
    [A3.1.3](A3-evidence-in-the-app.md#A3.1.3));
  - a transcription a person typed by hand in their own terminal.
- **Limits:**
  - an import, the conversion of an old research, a batch, a script or an agent strom does not recognise never make
    the user a reader, even when they write in the user's name. GEDCOM from another program (`strom import`) gives
    the facts as Lead;
  - the research's own file for the Strom app (`strom export gedcom --for strom`) read back (`strom intake`,
    `strom sync`) leaves the facts' degrees and the sources' readers as they are. An old file from before the fix
    ([R3.2.2](#R3.2.2)) does not bring back Proven without the original record; Proven on the original stays;
  - a confirmation holds for the wording of the transcription the user saw. When the research changes the
    transcription afterwards, the confirmation no longer counts (it stays in the history) and the new wording can be
    confirmed;
  - a confirmation by itself changes the degree of no fact. If the source is an original record with primary
    information, a fact on it can be Proven ([R3.2](#R3.2)); otherwise at most Probable;
  - confirming and taking it back is possible only from the app, by a person; an agent may not. Confirming is not
    possible in a Strom archive, for a merged or retracted source, without a transcription, or for a transcription
    the research did not read or the user has already read.
- **Fix of older researches:** up to research 1.28.0 every write in the user's name counted as the user's reading.
  Once, at the first start of the new version after the backup: a source only a bulk run wrote (an import,
  a conversion, a batch) loses the user's reading; a source a person wrote by hand keeps it. It costs nothing;
  `strom fixes undo readers` gives the reading back.
- **Controls:** app: **Confirm transcription** / **Undo confirmation** under the source's transcription
  ([A3.1.3](A3-evidence-in-the-app.md#A3.1.3)); terminal: `strom fixes show readers`, `strom fixes undo readers`.
- **Since:** research 1.29.0, app 3.25.0

<!-- zdroj: research:v1.35.0 src/core/readers.ts (komentář: čtení uživatele jen app.read, Source.reading, POST /sources/confirm, read.user z terminálu; userReading jen pro aktuální transcriptMark) · src/core/readerfix.ts (READERS_SINCE 1.29.0, bulkWrites, how "earlier", undo) · src/commands/fixchecks.ts READERS (paid false) · src/core/confirm.ts confirmCheck (confirm.archive/none/merged/retracted/reader/changed), shrnutí „original … primary may make a fact proven; of anything else at most probable“ · src/commands/sources.ts source confirm (STROM_FOR_APP, ne agent: confirm.app) · src/core/import.ts (status lead) · CHANGELOG.cs.md 1.29.0 · app:v3.30.0 src/source-confirm.ts · CHANGELOG 3.25.0 · vlastní soubor načtený zpět: research:53dba68d test/cli/readers-proven.test.ts „K2b.5 b, c“ (intake a sync starého souboru --for strom: stupně a čtenář beze změny, staré proven bez originálu zůstane probable, proven na originálu zůstane), src/core/import.ts (vlastní záznamy výzkumu podle REFN) · dirigent:spec/022 K2b.5 b -->

<a id="R3.5.3"></a>
### R3.5.3 Facts read only by another model: a second reading

A fact whose records were read only by another model than the one the research reads scans with now can be read
again with this model. The research only offers it; tasks come only from a person review that a person runs, or an
agent at their word.

- **Which fact counts:** Proven or Probable, citing at least one source with an image, and every such source was read
  only by other models: not by the user, not by the model read with now (`model.vision`), nor by a reader of no known
  model (it is not known to have been another model). People's own facts and the facts of marriages (under the
  couple's first partner) count.
- **The hint in the overview:** the `strom` overview has the row **second reading**, with which the agent offers the
  person the review once, in one sentence: the number of facts, the models that read them, the model now, the first
  5 facts ("E0012, E0040 +3") and the exact command `strom review P… P… --reread` (at most 8 people in one review,
  the rest after it). The person decides. A Strom archive has no such row. `strom --json` has `reread` with `facts`,
  `models`, `model`, `ids` (at most 20 facts), `people` and `command`.
- **What the review proposes:** `strom review P… --reread` adds to the person review a task per person "Read again
  with …, what the facts of … rest on". The task is done when the agent has read the record of each fact blind with
  this model (`strom read M… --blind`, [R3.5](#R3.5)): agreement → a note at the fact; difference → a conflict with
  both readings ([R5](R5-conflicts.md)). A fact on one reading goes to a verification task first; once the
  verification is done or dropped, the review offers it for a second reading too. A fact verified against its
  originals in a session of the model read with now ([S7.7](S7-reliability-and-verification.md#S7.7)) is not offered
  for reading again with that model, nor are other facts on the same originals: that model has read them blind
  already.
- **When the hint goes:** the hint and the review count the same. A fact already taken up by a task of a second
  reading of the same model (in any state) is not counted. A done task counts the sources of its facts as read by
  that model, so other facts on the same sources go too. The task keeps its model; for a task from an older version
  the model is found in its text. When another model is read with later, the reading is offered again.
- **Controls:** terminal: `strom review P… --reread` (`--model <model>` instead of `model.vision`), `strom review P…
  --reread --dry-run`; the model for scans `strom config set model.vision <model>`.
- **Since:** research 1.1.0 (`strom review --reread`, the hint in the overview); 1.40.0: the hint names the facts and
  the command, counts the same as the review (marriages too) and goes once a second reading took them up; a done
  task counts the sources as read by that model; 1.44.0: a fact verified against its originals with the same model is
  not offered for reading again

<!-- zdroj: research:96392930 src/core/review.ts readByOtherModels, REREAD_SAID 20, rereadsTaken (hotový úkol → zdroje čtené modelem), restsOnOthers (proven|probable, zdroj s media, readByOthers bez neznámého modelu), proposals reread (verified: ověření CLOSED), RereadFact (manželství pod prvním partnerem) · src/commands/meta.ts REREAD_PEOPLE 8, REREAD_LISTED 5, rereadList, Orientation.reread, řádek jen mimo archiv (actsAsArchive) · src/core/model.ts Task.model · assets/lang/cs.json ui.o.reread, ui.o.reread.offer, review.reread.what, review.reread.done · `strom help review` (--reread, --model) · CHANGELOG.cs.md 1.40.0 · research:745496f0 (K065) · dirigent:prace/1202-vyzkum-k065-druhe-cteni › Výsledek · research:d5af181b src/core/review.ts rereadsTaken (verified.model týž → verified.cites čtené tím modelem), CHANGELOG.cs.md 1.44.0 -->

<a id="R3.6"></a>
## R3.6 A negative search

A search that finds nothing is a result. Every search is entered, even without a find, with what exactly it covered.
The costliest mistake is searching the same book twice.

- **Limits (enforced by the code):**
  - `--result found|negative|partial|inconclusive`; `found` needs `--found S…`: the source is entered first
    (`strom source add`). Without `--found` the code refuses the search and says this order with the exact next
    command (since research 1.33.0);
  - a source attached to a search by mistake is removed by `strom search edit Q… --drop-found S… --reason "…"`
    (several sources too), `--no-found` removes all of them. A `found` search left with no source must say what it is
    now (`--result negative|partial|inconclusive`), otherwise the edit is refused (since research 1.33.0);
  - the code refuses `negative` while the searched range still holds a spot a reader reported as unclear and nobody
    has looked at it since at full size, on the right side of the double page. Readings count from the task's first
    session (otherwise the last 24 hours). What remains is `--result inconclusive` with the spot in `--note`, or
    `--result partial` with the clearly read pages in `--pages`;
  - a search in an index that finds nothing (`--method index`) is listed as “negative in the index only”;
  - `strom task done` for a task of the kinds where the records are, proving a link, verification and enriching
    a person reminds when the task entered no search.
- **Method only:** a negative only after looking at the pages at full size. Missing pages of a book are not searched
  (`--pages 40-52,55-69`). After `--until-found` only the images read, as `--result partial`.
- **Controls:** terminal: `strom search add "…" --recordset B… --years … --surname … --pages … --method
  index|page-by-page|full-text|catalog|web|request|other --result negative --by main|reader|user --note "…"`
  (`--by agent` is the same as `main`); a correction `strom search edit Q… --drop-found S…|--no-found --reason "…"`.
- **Since:** research 1.0.0; the refusal over an unclear spot and “in the index only” 1.14.0; the order with the
  source, `search edit --drop-found|--no-found` and `--by agent` 1.33.0

<!-- zdroj: research:assets/method/core.md:22-25 · reading.md:22-30, :70-84 · src/commands/analysis.ts:208-268 · src/core/model.ts:484-485 · src/commands/readings.ts:347-380 openUnclear, :414 refuseNegativeOverUnclear · src/core/evidence.ts:21 searchedAs · src/commands/tasks.ts:348-351 · 1.33.0: research:7bdba196 search add (search.found.first), search edit --drop-found/--no-found (search.found.none|empty|not|which), strom help search edit · c50f80f5 --by agent (= main) · CHANGELOG.cs.md 1.33.0 -->

<a id="R3.6.1"></a>
### R3.6.1 Years covered around a date estimated from an age

A search in vain or an incomplete one should cover the years it searched and the years around a date of the task's
person estimated from an age (e.g. the birth `ABT 1761` by the age at death). When the images of the book searched
do not cover such years, the research tells the agent. It does not refuse the entry and writes nothing; a negative
result is not yet supported there.

- **Window:** the search's `--years` and, for the task's people, dates estimated from an age at events the book holds
  (birth, marriage, death): `ABT`, `EST`, `CAL` the year ± the margin, `BET a AND b` from a − margin to b + margin. A
  date as it stands in the record or an open date (`BEF`, `AFT`) gives no window. The margin is the setting
  `search.ageMargin`: default 5 years, a whole number 1–30; larger for older books, where ages were given loosely.
- **Which years the images hold:** only by searches in the same book with one range `--pages` and with `--years`,
  with the method `page-by-page` or `index`: inside the range by the image's position, between two such searches at
  most 10 images apart the years between them. A search with `--years` without `--pages` (an index, a catalogue)
  counts as searched years.
- **When it says so:**
  - `strom search add` and `strom search edit` at a search with a result other than `found` and with `--pages`: in
    each book the first window that is not covered;
  - `strom session close` (also `--done`, not when interrupted) and `strom task done`: in the books of the task's
    searches only the windows of dates estimated from an age, each book once per session.
- **Limits:**
  - when the searches contradict each other, the years of an image cannot be told or the missing years lie outside
    the book's years, the research stays silent;
  - the message names what is missing and where the book continues ("1756–1757 not searched — the book continues
    before image 66"), also images left out between two searched stretches; `--json` carries it in `coverage`;
  - it is only for the agent: it does not change the exit code and is neither in the menu nor in the app.
- **Controls:** terminal: `strom config set search.ageMargin <1–30> [--for-tree]`, the default `strom config unset
  search.ageMargin`, the value in force is shown by `strom config where`.
- **Since:** research 1.36.0

<!-- zdroj: research:src/core/coverage.ts (estimateWindow ABT/EST/CAL ± margin, BET a AND b; ANCHOR_METHODS page-by-page, index; anchorsOf: jeden rozsah --pages a --years, rozpor → undefined; yearsAt, INTERPOLATE_MAX 10; bookCoverage: --years bez --pages = prohledané roky, mimo roky knihy nic, vynechané snímky mezi úseky; coverageLine; searchCoverage: ne found, s --pages, první nepokryté okno v knize; closeCoverage: jen personWindows, jednou za sezení a knihu .strom/clock/<N…>.coverage) · src/core/config.ts AGE_MARGIN 5, AGE_MARGIN_MAX 30, search.ageMargin (tree: true, popis) · src/commands/analysis.ts search add/edit (popis, coverage v --json) · src/commands/tasks.ts:1316 task done · src/commands/session.ts:430 session close (ne interrupted) · CHANGELOG.cs.md 1.36.0 · dirigent:spec/131 K1.1–K1.4, U2 -->

<a id="R3.7"></a>
## R3.7 When the agent asks a person

The agent sets readings and degrees of certainty itself. It asks a person only where it cannot go on without them.
The question goes to **Awaiting action** (see [R6](R6-awaiting-action.md)) as an impersonal sentence.

- **Method only,** the agent asks (`strom task wait T… --on "…"`): a similar form of the surname in the right house or
  years (it asks for the page before ruling it out); a catalogue the agent cannot open (`--kind web --url`); images
  the archive does not allow to be downloaded automatically (`--images B…:40-69`); a page that blocks automation
  (`--check <url>`), only when no other way worked and the source remains necessary.
- **Enforced by the code,** a person only: the answer to a waiting task (`strom task wake T… --answer`) and to a page
  check (`--check`) is confirmed by a person in their terminal or in a window; “not a mistake” for a check's finding
  (`strom quality dismiss`).
- **Method only:** a conflict the user decided holds; the agent reopens it only for a source the decision did not
  weigh (see [R5](R5-conflicts.md)). The agent does not overwrite a user's transcription ([R3.5.1](#R3.5.1)).
- **Since:** research 1.0.0; the answer by a person only 1.14.0 at the latest; “not a mistake” 1.22.0

<!-- zdroj: research:assets/method/link.md:6-12 · locate.md:17-27 · reading.md:105-121 · waiting.md:14-17 · core.md:124-130 · recording.md:77-81 · src/commands/tasks.ts:928-946 task.check-person, task.answer · src/commands/quality.ts PERSON · src/cli/main.ts:287-290 requireHuman -->

<a id="R3.8"></a>
## R3.8 How the app shows evidence

The app uses the word “documented” in more than one sense. The degree of certainty is set by the research; the
documentation level of a person is counted by the app itself, from citations only.

| Where in the app | What it shows | Based on |
|---|---|---|
| the label at a fact, e.g. **Proven** | the degree of certainty of the fact | the research ([R3.1](#R3.1)) |
| **Tree overview → Data quality → Certainty of research facts** | births, deaths and marriages by degree | the research |
| the person page, **For researchers → Certainty of the facts** | the degree of each of the person's facts | the research |
| **Documented** / **Partly documented** / **Undocumented** | the documentation level of a person | citations ([R3.8.1](#R3.8.1)) |
| **For researchers**, “Backed by sources: N of M facts” | the person's facts with a source | citations |
| **Tree overview → Ancestors**, column **documented** | ancestors with a documented birth | with a research only Proven, otherwise citations |
| **Where evidence is missing → Births not proven in the research** | ancestors' births that are not Proven | the research |
| book, **Researcher data**: documented · conflict · not documented | the evidence state of a fact | Proven, **or** any citation |
| **My source transcriptions → Evidence** | how the research takes the user's transcriptions | first reading, Probable ([R3.5.1](#R3.5.1)) |

- **Limits:** the app only shows degrees of certainty; they cannot be changed there. A conflict at a fact in the book
  overrides both "documented" and "not documented".
- **Since:** app 3.5.0 (person level), 3.9.0 (label, My source transcriptions), 3.13.0 (Certainty of research facts),
  3.13.1 (column documented), 3.18.0 (For researchers), 3.19.0 (book)

<!-- zdroj: app:src/ui/fact-status.ts · src/tree-overview.ts:224-233 birthDocumented · src/ui/tree-overview.ts:1037, :1960, :1650-1680 · src/person-page.ts:1014-1019 · src/book-blocks.ts:468-484 evidenceMark · strings.ts treeOverview.*, personPage.research.*, book.evidence.*, book.dlg.research(Hint), treeSettings.evidence -->

<a id="R3.8.1"></a>
### R3.8.1 The documentation level of a person

- **Undocumented**: neither the person, nor their events, nor their unions cite any source.
- **Documented**: a cited birth (or baptism) and, when the person has a death (a date, a place, a death or burial
  event), also a cited death (or burial, cremation).
- **Partly documented**: everything in between, including a source attached only to the person (to the name, to
  a residence).
- The degree of certainty is not counted: a birth citing even a family tree taken over (Lead) gives **Documented**. The app says so
  at **Certainty of research facts**: “Not the same as source evidence.”
- When nobody in the tree cites a source, the card does not show the level. A placeholder person has no level.
- **Controls:** app: the mark on the card in a tree that does not know where its facts come from
  ([S7.2](S7-reliability-and-verification.md#S7.2)); the **Evidence** mode in the tree ([A3.7](A3-evidence-in-the-app.md#A3.7));
  **Tree overview → Data quality → Where evidence is missing**.
- **Since:** app 3.5.0; 3.26.0: the level is shown by one mark on the card ([S7.2](S7-reliability-and-verification.md#S7.2))

<!-- zdroj: app:src/evidence-level.ts personEvidence, treeHasAnySource · strings.ts treeHealth.evidenceMode/evFull/evPartial/evNone, cardDensity.cardShowHint, treeOverview.certaintyDesc · app:7eb903a3 src/reliability.ts cardStatus (bez původu: full ●●, partial ●○, none) · src/ui/fact-status.ts card.evTitle · strings.ts cardDensity.cardStatus (3.26.0 nahradila cardEvidence) -->

<a id="R3.9"></a>
## R3.9 A story keeps its sources

A story says which sources it rests on. A new version of a story loses nothing of the previous version without a
reason.

- **Limits:**
  - the sources of a story are the sources its facts cite, the sources of the background of the place and time, and
    the sources the text names only by an identifier;
  - a new version must keep every fact, source and reference of the previous version, or leave it out with a reason.
    Otherwise the research refuses it and lists what would be missing. What a version left out and why stays with the
    story;
  - a story told from a lead names in the text the title of the source and that nobody has read the record yet. When
    the text does not name the source, the research points it out;
  - approving a story stays with a person ([R5.5](R5-conflicts.md#R5.5)).
- **Controls:** terminal: `strom story show P…` (every fact with its sources, then the background), `strom story set
  P… --fact E… --source S… --drop "E… <why>"`. The Strom file: the story's sources as `2 SOUR` under `_STORY`.
- **Since:** research 1.26.0

<!-- zdroj: research:src/core/storykeep.ts StoryVersion, StoryDrop, StorySource, storySources · src/commands/story.ts:104 --drop, :151 told from a lead, :231 story show · assets/method/narrate.md · CHANGELOG.cs.md 1.26.0 -->

<a id="R3.9.1"></a>
### R3.9.1 What a story claims

A story is written from the facts, for the family. What has not been proven is not made up.

- **Method only:**
  - every claim rests on a recorded fact; what is inferred is marked as an inference; what is not known is said;
  - the background of the place and time (a war, an epidemic, a fire, what the village lived on) only from a source
    recorded in the research and only as background, never as the cause of what a person did, unless the record says
    so;
  - a couple's story tells their shared life: the marriage, the household, the homes, the children, being widowed.
    The life of each of them before and after it belongs to their own story and is mentioned in one sentence;
  - an old occupation and a term the reader does not understand are explained; the story is written in the language
    of the research;
  - the format of the text: only paragraphs, subheadings, bullets, bold and italics. Anything else (links, tables,
    quotations, numbered lists) the app shows as plain text, according to the method.
- **Why:**
  - nothing is made up: a story is for the family and rests on evidence. What would sound likely but is not proven
    would start to be taken as fact in the family;
  - background: it is proven for the place, not for the person; as the cause of what a person did it would be
    a guess passed off as fact. The story names the source of the background (`--source`) so that it can be checked;
  - a couple's story: the shared life is told once, with the couple, so that the same life is not told twice and the
    versions do not drift apart;
  - format: the Strom app shows only paragraphs, subheadings, bullets, bold and italics; anything else the reader would
    see as plain text with marks.
- Approval and a new version of an approved story: [R6.3.2](R6-awaiting-action.md#R6.3.2).
- **Controls:** terminal: `strom story set P… --text @notes/… --fact E… --source S… --note "co je odvozené"`
  (a couple's story on the family F…).
- **Since:** research 1.0.0; the background of the place and time 1.10.0; the format of the text 1.8.0; a couple's
  story 1.23.0

<!-- zdroj: research:assets/method/narrate.md (celé; formát od v1.8.0, pozadí od v1.10.0, pár od v1.23.0) · research:src/commands/story.ts --note -->

<a id="R3.10"></a>
## R3.10 A deleted source is retracted

A source that a person deletes is not removed by the research but retracted (reason "deleted"): it disappears from
the family tree the app gets, and `strom source restore` brings it back together with its citations.

- **What retracting does:**
  - the source's citations are taken off facts, names and families and kept in the source. The values of the facts
    stay;
  - a fact whose status the remaining citations cannot carry as certain is lowered. The source's main citation
    disappears and no other one is chosen in its place;
  - the status of a name the research gave it is lowered the same way (from research 1.40.0). A name from the
    person (from an import or their own) and a name the person confirmed stay as they are. `--dry-run` lists a
    lowered name among the less certain ones;
  - a task that works only with this source is given up; a task with other places goes on without it;
  - a conflict that rests on the source gets a review mark and its status stays. The mark is taken off by
    `strom conflict keep` (the decision stands) or by a new decision of the conflict;
  - the text of a story never changes; the source only drops out of its list of sources.
- **Restoring** (`strom source restore`): the source gets back the same ID and each citation returns to the fact it
  was at (for a person merged meanwhile, to the one it went into), if the fact still exists and the source does not
  cite it already. The main citation returns only where no other one has become the main one meanwhile; a lowered
  status of a fact or a name returns only where nobody has changed it meanwhile (a name's also only where the
  restored citations carry it); tasks only where they have not changed. The review marks disappear.
- **What the research says:**
  - `strom source show S…` at a deleted source says when the person deleted it and where (in the terminal or in the
    Strom app), how many citations are kept in it and how to bring it back;
  - `strom source list --retracted` lists only retracted sources: deleted ones (with the number of kept citations
    and a line saying how to bring the source back), merged ones and ones taken back.
- **Enforced by the code:**
  - all or nothing: a source the research does not have or that is already retracted, and nothing is written; at
    most 50 sources at once; the whole deletion is one operation of the history;
  - `--dry-run` (what the deletion would take, with counts) may be run by anyone, an agent too;
  - without `--dry-run` the person says yes in their own terminal (Enter says no), else in a window of the system;
    when there is nobody to ask, the command ends with code 4. An agent never deletes a source, not even with the
    app's confirmation; it may only propose the deletion with the counts from `--dry-run`;
  - `strom source restore` refuses a source that is not retracted (`source.notRetracted`), and a source retracted
    otherwise: merged, or taken back during a sync (`source.notRestorable`);
  - `strom conflict keep` refuses an open conflict and a conflict without a mark (`conflict.notMarked`). An agent may
    only tell the person about the mark, it never takes it off;
  - a deleted source and what refers to it no longer come back with a later file from the app or an import.
- **Limits:**
  - the backup is the research's history and the citations kept in the source; no full backup of the research is
    made before the deletion;
  - a citation that cannot be restored (the fact disappeared, or the source already cites it) is listed and the rest
    is restored.
- Deleting in the app: [A3.1.2](A3-evidence-in-the-app.md#A3.1.2), deleting while editing and the sync:
  [S2.6.1](S2-edits-from-the-app.md#S2.6.1), a family tree file together with its source:
  [R11.5.6](R11-material-from-the-user.md#R11.5.6).
- **Controls:** terminal: `strom source retract S… [--dry-run] [--reason "…"] [--sources-from <file>]`,
  `strom source restore S…`, `strom source list --retracted`, `strom conflict keep X…`; app: **Delete source…**
  through the bridge ([A3.1.2](A3-evidence-in-the-app.md#A3.1.2)).
- **Since:** research 1.36.0; the status of a name 1.40.0

<!-- zdroj: research:1f7a4acd src/core/sourceretract.ts plan (jméno: n.status, ne origin, ne confirmed; carriedStatus; lowered fact NAME; SourceDeletion.names), restoreSources (d.names: stav l.to, ne origin/confirmed, carriedStatus z citací → l.from) · CHANGELOG.cs.md 1.40.0 Drobnosti · research:e6bbfb40 src/core/sourceretract.ts (hlavička; DELETED, RETRACT_MOST 50, RETRACT_CONFIRM_MS 15 min, REVIEW_RETRACTED, ACTIVE open/doing/parked/waiting) · src/commands/sourceretract.ts source retract (description, agentMay --dry-run, source.agent, source.retract-changed, requireHumanYes), source restore (description, source.notRetracted, source.notRestorable), ui.source.restore.skipped · src/commands/analysis.ts conflict keep (conflict.notMarked, agent jen říká) · src/commands/sources.ts source list --retracted, source show RETRACTED … the person puts it back · src/core/sync.ts withholdDeleted (spec 117 J6) · assets/lang/cs.json ui.consent.retract, ui.source.retract.would · CHANGELOG.cs.md 1.36.0 · spec 117 K1.1–K1.7, J3 (záloha = historie + citace v prameni) -->

<a id="R3.11"></a>
## R3.11 Religion as a fact

A religion that a record states of a person (by a word in a column or by a mark in it) is written by the agent as the
fact **Religion** (`RELI`) with the record cited and its date. It is never inferred.

- **Enforced by the code:**
  - the agent does not write `strom event add P… RELI` without `--cite` ("a religion is written only with the record
    that says it of the person"); a person's word stays theirs;
  - one faith is one fact: another record with the same faith (also written differently, "katol." and
    "římskokatolické") only adds a citation to the fact the person already has; without a citation nothing is
    written. A changed faith, or the first one again after another, is a separate fact (a Catholic who converted and
    came back has three facts);
  - strom recognises a faith only in clear forms (Czech, German, Latin, Polish, a few in Cyrillic), word by word:
    never a word that only begins so ("Evangelista", "Israel" without a full stop), nor the faith of a parish, a church,
    a rite, a register, a school or a street ("římskokatolická farnost", "katolický křest", "Židovská ulice"). A form
    that is also a name ("Žid", "Mos.", "Kath.") counts only under a label of religion or in its column; an uncertain
    reading ("katol. (?)", "snad") is none;
  - whose faith it is, the record says: the faith of the father, the mother or a godparent is not the person's faith;
    at a marriage the groom's faith is the man's and the bride's the woman's;
  - the agent's brief, when working on a person, recalls the religion that the transcription of the person's own
    record states (birth, baptism, death, burial, marriage; primary information, the date within a year of the
    record's date), when the person has no `RELI` fact. Never from a record of a parent or a child, from a parish,
    from a book or from a column not read.
- **Method only:** religion is not inferred from the parents, the parish, the register or the rite, nor from an
  uncertainly read word; it is written as the record writes it.
- **Controls:** terminal: `strom event add P… RELI --value "<as the record writes it>" --date <the record's date>
  --cite S…`. App: the event **Religion** (a column of the table [A6.7.2](A6-views.md#A6.7.2)).
- **Since:** research 1.37.0

<!-- zdroj: research:89417a7c, 908c7212 (merge a2b9b42c) src/core/religion.ts (ReligionKey, tvary cs/de/la/pl, religionFactFor, sameReligion, religionNamed) · src/commands/people.ts:907-916 event.religion-uncited, religionAgain · src/brief/brief.ts religionLine · assets/method/recording.md:64-66 · CHANGELOG.cs.md 1.37.0 „Náboženství jako údaj“ -->
