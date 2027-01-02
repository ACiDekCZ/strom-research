<a id="R3"></a>
# R3 Prüfung und Zitation

Wie die Forschung bestimmt, wie sicher jede Angabe ist, was gelten muss, damit sie belegt ist, und wie die App das
zeigt. Beschrieben werden die Forschung 1.25.2 und die Strom-App 3.21.2; Änderungen aus einer neueren Version tragen deren Nummer.
Bei den Regeln wird unterschieden, was **der Code prüft** (der Befehl `strom` lehnt den Eintrag sonst ab) und was nur
eine **Regel der Methodik** ist (eine Anweisung an den Agenten, die der Code nicht kontrolliert).

<a id="R3.1"></a>
## R3.1 Grade der Sicherheit einer Angabe

Jede Angabe (Geburt, Taufe, Heirat, Beruf…) hat einen von vier Graden der Sicherheit. Der Grad sagt, wie sicher die
Schlussfolgerung aus allen Quellen der Angabe ist, nicht, wie gut eine einzelne Quelle ist ([R3.2.1](#R3.2.1)).

| App | Terminal | Bedeutung nach der Methodik |
|---|---|---|
| **Belegt** | belegt | der Agent hat den ursprünglichen Eintrag selbst gelesen, und der Eintrag nennt die Angabe direkt |
| **Wahrscheinlich** | wahrscheinlich | guter Nachweis, aber indirekt, oder eine einzige Lesung einer schwierigen Schrift |
| **Möglich** | möglich | schwacher Nachweis |
| **Hinweis** | nur ein Hinweis | Familiengeschichte, Stammbaum, Register oder Schätzung: was zu prüfen ist, keine Angabe |

- **Grenzen:** eine Angabe kann auch widerlegt (`--status disproven`) oder zurückgezogen sein (`strom event retract
  E… --reason "…"`). Nichts wird gelöscht. Eine zurückgezogene Angabe wird nirgends gezeigt und lässt sich weder
  zitieren noch bearbeiten. `strom person show` zeigt übersetzte Namen nur dem Menschen; der
  Agent liest dort `proven`, `probable`, `possible`, `lead`.
- **Bedienung:** App: Etikett bei der Angabe (Ereignisse der Person, Heirat und Scheidung, gemeinsame Ereignisse des
  Paares), nur lesbar · Terminal: `strom person show`, `strom person card`, `strom stats` (Zeile „Angaben: belegt … ·
  nur Hinweise …“); Eintrag `strom event add … --status`, `strom cite E… S… --status`, `strom event edit E… --status …
  --reason "…"`.
- **Gilt seit:** Forschung 1.0.0; übersetzte Namen im Terminal 1.1.0 (bei `strom person show`
  1.12.0); Etikett in der App 3.9.0
- **Ab Forschung 1.26.0:** das Terminal nennt die Grade mit den Worten der App: **belegt**, **wahrscheinlich**,
  **möglich**, **Hinweis**, **widerlegt**. Die Zusammenfassung `strom stats` schreibt weiter „nur Hinweise“.
- **Ab Forschung 1.30.0:** `strom event show` und `strom event edit` geben die Angabe für den Menschen in der Sprache
  der Forschung aus (zum Beispiel „[Hinweis]“); der Agent bekommt die Ausgabe weiter auf Englisch.
- **Ab Forschung 1.36.0:** einen Grad hat auch der Name einer Person, außer **Widerlegt** (`strom cite P… S…
  --status`, [R10.5.2](R10-people-and-hypotheses.md#R10.5.2)).

<!-- zdroj: research:src/core/model.ts:36 STATUSES · assets/method/core.md:8-12 · src/cli/human.ts:138 statusName · assets/lang/cs.json ui.st.*, ui.stats.facts · src/commands/people.ts:115 wordsFor · src/core/actions.ts:629 notRetracted · app:src/ui/fact-status.ts · strings.ts factStatus · 1.26.0: src/cli/human.ts:139 STATUS, cs.json ui.st.* (commit fe59fb40) -->

<a id="R3.1.1"></a>
### R3.1.1 Standardgrad und die Zitation, die ihn hebt

- Eine ohne `--status` erfasste Angabe: ohne Zitation **Hinweis**; mit Zitation mindestens einer Quelle, die nicht
  schwach ist ([R3.3](#R3.3)), **Wahrscheinlich**; sonst Hinweis. Ab Forschung 1.28.0 ist auch ein Register schwach.
- `strom cite` ohne `--status` hebt Hinweis auf Wahrscheinlich, wenn die neue Quelle nicht schwach ist. Einen anderen
  Grad ändert es nicht.
- Eine Änderung des Grades über `strom event edit --status` braucht `--reason`; eine Zitation mit Grad
  (`strom cite … --status`) nicht.
- Prüft der Code. **Gilt seit:** Forschung 1.0.0

<!-- zdroj: research:src/core/evidence.ts:49 defaultStatus · src/core/actions.ts:636-650 citeEvent, :903-913 event.needs-reason -->

<a id="R3.2"></a>
## R3.2 Was der Code als Wahrscheinlich und Belegt durchlässt

Der Grad darf nicht mehr behaupten, als die Zitationen der Angabe hergeben. Der Code prüft das bei jedem Eintrag
eines Grades: `event add`, `cite`, `event edit` und auch bei Angaben, die aus der App kommen.

- **Grenzen (prüft der Code),** in dieser Reihenfolge:
  1. Wahrscheinlich und Belegt brauchen mindestens eine Zitation.
  2. Mindestens eine Zitation muss aus einer Quelle stammen, die nicht schwach ist. Schwach sind ein Stammbaum
     (`--kind family-tree`), eine Erinnerung (`--kind family-memory`), ein verfasstes Werk (`--form authored`) und ab
     Forschung 1.28.0 ein Register (`--kind index`).
  3. Belegt braucht zusätzlich eine Zitation des ursprünglichen Eintrags selbst (ab Forschung 1.29.0, siehe unten).
  4. Unter den Zitationen des ursprünglichen Eintrags muss mindestens eine mit Primärinformation sein
     (`--information primary`): ein Eintrag, zur Zeit des Ereignisses geschrieben von jemandem, der es wusste. Die
     Information bei der Zitation hat Vorrang vor der Information bei der Quelle.
- **Nur Methodik:** der Code prüft nicht, dass der Agent den Eintrag selbst gelesen hat, dass der Eintrag die Angabe
  direkt nennt, und auch nicht die blinde zweite Lesung ([R3.5](#R3.5)).
- **Bedienung:** Terminal: `strom event add P… BIRT --date "…" --cite S… --information primary --status proven`.
  Die Ablehnung nennt den Grund und was stattdessen geht (Hinweis lassen, `--status possible` oder
  `--status probable`).
- **Gilt seit:** Forschung 1.0.0
- **Ab Forschung 1.29.0:** der ursprüngliche Eintrag ist eine Quelle der Form Original (`--form original`), die ein
  Eintrag ist (keine schwache Quelle, also auch kein Register) und nicht zurückgezogen ist. Eine Quelle, die aus der
  Strom-App kam, zählt nur, wenn sie aus einer Lesung eines Dokuments durch die Leser der Forschung entstand, die der
  Benutzer in der App in den Stammbaum geschickt hat (**In den Stammbaum vorschlagen…**,
  [R8.8](R8-reading-scans.md#R8.8)); die Verlässlichkeit **Original** aus der App allein ([R3.2.1](#R3.2.1)) macht
  keinen ursprünglichen Eintrag. Eine Kopie, ein Register, eine fremde Abschrift oder das Wort der App über eine
  Quelle geben höchstens Wahrscheinlich; die Ablehnung hat den Code `status.original`. Bis Forschung 1.28.0 ging
  Belegt bei jeder nicht schwachen Quelle mit Primärinformation durch, auch bei einer Kopie; solche Angaben älterer
  Forschungen bringt die Korrektur [R3.2.2](#R3.2.2) einmal in Ordnung.

<!-- zdroj: research:src/core/evidence.ts:27 isWeak, :32 informationOf, :55-68 checkStatus · src/core/actions.ts:196-209 makeEvent, :648, :906 · src/commands/people.ts:745 · od v1.28.0 evidence.ts isWeak (kind index), checkStatus "… or an index cannot make a fact" · 1.29.0: research:v1.35.0 src/core/evidence.ts isOriginalHere, provesIt, checkStatus (code status.original) · src/core/model.ts Source.reading · CHANGELOG.cs.md 1.29.0 -->

<a id="R3.2.1"></a>
### R3.2.1 Quelle: Form und Information

- `strom source add --form original` (Standard) · `derivative` (Kopie, Register; Standard für `--kind index` und in
  einem Buch, das nur ein Register ist) · `authored` (zusammengestelltes Werk).
- `--information primary|secondary|unknown` (Standard `unknown`) gilt bei der Quelle; bei der Zitation (`event add`,
  `cite`) nur für diese Angabe. Ein Eintrag, der die Eltern nennt (die Taufe eines Enkels), ist für sie
  Sekundärinformation (Methodik).
- In GEDCOM geht die Qualität der Zitation als QUAY: 3 Originalquelle mit Primärinformation · 2 Originalquelle sonst,
  oder Kopie mit Primärinformation · 1 Kopie sonst, oder verfasstes Werk · 0 Stammbaum und Erinnerung.
- Eine Änderung von Form, Information, Art oder Abschrift einer Quelle (`strom source edit`) braucht `--reason`, eine
  Ergänzung nicht.
- App: die **Verlässlichkeit** einer Quelle kommt in die Forschung als **Original** = Originalquelle mit
  Primärinformation, **Abschrift / Index** = Originalquelle mit Sekundärinformation, **Unsicher** = Kopie mit
  unbekannter Information.
- **Gilt seit:** Forschung 1.0.0; Verlässlichkeit aus der App Forschung 1.12.0
- **Ab App 3.27.0:** Die App hält die Zuverlässigkeit auch bei jeder einzelnen Zitation und schreibt sie in die Datei
  für die Forschung als `QUAY` dieser Zitation ([A2.6.1](A2-loading-a-family-tree.md#A2.6.1)). Die Forschung nimmt
  daraus nur Form und Information einer neuen Quelle (die Standard-Zuverlässigkeit der Quelle, sonst das `QUAY` ihrer
  ersten Zitation); das `QUAY` einer Zitation, die die Forschung selbst geschrieben hat, ändert sich auf dem Weg durch
  die App nicht.
- **Ab Forschung 1.49.0:** `strom source add` erinnert an eine Quelle, die die Forschung schon hat: gleiches Buch,
  gleiche Art und gleiches Datum sowie gleiches Folio oder Bild (höchstens 3). Es weist nur darauf hin und trägt die
  neue Quelle ein, denn auf einer Seite können zwei Taufen eines Tages stehen. Ist es derselbe Eintrag, gehört das
  Zitat zur schon vorhandenen Quelle.

<!-- zdroj 1.49.0: research:42af7f07, 564f1bd2 src/commands/sources.ts alikeSources, src/core/sourcefields.ts -->
<!-- zdroj: research:src/commands/sources.ts:197-198, :221, :837 · src/core/evidence.ts:40 quay · src/core/sync.ts:4660 QUAY_EVIDENCE · assets/method/recording.md:38-46 · app:strings.ts sources.quality1-3, src/ui/sources.ts:76 · 3.27.0: research:ff760309 src/core/sync.ts:1095 (zdroj aplikace a.quality), :963 citedDetails (s.quay z první citace), :4361 QUAY_EVIDENCE · app:5721b016 export QUAY citace · dirigent:test/vysledek-1111-app-spolehlivost-citace.md (round trip QUAY 2/3, sync --dry-run nic nového) -->

<a id="R3.2.2"></a>
### R3.2.2 Belegt ohne ursprünglichen Eintrag in älteren Forschungen

Eine Forschung, die vor Version 1.29.0 angelegt wurde, kann belegte Angaben ohne Zitation des ursprünglichen
Eintrags haben ([R3.2](#R3.2)). Eine Korrektur bringt sie einmal nach Regeln in Ordnung; sie kostet nichts und lässt
sich zurücknehmen.

- **Prüft der Code:**
  - die Korrektur läuft einmal von selbst, beim ersten Start der neuen Version nach der Sicherung der Forschung;
  - eine Angabe ohne Zitation des ursprünglichen Eintrags, die ein Agent oder ein Sammelschreiben (ein Import, die
    Umwandlung einer alten Forschung, ein Stapel) als Belegt eingetragen hat, wird Wahrscheinlich; Möglich, wenn sie
    keine nicht schwache Quelle stützt. Der Grund steht in der Geschichte der Angabe;
  - eine Angabe, die ein Mensch als Belegt eingetragen hat, bleibt, wie sie ist, und wartet auf seine Prüfung: in
    Was wartet als ein Eintrag mit Anzahl in der Gruppe **Sicherheit zu prüfen** („N Angaben vom Benutzer ohne
    Originaleintrag belegt: belegt lassen oder wahrscheinlich machen?“). Eine Angabe, die der Mensch nach der
    Prüfung belassen hat, wird nicht noch einmal angeboten;
  - es entscheidet nur der Mensch in seinem Terminal, nie ein Agent;
  - eine Angabe mit Zitation des ursprünglichen Eintrags bleibt.
- **Bedienung:** Terminal: Was wartet → **Belegt lassen** / **Wahrscheinlich machen**;
  `strom fixes review proven-originals keep|lower [E…]` (ohne Nummern der Angaben alle wartenden), `strom fixes show
  proven-originals`, `strom fixes undo proven-originals`.
- **Gilt seit:** Forschung 1.29.0

<!-- zdroj: research:v1.35.0 src/core/provenfix.ts (PROVEN_SINCE 1.29.0, PROVEN_SETTLED, PROVEN_FIX_FILE quality/proven.json, provenFixes: by user a ne bulkWrites → left, jinak probable/possible podle isWeak) · src/commands/fixchecks.ts PROVEN_ORIGINALS (paid false, "Applied by itself once, at the first start of this strom after its backup") · src/commands/fixes.ts review proven-originals keep|lower · assets/lang/cs.json wait.group.proven, ui.waiting.proven, ui.wait.proven.keep/lower, ui.fixes.proven-originals.* · CHANGELOG.cs.md 1.29.0 -->

<a id="R3.3"></a>
## R3.3 Quelle oder Hinweis

Stammbaum, Erinnerung, Register, Katalog und Online-Stammbaum sagen, wo zu suchen ist. Sie sind kein Nachweis einer
Angabe. Eine Angabe aus ihnen bleibt Hinweis, bis ein Eintrag sie belegt.

- **Prüft der Code:** Stammbaum, Erinnerung, verfasstes Werk und Register (`--kind index`) sind schwache Quellen: eine
  Angabe nur aus ihnen ist nie Wahrscheinlich oder Belegt ([R3.2](#R3.2)). Eine Angabe, die nur ein Register zitiert,
  bleibt Hinweis, bis der Eintrag selbst gelesen und zitiert ist; mit der Zitation des Eintrags ist es eine Angabe des
  Eintrags. Ein übernommener Stammbaum: [R11.3](R11-material-from-the-user.md#R11.3).
- **Grenzen:** bei Änderungen aus der App zählt ein Register als Eintrag: die Änderung einer Angabe, die ein Register
  belegt, wird zu einem Widerspruch ([R5.2](R5-conflicts.md#R5.2)), nichts wird stillschweigend überschrieben.
- **Nur Methodik:** das Register dient nur zum Finden der Seite; der Eintrag wird im Kirchenbuch gelesen. Auch ein
  fehlender Eintrag im Register ist nur ein Hinweis: eine ähnliche Form des Familiennamens ist ein Kandidat.
- Unterlagen vom Benutzer (Urkunde, Foto, Brief, was der Benutzer sagt):
  [R11.2](R11-material-from-the-user.md#R11.2).
- **Gilt seit:** Forschung 1.0.0
- **Ab Forschung 1.28.0:** das Register prüft der Code als schwache Quelle (früher nur Methodik: mit seiner Zitation
  bekam eine Angabe Wahrscheinlich, und mit `--information primary` ging auch Belegt durch).

<!-- zdroj: research:assets/method/core.md:8-12 · locate.md:22-24 · link.md:6-12 · intake.md:9-16 · src/core/evidence.ts isWeak (kind index od v1.28.0), isCompiled (sync) · src/core/sync.ts isCompiled · src/core/import.ts:1-7, :113-117 · src/commands/sources.ts:221 · test/cli/index-weak.test.ts · commit 9685fcbe -->

<a id="R3.4"></a>
## R3.4 Zitation: Ausschnitt und Abschrift

Die Zitation sagt, wo genau in der Quelle die Angabe steht. Eine Quelle ist ein Eintrag; mehrere Einträge einer
Seite sind mehrere Quellen.

- **Nur Methodik:** jeder Eintrag aus einem Scan bekommt `--clip` (den Ausschnitt, in dem der Agent ihn gelesen hat)
  und `--transcript` (die Worte des Eintrags, wie sie stehen, zeilenweise, ein nicht gelesener Buchstabe `[?]`), dazu
  `--locator` (Folio, Seite, Nummer des Eintrags) und bei der Angabe `--quote`. In ein Feld (`--date`, `--house`,
  `--age`, Name) kommt nur, was sicher gelesen ist; Unsicheres kommt mit `[?]` in die Abschrift und in die Notiz der
  Angabe.
- **Nur Methodik, ab Forschung 1.28.0:** ein Eintrag in einer anderen Sprache oder Schrift als der Sprache der
  Forschung (Latein, Kurrent, Polnisch, Kyrillisch…) bekommt neben der wörtlichen Abschrift auch eine Übersetzung in
  die Sprache der Forschung (`--translation`). Die Abschrift bleibt in der Sprache des Eintrags. Die App zeigt die
  Übersetzung zugeklappt unter der Abschrift ([A3.1.1](A3-evidence-in-the-app.md#A3.1.1)).
- **Prüft der Code:** höchstens 3 Ausschnitte je Quelle (der Eintrag und seine Fortsetzung über einen Seitenumbruch).
  Einen fehlenden Ausschnitt oder eine fehlende Abschrift lehnt der Code nicht ab, er erinnert nur bei einer Quelle
  auf einem Scan daran: nach `strom source add`, nach `strom source edit` mit Bild oder Ausschnitt und bei
  `strom task done` bei den Quellen, die die Aufgabe erfasst hat.
- Ältere Quellen: den Ausschnitt ergänzt `strom clips`, die Abschrift `strom transcripts` (Leser, ein zweiter Blick
  prüft sie).
- **Bedienung:** Terminal: `strom source add "…" --clip B…:57@x,y,w,h --transcript @notes/zapis.txt --translation
  @notes/preklad.txt --locator "…"`; Ergänzung `strom source edit S… --translation "…"`.
  Die App zeigt den Ausschnitt des Eintrags neben der Abschrift.
- **Gilt seit:** Forschung 1.1.0 (Ausschnitt, `strom clips`, `strom transcripts`); Abschrift 1.0.0
- **Ab Forschung 1.26.0:** die Hilfe der Option `--clip` sagt „ein weiterer bei jedem Seitenumbruch, höchstens 3“ (in 1.25.2
  „ein zweiter“). Die Regel ändert sich nicht.
- **Ab Forschung 1.31.0:** wo der Eintrag im Buch steht, wird in den Feldern `--folio`, `--image`, `--call-number`
  geschrieben; `--locator` hält den Rest ([R3.4.3](#R3.4.3)).

<!-- zdroj: research:assets/method/recording.md:19-27, :55-62 · src/core/media.ts:285 MAX_CLIPS, :481 transcriptNote, :492 clipNote · src/commands/sources.ts:183, :214, :250, :893 · src/commands/tasks.ts:366-369 finishTask · src/commands/clips.ts · src/commands/transcripts.ts · HEAD commit 6bc7430b · překlad: assets/method/recording.md "--translation", link.md krok 7, src/brief/brief.ts (Research language), src/commands/sources.ts:196 translation, src/gedcom/export.ts:557 (oddíl poznámky pramene „Překlad:“), commit a1ccd24e -->

<a id="R3.4.1"></a>
### R3.4.1 Die Abschrift eines Menschen ändert nur der Mensch

Eine Abschrift, die ein Mensch geschrieben oder bestätigt hat, ändert niemand außer einem Menschen. Einen anderen
Wortlaut vom Agenten bekommt der Mensch nur vorgeschlagen. Das Lesen durch ein KI-Modell ist ein Vorschlag; Sicherheit
gibt die Prüfung durch den Menschen.

- **Prüft der Code:**
  - Abschrift eines Menschen ist eine von Hand in seinem Terminal geschriebene Abschrift oder eine aus der App mit
    angehaktem **Abschrift geprüft** oder mit der Einstellung **Meine Quellenabschriften → Beleg** ([R3.5.1](#R3.5.1)).
    Was Importe, Umwandlungen und Stapel unter dem Konto des Menschen geschrieben haben, ist keine Abschrift eines
    Menschen;
  - eine solche Abschrift ändert kein Befehl des Agenten: weder Bearbeitung, Stapel, Synchronisierung, Korrektur,
    Rücknahme, Import noch Umwandlung. Als Mensch schreiben dürfen nur sein Terminal und die Brücke der App Strom;
  - ein anderer Wortlaut vom Agenten (`strom source edit S… --transcript …`) wird stattdessen vorgeschlagen: eine Notiz
    bei der Quelle und eine Aufgabe für den Menschen je Quelle. Sie wartet in **Was wartet**, Gruppe **Abschriften zu
    entscheiden**. Keine Warteschlange bietet sie an; der Agent nimmt sie nicht, schließt sie nicht ab, stellt sie nicht
    zurück und startet sie nicht;
  - nur der Mensch entscheidet:
    - **Vorschlag übernehmen**: Abschrift wird der vorgeschlagene Wortlaut, und die Bestätigung des Menschen geht auf
      ihn über;
    - **Bisherige behalten**: die Abschrift bleibt; der vorgeschlagene Wortlaut ist abgelehnt und wird nicht erneut
      vorgeschlagen, auch seine Stellen nicht;
    - **Rückgängig** (nach beidem): Abschrift und Bestätigung wie vorher, und der Vorschlag wartet wieder. Die Rücknahme
      wird abgelehnt, wenn sich die Abschrift inzwischen geändert hat oder ein anderer Vorschlag wartet.
- **Eine Abschrift, die der Mensch nicht bestätigt hat:** der Agent ändert sie nur in einer Aufgabe und nur dort, wo
  es der Eintrag auf dem Scan selbst zeigt, mit einem Grund. Eine neue Lesung ([R8.8.2](R8-reading-scans.md#R8.8.2))
  ist nur ein Anhaltspunkt: wo es sich am Scan nicht entscheiden lässt, schreibt der Agent eine Notiz zur Quelle, und
  die Abschrift bleibt.
- **Nur Methodik:** eine Aufgabe aus einer neuen Lesung schließt der Agent ab, indem er den Eintrag auf dem Scan selbst
  neben beiden Lesungen ansieht.
- **Bedienung:** App: Quellenbetrachter, Block **Vorschlag des Agenten zur Abschrift** (**Ganzer Wortlaut
  nebeneinander**, **Vorschlag übernehmen**, **Bisherige behalten**, **Rückgängig**); bei einer vom Menschen
  bestätigten Abschrift nach einer neuen Lesung **Zur Prüfung vormerken** ([R8.8.3](R8-reading-scans.md#R8.8.3)).
  Terminal: **Was wartet** → **Die vorgeschlagene Fassung** / **Die Abschrift, wie sie ist**;
  `strom source proposal S… --take proposal|keep|undo`.
- **Ab App 3.37.0 (Forschung 1.42.0):** ein Vorschlag in **Wartet auf Bearbeitung** (auch im Fenster der Übersicht)
  hat die Schaltfläche **An der Quelle entscheiden**: sie öffnet den Quellenbetrachter mit dem Block **Vorschlag des
  Agenten zur Abschrift**, ohne Terminal. Nur in dem Stammbaum, der gerade der Forschung folgt, und nur, wenn die
  Quelle im Stammbaum ist.
- **Warum:** die Abschrift eines Menschen ist seine eigene Lesung des Eintrags. Grundsatz des Projekts: nichts vom
  Menschen Bestätigte wird überschrieben; ein neues Ergebnis, das abweicht, ist eine Aufgabe oder ein Vorschlag zur
  Entscheidung.
- **Gilt seit:** Forschung 1.29.0, App 3.25.0

<!-- zdroj: research:c2a690ea strom help source proposal (--take proposal|keep|undo, --task, --proposed) · src/core/waiting.ts:375-390 (kind transcript, group transcripts, choices proposal/keep, ne TERMINAL_ONLY) · src/core/sync.ts:3862 (app read = evidence || verified) · assets/lang/cs.json proposal.*, ui.proposal.*, wait.group.transcripts, read.source.why, read.source.done · CHANGELOG.cs.md 1.29.0 („Přepis, který uživatel přečetl nebo potvrdil, je uživatelův“) · commity 284605bf, 8803cd70 · dirigent:prace/1107-vyzkum-drobnosti-ukoly/karta.md Výsledek (Popis chování 4, 5) · app:6bd8609e strings.ts read.pTitle, pWhole, pAccept, pKeep, pUndo, pAccepted2, pKept2, pNote, tReview · src/ui/read-source-state-view.ts proposalHtml · spec 065 K2.3, spec 059 K3.2 -->
<!-- zdroj 3.37.0: app:5d40004f src/ui/waiting-task-ui.ts waitingProposalButton (proposalSource, sezení neskončilo, aktivní strom, pramen ve stromu → showSourceViewer), src/ui/overview-window-view.ts:543 · src/research-link.ts waitingProposalSource (proposal.source S…) · strings.ts live.waitingTask.proposalOpen, proposalOpenHint · dirigent:spec/175 K2.1 -->

<a id="R3.4.2"></a>
### R3.4.2 Überlappende Ausschnitte sind einer

Zwei Ausschnitte desselben Bildes, die sich stark überlappen, sind ein zweimal ausgeschnittener Eintrag. Die Forschung
fügt sie zu einem zusammen.

- **Prüft der Code:**
  - zwei Ausschnitte desselben Bildes, die sich um mindestens 30 % des kleineren überlappen, werden zu einem Rechteck
    über beide zusammengefügt, an der Stelle des ersten. Wiederholt: drei Ausschnitte in einer Reihe sind einer;
  - ein Ausschnitt, der zu mindestens 90 % in einem größeren liegt (Detail eines Namens oder Datums, ein Eintrag neben
    der ganzen Seite), bleibt. Zwei fast gleiche Rechtecke (jedes zu mindestens 90 % im anderen) werden zusammengefügt;
  - getrennte, sich nur berührende oder auf anderen Bildern liegende Ausschnitte bleiben;
  - zusammengefügt wird nur, was die Forschung geschrieben hat (der Agent, eine Sitzung, ein Stapel des Agenten,
    `strom clips`); dem Agenten wird gesagt, was zusammengefügt wurde. Ein Ausschnitt vom Menschen (Terminal, App)
    ändert sich nie;
  - eine ältere Forschung wird einmal zusammengefügt, beim ersten Start der neuen Version oder beim Start der Brücke:
    nur Ausschnitte, die laut Verlauf der Agent oder eine Sitzung geschrieben hat, ein aufgezeichneter Vorgang je
    Quelle. Abschrift und Bestätigung des Menschen bleiben.
- **Warum:** ein Leser schneidet mit einem Ausschnitt die unteren Zeilen ab, mit einem anderen den rechten Teil, und
  die App zeigt dann zwei fast gleiche Ausschnitte desselben Eintrags.
- **Bedienung:** keine: zusammengefügt wird von selbst beim Schreiben eines Ausschnitts (`strom source add|edit --clip`
  durch den Agenten, `strom clips`).
- **Gilt seit:** Forschung 1.29.0

<!-- zdroj: research:c2a690ea src/core/clipmerge.ts (hlavička, CLIP_OVERLAP = 0.3, CLIP_NESTED = 0.9, cutTwice, mergeOverlappingClips, handClipped, agentClipped, settleClips, CLIPS_SETTLED) · commity 599f9681, 326bae02 · CHANGELOG.cs.md 1.29.0 · dirigent:prace/1107-vyzkum-drobnosti-ukoly/karta.md Výsledek (Popis chování 6) -->

<a id="R3.4.3"></a>
### R3.4.3 Wo der Eintrag steht: Folio, Bild, Signatur

Wo der Eintrag im Buch steht, hält die Forschung in Feldern fest, damit sie den Eintrag wiederfindet, auch wenn sich
der Link zum Bild nicht mehr öffnet.

- **Felder der Quelle:** `--folio` (Seite oder Folio, wie das Buch zählt, auch mit dem Wort: „pag. 112“,
  „fol. 12v“), `--image` (die Bildnummer auf dem Portal des Archivs), `--call-number` (die Signatur des Buches bei
  einem Eintrag außerhalb der registrierten Bücher der Forschung) und daneben `--locator` für den Rest (Nummer des
  Eintrags, Spalte).
- **Nur Methodik:** der Agent füllt die Felder beim Erfassen. Das Folio immer, das Bild nur bei einem Eintrag ohne
  registrierten Scan (dort gibt der Ausschnitt die Bildnummer), die Signatur nur außerhalb eines registrierten
  Buches. Einen Link, der den Eintrag nicht mehr öffnet, sucht der Agent nach Archiv, Signatur, Folio und Bild aus
  `strom source show` (die Bildnummer kann sich um ein paar verschieben, das Folio nicht), nur über strom, und
  korrigiert ihn mit `strom source edit S… --url … [--image …] --reason "…"`.
- **Prüft der Code:**
  - `strom source show` hat eine Zeile `find` mit Archiv, Signatur, Folio und Bild beisammen (das Bild auch aus
    registrierten Scans). Bei einer älteren Quelle, deren Fundstelle ein Folio oder ein Bild nennt, schlägt es „from
    its locator: --folio … --image … --locator …“ vor; selbst schreibt es nichts;
  - das Ergänzen eines leeren Feldes braucht keinen Grund, das Ändern eines ausgefüllten schon (`--reason`).
    `--locator ""` (mit Grund) leert die Fundstelle, wenn darin nichts anderes als Folio und Bild aus den Feldern
    übrig ist; `source show` schlägt das dann vor;
  - GEDCOM: eine lesbare `PAGE`, zusammengesetzt aus den Feldern („pag. 112, Nr. 3, Bild 57“, in der Sprache der
    Forschung), für die Strom-App und andere Programme, die Signatur als `CALN`. Die Felder selbst (`_STROM_FOLIO`,
    `_STROM_IMAGE`, `_STROM_LOCATOR`) bekommt nur eine Strom-App, die sie liest. Eine Quelle ohne diese Felder wird
    genau wie bisher exportiert;
  - `PAGE` nennt nie zwei Bildnummern oder zwei Folios. Nennt die Fundstelle eine andere Nummer als das Feld, gilt in
    `PAGE` das Feld, die Fundstelle selbst bleibt, und `source add|edit|show` warnt und schlägt den Rest der
    Fundstelle vor (`--locator "<Rest>"`).
- **Grenzen:** das Erkennen von Folio und Bild ist Code von strom, ohne Agenten, derselbe wie in der App
  ([A3.9](A3-evidence-in-the-app.md#A3.9)). Zwei Folios oder zwei Bilder in einer Fundstelle werden nicht erkannt.
  Bestehende Quellen bleiben, wie sie sind, bis der Mensch sie aufteilt ([R3.4.4](#R3.4.4)). Änderungen der Felder
  aus der App und ihr Löschen: [S2.2.2](S2-edits-from-the-app.md#S2.2.2).
- **Bedienung:** Terminal: `strom source add "…" --folio "pag. 112" --image 57 --locator "Nr. 3"`, `strom source edit S…
  --folio … --image … --call-number … [--reason "…"]`, `strom source show S…`; `strom source list <Text>` sucht auch
  in Folio und Bild.
- **Gilt seit:** Forschung 1.31.0
- **Ab Forschung 1.36.0:** eine Bildnummer, die nur die registrierten Scans liefern, hat in der Datei für die
  Strom-App unter `_STROM_IMAGE` die Markierung `2 _STROM_DERIVED Y`. Die App fügt sie dann der Fundstelle hinzu und
  schneidet keine Nummer eines anderen Bildes heraus ([A2.6](A2-loading-a-family-tree.md#A2.6)).
- **Ab Forschung 1.38.0:**
  - nach `strom media renumber` ([R9.5.1](R9-archives.md#R9.5.1)) ändert sich die Bildnummer einer Quelle, die ihre
    Bilder geben, mit ihnen. Die Ausgabe nennt die alte und die neue Nummer; die App Strom bekommt sie mit der
    nächsten Synchronisation. Eine Quelle mit eigener Bildnummer (`--image`) behält sie, und die Ausgabe bietet
    `strom source edit S… --image <Nummer> --reason "…"` an;
  - ein Bild, das versehentlich an einer Quelle hängt, nimmt `strom source edit S… --media-remove M… --reason "…"`
    ab, mit den Ausschnitten dieses Bildes an dieser Quelle. Der Grund ist Pflicht; `B…:<Nummer>` und mehrere Bilder
    gehen auch. Ein Bild, das die Quelle nicht hat, lehnt die Forschung ab. Die Ausgabe sagt, wenn die Quelle danach
    kein Bild mehr zitiert, und bietet bei einem Bild, das keine Quelle mehr zitiert, `strom media retract` an.

<!-- zdroj: research:e8ab80d0 src/commands/media.ts media renumber (sourceImage před a po; derived → „(from its images; the Strom app gets it with the next sync)“, vlastní → „keeps its own image number … strom source edit S… --image“) · src/commands/sources.ts source edit --media-remove (mediaRefs, reason.missing, „not among the images“, kept clips bez snímku, „cites no image now“, „cited by no source now … strom media retract“) · 6978b6f9 (příklady v nápovědě) · strom help source edit · CHANGELOG.cs.md 1.38.0 (5651cc28) -->
<!-- zdroj: research:4de28f00 src/core/model.ts Source.folio/image/callNumber, src/core/sourcefields.ts recognizeLocation, composedPage, sourceImage, sourceCallNumber, locatorOverlap · src/commands/sources.ts:117-145 (--reason jen při přepsání), :210 --call-number, :287 filtr list, :330-336 řádky find a „from its locator“, :374 locatorArg · src/gedcom/export.ts:239, :374-379, :723-728 PAGE/CALN/_STROM_* · a0751973 (N1: PAGE bez dvou čísel) · 320a7738 (--locator "") · assets/method/recording.md:25-31, reading.md:85-89 · CHANGELOG.cs.md 1.31.0 „Zápis se najde znovu“ · spec 075 P2 · 1.36.0: research:519951b3 src/gedcom/export.ts (image.derived → 2 _STROM_DERIVED Y), src/core/sourcefields.ts sourceImage derived, src/gedcom/validate.ts · app:2e68d373 src/source-location.ts composePage · CHANGELOG.cs.md 1.36.0 -->

<a id="R3.4.4"></a>
### R3.4.4 Ältere Fundstellen aufteilen: Vorschau, der Mensch schreibt

Ältere Quellen haben die Fundstelle als einen Text („fol. 12, Bild 3“). Der Befehl `strom source split` teilt sie auf
einmal in Felder auf: Code, ohne Agenten und kostenlos.

- **Prüft der Code:**
  - ohne Schalter ist es nur eine **Vorschau**: wie viele Quellen aufgeteilt würden, die ersten 10 „vorher →
    nachher“ (`--all` alle), wie viele nicht erkannt wurden, mit bis zu drei Beispielen, wie sie geschrieben sind. Nichts wird geschrieben. Die Vorschau darf auch der
    Agent starten;
  - `--apply` schreibt die Aufteilung in einem Schritt und gibt `undo: strom source split --undo <id>` aus;
    `--undo <id>` stellt alle Quellen wieder her, wie sie waren. Beides nur der Mensch in seinem Terminal, dem
    Agenten verweigert strom es;
  - ein ausgefülltes Folio oder Bild bleibt. Ein Bild, das registrierte Scans liefern, wird nicht genommen. Ein Teil,
    den das Feld anders angibt, bleibt in der Fundstelle. Eine Fundstelle, in der nichts erkannt wird, bleibt, wie sie
    ist. Eine Quelle, die schon ein Folio oder ein Bild hat, zählt nicht zu den nicht erkannten: der Rest ihrer
    Fundstelle ist nichts zum Aufteilen;
  - zurücknehmen lassen sich die letzten 5 Aufteilungen, jede über ihre id. Eine nach der Aufteilung geänderte Quelle
    lässt das ganze Zurücknehmen scheitern.
- **Nur Methodik:** der Agent bietet dem Menschen die Aufteilung an und bestätigt sie nie selbst.
- **Aus der Strom-App:** die Forschung bietet dieselbe Aufteilung auch der App an, solange sie läuft: Vorschau mit der
  Anzahl, Aufteilung auf Klick des Menschen in einem Schritt nach dieser Vorschau, Zurücknehmen als Ganzes
  ([A3.9.1](A3-evidence-in-the-app.md#A3.9.1)). Inzwischen geänderte Quellen lehnt die Vorschau ab und zeigt sie neu.
  Im Strom-Archiv gibt es keine Aufteilung.
- **Bedienung:** Terminal: `strom source split`, `strom source split --all`, `strom source split --apply`, `strom source
  split --undo <id>` (die Vorschau gibt die id zum Zurücknehmen aus).
- **Gilt seit:** Forschung 1.31.0

<!-- zdroj: research:c6260e50 src/commands/sourcesplit.ts (SHOWN 10, PERSON, agentMay jen bez --apply a --undo), src/core/sourcesplit.ts splitOf, UNDO_KEPT 5, SOURCE_SPLIT_FILE quality/source-split.json, undoSplit (po změně odmítne celé) · c4fe4fac most GET/POST <token>/sources/split, /sources/split/undo, feature sources.split, 409 plan/changed/archive, 503 busy · assets/method/recording.md:30-31 · CHANGELOG.cs.md 1.31.0 · spec 075 K4.1, K4.3 · příklady nerozpoznaných a nic u zbytku vedle pole: research:ff760309 src/core/sourcesplit.ts splitPlan (unrecognizedExamples, EXAMPLES 3, nothing), src/commands/sourcesplit.ts:67 -->

<a id="R3.4.5"></a>
### R3.4.5 Reihenfolge der Zitate einer Angabe und Hauptzitat

Die Zitationen einer Angabe ordnet die Forschung genauso wie die App ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2)):
zuerst das Hauptzitat, das der Benutzer gewählt hat, dann der primäre Eintrag des Ereignisses, dann die übrigen nach
Verlässlichkeit. Die gespeicherte Reihenfolge ändert sich nicht; die Reihenfolge gilt in jeder GEDCOM-Datei (für die
Strom-App, `/tree.ged`, die Datei für andere Programme), im Briefing des Agenten und in den Ausgaben von
`strom … show`.

- **Prüft der Code:**
  - Reihenfolge: 1. das Hauptzitat; 2. der primäre Eintrag des Ereignisses: ein Eintrag dieser Art von Ereignis
    (Taufe oder Geburt bei Geburt und Taufe, Tod oder Begräbnis bei Tod, Begräbnis und Einäscherung, Heirat bei
    Heirat, Aufgebot und Verlobung, Volkszählung bei Volkszählung), eine Originalquelle mit Primärinformation
    (`QUAY` 3) oder eine Originalquelle, deren Information niemand beurteilt hat (`QUAY` 2 nur mangels des Wortes,
    [R3.2.1](#R3.2.1)), geschrieben höchstens 12 Monate von der Angabe entfernt; der früher geschriebene zuerst, einer
    ohne Datum der Niederschrift hinter denen mit Datum; ein fehlendes oder unlesbares Datum entscheidet nicht;
    3. die übrigen mit `QUAY` 3; 4. die übrigen nach `QUAY` absteigend; 5. der Zahlenteil der Nummer der Quelle
    (ohne Nummer hinter den nummerierten), dann die Reihenfolge des Hinzufügens;
  - die Zitation eines Eintrags eines anderen Ereignisses, die keine eigene Information hat, hat in der Reihenfolge
    und im Export das `QUAY` einer Sekundärinformation (ein Begräbniseintrag bei einer Geburt). Der Grad der
    Sicherheit der Angabe ändert sich dadurch nicht;
  - Namen und die Zitationen einer Person und einer Familie (`1 SOUR`) werden ohne Schritt 2 geordnet;
  - welche Ereignisse eine Quelle verzeichnet, schreibt der Export als `1 DATA` › `2 EVEN` bei der Quelle: immer in
    der Datei für andere Programme, der Strom-App nur einer, die es liest;
  - `strom event main <E> <S>` markiert die Zitation der Quelle S als Hauptzitat, `--locator "<Stelle>"` wählt eine
    von mehreren Zitationen derselben Quelle, `--clear` hebt das Hauptzitat auf (es gilt die Reihenfolge der
    Forschung). Ausgabe: „Hauptbeleg der Angabe gewählt: …“, „Angabe ohne Hauptbeleg (Reihenfolge der Forschung): …“,
    „nichts zu ändern: …“;
  - das Hauptzitat wählt nur der Mensch, in der Strom-App ([S2.3.1](S2-edits-from-the-app.md#S2.3.1)) oder in
    seinem Terminal. Dem Agenten verweigert `strom event main` es (`main.person`) mit dem Rat, es dem Benutzer zu
    sagen. Eine neue Zitation des Agenten wird hinter das Hauptzitat geordnet und ersetzt es nie;
  - `strom person show`, `strom family show` und `strom event show` geben die Zitationen in dieser Reihenfolge aus,
    das Hauptzitat mit „(Hauptbeleg, Wahl des Nutzers)“; `--json` hat `citationOrder`.
- **Grenzen:** ein allgemeines Zurücknehmen des Hauptzitats aus dem Terminal gibt es nicht: es wird mit `--clear`
  aufgehoben, oder das vorige wird wieder gesetzt.
- **Bedienung:** Terminal: `strom event main E0001 S0001`, `strom event main E0001 S0001 --locator "fol. 12"`,
  `strom event main E0001 --clear`, `strom event show E0001`.
- **Gilt seit:** Forschung 1.34.0

<!-- zdroj: research:355df0a5 src/core/citeorder.ts (pořadí K1.1, SOURCE_EVENTS, FACT_RECORDS, monthsApart, quayAt, mainCitation), src/gedcom/export.ts (1 DATA / 2 EVEN, _STROM_MAIN) · ce8dc753 src/commands/people.ts ["event","main"] (personWrites, code main.person, a source or --clear, which source?, --locator not with --clear), core chooseMainCitation · src/core/actions.ts citeEvent (main nikdy) · assets/lang/cs.json ui.event.main, ui.event.main.off, ui.event.main.same, ui.show.main · ZADANI_VYZKUM_hlavni-citace.md Odpověď V1–V3 · dirigent:prace/1115-vyzkum-095-cli-drobnosti (U6: undo není) · spec 095 K1.1, K2.3 -->

<a id="R3.4.6"></a>
### R3.4.6 Vom Benutzer entferntes Zitat

Eine Zitation, die der Benutzer von einer Angabe entfernt hat ([A3.2.3](A3-evidence-in-the-app.md#A3.2.3),
[S2.3.1](S2-edits-from-the-app.md#S2.3.1)), merkt sich die Forschung bei der Angabe: die Quelle, die Stelle darin und
wann. Der Agent setzt sie dort nicht von selbst wieder ein.

- **Prüft der Code:**
  - `strom cite` verweigert dem Agenten eine solche Quelle bei derselben Angabe (`cite.removedByUser`: „the user
    removed S… from E… (Datum): it is not cited there again on its own“) mit dem Rat, nur mit einem neuen Grund zu
    zitieren, warum der Eintrag zur Angabe gehört: `strom cite E… S… --reason "<warum>"`. Mit Grund wird die Zitation
    geschrieben und das Entfernen abgeschlossen;
  - der Mensch darf in seinem Terminal immer zitieren; damit schließt er das Entfernen ab. Dasselbe tut die
    Strom-App, die die Zitation wieder hinzufügt;
  - nach Stelle: ein Entfernen ohne Stelle sperrt jede Stelle der Quelle; das Entfernen einer Stelle sperrt diese
    Stelle und eine Zitation ohne Stelle. Eine andere Stelle derselben Quelle lässt sich zitieren (ein Buch enthält
    oft Taufe und Begräbnis derselben Person);
  - `strom … show` gibt bei der Angabe „(vom Nutzer entfernt: S…)“ aus, das Briefing des Agenten ebenso.
- **Grenzen:** die Anweisungen der Methodik sagen über entfernte Zitationen nichts; es prüft nur der Code.
- **Bedienung:** Terminal: `strom cite E0001 S0001 --reason "…"`, `strom event show E0001`.
- **Gilt seit:** Forschung 1.34.0

<!-- zdroj: research:355df0a5 src/core/citeorder.ts removedByUser (locator), refuseRemoved (cite.removedByUser), clearRemoved · src/core/actions.ts:690 citeEvent (personWrites, --reason) · src/core/model.ts Event.uncited · src/core/sync.ts:5268 (aplikace cituje znovu) · src/brief/brief.ts:169 · assets/lang/cs.json ui.show.uncited · 4cd81f14 (vrácení: značka odebrání patří svému poslání) · spec 095 K3.2, K3.3 -->

<a id="R3.4.7"></a>
### R3.4.7 Die Quelle führt zum Bild ihres Eintrags

Eine aus einem Scan gelesene Quelle soll zu dem Bild führen, auf dem der Eintrag steht, nicht zum ganzen Buch: mit der
Adresse des Buches öffnete die Strom-App das erste Bild des Buches.

- **Neue Quelle:** eine Regel der Methodik: `--url` ist die Bildseite des Eintrags. `strom source add|edit` mit der
  Adresse des Buches sagt es und gibt ein fertiges `strom source edit S… --url "<Bildseite>"`, wenn es die Bildseite
  kennt; abgelehnt wird nichts. Eine Quelle mit Buch und Bild ohne `--url` bekommt die Bildseite gleich, wenn strom
  sie kennt.
- **Ältere Quellen:** `strom fixes image-pages` (kostenlos, nur auf das Wort des Menschen, auch im Strom-Archiv; eine
  Operation je Quelle, ein Commit). Das Bild: aus dem Ausschnitt oder dem zitierten Bild, sonst `--image`, sonst das
  einzige Bild, das die Fundstelle nennt („Bild 250 links“), nie eine Seite („S. 128“). Die Bildseite setzt es nur,
  wenn sie sicher ist, und lädt nichts herunter:
  - die eigene Bildseite, die beim Buch erfasst ist, oder die Liste der Bilder des Buches (unten);
  - eine Adresse zwischen den bekannten Seiten des Buches, jenseits davon nach dem Muster der Dateinamen des Archivs,
    dem alle bekannten Seiten entsprechen;
  - bei Archiven, bei denen sich die Bildseite aus der Adresse des Buches ergibt (nach der Liste der Archive des
    Stammbaums: SOA Praha, SOA Třeboň, Landesarchiv Berlin), ohne Liste und ohne Agenten;
  - auch bei einer Quelle ohne eigene Adresse, nur mit einem Buch: sie bekommt die Adresse der Bildseite.
- **Lässt es und sagt warum:** eine Quelle, die ein Mensch eingetragen hat; eine Quelle ohne Bildnummer; ein Buch
  ohne bekannte Bildseite (dann hilft die Liste der Bilder); bekannte Seiten, die nicht eine Adresse sind; ein Bild
  außerhalb davon. `strom fixes undo image-pages` gibt die Adresse des Buches zurück (oder nimmt die Adresse wieder
  weg), wo die Seite noch so ist, wie die Korrektur sie geschrieben hat.
- **Liste der Bilder des Buches aus dem Browser:** ein Archiv, das die Bilder eines Buches nur im Browser aufzählt
  (Moravský zemský archiv, Acta Publica), gibt die Liste einmal von der Seite des Buches. `strom recordset pages B…`
  gibt dem Agenten die Seite des Buches, das Skript von strom für ihren Tab und die Zeile, mit der er die Antwort
  schreibt (`--names`). strom hält beim Buch Folgen von Bildern; die Adresse jedes Bildes ist die eigene Adresse des
  Buches und das Muster der Bildseite aus der Liste der Archive, nie eine angegebene Adresse. Eine Lücke in den
  Folgen oder eine andere erfasste Seite: es wird nichts geschrieben. Weicht die Zahl der Bilder von der ab, die strom
  hatte, sagt es das, und die Liste bleibt. Eine schon geschriebene Liste bleibt.
- **Liste der Bilder von einem Konnektor:** ein Buch, dessen Bilder über einen Konnektor kamen, der sagen kann, wo
  jedes Bild ist (direkt über strom, ohne ein Portal, das der Browser eines Menschen öffnen muss), bekommt die Liste
  vom Konnektor, ohne Agenten und ohne Browser:
  - ein Lauf des Konnektors, höchstens 10 Anfragen je Buch, im Tempo des Archivs, es wird nichts heruntergeladen;
    Bedingungen des Archivs, Anmeldung und die Erlaubnis des Menschen gelten wie bei `strom fetch`
    ([R9.2](R9-archives.md#R9.2)). Die Zahl der Bilder ermittelt der Konnektor nur bei einem Buch, das sie nicht
    kennt;
  - die Liste wird nur nach einer Prüfung geschrieben: jedes Bild hat eine eigene Seite http(s) an der Adresse des
    Archivs des Buches und auf ihrem Pfad, keine geteilte, die bekannten Seiten stimmen überein und die Zahl ist
    gleich der Zahl der Bilder des Buches. Sonst wird nichts geschrieben;
  - `strom recordset pages --connector` nimmt nacheinander alle Bücher, die auf eine Liste warten und einen solchen
    Konnektor haben; `strom recordset pages B…` geht bei einem solchen Buch selbst den Weg des Konnektors;
  - mit einer Liste vom Konnektor (er kennt alle Bilder) ersetzt `strom fixes image-pages` auch den eigenen Link des
    Buches auf ein Bild, das die Liste nicht kennt: der Viewer des Archivs würde darauf das erste Bild des Buches
    zeigen;
  - die Schnittstelle des Konnektors ändert sich nicht; die Liste trägt den Namen des Konnektors, und ein älteres
    strom lässt sie in Ruhe.
- **Eine Download-Adresse ist keine Bildseite:** die Liste der Archive des Stammbaums kennt die Adressen, von denen
  ein Archiv die Datei eines Bildes nur herunterlädt. Eine Quelle, deren Adresse nur eine solche ist, führt zum
  Buch, und die Korrektur gibt ihr die Bildseite. Die Datei für die Strom-App und die Brücke geben bei einer Quelle
  und einem Bild mit Download-Adresse die Bildseite, wenn sie bekannt ist, auch vor der Korrektur.
- **Ohne Buch:** `strom recordset pages` sagt, welche Bücher eine Liste brauchen, wie vielen Quellen sie hilft,
  welche Bücher keine Liste haben können (und warum) und was das Schreiben kostet (eine Seite jedes Buches, eine
  Sitzung des Agenten); `--tasks` macht daraus Aufgaben für den Agenten (höchstens 10 Bücher je Aufgabe; ein Buch,
  das eine offene Aufgabe schon nennt, nicht noch einmal) und sagt die Zeile, die sie startet.
- **Prüfung:** `strom check` warnt bei Quellen, die die Korrektur kann; die übrigen sind nur ein Hinweis, ohne
  Aufgabe.
- **Bedienung:** Terminal: `strom recordset pages`, `strom recordset pages --connector`, `strom recordset pages
  --tasks`, `strom recordset pages B… [--names "…"] [--dry-run]`, `strom fixes show image-pages`, `strom fixes run
  image-pages`, `strom fixes undo image-pages`.
- **Gilt seit:** Forschung 1.45.0

<!-- zdroj: research:358c82ae src/core/imagepages.ts (pageOfImage: vlastní stránka, mezi známými, tvar archivu imageFileTimes; ponechané: člověk, bez čísla, bez stránky, ne jedna adresa, mimo), src/commands/fixes.ts image-pages (zdarma, i v archivu, undo), src/core/check.ts image-pages (varování / vodítko) · aa7bd255, 1aab316b src/commands/imagelist.ts recordset pages (B…, --names, --tasks BOOKS_PER_TASK 10, bez knihy přehled a cena; odmítnutí: mezera, jiná stránka; jiný počet řečen), RecordSet.imagePages · 41b7fe05 assets/archives.json imageAt (SOA Praha, Třeboň, Landesarchiv Berlin), imagePaths MZA /actapublica/ · 381b02ec (prameny bez vlastní adresy, snímek z umístění, ne strana; source add|edit bez --url; GEDCOM a most scanPages) · 0a797a3e src/commands/imagelist.ts connectorOf, fromConnector, everyConnector (--connector, --tasks a --connector ne spolu), src/commands/connectors.ts LOCATE_LIST_REQUESTS 10, locateBook, locatesDirectly, src/core/imagelist.ts (kontrola: http(s), původ a cesta knihy, žádná sdílená, známé souhlasí, počet = images; ImagePages.connector), src/core/imagepages.ts downloadAddress, linksBook (list od konektoru nahradí vlastní odkaz knihy), assets/archives.json downloadPaths · test recordset-pages-connector.test.ts, image-list.test.ts · strom help recordset pages, strom help fixes · CHANGELOG.cs.md 1.45.0 „Prameny u svého snímku“ · dirigent:prace/1221-research-aron-stranky -->

<a id="R3.5"></a>
## R3.5 Blinde zweite Lesung

Eine Schlussfolgerung, die auf einer einzigen schwer lesbaren Zelle steht (Hausnummer, Alter, Vorname oder
Geburtsname), braucht eine zweite, unabhängige Lesung. Über Wahrscheinlich steigt die Angabe nur, wenn zwei
unabhängige Lesungen übereinstimmen.

- **Nur Methodik:** der zweite Leser kennt weder den erwarteten Wert noch Name, Ort oder warum es darauf ankommt. Eine
  Zelle, ein Leser. Zuerst `strom readings B… --image N`: zwei Lesungen gibt es vielleicht schon. Weichen die Lesungen
  ab, sieht der Agent erneut hin; ein echter Unterschied ist ein Widerspruch mit beiden Lesungen (siehe
  [R5](R5-conflicts.md)), keine Wahl.
- **Prüft der Code:** `strom read --blind` sagt dem Leser, dass er blind liest (genau abschreiben, nichts ergänzen).
  Eine Doppelseite gibt er in zwei schärferen Hälften; die Nachricht des Lesers hat im Kopf „Blind: yes“. Der Code
  **prüft nicht**, dass eine belegte Angabe eine blinde Lesung hat ([R3.2](#R3.2)).
- **Wann die Methodik sie verlangt:** vor Belegt bei einer Angabe auf einer schwierigen Zelle; in der Prüfaufgabe aus
  der Durchsicht einer Person (Angaben Wahrscheinlich, die eine Quelle mit Bild zitieren: Übereinstimmung → Belegt,
  Unterschied → Widerspruch); bei einer Abschrift des Benutzers ([R3.5.1](#R3.5.1)); bei Angaben, die nur ein anderes
  Modell gelesen hat ([R3.5.3](#R3.5.3)).
- **Prüfung aus der Durchsicht nur einmal (prüft der Code):** die Durchsicht schlägt keine Angabe zur Prüfung vor,
  die schon nach ihren Originalen geprüft wurde (die blinde Lesung stimmte überein, oder die Angabe ist mit einer
  Begründung geblieben, [S7.7](S7-reliability-and-verification.md#S7.7)), und keine Angabe, die ein Mensch bestätigt
  hat. Erneut nur, wenn die Angabe ein neues Original zitiert. Eine Prüfaufgabe und eine Aufgabe der zweiten Lesung
  ([R3.5.3](#R3.5.3)) behalten ihre Angaben: `strom task edit T… --where` ersetzt sie nicht durch ein Buch und lehnt
  das ab (ein Buch zu den Angaben hinzufügen geht); die Bücher ihrer Einträge hat die Sitzung in ihrem Auftrag
  (`strom brief`). Die Angaben, die der Text einer Aufgabe der Durchsicht nennt, zählen als übernommen, auch wenn eine
  ältere Aufgabe an ihrer Stelle ein Buch bekam.
- **Bedienung:** Terminal: `strom read M… --blind --crop x,y,w,h --question "…"`; Durchsicht einer Person: Menü
  **Eine Person durchsehen: prüfen und ergänzen, was über sie bekannt ist**, `strom review`.
- **Gilt seit:** Forschung 1.0.0; Prüfaufgabe aus der Durchsicht einer Person 1.1.0; 1.44.0: Prüfung aus der
  Durchsicht nur einmal, die Aufgabe behält ihre Angaben

<!-- zdroj: research:assets/method/verify.md:3-18 · recording.md:62-65 · src/commands/read.ts:192, :206, :334, :506 · src/core/reader.ts:194 readerPrompt · src/core/review.ts:205 singleReadings, :269 · src/core/phrases.ts review.verify.* · cs.json ui.menu.review · research:d5af181b src/core/review.ts verifiedAlready (verified.cites ⊇ originály), singleReadings (ne confirmed), factsTaken (where + E… z textu) · src/commands/tasks.ts task edit --where (isCheckedId: ztracené údaje → odmítnutí, rada strom brief) · src/core/frontier.ts taskRecordsets/factRecordsets · CHANGELOG.cs.md 1.44.0 -->

<a id="R3.5.1"></a>
### R3.5.1 Abschriften und Lesungen aus der App

Eine Abschrift, die der Benutzer in der App schreibt, nimmt die Forschung nie als Belegt und überschreibt sie nicht.
Wie sie damit rechnet, bestimmt eine Einstellung des Stammbaums in der App.

- **Meine Quellenabschriften → Hinweis** (Standard): eine neue Angabe aus der Abschrift ist Hinweis. Die Forschung
  schlägt eine Prüfaufgabe vor.
- **Meine Quellenabschriften → Beleg**, oder bei der Quelle angekreuzt **Abschrift geprüft**: die Abschrift gilt als
  erste Lesung. Angaben darauf sind Wahrscheinlich, nicht Belegt. Die Wahl gilt für Quellen, die ab der nächsten
  Sendung neu oder geändert sind.
- Ein Dokument, das Leser der Forschung gelesen haben: ein Leser → Möglich; zwei blinde Leser übereinstimmend →
  Wahrscheinlich; eine in der App geänderte Abschrift, abweichende Lesungen, ein unsicherer Leser oder eine Angabe,
  die die Lesung nicht nennt → Hinweis.
- **Prüft der Code:** diese Grade. Aus der App entsteht nie Belegt.
- **Nur Methodik:** in der Prüfaufgabe sucht der Agent den Eintrag, registriert das Bild und liest es selbst blind.
  Übereinstimmung → Notiz bei der Quelle; Unterschied → Widerspruch mit beiden Lesungen.
- **Gilt seit:** Forschung 1.12.0, App 3.9.0; Lesung eines Dokuments durch Leser der Forschung 1.18.0

<!-- zdroj: research:assets/method/verify.md:19-24 · src/core/sync.ts:220, :824, :3367 readsFor, :3870 reading, :3992 · src/core/readsync.ts:190 readingGrade · cs.json sync.verify.*, read.note.* · app:strings.ts treeSettings.transcripts/guide/evidence/evidenceDesc/notRetroactive, sources.verified -->

<a id="R3.5.2"></a>
### R3.5.2 Wann der Benutzer eine Quelle gelesen hat

Bei jeder Quelle hält die Forschung fest, wer sie gelesen hat: die Forschung (das Modell einer Sitzung, die Leser
eines Dokuments), der Benutzer oder beide. Leser ist der Benutzer nur aus einer wirklichen Lesung. Eine Quelle, die
der Benutzer gelesen hat, bietet die Forschung nicht erneut zum Lesen an.

- **Prüft der Code:** eine Lesung des Benutzers ist nur:
  - eine Abschrift, die der Benutzer in der App geschrieben oder bei der er **Abschrift geprüft** angekreuzt hat
    ([R3.5.1](#R3.5.1));
  - eine Lesung eines Dokuments, die der Benutzer in der App in den Stammbaum geschickt hat
    ([R8.8](R8-reading-scans.md#R8.8));
  - eine Abschrift der Forschung, die der Benutzer in der App bestätigt hat (**Abschrift bestätigen**,
    [A3.1.3](A3-evidence-in-the-app.md#A3.1.3));
  - eine Abschrift, die ein Mensch in seinem eigenen Terminal von Hand eingegeben hat.
- **Grenzen:**
  - ein Import, die Umwandlung einer alten Forschung, ein Stapel, ein Skript oder ein Agent, den strom nicht
    erkennt, machen den Benutzer nie zum Leser, auch wenn sie im Namen des Benutzers schreiben. GEDCOM aus einem
    anderen Programm (`strom import`) gibt die Angaben als Hinweis;
  - die eigene Datei der Forschung für die Strom-App (`strom export gedcom --for strom`), wieder eingelesen
    (`strom intake`, `strom sync`), lässt die Grade der Angaben und die Leser der Quellen, wie sie sind. Eine alte
    Datei aus der Zeit vor der Korrektur ([R3.2.2](#R3.2.2)) gibt Belegt ohne ursprünglichen Eintrag nicht zurück;
    Belegt auf dem Original bleibt;
  - eine Bestätigung gilt für den Wortlaut der Abschrift, den der Benutzer gesehen hat. Ändert die Forschung die
    Abschrift danach, zählt die Bestätigung nicht mehr (sie bleibt in der Geschichte), und der neue Wortlaut lässt
    sich bestätigen;
  - eine Bestätigung allein ändert den Grad keiner Angabe. Ist die Quelle ein ursprünglicher Eintrag mit
    Primärinformation, kann eine Angabe darauf Belegt sein ([R3.2](#R3.2)); sonst höchstens Wahrscheinlich;
  - bestätigen und zurücknehmen geht nur aus der App, durch einen Menschen; ein Agent darf es nicht. Nicht möglich
    ist es in einem Strom-Archiv, bei einer zusammengeführten oder zurückgezogenen Quelle, ohne Abschrift und bei
    einer Abschrift, die die Forschung nicht gelesen oder die der Benutzer schon gelesen hat.
- **Korrektur älterer Forschungen:** bis Forschung 1.28.0 zählte jedes Schreiben im Namen des Benutzers als seine
  Lesung. Einmal, beim ersten Start der neuen Version nach der Sicherung: eine Quelle, die nur ein Sammellauf
  geschrieben hat (ein Import, eine Umwandlung, ein Stapel), verliert die Lesung des Benutzers; eine Quelle, die ein
  Mensch von Hand geschrieben hat, behält sie. Sie kostet nichts; `strom fixes undo readers` gibt die Lesung zurück.
- **Bedienung:** App: **Abschrift bestätigen** / **Bestätigung zurücknehmen** unter der Abschrift der Quelle
  ([A3.1.3](A3-evidence-in-the-app.md#A3.1.3)); Terminal: `strom fixes show readers`, `strom fixes undo readers`.
- **Gilt seit:** Forschung 1.29.0, App 3.25.0

<!-- zdroj: research:v1.35.0 src/core/readers.ts (komentář: čtení uživatele jen app.read, Source.reading, POST /sources/confirm, read.user z terminálu; userReading jen pro aktuální transcriptMark) · src/core/readerfix.ts (READERS_SINCE 1.29.0, bulkWrites, how "earlier", undo) · src/commands/fixchecks.ts READERS (paid false) · src/core/confirm.ts confirmCheck (confirm.archive/none/merged/retracted/reader/changed), shrnutí „original … primary may make a fact proven; of anything else at most probable“ · src/commands/sources.ts source confirm (STROM_FOR_APP, ne agent: confirm.app) · src/core/import.ts (status lead) · CHANGELOG.cs.md 1.29.0 · app:v3.30.0 src/source-confirm.ts · CHANGELOG 3.25.0 · vlastní soubor načtený zpět: research:53dba68d test/cli/readers-proven.test.ts „K2b.5 b, c“ (intake a sync starého souboru --for strom: stupně a čtenář beze změny, staré proven bez originálu zůstane probable, proven na originálu zůstane), src/core/import.ts (vlastní záznamy výzkumu podle REFN) · dirigent:spec/022 K2b.5 b -->

<a id="R3.5.3"></a>
### R3.5.3 Angaben, die nur ein anderes Modell gelesen hat: zweite Lesung

Eine Angabe, deren Einträge nur ein anderes Modell gelesen hat als das, mit dem die Forschung Scans jetzt liest, lässt
sich mit diesem Modell erneut lesen. Die Forschung bietet es nur an; Aufgaben entstehen erst durch die Durchsicht
einer Person, die ein Mensch startet oder ein Agent auf sein Wort.

- **Welche Angabe zählt:** Belegt oder Wahrscheinlich, die mindestens eine Quelle mit Bild zitiert, und jede solche
  Quelle haben nur andere Modelle gelesen: nicht der Benutzer, nicht das Modell, mit dem jetzt gelesen wird
  (`model.vision`), und kein Leser ohne bekanntes Modell (bei ihm ist nicht bekannt, dass es ein anderes Modell war).
  Es zählen die eigenen Angaben von Personen und die Angaben von Ehen (beim ersten Partner des Paares).
- **Hinweis in der Übersicht:** die Übersicht `strom` hat die Zeile **zweite Lesung**, mit der der Agent dem Menschen
  einmal, in einem Satz, die Durchsicht anbietet: die Zahl der Angaben, die Modelle, die sie gelesen haben, das Modell
  jetzt, die ersten 5 Angaben („E0012, E0040 +3“) und den genauen Befehl `strom review P… P… --reread` (höchstens
  8 Personen in einer Durchsicht, die übrigen danach). Der Mensch entscheidet. Im Strom-Archiv gibt es die Zeile
  nicht. `strom --json` hat `reread` mit `facts`, `models`, `model`, `ids` (höchstens 20 Angaben), `people`
  und `command`.
- **Was die Durchsicht vorschlägt:** `strom review P… --reread` fügt der Durchsicht einer Person eine Aufgabe je
  Person hinzu: erneut mit dem Modell lesen, worauf sich die Angaben der Person stützen. Die Aufgabe ist erledigt,
  wenn der Agent den Eintrag jeder Angabe blind mit diesem Modell gelesen hat (`strom read M… --blind`,
  [R3.5](#R3.5)): Übereinstimmung → Notiz bei der Angabe; Unterschied → Widerspruch mit beiden Lesungen
  ([R5](R5-conflicts.md)). Eine Angabe auf einer Lesung geht zuerst in eine Prüfaufgabe; nach erledigter oder
  verworfener Prüfung bietet die Durchsicht sie auch zur zweiten Lesung an. Eine Angabe, die in einer Sitzung des
  Modells, mit dem jetzt gelesen wird, nach ihren Originalen geprüft wurde ([S7.7](S7-reliability-and-verification.md#S7.7)),
  wird mit diesem Modell nicht erneut zum Lesen angeboten, auch keine anderen Angaben auf denselben Originalen:
  dieses Modell hat sie schon blind gelesen.
- **Wann der Hinweis verschwindet:** Hinweis und Durchsicht zählen gleich. Eine Angabe, die schon eine Aufgabe der
  zweiten Lesung desselben Modells übernommen hat (in jedem Zustand), zählt nicht. Eine erledigte Aufgabe rechnet die
  Quellen ihrer Angaben als von diesem Modell gelesen, sodass auch andere Angaben auf denselben Quellen verschwinden.
  Die Aufgabe merkt sich ihr Modell; bei einer Aufgabe aus einer älteren Version wird das Modell in ihrem Text
  gefunden. Wird später mit einem anderen Modell gelesen, wird das Lesen erneut angeboten.
- **Bedienung:** Terminal: `strom review P… --reread` (`--model <Modell>` statt `model.vision`), `strom review P…
  --reread --dry-run`; das Modell für Scans `strom config set model.vision <Modell>`.
- **Gilt seit:** Forschung 1.1.0 (`strom review --reread`, Hinweis in der Übersicht); 1.40.0: der Hinweis nennt die
  Angaben und den Befehl, zählt dasselbe wie die Durchsicht (auch Ehen) und verschwindet nach der Übernahme durch eine
  zweite Lesung; eine erledigte Aufgabe rechnet die Quellen als von diesem Modell gelesen; 1.44.0: eine nach ihren
  Originalen mit demselben Modell geprüfte Angabe wird nicht erneut zum Lesen angeboten

<!-- zdroj: research:96392930 src/core/review.ts readByOtherModels, REREAD_SAID 20, rereadsTaken (hotový úkol → zdroje čtené modelem), restsOnOthers (proven|probable, zdroj s media, readByOthers bez neznámého modelu), proposals reread (verified: ověření CLOSED), RereadFact (manželství pod prvním partnerem) · src/commands/meta.ts REREAD_PEOPLE 8, REREAD_LISTED 5, rereadList, Orientation.reread, řádek jen mimo archiv (actsAsArchive) · src/core/model.ts Task.model · assets/lang/cs.json ui.o.reread, ui.o.reread.offer, review.reread.what, review.reread.done · `strom help review` (--reread, --model) · CHANGELOG.cs.md 1.40.0 · research:745496f0 (K065) · dirigent:prace/1202-vyzkum-k065-druhe-cteni › Výsledek · research:d5af181b src/core/review.ts rereadsTaken (verified.model týž → verified.cites čtené tím modelem), CHANGELOG.cs.md 1.44.0 -->

<a id="R3.6"></a>
## R3.6 Negative Suche

Eine vergebliche Suche ist ein Ergebnis. Jede Suche wird erfasst, auch ohne Fund, mit dem, was sie genau abgedeckt
hat. Der teuerste Fehler ist, dasselbe Buch zweimal zu durchsuchen.

- **Grenzen (prüft der Code):**
  - `--result found|negative|partial|inconclusive`; `found` braucht `--found S…`: die Quelle wird zuerst erfasst
    (`strom source add`). Ohne `--found` lehnt der Code die Suche ab und nennt diese Reihenfolge mit dem genauen
    nächsten Befehl (seit Forschung 1.33.0);
  - eine versehentlich an eine Suche gehängte Quelle entfernt `strom search edit Q… --drop-found S… --reason "…"`
    (auch mehrere Quellen), `--no-found` entfernt alle. Eine Suche `found`, der keine Quelle bleibt, muss sagen, was
    sie jetzt ist (`--result negative|partial|inconclusive`), sonst wird die Änderung abgelehnt (seit Forschung
    1.33.0);
  - `negative` lehnt der Code ab, solange im durchsuchten Bereich eine Stelle bleibt, die ein Leser als unklar
    gemeldet hat, und niemand sie seitdem in voller Größe angesehen hat, auf der richtigen Seite der Doppelseite.
    Gezählt werden Lesungen seit der ersten Sitzung der Aufgabe (sonst der letzten 24 Stunden). Dann bleibt
    `--result inconclusive` mit der Stelle in `--note` oder `--result partial` mit den klar gelesenen Seiten in
    `--pages`;
  - eine vergebliche Suche in einem Register (`--method index`) wird als „negative in the index only“ ausgegeben;
  - `strom task done` erinnert bei einer Aufgabe wo die Einträge liegen, Beleg einer Verbindung, Prüfung und
    Ergänzung einer Person daran, wenn die Aufgabe keine Suche erfasst hat.
- **Nur Methodik:** negativ erst nach einem Blick auf die Seiten in voller Größe. Fehlende Seiten eines Buches sind
  nicht durchsucht (`--pages 40-52,55-69`). Nach `--until-found` nur die gelesenen Bilder, als `--result partial`.
- **Bedienung:** Terminal: `strom search add "…" --recordset B… --years … --surname … --pages … --method
  index|page-by-page|full-text|catalog|web|request|other --result negative --by main|reader|user --note "…"`
  (`--by agent` ist dasselbe wie `main`); Korrektur `strom search edit Q… --drop-found S…|--no-found --reason "…"`.
- **Gilt seit:** Forschung 1.0.0; Ablehnung über einer unklaren Stelle und „nur im Register“ 1.14.0; die Reihenfolge
  mit der Quelle, `search edit --drop-found|--no-found` und `--by agent` 1.33.0

<!-- zdroj: research:assets/method/core.md:22-25 · reading.md:22-30, :70-84 · src/commands/analysis.ts:208-268 · src/core/model.ts:484-485 · src/commands/readings.ts:347-380 openUnclear, :414 refuseNegativeOverUnclear · src/core/evidence.ts:21 searchedAs · src/commands/tasks.ts:348-351 · 1.33.0: research:7bdba196 search add (search.found.first), search edit --drop-found/--no-found (search.found.none|empty|not|which), strom help search edit · c50f80f5 --by agent (= main) · CHANGELOG.cs.md 1.33.0 -->

<a id="R3.6.1"></a>
### R3.6.1 Abgedeckte Jahre um ein aus dem Alter geschätztes Datum

Eine vergebliche oder unvollständige Suche soll die Jahre abdecken, die sie gesucht hat, und die Jahre um ein aus dem
Alter geschätztes Datum einer Person der Aufgabe (z. B. die Geburt `ABT 1761` nach dem Alter beim Tod). Decken die
durchsuchten Bilder eines Buchs solche Jahre nicht ab, sagt es die Forschung dem Agenten. Sie lehnt den Eintrag nicht
ab und schreibt nichts; das negative Ergebnis ist dort nur noch nicht belegt.

- **Fenster:** `--years` der Suche und bei Personen der Aufgabe die aus dem Alter geschätzten Daten der Ereignisse,
  die das Buch enthält (Geburt, Heirat, Tod): `ABT`, `EST`, `CAL` Jahr ± Rand, `BET a AND b` von a − Rand bis b +
  Rand. Ein Datum, wie es im Eintrag steht, und ein offenes Datum (`BEF`, `AFT`) geben kein Fenster. Der Rand ist die
  Einstellung `search.ageMargin`: Standard 5 Jahre, eine ganze Zahl 1–30; bei älteren Büchern, in denen das Alter
  frei angegeben wurde, größer.
- **Welche Jahre die Bilder enthalten:** nur nach Suchen im selben Buch mit einem einzigen Bereich `--pages` und mit
  `--years`, mit der Methode `page-by-page` oder `index`: innerhalb des Bereichs nach der Lage des Bildes, zwischen
  zwei solchen Suchen, die höchstens 10 Bilder auseinanderliegen, die Jahre dazwischen. Eine Suche mit `--years` ohne
  `--pages` (Register, Katalog) zählt als durchsuchte Jahre.
- **Wann sie es sagt:**
  - `strom search add` und `strom search edit` bei einer Suche mit einem anderen Ergebnis als `found` und mit
    `--pages`: in jedem Buch das erste Fenster, das nicht abgedeckt ist;
  - `strom session close` (auch `--done`, nicht bei einer Unterbrechung) und `strom task done`: in den Büchern der
    Suchen der Aufgabe nur die Fenster der aus dem Alter geschätzten Daten, jedes Buch einmal je Sitzung.
- **Grenzen:**
  - widersprechen sich die Suchen, lassen sich die Jahre eines Bildes nicht erkennen oder liegen die fehlenden Jahre
    außerhalb der Jahre des Buchs, schweigt die Forschung;
  - die Meldung nennt, was fehlt und wo das Buch weitergeht („1756–1757 not searched — the book continues before
    image 66“), auch ausgelassene Bilder zwischen zwei durchsuchten Abschnitten; `--json` trägt sie in `coverage`;
  - sie ist nur für den Agenten: den Exit-Code ändert sie nicht, im Menü und in der App steht sie nicht.
- **Bedienung:** Terminal: `strom config set search.ageMargin <1–30> [--for-tree]`, zurück zum Standard mit
  `strom config unset search.ageMargin`, den geltenden Wert zeigt `strom config where`.
- **Gilt seit:** Forschung 1.36.0

<!-- zdroj: research:src/core/coverage.ts (estimateWindow ABT/EST/CAL ± margin, BET a AND b; ANCHOR_METHODS page-by-page, index; anchorsOf: jeden rozsah --pages a --years, rozpor → undefined; yearsAt, INTERPOLATE_MAX 10; bookCoverage: --years bez --pages = prohledané roky, mimo roky knihy nic, vynechané snímky mezi úseky; coverageLine; searchCoverage: ne found, s --pages, první nepokryté okno v knize; closeCoverage: jen personWindows, jednou za sezení a knihu .strom/clock/<N…>.coverage) · src/core/config.ts AGE_MARGIN 5, AGE_MARGIN_MAX 30, search.ageMargin (tree: true, popis) · src/commands/analysis.ts search add/edit (popis, coverage v --json) · src/commands/tasks.ts:1316 task done · src/commands/session.ts:430 session close (ne interrupted) · CHANGELOG.cs.md 1.36.0 · dirigent:spec/131 K1.1–K1.4, U2 -->

<a id="R3.7"></a>
## R3.7 Wann der Agent den Menschen fragt

Lesungen und Grade der Sicherheit bestimmt der Agent selbst. Den Menschen fragt er nur dort, wo es ohne ihn nicht
weitergeht. Die Frage geht in **Wartet auf Bearbeitung** (siehe [R6](R6-awaiting-action.md)) als unpersönlicher
Satz.

- **Nur Methodik,** der Agent fragt (`strom task wait T… --on "…"`): eine ähnliche Form des Familiennamens im
  richtigen Haus oder in den richtigen Jahren (er bittet um die Seite, bevor er sie ausschließt); ein Katalog, den der
  Agent nicht öffnet (`--kind web --url`); Bilder, die ein Archiv nicht automatisch herunterladen lässt
  (`--images B…:40-69`); eine Seite, die die Automatisierung verhindert (`--check <url>`), nur wenn kein anderer Weg
  zum Ziel führte und die Quelle nötig bleibt.
- **Prüft der Code,** nur der Mensch: die Antwort auf eine wartende Aufgabe (`strom task wake T… --answer`) und auf
  die Prüfung einer Seite (`--check`) bestätigt der Mensch in seinem Terminal oder in einem Fenster; „kein Fehler“ bei
  einem Fund der Prüfung (`strom quality dismiss`).
- **Nur Methodik:** ein Widerspruch, den der Benutzer entschieden hat, gilt; der Agent öffnet ihn erneut nur wegen
  einer Quelle, die die Entscheidung nicht gewogen hat (siehe [R5](R5-conflicts.md)). Die Abschrift des Benutzers
  überschreibt der Agent nicht ([R3.5.1](#R3.5.1)).
- **Gilt seit:** Forschung 1.0.0; Antwort nur durch den Menschen spätestens 1.14.0; „kein Fehler“ 1.22.0

<!-- zdroj: research:assets/method/link.md:6-12 · locate.md:17-27 · reading.md:105-121 · waiting.md:14-17 · core.md:124-130 · recording.md:77-81 · src/commands/tasks.ts:928-946 task.check-person, task.answer · src/commands/quality.ts PERSON · src/cli/main.ts:287-290 requireHuman -->

<a id="R3.8"></a>
## R3.8 Wie die App Belege zeigt

Die App verwendet das Wort „belegt“ in mehreren Bedeutungen. Den Grad der Sicherheit bestimmt die Forschung; die
Belegstufe einer Person berechnet die App selbst, nur aus Zitationen.

| Wo in der App | Was es zeigt | Wonach |
|---|---|---|
| Etikett bei der Angabe, z. B. **Belegt** | Grad der Sicherheit der Angabe | Forschung ([R3.1](#R3.1)) |
| **Stammbaum-Überblick → Datenqualität → Sicherheit der Forschungsangaben** | Geburten, Sterbefälle und Heiraten nach Grad | Forschung |
| Personenseite, **Für Forschende → Sicherheit der Angaben** | Grad jeder Angabe der Person | Forschung |
| **Belegt** / **Teilweise belegt** / **Unbelegt** | Belegstufe der Person | Zitationen ([R3.8.1](#R3.8.1)) |
| **Für Forschende**, „Durch Quellen belegt: N von M Angaben“ | Angaben der Person mit Quelle | Zitationen |
| **Stammbaum-Überblick → Vorfahren**, Spalte **belegt** | Vorfahren mit belegter Geburt | mit Forschung nur Belegt, sonst Zitationen |
| **Wo Belege fehlen → Geburten in der Forschung nicht bewiesen** | Geburten der Vorfahren, die nicht Belegt sind | Forschung |
| Buch, **Daten für Forschende**: belegt · Widerspruch · nicht belegt | Belegstand der Angabe | Belegt **oder** irgendeine Zitation |
| **Meine Quellenabschriften → Beleg** | wie die Forschung Abschriften des Benutzers nimmt | erste Lesung, Wahrscheinlich ([R3.5.1](#R3.5.1)) |

- **Grenzen:** die Grade der Sicherheit zeigt die App nur, ändern lassen sie sich nicht. Ein Widerspruch bei einer
  Angabe im Buch sticht „belegt“ und „nicht belegt“.
- **Gilt seit:** App 3.5.0 (Stufe der Person), 3.9.0 (Etikett, Meine Quellenabschriften), 3.13.0 (Sicherheit der
  Forschungsangaben), 3.13.1 (Spalte belegt), 3.18.0 (Für Forschende), 3.19.0 (Buch)

<!-- zdroj: app:src/ui/fact-status.ts · src/tree-overview.ts:224-233 birthDocumented · src/ui/tree-overview.ts:1037, :1960, :1650-1680 · src/person-page.ts:1014-1019 · src/book-blocks.ts:468-484 evidenceMark · strings.ts treeOverview.*, personPage.research.*, book.evidence.*, book.dlg.research(Hint), treeSettings.evidence -->

<a id="R3.8.1"></a>
### R3.8.1 Belegstufe einer Person

- **Unbelegt**: weder die Person noch ihre Ereignisse noch ihre Partnerschaften zitieren eine Quelle.
- **Belegt**: zitierte Geburt (oder Taufe) und, wenn die Person einen Tod hat (Datum, Ort, Ereignis des Todes
  oder des Begräbnisses), auch ein zitierter Tod (oder Begräbnis, Einäscherung).
- **Teilweise belegt**: alles dazwischen, auch eine Quelle, die nur an der Person hängt (am Namen, am Wohnort).
- Der Grad der Sicherheit zählt nicht: eine Geburt, die auch nur einen übernommenen Stammbaum zitiert (Hinweis), gibt
  **Belegt**. Die App sagt das bei **Sicherheit der Forschungsangaben**: „Nicht zu verwechseln mit Quellenbelegen.“
- Zitiert im Stammbaum niemand eine Quelle, zeigt die Karte keine Stufe. Eine Platzhalterperson hat keine Stufe.
- **Bedienung:** App: die Marke auf der Karte in einem Baum, der die Herkunft der Angaben nicht kennt
  ([S7.2](S7-reliability-and-verification.md#S7.2)); der Modus **Belege** im Baum ([A3.7](A3-evidence-in-the-app.md#A3.7));
  **Stammbaum-Überblick → Datenqualität → Wo Belege fehlen**.
- **Gilt seit:** App 3.5.0; 3.26.0: die Stufe zeigt eine Marke auf der Karte ([S7.2](S7-reliability-and-verification.md#S7.2))

<!-- zdroj: app:src/evidence-level.ts personEvidence, treeHasAnySource · strings.ts treeHealth.evidenceMode/evFull/evPartial/evNone, cardDensity.cardShowHint, treeOverview.certaintyDesc · app:7eb903a3 src/reliability.ts cardStatus (bez původu: full ●●, partial ●○, none) · src/ui/fact-status.ts card.evTitle · strings.ts cardDensity.cardStatus (3.26.0 nahradila cardEvidence) -->

<a id="R3.9"></a>
## R3.9 Eine Erzählung behält ihre Quellen

Eine Erzählung sagt, auf welche Quellen sie sich stützt. Eine neue Fassung der Erzählung verliert nichts aus der
vorigen Fassung ohne Grund.

- **Grenzen:**
  - Quellen der Erzählung sind die Quellen, die ihre Angaben zitieren, die Quellen des Hintergrunds von Ort und Zeit
    und die Quellen, die der Text nur mit einer Kennung nennt;
  - eine neue Fassung muss jede Angabe, Quelle und jeden Verweis der vorigen Fassung behalten oder mit Grund
    weglassen. Sonst lehnt die Forschung sie ab und gibt aus, was fehlen würde. Was eine Fassung weggelassen hat und
    warum, bleibt bei der Erzählung;
  - eine Erzählung nach einem Hinweis nennt im Text den Titel der Quelle und dass den Eintrag noch niemand gelesen
    hat. Nennt der Text die Quelle nicht, weist die Forschung darauf hin;
  - die Freigabe der Erzählung bleibt beim Menschen ([R5.5](R5-conflicts.md#R5.5)).
- **Bedienung:** Terminal: `strom story show P…` (jede Angabe mit ihren Quellen, dann der Hintergrund), `strom story
  set P… --fact E… --source S… --drop "E… <warum>"`. Strom-Datei: Quellen der Erzählung als `2 SOUR` unter
  `_STORY`.
- **Gilt seit:** Forschung 1.26.0

<!-- zdroj: research:src/core/storykeep.ts StoryVersion, StoryDrop, StorySource, storySources · src/commands/story.ts:104 --drop, :151 told from a lead, :231 story show · assets/method/narrate.md · CHANGELOG.cs.md 1.26.0 -->

<a id="R3.9.1"></a>
### R3.9.1 Was eine Erzählung behauptet

Eine Erzählung wird aus den Angaben für die Familie geschrieben. Was nicht belegt ist, wird nicht hinzugedacht.

- **Nur Methodik:**
  - jede Behauptung stützt sich auf eine erfasste Angabe; was abgeleitet ist, ist als Ableitung gekennzeichnet; was
    nicht bekannt ist, wird gesagt;
  - Hintergrund von Ort und Zeit (Krieg, Epidemie, Brand, wovon das Dorf lebte) nur aus einer in der Forschung
    erfassten Quelle und nur als Hintergrund, nie als Ursache dessen, was die Person tat, wenn es der Eintrag nicht
    sagt;
  - die Erzählung eines Paares erzählt das gemeinsame Leben: Heirat, Haushalt, Wohnorte, Kinder, Verwitwung. Das
    Leben jedes der beiden davor und danach gehört in seine eigene Erzählung und wird mit einem Satz erwähnt;
  - ein alter Beruf und ein Begriff, den die Lesenden nicht verstehen, werden erklärt; geschrieben wird in der
    Sprache der Forschung;
  - Format des Textes: nur Absätze, Zwischenüberschriften, Aufzählungspunkte, Fettdruck und Kursivschrift. Anderes
    (Links, Tabellen, Zitate, nummerierte Listen) zeigt die App nach der Methodik als einfachen Text.
- **Warum:**
  - nichts wird hinzugedacht: eine Erzählung ist für die Familie und stützt sich auf Belege. Was wahrscheinlich
    klänge, aber nicht belegt ist, würde in der Familie bald als Tatsache gelten;
  - Hintergrund: er ist für den Ort belegt, nicht für die Person; als Ursache dessen, was die Person tat, wäre er eine
    als Tatsache ausgegebene Vermutung. Die Erzählung nennt die Quelle des Hintergrunds (`--source`), damit sie sich
    prüfen lässt;
  - Erzählung eines Paares: das gemeinsame Leben wird einmal erzählt, beim Paar, damit dasselbe Leben nicht zweimal
    erzählt wird und die Fassungen nicht auseinandergehen;
  - Format: die Strom-App zeigt nur Absätze, Zwischenüberschriften, Aufzählungspunkte, Fettdruck und Kursivschrift;
    alles andere sähen die Lesenden als einfachen Text mit Zeichen.
- Freigabe und neue Fassung einer freigegebenen Erzählung: [R6.3.2](R6-awaiting-action.md#R6.3.2).
- **Bedienung:** Terminal: `strom story set P… --text @notes/… --fact E… --source S… --note "co je odvozené"`
  (Erzählung eines Paares bei der Familie F…).
- **Gilt seit:** Forschung 1.0.0; Hintergrund von Ort und Zeit 1.10.0; Format des Textes 1.8.0; Erzählung eines
  Paares 1.23.0

<!-- zdroj: research:assets/method/narrate.md (celé; formát od v1.8.0, pozadí od v1.10.0, pár od v1.23.0) · research:src/commands/story.ts --note -->

<a id="R3.10"></a>
## R3.10 Eine gelöschte Quelle wird zurückgezogen

Eine Quelle, die ein Mensch löscht, entfernt die Forschung nicht, sondern zieht sie zurück (Grund „deleted“): sie
verschwindet aus dem Stammbaum, den die App bekommt, und `strom source restore` holt sie samt Zitaten zurück.

- **Was das Zurückziehen bewirkt:**
  - die Zitate der Quelle werden von Angaben, Namen und Familien abgenommen und in der Quelle aufbewahrt. Die Werte
    der Angaben bleiben;
  - eine Angabe, deren Status die übrigen Zitate nicht als sicher tragen, wird herabgesetzt. Das Hauptzitat der
    Quelle verschwindet, und an seiner Stelle wird kein anderes gewählt;
  - ebenso wird der Status eines Namens herabgesetzt, den ihm die Forschung gab (ab Forschung 1.40.0). Ein Name vom
    Menschen (aus einem Import oder sein eigener) und ein Name, den der Mensch bestätigt hat, bleiben, wie sie sind.
    `--dry-run` nennt einen herabgesetzten Namen unter den weniger sicheren;
  - eine Aufgabe, die nur mit dieser Quelle arbeitet, wird aufgegeben; eine Aufgabe mit weiteren Stellen geht ohne
    sie weiter;
  - ein Widerspruch, der auf der Quelle steht, bekommt eine Prüfmarke, und sein Status bleibt. Die Marke nimmt
    `strom conflict keep` ab (die Entscheidung gilt) oder eine neue Entscheidung des Widerspruchs;
  - der Text einer Erzählung ändert sich nie; die Quelle fällt nur aus ihrer Liste der Quellen heraus.
- **Wiederherstellen** (`strom source restore`): die Quelle bekommt dieselbe ID zurück, und jedes Zitat kehrt zu der
  Angabe zurück, bei der es war (bei einer inzwischen zusammengeführten Person zu der, in die sie einging), wenn es
  die Angabe noch gibt und die Quelle sie nicht schon zitiert. Das Hauptzitat kehrt nur dorthin zurück, wo
  inzwischen kein anderes zum Hauptzitat wurde; ein herabgesetzter Status einer Angabe oder eines Namens nur dorthin,
  wo ihn inzwischen niemand geändert hat (der eines Namens außerdem nur dorthin, wo ihn die zurückgekehrten Zitate
  tragen); Aufgaben nur dorthin, wo sie sich nicht geändert haben. Die Prüfmarken verschwinden.
- **Was die Forschung sagt:**
  - `strom source show S…` sagt bei einer gelöschten Quelle, wann der Mensch sie gelöscht hat und wo (im Terminal
    oder in der App Strom), wie viele Zitate in ihr aufbewahrt sind und wie sie sich zurückholen lässt;
  - `strom source list --retracted` listet nur zurückgezogene Quellen: gelöschte (mit der Zahl der aufbewahrten
    Zitate und einer Zeile, wie die Quelle zurückzuholen ist), zusammengeführte und zurückgenommene.
- **Prüft der Code:**
  - alles oder nichts: eine Quelle, die die Forschung nicht hat oder die schon zurückgezogen ist, und es wird nichts
    geschrieben; höchstens 50 Quellen auf einmal; das ganze Löschen ist eine Operation der Geschichte;
  - `--dry-run` (was das Löschen nähme, mit Zahlen) darf jeder ausführen, auch ein Agent;
  - ohne `--dry-run` sagt der Mensch ja in seinem eigenen Terminal (Enter ist nein), sonst in einem Fenster des
    Systems; ist niemand zu fragen, endet der Befehl mit Code 4. Ein Agent löscht nie eine Quelle, auch nicht mit
    der Bestätigung der App; er darf das Löschen nur mit den Zahlen aus `--dry-run` vorschlagen;
  - `strom source restore` lehnt eine Quelle ab, die nicht zurückgezogen ist (`source.notRetracted`), und auch eine
    anders zurückgezogene: zusammengeführt oder bei einer Synchronisierung zurückgenommen (`source.notRestorable`);
  - `strom conflict keep` lehnt einen offenen Widerspruch und einen Widerspruch ohne Marke ab
    (`conflict.notMarked`). Ein Agent darf dem Menschen die Marke nur mitteilen, er nimmt sie nie ab;
  - eine gelöschte Quelle und was auf sie verweist, kehren mit einer späteren Datei aus der App oder einem Import
    nicht mehr zurück.
- **Grenzen:**
  - die Sicherung sind die Geschichte der Forschung und die in der Quelle aufbewahrten Zitate; eine volle Sicherung
    der Forschung wird vor dem Löschen nicht gemacht;
  - ein Zitat, das sich nicht wiederherstellen lässt (die Angabe ist verschwunden, oder die Quelle zitiert sie
    schon), wird ausgegeben, und der Rest wird wiederhergestellt.
- Löschen in der App: [A3.1.2](A3-evidence-in-the-app.md#A3.1.2), Löschen beim Bearbeiten und die Synchronisierung:
  [S2.6.1](S2-edits-from-the-app.md#S2.6.1), eine Stammbaumdatei zusammen mit der Quelle:
  [R11.5.6](R11-material-from-the-user.md#R11.5.6).
- **Bedienung:** Terminal: `strom source retract S… [--dry-run] [--reason "…"] [--sources-from <Datei>]`,
  `strom source restore S…`, `strom source list --retracted`, `strom conflict keep X…`; App: **Quelle löschen…**
  über die Brücke ([A3.1.2](A3-evidence-in-the-app.md#A3.1.2)).
- **Gilt seit:** Forschung 1.36.0; Status eines Namens 1.40.0

<!-- zdroj: research:1f7a4acd src/core/sourceretract.ts plan (jméno: n.status, ne origin, ne confirmed; carriedStatus; lowered fact NAME; SourceDeletion.names), restoreSources (d.names: stav l.to, ne origin/confirmed, carriedStatus z citací → l.from) · CHANGELOG.cs.md 1.40.0 Drobnosti · research:e6bbfb40 src/core/sourceretract.ts (hlavička; DELETED, RETRACT_MOST 50, RETRACT_CONFIRM_MS 15 min, REVIEW_RETRACTED, ACTIVE open/doing/parked/waiting) · src/commands/sourceretract.ts source retract (description, agentMay --dry-run, source.agent, source.retract-changed, requireHumanYes), source restore (description, source.notRetracted, source.notRestorable), ui.source.restore.skipped · src/commands/analysis.ts conflict keep (conflict.notMarked, agent jen říká) · src/commands/sources.ts source list --retracted, source show RETRACTED … the person puts it back · src/core/sync.ts withholdDeleted (spec 117 J6) · assets/lang/cs.json ui.consent.retract, ui.source.retract.would · CHANGELOG.cs.md 1.36.0 · spec 117 K1.1–K1.7, J3 (záloha = historie + citace v prameni) -->

<a id="R3.11"></a>
## R3.11 Religion als Angabe

Eine Religion, die ein Eintrag bei einer Person nennt (mit einem Wort in der Spalte oder einem Zeichen darin), schreibt
der Agent als Angabe **Religion** (`RELI`) mit dem zitierten Eintrag und seinem Datum. Er erschließt sie nie.

- **Prüft der Code:**
  - `strom event add P… RELI` ohne `--cite` schreibt der Agent nicht („a religion is written only with the record that
    says it of the person“); das Wort eines Menschen bleibt seines;
  - eine Konfession ist eine Angabe: ein weiterer Eintrag mit derselben Konfession (auch anders geschrieben, „katol.“
    und „římskokatolické“) fügt nur ein Zitat zu der Angabe hinzu, die die Person schon hat; ohne Zitat wird nichts
    geschrieben. Eine gewechselte Konfession, oder die erste wieder nach einer anderen, ist eine eigene Angabe (ein
    Katholik, der übertrat und zurückkehrte, hat drei Angaben);
  - strom erkennt eine Konfession nur in klaren Formen (tschechisch, deutsch, lateinisch, polnisch, einige in
    Kyrillisch), Wort für Wort: nie ein Wort, das nur so beginnt („Evangelista“, „Israel“ ohne Punkt), und nicht die
    Konfession einer Pfarrei, einer Kirche, eines Ritus, eines Kirchenbuchs,
    einer Schule oder einer Straße („římskokatolická farnost“, „katolický křest“, „Židovská ulice“).
    Eine Form, die auch ein Name ist („Žid“, „Mos.“, „Kath.“), gilt nur unter der Bezeichnung Religion
    oder in ihrer Spalte; eine unsichere Lesung („katol. (?)“, „snad“) ist keine;
  - wessen Konfession es ist, sagt der Eintrag: die Konfession des Vaters, der Mutter oder eines Paten ist nicht die
    Konfession der Person; bei einer Heirat ist die Konfession des Bräutigams die des Mannes und die der Braut die der
    Frau;
  - das Briefing erinnert bei der Arbeit an einer Person an die Religion, die die Abschrift ihres eigenen Eintrags
    nennt (Geburt, Taufe, Tod, Begräbnis, Heirat; Primärinformation, das Datum innerhalb eines Jahres vom Datum des
    Eintrags), wenn die Person keine Angabe `RELI` hat. Nie aus dem Eintrag eines Elternteils oder Kindes, aus der
    Pfarrei, aus einem Buch oder aus einer nicht gelesenen Spalte.
- **Nur Methodik:** die Religion wird nicht von den Eltern, der Pfarrei, dem Kirchenbuch oder dem Ritus erschlossen,
  auch nicht aus einem unsicher gelesenen Wort; sie wird so geschrieben, wie der Eintrag sie schreibt.
- **Bedienung:** Terminal: `strom event add P… RELI --value "<wie der Eintrag schreibt>" --date <Datum des Eintrags>
  --cite S…`. App: das Ereignis **Konfession** (Spalte der Tabelle [A6.7.2](A6-views.md#A6.7.2)).
- **Gilt seit:** Forschung 1.37.0

<!-- zdroj: research:89417a7c, 908c7212 (merge a2b9b42c) src/core/religion.ts (ReligionKey, tvary cs/de/la/pl, religionFactFor, sameReligion, religionNamed) · src/commands/people.ts:907-916 event.religion-uncited, religionAgain · src/brief/brief.ts religionLine · assets/method/recording.md:64-66 · CHANGELOG.cs.md 1.37.0 „Náboženství jako údaj“ -->
