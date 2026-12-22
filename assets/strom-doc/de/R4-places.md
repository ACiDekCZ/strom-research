<a id="R4"></a>
# R4 Orte

Wie die Forschung Orte aus den Angaben bestimmt, wann ein Ort eine Lage auf der Karte bekommt und was über einen Ort
der Mensch entscheidet. Beschrieben werden die Forschung 1.25.2 und die Strom-App 3.21.2. Änderungen aus einer neueren Version tragen deren Nummer.

<a id="R4.1"></a>
## R4.1 Ein Ort bekommt eine Lage nur, wenn er sicher ist

Die Forschung bestimmt aus dem Zusammenhang der Einträge, welche Gemeinde dieses Namens es ist: Pfarrei, Bezirk,
Jahre. Ein falscher Ort ist schlimmer als keiner. Darum hat die Bestimmung drei Stufen, und Koordinaten bekommt nur
ein sicherer Ort.

- **Sicher:** Pfarrei, Bezirk und Jahre der Einträge stimmen mit einer einzigen Gemeinde überein. Der Ort bekommt
  Koordinaten, Namen und Zugehörigkeit.
- **Wahrscheinlich:** die Forschung schlägt 1 bis 3 Kandidaten vor, und der Mensch entscheidet in Wartet auf
  Bearbeitung (siehe [R4.5](#R4.5)).
- **Nicht bestimmbar:** der Ort bleibt ohne Karte. Die Forschung erfasst, warum es nicht geht und was entscheiden
  würde.
- **Grenzen:** höchstens 3 Kandidaten. Der Grund und „was entscheiden würde“ haben je höchstens 300 Zeichen. Die
  Forschung sucht vom Billigen zum Teureren: zuerst der Stammbaum und seine Quellen, dann die Regeln der Schreibung,
  das Web erst zuletzt. Zur Suche gehen nur die Namen von Orten, Pfarreien und Bezirken, nie Namen von Personen oder
  ihre Lebensdaten.
- **Bedienung:** App: Zustand des Ortes **Noch nicht gesucht**, **In der Warteschlange der Forschung**, **Die
  Forschung sucht…**, **Zu bestätigen**, **Von der Forschung nicht bestimmt**, **Verdächtige Position**; Herkunft der
  Position **Von der Forschung bestimmt**; im Detail **Warum hier**, **Was entscheiden würde**, **Quelle** ·
  Terminal: `strom place identify`, `strom place propose`, `strom place unlocated` (Befehle des Agenten)
- **Gilt seit:** Forschung 1.25.0, App 3.21.0
- **Ab App 3.37.0:** die Zustände heißen **Noch nicht gesucht** (früher **Noch nicht auf der Karte**), **Die
  Forschung sucht…** (**Wird gesucht…**), **Von der Forschung nicht bestimmt** (**Nicht bestimmt**) und **Verdächtige
  Position** (**Prüfen**). Das Fenster **Orte** ordnet sie danach, wer an der Reihe ist
  ([A6.5.10](A6-views.md#A6.5.10)).

<!-- zdroj: research:src/commands/placeid.ts:80 identify, :124 unlocated (why/needs ≤300), :144 propose (candidate 1–3) · research:src/brief/places.ts (tři stupně, web až nakonec) · research:assets/lang/cs.json ui.link.places.private · app:src/strings.ts cs places (v3.21.2 :9897) -->

<a id="R4.1.1"></a>
### R4.1.1 Gleicher Name, anderer Ort

Gemeinden gleichen Namens gibt es oft mehrere. Sie unterscheiden Pfarrei und Bezirk aus den Einträgen, nicht der Name
allein. Erfundenes Beispiel: die Familie Horák lebte „in Lhota“; aus dem Kirchenbuch ist die Pfarrei bekannt, und sie
zeigt, welches Lhota es ist.

- **Grenzen:** einen Eintrag eines anderen Ortes, der näher als 1,5 km liegt, darf die Forschung nicht übersehen.
  Entweder ist es ein Ort, und sie führt die Einträge zusammen, oder sie sagt ausdrücklich, dass es ein anderer Ort
  ist (Ortsteil, Nachbarort). Zusammenführen lassen sich nur Einträge innerhalb von 1,5 km, und eine vom Menschen
  eingetragene Lage hat Vorrang. Weiter voneinander entfernte Einträge führt die Forschung nicht zusammen und fragt
  den Menschen. Ein Name, den zwei Einträge tragen, muss mit der Kennung des Ortes (L0012) angegeben werden.
- **Bedienung:** Terminal: `strom place identify --separate <L…>`, `strom place merge <L…> --into <L…>`
- **Gilt seit:** Forschung 1.25.2

<!-- zdroj: research:src/core/placeid.ts NEAR_KM=1.5 (:575), mergePlaces, errors place.near / place.far · research:src/commands/placeid.ts:80 --separate, :203 merge · CHANGELOG.cs.md 1.25.2 -->

<a id="R4.1.2"></a>
### R4.1.2 Ein nicht gefundener Ort kommt von selbst zurück

Einen Ort, der sich nicht bestimmen ließ, reiht die Forschung erneut ein, wenn der Stammbaum mehr über ihn weiß: es
kommt eine Angabe mit Zitation hinzu, eine Zugehörigkeit oder ein übergeordneter Ort. Der Mensch muss nicht darum
bitten.

- **Grenzen:** ein solcher Ort läuft nicht bevorzugt, weil ihn nicht der Mensch eingereiht hat (siehe [R4.4](#R4.4)).
- **Gilt seit:** Forschung 1.25.0

<!-- zdroj: research:src/core/placeid.ts contextOf, requeue of unlocated (K2.3) · placesFirst counts only entries queued by the person · CHANGELOG.cs.md 1.25.0 -->

<a id="R4.2"></a>
## R4.2 Namen und Zugehörigkeit eines Ortes

Der erste Name eines Ortes ist der heutige amtliche Name in der Sprache des Landes, in dem der Ort heute liegt. Alte
Namen, Namen in anderen Sprachen und andere Schreibungen aus den Quellen stehen beim Ort neben ihm, mit Sprache und
Jahren. Die Zugehörigkeit sagt, wohin der Ort gehörte: Pfarrei, Gemeinde, Bezirk und weitere, immer mit den Jahren
von–bis.

- **Grenzen:** ein anderer Name hat Sprache und Jahre; ein einzelnes Jahr bedeutet, dass der Name in diesem Jahr
  belegt ist. Arten der Zugehörigkeit: Pfarrei, Zivilverwaltung, Diözese, Herrschaft, Bezirk, Kreis, Staat, Sonstiges.
  Entfernen lässt sich nur ein Name, der nicht der erste ist und den keine Angabe mehr schreibt. Eine falsche
  Zugehörigkeit entfernt die Forschung nur mit Begründung.
- **Bedienung:** App: im Detail des Ortes **Heute**, **Früher**, **Anderer Name**, **Andere Schreibung**; Etiketten
  **Hauptform**, **andere Schreibung**, **alter Name**, **anderer Name** · Terminal: `strom place identify|verify
  --name --alt <název@jazyk:od-do> --form --jurisdiction <druh:název:od-do>`, `strom place names <L…> --drop <Name>
  --why`
- **Gilt seit:** Forschung 1.25.0; der heutige Name als erster und `strom place names` seit Forschung 1.25.2

<!-- zdroj: research:src/core/placeid.ts todayName, parseJurisdiction, dropPlaceNames · research:src/core/places.ts JURISDICTIONS = parish, civil, diocese, manor, district, county, state, other · research:src/commands/placeid.ts:167 verify, :258 names · research:src/brief/places.ts (today's name rule) · app:src/strings.ts cs places tags/detail -->

<a id="R4.2.1"></a>
### R4.2.1 Wie Angaben einen Ort schreiben

In einer Angabe ist der Ort eine Gemeinde. Straße und Hausnummer gehören in das eigene Feld für das Haus. Schreiben
die Angaben einen Ort anders, schlägt die Forschung die Änderung nur vor, und der Mensch bestätigt sie mit der Frage
**Vorschlag zum Eintrag**.

- **Grenzen:** ein schon erfasstes Haus wird nicht überschrieben. Die Abschrift einer Quelle wird in keinem Fall
  geändert.
- **Bedienung:** App: Wartet auf Bearbeitung, **Vorschlag zum Eintrag**, **Ja** / **Nein** · Terminal: **Die Angaben
  so schreiben** / **Die Angaben lassen, wie sie sind**; `strom place rewrite --propose`, `--house`
- **Gilt seit:** Forschung 1.25.0

<!-- zdroj: research:src/commands/placeid.ts:225 rewrite · app:src/strings.ts formExplain · research:src/cli/menu-waiting.ts:523–560 (v1.25.2) -->

<a id="R4.3"></a>
## R4.3 Eine vom Menschen eingetragene Lage ändert die Forschung nicht

Eine Lage, die der Mensch von Hand gesetzt hat, gehört dem Menschen. Die Forschung verschiebt sie nicht, löscht sie
nicht und markiert sie nicht als nicht gefunden. Sagen die Einträge etwas anderes, fragt sie in Wartet auf
Bearbeitung mit der Frage **Widerspruch der Lage**.

- **Grenzen:** eine Lage von Hand ist jede Lage ohne Aufzeichnung darüber, wer sie bestimmt hat, und jede Lage aus
  der App. Die Forschung darf bei ihr nur bestätigen, dass die Einträge übereinstimmen, oder erfassen, dass es sich
  nicht entscheiden lässt. Dabei erfasst sie Namen und Zugehörigkeit und lässt die Koordinaten. Die Antwort
  **Beibehalten** gilt, bis sich die Lage ändert; nach demselben Widerspruch fragt die Forschung nicht erneut. Eine
  Sammelerledigung übernimmt eine Lage von Hand nicht an Stelle des Menschen (siehe [R4.5](#R4.5)).
- **Bedienung:** App: Herkunft **Von Hand gesetzt**, **Von Hand auf der Karte setzen**; Text „Eine von Hand gesetzte
  Lage ändert die Forschung nicht, bei Widerspruch fragt sie in Offen.“ · Terminal: Herkunft „von Hand eingetragen“;
  `strom place verify --ok|--undecided`, `strom place propose --conflict` (Befehle des Agenten)
- **Gilt seit:** Forschung 1.25.0, App 3.21.0
- **Ab App 3.37.0:** die App unterscheidet bei einer Position die Herkunft (**Von Hand gesetzt**, **Aus der Karte
  gewählt**, **Karte (OpenStreetMap)** und weitere, [A6.5.9](A6-views.md#A6.5.9)) und merkt sich, was die Karte
  nicht gefunden hat ([A6.5.11](A6-views.md#A6.5.11)). Die Forschung bekommt nur die Koordinaten: weder die Herkunft
  der Position noch **Von der Karte nicht gefunden** gehen an sie, und darum bleibt für sie jede Position aus der App
  eine Position von Hand, auch eine, die die Karte selbst gewählt hat.

<!-- zdroj 3.37.0: app:da29d24a e2e/places-zero-send.spec.ts (zdroj a placesMissed nejsou změna pro výzkum) · src/research-changes.ts:533 (místa jen souřadnice) · src/data.ts markPlacesMissed (mimo otisk) -->
<!-- zdroj: research:src/core/placeid.ts personsHand (:714), proposePlace kept → place.kept · research:src/commands/sources.ts place edit ~:976 (agent refused on personsHand) · research:src/core/sync.ts:3401 byPerson · research:assets/lang/cs.json ui.wait.place.by.person · app:src/strings.ts whoHand, pvHand -->

<a id="R4.4"></a>
## R4.4 Warteschlange der Orte

Orte zur Bestimmung reiht der Mensch ein. Das Einreihen selbst erfasst nichts, und der Agent arbeitet dabei nicht.
Die Forschung arbeitet die Warteschlange in Sitzungen nach Gebieten ab, wobei ein Gebiet das Archiv der meisten
Quellen des Ortes ist.

- **Grenzen:** höchstens 15 Orte je Sitzung, kleine Gebiete gehen zusammen. Voran gehen die Orte, bei denen die App
  **Verdächtige Position** (bis App 3.37.0 **Prüfen**) meldet, dann nach der Zeit des Einreihens. Ein Einreihen umfasst höchstens 5000 Orte. Ein Ort, der schon
  auf der Karte ist, wird nur zur Überprüfung eingereiht. Ein Ort, an dem gerade eine Sitzung läuft, lässt sich weder
  einreihen noch herausnehmen. Die Schätzung der Dauer erscheint sofort, die Schätzung des Preises erst nach 3
  gemessenen Sitzungen. Die Aufgabe der vom Menschen eingereihten Orte ist kurze Arbeit, die voran geht (Schlüssel 5
  in [R2.2](R2-lines-and-queue.md#R2.2)). Die Aufgabe gehört zu keiner Linie und ist darum nie Arbeit außerhalb der
  Linien.
- **Bedienung:** App: **In der Forschung suchen**, **In der Forschung prüfen**, **Aus der Warteschlange nehmen**,
  **Jetzt starten**, **Alle ohne Position suchen (n)**, **Alle Positionen prüfen (n)** · Terminal: Aufgabe „Die
  Orte der Angaben in der Warteschlange bestimmen (n)“; `strom place queue [--all] [--check]`,
  `strom place unqueue [--all]`
- **Gilt seit:** Forschung 1.25.0, App 3.21.0; Sitzungen nach Gebieten seit Forschung 1.25.2
- **Ab App 3.37.0:**
  - **Alle Zuordnungen prüfen (n)** heißt **Alle Positionen prüfen (n)** („Die Forschung prüft die Lagen,
    verdächtige zuerst. Erst Vorschau.“). Die Prüfung lässt Positionen von einem Menschen aus: **Von Hand gesetzt**,
    **Aus der Karte gewählt** und **In der Forschung entschieden** (früher nur die von Hand);
  - **In der Forschung suchen** und **Alle ohne Position suchen** nehmen auch Orte **Von der Karte nicht gefunden**
    ([A6.5.11](A6-views.md#A6.5.11));
  - **In der Forschung suchen** und **In der Forschung prüfen** haben das Abzeichen KI (Arbeit des Agenten über die
    Brücke), **Aus der Warteschlange nehmen** nicht. Auf dem Telefon gibt es diese Schritte nicht, nur die Antworten
    in Offen.

<!-- zdroj: research:src/core/placeid.ts BATCH_MAX=15 (:31), REQUEST_MAX=5000, BATCH_MINUTES, MEASURED_MIN=3, PLACE_FLAGS, queueOrder (:225), raisePlacesTask (priority 5, level enrich), placesFirst · research:src/core/queue.ts rankTasks first (v1.25.2 :142–280) · research:src/commands/placeid.ts:283 queue, :320 unqueue · app:src/place-check.ts PLACE_FAR_KM=60 -->
<!-- zdroj 3.37.0: app:0f9f5c38, 1f5c4013 (ověřeno na 9acab771) src/research-link.ts (places-queue a places-check bridgeAgent, places-unqueue none, device zakázáno) · src/place-identity.ts bulk check bez hand/pick/decided, bulkLookPreview missed jako none · strings.ts places.research.checkAll, lookAll, menuCheckSub -->

<a id="R4.4.1"></a>
### R4.4.1 Wann die App eine verdächtige Position meldet

Die App markiert selbst, ohne die Forschung, eine Lage, die nicht in den Stammbaum passt. Sie ändert nichts an ihr.

- **Grenzen:** der Ort liegt weiter als 60 km von allen übrigen Orten der Familie im Zeitraum ±20 Jahre; ein Eintrag
  der Forschung nennt eine andere Pfarrei oder einen anderen Bezirk; die gefundene Beschreibung ist eine Straße oder
  ein Ortsteil; die Suche fand mehrere Gemeinden dieses Namens. Eine Lage mit der Antwort **Beibehalten** und eine
  von der Forschung bestätigte Lage werden nicht gemeldet, solange sie sich nicht bewegen.
- **Bedienung:** App: Zustand **Verdächtige Position**, auf der Karte ein Punkt mit **!**, im Personendetail
  **! Verdächtig**; **Beibehalten**, **Position ändern**, **In der Forschung prüfen** ([A6.5.9](A6-views.md#A6.5.9),
  [A6.5.12](A6-views.md#A6.5.12)).
- **Gilt seit:** App 3.21.0; Grenze 60 km seit App 3.21.1
- **Ab App 3.37.0:** der Zustand heißt **Verdächtige Position** (früher **Prüfen**), auf der Karte „Verdächtige
  Position: …“ mit dem Grund. Eine Straße oder einen Ortsteil und mehrere Gemeinden dieses Namens meldet die App auch
  bei einer Position **Aus der Karte gewählt** nicht (früher nur bei einer Position von Hand).

<!-- zdroj: app:src/place-check.ts:1–31 PLACE_FAR_KM=60, PLACE_YEARS=20 · app CHANGELOG.cs.md 3.21.1 · 3.37.0: app:43f85293, d18e3f8d src/place-check.ts:300–304 (label a multi ne u hand ani pick) · strings.ts places.state.check, onMap.checkMark, dialog.dCheck -->

<a id="R4.5"></a>
## R4.5 Fragen zu Orten in Wartet auf Bearbeitung

Fragen zu Orten beantwortet nur der Mensch, in der App oder im Terminal. Der Agent beantwortet sie nicht. Es gibt drei
Arten von Fragen: **Wo liegt** (Kandidaten), **Widerspruch der Lage** (die Lage auf der Karte gegen die Einträge) und
**Vorschlag zum Eintrag** (wie Angaben einen Ort schreiben).

| Antwort (App) | Terminal | Was geschieht |
|---|---|---|
| **Es ist A** (B, C) | Name des Kandidaten | Der Ort bekommt die Lage des Kandidaten als Lage von Hand. |
| **Keiner davon** | **Keiner davon** | Der Ort bleibt ohne Karte. |
| **Weiß nicht** | **Nicht zu sagen** | Der Ort bleibt ohne Karte. |
| **Beibehalten** | **Die Lage auf der Karte behalten** | Die Lage bleibt, und nach demselben Widerspruch fragt die Forschung nicht erneut. |
| **Ja** / **Nein** | **Die Angaben so schreiben** / **Die Angaben lassen, wie sie sind** | Die Angaben werden umgeschrieben oder bleiben. |

- **Grenzen:** **Keiner davon** und **Weiß nicht** nimmt die Forschung nur bei der Frage **Wo liegt** an. Die Antwort
  wird nicht erfasst, wenn sich die Frage inzwischen geändert hat; die App erneuert dann Wartet auf Bearbeitung.
  **Alle Vorschläge übernehmen (n)** nimmt bei der Frage **Wo liegt** den Kandidaten A, beim Widerspruch der Lage
  behält es die Lage. **Alle beibehalten (n)** behält die Lage bei Widersprüchen. Eine Sammelübernahme lässt Lagen
  von Hand aus; die gehen einzeln oder mit **Alle beibehalten**. Ein Schritt **Rückgängig** nimmt die ganze Sammelerledigung zurück. Die Reihenfolge der Fragen unter
  den übrigen Dingen in Wartet auf Bearbeitung beschreibt [R6](R6-awaiting-action.md).
- **Bedienung:** App: Fenster **Wartet auf Bearbeitung · Orte**, Gruppe **Orte**, **Antworten**, **Nach Gebiet:** ·
  Terminal: **Was wartet → Orte zu bestimmen**; `strom place answer <L…> --take c1|c2|c3|keep|unknown|none|yes|no|first`
  mit `--dry` und `--expect`
- **Gilt seit:** Forschung 1.25.0, App 3.21.0
- **Ab Forschung 1.26.0:** die kleine Karte bei der Frage zeigt nur die Punkte der Frage und die Entfernung vom Vorschlag
  (App 3.22.0).
- **Ab Forschung 1.26.0:**
  - das Terminal sagt mit den Worten der App **Weiß nicht** und **Keiner davon**;
  - **Weiß nicht** geht auch beim **Widerspruch der Lage** (die Lage bleibt, die Frage verschwindet, die Forschung
    kann erneut fragen) und beim **Vorschlag zum Eintrag** (die Angaben bleiben, wie sie sind). Die App 3.22.0 bietet
    es dort nur mit der Forschung 1.26.0 an. **Keiner davon** bleibt nur bei der Frage **Wo liegt**;
  - **Alle Vorschläge übernehmen (n)** (`--take first`) nimmt den Kandidaten A auch beim Widerspruch der Lage. Eine
    von Hand eingegebene Lage überschreibt es nie: einen solchen Widerspruch lässt es aus.
- **Ab App 3.37.0:**
  - bei der Frage **Wo liegt** steht „Die Forschung schlägt Kandidaten vor, es entscheidet ein Mensch.“, und die
    Kandidaten haben das Abzeichen **◆ Vorschlag der Forschung**;
  - beim **Widerspruch der Lage** steht die jetzige Position mit dem Zeichen ihrer Herkunft
    ([A6.5.9](A6-views.md#A6.5.9)). Bei einer Position von einem Menschen zusätzlich „Die Forschung ändert keine von
    Hand gesetzte Position, es entscheidet ein Mensch.“;
  - **Alle Vorschläge übernehmen (n)** lässt in der App alle Positionen von einem Menschen aus: **Von Hand gesetzt**,
    **Aus der Karte gewählt** und **In der Forschung entschieden** („Von einem Menschen gesetzte oder gewählte
    Positionen (n) bleiben: die nur einzeln oder mit Alle beibehalten.“).

- **Ab App 3.40.0 (Forschung 1.45.0):**
  - eine Frage zu einem Ort sagt, wen und welche Jahre ihre Angaben betreffen: „Betrifft 4 Personen · 1890–1935“, bei
    einer Person „Betrifft die Person“ mit ihrem Namen als Link. Die Forschung sendet Personen und Jahre getrennt; mit
    einer älteren Forschung gibt es die Zeile nicht;
  - das Packen der Forschungsgeschichte weicht dem Schreiben, sodass eine Antwort nicht minutenlang darauf wartet;
  - ist die Forschung trotzdem beschäftigt und sagt womit, zählt die Schaltfläche herunter („Erneut in 4 s“), unter
    dem Kandidaten steht „Die Forschung ist beschäftigt: andere Antwort. Die Antwort wird von selbst erneut
    gesendet.“, und dieselbe Antwort geht von selbst erneut hinaus, sobald die Forschung es zulässt, höchstens 2 Min.
    lang. Ohne Angabe, was die Forschung hält (ältere Forschung), lehnt die App die Antwort wie bisher ab.

<!-- zdroj 3.40.0: app:cf4aa826 (placeAboutOne, placeAboutMany z persons/years/person), 5633def2, b3c13976 (holding → busyWaitLine, busyRetrying, znovu sama nejvýš 2 min; bez holding jako dřív), 4f6643f5 · research:f29cb7ae waiting.place.persons (on prázdné, persons, person, years), a1e478d0, 6e0491b3 (zámek kompaktace ustoupí zápisu, 503 s holding, busy.holding) · CHANGELOG.cs.md 3.40.0 „Práce s výzkumem“, výzkum 1.45.0 „Odpovědi bez čekání“ -->
<!-- zdroj: research:src/commands/placeid.ts:345 answer (person only) · research:src/core/placeid.ts PLACE_TAKES, answerOne ~:1195 · research:src/core/waiting.ts:395–420 (v1.25.2) wait.group.places · research:src/cli/menu-waiting.ts:523–560 · app:src/waiting-places.ts placeQuestionChoices :40, bulkAcceptable :140, bulkKeepable, placeAreas · app:src/strings.ts waiting.* · app CHANGELOG.cs.md 3.22.0 · 1.26.0: research:src/core/placeid.ts answerOne (first: locating.by person vynechá; unknown u conflict a form), cs.json ui.wait.place.unknown/none (commit fe59fb40) · app:src/waiting-places.ts PLACES_UNKNOWN_ALL_SINCE, ui/waiting-places-ui.ts:645 take first -->
<!-- zdroj 3.37.0: app:9bf77959 (ověřeno na 9acab771) src/waiting-places.ts conflictOrigin (geoOrigin, originOfBy), isHandConflict (isPersonOrigin), bulkAcceptable · src/ui/waiting-places-ui.ts (who, candBadge, handNote, odznak zdroje) · strings.ts waiting.who, candBadge, handNote, places.research.pvHand -->

<a id="R4.5.1"></a>
### R4.5.1 Rücknahme eines Schritts

Jeder Schritt bei den Orten lässt sich zurücknehmen: eine Antwort, ein entfernter Name, ein Aufräumen der
Warteschlange und auch eine einmalige Korrektur der Einträge von Orten. Die Rücknahme ist Sache des Menschen.

- **Grenzen:** die letzten 20 Schritte, jeder einzeln nach seiner Kennung. Ein Schritt lässt sich nicht zurücknehmen,
  wenn sich der Ort seitdem geändert hat.
- **Bedienung:** App: **Rückgängig** · Terminal: `strom place undo <Schritt>`
- **Gilt seit:** Forschung 1.25.2 (in der Forschung 1.25.0 nur der letzte Schritt)

<!-- zdroj: research:src/core/placeid.ts UNDO_KEPT=20 (:102), undoPlaces · research:src/commands/placeid.ts:399 undo (person only) · CHANGELOG.cs.md 1.25.0 / 1.25.2 -->

<a id="R4.6"></a>
## R4.6 Orte aus anderen Forschungen auf diesem Computer

Die Forschung übernimmt weder Koordinaten noch Angaben aus anderen Stammbäumen. Sie übernimmt nur die Zuordnung eines
Ortes zu einer Region der Geschichte und zeigt dem Agenten die Einträge anderer Forschungen als Vorschlag.

- **Grenzen:** die Forschung 1.24.0 übernimmt die Zuordnung zu einer Region der Geschichte nur, wenn alle Forschungen
  sie gleich haben. Derselbe Ort ist einer, der innerhalb von 2 km liegt, dieselbe Pfarrei oder denselben Bezirk oder
  Kreis hat; weiter als 5 km ist es ein anderer Ort. Aus der Familie wird nichts übertragen. Die Forschung 1.25.0
  zeigt bei der Bestimmung Pfarrei, Bezirk und Koordinaten des Ortes aus einer anderen Forschung. Der Agent verwendet
  sie nur dort, wo Pfarrei oder Bezirk übereinstimmen.
- **Bedienung:** Terminal: `strom history adopt --dry-run` (nur mit eingeschalteter Geschichte)
- **Gilt seit:** Forschung 1.24.0 (Regionen), Forschung 1.25.0 (Vorschlag bei der Bestimmung)

<!-- zdroj: research:src/core/placeadopt.ts SAME_KM=2, OTHER_KM=5 · research:src/brief/places.ts othersRecords · research:src/core/placeid.ts PLACE_BY (adopted never written) · CHANGELOG.cs.md 1.24.0 (l.114), 1.25.0 (l.77) -->

<a id="R4.7"></a>
## R4.7 Geschichte der Orte

Die Geschichte der Orte sind belegte Ereignisse an den Orten, an denen die Familie lebte. Sie wird nur gesucht, wenn
der Mensch sie einschaltet. Die Forschung ordnet dazu die Orte Regionen der Geschichte zu.

- **Grenzen:** eine Aufgabe der Geschichte kommt nur gelegentlich an die Reihe: etwa jede 5. Sitzung (Standard),
  selten etwa jede 10., oder nur, wenn keine andere Arbeit übrig ist (Schlüssel 3 in
  [R2.2](R2-lines-and-queue.md#R2.2)).
  Die Zuordnung von Orten zu Regionen und ein Ort, um den der Mensch gebeten hat, gehen der
  Forschung voran. Die Ortsgeschichte umfasst den Ort und die Umgebung bis etwa 10 km. Eine Aufgabe der Geschichte
  nimmt der Agent nur bei `strom run` oder `strom task next --history`, im Gespräch nicht von sich aus. Ein Ort, der
  sich nicht zuordnen lässt, wird als nicht gefunden markiert.
- **Bedienung:** App: **Geschichte der Orte**, **Ortsgeschichte suchen…**, **Region zuordnen**, Zustände
  **Ortsgeschichte: wartet**, **Ortsgeschichte: wird gesucht**, **Die Forschung konnte den Ort nicht bestimmen** ·
  Terminal: **Einstellungen → Der Agent allein → Geschichte**; `strom config set experiments.history on`,
  `strom history place <L…>`, `strom history map "<Ort>" --region <id>[:<von>-<bis>]` (einmal für jede Region,
  zu der der Ort gehörte) oder `--unlocated --why "…"`, `strom history list --event <id>` (ein Ereignis der
  Geschichte)
- **Gilt seit:** Forschung 1.22.0; `history list --event` 1.33.0
- **Ab Forschung 1.42.0:** Geschichte lässt sich als Aufgaben der Warteschlange planen ([R4.7.1](#R4.7.1),
  [R4.7.2](#R4.7.2)), die Forschung kann nur Geplantes suchen ([R4.7.3](#R4.7.3)), und mehrere Ereignisse lassen sich
  auf einmal löschen, wiederherstellen oder ausblenden ([R4.7.4](#R4.7.4)). Dasselbe aus der App: das Fenster
  **Geschichte der Orte** ([S4.8](S4-research-from-the-app.md#S4.8)).

<!-- zdroj: research:src/core/pastevents.ts PACE_EVERY (:2621), experiments.historyPace · research:src/core/placehistory.ts · research:src/commands/history.ts place, map --unlocated, adopt · research:assets/lang/cs.json ui.alone.title, ui.alone.history · app:src/strings.ts history.* (v3.21.2 :13121–13235) · CHANGELOG.cs.md 1.22.0 (l.229) · 1.33.0: research:926375ea history list --event · c50f80f5 history map bez --region (nápověda celého řádku) · strom help history map, history list -->

<a id="R4.7.1"></a>
### R4.7.1 Geschichtsaufgaben in der Warteschlange

Geschichte wird in Aufgaben der Warteschlange der Forschung gesucht. Jede Aufgabe gehört zu einer Region oder einem
Ort; die App zeigt bei Region und Ort ihre Aufgabe mit Nummer (T…) und Zustand.

| Aufgabe | Was sie sucht | Wann sie von selbst entsteht |
|---|---|---|
| Suche der Region | die Geschichte der Region in den Jahren, in denen jemand aus dem Stammbaum in ihr lebte | bei eingeschalteter Geschichte der Regionen, wenn die Region noch nicht gesucht ist |
| Ergänzung der Jahre | Jahre der Region, die die Suche noch nicht durchgegangen ist (der Stammbaum ist in weitere Jahre gewachsen) | bei einer erledigten Region, wenn Jahre hinzukommen |
| Ergänzung der Arten | Arten von Ereignissen, die zur Suche hinzugekommen sind ([A6.3.2](A6-views.md#A6.3.2)) | nach dem Hinzufügen einer Art |
| Ortsgeschichte und Umgebung | der Ort und die Umgebung bis etwa 10 km | nur mit **Ortsgeschichte von selbst** ([R4.7.3](#R4.7.3)) |
| Zuordnung der Orte | die Orte der Angaben zu Regionen | immer, wenn es Orte ohne Region gibt |

- **Grenzen:**
  - eine Aufgabe zur Geschichte kommt nach der Häufigkeit der Geschichte an die Reihe (Schlüssel 3 in
    [R2.2](R2-lines-and-queue.md#R2.2)): etwa jede 5. Sitzung, selten jede 10., oder nur, wenn keine andere Arbeit
    übrig ist; eine Aufgabe **als Erstes** geht vor ([R4.7.2](#R4.7.2));
  - eine Aufgabe, die ein Mensch abgebrochen hat, legt die Forschung nicht von selbst wieder an; die Region oder der
    Ort wartet dann, bis ein Mensch sie plant, in die Warteschlange zurückholt oder um eine neue Suche bittet. Eine vom
    Agenten abgebrochene Aufgabe hat dieses Gewicht nicht;
  - **Ortsgeschichte von selbst** legt keine Aufgabe für einen Ort an, dessen letzte Aufgabe abgebrochen wurde (von
    wem auch immer), bis ein Mensch erneut um den Ort bittet.
- **Bedienung:** App: Zeile der Region und des Ortes im Fenster **Geschichte der Orte**
  ([S4.8.3](S4-research-from-the-app.md#S4.8.3)), **Warteschlange** mit der Art **Zeitgeschehen**
  ([S4.2.4](S4-research-from-the-app.md#S4.2.4)) · Terminal: `strom task list --kind history`, `strom history status`
- **Gilt seit:** Forschung 1.42.0 (eine abgebrochene Aufgabe wird nicht von selbst angelegt; Aufgaben bei Region und
  Ort in der App); Aufgaben zur Geschichte Forschung 1.22.0

<!-- zdroj: research:65cf0c95 src/core/pastevents.ts raiseHistoryTasks (:3236 droppedBy person ≥ redo → nic), src/core/model.ts:998 Task.droppedBy, src/commands/tasks.ts:2071 (drop člověkem → droppedBy person), src/core/placehistory.ts raisePlaceTasks (:736 jen historyPlacesAuto a ne planned; dropped kýmkoli ≥ redo → nic), src/core/live.ts:3142 droppedOf · app:strings.ts history.taskWhat (hledání regionu, doplnění let, doplnění druhů, dějiny místa a okolí), queueBackMapping · CHANGELOG.cs.md výzkum 1.42.0 „Dějiny podle plánu člověka“ -->

<a id="R4.7.2"></a>
### R4.7.2 Planen, als Erstes, zurückstellen, abbrechen

Die Suche nach der Geschichte einer Region oder eines Ortes lässt sich als Aufgabe planen. Die Aufgabe lässt sich dann
wie andere Aufgaben der Warteschlange als Erstes stellen, zurückstellen oder abbrechen.

- **Planen** reiht die Aufgabe an der üblichen Stelle der Warteschlange ein. Die Aufgabe entsteht auch dort, wo ein
  Mensch sie früher abgebrochen hat, und auch dann, wenn die Forschung nur Geplantes sucht. Eine lebende Aufgabe
  (wartet, läuft, zurückgestellt) bleibt, eine neue kommt nicht hinzu.
- **Als Erstes** stellt die Aufgabe an den Anfang der ganzen Warteschlange, gleich hinter die Aufgabe, die gerade läuft
  (mehrere Aufgaben als Erstes: die neueste zuerst); die nächste Sitzung nimmt sie. **Zurück an die übliche Stelle**
  bringt sie zurück.
- **Zurückstellen:** bis zu einem Datum oder ohne Datum, mit Grund oder ohne. **Zurück in die Warteschlange** holt sie
  zurück.
- **Aufgabe abbrechen** bricht nur diese Aufgabe ab: die Region oder der Ort bleibt und lässt sich jederzeit wieder
  planen. **Nicht suchen** ist eine andere Wahl: die Region wird für den Stammbaum gar nicht gesucht, auch keine
  Ergänzung der Jahre und Arten; Gefundenes bleibt.
- **Grenzen:**
  - eine erledigte Region oder ein erledigter Ort wird nur auf ausdrückliches Wort erneut gesucht (`--redo`);
    Gefundenes bleibt. Ohne es lehnt die Forschung ab (App: „Die Suche ist bereits erledigt.“);
  - ein Ort ohne Region lässt sich nicht planen: zuerst eine Region zuordnen (`strom history assign`). Die
    Ortsgeschichte aus der Karte des Ortes in der App ([R4.7](#R4.7)) braucht keine Region;
  - eine Aufgabe, die schon läuft, ändern Reihenfolge, Zurückstellen und Abbrechen nicht;
  - Planen ist das Wort eines Menschen: der Agent gibt es nicht.
- **Bedienung:** App: ⋯ der Region und des Ortes im Fenster **Geschichte der Orte**
  ([S4.8.4](S4-research-from-the-app.md#S4.8.4)) · Terminal: `strom history plan --region <id>` (`--gaps`: nur nicht
  durchsuchte Jahre), `strom history plan --place <L…>`, `--first` (als Erstes), `--redo` (Erledigtes erneut);
  `strom history first <region>`; `strom task order <T…> --default` (zurück an die übliche Stelle),
  `strom task park <T…>`, `strom task drop <T…>`, `strom task wake <T…>`
- **Gilt seit:** Forschung 1.42.0; `strom history first` Forschung 1.22.0 (ab 1.42.0 als Erstes in der ganzen
  Warteschlange)

<!-- zdroj: research:65cf0c95 src/commands/history.ts plan (planRegion, planPlace; --region, --place, --gaps, --first, --redo), 73939b73 src/core/queue.ts (own next i pro úkoly dějin, víc next nejnovější první), askFirst, askPlace firstInQueue, planPlace bez regionu → history.region (nápověda strom history assign), skrytá --without-region jen pro POST /history/place · src/core/live.ts:7469 (úkol i po zrušení, i v planned) · strom help history plan, history first · app:strings.ts history.errTaskDone „Hledání je už hotové.“, taskRunning, taskCancelHint, skipHint · dirigent:spec/171 O4, O-E, prace/1206-vyzkum-171-n1n3 N1, N3 -->

<a id="R4.7.3"></a>
### R4.7.3 Was die Forschung selbst sucht: Automatisch oder Nur Geplantes

Die Einstellung `experiments.historyMode` bestimmt, ob die Forschung Geschichte selbst sucht oder nur das, was ein
Mensch plant.

| Wahl | Was die Forschung sucht |
|---|---|
| **Automatisch** (`auto`, Standard) | Regionen, ihre nicht durchsuchten Jahre und Arten, mit **Ortsgeschichte von selbst** auch Orte, nach der Häufigkeit der Geschichte |
| **Nur Geplantes** (`planned`) | nur geplante Aufgaben ([R4.7.2](#R4.7.2)); Orte ordnet sie weiterhin selbst Regionen zu |

- **Ortsgeschichte von selbst** (`experiments.historyPlaces`): die Forschung wählt selbst die Orte mit den meisten
  Personen des Stammbaums (nur Orte mit Position, höchstens 3 zugleich in Arbeit) und sucht ihre Geschichte und
  Umgebung. Gilt nur bei der Wahl **Automatisch**.
- **Grenzen:**
  - das Umschalten auf **Nur Geplantes** bricht Aufgaben, die schon in der Warteschlange sind, nicht ab; abbrechen
    lassen sie sich in der **Warteschlange**;
  - geplante Aufgaben nehmen ihren Platz in der Warteschlange nach der Häufigkeit der Geschichte ein, außer einer
    Aufgabe als Erstes;
  - auf **Nur Geplantes** darf jeder umschalten (auch der Agent); zurück auf **Automatisch** und **Ortsgeschichte von
    selbst** einschalten nur ein Mensch (die Suche verbraucht Sitzungen);
  - die Einstellung gilt für alle Forschungen auf diesem Computer, mit `--for-tree` nur für einen Stammbaum; der Wert
    des Stammbaums gewinnt.
- **Bedienung:** App: **Suche ▾** im Fenster **Geschichte der Orte** ([S4.8.5](S4-research-from-the-app.md#S4.8.5)) ·
  Terminal: **Einstellungen → Der Agent allein → Geschichte → Was gesucht wird**;
  `strom config set experiments.historyMode planned`, `strom config set experiments.historyPlaces on`
- **Gilt seit:** Forschung 1.42.0; `experiments.historyPlaces` Forschung 1.22.0

<!-- zdroj: research:65cf0c95, 84e429e7 src/core/config.ts:278, :434–436 experiments.historyMode (auto | planned; planned je kohokoli, auto zpět jen člověka; --for-tree, hodnota stromu vyhrává), historyMode() :1096 · src/core/placehistory.ts:736 raisePlaceTasks (AUTO_OPEN, coords, řazení podle počtu osob) · src/core/live.ts:7563–7580 POST /experiments {historyMode} · research:assets/lang/cs.json ui.history.menu.mode „Co se hledá“, ui.history.mode.auto/planned, ui.consent.history.mode · app:strings.ts history.modeAutoNote, modePlannedNote, placesSelfNote (app:104ddd51: „s polohou na mapě … nejvýš 3 rozpracovaná najednou … Místo se zrušeným úkolem sám znovu nevybere.“), planOnlyQueued, pacePlanned · prace/1206-vyzkum-171-most „Jak vyzkoušet“ 3 (menu Dějiny [4] Co se hledá) -->

<a id="R4.7.4"></a>
### R4.7.4 Viele Ereignisse auf einmal löschen, wiederherstellen und ausblenden

Ein Ereignis der Geschichte lässt sich einzeln und in ganzen Gruppen löschen, wiederherstellen, ausblenden und wieder
anzeigen.

| Befehl | Was er trifft |
|---|---|
| `strom history delete <Ereignis> …` | die gewählten Ereignisse (höchstens 500, auch aus der Datei `--events-from`) |
| `strom history delete --region <id>` | alle Ereignisse des Katalogs der Region |
| `strom history delete --place <L…>` | die Ortsgeschichte und Umgebung und die lokalen Ereignisse aus den Quellen beim Ort; ein Ereignis der Region nie |
| `strom history restore <Ereignis> …`, `--all` | die gewählten oder alle Ereignisse, die ein Mensch gelöscht hat |
| `strom history hide` / `show <Ereignisse> --tree` oder `--place <Ort>` | mehrere Ereignisse im ganzen Stammbaum oder beim Ort (höchstens 500) |
| `strom history hide` / `show --region <id>` | alles aus der Region |

- **Grenzen:**
  - ein Ereignis einer Region oder eines Ortes wird aus dessen Katalog gelöscht, den jede Forschung auf diesem
    Computer teilt: es verschwindet aus allen Stammbäumen. Ein lokales Ereignis aus den Quellen (L…) verschwindet nur
    aus diesem Stammbaum;
  - ein gelöschtes Ereignis schreibt die Forschung nicht wieder, bis ein Mensch es wiederherstellt; dieselbe Art und
    dieselben Jahre nur von einer Seite unter einer anderen Adresse. Ein so geleerter Katalog wird nicht erneut
    gesucht (neue Suche: `strom history plan --redo`);
  - das Löschen einer ganzen Region oder eines ganzen Ortes fragt im Terminal eines Menschen mit der Zahl der
    Ereignisse; ohne Terminal (Skript) nur mit `--yes`, sonst wird nichts gelöscht. Der Agent darf nicht löschen,
    auch nicht mit `--yes`;
  - `restore --all` stellt ohne Frage wieder her; Ausblenden fragt nicht (lässt sich zurücknehmen);
  - ein Ereignis, das die Forschung zurückgenommen hat (`strom history retract`), ist nicht von einem Menschen
    gelöscht: die Wiederherstellung lässt es, wie es ist;
  - ein unbekanntes Ereignis in der Liste wird gemeldet, die übrigen werden ausgeführt.
- **Bedienung:** App: **Auswählen** im Detail der Region und des Ortes, **Alles der Region löschen…**, **Alles am Ort
  löschen…**, Reiter **Ausgeblendet** und **Gelöscht** ([S4.8.2](S4-research-from-the-app.md#S4.8.2)) · Terminal:
  Befehle in der Tabelle
- **Gilt seit:** Forschung 1.42.0; Löschen und Wiederherstellen einzelner Ereignisse Forschung 1.22.0

<!-- zdroj: research:65cf0c95 src/commands/history.ts delete, restore, hide, show (--region, --place, --events-from, nejvýš 500, refuseDeleted), 8d378474 (bez TTY jen --yes, rc 3; agent rc 4; most posílá --yes sám; restore --all bez otázky; hide/show bez otázky) · strom help history delete, restore, hide, show · CHANGELOG.cs.md výzkum 1.42.0 „Víc událostí najednou“, 1.22.0 (smazaná událost se znovu nezapíše) -->
