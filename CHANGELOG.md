# What's new in Strom Research

English · [Čeština](CHANGELOG.cs.md) · [Deutsch](CHANGELOG.de.md) · [Polski](CHANGELOG.pl.md)

The changes of each version in short. The full notes and the install lines are on
[GitHub Releases](https://github.com/ACiDekCZ/strom-research/releases).

## 1.49.0

*In preparation: the betas up to 1.49.0-beta.11. The section is complete with the release.*

*2027-01-02 · goes with the Strom app 3.44.0.*

- **A phone, a tablet or another computer does more:** a paired device on the home network can now do nearly all that
  the Strom app does with a research on this computer: answer the questions of a send, add a file to a waiting task or
  an original to a person, have pages of a document read, approve a story, open a hypothesis again or argue with it,
  start a new line, give the agent a task and take back what it changed. A request sent again after a lost connection is
  not written twice. A research founded later on this computer appears on the device by itself, with no new
  pairing. Consents, the settings of archives and pairing stay on the computer. The Strom app offers it from 3.44.0. A
  picture of a house chosen by hand in the app, with its cut, source and author, also reaches the other devices of the
  same research; a private one goes nowhere else.
- **A line of research takes only what belongs to it:** a line of descendants or of one question took tasks about
  anybody in the family tree; now it takes only those of its own people, and so do its tree check and its verification
  in bulk. Tasks about houses, books, sources and places go to the line whose people they serve; the others stay in the
  common queue, and a line that has run out of tasks says how many are there. A line of descendants now also looks by
  itself for marriages, further children and deaths that are missing, at most ten tasks at a time; never of anybody who
  may be alive, nor in the years archives usually still keep closed. Tasks an older version put into such a line by
  mistake leave it, and nothing is deleted.
- **What does not go just now is tried again by itself:** an image the agent's browser did not save, no browser
  connected, and an archive or a catalogue that does not answer no longer go to a person at once. strom goes on with
  other tasks and tries again after an hour, six hours and a day (`browser.again` in the settings). One task looks for
  the browser or tries a silent archive on behalf of all the others, and all come back once it works; a single
  question comes only after four tries and more than a day. The list of tasks shows what waits and when the next try
  comes. A login, a check whether a person is there, paid access and a refusal are still asked at once. Images can
  meanwhile be saved by hand: `strom task show` says from which page and into which folder.
- **A family tree of another program brings what stands at its citations:** the note and the transcript at a citation
  become a source at the same fact, marked as from another family tree and unverified. The images and PDFs the file
  names are taken in only once a person agrees to the folders shown; what is missing or not certain is listed. A family
  tree imported earlier: `strom input files I0001 --notes`, its images `strom input files I0001 --take`, with `--folder`
  when they are elsewhere on the computer.
- **Images in WebP, TIFF, GIF and BMP:** the agent and the readers now read them too, a TIFF of more pages page by page;
  the original stays as it is. An image cut off or damaged is not read, and strom says why. Excerpts of sources are cut
  out of these formats, of HEIC and of PDF as well, and one image that cannot be read no longer stops the family tree
  for the Strom app: only its excerpt is left out, and strom names the source and the image.
- **Books under the site they are really on:** a question about a site now stands under that site, not under the archive
  one of its books belongs to. Where a site only lists the books and has no images, *What waits* offers a task for the
  agent instead: to find each book's address at its own archive (`strom recordset catalog <site>`). Nothing is allowed
  by it.
- **The browser of Codex and own hooks are watched more closely:** after a click in Codex the agent goes on by whole
  addresses only, until strom reads the address of the page the click led to; on an archive's page it makes one step at
  a time. Codex asks once to confirm the new hook of strom (`/hooks` in Codex); until then the agent goes on by
  addresses only after each click, and `strom doctor` says whether the hook waits. An own hook whose files changed is
  not started until a person turns it on again with `strom hook on <name>`; hooks already on go on as they are, and one
  that is not on can be tried only by a person.
- **Smaller changes and fixes:** photos of the family tree that a connected phone has not loaded yet go on loading after
  an update of strom instead of being said to be missing. A source's note edited in the Strom app comes to the research,
  and `strom sync undo` takes it back. A family tree of tens of thousands of people is taken in: the import used to end
  with an error before anything was saved for good; the same file sent again is compared in seconds. When the Strom app
  hands such a tree over, it can tell how far the taking in is and how it ended; one that failed leaves nothing half
  done and can be handed over again to the same research. A very long note no longer holds up a send from the app, an
  event with a dot between its words ("tall · blue eyes") adds no extra note to the person, and text added after the
  line with the cause of a birth is not lost. A line of research can have a note for oneself (`strom research edit <G…>
  --own-note "<text>"`): no agent reads it and it is never passed on. A source read again from a photo lying on its side
  shows the right place of the page. `strom source add` names a source the research already has of the same book, kind,
  date and page. `strom house request` takes the new sources and the unfinished ones at once. Error messages on a paired
  device show no folders of the computer. A folder inside a research replaced by a link leading out of it is refused
  with an explanation. `strom doctor` is faster on a large research. A large tree sent to a research that has people
  already, or read by `strom sync --apply`, and ended on the way (the computer turned off, the program killed) is taken
  back whole at the next start, and sent again it makes nobody twice; until then `strom status` and `strom doctor` say
  so. A research moved from computer to computer more than once no longer fails its check for good after the second
  taking over, and its package can also be unpacked again on a computer where the research once was.
## 1.48.0

*2026-12-30 · goes with the Strom app 3.43.0.*

- **Houses: the sources of each region found by the research itself:** with *House history* on, the agent looks once
  for where the history of houses can be drawn from in each region where houses are researched (Bohemia, Moravia,
  Saxony…): addresses, topographies, cadastre, land registers, field names, aerial photos, pictures, house numbering.
  The list holds for all municipalities and houses of the region, and only its affected part is looked for again when
  needed, for example when a source stops answering. Only the houses of a region with no list yet wait for it. `strom
  house sources` shows the regions and their lists; `strom house sources find --region <region>` puts a region first in
  the queue, with *House history* off too. New starting sources come with strom for Saxony and Lesser Poland. A person
  can add a source of their own, set an address right or leave a source out, and choose which sources a house is
  researched by: those not gone through yet, only some, or all again (`strom house request A0001 --scope all`).
  Whether the agent goes through a source itself follows the settings of its site, as at an archive, so the scanned
  cadastral maps of the Czech surveying archive are now opened by the agent in the browser, sheet by sheet and slowly,
  and the place of the house is saved from them with its parcel numbers. What a person keeps for themselves stays
  theirs. The Strom app shows the regions, their sources and this choice from 3.43.0.
- **Houses: how much of a source was read, and a contradiction read again:** the old topographies the agent goes through
  for a Czech municipality now follow its land: Schaller and Sommer in Bohemia, Wolný and Vlastivěda moravská in
  Moravia, Kneifl and Ens in Silesia. Of each source gone through, `strom house show` says how much was read: the whole,
  only some years or pages, or a part. "Nothing found" holds only for what was read; a source that did not open or was
  read in part stays so in the list, and sources that came later stay new. A holder or a resident is written with the
  years, or with a plain word that they are not known. The method also tells a renumbering of houses from a move better.
  When a find elsewhere contradicts a source where nothing was found, it is written at the house and nothing is read
  again by itself. A person can have only that source and only the given years read once more (`strom house reread`, one
  session of the agent); what was found is written beside the contradiction and the earlier record stays.
  `--settled yes` marks the contradiction as settled, `--settled no` takes that back. The Strom app does both from
  3.43.0.
- **The relief of the terrain and the photos of the 1950s:** the map of a house in Czechia has a new layer in the Strom
  app, the relief of the terrain, where traces of a house that is gone may show. For a house with its own point on the
  map, the agent can save a view of the relief or of the aerial photos of the 1950s to the house's materials
  (`strom house add look-map A0001 --layer cz-relief`, or `cz-ortho-1950`). It is a guide only, never by itself a proof
  of where the house stood.
- **More questions in one reading:** several tasks often wait for one book, and each read it apart. With *More questions
  in one reading* on, the agent reading a book also asks the questions of up to four other waiting tasks about the same
  book and years, and each task gets a result of its own. An image without an answer counts as not read for that task,
  and what was found is checked on the image when the task's turn comes. The same images need not be read again for
  them; a reading with more questions takes longer and costs more. It is off until a person turns it on: in the menu
  beside the second reader, in the Strom app from 3.43.0, or by `strom config set read.together on`. What it brings and
  costs: `strom doc R8.3.8`.
- **Less waiting between tasks:** in `strom run`, a big research goes on to the next task much sooner: the tree for the
  Strom app and the tidying are done beside the next task, and the readers' reports are no longer read again after each
  one. When that tree could not be written, for example on a full disk, the end of the run says so.
- **All the agent decided about tasks, and what was taken back in the app:** the Strom app (from 3.43.0) shows every
  decision of the agent on the tasks to look at again, page by page, not only the latest hundred. They can be searched
  by words, a person or a task's number and narrowed by what was decided. `strom task list --review` gives their true
  number. What was added in the Strom app and taken back before the research wrote it could stay in the research with an
  earlier version. strom now looks for it once and asks in *What waits* whether to take it away or keep it
  (`strom sync deleted`). Only what is certain is offered, nothing that a record gives; what is taken away can be put
  back.
- **Archives whose terms are not known:** *What waits*, the settings of archives and `strom doctor` now say how strom
  treats such an archive, since when and why, for example because of one book of the research. The choice stays with the
  person. An archive whose downloader is not finished is said to be so. A task that waits for a person at an archive
  says why: a login, a paid access, a check that a person is there, the archive's terms, the person's own setting.
- **Smaller fixes:** a value typed in the app that is the same as the agent's proposal is no longer lost, and a proposal
  overtaken by an edit is shown with the value now; a proposal that no variant of a hypothesis holds can be accepted; a
  source's long title from the app is kept whole; a result of a task handed over waits until strom has saved its other
  work; a package of a research is checked before it is unpacked; a bridge to the Strom app still starting on a busy
  computer is said to be starting; a file sent again from a phone no longer ends with a connection error; closing a
  session no longer ends a task that still waits for a person.

## 1.47.0

*2026-12-28 · goes with the Strom app 3.42.0.*

- **Edits from the Strom app:** an edit made in the app holds at once, even where a record gives the fact; the value
  before is kept aside with its source and can be put back. A question stays where the research has changed the fact
  since (`strom config set sync.edits user`: the edit holds there too), for a deleted fact a record gives, and where
  nobody can tell whether a part of a fact was taken off. Older questions that would certainly not be asked today close
  by themselves at the first start, after a backup; `strom fixes undo app-edits` brings them back. When over ten people
  and over a tenth of the tree are missing from the app's file at once, one question asks about all of them, and nothing
  is taken away before the answer (`strom sync missing`). A name given to a family line by hand in the app (from 3.42.0)
  is kept in the research and given back to the app on another device too; no task handed over holds it. The description
  of an event with a name and of a military service now goes to the app, in the event's note. The value a person chose
  stays the first after the next load too. The app's lists of houses and files are kept and given back unchanged (`strom
  list` shows them). When people are joined, a source of a fact both have stays with it. A send no longer fails when a
  question about a deleted fact waits and its person was meanwhile joined or deleted in the app, and siblings kept in a
  family with no known parents all move once their parents are added. What was added, changed or removed in the app and
  taken back again while the research was still writing no longer stays in it.
- **Tasks handed over to another person or computer, and back:** `strom task hand T0002 --to "Maria"` writes a task into
  one file with the people, sources and images it needs (`--own "notebook"` for a computer of one's own); several tasks
  or a whole line go as one file too (`strom task hand T0002 T0005`, or `strom task hand G0003`). A preview comes first:
  what goes, what stays here and where somebody living may still be named. At the other end, strom is updated first
  (`strom update`), then `strom unpack` opens the file as a small research of its own and `strom task return` writes the
  result as one file to send back; of several tasks, those that are done can go back at any time. `strom task accept`
  shows what the result brings before anything is written: what differs from what is here waits for a decision, only
  changes from one's own computer come at once, and nothing is deleted. `strom task undo` undoes the whole of it; the
  research is then to be loaded in the Strom app again before anything is edited there. Until the result comes, nobody
  here works on the task (`strom task hand T0002 --back` takes it back). An agent can look at a result first
  (`--review`): it compares it with the research and the scans and proposes an answer to each item, with its reason.
  *Who decides the results of tasks handed over* is set apart for one's own computer and for somebody else: a person,
  unless the AI is chosen, in the terminal or, for one research, in the Strom app on the computer with the research
  (from 3.42.0). strom then writes only what the agent is sure of and the rest waits; whether somebody else's person is
  one of the tree already is always decided by a person. The Strom app (from 3.42.0) does all of it on this computer
  without the terminal, with one task or several, and a paired phone or tablet can take a result in. A fact, a source
  and a search say whom they came from, in the app alone.
- **The living protected in the texts of the dead too:** in a GEDCOM file made to be shared (`strom export gedcom
  --living`) and in a task handed over to another person, notes, stories, witnesses and sources write the living the
  same way as their own record does; until now their full names stayed there. They are known in a list too ("Jiří and
  Kateřina Lhoták"), under a partner's surname and by a given name in another language. A pet form is known only where
  it is recorded at the person, and a given name alone stays.
- **Tasks: the lines first, and the agent decides which to look at again:** tasks off the lines come after the lines'
  work in What waits, with the reason the queue gives, and are counted apart ("Waiting: 5 + 2 off the lines"). The main
  person of the tree is now the one the most lines lead to, so a line outside the family no longer moves it; when it
  changes, strom says so once, with the command that keeps the new one for good and the one that brings the one before
  back. When a change of the tree may have left a task without sense, the agent now keeps, rewords, drops or merges it
  itself, with its reason, and every such decision can be undone, in `strom task list --review` and in the Strom app.
  The person still decides their own tasks, those the agent is not sure of and proposals already waiting. *Who decides
  hypotheses and tasks to look at again* is one setting: **a choice made earlier for the hypotheses now holds for the
  tasks too**; `strom config set hypotheses.decide person` gives both to the person, and the agent can be chosen again
  in the Strom app on the computer with the research too (from 3.42.0). `strom run` looks at even one or two such tasks
  once the queue has nothing else, and a task is no longer marked once the person is back in the tree or the question
  open again.
- **A second reader of the scans:** another agent or model reads the images a second time, blind, and strom compares
  the two readings at the words and dates the facts stand on; where they differ, it shows both and how to record the
  conflict. Every entry a fact is written from (`always`), or only where the first reading leaves a doubt (`smart`:
  fewer readings, but not every error is found). Off by default; only a person turns it on, with `strom agents
  second`, in the setup or in the Strom app, as it works on the subscription or credit of its account. `strom
  readings` says who read each image, and `strom readings again` makes tasks of the entries only one reader has read.
- **Many files at once, and files saved by hand:** the proposals of a sort accepted together in the Strom app are saved
  in one write, in seconds instead of minutes; a file that cannot be saved says why, and the others are saved (`strom
  input save` in the terminal). `strom task manual` lists the tasks that wait for a file saved from a website: the
  link, the folder, the numbers of the images and what is saved already; `--all` adds the other waiting tasks. One
  reading of a photo can now propose its title, date and links and the frames of the people and houses on it (`strom
  material sort --what data,regions`). With *Frames of people and houses proposed on photos* on, the agent does both in
  the task that sorts new files, at most 12 of them, instead of a second task over the same photos. Frames stay
  proposals until the person takes them, and a person is suggested only by what the photo is of, never by a face. Undo
  puts the file back as it was, and what was changed by hand since stays.
- **Fewer questions: archives, and working alone:** an archive nobody decided for no longer asks first: strom goes
  there by its default way (slowly, through the agent's browser, or by hand) and says so. When the archive's rules or
  its check for a person stop the slow way, strom goes on through the browser by itself. When only a person can help
  (connect a browser, log in, answer a check, allow downloads), one question for the archive waits, and its tasks come
  back afterwards. An archive that can only be done by hand is not asked about, and one that refused strom is left
  alone. Decisions made earlier hold; `strom config set archive.way ask` asks for each archive as before, `manual`
  leaves them all to be done by hand. The way to an archive can be set in the Strom app (from 3.42.0) too, for one
  archive or for all those nobody decided about, beside what the archive itself says and how many tasks wait for it; a
  phone or a tablet can only make it stricter. For an archive that can only be done by hand, `strom allow archive
  <host> --way slow` and `--way browser` are now refused. `strom config set run.gate off` switches the condition of
  working alone off for good: work started from the Strom app begins at once, with nothing watching what the agent uses
  up. Only a person sets it, in the terminal. More runs of a tree at once can be allowed by a link of the app, which
  asks in the terminal; a phone or an agent never raises the number.
- **Smaller fixes:** `strom house funds` finds the archive fonds of a municipality again, at the new address of the
  national archives catalogue (archiv.gov.cz), and says when the catalogue gave no list instead of "no fond names it";
  an agent that reads scans or looks at a result ends with the strom that started it, also when its terminal is closed;
  `strom doctor` is for the person, and an agent in a session is told so at once; `strom app --live` says that the Strom
  app follows the research only once it has connected, and `strom live` says when the app was last heard from; the
  bridge to the Strom app takes less of the processor in a large research, the app hears from it sooner, and one that
  ends right after its start is brought back; Codex as a reader of scans no longer has the writing of its report
  refused; a second reader whose service refuses its model says so; a slow archive is waited for while it sends, and an
  image cut short is asked for once more; a check of `strom doctor` that fails is reported and the others go on; lists
  keep the order of their numbers past 9999; on macOS strom recognizes a folder with an accent in its name also when the
  system gives it no language; `strom ask` no longer asks whether the folder of strom's own code is trusted: the agent
  may only read it; crops of scans over 2 GB are tidied away while agents work too, and one needed again is made again;
  a chosen terminal that does not answer is asked once more; the menu says how much disk space can be freed once in
  seven days, not at each opening (*Settings → Maintenance* shows it always).

## 1.46.0

*2026-12-24 · goes with the Strom app 3.41.0.*

- **Deleted in the Strom app:** what is deleted in the Strom app (a fact, a person, a child or a partner of a
  couple, a godparent or a witness, a contact, a title, a source's place, a file's date, a note of a house, a
  place's point) is taken away in the research too, with its history kept. What a record gives, what the research
  has changed since or what the window may never have had is asked about in What waits, and so is every transcript,
  page or citation taken off. All of it can be taken back; people joined in the app are no deletion. Someone
  deleted who had a partner and no children with them takes the marriage and divorce along; when a record gives
  them, strom asks first. A source nothing cites stays in the research, and strom says so.
- **Deleted earlier:** what was deleted in the Strom app before this version and only noted by the research is
  listed whole in What waits: take away the chosen ones or keep them all (`strom sync deleted`, also from the Strom
  app); it can be undone.
- **Put back with Undo:** what is deleted in the Strom app, sent and then put back comes back to the research too:
  notes, names and whole people with their family. The question about the deletion then closes itself. What comes
  back is the very same thing: the same births, weddings, sources, notes, names, lists and order of children. A
  question decided for one side, then in words, then for the other side brings everything back, or says why it
  cannot. A source taken off a name or a couple comes back too, also when an event cites the same source.
- **Two windows of one tree:** an older window of the Strom app no longer sets a newer value back in silence, both
  values wait for a decision; what one window added and the other never loaded is not taken away, and a file
  removed in one browser no longer comes back from another. What was deleted and confirmed no longer comes back
  from another browser that only has it from before.
- **Edits from the Strom app:** text added at the end of a long note reaches the research, and a new event brings
  its note (a burial, an exhumation). A change a send left out is tried again with the next one. Editing or taking
  off a detail reaches the right event: one of two burials, a military service, an adult's christening. Sending an
  unedited tree no longer adds a note to a source that only a couple or a name cites, and asks nothing about facts
  the app keeps in another form, such as a retirement. Two events of one kind (two burials, two homes) each keep
  their own day, place, house and sources, also when their days are exchanged or one of two alike is deleted. An
  event added next to an edited or a deleted one of its kind is always taken in, and so is a note written to an
  occupation. An event deleted and written again the same comes back as it was, and joining two records of one
  person no longer writes their same event twice. A large research takes edits in more than twice as fast.
- **A run that goes on:** `strom run` goes on when the brief of one task cannot be prepared: the task is parked
  with the reason and the next one is taken; after three in a row the run ends and those tasks go back to the
  queue. A story about a conflict or a hypothesis no longer stops the run when the history of the places is on.
- **Two facts of one number:** a fact's number belongs to one fact only, also after an interrupted write; a
  research that has such a pair already is set right by `strom fixes run fact-numbers`, and both facts keep their
  sources.
- **Switching the family tree:** the menu and the conversation go on in the family tree created or chosen in the
  menu, even when strom was started in another tree's folder; `strom trees use` says when the folder's own tree
  still applies. Fix: undo of `strom fixes image-pages` gives back the first address also after two rounds. Taking
  a proposed new wording of a task longer than 500 characters no longer fails: the whole text is kept. `strom
  doctor` no longer fails when a name waits for how sure it is, and two persons joined keep how sure their same
  name is.

## 1.45.0

*2026-12-22 · goes with the Strom app 3.40.0.*

- **Answers:** the packing of a research's history gives way to a write, so an answer from the Strom app no longer
  waits minutes for it; the Strom app and the phone set an answer right from its whole words, not only from the
  beginning shown in the list; a write of the Strom app that comes while another of its writes holds the research
  waits for it and is written in its turn, in the order they came.
- **What waits, clearer:** a question about a place names its people and years on their own; a task for an agent says
  where to look and when it is done right on its item; the line of an archive's level says only since when, why and
  when it was checked.
- **Readers named:** the sessions of the scan readers carry the research's name, the word reader and what they read,
  instead of no title in the agent's app.
- **Checks as in the Strom app:** `strom check` makes the tree checks of the Strom app: an alternative birth or death
  of another date, siblings of one given name, a mother's children born too close; a wife of her husband's surname
  without a father is a hint shown apart, never a warning; an exhumation is no event after a death, named in any
  language of the Strom app or with no type.
- **A decision into the fact:** the value a decided conflict chose is written into its fact by the person
  (`strom conflict apply`, also from the Strom app); the old value stays in the fact's history.
- **Houses:** a house's history is researched for the time its family lived there and can be taken one holder further
  back or forward (`strom house extend`, also from the Strom app). People of a house's history who are not in the
  tree, found by their surname or written by the agent from a record, are hypotheses only the person decides; their
  check is a task of its own, and the family can be looked for also in a history already done (`strom house family`),
  by the name a resident has before what the record says of them, also by the forms of a surname the person made one
  family. A holder or a resident who is in the tree already is linked to that person, not made a possible family: by
  itself where the name with the spouse, or with a fact of that person in the house, agrees with one person only (by
  the name, the municipality and the years alone they are offered as a candidate), or by hand, also from the Strom
  app, which strom never changes; `strom fixes run house-people` corrects the histories already done and `strom fixes
  undo house-people` takes it back. A house asked for from the Houses window of the Strom app goes to the top of the
  queue or waits its turn and can bring its municipality from its facts; a house whose place cannot be found gets one
  task by hand; a waiting house shows its place in the queue. Fixes: a house's point the research already has is no
  longer proposed again at every sync; a task from an accepted finding of the check of houses counts with the houses;
  a house is known by its whole place, and a state is never taken for a municipality.
- **Sources at their image:** a source read from a scan leads to the image its entry is on, not to the whole book,
  also for older sources (`strom fixes image-pages`); a book's list of images is noted once from its page at the
  archive in the agent's browser (`strom recordset pages`), or with no browser from an archive's connector that can
  locate every image of the book (`strom recordset pages --connector`, which says how far it is after each book);
  where the archive's link to an image follows from the book's address (SOA Praha, SOA Třeboň, Landesarchiv Berlin),
  with no list and no agent; also sources with no address of their own, from their book's, and new sources right away.
- **More previews:** GIF, BMP and TIFF materials (fax scans too) get a preview, WebP ones where the system can
  convert them; a material without a preview shows its icon in the Strom app.

## 1.44.0

*2026-12-19 · goes with the Strom app 3.39.0.*

- **Lists and answers from the Strom app:** a list asked for in the Strom app in words becomes a task of the research:
  the agent fills the list, each person with why and a source, the list stays to be edited by hand, and a person
  taken off by hand is never put back (`strom list`); a list is asked for only by a person, never by an agent. On a person's request, the agent writes a description of a
  list — headings, points and pictures of its people from the material (`strom list describe`). An answer written in the Strom app to a task that waits for one (a question to the
  family, a clarification, what a task waits for) goes first in the queue, and the task shows it as answered; until the
  agent takes it up, the answer can be set right or taken back.
- **Suggested lines:** the research suggests new lines from the tree itself — ancestors without parents in no line yet,
  and a branch that grew outside every line (`strom research suggest`). A suggestion closed comes back only when its
  branch has really grown; the Strom app shows the suggestions in its Lines.
- **Tasks looked at again, and a tree check beside a research at work:** after a change of the tree — a hypothesis
  decided, a conflict resolved, people merged or taken off — the open tasks it touches are marked to be looked at
  again (`strom task review`); the agent only proposes to keep, reword, merge or drop each, and the decision stays the
  person's, also in the Strom app, with its undo. A hypothesis decided by the agent moves the child into the family
  the decision names by itself, and What waits offers to put it back (`strom hypothesis move`).
  A check of the tree asked for now starts beside the runs already at work
  when the limit of runs at once allows it; a check given back unfinished at the time limit is taken up again in the
  same run, up to its estimate and one session more.
  An estimate of the check no longer holds the research, so the check asked for from the Strom app starts the first time.
  A check asked for from the Strom app is written at once, its built-in part follows. Findings of a check accepted as
  next (`strom audit accept --next`, also from the Strom app) put their tasks first in the queue, in the order given.
- **A picture of the house:** strom looks for pictures of each house in free sources near it — the free media
  collection, listed buildings of the knowledge base, old free pictures of its municipality — and adds a view cut from
  the orthophoto map. A picture that shows the house itself is taken into the house's materials with its author,
  license and a link to its source (`strom house add look-picture`), a view of a whole village stays a link, pictures
  found before are taken in on request (`strom house picture`), and the Strom app makes the house's portrait from them.
  A house without a picture gets a task to look for one, and a panorama snapshot waits as a task for a person. A
  picture without a free license is taken in only where the research allows it, for private use.
- **Where the house stands:** a picture of a house is looked for only once it is known where the house stands; the
  houses of one municipality get one task finding where they stand, with the address books, plans, cadastre and old
  maps, the houses of the same street already located and the renamings and renumberings of streets in the
  municipality (`strom house add street`). A house that cannot be located is written so
  (`strom house add location --none`), and its search for a picture closes without an agent's session until
  something new is found. The houses of a whole municipality can be asked at once — where they
  stand, their history, their stories — from the Strom app or `strom house locate --town`, after a preview of what it
  takes and without writing anything before a yes; a house whose history waits is located by that history, not on
  its own.
  The skeleton of a municipality's houses goes through the books of its history
  found by their titles, the historical gazetteer and the trade directory of its time; strom looks up the archival
  fonds that name the municipality in the national catalogue — each with its archive, number and accessibility
  (`strom house funds --town`) — and what is kept only in a reading room, such as the land books of the 20th century,
  is written with its fond. Old pictures are no longer looked for in a source that does not say their license.
- **Frames on photos:** people — a head or a whole figure — and houses can be framed on the photos of the material,
  in the Strom app, also by touch on a phone, or with `strom input regions`. Asked to find people and houses on a
  photo, the agent proposes frames, and each is confirmed or discarded on the photo; who a person is, it suggests only
  from the photo's context, never from a face. Once allowed in the settings, a file sorted as a photo gets such a find
  by itself. When the Strom app sends another working copy of the photo, its frames are marked to be checked, never
  moved.
  A frame is written in moments, also while the agent closes its session.
- **Both surnames, and edits from the Strom app kept:** a name after a marriage can be shown as one official name
  with both surnames, that one first and the birth one after it (`strom name primary … --both`); the two names stay
  apart in the research, and the GEDCOM file and the Strom app carry the choice both ways.
  A place or a value corrected in the Strom app in its capital and small letters
  alone is written as an edit; a send from the Strom app no longer takes off the crops of portraits the app could not
  hold, and the crops an earlier send took off are put back once by themselves after the update, with a backup first.
  A send from the Strom app is written in the background: the app knows at once that it is being sent, and learns
  the reason when one is not written.
  A note taken off in the Strom app — of a person, a couple, a fact or a participant — and another name taken off
  there are taken off in the research too, with their history (`strom note restore` and `strom name restore` put them
  back); a note written over in the app is a correction, never a second note beside it. What the research changed
  since, or an agent's sync finds of the person's, is not taken off: the send says so and names the command, never
  "nothing new".
  A story, a material's note, and a source's author and archive written or taken off in the Strom app come to the
  research with its send too, the one before kept in their history (`strom story restore`, `strom note restore`); what
  changed on both sides is left to the person to pick. A story a file brings to the agent's sync is written as a draft
  for the person to approve, and a source can have its author (`strom source edit --author`).
- **Smaller fixes:** the agent no longer asks for the whole orientation before each command in its session; a
  research's git settings that would run a program are refused and explained; a picture put at a person is never
  asked about again as to whom it shows; an answer set right without its expected value says what is missing; a fact
  checked against its originals is proposed for a check again only when a new original is cited, and a second reading
  is not offered with a model that has read its records already. At the end of a session, the advice for a fresh
  context names the line of the research, so that the same one goes on. On Windows, a bridge whose process number
  another program took after a restart is recognized and started again, and `strom live stop` never ends another
  program. A stale git lock is freed also after another program's git has ended. A child's tie the research does not
  know is no longer reported as a change not written when the tree comes back from the Strom app. A link of the Strom
  app finds also a research outside the folder of family trees: strom remembers it, and `strom doctor` warns of one
  not remembered yet. On Windows, the window of a link that ends with an error stays open, and `strom live` is faster.
  A task waiting for an archive's images that no question asks any more comes back to the queue.
  A file of the material can be marked not to be sorted (`strom input edit --no-sort`), and a file of a house no
  longer waits to be sorted.
  A fix made after an update runs only with a backup that holds its research. A problem report (`strom error`) masks
  whole dates and phone numbers of its note. `strom query --years` finds a year inside a span FROM–TO, and a BET–AND
  reaching beyond the years only as maybe; the ancestors of every generation are found, and `--count` is quick.
  When a condition of working alone would not start the work started by hand now, it can start without the question
  (Settings → The agent working alone, or `strom config set run.gate.anyway start`); work going on by itself still
  waits, and a cap is never gone past. Every text of a list from the Strom app is taken without the characters that
  would turn its words round.

## 1.43.0

*2026-12-12 · goes with the Strom app 3.38.0.*

- **Windows — strom from an agent's shell:** an agent on Windows runs strom from Git Bash where there is one; from
  PowerShell or cmd a text goes through a file (`strom --args-file`), so no character of a quoted text is read as a
  command. The research's guard refuses strom through cmd.exe with such characters and names the way through a file.
- **Pairing the Strom app:** a window with the pairing code closed without the code no longer blocks the next attempt:
  when the app asks again, a new code is shown in a new window.
- **Windows — folders and files:** folders, files and the terminal window of a handover open without cmd.exe, so a name
  with `%` or `&` opens just what it names; the terminal window stays open when strom ends, and with PowerShell locked
  down the Explorer opens them.
- **The queue in the Strom app:** many tasks at once — next, last, back to the usual order, set aside, given up or woken,
  and the change given back exactly as it was; the list filtered by several kinds and sources at once, and a task found
  by its place in the queue (`12` or `#12`).
- **Choosing the agent, model and effort:** the Strom app shows every agent with its models and efforts (and why one
  cannot run here) and sets them for strom or for one research; `strom run --model` and `--effort` hold for that run
  alone. A model the agent refuses stops the run, with the agent's own words.
- **Readers under Codex:** readers of the scans start outside Codex's sandbox, so the blind second reading of a review
  gets done without full permissions too.
- **A large research:** the first state after the bridge starts and the tree for the app after a change come quicker;
  a lock left by a git that ended midway is freed by the next write after 10 minutes, without `strom repair`.
- **Safety:** readers and the strom they start read nothing an agent's sandbox wrote, and a research whose git settings
  would run a program is refused, with the way to fix it.

## 1.42.0

*2026-12-08 · goes with the Strom app 3.37.0.*

- **Houses from the Strom app:** `strom intake` of the Strom app's family tree (GEDCOM or JSON) takes over the houses
  given to people there as the person's own entries; `strom sync` keeps them and gives them back — with houses joined
  into one and houses told apart, the person's point on the map and a location hidden. A renumbering to a house told
  apart is not proposed again. The new details of a house reach the Strom app from its 3.37.0; an older one gets the
  houses as before.
  With two windows of the app, `strom sync` weighs what the app says of a house against the copy it was given: a window
  that changed nothing of a house never sets back what the person changed in another one. `strom house show` says who
  named the house (the person, an import), the houses joined with it and those told apart.
- **History planned by the person:** `strom history plan` puts the history of a region, its years not looked through or
  a place into the queue — also first of it, or looked for again; with `experiments.historyMode planned` only what is
  planned is looked for. A task the person dropped is never raised again by itself; the Strom app plans and drops them
  too, and sees at a region and a place its tasks, the dropped ones and the trees it is in.
- **Many events at once:** `strom history delete`, `restore`, `hide` and `show` take several events, a region's or a
  place's whole (`--region`, `--place`, `restore --all`), also from the Strom app; the place's history from the app is
  planned at once, and its places by themselves can be turned on there for one research. A region's or a place's whole
  is deleted only after a question; without a terminal to ask it, only with `--yes`.
- **iCloud's Documents on a Mac:** a research in Documents kept by iCloud, its files only online, no longer keeps strom
  waiting in silence: a slow git is said after a few seconds and a git that only reads is stopped after two minutes,
  `strom doctor` says the folder is kept by iCloud, and the setup suggests a folder outside it.
  An archive's limit used up for more than a quarter of an hour no longer stops the research either: `strom fetch`
  says at once the ready command that fetches the images in the background, and the agent works on meanwhile.
  Nothing waits for those images meanwhile, and `strom run` takes the task up again once they came.
  A search of the archive's catalogue in a session no longer waits for its limit either.
- **A task given in own words:** an instruction such as "process these files, add the people to the tree", with the
  files of the material it is about, from the Strom app or `strom task add "…" --instruction --material I…`. It goes
  right after the task at work, the agent works it only adding (nothing of the research is rewritten or taken off), and
  `strom task show` lists what it changed. Its changes are undone as a whole only by the person (`strom task undo`),
  and only while nothing built on them since. A refused undo says each change built on it in the research's language
  and whether it was written in the Strom app or in a terminal.
- **Turned on from the Strom app:** a research the app shows as switched off is turned on right from it — also after
  `strom live stop`, when its bridge comes up at a new address that goes into the app's window. After the bridge starts,
  the state of a large research reaches the app sooner, no longer waiting behind the Diary's periods asked before it.
- **Medium reasoning effort recommended:** the setup and `strom config` suggest `medium` first, for reading the sources
  too: in a test it read old handwriting as well as `high`, for about three quarters of the cost and two thirds of the
  time. An effort already kept stays as it is. Remote Control is described as it works: in a conversation
  (`strom chat`, `strom run --interactive`) only; `strom run` with the agent working alone no longer hands it on, as
  such a session never showed on the phone anyway. On Windows an agent installed through npm is started directly, its
  words passed as they are and never changed by cmd.exe.
- **Deciding in the Strom app on this computer:** the app can be paired with the research by a code that a window of the
  system shows; then it decides a conflict of the person's edit by side (also of a child's parents and of a person
  taken off), a hypothesis and several of them at once, each with its reason, without a terminal — written as
  `strom conflict resolve` and `strom hypothesis decide` write them. What was decided meanwhile elsewhere is said, with
  who decided it and when; a program with the bridge's address and no pairing decides nothing. `strom phone list` shows
  the pairing and `strom phone remove dv_…` takes it back. It works from the Strom app 3.37.0.
  A conflict between sources is decided there too, on this computer and on a paired device: a claim picked or a
  conclusion of the person's own, always with the person's reason and one at a time, written as
  `strom conflict resolve` writes it; the person's fact is never changed by it, and claims changed meanwhile are shown
  as they are now. On Windows the window with the pairing code shows with Windows PowerShell 5.1 as well, its words readable in the
  language of Windows, and a window that ends unexpectedly ends the pairing at once instead of ten minutes of waiting.
  A site the agent cannot see is checked by the person right in the
  app paired with the research — works, only to be viewed there or does not work, with a note — on this computer and
  on a device of the home network, written as `strom task wake T… --check` writes it (the device named). Changed
  meanwhile elsewhere: nothing is written. The app also sees whether it is still paired and can unpair itself; a file
  of a book set aside is no longer counted as only in the terminal, as the app answers it too. A person's conflict in
  What waits says whom it is about and both sides' values, and a decision without a reason has the same sentence on
  the computer and on a device.

