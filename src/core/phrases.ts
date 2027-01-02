// Texts strom itself writes into a research (the tasks it proposes: frontier,
// intake) are in the research language, like everything the agent writes.
// English is built in; a language adds assets/lang/<code>.json with the same
// keys (any it leaves out stay English). {name} marks a value filled in; a count
// takes its language's forms: {n, plural, one {# task} other {# tasks}} (ICU's
// plural: =0, zero, one, two, few, many, other — other always; # is the number).
// A language may say a count with a plural where English does not, and the other
// way round: the values a text takes stay those of the English one.

import fs from "node:fs";
import { assetPath, readAsset } from "./assets.ts";

export const PHRASES = {
  "estimate.marriage": "their marriage {year}",
  "estimate.child": "the eldest child known, {year}",
  "reason.unknown": "parents unknown",
  "reason.unproven": "parents not proven by a record",
  "born.about": " (born ~{year}, estimated from {from})",
  "the.birthplace": "the birthplace",
  "whole.book": "the whole book",
  "wait.get.whole": "Download the whole book {book} at once{way} into the folder {folder} of the inbox — it holds the images {images} the task needs.",
  "wait.get.whole.zip": " as one ZIP file",
  "wait.get.whole.zip.login": " as one ZIP file, after logging in to the archive",
  "wait.get.whole.login": ", after logging in to the archive",
  "wait.get.images": "Save image by image (a book at once cannot be downloaded from this archive now): the images {images} of {book}, each under its own number, into the folder {folder} of the inbox.",
  "wait.takeback": "Taking back {ids} in this task only with a yes in the answer (any other answer: it stays as it is).",
  "import.source": "Family tree {what}",
  "import.trace.question": "Join of the family off the tree to {who} (hypothesis {id} of the file)",
  "import.trace.yes": "the family belongs to the tree there",
  "import.trace.no": "it does not belong there",
  "import.trace.note": "Taken over from the family tree {file} (its hypothesis {id}).",
  "device.decided": "decided on the device {name}",
  "queue.park.app": "put aside in the Strom app",
  "queue.drop.app": "given up in the Strom app",
  "queue.wake.app": "brought back to the queue in the Strom app",
  "review.drop.hypothesis": "hypothesis {ref} decided: {outcome}",
  "review.drop.hypothesis.abandoned": "hypothesis {ref} abandoned",
  "review.drop.hypothesis.reopened": "hypothesis {ref} opened again",
  "review.drop.conflict": "conflict {ref} resolved",
  "conflict.apply": "the value decided in conflict {id} (before: {was})",
  "conflict.apply.retract": "its value is now the fact {event}, decision of conflict {id}",
  "review.drop.merge": "{ref} merged into {outcome}",
  "review.drop.detach": "{ref} taken off the tree",
  "review.drop.duplicate": "the same work as {ref}",
  "review.drop.proven": "{ref} proven by the original",
  "review.drop.searched": "the book searched with nothing found ({ref})",
  "review.drop.line": "line {ref} restored",
  "review.drop.other": "no longer needed after a change of the tree",
  "review.drop.merged": "merged with {into}",
  "review.merged.note": "{task} merged here: {what}",
  "review.restore.why": "dropped over an earlier decision of {ref}; now {outcome}",
  "review.waiting": "{n, plural, one {# task} other {# tasks}} to look at again after a change of the tree: strom task list --review",
  "review.run.what": "Look again at {n, plural, one {# task} other {# tasks}} after changes of the tree (proposals only)",
  "review.run.what.agent": "Look again at {n, plural, one {# task} other {# tasks}} after changes of the tree",
  "review.run.where": "the tree itself: no archive, no images, no web",
  "review.run.why": "A change of the tree (a hypothesis decided, a conflict resolved, people merged or taken off) may have left these tasks without sense; the person decides on each by the proposal.",
  "review.run.why.agent": "A change of the tree (a hypothesis decided, a conflict resolved, people merged or taken off) may have left these tasks without sense; the agent decides on each, only what it is not sure of and the person's own tasks wait for the person.",
  "review.run.done": "Each of the tasks has a proposal: keep, reword, drop or merge, with one sentence why.",
  "review.run.done.agent": "Each of the tasks is decided: kept, reworded, dropped or merged, with one sentence why; what the agent is not sure of has a proposal.",
  "review.run.stopped": "the review stopped by the person",
  "send.import.source": "Family tree taken over in the Strom app (sent {day})",

  "link.what": "Baptism of {name}{place}{about}",
  "link.place": ", {place}",
  "link.why": "{reason}; the baptism entry names both parents (generation {generation} of {research})",
  "link.done": "entry found and recorded with its parents — or {years} searched without it",

  "locate.what": "Where are the baptisms of {place}{around}? (for {name}{about})",
  "locate.around": " around {year}",
  "locate.where": "jurisdiction of {place}",
  "locate.where.unknown": "birthplace unknown — find it first",
  "locate.years": ", years {from}–{to}",
  "locate.why": "{reason}; no record set is known for the place and time",
  "locate.done": "a record set with access (URL or call number) is recorded and a link task points at it",

  "request.what": "Ask for the records of {name}: {tasks} found nothing",
  "request.where": "the archive or parish holding the records of {place}, or the family",
  "request.why": "{reason}; the record sets and archives known so far are exhausted",
  "request.done": "a request is sent (strom task wait … --on \"<reply>\") or the user decides the line ends here",

  "story.what": "Write the story of {name}",
  "story.more.what": "Add to the story of {name}: {count, plural, one {# new fact} other {# new facts}}",
  "story.where": "the facts recorded (strom person show {id})",
  "story.keep": "the story as written now (strom story show {id}): each fact and source of it stays in the new version, or goes with --drop and the reason",
  "story.why": "{count, plural, one {# fact from records tells} other {# facts from records tell}} the life (generation {generation} of {research}); the family reads it in the Strom app's family book",
  "story.done": "strom story set {id} with every fact it rests on (--fact) — a draft until the user approves it",
  "story.couple.what": "Write the story of the couple {a} and {b}",
  "story.couple.more.what": "Add to the story of the couple {a} and {b}: {count, plural, one {# new fact} other {# new facts}}",
  "story.couple.where": "the couple's facts recorded (strom family show {id})",
  "story.couple.partner": "the story of {name}, told already: referred to, not retold (strom story show {id})",
  "story.couple.why": "{count, plural, one {# fact from records tells} other {# facts from records tell}} their life together (generation {generation} of {research}); each one's own life is in their own story",
  "story.couple.done": "strom story set {id} with every fact it rests on (--fact): their life together alone — the wedding, the household, the homes, the children, the widowhood — a draft until the user approves it",
  "story.sources.what": "Beyond the registers, for the story of {name}: newspapers, directories, military, land and court records, graves, the history of the place",
  "story.sources.where": "the digitised newspapers, books and archives of the country and time; the web (indexes and trees are leads only)",
  "story.sources.why": "the story is to tell more than the registers do — every word still on a record; then strom proposes the story",
  "story.sources.done": "each find recorded as a source and a fact with its citation (the person matched by more than the name), the history of the place as a source, every search recorded — also in vain",
  "tune.negatives.what": "Search again for {name} in {book}: the earlier search found nothing on weak scans, a sharper copy is here now",
  "tune.negatives.why": "the negative search ({searches}) was made on views enlarged beyond the scans' detail; the sharper copy has {gain}× the detail — the person decided to search again",
  "tune.negatives.done": "the images {pages} read again on the sharper copies: the entry found and recorded, or the search recorded again as negative",

  "review.research": "Review of {name}",
  "review.unproven.research": "People without a record of their own",
  "review.more": " (and {count} more after these)",
  "review.mentions.what": "What the tree already says of {name} outside their data: {list}{more}",
  "review.mentions.why": "records, notes or the diary name {name}, yet their data do not show it — the cheapest finds of a review ({research})",
  "review.mentions.done": "each one read: what it says of {name} is recorded with its source, or a note says why not (strom person show {id})",
  "review.entries.what": "Read whole the entries of {name}: {list}{more}",
  "review.entries.why": "their images are here, but only part of each entry is recorded — the transcript, the godparents or witnesses, house, occupations, ages ({research})",
  "review.entries.done": "each entry transcribed whole (strom source edit … --transcript) and what it adds recorded: participants, house, occupation, age",
  "review.verify.what": "Check the facts of {name} that rest on one reading: {list}{more}",
  "review.verify.why": "each stands on a single reading of its image; a second, independent one proves it or shows a mistake ({research})",
  "review.verify.done": "each fact's entry read again blind (strom read M… --blind): the readings agree → proven; they differ → a conflict with both",
  "verify.what": "Verify the facts of {name} against their originals: {list}",
  "verify.why": "each fact cites its original record with primary information, yet is not proven: one look at the image of the original proves it or says why it stays — after the lines' work",
  "verify.asked.why": "the person asked for these facts to be verified against their originals: first in the queue",
  "verify.done": "each fact: the entry on the image of the original read first, then compared — the same → strom verify done E… --proven --image M…; otherwise strom verify done E… --kept --reason \"…\" (a value that differs: a conflict, never overwritten)",
  "verify.search.what": "Find and read the records of the facts of {name}: {list}",
  "verify.search.why": "the person asked for these facts to be verified; the research read no original of them (a family tree's, or another's reading): the record the citation names (archive, book, page) is looked for first",
  "verify.bulk.search.why": "a bulk verification: these facts come from an imported family tree and the research read no original of them — the record the citation names (archive, book, page) is looked for first, after the lines' work",
  "verify.search.done": "each record found cited (strom cite E… S…) and read, then strom verify done E… --proven --image … or --kept --reason \"…\"; a search in vain recorded (strom search add …)",
  "verify.done.name": "each fact and the name ({names}): the entry on the image of the original read first, then compared — the same → strom verify done E…|{names} --proven --image M…; otherwise --kept --reason \"…\" (a value that differs: a conflict, never overwritten); the same name in Latin or another language's form agrees, another name → --kept with a conflict or a form of the name",
  "verify.search.done.name": "each record found cited (strom cite E… S…, the name strom cite {id} S…) and read, then strom verify done E…|{names} --proven --image … or --kept --reason \"…\" (the same name in Latin or another language's form agrees); a search in vain recorded (strom search add …)",
  "verify.dropped.resolved": "every fact of it verified, confirmed or proven otherwise",
  "verify.dropped.undo": "the fix verify-originals undone",
  "verify.dropped.confirmed": "its facts confirmed by the person against the scan",
  "verify.dropped.stopped": "the verification stopped by the person",
  "verify.task.done": "{count, plural, one {# fact} other {# facts}} verified against the originals",
  "sync.verify.what": "Read for the research what the user wrote of {name} in the Strom app: {list}",
  "sync.verify.why": "the facts stand on the user's transcript (the Strom app, {source}) or the user read the record otherwise than the research; the research's own reading of each record proves them or shows a mistake",
  "sync.verify.done": "each record found and read independently (its image registered, strom read M… --blind): the readings agree → noted on the source and the facts kept; they differ → a conflict with both readings",
  "sync.reading.note": "The user read this record otherwise in the Strom app ({source}); the research's reading stays until it is read again:",
  "sync.reading.page": "page",
  "sync.reading.folio": "folio",
  "sync.reading.image": "image",
  "sync.reading.callNumber": "call number",
  "sync.reading.removed": "removed in the Strom app (was {was})",
  "source.image": "image",
  "sync.title.note": "Renamed in the Strom app ({source}) while the research renamed it too; the research's title stays — the title in the app:",
  "sync.reading.text": "transcript",
  "read.note.source.edited": "The transcript was changed in the Strom app; the reading {read} has: {text}",
  "read.note.edited": "The transcript was changed in the Strom app: a lead until the record is read ({read})",
  "together.note.read": "Read together with another question ({reading}, question {letter}).",
  "together.note.asker": "Read together with the question of the task {task} ({reading}, question {letter}).",
  "together.note.found": "Found on the images {images}: to be looked at on the scan before it becomes a source.",
  "together.note.unclear": "Unclear on the images {images}: to be looked at closer.",
  "together.note.gaps": "Pages missing from the book: {gaps}.",
  "read.note.one": "Read by one reader ({read}): possible until a second, blind reading and the research's own look at the record",
  "read.note.differ": "The readers of {read} read it apart: {list} — a lead until the record is read",
  "read.note.absent": "The reading {read} does not say it so: a lead until the record is read",
  "read.note.uncertain": "The reader of {read} was unsure of it: a lead until the record is read",
  "read.verify.what": "Check the reading of a document for {name}: {list}",
  "read.verify.why": "the facts stand on a reading by strom's readers ({read}, confirmed in the Strom app, {source}) not sure yet: one reader, readers apart, or the transcript changed by hand; a second, blind reading and the research's own look at the record prove them or show a mistake",
  "read.verify.done": "after one reader a second, blind one (strom document again {read} --readers 2), and the entry looked at by the research itself (strom source show {source}, its image): the readings agree → probable, proven only after that look and only for primary information; they differ → a conflict with both readings",
  "read.source.what": "Hold the new reading {now} of the record of {source} against its transcript: they differ",
  "read.source.why": "{source} was read again from its original ({now}; read by {who}), never from its transcript, and the readings differ in a matter of fact — the transcript: {before}; the new reading: {after}.{same} The new reading is only a lead: the transcript changes only where the record itself, looked at on its scan, shows it; elsewhere a note at the source, the transcript left as it was.",
  "read.source.done": "the record looked at by the research itself on its scan (strom source show {source}, its image) beside both readings (the transcript · strom document show {now}): the transcript changed only where the scan itself shows it, elsewhere a note at the source with the new reading and the transcript left as it was; nothing of a transcript the person confirmed changed",
  "read.source.same": " Both readers read with the same model ({model}): where they agree it is weaker evidence than two models agreeing.",
  "read.source.unknown": "readers not recorded",
  "read.source.again": "Read again ({now}; read by {who}), new places — the transcript: {before}; the new reading: {after}.{same}",
  "read.source.unsure.what": "Look at the places not sure of the new reading {now} of the record of {source} on its scan",
  "read.source.unsure.why": "{source} was read again from its original ({now}; read by {who}) and its readers are not sure of some places — they disagree there or could not read them; the person asked that they be looked at. The transcript: {before}; the new reading: {after}.{same} Each place on the scan, with what the research knows of the record's people, places and dates: where the scan itself shows it surely, the transcript corrected (strom source edit {source} --transcript … --reason saying why); where it does not, the transcript left as it was and a note at the source (strom source edit {source} --note …) of what was looked at and why it stays not sure. Nothing to ask the person.",
  "read.source.unsure.done": "each place not sure looked at by the research itself on the scan (strom source show {source}, its image) beside both readings (the transcript · strom document show {now}) with what the research knows of its people and places: the transcript corrected only where the scan surely shows it, with the reason; elsewhere the transcript left as it was and a note at the source; nothing of a transcript the person confirmed changed",
  "read.source.unsure.again": "Read again ({now}; read by {who}), places not sure to look at on the scan, by the person's word — the transcript: {before}; the new reading: {after}.{same} Where the scan shows it surely, the transcript corrected with the reason; elsewhere a note at the source, the transcript as it was.",
  "read.source.unsure.review": "{source} was read again from its original ({now}; read by {who}) and its readers are not sure of some places — they disagree there or could not read them; looking at them was asked. The transcript: {before}; the new reading: {after}.{same} The wording holds the places the new reading read; each is only a lead, to be held against the scan before it is taken.",
  "archive.held": "kept for later: the research is a Strom archive (the data come from the Strom app); back in the queue when work with an agent is switched on",
  "waiting.held": "kept for later: the research waits for its agent, which is not on this computer; back in the queue when the agent is here",
  "archive.removed": "removed in the Strom app",
  "archive.rewritten": "written over in the Strom app",
  "archive.wait": "Decision on downloading from the archive {title}",
  "audit.wait.images": "Images {images} of {book}",
  "history.why.archive": "Nothing is looked for while the research is kept as an archive.",
  "history.why.held": "Another research on this computer is looking for the events of {region}.",
  "history.why.nobody": "Nobody of the tree lived there in those years.",
  "history.places.what": "The places of the facts for the history of the ancestors ({n}): the regions each belonged to, with the years",
  "history.places.why": "the events of history (wars, epidemics, censuses, changes of the state) are shown at the places of the facts by the regions they belonged to",
  "history.places.done": "each place mapped to its regions with the years, or marked as not located",
  "places.identify.what": "Identify the places of the facts in the queue ({n})",
  "places.identify.why": "The person asked: which place of the name each is, where it lies, its names and jurisdictions — for the map, the history and the houses.",
  "places.identify.done": "Every place of the queue identified, asked about or found not located.",
  "places.identify.result": "every place of the queue identified, asked about or found not located",
  "places.count.identified": "identified {n}",
  "places.count.verified": "verified {n} (already identified, checked)",
  "places.count.undecided": "checked, undecided {n}",
  "places.count.asked": "with a question {n}",
  "places.count.unlocated": "not located {n}",
  "places.count.merged": "merged {n}",
  "history.region.what": "Events of history in {region}: wars, epidemics, censuses, changes of the state, emigration",
  "history.region.where": "encyclopedias, state institutions, archives, the Wikipedia of the region's language with its references",
  "history.region.why": "what the ancestors lived through, shown with their lives",
  "history.region.done": "the important events of the period found, each from a page strom read itself (about 60 at most); the region's catalog marked finished",
  "history.region.finished": "the events of {region} are finished",
  "history.region.nobody": "nobody of the tree lived in {region} in its years: no events looked for there",
  "history.gaps.what": "Events of history in {region} for the years its catalog has none: {years}",
  "history.gaps.why": "the people of the tree lived there in those years, and their lives show nothing of the history then",
  "history.gaps.done": "about one event every 10–15 years of each gap, each from a page strom read itself — or nothing, when no event worth writing is documented",
  "history.gaps.filled": "no gap left in the events of {region}",
  "history.gaps.redo": "the events of {region} are looked for again as a whole, these years with them",
  "history.gaps.looked.none": "the years {years} of the events of {region} were looked through by another research: no event documented in them",
  "history.gaps.looked.some": "the years {years} of the events of {region} were looked through by another research: events written in them: {n}",
  "history.gaps.gone": "the years {years} are no gap in the events of {region} for this tree any more: the facts of its people there changed",
  "history.kinds.what": "Events of history of the kinds {kinds} in {region} for the years looked through without them: {years}",
  "history.place.kinds.what": "History of {place} and its surroundings, the kinds {kinds} alone: the place was looked through without them",
  "history.kinds.why": "the kinds {kinds} are looked for in this research now, and the history here was looked through without them",
  "history.kinds.done": "the events of these kinds found, each from a page strom read itself — or nothing, when none worth writing is documented",
  "history.extend.what": "Events of history in {region} for the years of the tree's people there not looked through yet: {years}",
  "history.extend.why": "the people of the tree lived there in years its catalog was never looked through for (an ancestor found earlier or later)",
  "history.extend.done": "about one event every 10–15 years of these years, each from a page strom read itself — or nothing, when no event worth writing is documented",
  "history.extend.gone": "the years {years} are no years of this tree's people in {region} any more: the facts of its people there changed",
  "history.years.what": "Events of history in {region} for the years not looked through yet: {added}; and for the years its catalog has none: {gaps}",
  "history.years.why": "the people of the tree lived there in those years: some were never looked through, the others show nothing of the history then",
  "history.place.area": "{place} with its parish, its estate and the surroundings within about {km} km",
  "history.place.what": "History of {place} and its surroundings: fires, floods, battles nearby, changes of the estate and the parish, the school, the chronicle",
  "history.place.where": "the chronicle of the place, its parish and estate, the local museum, the municipality's pages, the regional literature — within about {km} km",
  "history.place.why": "what the ancestors lived through at their own place, shown with their lives",
  "history.place.done": "the events of the place and its surroundings found, each from a page strom read itself, and what was looked through said — or nothing, when no event worth writing is documented",
  "history.place.finished": "the history of {place} is finished",
  "history.place.why.off": "The history of the places is off in this research.",
  "history.place.why.skipped": "The history of this place is not looked for in this research.",
  "history.place.why.pace": "Waits for its turn at the pace of the history.",
  "review.reread.what": "Read again with {model} what the facts of {name} rest on: {list}{more}",
  "review.reread.why": "only another model read these entries; {model} is the one the user reads with now ({research})",
  "readagain.what": "Read again by the second reader, {title}: {count, plural, one {# entry} other {# entries}} ({list})",
  "readagain.why": "only one reader read them; another agent or model finds what the first one misread",
  "readagain.done": "each entry read blind by the second reader (the commands in the brief): the same → noted on the fact; read otherwise → the better reading in the transcript, a real difference a conflict with both readings",
  "review.reread.done": "each fact's entry read blind with {model} (strom read M… --blind): agreed → noted on the fact; differs → a conflict with both readings; the task done, its facts count as read by {model}",
  "review.conflicts.what": "Decide what is left open about {name}: {list}{more}",
  "review.conflicts.why": "conflicts between records and competing hypotheses wait for a decision ({research})",
  "review.conflicts.done": "each conflict resolved with its reasoning (strom conflict resolve), each hypothesis the records decide proposed to the user (strom hypothesis propose) — or a task says what would decide it",
  "hypothesis.links.what": "Say what the variants of {list} would connect",
  "hypothesis.links.why": "these hypotheses name their people only in the words of their variants; the Strom app shows what a variant would connect — and where the tree ends — only from its links",
  "hypothesis.links.done": "each variant read (strom hypothesis show {first} …) and what it would connect said: strom hypothesis link H… <letter> --child P… --of F… (or --parents P… [P…], --same, --partners, --siblings); a variant that connects nothing clear stays without links",
  "hypothesis.baptism.what": "Record the baptism from {source} for {child}",
  "hypothesis.baptism.why": "{hypothesis} was decided on this baptism; no birth or baptism of {child} cites it yet",
  "hypothesis.baptism.done": "{child} has a baptism (CHR) or birth citing {source}",

  "descend.couple": "{name} and {partner}",
  "descend.marriage.what": "Marriage of {who}{at}, {years}",
  "descend.marriage.why": "a descendant of the line (generation {generation}) whose marriage is not recorded; the entry gives the partner, both parents and the houses, and opens the next generation ({research})",
  "descend.marriage.done": "the entry found and recorded with the partner — or {years} searched without it",
  "descend.marriage.locate": "Where are the marriages of {place}, {years}? (for {who})",
  "descend.children.what": "Further children of {who}{at}, {years}",
  "descend.children.why": "the tree may not have all their children; each is a descendant of the line ({research}, after generation {generation})",
  "descend.children.done": "every child of the couple found in {years} recorded with its entry — or the books searched through without another",
  "descend.children.locate": "Where are the baptisms of {place}, {years}? (for further children of {who})",
  "descend.death.what": "Death of {who}{at}, {years}",
  "descend.death.why": "no death or burial of a descendant of the line (generation {generation}) is recorded; the entry gives the age, the house, often the family left behind ({research})",
  "descend.death.done": "the entry found and recorded — or {years} searched without it",
  "descend.death.locate": "Where are the deaths of {place}, {years}? (for {who})",

  "review.marriage.what": "Marriage of {name} and {partner}{at} (before their first child, {year})",
  "review.marriage.why": "their children are recorded, their marriage is not; the entry gives both parents, ages and houses ({research})",
  "review.marriage.done": "the entry found and recorded with its witnesses — or {years} searched without it",
  "review.marriage.locate.what": "Where are the marriages of {place} around {year}? (for {name} and {partner})",
  "review.death.what": "Death of {name}{at} (after {year}, the last record of them)",
  "review.death.why": "no death or burial is recorded; the entry gives the date, the age, often the cause and the house ({research})",
  "review.death.done": "the entry found and recorded — or the books from {year} searched without it",
  "review.death.locate.what": "Where are the deaths of {place} after {year}? (for {name})",
  "review.locate.why": "no record set is known for the place and time ({research})",

  "session.user": "stopped by the user",
  "session.run": "the run stopped before the session ended (interrupted, or the computer went down)",
  "session.chat": "the conversation ended before the session was closed",
  "session.agent": "the agent stopped ({outcome}) without closing the session",
  "session.brief": "the brief of the task could not be prepared: {why}",
  "session.limit": "the agent's plan limit ran out before the session was closed{resets}",
  "session.taken": "taken over after {minutes, plural, one {# minute} other {# minutes}} without a sign of life; work in progress in {session}",
  "session.taken.dead": "taken over, its process had ended; work in progress in {session}",

  "transcript.read": "Transcript written by a reader ({model}) from the entry cut out of its scan and checked by a second reader ({date}, strom transcripts).",

  "app.media.what": "Analyse {count, plural, one {# file} other {# files}} the user sent from the Strom app — {who} ({first}–{last})",
  "app.media.nobody": "for the research",
  "app.media.list": "the list “{name}” ({count, plural, one {# person} other {# people}})",
  "app.media.why": "Originals from the user, sent from the Strom app (kept unchanged): find out what each is, whom it is about and what it can prove.",
  "app.scan.what": "Read the scan the user sent of {source} ({title})",
  "app.scan.why": "The user sent the record itself from the Strom app: the research reads it for itself — its reading confirms the user's transcript or shows a mistake.",
  "app.scan.done": "the entry read from the scan (strom read {media} --blind) and compared with {source}: they agree → noted on the source; they differ → a note with both readings and the facts on it checked",
  "fix.reread.what": "Hold the two readings of {media} against each other: the earlier {old} and the new {now} from a sharper copy",
  "fix.reread.why.differ": "A fix of strom's ({since}): the place was read again as before, from the sharper copy {from}, and the readings differ — the earlier one was read from a reduced image.",
  "fix.reread.why.refined": "A fix of strom's ({since}): the place was read again as before, from the sharper copy {from}, and the new reading reads more or is surer — the earlier one was read from a reduced image.",
  "fix.reread.done": "both readings held against each other (strom readings {old} · strom readings {now}) and against {sources}: what holds kept on the source, the facts on it checked; nothing taken away without a reason",
  "fix.model.what": "Hold the two readings of {media} against each other: the earlier {old} and the new {now} by another model",
  "fix.model.why.differ": "Read again by {now} (earlier: {before}) where something stayed open, and the readings differ.",
  "fix.model.why.refined": "Read again by {now} (earlier: {before}) where something stayed open, and the new reading reads more or is surer.",
  "fix.model.done": "both readings held against each other ({show} {old} · {show} {now}) and against {sources}: what holds kept on the source, the facts on it checked; nothing taken away without a reason",
  "fix.differs": "What differs: earlier {before}, now {now}.",
  "fix.more": "Read now beside the earlier: {now}.",
  "fix.model.unknown": "a model not recorded",
  "fix.model.own": "its own model",
  "batch.unnamed": "material from the Strom app",
  "batch.top": "its first level",
  "batch.what": "Sort the batch “{name}” ({part}/{parts}): {count, plural, one {# file} other {# files}} of {folder} ({first}–{last})",
  "batch.why": "The user sent many files from the Strom app at once ({who}); they are kept unchanged outside the tree's history. First look over all of them cheaply (names, folders, a small view), then read what belongs to the family — what is not of the family is said so and nothing of it written.",
  "batch.unnamed.phone": "photos from the phone",
  "batch.why.phone": "The user sent photos from their phone ({who}); they are kept unchanged, in full resolution, outside the tree's history. Look at each: a record, a document or a photo of the family — read what belongs to the family; what is not of the family is said so and nothing of it written.",
  "batch.note": "The user's note to the batch: “{note}”.",
  "batch.who": "The user said the batch is of: {who}.",
  "batch.book": "Many numbered images in one folder: probably the scans of a book — registered as images of its record set (strom media add --from-input I… --recordset B…), not read file by file.",
  "batch.done": "every file sorted (strom input sort I… --as source|document|photo|unrelated, with the person it is of) and what a record or document says recorded and cited as from any material — the images of a book registered as its images",
  "intake.files": "Analyse {count, plural, one {# file} other {# files}} from {folder} ({first}–{last})",
  "intake.the.material": "the material",
  "intake.tree.imported": "Review imported tree {id} ({name})",
  "intake.tree.read": "Read the family tree {id} ({name}), not imported",
  "intake.text": "Process text {id}",
  "intake.text.file": "Process text {id} ({name})",
  "intake.other": "Analyse {id} ({name})",
  "intake.why.imported": "{persons, plural, one {# person came} other {# persons came}} in as leads{matched}: they guide the research, they prove nothing.",
  "intake.why.matched": ", {matched} matched existing persons",
  "cited.text": "From another person's family tree, unverified",
  "cited.untitled": "Source cited in the family tree {file}",
  "intake.why.read": "Registered without importing it: nothing of it is in the tree; what it says can guide the research, it proves nothing.",
  "intake.why": "Material from the user: find out who and what it is about, and what it can prove.",
  "intake.done.imported": "the leads are checked for obvious mistakes (duplicates, impossible dates) and the first locate/link tasks exist",
  "intake.done.read": "what it adds to the tree is entered as leads citing it (strom source add … --kind family-tree --form authored --input {id}) — or the input is skipped with a reason (strom input skip {id} --reason …)",
  "intake.done": "every person and fact in it is recorded (a source if it is an original document, leads otherwise) and cited — or the input is skipped with a reason (strom input skip I… --reason …)",
  "house.takeover": "Take over the research of the house {house} ({id})",
  "house.takeover.why": "The person's own research of the house {id}: what it found is written into the house without searching again; the links it went through are marked gone through already, those it left to go through by hand stay so.",
  "house.takeover.left": "Not taken, only listed: {list}.",
  "house.takeover.done": "what the research says of the house is written into {id} (strom house add event|holder|resident|number|location|unknown|archive-only|look|map … --from {input}), each with its certainty and source — or the material is skipped with a reason (strom input skip {input} --reason …)",
  "house.region.what": "Sources for the history of houses: {region}",
  "house.region.where": "the public web for {region}: registers, libraries, archives, maps",
  "house.region.why": "The history of each house stands on where its region keeps its records: the register of addresses, topographies, the cadastre, land registers, field names, aerial photographs, pictures, how houses were numbered. Found once for the region, the list holds for all its municipalities and houses.",
  "house.region.done": "the region's list says of each kind what there is and where, or that nothing is (strom house sources --region {region}): each source opened, with what it holds, its address and years; what no longer works marked",
  "house.region.joined": "The same region as {region}: one list holds for both.",
  "house.region.refresh.what": "Sources for the history of houses, a part renewed: {region}",
  "house.region.refresh.why": "Only that part is looked for; the rest of the list stays and holds meanwhile.",
  "house.region.refresh.shipped": "strom ships other sources of this region than when its list was made: {what}.",
  "house.region.refresh.gone": "A source on the list has not answered for days: {what}.",
  "house.region.refresh.gaps": "The research came to a municipality or years the list does not cover: {what}.",
  "house.region.refresh.done": "each part the brief names said: a source opened, with what it holds, its address and years, or that there is none; the rest of the list untouched (strom house sources --region {region})",
  "house.town.what": "History of the houses of {town}: the municipality's skeleton",
  "house.town.where": "the public sources and the allowed archives for {town}",
  "house.town.why": "The skeleton the houses of the family there are researched on, once for all of them: the municipality's lordship and estate, its parish, its cadastral area, its old names, where its land registers and census sheets are.",
  "house.town.done": "the skeleton written into the municipality: its summary (strom house add summary --town {place} --text \"…\"), what was gone through, what is only by hand or in a reading room, its maps (strom house add passed|manual|archive-only|map|unknown --town {place} …)",
  "house.research.what": "History of the house {house}",
  "house.research.what.more": "History of the house {house} with the neighbouring houses {more}",
  "house.research.where": "the public sources and the allowed archives for {town}",
  "house.scope.new": "Only the sources that came onto the list since its research ({n}).",
  "house.scope.rest": "Only the sources left, read in part or not opened the last time ({n}).",
  "house.scope.chosen": "Only the chosen sources ({n}).",
  "house.scope.all": "Every source gone through again; what was found stays.",
  "house.scope.only": "The house only, without its residents, the parish registers and the censuses.",
  "house.research.why": "A house where the family lived: its numbers in time and its point on the map, what happened to it, its holders and residents, its look — each claim with its source and certainty.",
  "house.research.done": "what was found written into {id} (strom house add number|location|event|holder|resident|look|map …), with what was gone through, what is not known and what is only in a reading room (passed, unknown, archive-only); its short look (look; nothing of it known: look-check none), the list of sources gone through (passed --checklist) and the look check (look-check)",
  "house.look.what": "Look of the house {house}",
  "house.look.where": "the material, the pictures and the sources at the house {house} and its municipality",
  "house.look.why": "After its research the house's look has more to find: {why}",
  "house.look.done": "what more was found of the look written into {id} (strom house add look …, each with its source), or what of it can only be found by hand (strom house add unknown {id} --look …, manual …)",
  "house.range.whole": "read whole",
  "house.range.targeted": "read for {what}",
  "house.range.part": "only a part read",
  "house.range.part.of": "only a part read: {what}",
  "house.range.years": "years {years}",
  "house.range.pages": "p. {pages}",
  "house.range.none": "nothing in evidence in what was read",
  "house.range.closed": "did not open",
  "house.against": "{text} – this contradicts what was gone through with nothing found: “{passed}”. It may have been overlooked there; it is read again only when the person chooses so.",
  "house.look.unknown": "look: no more automatically – {why}",
  "house.look.material": "material was given to the house after its research",
  "house.look.picture.what": "Taking in the pictures of the house {house}",
  "house.look.picture.why": "Asked for: the pictures of the house itself at the addresses its look names, taken into the research's materials — nothing else of its look",
  "house.look.picture.done": "each picture of the house itself taken in (strom house add look-picture {id} --url <address> --file <its file>), an overview only as a link (--overview); what could not be taken in said with why (strom house add look-check {id} --next none --text \"…\")",
  "house.picture.title": "Picture of the house ({host})",
  "house.look.find.what": "Finding a picture of the house {house}",
  "house.look.find.why": "Asked for: a picture of the house itself — what strom finds for it on the open services, the one that shows it taken into the research's materials, else a view from the map — nothing else of its look",
  "house.look.find.done": "a picture of the house taken in (strom house add look-picture {id} --url <its page> --file <its file>) or a view from the map (strom house add look-map {id}); none: what was looked through (strom house add look-check {id} --next none --text \"…\")",
  "house.locate.what": "Where the houses stand: {houses}",
  "house.locate.where": "address books, town plans, the cadastre and old maps of {town}",
  "house.locate.why": "Asked for: a picture of the house — first where it stands (the search for its picture waits for it), nothing else of it",
  "house.locate.why.asked": "Asked for: where the houses stand, nothing else of them",
  "house.locate.why.older": "A picture of the house looked for before — first where it stands (the search for its picture waits for it), nothing else of it",
  "house.locate.done": "the house's point with its source and certainty (strom house add location {id} --lat … --lon … --how … --certainty …), or why not found (strom house add location {id} --none --text \"…\")",
  "house.locate.done.each": "for each house apart ({ids}): its point with its source and certainty (strom house add location <house> --lat … --lon … --how … --certainty …), or why not found (strom house add location <house> --none --text \"…\")",
  "house.locate.none": "Where the house stands not found: {why}",
  "house.extend.what.past": "History of the house {house}: further into the past",
  "house.extend.what.future": "History of the house {house}: further into the future",
  "house.extend.what.both": "History of the house {house}: further into the past and the future",
  "house.extend.why.past": "What was studied of the house ({from}–{to}) extended to the past: the one holder before {from} and the residents of his time — nothing inside {from}–{to} again.",
  "house.extend.why.future": "What was studied of the house ({from}–{to}) extended to the future: the one holder after {to} and the residents of his time — nothing inside {from}–{to} again.",
  "house.extend.why.both": "What was studied of the house ({from}–{to}) extended to the past and the future: the one holder before {from}, the one after {to} and the residents of their time — nothing inside {from}–{to} again.",
  "house.window.end.past": "Nothing earlier of the house found: {why}",
  "house.window.end.future": "Nothing later of the house found: {why}",
  "house.family.question": "Is {name} of the house {house} of the family of {person}?",
  "house.family.claim.a": "{name} is {relation} of {person}",
  "house.family.claim.b": "{name} is not of the family of {person}: only {role} of the house {house}",
  "house.family.rel.sibling": "a sibling",
  "house.family.rel.parent": "a parent",
  "house.family.rel.child": "a child",
  "house.family.rel.partner": "a spouse",
  "house.family.rel.relative": "a relative",
  "house.family.role.holder": "a holder",
  "house.family.role.resident": "a resident",
  "house.family.basis.surname": "The same surname as {person}, in the house in the family's time: {name}",
  "house.family.decided.a": "{name} linked to {linked}: of the family of {person}",
  "house.family.decided.b": "{name} linked to {linked}: not of the family of {person}",
  "house.family.aside": "{name} is {person} of the tree, not someone of the family off it.",
  "house.family.dropped": "Nothing left to check: the people of the house are linked to the tree.",
  "house.family.what": "The family of the house {house}: people of its history off the tree",
  "house.family.where": "the records of the family's time of the house {house}",
  "house.family.why": "People of the history of the house {house} off the tree may be of the family of its people (hypotheses: {count}): what the records of the family's time say.",
  "house.family.done": "each hypothesis with what the records say: strom house family result <H…> --outcome up|down|refuted … ({ids})",
  "house.reread.what": "The house {house} read again, {years}: {source}",
  "house.reread.why": "The person chose it: nothing was found there and a finding elsewhere contradicts it. {text}",
  "house.reread.done": "only this source and only the years {years} read, once, and what was found or not written: strom house reread result {house} --item {item} --found yes|no --text … — nothing else read, no other task",
  "house.locate.hand.what": "Set where the house stands by hand: {house}",
  "house.locate.hand.why": "The research did not find where the house stands: {why}",
  "house.locate.hand.why.none": "The research did not find where the house stands",
  "house.locate.hand.note": "The house's point set on its map in the Strom app (the house's page, its map)",
  "house.locate.hand.done": "Where the house stands is set now",
  "house.look.find.noplace": "not found – the house's location missing",
  "house.look.find.nonew": "not found – the house's location missing (not found {day}, nothing new since)",
  "house.look.find.noplace.text": "No picture of the house by its street and number in the municipality's categories, and where it stands is not known: its picture is looked for at its point once it has one",
  "house.map.title": "View of the house from the map ({credit})",
  "house.panorama.what": "Snapshot of the street panorama at the house {house}",
  "house.panorama.why": "Only by hand: the services of street panoramas let no tool take their pictures — a snapshot of the screen at the house, inserted into its materials",
  "house.panorama.taken": "The snapshot of the panorama inserted into the house's materials",
  "house.panorama.note": "A snapshot of the screen at the house, into the house's materials; the services of street panoramas let no tool take their pictures",
  "house.story.what": "Write the story of the house {house}",
  "house.story.more.what": "Add to the story of the house {house}: {count, plural, one {# new fact} other {# new facts}}",
  "house.story.where": "what the research found of the house and its municipality (strom house show {id})",
  "house.story.why": "The house is researched and tells enough: {generations, plural, one {# generation} other {# generations}} of the tree in it, {people, plural, one {# holder or resident} other {# holders and residents}} with sources; the family reads it in the Strom app's family book",
  "house.story.why.asked": "Asked for: the story of the house from what its research found ({generations, plural, one {# generation} other {# generations}} of the tree in it, {people, plural, one {# holder or resident} other {# holders and residents}} with sources)",
  "house.story.done": "strom story set {id} with every fact it rests on (--fact: the house's items n…, e…, h…, r… and the facts E… of its people), what is uncertain said so — a draft until the user approves it",

  "task.answer": "The user answered (to: {asked}): {answer}",
  "task.instruction.where": "the person's instruction (no file attached)",
  "task.instruction.why": "The person's own instruction: before the rest of the queue",
  "imagelist.instruction":
    "Note the list of images of each book below from its page at the archive, nothing else (no entry read, nothing else researched): run the book's command and do what it says — one page of the book in the browser, strom's script in its tab, the line it answers. A book whose page gives no list stays as it is.\n{books}",
  "task.instruction.done": "What the instruction asks done as far as the method allows, only added to the research; what could not be done said in the close",
  "bookaddress.what": "Addresses of the books at their archive instead of their entries on {host}",
  "bookaddress.why": "In the research these books have only the address of their entry on {host}, not that of their archive, where their images are",
  "bookaddress.done": "Each book with its address at its archive, checked by its call number and years, or said in the close what was tried and why it has none; nothing allowed or decided about {host}",
  "task.list.what": "A list after the request: {name}",
  "task.list.where": "the people of the tree (no archive)",
  "task.list.why": "The person's request of a list: before the rest of the queue",
  "task.list.done": "Each person of the tree the request fits on the list with why and the source; none the person took off put back",
  "task.list.describe.what": "The description of the list: {name}",
  "task.list.describe.why": "The person asked for the list's description: before the rest of the queue",
  "task.list.describe.done": "The list described from the tree (strom list describe): who is on it and why, pictures only of the tree's material",
  "task.regions.what": "People and houses on the photo {title}",
  "task.regions.what.more": "People and houses on {n} photos ({title} …)",
  "task.regions.why": "Frames proposed on the photo, which the person then confirms: people and houses found, nobody assigned",
  "task.regions.done": "Each photo of the task has the agent's proposals of the people and houses on it, or the close says none is there",
  "log.task.undo": "Changes of a task undone: {name}",

  // who is at work, for the Strom app (the bridge's working)
  "who.run": "{agent} on its own",
  "who.chat": "{agent} conversation",
  "who.agent": "{agent} working directly",
  "who.someone": "Agent",

  // what a commit saved, for the Strom app (core/changelog.ts)
  "log.person.add": "New person: {who}",
  "log.person.name": "Name recorded: {who}",
  "log.person.edit": "Changed: {who}",
  "log.person.cite": "A record for {who}",
  "log.person.retract": "Withdrawn: {who}",
  "log.merge": "Two records of one merged: {who}",
  "log.family.add": "New family: {who}",
  "log.family.child": "A child of {who}: {child}",
  "log.family.edit": "Family changed: {who}",
  "log.family.cite": "A record for the family {who}",
  "log.event.add": "{who} – {fact}",
  "log.event.edit": "Refined: {who} – {fact}",
  "log.event.cite": "A record for: {who} – {fact}",
  "log.event.uncite": "A record no longer cited: {who} – {fact}",
  "log.event.main": "The main record of a fact chosen: {who} – {fact}",
  "log.event.main.off": "A fact without its main record: {who} – {fact}",
  "log.event.recite": "The record the fact was taken from is cited again: {who} – {fact}",
  "log.person.uncite": "A record no longer cited for {who}",
  "log.family.uncite": "A record no longer cited for the family {who}",
  "log.event.retract": "Withdrawn: {who} – {fact}",
  "log.source.add": "Record from a source: {name}",
  "log.source.edit": "Record changed: {name}",
  "log.source.confirm": "Transcript confirmed by the user: {name} — not the original record with primary information, its facts at most probable",
  "log.source.confirm.proves": "Transcript confirmed by the user: {name} — the original record with primary information, a fact of it may be proven",
  "log.source.unconfirm": "Confirmation of the transcript taken back: {name}",
  "log.search.found": "Searched, found: {name}",
  "log.search.negative": "Searched, nothing there: {name}",
  "log.search.partial": "Searched, found in part: {name}",
  "log.search.inconclusive": "Searched, not clear: {name}",
  "log.recordset.add": "New book: {name}",
  "log.recordset.edit": "Book changed: {name}",
  "log.recordset.calibrate": "Which years are where in the book: {name}",
  "log.media": "New images: {name} (images {images})",
  "log.media.one": "New image: {name} (image {image})",
  "log.media.loose": "New images: {n}",
  "log.media.part.one": "Part of an image fetched sharper: {name} (image {image})",
  "log.media.part": "Parts of images fetched sharper: {name} (images {images})",
  "log.media.part.loose": "Parts of images fetched sharper: {n}",
  "log.net.cap": "The archive {host} nearly at its hourly limit: {used} of {cap} requests an hour used, the next free at {time}; meanwhile the research goes on with what is here",
  "log.net.refused": "The archive {host} refused the requests (HTTP {status}) — strom leaves it alone until {time}",
  "log.net.refused.client": "The archive {host} refused strom's automated access — images by hand; to lift it: strom allow host {host} --unblock",
  "log.net.refused.login": "The archive {host} refused the login of {connector} — the login to be saved again: strom login {connector}",
  "log.reading": "Read through: {name} (images {images})",
  "log.task.add": "New task: {name}",
  "log.task.done": "Done: {name}",
  "log.task.park": "Put aside: {name}",
  "log.task.drop": "Dropped: {name}",
  "log.task.wait": "Waits for an answer: {name}",
  "log.task.hand": "Handed over: {name}",
  "log.task.back": "Taken back after a hand-over: {name}",
  "log.task.open": "A task from another research opened: {name}",
  "log.task.accept": "Result taken in: {name}",
  "log.task.accept.undo": "Taking in of a result undone: {name}",
  "log.task.return": "Result written: {name}",
  "log.task.wake": "Back to the agent: {name}",
  "log.task.edit": "Task changed: {name}",
  "log.task.sent": "Request sent: {name}",
  "log.task.unsent": "Not sent after all: {name}",
  "log.task.sent.date": "Day the request was sent put right: {name}",
  "log.task.file": "File {inputs} came for the task, back to the agent: {name}",
  "log.task.answer": "Answer added for the agent: {name}",
  "log.task.answer.edit": "Answer set right: {name}",
  "log.task.answer.undo": "Answer taken back, waits again: {name}",
  "log.task.file.follows": "File {inputs} came for the task, its answer follows: {name}",
  "log.task.bulk.next": "{n, plural, one {# task} other {# tasks}} next in the queue",
  "log.task.bulk.last": "{n, plural, one {# task} other {# tasks}} at the end of the queue",
  "log.task.bulk.default": "{n, plural, one {# task} other {# tasks}} back in the queue's own order",
  "log.task.bulk.restore": "{n, plural, one {# task} other {# tasks}} in the queue's order as before",
  "log.task.bulk.back": "Back as before: {n, plural, one {# task} other {# tasks}}",
  "log.task.bulk.park": "Put aside: {n, plural, one {# task} other {# tasks}}",
  "log.task.bulk.drop": "Dropped: {n, plural, one {# task} other {# tasks}}",
  "log.task.bulk.wake": "Back in the queue: {n, plural, one {# task} other {# tasks}}",
  "wait.group.family": "Family",
  "wait.group.other": "Other",
  "wait.group.stories": "Stories",
  // a task handed over to another person or computer (core/handover.ts): what it waits on
  "wait.group.handed": "Handed over",
  "handed.on": "handed to {to} {day}",
  "handed.done": "done by {to}",
  "handed.result": "Result from {to}: {result}",
  "handed.left": "Not finished by {to}, what is left: {left}",
  "handed.answer": "Answered at {to}: {asked} — {answer}",
  // (words put into records: a file written out carries them, so whose the result is they do not say)
  "handed.proposal": "Result {n} of {task}",
  "handed.other": "Otherwise in the result of {task} – {field}: {value}",
  "handed.words": "From {to}, nothing rewritten by it:\n{words}",
  "handed.back": "To take back, proposed in the result of {task}: {what}",
  "handed.back.why": "To take back, proposed in the result of {task}: {what} – {reason}",
  "handed.same": "Are {a} and {b} one person?",
  "handed.same.one": "They are one person",
  "handed.same.two": "They are two people",
  "wait.group.connectors": "Downloaders",
  "browser.wait": "images {images} of {book}, saved by the agent's browser from {url}",
  "browser.save.other": "the browser's tab shows another image than {n}, nothing was saved",
  "browser.wait.held": "downloading several files from {host} to be allowed in the browser — in the profile the agent works in, once (the icon at the right end of the address bar): the browser held back image {n} of {book}, saved by the agent from {url} (images {images})",
  "browser.wait.hand": "images {images} of {book} to be saved by hand from {url} into the task's folder",
  "browser.wait.stopped": "saving through the agent's browser stopped at image {n} of {book}: the agent's session ended — the next session goes on with it; or images {images} to be saved by hand from {url} into the task's folder",
  "browser.wait.goes": "saving images {images} of {book} through the agent's browser stopped at image {n} ({url}) — it goes on by itself",
  "browser.later": "put aside until {time}, tried again by itself then — images {images} of {book} not saved through the agent's browser (tries: {n})",
  "browser.later.held": "put aside until {time}, tried again by itself then — the browser held back the files from {host}: images {images} of {book} not saved (tries: {n})",
  "browser.later.hand": "images {images} can be saved by hand meanwhile too: page {url}, folder {dir}",
  "browser.later.hand.folder": "images {images} can be saved by hand meanwhile too: folder {dir}",
  "browser.gaveup": "images {images} of {book} to be saved by hand from {url} into the task's folder: nothing saved through the agent's browser (tries: {n}, since {since})",
  "browser.gaveup.held": "downloading several files from {host} to be allowed in the browser — in the profile the agent works in, once (the icon at the right end of the address bar); or images {images} of {book} to be saved by hand from {url} into the task's folder: the browser held them back every time (tries: {n}, since {since})",
  "retry.held": "the browser held back the downloads from {host} — downloading several files to be allowed in the profile the agent works in (the icon at the right end of the address bar), then back to the agent",
  "retry.stopped": "saving through the agent's browser stopped — the agent's session ended mid-way",
  "retry.refused": "{archive}: the archive refused the agent's browser — the images to be saved by hand",
  "retry.ready": "the agent's browser reaches {archive} now — it saves the images itself",
  "retry.web": "the agent's browser reaches {archive} now — it looks there itself",
  "retry.aside": "files of {book} set aside ({n}) — the agent now decides itself which is the image",
  "browser.none": "the agent's browser — none connected now; the task comes back by itself once it opens a page in this research",
  "browser.none.later": "put aside until {time}, tried again then — no browser of the agent's was connected (tries: {n}); at once when it opens a page in this research",
  "browser.none.archive": "put aside until the agent's browser is there — {title} lets its images out only through a browser; if none is there by {time}, What waits asks for it",
  "browser.none.gaveup": "the agent's browser — none connected (tries in all: {n}, since {since}); the task comes back by itself once it opens a page in this research",
  "archive.silent.later": "put aside until {time}, tried again then — {host} did not answer (tries: {n})",
  "archive.silent.gaveup": "{reason} ({host} does not answer; tries in all: {n}, since {since})",
  "archive.silent.look": "to look whether the archive's pages open in a browser",
  "archive.asleep.later": "put aside until {time}, tried again then — {host} does not answer now, or asked to slow down",
  "browser.which": "Which browser is the agent to use: {names}? (none of them is on this computer; the answer is kept for this computer)",
  "retry.browser": "the agent's browser — it goes on once connected",
  "retry.noext": "the Claude in Chrome extension is connected in no browser — the images saved by the agent only with it",
  "retry.agent": "strom does not keep the browser of {agent} — the images saved by the agent only through Claude Code with the Claude in Chrome extension",
  "retry.screen": "the agent's browser reaches {archive} now — only read from the screen, no image is saved",
  "retry.screen.note": "only read from the screen, no image is saved",
  "retry.again.held": "tried again {time}, held back again",
  "retry.again": "tried again {time}, waits again",
  "retry.note": "returned to the agent from What waits; it waited on: {on}",
  "retry.note.app": "returned to the agent from What waits in the Strom app; it waited on: {on}",
  "retry.note.resumed": "back to the agent: the session that saved its images through the browser ended mid-way — the next one saves them",
  "wait.group.app": "The Strom app",
  "wait.group.tune": "The reading of scans",
  "wait.group.aside": "Images saved by hand",
  "wait.group.conflicts": "Conflicts to decide",
  "wait.group.places": "Places to identify",
  "wait.group.branches": "Branches off the lines",
  "wait.group.hypotheses": "Hypotheses to decide",
  "wait.group.review": "Tasks to look at again",
  "wait.group.proven": "Certainty to look at",
  "log.session.start": "The agent began: {name}",
  "log.session.close": "The agent finished: {name}",
  "log.lesson.add": "Learned: {name}",
  "log.lesson.edit": "Lesson corrected: {name}",
  "log.hypothesis.add": "A question weighed: {name}",
  "log.hypothesis.argue": "Weighed further: {name}",
  "log.hypothesis.link": "What a variant would connect: {name}",
  "log.hypothesis.variant": "Another possibility weighed: {name}",
  "log.hypothesis.decide": "Decided: {name}",
  "log.hypothesis.propose": "Proposed how to decide: {name}",
  "log.hypothesis.decide.agent": "{id} decided by the agent: {variant} – {decision}",
  "log.hypothesis.abandon.agent": "{id} abandoned by the agent: {decision}",
  "log.hypothesis.reopen": "Open again: {name}",
  "log.hypothesis.decide.app": "{id} decided in the Strom app: {variant} – {decision}",
  "log.hypothesis.abandon.app": "{id} decided in the Strom app: none of the variants holds – {decision}",
  "log.hypothesis.reopen.app": "{id} opened again in the Strom app: {decision}",
  "log.hypothesis.keep": "Left as it was: {name}",
  "log.hypothesis.move": "A child moved by the decision: {name}",
  "log.conflict.add": "The records disagree: {name}",
  "log.conflict.resolve": "Disagreement settled: {name}",
  "log.conflict.leave": "Disagreement left to the agent: {name}",
  "log.conflict.decided": "Disagreement decided: {name} – {reasoning}",
  "log.conflict.decided.removed": "Disagreement decided: {name} – {reasoning} → removed from the tree",
  "log.conflict.decided.restored": "Disagreement decided: {name} – {reasoning} → back in the tree",
  "log.conflict.edit": "The edit in the disagreement now: {name}",
  "log.conflict.settle": "An agent's proposal holds now, closed: {name}",
  "log.place.add": "New place: {name}",
  "log.place.edit": "Place refined: {name}",
  "log.repository.add": "New archive: {name}",
  "log.repository.edit": "Archive changed: {name}",
  "log.story.set": "Story: {who}",
  "log.story.approve": "Story approved: {who}",
  "log.story.discard": "The new version of the story not wanted, the approved one stays: {who}",
  "log.story.retract": "Story taken off: {who}",
  "log.story.restore": "Story put back: {who}",
  "log.note.add": "Note: {name}",
  "log.input.add": "Material from the family: {name}",
  "log.input.sync": "Family tree taken in: {name}",
  "log.name.add": "Name recorded: {name} – {who}",
  "log.input.done": "Material gone through: {name}",
  "log.input.cited": "Notes at the citations taken as sources: {name}",
  "log.input.files": "Images and documents it names taken in: {name}",
  "log.person.restore": "Back again: {who}",
  "log.family.retract": "Family withdrawn: {who}",
  "log.source.retract": "Record withdrawn: {name}",
  "log.source.deleted": "Source withdrawn: {name} [{id}] – {cites, plural, one {# citation} other {# citations}}, {stories, plural, one {# story} other {# stories}}",
  "log.source.restored": "Source restored: {name} [{id}] – {cites, plural, one {# citation} other {# citations}} back",
  "log.conflict.keep": "Decision stands without the withdrawn source: {name}",
  "source.retracted.task": "source withdrawn ({id})",
  "log.place.retract": "Place withdrawn: {name}",
  "log.repository.retract": "Archive withdrawn: {name}",
  "log.name.remove": "Name taken off: {name} – {who}",
  "log.note.remove": "Note taken off: \"{note}\" – {name}",
  "log.note.edit": "Note corrected: {name}",
  "log.name.retract": "Name retracted: {name} – {who}",
  "log.name.restore": "Name put back: {name} – {who}",
  "log.name.primary": "Shown by the name: {name} – {who}",
  "log.name.primary.clear": "Shown by the birth name again: {name} – {who}",
  "log.name.primary.both": "Shown by both surnames: {name} – {who}",
  "log.name.now": "The name after the marriage now: {name} – {who}",
  "log.note.retract": "Note retracted: {name}",
  "log.note.restore": "Note put back: {name}",
  "log.event.status": "How sure a fact is, changed: {who} – {fact}",
  "log.event.restore": "A fact back again: {who} – {fact}",
  "log.input.sync.undo": "Family tree taken back: {name}",
  "log.input.app": "Edits sent from the Strom app",
  "log.input.app.undo": "Edits from the Strom app taken back",
  "log.research.add": "New direction of the research: {name}",
  "log.research.edit": "Direction changed: {name}",
  "log.research.pause": "Direction paused: {name}",
  "log.research.resume": "Direction taken up again: {name}",
  "log.research.done": "Direction ended: {name}",
  "log.mode.archive": "The research is now a Strom archive",
  "log.mode.research": "Research switched on again",
  "log.reading.loose": "Images read through: {n}",
  "log.clips": "Entries marked on their scans: {n} of {total}",
  "log.transcripts": "Entries transcribed from their cut-outs: {n} of {total}",
  "log.tree.create": "Research begun: {name}",
  "log.repair": "The data put back as they were last sealed",
  "log.chat.saved": "Saved after a conversation with the agent",
  "log.migrate": "The family tree's data brought up to date for a newer strom",
  "log.setting": "Setting of the research changed: {key}",
  "log.setting.on": "Turned on in the research: {name}",
  "log.setting.off": "Turned off in the research: {name}",
  "log.setting.to": "Setting of the research changed: {name} – {value}",
  "log.setting.default": "Setting of the research back to its default: {name}",
  "log.setting.name.lang": "Language of the research",
  "log.setting.name.agent": "Agent of the research",
  "log.setting.name.model.lead": "Model of the research",
  "log.setting.name.model.vision": "Model for reading the scans",
  "log.setting.name.model.text": "Model for texts",
  "log.setting.name.model.cheap": "Model for simple work",
  "log.setting.name.model.effort": "Effort of the agent's model",
  "log.setting.name.brief.budget": "Size of the agent's brief",
  "log.setting.name.run.minutes": "Minutes of the agent's work per task",
  "log.setting.name.read.parallel": "Readers at the same time",
  "log.setting.name.web.perHost": "Downloads from one website at the same time",
  "log.setting.name.queue.strategy": "Order of the tasks",
  "log.setting.name.queue.offLine": "Families off the tree",
  "log.setting.name.queue.offLineShare": "Share of the work on families off the tree",
  "log.setting.name.queue.suggestLines": "Suggestions of new lines of the research",
  "log.setting.name.queue.suggestTasks": "Tasks suggested at most",
  "log.setting.name.queue.sameBook": "Tasks of one book one after another",
  "log.setting.name.search.ageMargin": "Margin of years in a search",
  "log.setting.name.books.minTasks": "Tasks a book needs to be offered to download",
  "log.setting.name.queue.suggestPersons": "People suggested at most",
  "log.setting.name.queue.suggestAgainDays": "Days before a closed suggestion of a line comes back",
  "log.setting.name.gedcom.for": "GEDCOM files written",
  "log.setting.name.gedcom.living": "Protection of the living in GEDCOM files going out",
  "log.setting.name.stories": "Stories",
  "log.setting.name.stories.sources": "Sources beyond the registers before a story",
  "log.setting.name.stories.history": "History of the places in the stories",
  "log.setting.name.sync.edits": "Changes from the Strom app where the research changed the value since",
  "log.setting.name.sync.review": "Review of what comes from the Strom app",
  "log.setting.name.sync.importAsk": "People of one send from the Strom app before asking whether they came from a family tree",
  "log.setting.name.read.sourceTask": "A new reading that differs from the transcript",
  "log.setting.name.hypotheses.decide": "Who decides hypotheses and tasks to look at again",
  "log.setting.name.main.person": "Main person of the tree",
  "log.setting.name.excerpts.quality": "Quality of the cut-outs for the Strom app",
  "log.setting.name.excerpts.for": "Whose entries get their cut-out in the Strom app",
  "log.setting.name.excerpts.mb": "Size of the file with cut-outs at most",
  "log.setting.name.strom.version": "Version of the Strom app",
  "log.setting.name.agent.browser": "The agent's browser",
  "log.setting.name.agent.addons": "The agent's own add-ons in work alone",
  "log.setting.name.experiments.history": "History of the regions",
  "log.setting.name.experiments.placeHistory": "History of a place when asked for",
  "log.setting.name.history.kinds": "Kinds of events looked for in the history",
  "log.setting.name.experiments.historyPlaces": "History of every place, one at a time",
  "log.setting.name.experiments.historyMode": "How the history is looked for",
  "log.setting.value.experiments.historyMode.auto": "by itself",
  "log.setting.value.experiments.historyMode.planned": "only what is planned",
  "log.setting.name.experiments.historyPace": "How often the history is looked for",
  "log.setting.name.intake.auto": "Files sent to the research gone through by the agent",
  "log.setting.name.sort.confirm": "Question before the material is sorted",
  "log.setting.name.census": "Census records",
  "log.setting.name.houses": "House history",
  "log.setting.name.houses.look": "House look",
  "log.setting.name.houses.privatePictures": "Pictures without a free licence, for private use",
  "log.setting.name.regions.auto": "Frames of people and houses proposed on photos",
  "log.setting.name.read.together": "More questions in one reading",
  "log.setting.value.read.sourceTask.ask": "ask first",
  "log.setting.value.read.sourceTask.always": "a task at once",
  "log.setting.value.read.sourceTask.never": "only kept",
  "log.setting.value.hypotheses.decide.person": "the person",
  "log.setting.value.hypotheses.decide.agent": "the agent",
  "log.setting.value.sync.edits.conflict": "as conflicts",
  "log.setting.value.sync.edits.user": "taken as the person's own",
  "log.setting.value.gedcom.for.both": "both",
  "log.setting.value.gedcom.for.standard": "standard only",
  "log.setting.value.gedcom.for.strom": "for the Strom app only",
  "log.setting.value.gedcom.living.full": "full data",
  "log.setting.value.gedcom.living.initials": "initials + birth year",
  "log.setting.value.gedcom.living.surname": "surname only",
  "log.setting.value.gedcom.living.hidden": "hide names",
  "log.setting.value.gedcom.living.omit": "leave out the living",
  "log.setting.value.agent.browser.archives": "only for archives through the browser",
  "log.setting.value.agent.browser.always": "always",
  "log.image": "{name}, image {image}",
  "log.media.edit": "Image changed: {name}",
  "log.media.retract": "Image withdrawn: {name}",
  "log.media.renumber": "Image number set right: {name}",
  "log.input.edit": "Material added to: {name}",
  "log.input.skip": "Material put aside as of no use: {name}",
  "log.input.sort": "Material sorted: {name}",
  "log.record.edit": "Changed: {name}",
  "log.undo.names": "{line} (with {id} of the task)",
  "log.undo.outside": "Changed outside strom: {id}",
  "log.undo.schema": "The research's data brought to a newer format since",
  "surname.suggest.person": "One person is written as {forms} in the records.",
  "surname.suggest.phonetic": "{forms}: one sound written differently ({keys}), at the same place in the same years.",
  "surname.suggest.spelling": "{forms}: another spelling ({keys}) at the same place in the same years.",
  "surname.key.double": "a doubled letter",
  "surname.key.diacritics": "accents",
  "log.surname.group": "Surname forms of one family: {forms}",
  "log.surname.ungroup": "Surname forms apart: {forms}",
  "log.surname.reject": "Surname forms of no one family: {forms}",
  "log.surname.unreject": "Surname forms may be suggested again: {forms}",
  "log.surname.undo": "Surname forms put back as they were",
  "log.occupation.add": "Occupation forms added: {forms}",
  "log.occupation.remove": "Occupation forms taken out: {forms}",
  "log.lineage.founder": "Begins a lineage of their own: {who}",
  "log.lineage.nocarry": "Carries no lineage: {who}",
  "log.lineage.none": "Lineage as computed again: {who}",
  "log.lineage.undo": "Lineage put back as it was: {who}",
  "log.lineage.name": "Name of the lineage at {who}: {name}",
  "log.lineage.name.none": "Name of the lineage at {who} removed",
  "log.lineage.name.undo": "Name of the lineage put back as it was: {who}",
  "log.offline.set": "Work off the lines, the branch of {who}: how it is researched",
  "log.offline.answer": "A line proposed for the branch of {who}: answered",
  "log.suggest.close": "A suggested line, {who}: closed",
  "log.suggest.reopen": "A suggested line, {who}: offered again",
  "log.participant.fix": "Names of godparents and witnesses set apart from their notes: {n}",
  "log.participant.unfix": "Names of godparents and witnesses put back as they were: {n}",
  "fix.appshape.resolution": "The research's value stays: {value}",
  "fix.appshape.reasoning": "The Strom app only sent it back in its own form ({value}): a period as a range, an age without its units of nothing. No edit.",
  "fix.appshape.added": "The same as {event}, sent back by the Strom app in its own form: no new fact.",
  "fix.appshape.undone": "Withdrawn again as the sync left it (fix app-shapes undone).",
  "log.appshape.fix": "Periods and ages sent back by the Strom app taken as they were in the research: {n}",
  "log.appshape.unfix": "Periods and ages of the Strom app put back as the syncs left them: {n}",
  "log.streetplace.fix": "Streets and house numbers taken out of the places of facts into their houses: {n}",
  "log.streetplace.unfix": "Places and houses of facts put back as they were: {n}",
  "log.tree.return": "Return to the state of {when}",
  "log.streetplace.towns": "Numbers after the name of a municipality answered (houses or not): {n}",
  "fix.contact.retracted": "A contact, not a residence: its e-mail is the person's contact (fix contact-residences).",
  "log.contact.fix": "E-mails out of residences moved to the contacts of the persons: {n}",
  "log.contact.unfix": "Residences of contacts put back as they were: {n}",
  "fix.childocc.retracted": "Not an occupation: \"{value}\" in a form's column of occupations of a child aged {age}; the record keeps it in its transcript ({sources}) (fix child-occupations).",
  "fix.childocc.retracted.none": "Not an occupation: \"{value}\" in a form's column of occupations of a child aged {age} (fix child-occupations).",
  "log.childocc.fix": "Columns of occupations of children withdrawn (no occupation): {n}",
  "log.childocc.unfix": "Occupations of children put back as they were: {n}",
  "log.housenumber.fix": "House numbers of facts set right: {n}",
  "log.housenumber.unfix": "House numbers of facts put back as they were: {n}",
  "log.housepeople.fix": "People of houses linked to the tree: {n}",
  "log.housepeople.unfix": "People of houses off the tree again: {n}",
  "log.factnumber.fix": "Facts given a number of their own (another fact had the same): {n}",
  "fix.editdecision.note": "Decided by an agent before strom {since}, though it was the user's to decide: {decided}. Opened again for the user's decision (fix edit-decisions).",
  "fix.appedits.reason": "Seen and changed in the Strom app, the research has not changed it since: such a change holds without a question from strom {since} (fix app-edits).",
  "fix.appedits.more": "A record says more of the same fact and nothing otherwise: filled in without a question from strom {since} (fix app-edits).",
  "fix.appedits.holds": "The value from the Strom app holds: {value}",
  "fix.appedits.filled": "Filled in from the record: {value}",
  "fix.appedits.shape": "The Strom app sent the same words in another place of the same fact; nothing was changed there (fix app-edits).",
  "fix.appedits.stays": "Stays as the research has it: {value}",
  "fix.appedits.undone": "The fix app-edits undone: the question is open again.",
  "log.editdecision.fix": "Disagreements with the user's own edits opened again for the user's decision: {n}",
  "log.editdecision.unfix": "Disagreements with the user's own edits closed again as they were decided: {n}",
  "log.appedits.fix": "Questions of changes in the Strom app closed: {n}",
  "log.appedits.unfix": "Questions of changes in the Strom app open again: {n}",
  "log.wokenwait.fix": "Tasks waiting for an answer, back in the queue by images of another book, set waiting again: {n}",
  "log.wokenwait.unfix": "Tasks set waiting again put back in the queue: {n}",
  "log.readers.fix": "Reader set right on {n, plural, one {# source} other {# sources}}: a write of the user alone is no reading",
  "log.readers.unfix": "Read by the user again: {n, plural, one {# source} other {# sources}}",
  "log.proven.fix": "Proven without the original → probable: {n, plural, one {# fact} other {# facts}}",
  "log.proven.fix.review": "Proven by the user without the original, to look at: {n, plural, one {# fact} other {# facts}}",
  "log.proven.unfix": "Proven again: {n, plural, one {# fact} other {# facts}}",
  "log.proven.keep": "Kept proven by the user without the original: {n, plural, one {# fact} other {# facts}}",
  "log.proven.lower": "Made probable by the user, proven without the original: {n, plural, one {# fact} other {# facts}}",
  "afterdeath.what": "Look into {name}: an event dated after the death ({year})",
  "afterdeath.wedding.what": "Look into {name}: a marriage dated after the death ({year})",
  "afterdeath.why": "The death: {death}. Dated after it: {event}. One of the dates is misread, or the records are of two people.",
  "afterdeath.done": "both records read again: a misread date corrected with its record, two people told apart, or a note why both dates hold",
  "afterdeath.fact": "{kind} {id} {date}{place} ({cites})",
  "afterdeath.fact.uncited": "{kind} {id} {date}{place} (no source cited)",
  "afterdeath.result.dismissed": "Marked no error ({event}): nothing to look into.",
  "afterdeath.result.gone": "{event} is no longer dated after the death: nothing to look into.",
  "log.quality.two": "Two people, not one: {persons}",
  "log.quality.afterdeath": "{persons}: dated after the death ({subject}), no error",
  "log.quality.dismiss": "Marked no error: {what}",
  "log.quality.undo": "No longer marked no error: {what}",
  "notes.left.what": "Check the note of {event} ({owner}): a send of the Strom app wrote there the note of a fact alike",
  "notes.left.why": "A send of the Strom app ({input}) wrote to {event} the note of another fact of the same kind, day and source; the note was changed since, so it was left as it is. The note before the send: {before}. What the send wrote: {wrote}. The note now: {now}",
  "notes.left.done": "the note of {event} says what is right of this fact (strom event show {event})",
  "notes.left.on": "Whether the note of {event} is right: a send of the Strom app wrote the note of a fact alike there, and it was changed since",
  "note.shorter.what": "The note of {who} at {event} ({owner}) from the Strom app is shorter than the research's: take it, or keep the research's?",
  "note.shorter.why": "The Strom app ({input}) sent at {event} a note of {who} that is only the beginning of the research's: an older app may have cut it, or it was shortened there. Nothing was taken. The note from the app: {sent}. The research's note: {whole}",
  "note.shorter.done": "the shorter note taken (strom sync note {task} take) or the research's kept (strom sync note {task} keep), as answered",
  "note.shorter.on": "Whether the shorter note of {who} at {event} from the Strom app is taken, or the research's kept",
  "note.shorter.taken": "The shorter note of {who} at {event} from the Strom app taken",
  "note.shorter.kept": "The research's note of {who} at {event} kept",
  "proposal.what": "A new wording proposed for the transcript of {source} ({title}): taken, or the transcript kept",
  "proposal.why": "The transcript of {source} is the person's own reading ({read}); the research does not change it and proposes another wording instead ({by}). The proposed wording: {text}",
  "proposal.done": "the proposed wording taken as the transcript of {source}, or the transcript kept as it is",
  "proposal.on": "Which wording of the transcript of {source} stands: the proposed one, or the transcript as it is",
  "proposal.note": "A new wording of the transcript proposed ({by}): {text}",
  "proposal.note.task": "Another wording proposed ({by}): {text}",
  "proposal.result.taken": "The proposed wording taken as the transcript of {source}",
  "proposal.result.kept": "The transcript of {source} kept; the proposed wording declined",
  "proposal.read.hand": "typed by hand",
  "proposal.read.confirm": "confirmed in the Strom app",
  "proposal.read.earlier": "read before",
  "wait.group.transcripts": "Transcripts to decide",
  // why a thing that waits helps most (core/waitgain.ts): its parts, joined by " · "
  "wait.gain.parents": "a new generation: the parents of {name}",
  "wait.gain.father": "a new generation: the father of {name}",
  "wait.gain.mother": "a new generation: the mother of {name}",
  "wait.gain.line": "the direct line",
  "wait.gain.unblocks": "unblocks {n, plural, one {# task} other {# tasks}}",
  // the agent's proposal to switch census records on (spec 106, strom census propose); its result once switched on
  "census.propose.what": "Census records could help this research: {why} They can be switched on in the settings of this research.",
  "census.propose.who": "Census records could help with {who}: {why} They can be switched on in the settings of this research.",
  "census.propose.done": "Census records switched on",
  "census.propose.on": "The person's decision: census records switched on in the settings of this research, or not",
  "census.propose.when": "census records switched on in the settings of this research, or the proposal declined",
  "census.propose.session": "Census records proposed to be switched on ({task}).",
  "census.propose.where": "the settings of this research (census records)",
  // the roles of GEDCOM 7 (ROLE under an ASSO) the research has none of: a participant "other", said so in its note
  "role.child": "child",
  "role.father": "father",
  "role.friend": "friend",
  "role.husband": "husband",
  "role.mother": "mother",
  "role.multiple": "several roles",
  "role.neighbour": "neighbour",
  "role.parent": "parent",
  "role.spouse": "spouse",
  "role.wife": "wife",
  // a person's own event of a role at another's (the Strom app's "godparent", "weddingWitness"): its name
  "event.godparent": "Godparent",
  "event.weddingWitness": "Wedding witness",
  // the tree check (spec 091): the task of the AI checks, the task of an accepted finding, the checks' names
  "health.what": "Tree check {id}: {checks}",
  "health.where": "the records of {scope} (the check's catalog and rules: strom brief)",
  "health.why": "Asked for: the tree check {checks} of {scope}, read only — each finding proposed for the user to accept or dismiss",
  "health.why.changed": "Asked for: the tree check {checks} of what changed in {scope} since the check {since}, read only — each finding proposed for the user to accept or dismiss",
  "health.done": "each check gone through (strom audit checked), each finding written with its proof (strom audit add), the summary and the order of the steps written (strom audit summary, strom audit order) — nothing of the tree changed",
  "health.scope.tree": "the whole tree",
  "health.scope.line": "the line {name}",
  "health.scope.person": "{name}",
  "audit.why": "The tree check {run} found ({check}): {what}",
  "audit.where": "the records of the finding: {records}",
  "audit.done.suggest": "{fix} — proposed to the user only (the user's values and the family tree's are never changed)",
  "audit.type.A": "stories and notes against the facts",
  "audit.type.B": "hypotheses, conflicts and tasks the data decided",
  "audit.type.C": "transfers and imports left unfinished",
  "audit.type.D": "places written differently",
  "audit.type.E": "possible duplicates",
  "audit.type.F": "facts whose record speaks of another",
  "audit.type.G": "where to search next",
  "audit.type.H": "sources",
  "audit.type.I": "names in the family",
  "audit.type.J": "families and gaps",
  "audit.type.K": "life and time in the texts",
  "audit.type.L": "houses",
} as const;

