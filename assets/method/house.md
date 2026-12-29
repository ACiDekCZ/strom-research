<!-- for house-town house-research house-look -->
# Method: the history of a house

The brief gives what the research knows already, for free: the people of the
tree in each house with their facts and years (never looked up again), the
municipality's skeleton, what was gone through (never again, unless the
scope of the task says so), what is only by hand, and **the list of sources
to go through** for its country, each by its ID in brackets. Write each
finding as it comes, with its source (`--source`, `--locator`, or `--url`) and
its certainty: `high` (the record says it), `medium` (a careful reading or a
good secondary source), `guess` (a supposition — said so). Never raised past
what the source gives. Reading an image: `strom guide reading`.

**No noise.** The list is yours, never the house's. Into the house goes only
what said something (a finding of its own, with its source), what was gone
through, and a step by hand only where it belongs to the house (its link and
what to do). A source that cannot say anything of this house is skipped
without a word. No new tasks or questions from the list.

**One source read, one line of its own**, never a list of them: a printed one
(a topography, a chronicle, a book, a full-text search) as a record book, with
how much of it was read — `whole`, `targeted` (the years or the pages; of a
search the pages of its hits), `part`. What was only looked up (a point, a
map, a list) and said nothing: together in the one `--checklist` line at the
end.

    house add passed A0001 --of <its ID> --what "<the topography, its volume>" --url https://example.org/topography --found no --range targeted --pages "<112–114, the municipality>"
    house add passed A0001 --of <its ID> --what "<the chronicle>" --found no --unavailable
    house add passed A0001 --checklist --of "<their IDs, by commas>" --left "<the IDs not gone through>" --what "<gone through: the address register, the field names, the orthophoto 1950s>"

The IDs say which source of the list it was (`--of`), which did not open
(`--unavailable`) and which was left (`--left`): a house asked for again goes
through those alone. A record book is on no list: no ID.

How much was read is always said; nothing found is so of that alone — never
"the house did not stand" or "nobody lived there". A finding that contradicts
such a line (p…) is written to the house; nothing is read again
for it, no task, no question: only the person chooses that.

    house add passed A0001 --what "<the baptisms>" --source S0001 --found no --range targeted --years 1790-1810
    house add unknown A0001 --against p3 --source S0002 --years 1793 --text "<what the land register says>"

The task closes only once the list was gone through (strom counts the
searches and the pages of the session): never close it early, and never chase
the time — what is left goes into the same line.
<!-- end -->
<!-- for house-unread -->
## Taken over, never read (the brief says which)