## 1.41.0

*2026-12-04 · goes with the Strom app 3.36.0.*

- **A family tree extended for the research:** `strom export gedcom --person <who> --extended` adds to the person's
  family tree each family off the tree that an open hypothesis would join to someone of it, whole, with the trace of
  that join: the hypothesis as a note on both sides (and the marks the Strom app reads); no tasks, waits or working
  notes. The living are protected as in the rest of the file, in the texts of the hypotheses too.
- **Open hypotheses taken over:** `strom intake` of a family tree extended for a research — the Strom app's, or one
  another research exported — brings its open hypotheses as open hypotheses about the people they came in as; a file
  taken in again makes no second one. A question longer than a hypothesis holds is cut on whole characters, the whole
  text kept in the hypothesis's note.
- **Two researches reading at once:** two researches reading the same book on the same day keep each its own reader's
  folder — one reading no longer clears the other's.
- **Search grouped by type:** `strom find` shows what it found in groups by type (people first), each with the field
  the text stands in; several types at once (`--type person,house`), a text in quotation marks found as written. When
  the research's files hold the text too, the end says so and offers `strom grep`.
- **People so named first:** `strom find "<name>" --type person` lists the people so named — under a variant of the
  name too — before those with the name only in a story or note; an agent looking up a name read on material sent for
  people searches the people alone.
- **The app searches the research:** the Strom app's search reaches into the research through the bridge — quick even
  in a large research, the bridge answering meanwhile.
- **The living protected in a file going out:** `strom export gedcom --out` outside the research folder protects the
  living with initials by default, as the Strom app's outputs do; all their details only with `--living full`, and
  `strom config get gedcom.living` says what holds. With initials, a marriage of two living people keeps no year.

## 1.40.0

*2026-12-02 · goes with the Strom app 3.35.0.*

- **Houses and the diary:** `strom diary` tells the houses too: each session the houses it worked on and what of them it
  wrote, each day its houses in the counts and in the sentences of what was found; the search in the diary finds a house
  by its number, its name, its municipality and its items. The look of a house asked for after its history comes next as
  well, in the history's place. An address from the Strom app "dom nr 31", "No 31" or "№ 31" is the house 31, never a
  house of its own beside it. The list of houses says each house's story and look — approved, a draft, not known, or a
  task on its way — for the Strom app (also `strom house list --json`). A session's result in the diary is what its
  searches say, the people it added shown apart: "Added to the tree: …".
- **The Strom app and devices:** a phone or tablet connected through the Strom app works with the houses and puts a task
  aside, gives it up or brings it back, as the computer does; a run can be ended at once — the agent writes down what it
  found — from either, not only after its task. A phone paired by the old phone page sends the photos it holds and moves
  to the Strom app, whose copy for the devices is renewed as soon as a new Strom app is out. The research bridge (`strom
  live`) costs next to nothing while nothing happens and stops by itself after 2 hours without work (`live.idleMinutes`,
  120 by default); a task written a moment after a commit and a decision on the tree check's findings show in the app at
  once. "Verify facts" reads a person's name too, with the entry of the birth or baptism, and asked again with no new
  sources starts nothing (`strom verify facts --again` reads them again).
- **A person's family tree in a file:** `strom export gedcom --person <who> --out <file>` writes the cut of the Strom
  app's "Person's family tree" — ancestors, descendants, siblings, the ancestors' descendants to `--depth`, partners —
  opening on the person, outside the research and tied to nothing of it; the living protected, `--for-self` keeps the
  person's household in full. `--living omit` (also the setting `gedcom.living omit`) leaves the living out altogether,
  as the Strom app's "Leave out the living"; the export says how many living people each file holds and how.
- **Images saved by hand:** when images wait to be saved by hand, strom says the one step that would let the agent save
  them itself (the browser extension, the permission, or another agent), in What waits, `strom doctor` and the Strom
  app; the range of images through the agent's browser is gone: batches save the images. Where an archive offers the
  whole book at once (one ZIP, after logging in), `strom task books`, What waits and the Strom app say how to get it;
  whether a book is to download whole is the person's switch alone (`strom task books whole`), and its ZIP saved into
  the book's folder of the inbox is unpacked safely. On Windows strom takes what the browser saved from the Downloads
  folder the system names; only a person sets `browser.downloads`.
- **Images too weak to read:** when the agent's copy of an image is too weak for an entry, the agent zooms into the
  entry in its browser and saves just that part, as sharp as the archive's image (`strom media save --crop`), before it
  ever asks for a sharper scan. A wait for images the research already has waits for a sharper copy and is woken by a
  new copy or a part of it — from the inbox, the Strom app or the agent's browser; tasks an older version left hanging
  are set right once, by themselves, after a backup. In a file's name, a number the same in every name of the folder (a
  call number, an inventory number, the years) is never the image's number, and a zero-padded counter at the end wins:
  `…_sign_323_inv_…_1784_…_0297.jpg` is image 297.
- **Strom's help in a conversation:** `strom ask` opens a conversation with the person's own agent that answers
  questions about Strom from the documentation strom carries, the commands' help, the tree's state and the code of the
  installed version — and changes nothing. An error with no way on of its own offers `strom ask --error <code>`; `strom
  doc <code>` says what a message means, what to do and the rules about it.
- **Archives:** the Czech and Slovak states' archives on gov.cz each their own — one archive's record never holds
  another's books. The Martin-Opitz-Bibliothek's pages are opened one at a time, slowly, as its reply of 30 November
  asks, and the reply is cited with its permalink. ARchiv ONline of the East Bohemian archives as its reply of 1
  December says: a book is downloaded whole where it can be, and every citation names the call number, which stays when
  its links change.
- **Smaller things:** a command a session ran (`$ strom …`) is coloured whole in a run's progress; `strom config get`
  says the numbers an automatic pace means ("auto (5 120 20 180)"); `strom update` says the work going on in words;
  `strom doctor` says whether Codex's browser plugin has its skill in the terminal; in German the houses' history is
  "Hausgeschichte", as in the Strom app; the bridge says when the session a run works in began; deleting a source lowers
  the certainty of a name only it carried, and `strom source restore` puts it back; the hint of facts resting only on
  readings by another model names them and the review to run (`strom review P… --reread`) and goes once a second reading
  took them up; `strom demo` again offers a newer sample from the web; the gate of the subscription's week lets a new
  week's first sessions start at once (the first 2 % of the week).