export type PhraseKey = keyof typeof PHRASES;

/**
 * The languages the relations of a census household are said in (spec 106 K3.1): the research's language, else English.
 * Kept here whole, one table, so every language has every word (a word missing in one would be English in the midst of
 * another language's).
 */
export const HOUSEHOLD_LANGS = ["en", "cs", "de", "pl"] as const;
type HouseholdLang = (typeof HOUSEHOLD_LANGS)[number];

/**
 * The fixed words of a member's relation to the head of a census household (`_ROLE` of each copy), per language — the
 * head always said. A pair told by sex (`-m`/`-f`) is one relation of a man and of a woman; English says some alike
 * ("servant"). The sheet's own wording ("Sohn", "Dienstmagd") stays in the citation's quote; a relation none of these
 * says is written as the agent gives it ("foster child of the widow").
 */
export const HOUSEHOLD_ROLES: Readonly<Record<string, Readonly<Record<HouseholdLang, string>>>> = {
  head: { en: "head of household", cs: "hlava domácnosti", de: "Haushaltsvorstand", pl: "głowa gospodarstwa domowego" },
  wife: { en: "wife", cs: "manželka", de: "Ehefrau", pl: "żona" },
  husband: { en: "husband", cs: "manžel", de: "Ehemann", pl: "mąż" },
  son: { en: "son", cs: "syn", de: "Sohn", pl: "syn" },
  daughter: { en: "daughter", cs: "dcera", de: "Tochter", pl: "córka" },
  father: { en: "father", cs: "otec", de: "Vater", pl: "ojciec" },
  mother: { en: "mother", cs: "matka", de: "Mutter", pl: "matka" },
  "father-in-law": { en: "father-in-law", cs: "tchán", de: "Schwiegervater", pl: "teść" },
  "mother-in-law": { en: "mother-in-law", cs: "tchyně", de: "Schwiegermutter", pl: "teściowa" },
  "son-in-law": { en: "son-in-law", cs: "zeť", de: "Schwiegersohn", pl: "zięć" },
  "daughter-in-law": { en: "daughter-in-law", cs: "snacha", de: "Schwiegertochter", pl: "synowa" },
  grandson: { en: "grandson", cs: "vnuk", de: "Enkel", pl: "wnuk" },
  granddaughter: { en: "granddaughter", cs: "vnučka", de: "Enkelin", pl: "wnuczka" },
  brother: { en: "brother", cs: "bratr", de: "Bruder", pl: "brat" },
  sister: { en: "sister", cs: "sestra", de: "Schwester", pl: "siostra" },
  stepson: { en: "stepson", cs: "nevlastní syn", de: "Stiefsohn", pl: "pasierb" },
  stepdaughter: { en: "stepdaughter", cs: "nevlastní dcera", de: "Stieftochter", pl: "pasierbica" },
  "foster-m": { en: "foster child", cs: "schovanec", de: "Ziehsohn", pl: "wychowanek" },
  "foster-f": { en: "foster child", cs: "schovanka", de: "Ziehtochter", pl: "wychowanica" },
  "relative-m": { en: "relative", cs: "příbuzný", de: "Verwandter", pl: "krewny" },
  "relative-f": { en: "relative", cs: "příbuzná", de: "Verwandte", pl: "krewna" },
  "servant-m": { en: "servant", cs: "sluha", de: "Diener", pl: "służący" },
  "servant-f": { en: "servant", cs: "služka", de: "Dienstmagd", pl: "służąca" },
  farmhand: { en: "farmhand", cs: "čeledín", de: "Knecht", pl: "parobek" },
  maid: { en: "maid", cs: "děvečka", de: "Magd", pl: "dziewka" },
  "lodger-m": { en: "lodger", cs: "nájemník", de: "Mieter", pl: "lokator" },
  "lodger-f": { en: "lodger", cs: "nájemnice", de: "Mieterin", pl: "lokatorka" },
  "inmate-m": { en: "inmate", cs: "podruh", de: "Inwohner", pl: "komornik" },
  "inmate-f": { en: "inmate", cs: "podruhyně", de: "Inwohnerin", pl: "komornica" },
  "retired-m": { en: "retired farmer", cs: "výměnkář", de: "Ausgedinger", pl: "dożywotnik" },
  "retired-f": { en: "retired farmer", cs: "výměnkářka", de: "Ausgedingerin", pl: "dożywotniczka" },
  apprentice: { en: "apprentice", cs: "učeň", de: "Lehrling", pl: "uczeń" },
  journeyman: { en: "journeyman", cs: "tovaryš", de: "Geselle", pl: "czeladnik" },
};

