<a id="R1"></a>
# R1 Die Forschung im Überblick

Wie die Forschung als Ganzes arbeitet, auf einer Seite. Jeder Abschnitt führt zu einem Kapitel mit den genauen
Regeln. Beschrieben werden die Forschung 1.25.2 und die Strom-App 3.21.2. Änderungen aus einer neueren Version tragen
deren Nummer.

<a id="R1.1"></a>
## R1.1 Die Forschung ist eine Aufzeichnung, kein Gespräch

Die Forschung ist ein Ordner auf dem Computer. Ein KI-Agent (zum Beispiel Claude Code oder Codex) schreibt in ihn
nur mit dem Befehl `strom`: Personen, Ereignisse, Quellen, durchgeführte Suchen, Hypothesen und Widersprüche. Was
nicht in der Forschung erfasst ist, geht mit dem Ende der Sitzung verloren, darum schreibt der Agent laufend.

- **Grenzen:** nichts wird gelöscht. Eine falsche Angabe wird mit Begründung zurückgezogen, eine geänderte Angabe
  wird mit Begründung berichtigt, und in der Historie bleibt auch die ursprüngliche Form.
- **Gilt seit:** Forschung 1.0.0

<!-- zdroj: research:assets/method/core.md „Nothing is deleted“, „Write as you go“ -->

<a id="R1.2"></a>
## R1.2 Woran der Agent arbeitet

Was die Forschung untersucht, bestimmen die **Linien**: die Vorfahren einer Person, die Nachkommen einer Person oder
eine Frage. Aus den Linien entstehen Aufgaben, und die offenen Aufgaben bilden eine **Warteschlange**. Der Agent nimmt
immer die erste Aufgabe der Warteschlange. Arbeit an Personen, die keine Linie erreicht, kommt erst nach der Arbeit
an den Linien.

- Aufgaben haben Arten, in der Reihenfolge, in der sie bei sonst gleichem Platz in der Warteschlange kommen:
  Unterlagen vom Benutzer, wo die Einträge liegen, Beleg einer Verbindung, Prüfung, Ergänzung einer Person,
  Anfrage an ein Archiv, Erzählung.