## 1.39.0

*2026-12-01 · goes with the Strom app 3.34.0.*

- **The research's diary:** `strom diary` says day by day, newest first, what the research worked on: each day its
  sessions, tasks done and put aside, new people and facts and its cost, and right under it what was found that day in
  a few sentences; then each session — its task in plain words, its line, the book, archive and images looked through,
  what came of it (found, nothing found, waiting for images), its whole summary and the next step. `--day`, `--days`,
  `--line`; an interrupted session says so, a session over midnight belongs to the day it started. Made of what the
  research already holds, no AI, nothing written; `--json` and the bridge (`GET diary`) give the same to the Strom app.
  The look through the family tree in the menu has the diary too.
- **Images through the agent's browser at a person's pace:** at an archive the person allowed "through the browser"
  (the Moravian Land Archive's Acta Publica, for one) the agent saves the range of images a task needs itself, one after
  another with `strom media save`, never the whole book — no longer left to the person's hand. strom keeps the pace for
  each archive across sessions and researches: at least 5 s between images with a small random part on top, at most 20
  in a row and then a pause of 3 minutes, at most 120 an hour; never faster or more than the archive's own terms allow.
  Past the hour's cap the agent does other work or returns the task for later. The defaults are a setting of this
  computer (`browser.pace`, "5 120 20 180"), one archive's own by `strom allow host <host> --pace/--per-hour/--burst`,
  both the person's alone. No browser connected: the task waits for the agent's browser and comes back by itself once it
  opens a page; several connected, none of them on this computer: the person is asked once which, and the answer is
  kept for this computer (`browser.name`). The agent also saves each image faster and more economically: it no longer
  writes strom's whole saving script out again for every image; the archive's pace stays the same. Codex's browser in
  the terminal is such a browser too, like the agent's browser in Chrome, once strom's hook is confirmed in Codex and
  Codex's browser plugin has its skill in the terminal (the agent's manual for starting the browser); without the skill
  (a plugin installed by the ChatGPT app has none there) and in a run alone without the agent's personal add-ons Codex
  has no browser, a person saves the images and `strom doctor` says so.
- **More in the diary, and a search in it:** in `strom diary --json`, the bridge and the Strom app each fact says where
  it was found (the record, its book and archive, folio and image), a family's fact names both partners, a merged person's facts are on the one they were merged into,
  a waiting task says what it waits for (the images of which book, a letter, the family), and each session lists the
  sources and stories it added. `strom diary --from <day>` gives a period (the bridge up to 92 days at once), `--brief`
  only the counts, people, facts and searches; `strom diary --search <text>` searches the whole research — names,
  places, archives, books, the words of a fact or a task — and says the day and the session of the 50 newest matches.
  The bridge gives the same to the Strom app (`GET diary/search`), and the history of changes of a period
  (`GET log?since=&until=`), saying when the period holds more than it gives.
- **An image whose saving gave nothing:** when the script saving an image through the agent's browser answers that
  nothing was saved (the tab showed another image, or the browser held its answer back), the agent saves that image once
  more — the task no longer waits for downloads to be allowed; a session ending returns the task to the queue with the
  images left. A save given again leaves out the images registered already and says so. An image the version before
  said held back by the browser without knowing what its script answered is taken the same way: the agent's to save once
  more, no longer the person's to allow.
- **Back to the agent, more of What waits:** a site to look at or check and any other wait at an archive the agent's
  browser may go to — also written before — goes back to it from What waits once its browser reaches it (a viewer
  only read from the screen said so), one or the archive's whole group; an agent no longer leaves such images or
  pages to a person before its own browser went there, and decides a sharper copy set aside itself.