/**
 * More words a relation is given in — the forms' own words of their time and the readers' (never written: a relation
 * is written in the fixed word of HOUSEHOLD_ROLES). Any language; compared without accents.
 */
export const HOUSEHOLD_ROLES_ALSO: Readonly<Record<string, readonly string[]>> = {
  head: ["head of the household", "head of family", "přednosta", "přednosta domácnosti", "hlava rodiny", "Haushaltungsvorstand", "Haushaltsvorstand", "Familienhaupt", "głowa rodziny", "głowa domu"],
  wife: ["Gattin"],
  husband: ["Gatte"],
};

/**
 * Words after a relation that say only whom it is to, or where — "manželka přednosty", "son of the head", "Tochter
 * des Haushaltungsvorstandes": the relation is the words before them. Any language; compared without accents.
 */
export const HOUSEHOLD_OF_HEAD: readonly string[] = [
  "of the head",
  "of the head of household",
  "of the head of the household",
  "of household head",
  "in the household",
  "přednosty",
  "přednosty domácnosti",
  "hlavy domácnosti",
  "hlavy rodiny",
  "v domácnosti",
  "des Haushaltungsvorstandes",
  "des Haushaltungsvorstands",
  "des Haushaltsvorstands",
  "des Haushaltsvorstandes",
  "des Vorstandes",
  "im Haushalt",
  "głowy gospodarstwa domowego",
  "głowy rodziny",
  "głowy domu",
  "w gospodarstwie domowym",
];

