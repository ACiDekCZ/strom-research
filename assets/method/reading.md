# Method: reading scans

**Old handwriting is read by your strongest model** — you, or a subagent or
reader on that same model; never a faster, cheaper or "quick" pass. A misread
name sends the research to the wrong village. **A name or place the next
search depends on** (a surname, a birthplace, a parish) is read again on a
crop at full resolution before it is recorded; what stays unsure is recorded
as unsure and said so. "Illegible" beats a guess.
<!-- for link verify enrich -->
**A place read uncertainly is a lead, not a place** (readers differ, a `[?]`,
nothing else confirms it): no parish, book or task follows from it until it
is settled — your own look at the crop, the book's index, a gazetteer or
cadastre (a village's parish from them, never from today's municipality).
Still unsure: `strom hypothesis add` with the readings as variants, and a
task that tests it (`--about H…`), never one naming the place as settled.
<!-- end -->

Look at as few pixels as the question needs and write down what you saw at
once: after about 30 views write down what you found before you open more, and
never open again a view cleared from your context — your notes hold it.

- **Look only through views**: `strom media view B0001:57` (record set and
  image number) makes a file in `.strom/views/` — open that file (gone after
  hours unused: the same command makes it again). Whole images
  (and `--grid`) come reduced: for finding the entry, never for reading it.
  **Transcribe only from a crop** at full resolution (`--crop`, or `--half`
  where the entry fills the page). A whole view unclear, or the entry not where
  expected: `--half both` before calling it not found — a negative search only
  after the pages were seen at full resolution, and every place a reader
  found unclear looked at closer (else `--result inconclusive`, the place in
  `--note`).
- **The views of a scan, or of a batch, in one call**, then open all the files
  it lists together — not one call and one look per view:
  `strom media view B0001:57-60 --half both` (the two pages of each double
  page, where they are sharper than one view of it), `--crop … --crop …`
  (several entries of one image), `--split 2x2` (a page in overlapping parts),
  `strom media view B0001 --page 112 113`. Each file comes with its image, page
  and `--clip`. At most 12 images and 24 views in one call: with 4 views an
  image (halves and crops), 6 images a call.
- **Find, then crop.** `--grid` overlays tenths with labels; read off where the
  entry is and ask for exactly that part: `--crop 0.05,0.40,0.45,0.18` (x, y,
  width, height as fractions) or `--half left|right` for one page of a spread.
  A crop comes at full resolution (small ones enlarged). `--contrast` for faded
  ink, `--rotate 90` for sideways pages.
<!-- for link verify enrich part -->
- **Too small to read?** A crop said enlarged: the scan has no more detail.
  A connector that fetches a part sharper says so in that line: `strom fetch
  <connector> --recordset B0001 --images 57 --crop …`; the same crop viewed
  again comes from it. Whole images first, a part only where entries need
  it: an archive's hourly cap stops the rest.
<!-- end -->
- **Browsing a book or a range is a reader's job**: `strom read B0001
  --images 40-69 --question "…"` (small script: `--half both`) — readers in
  batches of ten, each with the full question, their reports in
  notes/readings/. For every agent, also one with subagents of its own: a
  third of their cost, every reading kept. It ends with what they found, compact: the found and
  unclear entries whole, what was illegible where nothing was found (a
  possible match often hides there — look at it), the gaps in the book.
  Later: `strom readings` (`--match <surname>`, `--list`; one image's block:
  `strom readings B0001 --image 57`) — never the reports whole. Images read
  before are said first: another question or a blind check is fine, the same
  one is not. Run it in the foreground and let it finish (often ten minutes or
  more): what is left in the background ends with your turn.
  A subagent (strom-scan-reader, called without `model`) reads only crops of the
  entries found, about six scans each with the whole question — never a range
  `strom read` can browse. **A reader is told exactly what to write down** — page numbers
  and headings only, one surname's entries, one entry whole — and transcribes
  nothing else. Record each report as it comes back, before the next readers.
  Only the entries that will be cited need your own eyes, at full resolution.
<!-- for link verify enrich -->
- **`--until-found` only for ONE particular entry** (one person's baptism,
  marriage or burial whose details you know): no more readers begin once one
  reports it. Never for every entry of a place or surname, nor where a
  namesake may follow. Record only the images it names as read, `--result
  partial`; if the find is not the one, read the rest.
<!-- end -->
- **Report image by image, as you go**: the image and page, what was found (or
  nothing), what was illegible and where, the hand, how sure each name is.
- **Cite the image, and where the entry is on it**: `strom source add …
  --clip B0001:57@0.05,0.40,0.45,0.18 --folio "pag. 112" --locator "2nd entry"`
  — the crop you read it in, as its view prints it; a searched range goes in
  `strom search add … --pages 40-69`. Pages missing from the book (the
  numbering jumps) were not searched: say so in `--note` (strom read puts the
  gaps its readers saw there), or leave them out of the range
  (`--pages 40-52,55-69`).
- **A link that no longer opens its entry**: find it again by the archive,
  call number, folio and image `strom source show S…` gives (an image number
  may shift by a few, a folio does not), through strom only, then
  `strom source edit S… --url <its page now> [--image <n>] --reason "…"`,
  with the locator's rest where strom proposes it (`--locator "…"`).
<!-- for verify enrich intake -->
- Page ↔ image: `strom recordset calibrate B0001 --point 57=112` (measured on
  the image, never guessed); then `strom media view B0001 --page 112` works.
<!-- end -->
<!-- for link verify enrich connector -->
- **No images here yet:** the book's connector fetches them through strom
  (the brief's record set gives the exact `strom fetch`) — only the images you
  need, never a whole book "just in case".
<!-- end -->
- **A whole book on disk** (every image of it, saved or fetched): its count
  is written — its connector's list of the book writes it by itself (the
  fetch's `--list --recordset B…`), else `strom recordset edit B… --images
  <n>` from the archive's page; never the highest number saved.
<!-- for link verify enrich no-connector -->
- **The archive has no connector yet: build one — now, you.** The user does
  not know connectors exist and will not ask for one. Tell them in a sentence
  ("for this archive I am preparing a downloader; it will fetch only the images
  we need, slowly"), run `strom connector new <name> --url <portal>` and
  follow its DISCOVERY.md (the portal's terms and robots.txt first, official
  exports preferred), test it with `strom connector test`, then fetch. It is
  built once per archive and serves every later task.
<!-- end -->
- You never download from an archive yourself (curl, a script, your browser
  tools) — only through a connector, paced by strom; the one exception, where
  the brief names it: `strom media save`, all in one call, at an archive
  the person allowed "through the browser".
<!-- for link verify enrich no-connector by-hand -->
  The user saves images by
  hand only where the archive does not allow automation (the connector then
  finds books and gives links only), where its connector only finds books, or
  where a check stops it. Ask with
  `strom task wait T… --images B0001:40-69 --on "…"`: strom makes the inbox
  folder, shows it to the user, checks what arrives. Write `--on` for the
  user, impersonal (never "you"), in the research language, so that they need
  nothing else: the book (title, call number), its link, which images as the
  portal's viewer counts them (or the pages and years, where you know only
  those: `--kind web --book B…`, never a guessed count; what the numbers mean
  said), each saved named by its number (40.jpg). Where the portal gives only
  a small image, add: the entry zoomed in, that view saved too (40a.jpg); a full-resolution scan can be
  ordered from the archive. Then take the next task; once all are saved
  the task comes back by itself.
  A portal that refused strom or does not allow automation: another way
  first, the search recorded; the user's check (`strom task wait T… --check
  <url>`) only if the source stays necessary.
<!-- end -->