- **Images in batches strom paces:** through the agent's browser, a range of images in a row
  (`strom media save --image 2-80`) is saved in batches: the agent opens the first image's page once and repeats one
  short call, and strom loads each further image's page inside the archive's own tab at the time it reserved for it —
  the archive's pace stays as it was (at least 5 s between images, a pause after 20, at most 120 an hour), shared with
  every other session and research of the computer, and time not used is given back. The first image of a book goes
  alone to try that saving works there, then batches of 5, 10 and 20; after any problem one image at a time until three
  came in a row. The archive's refusal, its request to slow down, its check whether a person is there or a login stops
  everything at once. Chrome saves one file of a page by itself: the files of a batch it held back are said right after
  the first batch, with the permission the person gives once for the archive (several downloads). An archive whose
  pages do not open inside its own tab, other agents and short ranges go one image at a time as before. A page that goes to
  another site meanwhile (an expired login, a check elsewhere) ends the batch: one image at a time until three came,
  the archive never taken as one whose pages do not open inside its tab. Several images held back are said in one line, with one command for all of them once allowed.
  The agent's calls that save images are no longer refused, neither in its automatic mode and its mode of full
  permissions nor in `strom run` and a conversation started from strom; in these two a batch's calls are much shorter
  too. A saving stopped mid-way (a run stopped by hand) is taken up by the agent's next session by itself.
  `strom media save --image 1-4` with one address without `{n}` says the exact forms (one `--at` for each image, or
  `{n}` where the image's number is); `--recordset` only when strom asks which book. Ranges with a gap (`--image 1-5,62-66`) go in batches too, with one `--at` for
  each image or one address with the number as the archive writes it (`{n*10:5}` five digits times 10, `{n-1}` one less).
- **Installing, and `strom update` while a run goes on:** on a Mac without git the setup looks at git before its first
  question and waits for Apple's window that installs it, going on by itself once git is there; without git it stops
  with the way on. After the setup the installer says that the strom command works in a new window, and how it starts
  in this one. `strom update` while a run goes on says in which research the run goes on with the version before until it
  starts again; that version stays installed until the run ends.
- **Sending the tree from the Strom app:** a birth or a residence with no date, place or source, which the app does
  not send, is no longer said to be "no longer in it"; a graduation the app keeps as education no longer comes back
  as a new education, nor a couple's residence kept in the app's note as an edit made in the app.

## 1.38.0

*2026-11-29 · goes with the Strom app 3.33.0.*

- **A clearer menu in the terminal:** every screen says where it is (Strom › Settings › Maintenance), its options as
  `[1]  Label   state`, a switch with how it is now and what it switches to, back last as `[0]` (also the way a
  downloader takes in Settings → Archives), the prompt says what Enter does, and a command to type stands on a line of
  its own; on a terminal that can, keys and commands are highlighted. Where an agent is to work, the task queue stands
  first with what is next in it; one line of the research alone is a step further. `strom demo` tries strom on a
  sample research of a made-up family (cs, en, de, pl), apart from the person's own trees and settings and opened in
  the Strom app; everything in it can be looked through, nothing offers an agent; `strom demo --remove` deletes it.
- **Material sorted once, a research's settings in words:** a file whose last sorting proposed a title, kind, date or
  people and which already has them as proposed counts as done and is not sorted again; what the person decided on a
  proposal in the Strom app (taken over, refused, and why) is kept with the sorting. A file's title, kind, date and
  note given in the material stay when the Strom app makes a portrait or an attachment of it without them and sends the
  tree twice (they were taken off as removed in the app). A setting changed from the app or
  the menu shows in the recent changes by its name and value in the research's language ("Turned off in the research: Question before the
  material is sorted"), no longer as its key (`sort.confirm`).
- **The agent finds its way with fewer tries:** `strom place find <name>` and `strom place <name>` point to `strom
  place list <name>`; `strom source list --note <text>` lists in one call the sources whose note says something (that
  a register gave the address, for one); `strom media view` says how to look at an image registered only in parts, and
  at a crop of it; at eBadatelna (SOA Praha) the agent keeps to the archive's limits for a person and an automated
  system alike (at most 2 images a second, one ZIP at a time, 10 ZIPs in 24 hours) and never suggests a way past them.
  The check strom makes before each shell command of an agent waits up to 60 seconds instead of 10 (on a slow Windows
  computer, with an agent working alone beside a conversation, it did not finish in time), never does the first start
  of a new version, and one that took long is noted for `strom error`; a research gets the new limit at the first
  start of this version.
- **From a family tree, not by a person's hand:** people of a family tree imported or merged in the Strom app that an
  older app sent without the import's mark were taken as the person's own (✓ confirmed by a person); a send that marks
  them now sets them right by itself, and an older send the person names once, in the app's What waits ("Did it come
  from a family tree?") or with `strom sync as-import I…` — a preview first, the research backed up, only values
  unchanged and unconfirmed since, `--undo` takes it back. A given name with brackets among its words ("(Vincent)
  François (Paul)") is a name as written; a person's writes in the terminal pass at once where an agent's session was
  taken over by another run. The order of a person's marriages set by hand in the Strom app is kept by the research
  and given back so; set back to the dates in the app, so in the research too.
- **A phone, a tablet or another computer at home:** with the phone connection on (`strom phone on`, or Research → Other
  actions → Connect a device… in the Strom app), a phone, a tablet or another computer on the same home network opens
  the research in the Strom app from this computer by a QR code, sees and edits it as at the computer and sends photos
  into it; consents stay on the computer. Each device is paired with a key of its own, everything between them is
  encrypted and nothing leaves the home network; devices can be renamed and unpaired, and the setting `devices.mode off`
  leaves the phone's page alone, on again by the person in their terminal.
- **The history of the houses:** `strom house` keeps a record of each house the family lived in — its numbers in time,
  holders, residents, what happened to it, its place on the map and what was gone through for it; the research looks
  into the houses of direct ancestors only with the setting "House history" on, and one house can always be asked for,
  also from the Strom app. Over a house's place the app may show the aerial photos of the 1950s (Czechia). A house
  researched that tells enough (two generations of the tree, or three holders and residents with sources) gets its
  story with the stories on, each claim with its source, the uncertain said so; a draft until approved, then never
  rewritten; `strom house story` and the app ask for one at any time. A house's research goes through a list of
  sources for its country (in Czechia the address register, the field names, the water courses, the orthophotos, the
  topographies) and writes into the house only what said something; a municipality keeps its pictures (only under a
  free licence, with what they show) and its field names, each house a short look and a check whether there is more of
  it to read; its look follows as a task of its own only there (the setting "House look", on by default); a house can
  be talked over with the agent from the Strom app. A claim taken over from an older research whose source is on the
  web (a municipality's history as a PDF) is read in the house's research and confirmed or corrected with the place in
  the source; an address that does not open stays one line of what was gone through. The research's material names the
  houses each file belongs to, for the Strom app to show them where the file is used. The list of houses says which
  stands on the map and whose look is known (for the Strom app's statistics).
- **The tree check:** `strom health` says, free and with nothing written, what the research stands on and what to do
  next: strom's own check, what the tree grew by in 30 days, lines standing still, requests sent long ago with no
  reply, what waits for a decision, fixes, facts to verify by line, branch ends never searched, material not sorted,
  with the steps in order, each a command to type, in the research's language; the Strom app shows it with its data quality. The agent's checks (stories and notes against
  the facts, where to search next, places, sources, names in the family, imports left unfinished and more) are asked
  as a task first in the queue, in the terminal (`strom health --ai`, `--dry` for what it takes) or from the Strom app
  with an estimate; the agent only reads and proposes, at most 30 findings a run, each with its proof, and `--changed`
  checks only what changed since the last check. A finding accepted becomes a task of the queue, one dismissed is
  never reported again (`strom audit accept|dismiss|undo`, also in the Strom app).
  **The living protected in a GEDCOM file to give away:** `strom export gedcom --living` writes a copy in which the
  living keep only their initials and year of birth (`surname`: the surname alone, `hidden`: no name), their place in
  the family stays and the dead are as they were; living is who has no death, burial or cremation and was born less
  than 110 years ago, judged by their marriages and children too — the same rule as the Strom app's outputs. The copy
  goes to `output/tree-initials.ged` outside the history, or with `--out` anywhere outside the research folder; the
  setting "Protection of the living in GEDCOM files going out" (`gedcom.living`) makes it the default.
  `output/tree.ged` stays as it was, and the export and `strom pack` now say that they carry all details of living
  people. A protected file says so in its header and is never taken back by `strom sync` (`strom intake` keeps it as
  material only); the help of `--research` says it leaves out siblings and side branches.
- **Reading again, books and images fixed, set right afterwards:** an earlier reading that kept no question (an older tool's) is read again
  whole instead of refused, its result is written whole before the source says done, a round with most places not read
  says why and offers nothing more to pay for, and a reading a fix made is not offered again; a book gets the count of
  images the archive's catalogue gives, a book downloaded whole gets its count on the person's word (`strom fixes`),
  images saved once more are waited for until every new copy has come, and the hint on an image in parts names the
  halves it is in.
  A letter or e-mail sent earlier is marked sent on the day it really went out (`strom task
  sent T… --date YYYY-MM-DD`, in the menu's What waits the day is asked, Enter today), and a day marked wrong is put
  right later on a request sent (the day before is said, the same command takes it back); how long it waits and the 30
  days without a reply count from that day, by the calendar of the computer, never a day off around midnight. The
  Strom app can send the day too, for one request or a whole place. `strom media renumber M…=n --reason` changes only
  the number of a registered image (its file, citations and clips stay; two swapped in one command; another scan at
  the new number refused, parts and copies left at the old one said, its history in `strom media show`, the same
  command the other way round takes it back); an image put to a source wrongly comes off it with its clips (`strom
  source edit S… --media-remove M… --reason`), and `strom media retract` of a cited image points to both.

## 1.37.0

*2026-11-25 · goes with the Strom app 3.32.0.*

- **A research's archive no longer holds a portal of strom's list:** a book whose address is on a portal strom's list
  knows (Porta fontium, Acta Publica…) no longer makes the portal as strict as the archive the book is recorded under —
  the portal follows its own terms. The archive's own portal under another address (its terms on the archive's
  site in the list, like eBadatelna of the Prague regional archive) it still holds. A level strom kept before stays until the person decides in What waits. Where the
  research's archive still holds a site, `strom doctor` and `strom allow archive` name the archive, its book and the
  site. Chapter R12.2 of the guide no longer names a `strom run --chrome` that does not exist.
- **An image's number anywhere in the name:** images saved by hand into the folder of a waiting task are taken under a
  portal's own names too — `__0236.jpg`, `Lhota_11__125.jpg` (a portal that pads to three digits only, from image 100
  on), `fond12_kniha3_236.jpg`: of several numbers in a name, the one of the images asked for, the one that changes from
  file to file of the folder, else the last one before the extension. A screenshot's date and time is never an image's
  number, nor a year after it (`33 1784.jpg`) when which images is not known; a name with two of the images asked for is
  not guessed but said with the file. A name that gives no image's number never holds back the rest (`000.jpg` lies
  there, said once — no advice to rename it). Files named by the entries on them (`001-004.jpg`) or otherwise not by the images' numbers are taken in
  the folder's order once nothing more is saved for 20 minutes, the entries kept with each image, and the task comes
  back saying which file became which image. Another sheet under one number (`7a.jpg`) is told by its content: a copy,
  a zoomed-in part, or a scan of its own kept under its name, never hidden — in the same batch or a later one, after
  the task came back too, and with `strom media add --inbox <folder>`. A task a part of whose images came goes back
  after the same quiet with what came and what is missing — a scan on the boundary of two years is counted once.
- **A used-up site's limit no longer waited out for nothing:** past `web.perHost` the agent hears when the site takes
  pages again — the limit of this computer, or none more in its session — and what to do until then: the task left
  open, other work, else the session ended; never a page tried again before then nor a wait. `strom run` leaves a task
  on such a site for now and takes another; with nothing else it waits until enough of its pages are free (no agent,
  nothing sent), or ends saying when. A task waiting for an image the agent's browser never saved (its page refused)
  goes back to the queue as its session ends, never said held back by the browser. A run ended this way is a
  finished run to the Strom app, not an error.
  Images the agent's browser saves are its own work: while the agent's session saves images through its browser
  (`strom media save`), the task is no longer in What waits — nor in its counts, labels or notices — and the Strom app
  is told it as work going on (`working[].saving`: images saved of those given). Only an image the browser held back
  waits for the person — to allow downloading several files from the site, said first — and a session that ended
  mid-way: saving stopped at its image, the next session goes on with it. Waits written before show so with no change.
  Once the cause is gone, such a task — and one of images only a browser reaches, once the agent's browser does, or
  only read from the screen of a viewer — goes back to the agent from What waits, one or a whole archive at once (the
  Strom app too: `waiting[].retry` says why it waits now and how many images): first in the queue, at most three
  times a day, and if held back again it waits once more, saying so.
  A scan saved once more with `--again` is taken as the image at once, the one there withdrawn and kept — no `strom
  media aside --take` for each image. Several images at a time cost far less: `strom media save --image 40,41,45` (at
  most ten, a page each or one address with `{n}`) gives one shorter script for them all — each image still on its own
  page at the person's pace — and one `strom media add --inbox --waiting` takes them; an agent with subagents hands more than
  three to the tree's subagent `strom-image-saver` (its context small, on the person's `model.cheap`, under the same
  hooks). A copy saved properly is the image ahead of a screenshot of the screen around it, even one of more pixels, and
  `strom media cites M… --move-to M…` moves the sources citing the screenshot to it, the screenshot kept.
- **Sends from the app lighter and faster:** a send from the Strom app is planned once instead of twice, and files the
  research already has travel by reference (their hash) instead of their whole data; a send naming a file the research
  cannot find is refused whole before anything is kept, and the app sends it again with the data. What waits never
  shows a send still being counted as 0 changes. Several devices on one research: a send names the browser or computer
  it came from (in `strom input list`, the history and the commit); a conflict of two sends names both devices; taking
  back one send leaves a part of a fact another device or the research changed since as it is, and says so.
- **A person's e-mails are a contact, not a residence:** e-mails from a GEDCOM (MyHeritage's residence with nothing but
  an e-mail, the Strom app's older note "E-mail: …") become the person's contact, shown apart from the facts in `strom
  person show` and on the person's card — never an event or a place the person lived, never given to the agent. Sync
  with the app adds and takes off e-mails like other edits. The new check `strom fixes contact-residences` turns
  residences an older strom made of e-mails into the contact (withdrawn, never deleted, undone by `strom fixes undo`).
  **Censuses written as an event of their own:** a person's census written as an event named "Census" ("Sčítání
  lidu", "Volkszählung"…) goes to the Strom app as the census it is, so loading the research's version no longer shows
  such censuses struck out each time; the record in the research stays as it was written. `strom check` warns of one
  person's two censuses of the same date, and a record cited twice says its words once in the fact's note.
  **Religion as a fact:** the religion a record writes of a person — the word in its column, or a mark there — is
  recorded as the person's Religion (RELI), the record cited and its date with it, never inferred from the parents,
  the parish, the book or the rite, nor from a word not read for sure. A second record of the same faith only adds its
  citation to the fact; a changed faith is a fact of its own. Where a person's own record names a religion in its
  transcript and the research has no fact of it, the agent's brief says so when the work is on that person.
- **Material sent to a list of people:** the Strom app can send a scan to a whole list of people (a census sheet, a
  register page) instead of one person. The material keeps the list as it was sent — its name, kind, rule and the IDs
  of its people; up to 50 of them are the people it is of, a longer list is named with a file of all its people. The
  agent's task is named by the list and says to match each name read on the scan to those people first, the whole
  tree only after.
  A scan of a source can be sent so too: it stays an image of the source, keeps the list the same way, and the task
  to read it has the list's people (up to 50) among those it concerns.
  **Sorting the material without the question:** a setting `sort.confirm` (per research with `--for-tree`, else for
  this computer): `ask` — the default, as before: the person's yes to the paid readings before every sort — or `no`:
  `strom material sort` sorts at once when the person asks for it, saying it was not asked; never by itself, and a run
  nobody watches still asks. Only the person sets `no`, in their own terminal or in the Strom app on this computer (one
  line in the bridge's log says so), never an agent; asking again is anyone's.
  **Material from the app sorted into the tree:** a file of a batch the Strom app sent (or other material sent from it)
  that the research sorts as a record, a document or a photo of people now goes into the app's tree at them — two
  partners of one couple at their couple — so the app shows it at the person, not only in the Materials window. The
  living are no exception: what was sent of them is sorted and recorded as of anyone else (keeping the living private
  belongs to the export). A file with a place in the tree, or one whose place was removed in the app, keeps what it has;
  a person taken off a file gets no place at it.
- **A research for a copy of a family tree:** the Strom app's link that starts a new research may suggest its name (a
  copy of a tree: "… (copy)"), offered in the terminal to keep or write over; the bridge tells the app the folder new
  researches are made in. A tree handed over with the numbers of another research (a copy of a tree that had one, from
  an older app) gets its people and sources the new research's numbers by the file's own marks — never the other
  research's numbers, a source's citations kept.
- **What helps most:** each thing that waits for the person with tasks behind it says how much dealing with it grows
  the family tree — a new generation above a person the research reaches, the direct line, the tasks it frees — and
  why, in a few words in the research's language; the Strom app can put what helps most first.
  `strom task list --state waiting --order gain` does the same in the terminal.

## 1.36.0

*2026-11-22 · goes with the Strom app 3.31.0.*

- **A try of the bulk verification at once:** the tasks of a try of the bulk verification (`strom verify bulk --try`)
  stand first in the queue — the next session takes them — and the Strom app can have them worked on at once, one
  session per task, by a link that names the tasks. Each task of the queue has its kind of work (verifying, records,
  material, places, stories…): `strom task list --kind`, and the Strom app filters by it.
- **Images saved by hand, more safely:** an image's number is taken from a file's name only when the name says it
  unambiguously (a file manager's copy "33 2.jpg" is image 33; a name with two numbers and no counter gets none); the
  files of a batch are numbered by their order only when none of them has a number in its name; a folder is taken only
  once its batch has finished downloading (a browser's .crdownload or .part beside it holds it back). A file that is the
  same scan as another image is never deleted: it is set aside beside it and said. A file saved under the number of an image registered already that
  shows another page (another shape or other handwriting) no longer replaces the image: it is set aside beside it and
  asked in What waits and in the Strom app — the image kept, the new file taken as that image, or its own number given
  (`strom media aside`). A sharper copy is taken only when it is surely the same scan — compared by the handwriting,
  not by the printed form; when that cannot be told, the file is set aside and asked as well.
- **The agent from the Strom app without the question:** a setting for this computer, `run.confirm` (Settings → 1 →
  "Starting the agent from the Strom app"): `ask` — the default, as before — or `no`, and what the Strom app asks that
  only starts the agent on the subscription or AI credit (a conversation, a task, the work on the queue, a conflict left
  to the agent, the identification of places — places of several batches ask only how many, and Enter starts at least
  one) starts at once; one line in the terminal says so and where the question is turned on again. Still asked: a
  question with a price in money, consents, deletions, a request sent, the condition of working alone, and any command
  of an agent. Only the person turns the question off — in the terminal or in the Strom app on this computer (one line
  in the bridge's log says so), never an agent.
- **Deleting a source:** a source can be deleted in the research — `strom source retract` in the terminal or deleting
  the source in the Strom app, only by the person, never by an agent (it may only propose it, with what `--dry-run` says
  it would take). The values stay; its citations are taken off the facts and kept in the source, a fact may become less
  sure, a task resting on it alone is given up, and a decided conflict that stood on it is marked for review
  (`strom conflict keep` keeps the decision as it is). What it takes is said first and the person confirms it; the
  source can be put back with its citations (`strom source restore`, or Undo in the Strom app). A source deleted in the
  Strom app while the tree is edited there is deleted in the research with the next send — only the person's send of the
  whole tree; otherwise What changed says why not. A deleted source never comes back with a later file or import.
  In the terminal `strom source show` says a source is deleted, when, and what puts it back, and
  `strom source list --retracted` lists the deleted ones.
- **Census records:** a research may use census records as a source — a household in one year shows who lived with whom
  and where they came from. Off unless the person turns them on, in the settings of the research ("Census records in
  this research") or in the Strom app; the agent may only propose it, once. A household is written for all its members
  on the tree at once (`strom census add`): the relation to the head, the age, date, place and house and the sheet's
  citation alike for each; the people off the tree only in the note. The relation is taken as the census forms write
  it ("head of the household", "wife of the head" and their words in Czech, German and Polish).
- **Names: how sure, and after a marriage:** a person's name is cited as a fact is, with how sure it is: the agent
  cites the name as the record it read gives it (`strom cite P… S… --status`, `name add --status`, `person add
  --name-status`; proven only on the original record), and the names an older research cited from its records become
  probable once by themselves (never proven; a name the person wrote or confirmed stays as it is; `strom fixes undo
  name-status` puts them back). The Strom app that shows it has the name verified together with the birth's record and
  confirms it against the scan like a fact. Of a woman married more than once, the name now is the one after the last marriage — the
  husband's surname of the latest wedding, in the wife's form too; a name chosen in the Strom app as the one now is
  taken over and stays so until chosen again. The file for the Strom app gives the names after a marriage last, the one
  now the very last, so an older Strom app shows the right one as well.
- **Several agents and researches at once, without getting in each other's way, and fewer turns lost in long runs:**
  each session holds its task while its
  agent gives signs of life — a task another agent holds is left to it, and the task of an agent that went silent is
  taken over after `task.hold` (what it wrote is kept, the task back in the queue). An archive that restricts automated
  access (a person's pace, the browser alone, a downloader's hourly cap) is used by one session at a time of all the
  researches sharing the folder: a task on it waits while another session uses it, and other work goes on meanwhile;
  working alone with only such tasks left waits for the archive at most `archive.wait`, and one bulk download of images
  from such an archive runs at a time on a computer, the next one queued behind it. Nothing is asked of the archive
  while waiting. The menu names the agents working directly too, and the Strom app learns who holds a task or an
  archive, since when and until when at the latest. The times are this computer's settings: `task.hold`, `archive.hold`
  (an archive held with no request to it) and `archive.wait`, each 30 minutes by default, from 5 minutes to 24 hours.
  Each line can have a run of the agent of its own: `strom run --research G…` (in the menu the line is chosen, its run
  in a window of its own named after the line) takes the tasks of that line, a second run of the same line is refused,
  and the work on the whole queue leaves the lines with a run of their own aside; at most `run.parallel` runs work in
  one research at once (3 by default, raised by the person alone) — the use of the agent's plan adds up. A new line
  inside another offers to take over the open tasks about its people (`strom research gather`). The Strom app sees each
  run, starts and stops them by line (`strom run stop`); runs on one computer share the plan's limit, the browser's
  plans, the pages of a website and the readers of scans.
  The agent's rules say to work in a browser tab of its own; a tab outside its group or a page that does not answer is
  followed at once by what to do (a new tab; the browser's work put aside only after a second timeout). A long text of
  `strom readings` or `strom searched` stops at about 20 kB with a line on how to narrow it and `--full` for all
  (`--json` stays whole; `strom searched` has pages like the other lists). A batch with failed lines also says which
  lines were not checked because they depend on one that failed. Options agents guess that mean exactly another are
  taken and said in a line (`strom recordset list --parish` as `--place`, `strom media list --image 5` as `--images
  5-5`, `strom readings --recordset`, `strom search add --query`); `strom person list --surname` finds a surname with
  its forms, as `strom query --surname`. The gate log marks a wait of the gate that a run started by the person went
  past (`pace`). Each run writes down why it ended (`.strom/runs/<run>.end.json`: the same reasons the Strom app is
  shown, its sessions, cost, last and next task).
- **Smaller fixes:** A range of images through the agent's browser: an archive in strom's list can be given a range of images in one go (at most 20, image after image at a person's pace, stopped at the archive's first check or refusal, the images left then saved by hand before another range of that archive), each archive only with the person's own consent (`strom allow archive <archive> --range`, or in the menu); no archive has it yet. Photos from the Strom app arrive much faster: sending photos or a batch of files from the Strom app
  to a large research no longer reads every image record of the research for each file: what the research already has is
  looked up in an index of the files' hashes (kept in `.strom/cache`, made again by itself whenever it is missing or out
  of date), and the bridge writes what the app sends through one strom process that stays running instead of starting a
  new one for each file. A newer Strom app hands over a whole batch at once: each file is checked and answered as soon
  as it arrives, and the batch is written as it is closed — one save, one rebuild of the family tree file and one notice
  to the app — while an agent at work gets the research between the parts. An older Strom app sends as before, only
  faster. A file of a batch that another program holds while the batch is closed (an antivirus, a sync or a backup)
  is no longer an error: nothing is lost, the Strom app waits a moment and is told why, and the research writes the
  batch's files by itself a while later. A batch closed unsorted whose files were sorted in the Strom app (Sort with
  the agent…) no longer stays “not sorted” in the app's menu: a file a sort went through to its end counts as sorted —
  in a research sorted so before too, with nothing in it changed.
  The Strom app shows the imported family tree files (GEDCOM, the app's JSON)
  in Materials and deletes them for good as any file of the material; one a source was made of only together with that
  source, in one step with one confirmation (`strom input delete … --retract-sources`).
  A person taken off a file of the material (Assign in the Strom app, `strom input assign --remove`) is no longer put
  back on it by the agent's sorting; added back, the file is theirs again.
  An archive strom keeps stricter than its own list of the archive's terms says (a downloader or a
  research's record read them so once) no longer shuts the agent's browser there quietly: `strom doctor`, `strom run`
  and `strom allow archive` say since when, why and what the list says, What waits and the Strom app ask the person once
  whether to keep it or take the archive's terms (`strom allow archive <host> --keep` or `--level <level>`), after which
  only the tasks the new level opens come back to the queue; where the person allowed an archive "through the browser",
  the agent's check of a page there points to the agent's browser rather than to the permission given already; a
  downloader or an archive recorded stricter than the list is warned of; a task split off by `strom task audit --fix`
  names the book's images by the book's title, without its ID and a verb; `strom task wait --images` given again for the
  same book joins its images (another book's are refused: one book per task); two tries of the bulk verification in a
  row come in the order they were asked, the older first; the gate of the subscription's limits reads them in a second
  or two, without going through the conversations kept on the computer; in the Strom app each citation of a family tree
  shows its own line of the tree again (a pointer an import made stays out), and an image's number known only from the
  registered scans is marked as such, so that the app adds it to the location without cutting another image's number out
  of it. `strom pack` and `strom trees remove` name the archives' scans as scans (which go along, which are left out),
  and the backup before a removal says it holds the family's photos and originals.
  In the terminal a hypothesis's question and variants name the people and families they give by ID by their names with
  the ID (in What waits and when the Strom app asks to decide one), and the agent writes them so too; a name written before
  the ID — a person's, or the partners' of a family — is never said twice.
  Runs side by side on one tree ("start another one beside it", a conversation beside a run): a run whose next task another
  took just before it began goes on with the next free task instead of ending the whole run; no task is taken twice.
  A line ended within a wider one still at work no longer leaves its tasks waiting for good: they count toward the
  narrowest line at work their people are in (nothing on them changes, so a line taken up again has them back); a
  paused line's tasks wait as before.
  A file sent to the research no longer starts the agent by itself, in a research started before too: neither a batch
  from the Strom app or a phone, nor a single file or the scan of a source from the app, nor material added in the menu
  (asked there whether the agent goes through it). The files wait in the material until sorted by hand or with Sort
  with the agent…; the person alone turns going through them by itself on for a research (`strom config set
  intake.auto on --for-tree`, Settings → 1, or the research's settings in the Strom app). Tasks made already stay.
  When the images searched in a book do not cover the years around a date known only from an age (born about 1761 by the
  age at death), the agent is told which years are missing and where the book goes on, before a “not found” is relied on
  — how many years either side is the research's setting `search.ageMargin` (default 5).
  A conversation about a line asked from the Strom app is refused in one sentence when the line is ended — nothing is
  asked or started. An image of another book is no longer fetched into a book by a slip: `strom fetch` refuses a book
  whose images came from another book of the connector, or a book of another connector's portal, and says which book
  it is; an image taken back binds the book to nothing.
  A send of the Strom app no longer takes off the note of a file of the material that the app never had in its tree:
  such a send stopped every later write of the research (accepting the sorting in the app said only “exit 1”); opening
  the Strom app or the next write gives the note back and writes what waited. A write of the Strom app that the check of the research
  refuses leaves nothing behind, and the app hears why.

## 1.35.0

*2026-11-19 · goes with the Strom app 3.30.0.*

- **The books with the most tasks:** strom says which books of the archives most tasks of the research need — open,
  put aside and waiting — so that one download by hand serves many of them at once: in strom's menu (What waits ›
  the books with the most tasks) and with `strom task books`, each with its archive, its years, how many tasks wait,
  its images on disk and missing, the images its tasks need and not on disk yet, and the folder for its images. Only
  books that can be downloaded and are not whole on disk yet are offered: the whole book where the archive's terms
  allow it (with the archive's own words), else the images the waiting tasks need. The download is optional: without
  it the agent goes on reading the book online. The agent hears at the start of a task which other tasks need the same
  book, to do them together, and `strom task list --book` lists them.
- **The books in the Strom app, and their settings:** the bridge gives the Strom app the books with the most tasks and
  what may be downloaded of each, and names each task's book in what waits and in the queue. From how many tasks a
  book is offered (`books.minTasks`, 5 by default) and whether the next session goes on in the same book
  (`queue.sameBook`, off by default: after a session in a book whose images are on disk, another task of that book
  comes first, at most 5 sessions in a row) are each research's own — set in the Strom app, in strom's menu (Settings ›
  Archives › Books with the most tasks) or with `strom config set … --for-tree`. A link from the app opens a book's folder, no terminal.
- **A waiting task under the book to be searched:** a task that waits for a book to be searched on an archive's site
  waits in the Strom app under that book, not under the book where the trail was found: the book the agent gives it
  (`strom task wait|edit --book`), else the one book its words name. While the book is still to be found, the task
  waits under no book, and no folder of another book is offered for its images. What waits in strom's menu groups the
  tasks by whom they wait on (an archive, an office, the family) as before.
  A task waiting for images the person saves by hand comes back by itself only when its wait names the book of the
  research and the images' numbers (`strom task wait T… --images B…:57-58`), one book per task. strom now refuses a wait
  that names the images only in words, the images of several books at once or a book the research does not have yet, and
  says the exact commands instead. `strom task audit` finds the waits written so before (by an older version) and fixes
  each in one step — the task waits for the images of its book, each other book gets a task of its own, the images
  already saved are taken at once — with a way back while nothing has changed since; a wait can also be kept as it is. A
  conversation about such a task (`strom chat --task`) begins with it, and the agent writes the fix only after the
  person's yes.
  The Strom app gets the same findings for each waiting task and can fix the wait, undo the fix or keep it as it is.
- **Images of a book from the person:** images saved by hand into the folder of a book that no task waits on are taken
  by strom (the bridge, or the next session) by the image number in their names, and every task of the book reads them
  from disk; a portal's JPEG 2000 files whose names count the image × 10 (MZA Brno) are counted back. For a task that
  does not know which images of a book it needs, a scan sent from the Strom app is no longer refused when its name
  gives no image number, or several (a year and an act's number, a camera's date and time): it gets the book's next
  free number (after the highest there), several at once one after another; a number given in the app, or the one
  number in the name, still goes first. The bridge tells the Strom app the next free number, so that the app can offer
  it. A copy a file manager made of a saved image (`33 2.jpg`, `33 - Copy (2).jpg`, `33a kopie.jpg`) is the image its number names, a file named by its number alone is never numbered by the order onto another image, and a file that is the same scan as another image is set aside beside it and said, never deleted unsaid. A task woken by the images given for it comes next: a task that waited for images of a book comes back into the
  queue next, as if put next by hand (after the work at hand), when the images come from the person — sent for it from
  the Strom app, saved into its folder of the shared inbox, or taken with `strom media add --inbox`. Several woken at
  once all come forward, among them in the usual order. It holds once: after a session on the task the usual order
  applies again. A task woken otherwise (an archive's reply, a decision, a letter, images an agent or a connector
  downloaded) keeps its place, and an order set by hand (at the end, a branch not researched) stays.
  Brandenburg's archive (BLHA) by its reply of 18 November 2026: single images of its church-book duplicates (Rep. 5KB,
  CC-0) may be saved through the person's browser at a human pace and read by the agent — never a search through its
  database, never a whole book; cited as "BLHA, Rep. 5KB Nr. <n>" with the image's number.
- **Notes from the Strom app:** a godparent's or a witness's note edited in the Strom app 3.29.0 or newer comes back
  into the research, from its file and from what it sends straight through the bridge alike. A note that is only the
  beginning of the research's own (as an older app kept it, or shortened in the app — a cut between a letter and its
  accent too) is never taken by itself: strom sync says so in one line, and a question waits for the person (in what
  waits and in the Strom app) whether the shorter note is taken or the research's kept. It is asked once: the same tree
  sent again asks nothing more and says that the question still waits. When strom puts back the notes that a send of the Strom app wrote to a fact alike, a
  note changed since is left as it is and a task to check it waits for the person (in what waits and in the Strom app),
  never only a line in the history.
- **Windows: nothing left running after the login check, a link's window titled:** the check whether the agent in the terminal is logged in
  ends everything it started when it takes too long, and the readers no longer print Node's warning DEP0190.
  The terminal a link of the Strom app opens on Windows is titled Strom Research (a second installation's with its
  name), not with the path of node.exe. `strom doctor` and the report of `strom error` say how many bridges to the
  Strom app run on the computer, of which research each is, its memory and the sum, and mark one whose research is
  gone; nothing is ended.
- **No changes reported that were not made in the Strom app:** after a write from the Strom app, "not written" no
  longer lists a citation of a family of one parent (an older Strom app sends it with an empty marriage),
  nor a source of the edits in the Strom app (the app never gets those sources) as removed.
  A link of the Strom app that opens a terminal or does something on the computer is confirmed to the app as soon as
  the terminal comes up or the thing is done, so the app stops waiting at once and says only when nothing opened.
- **The family's material: packed apart, batches along, put aside while the agent is away, the Strom app's photos and files kept with their places in the tree:** `strom pack` and taking a
  family tree off this computer tell the archive scans apart from the family's photos and originals: the package says
  how many of each it holds, and taking a tree off asks about the family's photos and originals on their own (they stay
  unless the answer is yes) — nobody can fetch them again. A package carries the batches the Strom app sent the family's
  material in (their name, people and note), and unpacking puts them back. A package that would be over 4 GB is refused
  before anything is written, in one sentence: the whole folder copied takes such a research along. A research waiting
  for its agent puts the tasks of the material that comes meanwhile aside, as an archive does; they come back into the
  queue as soon as an agent works on it again.
  Portraits, a couple's photos and the files attached to a
  person, a couple, an event or a source in the Strom app are kept in the research when the app sends its tree: each
  file once (by its content), as a record of the family's material with its title, kind, date, note and its places in
  the tree. A new portrait keeps the one before as an older version. A file taken off a place in the app is taken off
  only when the app sends all its files and only what the app had already been given (never a file added in another
  window or what the research added), and `strom sync undo` puts it back; the file itself is never deleted. The
  research gives the files back to the Strom app with its tree, a package (`strom pack`) carries them, a couple's
  original sent from the app is material of both partners, and a tree adopted from the app brings its files along.
  Older research data need nothing: the schema goes to 3 by itself, nothing rewritten.
  What the Strom app shows of the material says where each file
  is used (people, couples, events, sources), where it was cut into excerpts or cited, and which tasks need it; a file
  taken off every place in the tree shows as removed and can be given back. Titles, kind and date are edited for one or
  many files at once (`strom input edit`, also from the app, with a way back), and a person added to a file of the tree
  becomes its place. In a research with an agent, chosen files can be sorted by a reader (`strom material sort`, or
  from the app): it proposes a title, date, kind and places with its reason and how sure it is, writes nothing, never
  overrides what the person set, and counts as reading in the app's limits. The readings are paid: a sort starts only
  after the person's yes (in their terminal, a window of the system, or the app's dialog), never by itself or by an agent.
  A file plainly not about the family (a screenshot, a receipt, a file sent by mistake) the reader says so of, with
  its reason, so that it can be hidden in the Strom app; nothing is hidden or deleted by itself.
  A sort reads a text file (.txt, .md) as text and judges it by what it says, says while at work how many files it is done with (the Strom app shows it), and says of every file without a proposal why (nothing said, nothing new, left out, its reader failed). A reader may also say which file is the back of another photo or page it was given, and which picture is the portrait of a person, for the Strom app to offer.
  A sort of the material starts without asking only when the Strom app's bridge took and signed it; a record written any
  other way (or queued by an older version) is not started and is asked for again in the app.
  What the Strom app shows of each file names the sources made from it, cut out of it or with an image of its content,
  with the people citing them and whether its tree has them; a file a sort left without a proposal and a file of the
  same content as another are said, so that they are not sent again, and the list comes several times faster in a
  research with many images. Up to 1,500 files are sorted at once from the app: in batches of 50, one after another
  while the bridge runs, each within the app's reading limits and shown as soon as it is done; the whole run can be
  stopped at once. A file of the family's material can be deleted for good — only by the person (`strom input delete`,
  or in the Strom app after a list of everything it touches), never by an agent: its sources keep their text and
  citations, its images and excerpts go only when no other file or research keeps the same content, and it remains
  only in earlier backups of the research.

## 1.34.0

*2026-11-15 · goes with the Strom app 3.29.0.*

- **The main citation and one order of citations:** every fact's citations come in one order in every file — the
  main citation first, then the record of the event itself, the other originals, the rest by how sure they are. The
  main citation is the person's own choice, in the Strom app or in the terminal with `strom event main`; an agent never
  changes it. `strom person|family|event show` say the order and which one is the main.
- **Citations removed in the Strom app:** a citation the user removes in the app stays removed, also after the
  research's version is loaded again, and the research does not cite it again; undoing that send brings it back. A
  change in the app of a fact the research has taken back since is never written in silence: the app is told why.
- **Working alone under a condition:** when the agent's plan limit cuts off a session, the work waits until the limit
  resets (shown as paused in the terminal and the Strom app), then asks the condition again and goes on — the
  interrupted task back in the queue. An agent's notice that its limit was hit is read as the plan's limit, with its time.
- **Notes from the Strom app:** the user's edits of a fact's note come back into the research, each to its own fact,
  the earlier text kept in the note's history; a note taken away takes nothing away. A godparent's or a
  witness's own event in the app's GEDCOM is named in the research's language.
  The app's own second birth or death and its entry of a birth or a death are known in Polish too, never reported as
  not taken over.
- **A home that holds a research already:** `strom setup --home <folder> --use-existing` (and the setup on a yes) takes
  that folder as the home as it is — nothing is moved and the old folder stays as it was.
- **Refused commands:** a command the agent's permissions refused is kept whole, also one of several lines, so
  `strom error` sees all of it; only its report shortens it.
- **Another family tree under the research's name:** a send from the Strom app that carries hardly any of the
  research's people, only others (the app's sample tree, say), is refused and nothing is written; if it is meant,
  `strom sync <file> --force` takes it.
- **The agent in the terminal not logged in:** the readers of `strom read` and working alone start the agent's own
  program in the terminal, which has a login of its own, not the desktop app's. When it says it is not logged in,
  nothing is started and the message says how to log in; a reader that ends so is said the same way, never only "auth".
  `strom doctor` says in a line of its own whether the agent in the terminal is logged in.

## 1.33.0

*2026-11-15 · goes with the Strom app 3.28.0.*

- **Archives only a person's browser may enter:** the agent no longer tries strom's downloader or catalogue search
  there. Their images go one at a time through the agent's browser (`strom media save`) once the person allows "through
  the browser", else the person saves them by hand; the brief and the refusals say this next step at once.
- **Images saved through the browser:** the book is taken from what the task waits for or from the archive's page; the
  saved file carries the research's mark, so a file of another research in the shared downloads folder is never taken. Image viewers built into a page's own code (OpenSeadragon
  inside React) are found too; a viewer strom cannot reach is said with what the person does instead.
- **Searches and history:** a search that found something is recorded after its source, and says the order when the
  source is missing; a source found by mistake is taken off with `strom search edit --drop-found`. `strom history
  hide|show` check what they are given before anyone is asked; one event is read with `strom history list --event <id>`.
- **Writes after images that just came:** a session started on a task whose saved images had just come is committed; a
  research whose every write was refused after it writes again by itself.
- **From the Strom app:** a fact sent back in another shape of the same kind (an event of type Census for a census) is
  recognized as that fact — no change when nothing changed, an edit of that fact when its date did.
- **Weak and awaited images:** a weak scan is saved once more with `strom media save --again` as a new copy beside the
  first, nothing removed, and the sharpest copy is the image; an image a task waits for says who waits and the next step;
  a download still being written is waited for, and `strom fetch --take` takes a list of images even beside a page plan.
- **Indexes:** an index of another parish is never offered through a jurisdiction that does not say which parish; the
  years of a jurisdiction count.
- **Commands as agents type them:** another name for an option or a command is taken, or answered with the right one;
  `strom grep --in` with the start of file names reads those files.

## 1.32.0

*2026-11-14 · goes with the Strom app 3.28.0.*

- **Questions over the family tree in one call: `strom query`.** How many millers in the family, who lived at house 12,
  who was born in Lhota in the 18th century: one row per fact of a person with its value, place, house, date, how sure
  it is and its sources, and how the person is related to the main person, in words — in the research's language, with
  the side (the father's, the mother's) and the generation, as the Strom app's relationship finder says it. Filters by
  kind, occupation, value, place, house, years, surname (its other forms too), source and status; whose facts: the
  direct line, the blood relatives (the default, side branches too), with their partners, or the whole tree. `--count`
  and `--by generation|kin|place|decade|surname` count them. Retracted people and facts never come, disproven ones only
  when asked for. **The stories too: `strom query --story <word>`** gives the people and couples whose story holds the
  word, each with the sentence and the sources it rests on. A house written with its own word (č. 7, Nr. 7) no longer
  shows the word twice, on a person's card too.
- **Occupations in their Czech, German, Latin and Polish forms:** mlynar finds Müller and molitor too; people with the
  word only in a name or a note are counted apart, with the `strom find` that finds them.
  **The research's own forms: `strom occupation add|list|remove`.** A form the list lacks (another
  language, an old spelling, an occupation it does not know) is added by hand, without an agent —
  `strom occupation add olejník de:Ölschläger` — and kept with the research; the agent adds what the records name the
  same way and says so, never changing what was added by hand. `strom query` says when a word is in no list (found only
  as written) and how to add its forms. The built-in list knows 40 more trades and ranks of the registers (sexton,
  gravedigger, tanner, barber-surgeon, bell founder …).
- **The agent answers questions over the tree with `strom query`,** with each person's name and ID in brackets (to open
  them in the Strom app: `strom app --person P…`; an app before 3.21 opens the tree), the relation whole and the source by its title, and says how sure each fact is: a lead or a
  probable one never as a fact. A story only shows where to look; whose a record is, who a person is and verifying facts
  go on as before, from the records.