/** What a household's note says of the people in it who are not in the tree (K3.2), per language. */
const HOUSEHOLD_OTHERS: Readonly<Record<HouseholdLang, string>> = {
  en: "Also in the household: {others}",
  cs: "V domácnosti dále: {others}",
  de: "Außerdem im Haushalt: {others}",
  pl: "Ponadto w gospodarstwie domowym: {others}",
};

const householdLang = (lang: string): HouseholdLang => ((HOUSEHOLD_LANGS as readonly string[]).includes(lang) ? (lang as HouseholdLang) : "en");

/** A relation of a household in the research's language (another language: English). */
export function householdRole(lang: string, key: string): string | undefined {
  return HOUSEHOLD_ROLES[key]?.[householdLang(lang)];
}

/** The line of a household's note naming the people not in the tree, in the research's language. */
export function householdOthers(lang: string, others: string): string {
  return fill(HOUSEHOLD_OTHERS[householdLang(lang)], { others });
}

const catalogs = new Map<string, Record<string, string>>();

/**
 * The catalog of a language (assets/lang/<code>.json); empty when there is none.
 * It holds these phrases and the texts a person reads in the guided menu (ui.*, src/cli/ui.ts).
 */
export function catalog(lang: string): Record<string, string> {
  if (!/^[a-z]{2,3}$/.test(lang) || lang === "en") return {};
  if (!catalogs.has(lang)) {
    let parsed: Record<string, string> = {};
    try {
      parsed = JSON.parse(readAsset("lang", `${lang}.json`) ?? "{}");
    } catch {
      // a broken catalog must not stop the research: English it is
    }
    catalogs.set(lang, parsed);
  }
  return catalogs.get(lang)!;
}

