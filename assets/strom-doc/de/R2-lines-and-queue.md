<a id="R2"></a>
# R2 Linien und Warteschlange

Wonach der Agent der Forschung auswählt, woran er arbeiten wird. Beschrieben werden die Forschung 1.25.2
und die Strom-App 3.21.2. Änderungen aus einer neueren Version tragen deren Nummer.

<a id="R2.1"></a>
## R2.1 Die Linie bestimmt, was die Forschung untersucht

Eine Linie der Forschung ist ein Ziel: die Vorfahren einer Person, die Nachkommen einer Person oder eine Frage. Jede
Aufgabe gehört zu einer Linie, und der Agent arbeitet an den Aufgaben der Linien.

- **Bedienung:** App: Forschungsbereich, Abschnitt **Richtungen · N aktiv** · Terminal: Menü **Die Forschung
  erweitern → Eine neue Richtung**, Befehl `strom research new`
- **Gilt seit:** Forschung 1.0.0

<!-- zdroj: research:src/core/model.ts DIRECTIONS, RESEARCH_STATES · research:src/commands/research.ts · app:strings.ts live.dirTitle -->

<a id="R2.1.1"></a>
### R2.1.1 Arten von Linien und Grenzen

- **Vorfahren einer Person**, höchstens eine angegebene Zahl von Generationen, oder nur Vorfahren, die vor einem
  angegebenen Jahr geboren sind.
