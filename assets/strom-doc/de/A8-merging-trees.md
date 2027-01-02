<a id="A8"></a>
# A8 Zusammenführen von Stammbäumen

Wie die Strom-App zwei Stammbäume zusammenführt: eine GEDCOM-Datei mit einem Stammbaum, zwei Stammbäume oder eine
Ansicht mit einem Stammbaum. Beschrieben wird die App 3.21.2; Änderungen aus einer neueren Version tragen deren
Nummer. Ab App 3.32.0 führt jedes Zusammenführen der Assistent **Stammbäume zusammenführen** ([A8.5](#A8.5) bis
[A8.13](#A8.13)), und das Verbinden von Stammbäumen bietet **Struktur ändern…**
([A14.5](A14-trees-and-structure.md#A14.5)). Das Zusammenführen einer doppelten Person innerhalb eines Stammbaums ist
etwas anderes ([A5.6](A5-tree-check.md#A5.6)).

<a id="A8.1"></a>
## A8.1 Zusammenführen legt immer einen neuen Stammbaum an

Gilt nicht mehr ab App 3.32.0, ersetzt durch [A8.5](#A8.5): Der Assistent schreibt in den gewählten Stammbaum oder legt
einen neuen an.

Das Ergebnis des Zusammenführens wird als **neuer Stammbaum** gespeichert. Beide ursprünglichen Stammbäume und die
Datei bleiben unverändert.

| Woher | Bedienung |
|---|---|
| GEDCOM-Datei | **Import → GEDCOM importieren → Mit Vorhandenem zusammenführen** |
| anderer Stammbaum | Verwaltung der Stammbäume, beim Stammbaum **Stammbaum zusammenführen** → **Zielstammbaum auswählen** → **Zusammenführen starten** |
| gerade in der Ansicht gezeigte Personen | **Diese Ansicht zusammenführen mit…** und Wahl eines anderen Stammbaums |

- Vor dem Speichern fragt die App nach **Name für den zusammengeführten Stammbaum:** (Standard „Ziel + Quelle“).
  Nach dem Zusammenführen zeigt sie die Zahl der zusammengeführten und hinzugefügten Personen und bietet den Wechsel
  zum neuen Stammbaum an.
- **Grenzen:** eine leere Ansicht lässt sich nicht zusammenführen; eine Ansicht wird nur in einen anderen Stammbaum
  zusammengeführt.
- **Gilt seit:** App 1.0.0; Diese Ansicht zusammenführen mit… App 1.19.0

<!-- zdroj: app:src/merge/ui.ts:1421 newTreeNamePrompt, :1447 TreeManager.createTree · src/ui/merge-ui.ts:595 mergeViewInto · strings.ts merge.newTreeNamePrompt, merge.switchToNewTree, merge.mergeViewInto, merge.mergeViewEmpty, merge.mergeViewNoTarget, treeManager.mergeSourceTree, treeManager.selectTargetTree, treeManager.startMerge, importDialog.mergeExisting · git v1.19.0 (cf43bde) -->

<a id="A8.2"></a>
## A8.2 Abgleich der Personen

Die App sucht zu jeder Person aus der zusammengeführten Quelle eine Person im Zielstammbaum und gibt dem Paar einen
Übereinstimmungswert.

- Der Wert ergibt sich aus der Ähnlichkeit von Name, Geburtsdatum und Geburtsort, Sterbedatum und aus der
  Übereinstimmung von Eltern und Partnern. Das Geschlecht darf nicht widersprechen.
- **Hoch** ist eine Übereinstimmung ab 85, **Mittel** ab 55, sonst **Niedrig**. Eine Person ohne Übereinstimmung
  ist **Neu**.
- Der Assistent nennt bei einer Übereinstimmung den Grund (zum Beispiel „Name und Geburtsjahr“, „Kind einer
  abgeglichenen Person“).
- **Grenzen:** Platzhalterpersonen (leerer Platz für einen unbekannten Elternteil) werden nicht abgeglichen. Eine
  Person ohne Vornamen, die über eine verwandte Person abgeglichen wurde, geht immer zur Kontrolle.
- **Gilt seit:** App 1.0.0
- **Ab App 3.26.0:** Personen werden auch nach der Programm-ID abgeglichen (`_UID` = `UID`, `_FSFTID` = `EXID` mit der
  Adresse familysearch.org), mit dem Grund **Gleiche ID in der Datei**. Sicher ist eine solche Übereinstimmung nur bei
  ähnlichem Namen, einem Geschlecht nicht Mann gegen Frau, Geburtsjahren höchstens 3 auseinander und ohne abweichende
  globale ID; sonst ist sie ein Vorschlag mit einem Wert von höchstens 79. Datensatzkennung und `RIN` geben einer
  Übereinstimmung der Namen 25 Punkte dazu, nur bei Dateien desselben Programms. Familien werden nicht nach der ID
  abgeglichen ([S6.7](S6-tree-from-another-program.md#S6.7)).
- **Ab App 3.27.0:** eine ID des Programms (`_UID`, `UID`, `_FSFTID`, `AFN`, `EXID`), die im Stammbaum mehr
  als eine Person trägt, sagt nicht, welche es ist: Sie begründet allein keine Übereinstimmung, sie bietet sie nur an.
- **Ab App 3.32.0:** ein Paar mit einem Wert von 80 und mehr wird vorab verbunden, bei einem niedrigeren Wert
  entscheidet der Mensch; eine Person ohne Übereinstimmung ist neu ([A8.7](#A8.7)). Die Bezeichnungen **Hoch**,
  **Mittel** und **Niedrig** werden nicht mehr gezeigt. In einer App neuer als 3.41.0 zeigt der Assistent auch den
  Wert nicht, nur was gleich ist und was abweicht.
- **App neuer als 3.41.0:** eine Person mit gleichem Namen und gleichen Daten, aber anderem Geschlecht wird als Paar
  angeboten. Das Paar wird nie von selbst verbunden ([A8.7](#A8.7)).

<!-- zdroj: app:src/merge/matching.ts:318 findMatches, :781 (85 high, 55 medium), :790 calculateMatchScore, :618 UNKNOWN_NAME_MATCH_SCORE · strings.ts merge.highConfidence, merge.mediumConfidence, merge.lowConfidence, merge.matchReasons · 3.27.0: app:b5595ca1 src/merge/matching.ts idNamesSeveral (víc osob stromu se stejným silným ID → jen idCandidate), findDirectMatches · src/merge/id-match.ts STRONG_TAGS · CHANGELOG.cs.md 3.27.0 · spec 066 K3.2 -->

<a id="A8.3"></a>
## A8.3 Was der Mensch entscheidet

Der Assistent **Daten zusammenführen** zeigt Übereinstimmungen, Konflikte und neue Personen. Jede Übereinstimmung
lässt sich entscheiden.

| Auswahl | Was mit der Person aus der Quelle geschieht |
|---|---|
| **Bestätigen** | sie wird mit der Person des Stammbaums zusammengeführt |
| **Ablehnen** | sie wird als neue Person hinzugefügt |
| **Überspringen** | sie wird gar nicht übernommen |
| **Mit Vorhandener abgleichen** | sie wird mit einer von Hand gewählten Person zusammengeführt |

- Eine unentschiedene Übereinstimmung mit Wert 50 und mehr wird beim Zusammenführen von selbst bestätigt; eine
  unentschiedene unter 50 wird als neue Person hinzugefügt. Bleiben unentschiedene unsichere Übereinstimmungen, fragt
  die App vor dem Zusammenführen.
- **Nur vorhandene Personen aktualisieren (keine neuen hinzufügen)** ergänzt abgeglichene Personen und fügt keine
  neue Person hinzu.
- Eine Angabe, die beide Seiten unterschiedlich haben, ist ein Konflikt: **Vorhandenes behalten** oder **Aus dem
  Import übernehmen**; ein genaueres Datum oder ein vollständigerer Wert ist **vorgeschlagen**. Beim Paar werden so
  Beziehungsstatus, Datum und Ort der Hochzeit und Enddatum gelöst. Eine Angabe nur auf einer Seite wird ergänzt.
- Ein begonnenes Zusammenführen lässt sich beim Schließen **Für später speichern**; es kehrt als **Ausstehende
  Zusammenführungen** zurück.
- **Gilt seit:** App 1.0.0; Konflikte des Paares App 3.0.0; Überspringen und Nur vorhandene Personen aktualisieren
  App 1.19.0
- **Ab App 3.26.0:** eine unentschiedene Übereinstimmung wird erst ab dem Wert 80 von selbst bestätigt (im Assistenten
  vorab bestätigt, ✓). Eine Übereinstimmung von 50–79 wird nur angeboten (?) und ohne Entscheidung des Menschen als
  neue Person hinzugefügt: eine doppelte Person lässt sich später zusammenführen, ein falsches Zusammenführen lässt
  sich nicht rückgängig machen.
- **Ab App 3.32.0:** entschieden wird im Assistenten: Paare im Schritt **Dieselben Personen** ([A8.7](#A8.7)),
  abweichende Angaben im Schritt **Was gilt** ([A8.9](#A8.9)). Die Auswahlen **Bestätigen**, **Ablehnen**,
  **Überspringen** und **Nur vorhandene Personen aktualisieren** werden ersetzt durch **Ja, dieselbe Person**, **Nein,
  eine andere Person**, **Nicht übernehmen** und den Umfang **Nur vorhandene ergänzen**. Zusätzlich gilt:
  - ein Paar mit einem Wert unter 80 wird ohne Entscheidung des Menschen nicht verbunden; die übrigen unentschiedenen
    lassen sich auf einmal als neu hinzufügen oder auslassen ([A8.7](#A8.7)). Jede Person des Imports endet genau
    einmal: verbunden, hinzugefügt oder durch eine ausdrückliche Wahl ausgelassen;
  - der Vorschlag des Imports ist nur ein Rat: eine abweichende Angabe ohne Wahl des Menschen behält den Wert des
    Stammbaums;
  - ein Zusammenführen, bei dem etwas verloren ginge, wird nicht gespeichert: vor dem Schreiben werden die Summen der
    Personen, Paare, Verbindungen, Quellen, Fotos und Dateien und die Verweise geprüft; stimmen sie nicht, sagt es
    „Die Summen stimmen nicht: nichts wurde gespeichert.“ und was nicht stimmt;
  - eine Quelle des Imports mit einer ID, die der Stammbaum schon für eine andere Quelle hat, kommt als neue Quelle;
  - der Erfolg wird erst nach dem tatsächlichen Schreiben in den Speicher gemeldet.

<!-- zdroj: app:src/merge/executor.ts:78 AUTO_CONFIRM_SCORE, :110 detectPartnershipConflicts, :302 toAdd (updateOnly, skip, reject), :792 mergePersonData · src/merge/ui.ts:1408 pendingGate · strings.ts merge.confirm, merge.reject, merge.skip, merge.manualMatch, merge.updateOnlyLabel, merge.keepExisting, merge.useImport, merge.suggestedPrecise, merge.partnershipFields, merge.closeSave, merge.pendingMerges · git v3.0.0 (2218cea), v1.19.0 (cf43bde) -->

<a id="A8.4"></a>
## A8.4 Was mit dem Stammbaum übernommen wird

Außer Personen und Beziehungen werden auch die Listen zusammengeführt, die dem ganzen Stammbaum gehören.

- **Quellen:** dieselbe Quelle (dieselbe Signatur, sonst dieselbe Beschreibung) wird nicht verdoppelt; Zitationen
  gehen auf die behaltene Quelle über, und fehlende Abschrift und fehlendes Datum werden ergänzt.
- **Ab App 3.27.0:** Eine Quelle, die sich von der behaltenen nur in der Standard-Zuverlässigkeit unterscheidet, ist
  dieselbe Quelle und wird nicht verdoppelt; die übertragenen Zitationen behalten ihre Zuverlässigkeit
  ([A2.6.1](A2-loading-a-family-tree.md#A2.6.1)). Ein anderes Eintragsdatum oder andere Zeilen der Zitation ergeben
  weiter eine eigene Quelle.
- **Orte:** Koordinaten, Ortsdatensätze und andere Namen von Orten werden vereinheitlicht; wo beide Stammbäume
  denselben Ort kennen, gilt der Zielstammbaum.
- **Namensschreibweisen** ([A4.5](A4-surnames-and-families.md#A4.5)) werden vereinheitlicht; Gruppen, die sich
  überschneiden, werden verbunden.
- Der neue Stammbaum beginnt ohne Standardperson und -ansicht ([A6.1.1](A6-views.md#A6.1.1)).
- Die App sagt vor dem Zusammenführen, wie viele Probleme der Prüfung beide Stammbäume haben, und bietet nach dem
  Zusammenführen die Prüfung an, wenn das Zusammenführen neue gebracht hat ([A5](A5-tree-check.md)).
- **Grenzen:** den wiederholten Import der Datei einer Forschung in den Stammbaum der Forschung behandelt
  [S1](S1-connecting-app-and-research.md).
- **Gilt seit:** App 1.0.0; Meldung der Probleme der Prüfung App 1.19.0
- **Ab App 3.26.0:** Notizen von Person, Beziehung und Quelle werden beim Zusammenführen nicht verdoppelt. Vor dem
  Zusammenführen wird eine Sicherung des Stammbaums gespeichert ([S6.5](S6-tree-from-another-program.md#S6.5)). Nach
  dem Zusammenführen mit der Datei eines anderen Programms zeigt die App die Karte **Wie weiter**
  ([S6.4](S6-tree-from-another-program.md#S6.4)). Das manuelle Zusammenführen zweier Personen
  ([A5.6](A5-tree-check.md#A5.6)) verbindet die Notizen nicht.
- **Ab App 3.28.0:** gemeinsame Ereignisse ([A10.1](A10-shared-events.md#A10.1)) werden nicht verdoppelt: sie werden
  mit den Ereignissen des Zielstammbaums gepaart und übernehmen dessen gemeinsames Ereignis; ein eigenes Ereignis
  „Census“ wird mit einer Volkszählung gepaart. Die Zusammenfassung „Gemeinsame Ereignisse: n zusammengeführt“
  ([A10.6](A10-shared-events.md#A10.6)).
- **Ab App 3.32.0:**
  - die Sicherung **Vor dem Zusammenführen** nimmt der Assistent bei allen Eingängen und immer, auch bei
    ausgeschalteten automatischen Sicherungen ([A8.10](#A8.10), [S6.5](S6-tree-from-another-program.md#S6.5));
  - ein für später gespeichertes begonnenes Zusammenführen erkennt, dass sich der Stammbaum inzwischen geändert hat:
    die Vorschläge werden neu berechnet, entschiedene Paare bleiben ([A8.5](#A8.5));
  - die Karte **Wie weiter** erscheint nur nach einem Zusammenführen, das einen neuen Stammbaum anlegt; nach dem
    Zusammenführen in einen bestehenden Stammbaum ist die Datenprüfung im Schritt **Fertig** (**Stammbaum prüfen**,
    [A8.11](#A8.11));
  - der Stammbaum bewahrt einen Eintrag seiner Zusammenführungen (Datenversion 26); ältere App-Versionen öffnen einen
    solchen Stammbaum nur schreibgeschützt.
- **Ab App 3.33.0:** ein zusammengeführter Stammbaum der App ist ein Import: er bekommt einen eigenen Vermerk über den
  Import (Programm **Strom**, Name des Stammbaums oder der Datei, Tag der Zusammenführung), und seine Angaben haben die
  Marke **Aus dem Stammbaum**, nicht ✓. Angaben aus dem eigenen Import des zusammengeführten Stammbaums behalten ihren
  Vermerk; geänderte und bestätigte Angaben und die Angaben des Zielstammbaums bekommen die Marke nicht.
  **Rückgängig** nimmt den Vermerk und die Marken zurück ([S6.10](S6-tree-from-another-program.md#S6.10)).

<!-- zdroj: app:src/merge/executor.ts:211 executeMerge (mergeSourceCatalogs, places, mergePlaceRecords, mergePlaceAliases, addSurnameGroup, delete defaultPersonId/defaultView) · src/merge/ui.ts countNewMergeIssues · strings.ts merge.preValidationWarning, merge.newIssues · git v1.19.0 (00e5d38) · 3.27.0: app:dde0151a src/merge/executor.ts sourceKey bez quality, takeCitationQuality, remapCitations; app:5721b016 unionCitations · 3.28.0: app:80c2ffb9 src/merge/* (shareId, Census ↔ census), strings.ts merge.sharedJoined · 3.33.0: app:46973902 src/merge/merged-import.ts, src/import-origin.ts · research:f19661bb (origin.import) -->

<a id="A8.5"></a>
## A8.5 Der Assistent Stammbäume zusammenführen

Jeden Import eines Stammbaums in einen Stammbaum und jedes Zusammenführen zweier Stammbäume führt ein Assistent. Er
zeigt nur die Schritte, in denen es etwas zu tun gibt. In den Stammbaum wird nichts geschrieben, bis das Schreiben im
Schritt **Zusammenfassung** bestätigt ist.

| Woher | Assistent | Bedienung |
|---|---|---|
| GEDCOM-Datei | **Stammbaum importieren** | **Import → GEDCOM importieren**; aus Stammbäume verwalten beginnt er mit der Auswahl **Neuer Stammbaum** |
| anderer Stammbaum | **Stammbäume zusammenführen** | **Struktur ändern…** › **Personen aus diesem Stammbaum in einen anderen übernehmen…** › **Der ganze Stammbaum** ([A14.5](A14-trees-and-structure.md#A14.5)); das Ziel ist der geöffnete Stammbaum, beim geöffneten Stammbaum ein anderer |
| Auswahl von Personen des Stammbaums (Stammlinie, Liste, Linie, Ansicht, von Hand) | **Stammbäume zusammenführen** | **Struktur ändern…** › **Personen aus diesem Stammbaum in einen anderen übernehmen…** › **Eine Auswahl…** |
| GEDCOM- oder Strom-Datei (JSON) in den geöffneten Stammbaum | **Stammbaum importieren** | **Struktur ändern…** › **Aus einer Datei in diesen Stammbaum…** |
| anderer Stammbaum in den geöffneten Stammbaum | **Stammbäume zusammenführen** | **Struktur ändern…** › **Personen aus einem anderen Stammbaum hierher übernehmen…** ([A14.5](A14-trees-and-structure.md#A14.5)) |
| GEDCOM-Datei oder Strom-Stammbaum (`.json`), auf dem Fenster der App abgelegt | **Stammbaum importieren** | die Datei auf das Fenster ziehen; Ziel ist der geöffnete Stammbaum ([A8.5.1](#A8.5.1)) |
| Datei, auf der Zeile eines Stammbaums in Stammbäume verwalten abgelegt, Zeile eines Stammbaums auf eine andere Zeile gezogen | **Stammbaum importieren** / **Stammbäume zusammenführen** | Stammbäume verwalten; Ziel ist der Stammbaum der Zeile, auf der abgelegt wurde ([A8.5.1](#A8.5.1)) |
| aus einem anderen Strom gesendete Änderungen, Antwort auf einen geteilten Stammbaum | **Empfangene Änderungen** | Vorschau der empfangenen Änderungen → **Im Detail prüfen**; Fenster der Antwort → **Prüfen und zusammenführen** ([A8.5.2](#A8.5.2)) |

- **Schritte:** **Woher und wohin** ([A8.6](#A8.6)), **Dieselben Personen** ([A8.7](#A8.7)), **Wen hinzufügen**
  ([A8.8](#A8.8)), **Was gilt** ([A8.9](#A8.9)), **Zusammenfassung** ([A8.10](#A8.10)) und nach dem Schreiben
  **Fertig** ([A8.11](#A8.11)). Der erste Schritt und **Zusammenfassung** sind immer da, die anderen nur, wenn es in
  ihnen etwas zu entscheiden gibt:
  - **Dieselben Personen**, wenn mindestens ein Paar gefunden wurde;
  - **Wen hinzufügen**, wenn eine neue Gruppe von Personen keine Verbindung zum Stammbaum hat oder wenn nur einige
    Personen gewählt werden;
  - **Was gilt**, wenn sich die Stammbäume bei Eltern, Partner oder Heirat widersprechen, und beim Umfang **Angabe für
    Angabe entscheiden**, wenn Angaben abweichen.

  Ein ausgelassener Schritt lässt sich aus der Zusammenfassung öffnen. Eine Entscheidung kann einen Schritt
  hinzufügen; ein Schritt, der schon auf dem Weg liegt, verschwindet nicht.
- Oben stehen die Aufgabe des Schritts in einem Satz, wie viel noch zu entscheiden ist und „Schritt 2 von 3 ·
  Dieselben Personen“; ein Klick zeigt alle Schritte. Die Hauptschaltfläche führt zum nächsten Unentschiedenen
  („Nächste Entscheidung (4)“), dann zum nächsten Schritt oder **Weiter zur Zusammenfassung**, und am Ende schreibt
  sie.
- Der Vergleich eines großen Stammbaums zeigt den Fortschritt und eine Zeitschätzung. **Abbrechen** verliert nichts:
  die Wahl aus dem ersten Schritt bleibt, und der Vergleich lässt sich neu starten.
- Ein vor dem Schreiben geschlossener Assistent sagt „Nichts wurde geschrieben. 12 von 40 Paaren sind entschieden; das
  lässt sich speichern und später abschließen.“, und die Entscheidungen lassen sich **Für später speichern**. Das
  gespeicherte Zusammenführen wartet unter Stammbäume verwalten bei seinem Zielstammbaum als **Unvollendete
  Zusammenführung** ([A14.1](A14-trees-and-structure.md#A14.1)). Hat sich der Zielstammbaum inzwischen geändert, sagt
  der Assistent es beim Fortsetzen; die Vorschläge werden neu berechnet, entschiedene Paare bleiben.
- Ein Zusammenführen, das beim letzten Mal nicht beendet wurde (geschlossenes Fenster, Absturz), meldet die App beim
  nächsten Öffnen: Stammbaum und Datei sind unverändert.
- **Grenzen:** eine GEDCOM-Datei in einen leeren Stammbaum wird weiter über **In Stammbaum einfügen** ohne Assistenten
  eingefügt ([A2](A2-loading-a-family-tree.md)). Das Zusammenführen zweier Personen eines Stammbaums ist etwas anderes
  ([A5.6](A5-tree-check.md#A5.6)).
- **Gilt seit:** App 3.32.0; nur die nötigen Schritte und ihre heutigen Namen in einer App neuer als 3.41.0 (früher
  immer sechs Schritte). Vor 3.32.0 legte das Zusammenführen immer einen neuen Stammbaum an ([A8.1](#A8.1)). Die
  früheren **Mit Stammbaum zusammenführen…** im ⋯ von Stammbäume verwalten und **Ansicht zusammenführen mit…**
  ersetzte in derselben Version **Struktur ändern…**.

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/wizard-steps.ts (cesta), wizard-task.ts (úkol a zbytek), wizard-ui.ts (hlavní tlačítko, zavření) · strings.ts mergeWizard.steps, stepOf, stepsAll, btnNextPending, btnToSummary, closeMsg, structure.optInto, optFrom · dirigent:spec/204 -->
<!-- zdroj: app:debf50cc (3.32.0) src/merge/ui.ts startMerge, repeatLine, resume, step6Env · src/merge/wizard-steps.ts stepInfo (přeskočené kroky) · src/merge/wizard-ui.ts title (titleImport, titleTrees, titleShare, titleCompare) · src/ui/import-export.ts openGedcomGuide (prázdný strom → showGedcomResultDialog), src/ui/merge-ui.ts (crashed, pendingMergeFound) · src/ui/share-ui.ts reviewChangePacketInMerge · strings.ts mergeWizard.steps, cntJoined, cntNew, cntSkipped, cntPending, cntTotal, comparing, comparingNote, stop, closeMsg, savedLater, resumeChanged, crashed, treeManager.mergeInto, menu.mergeViewInto, shareDiff.reviewDetail, merge.pendingMerges · CHANGELOG.cs.md 3.32.0 · dirigent:spec/134-bezpecne-slouceni-stromu §1–§13 · dirigent:test/vysledek-1123-scenare-app.md · app:52171573 (dotaz 10: větší okno, lišta kroků s počty, pod 1100 px číslem) · 6e36ad08 (V-N4: cílový strom v nadpisu, stavovém řádku, Porovnat, řádku rozpracovaného) · a9bc0b6b, f0c5a3fb (139: Sloučit do jiného stromu a Sloučit pohled do… nahrazené Změnit strukturu; mergeViewInto bez volajícího) · strings.ts structure.pendingRow -->

<a id="A8.5.1"></a>
### A8.5.1 Eine mit der Maus abgelegte Datei oder ein Stammbaum

Eine GEDCOM-Datei und ein Strom-Stammbaum (`.json`) lassen sich durch Ziehen in den Assistenten bringen: auf das
Fenster der App oder auf die Zeile eines Stammbaums in Stammbäume verwalten. Was geschieht, bestimmen die Datei und die
Stelle, an der sie abgelegt wird.

- **Auf dem Fenster der App:**
  - eine `.ged`-Datei öffnet den Assistenten **Stammbaum importieren** mit dem Ziel im geöffneten Stammbaum
    (**Neuer Stammbaum**, **Zu Stammbaum hinzufügen**, **Nur vergleichen**);
  - eine `.json`-Datei wird zuerst gelesen. Ein Stammbaum öffnet denselben Assistenten; ein verschlüsselter Stammbaum
    fragt vorher nach dem Passwort. Die Sicherung **Alle exportieren** und ein Änderungspaket aus einem anderen Strom
    gehen den Weg des JSON-Imports. Eine andere `.json`-Datei ist für eine Forschung, die Stapel annimmt, Material
    ([R11.4](R11-material-from-the-user.md#R11.4)); sonst sagt die App „{Datei} ist keine lesbare Stammbaumdatei
    (.json). Nichts wurde geändert.“;
  - mehrere Dateien auf einmal gehen bei einer Forschung, die Stapel annimmt, in einen Stapel; sonst entscheidet die
    erste Datei;
  - während des Ziehens wird eine einzelne Datei vom Typ JSON als Stammbaum genommen: die Aufschrift über dem Fenster
    sagt, dass sich der Assistent öffnet, kein Stapel;
  - eine andere Datei lehnt das Fenster ab: „Hier können nur GEDCOM-Dateien (.ged) und Strom-Stammbäume (.json)
    abgelegt werden.“ Der leere Bildschirm bietet „.ged- oder .json-Datei zum Öffnen hier ablegen“ an.
- **Auf der Zeile eines Stammbaums in Stammbäume verwalten:**
  - eine `.ged`- oder `.json`-Datei, auf einer Zeile abgelegt, öffnet den Assistenten mit der Auswahl **Zu Stammbaum
    hinzufügen** und dem Stammbaum dieser Zeile als Ziel. Der geöffnete Stammbaum bleibt geöffnet; das Schließen des
    Assistenten führt zurück zu Stammbäume verwalten;
  - die Zeile eines Stammbaums, mit der Maus auf eine andere Zeile gezogen, öffnet den Assistenten **Stammbäume
    zusammenführen**: der gezogene Stammbaum ist der Import, der Stammbaum darunter das Ziel;
  - die Zeile unter einer gezogenen Datei ist gestrichelt umrandet und sagt, was das Ablegen tut: „Ablegen: {Datei}
    zum Stammbaum {Stammbaum} hinzufügen“;
  - ein Stammbaum, in den gerade nicht geschrieben werden kann (gesperrt, live verfolgt, aus einer neueren
    App-Version), wird nicht zum Ziel: der Assistent bleibt bei der Auswahl **Zu Stammbaum hinzufügen** ohne gewähltes
    Ziel, und die Kachel dieses Stammbaums im ersten Schritt sagt, warum. Ein anderer Stammbaum wird nicht von selbst
    gewählt;
  - eine Zeile, die auf sich selbst abgelegt wird, Ablegen per Berührung oder in einer schreibgeschützt geöffneten App
    bewirkt nichts. Das Menü ⋯ der Zeile bleibt.
- **Grenzen:** ohne den Assistenten wird nichts geschrieben; das Schreiben gilt wie jedes Zusammenführen und lässt
  sich zurücknehmen ([A8.12](#A8.12)).
- **Bedienung:** eine Datei auf das Fenster oder auf eine Zeile von Stammbäume verwalten ziehen; die Zeile eines
  Stammbaums auf eine andere Zeile ziehen.
- **Gilt seit:** App 3.32.0

<!-- zdroj: app:b907d506 src/drop-route.ts dropRoute (guide-ged, json, batch, refuse), jsonDropKind (tree / šifrovaný, app-file: záloha Exportovat vše a balíček změn, other), dragLooksLikeJson · strings.ts onlyGedcom, dropHint, unreadableJson · app:73ee4625 src/tree-drop.ts treeRowDrop (sám na sebe, jen ke čtení nic), treeRowFileRoute, počáteční cíl (blokovaný strom nevybrán, důvod na dlaždici kroku 1, keepAdd) · src/ui/tree-management.ts (čárkovaný řádek, dotyk nic, ⋯ zůstává) · strings.ts mergeWizard.dropOnTree · dirigent:spec/134 K10.2, K10.3 -->

<a id="A8.5.2"></a>
### A8.5.2 Antwort auf einen geteilten Stammbaum

Eine Datei, die ein Familienmitglied auf **An Verwandte senden** ([S11.4](S11-protecting-living-people.md#S11.4))
zurückschickt, erkennt die App und bietet an, sie in den Stammbaum zusammenzuführen, aus dem geteilt wurde. Sie
erkennt die ganze zurückgeschickte Datei wie auch ein Änderungspaket (**Nur die Änderungen seit dem letzten
Teilen**).

- **Ganze Datei:** das Fenster „{Absender} hat den Stammbaum zurückgeschickt“ mit der Nachricht des Absenders: „Diese
  Datei antwortet auf den geteilten Stammbaum „{Stammbaum}“. Die Ergänzungen einfügen?“ **Prüfen und
  zusammenführen** wechselt zu diesem Stammbaum und öffnet den Assistenten **Empfangene Änderungen** ([A8.5](#A8.5));
  **Als neuen Stammbaum importieren** legt aus der Datei einen neuen Stammbaum an; **Erst nur ansehen** schließt das
  Fenster. Ohne Namen des Absenders steht „Ein Familienmitglied“.
- **Änderungspaket:** die Vorschau „{Absender} hat Änderungen geschickt“ über dem Stammbaum, aus dem geteilt wurde.
  **Änderungen übernehmen** schreibt sie als einen Schritt **Rückgängig**, **Im Detail prüfen** führt sie durch den
  Assistenten. Ohne diesen Stammbaum oder ohne den gespeicherten Inhalt der Freigabe sagt die App, dass die ganze
  Datei anzufordern ist. Ein erneut geöffnetes Paket: „Diese Änderungen sind bereits im Stammbaum — nichts zu
  übernehmen.“
- **Ab App 3.38.0:**
  - **auch nach erneutem Teilen:** der Stammbaum merkt sich jede seiner Dateien (die letzten 50), nicht nur die
    letzte. Eine Antwort auf ein früheres Teilen und ein Änderungspaket dazu werden erkannt, auch wenn der Stammbaum
    inzwischen erneut geteilt wurde. Vom Teilen mit einer älteren App-Version kennt der Stammbaum nur die letzte
    Datei;
  - **dieselbe Person:** eine Person der Antwort wird im Assistenten zuerst mit der Person des Stammbaums verbunden,
    aus der sie entstand, und zwar automatisch, mit dem Grund „dieselbe Person des geteilten Stammbaums“
    ([A8.7](#A8.7)). Nur wenn beide Platzhalter „?“ sind oder keine, und das Geschlecht sich nicht widerspricht. Eine
    Person, die das Familienmitglied hinzugefügt hat, ist neu und wird wie jede andere gepaart;
  - **geschützte Lebende:** schützte das Teilen die Lebenden (eine andere Stufe als **Alle Angaben**,
    [S11.2](S11-protecting-living-people.md#S11.2)), sind die lebenden Personen des Stammbaums in der Antwort
    geschützt wie in einer geschützten Datei ([S11.6](S11-protecting-living-people.md#S11.6)): verbunden überschreiben
    sie im Stammbaum weder Namen noch Daten, Initialen werden nicht als weitere Namensform geschrieben, und ein
    Geburtsjahr ersetzt kein Datum. Das gilt für die ganze Datei wie für das Änderungspaket. Nach dem Teilen mit
    **Alle Angaben** wird niemand geschützt;
  - **unbekannter Schutz** (Teilen aus einer älteren App-Version, die sich die Stufe des Schutzes nicht merkt):
    geschützt werden die lebenden Personen des Stammbaums, die in der Antwort geschützt aussehen: Vorname nur aus
    Initialen, leer oder „Lebende Person“, Geburtsdatum höchstens ein Jahr und kein Geburts- oder Sterbeort. Das
    Fenster der Antwort und der erste Schritt sagen es: „Der Schutz der ursprünglichen Freigabe ist nicht bekannt
    (ältere Version); Namen aus Initialen und gekürzte Daten überschreiben die Angaben des Stammbaums nicht.“;
  - **nicht übernommene Änderungen:** was das Familienmitglied bei geschützten Lebenden geändert hat, ist nicht in der
    Datei (das Teilen enthielt es nicht). Das Änderungspaket trägt, bei wem und welche Angaben sich geändert haben,
    nie die Werte; es entsteht auch, wenn es sonst keine Änderungen hat. Die Vorschau des Pakets zeigt sie im Teil
    „Nicht übernommen: geschützte lebende Personen“ („Die Freigabe schützte die Lebenden, daher sind diese Änderungen
    nicht in der Datei.“) Zeile für Zeile „{Name} — geändert: {Angaben}“, und ein solches Paket meldet nicht, dass die
    Änderungen schon im Stammbaum sind. Im Assistenten zeigt sie die ausführliche Liste in der Gruppe **Wird nicht
    übernommen** ([A8.10](#A8.10)); bei der ganzen Datei nach dem Vergleich mit dem geteilten Inhalt. Eine ältere App
    übergeht diesen Teil des Pakets;
  - **geschützte Häuser:** ebenso werden Änderungen an Häusern nicht übernommen, die die Freigabe mit ihren lebenden
    Bewohnern schützte (Name, Lage). Die Vorschau des Pakets hat sie dann im Teil „Nicht übernommen: geschützte
    lebende Personen und Häuser“ („Die Freigabe schützte die Lebenden und ihre Häuser, daher sind diese Änderungen
    nicht in der Datei.“) mit der Zeile des Hauses „geschütztes Haus, geändert: Lage“. Die ganze zurückgeschickte
    Datei trägt dieselbe Aufzählung. Eine Lage des Hauses, die das Familienmitglied verborgen hat, löscht die Lage im
    Stammbaum nicht; übernommen wird nur, dass sie verborgen ist;
  - **Fenster der Antwort** zählt, was die Datei gegenüber der Freigabe bringt: „Die Datei antwortet auf die Freigabe
    „Horákovi“ an Marie (3.12.) und bringt 2 neue Personen und Änderungen an 3 Personen (Datum, Ort); 1 Angabe ist zu
    entscheiden.“ In den Assistenten führt **Prüfen und zusammenführen**; **Als neuen Stammbaum importieren** ist ein
    Link darunter;
  - **Korrekturen an vorhandenen Personen:** der Assistent beginnt mit dem Umfang **Änderungen aus der Freigabe: neue
    Personen und Korrekturen** ([A8.5.3](#A8.5.3)). Die Vorschau des Pakets hat den Teil „Zu entscheiden: N“
    ([A8.5.3](#A8.5.3));
  - **Datei einer anderen Freigabe:** ein Änderungspaket, das an eine andere Freigabe desselben Stammbaums anschließt,
    wird nicht verwendet ([A7.10.1](A7-book-pages-and-export.md#A7.10.1)).
- **App neuer als 3.41.0 – Antwort ohne gespeicherten Stand** (ein Geschenk mit ausgeschaltetem **Mit Ergänzungen von
  Verwandten rechnen**, [A7.9.3](A7-book-pages-and-export.md#A7.9.3), oder ein gelöschter Stand,
  [S6.5](S6-tree-from-another-program.md#S6.5)):
  - eine ganze Datei lässt sich öffnen und wie ein anderer Stammbaum zusammenführen, nur ohne Vergleich mit dem
    Verschickten. Das Fenster sagt es; Namen aus Initialen und gekürzte Daten überschreiben die Angaben des Stammbaums
    auch dann nicht;
  - ein Änderungspaket lässt sich nicht öffnen: stattdessen lässt sich der ganze zugesandte Stammbaum zusammenführen.
- **Grenzen:** die Antwort erkennt die App auf dem Gerät, auf dem geteilt wurde: dort sind der Stammbaum und der
  gespeicherte Inhalt der Freigabe.
- **Bedienung:** die zurückgeschickte Datei öffnen oder in die App importieren; Fenster der Antwort, Vorschau des
  Änderungspakets.
- **Gilt seit:** App 1.6.0; Änderungspaket App 1.8.0

<!-- zdroj: app:79039ce6 src/ui/share-ui.ts · strings.ts share.replyNoBaseline, share.baselineMissing -->
<!-- zdroj 3.38.0: app:24a07080 src/share.ts replyProtectedIds (privacy null → looksProtected), looksProtected · src/ui/share-ui.ts replyProtection (balíček i celý soubor, replyUnknownPrivacy: privacy === null), replyCountsText, replyHeldHouses, importChangePacket (otherShare) · src/share-diff.ts heldBack domů, keepBackedDetails · strings.ts share.replyCounts, replyUnknownPrivacy, shareDiff.sectionHeldBackHouses, heldBackNoteHouses, heldHouse, sectionToDecide · CHANGELOG.cs.md 3.38.0 · dirigent:spec/179 K5.1–K5.3 · dirigent:prace/1210-app-179-poslat-rodine-2, 1210-app-179-opravy -->
<!-- zdroj: app:a1418f4b (1.6.0), 60e374bc (1.8.0) · src/share.ts classifyShareFile, replyProtectedIds · src/ui/share-ui.ts maybeShowShareSurface, handleImportedShareEnvelope, showShareReplyDialog, shareReplyMerge (MergerUI.startMerge kind share, replyProtection), shareReplyImport, importChangePacket (treeNotFound, baselineMissing, alreadyApplied jen bez účinku a bez heldBack) · index.html share-reply-modal · strings.ts share.replyTitle, replyIntro, replyMerge, replyView, replyImport, unknownSender, shareDiff.previewTitle, accept, reviewDetail, treeNotFound, baselineMissing, alreadyApplied · 3.38.0: app:9096145a src/tree-manager.ts setLastExportId (sharedExportIds, SHARED_EXPORT_IDS_KEPT 50), findTreeBySharedExportId · 84c91a83 src/merge/matching.ts matchSharedTree (isPlaceholder, gendersCompatible, MERGED_BEFORE_SCORE), strings.ts merge.matchReasons.shared_tree · 0001db69 src/share.ts replyProtectedIds (privacy ≠ full, livingPersonIds), share-baselines getBaselinePrivacy · 7aeea9b2, 51dce35c src/share-diff.ts heldBack, src/ui/share-ui.ts replyProtection, strings.ts shareDiff.sectionHeldBack, heldBackNote, changedFields, mergeWizard.heldBackLabel, heldBackItem · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-ux-opravy C4, C5, C8, C9 -->

<a id="A8.5.3"></a>
### A8.5.3 Korrekturen der Verwandten an vorhandenen Personen

Bei einer Antwort auf einen geteilten Stammbaum ([A8.5.2](#A8.5.2)), zu der der Stand der Freigabe gespeichert ist,
entscheidet der Assistent danach, was das Familienmitglied gegenüber der Freigabe geändert hat. Was das
Familienmitglied so gelassen hat, wie es ankam, zählt nicht; Änderungen des Eigentümers seit der Freigabe bleiben.

- **Woher und wohin:** der voreingestellte Umfang ist **Änderungen aus der Freigabe: neue Personen und Korrekturen**:
  „Übernimmt, was die Angaben des Stammbaums nicht verschlechtert; abweichende Werte werden in „Was gilt“
  entschieden.“ Darunter die Zahlen: „Gegenüber der Freigabe vom 3.12. bringt die Datei: 2 neue Personen · Korrekturen
  an vorhandenen Personen 3 (Datum, Ort) · zu entscheiden 1 · nicht übernommen 2 (geschützte lebende Personen und
  Häuser).“ Die anderen Umfänge stehen unter **Weitere Möglichkeiten**.
- **Anderer Umfang:** bei **Nur fehlende Personen** und **Nur vorhandene ergänzen** weist der Assistent darauf hin:
  „Die Datei ändert 4 Angaben vorhandener Personen; die Option „Nur fehlende Personen“ übernimmt sie nicht.“, bei
  **Fehlende Personen und leere Angaben** „… übernimmt nur leere Angaben.“

| Angabe, die das Familienmitglied geändert hat und die der Stammbaum anders hat | Standard |
|---|---|
| Angabe, für die der Stammbaum einen Grund hat: markiert als „belegt“, „bestätigt“ oder „aus der Forschung“, eine Tatsache im Stand **Belegt** oder **Wahrscheinlich**, eine zitierte Quelle bei Geburt oder Tod | im Schritt **Was gilt** zu entscheiden, bis dahin gilt der Stammbaum |
| Vorname, Nachname, Ehename, Titel, Geschlecht | übernommen wird nur eine Präzisierung; ein anderer Wert ist im Schritt **Was gilt** zu entscheiden |
| Datum, Ort und die übrigen Angaben | die Korrektur des Familienmitglieds wird übernommen |
| Porträt | kommt neben das Porträt des Stammbaums |
| leere Angabe des Stammbaums | wird ergänzt |

- **Was gilt** hat die Standardregel **Genauer, wenn nicht widersprüchlich** und die Notiz „Bei einer Antwort auf eine
  Freigabe gilt standardmäßig „Genauer, wenn nicht widersprüchlich“: Übernommen wird, was die Angabe des Stammbaums
  nicht verschlechtert. Eine abweichende Angabe, für die der Stammbaum eine Quelle oder Bestätigung hat, wartet hier.“
  ([A8.9](#A8.9)).
- **Die ausführliche Liste** in der Zusammenfassung hat die Gruppen **Korrekturen an vorhandenen Personen** (jede
  übernommene Korrektur in einer Zeile „Geburtsdatum: 1950 → 12.3.1950“; bei einer lebenden Person nur der Name der
  Angabe) und **In „Was gilt“ entschieden** (Unterschiede, entschieden durch eine engere Regel, die Wahl eines Werts
  oder einen Grund des Stammbaums, mit der Übersicht „Stammbaum gilt 1 · Datei gilt 2“) ([A8.10](#A8.10)).
- **Änderungspaket:** **Änderungen übernehmen** schreibt die Korrekturen nach derselben Regel. Eine Angabe zu Name,
  Geschlecht oder Geburt und Tod (Daten und Orte), für die der Stammbaum einen Grund hat und die das Paket ändert,
  bleibt wie im Stammbaum. Die Vorschau zeigt sie im Teil „Zu entscheiden: 1“: „Der Stammbaum hat eine andere
  Angabe mit Quelle. „Änderungen übernehmen“ lässt sie, wie sie im Stammbaum ist; auswählen lässt sie sich unter „Im
  Detail prüfen“.“ Zeile für Zeile „Geburtsdatum: Stammbaum 12.3.1950, Änderung 1950“; nach dem Übernehmen „1 Angabe
  wie im Stammbaum belassen“.
- **Verkleinertes Foto:** die verkleinerte Kopie eines Fotos des Stammbaums
  ([A7.10.2](A7-book-pages-and-export.md#A7.10.2)) ist keine Änderung.
- **Grenzen:** ohne gespeicherten Stand der Freigabe (Freigabe aus einer älteren App-Version, gelöschter Eintrag der
  Freigabe) gibt es den Umfang **Änderungen aus der Freigabe** nicht, und der Assistent beginnt wie bei einer anderen
  Datei. Geschützte Lebende und geschützte Häuser werden nicht übernommen ([A8.5.2](#A8.5.2)).
- **Bedienung:** Assistent **Empfangene Änderungen**: die Schritte **Woher und wohin**, **Was gilt** und
  **Zusammenfassung**; Vorschau des Änderungspakets.
- **Gilt seit:** App 3.38.0
- **Ab App 3.44.0:** eine Ortsänderung, die sich keinem Ort des Stammbaums sicher zuordnen lässt (im Geteilten waren
  zwei Orte gleich geschrieben), wird nicht erraten, und der Stammbaum behält seinen Ort. Ein Änderungspaket zeigt sie
  im Teil „Zu entscheiden: N“: eine Angabe zu einer Person lässt sich unter **Im Detail prüfen** auswählen, ein Ort
  bleibt. Bei einer ganzen Datei steht sie in der Zusammenfassung in der Gruppe **Wird nicht übernommen** als „im
  Geteilten gleich geschriebene Orte“ oder „Orte und Häuser, die der Stammbaum behält“.

<!-- zdroj 3.44.0: app:ad926be69, a79c8c270 · strings.ts (K rozhodnutí, Strom nepřevezme) -->
<!-- zdroj 3.38.0: app:24a07080 src/merge/plan-rules.ts SHARE_ASKED, treeBacks (protectionOf, factStatusOf proven/probable, factSourceIds narození/úmrtí), resolveShareField (photo both, walk, isRefinement), changedSinceShare (zmenšená kopie není změna), shareDifferences · src/merge/plan.ts keepUnchangedSinceShare · src/merge/wizard-ui.ts freshChoices (scope s, pravidlo all precise při baseline) · src/merge/steps/step1-what.ts scopeHtml (dlaždice s, shareCounts, scopeLoses, scopeBFills, moreOptions) · index.html .merge-s1-scopes.has-share (Další možnosti jen na úzké obrazovce) · src/merge/steps/step5-plan.ts shareGroups (gFixes, gDecided, decidedSum, living jen název) · src/share-diff.ts keepBackedDetails · src/ui/share-ui.ts toDecide (sectionToDecide, toDecideNote, toDecideRow), appliedKept · strings.ts mergeWizard.scopeS, scopeSDesc, shareCounts, shareHeldWhat, scopeLoses, scopeBFills, shareRuleNote, gFixes, gDecided, decidedSum, moreOptions · dirigent:spec/179 K5.1, K5.2 · dirigent:prace/1210-app-179-poslat-rodine-2, 1210-app-179-opravy -->

<a id="A8.6"></a>
## A8.6 Der Schritt Woher und wohin

Der erste Schritt sagt, welcher Stammbaum sich ändert und welcher bleibt, und in ihm wird gewählt, was mit dem Import
und mit einer Person geschieht, die schon im Stammbaum ist.

- **Richtung:** „Personen aus dem Stammbaum Vlkovi werden dem Stammbaum Horákovi hinzugefügt.“ Bei jeder Seite steht,
  was mit ihr geschieht: „ändert sich“, „bleibt unverändert“, bei einer Datei „die Datei bleibt unverändert“. Bei zwei
  Stammbäumen kehrt **Richtung tauschen** um, was wohin hinzugefügt wird; jede Richtung behält ihre eigenen
  Entscheidungen. Ein anderes Ziel bietet **Anderer Stammbaum…**.

| Auswahl | Was passiert |
|---|---|
| **Zu Stammbaum hinzufügen** | die Personen des Imports werden dem gewählten Stammbaum hinzugefügt |
| **Daraus einen neuen Stammbaum machen** | ein neuer Stammbaum mit den Personen des Imports entsteht; er wird nicht mit einer Forschung verbunden; bestehende Stammbäume bleiben unverändert |
| **Nur vergleichen (nichts wird geschrieben)** | dieselben Schritte werden durchlaufen, aber nichts wird geschrieben (Stammbaum, Sicherungen oder Dateien); die Liste lässt sich am Ende speichern |
| **Als JSON speichern** | **JSON herunterladen** lädt die umgewandelten Daten als `.json`-Datei herunter; in den Stammbaum wird nichts geschrieben |

- **Was mit Personen geschieht, die schon im Stammbaum sind:** der Assistent beginnt mit dem Umfang **Nur fehlende
  Personen**. Die anderen Umfänge und die Optionen aus der Tabelle stehen unter **Weitere Möglichkeiten**.

  | Umfang | Bei verbundenen Personen | Neue Personen |
  |---|---|---|
  | **Nur fehlende Personen** (empfohlen) | Angaben werden nicht überschrieben, außer es wird ausdrücklich gewählt | werden hinzugefügt |
  | **Fehlende Personen und leere Angaben** | nur leere Angaben werden ergänzt | werden hinzugefügt |
  | **Angabe für Angabe entscheiden** | die Unterschiede werden im Schritt **Was gilt** gewählt ([A8.9](#A8.9)) | werden hinzugefügt |
  | **Nur vorhandene ergänzen** | Angaben nach dem Schritt **Was gilt** | niemand Neues kommt hinzu |

- **Nicht übernommen wird:** was die App aus der Datei nicht übernimmt, ist mit Anzahl und Beispiel aufgezählt;
  **Liste speichern…** speichert die Liste. Nichts davon geht stillschweigend verloren.
- **Kopie eines Stammbaums:** hat der Zielstammbaum schon alle Personen und brächte das Zusammenführen nichts, sagt
  der Assistent „Alle 45 Personen sind bereits im Stammbaum Horákovi. Die Zusammenführung bringt nichts Neues; nichts
  wird geschrieben.“
- Dieselbe Datei, erneut in den Stammbaum zusammengeführt, erkennt der Assistent und sagt, wie viele Personen neu
  sind; die beim letzten Mal verbundenen Personen werden nicht verdoppelt. So kommen nur die Personen hinzu, die beim
  letzten Mal ausgelassen wurden. Dasselbe gilt für einen Stammbaum: „Der Stammbaum Horákovi wurde schon hierher
  zusammengeführt (12. 11. 2026). Nur 5 Personen sind neu; 40 sind mit dieser früheren Zusammenführung verbunden und
  werden nicht verdoppelt.“
- **Regeln nach Programm:** eine GEDCOM-Datei aus einem Programm, für das eine Regel gespeichert ist, hat den Umfang
  und die Wahl des Schritts **Was gilt** vorausgefüllt: „Vorausgefüllt nach der für Dateien aus {Programm}
  gespeicherten Regel (änderbar).“ ([A8.6.1](#A8.6.1))
- Eine Kopie eines Stammbaums und ein Stammbaum ohne Forschung haben im ersten Schritt die Beschreibung „Kopie des
  Stammbaums „{Name}“ · ohne Forschung“; bei einem Ziel ohne Forschung steht „{Stammbaum} hat keine Forschung: nach
  der Zusammenführung wird nichts gesendet.“ ([S1.10](S1-connecting-app-and-research.md#S1.10)).
- **Grenzen:** Ziel kann weder ein gesperrter Stammbaum sein (Entsperren unter Stammbäume verwalten) noch ein
  Stammbaum aus einer neueren App-Version. Ein Stammbaum, auf dem gerade das Live-Verfolgen der Forschung läuft (◎
  **Agenten im Stammbaum folgen**), ist schreibgeschützt; der Assistent bietet bei ihm **Folgen ausschalten und
  hierher zusammenführen** an: Vor dem Schreiben wird eine Sicherung gespeichert, das Senden an die Forschung
  pausiert, und die Änderungen gehen erst nach der Wahl im letzten Schritt dorthin. Eine Kopie des Stammbaums der
  Forschung und ein Stammbaum ohne Forschung können Ziel sein, auch wenn anderswo live verfolgt wird. Aus einem
  schreibgeschützt geöffneten Stammbaum geht der Import nur als neuer Stammbaum.
- **Bedienung:** die Schaltfläche „45 Personen mit dem Stammbaum Horákovi vergleichen“; **Weitere Möglichkeiten**,
  **Richtung tauschen**.
- **Gilt seit:** App 3.32.0; die Richtung in einem Satz, die Umfänge unter **Weitere Möglichkeiten** und Namen ohne
  die Buchstaben a)–d) in einer App neuer als 3.41.0
- **Ab App 3.33.0:** eine Datei mit geschützten Lebenden ([S11.6](S11-protecting-living-people.md#S11.6)) beginnt mit
  der Wahl eines neuen Stammbaums, auch aus JSON; eine auf der Zeile eines Stammbaums in Stammbäume verwalten
  abgelegte Datei hat diesen Stammbaum als Ziel. Der erste Schritt sagt „Die Datei ist geschützt ({Stufe}): die
  Angaben zu N lebenden Personen fehlen darin.“, bei **Zu Stammbaum hinzufügen** auch „Lebende werden geschützt
  hinzugefügt (ohne Angaben).“ Eine geschützte Person, die mit einer Person des Stammbaums verbunden wird,
  überschreibt deren Namen und Daten nicht. Der neue Stammbaum heißt „{Datei} (geschützte Kopie)“.
- **Ab App 3.38.0:** eine Antwort auf einen geteilten Stammbaum, bei dessen Teilen die Lebenden geschützt waren, hat
  die lebenden Personen des Stammbaums ebenso geschützt, auch ohne das Zeichen einer geschützten Datei
  ([A8.5.2](#A8.5.2)). Eine Antwort mit gespeichertem Stand der Freigabe beginnt mit dem Umfang **Änderungen aus der
  Freigabe: neue Personen und Korrekturen** mit den Zahlen gegenüber der Freigabe ([A8.5.3](#A8.5.3)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step1-what.ts (routeOf, scopeHtml: defaultScope a, Další možnosti, ways), src/merge/direction.ts (každý směr svá rozhodnutí) · strings.ts mergeWizard.taskRoute, route*, swap, otherTree, optNewTree, optCompare, scopeA–scopeD, taskCopy, stateCopy, btnCompare · dirigent:spec/204 -->
<!-- zdroj 3.38.0: app:0001db69 src/share.ts replyProtectedIds, src/ui/share-ui.ts replyProtection → startMerge protectedIds · dirigent:prace/1210-app-ux-opravy C9 -->
<!-- zdroj: app:debf50cc src/merge/steps/step1-what.ts (mode, scope, notTaken, swap, repeat), src/merge/ui.ts repeatLine (isRepeatOf podle otisku souboru, importedBefore), src/merge/plan.ts:715–717 (d: updateOnly, a: joinedDetails none, b: empty) · strings.ts mergeWizard.modeNew, modeNewDesc, modeAdd, modeAddDesc, modeCompare, modeCompareDesc, modeJson, modeJsonDesc, btnJson, whichTree, existingWhat, scopeA–scopeD, scopeADesc–scopeDDesc, notTaken, notTakenNote, saveList, swap, repeat, blockLive, blockLiveAction, blockLocked, blockReadOnly, blockNewer · app:166fbffd, 5c4bcc0c (1123-134 bod 10: blokuje jen strom s běžícím sledováním, kopie stromu výzkumu jde; nabídka Vypnout sledování a sloučit sem) src/live-follow-block.ts · CHANGELOG.cs.md 3.32.0 („tentýž soubor sloučený znovu přidá jen osoby, které se minule vynechaly“) · spec 134 K0.7 · app:7b967fd8 strings.ts mergeWizard.repeatTree (134 N1 doplněk) · bcb2a0fa strings.ts research.copyOf, structure.mergeNoResearch · app:02165311 strings.ts mergeWizard.repeat, repeatTree (datum dřívějšího sloučení v závorce) · app:fcddfcab (Jen porovnat: otisk všech stromů, záloh a souborů před a po; writePlan/applyPlan plán porovnání odmítnou) src/merge/write.ts · app:ad0ea45a strings.ts mergeWizard.prefilledFrom · 3.33.0: app:47500acc, 0ad8f5e9 src/merge/ui.ts:233 (initialMode new bez cíle), :726 protectedIds, src/merge/plan.ts:306, :496, src/merge/write.ts:106 newTreeName, src/merge/steps/step1-what.ts merge-s1-protected, merge-s1-protected-merge, strings.ts privacy.importProtected, importProtectedMerge, protectedCopyName -->

<a id="A8.6.1"></a>
### A8.6.1 Regeln für die Dateien eines Programms

Der Umfang aus dem ersten Schritt und die Regeln des Schritts **Was gilt** lassen sich für GEDCOM-Dateien aus
demselben Programm merken. Die nächste Datei aus diesem Programm beginnt den Assistenten damit; sie lassen sich
ändern.

- **Speichern:** im Schritt **Zusammenfassung**, unter **Ausführliche Liste…**, steht das Kontrollkästchen „Für
  Dateien aus {Programm} merken: Angabe für Angabe entscheiden, Mein Stammbaum gilt“ (mit Regeln nach Art der Angabe
  „…, mit Ausnahmen nach Art der Angabe“). Darunter: „Beim nächsten Mal wird der erste Schritt damit vorausgefüllt
  (änderbar). Gespeicherte Regeln stehen unter Einstellungen → Daten und Datenschutz.“ Das Kästchen ist standardmäßig
  nicht angekreuzt, auch bei einem vorausgefüllten ersten Schritt.
- **Wann gespeichert wird:** erst nach dem Schreiben; bei **Nur vergleichen** nach **Liste speichern…**. Ein
  geschlossener Assistent speichert nichts.
- **Was gespeichert wird:** Umfang und Regeln für das ganze Zusammenführen und nach Art der Angabe. Regeln für eine
  Person oder einen Wert werden nicht gespeichert: sie gehören zu den Personen eines Stammbaums. Für ein Programm gilt
  eine Regel; eine neuere ersetzt die ältere.
- **Wo:** in den Einstellungen dieses Geräts, nicht im Stammbaum. **Einstellungen** → **Daten und Datenschutz** →
  **Gespeicherte Importregeln** („Füllen den ersten Schritt des Import-Assistenten für Dateien aus demselben Programm
  vor.“) hat eine Zeile für jedes Programm (Umfang · Regeln) mit **Entfernen**. Ohne gespeicherte Regel wird die
  Gruppe nicht angezeigt.
- **Vorausfüllen:** der erste Schritt der nächsten Datei aus demselben Programm hat Umfang und Regeln aus der
  gespeicherten Regel und unter dem Umfang den Satz „Vorausgefüllt nach der für Dateien aus {Programm} gespeicherten
  Regel (änderbar).“ Ein unvollendetes Zusammenführen behält seine Wahl.
- **Grenzen:** nur eine GEDCOM-Datei, die das Programm nennt, das sie erstellt hat (Kopf der Datei, `HEAD.SOUR`), und
  nur bei **Zu Stammbaum hinzufügen** und **Nur vergleichen**. Stammbaum, Auswahl und `.json`-Datei nennen kein
  Programm; **Neuer Stammbaum** hat weder Umfang noch Regeln.
- **Bedienung:** der Schritt **Zusammenfassung** › **Ausführliche Liste…**; **Einstellungen** → **Daten und
  Datenschutz** → **Gespeicherte Importregeln**.
- **Gilt seit:** App 3.32.0

<!-- zdroj: app:ad0ea45a src/merge/saved-rules.ts sourceProgram (jen ged s program), canRemember (add | compare, ne json), ruleFromChoices (scope, rules.all, rules.kind; ne osoba ani hodnota), applySavedRule, rememberLabel, savedRuleDetail · src/merge/steps/step5-plan.ts:549 (políčko nad tlačítkem, rememberNote) · strings.ts mergeWizard.rememberRules, rememberNote, rememberKinds, prefilledFrom, settings.rulesSetting, rulesSettingHint, rulesRowDetail, rulesRemove, groupData · dirigent:spec/134 K10.4 -->

<a id="A8.7"></a>
## A8.7 Der Schritt Dieselben Personen

Der Schritt fragt nach einem Paar nach dem anderen: „Ist es dieselbe Person?“ Eine Verbindung, die geschrieben wird,
ist immer sichtbar und lässt sich aufheben.

| Antwort (Taste) | Was mit der Person des Imports geschieht |
|---|---|
| **Ja, dieselbe Person** (D) | wird mit der Person des Stammbaums verbunden |
| **Nein, eine andere Person** (N) | wird als neu hinzugefügt |
| **Andere Person wählen…** (A) | wird mit einer anderen Person des Stammbaums verbunden |
| **Nicht übernehmen** (X) | wird nicht übernommen |

- **Paar:** beide Einträge stehen nebeneinander, jeder mit seinem Stammbaum oder seiner Datei, und darunter
  **Gleich:** und **Abweichend:**. Die Pfeile ↑ ↓ gehen zum nächsten Paar. **Ändern** bringt ein entschiedenes Paar
  zur Frage zurück. Wie die Paare gesucht werden, beschreibt [A8.2](#A8.2).
- **Automatisch verbunden:** ein Paar mit einem Wert von 80 und mehr ist vorab verbunden, und der Assistent fragt
  nicht danach: „8 Personen wurden automatisch erkannt.“ Ändern lässt es sich in der Übersicht.
- **Übersicht:** **Alle N Personen zeigen** öffnet eine Liste nach den Gruppen **Wartet auf Entscheidung**,
  **Entschieden**, **Automatisch verbunden** und **Neu**, mit Suche und **Verbindung der Ausgewählten aufheben**;
  zurück führt **Zurück zu den Paaren**. Wartet kein Paar, öffnet sich der Schritt gleich in der Übersicht.
- **Anderes Geschlecht:** ein Paar mit gleichem Namen und gleichen Daten, aber anderem Geschlecht wird angeboten, aber
  nie von selbst oder gesammelt verbunden. Nach „Ja, dieselbe Person“ fragt der Assistent „Welches Geschlecht gilt?“
  (Tasten 1 und 2). Bis es gewählt ist, ist das Paar nicht entschieden; **„Ja“ zurücknehmen** nimmt die Antwort
  zurück. Das gewählte Geschlecht wird mit dem ganzen Zusammenführen bei jedem Umfang geschrieben, und das
  Rückgängigmachen der Zusammenführung stellt es wieder her. Ohne diese Wahl ändert sich das Geschlecht der Person des
  Stammbaums nicht.
- Eine Entscheidung berechnet die Vorschläge bei Verwandten neu; entschiedene Paare ändern sich nicht.
- **Wiederholtes Zusammenführen:** Wird dieselbe Quelle ein zweites Mal zusammengeführt, erkennt der Assistent die
  Personen, die ein früheres, nicht zurückgenommenes Zusammenführen gebracht oder verbunden hat. Sie werden
  automatisch verbunden, mit dem Grund „schon früher aus dieser Quelle verbunden“, und nichts wird verdoppelt.
- **Gesammelt:** ab 10 wartenden Paaren lässt sich der Rest mit einer Wahl erledigen: **Alle neu hinzufügen (N)** (der
  Assistent warnt, dass das Personen verdoppeln kann, die schon im Stammbaum sind) oder **Keine hinzufügen (N)**;
  beides lässt sich zurücknehmen. Paare mit denselben Eltern, demselben Kind oder demselben Partner und Paare mit
  anderem Geschlecht lässt die Sammelwahl aus: sie sind einzeln zu entscheiden.
- Solange ein unentschiedenes Paar bleibt, lässt sich das Zusammenführen nicht schreiben.
- **Partner einer verbundenen Person:** ist eine Person des Imports verbunden und sind es auch ihre gemeinsamen
  Kinder, wird ihr Partner aus dem Import in einem Paar mit dem anderen Elternteil dieser Kinder im Stammbaum
  angeboten, mit dem Grund „Partner und Kinder sind dieselben Personen“, auch bei anderem Nachnamen (Geburtsname ×
  Name nach der Heirat). Bedingungen: das Geschlecht unterscheidet sich nicht, und ein Vorname ist gleich (Initiale
  oder Kurzform des Namens nur bei ähnlichem Nachnamen oder wenn es der Nachname des Partners nach der Heirat ist).
  Der Wert liegt unter der Grenze 80, es entscheidet also der Mensch. Ein schwächeres Paar einer anderen Person ohne
  solchen Beleg (Namensvetterin, Schwägerin) tritt zurück. Ein bestätigter oder von Hand gewählter Ehemann bringt so
  auch die Ehefrau.
- Ein im Schritt **Was gilt** mit **Dieselbe Person** verbundenes Paar ([A8.9](#A8.9)) hat hier den Grund „dieselbe
  Person, gewählt in „Was gilt““.
- **Grenzen:** den Schritt gibt es nicht bei einem neuen Stammbaum und wenn niemand erkannt wurde: alle Personen sind
  neu.
- **Bedienung:** der Schritt **Dieselben Personen**; die Übersicht **Alle N Personen zeigen**.
- **Gilt seit:** App 3.32.0; eine Frage je Paar, die Übersicht und Paare mit anderem Geschlecht in einer App neuer als
  3.41.0
- **Ab App 3.38.0:** in einer Antwort auf einen geteilten Stammbaum wird eine Person, die aus einer Person des
  Stammbaums entstand, zuerst und automatisch mit ihr verbunden, mit dem Grund „dieselbe Person des geteilten
  Stammbaums“ ([A8.5.2](#A8.5.2)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step2-who.ts (dvojice, přehled, hromadně od 10), src/merge/matching.ts findSexDiffering, sameButSex, GENDER_DIFF_SCORE · strings.ts mergeWizard.taskPairsQ, decSame, decNew, decOther, decSkip, decKeys, whySame, whyDiff, showAllPeople, backToPairs, grpWaiting, grpDecided, grpAuto, grpNew, unjoinSel, genderAsk, genderUndo, genderWait, restAdd, restSkip, whyReasons · dirigent:spec/204 -->
<!-- zdroj 3.38.0: app:84c91a83 src/merge/matching.ts matchSharedTree (MERGED_BEFORE_SCORE 100) · strings.ts merge.matchReasons.shared_tree · dirigent:prace/1210-app-ux-opravy C5 -->
<!-- zdroj: app:debf50cc src/merge/steps/step2-who.ts pairRows (AUTO_CONFIRM_SCORE → same, jinak maybe), decisions, recalc, rest · src/merge/executor.ts AUTO_CONFIRM_SCORE = 80 · src/merge/wizard-steps.ts stepInfo (step2 skip newTree, person-pending blokuje) · strings.ts mergeWizard.grpMaybe, grpSame, grpNew, rows, whyYes, whyNo, decSame, decNew, decOther, decSkip, decKeys, keysHint, recalc, restLabel, restAdd, restSkip, restAddWarn, sameNote · spec 134 §4 · app:1046e99b (1123-134 N1, N3) strings.ts merge.matchReasons.merged_before, exact_name, exact_name_gender_birthdate, name_gender_birthyear · app:878f29b7, f6dc2c4f strings.ts mergeWizard.restOneByOne (134 N2: stejní rodiče, dítě, partner) · 0af3e450, 642b2d05 (dotaz 10: řádek ovládání, candidatesIn, importCol, recordsMore, recordsLess, pairsHide, pairsShow, zbytek v patě) · app:e1c98f45 (K10.5: otevření na první nerozhodnuté dvojici Možná stejní, jinak skupina naposled; K rozhodnutí N a · N k rozhodnutí jako tlačítka, jen nenapojené → krok 3, při 0 a po zápisu nic) strings.ts mergeWizard.cntPending, subPending · app:fd66ae63 (K10.6: partner spojené osoby se společnými spojenými dětmi, pod AUTO_CONFIRM_SCORE, pohlaví, jedno křestní jméno, iniciála či zkrácený tvar jen při podobném příjmení nebo příjmení po sňatku; slabší dvojice ustoupí; manžel potvrzený v kroku 2 přivede manželku) strings.ts merge.matchReasons.partner_shared_children · app:d6333eab strings.ts mergeWizard.joinedInStep4 · dirigent:spec/134 K10.5, K10.6 -->

<a id="A8.8"></a>
## A8.8 Der Schritt Wen hinzufügen

Neue Personen, die mit dem Stammbaum verbunden sind, kommen alle hinzu. Der Assistent fragt nur nach Gruppen von
Personen, die nichts mit dem Stammbaum verbindet, und die Auswahl nur einiger Personen ist freiwillig.

- **Eine Gruppe ohne Verbindung zum Stammbaum:** nach jeder wird einmal gefragt: „12 Personen mit dem Nachnamen Vlkovi
  haben keine Verbindung zu den Personen des Stammbaums Horákovi.“ Ohne Antwort wird das Zusammenführen nicht
  geschrieben; eine gegebene Antwort nimmt **Ändern** zurück.

  | Antwort | Was mit der Gruppe geschieht |
  |---|---|
  | **Trotzdem hinzufügen** | wird ohne Verbindung zum Stammbaum hinzugefügt |
  | **Mit Person verbinden…** | gewählt wird eine Person des Stammbaums, deren Elternteil, Kind oder Partner eine Person der Gruppe ist |
  | **Eigener Stammbaum** | nach dem Schreiben entsteht aus ihr ein eigener Stammbaum |
  | **Nicht übernehmen** | wird nicht übernommen |

- **Nur einige wählen…** öffnet die Auswahl: **Alle neuen**, **Nur verbundene, bis N Schritte** (nur Personen, die mit
  dem Stammbaum über höchstens N Verwandte verbunden sind), **Vorfahren von…**, **Nachkommen von…** (mit der Zahl der
  Generationen), **Familie / Nachname…** und **Von Hand**. Die Auswahl von Vorfahren, Nachkommen oder einer Familie
  wählt die übrigen Neuen ab.
- **Verbundene neue:** eine Liste der neuen Personen mit dem Weg zum Stammbaum („knüpft über … an“), Suche,
  **Filter** (**Nachname**, **Jahre**, **Ort**, **Mit Quelle**, **Verbindend**, **Lebende**), **Lebende auslassen (N)**
  und **Vorschau** des Zweigs.
- Das Abwählen einer Person, über die weitere an den Stammbaum anknüpfen, fragt: **Auch sie auslassen**, **Als
  unverbunden behalten**, **… behalten** oder **Als „?“ behalten** (an ihrer Stelle bleibt ein verbindendes „?“ ohne
  Angaben, und die Verwandten bleiben verbunden).
- **Grenzen:** eine Verbindung, die einem Kind einen dritten Elternteil gäbe, wird nicht geschrieben. Der Umfang **Nur
  vorhandene ergänzen** fügt niemand Neues hinzu und hat den Schritt nicht; ein neuer Stammbaum nimmt alle Personen.
- **Bedienung:** der Schritt **Wen hinzufügen**; liegt er nicht auf dem Weg, führt aus der Zusammenfassung **Nur
  einige wählen…** zu ihm.
- **Gilt seit:** App 3.32.0; die Frage nach Gruppen und die freiwillige Auswahl in einer App neuer als 3.41.0

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step3-whom.ts (otázka na skupinu, pickSome) · strings.ts mergeWizard.groupLine, groupLabel, gLoose, gLooseSub, gConnect, gOwn, gOwnSub, gSkip, pickSome · dirigent:spec/204 §6 -->
<!-- zdroj: app:debf50cc src/merge/steps/step3-whom.ts, step3-model.ts, src/merge/plan-select.ts (scope d → 'scope', :392), src/merge/wizard-steps.ts (step3 skip allNew, group-pending) · strings.ts mergeWizard.vAll, vLinked, vAnc, vDesc, vRod, vManual, variants, pickAnc, pickDesc, pickRod, generations, tabLinked, tabGroups, linksVia, skipLiving, s3Tools, fSurname, fYears, fPlace, fSource, fLinking, fLiving, previewBtn, branchPreview, unlinkTitle, unlinkAll, unlinkLoose, unlinkKeep, unlinkQ, unlinkQDesc, groupsLead, gConnect, gLoose, gOwn, gSkip, relParent, relChild, relPartner, connectThird, groupsWhy · spec 134 §5, §6 -->

<a id="A8.9"></a>
## A8.9 Der Schritt Was gilt

Der Schritt entscheidet, was gilt, wenn sich die verbundenen Personen unterscheiden. Ohne Wahl des Menschen gilt der
Stammbaum.

- **Eltern, Partner, Heirat:** jeder Widerspruch ist eine Frage mit den Namen aus beiden Stammbäumen: „Wer sind die
  Eltern von Marie Horáková?“, „Wer ist Partner von …?“, „Welche Heiratsangaben von … gelten?“ Die Antworten nennen
  die Personen und woher sie sind: „Jan und Anna Horákovi (Stammbaum Horákovi)“, „Josef und Anna Horákovi (Stammbaum
  Vlkovi)“, oder **Beides**. Vorab gewählt ist der Zielstammbaum.
- **Für alle gleich:** ab zwei Widersprüchen derselben Art lässt sich die Antwort einmal geben, wie im einen oder im
  anderen Stammbaum; Ausnahmen lassen sich bei einzelnen Personen ändern. **Beides** wird nur einzeln gewählt. Ab vier
  Widersprüchen sind der erste und die Ausnahmen zu sehen, die übrigen klappt „und 5 weitere Unterschiede mit
  derselben Frage“ auf.
- **Kinder eines Paars**, deren Eltern denselben Widerspruch haben, sind eine Frage und werden einmal für alle
  entschieden.
- Eine **Schleife** Vorfahr–Nachkomme wird nur gemeldet und nie geschrieben.
- **Unbekannte Eltern „? + ?“:** wo der Stammbaum statt der Eltern leere „?“ hat und der Import die echten Eltern,
  ersetzen die echten sie ohne Frage, auch bei Geschwistern. Die Zusammenfassung sagt es in einem Satz, „Unbekannte
  Eltern „? + ?“ werden durch die echten ersetzt: …“, und **„? + ?“ behalten** hebt es auf; das Rückgängigmachen der
  Zusammenführung bringt die „?“ zurück. Ein „?“, das eine eigene Angabe oder eine weitere Beziehung trägt, bleibt
  eine Frage, ebenso der Fall, dass der Import den Geschwistern verschiedene Eltern gibt.
- **Dieselbe Person:** bei einem dritten Elternteil oder zweiten Partner, der für den Stammbaum neu ist, gibt es
  zusätzlich die Wahl „Dieselbe Person: A = B“, wenn auf der anderen Seite eine Person des Stammbaums steht, die der
  Import nicht kennt. Sie verbindet beide Personen wie eine Entscheidung des Schritts **Dieselben Personen** (ein von
  Hand gewähltes Paar). Widersprüche, die dadurch wegfallen, verschwinden. Unter den Fragen steht „Als dieselbe Person
  verbunden: {Person des Imports} = {Person des Stammbaums}“ mit **Rückgängig** (stellt die Entscheidung wieder her,
  die vorher galt). Nicht angeboten wird sie bei anderem Geschlecht, bei einer Person des Stammbaums, die schon mit
  jemand anderem verbunden ist, bei einer Verbindung, die eine Schleife ergäbe, und beim verbindenden „?“.
- **Die übrigen Angaben** stehen in einem Satz mit Beispiel: „Es gilt der Stammbaum Horákovi: abweichende Angaben
  verbundener Personen bleiben – z. B. …“ **Regeln nach Art der Angabe…** klappt ihn zu den Regeln auf: **Mein
  Stammbaum gilt** (Standard), **Der Import gilt**, **Beides behalten** (der Wert des Imports wird daneben
  gespeichert, „Der Import nennt: …“), **Genauer, wenn nicht widersprüchlich** und **Einzeln entscheiden**.
- Eine Regel lässt sich dem ganzen Zusammenführen geben, einer Art der Angabe (**Name**, **Geburt**, **Tod**, **Orte**,
  **Ereignisse**, **Notizen**, **Fotos**, **Geschlecht**, **Heirat**), einer Person und einem einzelnen Wert. Die
  engere Regel gilt: alles → Art der Angabe → Person → Wert. Bei jeder Regel ist zu sehen, wie viele Unterschiede
  bleiben, sich ändern oder daneben gespeichert werden.
- **Geschützte Angaben:** eine Angabe im Stammbaum, markiert als „belegt“, „bestätigt“ oder „aus der Forschung“,
  ändert eine Sammelwahl nicht; sie lässt sich nur einzeln ändern. Das Überschreiben einer belegten Angabe fragt
  **Belegte Angabe überschreiben?**; nach dem Schreiben ist die Angabe „Aus Stammbaum“, und der Beleg bleibt als
  Quelle bei der Person.
- **Grenzen:** bei den Umfängen **Nur fehlende Personen** und **Fehlende Personen und leere Angaben** zeigt der
  Schritt nur Widersprüche bei Eltern, Partnern und Heiraten; ohne sie liegt er nicht auf dem Weg. Ein neuer Stammbaum
  hat ihn nie.
- **Bedienung:** der Schritt **Was gilt**; liegt er nicht auf dem Weg, lässt er sich aus der Zusammenfassung öffnen.
- **Gilt seit:** App 3.32.0; Fragen mit Namen, eine Antwort für alle und das Ersetzen von „? + ?“ in einer App neuer
  als 3.41.0 (früher wurde jeder Widerspruch für sich als **Meins behalten**, **Aus dem Import** oder **Beides**
  gewählt)
- **Ab App 3.38.0:** bei einer Antwort auf einen geteilten Stammbaum mit dem Umfang **Änderungen aus der Freigabe**
  ist die Standardregel **Genauer, wenn nicht widersprüchlich**, und der Schritt zeigt nur, was das Familienmitglied
  gegenüber der Freigabe geändert hat. Eine Angabe, für die der Stammbaum einen Grund hat (Quelle, Bestätigung, Stand
  der Tatsache), und ein anderer Name oder ein anderes Geschlecht warten hier auf die Entscheidung; bis dahin gilt
  der Stammbaum ([A8.5.3](#A8.5.3)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step4-rules.ts relRowHtml, relationsHtml (REL_SHOWN, hromadně jen strom nebo import), src/merge/real-parents.ts (FamilyFill, BLANK_PERSON_KEYS, namedElsewhere) · strings.ts mergeWizard.relQParents, relQPartner, relQMarriage, relOption, relBoth, relSame, relAsk, relAllSame, relExceptions, relMoreSame, relKeepUnknown, sumPlaceholders, ruleDefaultLine, rulesMore · dirigent:spec/204 §7 -->
<!-- zdroj: app:debf50cc src/merge/steps/step4-rules.ts (relOnly, s4SkippedTitle, protected), src/merge/plan.ts:438 relationConflicts, :534 (scope a), :542 (scope b jen prázdné) · src/merge/wizard-steps.ts step4 (newTree, scope a/b skip) · strings.ts mergeWizard.ruleAll, ruleOrder, rMine, rImport, rBoth, rPrecise, rEach, rDefault, importSays, kinds, protectedLine, protKinds, protTitle, protText, protAfter, relConf, relKinds, relAlways, keepMine, fromImport, both, loopNever, step4Skipped, s4SkippedTitle, relOnly · spec 134 §7, K0.3 · app:d6333eab (K10.7, K10.8: děti jednoho páru se stejným rozporem jeden řádek, počet řádků; Stejná osoba u třetího rodiče či druhého partnera, spojení jako rozhodnutí kroku 2, Zpět; ne jiné pohlaví, osoba spojená s jiným, smyčka, „?“) strings.ts mergeWizard.relChildren, samePerson, samePersonTitle, joinedSame, undoSame · dirigent:spec/134 K10.7, K10.8 -->

<a id="A8.10"></a>
## A8.10 Die Zusammenfassung und das Schreiben

Der Schritt **Zusammenfassung** sagt in wenigen Sätzen, was nach dem Schreiben geschieht. Geschrieben wird erst mit
seiner Schaltfläche und nur das, was er zeigt.

- **Sätze:** „Dem Stammbaum Horákovi werden 3 Personen hinzugefügt.“, „8 Personen werden mit vorhandenen verbunden (6
  automatisch, 2 entschieden).“, bei wie vielen Personen und Paaren Angaben ergänzt oder geändert werden, wie viele
  Verbindungen hinzukommen, wie viele Personen nicht hinzukommen und welcher Stammbaum oder welche Datei sich nicht
  ändert. Jeder Satz klappt zu einer Liste der Personen auf; **Ändern** führt in den Schritt, in dem darüber
  entschieden wurde.
- **Ausführliche Liste…** zeigt alle Änderungen nach Gruppen (**Zurück zur Zusammenfassung** schließt sie): **Neu**,
  **Verbunden**, **Geänderte Angaben**, **Ergänzte Angaben**, **Ergänzte Angaben der Paare**, **Verbundene Quellen**,
  **Paare und Verbindungen**, **Quellen**, **Orte**, **Fotos und Dateien**, **Nicht übernommen** (bei jeder Person
  warum: Schritt und Wahl) und **Wird nicht übernommen**. Ein Eintrag lässt sich abwählen. **Liste speichern…**
  speichert sie als Text (`.txt`) und als Daten (`.json`); der Text endet mit den Zahlen in Worten („Verbunden 40 ·
  Neu 5 · Nicht übernommen 0 · Zu entscheiden 0 · = 45 Personen im Import“). Angaben, die bei lebenden Personen
  geschrieben werden, stehen nicht in der gespeicherten Liste: bei ihnen steht nur der Name der Angabe.
- **Ergänzte Angaben** (nur wenn es welche gibt): leere Angaben verbundener Personen, die das Schreiben ergänzt,
  zeilenweise Person · Angabe (E-Mail, weitere Namensformen, Ereignisse, Quellen, eine offene Frage…).
- **Verbundene Quellen:** eine Quelle des Quellstammbaums wird nur mit derselben Quelle des Zielstammbaums verbunden
  (dieselbe Nummer der Forschung, Zitation oder Titel, Archiv und Ort): „1 Quelle mit einer vorhandenen verbunden“.
  Die Gruppe **Quellen** führt nur neue auf. Die Quellen des Quellstammbaums werden untereinander nicht verbunden:
  zwei Einträge einer Matrik, die sich nur in der Quellennummer der Forschung unterscheiden, bleiben zwei. Das
  Ergebnis hat so dieselben Quellen unabhängig von der Richtung (**Richtung tauschen**).
- **Die Summen stimmen überall:** neue Paare und geänderte Angaben sind in der Zusammenfassung, im Schritt **Fertig**,
  im Eintrag der Zusammenführung und im Dialog des Zurücknehmens dieselbe Zahl wie das, was geschrieben wird. Ein
  verbindendes „?“ ohne Kinder und der Umfang **Nur vorhandene ergänzen** fügen kein Paar hinzu und melden keines;
  zwei Personen des Imports, die mit einer Person verbunden sind, ändern eine Angabe einmal (auch im Schritt **Was
  gilt**).
- Ein anderes Foto mit gleichem Namen und gleicher Größe steht unter **Geänderte Angaben** als „Foto: photo (3222) →
  ein anderes Foto mit gleichem Namen und gleicher Größe“ (auch im Schritt **Was gilt**, im Verlauf der
  Zusammenführungen, beim Zurücknehmen und in der gespeicherten Liste).
- **Wohin schreiben** (in der ausführlichen Liste): **In … schreiben** oder **In neuen Stammbaum** (Kopie des
  Zielstammbaums mit dem Import; der Zielstammbaum bleibt unverändert).
- **Sicherung:** vor dem Schreiben in den Stammbaum entsteht die Sicherung **Vor dem Zusammenführen**, immer, auch
  bei ausgeschalteten automatischen Sicherungen. Sie bleibt, solange sich das Zusammenführen zurücknehmen lässt; die
  Rotation der Sicherungen löscht sie nicht. Wäre für sie kein Platz, fragt der Assistent (**Beide behalten (über dem
  Limit)** oder **Älteste andere Sicherung löschen**). Ohne Sicherung wird nichts geschrieben: „Die Sicherung ist
  fehlgeschlagen, daher wurde nichts geschrieben.“
- **Sicherheiten:** hat sich der Zielstammbaum inzwischen geändert, wird die Liste neu berechnet, und nichts wird
  blind geschrieben. Vor dem Speichern werden Summen und Verweise geprüft; stimmen sie nicht: „Die Summen stimmen
  nicht: nichts wurde gespeichert.“ Das Fenster während des Schreibens zu schließen schadet nicht: das Schreiben wird
  beendet, oder es wird nichts geschrieben.
- Das Schreiben ist ein Schritt **Rückgängig**.
- **Regeln merken:** bei einer GEDCOM-Datei, die ihr Programm nennt, steht in der ausführlichen Liste „Für Dateien aus
  {Programm} merken: …“ ([A8.6.1](#A8.6.1)).
- **Grenzen:** bei **Nur vergleichen** ist die Hauptschaltfläche **Liste speichern…**: sie speichert die Liste und
  schließt den Assistenten. Geschrieben wird nichts: Stammbaum, Sicherungen und Dateien bleiben, wie sie waren, und
  einen Vergleichsplan lässt die App nicht zum Schreiben durch. Die Prüfung zählt die durch den Umfang **Fehlende
  Personen und leere Angaben** ergänzten leeren Angaben nicht zu **Geänderte Angaben**.
- **Bedienung:** die Schaltfläche „3 Personen hinzufügen und 8 verbinden“ (ohne neue Personen „8 Personen verbinden“),
  beim neuen Stammbaum „Stammbaum mit N Personen anlegen“.
- **Gilt seit:** App 3.32.0; die Sätze der Zusammenfassung, **Ausführliche Liste…** und eine gespeicherte Liste ohne
  Angaben Lebender in einer App neuer als 3.41.0
- **Ab App 3.38.0:** bei einer Antwort auf einen geteilten Stammbaum, bei dessen Teilen die Lebenden geschützt waren,
  nennt **Wird nicht übernommen** auch die Änderungen geschützter Lebender: die Zeile der Person „geschützte lebende
  Person, in der Antwort geändert: {Angaben}“, in der Übersicht „geschützte Lebende N“. Die Werte sind nicht in der
  Datei, daher wird nichts davon geschrieben ([A8.5.2](#A8.5.2)). Ebenso nennt sie geschützte Häuser: „geschütztes
  Haus, in der Antwort geändert: Lage“, in der Übersicht „geschützte Häuser N“. Mit dem Umfang **Änderungen aus der
  Freigabe** hat die Aufzählung auch die Gruppen **Korrekturen an vorhandenen Personen** und **In „Was gilt“
  entschieden** ([A8.5.3](#A8.5.3)).

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/summary.ts (věty), src/merge/steps/step5-plan.ts, src/merge/plan-export.ts protectedPlan (údaje žijících, příklady nepřevzatých řádků) · strings.ts mergeWizard.sum*, sumDetail, sumBack, gCoupleFills, btnWriteSum · dirigent:spec/204 §8 -->
<!-- zdroj 3.38.0: app:7aeea9b2, 51dce35c src/merge/steps/step5-plan.ts (held, heldBackItem, heldBackLabel) · src/ui/share-ui.ts replyProtection · strings.ts mergeWizard.heldBackLabel, heldBackItem · dirigent:prace/1210-app-ux-opravy C8 -->
<!-- zdroj: app:debf50cc src/merge/steps/step5-plan.ts (skupiny, retentionAsk, targetChanged), src/merge/write.ts (backupBeforeMerge keepFor, storageFull, badTotals, one undo step strings.undo.mergeTrees) · src/data.ts:2047 backupBeforeMerge (bez ohledu na automatické zálohy, keepFor mimo rotaci) · src/snapshots.ts planRetention (keepFor se nesmaže) · strings.ts mergeWizard.gNew, gJoined, gFields, gLinks, gSources, gPlaces, gMedia, gSkipped, gNotTaken, skipWhy, whereTo, writeInto, writeNew, writeNewDesc, backupLine, savePlan, btnWrite, btnNewTree, backupFailed, retentionAsk, keepBoth, dropOldest, targetChanged, replanned, writingSafe, badTotals · dirigent:test/vysledek-1123-scenare-app.md N1 (doplněná prázdná pole se v kroku 5 nepočítají) · spec 134 §8, K0.2, K0.4, K0.5 · app:235afcd5 (134 N4, S-N2, S-N1: gFills, btnWrite …, doplnit F, jeden počet párů a údajů) · 834ceab8 (134 S-N3: gSourcesJoined, sourcesJoinedSum, prameny zdroje se mezi sebou nespojují) · a2567f81 strings.ts mergeWizard.otherPhoto · app:fcddfcab (K10.1) src/merge/write.ts (plán compare se nezapíše), src/merge/plan-export.ts exportPlan (počty slovy cntTotal), src/merge/ui.ts savePlan (.txt a .json), src/merge/wizard-ui.ts primary (compare: savePlan, finishCompare) · app:ad0ea45a step5-plan.ts merge-s5-remember -->

<a id="A8.11"></a>
## A8.11 Der Schritt Fertig und der Verlauf der Zusammenführungen

Nach dem Schreiben sagt der Schritt **Fertig**, was passiert ist, und das Zusammenführen bleibt im Stammbaum als
Eintrag, zu dem sich später zurückkehren lässt.

- **Was passiert ist:** „In den Stammbaum … zusammengeführt“, die Sätze der Zusammenfassung in der Vergangenheit und
  „Die Summen stimmen: N Personen im Import = verbunden + neu + nicht übernommen“; die Sicherung **Vor dem
  Zusammenführen** ist unter Sicherungen.
- **Aktionen:** **Im Stammbaum zeigen**, **Als Personenliste speichern** ([A11](A11-lists-of-people.md)), **Stammbaum
  prüfen** ([A5](A5-tree-check.md)), **Zusammenführung zurücknehmen…** ([A8.12](#A8.12)) und **Ausführliche Liste…**.
- Nach dem Zusammenführen der Datei eines anderen Programms in einen bestehenden Stammbaum erscheint die Karte **Wie
  weiter** nicht; die Datenprüfung ist hier. Ein neuer Stammbaum aus der Datei eines anderen Programms bekommt die
  Karte ([S6.4](S6-tree-from-another-program.md#S6.4)).
- Die ausführliche Liste und der Verlauf der Zusammenführungen führen auch **Ergänzte Angaben** und die Zahl der
  verbundenen Quellen auf, mit denselben Zahlen wie vor dem Schreiben.
- **Verlauf der Zusammenführungen:** jedes Zusammenführen in den Stammbaum mit Datum, Quelle, Zahlen (neu, verbunden,
  Angaben) und dem Stand **gilt**, **teilweise zurückgenommen** oder **zurückgenommen**. Beim Zusammenführen **Liste
  öffnen** und **Zurücknehmen…**; im Fenster auch **Sicherungen…** und **Änderungsverlauf…**. Den ganzen Stammbaum
  stellen Sicherungen her; hier lässt sich nur zurücknehmen, was ein Zusammenführen brachte.
- **Grenzen:** den Eintrag der Zusammenführungen trägt der Stammbaum ab Datenversion 26; ältere App-Versionen öffnen
  einen solchen Stammbaum nur schreibgeschützt. Zusammenführungen aus der Zeit vor App 3.32.0 stehen nicht im Verlauf.
- **Bedienung:** Aktionen des Stammbaums → **Verlauf der Zusammenführungen…** (nur bei einem Stammbaum, der
  Zusammenführungen hat); Stammbäume verwalten, ⋯ beim Stammbaum → **Verlauf der Zusammenführungen…**.
- **Gilt seit:** App 3.32.0; die Sätze in der Vergangenheit in einer App neuer als 3.41.0

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d src/merge/steps/step6-done.ts · strings.ts mergeWizard.doneTitle, sum*Past, undoMerge, stPartial, stUndone, undoEllipsis -->
<!-- zdroj: app:debf50cc src/merge/steps/step6-done.ts (notes inHistory, noNextCard), src/merge/ui.ts step6Env (noNextCard = !newTree && gedcom) · src/ui/tree-actions.ts:199 menuHistory (jen se záznamy) · src/ui/merge-history-ui.ts · strings.ts mergeWizard.doneTitle, doneTotals, doneBackup, showInTree, saveAsList, checkTree, undoMerge, inHistory, noNextCard, menuHistory, histTitle, histLead, stValid, stPartial, stUndone, histCounts, openList, undoEllipsis, histBackups, histChanges · CHANGELOG.cs.md 3.32.0 (datová verze 26) · spec 134 §9 · app:235afcd5, 834ceab8 (doplněné údaje a spojené prameny v kroku 6 a historii) -->

<a id="A8.12"></a>
## A8.12 Zurücknehmen einer Zusammenführung

**Zusammenführung zurücknehmen** nimmt nur das zurück, was ein Zusammenführen brachte. Arbeit, die nach dem
Zusammenführen getan wurde, verschwindet nicht.

- **Was zurückgenommen wird:** **Entfernt**: die neuen Personen der Zusammenführung mit ihren Paaren, Quellen, Orten
  und Dateien; **Wiederhergestellt**: geänderte Angaben, auf den Wert vor der Zusammenführung; **Im Stammbaum
  wiederhergestellt**: seine Paare, Personen, Quellen und Dateien, an die die Zusammenführung anknüpfte, wie vor ihr;
  **Verbindungen aufgehoben**: die Personen des Stammbaums bleiben, nur ohne die Angaben der Zusammenführung.
- **Bleibt, weil seither geändert:** eine nach dem Zusammenführen bearbeitete Person oder Angabe, eine bestätigte
  Angabe, eine Person mit einem neuen Verwandten, etwas, worauf eine spätere Zusammenführung aufbaut, und etwas, das
  noch von etwas zitiert wird, das bleibt. Bei jedem Eintrag lässt sich **Behalten** oder **Zurücknehmen** wählen.
- Ein Bild, das die Zusammenführung ersetzt hat, bringt nur die Sicherung **Vor dem Zusammenführen** zurück. Der
  Assistent zeigt auch den Unterschied zum Wiederherstellen der Sicherung: die Sicherung würde auch alles andere
  zurücksetzen, was seit der Zusammenführung im Stammbaum geschah.
- **Alles zurücknehmen** oder **Nur einige wählen…** (zurückgenommen wird nur, was angekreuzt ist). Eine teilweise
  zurückgenommene Zusammenführung lässt sich weiter zurücknehmen. Das Zurücknehmen legt die Sicherung **Vor dem
  Rückgängigmachen der Zusammenführung** an, immer, auch bei ausgeschalteten automatischen Sicherungen; die Rotation
  löscht sie nicht, solange sich die Zusammenführung wiederholen lässt. Das Zurücknehmen steht im Änderungsverlauf und
  lässt sich rückgängig machen (**Zusammenführung wiederholen**).
- Ein eigener Stammbaum, den die Zusammenführung aus einer Gruppe ohne Verbindung angelegt hat ([A8.8](#A8.8)),
  bleibt; der Dialog nennt ihn.
- **Grenzen:** in einem gesperrten Stammbaum lässt sich die Zusammenführung nach dem Entsperren unter Stammbäume
  verwalten zurücknehmen; in einem schreibgeschützten, sobald er bearbeitet werden kann. Baut eine spätere
  Zusammenführung auf der Zusammenführung auf, sagt der Assistent es. Das Zurücknehmen einer Zusammenführung, die
  schon in der Forschung ist, beschreibt [A8.13](#A8.13).
- **Bedienung:** der Schritt **Fertig** → **Zusammenführung zurücknehmen…**; **Verlauf der Zusammenführungen…** →
  **Zurücknehmen…**; die Schaltfläche „N Personen entfernen“.
- **Gilt seit:** App 3.32.0

<!-- zdroj (novější než 3.41.0): app:5d3a6e2d strings.ts mergeWizard.undoTitle, uWhat, undoLead, undoOwnTrees, segUndo, pickAll, pickLead, redo, backups pre-merge-undo -->
<!-- zdroj: app:debf50cc src/merge/undo-plan.ts, src/merge/undo-view.ts, src/ui/merge-history-ui.ts (zápis se zálohou write.ts writeUndo, AuditLogManager, toast s redo) · strings.ts mergeWizard.undoTitle, undoLead, uRemove, uRestore, uUnjoin, uRemoveDesc, uRestoreDesc, uUnjoinDesc, uKeepHead, uEdited, uProven, uRelative, uLaterMerge, uUsed, uPicture, segKeep, segUndo, vsBackup, pickSome, pickAll, pickLead, btnUndo, builtOn, partlyDone, lockedUndo, undoReadOnly, undoNothing, undone, redo · spec 134 §10 · app:235afcd5 strings.ts mergeWizard.uTree, uTreeDesc · e2a6d712 strings.ts backups pre-merge-undo „Před odvoláním sloučení“ (134 N5, keepFor) -->

<a id="A8.13"></a>
## A8.13 Zusammenführen in einen Stammbaum mit Forschung

In einen mit einer Forschung verbundenen Stammbaum wird das Zusammenführen in der App geschrieben, und in die
Forschung geht nichts von selbst. Über das Senden entscheidet der Mensch im Schritt **Fertig**.

- Die Verbindung des Stammbaums mit der Forschung bleibt. Neue Personen und Verbindungen warten in der App („nicht an
  die Forschung gesendet · N Personen“), bis **An die Forschung senden…** gewählt wird; ohne das bleiben sie nur in
  der App.
- In die Forschung gehen die Angaben als „Aus Stammbaum (ungeprüft)“, nie als belegt. Die Personen der Forschung
  behalten ihre Nummern, den Stand ihrer Angaben und ihre Zitate. Die Forschung bekommt die Änderungen über die
  Brücke; kein Agent wird gestartet. Arbeitet der Agent gerade, wartet das Senden bis zum Ende seines Schritts.
- Eine Forschung älterer Version kennt das Senden nach einem Zusammenführen nicht: der ganze Stammbaum wird über
  **Was gesendet wird** gesendet ([S1](S1-connecting-app-and-research.md)).
- **Was gesendet wird:** der einleitende Satz hat dieselben Zahlen wie die Liste darunter: „An die Forschung
  Horákovi: 5 neue Personen, 2 weitere geänderte Personen, 3 Paare, 4 Quellen.“ Ein verbindendes „?“ ist keine neue
  Person; ein neues Paar wird bei seinen Partnern gezählt, und **Paare** sind nur die eigenen Änderungen des Paars.
  Ohne genaue Liste bleibt der Satz mit dem, was die Zusammenführung brachte.
- **Zurücknehmen vor dem Senden:** die Forschung bekommt nichts. **Nach dem Senden:** in der App wird sofort
  zurückgenommen, und was das Zurücknehmen entfernt, geht mit dem nächsten Senden wie jedes andere Löschen an die
  Forschung ([S2.6](S2-edits-from-the-app.md#S2.6)). Das Zurücknehmen in der App entfernt auch die Personen, denen das
  Senden eine Nummer der Forschung gab (die Nummer ist keine Bearbeitung).
  - Der Dialog sagt „Die Zusammenführung wurde am {Datum} an die Forschung gesendet, die Forschung hat ihre Personen
    also schon. Was das Zurücknehmen in der App entfernt, geht mit dem nächsten Senden an die Forschung; diese entfernt
    es ebenfalls oder fragt zuerst – wenn ein Eintrag es belegt, wenn es dort inzwischen geändert wurde oder wenn viele
    Personen auf einmal fehlen.“
  - Der Schritt im Terminal ist nur eine weitere Möglichkeit: „In der App erfolgt das Zurücknehmen sofort. Das ganze
    Senden lässt sich auch mit einem Schritt im Terminal der Forschung zurücknehmen:“ mit dem Befehl
    `strom sync undo I0042` und **Kopieren**; mit bekannter Nummer der Unterlage auch **In der Forschung
    zurücknehmen**, das auch die Meldung „Zusammenführung zurückgenommen…“ anbietet. Ohne bekannte Nummer zeigt er
    `I…`, wo die Nummer zu finden ist (`strom input list`), und einen Link zur Hilfe **In der App entfernte Person**
    ([S2.6](S2-edits-from-the-app.md#S2.6)).
  - Eine Forschung 1.45.0 oder älter entfernt die Personen nicht selbst. Der Dialog sagt das („Das Zurücknehmen in der
    App entfernt sie dort nicht.“), und der Schritt im Terminal ist nötig; bis dahin bringt die Forschung mit ihrer
    nächsten Version die Personen zurück, und die App bietet sie zum Entfernen an.
- **Grenzen:**
  - ein **Neuer Stammbaum** aus einem Import wird nicht mit einer Forschung verbunden; das Schreiben in einen neuen
    Stammbaum (Kopie des Ziels mit dem Import) ist eine Kopie ohne Forschung
    ([S1.10](S1-connecting-app-and-research.md#S1.10));
  - eine Kopie eines Stammbaums aus der Forschung und ein Stammbaum ohne Forschung senden nach der Zusammenführung
    nichts;
  - ist die Quelle mit einer Forschung verbunden und das Ziel nicht, geht die Verbindung nicht auf das Ziel über; der
    Assistent bietet an, die Richtung zu tauschen;
  - sind beide Stammbäume verbunden, gehen weder Verbindung noch Nummern der Quelle über, und die Personen der Quelle
    sind in der Forschung des Ziels neu;
  - sind dieselben Personen auch in einem anderen mit einer Forschung verbundenen Stammbaum, weist der Assistent
    darauf hin.
- **Gilt seit:** App 3.32.0
- **Ab App 3.33.0 mit Forschung 1.38.0:** „Aus dem Stammbaum“ gilt auch für einen Stammbaum, der selbst keinen Vermerk
  über den Import hatte (ein älterer Stammbaum, ein von Hand geschriebener Stammbaum, eine Datei von Strom): das
  Zusammenführen legt ihn an. Die Forschung hält solche Angaben als aus dem Stammbaum, nicht als von einem Menschen
  bestätigt ([S6.10](S6-tree-from-another-program.md#S6.10)).

<!-- zdroj: app:debf50cc src/merge/ui.ts step6Research (mergeHold, unsentMerges), src/merge/research-hold.ts, research-marks.ts, same-people.ts · strings.ts mergeWizard.researchKept, resStep5, resPending, sendRes, keepLocal, notSent, resSendLead, resSendNote, resSent, resUndoStep, resUndoHelp, resUndoHelpLink, resComesBack, copy, resAgent, resOld, resNewTree, resSwap, resSwapBtn, resTwo, resSamePeople, modeNewDesc · src/help/topics.ts:38 HELP_LINKS.mergeUndoResearch = 'S2.6' · undoResearchStep (jen záznam I\d+) · research:src/commands/sync.ts:627 sync undo · spec 134 K9.1–K9.6 · app:7a317a1e resSendLeadList (134 V-N5) · 20fb4782 (134 V-N3: číslo výzkumu není úprava, resSent, resUndoStep) · fd794063, 023879dd src/ui/research-undo-step.ts (Kopírovat, undoStepInput, undoStepRun, hlášení odvolání) · f3c66503 (zápis do nového stromu = kopie bez výzkumu) · 3.33.0: app:46973902 src/merge/merged-import.ts, src/import-origin.ts · research:f19661bb (origin.import) · app:7508fd23 src/merge/undo-view.ts undoResearchView (deletionsGo: resSentGoes, resUndoStepChoice; jinak resSent, resUndoStep, resComesBack), src/ui/deleted-things-ui.ts deletionsTakenByResearch (sync.deleted) -->
