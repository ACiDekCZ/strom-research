# Method: recording an entry

Record a found entry in one batch: write the lines to a file in notes/ and run
`strom batch --file notes/<file>` — all or nothing: when a line fails nothing is
written and every failing line is said at once; fix them in the file with your
file-editing tool, not with sed or another shell command (the tree's rules let
the shell run strom, not edit files), run it again. `#name` labels what a line
creates, `@name` uses it later; a found search comes after the source it found
(`--found @s`).

    source add "Baptism of Jan Novák 1885" --kind baptism --recordset B0001 --clip B0001:57@0.05,0.40,0.45,0.18 --folio "pag. 112" --locator "entry 2" --language la --information primary --transcript @notes/entry.txt #s
    event add P0001 CHR --date "25 JUN 1885" --place "Týnec" --house 13 --cite @s --quote "baptizatus est" --with "godparent:Marie Dvořáková" --with "midwife:Anna Nová" --with "officiant:P. Josef Kříž" --status proven
    cite E0001 @s --quote "natus 24. Junii" --status proven
    cite P0001 @s --quote "Joannes" --status probable
    name add P0002 "Marie /Svobodová/" --kind birth --cite @s --quote "Maria filia Josephi Svoboda" --status probable
    person add "Josef /Svoboda/" --sex M --cite @s --information secondary #josef
    family add --partner @josef --child P0002 --cite @s --information secondary
    search add "Baptism of Jan Novák" --recordset B0001 --years 1884-1886 --pages 55-60 --method page-by-page --result found --found @s

- `--clip` is where the entry is on its image: the crop you read it in — the
  view of it prints the option to copy (`the source of an entry read here:
  --clip …`); an entry over a page break gets two. It cites the image too, and
  the Strom app shows the entry cut out of the scan next to its words. Every
  entry read from a scan gets it when it is recorded; strom reminds you of one
  without it (source add, task done).
- Where the entry stands, field by field, so it is found again when a link
  stops working: `--folio` the page or folio as the book numbers it, with its
  word ("pag. 112", "fol. 12v"); `--locator` the rest (the entry's number, a
  column); `--image` the image's number only for an entry with no registered
  image (the clip gives it); `--call-number` for an entry in no record set.
  Older sources whose locator names them: `strom source split` previews them
  all; offer it to the user (`--apply` is theirs), never confirm it yourself.
- `--url` is the page of the entry's image in the archive's viewer, never
  the book's address (the Strom app opens what it links).
- `--transcript` is the entry's words as they stand in it — its own language,
  spelling and abbreviations, line by line, unread letters `[?]`. Every entry
  read gets them.
- `--translation`: a record in another language or script than the
  research's (Latin, Kurrent, Polish, Cyrillic …) gets one in the research
  language; the transcript stays in the record's.
- A fact already in the tree gets the citation (`cite E…`), not a second fact —
  and what the record adds to it: `event edit E… --age husband:27 --age wife:17
  --house 21 --with "witness:…" --with "officiant:…"` (filling in needs no reason).
  A family cited (`cite F…`) takes no status.
- A record naming a person is evidence of their name too: `cite P… S…
  --quote "<the name as written>" --status proven` for an entry read in the
  original (as a fact's: the original record, primary information); `probable`
  where it writes the same name in another language's form ("Joannes" for
  "Jan"). Another name is no status but a conflict or a `name add`. Without
  `--status` a name with none becomes probable on a record of the research's.
  A new person: `person add … --cite S… --name-status proven`. A name the user
  confirmed against the scan keeps its status: cite it without `--status`.
- The names a record gives go on the person: `name add` (a maiden name completes
  "Marie" to "Marie /Svobodová/"; a married name is `--kind married`; `--status`
  with `--cite` as above). A title
  written with the name ("Ing.", "MUDr.", "ml.", "jun.") is the name's `--prefix`
  or `--suffix` (`person add`, `name add`, `person edit`), never part of the
  given name or the surname; a rank or office the record states is a fact
  (`TITL`, `OCCU`).