/** The languages strom speaks: English and each with a catalog (assets/lang/<code>.json). */
export function catalogLangs(): string[] {
  let codes: string[] = [];
  try {
    codes = fs.readdirSync(assetPath("lang")).flatMap((f) => (/^[a-z]{2,3}\.json$/u.test(f) ? [f.slice(0, -5)] : []));
  } catch {
    // English alone
  }
  return ["en", ...codes.filter((c) => c !== "en").sort()];
}

/** The command this strom is started with (a second installation's own: strom-beta): what {strom} in a text says. */
let commandName = "strom";
export function sayCommandAs(name: string): void {
  commandName = name;
}

/**
 * A piece of a template: its words, a {value}, the number of the plural it stands in (#), or a plural — the subset of
 * ICU MessageFormat translators know: {n, plural, =0 {no task} one {# task} other {# tasks}}. A branch is picked by an
 * exact =N first, then by the language's plural category (Intl.PluralRules: cs one/few/many/other, en and de
 * one/other), else other; a branch may hold {values} and plurals of its own.
 */
type Part = string | { value: string } | { hash: true } | { plural: string; branches: [string, Part[]][]; source: string };

const SIMPLE = /\{(\w+)\}/y;
const PLURAL = /\{(\w+)\s*,\s*plural\s*,/y;
const SELECTOR = /\s*(=\d+(?:\.\d+)?|\w+)\s*\{/y;
const CLOSE = /\s*\}/y;

/** The pieces of a template from `at` to its end, or to the brace closing the branch it is in; null when malformed. */
function parseParts(t: string, at: number, inBranch: boolean): { parts: Part[]; end: number } | null {
  const parts: Part[] = [];
  let text = "";
  const flush = () => {
    if (text) parts.push(text);
    text = "";
  };
  let i = at;
  while (i < t.length) {
    const c = t[i]!;
    if (c === "}" && inBranch) {
      flush();
      return { parts, end: i };
    }
    if (c === "#" && inBranch) {
      flush();
      parts.push({ hash: true });
      i++;
      continue;
    }
    if (c === "{") {
      SIMPLE.lastIndex = i;
      const simple = SIMPLE.exec(t);
      if (simple) {
        flush();
        parts.push({ value: simple[1]! });
        i = SIMPLE.lastIndex;
        continue;
      }
      const plural = parsePlural(t, i);
      if (plural) {
        flush();
        parts.push(plural.part);
        i = plural.end;
        continue;
      }
    }
    text += c;
    i++;
  }
  if (inBranch) return null;
  flush();
  return { parts, end: i };
}

function parsePlural(t: string, at: number): { part: Part; end: number } | null {
  PLURAL.lastIndex = at;
  const head = PLURAL.exec(t);
  if (!head) return null;
  let i = PLURAL.lastIndex;
  const branches: [string, Part[]][] = [];
  for (;;) {
    CLOSE.lastIndex = i;
    if (CLOSE.exec(t)) {
      i = CLOSE.lastIndex;
      break;
    }
    SELECTOR.lastIndex = i;
    const sel = SELECTOR.exec(t);
    if (!sel) return null;
    const body = parseParts(t, SELECTOR.lastIndex, true);
    if (!body) return null;
    branches.push([sel[1]!, body.parts]);
    i = body.end + 1;
  }
  return branches.length ? { part: { plural: head[1]!, branches, source: t.slice(at, i) }, end: i } : null;
}

const parsed = new Map<string, Part[]>();
function partsOf(template: string): Part[] {
  let parts = parsed.get(template);
  if (!parts) {
    parts = parseParts(template, 0, false)!.parts;
    if (parsed.size >= 4000) parsed.clear(); // the catalogs' texts, a few thousand: never more held
    parsed.set(template, parts);
  }
  return parts;
}

const rules = new Map<string, Intl.PluralRules>();
function pluralRules(lang: string): Intl.PluralRules {
  let r = rules.get(lang);
  if (!r) {
    try {
      r = new Intl.PluralRules(lang);
    } catch {
      r = new Intl.PluralRules("en"); // not a language tag: English, as its texts are
    }
    rules.set(lang, r);
  }
  return r;
}

/** A value as a number for a plural: a number, or a string that is one ("5", "1.5"); anything else is none. */
function asNumber(v: string | number): number | undefined {
  if (typeof v === "number") return Number.isFinite(v) ? v : undefined;
  return /^\s*-?\d+(?:\.\d+)?\s*$/.test(v) ? Number(v) : undefined;
}

function branchOf(branches: [string, Part[]][], n: number | undefined, lang: string): Part[] {
  const pick = (sel: string) => branches.find(([s]) => s === sel)?.[1];
  if (n !== undefined) {
    const exact = branches.find(([s]) => s.startsWith("=") && Number(s.slice(1)) === n)?.[1];
    if (exact) return exact;
    const own = pick(pluralRules(lang).select(n));
    if (own) return own;
  }
  return pick("other") ?? branches.at(-1)![1];
}

function render(parts: Part[], values: Record<string, string | number>, lang: string, hash: string | undefined): string {
  let out = "";
  for (const p of parts) {
    if (typeof p === "string") out += p;
    else if ("hash" in p) out += hash ?? "#";
    else if ("value" in p) out += p.value in values ? String(values[p.value]) : p.value === "strom" ? commandName : `{${p.value}}`;
    else if (!(p.plural in values)) out += p.source; // like an unknown {name}: as it is
    else {
      const v = values[p.plural]!;
      out += render(branchOf(p.branches, asNumber(v), lang), values, lang, String(v));
    }
  }
  return out;
}

/**
 * A template with its {values} filled in (an unknown {name} stays as it is), each plural in the form `lang` says for
 * its number (a value that is no number: other). {strom}, unless given: the command this strom is started with — the
 * program to start where a text names it alone ("Start again with: {strom}"), also in a window of the system or a
 * file, which no output of a command passes.
 */
export function fill(template: string, values: Record<string, string | number>, lang = "en"): string {
  return render(partsOf(template), values, lang, undefined);
}

/** The names of the values a template takes — its {values} and the numbers of its plurals, each once, sorted. */
export function placeholdersOf(template: string): string[] {
  const names = new Set<string>();
  const walk = (parts: Part[]) => {
    for (const p of parts) {
      if (typeof p === "string" || "hash" in p) continue;
      if ("value" in p) names.add(p.value);
      else {
        names.add(p.plural);
        for (const [, b] of p.branches) walk(b);
      }
    }
  };
  walk(partsOf(template));
  return [...names].sort();
}

/** The plurals of a template: the value each counts and its branches' selectors (one, few, other, =0…). */
export function pluralsOf(template: string): { name: string; selectors: string[] }[] {
  const found: { name: string; selectors: string[] }[] = [];
  const walk = (parts: Part[]) => {
    for (const p of parts) {
      if (typeof p !== "string" && "plural" in p) {
        found.push({ name: p.plural, selectors: p.branches.map(([s]) => s) });
        for (const [, b] of p.branches) walk(b);
      }
    }
  };
  walk(partsOf(template));
  return found;
}

/** The words of a template with every branch of its plurals, without values or numbers — what a check of its words reads. */
export function wordsOf(template: string): string {
  const walk = (parts: Part[]): string =>
    parts.map((p) => (typeof p === "string" ? p : "plural" in p ? p.branches.map(([, b]) => walk(b)).join(" / ") : "")).join("");
  return walk(partsOf(template));
}

/** A text of a language's catalog, or the English one where the catalog has none (its plurals then English too). */
export function localized(lang: string, key: string, english: string, values: Record<string, string | number> = {}): string {
  const own = catalog(lang)[key];
  return typeof own === "string" && own ? fill(own, values, lang) : fill(english, values, "en");
}

/** A text in the research language, its {values} filled in. */
export function phrase(lang: string, key: PhraseKey, values: Record<string, string | number> = {}): string {
  return localized(lang, key, PHRASES[key], values);
}