- **Erst der Stammbaum, dann darüber hinaus:** eine in den Einträgen gefundene Familie, die keine belegte Verbindung
  mit dem Stammbaum verbindet, wird nicht weiter erforscht, bis die Verbindung belegt ist
  ([R10.4](R10-people-and-hypotheses.md#R10.4)).
- Was die Forschung mit Unterlagen vom Benutzer tut: [R11](R11-material-from-the-user.md).
- Ausführlich: [R2](R2-lines-and-queue.md).

<!-- zdroj: research:src/core/queue.ts LEVEL_ORDER · assets/method/core.md „The tree first, then above it“ -->

<a id="R1.3"></a>
## R1.3 Wie der Agent arbeitet: Sitzungen

Der Agent arbeitet in **Sitzungen**. Eine Sitzung ist eine Aufgabe mit einem Zeitlimit. Am Ende schreibt der Agent
auf, was erledigt ist und was als Nächstes kommen soll, und schließt die Sitzung. Arbeitet der Agent allein, folgt
Sitzung auf Sitzung, solange es Arbeit gibt und die Bedingung es erlaubt, die der Mensch gesetzt hat (zum Beispiel
das Tempo des wöchentlichen Limits des Abonnements).

- Die Forschung kann auch nur ein **Strom-Archiv** sein, an dem kein Agent arbeitet:
  [R7.8](R7-when-the-agent-works.md#R7.8).
- Ausführlich: [R7](R7-when-the-agent-works.md).
- Wo mit dem Agenten gesprochen wird (Terminal, App Claude oder ChatGPT) und was strom wo überwacht: [R12](R12-where-the-agent-works.md).
- Was die Sitzungen Tag für Tag gefunden haben und was offen bleibt: `strom diary` ([R1.11](#R1.11)).

<!-- zdroj: research:src/commands/run.ts · assets/method/core.md „The time is strom's to say“ -->

<a id="R1.4"></a>
## R1.4 Wie die Forschung Beweise gewichtet

Der Agent arbeitet nach dem **Genealogical Proof Standard** (GPS): gründliche Suche, Zitation jeder Angabe, Analyse
und Vergleich der Beweise, Auflösung von Widersprüchen und eine niedergeschriebene Schlussfolgerung, die eine weitere
forschende Person versteht.

- Jede Angabe hat einen Grad der Sicherheit: **Hinweis**, **Möglich**, **Wahrscheinlich**, **Belegt**. Ein Stammbaum,
  die Familienüberlieferung und ein Register sind immer nur ein Hinweis: das Register führt zum Eintrag, belegt erst
  der Eintrag selbst (das Register prüft der Code ab Forschung 1.28.0). Ausführlich:
  [R3](R3-verification-and-citation.md).
- Ein Namensvetter ist nicht die gesuchte Person. Eine Person bestimmen Jahr, Ort, Haus, Beruf, Ehemann oder Ehefrau
  und die Eltern. Zwei Einträge mit demselben Namen und anderen Eltern sind zwei Personen. Identifizierung von
  Personen, ihre Namen und konkurrierende Hypothesen: [R10](R10-people-and-hypotheses.md).
- Eine erfolglose Suche ist ein Ergebnis. Es wird erfasst, was genau durchsucht wurde, damit dasselbe Buch nicht
  zweimal durchsucht wird.
- Wenn die Einträge voneinander abweichen, wählt der Agent nicht stillschweigend: er erfasst einen **Widerspruch**.
  Ausführlich: [R5](R5-conflicts.md).
- Ein Ort bekommt eine Lage auf der Karte nur, wenn sicher ist, welcher Ort es ist. Ausführlich: [R4](R4-places.md).

<!-- zdroj: research:assets/method/core.md (úvod, „Certainty is explicit“, „A namesake is not your person“, „Negative results are results“) · src/core/evidence.ts isWeak (rejstřík od 1.28.0) -->

<a id="R1.5"></a>
## R1.5 Was der Mensch entscheidet

Manche Entscheidungen gehören nur dem Menschen. Die Forschung fragt danach in **Wartet auf Bearbeitung**, und der
Agent antwortet nicht an Stelle des Menschen.

- Was auf den Menschen wartet (Briefe, Bilder zum Herunterladen, Fragen zu Orten, Widersprüche, Hypothesen,
  Erzählungen zur Freigabe) und wo es erledigt wird: [R6](R6-awaiting-action.md).
- Eine Hypothese entscheidet der Mensch, und der Agent schlägt die Entscheidung vor (ab Forschung 1.28.0):
  [R10.3.1](R10-people-and-hypotheses.md#R10.3.1). Ab Forschung 1.29.0 ist das eine Wahl der Forschung: ohne
  gespeicherte Wahl entscheidet der Agent (**Die KI entscheidet**), **Der Mensch entscheidet** wählt der Mensch:
  [R10.3.2](R10-people-and-hypotheses.md#R10.3.2).
- Die Entscheidung des Menschen gilt. Der Agent ändert sie nur auf Grund einer neuen Quelle: [R5.4](R5-conflicts.md#R5.4).
- Eine vom Menschen eingetragene Lage eines Ortes wird nicht geändert: [R4.3](R4-places.md#R4.3).
- Einstellungen, die ändern, was der Agent darf, bestätigt der Mensch (zum Beispiel die Bedingung für die Arbeit des
  Agenten allein, [R7](R7-when-the-agent-works.md)).

<!-- zdroj: research:assets/method/waiting.md · src/core/conflicts.ts againAllowed · src/core/placeid.ts personsHand · src/core/config.ts run.gate · src/commands/analysis.ts hypothesis decide (person, od 1.28.0) -->

<a id="R1.6"></a>
## R1.6 Die Forschung und die Strom-App

Die Strom-App zeigt die Forschung als Stammbaum: Personen, Angaben mit ihrem Grad der Sicherheit, Quellen und
Widersprüche, und wenn der Agent arbeitet, auch die laufende Arbeit. Änderungen in der App gehen zurück an die
Forschung. Die Änderung einer Angabe, die ein Eintrag belegt, überschreibt sie nicht, sondern wird zu einem
Widerspruch ([R5](R5-conflicts.md)). Das Zusammenspiel von App und Forschung beschreibt Teil S.

<!-- zdroj: research:src/core/sync.ts:1-19 · app:strings.ts research.knows -->

<a id="R1.7"></a>
## R1.7 Wie die Forschung Scans liest

Die meisten Angaben stammen aus Scans von Kirchenbüchern und anderen Büchern. Die Forschung bestimmt zuerst das Buch,
die Bilder lädt sie nur über den Downloader des Archivs und nur die nötigen. Das Buch blättern **Leser** durch
(`strom read`): eigene Agenten, jeder mit einem Stapel Bilder. Einen Eintrag, der zitiert wird, liest der Hauptagent
selbst aus einem Ausschnitt in voller Auflösung und erfasst ihn mit Ausschnitt und Abschrift. Das Lesen durch ein
KI-Modell ist nicht hundertprozentig; wichtige Angaben soll idealerweise noch ein Mensch prüfen.

- Ausführlich, mit dem Ablauf Schritt für Schritt: [R8](R8-reading-scans.md).
- **Gilt seit:** Forschung 1.0.0

<!-- zdroj: research:assets/method/reading.md · assets/method/locate.md · assets/method/recording.md · src/commands/read.ts:183-200 -->

<a id="R1.8"></a>
## R1.8 So funktioniert Strom: `strom doc`

Diese Dokumentation liegt der Forschung bei und lässt sich auch ohne Internet lesen. `strom doc` gibt den Inhalt aus,
`strom doc R10.1` eine Regel samt den Regeln darunter und `strom doc <Wörter>` sucht in den Überschriften, im
Begriffsverzeichnis und im Text.

- **Grenzen:**
  - die Nummer lässt sich auch in Kleinbuchstaben oder mit Bindestrich schreiben (`r4.3`, `R4-3`). Eine unbekannte
    Nummer endet mit einem Fehler, der die nächsten Nummern nennt;
  - die Suche achtet weder auf diakritische Zeichen noch auf Groß- und Kleinschreibung. Sie zeigt höchstens 10 Regeln,
    die besten zuerst, und wie viele es noch gibt (`--limit` eine andere Anzahl);
  - der Text ist in der Sprache der Forschung (`--lang` eine andere). Eine Sprache, in die die Dokumentation nicht
    übersetzt ist, bekommt Englisch mit einem Hinweis;
  - bei der Regel steht ein Link auf dieselbe Regel auf stromapp.info;
  - funktioniert auch außerhalb der Forschung und im Strom-Archiv und schreibt nichts.
- **Nur Methodik:** auf die Frage des Menschen, wie oder warum Strom etwas tut, antwortet der Agent nach `strom doc`:
  mit der Nummer der Regel und mit dem Link, den `strom doc` ausgibt.
- **Ab Forschung 1.40.0:** `strom doc <Code>` erklärt eine Meldung von strom nach ihrem Code (so, wie ihn `--json` im
  Feld `code` nennt): was die Meldung sagt, was zu tun ist, und ihre Regeln in
  dieser Dokumentation („Die Regeln dazu in So funktioniert Strom:“). Die Regeln sind die, die strom der Meldung
  zugeordnet hat (zum Beispiel den Meldungen zu einem außerhalb von strom geänderten Stammbaum
  und einem Siegel mit einem anderen Schlüssel [R14.1](R14-seal-and-integrity.md#R14.1)), und die, deren Text den Code nennt. `--json` gibt Code, Meldung, Rat und
  Regeln.
- **Bedienung:** Terminal: `strom doc`, `strom doc R2.3`, `strom doc hypotéza --lang en`,
  `strom doc <Code>`, `--json`. Die Hilfe für den
  Menschen (`strom help --human`) endet mit einem Verweis auf `strom doc`. Die App hat dieselbe Dokumentation in
  **So funktioniert Strom** ([A1.7](A1-the-app-in-brief.md#A1.7)).
- **Gilt seit:** Forschung 1.28.0; Meldung nach Code Forschung 1.40.0

<!-- zdroj: research:402a0af7, a7318b03 src/core/doc.ts CODE_RULES (tree.changed-outside→R14.1, tree.git-damaged→R14.1, tree.index-leftovers→R14, seal.other-key→R14.1, tree.history-reverted→R14.1.1; pravidla, jejichž text kód jmenuje) · src/commands/doc.ts (kód: message, hint, rules; --json) · assets/lang/cs.json ui.docs.code, ui.docs.code.rules · strom help doc (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Nápověda Stromu v rozhovoru“ -->
<!-- zdroj: research:src/commands/doc.ts (SEARCH_ROWS=10, --limit, ui.docs.fallback, docUrl) · src/core/doc.ts · assets/strom-doc/ (PIN) · src/agents/files.ts:188 "answer from `strom doc`" · src/cli/help.ts (help --human, poslední řádek) · CHANGELOG.cs.md 1.28.0 · commity 314ab218, 4acfb170 -->

<a id="R1.9"></a>
## R1.9 Fragen an die Daten des Baums: `strom query`

Eine Frage an die Daten des Baums (wie viele Müller es in der Familie gibt, wer im Haus Nr. 12 lebte, wer in einem
Jahrhundert an einem Ort geboren wurde) beantwortet ein Aufruf von `strom query`. Er gibt eine Zeile für jede Angabe
einer Person aus: wer es ist und wie die Person mit der Ausgangsperson verwandt ist, was die Angabe sagt, wo, wann,
wie sicher sie ist und auf welcher Quelle sie beruht. Der Befehl liest nur: er prüft nichts und schreibt nichts.

- **Grenzen:**
  - eine Angabe einer Familie (eine Ehe) hat eine Zeile für jeden Partner. Zurückgezogene Personen und Angaben nie,
    widerlegte Angaben nur mit `--status disproven`;
  - die Beziehung zur Ausgangsperson (Einstellung `main.person`, sonst `--of P…`) steht in Worten in der Sprache der
    Forschung, mit der Seite und der Generation, zum Beispiel **Großvater, väterlicherseits (G3)**. G1 ist die
    Ausgangsperson, G2 ihre Eltern. Ohne Ausgangsperson, oder wenn sie zurückgezogen ist, lehnt `strom query` ab und
    sagt, wie es weitergeht (`strom config set main.person P…` oder `--of P…`);
  - wessen Angaben (`--kin`): `ancestors` die Ausgangsperson und die direkte Linie; `blood` (Standard) die Vorfahren
    und alle ihre Nachkommen, auch die Seitenzweige; `family` die Blutsverwandten und ihre Partner; `all` der ganze
    Baum;
  - die Filter gelten alle zugleich: `--kind` (Art der Angabe: OCCU, RESI, BIRT …; eine unbekannte Art wird mit der
    Liste der gültigen abgelehnt), `--occupation`, `--value` (wiederholt: irgendeines der Wörter), `--place`,
    `--house` (12 findet auch č. 12 und Nr. 12), `--years` (1750-1850 oder ein Jahr), `--surname` (auch weitere Formen
    des Nachnamens: Horáková), `--source` (S… oder Wörter des Titels), `--status`;
  - ein Wort wird am Anfang eines Wortes im Wert, in der Bezeichnung oder in der Ursache der Angabe gesucht, nicht in
    der Notiz, ohne Rücksicht auf diakritische Zeichen. Ein Beruf wird auch in tschechischen, deutschen, lateinischen
    und polnischen Formen gesucht (mlynar findet auch Müller und molitor) und in den eigenen Formen der Forschung ([R1.9.2](#R1.9.2)); der Kopf
    der Ausgabe nennt die Formen. Ein Beruf, den keine Liste kennt, wird nur in der geschriebenen Form gesucht, und
    die Ausgabe sagt es.
    `--exact` sucht nur das Wort selbst;
  - `--count` gibt nur die Zahlen der Personen und Angaben aus; `--by generation|kin|place|decade|surname` teilt sie
    in Gruppen (nach Generation haben die Seitenzweige eine eigene Gruppe), ohne `--count` die Zeilen nach Gruppen. Die
    Zeilen kommen seitenweise (`--limit`, höchstens 100, `--page`); `--json` gibt bei der Person auch den Link, der sie
    in der Strom-App öffnet;
  - Personen, die das gesuchte Wort nur anderswo haben (Name, Notiz), werden gesondert gezählt, mit dem Befehl
    `strom find`, der sie findet. Wird nichts gefunden, bietet die Ausgabe `strom find` und einen weiteren Kreis
    `--kin` an.
- **Nur Methodik:** auf eine Frage an die Daten antwortet der Agent mit einem Aufruf von `strom query`, nicht mit einer
  Suche Person für Person. Er nennt eine Person mit Namen und der ID in Klammern (Jan Horák (P0012)), die Beziehung
  ganz, wie `strom query` sie gab, nie gekürzt, und eine Quelle mit ihrem Titel und der S… in Klammern. Bei jeder
  Angabe sagt er, wie sicher sie ist: als Tatsache nur eine belegte; eine wahrscheinliche oder mögliche Angabe und ein
  Hinweis sind nicht belegt. Eine Zeile von `strom query` reicht nicht, um zu sagen, wessen Eintrag es ist und wer wer
  ist, noch um eine Angabe zu prüfen oder zu schreiben: das geht weiter aus den Quellen und nach der Methodik
  ([R3](R3-verification-and-citation.md), [R10](R10-people-and-hypotheses.md)).
- **Bedienung:** Terminal: `strom query`, zum Beispiel `strom query --occupation mlynar --count --by generation`;
  `strom app --person P…` öffnet die Strom-App bei der Person (eine App vor 3.21 öffnet den Baum). `strom find` sucht
  weiter ein Wort in jedem Text der Forschung ([R1.13](#R1.13)), und seine Hilfe verweist auf `strom query`. `strom facts …` führt
  nichts aus: es sagt **„strom facts“ heißt jetzt „strom query“ (dieselben Optionen)** und den ganzen Aufruf mit
  `strom query`.
- **Gilt seit:** Forschung 1.32.0

<!-- zdroj: research:src/commands/query.ts (popis, volby, KIN_SETS, FACT_GROUPS, LIST_PAGE_MAX=100, elsewhereOf, tries) · src/core/query.ts (hlavička, kinSet, SHOWN_STATUSES, ASKED_STATUSES) · src/core/occupations.ts · src/commands/analysis.ts help find („the facts recorded of people … strom query“) · src/cli/execute.ts RENAMED, renamedCommand · src/agents/files.ts AGENTS.md „Questions over the data“ · src/commands/start.ts app --person · cs.json ui.query.*, ui.error.command.renamed · test/cli/query.test.ts · CHANGELOG.cs.md 1.32.0 · spec 081 K1–K7 · query bez hlavní osoby / odvolaná: src/commands/query.ts ofPerson (query.no-main, query.retracted), cs.json ui.error.query.*, commit 6cdab11b -->

<a id="R1.9.1"></a>
### R1.9.1 Erzählungen: `strom query --story`

- `--story <Wort>` listet die Personen und Paare auf, in deren Erzählung das Wort steht: eine Zeile je Erzählung, mit
  dem Satz, in dem das Wort steht, und mit den Quellen, auf die sich der Satz stützt.
- **Grenzen:**
  - das Wort wird wie bei `--value` gesucht (ohne Rücksicht auf diakritische Zeichen, mit den Formen eines Berufs,
    `--exact`); wiederholt: irgendeines;
  - ein langer Satz wird um das Wort gekürzt. Eine Erzählung, die auf Freigabe wartet (auch eine neue Version einer
    freigegebenen), hat **Entwurf**;
  - die Quellen des Satzes sind die, die der Satz nennt, sonst die Quellen der Angaben der Erzählung aus den Jahren,
    die der Satz erwähnt. Lassen sie sich nicht bestimmen, zeigt die Zeile **Quellen der ganzen Erzählung**;
  - die Erzählung eines Paares hat eine Zeile für jeden Partner. Die übrigen Filter wählen die Personen (die mit
    einer passenden Angabe); `--by` nur `generation`, `kin`, `surname`.
- **Nur Methodik:** eine Erzählung erzählt die Angaben nach. Der Agent antwortet aus den Angaben und Quellen; eine
  Erzählung zeigt nur, wo zu suchen ist.
- **Gilt seit:** Forschung 1.32.0

<!-- zdroj: research:src/commands/query.ts (--story, --by place|decade odmítnuto, storyText, storyData) · src/core/query.ts findStories (hlavička: sourcesNamed, storySources, basis sentence|story) · cs.json ui.query.story.* · src/agents/files.ts „A story retells the facts“ · CHANGELOG.cs.md 1.32.0 -->

<a id="R1.9.2"></a>
### R1.9.2 Eigene Formen von Berufen: `strom occupation`

Die eingebaute Liste der Berufe (83 Berufe, jeder in tschechischen, deutschen, lateinischen und polnischen Formen)
lässt sich um eigene Formen der Forschung ergänzen: eine andere Sprache, eine alte Schreibweise oder ein Beruf, den
die Liste nicht kennt. `strom query --occupation` ([R1.9](#R1.9)) findet dann alle Formen als einen Beruf, auch mit
`--exact`, `--count` und `--story` ([R1.9.1](#R1.9.1)).

- **Grenzen:**
  - `strom occupation add` nimmt mindestens zwei Formen eines Berufs. Eine Form, die die Liste kennt, nimmt die
    anderen zu sich (eine weitere Form des Müllers); Formen, die die Liste nicht kennt, sind ein neuer Beruf. Eine
    Form ist in der Sprache der Forschung, eine andere Sprache wird mit ihrem Code vor der Form geschrieben:
    `de:Ölschläger`. Sind die Formen schon ein Beruf, wird nichts geschrieben;
  - jede Gruppe hält fest, wer sie hinzugefügt hat (der Mensch von Hand oder der Agent bei der Forschung), den Tag
    und mit `--source` die Quelle, in der die Form vorkam;
  - der Mensch fügt Formen in seinem eigenen Terminal hinzu und nimmt sie heraus, ohne Agent, und darf jede eigene
    Form der Forschung herausnehmen. Der Agent nimmt nur eine Form heraus, die ein Agent hinzugefügt hat; was der
    Mensch hinzugefügt hat, ändert er nie und nimmt es nie heraus. Die eingebaute Liste bleibt, wie sie ist;
  - `strom query` sagt, wenn der gesuchte Beruf in keiner Liste steht (gesucht wird nur die geschriebene Form), und
    nennt den Befehl, der seine Formen hinzufügt: „{Wort}: nicht in der Liste der Berufe, nur diese Form gesucht;
    weitere Formen fügt hinzu: strom occupation add {Wort} <Form> [la:<Form> …]“;
  - die eigene Liste ist die Datei der Forschung `quality/occupations.json` unter dem Siegel
    ([R14](R14-seal-and-integrity.md)). Lässt sie sich nicht lesen, suchen `strom query` und `strom occupation list`
    nur in der eingebauten Liste und sagen es in einer Zeile mit `strom repair`; `add` und `remove` schreiben nichts
    darüber.
- **Nur Methodik:** einen Beruf, den `strom query` in keiner Liste findet, oder eine Form aus einer Quelle, die die
  Liste nicht hat, fügt der Agent mit `strom occupation add … --source S…` samt den anderen Formen hinzu und sagt es
  dem Nutzer.
- **Bedienung:** Terminal: `strom occupation add olejník de:Ölschläger`; `strom occupation list` (die Gruppen der
  Forschung: wer, wann, Quellen), `strom occupation list mlynar` (die Formen eines Berufs, eigene mit `*`),
  `strom occupation list --all` (alle Berufe); `strom occupation remove de:Ölschläger`.
- **Gilt seit:** Forschung 1.32.0

<!-- zdroj: research:src/commands/occupation.ts (add: aspoň dva tvary, --source ověřený pramen, by human | agent podle tree.personWrites; list: bez slova skupiny s by/at/sources, se slovem tvary s * u vlastních, --all; remove: agent jen své, persons, builtin, unknown) · src/core/occupations.ts (OCCUPATIONS_FILE quality/occupations.json, parseForm kód jazyka, addOccupation: nic se nezapíše, když už jedno povolání; mergeOccupations, ownOrRefuse: nečitelný soubor → UsageError strom repair; writeOwn putFile zapečetěná operace) · src/commands/query.ts:254–265 (ui.query.occupation.unknown, ui.occupation.unreadable) · assets/terms/occupations.json (83 skupin) · src/agents/files.ts AGENTS.md „An occupation strom query says is in no list“ · cs.json ui.occupation.*, ui.query.occupation.unknown · commity 84e7fc0e, 0abe8793 · CHANGELOG.cs.md 1.32.0 -->

<a id="R1.10"></a>
## R1.10 Das Menü der Forschung im Terminal

Der Befehl `strom` allein öffnet das Menü der Forschung. Jeder Bildschirm des Menüs hat dieselbe Form, damit zu sehen
ist, was eine Auswahl ist, was Text und was ein Befehl zum Abschreiben. Die Bedeutung trägt die Form, nicht die Farbe.

- **Form eines Bildschirms:**
  - oben der Weg zum Bildschirm: **Strom › Einstellungen › Wartung**; ein langer Name wird darin mit „…“ gekürzt;
  - darunter eine kurze Zusammenfassung und Abschnitte mit Überschrift;
  - Auswahlen als `[1]  Bezeichnung   Wert  Zusatz`: die Taste in eckigen Klammern, die Bezeichnung, in einer Spalte
    Zustand oder Anzahl (**aus**, **60 min**, **4**) und blass, was die Auswahl enthält. Eine lange Bezeichnung bricht
    unter sich um, der Wert bleibt in seiner Spalte. Ein Schalter sagt, wie er jetzt steht, und hinter einem Pfeil,
    worauf er umschaltet (**aus  → einschalten**);
  - **[0]** steht immer zuletzt, nach einer Leerzeile: **Zurück**, im Hauptmenü **Beenden**;
  - die Eingabeaufforderung sagt, was Enter tut: **Auswahl (Enter = 0 Zurück):**. Im Hauptmenü ist Enter die erste
    Auswahl (**Auswahl (Enter = 1 Die Forschung):**);
  - ein Befehl zum Abschreiben steht in einer eigenen Zeile: `$ strom …`, nie mitten im Satz;
  - eine längere Erklärung steht hinter **[?]  Details**.
- **Grenzen:**
  - der Bildschirm ist so breit wie das Terminal, mindestens 60 und höchstens 100 Zeichen; außerhalb eines Terminals
    wird nichts umgebrochen;
  - Farben ergänzen die Form nur: Tasten und Überschriften fett, Weg und Zusätze blass, ein Befehl cyan, ✓ grün,
    ✗ rot. Es gibt sie nur im Terminal eines Menschen: nie mit der Variable `NO_COLOR`, mit `FORCE_COLOR=0`, mit
    `TERM=dumb`, für einen Agenten oder außerhalb eines Terminals;
  - im alten Konsolenfenster von Windows (nicht Windows Terminal) ohne blasse Schrift und mit den Zeichen `+` und `x`
    statt ✓ und ✗;
  - Ausgaben für einen Agenten und für Skripte (`--json`, `strom fixes list`, Hilfe) behalten ihre bisherige Form.
- **Bedienung:** Terminal: `strom`; Farben ausschalten: Variable `NO_COLOR`.
- **Gilt seit:** Forschung 1.38.0

<!-- zdroj: research:0a1e3780, a9b88a54, ccb2942f, 99d46a56 src/cli/screen.ts (Role, SGR key 1, crumb 2, crumbLast 1, heading 1, dim 2, command 36, ok 32, err 31; MAX_WIDTH 100, MIN_WIDTH 60, widthOf; oldConsole, asciiMarks ✓→+ ✗→x; terminalStyle: tty, NO_COLOR, FORCE_COLOR 0/false, TERM dumb, agent; commandLine „$ “; optionLines LABEL_MAX 40; crumbLine CRUMB_MAX 32) · src/cli/context.ts choose (ui.choose.enter, details → [?] ui.details) · cs.json ui.choose.enter, ui.details · test/fixtures/screens/menu-cs-80.txt, waiting-cs-80.txt · CHANGELOG.cs.md 1.38.0 „Přehlednější menu v terminálu“ · dirigent:spec/144 K1–K4, K7 -->

<a id="R1.11"></a>
## R1.11 Forschungstagebuch: `strom diary`

`strom diary` zeigt Tag für Tag, den neuesten oben, woran die Forschung gearbeitet hat: wo gesucht wurde, was
gefunden wurde und was offen bleibt. Es besteht nur aus dem, was die Forschung schon aufgezeichnet hat (die Sitzungen,
ihre Suchen und das Protokoll der Änderungen): ohne KI, es schreibt nichts und kostet nichts.

- **Tag:**
  - die erste Zeile: das Datum, die Zahl der Sitzungen, erledigte und zurückgestellte Aufgaben, neue Personen und neue
    Angaben; wenn die Sitzungen ihre Kosten angegeben haben, auch die Kosten des Tages („+“, wenn eine Sitzung sie
    nicht angegeben hat);
  - darunter zwei bis vier Sätze: wen die Arbeit betraf (bei einer Sitzung ohne Aufgabe die Person ihrer Linie; wenn
    niemanden, „Sitzungen ohne Aufgabe zu einer bestimmten Person: n.“), was gefunden wurde (die neuen Personen und
    die ersten drei neuen Angaben) oder „Nichts Neues gefunden.“, was vergeblich gesucht wurde und was offen bleibt
    (der nächste Schritt der letzten Sitzung jeder Linie, deren Aufgabe nicht erledigt ist, höchstens zwei, und wie
    viele Sitzungen auf Scans warten). Ein Satz nennt höchstens drei Namen, den Rest als Zahl („und weitere (n)“).
- **Sitzung:** unter dem Tag jede für sich, nach Linie und dann nach Zeit:
  - die Zeit von Beginn und Ende, die Linie (bei einer Sitzung ohne Linie, etwa in einer älteren Forschung, „ohne
    Linie“), die Kosten der Sitzung, wenn sie sie angegeben hat;
  - die Aufgabe in Worten, nicht nur ihre Nummer, und wie sie ausging: **erledigt**, **zurückgestellt**, **wartet**,
    **geht nächstes Mal weiter**, **verworfen**, **läuft**;
  - jede Suche: die Frage, das Buch mit seinem Archiv, die Bilder und wie sie ausging (**gefunden**, **nichts
    gefunden**, **teilweise gefunden**, **unentschieden**);
  - die Personen, die die Sitzung zum Stammbaum hinzugefügt hat, mit ihren Jahren („Zum Stammbaum hinzugefügt: …“),
    und neue Angaben mit Datum, Ort und Grad der Sicherheit; höchstens fünf Angaben, den Rest als Zahl;
  - das Ergebnis: **gefunden**, **wartet auf ein Bild** (die Aufgabe wartet auf Scans) oder **nicht gefunden**; keines
    bei einer Sitzung ohne Suchen und ohne Fund. Eine Sitzung, die gesucht hat, ist **gefunden** nur, wenn
    mindestens eine Suche mit einem Fund endete, auch einem teilweisen (oder sie einen Fund bei einem Haus schrieb);
    sonst **nicht gefunden**, auch wenn sie Personen hinzugefügt hat (etwa eine später fortgesetzte Sitzung). Eine
    Sitzung ohne Suchen ist **gefunden** mit einer neuen Person oder einer neuen Angabe. **Ab Forschung 1.40.0**;
    vorher machte jede neue Person oder Angabe das Ergebnis **gefunden**, und die Zeile der Personen lautete „Neue
    Personen: …“;
  - die Zusammenfassung der Sitzung ganz, nicht gekürzt; eine Sitzung, die ohne Zusammenfassung endete, hat
    „Unterbrochen, ohne Eintrag.“, eine laufende „Läuft noch.“;
  - der nächste Schritt.
- **Nur in `--json` und für die App** (die Ausgabe im Terminal hat sie nicht):
  - bei einer neuen Angabe, wo sie gefunden wurde: Quelle, Buch, Archiv, Folio und Bild. Die Angabe einer Familie
    nennt beide Partner. Die Angabe einer Person, die später mit einer anderen zusammengeführt wurde, steht bei der
    Person, in die sie zusammengeführt wurde;
  - bei einer Aufgabe, die noch wartet, worauf sie wartet: Bilder (das Buch und welche Bilder), Antwort auf einen
    Brief (an wen), Antwort aus der Familie, Website, Prüfung, Erlaubnis, Browser des Agenten oder anderes;
  - die Quellen und Geschichten, die die Sitzung hinzugefügt hat (bei einer Geschichte Titel, Entwurf oder fertig
    und über wen), und ihre Zahlen beim Tag.
- **Zeitraum:** `--from <YYYY-MM-DD>` ist der erste Tag eines Zeitraums, der mit dem Tag `--day` endet; statt
  `--days`, nicht beides zugleich. Ein Zeitraum hat höchstens 366 Tage. `--brief` gibt nur die Zahlen der Tage,
  Personen, Angaben und Suchen, ohne die Sätze des Tages, Zusammenfassungen, nächste Schritte und Funde der Suchen:
  für einen langen Zeitraum.
- **Suche in der ganzen Forschung:** `strom diary --search <text>` sucht unabhängig von Tag und Linie:
  - sie findet nur Personen, Angaben, Suchen und Aufgaben, die eine Sitzung des Agenten hinzugefügt oder bearbeitet
    hat; Importe und Änderungen von Hand nicht;
  - eine Person nach dem Namen; eine Angabe nach Art, Datum, Wert, Ort, Hausnummer, Beschreibung, Ursache, zitierter
    Quelle, Buch und Archiv (der Name der Person nur zusammen mit einem Wort der Angabe; ein Name allein findet die
    Person); eine Suche nach Frage, Buch, Orten und Nachnamen; eine Aufgabe nach Text und Büchern;
  - jedes Wort muss passen, unabhängig von Groß- und Kleinschreibung und diakritischen Zeichen. Der Text hat 1–200
    Zeichen und mindestens einen Buchstaben oder eine Ziffer;
  - die Zeile eines Treffers: Tag · Art (**Person**, **Angabe**, **gesucht**, **Aufgabe**): Text, bei einer Person
    ihre Nummer. Die neuesten oben, höchstens 50 („Nur die neuesten 50: weitere Wörter grenzen die Suche ein.“);
    nichts: „In den Sitzungen der Forschung nichts gefunden.“
- **Brücke für die App:** das Tagebuch eines Tages oder von höchstens 31 Tagen zurück, ein Zeitraum von–bis von
  höchstens 92 Tagen auf einmal und die knappe Form wie `--brief`; die Suche in der ganzen Forschung wie `--search`.
  Das Protokoll der Änderungen für den gewählten Zeitraum (die Ansicht **Änderungen**,
  [S4.1.9](S4-research-from-the-app.md#S4.1.9)) gibt höchstens die 500 neuesten Änderungen und sagt, wenn der
  Zeitraum mehr hat. Eine Forschung ohne Agent bietet weder das Tagebuch noch die Suche an.
- **Grenzen:**
  - ein Tag ist ein Tag nach der Uhr dieses Computers. Eine Sitzung über Mitternacht gehört zu dem Tag, an dem sie
    begann; ihre Einträge der folgenden Tage zählen höchstens 2 Tage lang;
  - gelesen werden nur die Aufzeichnungen der gefragten Tage, daher antwortet eine Forschung mit Tausenden Sitzungen
    für einen Tag so schnell wie eine kleine;
  - Tage ohne Sitzung lässt die Ausgabe weg. Hat keiner der Tage eine Sitzung, sagt sie es („Am … keine Sitzung.“)
    und zeigt den letzten Tag mit Arbeit samt dem Befehl, der ihn ausgibt (`strom diary --day 2026-11-18`);
  - ein Strom-Archiv ([R7.8](R7-when-the-agent-works.md#R7.8)) führt kein Tagebuch: der Befehl sagt, dass die Daten
    aus der Strom-App kommen;
  - die Texte sind in der Sprache der Forschung (`--lang` eine andere); `--json` gibt dasselbe mit den Nummern der
    Einträge für ein Programm und die Strom-App.
- **Bedienung:** Terminal: `strom diary` (heute); `--day <YYYY-MM-DD|today|yesterday>` der letzte gezeigte Tag
  (Standard heute); `--days <n>` wie viele Tage von ihm zurück (Standard 1, höchstens 366); `--line <G…>` nur die
  Sitzungen einer Linie; `--from <YYYY-MM-DD>`; `--brief`; `--search <text>`; `--json`. Der Befehl steht in der
  Hilfe für Menschen (`strom help --human`). Im Menü der Forschung ist er der letzte Punkt von „Den Stammbaum
  ansehen: …“: „Das Forschungstagebuch (woran gearbeitet wurde, Tag für Tag)“ zeigt heute wie `strom diary`; in
  einem Strom-Archiv steht er dort nicht. App: der Abschnitt **Tagebuch** in der **Forschungsübersicht**
  ([S4.1.9](S4-research-from-the-app.md#S4.1.9)).
- **Gilt seit:** Forschung 1.39.0
- **Ab Forschung 1.40.0 (Häuser, [S10](S10-houses.md)):**
  - bei einer Sitzung die Zeile „Häuser: …“: die Häuser ihrer Aufgabe (auch das Ortsgerüst) und die Häuser, in die
    sie eingetragen hat, mit dem Namen des Hauses (eigener Name, sonst Ort und Nummer) und der Nummer des Datensatzes
    `A…`;
  - darunter „Zu den Häusern:“ die Einträge des Hauses, die die Sitzung eingetragen hat, mit ihrer Art:
    **Hausnummer**, **auf der Karte**, **Besitzer**, **Bewohner**, **Ereignis**, **Aussehen**, **Karte**, **nur im
    Lesesaal**, **unbekannt**, **durchgegangen**, **von Hand zu öffnen**, beim Ort **Bild** und **Flurname**; bei
    einem Ereignis das Datum, bei einem Eintrag mit Quelle Buch und Folio. Höchstens fünf Einträge, den Rest als
    Zahl;
  - ein Eintrag des Hauses ist ein Fund, außer **durchgegangen**, **unbekannt** und **von Hand zu öffnen**: eine
    Sitzung mit einem solchen Fund hat das Ergebnis **gefunden**, eine Sitzung nur mit den übrigen Einträgen **nicht
    gefunden**;
  - die erste Zeile des Tages hat „Häuser: n“; der Satz über die Funde nennt die Häuser mit Fund („zu Häusern (n):
    …“), nach den Personen;
  - `--search` findet auch ein Haus: nach Name, Ort, Nummern (auch früheren) und Wörtern seiner Einträge, nur ein
    Haus, in das eine Sitzung des Agenten eingetragen oder an dessen Aufgabe sie gearbeitet hat. Die Zeile eines
    Treffers **Haus**: der Name des Hauses und seine Nummer `A…`;
  - `--json` und die Brücke geben dasselbe der Strom-App (bei einem Eintrag auch die Adresse im Web, die er
    zitiert).

<!-- zdroj: research:6d54d6b5, 90cd53ea src/commands/diary.ts (MAX_DAYS 366, FACTS 5, --day today|yesterday|YYYY-MM-DD, --days, --line resolveResearch, actsAsArchive → ui.diary.archive, ui.diary.none.day/none.days, ui.diary.last; cost „+“ costPartial) · src/core/diary.ts (localDay, session.start ve dni = jeho den, AFTER_MS 2 dny, OpsReader jen složky dnů, lineOf: vlastní linie nebo linie úkolu, OUTCOME_OPS, result found|waiting-images|not-found|none, interrupted, about: úkol nebo focus linie, daySummary NAMES 3, vain cut 80, next cut 140 nejvýš 2, images; lastWorkDay; diaryAsked DIARY_DAYS_MAX 31) · src/cli/help.ts HUMAN_COMMANDS diary · cs.json ui.diary.*, ui.help.cmd.diary · CHANGELOG.cs.md 1.39.0 „Deník výzkumu“ · dirigent:spec/142 K1.1–K1.5 · research:04be7cd0, 163bab5b, 9a619ca4 src/core/diary.ts (DiaryWhere source, book, archive, folio, image; DiaryFact partners; liveOwner sloučení; task.awaits kind images|letter|family|web|check|permission|other|browser, book, pages, to; sources, stories title status about; briefDay; daysBetween; diaryAsked DIARY_DAYS_MAX 31, DIARY_RANGE_MAX 92 ?from ?to ?brief) · src/commands/diary.ts (--from s --days ne, MAX_DAYS 366; --brief; --search DIARY_SEARCH_LONGEST 200; entryText bez where, awaits, sources, stories) · src/core/diarysearch.ts (DIARY_SEARCH_MAX 50, searchWords foldText, jen sezení agenta, hits newest first) · src/core/live.ts GET diary/search, logPeriodAsked ?since ?until LOG_MAX 500 cut, BRIDGE_FEATURES diary.range, diary.search, log.since, AGENT_FEATURES diary, diary.range, diary.search · cs.json ui.diary.search.* · research:43899c4a src/cli/menu.ts browse (ui.browse.diary, ne v archivu) · cs.json ui.menu.browse, ui.browse.diary · CHANGELOG.cs.md 1.39.0 „Víc v deníku a hledání v něm“ · 1.40.0: research:18e7b12f src/core/diaryhouses.ts (DiaryHouse id, name diaryHouseName: vlastní jméno, jinak obec a číslo; town; DIARY_HOUSE_KINDS; housesOfTaskRecords: subject A…, housesOfTask, townRecord; houseWrites; houseFound bez passed, unknown, manual) · src/core/diary.ts entryOf (houses, houseFacts, result found s houseFound), dayOf (houses, houseFacts počty, about), daySummary ui.diary.sum.houses · src/commands/diary.ts (ui.diary.houses, ui.diary.houseFacts, FACTS 5, ui.diary.day.houses; --search dům [A…]) · src/core/diarysearch.ts (kind house: jméno, obec, čísla bez notSame, slova položek; jen sezení, které do domu zapsalo nebo pracovalo na jeho úkolu) · src/core/live.ts BRIDGE_FEATURES, AGENT_FEATURES diary.houses · cs.json ui.diary.house.kind.*, ui.diary.search.house · test/cli/diary-houses.test.ts · CHANGELOG.cs.md 1.40.0 „Domy v deníku“ · dirigent:spec/145 T11 · research:26dce6c4 src/core/diary.ts entryOf (searched: hledání found|partial; bez hledání found/persons; houseFound), cs.json ui.diary.persons · CHANGELOG.cs.md 1.40.0 „Domy a deník“ -->

<a id="R1.12"></a>
## R1.12 Strom-Hilfe im Gespräch: `strom ask`

`strom ask` öffnet ein Gespräch mit dem eigenen Agenten des Menschen (auf sein Abonnement oder KI-Guthaben, wie
`strom chat`), der als Hilfe zu Strom antwortet: wie man etwas in der Forschung oder in der App Strom tut, warum strom
etwas abgelehnt hat, was eine Meldung bedeutet. Er ändert nichts: er erklärt und gibt den genauen Befehl, den der
Mensch ausführt.

- **Woraus der Agent antwortet:** aus der Dokumentation, die strom mitbringt (`strom doc`, [R1.8](#R1.8)), aus der
  Hilfe der Befehle, aus dem Zustand dieses Stammbaums und aus dem Code genau der installierten Version (die
  öffentlichen Repositorys bei ihrem Versions-Tag, nie die laufende Entwicklung). Kennt er die Antwort nicht, sagt er
  das und bietet eine Meldung für den Autor an (`strom error`, [R13](R13-reporting-a-problem.md)). Die Anleitung für
  den Agenten: `strom guide ask`.
- **Er ändert nichts:**
  - strom lehnt im Gespräch jeden Befehl ab, der schreibt oder Arbeit startet; `--dry-run` liest nur, `strom doctor
    --fix` lehnt er ab;
  - Claude Code läuft ohne die Werkzeuge zum Bearbeiten von Dateien, Codex nur lesend;
  - es öffnet sich auch über einem Stammbaum, in den strom zu schreiben ablehnt, und schreibt nichts hinein;
  - in der Desktop-App des Agenten (`--where app` oder die Einstellung `agent.where app`) erzwingt strom das
    Schreibverbot nicht; es gilt nur die Anweisung an den Agenten.
- **Eine Meldung ohne eigenen Weg weiter:** bei Fehlern, die selbst nicht sagen, was zu tun ist (Stammbaum außerhalb
  von strom geändert, beschädigte Historie, Reste im Index, Siegel mit einem anderen Schlüssel, zurückgesetzte
  Historie; [R14](R14-seal-and-integrity.md)), bietet strom unter der Meldung an: „Erklärt auch der Agent als Hilfe zu
  Strom (er liest nur, ändert nichts): strom ask --error <Code>“. Dem Agenten, mit `--json`, im Strom-Archiv und nach
  Fehlern des Systems bietet er das nicht an.
- **Grenzen:** die App Strom hat noch keinen Link auf `strom ask`; die Optionen `--app` und `--from` sind für sie
  vorbereitet.
- **Bedienung:** Terminal: `strom ask`, `strom ask "Warum zeigt die App nicht den ganzen Stammbaum?"`, `strom ask
  --error <Code>`, `--where app|terminal`, `--print` (gibt den Befehl des Agenten aus, statt ihn zu
  starten).
- **Gilt seit:** Forschung 1.40.0

<!-- zdroj: research:402a0af7, a7318b03, f2180fff, afcbbc2a, 7246cd9b src/commands/start.ts ask, src/core/helpmode.ts, src/commands/delegate.ts (STROM_HELP: zápis a spuštění práce odmítnuto, --dry-run čte, doctor --fix odmítnuto; Claude Code bez nástrojů úprav, Codex read-only; agent.where app jen pokyn; strom ve stavu odmítnutí zápisu) · src/core/doc.ts UNCLEAR_ERRORS (tree.changed-outside, tree.git-damaged, tree.index-leftovers, seal.other-key, tree.history-reverted; ne agent, --json, archiv, systémové chyby) · assets/lang/cs.json ui.ask.* (ui.ask.offer) · strom help ask (97f24e5a) · strom guide ask · CHANGELOG.cs.md výzkumu 1.40.0 „Nápověda Stromu v rozhovoru“ · app:a85c48b3 bez odkazu ask (grep) -->

<a id="R1.13"></a>
## R1.13 Suche in der Forschung: `strom find`

`strom find <Text…>` findet Wörter in jedem Text der Datensätze der Forschung (Namen, Notizen, Erzählungen,
Abschriften, Berufe, Aufgaben…) und zeigt das Gefundene in Gruppen nach Typ. Für Angaben zu Personen (wie viele
Müller, wer im Haus Nr. 12 lebte) gibt es `strom query` ([R1.9](#R1.9)).

- **Die Anfrage:**
  - die Wörter eines Arguments müssen alle in einem Datensatz stehen, in beliebigen Feldern; Diakritik zählt nicht;
  - Text in Anführungszeichen innerhalb eines Arguments ("…", „…“) wird so gefunden, wie er geschrieben ist, in einem
    Feld (`strom find '"Mühle abgebrannt"' olsinky`);
  - mehrere Argumente sind mehrere Suchen auf einmal (etwa alte Codes einer übernommenen Forschung): jede hat eine
    eigene Überschrift und Gruppen, und die ohne Treffer nennt die Zeile „nothing found for: …“.
- **Gruppen** in fester Reihenfolge: `person`, `family`, `house`, `source`, `media`, `input`, `hypothesis`,
  `conflict`, `search`, `task`, `place`, `lesson`, `research`, `recordset`, `repository`, `session`. Überschrift
  einer Gruppe „person · 12“.
  - eine Zeile: Nummer des Datensatzes, Titel, das Feld, in dem der Text steht (`name`, `note`, `story`,
    `transcript`, `occupation`, `what`…), und ein Ausschnitt um den ersten Treffer (höchstens 100 Zeichen);
  - Reihenfolge in der Gruppe: der Datensatz, dessen Nummer die Anfrage ist, dann Datensätze mit der Anfrage im Titel
    (Namen), dann die übrigen in der Reihenfolge der Dateien. Personen mit der Anfrage in irgendeinem ihrer Namen
    (auch in einer Variante des Namens) kommen vor Personen, die sie nur in ihrem Text haben (Erzählung, Notiz);
    die Suche aus der App ([S4.7](S4-research-from-the-app.md#S4.7)) ordnet Personen nicht so;
  - ein Haus wird auch über seine Gemeinde gefunden; seine Besitzer, Bewohner und Ereignisse sind die Felder
    `holder`, `resident` und `timeline` (Geschichte des Hauses), eine Erzählung das Feld `story`.
- **Kürzung:** eine Gruppe zeigt 5 Zeilen und darunter „… 7 more: strom find mlynar --type person“. Mit einem Typ
  (`--type person`) kommen alle Zeilen, seitenweise (`--limit`, `--page`).
- **Typen:** `--type person,house` oder `--type` mehrmals (auch `--kind`); ein unbekannter Typ ist ein Fehler mit der
  Liste der Typen.
- **Dateien der Forschung:** das Ende sagt, wenn auch die Dateien der Forschung (`inputs/`, `notes/`) den Text haben:
  „12 found in 3 types · also in 2 files: strom grep mlynar“; ohne Treffer in den Datensätzen „nothing found in the
  records · in 2 files: strom grep …“. `strom grep` zeigt diese Zeilen; `--no-files` durchsucht die Dateien nicht.
- **`--json`:** `total`, `hits` (Nummer, Typ, Titel, Ausschnitt, Feld), `groups` (Typ und Anzahl) und `files` (Dateien
  und Zeilen, nur wenn es welche gibt); mit mehreren Argumenten auch `missing` (was nichts fand) und `queries` (jede
  Suche einzeln).
- **Grenzen:**
  - sie durchsucht keine Texte, die die Forschung zurückgezogen oder ersetzt hat (zurückgezogene Namen und Notizen,
    ältere Fassungen), und keine Titel von Personen (Ing., jun.); einen ganz zurückgezogenen Datensatz findet
    `strom find`, die Suche aus der App nicht ([S4.7](S4-research-from-the-app.md#S4.7));
  - die Ausgabe ist englisch (Überschriften, Zeilen der Kürzung und der Zusammenfassung).
- **Bedienung:** Terminal: `strom find "Nr. 12"`, `strom find mlynar --type person,house`,
  `strom find "Nr. 12" "Nr. 15" mlynar`, `--no-files`, `--json`. App: Feld **Im Stammbaum suchen…**
  ([A9.10](A9-using-the-app.md#A9.10), [S4.7](S4-research-from-the-app.md#S4.7)).
- **Gilt seit:** Forschung 1.41.0 (die Suche `strom find` ohne Gruppen ist älter)

<!-- zdroj: research:f8f65d02, b38a5073 src/commands/analysis.ts find (FIND_SHOWN 5, row: id, label 34, field, snippet; „… N more: … --type“, jeden typ: paginate, souhrn „N found in M types · also in …“, „nothing found in the records · in …“, „nothing found for: …“, --type/--kind, unknown type, --no-files, data total/hits/groups/files, missing/queries) · src/core/find.ts FIND_ORDER, parseQuery (OPEN/CLOSE uvozovky), snippetOf (100), fieldsOf (obec domu), matchQuery (rank: ID, název, ostatní; opts.live jen most), findInFiles · research:912d0525 peopleNamedFirst, namedSo (osoby s dotazem v kterémkoli jménu před textem; most GET /find drží pořadí matchQuery), test/cli/find-people-named.test.ts, CHANGELOG.cs.md 1.41.0 „Nejdřív lidé toho jména“ · src/core/searchtext.ts searchFields (NOT_SEARCHED retractedNames, retractedNotes, edits, noteEdits; tituly osob ne; fieldOf story, timeline, holder, resident) · strom help find · CHANGELOG.cs.md výzkumu 1.41.0 „Hledání seskupené podle typu“ · dirigent:spec/165 U3 · prace/1204-vyzkum-165-find, -n1 -->