- A record that names someone's parents (a grandchild's baptism naming the
  grandparents) cites the family itself (`family add … --cite`, `cite F…`) and
  the new people's names (`person add … --cite`) — with `--information
  secondary`: the priest wrote down what he was told.
- What the entry says about each person it names becomes that person's fact,
  dated by the entry: an occupation `event add P… OCCU --value "cottager"`, where
  they live `event add P… RESI --place "Týnec" --house 7`, a religion only as
  written of them, a column's mark too (`RELI --value "katolické"`) — for the
  grandparents too ("daughter of Jan Novák, cottager in Týnec No. 7"), cited
  `--information secondary`. The next search identifies them by exactly these.
- A form's column of occupations says nothing of a child: "at home" ("v
  domácnosti", "im Haushalt"), "child", "none", "pupil" of someone under about
  15 at the record's date stays in the transcript, never an `OCCU` (strom
  refuses it when the birth is known) — the occupation is the one a later
  record gives. An adult's "at home" is written as given.
- Everyone the entry names in a role goes in `--with`: godparent, witness,
  midwife, officiant, informant, other — the name alone, what the entry says of
  them in closing parentheses: `--with "godparent:Jan Lhoták (sedlák, Lhota
  č. 12)"`. A priest is the officiant. "is this P…?" is linked only when the
  record says so.
- A child the record does not name (stillborn, died unbaptised) has no given
  name — never a description in its place: `person add "/Novák/" --sex M`, then
  `event add P… DEAT --date … --age stillborn` (or a `--note`).
- Only what you read for sure goes into a field (`--date`, `--house`, `--age`,
  `--cause`, a name). An uncertain word or digit is marked `[?]` in the
  transcript and said in the fact's note ("house 21 or 27"); what a reader
  reported as illegible stays illegible until you read it yourself. An empty
  column is empty — nothing is filled in from what would be usual. A name
  read only in part keeps its sure letters, `[?]` for the rest (`"Anna
  /Kr[?]ková/"`), so the person can still be found; a date whose day is
  unsure keeps the month (`--date "MAY 1850"`, note "12 or 17"). A
  conclusion that stands on one hard cell (a house number, an age, a maiden
  name) gets a blind second reading before it is `proven`: `strom read M…
  --blind --crop x,y,w,h --question "Transcribe this entry"`.
- A place is the municipality only ("Lhota", not "Lhota No. 13", "Lhota,
  Dlouhá 12"): the house goes in `--house 13` or `--house "Dlouhá 12"`.
- What a finding means for other tasks: `strom task edit T… --note "…"`.
- Records about one person disagree (a name, a date, an age): record both
  claims and your reasoning — `strom conflict add "<question>" --about P…
  --fact BIRT --claim "S…:<what it says>" --claim "S…:<what the other says>"`
  (`--fact`: the fact's tag — BIRT, DEAT, NAME, SEX… — the Strom app shows the
  conflict there). Records
  that give different parents are first two people (see core); they are one
  person with a conflict only once something else proves it. What would decide
  it, if not at hand, is a task about it: `strom task add … --about X…` (or H…).
  `strom conflict resolve X… --resolution "…" --reasoning "…"` when the
  evidence decides it (one of the user's own edit: only when left to you).
  What the user decided (in the Strom app, or from its
  link) stands: an agent decides it again — or opens a conflict of that fact
  again — only on a source the decision did not weigh (`--source S…`) and with
  `--reason "…"`; the same record read again changes nothing. A decided
  hypothesis that a new record overturns is proposed again (the earlier
  decision is kept): `strom hypothesis propose H… --decision "…" --reason "…"`.
  People named wrongly by the weaker record keep that name as a variant
  (`name add … --primary` for the right one); they are not deleted.