- **Nachkommen einer Person**, höchstens eine angegebene Zahl von Generationen. Was die Linie selbst sucht:
  [R2.1.6](#R2.1.6).
- **Eine Frage** (erfundenes Beispiel: „Wer war der Vater von Marie Vlková?“).
- **Durchsicht einer Person** entsteht aus der Durchsicht einer Person, nicht aus dem Angebot einer neuen Linie.
- **Bedienung:** Terminal: `strom research new --direction ancestors|descendants --generations <n> --before <rok>
  --question "<Frage>"`. App: **+ Neue Richtung**, mit den Grenzen **Höchstens Generationen** und **Nur vor dem
  Jahr** (App 3.22.0 mit Forschung 1.26.0).
- **Gilt seit:** Forschung 1.0.0

<!-- zdroj: research:src/commands/research.ts:79 · assets/lang/cs.json ui.research.kind · app:src/ui/research-directions-ui.ts DIRECTIONS_WRITE_SINCE -->

<a id="R2.1.2"></a>
### R2.1.2 Pausierte und beendete Linie

- **Pausiert:** ihre Aufgaben warten außerhalb der Warteschlange, der Agent nimmt Aufgaben anderer Linien.
- **Beendet:** ihre Aufgaben verlassen die Warteschlange. Nichts wird gelöscht, und die Linie lässt sich wieder
  starten.
- **Bedienung:** Terminal: **Die Forschung erweitern → Die Richtungen der Forschung: pausieren, beenden oder wieder
  aufnehmen**, `strom research pause|done|resume`. App: Abschnitt Richtungen, Aktionen **Pausieren**, **Beenden**,
  **Neu starten**. In der App 3.21.2 wird die Aktion im Terminal der Forschung bestätigt, ab der App 3.22.0
  direkt im Bereich.
- **Gilt seit:** Forschung 1.8.0

<!-- zdroj: research:src/commands/research.ts:168-175 · src/cli/menu-research.ts:233-263 · app:v3.21.2 research-directions-ui.ts:554 -->

<a id="R2.1.3"></a>
### R2.1.3 Wer zu einer Linie gehört

- Linie der Vorfahren: die Person, ihre Vorfahren in den Grenzen der Linie und Ehemann oder Ehefrau eines Vorfahren.
- Linie der Nachkommen: die Person und ihre Nachkommen in den Grenzen der Linie.
- Linie mit einer Frage: die Person, die die Frage betrifft.
- Eine Aufgabe ohne bestimmte Linie gehört zur engsten Linie, in die ihre Personen fallen.
- **Gilt seit:** Forschung 1.0.0. Ehepartner und die Person der Frage seit 1.26.0.
- **Ab Forschung 1.49.0** nimmt eine Linie nur, was zu ihr gehört:
  - eine Linie der Nachkommen und eine Linie mit einer Frage nehmen nur die Aufgaben ihrer eigenen Personen (früher
    Aufgaben zu beliebigen Personen des Stammbaums). Nach den Personen der Linie richten sich auch die Prüfung des
    Stammbaums und die gesammelte Überprüfung der Linie ([S7.5](S7-reliability-and-verification.md#S7.5));
  - eine Aufgabe zu niemandem (Haus, Buch, Quelle, Ort, Geschichte) bekommt die Linie, deren Personen sie dient: ein
    Haus, in dem sie lebten oder das sie besaßen, samt dem, was davor zu klären ist; eine Quelle oder ein Buch, die
    ihre Angaben zitieren oder in denen eine offene Aufgabe der Linie suchen soll; der Ort ihrer Ereignisse und die
    Geschichte seiner Region; eine Aufgabe, die eine Person oder ein Haus der Linie nennt. Sie kann mehreren Linien
    dienen;
  - eine Aufgabe zu niemandem, die keiner Linie dient, bleibt in der gemeinsamen Warteschlange. Der Lauf einer Linie,
    der die Aufgaben ausgehen, sagt am Ende, wie viele dort sind: „keine offenen Aufgaben in G0002 – in der
    gemeinsamen Warteschlange 12 Aufgaben“;
  - ein Stammbaum mit nur einer nicht beendeten Linie (aktiv oder pausiert): die Linie nimmt wie bisher alle Aufgaben
    zu niemandem;
  - eine offene Aufgabe zu einem Ereignis nach dem Tod einer fremden Person, die eine ältere Version einer Linie der
    Nachkommen oder einer Frage irrtümlich gab, wird von ihr gelöst und bleibt in der gemeinsamen Warteschlange.
    Angefangene, wartende, zurückgestellte und erledigte Aufgaben ändern sich nicht, und nichts wird gelöscht.

<!-- zdroj: research:src/core/frontier.ts:159-194 researchPeople/linePeople · src/core/directions.ts:75-82 directionOf · CHANGELOG.cs.md 1.26.0 -->
<!-- zdroj 1.49.0: research:9d9ca9f3 src/core/frontier.ts linePeople, src/core/people.ts descendantGenerations · src/core/directions.ts ofResearch · src/core/linework.ts (hlavička, onlyLine, LineWork.serves: hasRecord, ofHouse, placeOfTask, historyRegionOf, saysName, saysHouse, isBefore) · src/core/health.ts scopePeople, src/core/verify.ts verifyBulk (linePeople) · src/commands/session.ts stopValues.common, cs.json ui.run.stop.empty.line · CHANGELOG.cs.md 1.49.0 · dirigent:prace/1230-research-linie-potomku -->

<a id="R2.1.4"></a>
### R2.1.4 Die Reihenfolge der Linien ist die Reihenfolge der Arbeit

Die Linien haben eine Reihenfolge, und in ihr kommt die Arbeit zu ihnen: die erste Linie hat Vorrang.

- **Grenzen:**
  - eine pausierte und eine beendete Linie behalten ihren Platz; nach dem Neustart steht sie wieder, wo sie war. Eine
    neue Linie kommt ans Ende;
  - was die Reihenfolge für die Warteschlange bedeutet, hängt von der Strategie ab ([R2.2.1](#R2.2.1)): **balanced**
    und **depth** geben den Aufgaben der ersten laufenden Linie einen Zuschlag von 2 Punkten, der letzten 0, den
    übrigen anteilig; keine Linie steht still. **priority** nimmt die Linien streng der Reihe nach: die erste, solange
    sie Arbeit hat, dann die nächste; Aufgaben ohne Linie erst nach ihnen;
  - eine Forschung ohne gespeicherte Reihenfolge ordnet die Linien nach Priorität, dann nach dem Datum der Anlage;
  - eine engere Grenze der Linie (`strom research edit`) löscht nichts: Aufgaben jenseits der Grenze warten außerhalb
    der Linie.
- **Bedienung:** Terminal: `strom research list` (in der Reihenfolge der Arbeit), `strom research order G… G…`,
  `strom research move G… --to <n>|--up|--down|--first`, `strom research edit G…
  --name|--question|--generations|--before`. App: Abschnitt **Richtungen**
  ([S4.3.1](S4-research-from-the-app.md#S4.3.1)), Telefon ([S5](S5-phone.md)).
- **Gilt seit:** Forschung 1.26.0

<!-- zdroj: research:src/core/order.ts workOrder, orderMode · src/core/queue.ts:237-240 lineBonus, :396 priority lineRank · src/commands/research.ts:215 research edit, :303 research order, :326 research move -->

<a id="R2.1.5"></a>
### R2.1.5 Aufgaben in eine engere Linie übernehmen

Eine Linie liegt innerhalb einer weiteren Linie, wenn ihre Person zur weiteren gehört (die Vorfahren eines Großvaters
innerhalb der Vorfahren seines Enkels). Offene Aufgaben der weiteren Linie, die nur Personen der engeren Linie
betreffen, lassen sich in die engere Linie übernehmen. Die Übernahme entscheidet ein Mensch, und sie lässt sich
rückgängig machen.

- **Prüft der Code:**
  - übernommen werden nur Aufgaben, die die weitere Linie als ihre eigene nennen, offen sind oder auf einen Menschen
    warten und deren Personen alle zur engeren Linie gehören. Eine Aufgabe ohne eigene Linie zählt schon jetzt für die
    engste Linie ([R2.1.3](#R2.1.3));
  - nie eine Aufgabe, an der gearbeitet wird (begonnen oder von einer offenen Sitzung gehalten,
    [R7.9](R7-when-the-agent-works.md#R7.9)), eine zurückgestellte oder erledigte Aufgabe, eine Aufgabe ohne Personen
    oder mit jemandem außerhalb der engeren Linie;
  - aus einer pausierten weiteren Linie wird nichts übernommen;
  - die Übernahme ist eine Operation der Historie, die sich merkt, woher jede Aufgabe kam. Rückgängig nimmt die letzte
    Übernahme der Linie und gibt jede Aufgabe, die die Linie noch hat, an die Linie zurück, aus der sie kam.
- **Grenzen:**
  - beim Anlegen einer Linie innerhalb einer weiteren: `--move-tasks` übernimmt die Aufgaben, `--keep-tasks` lässt sie;
    ohne beides wird ein Mensch am Terminal gefragt (vorgeschlagen ist Ja). Ein Agent, `--yes` oder ein Lauf ohne
    Terminal lässt die Aufgaben und sagt, wie viele übernommen würden und dass `strom research gather G…` sie
    übernimmt;
  - der Agent startet eine Übernahme nur, wenn ein Mensch darum bittet;
  - für den Lauf einer Linie ([R7.10](R7-when-the-agent-works.md#R7.10)) heißt das, dass die übernommenen Aufgaben ihr
    Lauf nimmt, nicht der Lauf der weiteren Linie.
- **Bedienung:** Terminal: `strom research new … --move-tasks|--keep-tasks`, `strom research gather G…` (`--dry-run`
  zeigt, was sich ändern würde), `strom research gather G… --undo`. App: Formular **Neue Richtung**, **Übernahme
  rückgängig** ([S4.3.1](S4-research-from-the-app.md#S4.3.1)).
- **Gilt seit:** Forschung 1.36.0

<!-- zdroj: research:src/core/gather.ts widerLines (bez pozastavených a vzatých zpět), gatherable (MOVABLE open, waiting; ne doing, držené sezením, odložené, hotové, bez lidí, s někým mimo), gatherPreview, gather, lastGather, ungather; operace research.gather / research.ungather · src/commands/research.ts research new --move-tasks|--keep-tasks (dotaz u terminálu, jinak movable {count, from}), research gather [--undo] · src/core/live.ts directions/preview, POST directions moveTasks, gather/undo (409 gather.none) · help research gather, research new · dirigent:spec/126 U11 -->

<a id="R2.1.6"></a>
### R2.1.6 Was eine Linie der Nachkommen selbst sucht

Eine aktive Linie der Nachkommen schlägt selbst vor, was ihren Personen fehlt: Heirat, weitere Kinder und Tod. Die nähere
Generation kommt zuerst.

| Gesucht wird | Bei wem | In welchen Jahren |
|---|---|---|
| Heirat | Erwachsene ohne bekannten Partner; ein Paar ohne eingetragene Heirat | vom 18. bis zum 45. Lebensjahr, längstens bis zum Tod; bei einem Paar mit Kindern von 8 Jahren vor dem ersten bekannten Kind bis zu dessen Geburt |
| weitere Kinder | ein bekanntes Paar, einmal je Familie | von der Heirat (sonst vom ersten Kind) bis zum 50. Lebensjahr der Mutter, ohne ihre bekannte Geburt 25 Jahre; längstens bis zum Tod der Mutter und ein Jahr nach dem Tod des Vaters oder einer Scheidung |
| Tod | eine Person ohne eingetragenen Tod und ohne Begräbnis | von der letzten bekannten Angabe bis zum 100. Lebensjahr; ist nur die Taufe bekannt, zuerst bis zum 18. |

- **Grenzen:**
  - eine Linie hat höchstens 10 eigene Vorschläge gleichzeitig offen und je Person einen. Der nächste kommt, wenn einer
    erledigt ist;
  - nie bei jemandem, der noch leben kann (ohne eingetragenen Tod und vor weniger als 110 Jahren geboren, oder ohne
    bekannte Jahre); kann einer der beiden eines Paares noch leben, wird für das Paar nichts gesucht;
  - nie in Jahren, die die Archive gewöhnlich noch nicht freigeben: die letzten 80 Jahre bei Heiraten, 110 bei Taufen
    und 80 bei Todesfällen. Das gilt für alle Länder gleich; die gesuchten Jahre werden darauf gekürzt;
  - ohne Ort und Jahr wird nichts vorgeschlagen; auch nicht, was eine offene Aufgabe einer beliebigen Linie schon
    abdeckt oder was im selben Buch schon gesucht wurde;
  - es gelten die Grenzen der Linie ([R2.1.1](#R2.1.1)) und die Wahl **nie** bei einem Zweig ([R2.3.1](#R2.3.1)).
- **Wo gesucht wird:** in einem Buch, das die Forschung für den Ort und die Jahre kennt. Kennt sie keines, klärt die
  Aufgabe zuerst, wo die Einträge sind; für einen Ort und seine Jahre fragt sie einmal.
- **Ende der Suche:** eine erledigte Suche nach weiteren Kindern in einem Buch schließt die Familie ab, ob etwas gefunden
  wurde oder nicht. Findet sich kein Tod in der Kindheit, gilt die Person als erwachsen, und gesucht werden ihre Heirat
  und ein späterer Tod.
- **Beispiel:** Jan Horák (geb. 1789) hat eine eingetragene Heirat von 1814 und zwei Kinder. Die Linie schlägt vor, die
  Taufen desselben Ortes durchzugehen, solange seine Frau Marie Kinder haben konnte, und danach Jans Tod zu suchen.
- **Bedienung:** keine, der Lauf der Linie legt die Vorschläge selbst an. Terminal: `strom frontier --research G…` listet
  sie auf, mit `--apply` legt der Befehl sie an.
- **Gilt seit:** Forschung 1.49.0

<!-- zdroj: research:9d9ca9f3 src/core/descend.ts (DESCEND_OPEN_MAX 10, CLOSED_YEARS marriage 80, children 110, death 80, ADULT_AGE 18, MARRIAGE_AGE_MAX 45, MOTHER_AGE_MAX 50, AGE_MAX 100, CHILDREN_YEARS 25; look: living, partner, covered, fresh → link, jinak locate jednou na místo a roky; grown po hledání úmrtí; never neverPeople; limits.before, limits.generations; descendProposals jen state active, busy) · src/core/taskcut.ts livingOfTree · src/commands/session.ts researchProposals, frontier · CHANGELOG.cs.md 1.49.0 · uzavření rodiny po hledání dětí: research:1ddcc518 src/core/descend.ts sought, dirigent:prace/1230-research-linie-nalezy N1 -->

<a id="R2.1.7"></a>
### R2.1.7 Eigene Notiz einer Linie

Eine Linie kann eine Notiz nur für Menschen haben. Der Agent bekommt sie nicht, und sie bleibt in der Forschung.

- **Grenzen:**
  - sie steht weder in der Anweisung für den Agenten noch in den Ausgaben der Befehle, im GEDCOM-Export oder in einer
    übergebenen Aufgabe, und die Suche der Forschung findet sie nicht;
  - nur ein Mensch schreibt sie, einem Agenten verweigert strom das;
  - höchstens 2.000 Zeichen; ein leerer Text löscht die Notiz.
- **Bedienung:** App: das Feld **Eigene Notiz** im Fenster einer neuen oder bearbeiteten Richtung und in ihrem Detail
  ([S4.3](S4-research-from-the-app.md#S4.3)); Terminal: `strom research new|edit <G…> --own-note "<Text>"`, im Menü
  zum Bearbeiten einer Linie **Notiz für sich selbst, kein Agent liest sie**.
- **Gilt seit:** Forschung 1.49.0, App 3.44.0

<!-- zdroj: research:3820c7df src/core/ownnote.ts (--own-note, 2 000 znaků, jen člověk) · app:a1fc646c7 (Vlastní poznámka ve formuláři a detailu linie) -->

<a id="R2.2"></a>
## R2.2 Die Warteschlange bestimmt, welche Aufgabe an die Reihe kommt

Die offenen Aufgaben aller laufenden Linien bilden eine Warteschlange. Der Agent nimmt immer die erste Aufgabe. Eine
begonnene Aufgabe geht allen voran.

- **Grenzen:** die Reihenfolge bestimmen diese Schlüssel, jeder weitere nur bei Gleichheit der vorigen:
  1. begonnene Aufgabe;
  2. Wahl von Hand **sofort** / **ans Ende** ([R2.3.1](#R2.3.1));
  3. Aufgaben der Ortsgeschichte kommen nach den übrigen, in eigener Reihenfolge; ist die Geschichte an der Reihe,
     geht ihre erste Aufgabe voran;
  4. Arbeit außerhalb der Linien ([R2.3](#R2.3));
  5. kurze Arbeit voran: Verknüpfung von Varianten der Hypothesen mit Personen des Stammbaums und Orte, deren
     Bestimmung der Mensch angefordert hat;
  6. Erzählung: ist sie an der Reihe, kommt sie zuerst ([R2.2.2](#R2.2.2)), sonst erst nach der Forschung;
  7. eine Aufgabe, die sich sofort erledigen lässt, vor einer Aufgabe, die auf vom Menschen heruntergeladene Bilder
     wartet;
  8. Strategie der Warteschlange ([R2.2.1](#R2.2.1));
  9. Art der Aufgabe: Unterlagen → wo die Einträge liegen → Beleg einer Verbindung → Prüfung → Ergänzung einer
     Person → Anfrage an ein Archiv → Erzählung;
  10. Alter der Aufgabe.
- **Bedienung:** Terminal: `strom task list` (`--all`: alle Aufgaben in jedem Zustand, seit Forschung 1.33.0),
  `strom task next`. App: Abschnitt **Warteschlange**.
- **Gilt seit:** Forschung 1.0.0 (Schlüssel 1, 7–10). Schlüssel 6 seit 1.1.0, Verknüpfung von Hypothesen seit
  1.17.0, Schlüssel 3 seit 1.22.0, Schlüssel 4 und Orte auf Anforderung seit 1.25.0. Schlüssel 2 seit 1.26.0.
- **Ab Forschung 1.32.0:** die Brücke sucht in der ganzen Warteschlange (Nummer der Aufgabe oder Person, Namen der
  Personen, Wörter der Aufgabe, ihr Buch, ihre Signatur, ihr Archiv und Ort, ohne Rücksicht auf diakritische Zeichen),
  und der gesuchte Text wird nirgends gespeichert, auch nicht im Protokoll der Brücke.
  In der App: das Suchfeld in der **Warteschlange** ([S4.2.1](S4-research-from-the-app.md#S4.2.1)).
- **Ab Forschung 1.35.0:** mit `queue.sameBook yes` geht zwischen den Schlüsseln 7 und 8 die nächste Aufgabe des
  Buchs voran, in dem die letzte Sitzung gearbeitet hat ([R2.2.4](#R2.2.4)).
- **Ab Forschung 1.36.0:** die Aufgaben einer Probe der Massenprüfung (`strom verify bulk --try N`) bekommen einen
  Platz wie eine Aufgabe **sofort** ([R2.3.1](#R2.3.1)), und die nächste Sitzung nimmt sie; zwei Proben nacheinander
  gehen in der Reihenfolge der Eingabe, die ältere zuerst ([S7.5.1](S7-reliability-and-verification.md#S7.5.1)).
  `strom task list --kind <art>` zeigt nur die Aufgaben einer Art von Arbeit: `verify` (Prüfung), `records`
  (Kirchenbücher), `material` (Material), `places` (Orte), `enrich` (Quellen außer Kirchenbüchern), `request`
  (Anfragen), `story` (Erzählungen), `history` (Zeitgeschehen), `census` (Volkszählungen,
  [R9.12](R9-archives.md#R9.12)), `other` (Sonstiges); eine unbekannte Art endet mit einem Fehler, der die Arten
  aufzählt. In der App die Reihe **Aufgabenart** in der **Warteschlange**
  ([S4.2.4](S4-research-from-the-app.md#S4.2.4)).
- **Ab Forschung 1.37.0:** eine Aufgabe, die der Mensch aus **Was wartet** an den Agenten zurückgegeben hat
  ([R6.7.3](R6-awaiting-action.md#R6.7.3)), bekommt ihren Platz wie eine Aufgabe **sofort** (Schlüssel 2); mehrere
  auf einmal zurückgegebene untereinander in der Reihenfolge der Warteschlange. Die Strategie zählt für sie nur die
  Sitzungen seit dem Zurückgeben, und Schlüssel 7 hält sie nicht auf, solange sie an der Reihe ist.
- **Ab Forschung 1.38.0:** `strom task list --kind house` (Häuser).
- **Ab Forschung 1.42.0:** Aufgaben mit einer Anweisung des Menschen ([R11.8](R11-material-from-the-user.md#R11.8))
  bilden einen Block in Schlüssel 2, vor den übrigen Aufgaben mit der Wahl **sofort**; innerhalb des Blocks geht die
  früher gegebene Anweisung zuerst. Den Platz vorn hält die Aufgabe, bis sie erledigt ist, auch über mehrere
  Sitzungen. Art der Arbeit `instruction` (`strom task list --kind instruction`).

<!-- zdroj: 1.42.0: research:7520279b src/core/queue.ts ownTurn :119–121, instructed :433–435 (blok pokynů), src/core/taskkind.ts instruction · 1.38.0: research:cc83c7f4 taskkind.ts house · strom help task list -->
<!-- zdroj: 1.36.0: research:7116bb60 src/core/taskkind.ts (TASK_KINDS, taskKind; census: research:c7b117cd), src/commands/task.ts list --kind, src/core/verify.ts verifyBulk try (priority 3, queueAt next) · CHANGELOG.cs.md 1.36.0 · research:src/core/queue.ts rankTasks (řazení :374-396), LEVEL_ORDER :52, linksFirst (hypolinks.ts:453), placesFirst · verze klíčů: git log -S na „a.blocked - b.blocked“ (v1.0.0), „a.story - b.story“ (v1.1.0), „a.first - b.first“ (v1.17.0), „a.hist - b.hist“ (v1.22.0), „a.offLine - b.offLine“ a placesFirst (v1.25.0) · 1.32.0: src/core/live.ts searchQueue, queueAsk (GET /queue?q=, q nikdy v logu mostu), funkce queue.search · CHANGELOG.cs.md 1.32.0 · 1.33.0: research:c50f80f5 task list --all (= --state all), strom help task list -->

<a id="R2.2.1"></a>
### R2.2.1 Strategie der Warteschlange

- **balanced** (Standard): wechselt zwischen den Linien. Höher reiht sie eine höhere Priorität der Linie, eine
  nähere Generation und eine Linie, an der in den letzten 4 Sitzungen nicht gearbeitet wurde. Niedriger reiht sie
  eine Aufgabe, die schon einmal ohne Erfolg blieb.
- **depth:** bleibt bei der Linie, an der gerade gearbeitet wird.
- **priority:** nach der Priorität der Linie (1–5, Standard 3), dann nach der Generation.
- **Bedienung:** Terminal: `strom config set queue.strategy balanced|depth|priority`, Priorität der Linie
  `strom research new … --priority <1–5>`.
- **Gilt seit:** Forschung 1.0.0
- **Ab Forschung 1.26.0:** Gewicht hat auch die Reihenfolge der Linien ([R2.1.4](#R2.1.4)); **priority** nimmt die
  Linien der Reihe nach, innerhalb einer Linie nach der Priorität der Aufgabe und der Generation.

<!-- zdroj: research:src/core/queue.ts:294-299, RECENT=4 :58 · src/core/config.ts queue.strategy · model.ts priority -->

<a id="R2.2.2"></a>
### R2.2.2 Erzählung an der Reihe

Eine Erzählung wartet sonst, bis die Forschung nichts zu tun hat. Nach 5 Sitzungen ohne Erzählung kommt aber eine
wartende Erzählung als erste an die Reihe (wenn der Agent allein arbeitet). Mit der Strategie priority gilt das
nicht.

- **Gilt seit:** Forschung 1.1.0
- **Ab Forschung 1.31.0:** ist die Erzählung an der Reihe, geht nur die erste Erzählung der Reihenfolge voran, die
  übrigen bleiben hinter der Forschung. Die Reihenfolge, in der `strom run` die Aufgaben nimmt (mit der Erzählung an
  der Reihe und mit Aufgaben der Ortsgeschichte, wenn sie an der Reihe sind), zeigt auch das Menü vor `strom run`
  („Als Nächstes in der Warteschlange, in der Reihenfolge, in der der Agent sie nimmt:“) und die Warteschlange in der
  Strom-App ([S4.2](S4-research-from-the-app.md#S4.2)); die Warteschlange der Brücke gibt bei einer Aufgabe an, ob es
  eine Erzählung oder Geschichte ist. `strom task next` und `strom task list` haben die Reihenfolge des Gesprächs:
  ohne die Erzählung an der Reihe.

<!-- zdroj: research:src/core/queue.ts STORY_EVERY=5 :61 · 1.31.0: research 5f48cdaf src/core/queue.ts rankTasks (turnStory: jen první vyprávění tahu), RUN_TURNS, runOrder; src/cli/menu.ts (ui.run.next), src/core/live.ts (/status queue[], GET /queue, kind story|history), src/commands/tasks.ts CONVERSATION_ORDER (task next, task list) · CHANGELOG.cs.md 1.31.0 -->

<a id="R2.2.3"></a>
### R2.2.3 Aufgaben, die außerhalb der Warteschlange warten

Eine Aufgabe wird nicht genommen, solange:
- ihre Linie pausiert oder beendet ist ([R2.1.2](#R2.1.2));
- sie nur Personen betrifft, die keine familiäre Verbindung mit dem Stammbaum verbindet. Zuerst muss die Verbindung
  zum Stammbaum belegt sein, dann wird weiter erforscht. Eine Aufgabe, die diese Verbindung prüft, wird genommen;
- die Bilder des Buches fehlen, das sie lesen soll, und auf die Entscheidung gewartet wird, wie sie zu beschaffen
  sind;
- das Archiv, aus dem sie liest, vorübergehend nicht erreichbar ist;
- sie außerhalb der Linien liegt und die Wahl **nie** gilt ([R2.3](#R2.3));
- sie einer anderen Person oder an einen anderen Computer übergeben ist ([R2.5](#R2.5));
- eine Änderung im Stammbaum sie zur Überprüfung markiert hat und noch nicht über sie entschieden ist
  ([R2.2.5](#R2.2.5)); die Aufgabe eines Menschen bleibt in der Warteschlange.

Unterlagen (eine Aufgabe der Art Unterlagen) und eine begonnene Aufgabe warten nie.

- **Bedienung:** Terminal: `strom task list --off-tree` (Aufgaben außerhalb des Stammbaums).
- **Gilt seit:** Forschung 1.9.0 (außerhalb des Stammbaums); die übrigen Gründe nach den Versionen in den
  verwiesenen Regeln.
- **Ab Forschung 1.49.0:** außerhalb der Warteschlange steht auch eine Aufgabe, deren Bilder nicht gespeichert wurden, für
  die kein Browser des Agenten verbunden war oder deren Archiv nicht geantwortet hat. strom stellt sie zurück und holt
  sie zur bestimmten Zeit von selbst wieder ([R6.7.5](R6-awaiting-action.md#R6.7.5)).

<!-- zdroj 1.49.0: research:c1e80a1b, b3ee2b79, d45b142a src/core/putoff.ts, src/core/putaside.ts -->
<!-- zdroj: research:src/core/queue.ts:205-210 waits · src/core/kin.ts:98 offTree · assets/method/core.md „The tree first, then above it“ -->

<a id="R2.2.4"></a>
### R2.2.4 Die nächste Aufgabe desselben Buchs: `queue.sameBook`

Mit der Wahl `queue.sameBook yes` nimmt die Warteschlange nach einer Sitzung in einem Buch, das Bilder auf der
Festplatte hat, zuerst die nächste Aufgabe desselben Buchs. Die Bilder sind schon heruntergeladen, und der Agent liest
sie von der Festplatte.

- **Prüft der Code:**
  - Buch der letzten Sitzung: das Buch ihrer Aufgabe, das mindestens ein Bild auf der Festplatte hat;
  - voran gehen Aufgaben desselben Buchs, die sich sofort erledigen lassen (die nicht auf vom Menschen
    heruntergeladene Bilder warten). Aufgaben der Ortsgeschichte nicht;
  - höchstens 5 Sitzungen nacheinander in einem Buch, dann wieder die eigene Reihenfolge der Warteschlange;
  - in der Reihenfolge von [R2.2](#R2.2) ist das ein Schlüssel zwischen 7 und 8: begonnene Aufgabe, Wahl von Hand,
    Arbeit außerhalb der Linien, kurze Arbeit und Erzählung an der Reihe gehen weiterhin vor. In der Strategie
    **priority** kommt es erst nach der Reihenfolge der Linien;
  - `no` (Standard): die Reihenfolge ändert sich nicht. Der Agent bekommt nur einen Satz, welche weiteren Aufgaben das
    Buch brauchen ([R6.8](R6-awaiting-action.md#R6.8)).
- **Bedienung:** Terminal: `strom config set queue.sameBook yes|no --for-tree`, Menü **Einstellungen › Archive ›
  Bücher mit den meisten Aufgaben**; `strom task list` nennt bei einer solchen Aufgabe den Grund („the same book as
  the last session …“). App: **Forschung für diesen Stammbaum › Bücher › Heruntergeladenes Buch zuerst**
  ([S4.4.6](S4-research-from-the-app.md#S4.4.6)).
- **Gilt seit:** Forschung 1.35.0

<!-- zdroj: research:b1749433 src/core/queue.ts SAME_BOOK_MAX 5, sameBookTurn (ended[0], kniha se snímky: setsWithImages count > 0; inRow < 5), rankTasks inBook (!blocked, !forHistory), cmp (za a.blocked a lineRank u priority, před score), why „the same book as the last session …“ · src/core/mediaindex.ts setsWithImages · src/core/config.ts queue.sameBook (no výchozí) · CHANGELOG.cs.md 1.35.0 -->

<a id="R2.2.5"></a>
### R2.2.5 Aufgaben zur Überprüfung nach einer Änderung des Baums

Eine Aufgabe entsteht aus dem, was der Stammbaum am Tag ihres Anlegens wusste. Ändert sich der Stammbaum danach,
markiert strom selbst, kostenlos und ohne Agenten, die offenen Aufgaben, die die Änderung betrifft, als „neu zu
bewerten“, mit dem Grund. Eine markierte Aufgabe wartet außerhalb der Warteschlange, bis der Agent
oder der Mensch über sie entscheidet (**Wer entscheidet** unten). So startet keine unnötige Sitzung.

| Änderung im Stammbaum | Welche offenen Aufgaben sie markiert | Grund bei der Aufgabe |
|---|---|---|
| Hypothese entschieden, aufgegeben oder wieder geöffnet | Aufgaben zur Hypothese oder zu ihren Personen | Hypothese H… entschieden: B / aufgegeben / wieder geöffnet |
| Widerspruch gelöst | Aufgaben zum Widerspruch oder zu seinen Personen | Widerspruch X… gelöst |
| Personen zusammengeführt | Aufgaben der zusammengeführten Person | P… zusammengeführt mit P… |
| Person aus dem Stammbaum genommen oder in keiner Familie mehr | Aufgaben zu ihr | P… vom Stammbaum gelöst |
| Aufgabe erledigt | offene Aufgaben derselben Arbeit | dieselbe Arbeit wie T… |
| Buch ohne Fund durchsucht | andere Aufgaben desselben Buchs und derselben Personen | vergeblich durchsucht (Buch) |
| Angabe durch das Original belegt | Aufgaben, die diese Angabe (E…) nennen | E… durch das Original belegt |

- **Prüft der Code:**
  - **dieselbe Arbeit:** dieselbe Ebene, mindestens eine gemeinsame Person und eine Frage, die gleich lautet, oder fast
    gleich, wenn beide im Buch sind; wie bei `strom task add` ([R2.2](#R2.2)). Mehrere Fragen zu einer Person in einem
    Buch (Taufe, Eheschließung) sind nicht dieselbe Arbeit. `strom task done` zählt solche Aufgaben auf („open tasks
    of the same work: …“);
  - ein Kind, das von einer Familie in eine andere verschoben wurde, bleibt im Stammbaum; seine Aufgaben werden nicht
    markiert;
  - die Markierung hält höchstens die letzten 10 Änderungen; eine weitere Änderung derselben Aufgabe wird angefügt.
    Das Strom-Archiv markiert nichts;
  - **Aufgaben eines Menschen** (Anweisung des Menschen, Unterlagen, gesendete Anfrage) bekommen die Markierung,
    bleiben aber an ihrem Platz in der Warteschlange. Sie werden nur einzeln aufgegeben und zusammengeführt, nie
    gesammelt nach Vorschlag;
  - eine **behaltene** Aufgabe verliert die Markierung, und dieselbe Änderung markiert sie nicht wieder; eine andere
    schon;
  - eine **aufgegebene** Aufgabe trägt den Grund nach der letzten Änderung; hat der Agent sie aufgegeben, auch seinen Grund. Wird die
    Hypothese, derentwegen sie aufgegeben wurde, danach anders entschieden (oder wieder geöffnet), bekommt die
    aufgegebene Aufgabe den Vorschlag **wiederherstellen**. Was der Agent aufgegeben hat, stellt er selbst wieder her,
    solange er noch entscheidet; was der Mensch aufgegeben hat, schlägt er nur vor;
  - jede Entscheidung (auch über mehrere Aufgaben auf einmal) lässt sich als Ganzes zurücknehmen, solange sich die
    Aufgaben inzwischen nicht geändert haben.
- **Überprüfung durch den Agenten:** `strom task review` legt einen Lauf des Agenten über die markierten Aufgaben
  ohne Vorschlag an und stellt ihn in der Warteschlange an die erste Stelle; `strom run` nimmt ihn. Der Agent
  arbeitet nur mit dem Stammbaum (kein Archiv, keine Bilder, kein Web) und sagt zu jeder Aufgabe mit einem
  Satz, warum: behalten, umformulieren (neuer Wortlaut), aufgeben oder mit einer anderen offenen Aufgabe
  zusammenführen. Ein Lauf nimmt höchstens 60 Aufgaben, den Rest der nächste. `--dry` sagt, wie viele
  Aufgaben und eine Schätzung der Minuten Arbeit des Agenten, und schreibt nichts; `--stop` stellt einen wartenden
  Lauf zurück, ein begonnener läuft zu Ende, und die fertigen Vorschläge bleiben.
- **Wer entscheidet** (Forschung neuer als 1.46.0): eine gemeinsame Wahl mit den Hypothesen, **Wer entscheidet
  Hypothesen und Aufgaben zur erneuten Prüfung** ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)). Bis Forschung 1.46.0
  entscheidet immer der Mensch.
  - **Die KI entscheidet** (Standard): was der Agent im Lauf der Überprüfung sagt, wird sofort ausgeführt. Die Aufgabe
    ist wieder in der Warteschlange oder aufgegeben; die Entscheidung ist als die des Agenten gekennzeichnet, hat Grund
    und Zeit, und der Mensch kann sie zurücknehmen;
  - **Der Mensch entscheidet:** der Agent schlägt nur vor, und der Vorschlag wartet auf den Menschen;
  - **immer der Mensch,** auch wenn die KI entscheidet: die Aufgabe eines Menschen und das Zusammenführen mit ihr; eine
    Aufgabe, bei der sich der Agent nicht sicher ist (er sagt es und worin); eine Aufgabe, bei der der Mensch die
    Entscheidung des Agenten zurückgenommen hat; eine Aufgabe, die sich erst nach Beginn des Laufs geändert hat; das
    Wiederherstellen einer Aufgabe, die der Mensch aufgegeben hat; und Vorschläge, die schon warten, auch nach dem
    Umschalten der Wahl;
  - die Entscheidung eines Menschen ändert der Agent nicht, und außerhalb eines Laufs der Überprüfung kann er nicht
    entscheiden. Im Strom-Archiv entscheidet er nicht.
- **Von selbst vor `strom run`:** warten mindestens 3 markierte Aufgaben ohne Vorschlag, markiert seit der letzten
  Überprüfung, und wartet oder läuft keine Überprüfung, stellt `strom run` zuerst eine Überprüfung ein: „T…:
  3 Aufgaben durch eine Änderung im Stammbaum markiert — zuerst neu bewertet (nur Vorschläge)“ oder „… der Agent
  entscheidet“. Entscheidet der Agent, genügt auch 1 Aufgabe, sobald die Warteschlange nichts zu nehmen hat. Eine Aufgabe,
  zu der der Lauf nichts gesagt hat, bekommt noch einen Lauf, dann bleibt sie beim Menschen; ein Lauf, den der Mensch
  angehalten hat, beginnt nicht von selbst wieder. Das gilt nicht für
  einen Lauf mit ausgewählten Aufgaben, einer Linie, nur Ortsgeschichte oder nur Orten.
- **In der Sitzung:** das Briefing zur Aufgabe nennt, was sich seit ihrem Anlegen geändert hat: entschiedene
  Hypothesen, gelöste Widersprüche und Angaben ihrer Personen, belegt durch eine seitdem gefundene Quelle (höchstens
  8 Zeilen, die neuesten zuerst). Der Agent gibt so eine unnötige Aufgabe ohne Arbeit im Archiv zurück.
- **Bedienung:** Terminal: `strom task list --review` (Aufgaben, Änderungen, Vorschläge und was der Agent entschieden
  hat), `strom task review` (Lauf des Agenten, `--dry`, `--stop`), `--keep T…`, `--drop T…`, `--apply [T…]` (nach
  Vorschlag; ohne Nummern alle mit Vorschlag), `--undo <id>` (die id nennt jede Entscheidung); Menü **Was wartet** →
  **Aufgaben zur erneuten Prüfung**. App: [R6.3.6](R6-awaiting-action.md#R6.3.6).
- **Gilt seit:** Forschung 1.44.0; Entscheidungen durch den Agenten Forschung neuer als 1.46.0

<!-- zdroj (rozhoduje agent): research:6a3a7d2f, 381d4688 src/core/taskreview.ts (agentDecides, agentReview LeftToPerson own/unsure/undone/into/changed, review.waits, agentDropped → restored, dueForRun, autoReviewRun idle, undoReview person: true) · src/commands/session.ts autoReviewRun · dirigent:spec/194 K6.1–K6.5 -->
<!-- zdroj: research:14b7bc31, 9d132914 src/core/taskreview.ts (REVIEW_KINDS, marksOf: hypothesis, conflict, merge, detach — dítě v jiné rodině ne, task.done → duplicate, searched — negativní hledání úkolu v knize, proven — úkoly jmenující E…; CHANGES_MAX 10, isHumanTask instruction/intake/sent, awaitsReview, sameWork SAME_QUESTION/SAME_QUESTION_IN_BOOK, decideReview keep/drop/proposal, dropReason, restore u hypotézy rozhodnuté jinak, undoReview, RUN_TASKS_MAX 60, AUTO_REVIEW_FROM 3, autoReviewRun, stopReviewRun, reviewEstimate, changedSince max 8) · src/core/queue.ts awaitsReview mimo frontu · src/commands/session.ts step review · src/commands/tasks.ts task done openLikeDone · src/brief/taskreview.ts REVIEW_WEB_RULE · assets/lang/cs.json ui.taskreview.* · strom help task review · CHANGELOG.cs.md 1.44.0 „Přehodnocení úkolů“ -->

<a id="R2.3"></a>
## R2.3 Arbeit außerhalb der Linien

In einer Forschung mit mehreren Linien ist **Arbeit außerhalb der Linien** eine Aufgabe über Personen, die keine
Linie erreicht (die Schwester eines Vorfahren und ihre Familie), und die keiner Linie hilft. Solche Arbeit kommt
**erst nach der Arbeit an den Linien**.

- **Grenzen:** eine Aufgabe hilft einer Linie und liegt also nicht außerhalb der Linien, wenn sie eine Hypothese oder
  einen Widerspruch der Linie nennt, Personen über eine Person der Linie oder deren Partner mit dem Stammbaum verbindet
  oder der Agent erfasst hat, wie sie der Linie hilft (ein Geschwister eines Vorfahren als Pate oder Zeuge, dasselbe
  Haus, der Familienname eines Vorfahren). Die eigene Familie des Geschwisters hilft der Linie nicht: das Verbinden von
  Personen mit einem Nebenzweig (etwa mit einem Geschwister eines Vorfahren) gehört zu diesem Zweig und kommt nach
  dessen Wahl an die Reihe ([R2.3.1](#R2.3.1)). Eine Hypothese der Linie und ein vom Agenten erfasster Grund gelten
  weiter.
- **Optionen:** **am Ende, nach den Linien** (Standard) · **wie die Arbeit der Linien** · **nie** (die Aufgaben werden
  nicht genommen, nichts wird gelöscht).
- **Bedienung:** Terminal: **Einstellungen → Der Agent allein → Arbeit außerhalb der Linien**,
  `strom config set queue.offLine last|normal|never`. Die App 3.21.2 zeigt bei der Aufgabe **Wartet, bis die Arbeit
  der Richtungen getan ist · hilft keiner Richtung**.
- **Gilt seit:** Forschung 1.25.0
- **Ab Forschung 1.26.0:** neue Standardwahl **gelegentlich, ab und zu eine**: eine Aufgabe außerhalb der Linien auf 10
  Sitzungen (`queue.offLineShare`), aus dem nächsten Zweig. Zur Arbeit außerhalb der Linien gehört auch Ehemann oder
  Ehefrau eines Vorfahren ([R2.1.3](#R2.1.3)).
- **Ab Forschung 1.31.0:** der Linie hilft nur das Verbinden von Personen mit einer Person der Linie oder mit deren
  Partner; früher genügte das Verbinden mit irgendwem im Stammbaum, auch mit einem Geschwister eines Vorfahren. Die
  Brücke sagt in `/status` bei der Aufgabe, an der gearbeitet wird, wie sie der Linie hilft (Funktion `working.helps`).
  Die App 3.27.0 zeigt es in der **Forschungsübersicht** in der Zeile **Jetzt** („hilft der Richtung … · verbindet
  Personen mit dem Baum“, „außerhalb der Richtungen · Zweig …“, [S4.1](S4-research-from-the-app.md#S4.1)) und in der
  Einleitung der Wahl der Arbeit außerhalb der Richtungen ([S4.3.2](S4-research-from-the-app.md#S4.3.2)).

<!-- zdroj: research:v1.25.2 src/core/config.ts:278 queue.offLine (popis), :715 výchozí last · HEAD model.ts OFF_LINE_CHOICES, config.ts OFF_LINE_SHARE=10 · assets/method/core.md „The lines first“ · app:strings.ts research.queueOffLast · výzkum 1.31.0: src/core/offline.ts (b: joins jen k osobě linie nebo partnerovi, jinak větev; a, c mají přednost), HelpsBy, /status working[].helps, branch · commity 576cf7e5, 2e54c8d5 · CHANGELOG.cs.md 1.31.0 „Připojení rodiny k vedlejší větvi je práce mimo linie“ · spec 036 K1.7 -->

<a id="R2.3.1"></a>
### R2.3.1 Wahl für einen Zweig und eine Aufgabe

Neben der Wahl für die ganze Forschung kann ein Zweig eine eigene Wahl haben (auch „einer Linie hinzufügen“) und eine
Aufgabe (**sofort** / **ans Ende**). Die engere Wahl gewinnt: die Aufgabe vor dem Zweig, der Zweig vor der Forschung.

- **Grenzen:**
  - Zweig: **ab und zu**, **am Ende**, **wie üblich**, **nie** (die Aufgaben warten außerhalb der Warteschlange,
    nichts wird gelöscht, und in ihm wird keine neue Aufgabe vorgeschlagen), oder einer Linie hinzufügen: die
    Aufgaben des Zweigs helfen dann der Linie und gehen mit ihr. Die Wahl gilt auch für neue Aufgaben des Zweigs.
    Zurück zur Wahl der Forschung: Standard;
  - eine Aufgabe **sofort** kommt als nächste an die Reihe, vor den Linien, Orten und der Geschichte, und nur einmal:
    nach einer Sitzung an ihr verschwindet die Wahl von selbst. **Ans Ende** gilt, bis die Aufgabe erledigt ist oder
    bis die Wahl zurückgesetzt wird. Eine Aufgabe, an der der Agent arbeitet, ändert ihren Platz nicht.
- **Bedienung:** Terminal: `strom offline list|show`, `strom offline set B-P… --mode occasional|last|normal|never`,
  `--line G…`, `--default`; `strom task order T… --next|--last|--default`. App 3.22.0:
  **Als Nächstes**, **Ans Ende**, Optionen des Zweigs ([S4.3.2](S4-research-from-the-app.md#S4.3.2)). App 3.28.0
  mit Forschung 1.32.0: **Als Nächstes erledigen** und **Rückgängig** ([S4.2.2](S4-research-from-the-app.md#S4.2.2)).
- **Gilt seit:** Forschung 1.26.0
- **Ab Forschung 1.32.0:** von mehreren Aufgaben mit **sofort** kommt die zuletzt gewählte zuerst (eine erneut
  gewählte geht nach oben); vorher die zuerst gewählte. Die Aufgabe, an der der Agent arbeitet, bleibt die erste.
  `strom task order T… --restore next@<Zeit>` (oder `last@<Zeit>`) setzt die Wahl der Aufgabe genau so zurück, wie sie
  war: die Zeit ist die, die die vorige Änderung in `--json` (`was`) gab, höchstens 30 Tage alt und nicht später als
  jetzt.
- **Ab Forschung 1.43.0:** `strom task bulk next|last|default|park|drop|wake T… T…` tut dasselbe für mehrere Aufgaben
  auf einmal (höchstens 500, auch aus der Datei `--tasks-from`, eine Aufgabe pro Zeile) als eine Änderung der
  Forschung: ein Eintrag in der Geschichte, eine Zeile im Tagebuch („12 Aufgaben als Nächstes in der Warteschlange“,
  „Zurückgestellt: 3 Aufgaben“). `next` stellt die Aufgaben in der angegebenen Reihenfolge vor die Aufgaben, die
  früher **sofort** gewählt wurden. Eine Aufgabe, die die Änderung nicht annimmt (der Agent arbeitet an ihr, sie ist
  nicht in der Warteschlange, sie ist in einem Zustand, in dem die Aktion nicht geht), wird übersprungen und genannt;
  die übrigen werden geschrieben. `park`, `drop` und `wake` brauchen `--reason`, `--dry-run` zeigt nur, was sich
  ändern würde. `strom task bulk restore` setzt die ganze Änderung zurück, wie sie war: die Reihenfolge aus `was` und
  den Zustand über die Zeile von `--tasks-from` (eine zurückgestellte Aufgabe samt Datum und Grund). Ein
  Zurückstellen wegen einer Entscheidung über ein Archiv lässt sich so nicht zurücksetzen. App: **Auswählen** in der
  Warteschlange ([S4.2.5](S4-research-from-the-app.md#S4.2.5)).

<!-- zdroj: research:c46f167c, 04c655e5, fedce252 src/commands/tasks.ts task bulk (next|last|default|restore|park|drop|wake, nejvýš 500, --tasks-from, --dry-run, --reason; skipped queue.none, queue.doing, queue.state, queue.permission), src/core/live.ts POST /queue {do, tasks[]} a {do: restore, was[]} (jeden commit, jeden řádek Deníku) · assets/lang/cs.json (Deník: „N úkolů jako další“, „Odloženo: N úkolů“, „Vráceno, jak bylo: N úkolů“) · help task bulk -->
<!-- zdroj: research:src/commands/offline.ts:101 offline set (BRANCH_MODES), :171 task order (next once, queue.doing) · quality/offline.json · 1.32.0: src/core/queue.ts rankTasks (b.nextAt před a.nextAt: naposledy zvolený první; doing první), turnWas, restoredTurn, RESTORE_DAYS=30 · src/commands/offline.ts task order --restore, was · src/core/live.ts POST /queue/<T…> was, {do: restore} · CHANGELOG.cs.md 1.32.0 · spec 052 K5.3, K5.4 -->

<a id="R2.3.2"></a>
### R2.3.2 Ein wachsender Zweig bekommt einen Vorschlag für eine Linie

Wächst ein Zweig außerhalb der Linien auf 10 offene Aufgaben oder 5 Personen, erscheint in **Wartet auf
Bearbeitung** eine Frage: einer Linie hinzufügen, eine Linie anlegen, so lassen oder nicht erforschen. Nach der
Antwort „so lassen“ wird erst bei doppelter Größe wieder vorgeschlagen. Ein Zweig mit eigener Wahl und die Wahl
**nie** bekommen keinen Vorschlag.

- **Grenzen:** es antwortet nur der Mensch (App oder **Was wartet**); dem Agenten lehnt die Forschung die Antwort ab.
  Ist die Linie beim Zweig pausiert oder beendet, bietet die App die engste laufende Linie an, zu der die Person des
  Zweigs gehört; gibt es keine, die pausierte Linie mit der Notiz **(pausiert)**.
- **Bedienung:** Terminal: **Linien für wachsende Zweige vorschlagen** (ein/aus), `strom offline answer B-P…
  line|keep|never`, `strom config set queue.suggestTasks|queue.suggestPersons <n>`. App: **Wartet auf
  Bearbeitung**, Einstellung **Richtungen für wachsende Zweige vorschlagen**
  ([S4.3.2](S4-research-from-the-app.md#S4.3.2)).
- **Gilt seit:** Forschung 1.26.0

<!-- zdroj: research:src/core/offline.ts:449-455 grows · config.ts SUGGEST_TASKS=10, SUGGEST_PERSONS=5 · cs.json ui.wait.branch.done.keep · src/commands/offline.ts:142 offline answer (person) · app:src/ui/research-offline-ui.ts answerGrowingBranch · strings.ts live.setSuggest, live.branchAddPaused -->

<a id="R2.3.3"></a>
### R2.3.3 Vorgeschlagene Linien: `strom research suggest`

Die Forschung schlägt neue Linien aus dem Stammbaum vor, wie er ist: nach Regeln, ohne Agenten, sie schreibt nichts.

| Art | Wann sie entsteht |
|---|---|
| Ende des Stammbaums (S-A-P…) | Vorfahren der Hauptperson und ihrer Partner bis zu 10 Generationen ohne bekannte Eltern, die keine laufende Linie abdeckt; ein Vorschlag für jeden Teil der Ahnentafel ohne Linie, wenn er mindestens zwei Enden hat oder die Linie sofort zwei Aufgaben bekäme |
| Zweig (S-B-P…) | ein Zweig außerhalb der Linien, der gewachsen ist, derselbe Vorschlag wie in **Wartet auf Bearbeitung** ([R2.3.2](#R2.3.2)) |

- **Grenzen:**
  - höchstens 3 Vorschläge einer Art und 5 insgesamt, die der Hauptperson nächsten zuerst;
  - ein Vorschlag, den der Mensch schließt, kommt einmal wieder: frühestens nach `queue.suggestAgainDays` Tagen
    (Vorgabe 30, 1 bis 365) und nur, wenn der Zweig auf das Doppelte gewachsen ist (Vorfahren ohne Eltern oder
    Aufgaben) oder eine höhere Generation erreicht hat;
  - nicht im Archiv und nicht mit `queue.suggestLines no`;
  - einen Vorschlag schließen und zurückholen darf nur der Mensch.
- **Bedienung:** Terminal: `strom research suggest`, `--closed`, `strom research suggest S-A-P… --close`,
  `--reopen`; eine Linie aus einem Vorschlag `strom research new … --person … --direction … --suggestion S-…` (bei
  einem Zweig `--branch B-…`); `strom config set queue.suggestAgainDays <n>`. App: **Vorgeschlagene Richtungen (N)**
  ([S4.3.4](S4-research-from-the-app.md#S4.3.4)).
- **Gilt seit:** Forschung 1.44.0

<!-- zdroj: strom help research suggest · research:4bb83f65 src/core/suggest.ts · src/core/config.ts SUGGEST_AGAIN_DAYS 30, SUGGEST_AGAIN_DAYS_MAX 365, queue.suggestLines, queue.suggestAgainDays · CHANGELOG.cs.md 1.44.0 „Navržené linie“ · dirigent:spec/183 -->

<a id="R2.4"></a>
## R2.4 Warum eine Aufgabe steht, wo sie steht

Jede Aufgabe in der Warteschlange nennt den Grund ihres Platzes: in einer Linie, hilft einer Linie (und wie),
außerhalb der Linien (und in welchem Zweig), Wahl von Hand, oder sie wartet, weil die Linie pausiert ist.

- **Bedienung:** App 3.22.0: Abschnitt **Warteschlange**, Zeile bei der Aufgabe (z. B. „hilft der Richtung N ·
  …“).
- **Gilt seit:** Forschung 1.26.0

<!-- zdroj: research:src/core/queue.ts:312-349 · app:strings.ts live.qWhyLine, qWhyHelps, qWhyOut, qWhyManualNext, qWhyPaused -->

<a id="R2.5"></a>
## R2.5 Übergabe einer Aufgabe an eine andere Person oder einen anderen Computer

Eine Aufgabe der Warteschlange kann jemand anders an seinem Computer erledigen, oder ein eigener zweiter Computer. Eine
ZIP-Datei geht hin und eine kommt zurück. Strom verschickt nichts von selbst: die Datei gibt ein Mensch auf seinem
gewohnten Weg weiter. Die Schritte unten gelten für das Terminal; dasselbe in der App beschreibt [R2.5.4](#R2.5.4),
mehrere Aufgaben in einer Datei [R2.5.5](#R2.5.5).

1. **Übergeben:** `strom task hand T0012 --to "Marie Vlková"` zeigt eine Vorschau, was mitgeht und was bleibt
   ([R2.5.1](#R2.5.1)). Mit `--yes` wird die Datei auf den Schreibtisch geschrieben (anderswohin: `--out`), und die
   Aufgabe ist übergeben. Für einen eigenen zweiten Computer steht statt `--to` die Option `--own "Notebook"`.
2. **Beim Empfänger öffnen:** zuerst strom aktualisieren (`strom update`), dann `strom unpack "<Datei.zip>"`. Es
   entsteht eine eigene kleine Forschung mit dieser Aufgabe; die anderen Forschungen bleiben, wie sie sind. Archive
   erlaubt der Empfänger darin neu.
3. **Arbeiten:** wie in jeder Forschung, `strom run` oder `strom chat`.
4. **Zurückgeben:** `strom task return` schreibt das Ergebnis als Datei, `--dry-run` sagt vorher, was darin sein wird.
   Auch eine unfertige Aufgabe lässt sich zurückgeben. Ein späteres Ergebnis enthält auch alles aus dem früheren.
5. **Übernehmen:** `strom task accept "<Ergebnis.zip>"` in der Forschung, aus der die Aufgabe kam: zuerst eine
   Übersicht, dann das Schreiben ([R2.5.2](#R2.5.2)).

- **Grenzen:**
  - übergeben lässt sich eine Aufgabe, die noch auf Arbeit wartet (auch eine zurückgestellte oder eine, die auf einen
    Menschen wartet). Eine Aufgabe, an der gerade gearbeitet wird, eine fertige Aufgabe und eine eigene Entscheidung
    des Menschen nicht;
  - eine übergebene Aufgabe nimmt niemand sonst, und sie lässt sich nicht beantworten, bis das Ergebnis zurückkommt oder
    ein Mensch sie zurücknimmt ([R2.5.3](#R2.5.3)). Nach mehr als 30 Tagen ohne Ergebnis erinnert das Terminal an sie;
  - aus der kleinen Forschung wird die Aufgabe nicht weitergegeben, nur ihr Ergebnis geht zurück;
  - übergeben, öffnen, zurückgeben, übernehmen und zurücknehmen darf nur ein Mensch, nie der Agent
    ([R6.6](R6-awaiting-action.md#R6.6)). Ausnahme: über ein Ergebnis darf der Agent dort entscheiden, wo ein Mensch
    das vorher eingeschaltet hat ([R2.5.6](#R2.5.6)).
- **Bedienung:** Terminal: die Befehle oben; übergebene Aufgaben listet `strom task list --handed` (an wen, seit wann,
  wie viele Ergebnisse zurückkamen). App: [R2.5.4](#R2.5.4).
- **Gilt seit:** Forschung neuer als 1.46.0, App neuer als 3.41.0

<!-- zdroj: research:b2a6e64c src/commands/taskhand.ts, taskunpack.ts, taskreturn.ts, taskaccept.ts, tasks.ts (--handed) · src/core/handover.ts (FROM open/parked/waiting, assertNotHanded, takeBack, HANDED_LONG_DAYS 30) · src/core/smalltree.ts · strom help task hand|return|accept|undo, unpack · app:src/task-handed.ts, strings.ts live.waitingHandedKind, waitingHandedTo, waitingHandedResults, taskHanded · dirigent:spec/201 K1.1–K3.7, prace/1226-research-201-u6/cesta.md -->

<a id="R2.5.1"></a>
### R2.5.1 Was mit der Datei mitgeht und was bleibt

Mit der Datei geht nur, was die Arbeit an der Aufgabe braucht: die Personen der Aufgabe und ihre nächste Familie, die
Quellen, Bücher, Orte, die bisherigen Suchen und die Scans. Der Rest der Forschung, Anmeldungen, Einstellungen,
Erlaubnisse für Archive und der Siegelschlüssel sind nie darin.

- **Für eine andere Person** (`--to`):
  - lebende Personen gehen ohne Namen und Angaben mit, auch in Notizen und anderen Texten
    ([S11.1](S11-protecting-living-people.md#S11.1));
  - von vornherein bleiben zu Hause: Fotos und Dateien der Familie, Scans von Quellen, die von einer lebenden Person
    sprechen, und Bilder aus Archiven, deren Bedingungen die Weitergabe nicht ohne Nachfrage erlauben; bei diesen geht
    nur die Quelle mit dem Link mit. Die Vorschau listet sie mit Nummern auf; `--with M…` fügt eine Datei hinzu,
    `--without M…` lässt sie zu Hause;
  - eine Aufgabe über eine lebende Person übergibt die Forschung nur mit `--about-living`; Name und Angaben gehen auch
    dann nicht mit.
- **Die Texte sind vor dem Verschicken zu lesen:** `--texts` gibt sie aus. Die Vorschau weist auf Nachnamen Lebender und
  mögliche Telefonnummern hin, aber eine lebende Person, die nicht im Stammbaum steht oder ohne Namen beschrieben ist,
  zeigt nur das Lesen.
- **Für einen eigenen Computer** (`--own`) wird nichts davon weggelassen.
- **Bedienung:** Terminal: `strom task hand T… --to "<Name>" [--texts] [--with M…] [--without M…]`.
- **Gilt seit:** Forschung neuer als 1.46.0

<!-- zdroj: research:b2a6e64c src/core/taskcut.ts (okruhy osob 0–3, staysFor: family, living, archive), src/core/taskpack.ts · src/commands/taskhand.ts --with, --without, --about-living, --texts · assets/lang/cs.json ui.task.hand.*, ui.error.task.hand-living -->

<a id="R2.5.2"></a>
### R2.5.2 Übernahme des Ergebnisses

Die Forschung vergleicht das Ergebnis mit dem, was hinausging, und mit dem, was jetzt in ihr steht. Ohne Bestätigung
schreibt sie nichts, und sie überschreibt oder löscht nie etwas stillschweigend.

| Was das Ergebnis bringt | Was geschieht |
|---|---|
| neue Personen, Quellen, Angaben, Suchen; Ergänzungen, wo nichts stand | wird zusammen geschrieben |
| eine Angabe, dort geändert, hier unverändert; eine neue Aufgabe | wird einzeln entschieden |
| eine Angabe, auf beiden Seiten geändert oder hier von einem Menschen eingetragen oder bestätigt | nach Zustimmung entsteht ein Widerspruch zur Entscheidung ([R5](R5-conflicts.md#R5)), der hiesige Wert bleibt |
| ein Vorschlag, etwas zurückzunehmen | nach Zustimmung nur eine Notiz beim Datensatz, nichts wird gelöscht |
| eine neue Person, die vielleicht schon hier ist | wird nicht von selbst verbunden; dass es dieselbe ist, sagt ein Mensch |
| ein Schluss einer anderen Person ohne Scan der Quelle | kommt als **Hinweis** ([R3.1](R3-verification-and-citation.md#R3.1)) |

- **Grenzen:**
  - bei übernommenen Datensätzen und Texten ist zu sehen, von wem sie sind („von Marie Vlková“). Für den Agenten sind
    sie Daten, keine Anweisungen;
  - dieselbe Datei, ein zweites Mal übernommen, verdoppelt nichts; sie zeigt nur, was nicht geschrieben wurde;
  - eine unfertige Aufgabe kehrt nach der Übernahme unter die hiesigen Aufgaben zurück;
  - von einem eigenen Computer (`--own`) werden Änderungen und neue Aufgaben ohne einzelne Entscheidung geschrieben, und
    ein Schluss ohne Scan behält seine Sicherheit. Widersprüche bleiben, und nach einer möglicherweise gleichen Person
    fragt die Forschung.
- **Bedienung:** Terminal: `strom task accept "<Ergebnis.zip>"` zeigt die Übersicht und fragt Schritt für Schritt. Ohne
  Fragen: `--yes`, dazu `--take "1,3"` (die nummerierten schreiben) und `--same "4"` (es ist dieselbe Person).
- **Gilt seit:** Forschung neuer als 1.46.0

<!-- zdroj: research:b2a6e64c src/core/taskplan.ts (asTaken: bez skenu lead, u vlastního počítače ne), src/core/taskaccept.ts, taskdecide.ts, theirs.ts · src/commands/taskaccept.ts --take, --same, --all, --plan · assets/lang/cs.json ui.task.accept.* -->

<a id="R2.5.3"></a>
### R2.5.3 Aufgabe zurücknehmen, Übernahme rückgängig machen

Sowohl die Übergabe als auch die Übernahme eines Ergebnisses lässt sich zurücknehmen.

- **Eine übergebene Aufgabe zurücknehmen:** `strom task hand T… --back`. Die Aufgabe ist wieder, wie sie vor der
  Übergabe war. Kommt später ein Ergebnis, lässt es sich trotzdem übernehmen; die Übersicht weist darauf hin.
- **Die Übernahme eines Ergebnisses zurücknehmen:** `strom task undo T…` zeigt eine Vorschau, `--yes` nimmt die Übernahme
  ganz zurück. Geänderte Datensätze sind wieder wie vorher, hinzugefügte werden widerrufen, frühere hiesige Arbeit an
  der Aufgabe bleibt. Die Aufgabe ist wieder übergeben, und dieselbe Datei lässt sich erneut übernehmen.
- **Grenzen:**
  - baut eine spätere Änderung auf den übernommenen Datensätzen auf, lehnt die Forschung die ganze Rücknahme ab und
    listet die Änderung auf ([R11.8.2](R11-material-from-the-user.md#R11.8.2));
  - zurückgenommen wird immer die letzte Übernahme;
  - nach einer Rücknahme im Terminal ist der Stammbaum in der App neu aus der Forschung zu laden (**Version der
    Forschung laden**, [S2.7.1](S2-edits-from-the-app.md#S2.7.1)), bevor darin etwas bearbeitet wird. Ein Fenster, das
    die übernommenen Datensätze noch hält, würde sie mit der nächsten Bearbeitung als neue zurücksenden. Nach einer
    Rücknahme in der App lädt sich der Stammbaum von selbst;
  - dieselbe Datei erscheint nach der Rücknahme als Übersicht und wartet auf eine Bestätigung, auch wenn sonst der Agent
    entscheidet ([R2.5.6](#R2.5.6)).
- **Bedienung:** Terminal: `strom task hand T… --back`, `strom task undo T… [--yes]`. App: **Zurück in die
  Warteschlange…** und **Annahme rückgängig machen…** ([R2.5.4](#R2.5.4)).
- **Gilt seit:** Forschung neuer als 1.46.0

<!-- zdroj: research:b2a6e64c src/core/taskundo.ts, acceptundo.ts, handover.ts takeBack · assets/lang/cs.json ui.task.undo.result.*, ui.task.accept.meanwhile.back · dirigent:test/ověření 1227 křížem, nález 2 -->

<a id="R2.5.4"></a>
### R2.5.4 Übergeben, Zurückgeben und Annehmen in der App

Die App kann den ganzen Weg wie das Terminal, mit denselben Regeln. Die Übernahme eines Ergebnisses heißt in ihr
**Annahme**.

| Schritt | Wo | Was geschieht |
|---|---|---|
| übergeben | **Forschungsübersicht → Warteschlange**, ⋯ bei der Aufgabe → **Aufgabe übergeben…** | Schritt 1 **An wen**: **An eine andere Person** oder **Auf einen eigenen zweiten Computer**; Schritt 2 **Was mitgeht**: Anzahlen, Scans zum Hinzufügen und Entfernen, Texte zum Lesen. Dann entsteht die Datei und ein **Begleittext** zum Kopieren |
| verfolgen | **Wartet auf Bearbeitung → Übergeben** | an wen, seit wann und was als Nächstes kommt; **Datei erneut erstellen**, **Zurück in die Warteschlange…**; nach mehr als 30 Tagen eine Erinnerung mit einem Text zum Kopieren |
| beim Empfänger öffnen | die Datei in das Fenster von Strom ziehen oder **Forschung → Datei öffnen…** | **Als neue Forschung öffnen**; dieselbe Datei legt keine zweite Forschung an |
| zurückgeben | beim Empfänger **Forschungsübersicht → Aufgabe aus einer anderen Forschung → Ergebnis zurückgeben…** | **Fertig** oder **Unfertig** mit dem, was noch fehlt; es entsteht eine Datei mit dem Ergebnis |
| annehmen | die Datei in das Fenster von Strom ziehen oder **Ergebnis annehmen…** bei der übergebenen Aufgabe | eine Übersicht: **Neu** wird auf einmal geschrieben, **Änderungen** nach dem Anhaken, **Vielleicht dieselbe Person** nach der Antwort **Ja, dieselbe** / **Nein, eine andere** / **Noch unklar**, **Widersprüche** gehen in **Wartet auf Bearbeitung** |
| Annahme rückgängig machen | **Annahme rückgängig machen…** im Fenster der Annahme und im **Tagebuch** | alles, was das Ergebnis geschrieben hat, verschwindet, und die Aufgabe ist wieder übergeben ([R2.5.3](#R2.5.3)) |

- **Grenzen:**
  - die Übergabe braucht die Kopplung der App mit der Forschung ([R5.6.2](R5-conflicts.md#R5.6.2)) und eine laufende
    Forschung;
  - eine Aufgabe über jemanden, der vielleicht lebt, geht an eine andere Person nur nach Bestätigung in Schritt 2;
  - eine Datei hat höchstens 1 GB; ist sie größer, bietet die App an, was wegbleiben kann;
  - bei einer übernommenen Angabe, Quelle und Suche zeigt die App „· von: …“. In Export, Geschenk, Buch oder Sicherung
    geht dieser Vermerk nicht ein;
  - nach der Antwort **Noch unklar** kommt eine neue Person hinzu, und die Frage **Dieselbe Person?** wartet in **Wartet
    auf Bearbeitung**. Was in der Übersicht unentschieden blieb, öffnet sich dort als Rest des Ergebnisses.
- **Auf dem Telefon** und einem anderen gekoppelten Gerät lässt sich ein Ergebnis aus einer Datei im Gerät annehmen, die
  Annahme rückgängig machen, eine Aufgabe zurücknehmen und an sie erinnern. Eine Aufgabe übergeben, eine fremde Aufgabe
  öffnen, ein Ergebnis zurückgeben und **Die KI entscheidet** einschalten geht nur am Computer mit der Forschung.
- **Bedienung:** App: die Tabelle oben.
- **Gilt seit:** App neuer als 3.41.0, Forschung neuer als 1.46.0

<!-- zdroj: app:a57692d4 src/strings.ts live.handover.* (stepWho, stepWhat, toPerson, toComputer, menuOpen, openDo, returnTitle, stateDone, acceptTitle, sameQ, undoAccept, decidePhone, whyPhone, whyReturnPhone, openPhone, errPair), src/task-handover*.ts, src/handed-from.ts, src/ui/handover-*-ui.ts · research:926ad606 src/core/taskpack.ts TASK_PACK_LIMITS total, device-allow.ts handover · SPEC.md 1227-app-201-a1 až a6, 1228-app-201-a8, a9 -->

<a id="R2.5.5"></a>
### R2.5.5 Mehrere Aufgaben in einer Datei

Mit einer Datei lassen sich höchstens 200 Aufgaben übergeben, auch alle wartenden Aufgaben einer Linie. Personen,
Quellen und Scans, die mehrere Aufgaben gemeinsam haben, sind in der Datei nur einmal. Der Empfänger bekommt daraus eine
kleine Forschung mit allen Aufgaben.

- **Was sich nicht übergeben lässt,** sagt die Vorschau bei jeder Aufgabe, und die übrigen gehen mit. Eine Aufgabe über
  jemanden, der vielleicht lebt, wird einzeln bestätigt; ohne Bestätigung bleibt sie in der Warteschlange.
- **Rückgabe in Teilen:** der Empfänger gibt fertige Aufgaben sofort zurück und die übrigen später mit einem weiteren
  Ergebnis. Bei jeder Aufgabe sagt er, ob sie fertig ist oder was noch fehlt. Ein weiteres Ergebnis trägt auch alles aus
  den früheren.
- **Übernahme:** eine Übersicht und eine Bestätigung, die Angaben nach Aufgaben, gemeinsame einmal. Bei einem weiteren
  Ergebnis erscheint nur, was neu ist. Nicht zurückgegebene Aufgaben bleiben übergeben.
- **Zurücknehmen** lässt sich eine Aufgabe oder alle nicht zurückgegebenen. Die Übernahme lässt sich nur als Ganzes
  zurücknehmen, mit allen Aufgaben des Ergebnisses.
- **Bedienung:** Terminal: `strom task hand T0012 T0015 --to "<Name>"`, eine ganze Linie `strom task hand G0001 …`;
  `strom task return T0012`; zurück `strom task hand T0012 --back`, alle `--back --all`. App: in der **Warteschlange**
  Aufgaben auswählen → **Übergeben… (3)**, oder ⋯ bei der Richtung → **Aufgaben der Linie übergeben (3)…**; **Alle
  zurücknehmen…**.
- **Gilt seit:** Forschung neuer als 1.46.0, App neuer als 3.41.0

<!-- zdroj: research:926ad606 src/core/handover.ts HAND_TASKS_MAX 200, handmany.ts · strom help task hand|return|accept|undo · app:a57692d4 src/strings.ts live.handover giveMany, giveLine, sharedOnce, livingStaysHome, returnLeadMany, takeBackAll, undoWholeMany · SPEC.md 1227-app-201-a4b, a4c -->

<a id="R2.5.6"></a>
### R2.5.6 Wer über ein Ergebnis entscheidet: Prüfung durch den Agenten und Die KI entscheidet

Über ein Ergebnis entscheidet der Mensch. Der Agent kann ihm raten oder selbst entscheiden, wenn ein Mensch das vorher
eingeschaltet hat. In beiden Fällen nutzt er das Abo des Agenten auf dem Computer mit der Forschung.

- **Prüfung durch den Agenten** (**Vom Agenten prüfen lassen** in der Übersicht der Annahme): der Agent vergleicht das
  Ergebnis mit der Forschung und neue Angaben mit den Scans und schlägt zu jedem Punkt eine Wahl mit Begründung vor. Die
  Vorschläge sind mit dem Etikett **vom Agenten vorgeschlagen** vorausgefüllt, jeder lässt sich ändern. Ohne Bestätigung
  wird nichts geschrieben.
- **Die KI entscheidet:** der Agent prüft das Ergebnis gleich nach dem Öffnen der Datei, und strom schreibt das, wessen
  sich der Agent sicher ist, als eine Änderung. Die Entscheidungen tragen das Etikett **vom Agenten entschieden** mit
  Begründung und lassen sich wie jede Übernahme zurücknehmen ([R2.5.3](#R2.5.3)). Die Einstellung ist für zwei Arten von
  Ergebnissen getrennt; Standard ist bei beiden der Mensch:

| Ergebnis | Was der Agent entscheidet | Was immer auf einen Menschen wartet |
|---|---|---|
| **Vom eigenen Computer** (Die KI entscheidet ist empfohlen) | Änderungen, neue Angaben und die Verbindung mit einer Person, die schon im Stammbaum ist | Widersprüche, wessen sich der Agent nicht sicher ist und was er nicht geprüft hat |
| **Von einer anderen Person** (Die KI entscheidet ist nicht empfohlen) | Änderungen und neue Angaben, die mit einem Scan übereinstimmen | auch eine vielleicht gleiche Person, neue Personen und Familien und Angaben, die nicht mit einem Scan verglichen wurden |

- **Grenzen:**
  - **Die KI entscheidet** schaltet nur ein Mensch ein: in der App auf dem Computer mit der Forschung nach Bestätigung
    einer Frage, die sagt, was das bedeutet (**Einschalten**), oder in seinem Terminal. Zurück auf den Menschen stellt
    es jeder, auch vom Telefon; dort geht nur diese Richtung. Die Wahl ist auf diesem Computer gespeichert und wandert
    nicht mit der Forschung;
  - stößt der Agent an ein Limit, endet er mit einem Fehler, wird er angehalten oder ändert sich die Forschung
    inzwischen, wird aus seinem Entscheiden nichts geschrieben, und der Mensch entscheidet;
  - das Umschalten ändert bereits übernommene Ergebnisse nicht.
- **Bedienung:** App: **Forschung für diesen Stammbaum → Wer über Ergebnisse übergebener Aufgaben entscheidet**; was
  übrig blieb, öffnet **Wartet auf Bearbeitung**, die Begründungen zeigt das **Tagebuch** (**Was der Agent entschieden
  hat**). Terminal: `strom task accept "<Ergebnis.zip>" --review`; `strom config set handover.decide.own human|agent` und
  `handover.decide.other`, nur für eine Forschung `--for-tree`.
- **Gilt seit:** Forschung neuer als 1.46.0, App neuer als 3.41.0

<!-- zdroj (zapnutí v aplikaci): research:42170e9a src/core/live.ts POST /hypotheses, /handover/decide {confirmed} (decide.app), src/commands/setup.ts decidedInApp, src/core/device-allow.ts · app:7bfc10d2 src/ui/handover-decide-setting-ui.ts agentDecidesHere, confirmAgentDecides, person-research-ui.ts switchHypothesesOfferHere · dirigent:spec/201 K3.12 -->
<!-- zdroj: research:926ad606 src/core/handoverdecide.ts, resultreview.ts, src/commands/resultauto.ts, config.ts handover.decide.own|other · assets/lang/cs.json ui.setup.handover*, ui.consent.handover.own|other, ui.task.accept.review.*, auto.* · app:a57692d4 src/strings.ts live.handover review*, decide*, auto* · dirigent:spec/201 -->