- **Events shared in the Strom app** (a census of a household, a move) and a godparent's or a wedding witness's own
  event of a role at another's are read from its GEDCOM and its JSON, kept with each fact and given back as they came;
  from the app's 3.28 who shares an event is decided in the app, a sync taking its change as the user's. GEDCOM 7's
  `ROLE` of a participant is read in another program's file. A person's census in the app's JSON is no longer left out. A research started from the Strom app's tree takes in from its JSON all its GEDCOM gives: shared events and
  roles, the godparents, witnesses and everyone at an event, a death's cause, ages and houses, a divorce with its date,
  each child's tie to each parent, the name after the marriage. The user's own long notes are kept whole, no longer cut
  at 500 characters. A research started from the app's tree with a long note holding an emoji could leave out a person
  or a family; the next sync adds it.
- **The queue from the Strom app:** a search in the whole queue (a task's or a person's number, a name, words of the task,
  its book, archive or place, without regard to accents; the searched words kept nowhere); "next" puts the last chosen
  first and can be put back exactly; work on the queue opens a terminal that shows what will start and starts it only
  on a yes — a number of tasks (`strom run --tasks N`, ends after N settled), or work on its own only under a gate. The bridge to the app works far less in a large research while nothing changes.
- **A setting for archive viewers a browser draws slowly.** Where the browser draws a tab only about once a second
  (drawing without the graphics card, a remote desktop), the archive's viewer (ACTA PUBLICA) needs minutes for one
  image and saving gave up after 30 s with "the viewer's tiles did not all come". That message now names what helps:
  `strom config set browser.tileWait 180` (60–600 s) — the script then waits while the tiles still come and answers
  the agent "strom-wait" until it is done. Without the setting nothing changes.
- **A research sealed on another computer is read without taking it over:** the previews of `strom source split`,
  `strom sync <file>` and `strom input names` (what a split would do, what a family tree would bring, which married
  names would be added) are shown as any reading is; writing them (`--apply`, `strom sync --app`, `--undo`) still waits
  for the research to be taken over (`strom seal adopt`). `strom repair undo <stamp> --json` without a terminal now
  answers as `strom repair` does: `status: "needs-consent"` with the command to run in a terminal, not only exit code 4.
