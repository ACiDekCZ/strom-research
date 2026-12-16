# Method: people and houses on photos

The person asked which people and houses are on these photos. You **propose
frames** around them; the person confirms each in the Strom app and says who
it is. You never confirm a frame, never name anybody for sure, never write
anything else of the family from a photo here.

1. **Look at each photo whole, with a grid**: `strom media view I… --grid`
   (several photos in one call). The labels are tenths of the view: read off
   where each head is ("x 0.31–0.37, y 0.12–0.20").
2. **A frame per person: the head**, with a margin of a fifth to a third of
   the head's size around it (hair, chin, ears inside) — a face cut by the
   frame is useless to the person. Everyone whose head shows, also in the
   back, half hidden or turned away. A house: the building itself, as a whole.
   Nobody painted, printed or on a photo in the photo.
3. **A crowd** — count the heads first (a class, a wedding: more than about
   twenty people), or heads so small in the view that a face is a blur of a
   few pixels: in tiles — `strom media view I… --crop x,y,w,h --grid` for
   each part (rows or halves, overlapping a little), then propose the heads
   of that part **in the part's own fractions** with `--within x,y,w,h` (the
   same four numbers as the crop): strom turns them into the photo's. Heads
   on the overlap proposed twice are kept once. Fewer people with heads you
   see clearly: the whole photo is enough.
4. **Write them**, one call a photo (a tile: a call a tile), the JSON list
   itself as the argument: `strom input regions I… --replace --propose
   '[{"x":0.31,"y":0.12,"w":0.06,"h":0.08}, {"kind":"house","x":…}]'`
   (`--propose -` reads it from stdin instead). Never a file of your own
   for it: whatever you write into the research stays in it. `--replace` on
   the first call of a photo (your proposals there before go; the person's
   confirmed frames stay), without it for its further tiles. `kind` person
   (default) or house, `part` head (default), `confidence` high (default) or
   **low** where you are unsure of it — a head blurred, damaged, half hidden
   or in shadow, maybe not a head at all (a statue), a house you only guess
   the edges of.
5. **A suggestion only from the context**, never from a face: the brief says
   whom the photo is of (its people, its title, its date). Only when that
   context points at one frame for sure — the only person it is of and one
   head on it, a title naming the bride and the groom of a wedding photo with
   one couple in front — add `"suggestPersonId":"P…"` (a house:
   `"suggestHouseId":"A…"`). Never guess from age, looks or likeness; no
   suggestion is better than a wrong one. Nothing is downloaded or run to
   recognise anybody.
6. A photo with nobody on it: no frames, say so in the summary. A photo
   strom refuses (no picture): leave it.
7. **Close** with how many people (heads) and houses each photo got —
   `strom input regions I…` counts them: `strom session close --done "…"
   --next "…"`.
