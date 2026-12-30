# Method: processing an input

An input is material the user gave you: scans, photos, documents, notes, a
family tree. Your job is to turn it into evidence without inventing anything.

1. The brief's *The material* says what each input is, where its file is, and
   shows its text: read the file, or look at it as it says (a view). Identify
   who it is about and what kind of document it is.
2. **What is it?** An original civil or church document (birth, marriage or
   death certificate, extract from a register, military papers) is a **source**
   and can prove facts: `strom source add … --input I… --form original
   --information primary` (primary if written at the time of the event).
   A photo, letter, family tree or someone's memory is authored or derivative:
   everything taken from it stays a **lead**. What the user tells you is
   `strom source add "<what it is>" --kind family-memory --form authored
   --information secondary --input I…`; a family tree is `--kind family-tree`.
   Many facts from one input: one `strom batch --file notes/<input>.txt`
   (all or nothing: it says every failing line at once, nothing written).
3. Record every person and every fact it states, with a citation to the source
   (`--cite S… --locator "…"`). Use the words of the record in `--quote`.
4. Put names and places as they are written; normalise only dates.
5. For imported family trees: check for duplicates and impossible dates, but do
   not "correct" them from memory — they are leads. A person of the tree who is
   already researched here (the brief lists the likely ones) is merged INTO the
   researched person, which keeps its evidence: `strom person merge <ours>
   <imported> --reason "…"` — their parents first (`strom family merge`). What
   the tree says differently stays a lead or becomes a conflict, never a fact.
   What it notes at its citations came in as sources of somebody else: where
   to look, never a record read. Images it names wait for the user's yes
   (`strom input files I…` says which): say so, never copy them yourself.
6. Create the next tasks: where would the records that prove these leads be?
   (`locate` if the archive or book is unknown, `link` if it is known.)
7. Close the task with what came out of it (`strom session close --done "…"
   --next "…"`: the task and the session in one call; its input is marked
   processed with it).

## A batch from the Strom app (many files at once)

The user sent a folder, a ZIP or a box of papers from the Strom app; the task
lists about 25 of its files, with the path each had there
(`Babička/Dopisy/1946.jpg` — the folders say much). They are kept unchanged
outside the tree's history: what you do not record of them stays private.

1. **Look over all of them first, cheaply**: the brief lists each — the
   name, the path, the type; images in a small view (`strom media view
   I… I… I… --grid`: several in one call, opened together), not read
   whole. Sort each at once: `strom input sort I… [I…]
   --as source|document|photo|unrelated --person P…`. Read in depth only what
   belongs to the people of the research.
2. **Not of the family** (a tax form, a holiday photo of strangers, the same
   picture again in another size): `--as unrelated --reason "…"` and nothing
   of it is written anywhere. Someone living: sort and record as anyone.
3. **Scans of a book** (many numbered images of one register): not read file
   by file — `strom recordset add "<the book>" …`, then `strom media add
   --from-input I… --recordset B…` (the numbers come from their names); then
   read the entries you need as from any book.
4. **A record or document**: as above (steps 2–4), `--input I…` on the source,
   then `strom input sort I… --as source --source S…`.
5. Close the task when every file of it is sorted; the next part of the batch
   is its own task.
<!-- for intake frames -->

## People and houses on the photos of this task

The person wants the frames of the people and houses on its photos too, in
this same session: you **propose** them, the person confirms each in the
Strom app. Only on what you sorted as a photo and which has no frames yet —
never on a record, a document or a scan of a book.

1. While you look at a photo with its grid (`strom media view I… --grid`; the
   labels are tenths of the view), read off the frames at once: no second
   look. **A frame per person: the head**, with a margin of a fifth to a third
   of its size (hair, chin and ears inside); everyone whose head shows, also
   in the back or turned away. **A house: the building as a whole.** Nobody
   painted, printed or on a photo in the photo.
2. Heads so small in the view that a face is a blur of a few pixels: in tiles
   — `strom media view I… --crop x,y,w,h --grid` for each part (overlapping a
   little), its heads in the part's own fractions with `--within x,y,w,h`.
3. Write them, one call a photo (a tile: a call a tile), the JSON itself as
   the argument: `strom input regions I… --propose
   '[{"x":0.31,"y":0.12,"w":0.06,"h":0.08}, {"kind":"house","x":…}]'` —
   `confidence` high (default) or **low** where you are unsure. Nobody and no
   house on it: `--propose '[]'`, so that it is not looked for again.
4. Whom a frame may show only from what is written of the photo — "whom it is
   of", its title, a note —, and only when that points at one frame for sure:
   `"suggestPersonId":"P…"` (a house: `"suggestHouseId":"A…"`). **Never from a
   face**, age, looks or likeness.
5. No time left for some photos: close the task all the same — strom queues
   the frames of those you did not get to.
<!-- end -->