- **Codex on Windows and its sandbox:** an agent whose sandbox keeps strom from the settings or the research is told so,
  with the command to run outside it, instead of being sent after a setting that was on. Codex lets strom out of its
  sandbox only as a plain command — no `&`, pipe or `cd` before it, no dash (–) and no quotes inside a quoted text in
  its arguments; the agent hears so (AGENTS.md, `strom guide`, the sandbox's hint), with the way for a longer text: its
  command in a file of `notes/`, run by `strom batch --file`. A task at which the sandbox or the permissions kept strom
  from the research in three sessions in a row is put aside (nothing recorded), with its reason and what helps (`strom
  task show`), and the run goes on with the next task; never more than one at a time — when the sandbox refuses
  everything, the run stops as before. `strom error` shows which commands were refused, shortened and masked.

## 1.31.0

*2026-11-12 · goes with the Strom app 3.27.0.*

- **`strom repair` no longer removes work a damaged history hides.** When a research's git history is readable but
  older than its records (a cloud drive put back an older `.git`, iCloud's copies such as `index 2` beside it), `strom
  verify`, `strom check` and a refused write say `history-reverted` with the number of records a repair would remove,
  and point to the way that loses nothing: the whole folder backed up, `.git` put back from a backup or Time Machine,
  or `strom seal accept` by the user. `strom repair` that would remove more than three records, or any such record,
  says what and asks the user at their terminal; an agent never runs it. What a repair moved aside comes back with
  `strom repair undo <stamp>` (the user, in their terminal; one sealed operation), also after a repair of 1.30.

- **One bridge per research, even after an update.** A bridge of an older strom left running beside the research's
  own ends by itself: when its successor finds the research held by another bridge, at its next check, or when the
  update removed the strom it runs from (before, it kept failing every 16 seconds). The hand-over to a newer strom's
  bridge is quicker too: the old bridge keeps answering while the new strom is checked.

- **An image saved from an archive's viewer waits while the browser does not draw its tab.** A browser draws nothing
  in a tab behind another tab or in a window covered or minimized, and the archive's viewer then never reported its
  tiles as all there: saving gave up after 30 s with "the viewer's tiles did not all come" (ACTA PUBLICA). The wait
  now counts only the time the browser draws the tab and goes on once it draws it again; a tab not drawn for 30 s is
  said as that. When the viewer is paged meanwhile, nothing is saved under another image's name.

  **`strom fetch` says an image that costs many requests, as `strom connector test` does.** A connector built before
  1.30 that puts each image together from tiles (a hundred requests an image, hours for a book) fetched without a word.
  Now the first images of a fetch tell the agent once what one image costs and how long a book takes at the archive's
  pace, with how to stop a fetch in the background and what to look for first (one request an image). Taken from the
  fetch's own count: nothing more is asked of the archive. `strom fetch --status` and the brief say it too.

- **Joining a family to a side branch is work off the lines.** A task that would join people nothing links to the tree
  helped a line whenever it joined them to anybody of the tree — also to an ancestor's sibling, so it went with the
  line though work off the lines was set to wait at the end. Now it helps a line only when it joins them to a person of
  the line or their partner; joined to a side branch, it belongs to that branch and comes as its choice says. A
  hypothesis of the line and a reason the agent gives keep their place. The bridge's `/status` says how the task at
  work helps a line (feature `working.helps`), so the app can say why it goes with the line.

- **The research in the Strom app's table.** For a Strom app that shows it, the file for the app says each person's
  place among the research's lines by the rule the queue goes by: in a line (every line they are in), the partner of a
  person of a line, a side branch off the lines (with the line it was added to), or an island nothing links to the tree;
  the header names the lines and the branches. Under each person also the tasks that wait outside for them (a letter
  sent or still to send, a question to the family, a site to look at) with where each is handled, and when the
  research added the person. The bridge's `GET /directions/people` says the same places live, with a fingerprint that
  `/status` repeats (feature `directions.places`).

- **A hypothesis decided in the Strom app.** Where the app shows a hypothesis whose variants say whose child someone
  is or which couple, a variant is picked there (or none holds, left open, the decision taken back). The research's
  terminal shows the question with its variants and what would be written, asks once — Enter is yes — and why (Enter
  keeps the app's words), and writes it as the user's decision made in the Strom app. Several of the agent's proposals
  are taken at once the same way. A hypothesis whose variants connect no one is picked there too: only the decision is written, the tree stays as it is, and the terminal says so before the yes. Whether two records are the same person, or siblings, is still decided in the
  terminal, on the hypothesis's whole screen. The decision is on the tree at once: the chosen variant's child or
  couple written in the same save, citing the variant's source, in an archive too — the agent does not record it
  again; what the tree refuses (a child with birth parents already) is said with why and left to the agent. Changed, what
  the decision before wrote is taken off; taken back, what it wrote is taken off, unless other work stands on it by
  then — another child, a fact or source of the family, a merge, never the people's own facts (the app is told
  beforehand); a change that would keep the earlier link and could not write the new one is said before the yes and Enter then cancels, also among several proposals taken at once; `strom hypothesis decide --reopen` does it in the terminal too (the user's only). For
  the app, the Strom file says who decided and where, the decision before, the agent's proposal, what speaks against
  each variant and how many people it joins to the tree; the bridge's `/status` lists the hypotheses that wait
  (features `hypothesis.decide.link`, `hypotheses.accept.link`).

- **An entry is found again when the archive changes its links.** Where an entry stands in its book is kept field by
  field: `strom source add|edit --folio` (the page or folio as the book numbers it, "fol. 12v"), `--image` (the
  image's number on the archive's portal) and `--call-number` (the book's, for an entry in no record set), beside
  `--locator` for the rest (the entry's number). `strom source show` says the archive, the call number, the folio and
  the image together (an image also from the registered scans), and proposes the folio and image an older locator
  names — never written by itself; existing sources stay as they are. The file for the Strom app and other programs
  keeps one readable PAGE composed of them ("pag. 112, entry 3, image 57"), the call number as CALN; the Strom app
  gets the fields themselves from the version that reads them (bridge feature `sources.fields`), and its edits of them
  come back by sync like a page's. The agent fills them in as it records, and a link that no longer opens is found
  again by them. A PAGE never says two image or folio numbers: when an older locator names another than the field, the
  field's (the locator itself kept), and `strom source edit` and `show` propose the locator's rest. Older sources are
  split into the fields at once by `strom source split`: a preview of what each would become (a locator in which
  nothing is recognised stays as it is, up to three such shown as they stand), written by the user with `--apply` as one step and undone as one (`--undo`);
  an agent only offers it. The split is done from a Strom app that offers it too (bridge feature `sources.split`): its
  preview says how many sources, the split is written on the user's click as one step on that preview and taken back
  whole. A folio, image or call number the user removes in a Strom app that keeps these fields is removed in the
  research too (undone with the sync); an older app removes nothing. When a locator says nothing but the folio and
  image its fields give, `strom source show` proposes emptying it, and `strom source edit --locator ""` does so.

- **Smaller things.** A fact whose verification the user moved to the front is marked as asked for in the file for the
  Strom app, so the app no longer offers to move it forward again. `strom error --note` also hides the inflected forms of
  the names and places the research knows ("from Brno" said as *z Brna*). `strom task wait --request` finds the file
  also when its name is given in the other Unicode form (a path typed on a Mac, used on Windows). What comes next — in
  the menu before `strom run` and in the Strom app's queue — is the order `strom run` takes: at a story's turn one story
  first, not all of them.

## 1.30.1

*2026-11-09 · goes with the Strom app 3.26.0.*

- **A research whose history a cloud drive damaged can be taken on as it is.** When the oldest logs of a research are
  gone and its git history cannot be read (a research once in iCloud Drive, say), `strom verify` says so and every
  record it no longer finds sealed points to one way: the user looks the records over and runs `strom seal accept` in
  their own terminal. Without a yes it only counts what it would do; with it, it seals the records as they are in one
  operation, moves the damaged history aside (`.git-damaged-<when>`, never deleted), starts a new one and sets iCloud's
  copies (`… 2.lock`) aside. No record changes, nothing is deleted; an agent never runs it, and what the check finds of
  another kind is never accepted. Before, every write and `strom check` stopped on the damaged history, and `strom
  repair` could only return an older state.

## 1.30.0

*2026-11-09 · goes with the Strom app 3.26.0.*

- **Facts checked against their originals.** A birth, a baptism, a marriage, a death or a burial that cites its
  original record but stays probable or possible is verified by the agent against that original: it looks at the scan
  and either raises the fact to proven or writes down why it stays as it is. An older research is gone through once
  after the update (only people linked to the family tree, nobody living; `strom fixes undo verify-originals` takes it
  back), new facts as they come. By hand for a person, a family or one fact, first in the queue (`strom verify facts
  <whom>`, or from the Strom app); in bulk for a line, a lineage or the whole tree with an estimate of the cost – started
  by the user alone (`strom verify bulk`); stopped by `strom verify stop`. A fact the user confirms against the scan in
  the Strom app the agent never changes – it only proposes. A value the user entered or one from a family tree is never
  overwritten: what differs is a proposal for the user to decide. How many facts wait is said by `strom check`, `strom
  doctor`, `strom stats` and `strom verify status`.
  A confirmation in the Strom app holds for the value the user saw: a fact changed since is not confirmed.

- **Values from an imported family tree are guarded.** A tree from another program (GEDCOM) gives leads: the agent
  changes such a value only by a record it cites, and the value from the family tree stays kept beside it ("originally
  from the family tree: …") and can be put back (`strom event revert`, `strom person revert`). Without a cited record –
  and always when the user decides the hypotheses – the agent only proposes, as a conflict for the user to decide. What
  the user entered or changed, in the Strom app or in strom, the agent never changes: it only proposes – nor through a
  file it brings in with `strom sync`. The agent's proposals are told apart in `strom conflict list` and `show`, and
  close by themselves once the value proposed holds. A research made before is marked once after the update (which
  values came from an imported tree, which are the user's): no value changes, and `strom fixes undo origins` takes the
  marks back; `strom fixes show origins` says how many values were marked and in how many records. A proposal whose value has changed since it was made (the user edited it) is out of date: it cannot be
  taken – nothing is written over the newer value – only closed keeping the value. What a proposal cannot carry (a cause
  changed together with a date) is said in the sync's result, never lost.
  A value that came with the family tree from the Strom app and nobody has changed since is guarded as the user's own.

- **A family tree imported again finds its people.** The IDs a program gave its people and families (MyHeritage's,
  Gramps', FamilySearch's and others' `_UID`, `EXID`, `_FSFTID`…) are kept: a tree of the same program taken in again
  (or into the research from another program) finds the people by them – never twice, the new facts added as leads; a
  newer file of the same program's tree with a name, sex or birth date changed there finds the same person, what differs
  added as a lead beside the research's and said; a person only maybe the same (another program's file, another ID of
  FamilySearch) is said, never joined and never put into a family where the one they may be is already, and `strom
  check` names two people with the same ID of a family tree to compare and merge. The IDs go back to the
  Strom app with the research. What the file has that is not taken (media, the program's own tags) is counted in the
  result. In a research made before, the IDs of its earlier imports are read from their files, so the
  same tree taken in again before the marks are set adds nobody twice either.

- **A problem reported in one file.** `strom error` packs what is needed to tell what happened into one ZIP in the
  downloads folder (else the current folder): the version, the system, `strom doctor`, the agents, the connectors, the
  bridge to the Strom app, the research in numbers only, the technical logs of the last 7 days (`--since`) and the
  commands that ended with an error. Nothing of the family tree goes in – names, places, notes, transcripts, images,
  paths with the user's name, logins and tokens are left out or masked to stable codes – and nothing is sent: the user
  sends the file, to the address the command says. `--about fetch|sync|agent|install|windows` adds the details of one
  area (the table is in `strom error --help`), `--where` says where the problem happened, `--note` says it in the user's
  words (it goes as written – only names the research knows are replaced); the data of named people, families or a book only with `--with-data` and the user's yes. Asked to report a
  problem, the agent asks where it happened, runs it and tells the path – it never sends, opens or copies the file. In
  the menu: Maintenance → Report a problem. The research is only read, a broken one too.

- **The file for the Strom app is written for a research with a hypothesis decided with its reasons** again: for the
  app from 3.25.0 (or of a version unknown) `strom export gedcom` refused it and `output/tree-strom.ged` after a session
  stayed as it was (the research opened in the app through `strom app` was never affected). **Following a large
  research live in the Strom app opens much faster:** the tree for the app is made once for each state of the research
  and kept, also when the bridge starts again, and while the app follows, a change is told once its tree is ready.
  The bridge no longer ends when the research's disk is away for a moment, and a second bridge started for the same
  research ends at once instead of running on unseen.
  An update while strom starts the bridge no longer leaves two bridges: one stays, at the address the app follows.
  An app that has the newest tree already is sent nothing again.
  An app that asks for it is sent the tree with each image named by its content, and loads only the images it does not have yet.

- **A fact shown or edited at the terminal** (`strom event show`, `strom event edit`) is said in the research's
  language. In the Strom app, a family tree taken into the research no longer gives the first line of it as the
  reference of the whole tree: each fact says its own.
  **Family trees from Windows programs in code page 1250 or 1252 ("ANSI")** are read with their letters right – Czech,
  Polish, German, as the Strom app reads them. A character that cannot be read is said, never replaced silently.

- **Codex in the ChatGPT app, said as it is.** The setup there no longer speaks of Codex's hooks (that line is for Codex
  in the terminal), and `strom doctor` says to confirm them in the terminal alone. The ChatGPT app's browser runs
  through ChatGPT's cloud and calls no rule of strom's: strom no longer says it watches it, and the agent working there
  goes to an archive with restrictions only through the person (`strom task wait --images`). `strom doctor` and the
  setup say so as a warning, with the advice for ChatGPT's "cloud browser" dialog at such an archive: *Deny*, never
  access to all relevant sites. Codex in the terminal stays watched – now also its browser opened through
  `createBrowserTab`.

- **A download of a book's images that its connector stops on an error** says which images it did not fetch and the
  command that fetches them (only those – what came is not asked for again), ends with an error (it said success), and
  `strom fetch --status` and the brief tell what is left; a download an archive refuses part-way ends as before, with
  its own advice. **A transcript confirmed in the Strom app shortly after midnight** carries the new day, by this
  computer's calendar (it said the day before).
  **Building a connector:** `strom connector test` warns when one image costs many requests (tiles) and says what to
  look for first – the portal's link to the whole image, or the download of a whole book – with the time a book would
  take at the archive's pace; `strom connector new` quotes what strom knows of the archive's terms.
  **macOS: the Strom app opened from the research** (follow live, a file for the app) leaves no Google Chrome icon in
  the Dock's recent apps: the address goes straight to the browser already running, the app's window opens as before.
  **An image the agent's browser was to save and the browser held back** (Chrome saves one file of a site by itself, the
  next only once the site may download several files) is said: what waits names the site to allow, once, in the
  browser's address bar.

## 1.29.0

*2026-11-08 · goes with the Strom app 3.25.0.*

- **Who decides the hypotheses: the user, or the AI.** A new setting of the research (`strom config set hypotheses.decide`,
  the setup's question beside the other choices, Settings in strom's menu, the Strom app's research settings): *the AI decides*
  or *the user decides*. With the AI deciding, the agent decides a hypothesis itself once a cited
  record supports one variant, with the variant and its reason; it never overturns the user's own decision, and a branch
  of ten or more people off the tree it joins only on two sources with nothing against them – otherwise it proposes.
  Each of its decisions is marked as the agent's, listed among the changes and changeable at any time; switching the
  setting changes no decision made. Where nothing is chosen, the AI decides – in a research made before too; back to the
  user deciding: `strom config set hypotheses.decide person`. strom's setup recommends the AI's deciding and offers it
  first, *the user decides* chosen there is kept; once the user decides, only a person turns the AI's deciding on again,
  with a second yes.

- **Every hypothesis can be decided from the menu.** With the user deciding, what waits offers also the open
  hypotheses without the agent's proposal – decided with a variant and a reason, or left open; with the AI deciding
  (the default) it offers only the agent's proposals. From one person's review and from a link of the Strom app any
  hypothesis can be decided, whoever decides, and a decided or set-aside hypothesis can be decided again with a reason,
  the earlier decision kept readable. With the user deciding, the agent proposes a decision wherever the records point
  to one variant.

- **The research in the Strom app stays on.** The bridge to the Strom app no longer ends by itself after two hours with
  nobody asking: it runs until it is turned off or the computer goes off (`live.idleMinutes` 0 by default; a value set
  before stays). The Strom app gets a switch for each research and a choice in its settings – until the computer goes
  off, or after two hours with nobody asking – both written through the bridge. Turned off in the app, the bridge stays
  off (new work in the research does not bring it back) and keeps its address, so turning it on again – from the app
  through a link of strom, or with `strom live start` – needs no new connection.

- **The agents' desktop apps watched as the agent in the terminal is.** The built-in browser of the agent's app keeps the archives' terms as
  the agent's browser in Chrome does: an archive that lets in only a person's browser without the person's yes is
  refused with the same advice, an allowed one is recorded and kept to its pace; local pages are left alone. strom's
  commands typed into the app's own terminal follow the same rules as in the shell (what only a person does, the bridge
  of the Strom app); the agent is told to run strom through its shell. Nothing of the app is switched off. The app's
  terminal knows strom under any of its names – another channel's, a second installation's, the package through a
  package runner, a path to it. Codex's browser (in the ChatGPT app) keeps the same rules by the addresses its code names,
  once strom's hooks are confirmed in Codex – `strom doctor` and `strom chat` say when they wait; code naming no address
  is never refused, only recorded. With them confirmed, an archive that lets in only a person's browser opens to Codex's
  browser too with the person's permission "through the browser", as to the agent's browser in Chrome (`strom net web --check
  --browser`, `strom doctor`, the brief, the Strom app); unconfirmed, as before. Computer use stays unwatched. What strom watches in each agent and app: `strom doc R12`;
  an agent with computer use is told to drive the Strom app through a browser's page tools and the research through strom.

- **The agent's desktop app without the agent in the terminal.** strom now says what goes and what does not: the conversation in the app
  goes on, while working alone, reading scans and the work from the Strom app need the agent in the terminal – said
  before any question or estimate of the cost. The settings and `strom doctor --fix` offer to install it (it can be
  declined); `strom doctor` tells the browser in a conversation from the browser of a run alone. A conversation without it
  reads scans with strom's own scan reader.

- **A source counts as read by the user only when the user read it, and a fact is proven only from the original
  record.** A transcript typed by hand at the terminal, or confirmed in the Strom app, makes the user its reader; what
  imports, conversions and batches wrote under the user's account no longer does. A fact is proven only on a cited
  original record with primary information; one without it becomes probable, the reason kept in its history, while one
  the user made proven stays and waits in What waits to be kept or made probable (`strom fixes review proven-originals
  keep|lower`). Existing researches are set right once by themselves, listed among the changes (`strom fixes undo
  readers|proven-originals` puts it back). A GEDCOM of another program never makes the user a reader nor a fact proven.
  A confirmation in the app holds for the wording it was given to and can be taken back there; on an original record
  with primary information a fact may then be proven, otherwise at most probable.
  **A transcript the user read or confirmed is the user's.** Nothing but the user's own terminal or the Strom app
  changes it – whatever the command (an edit, a batch, a sync, a fix, an undo, an import). An agent's other wording is
  proposed instead: a note at the source and one task for the user per source, which no agent takes or closes;
  decided in What waits, through a link of the Strom app or in the app – the proposed wording taken as the user's, or
  the transcript kept and the same wording never proposed again; either decision can be taken back (the earlier
  transcript with its confirmation back, the proposal waiting again).

- **Each reader of a document with its own agent, model and effort, and a source read again from its original.** `strom
  document read|again --agent/--model/--effort` (and `--blind-…` for the blind reader), or the choice in the Strom app;
  with nothing chosen it reads as the research's settings say, never with a cheaper model. The result says who read it –
  in the terminal, in the reading's file and in the Strom app. A source is read again from its original on this computer
  (`strom document read --source S… [--clip …]`, or from the Strom app), its readers never shown the transcript; the new
  reading is kept beside the source, and where it differs a task holds the two against each other – the transcript, who
  read it and the user's confirmation stay as they were. Excerpts of one image that overlap or touch are read as one
  view, and words of the transcript outside the excerpt read (a heading of the page above it) count as no difference.
  `strom fixes` takes a reading of two readers as its first reader's: a blind reader of another model is never an
  earlier model to read again with, and a reading one of whose readers read with today's model counts as read with it.
  Reading again from the original reads as well as it can. The readers are told what the research knows of the record –
  its kind, language, date and where it stands, never its transcript or a name –, and a reader with a GPT model also to
  transcribe the entry in the middle of the excerpt, to leave out the neighbouring entries at its edge and to keep the
  original spelling letter by letter. Only the source's entry (the one the reader marks, else the one most within the
  excerpt) is held against the transcript; column labels without a counterpart („Dies:“, „Vater:“), the research's own
  heading of the record, notes of the research or a reader in brackets, a long ſ against s, an illegible place against
  nothing and words outside what both read are no difference. The Strom app gets in the reading's result which entry is
  the source's, the blind reader's whole text, a warning when the readers took the record for different kinds (a
  marriage × a baptism), and when the comparison cannot be written to the research – a research sealed on another
  computer, say – it is said instead of left out silently. Readers with a GPT model (Codex, OpenCode) see a small
  excerpt enlarged to about 2000 px (at most three times), also where the reading of scans was tuned to a smaller size
  (the tuning measures whole pages and halves, never a small excerpt), the others as before; a registered sharper part
  of the image that shows the whole place – or the whole excerpt, only its margin left out – is used, and for a place small on its scan a sharper crop from the archive is
  offered – never fetched by itself. The Codex reader runs without the notice program, plugins, apps, hooks and memories
  of Codex's settings and without its app's browser and computer use; Codex's settings are not changed.
  A model the Codex CLI installed here does not have ends the reading as a reader that failed with that reason, and a
  run of strom stops with it: the advice is to update Codex (`npm install -g @openai/codex@latest`) or to choose another
  model; models of Codex's catalog fetched by a newer Codex than the one installed are offered with a note.
  A reading asked from the Strom app is accepted at once though its strom takes long to queue it (another process holding
  the research, say): it is said as queued under its ID from the first moment and read under it, and one that cannot be
  queued then is said as failed, with the reason; the same source asked again meanwhile is refused as being read.
  The choice of the research's model (the setup, Settings in strom's menu)
  names the model Opus, Sonnet and the agent's own default last ran on, where a research on this computer saw it
  run – "Opus (now Opus 5.5)"; `strom doctor` and the settings say it beside the model kept, and the Strom app gets it
  with the readers to choose from. Unknown, it is said as before. What is kept stays Opus or Sonnet, so a newer model of
  its line is taken by itself; a fixed version set by hand (`strom config set model.lead <model>`) is offered as chosen
  now and stays that version.
  A reading whose blind reader read nothing (it failed, or ended with no entry) is its first reader's alone, as a
  reading of one reader – never every entry said to differ. The Strom app gets with each place two readings differ
  what kind of difference it is – a matter of fact (a name, number, date, person, a place one cannot read) or a trifle
  (spelling, an abbreviation, punctuation, a label, letter case) –, and where each reader is: waiting, reading, done in
  so many seconds, or failed, and which reader it was whose model was refused.
  **A source read again: what follows is the user's choice.** A task arises only of a matter of fact both readers
  read the same against the transcript (a name, number, date, person, a word the transcript could not read) – never of
  trifles (spelling, an abbreviation, punctuation), of a place the readers disagree on or one marked as not legible,
  nor of a place an earlier task judged already. The task says who read (agent · model · effort), that two readers of
  the same model are weaker evidence, and that the reading is only a lead: the transcript is changed only where the scan
  itself shows it. A new setting `read.sourceTask` says what follows: *ask* (the default) – the reading is kept beside
  the source as not verified until the user chooses: go through it with the agent now, put it in the queue, or just
  keep it (in the terminal right after the reading, later with `strom source reading S…`, or in the Strom app);
  *always* – a task at once; *never* – no task. One source has one task of its readings at a time. A reading with no
  matter of fact to decide, only places its readers are not sure of, makes no task by itself – not even with *always*;
  on the user's word alone (`strom source reading S… --take queue --unsure`, or in the Strom app) the agent gets a
  task to look at each such place on the scan: the transcript corrected with its reason where the scan surely shows
  it, elsewhere a note at the source. A transcript the user confirmed is never the agent's to change: the places the
  new reading read are proposed to the user for review instead (`--take review --unsure`).

- **Also:** the help lists the values of every setting of choices and says what each choice of who decides the
  hypotheses means; `strom help --human` lists every command only a person runs. An archive's permission given in a
  research outside the folder of the research updates that research's agent instructions too, and a site given
  (example.org) covers the addresses of it the research's books use. The terms of the Central Archives of Historical
  Records in Warsaw as the archive answered: the scans used freely, each cited by the original's place – archive, fonds,
  signature, page or folio. A conflict recorded in a batch with a labelled source (`--claim "@s: …"`) now cites that
  source; one an earlier version recorded so shows its value without the raw label and, where it can be told, cites
  its source in the Strom app and the GEDCOM. A conversation that ended no longer stays at work in the Strom app, even
  on a busy computer or after the computer's name changed. A place written in a sentence ("v Lhotě v čp. 12") no
  longer keeps its prepositions: the check offers the municipality as the research writes it, and a place record no
  longer gains a name like "v Lhotě v" — such names already written are set right once (undo: strom place undo).
  **Overlapping excerpts of one image are one.** Two excerpts of the same image the research marked overlapping by
  30 % or more of the smaller one become one covering both (one lying nearly whole inside a larger one – a detail, an
  entry beside the whole page – stays); excerpts the user marked stay as they are. A research made
  before has its overlapping excerpts joined once, each logged; the transcript and the user's confirmation stay.
  **A task in the queue from the Strom app.** A link of the app to a task in the queue shows it (what, why, when done)
  and offers to go through it with the agent now (with what tasks like it took here), to put it ahead in the queue,
  or to leave it. `strom doctor` says why a dearer change of its tuning towards accuracy is kept, and Codex's hook
  file only missing or out of date is no warning – it is written again the next time strom starts the agent.

## 1.28.0

*2026-11-06 · goes with the Strom app 3.24.0.*

- **How Strom works comes with strom: `strom doc`.** The documentation of the app and the research, in Czech, English,
  German and Polish, is part of strom and reads offline: `strom doc` lists its chapters, `strom doc R10.1` shows one rule
  with why it is so, `strom doc <words>` searches its titles, its index of terms and its text (accents and case aside).
  Each rule carries its link to the same page on stromapp.info. Asked how or why Strom does something, the agent answers
  from it with the rule's number. A person's help (`strom help --human`) ends with it.

- **Only the user decides a hypothesis.** The agent no longer decides between competing explanations itself: it proposes
  a variant with its reasons, and the hypothesis waits in strom's menu under What waits, to be decided as proposed,
  otherwise, or left open. What the decision connects, the agent records on the tree in its next session. Hypotheses
  decided earlier stay as they were. A hypothesis whose variants say what they would connect is decided only with the
  variant named.

- **An index is a lead, never proof.** A fact that only an index cites stays a lead until the entry itself is read and
  cited, as with a family tree or a memory.

- **A translation beside the transcript.** A record in another language or script than the research's – Latin, German
  Kurrent, Polish, Cyrillic – gets a translation into the research's language beside its word-for-word transcript.

- **Where the agent works, for the map of the Strom app.** While an agent works, strom tells the app which place the
  book it examines belongs to – the parish or village of its records, never the archive – so the app can show it on the
  map when following the work. When the research does not know it, it says nothing, and the app keeps to the person's
  own places. Work on a family names the couple – the husband, else the wife – and the family itself, so the app can
  turn to the pair.

- **DigiArchiv of the regional archive in Třeboň:** its terms as the archive confirmed them – selected images saved by
  hand only, never a whole book, no download tools – and how to cite an image's permanent link.

- **The list before a run shows what the run takes.** Under Let the agent work on its own, the tasks listed in the order
  the agent takes them now include the tasks of the history of the places in their turn – the places of the facts to
  map come first – marked as history.

- **The condition of a run in one line.** What the condition (`run.gate`) answered, how it is asked – before each
  session, once for tasks started by hand – and its cap are said in one line before the first session, not in three.
  An agent that reads web pages through its own helper is no longer reported as missing its web fetch; a tool
  really missing is said in the research's language.

## 1.27.0

*2026-11-05 · goes with the Strom app 3.23.0.*

- **Images saved by hand bring their task back by themselves.** Where an archive's images are saved by hand – an archive
  only a person's browser reaches, or one whose terms allow nothing else – the research asks for its book and the
  numbers of its images, and makes a folder for them in the inbox. What is saved there is taken by itself: at once while
  the bridge to the Strom app runs, else when the next session starts; files named otherwise are taken by their order
  when there are as many as images missing. The task comes back to the queue once all its images are there; with a part
  of them, What waits says how many are saved of how many and which are missing. A book of such an archive is no longer
  treated as free to fetch, and the research no longer offers to build a downloader for it – books and waits from
  earlier versions included, with nothing rewritten.

- **What waits is answered from the Strom app, and the images a task waits for are sent from it.** An answer written in
  the app brings the task back to the queue just as one typed in the terminal, kept whole and marked as given in the
  app; a task that has waited for something else since the app last looked is left as it is. Scans a task waits for go
  from the app straight to that task: numbered by the image the app names, else by the file's name, else by the order of
  those missing; a PDF page by page. A scan at a number the research has already is refused unless it replaces it – the
  one before withdrawn and kept, never deleted. A scan the same as another image taken already is refused, saying which
  one it is the same as; nothing is taken. They are taken the same way as images saved by hand, and the task comes back
  once all of them are there. A site with one book of its task shows its folder too, and how many images it has. The
  sites of one archive – such as the digital archive and the reading room of one regional archive – wait in one place
  under the archive's name, with its address.

- **The agent keeps off the bridge.** What the Strom app sends through the bridge is the person's own. The agent's
  hooks refuse a command or a web fetch that reads the bridge's address or calls it, and the agent is never told the
  secret address.

- **The agent's browser keeps the same rules as its web fetch.** Each page the agent opens in Chrome is counted and
  paced together with its other requests to the same site; a site whose terms forbid automation, one that refused, a
  path its robots.txt keeps off and the bridge stay closed to it. An archive only a person's browser reaches opens to it
  only with the person's permission "through the browser", one page at a time at a person's pace. The Strom app's
  Permission… at what waits for such an archive's images opens this question, also where no downloader reaches the
  archive. The browser or computer use of another agent – Codex, Antigravity – has no such check: the agent does not
  take it to such an archive on its own, and the person saves the images by hand. `strom doctor`, the agent's brief and
  What waits say once which agent and browser extension would let the agent save them itself, or that the extension is
  missing. Nothing is switched off: the browser and computer use of the agents' desktop apps the research does not
  watch, nor does it recommend them – it watches the agent's browser in Chrome, and the agent uses another only when the
  person asks for it explicitly. `strom doctor` and the agent's brief say so in words, and the agent is told never to
  work in a copy of the research an agent's desktop app opens in a worktree of its own. The Strom app learns from the
  bridge whether the agent's browser is ready, the extension is missing, or the agent has none the research keeps.

- **The agent's browser saves the images itself, one at a time.** Where the person allows an archive only a person's
  browser reaches "through the browser", the agent opens one image in Chrome and saves what the archive's own viewer
  shows – never more than the viewer gives, never larger than the original, at a person's pace. It saves only the image
  the tab shows at that image's own address – a viewer paged on to another image is refused, nothing saved. The research
  takes the saved file from the downloads folder into the task's folder under its number, and the task comes back once
  all its images are there. The permission can now be given for such an archive of the research's list that no
  downloader reaches. A downloader built for an archive whose viewer shows the images in tiles saves them through that
  viewer as well, a part of an image included, with the book's page opened once and never reloaded. A check whether a
  person is there is never passed by the agent. An archive whose robots.txt keeps every robot off the whole site counts
  as one only a person's browser reaches. What strom's list keeps for a person's hand stays saved by hand – a path of
  the records its robots.txt closes to every robot, AI agents kept off by name (as at the eBadatelna of SOA Praha),
  terms that allow nothing else, or a viewer that shows the images from an image server closed to every robot.

- A condition of the agent working alone that would not start tasks started by hand is said once, then only "Start
  anyway?". The gate of the subscription's week says the week's use against the most allowed by now, and how it is
  counted. `strom help --human` lists the order of tasks, work off the lines, fixes and leaving a conflict among the
  person's own commands. OpenCode's research goes on after a session it closed properly but reported as failed, and
  after a passing network error – the same session resumed after a short wait, within the session's time. Codex kept
  away from strom by its sandbox – also in a pipe, and on Windows with a command said through PowerShell – or a strom
  command its own rules refuse before it runs (on Windows strom in a pipe or after `;`) stops the research at once with what remains the person's choice, and such a session never puts its task aside. Thanks for the
  report on GitHub.
  A change the research made by itself in reading the scans, after which the readings got clearly less sure, is taken
  back at once – no longer only after 60 days – and `strom recent` says so.

- More archives of Czechia, Germany and Poland are known with their terms – what each allows automated tools, its pace
  and what only a person's browser reaches. Among them now the city archives of Brno and Ostrava, the Military Central
  Archive, Arcinsys of Hesse, of Lower Saxony and Bremen and of Schleswig-Holstein, the Bundesarchiv's invenio and its
  memorial book (only a person's browser), AGAD's galleries of the registers of the former eastern territories, LubGens
  (only a person's browser) and the indexes of Polish genealogical societies. Five more of Czechia only a person's
  browser reaches: the Acta Publica of the Moravian Land Archives (its images no longer through a downloader, even with
  a permission given before – kept as given; through the browser at least 4 seconds apart), the eBadatelna of SOA Praha
  and the image servers of SOA Litoměřice, ZA Opava and the National Archives' police registrations (by hand only). The
  digital reading rooms of SOA Litoměřice and ZA Opava show their images from those servers, so their images are saved
  by hand too – no permission "through the browser" is offered there. A task waiting for such images already is said
  only to wait for the images saved by hand, with no new advice to wait. A downloader made earlier for such an archive
  is refused before any request, its probe too, and says what remains: the person's permission "through the browser", or
  saving by hand.

- With all of 1.26.1: a write cut short no longer blocks the research for good.

## 1.26.1

*2026-11-04 · goes with the Strom app 3.22.0.*

- **A write cut short no longer blocks the research for good.** A command stopped between strom's `git add` and its
  commit (ended by the agent, or git's index held by another program on Windows) could leave its files in git's index:
  every write after it ended with "data was changed outside strom", while `strom verify` and `strom repair` found
  nothing. The new files such a write leaves in the index — gone from the folder, never in the history — are no change
  of anybody's: the next write takes them out by itself and goes on. `strom repair` always puts the whole index back to
  the sealed state, a record's change left there too. A lock a git ended mid-way left (`.git/index.lock`, older than 10
  minutes) is taken away by `strom repair`, and a write refused by it says so. A record truly deleted or edited outside
  strom is said as ever.

## 1.26.0

*2026-11-04 · goes with the Strom app 3.22.0.*

- **The lines of the research from the Strom app: created, changed, paused, put in order.** A line is created or changed
  in the app (its person, direction, question, limits), paused, ended or taken up again; the order of the lines is the
  order of work, and the phone's page moves a line up or down and pauses it. Work off the lines – a side branch no line
  reaches, such as an ancestor's sister and her family – now comes now and then, one task in ten sessions, instead of
  only at the end. Each such branch can have a choice of its own (now and then, at the end, as the lines' work, never,
  or added to a line), and a branch that grows gets a line proposed in What waits: add it to a line, create a line for
  it, leave it as it is, or not research it. The husband or wife of an ancestor belongs to the ancestor's line, and a
  line asking a question has its person in it. Any task can be taken next or put at the end, and each task in the queue
  says why it stands where it does. In the terminal: Settings → the agent working alone → Work off the lines, `strom
  offline`, `strom task order`.

- **A story written again loses nothing.** When the research writes a story anew – more facts, a better reading, a story
  taken over from older work – each fact, source and link of the version before stays, or goes only on purpose with the
  reason, kept with the story. The sources a story rests on are shown with it, title and address under each fact, also
  where the text does not name them, and a source the text names only by its code among them; the Strom app receives
  them with the story. A fact told from a lead names in the text where it comes from.

- A big family tree taken in on Windows (some 1 500 people and more) no longer fails in git over a command line too long
  (ENAMETOOLONG) with nothing of it kept: everything taken in is written.

- On a large research (hundreds of tasks in the queue, much waiting) the Strom app no longer says the research does
  not answer while its agent works: the connection works out the state of the research once for each change, on its
  own, and answers the app at once meanwhile – also while it keeps its order once a day, finds strom's fixes, reads
  the history after each change and makes the overview for the desktop widget.

- A story or a note comes to the Strom app with its spaces as written: two between words, a no-break or a narrow
  space are no longer made one plain space.

- **What is the user's to decide stays the user's.** A disagreement between the research and an edit made in the Strom
  app, the approval of a story or of its new version, and the answer for a branch that grows are decided by the user
  alone – in the app or in What waits; the agent is refused and only says that it waits. Taking back what the app sent
  or a synced tree (`strom sync undo`) and throwing away a tree that waits are the user's alone too. The app's "Leave it
  to the agent" hands such a disagreement over; a side picked in the app is only confirmed in the terminal, a reason
  optional. Identifying places: "Don't know" also answers a disagreement about a place's position and a proposed form of
  its name, and "Always the first candidate (A)" moves a disagreement to its candidate too – never over coordinates set
  by hand. The terminal uses the app's words: lead, proven, disproven, Don't know, None of them, the same choices of a
  side. Such a disagreement an agent decided before is found by `strom fixes show edit-decisions` and opened again for
  the user, the agent's decision kept in a note (`strom fixes undo edit-decisions` puts it back).

- **The gate of the subscription's week takes whole numbers from 0 to 99 and holds its cap.** The menu and `strom
  config set` refuse a fraction or 100 (before, it was saved and every run then ended) and the menu keeps a cap that
  is set; under a cap a session at work is asked to finish when the week reaches the cap, not only at 99 %. A task put
  aside until a date comes back on that day, as its help now says. Images that arrive wake only the tasks waiting for
  that book – never a check of a site left to the person, and a letter only when it waits for that book.
  Tasks woken so before are found by `strom fixes show woken-waits` and wait again as they waited.

## 1.25.2

*2026-11-03 · goes with the Strom app 3.21.2.*

- **The gate of the subscription's week no longer ends a run over one answer it cannot read.** It asks again, then
  waits a quarter of an hour and says what it got. An agent not logged in is said before the first session, with how to
  log in; the agent's default folder named in the environment is left out, so the agent keeps its usual login.
- **Identifying places: a check writes what it finds into the place's record.** Old names and spellings, the facts'
  other forms of the place and a wrong parish (taken off with the reason) go into the record also where the coordinates
  are the person's, never only into the history. A form close to a place with a record already is refused with the way
  to add it to that record; two records of one place can be merged. Today's name comes first (a place now in Poland
  under its Polish name, the German one as historical). A question on a place never takes the person's coordinates
  away from them. The places identified before are set right once by themselves (names written with their language
  and years as text, today's name first, the person's coordinates, old names kept only in the history), and the step
  can be undone. A session on the places begins its summary with what it did — identified, verified, asked, not
  located — and takes more places of neighbouring areas at once. "in Lhota in no. 12" no longer leaves "in Lhota in" as
  a place: the place is the municipality as the research writes it elsewhere, also where the sentence declined it. Each
  name goes into a place's record once.
- **The queue of places empties as the places are done.** A place identified, checked, asked about or not located leaves
  the queue with every form of it, also one the facts write otherwise since; the places a session already did are no
  longer taken again, and the count of what waits is right. What an earlier version left in the queue is taken out by
  itself (only places dealt with, the step can be undone); a check asked of a place waiting to be identified is kept as
  the check, and a check waiting for a form the facts now write as another place goes with them to that place. Each step on places is undone by its own number, also while another waits (the person's answers among
  them). A wrong name of a place's record — a slip of a record no fact writes any more, another place's name — can be
  taken off with the reason (`strom place names L… --drop`); the session on the places sees the record's other names
  with their language and years; a check can name the reference it stood on; a jurisdiction can be given for one year.
- In the conflicts of an edit from the app a house that says it is one already no longer gets its marker twice ("nr domu nr
  domu 12" in Polish), and the title's dash is the one of the research's language.
- The plan of what the agent does next no longer fails on a couple's story waiting: it names the two partners.

## 1.25.1

*2026-11-03 · goes with the Strom app 3.21.1.*

- **The archives' terms checked again, Polish sources added.** The terms and robots.txt of every archive strom knows
  were read again on 3 November 2026. SOA Praha's eBadatelna now keeps every robot off its scans (its robots.txt of
  2 November): its images only through the person's browser, as Třeboň's archive, which now refuses strom's requests.
  Porta fontium's terms are quoted (a page at a time, for the person's own research, cited with its address). New:
  PTG's Skanoteka (a minute between requests), GenBaza, BaSIA, Genealogia w Archiwach, the
  Lithuanian Metrikai and the archives of Lviv, Zhytomyr and Rivne (behind a bot check or closed to AI agents: the
  person's browser only), Polona and the Silesian Digital Library (public domain), the Małopolska Digital Library (for one's own use, never copied in bulk), and for places in Poland the names
  of Geoportal's PRNG and the Słownik geograficzny, with their own search.
- **Polish texts set right; a copied command works.** The Polish menu, messages, installer and these notes were
  reviewed: the same terms everywhere as in the Strom app 3.21.1 (Księga rodu, en dashes), grammar and plurals fixed;
  dates read as the app writes them, without leading zeros (3.11.2026), a month named in the case its word asks
  for (przed majem 1880). The command `strom unpack "…"` shown after
  packing a research or before removing one now has plain quotes in every language, so it works when copied.

## 1.25.0

*2026-11-03 · goes with the Strom app 3.21.0.*

- **In Polish.** The research speaks Polish: the menu, its messages, what it writes into the research, the
  installer and the phone's page; the notes and roles of the Strom file are Polish. A Polish system is recognized by itself,
  otherwise `strom config set lang pl`. The agent's help stays English.
- **The Strom widget on Windows too, and it opens the person.** A research now writes what the Strom widget shows of it (what it works
  on, the finds of the last 24 hours, what waits) also on Windows, into `%USERPROFILE%\.config\strom\widget`, with a
  mark of the strom that wrote it. A widget reading its file never holds up the bridge. `strom uninstall` takes the
  widget's files too, on a Mac as well; the research and the settings stay.
  A line or a find of the Strom widget about one person opens that person in the
  Strom app (its page, the tree around it), what waits opens the research's "Waiting" (an app that cannot open them
  yet opens the tree as before).
- **House numbers after the name of a village.** Places written as the name with a number alone (`Lhota 16`) can
  now be set right too (`strom fixes run street-places`): the place becomes the municipality, the number its house —
  only once the person says, for each municipality on its own, that its numbers are houses, with the facts it changes
  shown first. Parts of a town with a number (`Praha 5`) are never offered. The answer is kept with the research and
  `strom fixes undo street-places` puts everything back.
- **Back in time.** `strom history back <change>` returns the research to its state after an earlier change: first
  what would come back and what would be put aside, then only on the person's yes in the terminal. Nothing is deleted:
  records added since are put aside, and the return itself can be taken back the same way. The link
  `strom-research://back` opens it for one change; the bridge's log says a return apart.
- **Identifying places.** The research identifies the places of its records (`strom place identify`, `propose`,
  `unlocated`): a place sure from its records gets its coordinates, names and parish over time; where it is not sure,
  it asks the person with up to three candidates, or says what would decide it. The questions wait in "What waits",
  the bridge offers them to the Strom app, and `strom place undo` takes back the last answer. A queue of places the
  Strom app asks to identify now runs in as many sessions as the person picks, each count with its time and price.
  Each name of a place says whether it is a form the records write or another name of the place (another language, an
  old name), and a name given both ways is kept once. The Strom file gives the Strom app 3.21.0 the identified places
  with their names, position and parish.
- **Kinds of history.** `history.kinds` sets which kinds of events the history of the places looks for (wars,
  epidemics, …). `strom history align` says first what it would hide, show again and look for, and does it only on
  the person's yes; nothing found is deleted.
- **Side branches last.** In a research of several lines, work that helps no line waits until the lines have nothing
  to do (`queue.offLine`: last, by priority, or never).
- **Updates without stopping the work.** `strom update` installs each version into a folder of its own, so a run or a
  conversation under way goes on with its version; older versions go at the next update or with `strom tidy`, and
  `strom doctor` tells of them. The bridge keeps answering the Strom app while it renews itself and while it makes the
  tree's file.

## 1.24.0

*2026-10-31 · goes with the Strom app 3.19.0.*

- **Places mapped once for every research on this computer.** A place another research here has mapped to its
  regions of history is taken over when it is surely the same place (the same name and the same coordinates, parish
  or district) and every research maps it alike; only the place's map crosses, nothing of the family. A place of the
  same name that is not surely the same is offered to the agent as a suggestion; the agent maps only the rest.
  `strom history adopt --dry-run` says what would be taken. The question about turning the events of history on or off
  says it holds for every research on this computer, and how to change it for one research alone.
- **The fixes of a research for the Strom app.** The bridge lists what `strom fixes` offers in the research (title,
  what it does, how many items, its state, whether it can be put back), free and without writing anything; the link
  `strom-research://fixes` opens a fix in the research's terminal, where setting it right or putting it back is
  always asked first.
- **The page of each scan in the Strom app.** The Strom file now gives each source the page of its scan in the online
  archive: the page of its first image, else the source's own address. The Strom app links it for the excerpts the
  file leaves out and for the sources without an excerpt. Only a public web page, never a recordset's address; the
  standard GEDCOM file keeps the address in the note. The date of the research's version in the Strom file carries its
  time too, so the app shows the day it was made also around midnight.
- **A person's own lineage from the Strom app.** Where the Strom app marks that a person founds a lineage of their
  own or carries none of the family's, `strom sync` keeps it in the research and the Strom file gives it back, so the
  next send and another device show the same lineages; a merge of two people keeps the mark. The standard GEDCOM file
  says nothing of it. It needs the Strom app 3.19.0.
- **A house number, an age and a period as they were written.** The word for a house number ("No.", "čp.") is put only before
  a number standing alone; a street with its number goes into the file as it is. An age of "05y" is read as 5 years.
  Both come back from the Strom app the same, no edit of the user's. A period the Strom app keeps ("1871/1882", or
  open at one end) comes into the research as from … to …, never as a date somewhere between.
- **A weak or refused model of the agent said by the doctor.** When no model is chosen for the research and the
  agent's own default is one the research found weak or refused for its work, `strom doctor` warns and gives the
  command to choose one; it never chooses itself.
- **strom from npm keeps its channel.** strom installed with npm stays on the channel it was installed from, also
  after a release; a channel chosen with `strom update --channel` is kept for it too.
- **A failed command takes back only its own.** A command that saved on the way and then failed takes back only what
  came after its save, so the research never looks changed outside strom. Where writing is refused because the
  research was changed outside strom, the person reads it in the research's language, with the way out that fits; an
  agent still reads it in English.

## 1.23.0

*2026-10-30 · goes with the Strom app 3.18.0.*

- **A person shown by the name chosen.** A woman born under one name, married under another and back at the first
  after a divorce can be shown by that name again without it being added twice: `strom name primary <person>
  "<name>"` (and `--clear`), or `strom name add --primary`. The choice is the user's alone, never read from a record;
  corrections, citations and the sync with the Strom app still go by the birth name. The Strom file marks the chosen
  name, the standard GEDCOM file gives it first. The Strom app 3.18.0 shows the person by it, and a name chosen there
  comes back with the sync.
- **The file for the Strom app without warnings.** Exporting for the Strom app warned of a non-standard tag on each
  person with a chosen name and on several marks of sources; the check now knows every tag of Strom's own.
- **A commit made with git on top of a research sealed with two keys (Windows).** `strom check` advised `strom repair`
  and never `strom repair` at once, and `strom repair` undid the work written with the terminal's key. `strom repair`
  now undoes only what was done outside strom, the work of both keys stays; then `strom seal adopt` in a terminal
  unites the keys — `strom check` says the two steps in this order. Started by an agent's desktop app packaged for
  Windows, `strom repair` leaves such a research as it is and points to the terminal; a write refused there points to
  the terminal too, no longer to `strom repair` first. After a commit made with git that changed no record, `strom
  repair` says it sealed the research again, no longer "nothing to repair".
- **The seal key also where an older strom looks (Windows).** A key taken over from the copy of an app packaged for
  Windows is now kept in `%APPDATA%\strom\keys` too, where a terminal's strom 1.22.1 or older looks for it: back on an
  older version, the research is still sealed on this computer. A key there already is never replaced.
- **A couple's story approved from the Strom app.** The question in the terminal now names the story of the couple,
  no longer of a person.
- **A couple's story proposed by the research.** Once records tell a couple's life together (their wedding or a
  child, and two more facts) and one of the two has a story of their own, the research proposes the couple's story
  as it does a person's — their life together alone (the wedding, the household, the homes, the children, the
  widowhood), the partners' stories referred to, never told again. A person's story written after it says the
  marriage in a sentence; no story written already is shortened for it. `strom config set stories no` turns these off
  too.
