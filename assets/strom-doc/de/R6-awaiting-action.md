<a id="R6"></a>
# R6 Wartet auf Bearbeitung

Was die Forschung vom Menschen braucht, wo es gezeigt wird und wie eine Aufgabe nach der Erledigung in die
Warteschlange zurückkehrt. Beschrieben werden die Forschung 1.25.2 und die Strom-App 3.21.2. Änderungen aus einer neueren Version tragen deren Nummer.

<a id="R6.1"></a>
## R6.1 Was wartet, ist eine einzige Liste

Alles, worauf die Forschung vom Menschen wartet, bildet eine einzige geordnete Liste: auf Warten gesetzte Aufgaben,
Fragen der Archive, neue Fassungen freigegebener Erzählungen und Fragen zu Orten. Das Terminal zeigt zusätzlich, was
nur dort erledigt wird. Die Liste wird jedes Mal aus der Forschung berechnet, in sie wird nichts geschrieben.

- **Grenzen:** eine Aufgabe, die nur auf die Erlaubnis eines Archivs wartet und keine Bilder hat, gehört zur Frage
  des Archivs. Eine Forschung, die als Archiv dient, hat in der Liste weder Aufgaben noch Orte.
- **Bedienung:** App: Abschnitt **Wartet auf Bearbeitung** · Terminal: Menü **Was wartet (n)**, Statuszeile
  **Wartet: N** · Seite für das Telefon: **Wartet · N**.
