<a id="S7"></a>
# S7 Zuverlässigkeit von Angaben und Prüfung an den Originalen

Bei jeder Angabe zeigt die App, wie zuverlässig sie ist, und das Kärtchen im Baum hat eine Marke für die ganze Person.
Die Forschung kann eine Angabe am Original des Eintrags prüfen: im Hintergrund, bei einer Angabe, bei einer Person oder
in einem großen Teil des Stammbaums. Gewissheit entsteht aber erst dadurch, dass **ein Mensch** die Angabe selbst mit
dem Scan des Eintrags vergleicht und sie bestätigt (**Anhand des Scans bestätigen**, [S7.8](#S7.8)). Die Prüfung durch
einen Agenten gibt höchstens **Belegt**; die Bestätigung durch einen Menschen ist stärker, und der Agent ändert sie nie.
Beschrieben werden die Strom-App 3.26.0 und die Forschung 1.30.0; Änderungen aus einer neueren Version tragen deren
Nummer. Was nur mit der Brücke der Forschung geht und was auch ohne sie, fasst [S7.9](#S7.9) zusammen. Den Namen
einer Person als Angabe beschreibt [S7.10](#S7.10). Die Marken auf der Personenseite, im Buch, auf den Familienseiten,
im gespeicherten HTML und im Geschenk beschreibt [S7.11](#S7.11).

<!-- zdroj: dirigent:spec/065-spolehlivost-a-znovu-overeni/spec.md · app:7b0471f8 CHANGELOG.cs.md 3.26.0 (Ověřit údaje, Jedna značka na kartičce) · research:6c6e7c3b CHANGELOG.cs.md 1.30.0 (ověření podle originálů) -->

<a id="S7.1"></a>
## S7.1 Die Marke an einer Angabe in der Personenkarte

In der Personenkarte hat jede Angabe eine Marke: wer sie bestätigt oder belegt hat, wie sicher die Forschung ist, oder
dass sie aus dem Stammbaum eines anderen Programms kam und niemand sie geprüft hat. Die Stufen unterscheiden sich durch
Häkchen, Punkte und Rahmen, nie nur durch die Farbe.

| Marke | Bedeutung (Beschriftung beim Darüberfahren) |
|---|---|
| **Bestätigt** (✓) | **Von einem Menschen bestätigt**: die Angabe hat ein Mensch anhand des Scans bestätigt, eingetragen oder zurückgesetzt, oder er hat einen Vorschlag der Forschung angenommen |
| **Belegt** (●●) | **Von KI belegt: zwei Leser des Eintrags übereinstimmend** |
| **Belegt** (●○) | **Von KI belegt: ein Leser des Eintrags** |
| Wahrscheinlich, Möglich, Hinweis | Grad der Sicherheit der Forschung ([R3.1](R3-verification-and-citation.md#R3.1)) |
| **Aus dem Stammbaum** (○○) | übernommen aus dem Stammbaum eines anderen Programms oder aus einem Stammbaum aus der App Strom, den die Forschung übernommen hat; ungeprüft ([S6.2](S6-tree-from-another-program.md#S6.2)) |

- **Popup der Marke** (nach einem Klick): die Quellen der Angabe; bei zwei Lesern **zwei Leser übereinstimmend**; bei
  einer Angabe, die nach der Prüfung wahrscheinlich oder möglich geblieben ist, die Zeile „Bleibt {stufe} · von der
  Recherche geprüft am {datum}“ und der Grund, warum sie sich nicht belegen ließ; bei einer bestätigten „✓ Am {datum}
  anhand des Scans bestätigt“; bei einer Angabe aus dem Stammbaum, die der Stammbaum zitiert, **im
  Stammbaum zitiert, in Strom nicht geprüft**. Im Popup sind auch die Aktionen **Prüfen** ([S7.3](#S7.3)), **Anhand des
  Scans bestätigen** und **Zurücknehmen** ([S7.8](#S7.8)), wo sie gelten.
  Ab App 3.27.0 hat jede Quelle in der Sprechblase die Zuverlässigkeit der Zitation bei dieser Angabe (**Original**,
  **Abschrift / Index**, **Unsicher**), nicht die Standard-Zuverlässigkeit der Quelle
  ([A2.6.1](A2-loading-a-family-tree.md#A2.6.1)).
- **Prüft der Code:**
  - zwei Punkte bekommt nur eine Angabe, bei der sich bei der Prüfung durch die Forschung zwei Leser des Eintrags
    einig waren ([R8.8.1](R8-reading-scans.md#R8.8.1)); eine anders belegte hat einen;
  - ✓ gibt nur ein Mensch: durch die Bestätigung anhand des Scans, oder indem er den Wert selbst geschrieben,
    geändert oder zurückgesetzt oder einen Vorschlag der Forschung angenommen hat. Eine Angabe, die die Forschung aus
    einem Stammbaum aus der App Strom übernommen hat und die seitdem niemand geändert hat, hat die Marke ihrer
    Sicherheitsstufe, ohne Stufe **Aus dem Stammbaum** (○○); ✓ nie ([S6.3](S6-tree-from-another-program.md#S6.3));
  - die Marken eines Forschungsbaums sind mit der Brücke und ohne sie gleich, auch gleich nach dem Laden der Seite:
    die App nimmt sie aus dem gespeicherten Stammbaum, nicht aus der laufenden Brücke;
  - die Bestätigung durch einen Menschen gilt nur, solange die Angabe den bestätigten Wert hat ([S7.8](#S7.8)).
- **Grenzen:** die Marke **Ohne Quelle** zeigt die App bei einer Angabe noch nicht: eine Angabe ohne Quelle hat keine
  Marke. Eine Person ohne Quelle zeigt die Marke auf dem Kärtchen ([S7.2](#S7.2)).
- **Bedienung:** Personenkarte → Marke bei der Angabe; Hilfe **Was die Marken bedeuten**. **Einstellungen →
  Personenkarte → Verlässlichkeit bei Angaben in der Personenkarte** (standardmäßig ein).
- **Gilt seit:** App 3.26.0, Forschung 1.30.0
- **Ab App 3.37.0:** ein Stammbaum, der die Herkunft seiner Angaben nicht kennt (ein Stammbaum ohne Forschung, die
  die Herkunft überträgt, und ohne geladene Datei eines anderen Programms) und mindestens eine Quelle hat, zeigt bei
  einer Angabe ohne Stufe eine Marke: **Mit Quellen belegt** (●●, „Durch Quellen belegt: die Angabe zitiert eine
  Quelle“), wenn die Angabe eine Quelle des Stammbaums zitiert, sonst **Ohne Quelle**. Ein Stammbaum, der die
  Herkunft kennt, lässt eine Angabe ohne Stufe ohne Marke. Dieselben Marken haben die Personenseite und die Ausgaben
  ([S7.11](#S7.11)); eine geschützte lebende Person keine ([S7.11.2](#S7.11.2)).

<!-- zdroj 3.37.0: app:5c3df607 src/reliability.ts outputFactMark (krok, jinak cited/none jen při treeHasSources a !treeKnowsOrigin), factIsCited, treeKnowsOrigin (originFeature nebo imports) · src/ui/fact-status.ts reliabilityLabel (cited = card.evTitle.full), glyphsHtml (cited dvě tečky) · strings.ts reliability.titleCited, none · dirigent:spec/167 §1 -->
<!-- zdroj: app:7b0471f8 src/reliability.ts (RELIABILITY_ORDER, reliabilityStep: readers ≥ 2 → dvě tečky; noSource se z aplikace nekrmí, verifyLocalEvidence dává jen confirmedByHuman) · src/verify.ts factVerifyReaders (_STROM_CHECKED proven, readers) · src/ui/fact-status.ts titleProven2/titleProven1 · src/ui/status-tip.ts readersAgree · 3.27.0: app:dde0151a src/ui/status-tip.ts factSourcesModel, sourceSub(quality citace) · src/settings.ts display.reliabilityCard (ON) · index.html settings-group-card · strings.ts reliability.*, verify.reasonHead, verify.confirmedAt · app:669c08f0 src/reliability.ts userTreeOrigin (_STROM_ORIGIN tree → import, nikdy human), treeOriginWords, reliabilityOptionsOf (původ z dat stromu, ne z mostu) · research:94d75934 src/core/model.ts ValueOrigin.tree, src/core/import.ts (soubor aplikace Strom → user + tree) -->

<a id="S7.2"></a>
## S7.2 Eine Marke auf der Karte im Baum

Das Kärtchen einer Person im Baum hat unten rechts eine Marke: wie gut die Person belegt ist und wer hinter ihren
Angaben steht. Sie nimmt die schwächste der drei Angaben des Kärtchens: Name, Geburt und Tod.

| Marke | Wann |
|---|---|
| ✓ | ein Mensch hat die Angabe bestätigt |
| ●● | belegt, unabhängig von der Zahl der Leser |
| ●○ | wahrscheinlich oder möglich mit einer Zitation des Originals oder einer Abschrift mit Primärinformation (Qualität 2 oder 3) |
| ○ | nur eine Spur: ein Hinweis, oder wahrscheinlich oder möglich ohne eine solche Zitation |
| ○○ (gestrichelt) | aus einem Stammbaum (eines anderen Programms oder aus der App Strom, von der Forschung übernommen), ungeprüft |
| gepunkteter Rahmen | ohne Quelle |

- **Prüft der Code:**
  - es zählen nur Angaben, die eine Stufe haben; hat weder der Name noch die Geburt noch der Tod eine, entscheiden die
    übrigen Angaben der Person und ihrer Familien (Wohnort, Beruf, Heirat): eine bestätigte oder belegte Angabe oder
    eine Zitation der Qualität 2 oder 3 genügt, und die Marke ist ●○ (die Person ist aus einem Eintrag bekannt, etwa
    als Vater in der Taufe eines Kindes);
  - ab App 3.27.0 ist die Qualität einer Zitation ihre eigene Zuverlässigkeit, sonst die Standard-Zuverlässigkeit der
    Quelle ([A2.6.1](A2-loading-a-family-tree.md#A2.6.1)): dieselbe Quelle kann beim Beruf eine Zitation der Qualität
    3 und bei der Geburt der Qualität 2 sein. Ein Änderungsdatensatz der Forschung, der bei der Angabe nicht zitiert
    ist, zählt nach seiner Quelle;
  - ein Forschungsbaum, dessen gespeicherte Daten die Herkunft der Angaben von der Forschung tragen, hat die Marke
    nach Stufen gleich nach dem Laden der Seite, mit der Brücke und ohne sie gleich; das gilt auch für früher
    gespeicherte Stammbäume;
  - ein Stammbaum, der die Herkunft der Angaben nicht kennt (ohne Forschung und ohne Import aus einem anderen
    Programm), zeigt die Marke nach den Zitationen der Person: ●● belegt, ●○ teilweise belegt, gepunkteter Rahmen ohne
    Quelle. Ein Stammbaum ohne Quellen und ohne Herkunft hat keine Marke;
  - eine Platzhalterperson („?“) hat keine Marke.
- **Popup der Marke:** „Schwächste Angabe des Kärtchens: …“ und in Worten, was die Marke bedeutet.
  - **Ab App 3.31.0:** bei der Marke **Aus dem Stammbaum** steht die Überschrift „Im Stammbaum zitiert, in Strom
    nicht geprüft“ nur über Quellen, die nur bei Angaben aus dem Stammbaum zitiert sind (etwa beim Namen). Eine
    Quelle, die bei einer belegten Geburt oder einem belegten Tod zitiert ist (eine Matrik, auch wenn sie zugleich der
    Name zitiert), steht unter der eigenen Überschrift **Quellen (N)**. Früher stand jede Quelle des Kärtchens unter
    der Überschrift aus dem Stammbaum. Hält der Name die Marke, führt das Popup mit dem Link **Name in der
    Personenkarte ›** zur Marke des Namens in der Personenkarte ([S7.10](#S7.10)).
- **Bedienung:** **Einstellungen → Personenkarte → Auf der Karte zeigen → Belege und Verlässlichkeit** (standardmäßig
  ein).
- **Gilt seit:** App 3.26.0
- **Ab App 3.28.0:** beim Verkleinern des Stammbaums unter 0,55 ist die Marke größer (etwa 10 px auf dem
  Bildschirm), unter 0,3 wird sie nicht gezeichnet. Eine Zeile des Kärtchens (Name, Daten) endet vor der vergrößerten
  Marke mit „…“ nur dort, wohin die Marke beim jeweiligen Zoom reicht; Zeilen darüber bleiben ganz, und unter 0,3 sind
  alle ganz. Namen werden wie bei 100 % angeordnet, sodass sie nach dem Vergrößern nicht verkürzt bleiben.

<!-- zdroj: app:7b0471f8 src/reliability.ts CARD_STATUS_FACTS, CardStatusClass, cardStatusClassOfFact, otherFactsClass, card status bez původu (full/partial/none) · src/ui/card-signals-ui.ts (signál status, CARD_SIGNAL_DEFAULTS vše zapnuto) · 3.27.0: app:dde0151a src/reliability.ts citesSourceRead (FactCitationRef, citationQuality; holé id = záznam změny výzkumu podle pramene), cardFactCitations, withChangeRecord · strings.ts cardDensity.cardShow, cardStatus, cardStatusSub, cardShowHint, reliability.cardFacts, cardMark.* · CHANGELOG.cs.md 3.26.0 (Jedna značka na kartičce) · app:669c08f0 src/reliability.ts reliabilityOptionsOf, treeOriginWords (strom výzkumu s původem v datech: stejně s mostem i bez) · 3.28.0: app c0bc007f src/zoom.ts ZOOM_FAR 0.55, ZOOM_TINY 0.3 · index.html #tree-canvas.zoom-far .card-status-mark (scale 0.85 / zoom), .zoom-tiny skrytá, --mark-gap, --far-step (okraj jen u řádků, kam značka dosáhne), text-overflow ellipsis · src/renderer.ts fitCardNames (jako při 100 %), markGapRows · dirigent:prace/1113-app-drobnosti-1112 §5 -->

<a id="S7.3"></a>
## S7.3 Prüfen an einer Angabe

Bei Geburt, Taufe, Heirat, Tod und Begräbnis, die weder belegt noch bestätigt sind, bietet das Popup der Marke
**Prüfen** an. Die Forschung prüft die Angabe dann am Original des Eintrags: im Hintergrund, außerhalb der Arbeit an
den Linien.

- **Vorschau vor dem Start** (**{angabe} prüfen**):
  - **Was** geprüft wird;
  - **Wie**: „KI liest den Eintrag {eintrag}“ (der Eintrag ist bekannt, günstig · ein bekannter Eintrag), oder „KI
    sucht den Eintrag nach dem Zitat im Stammbaum ({zitat}) und liest ihn“, oder auch „KI sucht den Eintrag in den
    Matriken und liest ihn“ (teurer · der Eintrag wird erst gesucht);
  - **Schätzung**: etwa wie viele Sitzungen des Agenten es braucht;
  - „Läuft im Hintergrund der Recherche. Das Ergebnis erscheint bei der Angabe.“ Bei der Suche zusätzlich „Wird der
    Eintrag nicht gefunden, bleibt die Angabe aus dem Stammbaum, und der Hinweis sagt warum.“
- **Nach dem Start** (**Prüfung starten**) hat die Angabe eine Marke mit einer Uhr „Wartet auf Prüfung · in der
  Warteschlange der Recherche, {position}. an der Reihe“, und **Prüfen** wird bei ihr nicht erneut angeboten.
- **Vorrangig prüfen:** eine Angabe, die die Forschung von selbst zur Prüfung eingereiht hat ([S7.6](#S7.6)) und die
  nicht als nächste an der Reihe ist, hat im Popup **Vorrangig prüfen**. Es folgt dieselbe Vorschau mit der Schätzung
  wie bei **Prüfen**; nach **Prüfung starten** stellt die Forschung die Aufgabe mit dieser Angabe an den Anfang der
  Warteschlange, und das Popup zeigt die Position, die die Forschung antwortet („1. an der Reihe“).
  - **Ab Forschung 1.31.0:** eine Aufgabe, die der Mensch so vorgezogen hat, gilt in der Datei für die App, im Stand
    der Brücke (`/status`) und in den Zahlen von `strom verify status` als vom Menschen erbeten (`asked`), bis eine
    Sitzung an ihr endet. Die App bietet **Vorrangig prüfen** bei der Angabe nach dem Neuladen dann nicht erneut an;
    vorher bot sie es erneut an. Das gilt auch für die ganze Person ([S7.4](#S7.4)).
- **Prüft der Code:**
  - eine von einem Menschen erbetene Prüfung steht in der Warteschlange der Forschung an erster Stelle
    ([R2](R2-lines-and-queue.md));
  - **Prüfen** wird nur bei einem an die Forschung gebundenen Stammbaum angeboten, wenn die Brücke läuft und die
    Forschung das Prüfen beherrscht ([S7.9](#S7.9));
  - Name, Geschlecht, Scheidung und die übrigen Ereignisse werden nicht geprüft. **Ab App 3.31.0 mit Forschung
    1.36.0** wird auch der Name geprüft ([S7.10](#S7.10));
  - **Vorrangig prüfen** wird nicht angeboten bei einer Angabe, deren Prüfung ein Mensch schon erbeten hat (sie steht
    in der Warteschlange vorn), bei einer Angabe, die auf Scans oder auf die Erlaubnis eines Archivs wartet, bei der
    nächsten an der Reihe und wenn die Forschung die Position der Angabe nicht nennt. Eine Aufgabe, an der der Agent
    gerade arbeitet, stellt die Forschung nicht um.
- **Grenzen:** ein Stammbaum ohne Forschung hat im Popup statt der Aktion die Zeile „Mit der Ahnenforschung prüft ein
  KI-Agent die Angabe selbst in den Matriken.“ Antwortet die Forschung nicht: „Prüfung konnte nicht starten; die
  Recherche antwortet nicht.“; gibt es nichts zu prüfen: „Die Recherche hat hier gerade nichts zu prüfen.“ Lehnt die
  Forschung die Prüfung ab, sagt das Popup warum, zum Beispiel dass die Forschung ein Archiv ist, dass sie die Angabe
  nicht mehr hat oder dass sie gerade beschäftigt ist.
- **Bedienung:** App: Personenkarte → Marke der Angabe → **Prüfen** (oder **Vorrangig prüfen**) → **Prüfung
  starten**. Terminal: `strom verify facts P…|F…|E… [--fact …] [--dry-run]`.
- **Gilt seit:** Forschung 1.30.0, App 3.26.0
- **Ab App 3.31.0:** die Vorschau sagt statt „Läuft im Hintergrund der Recherche. Das Ergebnis erscheint bei der
  Angabe.“ nun „Wird geprüft, wenn die Recherche arbeitet. Das Ergebnis erscheint bei der Angabe.“ Die Prüfung wartet
  nicht im Hintergrund, eine Sitzung der Forschung nimmt sie.

<!-- zdroj: app:f19d34cb strings.ts verify.previewNote (065 K7.3) · app:7cf409bd src/verify-offer.ts verifyOffer (prioritize: pending wait, position > 1, step, researchVerifies) · src/verify-ui-model.ts factOffer (čekání spuštěné tady: position null) · src/ui/verify-ui.ts (tlačítko prioritize → verifyOpenPreview; verifyStart: pozice z odpovědi) · strings.ts verify.prioritize, verify.pending · research:a4a2f6c0 src/core/verify.ts verifyAsk (držený úkol → queueAt next; doing nebo už next beze změny), verifyWait (wait / asked / images / permission, position) · app:7b0471f8 src/verify-offer.ts verifyOffer (Verify jen u nedoložených, s feature verify, ne archiv, ne čekající; cost low/high) · src/verify-ui-model.ts verifyFactKind (BIRT, BAPM, MARR, DEAT, BURI) · strings.ts verify.btn, previewHead, what, how, estimate1, howRead, howSearch, costLow, costHigh, sessions, previewNote, previewNoteSearch, start, pending, failed, nothing, noResearch · app:669c08f0 strings.ts verify.busy, locked, whyArchive, whyRetracted, whyGone, whyMerged, whyOld, whyRefused (odmítnutí podle kódu) · research:6c6e7c3b strom help verify facts (první ve frontě; bez přečteného originálu se záznam hledá) · research:4ac323ef src/core/verify.ts askedFor (úkol přeřazený člověkem, queueAt next, do konce sezení na něm → asked v souboru, /status, verify status) · app:src/verify-offer.ts (asked: Verify first se nenabízí) · CHANGELOG.cs.md 1.31.0 -->

<a id="S7.4"></a>
## S7.4 Angaben prüfen bei einer Person

Alle ungeprüften Angaben einer Person lassen sich auf einmal zur Prüfung schicken: mit der Schaltfläche **Angaben
prüfen (N)** in der Personenkarte und im Popup der Marke auf dem Kärtchen, oder mit dem Eintrag **Angaben prüfen · N**
im Menü der Person.

- **Wo:**
  - Personenkarte: die Schaltfläche **Angaben prüfen (N)** über dem Abschnitt **Ereignisse**. Hat die Person nichts
    zur Prüfung anzubieten, warten aber ihre Angaben auf Prüfung, steht dort statt der Schaltfläche „N Angaben warten
    auf Prüfung“; sonst steht dort nichts;
  - Popup der Marke auf dem Kärtchen im Baum ([S7.2](#S7.2)): **Angaben prüfen (N)**, wie in der Personenkarte;
  - Menü der Person: **Angaben prüfen · N**, während der Prüfung **Wird geprüft · N**.
- **Fenster Angaben der Person prüfen:** „{name} · N ungeprüfte Angaben“, eine Liste der Angaben zum Ankreuzen, bei
  jeder **günstig** oder **teurer**, „Schätzung: {n} günstig, {n} teurer“ („Günstig = einen bekannten Eintrag lesen.
  Teurer = der Eintrag wird erst gesucht.“) und die Schaltfläche **Prüfen (N)** nach den angekreuzten. Nach dem Start
  „N Angaben sind zur Prüfung eingereiht.“, und der Eintrag im Menü zeigt **Wird geprüft · N**.
- **Vorrangig prüfen für die ganze Person:** hat die Person nichts zur Prüfung anzubieten und wartet eine ihrer Angaben
  weiter hinten in der Warteschlange, so wie die Forschung sie von selbst eingereiht hat, steht im Menü der Person unter
  **Wird geprüft · N** der Eintrag **Vorrangig prüfen** und im Popup der Marke auf dem Kärtchen unter „N Angaben warten
  auf Prüfung“ die Schaltfläche **Vorrangig prüfen**. Sie öffnet die Vorschau der Person mit diesem Titel; nach dem
  Start stellt die Forschung die Aufgaben mit den wartenden Angaben der Person an den Anfang der Warteschlange
  ([S7.3](#S7.3)). Die Personenkarte hat weiter nur die Zeile „N Angaben warten auf Prüfung“.
- **Prüft der Code:** N ist genau das, was die Forschung nimmt: Angaben der Person und ihrer Familien, die die
  Forschung kennt (auch Angaben, die schon ein anderer Leser belegt hat), außer den von einem Menschen bestätigten,
  den auf Prüfung wartenden, Name und Geschlecht. Die Zahl im Menü, im Fenster und in der Meldung nach dem Start ist
  dieselbe.
  - **Ab App 3.31.0 mit Forschung 1.36.0:** N zählt auch den Namen ([S7.10](#S7.10)).
  - **Ab App 3.30.0:** nur Geburt, Taufe, Heirat, Tod und Begräbnis. Wohnorte, Berufe und andere Angaben werden über
    **Prüfen** bei der Angabe geprüft. Würde die Forschung für die ganze Person auch andere Angaben nehmen, schickt
    die App jede angekreuzte Angabe einzeln benannt zur Prüfung. Bis 3.29.0 auch Wohnorte und Berufe.
- **Grenzen:** Schaltfläche und Eintrag erscheinen nur mit laufender Brücke der Forschung ([S7.9](#S7.9)) und nur,
  wenn mindestens eine Angabe der Person **Prüfen** anbietet.
- **Bedienung:** App: Personenkarte → **Angaben prüfen (N)** über **Ereignisse**; Popup der Marke auf dem Kärtchen →
  **Angaben prüfen (N)** oder **Vorrangig prüfen**; Menü der Person → **Angaben prüfen · N**, oder **Vorrangig
  prüfen** unter **Wird geprüft · N**; dann im Fenster **Prüfen (N)**. Terminal: `strom verify facts P…`.
- **Gilt seit:** Forschung 1.30.0, App 3.26.0
- **Ab App 3.31.0:** unter der Schätzung steht im Fenster „Günstig = einen bekannten Eintrag lesen. Teurer = der
  Eintrag wird erst gesucht. Wird geprüft, wenn die Recherche arbeitet; Ergebnisse erscheinen bei den Angaben.“
  (vorher „Läuft im Hintergrund der Recherche“).
- **Ab App 3.35.0 mit Forschung 1.40.0:**
  - **Angaben prüfen (N)** in der Personenkarte und im Popup, **Angaben prüfen · N** im Menü und die Zahl im Fenster
    zählen dasselbe: die ungeprüften Angaben der Person samt Name, ohne die belegten und die vom Menschen bestätigten;
  - eine belegte Angabe ist im Fenster nicht angekreuzt, mit „bereits belegt · erneut lesen“. Eine Angabe, die die
    Forschung schon anhand derselben Einträge geprüft hat und die sich seitdem nicht geändert hat, ist nicht
    angekreuzt, mit „geprüft am {Datum}: bleibt“ oder „geprüft am {Datum}: belegt“, dem Grund und „erneut lesen“. Eine
    angekreuzte Zeile wird erneut gelesen;
  - ist nichts mehr zu prüfen, sagt das Fenster „Alles ist bereits geprüft; eine angehakte Zeile wird erneut
    gelesen.“, und **Prüfen** geht erst nach dem Ankreuzen. Eine Anfrage, aus der nichts eingereiht wird, legt nichts
    an („Alles ist bereits geprüft, nichts wurde eingereiht.“);
  - eine Angabe aus dem Stammbaum, die die Forschung geprüft und gelassen hat, zeigt im Popup „Bleibt aus dem
    Stammbaum · von der Recherche geprüft am {Datum}“ und den Grund;
  - bei einer Person nimmt die Forschung auch den Namen, wenn er weder bestätigt noch belegt ist. Belegte und schon
    geprüfte Angaben lässt sie aus; sie liest sie nur mit `--again` (die App schickt es, wenn alle Zeilen angekreuzt
    sind). Dieselbe Anfrage noch einmal ohne neue Quellen legt nichts an. Eine einzeln genannte Angabe wird immer
    gelesen;
  - mit einer älteren Forschung, die den Namen in der Antwort nicht zurückgibt, steht im Fenster die Zeile „Name: beim
    Namen prüfen ›“: sie öffnet **Prüfen** beim Namen in der Personenkarte ([S7.10](#S7.10)).
- **Bedienung (Terminal) ab Forschung 1.40.0:** `strom verify facts P… --dry-run` listet auch die ausgelassenen Angaben
  (belegt, geprüft mit Datum, Ergebnis und Grund); `strom verify facts P… --again` liest sie erneut.

<!-- zdroj: app:f19d34cb strings.ts verify.estimateNote (065 K7.3) · app:7cf409bd src/ui/verify-person-ui.ts personVerifyMenu (pending + prioritize), verifyCardTipActions (st-verify-first), renderPersonVerifyRow (jen pending řádek), showVerifyPersonDialog prioritize (titulek verify.prioritize) · src/ui/card-signals-ui.ts signal-verify-first · src/ui/context-menu.ts · research:a4a2f6c0 src/core/verify.ts verifyAsk (osoba: držené úkoly na začátek) · app:7b0471f8 src/verify-ui-model.ts personVerifyAskCount · strings.ts verify.menu, menuPending, personTitle, estimate, startN, bulkStarted · app:7eb903a3 src/ui/verify-person-ui.ts renderPersonVerifyRow, personVerifyMenu (karta osoby nad #events-section; jinak personPending), verifyCardTipActions · strings.ts verify.personBtn, personPending, events.title · dirigent:prace/1109-app-jeden-rodic/karta.md Výsledek (6f58068a: menu = náhled = toast; i bydliště, i doložené) · app:0fbda127 src/verify-ui-model.ts PERSON_VERIFY_KINDS, personVerifyAskCount, src/ui/verify-person-ui.ts others (start po údajích) -->
<!-- zdroj: 3.35.0: app:e86314e1 src/verify-ui-model.ts personVerifyAskFacts (jméno ano, proven ne), src/research-verify.ts VerifyLeft, VerifySeen, verifyRequestBody again (jen s verify.seen), src/ui/verify-person-ui.ts (řádky name, proven, seen; vfy-all-done; again při všech zaškrtnutých) · strings.ts verify.provenAgain, seenAt, readAgain, nameRow, allDone, allDoneToast, reasonHead · e2e/verify-k062.spec.ts · 1.40.0: research:1.40.0 src/commands/verify.ts verify facts --again, left (proven|seen), verify.seen, verified.mark · strom help verify facts · CHANGELOG.cs.md 1.40.0 · dirigent:spec/066 K7.3–K7.5 · prace/1202-app-k062-overit-udaje, 1202-vyzkum-k062-overit-jmeno · K062 -->

<a id="S7.5"></a>
## S7.5 Angaben im Baum prüfen

Die Prüfung an den Originalen lässt sich für eine ganze Linie, eine Stammlinie oder den ganzen Stammbaum starten. Das
Fenster **Angaben im Baum prüfen** zeigt Umfang, Reihenfolge und eine Schätzung der Kosten vorab und prüft nur
ungeprüfte Angaben (wahrscheinlich, möglich, Hinweis, aus dem Stammbaum).

- **Wo:** **Angaben im Baum prüfen…** im Abschnitt **Prüfung** in Was die Forschung weiß
  ([S3](S3-what-the-research-knows.md)), im Menü der Forschung und auf der Karte **Wie weiter** nach dem Import als
  **Angaben an Quellen prüfen** ([S6.4](S6-tree-from-another-program.md#S6.4)).
- **Optionen:**
  - **Umfang**: **Linie: {name}**, **Stammlinie {nachname}**, **Ganzer Baum**;
  - **Reihenfolge**: **Nächste Vorfahren zuerst**, **Schwächste Belege zuerst**, **Am längsten ungeprüfte zuerst**;
  - **Zuerst an 5 Personen ausprobieren**: „Nach 5 Personen hält die Prüfung an und zeigt das Ergebnis.“ Die
    Schaltfläche ist dann **An 5 ausprobieren**, sonst **Prüfen (N)**.
- **Prüft der Code:**
  - genommen werden Geburt, Taufe, Heirat, Tod und Begräbnis mit einer Zitation des Originals, die kein Mensch
    bestätigt hat; auch belegte (ein weiterer Leser liest sie), außer denen, die das aktuelle Modell schon geprüft hat;
    und Hinweise aus dem Stammbaum eines anderen Programms und aus einem Stammbaum aus der App Strom, die niemand
    geändert hat (der Eintrag wird gesucht);
  - nie lebende Personen (vor weniger als 100 Jahren geboren, ohne eingetragenen Tod);
  - eine Aufgabe je Person (eine Heirat je Familie), mit niedriger Priorität, nach der Arbeit an den Linien;
  - starten darf nur ein Mensch: in der App oder an seinem Terminal. Der Agent darf nur `--dry-run` (wie viel und zu
    welchen Kosten).
- **Anhalten:** der Abschnitt **Prüfung** zeigt „Warten auf Prüfung: N Angaben · werden nacheinander geprüft, nächste
  Vorfahren zuerst“ und **Anhalten** („Prüfung angehalten.“). Das Anhalten verwirft Aufgaben, die noch niemand begonnen
  hat; begonnene laufen zu Ende. Verworfene Angaben werden nicht von selbst erneut eingereiht, nur mit einer neuen
  Zitation des Originals oder auf eine neue Bitte.
- **Bedienung:** App: siehe oben. Terminal: `strom verify bulk --scope line|lineage|tree [--of G…|P…]
  [--order ancestors|weakest|oldest] [--try N] [--budget …] [--dry-run]`, `strom verify status`,
  `strom verify stop [--bulk]`.
- **Gilt seit:** Forschung 1.30.0, App 3.26.0
- **Ab App 3.31.0 mit Forschung 1.36.0:** die Probe kommt an den Anfang der Warteschlange, und die Meldung nach dem
  Start bietet **Jetzt bearbeiten** ([S7.5.1](#S7.5.1)). Unter der Schätzung sagt das Fenster „Wird geprüft, wenn die
  Recherche arbeitet; Fortschritt und Anhalten unter „Was die Forschung weiß › Prüfung“.“ Die Zeile „Warten auf
  Prüfung“ hat **In der Warteschlange zeigen** ([S4.2.4](S4-research-from-the-app.md#S4.2.4)).

<!-- zdroj: app:f19d34cb, 53ef9cbe (065 K7.1–K7.4) · app:7b0471f8 src/ui/verify-person-ui.ts verifyRowsHtml, treeVerifyBlock, showVerifyBulkDialog · src/ui/research-actions-ui.ts:371 (nabídka výzkumu) · src/import-next.ts IMPORT_NEXT_VERIFY_FEATURES ['verify.bulk'] · src/verify-ui-model.ts VERIFY_TRY_PEOPLE 5 · strings.ts verify.bulkRow, bulkRowSub, bulkTitle, bulkSub, scope, order, scopeLine, scopeSurname, scopeTree, orderAncestors, orderWeakest, orderOldest, tryFirst, tryFirstSub, tryN, startN, bulkNote, section, pendingRow, pendingRowSub, stop, stopped · research:6c6e7c3b strom help verify bulk, verify stop, verify status · src/core/verify.ts (žijící) · research:94d75934 src/core/verify.ts verifyBulk (origin import nebo tree → search) -->

<a id="S7.5.1"></a>
### S7.5.1 Die Probe am Anfang der Warteschlange und Jetzt bearbeiten

Die Probe **Zuerst an 5 Personen ausprobieren** kommt an den Anfang der Warteschlange der Forschung, wie **Prüfen** bei
einer Person. Arbeitet die Forschung gerade nicht, bietet die App an, sie sofort zu bearbeiten.

- **Im Fenster:** unter der Option der Probe steht „Die Aufgaben kommen an den Anfang der Warteschlange der Recherche.
  Nach 5 Personen hält die Prüfung an und zeigt das Ergebnis.“ und unter der Schätzung „Wird geprüft, wenn die
  Recherche arbeitet; Fortschritt und Anhalten unter „Was die Forschung weiß › Prüfung“.“
- **Nach dem Start** sagt eine Meldung, wann die Probe bearbeitet wird:
  - die Forschung arbeitet: „12 Angaben zur Prüfung sind als Nächstes in der Warteschlange der Recherche.“;
  - die Forschung arbeitet nicht: „12 Angaben zur Prüfung stehen am Anfang der Warteschlange. Die Recherche arbeitet
    gerade nicht.“ mit **Jetzt bearbeiten** (Marken KI und Terminal, [S4.5.1](S4-research-from-the-app.md#S4.5.1));
    die Meldung steht 15 s und lässt sich schließen;
  - sonst (die Forschung kann nicht an gewählten Aufgaben arbeiten, hat keinen eingerichteten Agenten oder hat nicht
    gesagt, ob sie arbeitet): „12 Angaben zur Prüfung stehen am Anfang der Warteschlange; geprüft wird bei der
    nächsten Arbeit der Recherche.“
- **Jetzt bearbeiten** öffnet das Terminal der Forschung wie **An der Warteschlange arbeiten…**
  ([S4.2.3](S4-research-from-the-app.md#S4.2.3)): „Diese Aufgaben, in dieser Reihenfolge:“, dann „Eine Sitzung je
  Aufgabe (N Sitzungen), dann Ende; was nicht fertig wird, geht zurück in die Warteschlange.“ Gestartet wird erst auf
  ein Ja ([R7.1.2](R7-when-the-agent-works.md#R7.1.2)).
- **Prüft der Code:**
  - die Aufgaben der Probe bekommen in der Warteschlange einen Platz wie ein manuelles **sofort**
    ([R2.3.1](R2-lines-and-queue.md#R2.3.1)); die nächste Sitzung nimmt sie. Der Rest eines Umfangs ohne Probe kommt
    weiter erst nach der Arbeit an den Linien ([S7.5](#S7.5));
  - zwei Proben nacheinander gehen in der Reihenfolge der Eingabe, die ältere zuerst;
  - das Terminal nimmt nur Aufgaben, die noch warten und an denen niemand arbeitet; die übrigen lässt es aus („N
    Aufgaben des Links warten nicht mehr (erledigt, zurückgenommen oder von einem anderen gehalten): ausgelassen.“).
    Wartet keine, startet nichts.
- **Wo der Fortschritt ist:** Was die Forschung weiß › **Prüfung** („Warten auf Prüfung: N Angaben“, **Anhalten**,
  **In der Warteschlange zeigen**), in der **Warteschlange** die Art **Prüfung**
  ([S4.2.4](S4-research-from-the-app.md#S4.2.4)); Terminal `strom verify status`.
- **Grenzen:** mit einer älteren Forschung kommt die Probe wie andere Aufgaben der Prüfung nach der Arbeit an den
  Linien, und die Meldung sagt „N Angaben sind zur Prüfung eingereiht.“
- **Bedienung:** App: **Angaben im Baum prüfen…** → **Zuerst an 5 Personen ausprobieren** → **An 5 ausprobieren** →
  Meldung → **Jetzt bearbeiten**. Terminal: `strom verify bulk --scope … --try N` („ein Versuch, vorn in der
  Warteschlange: die nächste Sitzung nimmt ihn“).
- **Gilt seit:** App 3.31.0, Forschung 1.36.0
- **Ab App 3.38.0 (Forschung 1.43.0):** **Jetzt bearbeiten** öffnet das Fenster zum Starten, eingeengt auf die
  Aufgaben der Probe: der Titel mit ihrer Anzahl, ohne **Automatisch** und **Nur 5 Aufgaben**, **Als Erstes kommt** mit
  ihrer ersten Aufgabe und **Weitere (n)**, der Block **Agent** mit der Wahl von Agent, Modell und Gründlichkeit für
  diesen Lauf ([S4.2.3](S4-research-from-the-app.md#S4.2.3)) und **Starten** (Marke KI und Terminal). Erst das öffnet
  das Terminal wie bisher. Mit einer älteren Forschung öffnet ein Klick das Terminal wie bisher. Auf einem Gerät ist
  der Block **Agent** in einem Blatt, die Felder untereinander.

<!-- zdroj: app:fb6f4fff src/ui/verify-person-ui.ts processNow → okno spuštění s tasks (nadpis s počtem, bez Automaticky a Jen N, Jako první přijde + Další, do=tasks&task= jen se změněnými poli), src/ui/research-ui.ts (bez run.choose jedno kliknutí), list zařízení (blok Agent, 3 pole 44 px pod sebou), Zkusit znovu stejný odkaz, okno Přehledu předá volbu hlavnímu · dirigent:spec/181 -->
<!-- zdroj: dirigent:spec/065-spolehlivost-a-znovu-overeni K7.1–K7.3 · prace/1119-app-065-p7, 1119-research-065-p7-drobnosti · app:f19d34cb src/ui/verify-person-ui.ts (tryHead: verify.tryFirst → tryFirstSubHead; bulkNote(knowsTitle › section); showVerifyBulkStarted: BULK_PROCESS_MS 15 s, closable, activeResearchNoAgent, work do=tasks workTasks, researchLinkFlags) · src/research-verify.ts verifyBulkStartedKind (plain / next / head / process: working false, work.tasks, workTaskIds) · src/verify-ui-model.ts VERIFY_TRY_PEOPLE 5 · strings.ts verify.tryFirstSubHead, bulkNote, bulkStartedIdle, bulkStartedNext, bulkStartedHead, processNow, bulkStarted · research:7116bb60 src/core/verify.ts verifyBulk (try → priority 3, queueAt next, first), src/commands/verify.ts (working), src/cli/menu-links.ts workOn (jen open a nedržené, asks výchozí ne, run --task), src/core/links.ts (task= jen s do=tasks, 1–100) · cs.json ui.verify.bulk.first, ui.link.work.picked.head, ui.link.work.picked, ui.link.work.picked.gone, ui.link.work.picked.none · CHANGELOG.cs.md 1.36.0 (dvě zkoušky v pořadí zadání) -->

<a id="S7.6"></a>
## S7.6 Prüfung von selbst in der Warteschlange der Forschung

Eine Angabe, die das Original eines Eintrags zitiert und wahrscheinlich oder möglich geblieben ist, wird von selbst
daran geprüft: die Forschung reiht sie in die Warteschlange ein, ohne dass jemand darum bittet.

- **Prüft der Code:**
  - die Warteschlange wird nach der Planung jeder Sitzung und nach `strom sync` ergänzt;
  - genommen werden Geburt, Taufe, Heirat, Tod und Begräbnis von Personen, die mit dem Stammbaum verbunden sind,
    außerhalb von Nebenzweigen, keine Lebenden; im Strom-Archiv nie;
  - eine Aufgabe je Person (eine Heirat je Familie), nach der Arbeit an den Linien; nach je 5 Sitzungen kommt eine
    Prüfaufgabe nach vorn (der nächste Vorfahr zuerst);
  - eine geprüfte, mit Begründung belassene, bestätigte oder herabgestufte Angabe wird nicht erneut eingereiht, nur mit
    einer neuen Zitation des Originals oder auf Bitte eines Menschen;
  - eine Aufgabe, die auf Bilder oder auf die Erlaubnis eines Archivs wartet, wartet wie jede andere
    ([R6.2.1](R6-awaiting-action.md#R6.2.1), [R6.3.1](R6-awaiting-action.md#R6.3.1)).
- **Wo die Zahl zu sehen ist:** `strom check` („Hinweis: N Angaben mit zitiertem Original warten auf die Prüfung daran
  → strom verify status“), die Zeile von `strom doctor` **Prüfung an den Originalen** („N Angaben mit zitiertem
  Original warten auf die Prüfung, nach und nach“), `strom stats`, `strom verify status` (**Prüfung an den
  Originalen**: wartet, davon erbeten, davon warten auf das Herunterladen der Scans, davon warten auf die Erlaubnis
  eines Archivs; geprüft und mit Begründung belassen; am Scan bestätigt; und warum welche Angabe aus der Auswahl fiel)
  und in der App der Abschnitt **Prüfung** ([S7.5](#S7.5)).
- **Gilt seit:** Forschung 1.30.0

<!-- zdroj: research:6c6e7c3b src/core/verify.ts (záhlaví: sweep po plánování, po strom sync, VERIFY_EVERY 5, jen napojené, mimo vedlejší větve, ne žijící, ne archiv, bez znovuzařazení) · cs.json ui.check.verify, ui.doc.verify, ui.stats.verify, ui.verify.status.* -->

<a id="S7.6.1"></a>
### S7.6.1 Einmalige Korrektur älterer Forschungen

Eine vor der Version 1.30.0 angelegte Forschung hat Angaben mit einer Zitation des Originals, die niemand daran
geprüft hat. Die Korrektur **Angaben zum Prüfen an den Originalen** reiht sie einmal zur Prüfung ein.

- **Prüft der Code:**
  - die Korrektur läuft einmal von selbst, beim ersten Start der neuen Version nach der Sicherung der Forschung;
    danach werden ähnliche Angaben laufend eingereiht ([S7.6](#S7.6));
  - nur Aufgaben: an den Angaben ändert sich nichts. „Nichts wird ohne Blick auf das Original belegt; kein Wert wird
    überschrieben.“;
  - `strom fixes undo verify-originals` verwirft Aufgaben, die niemand begonnen hat; begonnene oder erledigte bleiben;
  - im Strom-Archiv wird nur vermerkt, dass sie gelaufen ist.
- **In der App:** nach der Aktualisierung der Forschung einmal die Meldung „N Angaben mit Original warten auf Prüfung
  und werden nacheinander geprüft.“
- **Bedienung:** Terminal: `strom fixes` (Liste der Korrekturen und was sie getan haben),
  `strom fixes undo verify-originals`.
- **Gilt seit:** Forschung 1.30.0, App 3.26.0

<!-- zdroj: research:6c6e7c3b src/commands/fixchecks.ts VERIFY_ORIGINALS (Applied by itself once, at the first start of this strom after its backup; agentWork) · src/commands/fixes.ts "verify-originals" (undo: nobody started) · cs.json ui.fixes.verify-originals.name, .does, .not · app:7b0471f8 strings.ts verify.queuedToast -->

<a id="S7.7"></a>
## S7.7 Das Ergebnis der Prüfung

Die Sitzung, die eine Angabe prüft, öffnet das Bild des Eintrags und liest es. Das Ergebnis ist eines von zweien: die
Angabe ist nach dem Bild belegt, oder sie ist geblieben, wie sie war, mit einer Begründung.

- **Prüft der Code:**
  - belegen lässt sich nur mit einem gelesenen Bild; ohne Blick auf das Original wird nichts belegt;
  - eine belassene Angabe hat eine Begründung, die die App im Popup zeigt („Bleibt {stufe} · von der Recherche geprüft
    am {datum}“);
  - die Prüfung überschreibt keinen Wert. Sagt der Eintrag etwas anderes, entsteht ein Vorschlag oder ein Widerspruch
    zur Entscheidung des Menschen ([S6.3](S6-tree-from-another-program.md#S6.3), [R5](R5-conflicts.md)); eine von
    einem Menschen eingetragene oder bestätigte Angabe ändert der Agent nie;
  - das Ergebnis schreibt nur die Sitzung, die die Prüfaufgabe bearbeitet (`strom verify done`).
- **Warum:** der Agent belegt, der Mensch bestätigt. Auch die Übereinstimmung zweier Leser ist eine Lesung durch KI;
  Gewissheit gibt erst ein Mensch mit dem Scan ([S7.8](#S7.8)).
- **Gilt seit:** Forschung 1.30.0, App 3.26.0

<!-- zdroj: research:6c6e7c3b strom help verify done (--proven --image | --kept --reason, jen uvnitř sezení) · cs.json ui.fixes.verify-originals.not · app:7b0471f8 strings.ts verify.reasonHead -->

<a id="S7.8"></a>
## S7.8 Anhand des Scans bestätigen: Bestätigung durch einen Menschen

Die stärkste Marke gibt ein Mensch: er sieht sich den Scan des Eintrags an, vergleicht ihn mit der Angabe und klickt
im Popup der Marke auf **Anhand des Scans bestätigen**. Die Angabe ist dann **Bestätigt** (✓), und das Popup zeigt
statt der Aktion den Stand „✓ Am {datum} anhand des Scans bestätigt“ und **Zurücknehmen**.

- **Prüft der Code:**
  - **Anhand des Scans bestätigen** wird nur bei einer Angabe mit Quelle angeboten: mit einer Zitation oder mit dem
    Eintrag, aus dem die Forschung den Wert gelesen hat. Eine Angabe ohne Quelle hat es nicht: es gibt nichts, wogegen
    bestätigt würde;
  - bestätigt wird der Wert, den der Mensch sieht. Hat die Forschung ihn inzwischen geändert, wird nichts bestätigt:
    das Popup schließt sich, die App sagt „Die Angabe hat sich inzwischen geändert; nichts wurde bestätigt. Bestätigen
    lässt sich nur der aktuelle Wert der Recherche.“ und lädt die aktuelle Version der Forschung (ein Stammbaum mit
    Änderungen, die die Forschung noch nicht hat, fragt vorher: **Version der Forschung laden?**). Ein in der App
    geänderter und noch nicht gesendeter Wert wird nicht zur Bestätigung gesendet; das Popup sagt dasselbe;
  - **Zurücknehmen** hebt die Bestätigung auf („Bestätigung zurückgenommen“); die Angabe hat dann wieder die Stufe,
    die sie hatte;
  - die Bestätigung gilt nur für den bestätigten Wert: eine Änderung der Angabe beendet sie, und kehrt der Wert zurück,
    gilt sie wieder;
  - eine bestätigte Angabe ändert der Agent nie, er schlägt nur vor ([S6.3](S6-tree-from-another-program.md#S6.3));
  - Stammbaum ohne Forschung: die Bestätigung hält die App selbst, bei einer Angabe, die eine Quelle zitiert, wenn
    sich der Stammbaum bearbeiten lässt. Die Bestätigung und ihre Rücknahme gehen mit dem Stammbaum in die Forschung
    über, auch über eine GEDCOM-Datei;
  - eine Bestätigung, die die App hält, ist eine Änderung des Stammbaums: sie hat einen Schritt zurück („Angabe von
    {name} anhand des Scans bestätigen“, „Bestätigung von {name} zurücknehmen“) und einen Eintrag im
    Änderungsverlauf („Angabe von {name} anhand des Scans bestätigt“, „Bestätigung anhand des Scans zurückgenommen:
    {name}“);
  - an die Forschung gebundener Stammbaum: die Bestätigung schreibt die Forschung über die Brücke, nur wenn die Brücke
    läuft und die Forschung es beherrscht; Name und Geschlecht werden hier nicht bestätigt. **Ab App 3.31.0 mit
    Forschung 1.36.0** wird auch der Name bestätigt ([S7.10](#S7.10));
  - **ab App 3.31.0:** eine bestätigte Angabe, die weiter den Wert aus dem Stammbaum eines anderen Programms hat, hat
    unter der Bestätigung die Zeile „Übernommen aus dem Stammbaum {program}, Datei vom {datum}“: woher der Wert
    kam, bleibt sichtbar;
  - im Terminal bestätigt nur ein Mensch an seinem Terminal: `strom verify confirm E… [--undo]`. Einem Agenten lehnt
    `strom` die Bestätigung ab.
- **Grenzen:** ein an die Forschung gebundener Stammbaum, dessen Brücke nicht läuft: ab App 3.30.0 bietet er
  **Anhand des Scans bestätigen** und **Zurücknehmen** bei einer Angabe an, die die Forschung unter ihrer eigenen
  Nummer kennt. Die Bestätigung und ihre Rücknahme hält die App, und sie gelangen mit der nächsten Übergabe des
  Stammbaums in die Forschung. Bei einer Angabe ohne Nummer der Forschung lässt sich ohne Brücke nur eine Bestätigung
  zurücknehmen, die die App hält. Bis 3.29.0 ohne Brücke keines von beiden. Lehnt die Forschung die Bestätigung ab, sagt das Popup warum, zum Beispiel dass die Forschung ein Archiv ist oder dass eine
  andere Sitzung sie hält; „Nicht geändert; die Recherche antwortet nicht.“ nur, wenn sie nicht antwortet.
- **Warum:** Gewissheit über eine Angabe entsteht dadurch, dass ein Mensch den Eintrag selbst sieht. Die Prüfung durch
  einen Agenten ist eine Lesung durch KI; ✓ sagt, dass ein Mensch den Eintrag gesehen hat. Die bestätigte Abschrift
  ([A3.1.1](A3-evidence-in-the-app.md#A3.1.1), [R3.4.1](R3-verification-and-citation.md#R3.4.1)) bestätigt den Text
  des Eintrags, **Anhand des Scans bestätigen** die Angabe einer Person.
- **Bedienung:** App: Personenkarte → Marke der Angabe → **Anhand des Scans bestätigen** / **Zurücknehmen**. Terminal:
  `strom verify confirm E…`, `strom verify confirm E… --undo`.
- **Gilt seit:** Forschung 1.30.0, App 3.26.0

<!-- zdroj: app:7b0471f8 src/verify-offer.ts (human → Vzít zpět; bez výzkumu scan u citovaného; ve stromu výzkumu scan jen s researchConfirms) · src/verify.ts factConfirmation/researchConfirmation (platí jen s nezměněnou hodnotou) · src/verify-ui-model.ts (jméno, pohlaví bez scan ve stromu výzkumu) · strings.ts verify.scan, undo, undone, confirmedAt · app:7eb903a3 src/ui/verify-ui.ts (✓ jen u stavu, akce bez ✓; verifyConfirm: bez mostu DataManager.confirmFact) · src/data.ts confirmFact/unconfirmFact (undo.confirmFact, unconfirmFact, auditLog.confirmedFact, unconfirmedFact) · strings.ts verify.scan, confirmedAt · CHANGELOG.cs.md 3.26.0 · dirigent:test/vysledek-1109-zaver-c-potvrzeni.md (N2: bez mostu ✓ ani Vzít zpět ve stromu výzkumu) · prace/1109-app-potvrzeni-zmena · research:6c6e7c3b strom help verify confirm (jen uživatel, most; mimo něj requireHuman) · app:669c08f0 src/verify-offer.ts verifyOffer (scan jen se source: citace nebo záznam, ze kterého výzkum četl), src/verify.ts factConfirmMark (3 _TXT; changed), src/ui/verify-ui.ts verifyConfirm (409 confirm.changed → zavřít bublinu, toast, researchLoadNewer; změněno tady → jen důvod), strings.ts verify.confirmChanged, confirmLocked, confirmBusy, confirmFailed, sync.loadTitle · research:94d75934 POST /facts/confirm {txt} → 409 confirm.changed, feature facts.confirm.value · app:0fbda127 src/verify-offer.ts researchConfirms (offline), verifyOffer (offline bez eid: scan ne, undo jen confirmedBy app; scanViaBridge/undoViaBridge ne offline), src/verify-ui-model.ts PERSON_VERIFY_KINDS (BIRT, CHR, BAPM, MARR, DEAT, BURI), personVerifyAskCount, src/ui/verify-person-ui.ts others (start po údajích), CHANGELOG.cs.md 3.30.0 „Spolehlivost údajů“ -->

<a id="S7.9"></a>
## S7.9 Was mit der Brücke geht und was ohne sie

| | An die Forschung gebundener Stammbaum, Brücke läuft | An die Forschung gebundener Stammbaum, Brücke läuft nicht | Stammbaum ohne Forschung |
|---|---|---|---|
| Marken an Angaben und auf dem Kärtchen | ja | ja, gleich wie mit der Brücke (nach dem letzten Stand aus der Datei) | ja, aus dem Import und aus den Zitationen |
| **Prüfen**, **Vorrangig prüfen**, **Angaben prüfen · N**, **Angaben im Baum prüfen…** | ja | nein | nein (Zeile zur Ahnenforschung) |
| **Anhand des Scans bestätigen**, **Zurücknehmen** | ja, schreibt die Forschung | ab App 3.30.0 ja bei einer Angabe mit Nummer der Forschung, hält die App bis zur Übergabe des Stammbaums ([S7.8](#S7.8)) | ja, hält die App |
| **Anhalten** der Prüfung | ja | nein; `strom verify stop` im Terminal | – |
| Prüfung in der Warteschlange der Forschung | läuft | läuft (die Forschung wartet nicht auf die App) | – |

- **Prüft der Code:** die Forschung prüft auch ohne die App: im Terminal gehen `strom verify facts`,
  `strom verify bulk`, `strom verify status`, `strom verify stop` und (nur ein Mensch) `strom verify confirm`. Brücke
  der Forschung: [S1.1](S1-connecting-app-and-research.md#S1.1).
- **Gilt seit:** Forschung 1.30.0, App 3.26.0

<!-- zdroj: app:7b0471f8 src/verify-offer.ts (feature verify a facts.confirm jen ze stavu výzkumu přes most) · dirigent:test/vysledek-1109-zaver-c-potvrzeni.md (N2) · research:6c6e7c3b strom help verify · app:0fbda127 researchConfirms offline -->

<a id="S7.10"></a>
## S7.10 Der Name als Angabe

Der Name einer Person hat eine Marke wie Geburt oder Tod: wie sicher er nach den Einträgen ist, die ihn belegen, und
ob ihn ein Mensch bestätigt hat. Er lässt sich prüfen und anhand des Scans bestätigen. Die Stufe des Namens bestimmt
die Forschung ([R10.5.2](R10-people-and-hypotheses.md#R10.5.2)).

- **Wo:**
  - Personenkarte: die Marke bei **Vorname** und **Nachname** (ein nur teilweise geänderter Name aus dem Stammbaum
    hat die Marke nur bei dem Teil, der aus dem Stammbaum ist); das Popup der Marke wie bei einer Angabe
    ([S7.1](#S7.1));
  - Kärtchen im Baum: der Name ist eine der drei Angaben, aus denen die eine Marke entsteht ([S7.2](#S7.2)). Nach
    einer Bestätigung oder ihrer Rücknahme über die Brücke ändert sich die Marke des Kärtchens sofort;
  - der Ehename hat eine stille Marke bei **Ehename**: ohne Popup und ohne Aktionen, und in die Marke des Kärtchens
    geht er nicht ein.
- **Aktionen beim Namen** (ein Stammbaum, der an eine Forschung gebunden ist, die den Namen beherrscht):
  - **Prüfen** mit der Vorschau wie bei einer Angabe ([S7.3](#S7.3)). Prüft die Forschung den Namen zusammen mit dem
    Eintrag der Geburt oder Taufe, sagt es die Vorschau: „Wird zusammen mit der Geburt geprüft.“, „Wird zusammen mit
    der Taufe geprüft.“, bei Geburt oder Taufe „Der Name wird mitgeprüft.“;
  - **Anhand des Scans bestätigen** und **Zurücknehmen** wie bei einer Angabe ([S7.8](#S7.8)); ein seit dem Laden des
    Stammbaums geänderter Name wird nicht bestätigt;
  - **Angaben prüfen (N)** bei einer Person zählt den Namen mit ([S7.4](#S7.4));
  - hält der Name die Marke des Kärtchens, bietet das Popup der Marke den Link **Name in der Personenkarte ›**: er
    öffnet die Personenkarte mit dem Popup des Namens.
- **Prüft der Code:**
  - die Stufe des Namens nimmt die App nur aus der Datei der Forschung; selbst rechnet und überträgt sie nichts
    ([R10.5.3](R10-people-and-hypotheses.md#R10.5.3));
  - in die Marke des Kärtchens zählt nur der Identitätsname der Person
    ([R10.5.2](R10-people-and-hypotheses.md#R10.5.2));
  - ein an die Forschung gebundener Stammbaum, dessen Brücke nicht läuft: ein Name mit einer Nummer der Forschung
    lässt sich anhand des Scans bestätigen; die Bestätigung hält die App, und sie erreicht die Forschung mit der
    nächsten Übergabe des Stammbaums ([S7.8](#S7.8));
  - Stammbaum ohne Forschung: einen Namen mit Quelle bestätigt die App selbst, wie die übrigen Angaben;
  - ein Ehename, der in der App anders geschrieben oder gelöscht wurde, verliert seine Stufe;
  - ist keine Angabe der Person mehr nur aus dem Stammbaum (jede ist belegt oder bestätigt), sagt die Zeile zur
    Herkunft in der Personenkarte „Die Angaben der Person stammen aus {program} (Datei vom {datum}, geladen am
    {datum}); keine ist mehr nur aus dem Stammbaum.“ ([S6.2](S6-tree-from-another-program.md#S6.2)).
- **Grenzen:** mit einer älteren Forschung, die den Namen nicht beherrscht, ändert sich nichts: der Name im Stammbaum
  der Forschung hat weder **Prüfen** noch **Anhand des Scans bestätigen**, und die Marke des Namens bleibt nach der
  Herkunft (etwa **Aus dem Stammbaum**). Das Geschlecht wird weiterhin weder geprüft noch bestätigt.
- **Bedienung:** App: Personenkarte → Marke bei **Vorname** oder **Nachname** → **Prüfen** / **Anhand des Scans
  bestätigen** / **Zurücknehmen**; Popup der Marke auf dem Kärtchen → **Name in der Personenkarte ›**. Terminal:
  `strom verify facts --fact P….N`, `strom verify confirm P….N [--undo]`.
- **Gilt seit:** App 3.31.0, Forschung 1.36.0

<!-- zdroj: app:58e76958 src/ged-parser.ts (_STROM_STATUS, _STROM_EID P….N, _STROM_CONFIRMED pod NAME), src/reliability.ts factStatusOf (name → nameStatus), src/ui/person-reliability-ui.ts:126-145 (marriedNameStatus inert, fact name:married; jméno u input-firstname a lastname-label, fromParts GIVN/SURN), src/ui/fact-status.ts:200-203 personMarksLayout originHistory · app:bb1c6f0a src/verify-ui-model.ts verifyFactKind NAME, factOffer (nameOk: features name-status, nebo offline s eid; jinak ve stromu výzkumu nic), PERSON_VERIFY_KINDS NAME, verifyTogetherKind (NAME ↔ BIRT/BAPM/CHR), src/verify.ts NAME_STATUS_FEATURE, researchNameRef · strings.ts verify.kinds.NAME, verify.together · app:837ca7a4 src/ui/verify-person-ui.ts:293-310 verifyCardTipActions nameAtPerson, src/renderer.ts refreshCardStatus, src/data.ts (married name přepsaný → bez stavu) · CHANGELOG.cs.md 3.31.0 „Stav jména“ · research:8b92b3ae features name-status, POST /facts/confirm a /verify s P….N · research:0bbd1d22 src/core/stromapp.ts APP_READS_NAME_STATUS · dirigent:spec/066 K6.3, K6.5 · app:docs/ZADANI_VYZKUM_stav-jmena.md Odpověď aplikace -->

<a id="S7.11"></a>
## S7.11 Verlässlichkeitsmarken in Ausgaben

Dieselbe Marke wie in der Personenkarte ([S7.1](#S7.1)) hat eine Angabe auf der Personenseite, im Familienbuch, auf
den Familienseiten, im gespeicherten HTML und im Geschenk. Die Marke sagt, wer hinter dem Wert steht. Die Regel ist für
alle Orte eine: die Stufe der Angabe; in einem Stammbaum, der die Herkunft der Angaben nicht kennt und Quellen hat,
**Mit Quellen belegt** oder **Ohne Quelle**; sonst keine Marke.

- **Die Legende** **Was die Marken bedeuten** („Die Marke bei einer Angabe sagt, wer hinter dem Wert steht.“) zeigt
  nur die Marken, die die Ausgabe hat:

  | Marke | In der Legende |
  |---|---|
  | **Bestätigt** (✓) | von einem Menschen bestätigt |
  | **Belegt** (●●) | von KI aus einem Eintrag belegt, zwei Leser übereinstimmend |
  | **Belegt** (●○) | von KI aus einem Eintrag belegt, ein Leser |
  | **Wahrscheinlich**, **Möglich**, **Hinweis** | von der Forschung noch nicht belegt (eine Zeile) |
  | **Aus dem Stammbaum** (○○) | aus dem Stammbaum, ungeprüft |
  | **Ohne Quelle** | ohne Quelle |
  | **Mit Quellen belegt** (●●) | durch Quellen belegt |

  Eine Ausgabe mit einem offenen Widerspruch hat dazu die Zeile „Widerspruch: die Quellen stimmen nicht überein; der
  andere Wert und seine Quelle stehen bei der Angabe.“
- **Wo die Marke steht:**
  - **Personenseite** (Fenster und gespeicherte Datei): bei Name, Geburt, Tod, Heirat und den Ereignissen des
    Lebenslaufs, am Wert; die Zeile zur Herkunft der Person und die Legende. Im Fenster der App ist die Marke eine
    Schaltfläche mit Popup (im Ansichtsmodus ohne Aktionen), in der Ausgabe Text mit dem ganzen Satz in der
    Beschriftung. Das Fenster folgt **Einstellungen → Personenkarte → Verlässlichkeit bei Angaben in der
    Personenkarte**. Der Abschnitt **Für Forschende** hat die Gruppe **Belege der Angaben** („Durch Quellen belegt: 12
    von 20 Angaben“), gezählt wie in den Ausgaben;
  - **Familienbuch:** bei den Namen, bei jeder Zeile einer Angabe und bei der Heirat; das Blatt **So liest man dieses
    Buch** ([S7.11.1](#S7.11.1));
  - **Familienseiten:** auf den Personenseiten; die Legende in der Einleitung, die Fußzeile jeder Personenseite
    verweist auf sie;
  - **gespeichertes HTML** (**App mit den Daten**): die Datei trägt die Marken mit sich und zeigt sie nach sich selbst,
    nicht nach den Einstellungen dessen, der sie öffnet ([A7.7](A7-book-pages-and-export.md#A7.7));
  - **Geschenk:** App, Seiten und Buch des Pakets; **Hier beginnen** hat einen Abschnitt mit der Legende
    ([A7.9.4](A7-book-pages-and-export.md#A7.9.4)).
- **Den Schalter Verlässlichkeit der Angaben** hat jede Ausgabe:

  | Ausgabe | Wo | Womit sie beginnt |
  |---|---|---|
  | Personenseite speichern | Zeile **Verlässlichkeit der Angaben** | zuletzt für diesen Stammbaum, sonst aus den Einstellungen |
  | Familienbuch | Zeile **Verlässlichkeit, Notizen und Forschungsdaten** | **Für die Familie** aus den Einstellungen, **Für Forschende** an; wird für den Stammbaum gemerkt |
  | Familienseiten und Seiten des Stammbaums | **Personenseiten** → **Verlässlichkeit der Angaben** | zuletzt, sonst aus den Einstellungen |
  | **Export… › App mit den Daten (HTML)** | **Verlässlichkeit der Angaben** nach **Quellen & Zitate** (nur HTML, nicht das schnelle Speichern) | immer aus den Einstellungen |
  | **Stammbaum verschenken** | Schritt **Inhalt des Pakets**, gilt für das ganze Paket | zuletzt für diese beschenkte Person, sonst aus den Einstellungen; ein Stapel hat einen Wert |

- **Einstellungen:** **Einstellungen → Daten und Datenschutz → Verlässlichkeit der Angaben in Ausgaben**
  (standardmäßig ein): „Buch, Familienseiten, gespeichertes HTML und Geschenk zeigen bei den Angaben, wer
  dahintersteht. In jeder Ausgabe abschaltbar.“ Die Wahl in einer Ausgabe ändert die Einstellungen nicht.
- **Aus:** die Ausgabe hat weder Marken noch Legende. Das gespeicherte HTML und die App im Geschenk schreiben dann
  keine Status, Herkunft, Bestätigungen, Prüfungen und Importe der Angaben in die Datei; Werte und Zitate bleiben.
- **Grenzen:** Poster, GEDCOM, das Kärtchen im Baum, der **Stammbaum-Überblick** und der Fächer ändern sich nicht.
  Das Kärtchen steuert **Belege und Verlässlichkeit** ([S7.2](#S7.2)).
- **Bedienung:** App: **Einstellungen → Daten und Datenschutz → Verlässlichkeit der Angaben in Ausgaben**; der
  Schalter **Verlässlichkeit der Angaben** in der Ausgabe; **Einstellungen → Personenkarte → Verlässlichkeit bei
  Angaben in der Personenkarte** für das Fenster der Personenseite.
- **Gilt seit:** App 3.37.0

<!-- zdroj: app:5c3df607 src/reliability.ts outputFactMark, personFactMarks, partnershipFactMarks · src/ui/fact-status.ts factMarkHtml (okno: button se status tip, out: span s title), outputLegendHtml (jen přítomné klíče, probable/possible/lead jeden řádek, conflict), FACT_MARK_KEYS · src/settings.ts isOutputReliability (!== false) · index.html output-reliability-setting (settings-group-data) · app:df3582fe src/person-page.ts (značka u jména, narození, úmrtí, sňatku, událostí; řádek původu, legenda), src/ui/person-page-ui.ts:1541 (saved?.reliability ?? Nastavení, getPersonPageExport) · app:141fe900 src/book-blocks.ts, src/book-options.ts:114–141 (Pro rodinu reliabilityDefault, Pro badatele true), src/book-memory.ts · app:3ccfe6ca src/family-pages.ts groups.reliability, src/family-pages-html.ts (legenda na úvodu, odkaz v patičce), src/ui/encryption-ui.ts exportReliabilityOn, setupExportReliability (jen html, ne quick), index.html export-content-reliability-row, privacy.ts applyReliability, DataManager.fileReliability · app:001ec1a6 src/ui/gift-tree-ui.ts (krok 4, giftTree.pkg.reliability), src/gift-memory.ts reliability, src/gift-cover.ts (#znacky), e2e browse-mode (bublina bez akcí) · strings.ts reliability.legend.*, legendIntro, help, outputReliability.setting, settingHint, label, book.dlg.reliability, notesRow, familyPages.groups.reliability, giftTree.pkg.reliability, personPage.research.certainty, sourced · SPEC.md 167 · dirigent:spec/167 §1–§4 -->

<a id="S7.11.1"></a>
### S7.11.1 Das Buch: So liest man dieses Buch

Ein Buch mit eingeschalteter Verlässlichkeit hat nach dem **Inhalt** das Blatt **So liest man dieses Buch**: „Bei den
Angaben steht eine kleine Marke, die zeigt, wer hinter dem Wert steht: ein Mensch, der ihn geprüft hat, die Forschung,
die ihn aus einem Eintrag gelesen hat, oder der Stammbaum, aus dem er übernommen wurde.“, die Legende, den Satz „Die
Verweise P1, P2… führen zur Quellenliste am Ende des Buches.“ und die Tabelle **Wie gut der Baum belegt ist**.

- **Die Tabelle** hat die Spalten **Marke**, **Wer hinter der Angabe steht**, **Angaben**, **Anteil** und darüber den
  Satz „Von 120 Angaben im Buch haben 84 eine Quelle (70 %), 12 hat ein Mensch bestätigt.“ Eine Angabe ohne Marke hat
  die Zeile „ohne Marke“.
- **Was gezählt wird:** jede Angabe mit Wert bei den Personen des Buchs: Name, Geburt, Tod und ihre Ereignisse (nicht
  das Geschlecht); Heirat, Scheidung und Ereignisse des Paares, jedes Paar einmal. Platzhalterpersonen werden nicht
  gezählt. „Eine Quelle haben“ heißt, dass die Angabe eine Quelle des Stammbaums zitiert. Dieselben Zahlen gibt das
  Thema **Belege der Angaben** in der Statistik ([A13.7](A13-tree-statistics.md#A13.7)).
- **Widerspruch:** ein offener Widerspruch der Forschung steht nach der Angabe als „◐ Widerspruch: {anderer Wert} in
  P3“, mit den Marken oder mit **Daten für Forschende**.
- **Grenzen:** das Blatt nimmt im Buch eine Seite mehr ein; ohne Verlässlichkeit ist es nicht im Buch.
- **Bedienung:** **Buch und Seiten** → Zeile **Verlässlichkeit, Notizen und Forschungsdaten** → **Verlässlichkeit der
  Angaben**.
- **Gilt seit:** App 3.37.0

<!-- zdroj: app:141fe900 src/book-blocks.ts (howto za obsahem, outputLegendHtml form dl, conflictMark: ctx.marks || ctx.research, bookConflictDot), src/book-options.ts:446 (+1 strana), :500 outline howto · src/reliability.ts reliabilityCounts (all: factsOf bez sex, páry jednou, zástupné ne, sourced = factIsCited, unmarked) · strings.ts book.howto, howtoIntro, howtoSources, proofH, proofSum, proofCols, evidence.conflict, reliability.legend.unmarked · dirigent:spec/167 §3, §6 -->

<a id="S7.11.2"></a>
### S7.11.2 Geschützte Lebende und Personen ohne Quellen in einer Ausgabe

Eine geschützte lebende Person hat keine Marke, auch nicht **Ohne Quelle**: der Schutz hat ihr genommen, woraus die
Marke entstünde. Dasselbe gilt für ein Paar mit ihr.

- **Wo:** Buch, Familienseiten, Personenseite (Fenster und Datei), gespeichertes HTML, Geschenk und eine geöffnete
  Datei, die Lebende schützt (Kärtchen, Popup, Personenseite im Fenster)
  ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Was die Ausgabe nicht trägt:** jede Ausgabe, die Lebende schützt (Export HTML, JSON und GEDCOM, Familienseiten,
  Personenseite, **An Verwandte senden**, Geschenk), lässt bei der geschützten Person und ihrem Paar Status, Herkunft,
  Bestätigungen, Prüfungen und Importe der Angaben weg.
- **Geschenk:** keine Marke hat, wem das Paket die Quellen genommen hat: übrige Lebende mit **Alle Angaben** (ihr Satz
  trägt standardmäßig keine Quellen), eine Ausnahme oder ein Haushalt, deren Satz keine Quellen trägt, und eine
  verstorbene Person, wenn ihr keine Quelle geblieben ist ([A7.9.2](A7-book-pages-and-export.md#A7.9.2)). Wer
  vollständig samt Quellen gezeigt wird, hat Marken. Die App im Paket trägt die Liste solcher Personen mit sich.
- **Die Zahlen** im Buch, in der Statistik und in ihrer CSV zählen geschützte Personen und ihre Paare nicht.
- **Grenzen:** ein Export HTML mit **Alle Angaben** ändert sich nicht: Lebende haben darin Marken.
- **Gilt seit:** App 3.37.0

<!-- zdroj: app:464ff0e5 src/privacy.ts applyLivingPrivacy (namedAsLiving: forgetReliability), CardSignalContext.shielded, src/reliability.ts reliabilityScope · app:c87c1c87 src/reliability.ts OutputMarkOptions.shielded, markShielded (osoba i pár), DataManager.fileShielded, EmbeddedReliability.shielded · app:b13eda85 src/gift-tree.ts giftSourcesTakenIds, src/gift-package.ts · test gift-protected-living-marks-167, protected-living-reliability-167 · dirigent:spec/167 §4 · prace/1205-app-167-opravy, 1205-app-167-darek -->