- **`strom repair` in one language.** Every line it writes ("restored", "nothing to repair", …) is in the research's
  language for a person; an agent reads them in English as before.

## 1.22.2

*2026-10-30 · goes with the Strom app 3.17.1.*

- **Strom from an agent's desktop app and from a terminal write to one research again (Windows).** An agent's
  desktop app can be packaged for Windows (MSIX), and every file a strom it started made in strom's settings went to
  the app's private copy: the app's strom and the terminal's each had a seal key of their own, and each refused the other's writes as
  made outside strom. The settings are now outside AppData (`%USERPROFILE%\.config\strom`), taken over from the old
  folder and from the app's copy by themselves (both left as they were). A research split so heals itself where it can;
  else `strom seal adopt` in a terminal unites the keys (the menu offers it once) — every record checked, nothing lost,
  never `strom repair`. `strom update` started from such an app installs nothing (only the app would see it) and says
  to run it in a terminal; `strom doctor` finds a copy of the program an app keeps for itself.
- **`strom repair` after a commit made with git that changed no record** (an empty one, notes only) seals the research
  again; before, the commit stayed unsealed, every write was refused and there was nothing to repair.

## 1.22.1

*2026-10-29 · goes with the Strom app 3.17.0.*

- **An event of a place is not written again for its region.** When the history of a place was looked for before the
  regions it lies in, the region's history could add the same event once more (the same kind, the same years). The
  region now leaves out what one of its places has already; an event that touched the whole region is still written.
  What the agent reads for a place also says which of its regions are not looked through yet.

## 1.22.0

*2026-10-29 · goes with the Strom app 3.17.0.*

- **Each name once in what waits.** A task for material sent from the Strom app named each person twice in the
  widget and on the phone's page (the second time in brackets), and its text without names kept empty brackets; the
  menu, `strom plan`, the Strom app and the GEDCOM file showed the name with its ID repeated. Each says the name once.
- **The widget opens the right research.** With several trees of one name in the Strom app, the widget on the Mac's
  desktop could open one of the others; it now opens the tree of its own research.