- **Gilt seit:** Forschung 1.3.0. Die Liste nach Orten der Erledigung und in der App seit 1.14.0 (App 3.11.0).
- **Ab Forschung 1.37.0:** Bilder, die der Browser des Agenten speichert ([R9.5](R9-archives.md#R9.5)), sind
  Arbeit des Agenten. Solange die Sitzung des Agenten sie speichert, steht die Aufgabe nicht in der Liste, auch nicht
  in den Zahlen, Etiketten und Hinweisen; die Strom-App zeigt sie als Arbeit („Agent speichert Aufnahmen (k von n)“,
  [S4.1](S4-research-from-the-app.md#S4.1)). Auf den Menschen wartet nur ein Bild, das der Browser zurückgehalten
  hat, und ein Speichern, dessen Sitzung mittendrin endete ([R6.2.1](#R6.2.1)). Früher geschriebene Wartezustände
  zeigen sich so von selbst.

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 src/ui/waiting-deleted-ui.ts, strings.ts deletedAsk · src/commands/sync.ts sync deleted · research:src/core/waiting.ts:1-12, waitingFor :303-460 (filtr :321), actsAsArchive (v1.15.0) · src/cli/menu.ts:234, :379 · CHANGELOG.cs.md 1.14.0 · app:src/ui/research-overview-ui.ts research.waiting · 1.37.0: research:81de7cdb src/core/waiting.ts savedByAgentNow (ne ve waitingFor ani v počtech; zadržený snímek a sezení, které už úkol nedrží, čekají na člověka), src/core/ownsave.ts agentSaveWait · aae8f1aa src/cli/menu-waiting.ts (terminál Co čeká bez snímků, které ukládá agent) · 1c8a4380 (vlastní čekání agenta na snímek je hned člověka) -->
- **Forschung neuer als 1.45.0 (App neuer als 3.40.0):** was früher in der App gelöscht wurde, was die Forschung nur
  vermerkt hat und noch hat, wartet in einem Eintrag **In der App gelöscht, in der Forschung noch vorhanden: N** (im
  Terminal „N Angaben früher in der Strom-App gelöscht, in der Forschung noch vorhanden – zurückziehen oder
  behalten?“):
  - die Liste nennt Personen, Angaben, Kinder, Partner, Namen, Notizen und Erzählungen, jeweils mit dem Tag der
    Sendung und ob ein Eintrag es belegt. Sie ist vollständig; die App zeigt die ersten 50 und **Alle N zeigen**.
    Darunter steht die Zahl weiterer nicht geschriebener Änderungen derselben Sendungen, bei denen sich nicht mehr
    feststellen lässt, was es war;
  - vorab ist nichts ausgewählt. **Ausgewählte widerrufen** zieht die ausgewählten zurück, die übrigen bleiben in der
    Forschung, und die Forschung fragt nicht erneut danach. **Alle behalten** behält alles. Beides nimmt
    **Rückgängig** zurück;
  - was inzwischen zurückgezogen, in der App zurückgeholt oder schon entschieden wurde, steht nicht in der Liste. Ein
    Strom-Archiv hat den Eintrag nicht;
  - Terminal: **Was wartet** → Eintrag, oder `strom sync deleted`, `--take <Schlüssel>`, `--keep`, `--undo`. Es
    entscheidet der Mensch, nie der Agent.
- **Forschung neuer als 1.46.0 (App neuer als 3.41.0):** fehlen in einer gesendeten Datei mehr als 10 Personen und
  zugleich mehr als ein Zehntel der Personen der Forschung, wartet ein Eintrag **In der gesendeten Datei fehlen N von M
  Personen** (im Terminal „In der Datei fehlen N Personen von M“) statt einer Frage je Person:
  - meist ist es eine unvollständige Kopie, keine Löschung. Bis zur Entscheidung wird aus der Forschung nichts
    entfernt;
  - **Alle behalten** behält alle Personen, und die Forschung fragt nicht erneut nach ihnen. **Einzeln durchgehen**
    stellt zu jeder eine Frage. Alle auf einmal zu entfernen ist nicht möglich. **Rückgängig** nimmt die Antwort
    zurück, solange keine dieser Fragen entschieden ist;
  - eine weitere Sendung ersetzt den Eintrag durch ihren eigenen; sind die Personen wieder in der Datei, verschwindet
    er von selbst;
  - bei einem kleineren Verlust und bei einer Sendung aus einer älteren App wird wie bisher je Person gefragt. Auch ein
    Strom-Archiv hat den Eintrag;
  - Terminal: **Was wartet** → Eintrag, oder `strom sync missing`, `--keep`, `--each`, `--undo`. Es entscheidet der
    Mensch, nie der Agent.

<!-- zdroj: research:94e3711c src/core/missing.ts (MISSING_LIMIT 10, zároveň > 1/10), src/core/sync.ts people.missing, src/core/waiting.ts missingAskedItems, src/commands/sync.ts sync missing, src/cli/menu-waiting.ts decideMissing · app:78bdac63 src/ui/waiting-missing-ui.ts, strings.ts missingAsk -->

- **Forschung neuer als 1.47.0:** in den Eintrag **In der App gelöscht, in der Forschung noch vorhanden** kommt
  einmalig auch, was in der App hinzugefügt und wieder zurückgenommen wurde, bevor eine Forschung bis 1.46.0 es eintragen konnte: eine Angabe, eine Person, ein Kind von
  Eltern, ein weiterer Name, eine Notiz. Was eine Quelle belegt, was ein Mensch schon entschieden hat und was unsicher
  ist, wird nicht angeboten. Nach **Behalten** fragt die Forschung nicht noch einmal.

<!-- zdroj: research:b76a3f3a src/core/sync.ts (přidané a zrušené v aplikaci, než to výzkum do 1.46.0 zapsal; jednou) -->

<a id="R6.1.1"></a>
### R6.1.1 Die Zahl und was nur im Terminal ist

- Die Zeile **Wartet: N (davon X nur hier im Terminal, Y warten auf Antwort)** teilt die Zahl wie die App. Die Zahl
  der App ist N ohne die Einträge nur für das Terminal und ohne gesendete Anfragen.
- Nur im Terminal sind Stammbäume, die aus der App gesendet wurden (**Die Strom-App**), Fragen zum Lesen der Scans
  (**Das Lesen der Scans**), Widersprüche (**Widersprüche zu entscheiden**, siehe [R5](R5-conflicts.md)), Hypothesen zu
  entscheiden (ab Forschung 1.28.0; ab 1.31.0 bekommt sie auch die Strom-App, die sie entscheiden kann,
  [R6.3.4](#R6.3.4)) und mildere Bedingungen eines Archivs. In der Übersicht **Was wartet** kommen sie
  zuerst unter
  der Überschrift **Nur hier im Terminal (nicht in der Strom-App)**, danach **Auch in der Strom-App**.
- Die Seite für das Telefon liest nur: ohne die Einträge nur für das Terminal, mit Erzählungen, zuerst 20 Einträge,
  höchstens 200 auf einmal. Sie schreibt **Entscheiden lässt sich am Computer in der Forschungsübersicht.**
- **Gilt seit:** Forschung 1.21.0. Die Seite für das Telefon seit 1.18.0, die gemerkte Zahl im Menü seit 1.22.0.
- **Ab Forschung 1.42.0 (App 3.37.0):** Widersprüche aus Änderungen bekommt auch die Strom-App, die sie entscheiden
  kann (mit der Forschung gekoppelt, [R5.6.4](R5-conflicts.md#R5.6.4)); im Terminal stehen sie dann unter **Auch in
  der Strom-App**. Die Forschung sendet sie nur der Version der App, die sie kennt. Im Strom-Archiv und in einer
  Forschung, die auf ihren Agenten wartet, bekommt eine App, die das kann, auch Widersprüche zwischen Quellen; sie
  werden einzeln entschieden ([R5.6.7](R5-conflicts.md#R5.6.7)).
- **Ab Forschung 1.42.0:** zurückgelegte Dateien eines Buchs ([R9.5.1](R9-archives.md#R9.5.1)) zählen nicht in die
  Zahl **nur hier im Terminal**; die Strom-App bearbeitet sie beim Buch.

<!-- zdroj 1.42.0 (odložené soubory): research:5d187c35 src/core/waiting.ts TERMINAL_ONLY bez aside, waitingFor aside bez terminalOnly (aplikace: /status books.aside) · dirigent:spec/175 K3.1 -->
<!-- zdroj 1.42.0: research:c8e74f30, 11208e18 src/core/live.ts conflictsApp (rozpory v /status.waiting jen aplikaci, kterou zná: stromapp.ts APP_DECIDES_HERE) · src/core/waiting.ts:757 · app:6f4029cf src/research-waiting.ts waitingSection (conflict → decide) -->
<!-- zdroj: research:src/core/waiting.ts:127 TERMINAL_ONLY, :139 waitingSplit, :149 waitingLine · src/cli/menu-waiting.ts:215-232 · src/core/waitkept.ts · src/core/phone-watch.ts WAITING_SHOWN, WAITING_ASKED · assets/lang/cs.json ui.waiting.split*, ui.wait.only.head, ui.phone.page.waiting.where -->

<a id="R6.2"></a>
## R6.2 Eine Aufgabe wartet auf den Menschen

Wenn der Agent ohne den Menschen nicht weiterkommt, setzt er die Aufgabe auf Warten und schreibt unpersönlich, was
gebraucht wird. Die Art des Wartens bestimmt den Abschnitt, die Gruppe und die möglichen Aktionen: **Bilder**,
**Seite prüfen**, **Erlaubnis eines Archivs**, **Brief**, **Familie**, **Web**, **Sonstiges**.

- **Grenzen:** `--kind` nimmt nur `letter`, `family`, `web`, `other`; Bilder und das Prüfen einer Seite haben eigene
  Optionen, die nicht zusammen gehen. Ohne `--kind` wird die Art aus den Worten abgeleitet: eine Frage an den
  Menschen ist **Familie**, sonst entscheidet der erste Satz, danach der ganze Text, wenn er genau eine Art nennt;
  sonst **Sonstiges**. Einen Text, der den Menschen anredet, lehnt die Forschung ab. Ein neues Setzen auf Warten
  löscht das vorige und auch die Markierung des Sendens.
- **Bedienung:** Terminal: `strom task wait T… --on "<was>" --kind <Art> --to "<an wen>" --request notes/<Datei>
  --url <Adresse>`, nachträglich `strom task edit T… --kind --to --request`.
- **Ab Forschung 1.26.0:** `--kind images` bei `--images` und `--kind check` bei `--check` gilt als Wiederholung, nicht als
  Fehler.
- **Gilt seit:** Forschung 1.0.0. Arten, `--to` und `--request` seit 1.14.0.
- **Ab Forschung 1.39.0 (zuerst der Browser des Agenten):** der Agent schreibt kein Warten bei einer Adresse oder
  einem Buch eines Archivs, zu dem sein Browser darf (Erlaubnis **über den Browser**) und bereit ist, solange sein
  Browser dort in dieser Sitzung keine Seite geöffnet hat. Der Befehl wird abgelehnt, nichts wird geschrieben, und der
  Agent hört den Weg über seinen Browser: Aufnahmen speichern oder lesen, den Band und seinen Link finden. Das Warten
  wird geschrieben, wenn der Browser dort war und es nicht ging (eine Prüfung, ob ein Mensch am Computer ist, eine
  Anmeldung, das Archiv hielt ihn an), oder wenn der Browser nicht bereit ist. Brief und Familie betrifft es nicht,
  auch nicht das Warten auf den Browser (`--browser`, [R6.2.3](#R6.2.3)).
- **Ab Forschung 1.49.0:** nicht gespeicherte Bilder, ein nicht verbundener Browser des Agenten und ein Archiv, das nicht
  antwortet, warten nicht sofort auf den Menschen: strom stellt die Aufgabe zurück und versucht sie von selbst erneut. Es
  fragt erst, wenn auch der letzte Versuch misslingt ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:c1e80a1b, b3ee2b79, d45b142a src/core/putoff.ts, src/core/putaside.ts -->
<!-- zdroj: research:src/commands/tasks.ts:975-1050 task wait, :497-520 waitOptions, :392-417 stateChange · src/core/model.ts:540 WAIT_KINDS · src/core/waitkind.ts:150 waitKindOf (ASK_USER, firstClause) · assets/method/waiting.md · 1.39.0: research:165dd211 src/commands/tasks.ts refuseOwnBrowserWait (isAgent; ne letter/family; bookBrowserArchive permitted; browserState ready; currentSession; siteAskedSince, lastTabOn; task.wait-own-browser), src/core/metrics.ts siteAskedSince · CHANGELOG.cs.md 1.39.0 (agent už takové snímky či stránky nenechá na člověku dřív, než tam zkusí svůj prohlížeč) -->

<a id="R6.2.1"></a>
### R6.2.1 Von Hand gespeicherte Bilder

- Die Forschung bereitet einen Ordner in `inbox/` des gemeinsamen Ordners vor. Eine Datei trägt die Nummer des Bildes
  (`9.jpg`, `9a.jpg`).
- Nach dem Speichern der Bilder in die Forschung wird die Aufgabe geweckt, mit einer Notiz, welche Bilder fehlen
  ([R6.7.2](#R6.7.2)).
- **Bedienung:** Terminal: `strom task wait T… --images B…:<von>-<bis>`, danach `strom media add --inbox`; in **Was
  wartet** **Den Ordner öffnen (M/N gespeichert)**. App: **Ordner öffnen** (seit App 3.23.0; vorher **Ordner**).
- **Die Liste im Terminal** (Forschung neuer als 1.46.0): `strom task manual` listet die Aufgaben auf, die auf von Hand
  in einen Ordner gespeicherte Dateien warten: was zu tun ist, Link, Buch, Bildnummern, Ordner, Dateiname und Stand
  (was im Ordner liegt, was fehlt, was die Forschung schon hat). `--short` gibt eine Zeile je Aufgabe: Nummer, Website,
  fehlende Bilder und was zu tun ist. Mit Aufgabennummern (`strom task manual T0001`) kommen warum, wo, Ziel und
  Notizen dazu. Aufgaben mit einer Website, aber ohne Ordner werden nur gezählt. Der Befehl liest nur. Mit `--all`
  kommen die übrigen wartenden Aufgaben dazu, danach geordnet, worauf sie warten (Website ohne Ordner, Brief oder
  E-Mail, Familie, anderes): was herauszufinden ist, Link, Personen und Bücher, was bekannt ist und wie die Antwort
  eingetragen wird. Eine Aufgabe, die nur ein Mensch erledigt, ist gekennzeichnet; gesendete Anfragen, zu prüfende
  Websites und Genehmigungen der Archive werden nur gezählt.
- Archive nur über den Browser, Bilder aus der App und was der Mensch tut: [R9.6](R9-archives.md#R9.6), [R9.9](R9-archives.md#R9.9).
- **Ab App 3.30.0:** der geöffnete Eintrag in der App beginnt mit dem Block **Liefern** (welche Bilder und in welchen
  Ordner) mit den Schritten **Archiv-Website ↗** → **Ordner des Buchs öffnen** oder **Ordner öffnen** → **Bilder
  hinzufügen** ([S4.4.7](S4-research-from-the-app.md#S4.4.7)).
- **Ab Forschung 1.35.0:** ein anders erfasstes Warten auf Bilder (Bilder nur in Worten, mehrere Bücher, ein Buch, das
  die Forschung nicht hat) schreibt `strom task wait` nicht, und `strom task audit` findet solche Aufgaben und
  korrigiert sie ([R6.9](#R6.9)).
- **Ab Forschung 1.37.0:** eine Datei, aus der sich die Bildnummer nicht erkennen lässt (`000.jpg`), hält die
  übrigen Bilder nicht auf: sie bleibt liegen und wird einmal gemeldet. Anders benannte Dateien (nach Einträgen,
  `001-004.jpg`) werden in der Reihenfolge des Ordners übernommen, wenn 20 Minuten lang nichts mehr gespeichert
  wird; eine Aufgabe, für die nur ein Teil der Bilder kam, kehrt nach derselben Zeit mit dem zurück, was kam und was
  fehlt ([R9.6](R9-archives.md#R9.6)).
- **Ab Forschung 1.37.0:** das Warten auf Bilder, die der Browser des Agenten speichert, sagt dem Menschen nur zwei
  Dinge: ein vom Browser zurückgehaltenes Bild („im Browser das Herunterladen mehrerer Dateien von … erlauben …“)
  und ein durch das Ende der Sitzung angehaltenes Speichern („Speichern über den Browser des Agenten bei Aufnahme 12
  des Buches B0003 … angehalten: die Sitzung des Agenten ist beendet – die nächste Sitzung setzt es fort; oder die
  Aufnahmen 12-15 von Hand von … in den Ordner der Aufgabe speichern“). Das gilt auch für Wartezustände, die eine
  ältere Forschung geschrieben hat.
  Ist das Hindernis weg, gibt der Mensch die Aufgabe an den Agenten zurück ([R6.7.3](#R6.7.3)).
- **Ab Forschung 1.39.0:** ein durch das Ende der Sitzung angehaltenes Speichern kehrt zu Beginn der nächsten Sitzung
  des Agenten von selbst zu ihm zurück ([R6.7.3](#R6.7.3)); in **Was wartet** bleibt es erst, wenn die Aufgabe in
  24 Stunden schon 3× zurückgegeben wurde. Eine Aufnahme, aus deren Speichern nichts wurde, speichert der Agent neu;
  auf die Erlaubnis zum Herunterladen wird nicht gewartet ([R9.5](R9-archives.md#R9.5)).
- **Ab Forschung 1.40.0:** würde der Agent die Bilder aus einem Archiv nur über den Browser nach einem einzigen
  Schritt selbst speichern (die Erweiterung Claude in Chrome, die Erlaubnis „über den Browser“ oder Claude Code
  anstelle eines Agenten, dessen Browser strom nicht überwacht), nennen diesen Schritt **Was wartet**, `strom status`
  und `strom doctor` ([R9.4.3](R9-archives.md#R9.4.3)). Bei Codex nur, dass die Bilder von Hand gespeichert werden.
- **Gilt seit:** Forschung 1.0.0. Wecken nach dem Speichern seit 1.15.0.
- **Ab Forschung 1.49.0:** auch ein vom Browser zurückgehaltenes Bild wartet nicht sofort auf den Menschen. Die Aufgabe wird
  zurückgestellt und erneut versucht; in **Was wartet** kommt sie erst nach dem letzten Versuch, mit der Wahl, Downloads zu
  erlauben oder die Bilder von Hand zu speichern ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:43ad920c, c1e80a1b src/core/saveagain.ts -->
<!-- zdroj: research:src/core/manualtasks.ts manualTask, manualTasks (noFolder) · strom help task manual -->
<!-- zdroj: research:fd3172b6 src/core/browserfix.ts browserFix, browserFixWords · src/commands/tasks.ts fixOf · src/cli/menu-waiting.ts browserFixHere · dirigent:spec/156 -->
<!-- zdroj: research:62e335eb, 6fee0f71 src/core/inboxwait.ts (000.jpg jednou, pořadí složky po 20 min, částečný příchod) · 81de7cdb src/core/waiting.ts waitOnNow, ownSaveSaid (browser.wait.held, browser.wait.stopped) · 1.39.0: research:9cdc7b7e src/core/retry.ts resumeStoppedSaves (retryLimit), src/commands/session.ts resumeStopped · 48d079a1, 476f065d src/commands/media.ts heldSaves (savedNothing), src/core/waiting.ts ownWaitNow · src/commands/tasks.ts:1000-1025 (--images, inbox) · src/commands/media.ts:135-170 wakeWaiting · assets/method/waiting.md · app:src/research-waiting.ts:251 waitingActions (folder) · src/ui/research-overview-ui.ts:1023, src/ui/waiting-task-ui.ts:231 · src/strings.ts waitingTask.openFolder -->

<a id="R6.2.2"></a>
### R6.2.2 Seite prüfen

Die Aufgabe wartet, bis sich der Mensch eine Seite ansieht, die der Agent selbst nicht öffnet. Die Antwort ist **Es
geht – das Buch und seine Bilder sind zu sehen**, **Nur dort anzusehen** oder **Es geht nicht**, mit einer
freiwilligen Notiz.

- **Grenzen:** `--check` verlangt eine in dieser Sitzung oder bei der Aufgabe erfasste Suche, die dieselbe Seite
  nennt. Antworten darf nur der Mensch ([R6.6](#R6.6)). Der Eintrag gehört zu den **Entscheidungen**, nicht zu
  **Web**.
- **Bedienung:** Terminal: `strom task wait T… --check <Adresse> --on "<was>"`; in **Was wartet** **Was ist dort?**,
  `strom task wake T… --check=works|view|no`.
- **Gilt seit:** Forschung 1.14.0
- **Ab Forschung 1.42.0 (App 3.37.0):** die Antwort lässt sich auch in der mit der Forschung gekoppelten Strom-App
  geben ([R5.6.2](R5-conflicts.md#R5.6.2)), am Computer und auf einem Gerät im Heimnetz
  ([S5.12](S5-phone.md#S5.12)), ohne Terminal:
  - im Eintrag **Was ist dort?** die drei Wahlmöglichkeiten der Forschung, das Feld **Notiz für die Forschung
    (optional)** und **Antwort senden**; eine nicht gekoppelte App hat **Koppeln und senden** und koppelt zuerst mit
    dem Code aus dem Fenster **Strom**. Der Link zur zu prüfenden Seite bleibt;
  - die Forschung schreibt die Antwort als `strom task wake T… --check=… --answer "…"` im Terminal des Menschen: die
    Antwort steht bei der Aufgabe mit dem Vermerk, dass sie aus der Strom-App kam (von einem Gerät auch mit seinem
    Namen), und die Aufgabe kehrt in die Warteschlange zurück („Prüfung gespeichert, die Aufgabe ist wieder in der
    Warteschlange.“);
  - ein Eintrag, der sich inzwischen anderswo geändert hat, wird nicht geschrieben: „T… wurde inzwischen anderswo
    geändert. Nichts wurde geschrieben.“ Eine Aufgabe, die nicht mehr wartet: „T… wartet jetzt auf keine Antwort.
    Nichts wurde geschrieben.“;
  - **Prüft der Code:** die Antwort geht nur über die Kopplung. Eine Anfrage an die Brücke nur mit ihrer Adresse (die
    auch der Agent haben kann) lehnt die Forschung ab: „T… wird im Terminal über den eigenen Link beantwortet oder in
    der auf diesem Computer gekoppelten Strom-App. Nichts wurde geschrieben.“;
  - mit einer älteren Forschung hat der Eintrag weiterhin den Link ins Terminal.

<!-- zdroj 1.42.0: research:5d187c35 src/core/checkapp.ts checkAsk (check works|view|no, text ≤ ANSWER_MAX, expect; 404 waiting.none, 409 waiting.changed, 409 waiting.no-check → argv task wake --check --answer --expect), src/core/live-here.ts device/check/<T>, src/core/device-gateway.ts (akce check, device.actions waiting.check), src/core/live.ts POST /waiting/T {do:check} → 403 check.link, features waiting.check · assets/lang/cs.json ui.check.refused.* · app:5d40004f src/ui/waiting-answer-form.ts (check: checkPick, checkNoteLabel, answerSend), src/ui/waiting-task-ui.ts waitingAnswerTexts (pairSend bez spárování), src/research-link.ts waiting-check (DEVICE_ALLOWS waiting.check) · strings.ts live.waitingTask.check*, conflict.pairSend · dirigent:spec/175 K1.1–K1.4 -->

<!-- zdroj: research:src/commands/tasks.ts:439-470 checkUrl (task.check-search) · src/core/model.ts:510 CHECK_ANSWERS · src/core/waiting.ts:51-65 SECTION · src/cli/menu-waiting.ts:637 checkSite -->

<a id="R6.2.3"></a>
### R6.2.3 Warten auf den Browser des Agenten

Eine Aufgabe braucht den Browser des Agenten für ein Archiv nur über den Browser eines Menschen
([R9.5](R9-archives.md#R9.5)), aber kein Browser ist verbunden, oder es sind mehrere verbunden und keiner ist auf
diesem Computer. Die Aufgabe wartet dann auf den Browser, nicht auf von Hand gespeicherte Bilder.

- **Prüft der Code:**
  - `strom task wait T… --browser none` (keiner verbunden): den Text des Wartens schreibt strom selbst, „der Browser
    des Agenten – gerade keiner verbunden; die Aufgabe kommt von selbst zurück, sobald er in dieser Forschung eine
    Seite öffnet“. Die Aufgabe kehrt von selbst in die Warteschlange zurück nach der ersten Seite, die der Browser des
    Agenten (Claude in Chrome) in dieser Forschung öffnet, in jeder Sitzung; oder der Mensch gibt sie aus Was wartet
    zurück (**An den Agenten zurückgeben**, [R6.7.3](#R6.7.3)). Vom Menschen wird nichts gebraucht;
  - `strom task wait T… --browser "A|B"` (mehrere verbunden, keiner auf diesem Computer): die Aufgabe wartet auf die
    Antwort des Menschen, „Welchen Browser soll der Agent verwenden: A / B? (keiner davon ist auf diesem Computer; die
    Antwort bleibt für diesen Computer gespeichert)“. Die Namen sind die aus der Liste der verbundenen Browser,
    mindestens zwei, jeder höchstens 200 Zeichen;
  - die Antwort muss einen der angebotenen Browser nennen: denselben Namen ohne Rücksicht auf Groß- und
    Kleinschreibung und diakritische Zeichen oder einen eindeutigen Teil des Namens. Sonst wird sie abgelehnt und
    nichts geschrieben. Die Wahl wird als Einstellung dieses Computers `browser.name` gespeichert und bringt auch die
    anderen Aufgaben der Forschung, die auf die Wahl warteten, in die Warteschlange zurück. Der Brief des Agenten
    wählt dann diesen Browser, wenn er verbunden ist;
  - `--browser` geht nicht zusammen mit `--images` oder `--check` und braucht kein `--on`. Die Art des Wartens ist
    **Sonstiges**. Ein neues Warten der Aufgabe löscht das Warten auf den Browser.
- **Nur Methodik:** einen Browser eines anderen Computers wählt der Agent nie selbst; dort kann jemand arbeiten. In
  einer automatischen Sitzung: mehrere verbunden, er wählt `browser.name`, sonst den Browser auf diesem Computer, sonst
  einen lokalen; keiner davon, er wartet mit `--browser "A|B"`; keiner verbunden, er wartet mit `--browser none`;
  dann endet die Sitzung. Im Chat fragt der Agent den Menschen.
- **Bedienung:** Terminal: `strom task wait T… --browser none|"<Name>|<Name>"`, die Antwort in **Was wartet** oder
  `strom task wake T… --answer "<Name>"`; `strom config set browser.name "<Name>"` und `strom config unset
  browser.name` (der Agent fragt erneut), beides nur der Mensch. App: die Antwort beim Eintrag in Wartet auf
  Bearbeitung.
- **Gilt seit:** Forschung 1.39.0
- **Ab Forschung 1.49.0:** eine Aufgabe mit `--browser none` wird zurückgestellt, und strom versucht sie von selbst erneut,
  auch wenn der Browser inzwischen keine Seite geöffnet hat. Sobald er in dieser Forschung eine öffnet, kehren alle solchen
  Aufgaben sofort zurück. Nach dem letzten Versuch kommt in **Was wartet** eine einzige Frage für die ganze Forschung: den
  Browser des Agenten verbinden ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:b3ee2b79, d45b142a src/core/putaside.ts · cs.json browser.none.later -->
<!-- zdroj: research:e8050986 src/commands/tasks.ts task wait --browser (awaitsBrowser, none|"A|B", ≥ 2 názvy, ≤ 200 znaků, ne s --images/--check, wait.kind other, browserWaitSaid), task wake --answer (chosenBrowser, task.browser-name, saveUserConfig browserName, ostatní waitsForBrowser(true) zpět), stateChange (awaitsBrowser smazáno) · src/core/browserwait.ts waitsForBrowser, chosenBrowser (foldText, jednoznačná část), wakeBrowserWaits · src/core/chromehook.ts answerChromeEvent (post, ne app ani codex → wakeBrowserWaits) · src/core/retry.ts retryOf (awaitsBrowser bez názvů → retry.browser; s názvy ne) · src/core/config.ts browser.name (kind text) · src/commands/setup.ts requireHuman browser.name · src/brief/brief.ts browserRules (chosen, --browser) · assets/lang/cs.json browser.none, browser.which, retry.browser · test/cli/browser-wait.test.ts -->

<a id="R6.3"></a>
## R6.3 Entscheidungen

Der Abschnitt **Entscheidungen** sammelt Fragen, die den Agenten aufhalten: Erlaubnis eines Archivs, zu bestätigende
Downloader, mildere Bedingungen, Seite prüfen, Erzählung, Ort (siehe [R4](R4-places.md)), Widerspruch (siehe [R5](R5-conflicts.md)), Hypothese (siehe
[R6.3.4](#R6.3.4)), Stammbäume aus der App, das Lesen der Scans und ein vorgeschlagener Wortlaut einer Abschrift (Gruppe **Abschriften
zu entscheiden**, siehe [R3.4.1](R3-verification-and-citation.md#R3.4.1)). Entscheidungen stehen in der Liste zuerst.

- **Bedienung:** Terminal: **Was wartet** → Eintrag; `strom allow archive --way`, `strom place answer`,
  `strom conflict resolve`, `strom media calibrate --answer`.
- **Gilt seit:** Forschung 1.14.0. Widersprüche seit 1.20.0, Orte seit 1.25.0, Hypothesen seit 1.28.0, Abschriften seit 1.29.0.

<!-- zdroj: research:src/core/waiting.ts:51-65 SECTION, :75 DECIDE_RANK · src/cli/menu-waiting.ts:486 decideConflictHere, :518 decidePlace, :712 decideTune · CHANGELOG.cs.md 1.20.0, 1.25.0 · 1.29.0: src/core/waiting.ts:375-390 (kind transcript, section decide, wait.group.transcripts) -->

<a id="R6.3.1"></a>
### R6.3.1 Erlaubnis eines Archivs

- Nach einem Archiv, über das niemand entschieden hat, fragt strom nicht im Voraus: es geht auf dem Standardweg
  ([R9.2](R9-archives.md#R9.2)). Eine Frage entsteht erst, wenn es nur mit Hilfe des Menschen weitergeht: einen
  Browser verbinden, sich anmelden, die Kontrolle der Website bestehen oder im Browser das Herunterladen mehrerer
  Dateien erlauben.
- Es ist eine Frage für das ganze Archiv. Die Aufgaben darunter warten ohne eigenen Eintrag und kehren nach der
  Antwort von selbst zurück; nach dem Verbinden des Browsers beim nächsten Beginn der Arbeit. Antworten: die Hilfe ist
  erledigt und es geht weiter, nur von Hand, oder so lassen.
- Zu genehmigende Downloader stehen in der Gruppe **Downloader**.
- Die Entscheidung weckt die Aufgaben, die auf dieses Archiv warten, in allen Forschungen auf dem Computer. Bei der
  Wahl **Nur von Hand – die Bilder werden in einen vorbereiteten Ordner gespeichert** warten die Aufgaben weiter auf
  von Hand gespeicherte Bilder. Eine Aufgabe **Seite prüfen** wird nie geweckt.
- **Bedienung:** Terminal: Was wartet, `strom allow archive <Website> --done` (die Hilfe ist erledigt) oder `--way`,
  Menü der Archive. App: Link ins Terminal.
- **Gilt seit:** Forschung 1.14.0; ohne Frage im Voraus und eine Frage je Archiv in einer Forschung neuer als 1.46.0.
  Bis Forschung 1.46.0, und mit der Einstellung `archive.way ask` weiterhin, wartet eine Aufgabe auf die Entscheidung,
  sobald das Herunterladen auf ein solches Archiv stößt
- **Ab Forschung 1.49.0:** die Frage steht unter der Website, auf der das Buch ist, nicht unter dem Archiv des Buchs.
  Eine Website, die die Bücher nur verzeichnet und keine Bilder hat, wird nicht geöffnet: **Was wartet** bietet
  stattdessen **Die Adressen der Bücher bei ihrem Archiv suchen lassen (Aufgabe für den Agenten)** an. Erlaubt wird
  damit nichts. Terminal: `strom recordset catalog <Website>` (eine Aufgabe, höchstens 20 Bücher)
- **Ab Forschung 1.49.0:** fehlt dem Agenten die Browser-Erweiterung, erscheint die Frage erst nach der Zeit, in der strom
  seine Versuche aufbraucht (ohne andere Einstellung nach mehr als einem Tag). Bei einem Agenten, dessen Browser strom nicht
  überwacht, erscheint sie sofort. Anmeldung, die Prüfung, ob ein Mensch am Computer ist, und die Zustimmung des Archivs
  werden nicht aufgeschoben ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:src/core/archivewait.ts quietUntil (trouble browser, saveAgainMinutes; agent-without-browser hned) -->
<!-- zdroj 1.49.0: research:789b49d0 src/core/catalogs.ts ADDRESS_BOOKS 20 · assets/lang/cs.json ui.archive.floor.catalog.* · strom help recordset catalog -->
<!-- zdroj (novější než 1.46.0): research:c48ac36d src/core/terms.ts autoWay, src/core/archivetrouble.ts, browsernext.ts · cs.json ui.archive.trouble.* · dirigent:spec/205 -->
<!-- zdroj: research:src/core/archivewait.ts:188-215 wakeForArchive (way "manual", check :205), waitingForDecision · src/core/waiting.ts:303-340 · assets/lang/cs.json wait.group.takeover -->

<a id="R6.3.2"></a>
### R6.3.2 Erzählung zur Freigabe

- In der Liste steht nur eine neue Fassung einer schon freigegebenen Erzählung, in der Gruppe **Geschichten**. Wahl:
  **die neue Fassung, anstelle der alten** oder **die alte behalten (die neue Fassung entfällt)**.
- **Bedienung:** App: **Neue Fassung der Erzählung**, **Vergleichen**, Entscheidung über einen Link ins Terminal.
  Terminal: **Welche Erzählung soll das Familienbuch haben?**, `strom story approve|discard`.
- **Gilt seit:** Forschung 1.14.0
- **Ab Forschung 1.26.0:** es entscheidet nur der Mensch; dem Agenten lehnt die Forschung `strom story
  approve|discard` ab ([R6.6](#R6.6)).
- **Ab Forschung 1.38.0:** genauso auch eine neue Fassung der Erzählung über das Haus: „Eine neue Fassung der
  Erzählung über das Haus <Haus> – die freigegebene bleibt bis zur Entscheidung“, in der App 3.33.0 „Die Erzählung über
  Haus <Nummer> wartet auf Freigabe“ mit einem Link auf die Hausseite ([S10.14](S10-houses.md#S10.14)). Der erste
  Entwurf der Erzählung über das Haus steht nicht in der Liste; er wird auf der Hausseite freigegeben.

<!-- zdroj: research:src/core/stories.ts:169 storiesToApprove · src/core/waiting.ts:369-390 · src/cli/menu-waiting.ts:686 decideStory · src/commands/story.ts:102-134 · app:src/ui/story-compare-ui.ts · 1.38.0: research:100aee43 src/core/waiting.ts (story s house, skupina stories, jen nová verze; APP_SHOWS_HOUSE_STORY), assets/lang/cs.json ui.waiting.story.house · app:3473602e strings.ts houses.storyWaiting -->

<a id="R6.3.3"></a>
### R6.3.3 Zweige außerhalb der Linien

- Ein wachsender Zweig außerhalb der Linien bekommt eine Frage in der Gruppe **Zweige außerhalb der Linien**
  ([R2.3.2](R2-lines-and-queue.md#R2.3.2)): **Einer Linie hinzufügen**, **Eine Linie anlegen**, **So lassen**,
  **Nicht erforschen**.
- **Grenzen:** es antwortet nur der Mensch ([R6.6](#R6.6)).
- **Bedienung:** Terminal: **Was wartet** → Eintrag, `strom offline answer`.
- **Gilt seit:** Forschung 1.26.0

<!-- zdroj: research:HEAD src/core/waiting.ts:428-451 (group branches) · src/cli/menu-waiting.ts decideBranch · assets/lang/cs.json:2359 wait.group.branches -->

<a id="R6.3.4"></a>
### R6.3.4 Hypothesen zu entscheiden

- Eine Hypothese, deren Entscheidung der Agent vorgeschlagen hat ([R10.3.1](R10-people-and-hypotheses.md#R10.3.1)),
  wartet in der Gruppe **Hypothesen zu entscheiden**: die Frage, die Versionen und der Vorschlag („Vorschlag:
  Variante B – …“). Wahl: **Wie vorgeschlagen entscheiden**, **Anders entscheiden** (eine andere Version oder keine,
  mit Grund), **So lassen (Vorschlag nicht übernommen)**.
- Nach den Vorschlägen warten offene Hypothesen ohne Vorschlag. Wahl: **Entscheiden** (eine Version oder keine, mit
  dem Text der Entscheidung), **Offen lassen**. Eine offen gelassene Hypothese erscheint in Was wartet wieder, sobald
  der Agent vorschlägt, wie sie zu entscheiden ist.
- Eine entschiedene oder verworfene Hypothese, aus dem Menü geöffnet, bietet **Entscheidung ändern**: der neue Text der
  Entscheidung ist nötig und zugleich der Grund der Änderung. Hat der Agent sie entschieden, steht bei ihr **Vom
  Agenten entschieden (Tag).**
- **Grenzen:** das gilt, wenn der Mensch die Hypothesen entscheidet (gespeicherte Wahl **Der Mensch entscheidet**;
  ohne gespeicherte Wahl entscheidet die KI, [R10.3.2](R10-people-and-hypotheses.md#R10.3.2)); es entscheidet nur der
  Mensch ([R6.6](#R6.6)). Warten 10 oder mehr offene Hypothesen, bietet die App in **Was die Forschung weiß** das
  Umstellen auf **Die KI entscheidet** an (bestätigt in der App, bei einer älteren Forschung im Terminal). Bei **Die
  KI entscheidet** entscheidet der Agent selbst, was ein zitierter Eintrag belegt, und es warten nur seine Vorschläge
  (Entscheidungen, die er nicht selbst treffen darf). Die Strom-App, die Hypothesen entscheiden kann, zeigt die Gruppe
  auch ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)); eine ältere App bekommt sie nicht ([R6.1.1](#R6.1.1)). Im
  Strom-Archiv gibt es die Gruppe nicht.
- **Bedienung:** Terminal: **Was wartet** → Eintrag, `strom hypothesis decide H… --proposed | --keep-open`. Dieselbe
  Wahl gibt es in der Durchsicht einer Person: **Die Forschung erweitern** → **Eine Person durchsehen** → **Hypothesen
  zur Person (n)**.
- **App neuer als 3.42.0 mit Forschung neuer als 1.47.0:** **Vom Agenten entschieden** zeigt die wirkliche Anzahl und
  alle Entscheidungen, je 20 bis zur ältesten; auch die älteste lässt sich zurücknehmen.
  - die Suche geht durch alle: Wortlaut (auch den früheren), Begründung, Namen von Personen, Nummer der Aufgabe und der
    Person;
  - **Was der Agent getan hat** grenzt die Liste ein: **Behalten**, **Wortlaut geändert**, **Aufgegeben**,
    **Zusammengeführt**, **Wiederhergestellt**;
  - läuft die Forschung nicht, erscheinen die älteren Entscheidungen, sobald sie läuft.
- **Gilt seit:** Forschung 1.28.0
- **Ab Forschung 1.29.0:** auch offene Hypothesen ohne Vorschlag (**Entscheiden**, **Offen lassen**), **Entscheidung
  ändern** und die Wahl **Wer die Hypothesen entscheidet**.
- **Ab Forschung 1.42.0 (App 3.37.0):** eine gekoppelte App entscheidet eine Hypothese ohne Terminal, mit einer
  freiwilligen Begründung, auch mehrere auf einmal ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3),
  [R5.6.4](R5-conflicts.md#R5.6.4)).

<!-- zdroj: research:src/core/waiting.ts (kind hypothesis, section decide, DECIDE_RANK 0, open: priority -1 a hypothesesOpen jen při person, leftOpen, TERMINAL_ONLY hypotheses, actsAsArchive) · src/cli/menu-waiting.ts decideHypothesis (proposed / open / decided) · src/cli/menu-research.ts:532 · assets/lang/cs.json wait.group.hypotheses, ui.wait.hypothesis.proposed/accept/other/keep/decide/keepOpen/change/byAgent · CHANGELOG.cs.md 1.29.0 · src/cli/wizard.ts 5c (doporučení) · app:src/ui/person-research-ui.ts HYPOTHESES_OFFER_MIN -->

<!-- zdroj: app:9bb579fc, 77536d53, b5a331ed src/strings.ts reconsider.decided (filter, po 20, hledání) · research:da917b8b, 271617c8 -->

<a id="R6.3.5"></a>
### R6.3.5 Stammt das aus einem Stammbaum?

- Eine Sendung aus der Strom-App, die viele Personen als Änderungen eines Menschen hinzugefügt hat, wartet in der
  Gruppe **Die Strom-App** mit der Frage, ob sie aus einem Stammbaum stammt (Import, Zusammenführung). Wahl: **Ja, aus
  einem Stammbaum** (die Angaben wechseln von ✓ zu ○○, die Werte bleiben), **Nein, von Hand eingetragen** (nichts
  ändert sich, die Frage kommt nicht wieder). Wann sie gestellt wird und was sich genau ändert, steht in
  [S6.10.1](S6-tree-from-another-program.md#S6.10.1).
- **Grenzen:** es antwortet nur der Mensch ([R6.6](#R6.6)); es fragt auch eine Forschung, die als Archiv dient.
- **Bedienung:** App: **Wartet auf Bearbeitung**; Terminal: **Was wartet** → Eintrag, `strom sync as-import I… --apply |
  --own`.
- **Gilt seit:** Forschung 1.38.0

<!-- zdroj: research:dec54543 src/core/waiting.ts (kind import, group app, section decide), src/cli/menu-waiting.ts (sync as-import --apply|--own) · assets/lang/cs.json ui.waiting.import, ui.wait.kind.import · app:strings.ts live.importAsk -->

<a id="R6.3.6"></a>
### R6.3.6 Aufgaben zur Überprüfung

Aufgaben, die eine Änderung im Stammbaum zur Überprüfung markiert hat ([R2.2.5](R2-lines-and-queue.md#R2.2.5)), warten
in der Gruppe **Aufgaben zur Überprüfung** (im Terminal **Aufgaben zur erneuten Prüfung**). Das Terminal zeigt sie als
einen Eintrag mit der Anzahl und dem Befehl („3 Aufgaben nach einer Änderung im Stammbaum neu zu bewerten: strom task
list --review“), die App Strom Aufgabe für Aufgabe.

- **In der App:** **Wartet auf Bearbeitung** → **Aufgaben zur Überprüfung** („5 Aufgaben · 3 mit Vorschlag des
  Agenten“). Bei jeder Aufgabe ihr Wortlaut, wann sie angelegt wurde, was sich seitdem geändert hat (**Seit dem
  Anlegen:** „Hypothese H… entschieden: …“, „Widerspruch X… gelöst“, „Personen zusammengeführt: …“, „Person
  abgetrennt: …“, „Gleiche Aufgabe: T…“, „Angabe belegt: …“, „Buch durchsucht, ohne Fund: …“) und der Vorschlag des
  Agenten mit Begründung (behalten, aufgeben, Wortlaut ändern mit **Neuer Wortlaut:**, mit T… zusammenführen,
  wiederherstellen).
  - **Wahlmöglichkeiten:** zuerst der Vorschlag des Agenten, dann die übrigen: **Behalten**, **Aufgeben**, **Wortlaut
    ändern**, **Mit T… zusammenführen**; bei einer aufgegebenen Aufgabe **Wiederherstellen** und **Aufgegeben
    lassen**. Aufgabe ohne Vorschlag: „Ohne Vorschlag – mit Agent überprüfen oder gleich entscheiden.“;
  - **mehrere auf einmal:** die ausgewählten Aufgaben (**Was mit der Auswahl**) und **Alle nach Vorschlag** mit der
    Bestätigung „Vorschläge für 5 Aufgaben ausführen? … · 1 übersprungen.“ Die Aufgabe eines Menschen und eine
    Aufgabe ohne Vorschlag werden übersprungen. Auswählen geht nur in einer Gruppe (Widersprüche, Hypothesen oder
    Aufgaben zur Überprüfung);
  - die **Aufgabe eines Menschen** hat das Etikett „Aufgabe eines Menschen – bleibt in der Warteschlange“; ihr
    Aufgeben fragt: „Aufgabe eines Menschen T… aufgeben? Auch aus der Warteschlange verschwindet sie.“;
  - jede Entscheidung lässt sich zurücknehmen (**Rückgängig**); haben sich die Aufgaben inzwischen geändert:
    „Rückgängig geht nicht mehr: die Aufgaben haben sich inzwischen geändert.“ Über eine Aufgabe, an der der Agent
    gerade arbeitet, wird entschieden, wenn er fertig ist.
- **Mit Agent überprüfen** mit einer Schätzung („etwa 3–7 Min.“) legt einen Lauf des Agenten an. Läuft im Terminal
  der Forschung nichts, startet es ihn gleich dort („Die Überprüfung startet im Terminal der Forschung…“); sonst
  wartet der Lauf („Die Überprüfung wartet auf den Start…“), und **Jetzt starten** startet ihn im Terminal der
  Forschung. Während des Laufs „Wird überprüft: 2 von 5“ (bei der Aufgabe „Der Agent überprüft sie gerade…“) und
  **Anhalten**; eine Überprüfung, die die Forschung selbst gestartet hat, „Die Forschung überprüft selbst vor der
  nächsten Arbeit: 2 von 5“. Am Ende „Vorschläge zu 5 Aufgaben sind fertig.“ Forschung ohne Agenten: „diese
  Forschung hat gerade keinen Agenten“.
- **Entscheidet der Agent** (App neuer als 3.41.0 mit Forschung neuer als 1.46.0; wer entscheidet und was immer beim
  Menschen bleibt: [R2.2.5](R2-lines-and-queue.md#R2.2.5)):
  - als wartend zählen, auch am Telefon, nur Aufgaben, die auf einen Menschen warten; bei den anderen steht „über
    2 entscheidet der Agent“ und „Der Agent entscheidet beim nächsten Lauf; eine Entscheidung ist auch gleich möglich.“;
  - ein Vorschlag, bei dem der Agent sich nicht sicher ist, hat „Der Agent ist sich nicht sicher:“ und den Grund;
  - **Vom Agenten entschieden** ist eine eingeklappte Liste gleich nach der Gruppe, die neuesten zuerst, höchstens
    100 Aufgaben. Nichts darin wartet. Bei jeder Aufgabe steht, was aus ihr wurde (**behalten**, **Wortlaut geändert**,
    **aufgegeben**, **mit T… zusammengeführt**, **wiederhergestellt**), der Grund des Agenten und der Tag; bei geändertem
    Wortlaut auch die Änderung der Wörter;
  - **Rückgängig** bringt die Aufgabe zurück unter **Aufgaben zur Überprüfung**, mit dem Vorschlag des Agenten und dem
    Etikett „Entscheidung des Agenten zurückgenommen – ein Mensch entscheidet“. Hat sich die Aufgabe seitdem geändert:
    „Rückgängig ist nicht mehr möglich: Die Aufgabe hat sich seitdem geändert.“
- **Anderswo in der App:**
  - die **Warteschlange** sagt „Außerhalb der Warteschlange zur Überprüfung: 5“ mit **Zeigen ›**; die Aufgabe eines
    Menschen, die in der Warteschlange bleibt, hat das Etikett **zur Überprüfung**;
  - **Tabelle:** die Blase einer Person listet ihre Aufgaben zur Überprüfung mit dem Etikett **zur Überprüfung** und
    **Überprüfen ›** auf;
  - Karte einer entschiedenen Hypothese: „Die Entscheidung hat 3 Aufgaben zur Überprüfung markiert ›“ öffnet die
    Gruppe;
  - **Telefon und andere Geräte:** die Gruppe **Zur Überprüfung** in **Wartet** mit **Alle nach Vorschlag** und den
    Wahlmöglichkeiten bei den Aufgaben; der Lauf des Agenten nur am Computer („Mit Agent überprüfen geht am Computer
    mit der Forschung.“).
- **Grenzen:** mit Forschung bis 1.46.0 entscheidet nur der Mensch, und der Agent schlägt nur vor. Eine App älter als 3.39.0 bekommt nur den
  Eintrag mit dem Befehl fürs Terminal. Eine Forschung älter als 1.44.0 markiert keine Aufgaben, und die Gruppe gibt
  es nicht. Im Strom-Archiv gibt es die Gruppe nicht.
- **Bedienung:** App: **Wartet auf Bearbeitung** → **Aufgaben zur Überprüfung**; Terminal: **Was wartet**,
  `strom task review` ([R2.2.5](R2-lines-and-queue.md#R2.2.5)).
- **Gilt seit:** Forschung 1.44.0 mit App 3.39.0; **Vom Agenten entschieden** Forschung neuer als 1.46.0 mit App neuer
  als 3.41.0

<!-- zdroj (rozhodl agent): app:b2a8e554 src/ui/review-waiting-ui.ts (reviewTodoCount, reviewDecidedOf, reviewDecidedRow, reviewDecidedUndo), strings.ts research.reconsider.sumAgent, byAgentNext, unsure, returned, decided.* · research:6a3a7d2f src/core/taskreview.ts DECIDED_MAX 100, forPerson · dirigent:spec/194 K6.6 -->
<!-- zdroj: research:14b7bc31 src/core/waiting.ts (W-review, wait.group.review, section decide; ne v archivu; APP_READS_REVIEW) · assets/lang/cs.json review.waiting · app:af618ee2, 3399dcde, a7bedeb3, 7231e600, 3a4d8971, fc5d2c76, 1dfba24f src/ui/review-waiting-ui.ts (volby podle návrhu :1070–1088, Vše podle návrhu, askHuman), src/ui/table-view/table-research-bubble.ts (reconsider), src/ui/person-research-ui.ts cardLine, src/ui/phone-research-ui.ts, src/ui/phone-review.ts · strings.ts research.reconsider.*, decideOneGroup · CHANGELOG.cs.md 3.39.0 „Odpověď na úkol a úkoly k přehodnocení v aplikaci“ -->

<a id="R6.4"></a>
## R6.4 Gruppen und Reihenfolge

Jeder Eintrag gehört zu einer Gruppe nach dem Ort, an dem er erledigt wird: Archiv, Amt, Familie, Web oder
Sonstiges. Die Einträge einer Gruppe stehen beisammen an der Stelle ihres ersten Eintrags, damit sie sich mit einer
Nachricht erledigen lassen.

- **Grenzen:** die Reihenfolge bestimmen diese Schlüssel, jeder weitere nur bei Gleichheit der vorigen:
  1. **Zu erledigen** vor **Wartet auf Antwort**; gesendete vom am längsten gesendeten an;
  2. Abschnitt: Entscheidungen → Bilder und Web → Archive und Ämter, Familie → Sonstiges;
  3. in den Entscheidungen: Stammbäume aus der App und Widersprüche → Erlaubnis eines Archivs → Downloader → mildere
     Bedingungen → Seite prüfen → Erzählungen und Orte (und Zweige) → das Lesen der Scans;
  4. Priorität der Aufgabe, höhere zuerst;
  5. Alter, ältere zuerst.
- Gruppe einer Aufgabe: Empfänger `--to` (Amt oder Archiv der Forschung) → **Familie** → Amt aus dem Brief → Archiv
  oder Server aus der Adresse der Seite → Archiv des Buches der Aufgabe → Archiv nach Adresse → Amt → Server →
  **Sonstiges**. Feste Gruppen: **Geschichten**, **Downloader**, **Die Strom-App**, **Das Lesen der Scans**,
  **Widersprüche zu entscheiden**, **Orte zu bestimmen**, **Zweige außerhalb der Linien**.
- **Bedienung:** App: **Zu erledigen** / **Wartet auf Antwort**, Filter **Nach Art zeigen** (**Entscheidungen**,
  **Bilder**, **Briefe** (bis App 3.38.0 **Archive und Ämter**), **Familie**, **Web**, **Sonstiges**; ab App 3.38.0
  mehrere auf einmal und mit Ort und Phase, [S4.4.16](S4-research-from-the-app.md#S4.4.16)) · Terminal: in **Was
  wartet** der Buchstabe des Abschnitts, `?` schaltet auf **Wartet auf Antwort** um.
- **Warum von Hand** (App neuer als 3.42.0 mit Forschung neuer als 1.47.0): bei einer Aufgabe, die ein Mensch
  erledigt, steht in **Zu erledigen** der Grund „Von Hand: …“, z. B. Anmeldung, bezahlter Zugang oder Bedingungen der
  Website ([S10.5.2](S10-houses.md#S10.5.2)).
- **Gilt seit:** Forschung 1.14.0
- **Ab Forschung 1.35.0:** die Forschung sendet beim Eintrag auch sein Buch. Die App 3.30.0 kann die Einträge nach
  Buch gruppieren ([S4.4.4](S4-research-from-the-app.md#S4.4.4)); in **Was wartet** gibt es eine Übersicht der Bücher
  mit den meisten Aufgaben ([R6.8](#R6.8)).
- **Ab Forschung 1.37.0:** bei einem Eintrag, hinter dem Aufgaben stehen, sendet sie auch, wie viel seine Erledigung
  hilft ([R6.4.1](#R6.4.1)).
- **Ab Forschung 1.38.0:** **Was wartet** im Terminal hat die Form der übrigen Bildschirme des Menüs
  ([R1.10](R1-research-in-brief.md#R1.10)): oben **Strom › Was wartet** und Anzahlen („zu erledigen 3 · wartet auf
  Antwort 1“), darunter die Zeile **Art:** mit den Tasten der Abschnitte und Anzahlen (`[m] Archive und Ämter 2
  [f] Familie 1`), die Gruppen als Auswahlen mit der Anzahl in einer Spalte, **[?]  wartet auf Antwort N** (oder
  **[?]  zu erledigen N**) und **[k]  Bücher mit den meisten Aufgaben N** in eigenen Zeilen und **[0]  Zurück**
  zuletzt; mit Filter **[0]  Filter aufheben**. Eine Gruppe zeigt den Weg zu sich (**Strom › Was wartet › Matriční
  úřad …**, ein langer Name mit „…“ gekürzt) auch nach jeder Aktion. Inhalt und Reihenfolge sind unverändert.
- **Forschung neuer als 1.46.0:** in einer Forschung mit zwei und mehr Linien stehen Aufgaben außerhalb der Linien, die
  keiner Linie helfen, in **Was wartet** erst nach der Arbeit an den Linien, mit dem Grund wie in der Warteschlange
  ([R2.3](R2-lines-and-queue.md#R2.3)). Sie werden getrennt gezählt („5 + 2“). Die App:
  [S4.4](S4-research-from-the-app.md#S4.4).

<!-- zdroj: research:aa7b5630 src/core/signedwait.ts BY_HAND · app:2e7b08de strings „Ručně: …“ · dirigent:spec/211 -->

<!-- zdroj: research:94e3711c src/core/waiting.ts offLines, waitingCounts, ordered, src/core/offline.ts waitStanding, ui.waiting.split.offline -->
<!-- zdroj: research:src/core/waiting.ts:73 SECTION_RANK, :75 DECIDE_RANK, :468 together, :478-492 ordered · src/core/waitkind.ts:238 waitGroupOf · assets/lang/cs.json:2313-2320 wait.group.* (:2359) · src/cli/menu-waiting.ts:205-232 · app:strings.ts:11958 waitingFilterLabel · 1.38.0: research:0a1e3780, ccb2942f, 99d46a56 src/cli/menu-waiting.ts, src/cli/screen.ts listLines, crumbLine · cs.json ui.wait.kinds, ui.wait.f.sent, ui.wait.f.todo, ui.wait.f.back, ui.wait.f.unfilter, ui.wait.c.books, ui.wait.prompt · test/fixtures/screens/waiting-cs-80.txt · dirigent:spec/144 K5 -->

<a id="R6.4.1"></a>
### R6.4.1 Was am meisten hilft

Zu jedem Eintrag, hinter dem Aufgaben stehen, berechnet die Forschung, wie sehr seine Erledigung den Stammbaum
erweitert, und sagt mit wenigen Worten, warum. Die Kosten eines Downloads werden nicht gewichtet; es zählt nur, um
wie viel der Stammbaum wächst. Nichts wird gelesen, gesendet oder geschrieben.

- **Punktzahl:** die Summe der Teile:
  - **neue Generation** (+50): die Person, die der Eintrag betrifft, steht am Rand des Stammbaums ohne beide Eltern
    oder einen von ihnen, und die Forschung steuert auf sie zu (im Umfang der Linie, nicht jenseits ihrer Grenze,
    nicht bei einer pausierten, fertigen oder wahrscheinlich lebenden Person, nicht bei einem Elternteil, der nur
    nicht belegt ist). Der Teil nennt eine solche Person: die höchste Generation in der Linie, dann die niedrigste ID;
  - **direkte Linie** (+30): die Person, die der Eintrag betrifft, ist ein Vorfahre der Menschen, für die die
    Forschung ist;
  - **Aufgaben** (+10 für jede, höchstens 10): die Aufgaben, die die Erledigung freigibt – die eigenen und jede
    offene oder zurückgestellte Aufgabe, die das Buch einer von ihnen braucht. Andere wartende Aufgaben desselben
    Buches zählen nicht; jede ist ein eigener Eintrag. Gesagt wird es erst ab zwei Aufgaben.
- **Grund:** die Teile in der Sprache der Forschung, verbunden mit „ · “: „eine neue Generation: die Eltern von Jan
  Horák“ (oder „eine neue Generation: der Vater von …“, „eine neue Generation: die Mutter von …“), „die direkte
  Linie“, „gibt 3 Aufgaben frei“. Ein Eintrag mit einer Aufgabe und sonst nichts hat eine Punktzahl ohne Grund.
- **Grenzen:** Einträge ohne Aufgaben (Erzählungen, Sendungen, Widersprüche, Orte, Zweige, Hypothesen, neue
  Fassungen einer Transkription) und Einträge mit der Punktzahl 0 haben keine Punktzahl. Berechnet wird einmal für
  das ganze **Was wartet**.
- **Bedienung:** App: Reihenfolge **Am hilfreichsten** in **Wartet auf Bearbeitung**
  ([S4.4.3](S4-research-from-the-app.md#S4.4.3)). Terminal: `strom task list --state waiting --order gain` (nur mit
  `--state waiting`, ohne `--book` und `--off-tree`).
- **Gilt seit:** Forschung 1.37.0 (App 3.32.0)

<!-- zdroj: research:44d3f750 src/core/waitgain.ts GAIN_POINTS (generation 50, line 30, task 10), UNBLOCKS_MAX 10, waitGains (edgeReach scope in, ne proof; kinship 0; bookOfTask, bookTasks open + parked; část unblocks od n ≥ 2; bez skóre 0), gainSays · src/core/waiting.ts (gain), src/core/live.ts waiting[].gain, feature waiting.gain · src/commands/tasks.ts task list --order gain (task.order) · assets/lang/cs.json wait.gain.* · CHANGELOG.cs.md 1.37.0 „Co nejvíc pomůže“ · dirigent:spec/105 K4.1 -->

<a id="R6.5"></a>
## R6.5 Was sich wo erledigen lässt

Die App selbst erfasst nur eine Tatsache: die Anfrage ist gesendet, sie kehrt zu den zu erledigenden zurück, eine
Datei mit der Antwort ist gekommen. Entscheidungen und Zustimmungen nimmt nur das Terminal an; Schaltflächen, die sie
brauchen, öffnen das Terminal der Forschung auf dem Computer.

- **Grenzen:**
  - Die App erledigt selbst: **Gesendet** (auch für eine Gruppe), **Zurück zu „Zu erledigen“**, **Datei hinzufügen**
    (nur Bilder und PDF), **Text aller Anfragen** und die Antwort auf eine Frage zu einem Ort (Fenster **Wartet auf
    Bearbeitung · Orte**).
  - Über einen Link ins Terminal: **Antworten**, **Chat**, **Anfragetext**, **Ordner**, Erzählung, Erlaubnis eines
    Archivs.
  - Auf einem schmalen Bildschirm hat die App keine Links und schreibt **Antwort in der Forschung am Computer**; auf
    Fragen zu Orten lässt sich auch dort antworten.
- **Bedienung:** Terminal: **Was wartet** → Gruppe (**Der Text aller Anfragen auf einmal**, **Für die ganze Gruppe
  gesendet**, **Ein Gespräch mit dem Agenten über die ganze Gruppe**) oder Eintrag.
- **Gilt seit:** Forschung 1.14.0 (App 3.11.0). Orte seit 1.25.0.
- **Ab Forschung 1.37.0 (App 3.32.0):** die App gibt selbst eine Aufgabe an den Agenten zurück, die auf Aufnahmen
  wartet, die der Agent selbst schafft (**Erneut über den Agenten versuchen**, auch für die ganze Gruppe eines
  Archivs; [R6.7.3](#R6.7.3), [S4.4.14](S4-research-from-the-app.md#S4.4.14)).
- **Ab Forschung 1.38.0 (App 3.33.0):** **Gesendet** fragt nach dem Tag des Versands, und der Tag eines gesendeten
  Eintrags lässt sich berichtigen: in der App **Versanddatum ändern**, im Terminal **Versanddatum berichtigen**
  ([R6.7](#R6.7)). In der App lässt sich die Liste auf eine Richtung oder eine Person eingrenzen
  ([S4.4](S4-research-from-the-app.md#S4.4)).
- **Ab Forschung 1.42.0 (App 3.37.0):** Widersprüche aus Änderungen und Hypothesen entscheidet eine mit der Forschung
  gekoppelte App selbst, ohne Terminal, einzeln und auch mehrere auf einmal
  ([R5.6.2](R5-conflicts.md#R5.6.2)–[R5.6.4](R5-conflicts.md#R5.6.4)). Eine Hypothese wieder öffnen geht weiterhin nur
  im Terminal.
- **Ab Forschung 1.42.0 (App 3.37.0):** eine gekoppelte App beantwortet auch eine Prüfung einer Website
  ([R6.2.2](#R6.2.2)). Eine vorgeschlagene Fassung einer Abschrift öffnet ihre Zeile mit der Schaltfläche **An der
  Quelle entscheiden**: den Quellenbetrachter mit dem Vorschlag in der App
  ([R3.4.1](R3-verification-and-citation.md#R3.4.1)), nicht das Terminal.

<!-- zdroj 1.42.0 (ověření webu, přepis): app:5d40004f src/ui/waiting-task-ui.ts waitingProposalButton (proposal.source → showSourceViewer), src/research-link.ts waitingProposalSource · strings.ts live.waitingTask.proposalOpen · research:5d187c35 · dirigent:spec/175 K1, K2.1 -->
<!-- zdroj: research:src/core/live.ts:60-80 (POST /waiting, /group, PUT /media X-Strom-Task, POST /places/answer, /conflict 403), :2761 · src/core/waiting.ts:78-88 actionsOf · app:src/ui/research-overview-ui.ts · strings.ts:9972, :10078, :11953 · 1.38.0: research:fdfc1f26 src/core/live.ts POST /waiting {"do":"sent","at"}, /group (waiting.sentDay), src/cli/menu-waiting.ts ui.wait.a.redate · 1bc0d87c src/core/waiting.ts personsOf (waiting.persons) · app:6112d1eb src/research-waiting-write.ts waitingWrites (sentDay) · e4360924 src/research-waiting.ts WaitingScope, scopedWaiting -->

<a id="R6.6"></a>
## R6.6 Was nur der Mensch darf

Eine Antwort an Stelle des Menschen schreibt der Agent nicht. Wenn der Agent einen dem Menschen vorbehaltenen Befehl
startet, fragt die Forschung den Menschen in einem Systemfenster, oder sie lehnt den Befehl ab.

- **Grenzen:**
  - nur der Mensch: die Antwort auf eine wartende Aufgabe, die Antwort auf das Prüfen einer Seite, die Erlaubnis
    eines Archivs, die Antwort auf eine Frage zum Lesen der Scans und auf eine Frage zu einem Ort; eine Aufgabe, die
    auf das Prüfen einer Seite wartet, weckt der Agent ohne Antwort nicht;
  - die Freigabe einer Erzählung und **Gesendet** setzt der Agent nur auf das Wort des Menschen; so sagt es die
    Methodik.
- **Bedienung:** Terminal: **Mit Text antworten** (höchstens 300 Zeichen), `strom task wake T… --answer "<Text>"`.
- **Gilt seit:** Forschung 1.14.0. Orte seit 1.25.0.
- **Ab Forschung 1.26.0:** nur der Mensch auch: Freigabe und Verwerfen einer Erzählung (`strom story
  approve|discard`; dem Agenten lehnt die Forschung auch `strom story set --final` ab), die Antwort auf einen
  wachsenden Zweig (`strom offline answer`), das Überlassen eines Widerspruchs aus einer Änderung an den Agenten
  (`strom conflict leave`), das Zurücknehmen und Verwerfen eines Sendens aus der App (`strom sync undo|discard`) und
  die Korrekturen `strom fixes … edit-decisions|woken-waits`.
- **Ab Forschung 1.28.0:** nur der Mensch entscheidet auch eine Hypothese (`strom hypothesis decide`, auch innerhalb
  von `strom batch`); der Agent schlägt sie nur vor ([R10.3.1](R10-people-and-hypotheses.md#R10.3.1)).
- **Ab Forschung 1.29.0:** das gilt bei **Der Mensch entscheidet**; ohne gespeicherte Wahl entscheidet die KI
  ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)). **Die KI entscheidet** dort speichern, wo **Der Mensch
  entscheidet** gespeichert ist, oder diese Wahl entfernen, darf nur der Mensch. Nur der Mensch entscheidet auch, was mit einer erneut gelesenen
  Quelle weiter geschieht (`strom source reading`, [R8.8.3](R8-reading-scans.md#R8.8.3)), und über einen
  vorgeschlagenen Wortlaut einer Abschrift, die er geschrieben oder bestätigt hat (`strom source proposal`, auch die
  Rücknahme, [R3.4.1](R3-verification-and-citation.md#R3.4.1)).
- **Ab Forschung 1.35.0:** nur der Mensch entscheidet auch, ob eine kürzere Notiz eines Beteiligten aus der App
  übernommen wird (`strom sync note`, [S2.3.2](S2-edits-from-the-app.md#S2.3.2)); der Agent führt nur die Antwort
  des Menschen auf diese Aufgabe aus.
- **Ab Forschung 1.37.0:** nur der Mensch gibt auch eine wartende Aufgabe an den Agenten zurück (`strom task wake
  --retry`, [R6.7.3](#R6.7.3)): im Menü **Was wartet** oder in der Strom-App über die Brücke. Einem Agenten und einem
  strom in der Sitzung eines Agenten verweigert die Forschung den Befehl.
- **Ab Forschung 1.38.0:** nur der Mensch antwortet auch, ob eine Sendung aus der App aus einem Stammbaum stammt
  (`strom sync as-import`, [S6.10.2](S6-tree-from-another-program.md#S6.10.2)), und fordert die Erzählung über das Haus
  an (`strom house story`, [S10.14.1](S10-houses.md#S10.14.1)).
- **Ab Forschung 1.42.0:** die Antwort auf eine Prüfung einer Website gibt der Mensch auch in der mit der Forschung
  gekoppelten Strom-App ([R6.2.2](#R6.2.2)); die Kopplung hat er mit dem Code aus dem Fenster der Forschung bestätigt.
  Der Agent kann sie nicht über die Brücke geben: eine Anfrage nur mit der Adresse der Brücke lehnt die Forschung ab.

<!-- zdroj: research:src/commands/tasks.ts:897-970 (requireHuman :941, task.check-person :932) · src/commands/archives.ts:586-645 · src/commands/calibrate.ts:320 · src/commands/placeid.ts:343 person · assets/method/waiting.md, narrate.md:26-31 · src/cli/menu-waiting.ts:45 ANSWER_MAX · 1.26.0: userOnly u story approve/discard, offline answer, conflict leave, sync undo/discard (commity 4683a22d, 1189532f, 942c56f9), fixes.ts edit-decisions/woken-waits (person at the terminal) · 1.28.0: analysis.ts hypothesis decide (person), batch.ts def.person (commit 9b12256a) · 1.29.0: setup.ts syncDecisions hypotheses.decide (requireHuman), config.ts hypothesesDecide výchozí agent; strom help source reading („The person's alone … an agent never decides it“), strom help source proposal („Only the person decides it“) · 1.35.0: research:fb94435f src/commands/sync.ts sync note (person, agentMay s odpovědí), src/core/shorternote.ts decideShorterNote (shorter.person) · 1.38.0: research:src/cli/help.ts HUMAN_COMMANDS „sync as-import“, src/commands/sync.ts sync as-import person („never an agent“), src/commands/house.ts house story person, src/cli/main.ts:310 requireHuman -->

<a id="R6.7"></a>
## R6.7 Gesendet, Antwort und Rückkehr in die Warteschlange

Ein Brief, eine Anfrage an die Familie oder eine andere Anfrage wandert nach dem Senden nach **Wartet auf Antwort**.
Eine Antwort bringt die Aufgabe in die Warteschlange zurück, und der Agent verarbeitet sie bei der nächsten Arbeit.

- **Grenzen:** **Gesendet** geht nur bei einer wartenden Aufgabe der Art Brief, Familie oder Sonstiges. Nach 30 Tagen
  ohne Antwort schreibt das Terminal **seit über 30 Tagen keine Antwort**.
- **Bedienung:** App: **Gesendet**, **Zurück zu „Zu erledigen“** · Terminal: **Gesendet**, `strom task sent T…`,
  zurück mit `--undo`.
- **Gilt seit:** Forschung 1.14.0
- **Ab Forschung 1.38.0:** der Tag, an dem die Anfrage hinausging:
  - `strom task sent T… --date 2026-11-24` vermerkt den angegebenen Tag. Der Tag muss im Kalender stehen und darf
    nicht erst kommen; ein Tag vor dem Beginn des Wartens geht durch. `--date` zusammen mit `--undo` lehnt die
    Forschung ab;
  - bei einer schon gesendeten Aufgabe berichtigt `--date` den Tag, und die Aufgabe wartet weiter. Die Ausgabe nennt
    den Tag davor und den Befehl zurück, z. B. „T0003 sent on 2026-11-24 (was 2026-11-28) — back: strom task sent
    T0003 --date 2026-11-28“. Derselbe Tag noch einmal ändert nichts;
  - ein angegebener Tag ist auf jeder Uhr derselbe. Ein Versand, der ohne angegebenen Tag vermerkt wurde, gilt als
    der Tag nach dem Kalender dieses Computers;
  - wie lange eine Aufgabe wartet, wird nach Tagen des Kalenders dieses Computers gezählt, nicht nach 24 Stunden.
    **seit über 30 Tagen keine Antwort** kommt am 31. Tag nach dem Tag des Versands hinzu;
  - Menü **Was wartet**: nach **Gesendet** und der Bestätigung fragt es „Tag des Versands (Enter = heute; z. B.
    24. 11. 2026 oder 2026-11-24)“. Es nimmt einen Tag mit Punkten (ohne Jahr das laufende Jahr) und die Form
    2026-11-24; 0 geht zurück und vermerkt nichts. Einen Tag, den es im Kalender nicht gibt oder der erst kommt,
    nennt das Menü und fragt erneut. **Für die ganze Gruppe gesendet** fragt einmal und gibt allen Einträgen der
    Gruppe denselben Tag;
  - ein gesendeter Eintrag hat im Menü die Wahl **Versanddatum berichtigen** („Tatsächlicher Tag des Versands …“;
    Enter oder 0 geht zurück);
  - ein Link aus der App ins Terminal fragt nicht nach dem Tag und vermerkt wie bisher heute.
- **Ab App 3.33.0 mit Forschung 1.38.0:** **Gesendet** öffnet in der App unter der Schaltfläche ein kleines Feld
  **Tag des Versands** mit dem heutigen Tag. Ein Tag in der Zukunft geht nicht („Dieser Tag kommt erst noch.“).
  **Vermerken** (oder Enter) vermerkt; **Abbrechen**, Escape oder ein Klick außerhalb schließen das Feld. Bei einer
  Gruppe sagt das Feld, für wie viele Einträge der Tag gilt („Ein Tag für 3 Einträge“). Der Hinweis nennt den Tag,
  den die Forschung vermerkt hat („Als gesendet vermerkt am 24.11.“, mit **Rückgängig**):
  - ein gesendeter Eintrag hat nach **Zurück zu „Zu erledigen“** die Aktion **Versanddatum ändern**: dasselbe Feld
    mit dem bisherigen Tag. Der Hinweis „Versanddatum geändert auf 24.11.“ hat **Rückgängig**, das den Tag davor
    wieder vermerkt;
  - ein Tag des laufenden Jahres steht ohne Jahr, ein Tag eines anderen Jahres ganz;
  - ein Tag, den die Forschung nicht annimmt: „Nicht vermerkt: Diesen Tag nimmt die Forschung nicht an (kein Tag im
    Kalender, oder er kommt erst noch).“;
  - auf dem Telefon ebenso;
  - mit einer Forschung, die den Tag nicht annimmt, vermerkt **Gesendet** wie bisher heute, und **Versanddatum
    ändern** gibt es nicht.

<!-- zdroj: research:src/commands/tasks.ts:1053-1118 task sent (task.not-waiting, task.not-sendable) · src/core/waitkind.ts:23 SENDABLE · src/cli/menu-waiting.ts:49 NO_REPLY_DAYS, :126 · 1.38.0: research:fdfc1f26 src/core/waitkind.ts sentOn (poledne UTC), sentDay, localDay, daysFrom, givenSentDay · src/commands/tasks.ts task sent --date (--undo s --date odmítnuto; op task.sent.date, „(was …) — back: strom task sent T… --date …“, „already — nothing changed“) · src/cli/menu-links.ts typedDay, askSentDay (Enter dnes, 0 zpět, ui.wait.day.bad), waitingDo (odkaz bez dotazu) · src/cli/menu-waiting.ts sentWords (days > NO_REPLY_DAYS), skupina (ui.wait.group.sent.on.done), ui.wait.a.redate, ui.wait.redate.day, ui.wait.redate.done · assets/lang/cs.json ui.wait.sent.day, ui.wait.sent.on.done · 79b5e917 test/cli menu Co čeká na pevných hodinách · strom help task sent · app:6112d1eb, 0c9d69b8 src/research-waiting-write.ts waitingWrites (waiting.sent + waiting.sentDay), src/ui/waiting-sent-day.ts (dnešek, max dnes, Enter, Escape, klik mimo), src/ui/research-waiting-write-ui.ts askWaitingSentDay, markWaitingSent (sentToast, undo), changeWaitingSentDay (sentDayChangedToast, undo s předchozím dnem), markWaitingGroupSent (groupSentToast), waitingDayShown · src/ui/phone-research-ui.ts · strings.ts live.waitingWrite.sentDayTitle, sentDayGroup, sentDaySave, sentDayCancel, sentDayFuture, changeSentDay, sentDayChangedToast, sentToast, groupSentToast, badDate -->

<a id="R6.7.1"></a>
### R6.7.1 Antwort als Datei oder in Worten

- **Als Datei:** die Dateien werden zu Unterlagen der Personen der Aufgabe, und die Aufgabe kehrt in die
  Warteschlange zurück. Eine Aufgabe zur Annahme von Unterlagen entsteht nicht. Eine Datei lässt sich nicht einer
  Aufgabe beifügen, die nicht wartet, die auf das Prüfen einer Seite oder auf die Erlaubnis eines Archivs wartet.
- **In Worten:** die Antwort wird mit der Frage bei der Aufgabe gespeichert, und die Aufgabe kehrt in die
  Warteschlange zurück. `intake --text` mit `--answers` lehnt die Forschung ab: eine Antwort in Worten gehört nur dem
  Menschen.
- **Bedienung:** App: **Datei hinzufügen** · Terminal: **Eine Datei hinzufügen**, **Mit Text antworten**;
  `strom intake <Datei> --answers T…`, `strom task wake T… --answer "<Text>"`.
- **Gilt seit:** Forschung 1.3.0 (in Worten). Als Datei seit 1.14.0.
- **Ab Forschung 1.44.0 (App 3.39.0):** eine Antwort in Worten geht auch aus der App, mit Dateien: die Dateien gehen
  vor dem Text hinaus, und die Aufgabe wartet weiter, bis der Text kommt. Eine beantwortete Aufgabe steht in der
  Warteschlange als erste, und bis ein Agent sie übernimmt, lässt sich die Antwort berichtigen oder zurücknehmen
  ([R6.7.4](#R6.7.4), [S4.4.18](S4-research-from-the-app.md#S4.4.18)).

<!-- zdroj: research:src/commands/intake.ts:164-205 (--answers) · src/core/taskfiles.ts fileRefused · src/commands/tasks.ts:969 answers · src/core/live.ts PUT /media X-Strom-Task -->

<a id="R6.7.2"></a>
### R6.7.2 Wann eine Aufgabe von selbst zurückkehrt, und das Zurückstellen

- Eine Aufgabe kehrt von selbst zurück, wenn in die Forschung Bilder des Buches gespeichert werden, auf das sie wartet
  oder das sie nennt, oder wenn ein Archiv eine Entscheidung bekommt ([R6.3.1](#R6.3.1)).
- Eine zurückgestellte Aufgabe steht weder in der Liste noch in der Warteschlange. Mit einem Datum `--until` kehrt sie
  von selbst zurück und ist an diesem Tag schon offen. Ohne Datum wartet sie, bis sie jemand weckt. Das Zurückstellen
  verlangt einen Grund.
- **Bedienung:** Terminal: `strom task park T… --reason "<warum>" --until JJJJ-MM-TT`, zurück mit `strom task wake T…`.
  App: Abschnitt **Warteschlange**, **Zurückstellen** (Link ins Terminal, ohne Datum); ab App 3.35.0 mit Forschung
  1.40.0 **Zurückstellen**, **Aufgeben** und **Fortsetzen** direkt, ohne Terminal, auch vom Gerät
  ([S4.2](S4-research-from-the-app.md#S4.2)). Ohne Grund schreibt ihn die Forschung selbst, in der Sprache der
  Forschung. Eine wegen einer Entscheidung über ein Archiv zurückgestellte Aufgabe holt nur diese Entscheidung auf dem
  Computer zurück.
- **Gilt seit:** Forschung 1.0.0. Rückkehr nach Bildern seit 1.15.0, nach der Entscheidung eines Archivs seit 1.14.0.
- **Ab Forschung 1.26.0:**
  - Bilder bringen nur eine Aufgabe zurück, die auf Bilder genau dieses Buches wartet. Eine Aufgabe, die auf das
    Prüfen einer Seite durch den Menschen wartet, bringen sie nie zurück. Einen Brief, eine Anfrage an die Familie
    oder eine Seite bringt nur das Buch zurück, auf das die Aufgabe wartet, nicht ein Buch, in dem sie nur arbeitet;
  - seit Forschung 1.27.0 bringt eine Aufgabe, die auf eine Seite wartet (`--kind web`), auch das einzige Buch
    zurück, in dem sie arbeitet: die dort gespeicherten Bilder sind das, worauf sie gewartet hat. Einen Brief und eine
    Anfrage an die Familie weiter nur das Buch, auf das sie warten;
  - seit Forschung 1.35.0 bringt eine Aufgabe, die auf eine Seite wartet, statt des einzigen Buchs, in dem sie
    arbeitet, das Buch zurück, unter dem sie wartet ([R6.8.4](#R6.8.4)). Eine Aufgabe, die ohne Buch wartet, bringt
    nur das Buch zurück, das sie nennt;
  - Aufgaben, die Bilder früher zu Unrecht zurückgebracht haben, setzt die Korrektur `strom fixes show|run|undo
    woken-waits` wieder ins Warten: die Aufgabe wartet wie vorher, samt dem Senden. Eine Aufgabe, an der
    inzwischen gearbeitet wurde, bleibt. Die Korrektur startet nur der Mensch im Terminal, im Strom-Archiv gibt es sie
    nicht. Solange sie nicht gelaufen ist, weist `strom check` auf solche Aufgaben hin.
- **Ab Forschung 1.49.0:** was gerade nicht geht, stellt strom selbst zurück und holt es auch selbst wieder; ein Datum wird
  nicht angegeben ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:d45b142a src/core/putoff.ts -->
<!-- zdroj: research:src/commands/media.ts:135-170 wakeWaiting (1.26.0: awaits jen ta kniha, check nikdy, letter/family/web jen waitingOn; 1.27.0: web i singleBook) · src/commands/fixes.ts:835 woken-waits (commit 740e1893) · src/core/archivewait.ts:188 wakeForArchive · src/commands/tasks.ts:880-895 task park · src/core/queue.ts:112 effectiveState · app:src/ui/research-ui.ts:3473-3500 -->

<a id="R6.7.3"></a>
### R6.7.3 An den Agenten zurückgeben

Eine Aufgabe, die auf Aufnahmen eines Archivs nur über den Browser wartet, gibt der Mensch an den Agenten zurück,
sobald das Hindernis des Browsers weg ist (zum Beispiel Downloads erlaubt oder die Erweiterung verbunden). Nichts wird
als Antwort des Menschen geschrieben, und die Aufgabe kommt sofort an die Reihe.

- **Welche Aufgaben es betrifft:** nur das Warten auf Aufnahmen, die der Agent selbst schafft:
  - der Browser des Agenten hat die Downloads von der Website des Archivs zurückgehalten (im Profil, in dem der Agent
    arbeitet, fehlt die Erlaubnis, mehrere Dateien herunterzuladen);
  - das Speichern über den Browser des Agenten wurde angehalten, weil die Sitzung des Agenten mittendrin endete;
  - von Hand zu speichernde Aufnahmen eines Buchs, zu dem der Browser des Agenten darf: ein Archiv nur über den
    Browser mit der Erlaubnis **über den Browser** ([R9.2](R9-archives.md#R9.2)), oder ein Konnektor, dessen
    Aufnahmen über den Browser kommen;
  - eine Seite in einem Archiv-Viewer, den `strom media save` nicht kennt (heute ARON des Mährischen Landesarchivs,
    `www.mza.cz/aron/…`), nur mit der Erlaubnis **über den Browser**: der Agent liest die Aufnahmen nur vom
    Bildschirm, keine wird gespeichert;
  - ab Forschung 1.39.0 eine Aufgabe, die auf den Browser des Agenten wartet, weil keiner verbunden war (`--browser
    none`, [R6.2.3](#R6.2.3)); der Grund „der Browser des Agenten – nach dem Verbinden geht es weiter“. Eine Aufgabe,
    die auf die Wahl eines Browsers wartet, bringt nur die Antwort des Menschen zurück;
  - ab Forschung 1.39.0 eine Website zum Ansehen, eine Prüfung einer Website (`--check`) und ein Warten **Sonstiges**
    bei einem Archiv, zu dem der Browser des Agenten darf (Erlaubnis **über den Browser**), auch früher geschriebene:
    was ein Mensch dort täte, tut der Browser des Agenten (speichert oder liest die Aufnahmen, findet den Band und
    seinen Link). Ein Warten **Sonstiges** nur nach der Adresse, die es selbst nennt, nicht nach dem Archiv seines
    Buchs. Eine zurückgegebene Prüfung einer Website schreibt keine Antwort des Menschen;
  - ab Forschung 1.39.0 ein Warten **Sonstiges** bei einem Buch mit zurückgelegten Dateien eines anderen Scans: über
    sie entscheidet der Agent selbst ([R9.5.1](R9-archives.md#R9.5.1)).
- **Nie:** ein Brief, eine Anfrage an die Familie, die Erlaubnis eines Archivs, eine gesendete Anfrage, ein Vorschlag
  einer Transkription, ein Archiv nur von Hand, Aufnahmen oder Seiten, zu denen der Browser des Agenten nicht darf
  (eine Anmeldung, ein Archiv ohne die Erlaubnis **über den Browser**, ein Pfad, von dem die Liste von strom alle
  automatischen Werkzeuge fernhält), und nichts in einer Forschung, die als Archiv dient. Eine Prüfung einer Website
  gehörte bis Forschung 1.38.0 hierher.
- **Warum es jetzt wartet:** bei einer solchen Aufgabe sagt die Forschung den Grund des jetzigen Wartens, nicht einen
  früher geschriebenen Text: zurückgehaltene Downloads (mit der Website des Archivs), angehaltenes Speichern, der
  Browser des Agenten erreicht das Archiv jetzt, die Erweiterung Claude in Chrome ist in keinem Browser verbunden,
  ab Forschung 1.39.0 „der Browser des Agenten erreicht … jetzt – er sieht dort selbst nach“ (Web, Prüfung einer
  Website, Sonstiges) und „zurückgelegte Dateien von B… (n) – welche die Aufnahme ist, entscheidet jetzt der Agent
  selbst“, oder strom überwacht den Browser des Agenten der Forschung nicht (ein anderer Agent als Claude Code, Codex ohne
  bestätigten Hook von strom oder ohne den Skill seines Browser-Plugins; [R9.4.3](R9-archives.md#R9.4.3)). Eine schon
  zurückgegebene Aufgabe, die wieder wartet, endet mit „erneut versucht 18:40, wieder zurückgehalten“ (oder „wartet
  wieder“); eine Zeit vor heute steht mit ihrem Tag. Die Forschung sagt auch die Zahl der Aufnahmen, die der Aufgabe
  noch fehlen, wenn sie sie kennt.
- **Was das Zurückgeben tut:**
  - die Aufgabe ist wieder offen und kommt in der Warteschlange sofort an die Reihe, wie die Wahl **sofort**
    ([R2.2](R2-lines-and-queue.md#R2.2)); mehrere auf einmal zurückgegebene untereinander in der Reihenfolge der
    Warteschlange. Frühere Sitzungen an der Aufgabe zählen in der Warteschlange nicht gegen sie (nur die Sitzungen seit
    dem Zurückgeben zählen), und sie wartet nicht hinter der Arbeit, die sich sofort machen lässt, wegen Aufnahmen,
    die ein Mensch herunterladen würde;
  - die Aufgabe bekommt die Notiz „aus Was wartet an den Agenten zurückgegeben; es wartete auf: …“ (aus der App „…
    aus Was wartet in der Strom-App …“), damit der Agent weiß, was fehlte. Eine Antwort des Menschen wird nicht
    geschrieben;
  - was der Browser des Agenten für die Aufgabe speichern sollte und nie gespeichert hat, wird verworfen; die nächste
    Sitzung speichert es neu;
  - nichts startet und nichts wird bezahlt: eine laufende Forschung (`strom run`) nimmt die Aufgabe, sonst wartet sie
    als Erste in der Warteschlange auf den nächsten Start;
  - ab Forschung 1.39.0 gibt eine Aufgabe, deren Speichern über den Browser des Agenten durch das Ende der Sitzung
    angehalten wurde, die Forschung selbst zurück, ohne den Menschen: zu Beginn der nächsten Sitzung des Agenten
    (`strom session start`, `strom run`), wenn nichts zurückgehalten ist und keine offene Sitzung die Aufgabe hält.
    Die Aufgabe kommt sofort an die Reihe, mit der Notiz „zurück an den Agenten: die Sitzung, die seine Bilder über
    den Browser speicherte, endete mittendrin – die nächste speichert sie“, und zählt zur Grenze von 3× in
    24 Stunden.
- **Grenzen:**
  - eine Aufgabe höchstens 3× in 24 Stunden. Danach sagt die Forschung, ab wann es wieder geht; dauert die Ursache an,
    landet die Aufgabe wieder in **Was wartet** und kreist nicht;
  - mehrere Aufgaben gehen alle zurück oder keine: eine, die sich nicht zurückgeben lässt, hält das ganze Zurückgeben
    an, und nichts wird geschrieben;
  - zurückgeben darf nur der Mensch: im Terminal (Menü **Was wartet**) oder in der Strom-App über die Brücke. Einem
    Agenten und einem strom in der Sitzung eines Agenten verweigert die Forschung den Befehl ([R6.6](#R6.6));
  - eine Aufgabe, deren Warten sich inzwischen geändert hat, geht aus der App nicht zurück (die Forschung verweigert
    es und schreibt nichts).
- **Bedienung:** Terminal: **Was wartet** → Eintrag: Zeile **jetzt: …** und als letzte Wahl **An den Agenten
  zurückgeben (N Aufnahmen)** (ohne bekannte Zahl **An den Agenten zurückgeben**); danach „✓ An den Agenten
  zurückgegeben, sofort an der Reihe: eine laufende Forschung nimmt es, sonst der nächste Start.“ Nach dem Limit statt
  der Wahl „An einem Tag schon 3× an den Agenten zurückgegeben – wieder ab …“. In der Gruppe eines Archivs mit
  mindestens zwei solchen Aufgaben **Alles an den Agenten zurückgeben (N Aufgaben, M Aufnahmen)**. Befehl:
  `strom task wake T… [T…] --retry`. App: **Erneut über den Agenten versuchen**
  ([S4.4.14](S4-research-from-the-app.md#S4.4.14)).
- **Gilt seit:** Forschung 1.37.0 (App 3.32.0)
- **Ab Forschung 1.49.0:** zurückgehaltene Downloads und einen nicht verbundenen Browser versucht strom zuerst mehrmals
  selbst ([R6.7.5](#R6.7.5)); der Mensch gibt die Aufgabe zurück, wenn er nicht warten will. Gibt er eine der Aufgaben
  zurück, die auf dasselbe warten (den Browser oder dasselbe Archiv), kehren alle zurück, und die Versuche zählen von vorn.

<!-- zdroj 1.49.0: research:26546d8e, e5c059de src/core/putaside.ts, src/commands/tasks.ts -->
<!-- zdroj: research:9d626062 src/core/retry.ts retryOf (held, stopped, screen jen se svolením permitted, ruční awaits jen bookBrowserArchive permitted nebo viaConnector; ne letter/family/check/permission, proposal, awaitsCheck, waitPhaseOf ≠ todo, actsAsArchive), RETRY_MAX 3, RETRY_WINDOW_MS 24 h, when (HH:MM dnes, jinak humanWhen) · src/commands/tasks.ts retryWake (task.retry-answer, task.retry-person: isAgent nebo STROM_SESSION bez STROM_FOR_APP, task.not-waiting, task.changed --expect, task.retry-not, task.retry-limit; vše nebo nic pod zámkem; stateChange open, queueAt {do: next, at} stejný čas, retried {at, by, givenIn app, times}, poznámka retry.note/retry.note.app, saves bez taken zahozené) · src/core/queue.ts rankTasks (tried jen sezení po retried.at; returned → ne lacksImages/blocked) · src/cli/menu-waiting.ts (ui.wait.d.retry, ui.wait.a.retry, ui.wait.retry.until, ui.wait.retry.done, skupina back.length ≥ 2 ui.wait.group.retry) · assets/lang/cs.json retry.* · assets/archives.json mza.cz screenOnly /aron/ · src/core/live.ts POST /waiting/<T…> a /group/<key> {"do":"retry"}, feature waiting.retry · strom help task wake · CHANGELOG.cs.md 1.37.0 · dirigent:spec/089 K1.1–K1.5, K1.2b, K2.1, K3.1 · 1.39.0: research:c696ed2e src/core/retry.ts retryOf (kind letter/family/permission → nic; web/check/other bez awaits u bookBrowserArchive permitted → retry.web, jinak stav prohlížeče; other jen ownUrlOf; aside → retry.aside), resumeStoppedSaves (stopped bez held, heldTasks, retryLimit; open, queueAt next, retried, retry.note.resumed; neuložené SaveRecord zahozeny) · src/commands/session.ts resumeStopped (session start, strom run) · src/core/browserhelp.ts bookBrowserArchive (cesta z knownDisallow) · src/commands/tasks.ts retryWake (task.retry-not: „a letter, the family, an archive's permission, a request sent, a site or images its browser may not go to“), help task wake --retry · assets/lang/cs.json retry.web, retry.aside, retry.note.resumed · commits 165dd211, 9cdc7b7e · CHANGELOG.cs.md 1.39.0 (Zpět agentovi i víc z „Co čeká“) · dirigent:spec/089 K1.6–K1.9 -->

<a id="R6.7.4"></a>
### R6.7.4 Die Antwort zuerst in der Warteschlange, berichtigt oder zurückgenommen: `strom task answer`

Die Antwort des Menschen wartet bei der Aufgabe auf die nächste Sitzung des Agenten. Bis dahin kann der Mensch sie
berichtigen oder zurücknehmen.

- **Zuerst in der Warteschlange:** `strom task wake T… --answer "…" --first` stellt die beantwortete Aufgabe an den
  Anfang der Warteschlange wie ein „als Nächstes“ des Menschen (hinter die Aufgaben, die er früher vorgezogen hat).
  Eine Antwort aus der App geht immer so.
- **Beantwortet:** `strom task show` schreibt „answered“, `strom task list` markiert die Aufgabe.
- **Berichtigen:** `strom task answer T… --edit "<Text>"` schreibt die Antwort neu (höchstens 4000 Zeichen); die
  Aufgabe bleibt an ihrem Platz in der Warteschlange.
- **Zurücknehmen:** `--undo` bringt die Aufgabe ins Warten zurück, wie sie vor der Antwort wartete (worauf sie
  wartete, die gesendete Anfrage und ihr Tag); der Platz vorn in der Warteschlange, den die Antwort gab, entfällt.
- **Grenzen:**
  - sobald eine Sitzung die Aufgabe übernimmt (auch wenn sie sie dann zurückgibt), lehnt die Forschung Berichtigen und
    Zurücknehmen ab;
  - eine Antwort aus der Zeit, als die Forschung das Warten nicht aufbewahrte, und die Wahl des Browsers des Agenten
    lassen sich nur berichtigen, nicht zurücknehmen;
  - `--expect <at>`: nur wenn die Antwort noch die ist, die damals gegeben wurde; sonst abgelehnt;
  - nur der Mensch: sein Terminal oder die Brücke der App Strom, nie ein Agent.
- **Bedienung:** Terminal: `strom task answer T… --edit "…"`, `strom task answer T… --undo`; App:
  **Warteschlange** › **Antwort ändern**, **Zurücknehmen** ([S4.4.18](S4-research-from-the-app.md#S4.4.18)).
- **Gilt seit:** Forschung 1.44.0
- **Ab Forschung 1.45.0:** die App Strom und das Telefon laden vor dem Ändern den ganzen Wortlaut der Antwort,
  nicht nur den in der Warteschlange gezeigten Anfang ([S4.4.18](S4-research-from-the-app.md#S4.4.18)).

<!-- zdroj 1.45.0: research:1df9c09a GET tasks/<T…>/answer, feature waiting.answer.whole, c6ca1109 i brána zařízení · CHANGELOG.cs.md 1.45.0 „Celá odpověď“ -->
<!-- zdroj: strom help task answer, strom help task wake (--first) · research 1.44.0 CHANGELOG.cs.md „Odpovědi z aplikace Strom“ (research:4bb83f65) · dirigent:spec/185 -->

<a id="R6.7.5"></a>
### R6.7.5 Was gerade nicht geht, wird von selbst erneut versucht

Wenn einer Aufgabe etwas im Weg steht, das sich von selbst beheben kann, stellt strom sie zurück und versucht sie später von
selbst erneut. Den Menschen fragt es erst, wenn auch der letzte Versuch misslungen ist.

| Was gerade nicht geht | Wann die Aufgabe zurückgestellt wird | Was sie früher zurückholt | Die Frage nach dem letzten Versuch |
|---|---|---|---|
| Bilder wurden über den Browser des Agenten nicht gespeichert | sofort, wenn der Browser die Dateien zurückgehalten hat; ist das Speichern gar nicht angelaufen, kommt die Aufgabe beim ersten Mal sofort wieder an die Reihe und wird erst beim zweiten Mal zurückgestellt | Speichern der Bilder von Hand | Downloads erlauben oder die Bilder von Hand speichern |
| kein Browser des Agenten ist verbunden | nach `strom task wait T… --browser none` | der Browser des Agenten öffnet in dieser Forschung eine Seite | den Browser verbinden |
| ein Archiv oder ein Katalog antwortet nicht | nach zwei Sitzungen, die nichts geschrieben haben, oder wenn der Agent es bei der Aufgabe vermerkt | das Archiv antwortet wieder | wie es mit dem Archiv weitergeht |

- **Prüft der Code:**
  - erneut versucht wird nach 1 Stunde, dann nach 6 und dann nach 24 Stunden; jede Zeit zählt vom vorigen Versuch an. Die
    Frage kommt also frühestens nach dem vierten Versuch und nach mehr als einem Tag. Die Zeiten ändert die Einstellung
    `browser.again`, die für alle drei Zeilen der Tabelle gilt;
  - eine Aufgabe versucht es für alle: ein nicht verbundener Browser hat eine Uhr für die ganze Forschung, ein Archiv eine
    für alle seine Aufgaben. Klappt es bei einer, kehren alle sofort zurück;
  - auch die Frage ist dann nur eine. Beim Browser bleiben die übrigen Aufgaben zurückgestellt, und eine davon versucht es
    weiter, ohne andere Einstellung einmal am Tag;
  - ein einziges gespeichertes Bild oder eine Sitzung, die etwas geschrieben hat, beginnt die Zählung neu.
- **Wonach strom sofort fragt:** Anmeldung, die Prüfung, ob ein Mensch am Computer ist, bezahlter Zugang, eine Ablehnung, die
  Zustimmung des Archivs, ein Brief und die Wahl unter mehreren verbundenen Browsern. Das behebt kein Warten.
- **Inzwischen von Hand:** nicht gespeicherte Bilder lassen sich auch früher speichern. `strom task show` nennt die Seite und
  den Ordner, die App hat neben der Zeit des nächsten Versuchs **Manuell speichern**. Nach dem Speichern steht die Aufgabe
  wieder in der Warteschlange.
- **Grenzen:** eine zurückgestellte Aufgabe steht weder in der Warteschlange noch in **Was wartet**. Grund und Zeit des
  nächsten Versuchs stehen bei ihr im Terminal und in der App. Verstreicht die Zeit, während die Forschung nicht läuft,
  folgt der Versuch beim nächsten Lauf.
- **Bedienung:** Terminal: `strom config set browser.again "1h 6h 24h"` (1 bis 10 Zeiten, jede von 5 Minuten bis 30 Tagen),
  `auto` stellt die Vorgabe wieder her; `strom task show T…`; `strom task park T… --down <Adresse> --reason "<warum>"` (das
  Archiv antwortet nicht, schreibt der Agent). App: **Manuell speichern** bei einer zurückgestellten Aufgabe in der
  Warteschlange, im Zweig und beim Material ([S4.2](S4-research-from-the-app.md#S4.2)).
- **Gilt seit:** Forschung 1.49.0; **Manuell speichern** App 3.44.0

<!-- zdroj: research:43ad920c, c1e80a1b, b3ee2b79, d45b142a, 26546d8e, e5c059de, 2c16c1b1 src/core/putoff.ts, src/core/putaside.ts, src/core/saveagain.ts, src/core/config.ts DEFAULT_SAVE_AGAIN, parseSaveAgain · src/commands/tasks.ts park --down · cs.json browser.later*, browser.none.later, archive.silent.later · app:ee3dfac70, 5c16e678a, 79e621d18 strings.ts live.laterByHand, laterAt, laterNextRun -->

<a id="R6.8"></a>
## R6.8 Bücher mit den meisten Aufgaben

Die Forschung zählt, welche Bücher die meisten ihrer Aufgaben brauchen. Ein Herunterladen des Buchs von Hand dient
dann allen seinen Aufgaben auf einmal. Es ist ein Angebot, kein Eintrag, der wartet: in die Zahl **Wartet: N** zählt
es nicht, und ohne Herunterladen liest der Agent das Buch weiter online.

- **Prüft der Code:**
  - gezählt werden offene (auch begonnene), zurückgestellte und wartende Aufgaben. Das Buch einer Aufgabe ist ein
    Buch (B…), das die Aufgabe darin nennt, wo sie arbeitet, ein Buch, auf dessen Bilder sie wartet, und bei einer
    wartenden Aufgabe das Buch, das ihr der Agent gegeben hat (`--book`, [R6.8.4](#R6.8.4)). Eine Aufgabe, die kein
    Buch nennt, zählt nicht, und es wird ihr kein Buch zugedacht: die Zahlen sind eine Untergrenze, keine Schätzung;
  - ein in ein anderes zusammengeführtes Buch zählt als das andere, ein zurückgezogenes Buch als keines;
  - Reihenfolge: die meisten Aufgaben, bei Gleichheit die meisten wartenden, dann die Nummer des Buchs;
  - beim Buch: Archiv, Jahre, Zugang, wie viele Aufgaben es brauchen (davon warten und zurückgestellt), Bilder
    insgesamt, auf der Festplatte und fehlend (insgesamt und fehlend nur, wo der Katalog die Zahl der Bilder kennt),
    benötigte Bilder, die noch nicht auf der Festplatte sind (die Nummern, auf die seine wartenden Aufgaben warten),
    der Ordner im gemeinsamen Ordner und die Adresse des Buchs;
  - ein Buch wird zum Herunterladen **angeboten**, wenn es mindestens `books.minTasks` Aufgaben brauchen (Standard 5,
    [R6.8.3](#R6.8.3)), der Zugang frei oder mit Anmeldung ist (`online-free`, `online-login`), es nicht ganz auf
    der Festplatte ist und es etwas anzubieten gibt: das ganze Buch, wo die Bedingungen des Archivs es erlauben,
    sonst benötigte Bilder, die noch nicht auf der Festplatte sind ([R6.8.1](#R6.8.1)). Ein Buch, aus dem die
    Bedingungen nichts herunterzuladen erlauben, wird nie angeboten;
  - das Strom-Archiv bietet keine Bücher an ([R7.8](R7-when-the-agent-works.md#R7.8)).
- **Der Agent bei einer Aufgabe:** zu Beginn einer Aufgabe erfährt der Agent, welche weiteren Aufgaben dasselbe Buch
  brauchen, damit er sie zusammen erledigt: im Briefing beim Buch und in `strom task show` die Zeile „the same book is
  needed by N more tasks: …“. Zuerst offene, dann wartende und zurückgestellte, höchstens 10 Nummern von Aufgaben,
  der Rest als Zahl.
- **Bedienung:** Terminal:
  - `strom task books`: angebotene Bücher; `--min <n>` eine andere Grenze nur für diese Ausgabe (1–999), `--all`
    jedes Buch, das irgendeine Aufgabe braucht, `--json`;
  - `strom task list --book B…`: Aufgaben eines Buchs, offene zuerst, dann zurückgestellte und wartende; mit
    `--state` nur Aufgaben dieses Zustands;
  - Menü **Was wartet**: Taste **k** „Bücher mit den meisten Aufgaben N“; wenn nichts wartet, erscheinen die Bücher
    unter **Nichts wartet.** Der Bildschirm zeigt höchstens 9 Bücher, die übrigen `strom task books`.

  App: Wartet auf Bearbeitung, Gruppen nach Buch und **Schneller durch Herunterladen**
  ([S4.4.4](S4-research-from-the-app.md#S4.4.4), [S4.4.5](S4-research-from-the-app.md#S4.4.5)).
- **Warum:** Bilder gehören zum Buch, nicht zur Aufgabe: ein Ordner und ein Herunterladen dienen allen Aufgaben des
  Buchs.
- **Gilt seit:** Forschung 1.35.0

<!-- zdroj: research:c533bc0e, 198eed31, b1749433 src/core/books.ts needsBooks (open, doing, parked, waiting; ne proposal ani shorterNote), liveBook (mergedInto, retracted), booksOfTask (where B…, awaits.recordset), bookRows (registered, missing jen s images, need = awaits.images bez registrovaných, řazení tasks ↓, waiting ↓, id), offerable (minTasks, DOWNLOADABLE online-free/online-login, missing !== 0, whole nebo range/selected s needCount), tasksOfBook (open, parked, waiting), sameBookLine (SAME_BOOK_IDS_MAX 10) · src/brief/brief.ts sameBookLine u knihy (ne u odhadnutého místa) · src/commands/tasks.ts task books (--min 1–999, --all, --json), task list --book (task.book), taskDetail řádek book · src/cli/menu-waiting.ts booksHere (actsAsArchive → žádné), showBooks (BOOKS_SHOWN 9), ui.wait.c.books · src/cli/menu.ts (Nic nečeká → showBooks) · assets/lang/cs.json ui.wait.c.books, ui.books.* · CHANGELOG.cs.md 1.35.0 „Knihy s nejvíc úkoly“ · dirigent:spec/105-co-nejvic-pomuze K1.1–K1.3 -->

<a id="R6.8.1"></a>
### R6.8.1 Was sich aus einem Buch herunterladen lässt: die Bedingungen des Archivs

Was die Forschung aus einem Buch anbietet, bestimmen die Bedingungen des Archivs. Die Liste der Archive, die der
Stammbaum bei sich hat, gibt beim Archiv an, was der Mensch aus einem Buch von Hand herunterladen darf, mit einem
wörtlichen Zitat der Bedingungen, ihrer Seite oder einer schriftlichen Antwort des Archivs.

- **Prüft der Code:**

  | Bedingungen des Archivs | Was angeboten wird |
  |---|---|
  | das Archiv bietet das ganze Buch an (Schaltfläche, ZIP), oder die Bedingungen erlauben, es herunterzuladen | das ganze Buch |
  | nur ausgewählte Bilder, nie das ganze Buch oder ein wesentlicher Teil davon | nur benötigte Bilder, die nicht auf der Festplatte sind |
  | nichts | nichts, das Buch wird nicht angeboten |
  | die Liste kennt das Archiv nicht | benötigte Bilder, die nicht auf der Festplatte sind |

  - es entscheidet die Adresse des Buchs, sonst die Adresse seines Archivs;
  - die benötigten Bilder kennen nur Aufgaben, die auf Bilder warten. Ein Buch ohne wartende Aufgabe wird daher außer
    bei Archiven, die das ganze Buch erlauben, nicht angeboten.
- **Beispiele aus der Liste:** das ganze Buch: eBadatelna SOA Praha (herunterladen dürfen Registrierte) und
  weitere Archive, deren Bedingungen es erlauben; nur ausgewählte Bilder: DigiArchiv SOA Třeboň (schriftliche
  Antwort des Archivs); nichts: FamilySearch, Archion. Moravský zemský
  archiv hat in der Liste keine Angabe (das wörtliche Zitat fehlt): angeboten werden die benötigten Bilder
  ([R9.10.1](R9-archives.md#R9.10.1)).
- **Grenzen:** die Bedingungen des Archivs gehen dem Angebot vor. Das ganze Buch bieten App und Terminal nur an, wenn
  die Bedingungen es sagen.
- **Ab Forschung 1.40.0** sagt ein Buch auch, wie man es von Hand bekommt (das Feld `get`): **das ganze Buch auf
  einmal**, bei einem Archiv, das es so gibt, „als eine ZIP-Datei nach der Anmeldung im Archiv“ (eBadatelna SOA
  Praha), sonst **Bild für Bild**. Das ganze Buch auf einmal gibt das Archiv nur einem Konto, das es freigegeben hat;
  ob der Mensch eines hat, sagt sein Schalter ([R6.8.5](#R6.8.5)). Ohne ihn: „herunterladen: Bild für Bild – das
  ganze Buch auf einmal mit diesem Konto nicht verfügbar (strom task books whole {Archiv} yes, sobald es das ist)“.
  Ebenso spricht der Eintrag in **Was wartet** einer Aufgabe, die auf Bilder eines Buchs wartet: „Das ganze Buch …
  auf einmal herunterladen als eine ZIP-Datei, nach der Anmeldung im Archiv, in den Ordner … des Eingangs – darin
  sind die Bilder …, die die Aufgabe braucht.“, oder „Bild für Bild speichern (ein Buch auf einmal lässt sich aus
  diesem Archiv jetzt nicht herunterladen): …“.
- **Bedienung:** Terminal: `strom task books --json` (das Feld `download`: `whole`, `range`, `selected`, `none`, und
  das Zitat `downloadTerms`; ab Forschung 1.40.0 `get`: `whole` oder `images`). App: „Ganzes Buch herunterladbar“,
  „Bilder … herunterladbar“, „Ausgewählte Bilder … herunterladbar“ ([S4.4.4](S4-research-from-the-app.md#S4.4.4)).
- **Gilt seit:** Forschung 1.35.0; wie man das Buch bekommt Forschung 1.40.0

<!-- zdroj: research:fd3172b6 assets/archives.json (ebadatelna.soapraha.cz wholeBook zip, login) · src/core/books.ts get (whole | images podle přepínače) · src/core/wholestate.ts · assets/lang/cs.json ui.books.get.*, wait.get.whole*, wait.get.images · strom help task books (97f24e5a) -->
<!-- zdroj: research:b1749433 assets/archives.json wholeBook {how offered|allowed|selected|never, says, from terms|termsPage|reply} (ebadatelna.soapraha.cz offered termsPage; digi.ceskearchivy.cz, www.ceskearchivy.cz selected reply; aron./imgx.vychodoceskearchivy.cz, vychodoceskearchivy.cz, www.landesarchiv-nrw.de, apertus.rlp.de allowed terms; agad.gov.pl, agadd*.home.net.pl allowed reply; familysearch.org, www.archion.de never; mza.cz bez wholeBook) · src/core/terms.ts wholeBookFor · src/core/books.ts downloadOf (b.url, jinak repo.url; bez údaje range), offerable · karta prace/1116-vyzkum-105-knihy-a (V4: čísla snímků znají jen čekající úkoly), -b (MZA bez citace, range) · spec 105 rozhodnutí U1 -->

<a id="R6.8.2"></a>
### R6.8.2 Bilder im Ordner des Buchs

Bilder, die der Mensch in den Ordner eines Buchs im gemeinsamen Ordner speichert, übernimmt strom von selbst, auch
wenn keine Aufgabe auf das Buch wartet. Sie gehören zum Buch, und alle seine Aufgaben lesen sie dann von der
Festplatte.

- **Prüft der Code:**
  - der Ordner ist derselbe wie beim Warten auf Bilder, `inbox/<B… Buchtitel>` ([R9.6](R9-archives.md#R9.6)). Ihn
    legt der Link **Ordner öffnen** aus der App an, ohne Terminal; die Brücke beobachtet nur Ordner, die es schon gibt;
  - Übernahme: sofort, wenn die Brücke zur Strom-App läuft (eine Datei erst nach 3 s ohne Änderung); sonst beim Start
    der nächsten Sitzung; oder mit dem Befehl `strom media add --inbox --waiting`. Zuerst die Ordner wartender
    Aufgaben, dann die Ordner der Bücher;
  - die Nummer des Bildes kommt **nur aus dem Dateinamen** (`40.jpg`), nie aus der Reihenfolge. Eine Datei ohne
    Nummer bleibt im Ordner liegen, und die Ausgabe sagt, wie viele liegen geblieben sind; die übrigen werden
    übernommen. Hat keine Datei eine Nummer, wird nichts übernommen, und die Forschung sagt, wie die Dateien zu
    benennen sind;
  - Dateien JPEG 2000 (`.jp2`) aus dem Portal des Moravský zemský archiv haben im Namen das Bild × 10: strom rechnet
    sie zurück. Eine Zahl, die kein Vielfaches von 10 ist, ist keine Bildnummer, und die Datei bleibt liegen;
  - ein Buch, das ganz auf der Festplatte ist, verschwindet aus dem Angebot. Dateien, die im Ordner liegen und noch
    nicht übernommen sind, zeigt die App als „N Dateien werden übernommen“;
  - eine Kopie vom Dateimanager („33 2.jpg“, „33 kopie.jpg“) ist Bild 33, und eine Datei, die derselbe Scan ist wie
    ein Bild unter einer anderen Nummer, wird daneben als `<Datei>.same-as-M…` abgelegt und gemeldet, nie still
    gelöscht; ebenso wie im Ordner einer wartenden Aufgabe ([R9.6](R9-archives.md#R9.6)).
  - **ab Forschung 1.40.0** wird eine ZIP-Datei des ganzen Buchs, gespeichert in den Ordner eines Buchs oder einer
    wartenden Aufgabe, zuerst in denselben Ordner entpackt, und ihre Bilder werden dann wie die übrigen nach den
    Nummern in ihren Namen übernommen (ein Name, dessen Nummer strom nicht kennt, bleibt liegen und wird gemeldet).
    Entpackt wird nur sicher, sonst gar nicht: ein Name außerhalb des Ordners, mehr als 20 000 Dateien, ein Bild über
    512 MB oder alle zusammen über 32 GB, eine Datei, die weit stärker komprimiert ist, als es bei einem Scan geht
    (ZIP-Bombe), zwei gleiche Namen, eine Datei desselben Namens schon im Ordner, zu wenig Platz auf der Festplatte
    oder ein ZIP, das strom nicht liest (ZIP64, beschädigt), lassen das ganze ZIP liegen, und strom sagt, warum. Vom
    Entpackten nur die Bilder (die Ordner des ZIP flach gemacht, das Übrige weggelassen), nichts wird überschrieben;
    das ZIP geht dann in den Papierkorb des Systems (sonst in den versteckten Ordner `.strom-unpacked/` daneben), nie
    endgültig gelöscht. Ein ZIP, das noch geschrieben wird, wartet.
- **Grenzen:** die Ordner wartender Aufgaben folgen [R9.6](R9-archives.md#R9.6) (dort werden anders benannte Dateien
  auch nach der Reihenfolge nummeriert).
- **Bedienung:** Terminal: `strom media add --inbox --waiting`, der Ordner in `strom task books`. App: **Ordner
  öffnen** beim Buch ([S4.4.4](S4-research-from-the-app.md#S4.4.4)).
- **Gilt seit:** Forschung 1.35.0; ZIP des ganzen Buchs Forschung 1.40.0

<!-- zdroj: research:fd3172b6 src/core/inboxzip.ts (ZIP_IN_MAX_FILES 20 000, ZIP_IN_MAX_FILE 512 MB, ZIP_IN_MAX_TOTAL 32 GB, ZIP_IN_MAX_RATIO 50, ZIP_IN_SPARE, UNPACKED_DIR .strom-unpacked, ZIP_REFUSED, moveToTrash, unsettled) · src/commands/media.ts unpackZips (složky čekajících úkolů i knih), zipLines · src/core/inboxwatch.ts -->
<!-- zdroj: research:b1749433 src/core/inboxwait.ts bookFolders (knihy, které úkoly potřebují, bez čekající složky; nic se nevytváří), imageFileTimesOf (assets/archives.json mza.cz imageFileTimes 10) · edfd2b88 numberBookFiles (jen čísla ze jmen, .jp2 ÷ times, nenásobek → bez čísla, left; žádné číslo → inbox.unnamed), src/commands/media.ts (po čekajících složky knih, book: true, „N file(s) left lying“), src/core/live.ts (live.log) · src/core/inboxwatch.ts (most hlídá i složky knih) · src/commands/links.ts book?tree=&id=&do=folder (mkdir, openForUser, bez terminálu) · src/core/live.ts booksStatus pending · CHANGELOG.cs.md 1.35.0 „Snímky uložené do složky knihy“ · karta prace/1116-vyzkum-105-knihy-c · research:dddeb8a6 numberBookFiles stem = copyless(f), takeFiles same-as (i u knih: asideLine(b, …)) · 18fd10ec -->

<a id="R6.8.3"></a>
### R6.8.3 Einstellungen der Bücher

Ab wie vielen Aufgaben ein Buch angeboten wird und ob die Warteschlange im selben Buch weitermacht, hat jede
Forschung für sich.

- **Prüft der Code:**
  - `books.minTasks`: ab wie vielen Aufgaben ein Buch angeboten wird ([R6.8](#R6.8)). Ganze Zahl von 1 bis 999,
    Standard 5;
  - `queue.sameBook`: `no` (Standard: der Agent bekommt nur einen Satz über die weiteren Aufgaben des Buchs) oder
    `yes` (die Warteschlange nimmt nach einer Sitzung in einem Buch mit Bildern auf der Festplatte zuerst die nächste
    Aufgabe desselben Buchs, [R2.2.4](R2-lines-and-queue.md#R2.2.4));
  - eine Änderung im Terminal zeigt sich in der App und umgekehrt (die App schreibt über die Brücke mit denselben
    Befehlen).
- **Bedienung:** Terminal: `strom config set books.minTasks <1–999> --for-tree`,
  `strom config set queue.sameBook yes|no --for-tree`, der Standardwert `strom config unset … --for-tree`; Menü
  **Einstellungen › Archive › Bücher mit den meisten Aufgaben** (**Ein Buch zum Herunterladen von Hand angeboten ab
  N Aufgaben**, **Die nächste Sitzung im selben Buch**). App: **Forschung für diesen Stammbaum › Bücher**
  ([S4.4.6](S4-research-from-the-app.md#S4.4.6)).
- **Gilt seit:** Forschung 1.35.0

<!-- zdroj: research:b1749433 src/core/config.ts BOOKS_MIN_TASKS 5, BOOKS_MIN_TASKS_MAX 999, SETTINGS books.minTasks, queue.sameBook (tree, no|yes), validace „whole number from 1 to 999“ · src/cli/menu-settings.ts booksSettings (1 ui.books.min, 2 ui.books.same), položka Archivy ui.archives.books (poslední) · src/core/live.ts POST /books (config set/unset --for-tree), booksSettings · assets/lang/cs.json ui.books.settings.title, ui.books.min, ui.books.same · CHANGELOG.cs.md 1.35.0 „Knihy v aplikaci Strom a jejich nastavení“ -->

<a id="R6.8.4"></a>
### R6.8.4 Unter welchem Buch eine Aufgabe wartet

Eine wartende Aufgabe gehört unter das Buch, das durchsucht werden muss, nicht unter das Buch, in dem der Agent die
Spur gefunden hat (eine Notiz in einer Geburtsmatrik, die zu den Trauungen einer anderen Pfarrei führt). Unter diesem
Buch zeigt sie die Strom-App in den Gruppen nach Buch ([S4.4.4](S4-research-from-the-app.md#S4.4.4)), und in seinen
Ordner werden die Bilder für eine Aufgabe gespeichert, die auf eine Website wartet.

- **Prüft der Code:** das Buch einer wartenden Aufgabe, in dieser Reihenfolge:
  1. die Aufgabe wartet auf Bilder mit Nummern (`--images`): das Buch dieser Bilder;
  2. das Buch, das der Agent der Aufgabe gegeben hat (`strom task wait|edit --book B…`);
  3. das einzige Buch, dessen Nummer (B…) im Text dessen steht, worauf die Aufgabe wartet, und das nicht unter den
     Büchern ist, in denen die Aufgabe arbeitet. Bei mehreren Nummern gelten die nächsten Punkte;
  4. die Aufgabe wartet auf eine Website oder auf das Prüfen einer Website (`--kind web`, `--check`), arbeitet in
     einem Buch und nennt daneben in freiem Text einen Ort oder ein Buch, das erst gesucht wird: **ohne Buch** (in der
     App unter **Ohne Buch**). Nummern von Datensätzen (B…, R…) zählen nicht als freier Text;
  5. sonst das einzige Buch, in dem die Aufgabe arbeitet; keines oder mehrere: ohne Buch.
- **Was sich danach richtet:**
  - das Buch des Eintrags in der Strom-App und die Zahlen der Bücher ([R6.8](#R6.8); das Buch aus `--book` zählt
    neben dem Buch, in dem die Aufgabe arbeitet);
  - eine Aufgabe, die auf eine Website wartet: ihr Ordner im gemeinsamen Ordner (in **Was wartet** **Den Ordner
    öffnen**, in der App der Block **Liefern**, [S4.4.7](S4-research-from-the-app.md#S4.4.7)) und die Rückkehr der
    Aufgabe nach dem Speichern von Bildern hinein ([R6.7.2](#R6.7.2)). Eine Aufgabe ohne Buch hat keinen Ordner, und
    der Ordner des Buchs, in dem die Spur gefunden wurde, wird ihr nicht angeboten.
- **Grenzen:**
  - nur für wartende Aufgaben. Warteschlange, offene und zurückgestellte Aufgaben bleiben beim Buch, in dem die
    Aufgabe arbeitet;
  - nichts wird überschrieben: die Punkte 3–5 werden beim Lesen ermittelt, der Text des Wartens und die Antworten der
    Menschen ändern sich nicht;
  - `--book` nur bei einer wartenden Aufgabe und nur mit einem lebenden Buch (ein unbekanntes oder zurückgezogenes ist
    ein Fehler). Mit `--images` nur dasselbe Buch wie bei den Bildern, ein anderes ist ein Fehler. Eine neue
    Einstellung des Wartens löscht `--book` ([R6.2](#R6.2)). Ein älteres strom lässt das Feld, wie es ist.
- **Der Agent bei einer Aufgabe:** `strom task show` zeigt die Zeile `book B… — the book to be searched`. Hat eine
  Aufgabe, die auf eine Website oder auf das Prüfen einer Website wartet, kein Buch, sagt die Ausgabe von
  `strom task wait` dem Agenten, wie er es ihr gibt, sobald es angelegt ist (`strom recordset add`, dann
  `strom task edit T… --book B…`).
- **Nur Methodik:** Leitfaden des Agenten: das Buch zum Durchsuchen, nicht das, in dem die Spur gefunden wurde:
  `--book B…`.
- **Warum:** lieber kein Buch als ein fremdes.
- **Bedienung:** Terminal: `strom task wait T… --kind web --book B… --on "<was>"`, `strom task edit T… --book B…`,
  `strom task show T…`. App: **Wartet auf Bearbeitung**, Gruppen nach Buch
  ([S4.4.4](S4-research-from-the-app.md#S4.4.4)).
- **Gilt seit:** Forschung 1.35.0

<!-- zdroj: research:8d19d4f6 src/core/books.ts waitTarget (jen waiting bez awaits: wait.book → jediné živé B… ve waitingOn mimo where (BOOK_ID_IN) → null pro web/check s jednou knihou ve where a volným textem (RECORD_ID) → undefined), bookOfTask (awaits → waitTarget → jediná kniha where), booksOfTask (+ wait.book u waiting) · src/core/inboxwait.ts webWaitBook, inboxWaitOf (web) · src/commands/media.ts wakeWaiting (web: named || webWaitBook) · src/core/waiting.ts:441 book · src/core/live.ts:2180 · src/commands/tasks.ts waitOptions --book (requireRecord recordset, liveBook → chyba vzatá zpět, s --images jen táž kniha), task edit (jen waiting, task.not-waiting), taskDetail řádek book, task wait řádek pro web/check bez knihy · src/core/model.ts wait.book · assets/method/core.md (locate, request) „The book to search, not the one the trail was found in: `--book B…`.“ · CHANGELOG.cs.md 1.35.0 „Čekající úkol pod knihou, kterou je třeba prohledat“ · dirigent:prace/1117-vyzkum-kniha-cile (Návrh A–F, „lepší žádná kniha než cizí“), 1117-research-kniha-cile -->

<a id="R6.8.5"></a>
### R6.8.5 Ganzes Buch zum Herunterladen: der Schalter der Person und die Korrektur der Aufgaben

Ein Archiv, dessen Bedingungen das ganze Buch auf einmal anbieten oder erlauben (ein ZIP nach der Anmeldung), gibt es
nur einem Konto, das es freigegeben hat. Ob der Mensch eines hat, sagt sein Schalter für das Archiv: er gilt für alle
Bücher des Archivs auf diesem Computer.

- **Prüft der Code:**
  - `strom task books whole <Archiv> yes|no|default`: `no` (nicht herunterladbar) – die Bücher des Archivs Bild für
    Bild; `yes` (herunterladbar) – wieder das ganze Buch auf einmal; `default` – nach den Bedingungen des Archivs
    (herunterladbar). Ohne Wert gibt er aus, was eingestellt ist. Das Archiv ist ein Buch (`B…`), ein Archiv der
    Forschung (`R…`), seine Adresse oder sein Host. Ein Archiv, dessen Bedingungen das ganze Buch nicht anbieten,
    hat nichts einzustellen;
  - der Schalter gehört nur dem Menschen (sein Terminal, das Menü des Stammbaums, die App Strom), nie dem Agenten:
    der Agent liest ihn nur und sagt, wie er sich einstellen lässt. Er wird im Ordner der Benutzereinstellungen neben
    den Erlaubnissen der Archive gespeichert, wohin der Agent nichts schreibt;
  - **Korrektur der Aufgaben** nach dem Umschalten, `strom task books fix <Archiv>`: die wartenden Aufgaben der
    Bücher des Archivs, deren Worte die umgekehrte Art des Herunterladens sagen als die, die der Mensch jetzt hat. Das
    Buch ist herunterladbar: eine Aufgabe, die auf Bilder nach Nummern wartet, bekommt zuerst die Art des ganzen Buchs
    (das ZIP des Buchs enthält sie; sie wartet weiter auf dieselben Bilder). Das Buch ist nicht herunterladbar: eine
    Aufgabe, deren Worte das ganze Buch (ZIP) sagen, bekommt zuerst die Art Bild für Bild. Eine Aufgabe, die auf
    Seiten eines Buchs ohne Bildnummern wartet, bleibt, wie sie ist, und das wird gesagt (welche Bilder das sind, weiß
    strom nicht);
  - ohne `--apply` wird die Korrektur nur gezeigt (kostenlos, nichts wird geschrieben), mit einem Stempel; `--apply`
    schreibt sie in einem Vorgang, mit `--expect <Stempel>` nur dann, wenn sich seit der Vorschau nichts geändert
    hat. `--undo` gibt jeder korrigierten Aufgabe ihre eigenen Worte zurück, wenn sie inzwischen niemand geändert
    hat. `--task` beschränkt die Korrektur auf ausgewählte Aufgaben. Schreiben und zurücknehmen darf nur der Mensch;
  - an der Aufgabe ändert sich nichts anderes: worauf sie wartet, ihr Buch und ihr Ordner.
- **Bedienung:** Terminal: `strom task books whole ebadatelna.soapraha.cz no`, `strom task books fix
  ebadatelna.soapraha.cz`, `--apply`, `--undo`. App: **Forschung für diesen Stammbaum… › Bücher › Ganzes Buch zum
  Herunterladen** ([S4.4.6](S4-research-from-the-app.md#S4.4.6)).
- **Gilt seit:** Forschung 1.40.0

<!-- zdroj: research:fd3172b6 src/core/wholebook.ts (záhlaví: K6.1–K6.4, wholeOfArg B…/R…/adresa/host, WHOLE_WORDS), src/core/wholestate.ts setWhole (core/terms.ts ArchiveRecord.wholeBook, složka nastavení uživatele), src/commands/tasks.ts strom task books whole (yes|no|default, jen člověk) a fix (--apply, --undo, --task, --expect, --dry-run) · src/core/live.ts POST /books/whole, POST /books/fix · strom help task books whole, task books fix (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Celá kniha archivu“ · dirigent:spec/105 U7 -->

<a id="R6.9"></a>
## R6.9 Prüfung, wie das Warten erfasst ist: `strom task audit`

Eine Aufgabe, die auf Bilder wartet, die der Mensch von Hand speichert, kehrt nur dann von selbst in die
Warteschlange zurück, wenn ihr Warten so erfasst ist, wie strom es braucht: Bilder eines Buchs der Forschung nach
Nummern (`--images B…:<Nummern>`) oder nach Buch (`--kind web --book B…`). Ein Buch pro Aufgabe; das Buch ist in der
Forschung erfasst (B…) und hat einen Ordner im gemeinsamen Ordner. `strom task audit` findet wartende
Aufgaben, die anders erfasst sind, und nennt zu jeder eine Korrektur.

- **Prüft der Code:**
  - geprüft werden wartende Aufgaben, die nicht zurückgezogen sind, nicht auf eine Prüfung oder eine Erlaubnis warten
    und nicht auf einen Brief, die Familie oder anderes warten;
  - Befunde:

    | Code | Was falsch ist |
    |---|---|
    | `images-as-text` | die Bilder eines Buchs stehen nur in Worten, ohne Buch und Nummern; auch ein Warten nach Buch, dessen Text genaue Bildnummern dieses Buchs nennt |
    | `several-books` | ein Warten will Bilder aus zwei oder mehr Büchern |
    | `book-unknown` | ein Buch, das die Forschung nicht hat (B…) |
    | `folder-missing` | der Aufgabe fehlt ihr Ordner im gemeinsamen Ordner; nur wenn sich das Warten sonst nicht ändert |

  - eine Schätzung („≈ Bild 160“, „etwa“, „ca.“) ist keine Bildnummer. Wörter für Bilder werden auf Tschechisch,
    Deutsch, Englisch und Polnisch erkannt;
  - zu jedem Befund gibt es die Korrektur, die strom vorschlägt: ganz (`whole`), teilweise (`part`) oder keine
    (`none`, die Korrektur schreibt der Agent), und die genauen Befehle ([R6.9.1](#R6.9.1));
  - liest nur, kostenlos, ohne Netz. Eine Aufgabe, deren Warten der Mensch so gelassen hat, wird nicht aufgeführt
    ([R6.9.1](#R6.9.1)).
- **Der Agent bei einer Aufgabe:** dem Agenten wird der Befund gesagt, wenn er das Warten schreibt, und strom
  schreibt ein solches Warten nicht ([R6.9.2](#R6.9.2)).
- **Bedienung:** Terminal:
  - `strom task audit`: alle wartenden Aufgaben mit Befund; am Ende eine Checkliste für das Warten (`each wait: …`).
    Ohne Befund „every waiting task's wait is as strom needs it“;
  - `strom task audit T…`: eine Aufgabe; `--all` auch die Aufgaben, die der Mensch so gelassen hat; `--json`.

  App: Marke und Korrektur in **Wartet auf Bearbeitung** ([S4.4.8](S4-research-from-the-app.md#S4.4.8)).
- **Gilt seit:** Forschung 1.35.0

<!-- zdroj: research:61c95c53, 1fe47bf3, 15312d00, 6775c199 src/core/taskaudit.ts audited (waiting, ne retracted, awaitsCheck, awaitsPermission, ne letter/family/other), findingsOf (images-as-text, several-books, book-unknown, folder-missing jen se sdílenou schránkou a bez jiného přepisu), fixOf (can whole/part/none), odhad ≈/asi/cca není číslo, slova snímků cs/de/en/pl, WAIT_CHECKLIST · src/commands/tasks.ts task audit (--all, --json, „every waiting task's wait is as strom needs it“, each wait: checklist) · strom help task audit („Reads only, free, no network.“) · CHANGELOG.cs.md 1.35.0 · app:docs/ZADANI_VYZKUM_kontrola-ukolu.md „Odpověď výzkumu (U2)“ · dirigent:spec/109 K1.3 -->

<a id="R6.9.1"></a>
### R6.9.1 Korrektur in einem Schritt und der Weg zurück

Die Korrektur wird in einem Vorgang geschrieben und lässt sich zurücknehmen, solange sich nichts von ihr geändert
hat. Was der Mensch so lassen will, wie es ist, kann er so lassen.

- **Prüft der Code:**
  - `--fix` (Vorgang `task.audit-fix`, ein Commit): die Aufgabe wartet auf Bilder eines Buchs, nach Nummern, sonst
    nach Buch. Jedes weitere Buch bekommt eine eigene Aufgabe mit demselben Was, Warum und Erledigt, wenn, von der
    ursprünglichen abgetrennt. Der Text des Wartens wird so geteilt, dass kein Wort verloren geht: die Überschrift
    einer Liste geht mit jeder Aufgabe, der Schluss und die Teile ohne Buch bleiben bei der ursprünglichen, der
    Eintrag eines Buchs bleibt ganz;
  - ein Buch, das die Forschung nicht hat, bleibt ein Warten in Worten in einer eigenen Aufgabe: zuerst das
    Buch (`strom recordset add`), dann `--images`. Sind alle Bücher unbekannt, ändert strom nichts, und
    die Korrektur schreibt der Agent;
  - die Korrektur legt die Ordner an und übernimmt die Bilder, die schon darin liegen: eine Aufgabe, die alle Bilder
    hat, kehrt in die Warteschlange zurück;
  - `--expect <stamp>`: schreibt nur eine Aufgabe, die so ist wie beim Vorschlag der Korrektur, sonst lehnt es ab
    (`audit.changed`). Eine Aufgabe, die nicht mehr wartet, oder eine Korrektur ohne Änderung wird abgelehnt
    (`audit.none`);
  - `--unfix` (Vorgang `task.audit-unfix`) nimmt die Korrektur zurück, solange sich keine ihrer Aufgaben geändert hat,
    sonst `audit.changed`. Die abgetrennten Aufgaben werden zurückgezogen (nie gelöscht), die ursprüngliche Aufgabe
    wartet genau wie zuvor. Gespeicherte Bilder bleiben registriert;
  - `--keep` (Vorgang `task.audit-keep`): der Mensch lässt das Warten, wie es ist. Nur der Mensch; dem Agenten lehnt
    strom `--keep` und `--unkeep` ab (`audit.person-only`). Es gilt, solange sich das Warten nicht ändert und neue
    Befunde unter denen sind, die der Mensch gelassen hat. Geschrieben wird, wer es gegeben hat und wo (Terminal oder
    App). `--unkeep` (Vorgang `task.audit-unkeep`) nimmt es zurück.
- **Verlauf der Aufgabe:** `strom task show T…` zeigt die Zeile „audit  kept as it is …“ oder „fixed by the audit …
  (T… split off) — undone by strom task audit T… --unfix“. Ab Forschung 1.42.0 ist die Zeit der Korrektur in
  Ortszeit des Computers.
- **App:** die Brücke gibt bei einem wartenden Eintrag den Befund (`audit`: Arten, Korrektur, Stempel), die Vorschau
  der Korrektur (`GET <token>/waiting/<T…>/fix`) und das Schreiben (`POST <token>/waiting/<T…>` mit
  `do: fix|unfix|keep|unkeep` und `expect`), Funktion `tasks.audit`. Das gilt auch im Strom-Archiv
  ([S4.4.8](S4-research-from-the-app.md#S4.4.8), [S4.4.9](S4-research-from-the-app.md#S4.4.9)).
- **Bedienung:** Terminal: `strom task audit T… --fix`, `--unfix`, `--keep`, `--unkeep`, `--expect <stamp>`,
  `--dry-run`. App: **Korrigieren**, **Rückgängig** in der Meldung, **So lassen**.
- **Gilt seit:** Forschung 1.35.0

<!-- zdroj: research:9c8ed4ae src/commands/tasks.ts task show localAt (fixed by the audit místním časem) -->
<!-- zdroj: research:61c95c53, 15312d00, 6775c199 src/core/taskaudit.ts fixOf (wait-images / wait-book, split, left book-unknown, jen neznámé → nic), applyAuditFix (atomicky, expect → audit.changed, bez změn audit.none, before, rozdělení textu, splitFrom, op task.audit-fix), takeWaiting, sealAuditFix, undoAuditFix (audit.changed, dropped + retracted, original přesně, snímky zůstanou, op task.audit-unfix), keepAudit (auditKept at, by, givenIn, kinds, wait; podmnožina druhů; op task.audit-keep / task.audit-unkeep) · src/commands/tasks.ts task audit (--fix, --unfix, --keep, --unkeep, --expect jen s fix/keep, audit.person-only, STROM_FOR_APP → by app), task show řádky audit · strom help task audit · app:docs/ZADANI_VYZKUM_kontrola-ukolu.md „Odpověď výzkumu (U2)“ (most, kódy 409/404/503/423/507, i v archivu) · dirigent:spec/109 K1.5 -->

<a id="R6.9.2"></a>
### R6.9.2 Das Warten wird nicht falsch geschrieben, und der Agent erfährt es

Strom schreibt kein Warten mit Befund und sagt dem Agenten, was an der Aufgabe noch nicht so ist, wie es sein soll.

- **Prüft der Code:**
  - `strom task wait` und `strom task edit` mit `--on`, `--kind`, `--url` oder `--book` lehnen ein Warten mit Befund
    ab (`task.wait-images`) und geben die genauen Befehle. Ein fehlender Ordner wird nicht abgelehnt;
  - nach `strom task wait` bekommt der Agent die Zeile „check the task's wait: …“ mit einer Checkliste, wenn das
    Warten noch nicht so ist, wie es sein soll. `strom task park`, dessen Grund Bilder eines Buchs der Forschung
    nennt, sagt dem Agenten, dass von Hand gespeicherte Bilder ein Warten sind, kein Zurückstellen, mit dem genauen
    Befehl;
  - `strom session close` sagt dasselbe für die Aufgaben der Sitzung (`--json`: `audit`); `strom session finish`
    nicht;
  - `strom chat --task T…` beginnt bei einer Aufgabe mit Befund für den Agenten mit dem Satz „Ihr Warten ist nicht
    so geschrieben, wie strom es braucht (…). Führe `strom task audit T…` aus, schlage mir die Korrektur vor und
    schreibe sie erst, wenn ich hier zugestimmt habe.“
- **Grenzen:** der Agent schreibt die Korrektur erst nach der Zustimmung des Menschen im Gespräch. Das Warten so
  lassen, wie es ist, darf nur der Mensch ([R6.9.1](#R6.9.1)).
- **Bedienung:** Terminal: `strom task wait`, `strom task edit`, `strom task park`, `strom session close`,
  `strom chat --task T…`. App: **Mit Agent besprechen** bei einem Befund
  ([S4.4.8](S4-research-from-the-app.md#S4.4.8)).
- **Gilt seit:** Forschung 1.35.0

<!-- zdroj: research:61c95c53, 15312d00 src/core/taskaudit.ts refuseWait (task.wait-images, kromě folder-missing, waitCommands), WAIT_CHECKLIST · src/commands/tasks.ts checkWaitLine, parkedForImages · src/commands/session.ts:373 session close (check of each wait, --json audit) · assets/lang/cs.json ui.chat.task.audit.say, ui.chat.task.audit.images/books/unknown/folder.say · CHANGELOG.cs.md 1.35.0 · app:docs/ZADANI_VYZKUM_kontrola-ukolu.md „Odpověď výzkumu (U2)“ K1.1, K1.2, V11 · dirigent:spec/109 K1.1, K1.2 -->