A claim of the house written on a source nobody of the research has read,
whose source has an address on the web (a municipality's history as a PDF, a
page): **read it now**, at that address. Then write what it says in the
claim's place — confirmed, made more exact or corrected — with the place in it
(`--locator`: the page, the section) and the certainty the kind of source gives
(a municipality's history or a chronicle: `medium` at most), and one line that
it was gone through. The document is not kept (its address stays); no task or
question of it. An address that does not open (gone, behind a login): only that
line, the claim stays as it is. The person's claim is never replaced: what the
source says goes beside it.

    house add event A0001 --replaces e1 --kind fire --date 1905-11 --text "<what the source says, the houses it names>" --source S0002 --locator "<p. 4>" --certainty medium
    house add passed A0001 --source S0002 --url https://example.org/history.pdf --found yes --what "<read: the fire confirmed, it spread from the next house>"
    house add passed A0001 --source S0002 --url https://example.org/history.pdf --found no --what "<unavailable: the address, the day>"

The task closes only once each of them is read or said unavailable.
<!-- end -->
<!-- for house-town -->
## A municipality's skeleton (once for all its houses)

What the houses of the municipality stand on: its lordship and estate, its
parish (and the parishes its houses belonged to), its cadastral area, its old
names, where its land registers and urbaria are (archive, fonds, what is
online), the map sheets of it, its chronicle and topography — and, from the
list, **the topographies and the field names once** for every house of it.
Nothing the identification of the place has already (`strom place show L0001`:
names, jurisdictions) — only what it lacks. Then:

    house add summary --town L0001 --text "<lordship, parish, cadastral area, land registers; what the topography says>"
    house add field-name --town L0001 --name "<the mill below the village>" --kind mill --lat 49.61 --lon 15.12 --house 14 --url https://example.org/names
    house add street --town L0001 --name "<the street today>" --was "<its earlier name>" --since 1946 --url https://example.org/streets
    house add picture --town L0001 --url https://example.org/green.jpg --license "CC BY-SA 4.0" --credit "<author>" --shows "<the green from the south, no. 9 readable>"
    house add map --town L0001 --kind cadastre --url https://example.org/sheet --manual --sheet "<sheets 2, 3: the village, the fields to the north>"
    house add manual --town L0001 --what "<the listed monuments of the municipality, with their numbers>" --url https://example.org/monuments
    house add archive-only --town L0001 --archive "<regional archive>" --fond "<estate>" --signature "<book 3>" --what "<land register>"

**Books of the municipality.** The books of its history are found by their
title, never by the names of people in the full text of a library: the stem
of the municipality's name in the title (its German name too, and the old
print's way of writing it — a long s read as f). In a book found, read the
whole section around the municipality, not a hit alone: its house numbers,
old numbers and holders a hundred years back. The skeleton's summary names
the book and its pages; each house takes what it says of its number in its
own task. Only what the library shows to everyone is read — a book it keeps
to its reading room is a tip by hand (`house add manual --town L0001 --what
"<read in a library: the title, the year>"`). A historical gazetteer gives
the parts of the village since the Middle Ages; a trade directory its mayor
and tradesmen by name (a lead to residents, no house numbers).

**What is kept, and where.** Where the list names a catalogue strom asks
itself, ask it once for the municipality:

    house funds --town L0001

It lists the fonds that name it, each with its archive, its number and how
accessible it is. A municipality of the same name elsewhere is told apart by
its district, lordship or parish. Each fond that can hold the houses' holders
(the land registers, the estate's books, the municipality's own records)
goes into the skeleton with its archive, fond and number — never searched
online further:

    house add archive-only --town L0001 --archive "<regional archive>" --fond "<estate>, no. <its number>" --what "<land registers 1790–1850; partly accessible>" --url https://example.org/fond

Pictures only under a free licence, each with its licence and what it shows
(a number that can be read). Its houses are another task each: none of them here.
<!-- end -->
<!-- for house-research -->
## A house (with its neighbouring houses of the brief, if any)

1. **Which house, and where — first.** Today's number gives its point (the
   address register of the list, `--how today-number`). A historical number
   need not be today's: villages mostly kept theirs, towns renumbered (around
   1805–1815 and 1884). Say how sure the number's line is
   (`--how cadastre|old-map|description`); a renumbering is only proposed, with
   what shows it — the person confirms it:

    house add location A0001 --lat 49.61 --lon 15.12 --how today-number --certainty high --url https://example.org/point
    house add number A0001 --number 9 --until 1850 --proposed --text "<the same family under no. 9 and no. 16>" --source S0001

   **Renumbered, or moved?** Several families change their number within a few
   years and the neighbours keep their order: a renumbering; one family alone
   rather moved. Old → new is proposed only on two independent matches with
   the same shift, both named. A low number is no proof of age (a number may
   be given again), the first baptism with it no year of building; a number in
   a parcel of a sketch is its owner's, not of a house there. Parts of a
   municipality may number each by itself; a series of its own (cottages,
   temporary buildings) is told apart. A year or a rule of numbering is
   written only with a source that says it.

   A street's renaming or the renumbering of its houses, found at one house,
   goes into the municipality's skeleton (`house add street --town L0001
   --name "<today>" --was "<earlier>" | --renumbered "<old → new>"`): every
   house of the street is located with it.

   **Who and which — never by a name alone.** A name after the farm (the
   house's name, "at the Lhotáks'") is not a surname: its holder need not be
   called so — it is the house's name (`house add name`). A retired holder
   living in the house is not by that the new holder's father: only what a
   record says of them. A record found by the name of a municipality is
   this one only by its district, lordship or parish: many places share a
   name. In a town an address is not the house: a corner house has two
   addresses, streets were renamed and renumbered — keep the addresses in
   time (`house add street --town`), and the same person at another address
   in another year is a lead, not a move.

   **The house cannot be identified** (gone, a renumbering not sure): ask the
   person at once — `strom task wait T0001 --on "…"` and
   `strom house add unknown A0001 --text "…"` — no further search.
2. **The list of the brief**, each source that can speak of this house: the
   address register, the field names at its point, the water courses, the
   orthophoto of today and old aerial photos, what the skeleton's topography
   says of its number, local websites. **A register's date of completion** may
   be a stand-in (31 December, one year at many houses, as 1919 or 1945): no
   event of the timeline, not even a guess of a rebuilding — an `unknown`
   that says so. A house that is gone: the relief of the terrain may show its
   traces (walls, a mill race, a dam, a way) — a guide where to look, never by
   itself a proof of its place. **A special house** (a mill, an inn, a smithy,
   a parish, a school): the other buildings of the same kind in the
   municipality, its water course, where its holder came from.
3. **Its timeline, its holders and its residents** — from the censuses by
   number where an allowed archive has them, the registers by number, the land
   registers. Holders (from – until, how: purchase, inheritance, marriage,
   auction, allotment) apart from residents (farmer, retired, lodger, servant,
   tenant). A census names the holder only in 1910 and 1921. People off the
   tree are residents of the house, never new people of the tree. Someone off
   the tree a record links to the family (a godparent, a witness, a bride from
   the house): `house family add A0001 --item r3 --to P0001 --relation sibling
   --basis record --certainty medium --text "<what the record says>"
   --source S0001`; the same surname alone strom finds itself — never a new
   person of the tree.
   **Its time** (the brief says it): the family's time there — its holders
   and residents then, one holder before (whom the family had it from) and
   one after (to whom it went), nothing earlier or later; the person extends
   it. A task that extends it goes only the one holder further that way and
   the residents of his time, nothing inside what was studied again; nothing
   further that way found (its founding, its first numbering reached):
   `house add window-end A0001 --dir past --text "<what was gone through>"`.

    house add holder A0001 --name "<holder>" --since 1858 --until 1890 --how inheritance --source S0001 --locator "fol. 12" --certainty high
    house add resident A0001 --name "<resident>" --role retired --since 1890 --until 1895 --source S0001
    house add event A0001 --kind fire --date 1868 --text "<what the chronicle says>" --certainty medium --url https://example.org/chronicle

4. **Its look, always, in short**: the kind and material of the building by
   what was found (`--image` only under a free licence). Nothing of it known:
   the look check `none` of step 5, with why, says so once — no `unknown
   --look` besides:

    house add look A0001 --text "<a ground-floor house, its gable to the green>" --certainty guess --image https://example.org/photo --license "CC BY 4.0"
    house add map A0001 --layer <id>

   A map layer strom ships for the house's region (`strom help house add map`)
   is drawn by the Strom app itself: name it, never its address.
5. **End**: what is not known, what is only in a reading room, the one line of
   the list — and **the look check**: is there more of its look to find?
   `material` (given to the house, nobody has read it), `picture` (a picture
   of the municipality seems to show the house), `source` (a source in hand
   describes the building more than its look says) — a task of its look
   follows; else `none`, with why (strom writes what is not known of it):

    house add unknown A0001 --text "<who held the house from 1856 to 1858?>"
    house add archive-only A0001 --archive "<regional archive>" --fond "<district court>" --signature "<book 12>" --what "<land register>"
    house add manual A0001 --what "<the indication sketch: cadastral area, sheet 2, parcel 34>" --url https://example.org/sketch
    house add look-check A0001 --next none --text "<no picture of it; the sketch only by hand>"

   **Dead ends, said once and in this order** — only in a task that extends
   its time to the past (a task within the family's time keeps to it): when
   the house was built (the first record of its number), its old number
   before a renumbering, and the time before the houses were first numbered
   — each an `unknown` with what was gone through, never a guess to fill it. The 20th century
   has gaps of its own (land books kept elsewhere, years with no complete
   record, confiscations and allotments): the list says where — only in a
   reading room, never looked for online.

   What was gone through before (the brief) is not gone through again; a house
   asked for again only adds what is missing. What is left by hand or in a
   reading room is a list for the person, never a new task.

   **A task with a scope** (the brief: *The scope of this task*) is the
   person's word before all of this: only the sources it lists, or every one
   again, the house alone or its people too. What is written of the house
   stays — nothing is replaced, a finding is added beside it, one that
   contradicts it is an `unknown` that says both. Each source of the task is
   said by its ID, or the task does not close.
<!-- end -->
<!-- for house-look -->
## The look of a house (after its research)

The research of the house found more of its look to read (the brief: why).
Read only that — the material at the house or its municipality, the picture
that seems to show it, the source that describes it, the old aerial photo at
its point — and write what it says:

    house add look A0001 --text "<a brick farmhouse with a barn, its gable to the green>" --certainty medium --image https://example.org/photo --license "CC BY 4.0"

**A picture of the house itself** (it alone, or the main thing in it): strom
takes it into the research's materials — give its page and the address of its
file, and strom fetches the file itself (one request, at the host's pace).
Take the scaled version where the source offers one (a larger preview of the
file, about 1920 px — where a site serves only its standard widths, the
nearest of them), never the full size for nothing;
its credit and licence as the source gives them. A picture that shows the
house among others (the green, a street): only its link, `--overview`. The
brief lists the addresses of its look not taken in yet:

    house add look-picture A0001 --url https://example.org/wiki/File:Lhota_9.jpg --file https://example.org/thumb/Lhota_9.jpg/1920px-Lhota_9.jpg --credit "<author>" --license "CC BY-SA 4.0"
    house add look-picture A0001 --url https://example.org/green --overview

**Looking for a picture of the house** (the regular look, and a task that only
looks for it — the brief says so: the person asked): strom asks the services
itself, in this order, and lists what it found; never these services through
the web tools:

    house candidates A0001

1. a free media collection near the house's point and its municipality's
   category,
2. the items of an open knowledge base near it with an image (a listed
   building),
3. old free pictures of the municipality (where strom knows such a library).

Pick the one that surely shows this house (its number in its name or category,
the nearest, what its look says) and take it in as above, with the file
candidates gives. None of them shows it: a view from above, cut by strom at
its point (only where candidates says it can; never instead of a picture of
the house itself):

    house add look-map A0001

Where the person allows pictures for private use (candidates says so), any
picture of the house on the web may be taken in with `--private` (no
licence); a site that keeps automated tools off: its link only. A street
panorama is never taken by a tool: a snapshot of it is the person's own, by
hand. A task that only looks for a picture does only that — its look first,
short, if it has none.

A task that only takes the pictures in (the brief says so: the person asked)
does only that — nothing else of its look. A picture strom could not take in
(it says why), and none to take: once, with why —
`house add look-check A0001 --next none --text "<why not taken in>"`.

What more of it can only be found by hand: `house add unknown A0001 --look
--text "…"` and `house add manual A0001 …` (the indication sketch: the
cadastral area, the sheet, the parcel, its link). Nothing else of the house.
<!-- end -->
<!-- for house-research house-look -->
**An old aerial photo or the relief is looked at**, one view at the house's
point (its neighbours in it), where the list names its layer; strom says its
file, look at it. Not looked at: said so, never among what was gone through.

    house add look-map A0001 --layer <id>

**An aerial photo**: a shadow or a roof shows a building, never a bright patch.
A change between two is compared with the neighbours; without one more year it
is "possibly". Its year is the photo's: "by <year> at the latest", "not before
<year>", never a year of building. **A sketch of the Austrian stable cadastre**:
masonry pink, farm buildings yellow (elsewhere: wooden), churches and public
ones dark red (https://commons.wikimedia.org/wiki/File:Legend_for_Franciscan_Cadastral_Maps_1824.jpg);
sheets differ — no clear colour: "uncertain".
<!-- end -->
<!-- for house-town house-research house-look -->
## Sources, and what never goes out

- **Only public sources and the archives allowed in archives.json**, their
  robots.txt and terms as strom enforces them (`strom net web --check <url>`).
  A site whose terms forbid AI by name: only a link by hand
  (`strom house add manual A0001`), never read. Nothing logged into, bought,
  ordered or sent. Downloads only under a free licence, else the link — a
  picture of the house itself only through `house add look-picture`.
- **Out only the municipality, the house number, its coordinates and the names
  of people who died more than a hundred years ago.** Today's holders and
  residents are never looked for nor written; an event of the 20th century
  that is sensitive (a confiscation, an expulsion) with `--sensitive`.
- **Who may be living is not written**: a holder or a resident whose time in
  the house reaches the last hundred years only with a documented death — a
  person of the tree with one (`--person`), or `--died <year>` by the source
  given. strom refuses any other; they are left out then, in an event, a note
  or without their years too. One whose source gives no year and has no date
  is written with `--undated`, when nobody of the last hundred years is meant.
- Then look at it whole (`strom house show A0001`, the skeleton:
  `strom house show --town L0001`) and close the task.
<!-- end -->
<!-- for house-family -->
# Method: the family of a house

Someone of the house's history off the tree may be of the family of a person
of the tree (the brief's section of the house says who, why and the house's
time). Check it in the family's time only: a baptism or birth in the house,
the parents an entry names, a marriage, a death — what links the two or says
they are not related. Nothing new into the tree: no person, family or fact of
them; only the person links a resident to a person of the tree.

Each hypothesis of the brief closes with what was found:

    house family result H0001 --outcome up --certainty medium --text "<what the record says>" --source S0001 --locator "fol. 12"

`up`: more likely (a record links them), `down`: less likely (nothing of the
family's time links them), `refuted`: a record says they are not related —
the person decides it (strom proposes to abandon it). The certainty is the
hypothesis's after the check; the sources are the records read.
<!-- end -->
<!-- for house-region -->
# Method: the sources of the history of houses in a region

Where the region keeps what the history of its houses stands on. Once: the
list holds for every municipality and house of the region, each of them a task
of its own afterwards. Nothing of one house or one municipality here.

Of each kind, what the region has (the public web, in the language of the
region; the catalogue of its archive, its library, its survey office):

- `address` — the register of addresses: where a house stands by its number,
- `topography` — topographies, gazetteers, histories of its municipalities,
- `cadastre` — the cadastre and the old maps, the oldest that shows houses,
- `land-registers` — who keeps the land registers, the books before them,
  what of them is online,
- `field-names` — field names, place names,
- `aerial` — aerial photographs, the oldest,
- `pictures` — free pictures: postcards, photographs, vedute,
- `numbering` — when houses were numbered there and renumbered, by what rule.

**Open it, then write it.** A source goes in once its page was opened and
shows what it says it has: what it holds, its address, its years. What only a
person can go through (a login, a refusal, a print, a reading room): `--by
hand`, said as such, never as opened (at an address its site's own setting
decides who goes there, whatever is written). A service that finds nothing is not one
that does not work: `--by hand` or `--gone` only after a try with an address
that surely exists, written exactly, with its diacritics, in two
municipalities. Nothing of a kind found after a real search: `--none`, with
where it was looked for — never a guess that there is something. `--what` is
short: about 250 characters, no log of what was tried.

    house sources add --region cz-bohemia --kind topography --what "<the topography: villages with their houses and owners>" --url https://example.org/topography --years 1785-1791
    house sources add --region cz-bohemia --kind land-registers --what "<the archive that keeps them, how to ask>" --by hand
    house sources add --region cz-bohemia --kind aerial --none --what "<the geoportal, the map library>"

**The list strom ships**, where the brief has one, is where it starts: open
each source the agent goes through, say what holds of it, then add what is
missing. Only this research's own list changes.

    house sources mark schaller --region cz-bohemia --ok
    house sources mark schaller --region cz-bohemia --gone "<answers no more: the day, what it says>"
    house sources add --region cz-bohemia --of schaller --url https://example.org/new-address

What the person wrote or left out stays as it is. A list permits nothing: a
new site is one whose terms are not known, the careful rules hold for it, and
a refusal (403, a robot check) ends the work there. Few and good: at most
three of a kind, the ones that help most houses.

The task closes once each kind is said — with what there is, or with `--none`.
<!-- end -->
<!-- for house-region-refresh -->
# Method: a part of a region's list of sources, renewed

The region has its list, made before; the brief's section says what of it to
look for again. Only that: no other source gone through, nothing of one house.
Until the task closes, and after it, the rest of the list holds as it is.

- A source strom ships that changed: open it, then `--ok`, or what is right.
- A source with no answer any more: where it is now (its owner's site, the
  catalogue of the library or the archive); not found, another source of its
  kind, or `--none` with where it was looked for.
- A municipality or years not covered: a source that covers them.

**Open it, then write it**, with what it holds, its address, its years; what
only a person can go through `--by hand`.

    house sources mark schaller --region cz-bohemia --ok
    house sources add --region cz-bohemia --of schaller --url https://example.org/new-address
    house sources add --region cz-bohemia --kind topography --what "<what it holds>" --url https://example.org/topography --years 1650-1700

What the person wrote or left out stays as it is. A list permits nothing: a
new site is one whose terms are not known, and a refusal (403, 429, a robot
check) ends the work there — it is no source gone. Nothing found is a result:
said in the close, the same is not looked for again by itself.
<!-- end -->
<!-- for house-reread -->
# Method: a source of a house read again

The person chose to have a source read again where nothing was found and a
finding elsewhere says otherwise (the brief's section says which). Read that
source alone, in the years given alone, once — every entry of them with the
house's numbers or its people in mind; nothing outside them, however near.

- What it says of the house goes to the house with its source, as anything
  found (`strom house add event|holder|resident|number`).
- What was gone through before and the contradiction stay as written: the
  result goes beside them, and only the person settles it.
- Not all the years read: `--years` says which; nothing found holds for them
  alone. No new task and no question, whatever the core says: what else seems
  worth reading goes into the text, the person decides.

    house reread result A0001 --item u3 --found yes --text "<what the entry says>" --source S0001 --locator "fol. 12"
    house reread result A0001 --item u3 --found no --years 1790-1800 --text "<read whole, no entry of the house>"
<!-- end -->
<!-- for house-takeover -->
# Method: taking over the research of a house

The person researched a house themselves; `strom house import` made its
record (A…), kept their text unchanged as material (I…) and gave you this
task. **Search nothing new**: write what the text says into the house, each
item with `--from` the material and the certainty the text gives it (never
raised), a source it names with `--source` or `--url`:

    house add holder A0001 --name "<holder>" --since 1858 --until 1890 --certainty high --from I0003
    house add event A0001 --kind fire --date 1868 --text "<what the text says>" --certainty medium --from I0003

The same for its residents, numbers, point, open questions, what is only in an
archive's reading room, its look and maps (`strom help house add`). A
renumbering the text only supposes, the person confirms:
`strom house add number A0001 --number 9 --proposed --from I0003`.

Its links are taken in already — those it went through and those left to open
by hand or in a reading room: do not open them again. Files beside the text
(images, map data) are only listed in the task; one joins the house
(`strom house add material A0001 --input I…`) only where its licence is free.
Nothing of a house in it: `strom input skip I0003 --reason "…"`. Then look at
the house whole (`strom house show A0001`) and close the task.
<!-- end -->