- **Much smaller session logs.** The logs of sessions and readers no longer keep the images the agent looked at
  (only their size and the view's path), so they are 95–99 % smaller.
- **Tidying that keeps up, a start that does not wait.** `strom tidy` handles logs of any size. Views of scans,
  downloads cut short and other things strom makes again are kept in order even without a yes; logs are only made
  smaller then, never removed. After a no, the question comes once more when `.strom` grows far beyond the research.
  Slow start on OneDrive or a network drive found and fixed: the menu and `strom doctor` no longer open every scan,
  return to the menu at once, doctor shows its progress and says when the research lies in a cloud folder or on a
  network drive; `strom doctor --timing` tells what took long. On a long research (hundreds of people, tens of
  thousands of scans) the menu shows what waits at once: its count is kept beside the research until something it
  stands on changes, and counted again in a fraction of a second.
- **An archive that stops answering stops the agent's loop; readers no longer wait out a silent service.** `strom
  fetch` says when to try again and what to do meanwhile; asked again in the same session it ends at once (exit 8) and
  sends nothing. A task whose archive is left alone waits out of the queue until then (the plan shows it put off until
  that time), and `strom run --loop` waits for that time instead of starting sessions with nothing to do. A reader
  whose agent goes silent after a retry of its service is resumed once where it stopped; still silent, it ends at
  once. Such a failure no longer makes the reading batches smaller.
- **The gate of the subscription's week lets several sessions run in a row.** Once it waits for points in hand, it goes again only
  with two more (at 15: 17), instead of one session after every wait.
- **What the ancestors lived through.** The events at the places of the tree — the history of a region from pages
  strom downloaded and checked itself, local events from the records read — shown by the Strom app. The first setup
  suggests it on; an installation set up before is asked once, at the first menu after the update (Enter: not now),
  and nothing turns on by itself. Only a person turns it on — then or later in the menu's Settings → The agent working
  alone → History, from the Strom app, or with `strom config set experiments.history on`; while it is
  off, nothing is looked for. The history of the regions and of the places are two switches, each also for one
  research alone (Settings → The agent working alone, `strom config set experiments.history|experiments.placeHistory
  on|off --for-tree`, or off from the Strom app) — a research's own choice wins both ways; with the places off, not
  even a place asked for is looked for. What was on before stays on for both, what was off for both. Once on, the
  places are mapped in the next session, and the regions are searched now and then between the family research's
  sessions: about every 5th (the default), every 10th, or only when nothing else is left
  (`strom config set experiments.historyPace`, the setup, the settings); `strom plan` says when, and all of them
  can go first at a person's word (`strom run --history`, the menu's "Look for history now"). The regions
  of the most people come first, a land before the state above it.
  Once a region's events are gathered, the years the tree's people lived there for more than 15 in a row with no
  event are looked through once more; years looked through are not raised again, in any research, until the region
  is asked for again.
  A region is searched only in the years the tree's people lived at its places (their facts there and five years
  around them; up to today only when the facts reach the last 30 years) — a few years at a war abroad are those years
  alone. When an ancestor found later lived there earlier or later, or another research shares the region, only the
  new years are searched, once. A region whose years none of the tree's people lived in (the facts at its places all
  lie before or after it) is not searched at all; the status and the Strom app say nobody of the tree lived there in
  those years. `strom history status` and `strom plan` show each region's years and what waits.
  What is shown is the person's to manage, in the Strom app or with `strom history`: an event hidden, or deleted —
  from every research on this computer, never written again — and restored; a region or a place skipped; a place's
  regions assigned by hand. `strom history list [--place L…] [--region <id>]` lists the events in the terminal: the
  years, the kind, the text in the research's language, the source, what is hidden or deleted.
  The history of a single place and its surroundings — fires, floods, battles nearby, the estate, the parish, the
  school — is looked for at a person's word (from a person's card in the Strom app), first at the next session, and
  kept for every research on this computer with that place. Each place with coordinates can be looked for by itself,
  the places of the most people first: Settings → The agent working alone → History of each place, by itself (off
  until turned on). An event asked for in a conversation is added by the agent from a page strom read, with its
  source.
  The stories take it as the background of their time: the events of the years each person lived at their places,
  each with its source, never as what the person did (a couple's, only the years both lived); nothing hidden or
  deleted. An approved story stays as it is —
  the history comes only with its next version, waiting for approval. Off in the settings or in the Strom app
  (`strom config set stories.history no`).
- **The forms of one surname.** `strom surname suggest` suggests which written forms of a surname are one family's: one
  person written so in the records (with the citations), or one sound spelled otherwise at one place in the same years
  — never the families of a woman's husband and her father; a reading mark after a name (`[?]`, `[!]`, `[…]`) is no
  form of its own. Only a person decides, in the terminal
  (`strom surname accept|reject|group`); an agent only suggests. The forms of one family widen the search of records
  and of people who may be one. `strom person compare` says of two people whether they are one, two or unsure, and why
  (merged already, a different sex, years far apart, a life that ended before the other began, other parents, one
  entry for both…). A finding marked no error stays so: `strom quality dismiss|undo|list`, the person's alone — two
  people marked so are never suggested as one again. `strom check` warns of an event or a marriage dated certainly
  after a person's death (an approximate date never), and the plan of a research raises a task to look into it, done
  by itself once the date is corrected or the finding marked no error. A participant of an event (a godparent, a
  witness) is a name, and what the record says of them goes in closing parentheses as the note:
  `--with "godparent:Jan Lhoták (sedlák, Lhota č. 12)"`; a name of more than four words or with a number is refused
  with what to put in the parentheses, a priest named as a witness is told to be the officiant, and a participant
  who may be one of the family around the entry is suggested by their number, never linked by itself. Names written
  so before are found by `strom check` and set apart by `strom fixes show|run participant-names` — free, by rules,
  in an archive too, all in one step, put back with `strom fixes undo participant-names`; only a person decides.
  A Strom app before 3.17 sends a period back as a range (from–to as between–and) and an age without its zero units
  (0y 2m 26d as 2m 26d); a sync took that for the user's edit — a disagreement, or a residence added as a lead beside
  the same one. Now an unedited tree comes back with no change; from an app that keeps them (3.17), a period made a
  range is the user's edit again, and an age of nothing (0y 0m 0d) is the same as 0y. What earlier syncs wrote so is found by `strom fixes
  show app-shapes` and set right by `strom fixes run app-shapes` — free, by rules, in an archive too, all in one
  step, put back with `strom fixes undo app-shapes`; only a person decides.
  A street is no place: a place written with a street or a house number ("Lhota, Lhotak Street 12") is refused on
  writing with the municipality to write and the street and number for `--house`, in any language and script; the
  history of places goes by the municipality, so places that differ only by their street are one. What was written
  so before is found by `strom check` and set right by `strom fixes show|run street-places` (the street to the house
  where it is empty or names the same) — free, in an archive too, all in one step, put back with `strom fixes undo
  street-places`; only a person decides.

## 1.21.0

*2026-10-26 · goes with the Strom app 3.16.0.*

- **"Waiting" says what the Strom app does not show.** The line in the menu and `strom plan` says how many of the
  waiting things are only here in the terminal and how many wait for a reply; the rest is the number the Strom app
  shows, so the two agree.
- **"What waits" puts the terminal's own first.** What only the terminal shows (a conflict of an own edit, a send of
  the app, a question about the reading of scans) is listed under "Only here in the terminal", the rest under
  "Also in the Strom app".
- **`strom input assign`, `hide` and `unskip` say what changed** in the research's language: each file, each task
  let go of or made, people by name, and how to take it back. Their JSON stays the same.
- **An overview of the research for a widget on the macOS desktop.** While the bridge runs (`strom live`), each
  tree's overview is kept in a file for a widget on the Mac's desktop: what is at work now, the finds of the last day
  and what waits, each text also without the names of people. Nothing is written off macOS.

## 1.20.0

*2026-10-25 · goes with the Strom app 3.16.0.*

- **The menu with nobody at a terminal says so at once.** Started where no one can answer (a closed input, a window
  without a terminal), the menu ends with one sentence in the research's language and what to do instead,
  no longer with an error of the program; a question whose input ends before an answer ends the menu the same way.
- **`strom check` speaks one language.** For a person every finding, the sum and the notes are in the research's
  language; for an agent all of it is in English, never a mix of both. It also says what this computer lacks: files
  of the shared folder not brought along (how many, the first, and to bring back the whole Strom folder), and files of
  a research in iCloud Drive not downloaded yet — said as that, never sent to `strom repair`, nothing written over
  them. A full disk is said alike everywhere, in the research's language with the folder whose disk it is; the
  bridge answers the app with `disk.full` (507) and `tree.not-downloaded` (409), and `strom live start` says why a
  bridge did not start.
- **When the agent's sandbox refuses git, the right place is named.** The message names the research's history (its
  `.git` folder) as the place refused, not git's own program.
- **A Strom archive starts no paid reading.** `strom read`, `strom clips` and `strom transcripts` are refused in an
  archive (and in a research waiting for its agent) with the one sentence the other refusals use; nothing is read
  and nothing written.
  Its texts promise nothing: material is "saved to the Strom archive" and the count is said, nothing
  more; a folder of more than 20 images offers to save them as family documents; the phone's page in an archive
  says "Save to the Strom archive"; the phone is in an archive's help. The help of an archive, and of a research
  waiting for its agent, offers only what works in it, with no tasks or queue; the how-to in a packed archive
  (`strom pack`) goes on in the Strom app. Nor does it announce a new task it never shows. **Its conflicts are decided in it:** an open one (the same fact edited differently in the Strom app and
  here) is said in the overview and in "What waits", decided there — the app's value or the archive's, and why —
  as the app's link decides it, and `strom conflict` is in an archive's help. `strom person show` of a person
  removed in the Strom app starts with that, the day and `strom sync undo I…` that puts them back; their relatives'
  listings mark them "(retracted)". **Two browsers on one archive:** a person removed in one is never written
  again as a new person by the other's older copy — untouched there, the removal stands and the app is told which
  send removed them; edited there, the edits are kept with them and a conflict asks whether they come back — a second
  copy that edited them otherwise is a conflict of its own against the first, never written over it, and once kept
  removed the same copy asks no more. An older copy without a person another window or the research edited since no longer
  removes them in silence: a conflict asks whether they go, and says who edited them (another copy of the app, the
  research, both); an edit taken back since (`strom sync undo`) counts for nothing, and once kept the same copy is only
  told so. Taking back the older copy's send after the person decided they go says they stay removed and how they
  come back (`strom conflict resolve X… --take research`). A send taken back (`strom sync undo`) and sent again from the app
  takes away again what it took away. Whether a person stays in the tree may be decided again: `strom history` says each
  decision with its own reasoning and whether the person left the tree or came back, and `strom conflict show` reads the
  earlier decisions in the research's language.
- **The backup before another version holds the shared folder too.** The shared images (scans, the Strom app's
  originals, the phone's photos) are linked into it where the disk can, taking no room twice, else copied; only
  when the disk has no room for that copy are they left out, and the backup says so; uploads of the app not yet whole
  and previews strom makes again stay out. **What to back up:**
  `strom backup` and Settings → Maintenance → "What to back up" name the one folder that holds
  every research and the shared images, with its size, or `strom pack` for one family tree.
- **`strom doctor` notices a network or redirected drive.** Where git cannot tell the folder it works in, the family
  trees there cannot keep their history; doctor now says so, as `strom init` does.
- **The family's material is put in order in the Strom app.** The people a photo or a document is of are added and
  taken off for many files at once, or for a whole batch; a file of nothing of the family, or the same as another, is
  hidden and shown again whenever needed — nothing is deleted. The app shows each file's title, kind and date
  (`strom input sort --title --date`) and small previews of photos, HEIC and PDFs, made once and kept aside.
  In the terminal: `strom input assign`, `strom input hide`, and `strom input unskip`, which also takes back a skip.
  Material added in the terminal or the menu to a family tree the Strom app has says where it is there: at the person
  → Materials.
- **A family tree from another computer, or moved by hand, is said — never replaced by another.** One sealed on another
  computer (or with strom's settings gone) reads, and a write says so in the research's language with the one step,
  `strom seal adopt`, offered by the menu, by the setup (which lists the family trees it found) and by a link of the
  Strom app, always on the person's yes; the bridge refuses the app's writes with `seal.foreign` (409). One no longer
  where it was is named with its old folder and the way to add the new one (`strom trees use <folder>`, remembered
  from then on); `strom app`, `strom live start` and every command refuse to open another in its place, and
  `strom trees forget` takes one no longer wanted off the list. `strom trees` and the bridge's `/status` say what
  each family tree is: a research, one waiting for its agent, or a Strom archive — for the app (`kind`) one waiting
  for its agent is an archive until an agent starts on it. An empty Strom app (its browser data cleared) asking for
  a new research gets the family trees already here offered first, to open one of them in the app.

## 1.19.0

*2026-10-22 · goes with the Strom app 3.15.0.*

- **An archive that went silent is waited for, not asked again and again.** When an archive stops answering, strom
  leaves it alone for an hour — two, then four when it stays silent the same day — and the agent hears until when:
  it goes on with other work, lets a download in the background wait for the archive (up to 30 minutes) and go on by
  itself, or closes the session to go on later. No more asking the archive over and over meanwhile.
- **The first tidy of an older research is offered once.** A research that gathered much beside it before strom kept
  order there by itself (logs of work sessions, views of scans and the like) gets one offer in the menu: what would
  go, how much and why, and nothing goes without a yes. After a yes it is kept in order by itself; after a no, the
  menu and the settings keep saying what can be freed. `strom pack`, removing a family tree and the menu say how big a
  package, a backup or the images are as everywhere else (1,5 MB in Czech, 24 kB for a small one), never "0.0 MB".
- **Digital libraries searched right at the first try.** For Kramerius of the Czech National Library and of the
  Moravian Library and for ANNO of the Austrian National Library, the agent gets the libraries' own search
  addresses — fewer failed requests and less guessing.
- **A part of a scan fetched sharper is read from.** Where a part of a scan came from the archive in more detail, the
  agent and its readers look at that place in it — also when the place they mark reaches a little past it, the rest
  said — instead of the whole scan, reduced; a sharper part that holds only some of the place is named with the way
  to look at it.
- **A document read more surely.** A reader writes its reading into its report as it goes, and a reading of two readers where
  only one read says so, never that they agree.
- **The phone connection waits for the research, not said as an error.** Before the research starts after the computer
  started again, `strom phone` and the settings say the connection is on and its server starts again with the research.
  On an iPhone the sheet of photos stays above the keyboard while a person or a note is typed, the persons offered in
  sight; the phone's server starts once, also when several start it at the same moment.
- **Fixes of strom's own mistakes, offered to decide.** When strom finds that an earlier version of its own did
  something wrong in a research, `strom fixes` and Settings → Maintenance → Fixes say what it is about, what was found
  and what a remedy would do, with how demanding it is; nothing happens without a yes, and a no is kept. The first:
  blind readings made from the reduced scan where a sharper part existed — read again beside the old ones, first on a
  few, nothing overwritten, a difference becomes a task. Held against each other by what was read — the names, dates
  and numbers of the transcript, not the words of the reader's comment (in German too, where every noun has a
  capital) — the task says in one sentence which of them differs; where a name may only begin a sentence, the readings
  are not said to agree. With nothing to read again, `strom fixes run` says so. The second: after the reading model or agent changed, the earlier readings worth reading again — with open
  places, readers who disagreed, an open conflict, a reading not confirmed at the source; said as "read by model X,
  now read by model Y", asked once per agent and model, each read again as it was read (the images of one reading
  together, a trial or a part always of whole readings). Counted in readings with their places and what a remedy takes
  in reader calls; offered by stage — the disputed alone (readers who differed, an open conflict, not confirmed at the
  source), with the direct line, or all — each with what it takes, the narrowest first, dates and witnesses only
  ordering them. The remedy may be read by another agent or model ready here (`strom fixes run <id> --agent <a>
  --model <m>`), with which one read before said; one that cannot read here is refused at once, with those that can.
  The time of a remedy is rounded up and, after the trial, measured again by the readings as they ran side by side.
- **A family tree strom may not write into says why.** strom writes Codex's rules into the research's folder: a strom
  command run on its own goes outside Codex's sandbox — on Windows too, where the sandbox kept the research's history
  closed and let nothing else run — while what the person decides and git itself stay forbidden. When an agent's
  sandbox still keeps strom from writing into the family tree's folder, strom says so and tells the agent what to do as
  it is there — run strom on its own, start Codex in the research's folder it trusts, or have the command approved
  outside the sandbox — instead of a bare "no permission" the agent retold as no access to the family tree. Where an
  agent leaves no mark of its own, strom knows it by its own mark on the agents it starts, or by the programs that
  started it, and names its sandbox as the likely cause, then OneDrive or the controlled folder access of Windows. A
  write the history refused is no longer said as missing rights to git itself, and a backup or an update that could not
  be written asks for a folder with the right to write in it, no longer to free room on the disk. `strom doctor` and
  `strom check` try writing into the research and say when it does not go, also where the folder cannot even be
  listed. On a disk without hard links (a network share, a drive redirected over Remote Desktop) strom writes again,
  its lock made another way, and a lock a slow disk does not show yet is no longer taken over after a moment; a family
  tree that cannot be created there leaves nothing behind, said in the research language. Installed with npm on
  Windows, `strom.cmd` runs strom where PowerShell refuses scripts.

## 1.18.0

*2026-10-21 · goes with the Strom app 3.14.0.*

- **Phone photos upright.** A photo turned by its EXIF orientation is read as it is meant to be seen, upright; the
  places marked on it (excerpts, the halves of a spread, a cut-out part) are of the picture as it is shown. The
  photo itself stays as it was.
- **HEIC photos and PDF documents can be read.** HEIC photos from a phone and the pages of a PDF are converted to
  JPEG for reading — on macOS, Windows and Linux — and the original is kept as it came. A HEIC photo goes to the
  Strom app as a JPEG excerpt. Where nothing on the computer converts a picture, one sentence says so and what would
  help; `strom tidy` clears the converted pictures away after 30 days or above 500 MB.
- **One document read at once.** `strom document read` reads a photo, a scan or a PDF of one document — a register
  entry, a letter, a deed, a gravestone, the back of a photo: the transcript word for word, its translation, what its
  old words and abbreviations mean, and the people it names, with who of the tree they may be. Nothing is filled in: a
  name the document does not have is left out — a surname too, never taken from a father or another family —, what
  cannot be read is marked; a second reader can read it blind. A
  document on a printed form, as a birth certificate, keeps its people — the child and both parents with their part in
  it, their names typed letter-spaced and a mother's birth name after "née" or "roz." too —, and a document read before
  shows them after the update with nothing read again. Each person and event it names comes with the place on the page
  where it stands, so the Strom app shows each its own excerpt. Nothing of it enters the tree by itself. A document read
  already says so, so it is not read a second time by mistake. A document read again is shown under the name of its
  file, never a code. A document sent from the Strom app finds the agent as the terminal does — one installed in a
  folder of its own, by npm or Homebrew too — instead of saying no agent is set up. Every agent the research works with
  reads it, with the model and effort set for the research.
- **Photos from a phone.** `strom phone on`, turned on by the person alone, lets a phone on the home network (Wi-Fi
  or a cable — never a mobile network or a VPN) reach this computer. The phone is paired once by its QR code; its
  page then takes photos or picks them from the gallery and sends them whole into a tree of the research, with a
  note and the person they show — as "Add materials" in the Strom app does. A photo stays on the phone until the
  computer has it, so a connection cut midway loses nothing.
- **The research watched from a phone.** The phone's page shows what the research does — what is worked on now,
  what waits for a decision, the last 24 hours and the latest changes, refreshed every 10 seconds while the page is
  looked at — only to look at: nothing on the phone answers, starts or decides anything. A computer out of reach is
  said, with the last data and their time. The page opens the tree whose QR code paired it, and it can be added to
  the home screen as an icon that opens it without pairing again. What waits and the changes read whole on the phone:
  no text of what waits is cut, more of it than the first 20 comes on a tap, a change of many lines unfolds whole;
  What waits is the last part of the page. A change older than today has its date beside the time (the year only when
  it is not this one). Finds, under Now, say what the research found since the phone looked last (the last 24 hours
  at least, older ones on a tap) — new people, sources, facts found, corrected or newly cited, conflicts resolved —
  the new ones marked; something new while the page is open shows only as a count in the tab's title and a small label.
- **A consent in one language, asked in the terminal too.** A consent only a person gives (unpacking a research,
  removing a tree, a window said no to) is said whole in the research's language. What opens the computer outward,
  costs money or runs another's program — Remote Control, downloaders without asking first, the condition of the agent
  working alone, a hook, an archive's own pace, the phone connection, tuning the reading — asks yes or no in the
  terminal as well; Enter says no, `--yes` never answers it. When `strom update` is declined, it says nothing was
  installed and which version stays, and ends with an error code; a failed install is said in the research's language
  too.
- **A wrong name or note taken back.** `strom name retract` takes back a name misread or given to the wrong person,
  `strom note retract` a note, and `strom note edit` corrects one — of a person, a fact or a task, each with its
  reason; nothing is deleted. What is taken back is shown nowhere any more — not to the agent, not in the GEDCOM or
  `strom find`, so the Strom app no longer shows it once it loads the tree, and a sync never brings it back; `strom
  person show --history` says what it was, when and why, and `strom name restore` or `strom note restore` puts it
  back.
- **Fixes from reports.** The menu's goodbye says how to start strom again where the terminal window does not know the
  command yet (after the one-line install: `strom` in a new window, the full path in this one; the full path also
  where another `strom` answers the name first), and says when the Strom app's bridge goes on running and how to stop
  it; the menu's choice of a family tree goes back with 0. The bridge no longer holds the family tree's folder, so
  Windows can delete it, and ends by itself once the tree is gone (`strom trees remove` deletes a tree). An end of the
  tree where the baptism names no father is a closed end once nothing runs on it, no longer waiting for a decision for
  good. A source renamed in the Strom app is renamed in the research too, and a source's call number or page reaches
  the app on the source itself, also before anything cites it. An emoji or another rare sign the Strom app's file
  damaged on its way (shown as ��) is no rename and no changed note: the research keeps its text. A place or another
  value longer than a line of the GEDCOM file (255 bytes) no longer stops the file from being written, and no emoji is
  split where a long line goes on. With `excerpts.for all` a source nobody cites yet gets its excerpt in the Strom app
  too, wherever it fits under the limit beside the cited ones, which never get smaller for it; what did not fit is
  said. The Strom app is told which images of a source the research has but its file left out, and loads them from
  the research on demand — a source at a time, or all at once with how many and about how big.

## 1.17.0

*2026-10-19 · goes with the Strom app 3.13.1.*

- **What hypotheses would connect, first.** The tasks to fill in what the variants of an open hypothesis would
  connect go first in the queue — also in an existing research after the update — so the Strom app can show those
  links soon.
- **The Strom app's bridge runs while an agent works.** The bridge no longer ends after two quiet hours while an
  agent works in the tree (a paused run too), so the Strom app sees the research at work even in a tree it does not
  follow. A bridge that ended for quiet comes back at its address when work starts again; one stopped with
  `strom live stop` stays stopped.
- **An interrupted download is said and tidied.** A download whose process ended midway is reported as interrupted,
  with what was saved and what is missing; its work folder is cleared away.
- **New material reported in the research's language.** What came in (registered material, what was added, likely
  duplicates, married names, tasks) is said in the language of the research.
- **Counts as the language says them.** Texts count in the forms of their language: 1 task, 2 tasks, 5 tasks — in
  Czech 1 úkol, 2 úkoly, 5 úkolů, in German 1 Änderung, 2 Änderungen — instead of "task(s)".
- **More in the research's language.** The people without a record of their own (`strom person list --unproven`,
  where `strom check` points), what `strom export gedcom` wrote and a counter warning of `strom check` are said in
  the research's language, their counts too — the size and quality of the images as the language writes them (in
  Czech 0,4 MB · kvalita běžná).
- **Saving on Windows waits for an antivirus.** A file written while an antivirus or the search indexer briefly holds
  it is saved — or read — after a short wait instead of failing. A file held longer stops the command as a whole,
  with nothing of it half saved, and the message says another program holds the file and the command can simply run
  again.
- **Errors for an agent in English.** What an agent reads is English whatever the research's language; a person at
  the terminal or in the menu reads it in the research's language as before.

## 1.16.0

*2026-10-17 · goes with the Strom app 3.13.0.*

- **The terminal for the research's windows (macOS).** What the Strom app opens in a terminal, and a conversation
  handed over to a new window, can open in iTerm2 instead of the system's terminal: the settings' first item, the
  setup when both are here, or `strom config set terminal iterm2`. A terminal not installed falls back to the
  system's and says so in the window; `strom doctor` names the one chosen. On Windows the system decides it.
- **Each person where the tree ends, with its own variants.** When an open hypothesis joins the tree at several
  people, each of them carries the variants that name it and the family off the tree it belongs to, so the Strom app
  can show all of them, not only the first.
- **Where the tree ends, person by person.** `strom edge --json` lists each person a hypothesis joins, with the
  variants and the family of each one.
- **The surname after a marriage, both ways with the Strom app.** A name after a marriage the Strom app sends back
  comes in as a name of the married kind, never as a rename or another form of the birth name; the same surname is
  the same name whatever first name goes with it. Changed or taken off in the app, the old one goes where only edits
  in the app gave it; one a record gives stays. `strom intake` reads `_MARNM` of other programs as a married name.
  A research started earlier from such a family tree (MyHeritage, Legacy, PAF) gets them from the file it keeps:
  `strom input names I…` shows them, `--apply` adds only these names, citing the import, `--undo` takes them back.
- **One archive, one question.** When one archive's images come from several hosts (its site, an album, an image
  server), the permission it needs is asked once and decided for all of them, not host by host.
- **Lines of research in Czech.** The Czech texts say „linie výzkumu“ (lines of research) everywhere now.

## 1.15.0

*2026-10-16 · goes with the Strom app 3.12.0.*

- **A Strom archive by choice, with an AI agent too.** The setup asks whether new family trees are researches with the
  agent or only a Strom archive; the settings change it for one family tree or for the new ones.
- **A research waiting for its agent.** A family tree whose AI agent is not on this computer keeps what the Strom app
  sends, as a Strom archive does. Once the agent is installed, the research goes on by itself.
- **One book of an archive, fetched once.** A book already in the research is named instead of being registered and
  fetched again, so an archive is never asked twice for the same images.
- **Faster reading.** Five readers read the scans at the same time (the setting `read.parallel`, 1 to 10), and a long
  download says how far it is ("40/109 images"). The readers begin while a book is still downloading: its images are
  registered ten at a time, and what did not come is said exactly; Ctrl-C keeps what came. An archive gets the same
  requests at the same pace. A book can also be fetched in the background while the agent works on (`strom fetch
  --background`), never from an archive that allows only a person's pace. A search for one entry can stop at the find
  (`strom read --until-found`): the images read are said exactly, and only they count as searched.
- **Family trees from other programs.** A GEDCOM file saved with a byte order mark or in UTF-16 (as some Windows
  programs save it) is read as a family tree; a family tree of another research is taken in as a foreign one.
- **Cleaner on one computer.** The live view ends cleanly on every system, Windows too, and the Strom app learns that
  it ended. Another strom on the same computer (from npm, or built from the sources) never takes over the links of the
  Strom app or the update channel.
- **Fixes from real researches.** The daily ration of working alone lets a new week begin at once, uses what is left
  in the week's last two hours instead of waiting past the reset, and says when the week resets. Ages written as
  fractions (½ roku, 1 1/2 years, ein halbes Jahr) are read, and a list of images (`strom read --images 5-19,21-39`)
  is read as given. A book is fetched by the session that reads it, never ahead for a later one;
  `strom fetch --recordset` finds the book itself; counts and commands are said as typed.
- **What's new.** After `strom update` and with `strom --version`, a link to this list in the research language. The
  Strom app shows the points of a new research version in its own “What's new” window.

## 1.14.0

*2026-10-11 · goes with the Strom app 3.11.0.*

- **Each archive's terms.** strom keeps to how far each archive allows automated access: allowed, restricted, by hand
  only, or not at all. Where the terms are unclear, the person decides once. A refusal pauses an archive for a day.
- **What waits, in places.** Things for the person are sorted by kind and grouped by where they are done: one archive,
  one office, the family, one site. A letter or a question can be marked as sent.
- **Reading old handwriting.** Scans at the size each view needs, a reader of scans on the person's model, and the
  reading tuned on the research's own proven records.
- **With the Strom app 3.11.0.** A conflict between an edit in the app and a record is decided in the app; hypotheses
  show what each variant would connect.
- **A smaller brief that knows more**, and the reasoning effort is the person's choice (`model.effort`).
- **`strom grep`** searches the research's inputs, notes and output, through accents too.
