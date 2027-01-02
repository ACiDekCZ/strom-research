<a id="S10"></a>
# S10 Häuser

Ein Haus ist ein Ort und eine Hausnummer. Die App setzt Häuser aus den Einträgen des Stammbaums zusammen: aus Geburten,
Heiraten, Volkszählungen, Wohnorten und Todesfällen, bei denen eine Hausnummer steht. Auf Anforderung ermittelt die
Forschung die Geschichte eines Hauses: die Nummern im Lauf der Zeit, die Lage, was mit dem Haus geschah, die Besitzer,
die Bewohner und das Aussehen, jede Angabe mit Quelle und Sicherheit. Das Ergebnis steht in der App im Fenster
**Häuser** und auf der Hausseite, im Buch und in den Familienseiten. Das Kapitel beschreibt die Strom-App 3.33.0 und
die Forschung 1.38.0.

| Was | App | Terminal |
|---|---|---|
| Häuser des Stammbaums | Fenster **Häuser** ([S10.2](#S10.2)), Hausseite ([S10.3](#S10.3)) | `strom house list`, `strom house show` |
| Porträts der Häuser nach Orten | **Galerie** im Fenster **Häuser** ([S10.2.3](#S10.2.3)) | – |
| welche Häuser das Fenster zeigt | **Anzeigen** ([S10.2.4](#S10.2.4)) | – |
| Erforschung eines Hauses | **Haus erforschen…** ([S10.4](#S10.4)) | `strom house request` ([S10.4.1](#S10.4.1)) |
| Erforschung der angezeigten Häuser | **⋯** in der Leiste und beim Ort ([S10.2.5](#S10.2.5)) | `strom house request --town` |
| Personen des Hauses außerhalb des Stammbaums, die verwandt sein können | **· vielleicht verwandt ›**, **Familie außerhalb des Stammbaums finden** ([S10.3.8](#S10.3.8)) | `strom house family find` ([S10.6.6](#S10.6.6)) |
| ein Besitzer oder Bewohner, der schon im Stammbaum ist | **Ist eine Person des Stammbaums…**, **Verknüpfung aufheben** ([S10.3.10](#S10.3.10)) | `strom house family link --same`, `--unlink` ([S10.6.7](#S10.6.7)) |
| Geschichte des Hauses über die Zeit der Familie hinaus | **Weiter zurück**, **Weiter nach vorn** ([S10.3.9](#S10.3.9)) | `strom house extend` ([S10.6.5](#S10.6.5)) |
| eine Quelle, in der das Haus wohl übersehen wurde | **Erneut lesen…**, **Geklärt** in **Was nicht bekannt ist** ([S10.3.11](#S10.3.11)) | `strom house reread` |
| Häuser von selbst | **Forschung für diesen Stammbaum › Hausgeschichte** ([S10.5.1](#S10.5.1)) | **Einstellungen › Hausgeschichte in dieser Forschung** |
| woraus die Geschichte der Häuser geschöpft wird, nach Gebiet | **Forschung für diesen Stammbaum › Quellen zu Häusern** ([S10.5.2](#S10.5.2)) | `strom house sources`, `strom house sources find` |
| eigene Recherche zu einem Haus | **Recherche aus Datei übernehmen…** ([S10.8](#S10.8)) | `strom house import` |
| Gespräch über ein Haus | **Mit Agent besprechen** ([S10.9](#S10.9)) | `strom chat --house` |
| Erzählung über das Haus | ⋯ **Erzählung über das Haus schreiben** ([S10.14](#S10.14)) | `strom house story` |
| Buch und Seiten | Auswahl **Haus**, Kapitel **Häuser** ([S10.10](#S10.10)) | – |
| das Wort eines Menschen zum Haus zwischen App und Forschung | Senden an die Forschung, GEDCOM ([S10.15](#S10.15)) | `strom sync`, `strom intake` |

<!-- zdroj: dirigent:spec/030-historie-domu, spec/145-rozsireni-domu (T1, T2, T5, T6, T7) · app:src/houses.ts, src/ui/houses-ui.ts, src/house-page.ts · research:src/core/houses.ts, src/core/houseauto.ts, src/commands/house.ts, assets/method/house.md · CHANGELOG.cs.md aplikace 3.33.0, výzkum 1.38.0 „Historie domů“, „Výzkum domu“ -->

<a id="S10.1"></a>
## S10.1 Ein Haus: Ort und Nummer

Ein Haus wird an Ort und Hausnummer erkannt. Die App speichert Häuser nicht, sie setzt sie aus den Einträgen des
Stammbaums zusammen. Zu einem Haus gehört eine Person, die darin eine Geburt, Heirat, Volkszählung, einen Wohnort oder
Tod hat. Gespeichert wird nur, was ein Mensch zum Haus gesagt hat: Hausname, Zusammenführen und Trennen von Häusern,
Lage und für Ausgaben freigegebene Ereignisse.

- **Haus mit Geschichte:** im Haus lebten mindestens **2 Generationen** (Elternteil und Kind), **oder** die Einträge
  des Hauses umfassen mindestens **30 Jahre**. Partner sind eine Generation. „Eine Familie N Jahre“ ist die längste
  Spanne einer verbundenen Familie (mindestens zwei Personen).
- Beim Haus steht die Folge der Nachnamen der Männer im Lauf der Zeit („Horák → Vlk → Horák“) und das Etikett
  **eingeheiratet**: die Person wurde nicht im Haus geboren und ist Partner eines Menschen aus dem Haus. Bei einer
  Person ohne bekanntes Geschlecht steht kein Etikett.
- Die Forschung führt ein Haus als Datensatz `A…` (`A0001`). Der Datensatz entsteht mit dem ersten Eintrag oder der
  ersten Aufgabe. Bis dahin ist das Haus nur in den Angaben des Stammbaums.
- **Grenzen:**
  - das Fenster **Häuser** und alles rund um Häuser gibt es nur in einem Stammbaum mit mindestens einem Haus mit
    Nummer;
  - Platzhalterpersonen (Personen ohne Angaben, nur als Stellvertreter) zählen nicht zum Haus;
  - in der Forschung muss der Ort des Hauses ein Ort der Forschung sein ([R4](R4-places.md)), sonst schreibt die
    Forschung zum Haus nichts und rät zu `strom place add`.
- **Gilt seit:** App 3.33.0, Forschung 1.38.0

<!-- zdroj: app:src/houses.ts houseOfFact, collectHouses, LIVED_FACT_KINDS, houseIdOf, isOverThreshold (HOUSE_THRESHOLD_GENERATIONS 2, HOUSE_THRESHOLD_YEARS 30), generationsOf, familyYearsOf, marriedInOf, hasNumberedHouse · StromData.houses (datová verze 27) · dirigent:spec/030 rozhodnutí 26. 11. · research:src/core/model.ts House (A…), src/core/houses.ts recordOf (house.town), townRecord · commity app 94ed2240, research dea67112, 54ed35c7 -->

<a id="S10.1.1"></a>
### S10.1.1 Wie eine Hausnummer gelesen wird

Die Hausnummer wird aus dem Ort der Angabe und dem Feld Hausnummer oder Adresse genommen. Kennzeichnungen vor der
Nummer zählen nicht: „16“, „čp. 16“, „č. p. 16“, „č.p.16“, „Nr. 16“, „Haus Nr. 16“, „House No. 16“ und „nr domu 16“
sind dasselbe Haus.

- „Bělokamen čp. 16“ ist der Ort Bělokamen und das Haus 16; „Bělokamen, Kopřivná 12“ ist ein Haus nach Straße; „Lhota,
  okres Horní, čp. 3“ ist der Ort „Lhota, okres Horní“. Ein bloßes „Bělokamen 16“ ist nur dort ein Haus, wo auch das
  Fenster **Orte** die bloße Nummer anbietet; „Praha 5“ ist kein Haus (die Nummer gehört zum Ortsnamen).
- Die Straße wird ohne diakritische Zeichen und ohne Groß- und Kleinschreibung verglichen. „13/2“ ist eine Nummer.
- Häuser eines Ortes stehen der Reihe nach: Nummern (4, 12, 12a, 13/2, 100), dann Häuser nach Straße, dann die übrigen.
- **Grenzen:**
  - ohne Nummer („mlýn“, „Kopřivná“) entsteht kein Haus;
  - „12a“ und „12 a“ sind zwei Häuser; zusammenführen kann sie ein Mensch ([S10.1.2](#S10.1.2));
  - die Evidenznummer hat keine eigene Reihe: „č. ev. 5“ ist dasselbe Haus wie „čp. 5“.
- **Gilt seit:** App 3.33.0, Forschung 1.38.0
- **Ab Forschung 1.38.0:** früher auf zwei Arten geschriebene Häuser bringt `strom fixes house-numbers` in Ordnung
  ([S10.12](#S10.12)).
- **Ab Forschung 1.40.0:** eine Adresse aus dem Stammbaum der App, in die Forschung übernommen, liest auch „dom nr 31“,
  „No 31“ und „№ 31“ als Haus 31, nicht als weiteres Haus daneben. „No“ und „Nr“ ohne Punkt sind eine Kennzeichnung
  nur vor einer Nummer („Nordweg 5“ bleibt eine Straße).
- **Ab App 3.40.0 (Forschung 1.45.0):** ein Staat allein ist kein Ort („Polen, Tykocin“ ist nicht das Haus Tykocin
  im Ort Polen, „Polen, Nr. 12“ mit der Kennzeichnung einer Hausnummer weiterhin schon), und die Forschung erkennt ein
  Haus wie die App am ganzen Ort, sodass zwei Orte eines Staates mit derselben Nummer zwei Häuser sind.

<!-- zdroj 3.40.0: app:2a1592c4 src/streets.ts splitStreet (stát jen se značkou čísla), src/terms/streets.json states · research:89130d1d src/core/houses.ts (klíč z celého místa jako placeKey aplikace, starý klíč v keys, joined), src/core/streets.ts splitStreet, assets/terms/streets.json states · CHANGELOG.cs.md 3.40.0 Drobné opravy, výzkum 1.45.0 Opravy -->
<!-- zdroj: app:src/places.ts townOfPlace, houseKey, houseOrder, compareHouses (466–545) · research:src/core/house.ts houseKey, HOUSE_WORDS · 1.40.0: research:c3f8ab81 src/core/import.ts houseOf (dom nr, No/Nr bez tečky jen před číslem, №), test/unit/import-house-of.test.ts · nález: ev. č. bez vlastní řady (app), „12a“ ≠ „12 a“ -->

<a id="S10.1.2"></a>
### S10.1.2 Nummern im Lauf der Zeit, Zusammenführen und Hausname

Hausnummern haben sich früher geändert. Ein Haus hat deshalb eine Liste von Nummern: aus den Einträgen des Stammbaums
und von der Forschung. Eine ältere Nummer steht in Klammern („(früher 12)“). Einträge aus der Zeit vor einer
bestätigten Umnummerierung sind nur wahrscheinlich.

- Eine **Umnummerierung** schlägt die Forschung nur vor („Vorschlag der Forschung: dasselbe Haus vor der
  Umnummerierung“). Ein Mensch bestätigt sie (**Bestätigen**) oder lehnt sie ab (**Nicht dasselbe Haus**). Die Antwort
  „nicht dasselbe Haus“ wird der Forschung nie wieder geschickt.
- **Mit anderem Haus zusammenführen…** verbindet zwei Einträge eines Hauses (angeboten werden Häuser desselben Ortes).
  **Es ist ein anderes Haus…** trennt eine Nummer ab, die nicht zum Haus gehört; bei einer Forschung, die das kann,
  lässt sich der Forschung gleich die Antwort „nicht dasselbe Haus“ senden. Die Zusammenführung gilt nur für das
  Häuserverzeichnis und die Hausseite; Angaben zu Personen ändern sich nicht. Jedes Zusammenführen und Trennen ist ein
  Schritt **Rückgängig** und geht in den Änderungsverlauf.
- Der **Hausname** (höchstens 80 Zeichen) wird auf der Hausseite geschrieben. Einen Namen von einem Menschen
  überschreibt die Forschung nicht.
- **Grenzen:**
  - Umnummerierung, Lage und „nicht dasselbe Haus“ bestätigt nur ein Mensch (in der App, im Terminal oder in einem
    Systemfenster), nie der Agent;
  - eine Angabe, die ein Mensch bestätigt oder gegeben hat, überschreibt die Forschung nicht; eine neue Angabe der
    Forschung kommt daneben;
  - beim Zusammenführen von Stammbäumen wird das Wort zu den Häusern übernommen; in GEDCOM gehen nur Hausname und
    Zusammenführung ([S10.11](#S10.11)).
- **Bedienung:** App: Hausseite → **Nummern im Lauf der Zeit** → **Bestätigen** / **Nicht dasselbe Haus**; ⋯ des
  Hauses → **Mit anderem Haus zusammenführen…**, **Es ist ein anderes Haus…**, **Hausname…**. Terminal:
  `strom house confirm <Haus> renumber|location|not-same`.
- **Gilt seit:** App 3.33.0, Forschung 1.38.0
- **Ab App 3.35.0:** das Fenster **Häuser** zeigt „(früher …)“ nur bei einer Nummer, die sich von der heutigen
  unterscheidet. Eine Nummer, die die Forschung ohne Straße schreibt („2“ beim Haus „Jalovcová 2“), ist dieselbe
  Nummer.
- **Ab App 3.37.0 und Forschung 1.42.0:** GEDCOM trägt auch Trennung, Lage, das Ausblenden der Lage von Hand und
  freigegebene Ereignisse; die Forschung liest sie als Wort eines Menschen und führt ein abgetrenntes Haus nie wieder
  mit dem Haus zusammen ([S10.15](#S10.15)).

<!-- zdroj: app:src/houses.ts withResearchNumbers · src/ui/houses-ui.ts merge, split (houses.splitSend jen s house.confirm) · DataManager.setHousesUserData (Zpět, záznam změn) · src/ui/house-page-ui.ts startHouseNameEdit (80 znaků) · 3.35.0: app:07f6de9e src/places.ts sameHouseNumber, src/houses.ts, src/houses-view.ts · src/ged-houses.ts keepHouses · strings.ts houses.was, merge, mergeNote, split, splitSend, farmName · research:src/core/houses.ts confirmHouse (HOUSE_CONFIRMS renumber, location, notSame), replaceHouseItem (house.confirmed) · src/commands/house.ts confirm (člověk, STROM_FOR_APP) · commit app 94ed2240 -->

<a id="S10.2"></a>
## S10.2 Das Fenster Häuser

Das Fenster **Häuser** zeigt die Häuser des Stammbaums nach Orten. Oben steht der Satz „Häuser nach den Einträgen im
Stammbaum. Hausnummern haben sich früher geändert; Einträge aus der Zeit vor einer bestätigten Umnummerierung sind nur
wahrscheinlich.“ und die Schaltfläche **Begriffe** mit einem Glossar (Hof, Häusler, Ausgedinge, Inwohner, Gesinde,
Hausnummer).

- **Leiste:** **Anzeigen** (ab App 3.40.0: Häuser der Vorfahren, Häuser einer Linie, **Alle Häuser**,
  [S10.2.4](#S10.2.4)); Suche **Ort, Nummer, Nachname suchen** (eine beliebig geschriebene Nummer findet das
  Haus, Namen auch Geburts- und Ehenamen, ohne diakritische Zeichen); Ortschip **Ort: …**; **Nur mit Geschichte**;
  **Erforscht** (nur mit einer Forschung, die Häuser sendet); **Sortieren**: **Nummer**, **Älteste**, **Meiste
  Personen**, **Zuletzt erforscht** (nur mit Forschung). Zusammenfassung „{N} Häuser in {M} Orten“.
- **Orte** stehen nach der Zahl der Häuser, dann nach Namen; beim Ort der Bezirk (aus den Orten der Forschung), die
  Zahl der Häuser mit Geschichte, der Hausnummern und der Personen.
- **Zeile eines Hauses:** Nummer (und ältere Nummer), Hausname, Jahre, Folge der Nachnamen, „N Personen · N
  Generationen“, Etiketten der Einheirat und Stand der Forschung ([S10.4](#S10.4)). Häuser mit Geschichte
  ([S10.1](#S10.1)) stehen oben; die übrigen in der Gruppe **Weitere Häuser (N)** („unter der Schwelle von 2
  Generationen oder 30 Jahren“). Geladen wird in Schritten von 40 Häusern (**Weitere anzeigen**).
- **Erzählung und Aussehen in der Zeile** (ab App 3.35.0, mit Forschung 1.40.0 oder neuer): unter dem Stand der
  Forschung höchstens eine gedämpfte Marke für die Erzählung ([S10.14](#S10.14)) und eine für das Aussehen des Hauses
  ([S10.7](#S10.7)):
  - Erzählung: **Erzählung** (freigegeben), **Erzählung – Entwurf**, **Erzählung in der Warteschlange**, **Erzählung
    wird geschrieben**;
  - Aussehen: **Aussehen** (bekannt), **Aussehen – unbekannt**, **Aussehen in der Warteschlange**, **Aussehen wird
    gesucht**;
  - eine lebende Aufgabe geht dem Geschriebenen vor (Entwurf und laufende Aufgabe: **Erzählung wird geschrieben**);
    eine Aufgabe, die auf einen Menschen wartet oder zurückgestellt ist, gilt als **in der Warteschlange**;
  - eine Aufgabe zum Aussehen, die die Zeile schon mit dem Stand **in der Warteschlange: Aussehen des Hauses** nennt,
    gibt keine zweite Marke; ein Haus ohne Erzählung und Aussehen hat keine Marke, mit einer älteren Forschung keines.
    Filter und Sortierung des Fensters ändern sich nicht. Die Angaben kommen aus der Häuserliste der Forschung
    ([S10.12](#S10.12)).
- **Aufgeklapptes Haus:** Wissenswertes (eine Familie N Jahre, Zahl der Nummern, ältester Eintrag), Einträge der
  Personen (8, dann „und N weitere Einträge…“) und **Hausseite ›**. Ein Klick auf eine Person schließt das Fenster und
  zeigt die Person im Stammbaum.
- **⋯ beim Haus:** **Hausseite**, **Auf der Karte**; Aktionen der Forschung ([S10.4](#S10.4), [S10.9](#S10.9)), auch
  bei einem Haus unter der Schwelle; **Mit anderem Haus zusammenführen…** und **Es ist ein anderes Haus…**
  ([S10.1.2](#S10.1.2)). Ab App 3.40.0 in Gruppen (im Fenster **Häuser** und auf der Hausseite): die Hauptaktion der
  Forschung zum Haus ([S10.4](#S10.4)); weitere Aktionen der Forschung (**Lage des Hauses suchen**, nicht bei einem
  Haus in der Warteschlange, in Arbeit oder mit nicht gefundener Lage; Porträt; Übernahme eines Bildes auf der
  Hausseite; **Erzählung über das Haus schreiben** bei einem erforschten Haus; **Lage von Hand bestimmen…**,
  [S10.6.4](#S10.6.4); **Mit Agent besprechen**); Material und eigene Recherche; zuletzt Änderungen des Stammbaums.
- **Grenzen:** leere Auswahlen sagen, warum („Kein Haus hat eine Geschichte über 2 Generationen oder 30 Jahre.“, „Noch
  kein Haus ist erforscht.“).
- **Bedienung:** App: **Aktionen › Stammbaum › Häuser…** und in **Stammbäume verwalten** ⋯ beim geöffneten Stammbaum
  (nach Orte); **Häuser ›** in **Forschung für diesen Stammbaum**; **Häuser im Ort ›** im Fenster **Orte** und in der
  Sprechblase eines Hauses auf der Karte (öffnet das Fenster mit dem Ortschip); **‹ Häuser** von der Hausseite.
- **Gilt seit:** App 3.33.0; Marken für Erzählung und Aussehen 3.35.0
- **Ab App 3.38.0 (Forschung 1.43.0):** bei der Hausnummer steht ein kleines gedämpftes Häuschen, wenn das Haus selbst
  ein Bild seines Aussehens hat ([S10.7](#S10.7)); Beschriftung „Bild vom Aussehen des Hauses“. Die Suche findet ein
  Haus auch nach dem Code des Hauses in der Forschung (`a0043` und `A0043`). Mit einer älteren Forschung ohne Marke und
  ohne Suche nach dem Code.
- **Ab App 3.39.0:** die Zeile eines Hauses zeigt ein kleines Hausporträt ([S10.3.5](#S10.3.5)); das Häuschen bei der
  Nummer bedeutet ein in der Forschung gespeichertes Foto des Hauses, nur bei einem Haus ohne Porträt. Ein Ort mit
  einem Haus mit Lage hat **Auf der Karte** ([S10.2.1](#S10.2.1)). Ein Ort mit Häusern ohne Porträt hat in einem
  bearbeitbaren Stammbaum mit Forschung **⋯** beim Namen: **Porträts suchen** und **Manuelle Aufgaben anlegen:
  Panorama-Schnappschüsse** ([S10.3.6](#S10.3.6)). Davor stehen **Lage der Häuser suchen**, **Geschichte der Häuser
  ermitteln…** und **Erzählungen über die Häuser schreiben** ([S10.2.2](#S10.2.2)).
- **Ab App 3.40.0:** **Galerie** im Kopf des Fensters und beim Ort öffnet die Galerie der Hausporträts
  ([S10.2.3](#S10.2.3)). Das Fenster öffnet sich auf den Häusern der Vorfahren der Person in der Mitte des Stammbaums
  (**Anzeigen**, [S10.2.4](#S10.2.4)); Aktionen der Forschung für mehrere Häuser nehmen nur die angezeigten Häuser
  ([S10.2.5](#S10.2.5)). Ein aufgeklapptes Haus zeigt die Erforschung des Hauses: den Stand, die Hauptaktion
  ([S10.4](#S10.4)), einen gedämpften Satz, was die Forschung tun wird (bei einem Haus unter der Schwelle, dass die
  Forschung es nicht von selbst nimmt; bei einem Haus, das die Forschung nicht kennt, warum), eine nicht gefundene
  Lage mit **Lage von Hand bestimmen…** ([S10.6.4](#S10.6.4)) und weitere Aktionen der Forschung als Links. Eine
  einfache Zeile unter der Schwelle zeigt den Stand des Hauses, wenn die Forschung es erforscht oder fertig hat.
- **Vielleicht verwandt in der Liste** (ab App 3.40.0, mit Forschung 1.45.0): ein Haus mit möglichen Verwandten
  außerhalb des Stammbaums ([S10.3.8](#S10.3.8)) trägt das Etikett **vielleicht verwandt N**, in der Zeile (auch in
  einer einfachen unter der Schwelle) und auf der Kachel der Galerie. Es zählen nur offene Hypothesen, nicht verworfene
  oder entschiedene. Der Filter **Mit möglichen Verwandten** in der Leiste lässt nur solche Häuser, auch die unter der
  Schwelle; gibt es keine: „Kein Haus hat mögliche Verwandte außerhalb des Stammbaums.“ Eine gespeicherte Galerie hat
  das Etikett nicht.

<!-- zdroj možná rodina N: app:0acb4ae3 src/houses-view.ts HouseFamilyOf (summary.family), housesActionScope, src/ui/houses-ui.ts renderHousesFamilyChip, houseFamilyTagHtml, src/houses-gallery-html.ts (jen mode app) · strings.ts houses.familyOnly, familyTag, emptyFamily · dirigent:spec/145 T34 -->

<!-- zdroj: 3.40.0: app:fdff31f0 src/ui/houses-ui.ts openHouseRowMenu (skupiny: hlavní akce, další akce výzkumu, materiál a rešerše, změny stromu; poloha ne při queued/running/nenalezeno), app:406c7e7a src/ui/house-state-ui.ts (výzkum v rozbaleném řádku: stav, hlavní akce, tichá věta, nenalezená poloha, odkazy; jednoduchý řádek pod prahem se stavem running/done) · CHANGELOG.cs.md 3.40.0 -->
<!-- zdroj: app:b9a5ad6c src/ui/houses-ui.ts (summary.lookImage, house.lookImage; plný i jednoduchý řádek), strings.ts houses.lookImage · app:b8cfeb67 src/houses-view.ts (hledání podle id záznamu domu z GET /houses) -->

<!-- zdroj: 3.35.0: app:56f6db78 src/ui/house-state-ui.ts houseStoryLookHtml (jedna značka na druh, task před status, waiting/held → queued, úkol podoby se stavem řádku queued bez druhé značky), src/house-bridge.ts rowWork (neznámá hodnota nic), src/research-link.ts house.storyState · strings.ts houses.st.story, storyDraft, storyQueued, storyRunning, look, lookUnknown, lookQueued, lookRunning · e2e/houses-research.spec.ts · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T12 -->
<!-- zdroj: app:src/ui/houses-ui.ts (lišta, obce, řádek, HOUSES_BATCH 40, openHouseRowMenu, akce výzkumu i pod prahem 96c78f0a) · src/houses-view.ts (hledání) · src/ui/tree-actions.ts housesRows (isActive && hasNumberedHouse, 0c97014e) · strings.ts houses.menu, intro, terms, searchPh, townOnly, onlyHistory, researchedOnly (169c35b0), sortLabel, sortNumber, sortOldest, sortPeople, sortResearched, count, townMeta, more, moreWhy, emptyHistory, emptyResearched, townHouses, pageItem · nález N3: okno i u adresy s ulicí a číslem -->

<a id="S10.2.1"></a>
### S10.2.1 Häuser eines Ortes auf der Karte

Ein Ort im Fenster **Häuser**, der mindestens ein Haus mit Lage hat, hat bei der Überschrift **Auf der Karte**. Das
öffnet die **Karte** auf den Häusern des Ortes: der Ausschnitt liegt auf ihnen, die Häuser des Ortes sind
hervorgehoben und die Häuser anderer Orte gedämpft.

- Über der Karte steht ein Streifen „Häuser von Lhota“ mit „3 Häuser ohne Lage ›“ (zurück zum Ort im Fenster
  **Häuser**) und **×** (**Ortsansicht schließen**).
- Die Ebene **Häuser der Familie** wird nur für diese Ansicht eingeschaltet; die gespeicherte Wahl der Ebenen ändert
  sich nicht. Die Ansicht endet mit **×**, durch Ausschalten der Ebene, durch **Migration im Zeitverlauf** oder durch
  eine andere Ansicht.
- **Bedienung:** **Aktionen › Stammbaum › Häuser…** › **Auf der Karte** bei der Überschrift des Ortes.
- **Gilt seit:** App 3.39.0

<!-- zdroj: app:59d37588, 7bd0d4bf, 9d9fbfeb src/ui/houses-ui.ts (Na mapě u nadpisu obce s domem s bodem), mapa: pohled obce (výřez, zvýraznění, vrstva Rodinné domy jen pro pohled) · strings.ts houses.townOnMapAria, townMapTitle, townMapWithout, townMapList, townMapClose · CHANGELOG.cs.md 3.39.0 „Všechny domy obce na mapě“ · dirigent:spec/145 T13 -->

<a id="S10.2.2"></a>
### S10.2.2 Häuser eines Ortes auf einmal: Lage, Geschichte, Erzählung

Ein Ort im Fenster **Häuser** hat in einem bearbeitbaren Stammbaum mit Forschung im **⋯** beim Namen Aktionen für alle
seine Häuser auf einmal, in dieser Reihenfolge: **Lage der Häuser suchen**, **Geschichte der Häuser ermitteln…**,
**Erzählungen über die Häuser schreiben**, **Porträts suchen** und **Manuelle Aufgaben anlegen:
Panorama-Schnappschüsse** ([S10.3.6](#S10.3.6)). Jede steht nur im Menü, wenn die Forschung sie kann; die ersten vier
erledigt der Agent der Forschung (Marke KI), die Aufgaben gehen über die Brücke ohne Terminalfenster.

- **Zuerst eine Vorschau:** die Forschung zählt, was sie tun würde, und schreibt nichts. Der Dialog („Lage der Häuser
  suchen · Lhota“) sagt, wie viele Häuser die Arbeit bekommen, einschließlich der Häuser, die schon eine Aufgabe in
  der Warteschlange haben („2 Häuser haben schon eine Aufgabe in der Warteschlange.“), wie viele neue
  Forschungssitzungen es werden, wie lange etwa und den Preis in USD, nur wenn er gemessen ist. Darunter
  **Ausgelassen:** mit Gründen und Anzahlen. Erst **Suchen** / **Geschichte ermitteln** / **Schreiben** schreibt die
  Aufgaben; eine Meldung sagt dann, wie viele Häuser in der Warteschlange sind („Hausgeschichte in der Warteschlange:
  3 Häuser.“).
- **Welche Häuser welche Aktion nimmt:**
  - **Lage der Häuser suchen:** Häuser ohne Lage ([S10.6.3](#S10.6.3)). Ausgelassen wird ein Haus, dessen Lage schon
    bekannt ist; ein Haus, das früher nicht gefunden wurde, seitdem ohne Neues; und ein Haus, dessen Geschichte in der
    Warteschlange wartet (sie sucht auch die Lage);
  - **Geschichte der Häuser ermitteln…:** benachbarte Häuser einer Familie werden zusammen bearbeitet wie bei einem
    Haus ([S10.4](#S10.4)). Ausgelassen wird ein Haus mit fertiger Geschichte (erneut nur einzeln). Die Wahl **An die
    Spitze der Warteschlange** ist angehakt; ohne sie gehen die Aufgaben in der üblichen Reihenfolge der
    Warteschlange;
  - **Erzählungen über die Häuser schreiben:** Häuser mit fertiger Geschichte und ohne Erzählung ([S10.14](#S10.14)).
    Ausgelassen wird ein Haus, dessen Geschichte noch nicht erforscht ist, ein Haus, das schon eine Erzählung hat
    (neue Fassung einzeln), und ein Haus ohne Eintrag;
  - Lage und Erzählung kommen immer an die Spitze der Warteschlange der Forschung. Jede Aktion lässt ein Haus aus, das
    die Forschung nicht kennt, und einen Ort statt eines Hauses.
- **Nichts zu tun:** statt des Dialogs nur eine Meldung mit den Gründen, jeder als eigener Satz mit Anzahl („Kein Haus
  des Ortes ist bereit für eine Erzählung. Geschichte noch nicht erforscht: 2.“). Es ist kein Fehler.
- **Grenzen:** in einer Anforderung höchstens 100 Häuser; einen Ort mit mehr Häusern sendet die App in Teilen. Die
  Übernahme eines Hausbildes und das Einfügen eines Schnappschusses aus der Zwischenablage gibt es nur bei einem
  einzelnen Haus ([S10.3.6](#S10.3.6)).
- **Bedienung:** App: **Aktionen › Stammbaum › Häuser…** › **⋯** beim Namen des Ortes. Terminal: `strom house locate
  --town <Ort>`, `strom house request --town <Ort>` (`--next` an die Spitze der Warteschlange), `strom house story
  --town <Ort>`; statt `--town` lassen sich Häuser aufzählen. Der Befehl zeigt zuerst, was er tun wird, und fragt;
  `--yes` überspringt die Frage.
- **Ab App 3.40.0:** die Aktionen nehmen nur die Häuser des Ortes in der Ansicht **Anzeigen**, die die Chips
  durchlassen, und tragen ihre Anzahl: **Lage der Häuser suchen (N)**, **Häuser des Ortes erforschen (N)…** (früher
  **Geschichte der Häuser ermitteln…**; Schaltfläche **Erforschen**, die Erforschung der Häuser ermittelt Geschichte,
  Lage und Aussehen), **Erzählungen über die Häuser schreiben (N)**, **Porträts suchen (N)**; mit **Auch Häuser unter
  der Schwelle (N)** und „Viel Arbeit“ ab 20 Sitzungen wie bei den angezeigten Häusern ([S10.2.5](#S10.2.5)).
- **App neuer als 3.42.0:** statt **Häuser des Ortes erforschen (N)…** heißt es **Nicht erforschte erforschen (N)…**
  ([S10.2.5](#S10.2.5)).
- **Gilt seit:** App 3.39.0, Forschung 1.44.0; App 3.40.0: nur Häuser der Ansicht, Anzahlen, neue Namen

<!-- zdroj: app:2cf8bb41 src/ui/houses-ui.ts houseTownMenuItems (HOUSE_MANY_ORDER, houseManyFeature, housesReadOnly, isBrowse; AI značka researchBridgeActionLabel), askTownHousesMany (preview: true → showConfirm s body/alive/cost/queueTop, list skippedLead, checkbox top jen request, pak bez preview; none → toast), src/house-bridge.ts requestHousesMany (house.locate, house.requestMany, house.storyMany; po částech nad 100) · app:8e2e606d houseManyNoneText (reasonSentence) · strings.ts houses.many.* (locate, request, story, title, body, alive, cost, queueTop, top, topHint, go, skippedLead, reason, reasonSentence, none, toast) · research:618edd3f, cf8a5f9c src/commands/house.ts bulkHouses (locate|request|story, --town nebo domy, HOUSE_BULK_MAX = HOUSE_FIND_MAX 100, top = kind ≠ request || --next, previewHouses, --yes) · CHANGELOG.cs.md 3.39.0 „Dohledání portrétu domu a domy obce najednou“, research CHANGELOG 1.44.0 „Where the house stands“ · dirigent:spec/145 T18 -->

<a id="S10.2.3"></a>
### S10.2.3 Häusergalerie

Die **Häusergalerie** zeigt die Hausporträts ([S10.3.5](#S10.3.5)) nach Orten, in der Reihenfolge des Fensters
**Häuser**: Orte nach der Zahl der Häuser, dann nach Namen; im Ort die Häuser in der Reihenfolge der Liste, Häuser
unter der Schwelle ([S10.1](#S10.1)) erst nach den übrigen. Ein Haus ohne Porträt, das eine gespeicherte Ansicht von
oben hat, zeigt diese.

- **Was sie zeigt:** oben „12 Häuser mit Bild in 3 Orten“ (bei einem Ort „5 von 7 Häusern mit Bild“). Ein Ort ohne
  Haus mit Bild ist nicht in der Galerie; die ganze Galerie zählt solche Orte („Weitere Orte ohne Hausbilder: 2“).
  Unter dem Ort „2 Häuser ohne Bild“ und in einem bearbeitbaren Stammbaum **Häuser des Ortes durchgehen**. Eine
  Galerie ohne Bild: „Noch kein Haus hat ein Bild.“ mit **Häuserliste öffnen**.
- **Vergrößerung:** ein Klick auf eine Kachel öffnet das Bild groß mit ‹ › (auch Pfeiltasten und Wischen), mit der
  Hausnummer, dem Hausnamen in Anführungszeichen, Autor und Quelle und mit **Hausseite ›**; zurück von dort führt zur
  selben Kachel. Das große Bild ist ein eigenes Foto (höchstens 1600 px, ganz), sonst das Bild der Forschung, aus dem
  das Porträt entstand (Vorschau 512 px, wenn die Forschung läuft), sonst das Porträt, höchstens in doppelter Größe.
- **Hausname** unter der Kachel öffnet die Hausseite über der Galerie (auch mit der Eingabetaste). **‹ Häusergalerie**
  bringt die Galerie an dieselbe Stelle mit der gewählten Kachel zurück; **Hausseite ›** aus der Vergrößerung ebenso.
  Ein Klick auf das Bild vergrößert es weiterhin. Das gilt auch im Ansichtsmodus. Die gespeicherte Galerie hat die
  Namen als Text (Hausseiten sind darin nicht); in der Galerie der Familienseiten führt die Hausnummer zur Hausseite.
- **Drucken** und **HTML speichern:** das Speichern ergibt eine Datei mit Galerie und Vergrößerungen, ohne Hausseiten
  („Eine Datei: Galerie und Vergrößerung. Hausseiten sind nicht enthalten.“). In einem Stammbaum mit Bildern nur für
  private Nutzung hat der Dialog **Häusergalerie speichern** den Schalter **Auch private Bilder** (standardmäßig aus,
  [S10.7.4](#S10.7.4)).
- **Was die Datei auslässt:** die Datei hat nur die Häuser, die die Ausgaben zeigen ([S10.10](#S10.10)): ein Haus nur
  lebender Personen oder von Menschen der letzten rund 100 Jahre und ein Haus unter der Schwelle sind nicht darin. Ein
  Haus, das die Ausgaben schützen, ist darin ohne Hausnamen. Jedes Haus hat das Bild wie seine gespeicherte Seite: ein
  privates Bild nur mit **Auch private Bilder**, sonst die Ansicht von oben, sonst ist das Haus nicht in der Datei.
- **Familienseiten:** sie haben unter dem **Häuserregister** die Seite **Häusergalerie**, wenn der Satz eine Hausseite
  mit Bild enthält. Sie hat dieselben Häuser und dieselben Bilder wie die Hausseiten des Satzes, also auch denselben
  Schutz Lebender ([S11](S11-protecting-living-people.md)); mit **Fotos und Porträts** auf **Ohne**, mit **Nur eine
  Erwähnung des Hauses, ohne seine Seiten** und mit **Ohne Häuser** hat der Satz sie nicht. Zu ihr führen die Zeile
  „Häusergalerie › 3 Häuser mit Bild“ im Häuserregister und **Häusergalerie ›** auf einer Hausseite mit Bild; die
  Hausnummer in der Galerie ist ein Link zur Hausseite. In der Datei hat jedes Haus eine Vergrößerung (‹ ›,
  Pfeiltasten, Wischen, **Schließen**, **Hausseite ›**). Geschenk, gespeichertes HTML und ZIP bekommen sie mit dem
  Satz.
- **Karte:** die Sprechblase eines Hauses mit Porträt zeigt es als Streifen unter der Überschrift; ein Klick öffnet es
  groß wie in der Galerie, nur mit diesem Haus (Name, Quelle, **Hausseite ›**, ohne Zähler). Ein Haus ohne Porträt hat
  keinen Streifen.
- **Grenzen:** **Häuser des Ortes durchgehen** nur in einem bearbeitbaren Stammbaum, nicht in einem schreibgeschützten
  Stammbaum und nicht im Ansichtsmodus. Eine geöffnete Galerie fügt eine Kachel hinzu oder nimmt sie weg, wenn das
  Porträt eines Hauses gespeichert oder entfernt wird.
- **Bedienung:** App: **Aktionen › Stammbaum › Häuser…** › **Galerie** im Kopf des Fensters und **Galerie** beim Ort
  (auf dem Telefon im **⋯** des Ortes); Hausseite › **Häusergalerie ›** unter dem Porträt (Galerie des Ortes des
  Hauses mit seiner Kachel, **Alle Orte**); **Für die Familie › Familienseiten** › **Häuserregister** ›
  **Häusergalerie ›**; Sprechblase des Hauses auf der Karte.
- **Gilt seit:** App 3.40.0
- **Ab App 3.44.0:** ein Bild, das nur in der Forschung liegt, zeigt die Galerie in der App, druckt und speichert es
  aber nicht: im Druck steht dafür ein Häuschen. Hat die Galerie kein anderes Bild, wird die Datei nicht gespeichert:
  „Die Galerie hat kein Bild, das in die Datei kommt. Bilder, die nur in der Forschung liegen, werden in der App
  lediglich angezeigt.“

<!-- zdroj 3.44.0: app:2a9c0b0be · strings.ts houses.gallery -->
<!-- zdroj: app:6b7c7a19 src/houses-gallery.ts galleryModel (pořadí seznamu Domy, pod prahem za, pohled shora O1, restTowns), galleryZoomSource (vlastní 1600 px, náhled výzkumu 512 px, capTwice), galleryOutputModel (jen domy se stránkou ve výstupu, obrázek houseFilePortrait) · 72e6e9b7 src/ui/houses-gallery-ui.ts (Galerie v hlavičce a u obce, Galerie domů › na stránce domu, zvětšení ‹ › šipky přejetí, Stránka domu ›, walk jen editable, Tisk, Uložit HTML s gallery-private), houses-gallery-html.ts · 5f1cd82a src/family-pages*.ts (PageKind housesGallery, galerie-domu, řádek rejstříku, Galerie domů › na stránce domu, zvětšení v souboru, zoomFamilyPagesGallery) · e24983d1 (telefon: ⋯ obce) · e35425c3 galleryFileModel (outputHouses, protectedHouseIds; prázdná galerie bez restTowns) · 551d27a8 mapa: galleryItemOf, pruh v bublině domu · strings.ts houses.gallery.* (action, title, lede, ledeTown, missing, restTowns, empty, openList, houseLink, saveTitle, saveFile, indexLine), houses.street.walk, houses.portrait.privateOut, familyPages.galleryTitle, townAll · CHANGELOG.cs.md 3.40.0 „Galerie domů“, „Portrét domu na mapě“ · dirigent:spec/145 T29 -->
<!-- zdroj jméno domu: app:cc1a7c21 src/ui/houses-gallery-ui.ts housesGalleryOpenPage (pageScroll, pageFromName), housesGalleryReturn (stejné místo, vybraná dlaždice, fokus na jméno), .hg-page; src/houses-gallery-html.ts (aplikace odkaz, uložený soubor text, rodinné stránky číslo) · strings.ts houses.gallery.pageOf · dirigent:prace/_drobnosti/app.md ř. 528 -->

<a id="S10.2.4"></a>
### S10.2.4 Anzeigen: Häuser der Vorfahren, Linien, alle Häuser

Das Menü **Anzeigen** in der Leiste des Fensters **Häuser** wählt, welche Häuser das Fenster zeigt. Voreingestellt
sind die Häuser der Vorfahren der Person in der Mitte des Stammbaums.

- **Häuser der Vorfahren: <Person>** (voreingestellt): Häuser, in denen die Person in der Mitte
  des Stammbaums oder ein direkter Vorfahre von ihr lebte, auf beiden Elternseiten und in allen Generationen.
  Ehemann oder Ehefrau eines Vorfahren, die selbst keine Vorfahren sind, zählen nicht. Ein Haus gehört zur Ansicht,
  wenn mindestens eine dieser Personen darin einen Eintrag hat.
- **Häuser der Vorfahren: <Standardperson des Stammbaums>:** eine zweite Wahl, wenn jemand anderes als die
  Standardperson des Stammbaums (die ⌂ fokussiert, [A6.1.6](A6-views.md#A6.1.6)) in der Mitte steht. Die Regeln sind
  dieselben, nur für die Vorfahren der Standardperson. Steht sie selbst in der Mitte, hat das Menü nur eine Wahl der
  Häuser der Vorfahren.
- **Forschungslinien › Häuser der Linie <Zeichen> <Name>:** Häuser der Personen einer Forschungslinie, auch der
  Nebenzweige, die der Linie hinzugefügt sind; wer in der Linie nur als Partner steht, zählt nicht. Nur bei einem
  Stammbaum mit Forschung; ohne sie hat das Menü nur die Häuser der Vorfahren und alle Häuser.
- **Alle Häuser:** jedes Haus des Stammbaums, wie bis App 3.39.0.
- **Gedächtnis:** die Wahl wird für jeden Stammbaum auf diesem Gerät gemerkt; sie geht nicht in die Daten des
  Stammbaums, in JSON, GEDCOM oder Ausgaben. Eine gemerkte Linie, die nicht mehr im Menü ist, beginnt bei den Häusern
  der Vorfahren; ebenso die Häuser der Vorfahren der Standardperson, solange sie selbst in der Mitte steht.
- **Mit den übrigen Filtern:** Suche, Ortschip, **Nur mit Geschichte**, **Erforscht** und **Mit möglichen Verwandten**
  lassen sich mit der Ansicht kombinieren. Die Orte und die Gruppe **Weitere Häuser** zählen nur Häuser der Ansicht; die
  Zusammenfassung hat neben der Anzahl „· von <N>“ (alle Häuser des Stammbaums).
- **Haus oder Ort von anderswo:** ein Haus oder Ort, geöffnet von der Hausseite, von der Karte oder aus dem Fenster
  **Orte**, das nicht in der Ansicht ist, zeigt das Fenster unter allen Häusern mit einem Satz („Das Haus čp. 12 ist
  nicht unter den Häusern der Vorfahren von Jan Horák; alle Häuser werden angezeigt.“) und **Zurück zu den Häusern der
  Vorfahren**. Das gilt nur für dieses Öffnen, die gemerkte Wahl ändert sich nicht.
- **Leere Ansicht:** „Bei den Vorfahren von Jan Horák ist kein Haus eingetragen.“ (bei einer Linie „In der Linie … ist
  kein Haus eingetragen.“) mit **Alle Häuser anzeigen**; eine Suche ohne Ergebnis in der Ansicht bietet **In allen
  Häusern suchen** an. Ein Stammbaum ohne Person in der Mitte: „Der Stammbaum hat keine Person in der Mitte; die
  Häuser der Vorfahren lassen sich nicht bestimmen.“
- **Begriffe:** das Glossar des Fensters hat **Häuser der Vorfahren** und **Häuser der Linie**.
- **Bedienung:** App: **Aktionen › Stammbaum › Häuser…** › **Anzeigen**.
- **Gilt seit:** App 3.40.0

<!-- zdroj výchozí osoba: app:317803c1 src/ui/houses-ui.ts housesMainNow (resolveDefaultTarget, jiná než osoba ve středu), src/houses-view-memory.ts home (nenabízená → ancestors, hodnota zůstává) -->
<!-- zdroj: app:7fe7a729 src/houses-view.ts HousesView, ancestorsViewSet (domovská osoba + ancestorGenerations both/all, bez partnera), lineViewSet (role line|branch, partner ne), houseInView (personIds), src/houses-view-memory.ts (localStorage strom.housesView.{treeId}, výchozí ancestors, neplatná linie → ancestors), src/ui/houses-ui.ts (Zobrazit, bez výzkumu jen předci a všechny, mimo pohled jen pro otevření, prázdné stavy) · strings.ts houses.view.* (aria, ancestors, linesGroup, line, all, countOf, outside, outsideTown, back, emptyAncestors, emptyLine, emptyNoHome, emptyQuery, showAll, searchAll, termAncestors, termLine) · CHANGELOG.cs.md 3.40.0 „Co okno Domy ukazuje a zkoumá“ · ověření test/vysledek-1220-145-t31-domy.md · dirigent:spec/145 T31 rozhodnutí 1–4 -->

<a id="S10.2.5"></a>
### S10.2.5 Die angezeigten Häuser auf einmal

Aktionen der Forschung für mehrere Häuser auf einmal nehmen ab App 3.40.0 nur die Häuser der Ansicht **Anzeigen**
([S10.2.4](#S10.2.4)). Für alle angezeigten Häuser über die Orte hinweg stehen sie im **⋯** in der Leiste des
Fensters (**Aktionen: angezeigte Häuser**), für die Häuser eines Ortes im **⋯** beim Namen des Ortes
([S10.2.2](#S10.2.2)).

- **⋯ in der Leiste:** **Angezeigte Häuser erforschen (N)…**, **Lage der angezeigten Häuser suchen**, **Porträts der
  angezeigten Häuser suchen** (nur wenn einem Haus ein Porträt fehlt) und **Erzählungen über die angezeigten Häuser
  schreiben**, mit der Marke KI. Unter der ersten steht eine gedämpfte Zeile mit der Ansicht und der Zahl der Orte
  („Häuser der Vorfahren: Jan Horák · 4 Orte“); steht Text in der Suche, „… · unabhängig von der Suche“.
- **⋯ beim Ort:** die Beschriftungen tragen die Zahl der Häuser, die die Aktion nimmt: **Lage der Häuser suchen
  (N)**, **Häuser des Ortes erforschen (N)…** mit der Zeile „nur den Häusern der Vorfahren im Ort“, **Erzählungen über
  die Häuser schreiben (N)**, **Porträts suchen (N)**. Eine Aktion mit null wird nicht angeboten.
- **Familie und Zeit der Häuser** (mit Forschung 1.45.0): ⋯ in der Leiste und beim Ort haben zusätzlich **Familie
  außerhalb des Stammbaums finden (N)…** ([S10.3.8](#S10.3.8)) und **Geschichte der Häuser erweitern (N)…**
  ([S10.3.9](#S10.3.9)), mit demselben Dialog mit Vorschau.
- **Welche Häuser:** die Häuser der Ansicht, die die Chips **Nur mit Geschichte**, **Erforscht** und **Mit
  möglichen Verwandten** durchlassen; die
  Suche nie. Zuerst die Häuser über der Schwelle ([S10.1](#S10.1)); hat die Ansicht keines, die Häuser unter der
  Schwelle.
- **Auch Häuser unter der Schwelle (N):** bei **… erforschen (N)…** ein Kästchen für die Häuser unter der Schwelle,
  die die Forschung nicht von selbst nimmt ([S10.5](#S10.5)). Seine Zeile sagt, wie viele Häuser, Sitzungen, wie viel
  Zeit und welcher Preis es mit ihnen wird. Die App lädt beide Vorschauen auf einmal; das Anhaken schaltet die
  Nachricht des Dialogs auf die zweite um.
- **Dialog** („Häuser erforschen · Häuser der Vorfahren: Jan Horák“): „Die Forschung erforscht N Häuser in M Orten: Geschichte,
  Lage und Aussehen; benachbarte Häuser einer Familie werden zusammen bearbeitet.“, wie viele Häuser schon eine
  Aufgabe in der Warteschlange haben, die neuen Sitzungen, Dauer und Preis nur, wenn er gemessen ist, und
  **Ausgelassen:** mit den Gründen. **An die Spitze der Warteschlange** ist angehakt („Sonst in der üblichen
  Reihenfolge der Warteschlange.“). Ab **20** neuen Sitzungen beginnt die Nachricht mit „Viel Arbeit: …“ und **An die
  Spitze der Warteschlange** ist nicht angehakt („So viel Arbeit an der Spitze der Warteschlange würde die anderen
  Aufgaben der Forschung zurückdrängen.“).
- **Ein Haus, das die Forschung nicht kennt:** es ist unter den ausgelassenen, und darunter steht „Ein Haus, das die
  Forschung nicht kennt, kam im Stammbaum hinzu; nach dem Senden der Änderungen an die Forschung nimmt die Aktion es
  mit.“
- **Die Vorschau wurde nicht geladen:** der Dialog öffnet sich nicht, und eine Meldung sagt warum: „Die Vorschau ließ
  sich nicht laden: Die Forschung hat nicht geantwortet.“, „Die Forschung ist beschäftigt, die Vorschau wurde nicht
  geladen. Gleich geht es wieder.“ oder „Die Vorschau ließ sich nicht laden: Die Forschung hat die Anfrage nicht
  angenommen.“ Nichts wird geschrieben.
- **Grenzen:**
  - ⋯ in der Leiste nur mit einer Forschung, die diese Aktionen kann, nie im Ansichtsmodus und nicht in einem
    schreibgeschützten Stammbaum;
  - wenn die Forschung nicht läuft, bleiben ⋯ in der Leiste und beim Ort, und die Aktionen der Forschung sind grau mit
    dem Grund in der Beschriftung; nichts startet;
  - in einer Anforderung höchstens 100 Häuser, mehr sendet die App in Teilen ([S10.2.2](#S10.2.2)).
- **Bedienung:** App: **Aktionen › Stammbaum › Häuser…** › **⋯** in der Leiste oder beim Namen des Ortes. Terminal:
  `strom house request <Haus…>` oder `--town <Ort>` (`--next` an die Spitze der Warteschlange), `strom house locate`,
  `strom house story`.
- **App neuer als 3.42.0:** die Erforschung mehrerer Häuser heißt in der Leiste und beim Ort **Nicht erforschte
  erforschen (N)…** (früher **Angezeigte Häuser erforschen (N)…** und **Häuser des Ortes erforschen (N)…**); in der
  Leiste des Fensters **Häuser** ist sie auch eine sichtbare Schaltfläche mit der Marke KI.
  - N sind die Häuser der Ansicht und der Chips ohne erforschte Geschichte und ohne deren Aufgabe in der Warteschlange.
    Ein Haus, bei dem nur eine Aufgabe zu Lage, Aussehen oder Übernahme wartet, zählt mit;
  - gibt es über der Schwelle nichts zu erforschen, sind N die Häuser darunter, und der Dialog beginnt mit angehaktem
    **Auch Häuser unter der Schwelle**;
  - erforschte Häuser lässt die Aktion aus; sie gehen nur einzeln noch einmal (**Erneut erforschen…**,
    [S10.4](#S10.4));
  - gibt es nichts zu erforschen, fehlt die Schaltfläche, ebenso in einem schreibgeschützten Stammbaum und im
    Ansichtsmodus. Läuft die Forschung nicht, ist sie grau, ohne Anzahl und mit dem Grund.
- **Gilt seit:** App 3.40.0 (mit Forschung 1.44.0 oder neuer)

<!-- zdroj: app:4e8114e7, 08cf7e99, 5a91be2b src/houses-view.ts housesActionScope (inView + čipy, ne hledání), housesByThreshold (main nad prahem, jinak pod prahem; extra), src/ui/houses-ui.ts openHousesBarMenu (barMore, shown.request/locate/find/story, note/noteSearch), townNote, askTownHousesMany (oba náhledy najednou, HOUSES_BIG_TASKS 20, top nezaškrtnutý při heavy, below + belowHint, onCheck, unknownAfter, previewFailed/Busy/Refused), houseOffItem (šedé s důvodem), reference domů z řádků seznamu · strings.ts houses.many.* (barMore, requestN, locateN, storyN, townNote, shown.*, verb, body, big, below, belowHint, top, topHint, topBigHint, previewFailed, previewBusy, previewRefused, unknownAfter, alive, cost) · CHANGELOG.cs.md 3.40.0 · ověření test/vysledek-1220-145-t31-domy.md, test/vysledek-1220-145-t31-hromadne.md · dirigent:spec/145 T31 rozhodnutí 5 -->

<!-- zdroj: app:003bfc49, b5b3aca3 src/strings.ts houses.unresearched, src/ui (tlačítko v liště, N = houseHistoryDone ne a bez úkolu historie, pod prahem předem zaškrtnuté) · dirigent:spec/208 -->

<a id="S10.3"></a>
## S10.3 Die Hausseite

Die Hausseite hat die Form der Personenseite: **‹ Häuser**, **HTML speichern**, ⋯ und Schließen. Ab drei Abschnitten
hat sie ein Inhaltsverzeichnis.

- **Abschnitte der Reihe nach:** Kopf (Ort und Nummer, Hausname, Ort mit Bezirk, Pfarrei, „Im Stammbaum“: Jahre,
  Generationen, Personen; „Forschung“: Stand) · **Auf einen Blick** · **Erzählung** ([S10.14](#S10.14)) · **Nummern im Lauf der Zeit** · **Zeitleiste** ·
  **Besitzer und Bewohner** · **Das Gebäude** ([S10.7](#S10.7)) · **Karte** ([S10.3.1](#S10.3.1)) · **Was nicht
  bekannt ist** (mit **Antworten**) · **Was durchsucht wurde** (mit **Nur im Lesesaal**) · **Quellen und
  Materialien**.
- Die **Zeitleiste** hat bei jeder Zeile die Herkunft: **aus der Forschung**, **aus eigener Recherche**, **Vermutung**,
  **wahrscheinlich**.
  Die Zeilen aus den Einträgen des Stammbaums beschreibt [S10.3.3](#S10.3.3).
- **Besitzer und Bewohner** sind getrennt: „Bewohner ist nicht dasselbe wie Besitzer.“ Lücken zeigen „nicht ermittelt ·
  siehe Was nicht bekannt ist“, Personen außerhalb des Stammbaums haben „außerhalb des Stammbaums“. Ab App 3.40.0
  gehen die Zeilen nach Jahren: nach dem Jahr „ab“, bei Gleichheit nach „bis“, sonst so, wie die Forschung sie
  geschrieben hat, Zeilen ohne Jahr „ab“ am Ende; ebenso in der gespeicherten Seite, im Geschenk, in den
  Familienseiten und im Buch. Die Lücke „nicht ermittelt“ zählt ab dem spätesten bisherigen „bis“, sodass ein
  Besitzer innerhalb der Jahre eines anderen keine Lücke macht. Nummern der Quellen bei den Zeilen:
  [S10.3.7](#S10.3.7); vielleicht verwandt: [S10.3.8](#S10.3.8); **Untersucht von–bis**: [S10.3.9](#S10.3.9).
- **Stand erforscht:** ✓ und der Tag („fertig 12.3.2026“) im Kopf, im Fenster **Häuser** und in der Sprechblase auf
  der Karte.
- **Ohne Ergebnis der Forschung** hat die Seite den Kopf, **Auf einen Blick**, **Nummern im Lauf der Zeit**,
  **Zeitleiste**, **Bewohner aus dem Stammbaum**, **Karte** und einen Satz, woher sie stammt („Die Seite ist aus den
  Einträgen im Stammbaum zusammengestellt.“, oder dass das Haus in der Warteschlange ist).
- **⋯ der Seite:** **HTML speichern** ([S10.3.2](#S10.3.2)) · **Im Buch öffnen…** ([S10.10](#S10.10)) · **Auf der
  Karte** · **Hausname…** · Aktionen der Forschung ([S10.4](#S10.4)) · **Erzählung über das Haus schreiben**
  ([S10.14](#S10.14)) · **Mit Agent besprechen** ([S10.9](#S10.9)) · **Material anhängen…** · **Recherche aus Datei übernehmen…** ([S10.8](#S10.8)) · **Mit anderem Haus
  zusammenführen…** · **Es ist ein anderes Haus…**; ab App 3.40.0 auch **Familie außerhalb des Stammbaums finden**
  ([S10.3.8](#S10.3.8)), **Weiter zurück** und **Weiter nach vorn** ([S10.3.9](#S10.3.9)).
- **App neuer als 3.41.0:** ⋯ hat auch **Zur Liste…**. Ein Haus aus einer Liste, die hinweist, hat hinter der Nummer
  ein Symbol; ein Klick öffnet die Notiz zum Haus ([A11.13](A11-lists-of-people.md#A11.13)).
- **Bedienung:** App: **Hausseite ›** im Fenster **Häuser**, in der Sprechblase eines Hauses auf der Karte und beim
  Link auf ein Haus in der Personenseite ([S10.11](#S10.11)).
- **App neuer als 3.42.0 mit Forschung neuer als 1.47.0:** ein Widerspruch in **Was nicht bekannt ist** hat **Erneut
  lesen…** und **Geklärt** ([S10.3.11](#S10.3.11)); beim Durchsuchten steht auch der gelesene Umfang
  ([S10.6](#S10.6)).
- **Noch nicht durchgesehene Quellen** (App neuer als 3.42.0 mit Forschung neuer als 1.47.0): bei einem erforschten
  Haus endet das Durchsuchte mit der Liste **Noch nicht durchgesehene Quellen des Gebiets <Name>**. Darin stehen auch
  die Quellen, die ein Mensch von Hand durchgeht, mit dem Grund; was sich darin findet, lässt sich dem Haus anhängen.
  Unter der Liste steht **Erneut erforschen…** ([S10.4](#S10.4)). Auf einem verbundenen Gerät gibt es die Liste nicht.
- **Gilt seit:** App 3.33.0; App 3.40.0: Besitzer und Bewohner nach Jahren

<!-- zdroj: app:2e7b08de..aa4b1675 src/house-page.ts unpassedHtml, src/ui/house-page-ui.ts, strings unpassedTitle · dirigent:spec/210 -->

<!-- zdroj 3.40.0: app:e4345dcd src/house-privacy.ts houseHoldersChronological (od, do, pořadí výzkumu; bez od na konci), src/house-page.ts holdersOf, residentsOf, src/book-houses.ts · app:bc3c7cb8 src/house-page.ts holdersTable (lastTo = nejvyšší dosavadní do; bez do aspoň od) · CHANGELOG.cs.md 3.40.0 „Kdo dům držel a kdo v něm žil“ -->
<!-- zdroj: app:src/house-page.ts buildHousePage (houses.page.sec.* kicker, sum, numbers, timeline, people, look, map, unknown, passed, archiveOnly, sources; treeResidents, page.queued, page.treeOnly, page.noResearch, origin.*, notOwner) · src/ui/house-page-ui.ts toggleHousePageMenu · strings.ts houses.st.done, houses.page.* · commity 53d23b9f, 6cbffa3b, 169c35b0 · nález N4: pořadí proti spec 030 K3.1 (V kostce, Podoba, Mapa, Co se prošlo navíc) -->

<a id="S10.3.1"></a>
### S10.3.1 Karte und Lage des Hauses

Der Abschnitt **Karte** zeigt das Haus (Zoom 17) oder den Ort, wenn die Lage des Hauses nicht bekannt ist (Zoom 14).
Ein Satz unter der Karte sagt, woher die Lage stammt.

| Satz | Wann |
|---|---|
| **Lage von Hand gesetzt** | ein Mensch hat den Punkt verschoben |
| **Lage bestätigt** | ein Mensch hat den Punkt der Forschung bestätigt |
| **Lage nach der heutigen Hausnummer · hohe Sicherheit** | die Forschung fand das Haus im heutigen Adressregister |
| **Lage laut Forschung · hohe Sicherheit** | ein anderer sicherer Punkt der Forschung (Kataster, alte Karte, Beschreibung) |
| **Lage laut Forschung · mittlere Sicherheit** | ein Punkt der Forschung mit mittlerer Sicherheit (App neuer als 3.41.0) |
| **Lage unsicher (die Nummer kann sich geändert haben)** | nur eine Schätzung oder der Punkt der Gemeinde; bis App 3.41.0 jeder Punkt der Forschung ohne hohe Sicherheit |
| **Die Lage des Hauses ist unbekannt; gezeigt wird der Ort.** | ohne Punkt |

- **Kartenebene:** **Heute** und die Ebenen, die die Forschung für den Ort des Hauses geliefert hat: **Orthofoto
  heute** und **Luftbilder 1950er** (Tschechien). Ohne sie „Nur die heutige Karte; weitere Ebenen hat die Forschung für
  dieses Land nicht geliefert.“
- **Lage bestätigen** gibt es nur bei einem Punkt der Forschung ohne hohe Sicherheit, zu dem ein Mensch noch nichts gesagt hat.
  **Punkt verschieben** verschiebt den Punkt durch Ziehen. Beides wird im Stammbaum gespeichert (ein Schritt
  **Rückgängig**) und bei einer Forschung, die das kann, auch in der Forschung als Wort eines Menschen.
- **Anderswo öffnen:** OpenStreetMap, Mapy.com, Google Maps, Street View und die heutige Ansicht, mit dem Hinweis „Lage
  und Fotos sind von heute; die historische Hausnummer muss nicht passen.“
- **Grenzen:**
  - eine Lage, die ein Mensch bestätigt hat, überschreibt die Forschung nicht;
  - **Anderswo öffnen** gibt es nur bei einem Haus mit eigenem Punkt;
  - die gespeicherte Hausseite, das Buch, die Familienseiten, das Geschenk und der HTML-Export zeigen die Lage als
    Kartenausschnitt oder als Koordinaten, bis ein Mensch sie beim Haus oder in der Ausgabe ausblendet
    ([S10.3.4](#S10.3.4)).
- **Bedienung:** App: Hausseite → **Karte** → **Kartenebene**, **Lage bestätigen**, **Punkt verschieben**, **Lage in
  Ausgaben ausblenden** ([S10.3.4](#S10.3.4)); Terminal
  `strom house confirm <Haus> location`.
- **Geländerelief** (Forschung neuer als 1.47.0): die letzte Wahl in der **Kartenebene** bei einem Haus in Tschechien
  mit bekannter Lage. Es ist das schattierte Geländemodell des ČÚZK (DMR 5G, CC BY 4.0). In den HTML-Ausgaben gilt dafür
  dasselbe wie für die Luftbilder der 1950er Jahre; das Buch hat nur die heutige Karte.
- **Gilt seit:** App 3.33.0, Forschung 1.38.0

<!-- zdroj: app:src/house-map.ts (zoom 17/14, min 12, max 18), src/ui/house-map-ui.ts (page.map.layers today, ortho, aerial, onlyToday; posManual, posConfirmed, posHigh, posSure, posUnsure, noPos; confirmPos, move, saveHousePoint s house.confirm; Otevřít jinde) · commity 90c54cc6, 307c3a8f, bc1833b9 · research:assets/maplayers.json cz-ortho, cz-ortho-1950 · src/core/houses.ts confirmHouse location (jistota high, původ user), house add location odmítnuto po potvrzení -->

<!-- zdroj: research:1e9a0fa8, 6eccbba9 assets/maplayers.json cz-relief · app:9e6f14cb src/strings.ts layers.relief · dirigent:spec/208 -->

<a id="S10.3.2"></a>
### S10.3.2 Die gespeicherte Hausseite und der Schutz von Personen

**HTML speichern** auf der Hausseite öffnet den Dialog **Hausseite speichern**. **Speichern** speichert die Seite als
eine Datei (z. B. `belokamen-cp-16.html`) ohne Kartenkacheln aus dem Netz; die Lage ist ein Kartenausschnitt direkt in
der Datei ([S10.3.4](#S10.3.4)), die Bilder des Hauses und des Ortes werden in die Datei eingebettet, aus dem Web geladen oder sind nur verlinkt
([S10.7.1](#S10.7.1)). Die gespeicherte Hausseite, das Buch und die Familienseiten schützen Lebende und die Personen
der letzten rund 100 Jahre.

- **Der Dialog Hausseite speichern:**
  - der Block **Schutz lebender Personen** mit dem Modus aus den Einstellungen („Standard aus den Einstellungen“,
    [S11.3](S11-protecting-living-people.md#S11.3); Modi [S11.2](S11-protecting-living-people.md#S11.2)). Hat das
    Haus Lebende oder Personen der letzten rund 100 Jahre, steht darunter „Gilt für die Namen Lebender und der
    Menschen der letzten ~100 Jahre; ihre übrigen Angaben bleiben wie bisher (nur der Name). Die Geschichte des
    Hauses wird nicht umgeschrieben.“;
  - der Schalter **Fotos der Häuser aus dem Web**: „Die Fotos werden beim Speichern in die Datei eingebettet; ein
    Foto, das sich nicht herunterladen lässt, wird beim Öffnen der Datei aus dem Web geladen.“, mit **Aus dem Web
    laden** in den Einstellungen „Die Fotos werden beim Öffnen der Datei geladen; ohne Internet bleibt die
    Bildunterschrift mit dem Link.“ ([S10.7.1](#S10.7.1));
  - der Schalter **Lage und Karte des Hauses**, nur bei einem Haus mit Lage: „Ausschnitte der Kartenebenen als Bilder
    in der Datei, der Punkt, die Koordinaten und Links zu anderen Karten; aus: nur der Ort.“ Bei einer von Hand
    ausgeblendeten Lage steht statt seiner „Die Lage des Hauses ist von Hand ausgeblendet; die Datei nennt nur den
    Ort.“;
  - jedes Öffnen beginnt mit den Einstellungen; die Wahl gilt nur für diese Datei und ändert die Einstellungen nicht.
- **Namen** nach dem Schutzmodus: Lebende wie im Modus ([S11.2](S11-protecting-living-people.md#S11.2)); verstorbene
  Personen der letzten rund 100 Jahre ebenso, nur ohne Geburtsjahr und als „Person“ statt „Lebende Person“. Mit
  **Alle Angaben** sind alle Namen vollständig. Wer eine lebende Person ist:
  [S11.1](S11-protecting-living-people.md#S11.1).
- **Nie:** heutige Eigentümer und Bewohner (ein Besitzer oder Bewohner mit Jahren in den letzten rund 100 Jahren, den
  der Stammbaum nicht kennt, wird ausgelassen); der Name eines Zeitzeugen.
- **Personen der letzten rund 100 Jahre** nur mit Namen und Rolle, ohne Jahre.
- **Personen außerhalb des Stammbaums** (ab App 3.40.0): der Name kursiv, ohne das Etikett „außerhalb des
  Stammbaums“. Über den Tabellen, die Personen des Stammbaums und andere haben, steht einmal „Namen kursiv: Personen
  aus den Quellen des Hauses, die nicht im Stammbaum sind.“ „Vielleicht verwandt“, Nachrecherche, **Untersucht
  von–bis** und Aktionen haben Ausgaben nie ([S10.3.8](#S10.3.8)); die Nummern der Quellen bei den Zeilen schon
  ([S10.3.7](#S10.3.7)). Eine Zeile, die ein Mensch in den Stammbaum aufgenommen hat, ist in der Ausgabe eine Person
  des Stammbaums.
- **Ereignisse der Forschung aus den letzten rund 100 Jahren und heikle Ereignisse** (Enteignung, Vertreibung)
  werden ausgelassen, bis ein Mensch sie freigibt (**In Ausgaben zeigen**).
- **Lage** nur ohne Ausblenden von Hand und mit eingeschaltetem **Lage und Karte des Hauses** ([S10.3.4](#S10.3.4)).
  Der Hausname eines Hauses mit Personen der letzten rund 100 Jahre wird ausgelassen.
- **Erzählung über das Haus** immer ganz, freigegeben oder als Entwurf, ohne das Etikett des Entwurfs. Personen der
  letzten rund 100 Jahre und Einträge, die die Seite ausblendet, lassen sie nicht weg ([S10.14.2](#S10.14.2)).
- Die Hausseite sagt, was in den Ausgaben fehlt: „In Ausgaben (HTML, Buch) werden 3 Ereignisse nicht gezeigt.“, „…;
  die Lage des Hauses ist von Hand ausgeblendet.“ oder „In Ausgaben (HTML, Buch) ist die Lage des Hauses von Hand
  ausgeblendet.“
- **Bedienung:** App: Hausseite → **HTML speichern** → **Hausseite speichern**; bei einem Ereignis **In Ausgaben
  zeigen**.
- **Gilt seit:** App 3.33.0; App 3.40.0: Personen außerhalb des Stammbaums kursiv

<!-- zdroj 3.40.0: app:b3ad421c src/house-page.ts holderName (c.out: kurzíva bez štítku), peopleHtml (pp-legend jen s oběma druhy), strings.ts houses.page.outLegend · app:d70c18df, bca03c74 (výstupy bez podrobnosti, štítku, okna a akcí) · app:d27ebd82 houseRowPerson (přidaný řádek osobou i ve výstupu) · e2e/house-family-window.spec.ts (uložená stránka) -->
<!-- zdroj: app:src/house-privacy.ts, src/privacy.ts RECENT_YEARS 100, buildHousePageDocument, housePageFileName · strings.ts houses.reveal, houses.hiddenSummary, houses.page.save · commit 6f8a9d88 · T3: app:438de916 src/house-privacy.ts houseOutputFilter (locationBy recent|manual), strings.ts houses.hiddenSummary · T4: app:3473602e src/house-privacy.ts houseStoryForOutput · T8: app:45d99711 src/house-privacy.ts houseStoryForOutput (draft s příznakem), src/house-page.ts storyHtml, pictureImg (webPhotos) · 1128: app:28099151 src/house-privacy.ts houseStoryForOutput (bez podmínky recent a skrytých položek), src/house-page.ts shownStory (storyLiving jen z hromadného výstupu), storyHtml (štítek jen c.app) · T10: app:51223455 src/ui/house-page-ui.ts showHouseSaveDialog (privacyBlockHtml mode SettingsManager.getOutputPrivacy origin settings, living named.size, strings.privacy.houseLine; outputSwitchHtml house-photos outputWebPhotos.bookSwitch/fileHint, house-location outputHouseLocation.switch/switchHint jen hasLocation, byHand → handHidden; HouseSaveChoice), src/house-page.ts houseFileNames (applyLivingPrivacy podle režimu, recent → privacy.namedAsLiving bez birthDate, label privacy.recentPerson, full beze změny), shownHouseName (recentHouse), src/house-privacy.ts houseOutputFilter (holderOf: neznámý z posledních ~100 let → null; locationBy manual|output), strings.ts houses.page.saveTitle, houses.hiddenSummary · app:4c403da2 · CHANGELOG.cs.md 3.33.0 -->

<a id="S10.3.3"></a>
### S10.3.3 Die Zeitleiste aus den Einträgen des Stammbaums

Die Zeilen der **Zeitleiste** aus den Einträgen des Stammbaums gehen nach Jahren, eine je Eintrag; ein gemeinsamer
Eintrag eines Paares ist eine Zeile. Was eine Zeile schon sagt, wird nicht wiederholt.

- **Geburt und Taufe** derselben Person im selben Jahr sind eine Zeile „geboren“. Eine Taufe ohne Geburt hat die
  Zeile „getauft“.
- **Wohnort:** mehrere Wohnorte derselben Person im selben Jahr sind eine Zeile „Wohnort“. Die Wohnorte von Partnern
  im selben Jahr sind ebenfalls eine Zeile, mit beiden Namen, wie eine Heirat.
- Tode, Heiraten, Volkszählungen und Einträge der Forschung bleiben eine Zeile je Eintrag.
- **Grenzen:**
  - Wohnorte ohne Jahr werden nicht zusammengefasst;
  - weder der Stammbaum noch die Forschung ändern sich: zusammengefasst werden nur die Zeilen, die die Zeitleiste
    zeigt;
  - genauso entstehen die Zeilen auf der Hausseite, in der gespeicherten Seite ([S10.3.2](#S10.3.2)) und im Buch der
    Häuser ([S10.10](#S10.10)).
- **Bedienung:** App: Hausseite → **Zeitleiste**.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:3dc5647c src/house-page.ts houseTreeRows → joinRepeatedRows (narození jedné osoby a roku jednou, narození před křtem; bydliště s rokem a sdílenou osobou nebo partnery partnersIn), factLabel isBaptism (událost baptism → baptizedM/F) · src/book-houses.ts houseTreeRows · strings.ts houses.ev.bornM, bornF, baptizedM, baptizedF, residence · src/__tests__/house-page.test.ts · dirigent:prace/1127-app-147-materialy (Přibaleno, schválená tabulka) -->

<a id="S10.3.4"></a>
### S10.3.4 Die Lage des Hauses in Ausgaben

Die gespeicherte Hausseite, das Familienbuch, die Familienseiten, das Geschenk und der HTML-Export zeigen, wo das Haus
steht. Im Buch ist es ein Ausschnitt der heutigen Karte mit dem Punkt und der Nummer des Hauses, darunter die
Koordinaten, wie sicher die Übereinstimmung der Nummer ist, und die Attribution der Karte. Die Lage des Hauses ist
keine personenbezogene Angabe: sie wird gezeigt, wer auch immer im Haus lebte, auch Personen der letzten rund 100
Jahre, bis ein Mensch sie beim Haus oder in der Ausgabe ausblendet. Namen, Jahre und Ereignisse dieser Personen
schützen die Ausgaben weiterhin ([S10.3.2](#S10.3.2)).

- **Wann die Lage gezeigt wird:** nur bei einem Haus mit Punkt (von Hand gesetzt oder von der Forschung) und nur, wenn
  beides gilt:
  - ein Mensch hat die Lage beim Haus nicht ausgeblendet (**Lage in Ausgaben ausblenden**);
  - die Ausgabe hat den Schalter der Lage eingeschaltet (**Lage und Karte des Hauses**, **Lage und Karte der
    Häuser**).
- **Einstellung:** **Einstellungen → Daten und Datenschutz → Lage der Häuser in Ausgaben**: **Zeigen** (Voreinstellung)
  oder **Ausblenden**. „Die gespeicherte Hausseite, das Familienbuch, die Familienseiten, das Geschenk und der
  HTML-Export zeigen, wo Häuser stehen: Kartenausschnitte, die Koordinaten und Links zu anderen Karten. Jede dieser
  Ausgaben kann das ändern. Ein Haus mit von Hand ausgeblendeter Lage bleibt ohne sie.“
- **Schalter in den Ausgaben** (vorbelegt aus den Einstellungen; aus: nur der Ort):

  | Ausgabe | Schalter | Wann er erscheint | Womit er beginnt |
  |---|---|---|---|
  | Hausseite speichern | **Lage und Karte des Hauses** | das Haus hat eine Lage; bei einer von Hand ausgeblendeten statt seiner „Die Lage des Hauses ist von Hand ausgeblendet; die Datei nennt nur den Ort.“ | immer mit den Einstellungen ([S10.3.2](#S10.3.2)) |
  | Familienbuch | **Lage und Karte der Häuser** | der Teil **Häuser** und im Kapitel ein Haus mit einer Lage, die nicht von Hand ausgeblendet ist | mit der letzten Wahl für diesen Stammbaum, sonst mit den Einstellungen |
  | Familienseiten | **Lage und Karte der Häuser** | Häuser als Seiten und eine Hausseite mit einer Lage, die nicht von Hand ausgeblendet ist | mit der letzten Wahl für diesen Stammbaum, sonst mit den Einstellungen |
  | Stammbaum verschenken | **Lage und Karte der Häuser** | der Stammbaum hat ein Haus mit einer Lage, die nicht von Hand ausgeblendet ist | mit der letzten Wahl für diese Beschenkten, sonst mit den Einstellungen; **Mit Standard neu beginnen** mit den Einstellungen |
  | HTML-Export | **Lage und Karte der Häuser** | das Format HTML, nicht das schnelle Speichern; beim aktiven Stammbaum nur mit einem Haus mit einer Lage, die nicht von Hand ausgeblendet ist | immer mit den Einstellungen |

  Der Schalter im Buch: „Ein Ausschnitt der heutigen Karte mit dem Punkt jedes Hauses, die Koordinaten und wie sicher
  die Nummer zugeordnet ist; aus: nur der Ort. Ein Haus mit von Hand ausgeblendeter Lage bleibt ohne sie.“ Im Geschenk
  und im HTML-Export: „Die Koordinaten der Häuser kommen in die Datei; aus: nur der Ort. Ein Haus mit von Hand
  ausgeblendeter Lage bleibt ohne sie.“ Eine Wahl in der Ausgabe ändert die Einstellungen nicht.
- **Sicherheit:** „Heutige Lage · Übereinstimmung der Nummer bestätigt“, wenn ein Mensch den Punkt gesetzt oder
  bestätigt hat (in der App oder in der Forschung); sonst „Heutige Lage · Übereinstimmung der Nummer angenommen“.
- **Bild:** die heutige Karte von OpenStreetMap mit der Attribution „© OpenStreetMap-Mitwirkende, Lizenz ODbL“.
  - HTML (gespeicherte Hausseite, Familienseiten auch als ZIP, die Seiten im Geschenk) fügt weitere Bilder hinzu: die
    historischen Ebenen, die die Forschung für den Ort des Hauses geliefert hat ([S10.3.1](#S10.3.1)), höchstens 8
    Bilder mit einem Ebenenschalter ohne Skript. Ein Browser ohne diese Unterstützung und der Druck zeigen alle Bilder
    untereinander.
  - Das Buch (auch das Buch im Geschenk) gibt nur die heutige Karte und teilt den Ausschnitt nicht auf zwei Seiten.
    Die Links **Anderswo öffnen** gibt es nur auf dem Bildschirm, nicht im Druck.
  - Das Geschenk macht die Ausschnitte aus den Daten des Pakets und aus den Ergebnissen der Häuser aus der Forschung,
    die es über die Brücke liest ([S10.10](#S10.10)); ohne Brücke hat nur ein Haus eine Lage, dessen Punkt ein Mensch
    gesetzt oder bestätigt hat. Eine Lage nur von der Forschung geht nicht in den HTML-Export. Ab App 3.35.0 macht
    das Geschenk mit **Ohne Fotos** keine Kartenausschnitte: die Lage nur als Koordinaten, ohne leeren Platz.
- **Ohne Netz:** der Ausschnitt entsteht einmal, und die App speichert ihn in diesem Browser; das nächste Buch, PDF oder
  Geschenk nimmt den gespeicherten. Ohne Netz und ohne gespeicherten Ausschnitt, oder solange die Karte nicht erlaubt
  ist (**Karte anzeigen**), gibt die Ausgabe nur Koordinaten und Sicherheit, ohne Fehler. Auf ein Bild wird höchstens
  10 s gewartet.
- **Hausseite**, Abschnitt **Karte:** bei einem Haus mit Lage die Zeile „Ausgaben (HTML, Buch) zeigen die Lage des
  Hauses.“ und **Lage in Ausgaben ausblenden**. Nach dem Ausblenden „In Ausgaben (HTML, Buch) ist die Lage des Hauses
  von Hand ausgeblendet.“ und **Lage in Ausgaben zeigen**. Beides ist ein Schritt **Rückgängig**.
- **Grenzen:**
  - das Ausblenden von Hand beim Haus gewinnt immer, auch wenn der Schalter der Ausgabe eingeschaltet ist;
  - **An Verwandte senden** hat keinen Schalter und liest die Einstellungen nicht; die Sicherung und der Export JSON
    ohne Schutz tragen die Daten des Stammbaums, wie sie sind;
  - das Ausblenden von Hand gibt es nur im Stammbaum der App (Datei JSON), es geht weder in die Forschung noch in
    GEDCOM;
  - ein schreibgeschützter Stammbaum zeigt nur den Stand, ohne Schaltfläche.
- **Bedienung:** App: **Einstellungen → Daten und Datenschutz → Lage der Häuser in Ausgaben**; Hausseite → **Karte** →
  **Lage in Ausgaben ausblenden** / **Lage in Ausgaben zeigen**; **Hausseite speichern** → **Lage und Karte des
  Hauses**; **Buch und Seiten**, **Stammbaum verschenken** und der HTML-Export → **Lage und Karte der Häuser**.
- **Gilt seit:** App 3.33.0
- **Ab App 3.35.0:** ein Haus mit von Hand ausgeblendeter Lage gibt sie auch im Export JSON oder HTML mit Schutz
  lebender Personen (jede Schutzstufe außer **Alle Angaben**) nicht weiter, auch nicht in **An Verwandte senden** und
  seinem Änderungspaket, selbst mit allen Angaben. Die Sicherung und der Export aller Angaben für sich selbst behalten
  die Lage.
- **Ab App 3.37.0 und Forschung 1.42.0:** das Ausblenden der Lage von Hand und freigegebene Ereignisse gehen auch in
  GEDCOM und in die Forschung; die Forschung hält sie und gibt sie einer App zurück, die sie lesen kann
  ([S10.15](#S10.15)).

<!-- zdroj: app:438de916 src/house-privacy.ts houseOutputFilter (do 3.33.0 před T10 location jen bez recentPeople; locationBy recent|manual; locationSure confirmed: user.location nebo research.location.confirmed), src/house-map-shot.ts (HOUSE_SHOT_TIMEOUT_MS 10 000, today = OSM dlaždice, vrstvy výzkumu jen HTML, ShotCache), src/ui/house-map-shots.ts (IndexedDB strom-map-shots, tilesAllowed: isMapTilesAcknowledged), src/book-houses.ts (figure, houseCoordsText, houseSureText), src/book-options.ts bookHouseMaps (výchozí zapnuto), src/book-memory.ts houseMaps, src/ui/book-ui.ts book-house-maps, src/types.ts HouseUserData.hideLocation (ne v ged-houses.ts) · strings.ts houses.page.map.outShown, outHidden, hideOut, showOut, sureConfirmed, sureAssumed, osmAttribution; book.dlg.houseMaps, houseMapsHint; book.houseChapterProtected; map.tilesNoticeOk · 3.35.0: app:2352da98 src/privacy.ts applyLivingPrivacy (mode !== 'full' || gift || options.shared → applyHouseLocations), applyOutputPrivacy opts.shared, src/export.ts share.shared, src/ui/share-ui.ts shared: true, src/__tests__/house-location-outputs.test.ts · dirigent:spec/145 T10 · dirigent:spec/145 T3 · prace/1127-app-145-vypraveni-poloha Výsledek · T10: app:51223455 src/house-privacy.ts houseOutputFilter (locationBy manual|output, HouseOutputChoice.location; „Not personal data“), src/settings.ts isOutputHouseLocation/setOutputHouseLocation (výchozí !== false), index.html output-house-location-setting, src/ui/book-ui.ts sw houseMaps outputHouseLocation.housesSwitch/housesSwitchHint (bookHouseMapsState shown; stránky: housesWithLocation u domů jako stránky; opts.houseMaps z book-memory, jinak isOutputHouseLocation), src/ui/gift-tree-ui.ts gift-house-location (jen dům s location a bez hideLocation, dataSwitchHint, giftRestart → Nastavení), src/gift-memory.ts houseLocations, src/ui/encryption-ui.ts setupExportHouseLocation (jen html, ne rychlý export; vždy z Nastavení), src/ui/house-page-ui.ts showHouseSaveDialog house-location · app:6ec8204e src/gift-package.ts houseShots (stránky a kniha daru, ne při houseLocations false; kniha houseMaps podle přepínače balíčku), src/ui/gift-tree-ui.ts giftHouseShots (vrstvy z houseStatus), src/book-css.ts (Otevřít jinde jen na obrazovce) · app:4c403da2 · src/house-map.ts HOUSE_SHOT_SWITCH_MAX 8, src/house-page-css.ts .hmap-sw (:has, bez skriptu) · strings.ts outputHouseLocation.*, houses.page.map.outShown, houses.hiddenSummary, book.houseChapterProtected · CHANGELOG.cs.md 3.33.0 -->

<a id="S10.3.5"></a>
### S10.3.5 Hausporträt

Die Hausseite hat oben ein quadratisches Hausporträt, ausgeschnitten wie das Porträt einer Person
([A12](A12-portrait-and-couple-photo.md)). Darunter stehen Autor, Lizenz und ein Link zur ursprünglichen Quelle
(„Quelle: commons.wikimedia.org ↗“). Ein Klick vergrößert es; in der Vergrößerung lässt sich **Porträt · Ganzes Bild**
umschalten.

| Woher das Porträt stammt | Was die Auswahl **Hausporträt** anbietet |
|---|---|
| **Bilder des Hauses aus der Forschung** | in der Forschung gespeicherte Bilder des Hauses ([S10.7.2](#S10.7.2)) und Bilder des Aussehens, die sich laden lassen; wenn die Forschung nicht läuft, nur ihre Zahl |
| **Hausmaterialien** | Bilder aus den Materialien des Hauses, die neuesten zuerst; dasselbe Bild einmal |
| **Vom Computer…** (auf einem Touch-Gerät **Von diesem Gerät…**) | ein eigenes Foto; mit **Auch als Hausmaterial an die Forschung** geht das ganze Foto auch in die Forschung |

- **Ausschnitt:** ein Quadrat im Editor mit Vorschau der Zeile in der **Häuserliste**, der Hausseite und der
  Familienseiten. Ein kleines Bild: „Das Bild ist klein, das Porträt kann unscharf sein.“ Ein Haus, das schon ein
  Porträt hat: „Das Haus hat schon ein Porträt. Fertig ersetzt es; das lässt sich rückgängig machen.“ Speichern, ein
  neuer Ausschnitt und Entfernen sind je ein Schritt zurück.
- **Automatisches Porträt:** speichert die Forschung ein Bild des Hauses, schneidet die App das Porträt selbst daraus
  aus („Automatisch aus dem Bild des Hauses in der Forschung ausgeschnitten.“); eins nach dem anderen, höchstens fünf
  pro Minute, nicht in einem Stammbaum, der sich nicht ändern lässt. Ein von Hand gewähltes Porträt hat immer Vorrang.
- **Nur ein Link:** ein Haus, bei dem die Forschung nur die Seite des Bildes kennt, hat **Hausbild übernehmen**: eine
  Aufgabe der Forschung lädt das Bild herunter ([S10.7.2](#S10.7.2)). Ein Bild des Ortes oder eine Webseite kann kein
  Porträt sein.
- **Fenster Häuser:** eine Spalte mit kleinem Porträt, nur wenn mindestens ein Haus der Liste eines hat; das Häuschen
  bei der Nummer bedeutet jetzt ein in der Forschung gespeichertes Foto des Hauses („Foto des Hauses in der
  Forschung“), nur bei einem Haus ohne Porträt.
- **Ausgaben:** die gespeicherte Hausseite hat das Porträt immer (in die Datei eingebettet). Familienseiten, Geschenk
  und das Kapitel **Häuser** des Buchs (unter der Überschrift des Hauses, mit Autor, Lizenz und Quelle in der
  Bildunterschrift) richten sich nach der Einstellung der Fotos. Ein in der Forschung gespeichertes Bild des Hauses
  geht höchstens in 800 px und nur mit **Fotos aus dem Web in Ausgaben** in Ausgaben ([S10.7.1](#S10.7.1)); sonst eine
  Bildunterschrift mit Link.
- **Grenzen:**
  - Datenversion 31: eine ältere App öffnet einen Stammbaum mit Hausporträt nur zum Lesen;
  - Telefon und weitere Geräte über das Gateway: nur **Von diesem Gerät…**;
  - die Übernahme eines Bildes braucht Forschung 1.44.0 oder neuer.
- **Bedienung:** Hausseite: **Hausporträt hinzufügen…** (wenn es etwas gibt, woraus), **⋯** › **Hausporträt
  hinzufügen…**, **Hausporträt ändern…**, **Porträtausschnitt bearbeiten**, **Porträt entfernen**, **Hausbild
  übernehmen**, **Hausporträt suchen** ([S10.3.6](#S10.3.6)).
- **Gilt seit:** App 3.39.0 (Übernahme eines Bildes Forschung 1.44.0)
- **Ab App 3.40.0:** unter dem Porträt steht **Häusergalerie ›**, und die Sprechblase eines Hauses auf der Karte
  zeigt das Porträt als Streifen unter der Überschrift ([S10.2.3](#S10.2.3)). Ein neues Porträt eines Hauses wird
  mit so vielen Pixeln gespeichert, wie der Ausschnitt in der Quelle abdeckt, höchstens 1200 und mindestens 256 (das
  Porträt einer Person bleibt 256 px), sodass die Vergrößerung es scharf zeigt.
- **Ab App 3.44.0:**
  - **Bild aus der Forschung:** ein Haus ohne Porträt zeigt das Bild des Hauses aus der Forschung, auch in einem live
    verfolgten Stammbaum. Es wird nur angezeigt: es wird nicht im Stammbaum gespeichert und geht nicht in Druck und
    Ausgaben. Nach dem Entfernen eines Porträts von Hand erscheint es nicht;
  - **Ansicht von oben neben dem Bild von der Straße:** ersetzt ein Bild von der Straße ein Porträt, das eine Ansicht
    von oben war, bleibt die Ansicht unter dem Porträt als kleineres Bild **Ansicht von oben** mit Quelle, auch in der
    gespeicherten Hausseite und nach erneutem Öffnen. Ein Klick vergrößert sie. Nach dem Entfernen des Straßenbilds
    ist sie wieder das Porträt;
  - **Auf allen Geräten** ist ein von Hand gewähltes Porträt gleich ([S10.3.12](#S10.3.12)).

<!-- zdroj 3.44.0: app:a24d0a9c4, d85391a6d src/ui/house-portrait-ui.ts housePortraitAfterPick, housePortraitAfterRemove · house-page.ts topViewHtml · dirigent:spec/145 T38 -->
<!-- zdroj 3.40.0: app:7d76b417 src/photo.ts (HOUSE_PORTRAIT_MAX_SIDE 1200, PHOTO_SIZE 256 nejméně, bez zvětšení), src/ui/portrait-editor.ts, src/houses-gallery.ts (zvětšení: portrét od 512 px sám) · src/__tests__/house-portrait-size.test.ts · CHANGELOG.cs.md 3.40.0 Drobné opravy -->
<!-- zdroj: app:e6b1954a (verze dat 31, portrét, zdroj, vlastní fotka, automatický portrét, POST /houses/picture) · 267b716d src/ui/portrait-picker-ui.ts, portrait-editor.ts, house-portrait-ui.ts (jeden krok zpět) · a6078140 hlavička, zvětšení, automatické portréty (po jednom, nejvýš 5 za minutu, ne ve stromu, který nejde měnit) · 5eb616d9 seznam Domy · 0ce14a33 výstupy (800 px, náhled 512, Fotky z webu ve výstupech) · d9352eb2 · strings.ts houses.portrait.*, portrait.fromComputer, fromDevice · CHANGELOG.cs.md 3.39.0 „Portrét domu“ · dirigent:spec/145 T14 -->

<a id="S10.3.6"></a>
### S10.3.6 Hausporträt suchen

Ein Haus ohne Porträt kann von der Forschung eine Aufgabe bekommen, die nur ein Bild des Hauses sucht: was die
Forschung durchsucht und in welcher Reihenfolge, sagt [S10.7.3](#S10.7.3). Die Aufgabe kommt an den Anfang der
Warteschlange der Forschung, für jedes Haus eine. Ein Haus ohne bekannte Lage bekommt zuerst eine Aufgabe zur Lage,
eine für die Häuser des Ortes; die Suche nach dem Bild wartet auf sie ([S10.6.3](#S10.6.3)).

- **Ein Haus:** **⋯** der Hausseite › **Hausporträt suchen** (mit der Marke KI). Meldung „Die Suche nach dem
  Hausporträt steht in der Warteschlange.“; im Abschnitt **Das Gebäude** steht dann „Porträtsuche in der
  Warteschlange.“ oder „Porträtsuche läuft.“.
- **Ein Ort:** Fenster **Häuser** › **⋯** beim Namen des Ortes › **Porträts suchen** (mit der Marke KI). Es nimmt alle
  Häuser des Ortes ohne Porträt, auch die, die der Filter des Fensters ausblendet. Vor dem Senden fragt es nach
  („Porträts suchen · <Ort>“: „N Häuser ohne Porträt. Für jedes Haus kommt eine Aufgabe an den Anfang der
  Warteschlange.“, mit einer Schätzung der Arbeit des Agenten), und **Suchen** sendet eine einzige Anforderung.
  Meldung „Porträtsuche in der Warteschlange: N Häuser.“. Ein Ort, dessen Häuser alle ein Porträt haben, hat kein
  **⋯**.
- **Punkt des Hauses:** **Hausporträt suchen**, **Porträts suchen** und **Manuelle Aufgabe anlegen:
  Panorama-Schnappschuss** senden nur einen Punkt, den ein Mensch dem Haus gesetzt hat. Die Forschung sucht nach ihm,
  ins Haus trägt sie ihn nicht ein; ein Haus mit einem solchen Punkt bekommt keine Aufgabe zur Lage. Der Punkt der
  Forschung (mit jeder Sicherheit) wird nicht gesendet: die Forschung kennt ihn selbst. Ein Haus, dessen Punkt nur
  eine Schätzung der Forschung ist, bekommt so zuerst eine Aufgabe zur Lage ([S10.6.3](#S10.6.3)). Ohne Punkt vom
  Menschen geht die Anforderung ohne Punkt.
- **Kein Porträt gefunden:** die Aufgabe endete ohne Bild, und das Haus hat kein Porträt. Im Abschnitt **Das
  Gebäude** (auch bei einem Haus, über das die Forschung sonst noch nichts hat) steht „Kein Porträt gefunden: <was der
  Agent durchgegangen ist>.“ und darunter:
  - **Panorama am Haus**: die Links **Street View** und **Mapy.com** beim Punkt des Hauses (Mapy.com öffnet die Karte
    am Haus, das Panorama wird dort eingeschaltet); ein Haus ohne Punkt hat nur **Karte des Ortes** auf Mapy.com; ohne
    Punkt des Hauses und des Ortes kein Link. Es sind nur Links: weder die App noch die Forschung laden aus diesen
    Diensten etwas herunter;
  - **Schnappschuss aus der Zwischenablage einfügen**: ein Bildschirmfoto, das der Mensch im Panorama gemacht hat,
    öffnet sich im Editor des Porträtausschnitts ([S10.3.5](#S10.3.5)). Enthält die Zwischenablage kein Bild (oder
    lässt der Browser nicht an sie heran): „Die Zwischenablage enthält kein Bild. Stattdessen lässt sich eine
    Bilddatei wählen.“ und die Auswahl einer Datei. Der Schnappschuss wird nur im Stammbaum gespeichert (ohne **Auch
    als Hausmaterial an die Forschung**), als Bild für private Nutzung ([S10.7.4](#S10.7.4)); Quelle ist der Link des
    Panoramas, der bei diesem Haus zuletzt geöffnet wurde (sonst Street View), Autor „Google Street View“ oder
    „Mapy.com“. Meldung „Panorama-Schnappschuss als Hausporträt gespeichert.“; eine Forschung, die manuelle Aufgaben
    kennt, schließt danach die manuelle Aufgabe des Hauses selbst;
  - **Manuelle Aufgabe anlegen: Panorama-Schnappschuss**.
- **Manuelle Aufgabe: Panorama-Schnappschuss:** eine wartende Aufgabe nur für den Menschen, mit einem Link auf das
  Panorama beim Punkt des Hauses (ohne Punkt eine Suche nach Ort und Nummer auf der Karte)
  ([R6](R6-awaiting-action.md)). `strom run` nimmt sie nie, kein Agent weckt sie, nichts wird heruntergeladen: die
  Dienste der Straßenpanoramen erlauben keinem Werkzeug, ihre Bilder zu laden. Bei einem Haus gibt es eine. Meldung
  „Manuelle Aufgabe angelegt.“, für einen Ort „Manuelle Aufgaben angelegt: N.“ oder „Keine manuelle Aufgabe
  angelegt.“. Die Forschung legt sie nicht selbst an: sie entsteht nur auf das Wort des Menschen.
- **Bildunterschrift des Porträts:** ein Ausschnitt aus der Karte hat „Ansicht aus der Karte · ČÚZK – on-line · CC BY
  4.0“, ein Bild für private Nutzung „<Autor> · Lizenz unbekannt · private Nutzung“. Ebenso bei den Bildern im
  Abschnitt **Das Gebäude**.
- **Grenzen:**
  - **Hausporträt suchen** und **Porträts suchen** nur mit einer Forschung, in der ein Agent arbeitet (nicht das
    Strom-Archiv), nur in einem bearbeitbaren Stammbaum, nur bei einem Haus ohne Porträt und ohne laufende Suche;
  - **Manuelle Aufgabe anlegen…** nur in einem bearbeitbaren Stammbaum und bei einem Haus ohne Porträt;
    **Schnappschuss aus der Zwischenablage einfügen** nur in einem bearbeitbaren Stammbaum;
  - mit einer älteren Forschung gibt es diese Punkte nicht.
- **Bedienung:** App: Hausseite › **⋯** › **Hausporträt suchen**, **Manuelle Aufgabe anlegen: Panorama-Schnappschuss**;
  **Häuser** › **⋯** beim Ort › **Porträts suchen**, **Manuelle Aufgaben anlegen: Panorama-Schnappschüsse**; Terminal:
  `strom house picture <Haus> --find`, `strom house picture --find --town <Ort>`,
  `strom house manual <Haus> --panorama` (`--done`: Schnappschuss eingefügt, die Aufgabe wird geschlossen).
- **Gilt seit:** App 3.39.0, Forschung 1.44.0
- **Ab App 3.44.0:** die Links zum Panorama und zur Karte stehen beim Haus auch in einem live verfolgten Stammbaum und
  in einem, der sich nicht ändern lässt. Beim verfolgten steht: „Der Stammbaum wird live verfolgt und ist
  schreibgeschützt. Ein Bild lässt sich nach dem Beenden der Verfolgung einfügen.“ Mit Forschung 1.49.0 bleibt der
  Schnappschuss nicht nur im Stammbaum: er geht auf die eigenen Geräte derselben Forschung ([S10.3.12](#S10.3.12)).

<!-- zdroj 3.44.0: app:d85391a6d streetFollowed · app:3ffef0473 · research:b3693090 -->
<!-- zdroj: app:849ade8b src/ui/house-page-ui.ts housePageFindOffered (house.findPicture, upravitelný, bez portrétu, bez hledání), housePageManualOffered (house.manualTask), houseLookFind (stav z lookState.find, actionsHtml paste-panorama, manual-task) · src/house-page.ts portraitFindHtml (pictureSearch.found false a bez portrétu; notFoundWhy; Panorama u domu, data-pano), portraitFindSection (sekce look i bez jiných výsledků), housePanoramaLinks (streetview, mapy u bodu; bez bodu Mapa obce na Mapy.com; nic se nestahuje), houseShownPoint, housePortraitCredit (Pohled z mapy, licence neznámá · soukromé použití) · src/ui/house-portrait-ui.ts askHousePortraitFind (refs + points, findQueuedToast / findTownToast), askHouseManualTask (manualToast, manualNone), pasteHousePanorama (clipboardImage, pasteNone + výběr souboru, treeOnly, private, credit Google Street View / Mapy.com, manual done) · src/ui/houses-ui.ts houseTownMenuItems (most, ne housesReadOnly, ne prohlížení, domy bez portrétu všechny), askTownPortraitFind (findTownBody, odhad estimate.perPicture, findTownStart) · app:5b402529 (id výzkumu A… s body) · strings.ts houses.portrait.find* , notFound*, panorama*, mapyNote, paste*, manual*, mapView, privateUse · research:e859671f src/core/live.ts AGENT_FEATURES house.findPicture (ne house.manualTask) · strom help house picture, house manual · cs.json house.panorama.why · app:20d47d21 src/house-page.ts housePersonPoint · src/ui/house-portrait-ui.ts houseTaskRefs (jen bod člověka, pro askHousePortraitFind i askHouseManualTask) · dirigent:spec/145 T15, T17 -->

<a id="S10.3.7"></a>
### S10.3.7 Quellen bei Besitzern und Bewohnern

Eine Zeile eines Besitzers oder Bewohners mit Quelle trägt hinter dem Namen die Nummern ihrer Quellen. Die Nummer
führt zur Quelle im Abschnitt **Quellen und Materialien**; der Text der Quelle steht nicht in der Tabelle.

- **Nummern:** die Quellen in **Quellen und Materialien** haben die Nummern 1…n in der Reihenfolge der Liste. Eine
  Quelle hat auf der ganzen Seite eine Nummer, auch wenn die Zeilen sie mit verschiedenen Seiten zitieren. Eine Ausgabe
  nummeriert, was sie zeigt; eine Zeile, die sie auslässt, verschiebt keine Nummer.
- **Klick in der App:** ein Klick auf die Nummer scrollt zur Quelle, hebt sie 1,6 s lang hervor und setzt in die
  Quelle **↩ Zurück zur Zeile**, das zur Zeile (zu ihrer Nummer) zurückführt.
- **In den Ausgaben** (gespeicherte Hausseite, Geschenk, Familienseiten) ist die Nummer ein Link auf die Quelle in
  derselben Seite, die nach dem Klick hervorgehoben wird.
- **Grenzen:**
  - eine Zeile ohne Quelle hat keine Nummer und keine Marke;
  - das Buch hat die Nummern der Hausseite nicht: die Quellen der Besitzer und Bewohner bleiben nummerierte
    Anmerkungen des Kapitels **Häuser** ([S10.10](#S10.10)).
- **Bedienung:** App: Hausseite → **Besitzer und Bewohner** → Nummer bei einer Zeile; **↩ Zurück zur Zeile**.
- **Gilt seit:** App 3.40.0

<!-- zdroj: app:b3ad421c src/house-page.ts sourceNumbers (1…n v pořadí seznamu, jeden pramen jedno číslo, po filtru výstupu), citeMarksHtml (odkaz #hp-src-N s názvem pramene, řádky hp-row-<id>), src/ui/house-page-ui.ts (posun, is-flash 1600 ms, citeBack, zpět na číslo; uložená stránka :target), src/book-houses.ts (kniha bez čísel stránky, notes.cite) · app:5e2eb47f strings.ts houses.page.citeBack (↩ U+FE0E) · e2e/house-family-window.spec.ts · dirigent:spec/145 T33 (rozhodnutí 20. 12.) -->

<a id="S10.3.8"></a>
### S10.3.8 Vielleicht verwandt außerhalb des Stammbaums

Ein Besitzer oder Bewohner des Hauses, der nicht im Stammbaum ist, kann zur Familie von jemandem aus dem Stammbaum
gehören. Die Forschung schreibt das als Hypothese ([S10.6.6](#S10.6.6)), und die App zeigt es bei der Zeile als
**vielleicht verwandt**. Es entscheidet immer ein Mensch; weder die Forschung noch der Agent nimmt jemanden in den
Stammbaum auf.

- **Etikett beim Namen:** ein Name außerhalb des Stammbaums ist eine Schaltfläche mit dem Etikett **· vielleicht
  verwandt ›** (die Hypothese ist offen, und die Forschung hat nicht vorgeschlagen, sie zu verwerfen), sonst **·
  außerhalb des Stammbaums ›**. Neben der Überschrift **Bewohner** steht die Zahl („2 mögliche Verwandte außerhalb
  des Stammbaums“). Ein Klick öffnet die Einzelheiten unter der Zeile, Esc schließt sie.
- **Einzelheiten der Zeile:**
  - **Quellen** der Zeile mit Nummern ([S10.3.7](#S10.3.7));
  - **Forschung**: die Beziehung als Wort nach dem Geschlecht der Zeile („Schwester“, „Bruder“; bei unbekanntem
    Geschlecht allgemein), die Sicherheit (**Sicherheit hoch**, **Sicherheit mittel**, **Vermutung**), **zu**
    <Person aus dem Stammbaum>, **nach:** weitere Quellen der Hypothese und die Begründung der Forschung. Eine Quelle
    steht als Nummer aus der Liste, sonst mit ihrem Namen, nie mit einer internen Kennung der Forschung. Ist die
    Person der Hypothese nicht mehr im Stammbaum: „die Person der Hypothese ist nicht mehr im Stammbaum“;
  - **Nachrecherche**: **nicht erfolgt**, **in der Warteschlange**, **wird erforscht**, **wartet auf Antwort** (mit
    **Antworten**) oder fertig mit dem Ergebnis **Sicherheit erhöht**, **Sicherheit gesenkt**, **widerlegt**; bei
    einer widerlegten „die Forschung schlägt vor, sie zu verwerfen“;
  - eine verworfene Hypothese ist eine gedämpfte Zeile: „vielleicht verwandt“ verworfen.
- **Aktionen in den Einzelheiten:**
  - **Nachrecherchieren** (Marke KI): die Nachrecherche der Hypothese als Aufgabe an der Spitze der Warteschlange der
    Forschung („Die Nachrecherche ist in der Warteschlange der Forschung.“); nur solange die Nachrecherche nicht
    erfolgt ist, und mit dem Agenten der Forschung;
  - **In den Stammbaum aufnehmen…**: der Dialog unten; auch bei einer Zeile außerhalb des Stammbaums ohne Hypothese;
  - **Ist eine Person des Stammbaums…**: die Zeile ist jemand, der schon im Stammbaum ist ([S10.3.10](#S10.3.10));
  - **Verwerfen**: die Zeile zeigt sofort „vielleicht verwandt“ verworfen und eine Meldung mit **Rückgängig**; an die
    Forschung geht das Verwerfen (die Forschung gibt die Hypothese auf), sobald die Meldung verschwindet. Lehnt die
    Forschung es ab, kehrt die Zeile mit dem Grund zurück;
  - **In „Was die Forschung weiß“ zeigen ›**: die Hypothese bei der Person im Stammbaum
    ([S3.5](S3-what-the-research-knows.md#S3.5)).
- **Verwerfen und Kopplung:** **Verwerfen** gibt es nur bei einer Forschung, die in der App entscheidet
  ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3)). Eine nicht mit der Forschung gekoppelte Seite hat stattdessen ein Feld für den Code aus dem Fenster **Strom** und
  **Koppeln und senden**, mit denselben Texten und Schritten wie die Karte der Hypothese
  ([R5.6.2](R5-conflicts.md#R5.6.2)). Gilt die Kopplung beim Senden nicht mehr, ist die Zeile wieder **vielleicht
  verwandt**, und die Seite sagt „Die Kopplung mit der Forschung gilt nicht mehr; die Entscheidung wurde nicht
  gesendet.“
- **In den Stammbaum aufnehmen** (ein Dialog wie beim Hinzufügen eines Verwandten): Vor- und Nachname aus der Zeile
  (genau zwei Wörter werden geteilt, sonst ist alles Vorname), „aus der Forschung zum Haus …“, das Geschlecht nach
  dem Namen geschätzt, **Wohnort im Haus** **Von**–**Bis** aus der Zeile; **Beziehung zu einer Person im
  Stammbaum**: **Person im Stammbaum** (zuerst die Person der Hypothese, dann die Besitzer und Bewohner aus dem
  Stammbaum) und **Beziehung** (Vater / Mutter nur auf einen freien Platz, Sohn / Tochter, Bruder / Schwester,
  Partner / Partnerin oder „ohne Beziehung, nur das Haus“), vorausgewählt nach der Hypothese; „verwandt“ wählt nichts
  vor. Geschwister einer Person ohne Eltern: „… hat im Stammbaum keine Eltern: beide bekommen gemeinsame unbekannte
  Eltern, wie bei „Geschwister hinzufügen“.“ **Wird angehängt**: die Quellen der Zeile als Zitationen des Wohnorts
  (eine Quelle, die der Stammbaum nicht hat, als Kopie des Eintrags), die Quellen der Hypothese und die Zeile des
  Wohnorts.
  - Prüfung auf Duplikate wie beim Hinzufügen eines Verwandten. Person, Beziehung, Wohnort im Haus und die
    Verknüpfung der Zeile sind ein Schritt **Rückgängig**. Die Meldung „Jan Horák ist im Stammbaum.“ mit **Person
    öffnen**.
  - Die Zeile ist sofort eine Person des Stammbaums auf der Seite und in allen Ausgaben. An die Forschung geht die
    Verknüpfung, sobald die Person eine Nummer der Forschung hat (nach dem Senden des Stammbaums); die Forschung
    entscheidet dann die offene Hypothese als Wort eines Menschen: gehört zur Familie, oder mit „ohne Beziehung, nur
    das Haus“ nicht.
- **Familie außerhalb des Stammbaums finden** im ⋯ des Hauses (Hausseite und Zeile im Fenster **Häuser**), Marke KI,
  zweite Zeile „aus den gespeicherten Bewohnern und Besitzern; Gefundenes wird in den Kirchenbüchern
  nachrecherchiert“: die Forschung geht sofort die gespeicherten Besitzer und Bewohner des Hauses durch
  ([S10.6.6](#S10.6.6)), legt Hypothesen und die Nachrecherche an. Die Meldung „Vielleicht verwandt gefunden: 2
  Zeilen.“ oder „Familie außerhalb des Stammbaums: nichts Neues.“ Letzteres merkt sich die App auf diesem Gerät für
  den Stammbaum und das Haus: hinter dem Stand des Hauses steht „Familie außerhalb des Stammbaums: nichts Neues
  (<Tag>)“, und der Eintrag verschwindet, bis eine neue Zeile außerhalb des Stammbaums hinzukommt. In die Daten des
  Stammbaums und in die Ausgaben geht das nicht.
- **Familie außerhalb des Stammbaums finden (N)…** im ⋯ des Ortes und im ⋯ in der Leiste ([S10.2.5](#S10.2.5)):
  Dialog mit Vorschau „Die Forschung geht die gespeicherten Bewohner und Besitzer von N Häusern in M Orten durch und
  legt für Personen außerhalb des Stammbaums mit gleichem Nachnamen „vielleicht verwandt“ an.“, angehakt **Auch
  Nachrecherche in den Kirchenbüchern** („der Agent der Forschung prüft die gefundene mögliche Verwandtschaft; ohne
  sie nur die Hypothesen, ohne KI“), die Dauer der Nachrecherchen und **Ausgelassen:** („keine Bewohner außerhalb des
  Stammbaums“, „das Haus ist noch nicht erforscht“). **Finden**; die Meldung „Vielleicht verwandt gefunden: 3
  Häuser.“ Ohne Nachrecherche wird in den Archiven nichts gesucht, und keine Sitzung beginnt.
- **Grenzen:**
  - **Familie außerhalb des Stammbaums finden** beim Haus nur bei einem erforschten Haus mit einer Zeile außerhalb
    des Stammbaums ohne Hypothese, die nicht in die letzten rund 100 Jahre reicht;
  - die Aktionen nur in einem bearbeitbaren Stammbaum außerhalb des Ansichtsmodus und nur mit einer Forschung, die
    sie kann; **Nachrecherchieren** und die Suche mit Nachrecherche nur mit dem Agenten der Forschung, **In den
    Stammbaum aufnehmen…** auch ohne ihn;
  - eine Zeile aus den letzten 100 Jahren recherchiert die Forschung nicht nach: „Die Zeile stammt aus den letzten
    100 Jahren; ihre Familie untersucht die Forschung nicht.“; eine entschiedene Hypothese auch nicht: „Die Forschung
    hat diese Hypothese schon entschieden.“;
  - die Ausgaben (gespeicherte Hausseite, Geschenk, Familienseiten, Buch) haben weder Etikett noch Einzelheiten noch
    Hypothesen; ein Name außerhalb des Stammbaums ist in ihnen kursiv ([S10.3.2](#S10.3.2)).
- **Bedienung:** App: Hausseite → **Besitzer und Bewohner** → Name mit Etikett → **Nachrecherchieren**, **In den
  Stammbaum aufnehmen…**, **Verwerfen**; ⋯ des Hauses → **Familie außerhalb des Stammbaums finden**; ⋯ des Ortes und
  ⋯ in der Leiste des Fensters **Häuser** → **Familie außerhalb des Stammbaums finden (N)…**. Terminal:
  [S10.6.6](#S10.6.6).
- **Gilt seit:** App 3.40.0, Forschung 1.45.0

<!-- zdroj: app:4090dfee src/house-bridge.ts houseFamily, houseFamilyCount, requestHouseFamilyCheck ({house, hypothesis, check: true}), requestHouseFamilyFind (check false), linkHouseResident (404 house.person.unknown), features house.family, house.familyCheck, house.familyFind, house.residentLink, značky RESEARCH_BRIDGE_MARKS · app:d70c18df src/house-page.ts personRow, houseRowDetailHtml, familyCheckHtml (houses.st.*), familyOpenCount, src/ui/house-page-ui.ts (canAct canEdit, agent, link, reject jen here|device|pair) · app:bc3c7cb8 familyRelWord (pohlaví řádku), familyTextHtml (číslo pramene, bez S…/P…), zamítnutá jedním řádkem · app:1481d7dd houseFamilyPairHtml, pairLost · app:d27ebd82 src/ui/house-add-ui.ts (Přidat do stromu, rozdělení jména, odhad pohlaví, links[rowId], applyRelation, jeden krok Zpět, odeslání po čísle výzkumu), app:391aecf4 toast · app:bca03c74 src/ui/house-page-ui.ts, src/ui/houses-ui.ts (Najít rodinu mimo strom: house.familyFind, agent, canEdit, ne prohlížení; strom.houseFamilyNothing.{treeId}; HouseManyAsk family, I dovýzkum v matrikách → check false) · strings.ts houses.page.maybeFamily, familySummary, dt.*, familyRel, certainty, toPerson, basedOn, check.*, rejected, personGone, act.*; houses.add.*, familyFind, familyFindNote, familyNothing, familyNothingToast, familyFound, familyCheckToast, errFamilyDone, errFamilyRecent; houses.many.familyN, body family, familyCheck, familyCheckHint, familyPlain, reason.house.family.* · research:6d9adcdb src/core/housefamily.ts familyOut, familyLink (rozhodnutí jako uživatel, none → B), src/core/live.ts POST /houses/family, /houses/resident · research:7770f13a (texty bez čísel výzkumu) · CHANGELOG.cs.md 3.40.0 „Kdo dům držel a kdo v něm žil“ · dirigent:spec/145 T34 -->

<a id="S10.3.9"></a>
### S10.3.9 Untersucht von–bis: die Geschichte weiter auf Anfrage

Die Forschung eines Hauses geht nur die Zeit der Familie im Haus durch ([S10.6.5](#S10.6.5)). Unter der Tabelle
**Besitzer** sagt die Seite, welche Jahre sie durchgegangen ist („Untersucht 1820–1910“), und bietet an, weiter zu
gehen.

- **Satz unter Besitzer:** **Untersucht <von>–<bis>**, gegebenenfalls mit „früher nichts gefunden“, „später nichts
  gefunden“ oder „weder früher noch später etwas gefunden“; während einer Erweiterung „wird in die Vergangenheit
  erweitert“, „wird in die Zukunft erweitert“, „wird in beide Richtungen erweitert“ oder **wartet auf Antwort**.
- **Weiter zurück** / **Weiter nach vorn** (Marke KI) neben dem Satz: eine Aufgabe, die die Geschichte um einen
  Besitzer weiterführt, kommt an die Spitze der Warteschlange („Die Erweiterung der Geschichte von 12, Lhota in die
  Vergangenheit ist in der Warteschlange der Forschung.“). Nur auf einer Seite, wo noch etwas sein kann, und wenn
  die Geschichte gerade nicht erweitert wird. Dasselbe steht im ⋯ des Hauses mit der zweiten Zeile „einen Besitzer
  vor 1820“ / „einen Besitzer nach 1910“.
- **Geschichte der Häuser erweitern (N)…** im ⋯ des Ortes und im ⋯ in der Leiste ([S10.2.5](#S10.2.5)): Dialog mit
  Vorschau „Die Forschung verlängert die Geschichte von N Häusern in M Orten um einen Besitzer über den untersuchten
  Zeitraum hinaus; schon Durchgesehenes wird nicht erneut durchgesehen.“, **In die Vergangenheit** (angehakt, „vor
  den ersten untersuchten Besitzer“) und **In die Zukunft** („nach dem letzten untersuchten Besitzer“); ohne Richtung
  lässt sich **Erweitern** nicht drücken. **Ausgelassen:** „das Haus ist noch nicht erforscht“, „nichts weiter zu
  suchen“.
- **Grenzen:**
  - der Satz steht nur bei einem Haus mit erforschter Geschichte und nur in der App; die Ausgaben haben weder ihn
    noch die Aktionen, sie zeigen nur das Gefundene;
  - vor dem ersten Besitzer gibt es keine Lücke „nicht ermittelt“: früher wurde nicht gesucht;
  - die Aktionen nur in einem bearbeitbaren Stammbaum, mit einer Forschung, die sie kann, und mit ihrem Agenten.
    Ablehnungen der Forschung: „Die Geschichte des Hauses ist noch nicht erforscht.“, „In dieser Richtung gibt es
    nichts mehr zu suchen.“
- **Bedienung:** App: Hausseite → **Besitzer** → **Weiter zurück**, **Weiter nach vorn**; ⋯ des Hauses; ⋯ des Ortes
  und ⋯ in der Leiste des Fensters **Häuser** → **Geschichte der Häuser erweitern (N)…**. Terminal: `strom house
  extend` ([S10.6.5](#S10.6.5)).
- **Gilt seit:** App 3.40.0, Forschung 1.45.0

<!-- zdroj: app:4090dfee src/house-bridge.ts houseWindow (from, to, past|future more|none, extending dir, queued|running|waiting), requestHouseExtend · app:d70c18df src/house-page.ts houseWindowHtml (edgePast/Future/Both, extending, st.waiting, Dál jen more a bez extending; canExtend = canEdit && house.extend && agent), holdersTable (žádné nezjištěno před prvním) · app:bca03c74 ⋯ domu extend-past|extend-future (extendNotePast/Future), HouseManyAsk extend (past zaškrtnuté, both, bez směru disabled), extendToast · strings.ts houses.page.window, extendPast, extendFuture, edge*, extending.*; houses.extendToast, extendNote*, errUnresearched, errWindowNone; houses.many.extendN, body extend, past, pastHint, future, futureHint, reason.house.unresearched, house.window.none · research:e4bb1e2b src/core/housewindow.ts houseWindowView, src/core/live.ts POST /houses/extend (top výchozí true) · research:6350b5f1 status waiting · dirigent:spec/145 T35 -->

<a id="S10.3.10"></a>
### S10.3.10 Eine Zeile des Hauses ist eine Person des Stammbaums

Ein Besitzer oder Bewohner, der schon im Stammbaum ist, wird mit dieser Person verknüpft und ist nicht vielleicht
verwandt. Eine sichere Übereinstimmung verknüpft die Forschung selbst ([S10.6.7](#S10.6.7)), die übrigen ein Mensch;
seine Entscheidung überschreibt die Forschung nie. Wer nur nach Name, Ort und Jahren passt, wird bloß vorgeschlagen.

- **Ist eine Person des Stammbaums…** in den Einzelheiten einer Zeile außerhalb des Stammbaums
  ([S10.3.8](#S10.3.8)), mit „vielleicht verwandt“ und ohne. Der Dialog **Mit einer Person des Stammbaums verknüpfen**:
  - **Vorschläge der Forschung**: höchstens 5 Personen mit gleichem Vor- und Nachnamen, die wahrscheinlichste zuerst,
    jede mit dem Grund „Übereinstimmung:“ (Name, Ehepartner, Angabe in diesem Haus, Angabe im selben Ort, Lebenszeit).
    Vorausgewählt ist niemand. Ohne Vorschlag fehlt der Abschnitt;
  - **Andere Person des Stammbaums**: Suche unter den Personen, die die Forschung kennt; „Personen, die die Forschung
    noch nicht hat, sind nach dem Senden des Stammbaums wählbar.“;
  - **Verknüpfen**: die Verknüpfung geht sofort an die Forschung. „Nur die Zeile des Hauses wird verknüpft; bei der
    Person wird nichts eingetragen.“, also auch kein Wohnort.
- **Verknüpfte Zeile:** der Name ist der Name der Person im Stammbaum und ein Link zu ihr, daneben steht
  **· verknüpft ›**. „Vielleicht verwandt“ und die Aktionen dazu verschwinden, und die Hypothese wird zurückgestellt,
  nicht entschieden. Ein Klick auf das Etikett öffnet die Einzelheiten: **Quellen** und **Verknüpfung**, also wer
  verknüpft hat (**von der Forschung verknüpft**, **von Hand verknüpft**) und wann, bei der Forschung die
  Übereinstimmung, und der Name „im Eintrag“.
- **Verknüpfung aufheben** in denselben Einzelheiten geht bei jeder verknüpften Zeile, auch bei einer von der
  Forschung, vom Agenten oder über **In den Stammbaum aufnehmen…** verknüpften. Die Zeile ist wieder außerhalb des
  Stammbaums, und die zurückgestellte Hypothese öffnet sich wieder. Die Person, ihr Wohnort und ihre Quellen bleiben im
  Stammbaum.
- **Familie außerhalb des Stammbaums finden** ([S10.3.8](#S10.3.8)) verknüpft sichere Übereinstimmungen ebenfalls: „Mit
  Personen des Stammbaums verknüpft: 2 Zeilen.“; die Vorschau für mehrere Häuser sagt „Zeilen, die die Forschung selbst
  mit Personen des Stammbaums verknüpft: 2.“
- **Grenzen:**
  - nur mit einer Forschung, die verknüpfen kann; verknüpfen und aufheben nur in einem bearbeitbaren Stammbaum
    außerhalb des Ansichtsmodus; ein Agent ist dafür nicht nötig;
  - bei einer Zeile, die der Agent oder ein Mensch mit einer anderen Person verknüpft hat, muss diese Verknüpfung zuerst
    aufgehoben werden;
  - die Ausgaben haben weder das Etikett **verknüpft** noch die Einzelheiten; eine verknüpfte Zeile ist in ihnen eine
    Person des Stammbaums.
- **Bedienung:** App: Hausseite → **Besitzer und Bewohner** → Name außerhalb des Stammbaums → **Ist eine Person des
  Stammbaums…**; **verknüpft ›** → **Verknüpfung aufheben**. Terminal: [S10.6.7](#S10.6.7).
- **Gilt seit:** App 3.40.0, Forschung 1.45.0

<!-- zdroj: app:626f5407 src/house-page.ts linkedMarkHtml (ne ve výstupu), linkedRowDetailHtml (dt.link, linkBy, linkMatch, linkRecord), houseRowDetailHtml (family-same), src/ui/house-same-ui.ts showHouseSameDialog (candidates, nikdo předem, PersonPicker jen personResearchRef), linkHouseRowSame, unlinkHouseRow (i links[řádek] stromu; osoba, bydliště a prameny zůstanou), src/ui/house-page-ui.ts familyLinked, src/ui/houses-ui.ts familyLinks · strings.ts houses.same.*, houses.page.act.same, unlink, linked, linkBy, linkWhy · research:176cc69d src/core/housepeople.ts CANDIDATES_MAX 5, sameLink (house.row.linked), unlinkItem; feature house.residentSame · dirigent:spec/145 T36 -->


<a id="S10.3.11"></a>
### S10.3.11 Widerspruch zum Durchgegangenen und erneutes Lesen

Zeigt ein Fund, dass das Haus in einer ohne Fund durchgegangenen Quelle hätte stehen müssen, trägt der Agent den
Widerspruch in **Was nicht bekannt ist** ein: „… – Widerspruch zu dem, was ohne Fund durchgegangen wurde: „…“. Es kann
übersehen worden sein; neu gelesen wird nur auf Wunsch des Menschen.“ Eine Aufgabe, eine Frage oder ein Lesen entsteht
daraus nicht von selbst.

- **Erneut lesen…** beim Widerspruch öffnet einen Dialog:
  - **Quelle**: die, in der nichts gefunden wurde;
  - **Jahre von** und **bis**: vorausgefüllt; beide sind nötig, als ganze Zahlen, das erste nicht nach dem zweiten;
  - eine Schätzung: 15 Minuten, solange die Forschung nichts gemessen hat;
  - erneut gelesen werden nur diese Quelle und nur die angegebenen Jahre. Die Geschichte des Hauses ändert sich nicht;
    ein Fund kommt unter den Widerspruch;
  - die Schaltfläche **Erneut lesen**, mit der Marke KI und ohne Terminal.
- **Eine Aufgabe:** sie geht an die Spitze der Warteschlange, und der Agent liest darin nur die angegebene Quelle und
  die Jahre; eine weitere Aufgabe legt er nicht an. Dasselbe Lesen entsteht kein zweites Mal: „Dieses Lesen ist schon in
  der Warteschlange der Forschung.“
- **Stand** unter dem Widerspruch: „die Quelle wird erneut gelesen: in der Warteschlange der Forschung“, „die Quelle
  wird gerade erneut gelesen“, „das erneute Lesen wartet auf Antwort“, „das erneute Lesen ist zurückgestellt“.
- **Ergebnis** unter dem Widerspruch: „erneut gelesen <Tag>“, die Jahre, **gefunden** oder **nicht gefunden**, ein Text
  und bei einem Fund die Quelle. Das früher Durchgegangene und der Widerspruch bleiben, wie sie waren.
- **Geklärt** trägt nur ein Mensch ein, sofort und ohne Dialog: „geklärt <Tag>“. **Klärung zurücknehmen** öffnet den
  Widerspruch wieder.
- **Grenzen:**
  - mit einer älteren Forschung oder App ist der Widerspruch nur Text;
  - **Erneut lesen…** nur dort, wo der Agent der Forschung erlaubt ist; auf einem anderen Gerät nach der Erlaubnis für
    Häuser;
  - nicht im Strom-Archiv und nicht beim Gerüst eines Ortes;
  - die gespeicherte Hausseite, das Buch und das Geschenk haben nur den Text des Widerspruchs.
- **Bedienung:** App: Hausseite → **Was nicht bekannt ist** → **Erneut lesen…**, **Geklärt**. Terminal: `strom house
  reread <Haus> --item u… --from <Jahr> --to <Jahr>` (`--in-turn` in der Reihenfolge der Warteschlange statt an der
  Spitze), `--settled yes|no`.
- **Gilt seit:** App neuer als 3.42.0, Forschung neuer als 1.47.0
- **Prüft der Code:** eine Aufgabe, ihre Quelle und Jahre, Abschluss erst mit Ergebnis, Start und **Geklärt** nur durch
  einen Menschen.

<!-- zdroj: app:03b0e1dd, f825f1c2 src/strings.ts houses reread, rereadState, settle, unsettle · research:cdc73f52, 2fc51ef3, eb089ff6 src/core/housereread.ts, src/commands/house.ts, assets/method/house.md (house-reread) · dirigent:spec/208 -->


<a id="S10.3.12"></a>
### S10.3.12 Hausporträt auf allen Geräten

Ein von Hand gewähltes Hausporträt ist auf allen Geräten derselben Forschung gleich, mit Ausschnitt, Quelle, Autor und
Ansicht von oben. Dasselbe gilt für das Entfernen.

- **Zwei Auswahlen:** die spätere gilt. Eine Auswahl, deren Zeit nicht bekannt ist, ersetzt keine Auswahl von einem
  anderen Gerät.
- **Frühere Porträts:** die Porträtauswahl bietet die Gruppe **Frühere Porträts** an, höchstens 5 je Haus. Das daraus
  gewählte gilt wieder auf allen Geräten.
- **Grenzen:**
  - ein Porträt, das die App selbst ausgeschnitten hat, wird nicht gesendet: jedes Gerät findet es für sich;
  - ohne Verbindung wird die Auswahl gesendet, sobald die Forschung wieder antwortet;
  - auf dem Gerät, das das Porträt empfangen hat, ist das kein Schritt zurück; zurückholen lässt es sich aus **Frühere
    Porträts**;
  - ein privates Porträt geht nur auf die eigenen Geräte derselben Forschung und bleibt als privat gekennzeichnet; in
    Ausgaben für andere geht es nicht ([S10.7.4](#S10.7.4));
  - in eine andere Forschung gehen Porträts nicht von selbst.
- **Bedienung:** Hausseite › **⋯** › **Hausporträt ändern…** › **Frühere Porträts**.
- **Gilt seit:** App 3.44.0, Forschung 1.49.0

<!-- zdroj: app:3ffef0473, 89827f6a0 (společný portrét, dřívější portréty, soukromý) · research:b3693090, 24f0bffc house.portrait · strings.ts houses.portrait.groupEarlier · dirigent:spec/145 T38 -->

<a id="S10.4"></a>
## S10.4 Ein Haus erforschen

Die Erforschung lässt sich bei jedem Haus des Stammbaums anfordern, auch bei einem Haus unter der Schwelle
([S10.1](#S10.1)) und bei einem Haus, das die Forschung noch nicht kennt ([S10.4.2](#S10.4.2)), ob die
**Hausgeschichte** ([S10.5](#S10.5)) eingeschaltet ist oder nicht. Die Erforschung des Hauses ermittelt seine
Geschichte, Lage und sein Aussehen ([S10.6](#S10.6)).

- **Stand des Hauses** bei der Zeile, auf der Seite, in der Sprechblase auf der Karte und im Fenster **Orte**: **nicht
  erforscht**, **in der Warteschlange**, **wird erforscht**, **fertig <Tag>**, **wartet auf Antwort** (mit
  **Antworten**), **zurückgestellt**, **eigene Recherche wartet auf Übernahme**, **in der Warteschlange: Aussehen des
  Hauses**; ab App 3.40.0 auch **der Forschung noch unbekannt** (sobald die App die Häuserliste der Forschung geladen
  hat) und **Lage nicht gefunden** ([S10.6.4](#S10.6.4)).
- **Hauptaktion nach Stand** (ab App 3.40.0), jede mit einer gedämpften zweiten Zeile:
  - nicht erforscht, zurückgestellt und ein Haus, das die Forschung nicht kennt → **Haus erforschen…** („Geschichte,
    Lage und Aussehen des Hauses“);
  - in der Warteschlange → **Jetzt erforschen** (nur bei eingeschalteter Hausgeschichte): die Aufgabe des Hauses kommt
    sofort an die Spitze der Warteschlange, ohne Dialog; die zweite Zeile „jetzt Platz 3 der Warteschlange“, wenn die
    Forschung die Reihenfolge nennt;
  - fertig → **Erneut erforschen…** („nur neue Quellen“);
  - wird erforscht, wartet auf Antwort und eigene Recherche wartet auf Übernahme → keine.
  Bis App 3.39.0 hießen die Aktionen **Hausgeschichte ermitteln…**, **An die Spitze der Warteschlange** und **Erneut
  anfordern…**.
- **Fenster Haus <Nummer>, <Ort> erforschen** (bei einem fertigen **Haus … erneut erforschen**): „Die Forschung
  ermittelt die Geschichte des Hauses (Matriken, Ortschroniken, Karten und weitere freigegebene Quellen), seine Lage und
  sein Aussehen.“, bei einem erneut erforschten Haus „Bereits durchsuchte Quellen werden nicht erneut durchsucht;
  gesucht wird nur in neuen und noch nicht durchsuchten Quellen.“; bei einem Haus unter der Schwelle „Das Haus liegt
  unter der Schwelle der automatischen Hausgeschichte (2 Generationen oder 30 Jahre); die Forschung nimmt es nicht von
  selbst.“; die Schätzung; **Benachbarte Häuser der Familie im Ort werden mitbearbeitet** (höchstens 3 Häuser, Häuser
  mit Geschichte vorausgewählt); **Material anhängen… (optional)**; **An die Spitze der Warteschlange** (unten);
  **Abbrechen** / **Erforschen** (**Erneut erforschen**). Danach „Haus 12 wird als Nächstes erforscht.“ oder ohne
  Spitze der Warteschlange „Haus 12 ist in der Warteschlange der Forschung.“
- **An die Spitze der Warteschlange oder in der Reihe** (App 3.40.0, Forschung 1.45.0): das Kästchen **An die Spitze
  der Warteschlange** („Sonst in der üblichen Reihenfolge der Warteschlange.“) ist angehakt. Angehakt: die Aufgabe des
  Hauses kommt an die Spitze der Warteschlange. Nicht angehakt: die Aufgabe wartet, bis sie in der Warteschlange an
  der Reihe ist. Das Kästchen gibt es nur bei eingeschalteter Hausgeschichte und mit einer Forschung, die es kann;
  sonst kommt ein angefordertes Haus immer an die Spitze, wie bisher.
- **Platz in der Warteschlange** (Forschung 1.45.0): ein Haus in der Warteschlange trägt seinen Platz in der
  Warteschlange, in der Reihenfolge, in der `strom run` die Aufgaben nimmt; die App zeigt ihn bei **Jetzt erforschen**.
- **Schätzung:** der Median der gemessenen Haussitzungen in dieser Forschung; solange nicht mindestens 3 gemessen
  sind, sind es 30 Minuten je Haus und 20 Minuten je Ortsgerüst, und ein Preis wird nicht gezeigt.
- **Welcher Weg:** bei eingeschalteter Hausgeschichte kommt die Aufgabe über die Brücke, ohne Terminal („Die Aufgabe
  kommt über die Brücke in die Warteschlange der Forschung, ohne Terminalfenster.“), mit der Marke KI. Bei
  ausgeschalteter: „Die Hausgeschichte ist in der Forschung aus: sie fragt im Terminal, zeigt die Schätzung und
  erforscht das Haus nach „ja“ sofort.“ ([S10.4.1](#S10.4.1)); die Aktion hat die Marke **KI + Terminal**
  ([S4.5.1](S4-research-from-the-app.md#S4.5.1)). **Jetzt erforschen** geht immer über die Brücke.
- **In der Warteschlange:** die Aufgabe eines Hauses ist angefordert und wird nie zurückgestellt. Das Ortsgerüst
  ([S10.5](#S10.5)) kommt, wenn der Ort es noch nicht hat, vor das Haus. Das Haus wartet auf das Gerüst seines Ortes
  auch nach dem Verschieben an die Spitze. Eine laufende Aufgabe wird nur verschoben, und die Nachbarn kommen zu ihr
  hinzu. Ein fertiges Haus wird erneut nur in neuen Quellen gesucht, mit einer neueren Forschung nach dem Umfang
  (unten).
- **Grenzen:**
  - nur ein Haus, in dem jemand aus dem Stammbaum lebte; der Ort muss ein Ort der Forschung sein, oder die Forschung
    fügt ihn mit dem Haus hinzu ([S10.4.2](#S10.4.2)); Nachbarhäuser nur aus demselben Ort;
  - Nachbarn werden nicht angeboten bei einem Haus in der Warteschlange, in Arbeit oder wartend und bei einem erneut
    erforschten;
  - nicht im Strom-Archiv und nicht bei einer Forschung, die auf einen Agenten wartet;
  - bei ausgeschalteter Hausgeschichte nur dort, wo die App das Terminal der Forschung öffnen kann; **Jetzt
    erforschen** bei ausgeschalteter gar nicht;
  - eine Ablehnung (Forschung beschäftigt, gesperrt, Festplatte voll, keine Verbindung) nennt den Grund und ändert
    nichts.
- **Bedienung:** App: Hauptaktion im aufgeklappten Haus und ⋯ beim Haus im Fenster **Häuser**, auf der Hausseite, in
  der Sprechblase auf der Karte, im Fenster **Orte** (**Hausgeschichte <Nummer>**); Terminal: [S10.4.1](#S10.4.1).
- **Wann ein Haus erforscht ist** (App neuer als 3.42.0 mit Forschung neuer als 1.47.0): nur mit ermittelter Geschichte.
  Lage oder Aussehen genügen nicht, auch nicht für den Chip **Erforscht**, die Anzahlen, das Geschenk und das Buch. Ein
  erforschtes Haus, dessen Lage oder Aussehen noch gesucht wird, bleibt **fertig** (ohne Tag) und hat daneben „in der
  Warteschlange: Lage des Hauses“, „Lage des Hauses wird gesucht“ oder „in der Warteschlange: Aussehen des Hauses“;
  **Erneut erforschen…** bleibt.
- **Umfang der Erforschung** (App neuer als 3.42.0 mit Forschung neuer als 1.47.0, nicht auf einem verbundenen Gerät):
  - ohne Wahl wird ein nicht erforschtes Haus in allen Quellen durchgesehen, Haus und Bewohner; ein erforschtes nur in
    den nicht durchgesehenen (neue, teilweise gelesene, nicht geöffnete) und nur das Haus. Die zweite Zeile der Aktion
    lautet „nur nicht durchgesehene Quellen“ oder „alles durchgesehen“; dann entsteht ohne Wahl des Umfangs keine
    Aufgabe;
  - **Umfang ändern…** bietet die Quellen an: **Nur nicht durchgesehene Quellen**, **Ausgewählte Quellen**, **Alles
    erneut**; und was gesucht wird: **Nur das Haus** (Gebäude, Lage, Karten, Chroniken, Grundbücher, Besitzer) oder
    **Haus und Bewohner** (zusätzlich Matriken und Volkszählungen). **Standardumfang wiederherstellen** hebt die Wahl
    auf;
  - **Alles erneut** löscht nichts: Funde, Lage, Aussehen, Erzählung und Einträge eines Menschen bleiben, Neues kommt
    hinzu und ein Widerspruch wird als Widerspruch eingetragen;
  - Quellen, die ein Mensch von Hand durchgeht, lassen sich nicht auswählen; das Fenster nennt ihre Anzahl.
- **Gilt seit:** App 3.33.0, Forschung 1.38.0; App 3.40.0: Namen der Aktionen, **Haus erforschen…** bei jedem Haus
  des Stammbaums, die Stände **der Forschung noch unbekannt** und **Lage nicht gefunden**; Forschung 1.45.0: **An die
  Spitze der Warteschlange** als Wahl und der Platz in der Warteschlange

<!-- zdroj: app:088d4657, aa4b1675 src/ui/house-request-ui.ts, src/ui/house-scope-view.ts, src/house-bridge.ts (house.request.scope; ne na připojeném zařízení) · research:67ba89a8, 17f3d86f · dirigent:spec/210 -->

<!-- zdroj: app:fdff31f0, 406c7e7a src/ui/house-request-ui.ts houseActionOf (none/held → research, queued → next jen on, done → again, takeover nic), houseActionMark (next nebo on: AI; off: AI + terminál), renderHouseRequest (title/titleAgain, what/againWhat, below, neighbours, attach, top jen on && house.request.top, M.top/topHint), toastNext/toastQueue · src/ui/house-state-ui.ts (st.unknown po načtení seznamu, locate-none) · strings.ts houses.req.* (research, next, again, note.*, title, titleAgain, what, below, modeQueue, modeTerminal, go, goAgain, toastQueue, toastNext), houses.st.unknown, locateNone · research:d1cadd2e src/core/live.ts POST /houses/request top (house.request.top), GET /houses queuePos (house.queuePos), src/core/houseauto.ts askHouse (top !== false → queueAt next) · dřívější zdroj: src/core/houseauto.ts houseEstimate (HOUSE_MEASURED_MIN 3, HOUSE_MINUTES 30, TOWN_MINUTES 20), src/core/live.ts houseRequestWrite (403 house.link, 404 house.unknown, 409 house.archive, 503 research.busy) · CHANGELOG.cs.md aplikace 3.40.0, výzkum 1.45.0 „Domy“ · dirigent:spec/145 T31 -->

<!-- zdroj: app:b5b3aca3 houseHistoryDone, houseResultDone, houseStateShown, strings.ts queuedLocation, runningLocation, queuedLook · dirigent:spec/208 -->

<a id="S10.4.1"></a>
### S10.4.1 Anfordern im Terminal und über einen Link

Im Terminal wird ein Haus mit `strom house request <Haus> [--with <Haus>,<Haus>]` angefordert. Die Forschung gibt die
Schätzung aus („Etwa N Minuten Arbeit des Agenten; das kostet Zeit des Agenten und Nutzung des Abos.“, ein Preis nur
gemessen) und fragt **Die Geschichte des Hauses <Haus> suchen (eine Sitzung des Agenten)?** (Enter = nein). Nach Ja:
„Die Geschichte des Hauses <Haus> kommt zuerst an die Reihe, bei der nächsten Sitzung der Forschung.“

- **Aus der App** (bei ausgeschalteter Hausgeschichte) öffnet der Link das Terminal mit der Überschrift **Die Strom-App
  bittet um:** „die Geschichte des Hauses <Haus> suchen – Nummern, Besitzer und Bewohner, was mit ihm geschah“. Das
  Terminal prüft zuerst, dass der Agent auf dem Computer ist, zeigt die Schätzung und fragt. Danach „Die Geschichte des
  Hauses <Haus> steht in der Warteschlange an erster Stelle.“ und **Die Arbeit des Agenten gleich starten?**
- **Ohne Bestätigung:** beim Starten des Agenten aus der App ohne Bestätigung
  ([S4.5.5](S4-research-from-the-app.md#S4.5.5)) gibt es die Schätzung in einer Zeile aus, auch mit Preis, und startet
  die Arbeit ohne Frage.
- **Grenzen:**
  - der Agent fordert ein Haus nicht selbst an, es ist das Wort eines Menschen; ohne Terminal braucht der Befehl
    `--yes`;
  - ein Haus ohne Personen des Stammbaums, ein Ort, der kein Ort der Forschung ist, oder Nachbarn aus einem anderen
    Ort: „Nichts wurde getan.“ mit Grund;
  - eine Bestätigung vom Telefon nur ohne Preis; mit Preis fragt der Computer;
  - `strom house request` steht nicht in der Hilfe `strom help house`; ihn ruft der Link aus der App auf.
- **In der Reihe, nicht an der Spitze** (Forschung 1.45.0): `--in-turn` bei einem Haus lässt seine Aufgabe in der
  üblichen Reihenfolge der Warteschlange warten („… waits in the queue in its own turn“); ohne es kommt ein Haus immer
  an die Spitze. Mehrere Häuser (`--town`, Aufzählung) kommen nur mit `--next` an die Spitze.
- **Auch mit dem Ort** (Forschung 1.45.0): `--add-town` bei einem Haus, dessen Ort noch kein Ort der Forschung ist,
  legt zuerst den Ort aus dem Namen in den Angaben an ([S10.4.2](#S10.4.2)); ein Ort dieses Namens schon eingetragen:
  abgelehnt. Der Link aus der App tut es bei **Mit dem Ort erforschen**.
- **Bedienung:** Terminal: `strom house request A0001`, `strom house request "Lhota 16" --with "Lhota 17"`,
  `strom house request A0001 --in-turn --yes`, `strom house request "lhota|16" --add-town --yes`.
- **Umfang** (Forschung neuer als 1.47.0, [S10.4](#S10.4)), nur bei einem einzelnen Haus: `--scope new` (neue
  Quellen), `rest` (unvollständige), `unpassed` (beides) oder `all` (alles erneut); `--source <id>,<id>` ausgewählte
  Quellen; `--house-only` nur das Haus, `--with-people` Haus und Bewohner. Ohne Wahl werden bei einem erforschten Haus
  die neuen Quellen durchgesehen, und wenn es keine gibt, die unvollständigen. Die Quellen des Hauses mit ID und Stand
  zeigt `strom house sources A0001`.
- **Gilt seit:** Forschung 1.38.0; `--in-turn` und `--add-town` Forschung 1.45.0

<!-- zdroj: research:67ba89a8, 17f3d86f src/commands/house.ts request --scope, --source, --house-only, --with-people · dirigent:spec/210 -->

<!-- zdroj: research:src/commands/house.ts request (hidden, L232; ui.house.ask, ui.house.minutes, ui.house.usd, ui.house.asked, ui.house.again, ui.house.kept, --yes) · src/cli/menu-links.ts 436–482 (ui.link.asks, ui.link.what.house.search, ui.link.house.none/with/town, ui.link.noconfirm, ui.link.house.done, ui.link.house.now → strom run --task) · src/core/links.ts 525–546 · src/commands/links.ts 164–176 · commit 226f86e1 (K6.3a) · nález: house request skrytý v helpu · research:d1cadd2e src/commands/house.ts request --in-turn, --add-town (jen jeden dům, house.body), src/cli/menu-links.ts houseSearch addTown -->

<a id="S10.4.2"></a>
### S10.4.2 Ein Haus, das die Forschung nicht kennt, und ein Ort, den sie nicht hat

**Haus erforschen…** geht auch bei einem Haus, das die Forschung noch nicht kennt, und bei einem Haus in einem Ort,
den die Forschung nicht unter ihren Orten hat. Der Dialog sagt, was geschieht, bevor etwas gesendet wird.

- **Das Haus kam im Stammbaum nach dem letzten Senden an die Forschung hinzu:** „Die Forschung kennt das Haus noch
  nicht: es kam im Stammbaum hinzu und die Änderungen sind noch nicht in der Forschung.“ und „Die Änderungen werden
  zuerst an die Forschung gesendet; sobald sie gelesen sind, wird das Haus eingereiht.“ Schaltfläche **An die
  Forschung senden und erforschen**.
- **Die Forschung hat das Haus in ihrer Kopie des Stammbaums nicht gefunden:** der Dialog sagt warum („Die Adresse ist
  im Stammbaum anders geschrieben, als die Forschung sie liest, oder das Haus ist nur von Hand aus mehreren Nummern
  verbunden. Es hilft, die Adresse bei der Person zu korrigieren; …“) und hat nur **Schließen**.
- **Ein Ort, den die Forschung nicht unter ihren Orten hat:** „Die Forschung hat Lhota noch nicht unter ihren Orten.“
  und „Das Erforschen fügt den Ort hinzu und reiht das Haus mit ihm ein. Das erste Haus des Ortes braucht zusätzlich
  den Rahmen des Ortes, etwa 20 Min.“ Schaltfläche **Mit dem Ort erforschen**. Die Forschung legt den Ort mit dem
  Namen an, wie ihn die Angaben des Hauses schreiben, und ergänzt nichts weiter (ohne Koordinaten und Art des Ortes;
  den Ort bestimmt das Ortsgerüst, [S10.5](#S10.5)), und reiht das Haus ein.
- **Ein Ort dieses Namens ist schon in der Forschung:** die Forschung legt den Ort kein zweites Mal an; welchen Ort
  die Angaben meinen, entscheidet ein Mensch. Die App sagt „Lhota ist mehrmals in der Forschung; welcher Ort in den
  Fakten gemeint ist, wird in der Forschung festgelegt.“
- **Eine ältere Forschung** ohne Hinzufügen des Ortes: der Dialog hat dieselben Sätze und nur **Schließen**.
- **Eine Ablehnung** der Forschung (Haus oder Ort, die sie nicht kennt, Material, Erzählung, Lage, Bild, Bestätigung)
  sagt die App mit eigenen Worten, nie mit dem englischen Satz der Brücke.
- **Bedienung:** App: **Haus erforschen…** im Fenster **Häuser** und auf der Hausseite. Terminal: `strom house
  request <Haus> --add-town` (damit auch über den Link der App).
- **Gilt seit:** App 3.40.0; Hinzufügen des Ortes Forschung 1.45.0

<!-- zdroj: app:fdff31f0, 4619e5ce src/ui/house-request-ui.ts (phase unsent/missing/town, goSend, goTown, town: "add" jen s house.request.town, bez něj jen Zavřít), house-bridge.ts (town-same vlastním textem) · strings.ts houses.req.unknownUnsent, unknownUnsentHow, unknownMissing, unknownMissingWhy, townArea, townHow, townSame, goSend, goTown · research:d1cadd2e src/core/houseauto.ts askHouse addTown → townOfFacts (název z údajů, bez souřadnic a druhu), townOfFactsName (house.town, house.town.same), src/commands/house.ts request --add-town, src/cli/menu-links.ts houseSearch (town=add), src/core/live.ts POST /houses/request town: "add" (house.request.town) · test/cli/house-request-town.test.ts · dirigent:spec/145 T31 Z2 -->

<a id="S10.5"></a>
## S10.5 Hausgeschichte: Häuser von selbst

Bei eingeschalteter **Hausgeschichte** legt die Forschung Aufgaben zu Häusern selbst an. Standardmäßig ist sie aus;
einschalten darf sie nur ein Mensch.

- **Welches Haus:** es hat einen Eintrag mindestens eines **direkten Vorfahren**; darin lebten **2 Generationen,
  oder** die Einträge umfassen **30 Jahre**; der älteste Eintrag ist **älter als 100 Jahre**; der Ort ist ein Ort der
  Forschung. Zuerst Häuser mit den meisten Vorfahren, dann die ältesten.
- **Wie viele auf einmal:** höchstens **3** offene Gruppen von Hausaufgaben. Eine Gruppe ist ein Haus und benachbarte
  Häuser desselben Ortes mit gemeinsamem Nachnamen, höchstens 3 Häuser.
- **Ortsgerüst:** einmal je Ort, vor seinen Häusern: Herrschaft und Großgut, Pfarrei, Katastralgemeinde, alte Namen,
  wo die Grundbücher und die Zählbögen liegen. Die Häuser des Ortes warten darauf.
- **Kette:** Ortsgerüst → Haus → Aussehen des Hauses ([S10.7](#S10.7)). Bei einer Forschung neuer als 1.47.0 stehen vor
  dem Gerüst einmal die Quellen des Gebiets ([S10.5.2](#S10.5.2)).
- **Reihenfolge in der Warteschlange:** von selbst entstandene Hausaufgaben erst nach der Familienforschung;
  `strom queue` sagt es. Angeforderte Häuser kommen an die Spitze ([S10.4](#S10.4)).
- **Grenzen:**
  - ein Haus ohne laufende Aufgabe, noch nicht erforscht; eine Aufgabe, die ein Mensch verworfen hat, entsteht nicht
    von selbst wieder;
  - nicht im Strom-Archiv und nicht bei einer Forschung, die auf einen Agenten wartet;
  - eine fertige Aufgabe eines Hauses oder Gerüsts schließt der Agent nur, wenn eingetragen ist, was die Aufgabe haben
    soll ([S10.6](#S10.6)).
- **Gilt seit:** Forschung 1.38.0
- **Prüft der Code:** Auswahl der Häuser, Zahl der Gruppen, Gerüst und Kette.

<!-- zdroj: research:src/core/houseauto.ts qualifies (přímý předek, HOUSE_SPAN 30, HOUSE_AGE 100, obec = místo), raiseHouseTasks (HOUSE_AUTO_OPEN 3, HOUSE_GROUP_MAX 3), townTask, createTownTask/createHouseTask/createLookTask (priorita 1, enrich, původ house:town:L…, house:A…, house:look:A…) · src/core/houses.ts houseChain · src/core/queue.ts houseOrder, 493, 546–548 · src/core/config.ts houses (nenastaveno = off) · cs.json house.town.what/why, house.research.what/why · commity 80bd90e2, f325b1c1, 1abbdd7f · dirigent:spec/030 rozhodnutí 26. 11. -->

<a id="S10.5.1"></a>
### S10.5.1 Hausgeschichte ein- und ausschalten

**Hausgeschichte** und **Aussehen der Häuser** sind Einstellungen der Forschung: für alle Forschungen auf dem Computer
oder für einen Stammbaum (der Wert des Stammbaums gewinnt). Die Hausgeschichte ist standardmäßig aus, das Aussehen der
Häuser an.

- **In der App:** **Forschung für diesen Stammbaum › Quellen › Hausgeschichte** unter **Volkszählungen**: „Die
  Forschung bearbeitet selbst die Häuser direkter Vorfahren, in denen die Familie mindestens zwei Generationen oder 30
  Jahre lebte und deren ältester Eintrag älter als 100 Jahre ist. Andere Häuser nur auf Anforderung.“ Ausgeschaltet
  zeigt sie eine Schätzung („Der Auftrag umfasst N Häuser in M Orten · etwa <Dauer> Arbeit des Agenten · verbraucht
  das KI-Abo“). Das Einschalten fragt (**Hausgeschichte einschalten?**), das Ausschalten auch (**Hausgeschichte
  ausschalten?**: „Wartende Hausaufträge werden zurückgestellt, fertige Ergebnisse bleiben.“). Eingeschaltet zeigt sie
  „Ein · N Häuser: N fertig, N in Arbeit, N in der Warteschlange“ und **Häuser ›**, und **Auch das Aussehen der
  Häuser: ein** / **aus** (änderbar im Terminal). Geschrieben wird über die Brücke, ohne Terminal: es ist die
  Entscheidung eines Menschen in der App.
- **Im Terminal:** **Einstellungen › Hausgeschichte in dieser Forschung** (an, „ein, ohne das Aussehen der
  Häuser“, aus, „aus, N Aufgaben der Häuser zurückgestellt“). Vor dem Einschalten sagt es, was die Forschung tun wird
  („Ein einzelnes Haus lässt sich immer anfordern.“), die Zahl der Häuser und die Schätzung („N Häuser in M Gemeinden,
  insgesamt etwa N Minuten Arbeit des Agenten“) und fragt (Enter = nein). Eingeschaltet bietet es **Auch das Aussehen
  der Häuser** und **Hausgeschichte ausschalten**.
- **Das Ausschalten** stellt nur wartende Hausaufgaben zurück, die von selbst entstanden sind (Gerüst, Haus,
  Aussehen). Angeforderte, laufende, von einem Menschen zurückgestellte, die Übernahme einer Recherche und Aufgaben mit
  Material bleiben. Nach dem Einschalten kehren die zurückgestellten zurück; fertige Ergebnisse bleiben.
  `strom task list` markiert sie mit „held: houses off“; sie warten nicht auf einen Menschen.
- **Aussehen der Häuser aus:** die Aufgabe eines Hauses schreibt nur das kurze Aussehen; eine Aufgabe zum Aussehen
  folgt nicht.
- **Grenzen:**
  - einschalten darf nur ein Mensch: im Terminal, im Menü, in einem Systemfenster oder in der App; versucht es der
    Agent, fragt ein Systemfenster, das der Agent nicht sieht; ausschalten darf jeder;
  - in der App gibt es die Zeile nicht beim Strom-Archiv und nicht bei einer Forschung, die auf einen Agenten wartet;
  - **Häuser ›** gibt es nur bei einem geöffneten Stammbaum.
- **Bedienung:** App: **Forschung → Weitere Aktionen → Forschung für diesen Stammbaum… → Quellen →
  Hausgeschichte**; Terminal: **Einstellungen › Hausgeschichte in dieser Forschung**,
  `strom config set houses on|off --for-tree`, `strom config set houses.look on|off --for-tree`.
- **Gilt seit:** Forschung 1.38.0, App 3.33.0
- **Prüft der Code:** Einschalten nur durch einen Menschen; was das Ausschalten zurückstellt.

<!-- zdroj: research:src/core/config.ts houses (housesSwitch, nenastaveno off), houses.look (housesLook, nenastaveno on) · src/commands/setup.ts housesDecision 1679–1697 (requireHuman, okno systému, STROM_FOR_APP; vypnout kdokoli), ui.consent.houses(.tree) · src/cli/menu-settings.ts housesLabel/housesStep 253–297 (ui.settings.houses*, --for-tree) · src/core/live.ts housesWrite POST /houses (409 house.archive) · src/core/houses.ts houseHeld (jen vzniklé samy, af7194c5) · src/commands/tasks.ts 979–1045 (held: houses off) · src/core/waiting.ts 458–460 · app:src/ui/research-tree-settings-ui.ts renderResearchHousesRow (house.auto, researchHousesShown: ne archiv, ne čekající na agenta), src/ui/houses-auto-view.ts · strings.ts houses.auto.* · commity app 3ea32837, research 80bd90e2, 3c9e4853, 9242429a · nález: vypnutí odkládá jen úkoly vzniklé samy (spec 030 K6.1) -->

<a id="S10.5.2"></a>
### S10.5.2 Quellen zu Häusern nach Gebiet

Woraus sich die Geschichte der Häuser schöpfen lässt, ermittelt die Forschung selbst, einmal je Gebiet; die Liste gilt
dann für alle Orte und Häuser des Gebiets. Das geht für jedes Land. Die mit Strom gelieferten Quellen sind nur ein
Ausgangspunkt: die Aufgabe prüft, berichtigt und ergänzt sie.

- **Ein Gebiet** ist ein Raum mit gemeinsamen Quellen (Böhmen, Mähren, Sachsen, Galizien), kein heutiger
  Verwaltungsbezirk. Die Forschung bestimmt es aus dem Eintrag des Ortes (Staat, Region, Bezirk, Namen, Archiv der
  Matriken), dann aus der Ortskarte der Forschung, zuletzt aus dem Punkt. Lag der Bezirk des
  Ortes in zwei Ländern, entscheidet zwischen ihnen die Ortskarte, dann der Punkt; zu zwei Gebieten gehört ein Ort nur
  dort, wo keines von beiden entscheidet.
- **Dasselbe Gebiet unter mehreren Namen:** seine Listen werden von selbst verbunden, keine Quelle geht verloren. Was
  nicht sicher ist, bleibt getrennt; `strom house sources` zeigt es mit dem Befehl zum Verbinden.
- **Ein Ort ohne bestimmte Lage** gehört zu keinem Gebiet und wartet auf keine Aufgabe. Für ihn gilt die allgemeine
  Liste, bei einem unsicheren die Quellen aller möglichen Gebiete, und der Agent soll seine Lage zuerst bestimmen. Die
  Zuordnung kommt dann von selbst.
- **Die Aufgabe „Quellen für die Hausgeschichte“** mit dem Namen des Gebiets entsteht bei eingeschalteter Hausgeschichte, einmal
  für jedes Gebiet, in dem Häuser erforscht werden oder wurden, auch nach einer Aktualisierung der Forschung. Ohne einen
  Lauf der Forschung beginnt nichts.
- **Was sie ermittelt:** Adressregister, Topografien und Ortsbeschreibungen, Kataster und alte Karten, Grundbücher und ihr
  Archiv, Flurnamen, Luftbilder, freie Bilder, Regeln der Hausnummerierung. Die Aufgabe lässt sich erst schließen, wenn
  zu jeder Art eine Quelle eingetragen ist oder dass es keine gibt.
- **Was wartet:** Ortsgerüste und Häuser eines Gebiets, das noch keine Liste hat. Häuser anderer Gebiete und die
  Familienforschung warten nicht. Die Aufgaben der Gebiete laufen einzeln, zuerst das Gebiet mit den meisten Häusern.
  Endet ein Versuch ohne Ergebnis, geht es bei den Häusern mit den bisherigen Quellen weiter.
- **Wann sich die Liste von selbst erneuert** (bei eingeschalteter Hausgeschichte), nur im betroffenen Teil:
  - eine neue Version der Forschung liefert für das Gebiet andere Quellen mit;
  - eine Quelle antwortete an zwei Tagen im Abstand von mindestens **7 Tagen** nicht; ein einzelner Ausfall oder eine
    Ablehnung der Website zählt nicht;
  - die Forschung stieß auf einen Ort oder eine Zeit, die die Liste nicht abdeckt.
- **Wann nicht:** wegen des Alters; aus demselben Grund früher als nach **30 Tagen**; solange das Gebiet eine laufende
  Aufgabe hat; aus einem Grund, dessen Aufgabe ein Mensch verworfen hat. Während der Erneuerung gilt die bisherige Liste
  und die Häuser warten nicht.
- **Fertige Häuser und Orte** öffnen sich wegen einer neuen Liste nicht von selbst wieder. Die neuen Quellen kommen an die
  Reihe, wenn das Haus erneut angefordert wird.
- **In der App:** die Zeile **Quellen zu Häusern** unter der Hausgeschichte zeigt den Stand der Gebiete: „ermittelt“
  mit Datum, „ermittelt …, wird ergänzt“, „vorerst Standard“, „in der Warteschlange“, „wird ermittelt“, gegebenenfalls
  „letzter Versuch nicht beendet“; ab vier Gebieten nur Anzahlen. **Gebiete und Quellen…** (bei einer älteren
  Forschung **Quellen ermitteln…**) öffnet ein Fenster mit der Auswahl der Gebiete; vorausgewählt sind die ohne Liste.
  Ein ermitteltes Gebiet lässt sich neu ermitteln, eines in der Warteschlange nicht. **In die Warteschlange** setzt
  die Aufgaben an den Anfang der Warteschlange, wo sie auf den nächsten Lauf der Forschung warten: sofort startet
  nichts.
- **Im Terminal:** `strom house sources` zeigt die Gebiete und ihren Stand, `--region <Gebiet>` die ganze Liste.
  `strom house sources find --region <Gebiet>` setzt die Aufgabe an den Anfang der Warteschlange; vorher nennt es die
  Schätzung und fragt (Enter = nein).
- **Grenzen:**
  - auf Wunsch eines Menschen lässt sich die Aufgabe auch bei ausgeschalteter Hausgeschichte einreihen (die Quellen
    werden nur vorbereitet, Häuser werden nicht erforscht) und ohne die 30 Tage abzuwarten; eine zweite Aufgabe für
    dasselbe Gebiet entsteht nicht;
  - die Schätzung beträgt 20 Minuten Arbeit des Agenten je Gebiet, solange die Forschung keine eigene Messung hat;
  - was ein Mensch in die Liste eingetragen oder aus ihr genommen hat, überschreibt der Agent nicht;
  - die Liste erlaubt nichts: eine neue Website hat unbekannte Bedingungen und für sie gelten die vorsichtigen Regeln
    ([R9](R9-archives.md)); die Einwilligung gibt nur ein Mensch;
  - die Zeile in der App gibt es nicht auf dem Telefon oder einem anderen verbundenen Gerät, im Strom-Archiv, bei einer
    Forschung, die auf einen Agenten wartet, bei einer älteren Forschung und bei einem Stammbaum ohne Haus mit Ort; läuft
    die Forschung nicht, ist die Schaltfläche inaktiv.
- **Bedienung:** App: **Forschung → Weitere Aktionen → Forschung für diesen Stammbaum… → Quellen → Quellen zu Häusern**;
  Terminal: `strom house sources`, `strom house sources find --region <Gebiet>`.
- **Die Quellenliste eines Gebiets in der App:** im Fenster **Quellen zu Häusern** öffnet sie die Anzahl der Quellen
  beim Gebiet. Die Quellen stehen nach Art, jede mit Jahren, wer sie durchgeht und Herkunft (mitgeliefert, von der
  Forschung ermittelt, von einem Menschen hinzugefügt); unten **Ausgeschlossen und ungültig**.
  - **Quelle hinzufügen…**: Art, was sie enthält, Adresse, Jahre und wer sie durchgeht (**Die Forschung** / **Ein
    Mensch von Hand**); für die Forschung ist die Adresse Pflicht;
  - eine eigene Quelle hat **Bearbeiten…** und **Löschen…**, die übrigen nur **Adresse und Jahre berichtigen…**; jede
    lässt sich **Ausschließen…** und **Zurückholen**;
  - eine Änderung gilt für alle Häuser des Gebiets und wird erst bei der nächsten Erforschung genutzt; nichts startet
    und die Hausgeschichten ändern sich nicht;
  - der Filter nach Stand hat die Stände des Fensters **Archive** ([R9.2.1](R9-archives.md#R9.2.1)) und
    **Ausgeschlossen**;
  - läuft die Forschung nicht, lässt sich die Liste nur lesen; auf einem verbundenen Gerät gibt es sie nicht.
- **Wer eine Quelle durchgeht**, bestimmt die Einstellung ihrer Website, wie bei den Archiven
  ([R9.2](R9-archives.md#R9.2)); bei einer eigenen Quelle hat die Wahl des Menschen Vorrang, eine verbotene Website
  erlaubt sie aber nicht. Bei einer Quelle von Hand steht der Grund „von Hand: …“: Bedingungen der Website, ihre
  Einstellung, Wahl des Menschen, Quelle nicht im Web, Anmeldung, bezahlter Zugang, Prüfung, ob es ein Mensch ist,
  Straßenpanorama, die Website hat den Agenten abgelehnt oder der Agent hat keinen verbundenen Browser.
- **Änderungen im Terminal:** `strom house sources add`, `edit`, `mark --off`, `mark --on` und `remove` (nur eigene).
- **Gilt seit:** Forschung neuer als 1.47.0, App neuer als 3.42.0
- **Prüft der Code:** Bestimmung des Gebiets, eine Aufgabe je Gebiet, das Warten, Gründe und Fristen der Erneuerung,
  das Wort des Menschen in der Liste. **Nur Methodik:** in die Liste kommt nur eine Quelle, die der Agent geöffnet
  hat; was nur ein Mensch durchgehen kann, kennzeichnet er zum Durchgehen von Hand.

<!-- zdroj: app:97129a3d, 8619b33b, eb60e0e1 src/ui/house-regions-ui.ts, strings houses.regions · research:42116b83, b25d2083 src/commands/house.ts sources add/edit/mark/remove · dirigent:spec/210 -->

<!-- zdroj: research:90400e5b src/core/sourceregion.ts ofTwo, sameRegions · src/core/regionsources.ts listsApart · research:10c035ac src/core/houseregions.ts raiseRegions, refreshDue (REFRESH_DAYS 30), askRegions, regionEstimate (REGION_MINUTES 20) · src/core/regionsources.ts REGION_KIND_SAID, markRegionSource (FAILED_DAYS 7), addRegionGap · src/core/sourceregion.ts placeRegions · src/core/houses.ts houseChain, regionsTried · src/core/queue.ts houseOrder · src/commands/house.ts house sources, find · assets/method/house.md house-region, house-region-refresh · assets/housesources.json · app:d07eb0e0 src/ui/house-regions-ui.ts, src/ui/houses-regions-view.ts, strings houses.regions · dirigent:spec/209 -->

<a id="S10.6"></a>
## S10.6 Wie der Agent ein Haus erforscht

Die Aufgabe eines Hauses bekommt von der Forschung ein Briefing: die Personen des Stammbaums im Haus mit Jahren und
Angaben, das Ortsgerüst, was durchgesehen wurde, was von Hand durchzugehen ist, was nicht bekannt ist, übernommene
Angaben zum Lesen ([S10.6.2](#S10.6.2)), das bisherige Aussehen, Material, Nachbarhäuser und eine Liste der Quellen
nach Land ([S10.6.1](#S10.6.1)). Die Liste ist die Arbeitsliste des Agenten; ins Haus kommen nur Funde mit Quelle und
eine Zeile „durchgesehen“ mit der Liste.

1. **Welches Haus und wo:** zuerst das Haus bestimmen; bei einem Haus ohne bekannte Lage zuerst die Lage ([S10.6.3](#S10.6.3)). Die heutige Nummer nach dem Adressregister; Dörfer haben ihre
   Nummerierung meist behalten, Städte haben um 1805–1815 und 1884 umnummeriert. Eine Umnummerierung schlägt der Agent
   nur vor, bestätigen muss sie ein Mensch ([S10.1.2](#S10.1.2)). Lässt sich das Haus nicht bestimmen, wartet die
   Aufgabe auf Antwort und der Agent sucht nicht weiter.
2. **Liste der Quellen aus dem Briefing:** Adressregister, Flurnamen, Gewässer, Orthofoto heute und alte Luftbilder,
   Topographie aus dem Gerüst, örtliche Websites. Bei einem besonderen Gebäude (Mühle, Wirtshaus, Schmiede, Pfarrhaus,
   Schule) auch andere Gebäude derselben Art im Ort, das Gewässer und der Mühlgraben und woher der Besitzer kam.
3. **Zeitleiste, Besitzer, Bewohner:** Volkszählungen nach Hausnummern (wo das Archiv sie freigibt), Matriken nach
   Nummern, Grundbücher. Besitzer (von–bis, wie sie das Haus erwarben) getrennt von Bewohnern (Bauer, Ausgedinger,
   Inwohner, Knecht, Mieter). Volkszählungen nennen Besitzer nur 1910 und 1921. Personen außerhalb des Stammbaums sind
   Bewohner, nie neue Personen des Stammbaums. Ab Forschung 1.45.0 nur in der Zeit der Familie im Haus
   ([S10.6.5](#S10.6.5)); wen ein Eintrag mit der Familie verbindet (Pate, Zeuge, Braut aus dem Haus), schreibt der
   Agent als mögliche Verwandtschaft ([S10.6.6](#S10.6.6)).
4. **Kurzes Aussehen** immer ([S10.7](#S10.7)); eine Kartenebene mit Namen.
5. **Ende:** was nicht bekannt ist, was nur im Lesesaal liegt, was von Hand durchzugehen ist, und die Prüfung des
   Aussehens. Schritte von Hand und der Lesesaal sind eine Liste für einen Menschen, nie eine neue Aufgabe. Ein erneut
   angefordertes Haus ergänzt nur, was fehlt, im Umfang seiner Aufgabe ([S10.4](#S10.4)). Sackgassen (wann das Haus
   entstand, die alte Nummer vor der Umnummerierung, die Zeit vor der ersten Nummerierung) nur in einer Aufgabe, die
   die Geschichte in die Vergangenheit erweitert.

- **Fertige Aufgabe:** die Aufgabe eines Hauses oder Gerüsts schließt der Agent nur, wenn eingetragen ist: eine Zeile
  „durchgesehen“ mit der Liste; beim Haus ein kurzes Aussehen oder dass über das Aussehen nichts bekannt ist; mit
  Aussehen der Häuser die Prüfung des Aussehens; keine ungelesene übernommene Angabe aus dem Web. Bei Agenten, deren
  Suchen die Forschung sieht (Claude, Grok), zusätzlich mindestens 3 Suchen und Seiten. Sonst „Aufgabe noch nicht
  fertig – die Liste der Quellen des Hauses ist nicht durchgegangen“.
- **Sicherheit** jeder Angabe: **sicher**, **wahrscheinlich**, **geschätzt** (bei einer Nummer zusätzlich
  **vermutlich**); der Agent erhöht sie nie. Herkunft: Forschung, aus der eigenen Recherche, von Hand eingetragen.
- **Grenzen:**
  - die Prüfung der fertigen Aufgabe hat die Aufgabe eines Hauses und eines Gerüsts, nicht die Aufgabe zum Aussehen;
    sie läuft nur, wenn der Agent die Aufgabe schließt;
  - aus der Liste entstehen weder neue Aufgaben noch Fragen.
- **Gelesener Umfang** (Forschung neuer als 1.47.0): beim Durchgegangenen trägt der Agent ein, wie viel er gelesen hat:
  „ganz gelesen“, „gezielt gelesen: Jahre …, S. …“ oder „nur teilweise gelesen“. Ohne Fund steht „im gelesenen Umfang
  nicht belegt“, und das gilt nur für die gelesenen Jahre und Seiten. Ältere Einträge bleiben ohne Umfang.
- **Widerspruch** (Forschung neuer als 1.47.0): ein Fund, der dem ohne Fund Durchgegangenen widerspricht, kommt als
  Widerspruch in **Was nicht bekannt ist**; die Quelle wird nur auf Wunsch eines Menschen erneut gelesen
  ([S10.3.11](#S10.3.11)).
- **Umnummerierung und Umzug** (Forschung neuer als 1.47.0, nur Methodik): ändern mehrere Familien binnen weniger Jahre
  die Nummer und behalten die Nachbarn ihre Reihenfolge, ist es eine Umnummerierung, bei einer einzigen Familie eher ein
  Umzug. Eine alte Nummer wird einer neuen erst nach zwei unabhängigen Übereinstimmungen mit gleicher Verschiebung
  zugeordnet. Eine niedrige Nummer belegt das Alter eines Hauses nicht.
- **Gilt seit:** Forschung 1.38.0
- **Prüft der Code:** Prüfung der fertigen Aufgabe, Umnummerierung nur als Vorschlag. **Nur Methodik:** Schritte 1–5.

<!-- zdroj: research:assets/method/house.md (house-research, house-town) · src/core/houseauto.ts houseBrief, houseDoneLacks (HOUSE_CHECK_MIN 3, claude a grok) · src/commands/tasks.ts 425–431 (house.checklist, isAgent) · src/core/model.ts HOUSE_CERTAINTIES, RESIDENT_ROLES · cs.json ui.house.certainty.*, ui.house.origin.*, house.research.done · commity 8561e5b1, 202c0927, 8a2d4dd6 · dirigent:spec/145 T5 · nález: počet hledání jen u claude a grok, úkol podoby bez kontroly -->

<!-- zdroj: research:1ec2d6aa src/commands/house.ts (--range, --years, --pages), src/core/phrases.ts house.range.* · cdc73f52 house.against · 6b6e0afc assets/method/house.md (přečíslování a stěhování, jen metodika) · dirigent:spec/208 -->

<a id="S10.6.1"></a>
### S10.6.1 Quellen eines Hauses und was nicht hinausgeht

Die Liste der Quellen richtet sich nach dem Land, nach dem Punkt des Ortes: ein allgemeiner Teil und ein Teil für die
Region. Nur öffentliche Quellen und in der Forschung erlaubte Archive ([R9](R9-archives.md)).

- **Tschechien:** Ort – die Topographien von Schaller (1785–1791) und Sommer (1833–1849), Flurnamen des ČÚZK, Website,
  Chronik und Wikipedia des Ortes, freie Bilder (Wikimedia Commons, freie Werke in Kramerius, Europeana), der
  Památkový katalog, Karten des stabilen Katasters, Grundbücher online. Haus – das Adressregister RÚIAN, der Flurname
  beim Punkt, Gewässer, Orthofoto heute und aus den 1950er Jahren, Topographie aus dem Gerüst, örtliche Websites, die
  Indikationsskizze, Denkmäler, Grundbücher. Mühlen: vodnimlyny.cz.
- **Österreich:** Franziszeischer Kataster (1817–1861), Tirol, Hofnamen Oberösterreichs. **Bayern:** Häuserbuch,
  Urkataster 1812 und seine Erneuerung 1861/62.
- **Kartenebenen:** Orthofoto Tschechiens (heute) und Luftbilder Tschechiens (1950er Jahre); angeboten, wenn die Ebene
  den Ort des Hauses abdeckt, und nur von in der Forschung erlaubten Hosts.
- **Was nicht hinausgeht:** alles außer Ort, Hausnummer, Koordinaten und Namen von Personen, die vor mehr als 100
  Jahren starben. Nichts wird angemeldet, gekauft, bestellt oder abgeschickt. Eine Website, die nach ihrer Einstellung
  ein Mensch durchgehen soll (z. B. weil ihre Bedingungen KI verbieten), nur als Link zum Durchgehen von Hand.
  Heruntergeladen werden nur Werke mit freier Lizenz, sonst ein Link.
- **Heutige Personen:** heutige Besitzer und Bewohner werden weder gesucht noch eingetragen. Ein heikles Ereignis des
  20. Jahrhunderts (Enteignung, Vertreibung) wird als heikel eingetragen ([S10.3.2](#S10.3.2)).
- **Grenzen:**
  - einen Besitzer oder Bewohner aus den letzten 100 Jahren trägt der Agent nur mit belegtem Tod ein (im Stammbaum mit
    Quelle oder aus der Quelle selbst), ohne jedes Jahr nur mit der ausdrücklichen Angabe, dass die Zeit nicht bekannt
    ist; bis Forschung 1.47.0 wurde nur ein Eintrag ohne Ende abgelehnt, der in den letzten 100 Jahren beginnt, wenn
    es keine Person des Stammbaums ist;
  - ein Zeitzeuge mit Namen nur mit Einwilligung;
  - ein Bild zum Aussehen des Hauses und ein Bild des Ortes nur mit freier Lizenz (CC0, CC BY, CC BY-SA, freies Werk,
    GFDL, Free Art License, OGL; nicht NC, ND, „alle Rechte vorbehalten“).
- **Bedienung:** Terminal: `strom house sources <Haus>`, `--town <Ort>`, `--look`.
- **Topografien nach Land** (Forschung neuer als 1.47.0): die Forschung bestimmt das Land der Gemeinde aus deren Eintrag
  (Staat, Region, Bezirk, Namen, Archiv der Matriken); wenn der Eintrag nichts sagt oder der Bezirk in zwei
  Ländern lag, entscheidet die Ortskarte der Forschung, dann der Punkt. Ist es unsicher, nennt sie die Quellen aller
  möglichen Länder und bei jeder das Land.
  - **Böhmen:** Schaller (1785–1791), Sommer (1833–1849), Sedláčeks Místopisný slovník (1908);
  - **Mähren:** Wolný, Die Markgrafschaft Mähren (1835–1842); Vlastivěda moravská, Místopis (nur die öffentlichen Bände
    1897–1926, etwa 17 Gerichtsbezirke);
  - **Schlesien:** Kneifl (1804–1806); Ens, Das Oppaland (1835–1837, nur das Troppauer Gebiet); Wolný nur bei den
    mährischen Enklaven;
  - aus Scans nur für nichtkommerzielle Nutzung (Wolný, Kneifl, Ens) kommen ins Haus nur Fakten mit Band und Seite, nie
    ein Bild der Seite;
  - ein fertiges Gerüst des Ortes öffnet sich nicht von selbst. Die fehlenden Quellen des Landes geht der Agent einmal
    durch, in der Aufgabe eines Hauses, das ein Mensch angefordert hat.
- **Liste des Gebiets** (Forschung neuer als 1.47.0): Ort und Haus bekommen die Liste ihres Gebiets, sobald die Forschung
  sie ermittelt hat ([S10.5.2](#S10.5.2)); bis dahin gelten die mitgelieferten Quellen, anderswo der allgemeine Teil.
  Mitgelieferte Quellen gibt es nun auch für Sachsen und Kleinpolen.
- **Geländerelief** (Forschung neuer als 1.47.0): eine Ebene für ganz Tschechien ([S10.3.1](#S10.3.1)). Bei einem
  verschwundenen Haus ist es für den Agenten ein Anhaltspunkt (Mauern, Mühlgraben, Damm, Weg); allein belegt es die Lage
  nicht.
- **Wer eine Quelle durchgeht** (Forschung neuer als 1.47.0), bestimmt die Einstellung der Website
  ([S10.5.2](#S10.5.2)). Die alten Karten des tschechischen Kartenarchivs ÚAZK (stabiler Kataster, Indikationsskizze)
  geht der Agent selbst in seinem Browser durch, Blatt für Blatt im menschlichen Tempo, und speichert einen
  vergrößerten Ausschnitt der Stelle des Hauses mit Zitat. Von Hand bleiben der digitale Lesesaal dieses Archivs,
  alles, was Anmeldung, Zahlung oder eine Prüfung auf einen Menschen verlangt, und Straßenpanoramen.
- **Gilt seit:** Forschung 1.38.0
- **Prüft der Code:** heutige Besitzer und Bewohner (nur der Teil in den Grenzen), Zeitzeuge, Lizenzen der Bilder.
  **Nur Methodik:** was hinausgeht, Bedingungen der Websites, heikle Ereignisse, der übrige Schutz heutiger Personen.

<!-- zdroj: research:10dd8b16, 1ad31f4c, 9537cf51, a2fabdf4 assets/housesources.json, assets/method/house.md, src/commands/house.ts · dirigent:spec/210, 211 -->

<!-- zdroj: research:src/core/housesources.ts, assets/housesources.json (cz, at, by; town, house, special, look) · assets/maplayers.json (cz-ortho, cz-ortho-1950, CC BY 4.0) · assets/method/house.md (Prameny, never out) · src/commands/house.ts notToday 416–419 (HOUSE_RECENT 100, --person), material --witness --witness-consent 809–830, notFree 344 · src/core/houses.ts freeLicence 875 · commity 3c9e4853, c96eb4e8, 648b7f1b · nálezy: ochrana dnešních lidí hlídaná jen částečně (spec 030 K1.4a, K6.7), licence materiálu nehlídá kód (K8.5), robots.txt přes strom net web --check neověřeno -->

<!-- zdroj: research:90400e5b src/core/sourceregion.ts ofTwo · b23897aa src/core/housesources.ts landsOf, assets/housesources.json · 1e9a0fa8, 6b6e0afc (reliéf jako vodítko) · dirigent:spec/208 -->

<a id="S10.6.2"></a>
### S10.6.2 Übernommene Angaben mit Quelle im Web

Eine Angabe eines Hauses (Zeitleiste, Besitzer, Bewohner, Nummern, Lage), deren Quelle nur eine Adresse im Web ist und
die niemand gelesen hat, ist eine **ungelesene übernommene Angabe**. Meist kam sie aus einer eigenen Recherche
([S10.8](#S10.8)). Der Agent liest sie in der nächsten Aufgabe des Hauses unter der Adresse und bestätigt, präzisiert
oder korrigiert die Angabe, mit der Stelle in der Quelle (Seite, Abschnitt).

- Sicherheit nach Art der Quelle: Ortsgeschichte und Chronik höchstens **wahrscheinlich**.
- Nach dem Lesen eine Zeile „durchgesehen“. Das Dokument wird nicht gespeichert, die Adresse bleibt.
- Nicht erreichbare Adresse: nur eine Zeile in „durchgesehen“, die Angabe bleibt, wie sie war.
- **Grenzen:**
  - eine ungelesene Angabe hindert den Agenten, die Aufgabe eines Hauses oder Gerüsts zu schließen ([S10.6](#S10.6));
  - eine Angabe von einem Menschen wird nie ersetzt, eine neue Quelle kommt daneben;
  - daraus entsteht weder eine Aufgabe noch eine Frage.
- **Gilt seit:** Forschung 1.38.0
- **Prüft der Code:** was ungelesen ist, Schließen der Aufgabe. **Nur Methodik:** Lesen und Sicherheit.

<!-- zdroj: research:src/core/houseunread.ts (pramen S… s webovou adresou, bez obrázků, záznamu a výřezu, bez přepisu a čtení, ne v prošlo se, nečetlo sezení) · assets/method/house.md „Taken over, never read“ · src/core/houses.ts replaceHouseItem (--replaces jen u položek výzkumu) · commit e4ec6ff8 · dirigent:spec/145 T7 -->

<a id="S10.6.3"></a>
### S10.6.3 Wo das Haus steht, vor seinem Bild: `strom house add location --none`, `strom house add street`

Ein Bild des Hauses wird beim Punkt des Hauses gesucht. Ein Haus, dessen Lage nicht bekannt ist, bekommt zuerst eine
Aufgabe, die nur ermittelt, wo das Haus steht; die Suche nach seinem Bild wartet auf diese Aufgabe.

- **Bekannte Lage:** ein Punkt, den ein Mensch gesetzt oder bestätigt hat, ein Punkt, der mit der Anforderung kam (aus
  der App nur ein Punkt vom Menschen, [S10.3.6](#S10.3.6)), oder ein Punkt der Forschung mit der Sicherheit sicher oder
  wahrscheinlich. Ein Punkt mit der Sicherheit geschätzt und der Punkt des Ortes sind keine Lage des Hauses.
- **Aufgabe zur Lage** („Lage der Häuser: <Ort> <Nummern>“): sie entsteht mit der Anforderung eines Hausporträts
  ([S10.3.6](#S10.3.6)) für Häuser ohne bekannte Lage, eine je Ort, höchstens 20 Häuser (mehr Häuser: eine weitere
  Aufgabe). Weitere Häuser des Ortes kommen in seine Aufgabe zur Lage, die noch nicht läuft. Die Aufgabe zur Lage
  steht in der Warteschlange vor der Suche nach den Bildern. Der Agent macht in ihr vom Haus nichts anderes: weder
  Bild noch Aussehen noch Geschichte.
- **Nach Straßen:** die Häuser gehen in der Aufgabe nach Straßen, eine Straße auf einmal; was der Agent über eine
  Straße ermittelt, dient jedem ihrer Häuser.
- **Was der Agent bekommt:** den bisherigen Punkt des Hauses und den Punkt des Ortes (diesen nie als Punkt des
  Hauses), die Nummern des Hauses im Lauf der Zeit und was früher nicht gefunden wurde. Als Erstes Umbenennungen und
  Umnummerierungen der Straße aus dem Ortsgerüst, dann Häuser derselben Straße mit Punkt (höchstens die 5 nach der
  Nummer nächsten, mit Sicherheit, Art und Quelle) und Häuser derselben Straße, deren Lage nicht gefunden wurde
  (höchstens 3, mit dem, was durchgesehen wurde; das wird nicht noch einmal durchgesehen). Ein Haus ohne Straße, nur
  mit Nummer, bekommt die übrigen Häuser des Ortes nur mit Nummer.
- **Wo der Agent sucht:** Adressbücher und Häuserlisten der Zeit, Stadtpläne, Kataster (der heutige nach der Nummer,
  die Karte des stabilen Katasters und die Indikationsskizze), alte Karten, Umbenennungen von Straßen und
  Umnummerierungen von Häusern. Nur Websites, die die Forschung verwenden darf; die übrigen als Link zum Durchgehen von
  Hand.
- **Ergebnis für jedes Haus einzeln:** ein Punkt mit Quelle, Art (heutige Nummer, Kataster, alte Karte, Beschreibung,
  andere) und Sicherheit, oder „Lage des Hauses nicht bestimmt: <warum>“ unter dem, was über das Haus nicht bekannt
  ist. Ein Punkt, der nur aus den Nummern der Nachbarn abgeleitet ist, ist geschätzt und gilt für das Bild nicht.
- **Straßen im Ortsgerüst:** eine Umbenennung einer Straße oder eine Umnummerierung ihrer Häuser, ermittelt bei einem
  Haus, wird einmal ins Ortsgerüst eingetragen und dient jedem Haus dieser Straße. `strom house show --town` zeigt sie
  im Abschnitt „Straßen (Umbenennungen, Umnummerierungen)“.
- **Haus ohne bekannte Lage:** ein Bild wird nur nach Straße und Nummer in den Kategorien des Ortes auf Wikimedia
  Commons gesucht ([S10.7.3](#S10.7.3)). strom durchsucht das selbst zwischen den Sitzungen von `strom run`
  (höchstens 3 Häuser auf einmal; der Dienst hat nicht geantwortet: erneut nach einer Stunde). Nichts gefunden: die
  Aufgabe endet „nicht gefunden – Lage fehlt“ ohne Sitzung des Agenten, und die Hausseite zeigt **Kein Porträt
  gefunden** ([S10.3.6](#S10.3.6)). Etwas gefunden: der Agent wählt aus.
- **Erneut nur mit neuer Information:** ein Haus, dessen Lage nicht gefunden wurde, bekommt die Aufgabe zur Lage nur
  dann erneut, wenn seitdem etwas Neues dazugekommen ist: ein Haus derselben Straße mit Punkt, ein Eintrag seiner
  Straße im Ortsgerüst, eine Karte des Ortes, eine weitere Nummer des Hauses. Sonst endet die Suche nach dem Bild ohne
  Sitzung: „nicht gefunden – Lage fehlt (nicht bestimmt <Tag>, seitdem nichts Neues)“. Eine Anforderung, mit der ein
  Punkt kam, wird immer gesucht, bei diesem Punkt.
- **Nicht gefunden:** ab Forschung 1.45.0 bekommt das Haus eine Aufgabe von Hand für einen Menschen mit den Schritten
  des Agenten ([S10.6.4](#S10.6.4)).
- **Die Erforschung des Hauses** ([S10.6](#S10.6)) versucht bei einem Haus ohne bekannte Lage als ersten Schritt die
  Lage, auf dieselbe Weise; die weiteren Aufgaben des Hauses haben dann einen Punkt.
- **Suche nach einem Bild, angelegt von einer älteren Version der Forschung:** `strom run` legt für ihre Häuser zuerst
  eine Aufgabe zur Lage an. Diese bekommt den Platz dieser Suchen in der Warteschlange (auch am Ende, wohin sie ein
  Mensch gestellt hat), nie von sich aus ganz oben.
- **Fertige Aufgabe:** der Agent schließt die Aufgabe zur Lage nur, wenn er bei jedem ihrer Häuser einen Punkt
  eingetragen hat oder warum die Lage nicht gefunden wurde.
- **Grenzen:**
  - einen Punkt, den ein Mensch bestätigt hat, überschreibt die Forschung nicht, auch nicht mit dem Eintrag „nicht
    bestimmt“;
  - „nicht bestimmt“ nur mit Grund, nie zusammen mit einem Punkt.
- **Prüft der Code:** die Aufgabe zur Lage, ihre Häuser und ihre Reihenfolge, was der Agent bekommt, die Suche ohne
  Lage nur nach Straße und Nummer, das Schließen ohne Sitzung, erneut nur mit neuer Information, die fertige Aufgabe.
  **Nur Methodik:** wo der Agent sucht, ein Punkt aus den Nummern der Nachbarn als Schätzung.
- **Bedienung:** App: **Hausporträt suchen**, **Porträts suchen** ([S10.3.6](#S10.3.6)); Terminal:
  `strom house picture <Haus…> --find`, `strom house add location <Haus> --lat … --lon … --how … --certainty …`,
  `strom house add location <Haus> --none --text "<was durchgesehen wurde>" [--steps "<was ein Mensch tun kann>"]`,
  `strom house add street --town <Ort> --name "<heute>" --was "<früher>" | --renumbered "<alt → neu>"
  [--since …] --source S… | --url …`.
- **Gilt seit:** Forschung 1.44.0; App 3.39.0 (mit der Anforderung nur ein Punkt vom Menschen)

<!-- zdroj: research:a0646e8e, 44138ec8, 7f866176, f9128362 · src/core/housefind.ts houseLocated, mapPointOk (člověk, jistota high/medium; ne guess, ne bod obce), commonsAddress (kategorie obce, hledání ulice+číslo+obec, jen co jmenuje obojí) · src/core/houseauto.ts LOCATE_MAX 20, locateHouses (po obci, přidat do živého neběžícího, řazení compareHouses), createLocateTask (house.locate.*), inheritedTurn (starší strom: pořadí hledání, nikdy next samo), askHousePictureFind (houseLocated s lookPoint, locateAgain), houseBrief/locateLines (bod obce never the house's, zdroje, sousedé, --none), houseDoneLacks lookLocate · src/core/housestreet.ts STREET_POINTS_MAX 5, STREET_NOT_FOUND_MAX 3, streetLines (kostra first, čísla bez ulice: ostatní jen s číslem, odhad z čísel sousedů), locateBasis (body ulice, ulice kostry, mapy obce, čísla), locateAgain, locateNothingNew · src/core/houselocate.ts ADDRESS_STEP_MAX 3, ADDRESS_RETRY_MS 1 h, houseAddressStep (bez sezení, house.look.find.noplace / nonew, pictureSearch) · src/commands/house.ts add location --none (house.locate.none, locationSearch; potvrzený bod: house.confirmed), add street, show --town ui.house.streets · cs.json house.locate.*, house.look.find.* · strom help house add location, house add street · CHANGELOG.cs.md 1.44.0 „Kde dům stojí“ · ověření test/vysledek-1214-vyzkum-145-t17*.md · dirigent:spec/145 T17 + doplnění 14. 12. · app:20d47d21 src/ui/house-portrait-ui.ts houseTaskRefs (bod výzkumu se neposílá) -->

<a id="S10.6.4"></a>
### S10.6.4 Lage nicht gefunden: eine Aufgabe von Hand

Wenn die Forschung die Lage eines Hauses nicht findet ([S10.6.3](#S10.6.3)), bekommt das Haus eine Aufgabe von Hand
**Lage des Hauses von Hand bestimmen: <Haus>** für einen Menschen. Der Agent nimmt sie nicht; die Aufgabe wartet unter
**Zu erledigen**, bis das Haus einen Punkt hat.

- **Wann sie entsteht:** der Agent trägt ein, dass er die Lage nicht gefunden hat (`strom house add location
  --none`), und das Haus hat keinen ausreichend guten Punkt. Ausreichend gut ist ein Punkt, den ein Mensch gegeben
  oder bestätigt hat, oder ein Punkt der Forschung mit der Sicherheit hoch oder mittel; eine Schätzung nicht. Häuser,
  deren Lage schon mit einer älteren Forschung nicht gefunden wurde, bekommen die Aufgabe beim nächsten `strom run`,
  auch wenn die Hausgeschichte ausgeschaltet ist.
- **Was die Aufgabe trägt:** warum („Die Forschung hat die Lage des Hauses nicht gefunden: <was durchgesehen wurde>“)
  und was ein Mensch tun kann: die Schritte, die der Agent eingetragen hat (`--steps`: welche Karte, welcher Plan oder
  welches Verzeichnis und was darin zu suchen ist), sonst „Der Punkt des Hauses auf seiner Karte in der Strom-App
  bestimmt (Seite des Hauses, Karte)“.
- **Eine Aufgabe je Haus:** eine lebende Aufgabe wird nur um neue Schritte ergänzt. Eine Aufgabe, die ein Mensch
  geschlossen oder verworfen hat, wird nicht erneut angelegt, bis die Forschung die Lage erneut sucht.
- **Sie schließt sich selbst,** sobald das Haus einen ausreichend guten Punkt hat (einen Punkt aus der App, aus der
  Synchronisation oder einen sicheren Punkt der Forschung): „Die Lage des Hauses ist jetzt bestimmt“.
- **In der App:** Stand des Hauses **Lage nicht gefunden**; in der Zeile des Hauses **Lage nicht gefunden** statt
  **Lage**. Das aufgeklappte Haus, ⋯ beim Haus und der Eintrag unter **Zu erledigen** haben **Lage von Hand
  bestimmen…**: das öffnet die Karte des Hauses zum Setzen des Punkts. Das aufgeklappte Haus zeigt die Schritte des
  Agenten („Agent: …“) und „Die Aufgabe wartet unter Zu erledigen.“ **Lage des Hauses suchen** wird bei einem solchen
  Haus nicht angeboten.
- **Lage nur nach Gemeinde** (App neuer als 3.41.0 mit Forschung neuer als 1.46.0): Etikett eines Hauses in der Liste der
  Häuser statt **Lage**, wenn das Haus nur einen groben Punkt hat (Punkt der Gemeinde oder Schätzung), keinen ausreichend
  guten. Ein Klick öffnet die Karte des Hauses zum Setzen des Punkts, wie **Lage von Hand bestimmen…**; wo sich der
  Stammbaum nicht ändern lässt, ist das Etikett nur zum Lesen. Ein Haus mit grobem Punkt zählt zu den Häusern, deren Lage
  zu suchen ist ([S10.2.2](#S10.2.2)).
- **Grenzen:** nicht im Strom-Archiv; den Punkt gibt nur ein Mensch, der Agent nimmt die Aufgabe nicht.
- **Bedienung:** App: **Lage von Hand bestimmen…**, Karte des Hauses ([S10.3.1](#S10.3.1)). Terminal: `strom house
  add location <Haus> --none --text "<was durchgesehen wurde>" --steps "<was ein Mensch tun kann>"`.
- **Gilt seit:** Forschung 1.45.0, App 3.40.0

<!-- zdroj (jen podle obce): app:a6307581, 9af6abea src/house-bridge.ts houseLocationOk, housePointState (exact, rough, none), src/ui/house-state-ui.ts house-locate-hand, src/ui/houses-ui.ts houseLocateHandOffered, src/house-map.ts posMedium · research:27d54d14 summary.locationOk, feature house.locationOk -->
<!-- zdroj: research:d1cadd2e src/core/houseauto.ts locateHand (wait.human, poznámka = steps nebo house.locate.hand.note, jeden živý, uzavřený od posledního hledání znovu ne, archiv/dry run ne), raiseLocateHand (bez ohledu na nastavení houses), src/core/houses.ts LOCATE_HAND_PREFIX manual:locate:, ownPointOk (user, confirmed, high, medium), locateNotFound, closeLocateHand (house.locate.hand.done), HouseRow.locateTask · src/commands/house.ts add location --none --steps (max 1000) · cs.json house.locate.hand.what/why/why.none/note/done · app:406c7e7a src/ui/house-state-ui.ts (locate-none, locateHand, locateSteps, locateTaskWaits), src/ui/research-overview-ui.ts (Určit polohu ručně… u položky polohy domu), houses-ui.ts (Poloha nenalezena), fdff31f0 ⋯ (poloha ne při nenalezeno) · ověření test/vysledek-1220-145-t31-domy.md (9 úkolů na kopii, druhé volání 0) · dirigent:spec/145 T31 Z3 -->

<a id="S10.6.5"></a>
### S10.6.5 Das Fenster der Zeit der Familie

Die Forschung eines Hauses geht die Zeit durch, in der die Familie des Stammbaums im Haus lebte, nicht die ganze
Geschichte des Hauses. Was weiter geschieht, entscheidet ein Mensch.

- **Die Zeit der Familie** sind die Jahre vom ersten bis zum letzten Fakt der Personen des Stammbaums im Haus. Der
  Agent sucht in ihr die Besitzer und Bewohner dieser Zeit, einen Besitzer davor (von wem die Familie das Haus hatte)
  und einen danach (an wen es überging); nichts Früheres und nichts Späteres. Das Briefing der Aufgabe nennt diese
  Zeit.
- **Den untersuchten Zeitraum** (das Fenster) schreibt die Forschung, wenn die Aufgabe der Hausgeschichte als fertig
  endet: die Zeit der Familie und die Jahre der Besitzer und Bewohner, die die Aufgabe geschrieben hat. Das Fenster
  wird nur erweitert, nie verkleinert.
- **In die Zukunft** wird nicht gesucht, sobald das Fenster in die letzten rund 100 Jahre reicht: heutige Besitzer
  und Bewohner nie.
- **Ein von einer älteren Forschung erforschtes Haus** hat das Fenster berechnet (die Spanne der Fakten der Familie
  und aller Besitzer und Bewohner), weiter in keine Richtung; seine Forschung war nicht begrenzt.
- **Erweiterung** (nur auf das Wort eines Menschen): die Aufgabe geht einen Besitzer weiter in der gewählten Richtung
  und zu den Bewohnern seiner Zeit; innerhalb des Fensters sucht sie nichts erneut. Beide Richtungen werden auf die
  verengt, in der noch etwas sein kann. Sackgassen (wann das Haus entstand, die alte Nummer, die Zeit vor der ersten
  Nummerierung) sucht nur die Erweiterung in die Vergangenheit. Findet der Agent in dieser Richtung nichts weiter (er
  hat die Entstehung des Hauses oder die erste Nummerierung erreicht), schreibt er das Ende des Fensters, und in
  dieser Richtung wird nichts mehr angeboten.
- **Grenzen:** erweitern lässt sich nur ein Haus mit erforschter Geschichte („Die Geschichte des Hauses ist noch
  nicht erforscht.“) und nur dort, wo noch etwas sein kann („In dieser Richtung gibt es nichts mehr zu suchen.“).
  Eine lebende Aufgabe der Hausgeschichte wird zurückgenommen und an den Anfang gerückt. Nicht im Strom-Archiv.
- **Bedienung:** App: [S10.3.9](#S10.3.9). Terminal: `strom house extend <Haus…> --dir past|future|both`; ein Haus
  kommt an die Spitze der Warteschlange, mit `--in-turn` in der üblichen Reihenfolge; mehrere Häuser oder `--town
  <Ort>` (höchstens 100) mit `--next` an die Spitze der Warteschlange. Zuerst fragt es; `--yes` überspringt die
  Frage. Agent: `strom house add window-end <Haus> --dir past|future --text "<was durchgesehen wurde>"`.
- **Gilt seit:** Forschung 1.45.0
- **Prüft der Code:** Schreiben des Fensters, nur Erweitern, Ende in die Zukunft bei den letzten 100 Jahren,
  Erweiterung nur auf das Wort eines Menschen. **Nur Methodik:** ein Besitzer davor und danach, Sackgassen nur bei
  einer Erweiterung in die Vergangenheit.

<!-- zdroj: research:e4bb1e2b src/core/housewindow.ts houseWindowOf (spočítané okno: past/future none), extendWay (both zúžit), recordWindows (doba rodiny + roky zapsané v sezeních úkolu + dosavadní okno, jen rozšířit), futureClosed (HOUSE_AGE 100), endWindow; src/core/houseauto.ts houseTaskDone, askHouseExtend; src/commands/house.ts house extend (--dir, --town, --next, --in-turn, --many, house.unresearched, house.window.none; jeden dům na vršek, víc nejvýš 100), house add window-end · assets/method/house.md krok 3 „Its time“, krok 5 „Dead ends … only in a task that extends its time to the past“ · research:6350b5f1 (zadání rozšíření s vlastním koncem) · cs.json house.extend.* · strom help house extend · dirigent:spec/145 T35 -->

<a id="S10.6.6"></a>
### S10.6.6 Die Familie des Hauses außerhalb des Stammbaums: Hypothesen und Nachrecherche

Ein Besitzer oder Bewohner des Hauses, den der Stammbaum nicht kennt, kann mit jemandem aus dem Stammbaum verwandt
sein. Die Forschung nimmt ihn nie in den Stammbaum auf: sie schreibt eine Hypothese, die nur ein Mensch entscheidet
([S10.3.8](#S10.3.8)).

- **Wer schon im Stammbaum ist,** bekommt keine Hypothese: eine sichere Übereinstimmung verknüpft die Forschung zuerst
  ([S10.6.7](#S10.6.7)).
- **Nach Nachnamen (Strom selbst, ohne Agent):** endet die Aufgabe der Hausgeschichte als fertig, geht die Forschung
  ihre Besitzer und Bewohner ohne Person und ohne Hypothese durch. Sie nimmt die, die:
  - Jahre haben und nicht in die letzten rund 100 Jahre reichen;
  - in die Zeit der Familie im Haus ±30 Jahre fallen ([S10.6.5](#S10.6.5));
  - einen Nachnamen haben (die Wörter des Hausnamens zählen nicht), der gleich ist wie bei jemandem aus dem
    Stammbaum im Haus: Geburts- und Ehename, männliche und weibliche Form, ohne Rücksicht auf diakritische Zeichen.
- **Zu der Person**, die zeitlich am nächsten ist. **Beziehung:** ein Besitzer, der das Haus dieser Person durch Erbe
  oder Heirat übergab (innerhalb von 2 Jahren), ist **Elternteil** mit Sicherheit mittel; ein Besitzer, der das Haus
  von ihr durch Erbe übernahm (innerhalb von 2 Jahren), **Kind** mit Sicherheit mittel; sonst **verwandt** mit
  Vermutung.
- **Nach einem Eintrag (Agent):** wen ein Eintrag mit der Familie verbindet (Pate, Zeuge, Braut aus dem Haus),
  schreibt der Agent als Hypothese mit Quelle, Beziehung und Sicherheit. Den gleichen Nachnamen allein findet Strom
  selbst.
- **Die Hypothese** hat zwei Varianten: A gehört zur Familie der Person, B ist nur Bewohner oder Besitzer des Hauses.
  Entscheiden kann sie nur ein Mensch; der Agent nicht, auch wenn er sonst Hypothesen entscheiden darf
  ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)).
- **Nachrecherche:** ein Haus mit ungeprüften Hypothesen bekommt sofort eine Prüfaufgabe („Die Familie des Hauses
  <Haus>: Menschen seiner Geschichte außerhalb des Stammbaums“). Der Agent liest nur Einträge aus der Zeit der
  Familie (Taufe oder Geburt im Haus, Eltern im Eintrag, Heirat, Tod) und schließt jede Hypothese mit einem Ergebnis:
  **Sicherheit erhöht** (ein Eintrag verbindet sie), **Sicherheit gesenkt** (nichts verbindet sie), **widerlegt**
  (ein Eintrag sagt, dass sie nicht verwandt sind). Ohne Ergebnis bei jeder Hypothese schließt er die Aufgabe nicht.
  Eine widerlegte Hypothese lässt die Forschung offen und schlägt vor, sie zu verwerfen.
- **Wort eines Menschen:** die Verknüpfung der Zeile mit einer Person des Stammbaums entscheidet die Hypothese
  (Beziehung: A; „ohne Beziehung“: B); eine Verknüpfung als dieselbe Person stellt sie nur zurück ([S10.6.7](#S10.6.7)).
  Die Nachrecherche einer Hypothese kommt an die Spitze der Warteschlange. **Familie finden** tut dasselbe wie Strom
  nach der Forschung eines Hauses, auch für früher erforschte Häuser, mit Nachrecherche oder ohne; es lässt ein nicht
  erforschtes Haus aus und ein Haus, in dem es nichts findet.
- **Grenzen:**
  - nichts Neues in den Stammbaum: keine Person, keine Familie, kein Fakt; eine Zeile mit einer Person verknüpft
    nur ein Mensch, oder die Forschung bei sicherer Übereinstimmung ([S10.6.7](#S10.6.7));
  - keine Nachrecherche bei einer entschiedenen oder aufgegebenen Hypothese und nicht bei einer Zeile aus den letzten
    100 Jahren;
  - die Texte der Hypothesen nennen eine Person mit Namen und Jahren, nie mit einer Nummer der Forschung;
    Standard-GEDCOM trägt die Hypothesen des Hauses nicht;
  - die Dauer einer Nachrecherche wird auf 15 Minuten pro Haus geschätzt, bis die Forschung sie misst; den Preis
    zeigt sie nur, wenn er gemessen ist.
- **Bedienung:** App: [S10.3.8](#S10.3.8). Terminal: `strom house family link <Haus> --item <Zeile> --person
  <Person> [--relation sibling|parent|child|partner|relative|none]`, `strom house family check <Hypothese>
  [--in-turn]`, `strom house family find <Haus…> [--without-check] [--preview] [--next]`. Agent: `strom house family
  add <Haus> --item <Zeile> --to <Person> --relation … --basis record --certainty … --text "…" --source …`, `strom
  house family result <Hypothese> --outcome up|down|refuted --certainty … --text "…"`.
- **Gilt seit:** Forschung 1.45.0
- **Prüft der Code:** Suche nach Nachnamen, ±30 Jahre, letzte 100 Jahre ohne Hypothese, eine Prüfaufgabe pro Haus,
  Ergebnis bei jeder Hypothese, Entscheidung nur durch einen Menschen. **Nur Methodik:** welche Einträge der Agent
  liest.

<!-- zdroj: research:6d9adcdb src/core/housefamily.ts findFamily (bez osoby a hypotézy, s roky, ne recentItem HOUSE_AGE 100, ± HOUSE_SPAN 30, surnameWords bez slov jména domu, surnamesOf rodné i po sňatku, sameFamilyName, foldText), relationOf (parent/child medium do 2 let, jinak relative guess), addFamilyHypothesis (varianty A/B), familyCheckTask (level verify), familyResult, familyLink, familyFind (house.family.unresearched, house.family.none), house.family.done, house.family.recent; src/core/houseauto.ts houseTaskDone → houseFamilyAfter; src/commands/house.ts house family add|result|link|check|find; houseEstimate perFamilyCheck · assets/method/house.md krok 3, „for house-family“ · research:7770f13a familyText, personLabel (bez P…) · research:6350b5f1 · cs.json house.family.* · strom help house family · dirigent:spec/145 T34 -->

<a id="S10.6.7"></a>
### S10.6.7 Personen des Hauses, die schon im Stammbaum sind

Bevor die Forschung in einem Haus nach möglichen Verwandten sucht ([S10.6.6](#S10.6.6)), verknüpft sie die Besitzer und
Bewohner, die sicher eine Person des Stammbaums sind. Sie tut das selbst, ohne Agent: wenn die Aufgabe der
Hausgeschichte endet und bei **Familie außerhalb des Stammbaums finden**.

- **Sichere Übereinstimmung** sind Vor- und Nachname und dazu eines davon:
  - der Ehemann oder die Ehefrau, die der Eintrag bei der Zeile nennt;
  - die Jahre der Zeile innerhalb des Lebens der Person (Toleranz 2 Jahre) und zugleich eine Angabe zu ihr in diesem
    Haus, höchstens 30 Jahre von den Jahren der Zeile entfernt. Die Geburt der Person muss bekannt sein und der Nachname
    ihr eigener, nicht nur der angeheiratete.
- **Nur Name, Ort und Jahre** reichen nicht, ein Namensvetter würde ebenso passen. Die Forschung verknüpft eine solche
  Zeile nicht und schlägt die Person nur unter **Ist eine Person des Stammbaums…** vor ([S10.3.10](#S10.3.10)).
- **Nur eine mögliche Person:** passen zwei Menschen zur Zeile, verknüpft die Forschung niemanden; zwischen ihnen
  entscheiden darf nur ein Ehepartner mit übereinstimmendem Vornamen und Geburtsnamen.
- **Ein anderer Ehepartner schließt die Verknüpfung aus:** eine Person, deren bekannte Ehepartner nicht zu dem im
  Eintrag genannten passen, verknüpft die Forschung nicht, auch nicht bei einer Angabe in diesem Haus.
- **Ohne Ehepartner verknüpft die Forschung nicht** eine Zeile, die von einem Sohn oder einer Tochter spricht oder ein
  anderes Todesjahr angibt (Unterschied über 2 Jahre), und auch nicht den Älteren und den Jüngeren („st.“, „ml.“) eines
  Hauses mit einer Person. „st.“ und „ml.“ selbst stehen einer Übereinstimmung des Namens nicht im Weg.
- **Nie verknüpft:** eine Zeile aus den letzten rund 100 Jahren, eine Zeile mehrerer Menschen oder mit unsicherer Lesung
  des Namens und eine Zeile, deren Eintrag selbst eine Person des Stammbaums offenlässt.
- **Nur der gleiche Nachname** ist keine Verknüpfung; die Zeile bleibt vielleicht verwandt.
- **Was die Verknüpfung ändert:** die Zeile hat eine Person, ihre offene Hypothese wird ohne Entscheidung
  zurückgestellt. Eine noch nicht begonnene Nachrecherche, die nichts anderes zu prüfen hat, entfällt. Bei der Person
  wird nichts eingetragen.
- **Das Wort eines Menschen hat Vorrang:** eine Verknüpfung von Hand ändert die Forschung nicht; eine Zeile, deren
  Verknüpfung ein Mensch aufgehoben oder deren mögliche Verwandtschaft er entschieden hat, verknüpft sie nie mehr
  selbst. Die eigene Verknüpfung der Forschung darf ein Mensch bestätigen oder einer anderen Person geben.
- **Hausgeschichten von früher** berichtigt `house-people`: es verknüpft nur sichere Übereinstimmungen nach denselben
  Regeln, kostenlos und auf das Wort eines Menschen. `strom fixes show house-people` listet alle Zeilen mit dem Grund
  auf, `run` verknüpft sie nach Bestätigung, `undo` hebt die Verknüpfungen der Berichtigung auf und öffnet die
  Hypothesen; was sich inzwischen geändert hat, bleibt. In einem Archiv wird es nicht angeboten.
- **Bedienung:** App: [S10.3.10](#S10.3.10). Terminal: `strom house family link <Haus> --item <Zeile> --person <Person>
  --same` (die Zeile ist diese Person), `strom house family link <Haus> --item <Zeile> --unlink` (aufheben), `strom
  fixes show|run|undo house-people`.
- **Gilt seit:** Forschung 1.45.0
- **Prüft der Code:** die ganze Regel.

<!-- zdroj: research:7b24b313, 176cc69d, 33b5e001 src/core/housepeople.ts saidName (několik lidí, nejisté čtení → nic; open P…; st./ml.), judge (±2 roky, narození, own, child, died, near HOUSE_SPAN 30), sureOf (manžel/ka, nebo told + years + near; spouse „no“ vyloučen; jediný kandidát nebo jediný manžel/ka s rodným příjmením; jen obec → personCandidates), sureLinks (ne recentItem, ne unlinked, ne rozhodnutá hypotéza, st. × ml.), link (aside, úkol dropped), unlinkItem, applyHousePeople, undoHousePeople; src/core/houseauto.ts houseTaskDone → linkSure; src/core/housefamily.ts familyFind → linkSure; src/commands/house.ts link --same|--unlink; src/commands/fixchecks.ts HOUSE_PEOPLE (agentWork); src/commands/fixes.ts whole (show vypíše vše) · assets/terms/spouses.json · cs.json ui.fixes.house-people.* · CHANGELOG.cs.md 1.45.0 „Domy“ · dirigent:spec/145 T36 -->

<a id="S10.7"></a>
## S10.7 Das Aussehen des Hauses

Die Aufgabe eines Hauses schreibt immer ein **kurzes Aussehen** des Hauses (Beschreibung mit Sicherheit und Quelle,
gegebenenfalls ein Bild) oder einmal „Aussehen: automatisch nicht mehr – <warum>“. Danach sagt sie, ob es zum Aussehen
noch etwas zu finden gibt: **Material zum Lesen**, **ein Bild des Ortes**, auf dem das Haus wohl ist, **eine
vorliegende Quelle**, die das Gebäude beschreibt, oder **automatisch nicht mehr**.

- Die **Aufgabe zum Aussehen** („Aussehen des Hauses <Haus>“) folgt auf die Aufgabe des Hauses nur, wo es etwas zu
  finden gibt, und nur bei eingeschaltetem Aussehen der Häuser ([S10.5.1](#S10.5.1)). Der Agent liest darin nur das
  Material, das Bild, die vorliegende Quelle und das alte Luftbild beim Punkt des Hauses; was nur von Hand geht (z. B.
  ein Straßenpanorama), trägt er zum Durchgehen von Hand ein.
- **Bilder des Ortes** und **Flurnamen** schreibt das Ortsgerüst einmal für alle Häuser des Ortes; Bilder nur mit
  freier Lizenz, mit Lizenz und Urheber.
- **In der App:** Abschnitt **Das Gebäude** auf der Hausseite: Beschreibung mit Sicherheit und Herkunft, Bilder des
  Hauses mit Lizenz, **Bilder des Ortes**, **Flurnamen** (die bei diesem Haus zuerst). Wenn nichts bekannt ist: „Wie das
  Haus aussah, ist nicht bekannt.“, das Vorgehen von Hand und **Material anhängen…**. Stand **in der Warteschlange:
  Aussehen des Hauses**.
- **Material zu einem fertigen Haus** (bei eingeschalteter Hausgeschichte und eingeschaltetem Aussehen der Häuser)
  legt eine Aufgabe zum Aussehen an („nach der Recherche kam Material zum Haus hinzu“).
- **In Ausgaben:** das Aussehen steht auch in der gespeicherten Hausseite, im Kapitel **Häuser** des Buches und in den
  Familienseiten; die Bilder des Hauses mit Lizenz und die Bilder des Ortes nach der Einstellung **Fotos aus dem Web in
  Ausgaben**: in die Datei eingebettet, aus dem Web geladen oder nur die Bildunterschrift mit dem Link
  ([S10.7.1](#S10.7.1)).
- **Grenzen:**
  - eine Aufgabe zum Aussehen nach einem angeforderten Haus ist ebenfalls angefordert (wird nicht zurückgestellt),
    kommt aber nicht an die Spitze der Warteschlange; ab Forschung 1.40.0 kommt das Aussehen eines Hauses, das ein
    Mensch an die Spitze der Warteschlange geschickt hat ([S10.4](#S10.4)), gleich nach ihm an die Reihe, an seinem
    Platz;
  - bei ausgeschaltetem Aussehen der Häuser bleibt nur das kurze Aussehen;
  - **Material anhängen…** unter einem unbekannten Aussehen nur in einem bearbeitbaren Stammbaum.
- **Bedienung:** App: Hausseite → **Das Gebäude**; Terminal: `strom house show <Haus>` (**Aussehen**, **Mehr zum
  Aussehen**, **Bilder**, **Flurnamen**), Einstellungen [S10.5.1](#S10.5.1).
- **Gilt seit:** Forschung 1.38.0, App 3.33.0
- **Prüft der Code:** Aufgabe zum Aussehen nur, wo es etwas zu finden gibt, Lizenzen der Bilder, ein einziges
  „automatisch nicht mehr“.
- **Ab App 3.38.0:** in den **Flurnamen** bleiben die Namen bei diesem Haus oben in Zeilen mit Art und Nummer; die
  übrigen Flurnamen des Ortes stehen unter „Flurnamen des Ortes (12)“ in einer umbrochenen Zeile in kleinerer
  gedämpfter Schrift, getrennt durch „ · “ und ohne Art. Ebenso in der App, in der gespeicherten Seite und im Druck.

<!-- zdroj: app:63a3b803 src/house-page.ts (pomístní jména domu nahoře, ostatní jedním řádkem), strings.ts houses.page.lookTownFieldNames -->

<!-- zdroj: research:src/core/houseauto.ts houseTaskDone 334, createLookTask (asked bez top; 1.40.0 b6ca9b0b: queueAt next v místě historie, když historie byla vyžádaná jako další), houseTaskForMaterial 484 (house.look.material) · src/commands/house.ts look, look-check (--next material|picture|source|none, house.look.unknown), picture, field-name · cs.json ui.house.look, lookCheck, lookNext.*, pictures, fieldNames, house.look.what/why/done · assets/method/house.md house-look · app:src/house-page.ts sec.look, lookUnknown · strings.ts houses.st.queuedLook · commity research 8561e5b1, 202c0927, 9242429a, app 21584d89 · dirigent:spec/145 T1 · nález: úkol podoby vyžádaný, ale ne na vršek -->

<a id="S10.7.1"></a>
### S10.7.1 Bilder des Hauses und des Ortes in Ausgaben

Die gespeicherte Hausseite ([S10.3.2](#S10.3.2)), das Kapitel **Häuser** im Buch und die Hausseiten in den
Familienseiten ([S10.10](#S10.10)) zeigen die Bilder des Hauses unter freier Lizenz und **Bilder des Ortes**
([S10.7](#S10.7)). Jedes Bild hat eine Bildunterschrift: was es zeigt (bei einem Bild des Ortes), Autor, Lizenz und
einen Link auf seine Adresse im Web.

- **Die Einstellung Fotos aus dem Web in Ausgaben** gilt für alle drei Ausgaben als Voreinstellung, und dieser Browser
  merkt sie sich:
  - **In Datei einbetten** (Voreinstellung): die Bilder werden beim Speichern heruntergeladen und in die Datei
    eingebettet, daher erscheinen sie auch ohne Netz, etwa in der Dateivorschau eines Telefons. Ein eingebettetes
    Bild hat auf der längeren Seite höchstens 800 px (JPEG, mit Transparenz PNG, oder die ursprüngliche Datei, wenn
    sie kleiner ist). Jede Adresse wird pro Speichern einmal heruntergeladen, höchstens 10 s lang;
  - **Aus dem Web laden**: die Datei lädt das Bild beim Öffnen von seiner Adresse im Web, über der
    Bildunterschrift mit dem Link;
  - **Nur Link**: nur Bildunterschrift und Link.
- **Ein Bild, das sich nicht herunterladen lässt** (kein Netz, ein Fehler, das Web gibt es nicht heraus, länger als
  10 s), bleibt in der Datei als Bild aus dem Web und wird beim Öffnen der Datei geladen; das Speichern geht ohne
  Rückfrage weiter. Die Bildunterschrift mit Autor, Lizenz und Link bleibt bei jedem Bild.
- **Wann eingebettet wird:** beim Speichern einer Datei: **Speichern** in **Hausseite speichern**, **Als HTML
  speichern** und Teilen aus dem Fenster des Buchs, die Datei der Familienseiten (auch eine Datei und der ZIP-Satz).
  Das Fenster des Buchs und der Druck daraus laden die Bilder aus dem Web.
- **Der Dialog Buch und Seiten** hat den Schalter **Fotos der Häuser aus dem Web**: ein = **In Datei einbetten** (oder
  **Aus dem Web laden**, wenn das in den Einstellungen gewählt ist), aus = **Nur Link**. Es ist dieselbe Einstellung:
  ein Umschalten im Dialog ändert auch die Einstellungen. Er erscheint nur, wenn ein Haus der Auswahl ein Bild hat:
  - Buch: in **Teile des Buchs** unter **Lage und Karte der Häuser**, nur mit dem Teil **Häuser**;
  - Familienseiten: bei der Option **Häuser**, nur mit **In den Familienseiten, mit den Personen verknüpft**.
- **Der Dialog Hausseite speichern** hat den Schalter **Fotos der Häuser aus dem Web** immer: „Die Fotos werden beim
  Speichern in die Datei eingebettet; ein Foto, das sich nicht herunterladen lässt, wird beim Öffnen der Datei aus dem
  Web geladen.“ (mit **Aus dem Web laden** in den Einstellungen „Die Fotos werden beim Öffnen der Datei geladen; ohne
  Internet bleibt die Bildunterschrift mit dem Link.“). Jedes Öffnen beginnt mit den Einstellungen; die Wahl gilt nur
  für diese Datei und ändert die Einstellungen nicht ([S10.3.2](#S10.3.2)). Während des Herunterladens zeigt die
  Schaltfläche **Wird gespeichert…**.
- **Ohne Netz** nimmt ein Bild aus dem Web in der Datei keinen Platz ein, und die Bildunterschrift mit dem Link bleibt.
- **Grenzen:**
  - eine früher als **Aus dem Web laden** gespeicherte Wahl bleibt **Aus dem Web laden**;
  - das Geschenk ([A7.9](A7-book-pages-and-export.md#A7.9)) nimmt die Ergebnisse der Häuser aus der Forschung über
    die Brücke und die Fotos der Häuser aus dem Web nach dieser Einstellung, auch **In Datei einbetten**
    ([S10.10](#S10.10)); ab App 3.35.0 mit **Ohne Fotos** keine Bilder von Häusern und Orten;
  - ein Bild des Hauses nur mit Lizenz; Bilder des Hauses und des Ortes nur mit einer Adresse `http` oder `https`;
  - das Buch gibt jedes Bild einmal: ein Bild des Ortes, das schon bei einem früheren Haus des Kapitels steht, wird
    nicht wiederholt;
  - die Datei lädt keine Skripte, Schriften oder Rahmen von außen; ein Bild wird geladen und heruntergeladen, ohne zu
    sagen, von wo es geöffnet wird, und ohne Anmeldedaten;
  - im Fenster der App werden die Bilder immer geladen; die Einstellung gilt nur für Dateien.
- **Bedienung:** App: **Einstellungen → Daten und Datenschutz → Fotos aus dem Web in Ausgaben** (**In Datei einbetten** /
  **Aus dem Web laden** / **Nur Link**); Dialog **Buch und Seiten** → **Fotos der Häuser aus dem Web**; **Hausseite speichern** → **Fotos der
  Häuser aus dem Web**.
- **Gilt seit:** App 3.33.0

<!-- zdroj Vložit do souboru: app:cec37037 src/web-pictures.ts (WEB_PICTURE_TIMEOUT_MS 10 s, WEB_PICTURE_EDGE_PX 800, WEB_PICTURE_PARALLEL 4, JPEG / PNG s průhledností / vlastní bajty, cache na jedno uložení, referrerPolicy no-referrer, credentials omit, nepřišlý obrázek zůstane <img> z webu; Commons přes API origin=*) · src/settings.ts getOutputWebPhotos (undefined → embed, true → load, false → link), setOutputWebPhotos (přepínač: zapnuto embed, kromě load), isOutputWebPhotosEmbed · src/ui/house-page-ui.ts (fileHintEmbed / fileHint podle Nastavení, runBusy busy.saving) · src/ui/book-ui.ts saveOrShareBook (jen soubor z okna knihy) · src/ui/family-pages-ui.ts buildPagesFile webPictureEmbedder (jeden soubor i ZIP) · src/gift-package.ts bez embed (houseResearch null) · index.html output-web-photos embed · strings.ts outputWebPhotos.embed, settingHint, fileHintEmbed, bookSwitchHint · CHANGELOG.cs.md 3.33.0 Domy · dirigent:spec/145 T8 -->

<!-- zdroj: app:51223455 src/ui/house-page-ui.ts showHouseSaveDialog house-photos (outputWebPhotos.bookSwitch, fileHint, z isOutputWebPhotos, HouseSaveChoice.webPhotos) · app:45d99711 src/settings.ts isOutputWebPhotos (výchozí true), setOutputWebPhotos · index.html output-web-photos-setting (settings.groupData) · src/ui/misc.ts output-web-photos · src/house-page.ts housePicturesOf, webPictures (c.app vždy), pictureImg (alt "", referrerpolicy no-referrer, bez onerror), look.images jen s license, town.pictures safeHttpUrl · src/book-houses.ts picturesHtml (seen: obrázek jednou za kapitolu, P.lookPictures) · src/ui/book-ui.ts book-house-photos (kniha: avail.houses && parts.houses && housePicturesOf; stránky: houses === 'pages'), data-switch webPhotos → SettingsManager · strings.ts outputWebPhotos.setting, load, link, settingHint, bookSwitch, bookSwitchHint; book.dialogTitle, dlg.parts, dlg.houseMaps · dirigent:spec/145 T8, prace/1128-app-dum-export-navrh-fotky -->

<a id="S10.7.2"></a>
### S10.7.2 Ein Bild des Hauses in der Forschung: `strom house add look-picture`, `strom house picture`

Ein Bild, das das Haus selbst zeigt, legt die Forschung in den Materialien des Hauses ab, mit Autor, Lizenz und Link
zur Quelle. Ein Bild, auf dem das Haus zwischen anderen steht (Dorfplatz, Straße), bleibt nur ein Link.

- **Übernahme:** strom lädt die Datei selbst herunter: eine Anfrage im Tempo der Website, nach ihrer robots.txt, nur
  https, nur ein Bild (JPEG, PNG, WebP, GIF, TIFF), höchstens 25 MB; wo die Quelle eine kleinere Fassung anbietet,
  nimmt es diese (etwa 1920 px; wo die Website nur ihre festen Breiten anbietet, die nächste davon). Es speichert sie
  als Foto des Hauses und als Bild seines Aussehens. Lizenz und Autor werden eingetragen, wie die Quelle sie angibt;
  über die Übernahme entscheiden sie nicht. Dieselbe Seite noch einmal ersetzt das Bild, nie zwei.
- **Die Aufgabe zum Aussehen** ([S10.7](#S10.7)) übernimmt das Bild des Hauses selbst.
- **Früher gefundene Bilder** übernimmt `strom house picture` auf das Wort des Menschen: eine Aufgabe zum Aussehen,
  die nur Bilder übernimmt, steht in der Warteschlange als erste. Die Forschung lehnt ein Haus ohne Adresse eines
  Hausbilds ab und ein Haus, dessen Bild schon übernommen ist.
- **In der App:** **Hausbild übernehmen** im Abschnitt **Das Gebäude** und im **⋯** der Hausseite; Stand
  „Bildübernahme in der Warteschlange.“ oder „Bildübernahme läuft.“. Aus dem gespeicherten Bild entsteht das
  Hausporträt ([S10.3.5](#S10.3.5)). **Hausbild übernehmen** bleibt auch nach einer Prüfung des Aussehens, die mit
  „automatisch nicht mehr“ endete.
- **Bedienung:** Terminal: `strom house add look-picture <Haus> --url <Seite> --file <Datei> --credit … --license …`
  (`--overview`: nur ein Link), `strom house picture <Haus> [--yes]`.
- **Gilt seit:** Forschung 1.44.0 (App 3.39.0)

<!-- zdroj: strom help house add look-picture, strom help house picture · research:4bb83f65 CHANGELOG.cs.md 1.44.0 „Obrázek domu“ · app:e6b1954a, a6078140 strings.ts houses.portrait.take, takeQueued, takeRunning, notTaken · dirigent:spec/145 T14 -->

<a id="S10.7.3"></a>
### S10.7.3 Suche nach einem Bild des Hauses: `strom house candidates`, `strom house add look-map`

Ein Bild des Hauses sucht die Aufgabe zum Aussehen ([S10.7](#S10.7)) und die Aufgabe, die nur ein Bild sucht („Suche
nach einem Bild des Hauses <Haus>“, [S10.3.6](#S10.3.6)). Die offenen Dienste fragt strom selbst
(`strom house candidates`), nie die Webwerkzeuge des Agenten; der Agent wählt nur aus und übernimmt.

| Schritt | Was strom durchsucht |
|---|---|
| 1 | Wikimedia Commons: freie Bilder bis 150 m vom Punkt des Hauses und aus der Kategorie des Ortes, die die Hausnummer nennen |
| 2 | Wikidata: Objekte nahe beim Punkt (300 m, mit dem Punkt des Ortes 1500 m) mit Bild: Denkmal, Kirche, Mühle |
| 3 | alte freie Bilder des Ortes: Grafiken und Ansichtskarten im Kramerius der Mährischen Landesbibliothek; nur in Tschechien, für einen Ort einmal im Monat |
| 4 | Ansicht aus der Karte: ob sich beim Haus ein Orthofoto ausschneiden lässt (`strom house add look-map`) |

- **Kandidaten:** zuerst die mit der Hausnummer, dann die nächsten. Bei jedem die Seite, die Adresse der Datei (auf
  1920 px verkleinert, wo sie größer ist), Lizenz und Autor, wie die Quelle sie angibt, und ob die Lizenz frei ist.
- **Tempo:** die Anfragen gehen eine nach der anderen im Tempo des Dienstes (mindestens 2 s, nach robots.txt und den
  Regeln des Dienstes); Wikimedia Commons und Wikidata nur über ihre API, wie es ihre Regeln für Bots erlauben. Auf
  einen überlasteten Dienst wartet strom eine Weile, dann sagt es, dass er überlastet ist.
- **Punkt:** der Punkt, der mit der Anforderung kam, sonst der Punkt des Hauses mit bekannter Lage
  ([S10.6.3](#S10.6.3)). Haus ohne bekannte Lage: die Schritte 1–4 entfallen, und strom sucht nur nach Straße und
  Nummer, in der Kategorie des Ortes und mit einer Suche nach Straße, Nummer und Name des Ortes auf Wikimedia Commons;
  es nimmt nur Bilder, die beides nennen. Nie etwas beim Punkt des Ortes.
- **Auswahl:** der Agent übernimmt ein Bild, das sicher dieses Haus zeigt (die Nummer im Namen oder in der Kategorie,
  das nächste, was das Aussehen sagt), über `strom house add look-picture` ([S10.7.2](#S10.7.2)).
- **Ansicht aus der Karte:** wenn kein Bild das Haus zeigt, schneidet strom beim Punkt des Hauses das heutige
  Orthofoto der ČÚZK aus: 120 × 90 m im Gelände, 1024 × 768 px, eine Anfrage. Es speichert es als Material des Hauses
  und als Bild des Aussehens der Art Karte, mit der Bildunterschrift „ČÚZK – on-line“ und der Lizenz CC BY 4.0. Ein
  neuer Ausschnitt ersetzt den alten, nie zwei. Nie an Stelle eines Bildes des Hauses selbst.
- **Ende der Aufgabe:** ein übernommenes Bild, eine Ansicht aus der Karte oder eine Prüfung des Aussehens „automatisch
  nicht mehr“ mit dem, was der Agent durchgegangen ist. Dann zeigt die App **Kein Porträt gefunden**
  ([S10.3.6](#S10.3.6)). Die Aufgabe, die nur ein Bild sucht, tut nichts anderes; ein kurzes Aussehen schreibt sie nur
  dort, wo keins ist.
- **Ein Straßenpanorama** (Street View, Mapy.com) nimmt kein Werkzeug; ein Schnappschuss daraus ist eine manuelle
  Aufgabe des Menschen ([S10.3.6](#S10.3.6)).
- **Grenzen:**
  - eine Ansicht aus der Karte nur bei einem Haus, dessen Punkt der Mensch gegeben hat oder den die Forschung
    mindestens mit mittlerer Sicherheit hat, und nur im Gebiet des Dienstes; ein geschätzter Punkt würde das Haus des
    Nachbarn zeigen;
  - `strom house picture --find`: höchstens 100 Häuser auf einmal, an den Anfang der Warteschlange in der angegebenen
    Reihenfolge; ein Haus mit übernommenem Bild überspringt es (eine Ansicht aus der Karte zählt nicht); im Terminal
    fragt es nach, ohne Terminal ist `--yes` nötig;
  - ein Bild ohne freie Lizenz nur mit eingeschalteter Einstellung [S10.7.4](#S10.7.4).
- **Prüft der Code:** die Anfragen an die Dienste, das Tempo, die Kandidaten, den Kartenausschnitt und seine
  Bedingungen. **Nur Methodik:** die Wahl eines Kandidaten.
- **Bedienung:** Terminal: `strom house candidates <Haus>`, `strom house add look-map <Haus>`,
  `strom house picture <Haus…> --find [--town <Ort>] [--points <json>]`; App [S10.3.6](#S10.3.6).
- **Gilt seit:** Forschung 1.44.0

<!-- zdroj: research:e859671f src/core/housefind.ts (COMMONS_RADIUS_M 150, WIKIDATA_RADIUS_M 300, WIKIDATA_TOWN_RADIUS_M 1500, THUMB_WIDTH 1920, Kramerius jednou za měsíc pro obec, kroky 1–4, bod pro výřez: člověk nebo jistota medium/high), assets/housesources.json (cz: old-pictures Kramerius MZK, ortho-cut), assets/maplayers.json attribution „ČÚZK – on-line“, assets/archives.json automatedUse Commons a Wikidata · src/core/houseauto.ts recordPictureSearch (pictureSearch found/text) · assets/method/house.md „Looking for a picture of the house“ · cs.json house.look.find.what/why/done · strom help house candidates, house add look-map, house picture (--find, --town, max 100, has) · dirigent:spec/145 T15 rozhodnutí 14. 12. (N1 API Wikimedie, 1 dotaz, 2 s) -->

<a id="S10.7.4"></a>
### S10.7.4 Bilder für private Nutzung

Die Einstellung der Forschung **Bilder ohne freie Lizenz für den privaten Gebrauch** (`houses.privatePictures`,
standardmäßig aus). Eingeschaltet erlaubt sie dem Agenten, ein Bild des Hauses von überall im Web auch ohne bekannte
Lizenz zu übernehmen (`strom house add look-picture --private`); das Bild wird als privat gekennzeichnet. Websites,
die automatische Werkzeuge ablehnen, bleiben außen vor: nur ein Link.

- **Kennzeichnung:** die Bildunterschrift „<Autor> · Lizenz unbekannt · private Nutzung“ in der App, im Buch und in der
  gespeicherten Hausseite, immer mit der Quelle.
- **Ausgaben für andere:** **An Verwandte senden**, **Stammbaum verschenken** und die Familienseiten (**Buch und
  Seiten**) enthalten ein solches Bild nur als Link: „Bild nur für private Nutzung · Quelle: <Website> ↗“; aus der
  Datei fallen das Porträt und das Foto, aus dem es ausgeschnitten ist, heraus, die Quelle bleibt. Der Schalter **Auch
  private Bilder** („Bilder ohne bekannte Lizenz gehen standardmäßig nur als Link mit.“) gibt es nur bei einem
  Stammbaum mit einem solchen Bild; standardmäßig aus, die Wahl wird nicht gespeichert.
- **Ein Panorama-Schnappschuss**, den der Mensch eingefügt hat ([S10.3.6](#S10.3.6)), ist ebenfalls ein Bild für
  private Nutzung.
- **In der App:** **Forschung für diesen Stammbaum › Quellen** unter **Hausgeschichte**: **Für private Nutzung: auch
  Bilder ohne freie Lizenz** („Solche Bilder werden gekennzeichnet; Ausgaben für andere enthalten nur einen Link
  darauf.“). Es wird sofort über die Brücke geschrieben; lehnt die Forschung ab, steht unter der Zeile, warum („Die
  Einstellung ließ sich nicht ändern.“).
- **Im Terminal:** vor dem Einschalten fragt es nach („In dieser Forschung auch Bilder von Häusern ohne freie Lizenz
  übernehmen? …“).
- **Grenzen:**
  - einschalten darf nur der Mensch: im Terminal, in einem Fenster des Systems, das der Agent nicht sieht, oder in der
    App; der Agent nie. Ausschalten darf jeder. Die Einstellung wird nur aus den Dateien der Einstellungen gelesen,
    nicht aus einer Variable und nicht aus einem Schalter eines Befehls;
  - die Zeile in der App nur mit einer Forschung, die die Einstellung kennt, und nicht auf einem gekoppelten Gerät (es
    ist eine Einstellung des Computers); ohne Verbindung zur Brücke ist sie inaktiv.
- **Prüft der Code:** Einschalten nur durch den Menschen, die Kennzeichnung und den Link statt des Bildes in Ausgaben
  für andere.
- **Bedienung:** App: **Forschung → Weitere Aktionen → Forschung für diesen Stammbaum… → Quellen**; Terminal:
  `strom config set houses.privatePictures on|off [--for-tree]`.
- **Gilt seit:** Forschung 1.44.0, App 3.39.0
- **Ab App 3.44.0:** ein privates Porträt wird auch im Familienbuch nicht gedruckt; dort steht stattdessen die Ansicht
  von oben oder nichts. Eine private Ansicht von oben geht in keine Ausgabe.

<!-- zdroj 3.44.0: app:89827f6a0 -->
<!-- zdroj: research:e859671f src/core/config.ts houses.privatePictures (choice off|on, tree, env „“: jen soubory), privatePictures() · src/commands/setup.ts privatePicturesDecision (requireHuman, STROM_FOR_APP bez agenta, vypnout kdokoli; ui.consent.pictures(.tree)) · cs.json log.setting.name.houses.privatePictures, ui.consent.pictures.tree · assets/method/house.md (--private, web, který automatické nástroje odmítá: jen odkaz) · app:849ade8b src/ui/research-tree-settings-ui.ts researchPrivatePicturesHtml (settings.privatePictures, ne researchDeviceState, pod Historií domů, !up disabled), setResearchPrivatePictures (privateSettingErr, held, locked) · src/privacy.ts applyPrivatePictures (portrait i photo pryč, portraitSource zůstane) · src/house-page.ts privatePortraitLinkHtml, pictureCredit · src/ui/share-ui.ts (share-private, při každém otevření vypnuto), src/ui/gift-tree-ui.ts, src/ui/book-ui.ts (jen pages, volba souboru, nepamatuje se), houses.ts treeHasPrivatePictures · strings.ts houses.portrait.privateSetting*, privateOut*, privateOnlyLink, privateUse -->

<a id="S10.8"></a>
## S10.8 Eigene Recherche und Material zum Haus

Eine eigene Recherche zu einem Haus (Notizen, Auszüge, Links) lässt sich der Forschung geben. Der Text wird unverändert
als Material „eigene Recherche“ gespeichert, und eine Übernahmeaufgabe trägt ihn ohne neue Suche ins Haus ein.

- **Was sie nimmt:** `.md`, `.markdown`, `.txt`, eine Datei oder einen Ordner. Das Haus erkennt sie an der ersten
  Überschrift, sonst am Dateinamen; zwei Nummern sind zwei Häuser. Dieselbe Datei ein zweites Mal: „bereits
  übernommen“.
- **Unklares** (der Ort ist kein Ort der Forschung, mehrere Orte gleichen Namens, das Haus ist nicht im Stammbaum)
  wird im Terminal erfragt („Welches Haus?“, **das Haus … hinzufügen**, **die Datei nicht übernehmen**); nichts wird
  geraten.
- **Links im Text** werden als durchgegangen markiert; Links in einem Abschnitt mit der Überschrift „von Hand“ oder
  „Lesesaal“ bleiben zum Durchgehen von Hand.
- **Die Übernahmeaufgabe** („Die Recherche zum Haus <Haus> übernehmen“): eine je Haus, eine weitere Datei kommt hinzu.
  Der Agent sucht nichts, gibt die Sicherheit so, wie der Text sie gibt (nie höher), eine Umnummerierung nur als
  Vorschlag. Angaben mit Quelle im Web liest erst die Aufgabe des Hauses ([S10.6.2](#S10.6.2)). Stand des Hauses
  **eigene Recherche wartet auf Übernahme**.
- **Material zum Haus** (eine Datei oder eine Erinnerung): **Material anhängen…**. Ein Zeitzeuge mit Namen nur mit
  Einwilligung. Bei eingeschalteter Hausgeschichte legt es eine Aufgabe des Hauses an (bei einem fertigen Haus eine
  Aufgabe zum Aussehen, [S10.7](#S10.7)); bei ausgeschalteter wird es nur gespeichert.
- **Eine Datei, die die Forschung schon hat:** ein Stapel aus einem Haus schickt sie nicht noch einmal in die
  Forschung. Nach dem Abschluss des Stapels ordnet die App sie selbst dem Haus zu, höchstens 500 Dateien auf einmal.
  Nimmt das Haus die Dateien nicht an, sagt es das Ende des Stapels: „Was die Forschung schon hatte, ist dem Haus
  <Haus> nicht zugeordnet: <Grund>“. Ein Stapel, in dem nichts Neues ist, endet mit „Bereits in Materialien“ mit dem
  Titel der Datei und „Dem Haus <Haus> zugeordnet.“ ([A3.5](A3-evidence-in-the-app.md#A3.5)).
- **Eine Datei aus den Materialien:** eine Datei der Forschung lässt sich auch im Fenster **Materialien** einem Haus
  zuordnen: **Verknüpfen mit…** → **Haus** ([A3.5.4](A3-evidence-in-the-app.md#A3.5.4)). Dann steht sie in
  **Hausmaterialien** beim Haus im Fenster **Häuser** und in **Wo verwendet** bei der Datei
  ([A3.5.3](A3-evidence-in-the-app.md#A3.5.3)).
- **Vom Haus zu den Materialien:** **In Materialien zeigen ›** neben **Hausmaterialien** auf der Hausseite öffnet das
  Fenster **Materialien** mit dem Filter **Haus** bei diesem Haus ([A3.5.1](A3-evidence-in-the-app.md#A3.5.1)); nur in
  der App, mit einer Forschung, die sagt, zu welchen Häusern eine Datei gehört.
- **Grenzen:**
  - `.html`, `.htm` und Dateien in Unterordnern nimmt sie nicht, sie führt sie nur auf;
  - die Übernahmeaufgabe wird bei ausgeschalteter Hausgeschichte nicht zurückgestellt;
  - ein Agent ohne Terminal übernimmt eine unklare Datei nicht, er gibt die Befehle zum Ergänzen zurück;
  - Anhänge (Bilder, Kartendaten) nur mit freier Lizenz.
- **Bedienung:** App: ⋯ beim Haus → **Recherche aus Datei übernehmen…** (öffnet das Terminal), **Material
  anhängen…**; Fenster **Materialien** → **Verknüpfen mit…** → **Haus**; Terminal: `strom house import <Datei|Ordner> [--house <Datei>=<Haus>] [--skip <Datei>]`,
  `strom house add material <Haus> --input I…` oder `--memory "<Text>"`.
- **Gilt seit:** Forschung 1.38.0, App 3.33.0
- **Prüft der Code:** Rückfrage bei Unklarem, Einwilligung des Zeitzeugen, Übernahmeaufgabe. **Nur Methodik:**
  Sicherheit aus dem Text, Lizenzen der Anhänge.

<!-- zdroj: research:src/commands/house.ts import 927, material 809–830 · src/core/houseimport.ts · assets/terms/houses.json (ručně, badatelna) · cs.json ui.house.import.*, house.takeover(.why), ui.link.what.house.import · src/core/houseauto.ts houseTaskForMaterial (top false) · assets/method/house.md house-takeover · app:strings.ts houses.st.takeover, takeoverNote · commity 5703ae19, 4a6869fd, f766c63f · nálezy: materiál k domu nejde na vršek (komentář × kód), licence materiálu jen metodika · 1128: app:fc290355 src/ui/batch-ui.ts noteHad (media/known, PUT /media, batch/done known, zip known), batchHadToHouse (POST /houses/material po 500, house.material, hadHouseFailed), batchNothingNew, batchHadHtml · strings.ts batch.hadTitle, hadOne, hadHouse, hadHouseFailed · app:7389ceb2 src/ui/material-attach-ui.ts (záložka Dům) · src/ui/house-material-ui.ts renderHouseMaterialsHtml (houses.materials) · app:f527db12 src/ui/material-uses-ui.ts materialHouseRow · 145 T9: app:dd4b37f4 src/ui/house-page-ui.ts, src/house-page.ts showInMaterials, src/ui/materials-window.ts (okno na domě) -->

<a id="S10.9"></a>
## S10.9 Ein Haus mit dem Agenten besprechen

**Mit Agent besprechen** öffnet ein Gespräch mit dem Agenten über ein Haus. Der Agent lädt zuerst das Haus, das
Ortsgerüst, die Methodik des Hauses und die Liste der Quellen; er trägt nur ein, was er herausfindet, mit Quelle, und
legt eine Folgeaufgabe nur an, wenn ein Mensch darum bittet.

- Vor dem Start fragt das Terminal: „ein Gespräch mit dem Agenten (<Agent>) über das Haus <Haus>: was er findet, kommt
  zum Haus.“ und sagt, dass der Agent auf das Abonnement oder KI-Guthaben arbeitet.
- **Grenzen:**
  - nur bei einer Forschung, in der der Agent arbeitet: nicht im Strom-Archiv, nicht bei einer Forschung, die auf
    einen Agenten wartet, und nicht beim Beispiel ([S9.4](S9-trying-the-sample.md#S9.4));
  - das Haus muss einen Datensatz oder Personen des Stammbaums haben.
- **Bedienung:** App: ⋯ beim Haus im Fenster **Häuser** und ⋯ der Hausseite → **Mit Agent besprechen** (Marke **KI +
  Terminal**); Terminal: `strom chat --house <Haus>`.
- **Gilt seit:** App 3.33.0, Forschung 1.38.0

<!-- zdroj: app:src/ui/house-material-ui.ts houseChatPossible, houseChatLink (do=chat) · strings.ts houses.discuss · commit 955323be · research:src/core/links.ts 525–546 (chat bez with), src/cli/menu-links.ts houseChat, src/commands/start.ts 165–235 (strom chat --house, ui.chat.house.say) · cs.json ui.link.what.chat.house, ui.link.cost · src/core/live.ts AGENT_FEATURES house.chat, forDemo · commity 8561e5b1, 9242429a · dirigent:spec/145 T2 · nález N5: ve stromu jen ke čtení akce zůstává, když ji výzkum dovolí -->

<a id="S10.10"></a>
## S10.10 Häuser im Buch und in den Seiten

- **Buch eines Hauses:** die Auswahl **Haus** („die Familie des Hauses über Generationen“) ergibt ein Buch über ein
  Haus: alle mit einem Eintrag im Haus, nach Geburt, mit Familien („Die Familie des Hauses über Generationen: N
  Personen aus den Jahren …–…, mit Ehepartnern und im Haus geborenen Kindern.“). Voreingestellt ist das Haus der
  zentralen Person, sonst das Haus mit Geschichte mit den meisten Personen; **Haus wählen** bietet **Häuser mit
  Geschichte** und **Weitere Häuser**. Die Option **Letzte 100 Jahre nur mit Namen** (standardmäßig an): Personen der
  letzten rund 100 Jahre nur mit Namen und Rolle, ohne Daten. Von der Hausseite öffnet **Im Buch öffnen…** das Buch bei
  diesem Haus.
- **Kapitel Häuser** im Buch: Häuser der Personen des Buches mit Geschichte ([S10.1](#S10.1)) oder mit fertiger
  Geschichte aus der Forschung; beim Haus die Erzählung ([S10.14.2](#S10.14.2)), Name, Aussehen mit den Bildern des
  Hauses und des Ortes ([S10.7.1](#S10.7.1)), Nummern im Lauf der Zeit, Zeitleiste, Besitzer, Bewohner, Bemerkenswertes,
  Lage ([S10.3.4](#S10.3.4)) und Quellen als nummerierte Anmerkungen. Standardmäßig an, nur wenn der Stammbaum
  mindestens ein Haus mit fertiger Geschichte hat. **Häuserverzeichnis** nur mit dem Kapitel Häuser.
- **Familienseiten und Seiten des Stammbaums** ([A7.5](A7-book-pages-and-export.md#A7.5)): Option **Häuser**: **In den
  Familienseiten, mit den Personen verknüpft** (Voreinstellung; Häuser mit Geschichte mit Zeitraum und Generationen,
  **Häuserregister** nach den Orten und eine Seite für jedes Haus), **Nur eine Erwähnung des Hauses, ohne seine
  Seiten**, **Ohne Häuser**. Angeboten, wenn Personen der Auswahl in einem Haus mit Geschichte lebten. Die Zeitleiste
  der Stammlinie hat den Chip **Häuser ⌂** ([S10.11](#S10.11)).
- **Grenzen:**
  - Buch und Seiten nennen die Lage mit dem Schalter **Lage und Karte der Häuser** bei jedem Haus, dessen Lage nicht
    von Hand ausgeblendet ist ([S10.3.4](#S10.3.4)); heikle Ereignisse und Ereignisse der Forschung der letzten rund
    100 Jahre lassen sie aus ([S10.3.2](#S10.3.2)), und das Buch schreibt dann beim Haus „Ereignisse nach <Jahr>
    werden im Buch nicht angegeben.“;
  - die Seiten geben über Häuser nichts aus den letzten rund 100 Jahren, außer der Erzählung über das Haus und der
    Lage;
  - eine Erzählung mit einer lebenden Person lassen Buch und Seiten nur bei ausgeschaltetem **Erzählungen über Häuser
    mit lebenden Personen** weg ([S10.14.2](#S10.14.2));
  - die Seiten nehmen Häuser mit Geschichte nach der Schwelle ([S10.1](#S10.1)), das Buch auch Häuser mit fertiger
    Geschichte aus der Forschung;
  - die Auswahl **Haus** nur in einem Stammbaum mit einem Haus mit Nummer und nur für das Buch; das Geschenk
    ([A7.9](A7-book-pages-and-export.md#A7.9)) und das Bild haben sie nicht;
  - die Seiten und das Buch im Geschenk nehmen Häuser nach der gemerkten Wahl von Buch und Seiten und mit der Brücke
    zur Forschung auch die Ergebnisse der Häuser aus der Forschung (Aussehen, Bilder, Fotos aus dem Web,
    [S10.7.1](#S10.7.1)); Lage und Karte der Häuser geben sie nach dem Schalter des Geschenks **Lage und Karte der
    Häuser**, nicht nach der Wahl des Buchs ([S10.3.4](#S10.3.4));
  - ab App 3.35.0 hat das Buch im Geschenk ohne gemerkte Wahl den Teil **Häuser** und das **Häuserverzeichnis** wie
    der Dialog des Buchs: an, wenn die Forschung die Geschichte eines Hauses des Pakets abgeschlossen hat. Erzählungen
    über Häuser steuert der Schalter des Geschenks ([S10.14.2](#S10.14.2)).
- **Bedienung:** App: Export **Familienbuch** → **Haus**, Teil **Häuser**, **Häuserverzeichnis**, **Lage und Karte der
  Häuser**, **Fotos der Häuser aus dem Web**, **Erzählungen über Häuser mit lebenden Personen**; Familienseiten und
  Seiten des Stammbaums → **Häuser**, **Lage und Karte der Häuser**, **Fotos der Häuser aus dem Web**, **Erzählungen
  über Häuser mit lebenden Personen**; **Stammbaum verschenken** → **Lage und Karte der Häuser**, **Erzählungen über
  Häuser mit lebenden Personen**, **Bucheinstellungen…**, **Seiteneinstellungen…**.
- **Gilt seit:** App 3.33.0
- **Ab App 3.40.0:** Familienseiten mit Hausseiten haben unter dem **Häuserregister** die Seite **Häusergalerie**
  mit denselben Häusern und Bildern ([S10.2.3](#S10.2.3)).
- **Ab App 3.40.0:** Besitzer und Bewohner gehen im Buch nach Jahren ([S10.3](#S10.3)); ein Name außerhalb des
  Stammbaums ist kursiv, und bei einem Haus mit einem solchen Namen steht unter seiner ersten Personentabelle einmal
  „Kursiv geschriebene Namen sind nicht im Stammbaum.“ Mögliche Verwandte und das Fenster des untersuchten Zeitraums
  hat das Buch nicht ([S10.3.2](#S10.3.2)).

<!-- zdroj 3.40.0: app:b3ad421c src/book-houses.ts who (kurzíva bez osoby), outside (u každého domu: book.housesOutside pod tabulkou držitelů, jinak obyvatel) · app:e4345dcd houseHoldersChronological -->
<!-- zdroj: app:src/book-options.ts (book.dlg.kind.house, kindHint.house, chooseHouse, housesHistory, housesOther, dlg.houseScope, houseRecent, bookHouseRecent, parts.houses, parts.houseIndex, bookHouseDefaults, unavailable.houses, unavailable.houseIndexChapter, unavailable.houseIndex), src/book-houses.ts, src/book.ts houseOutputFilter, book.houseIndexProtected, src/lineage.ts case 'house' · src/family-pages.ts 709 outputHouses (overThreshold), src/ui/book-ui.ts 521 familyPages.housesRow, housesOpt.pages/mention/none · page.openInBook · commity 26a28e96, ffc93153, a9f8f9cd, d7db62b4, 5b4d880a, 230afefd, f5b46c5b, 8d93f0d5 · dirigent:spec/145 T6 · T3 poloha v knize: app:438de916 (book.houseChapterProtected) · T4 vyprávění v knize: app:d7f65e13 src/book-houses.ts · T8 koncept a fotky: app:45d99711 src/book-houses.ts picturesHtml, src/book.ts webPhotos, src/family-pages.ts webPhotos · nález N10 (výstupy podle prahu × kniha i s hotovou historií) · 1128: app:28099151 src/book.ts houseStoryForOutput (houseStoriesLiving), src/family-pages-html.ts setStoryHouses, src/ui/book-ui.ts book-house-stories · T10: app:51223455 src/ui/book-ui.ts book-house-maps (outputHouseLocation.housesSwitch; kniha bookHouseMapsState, stránky housesWithLocation), src/house-privacy.ts houseOutputFilter (locationBy manual|output), book.houseChapterProtected · app:6ec8204e src/gift-package.ts (env.pages, env.book z paměti knihy, houseMaps: settings.houseLocations), src/ui/gift-tree-ui.ts giftHouseShots (houseResearch () => null) · 3.33.0: app:a2df1910 src/gift-package.ts houseResearch (most, loadBookHouseResearch), houseShots s výsledky výzkumu (houseOutputFilter: user.location, jinak research.location), webPhotos a embedWeb podle Nastavení, houseStoriesLiving false · 3.35.0: app:d51df223 src/gift-package.ts (settings.photos: bez webových obrázků a výřezů; houseStoriesLiving z GiftSettings; kniha bookHouseDefaults finishedHouses), src/ui/gift-tree-ui.ts gift-house-stories (treeHasHouses, pages nebo book), pagesSettings, src/gift-memory.ts, src/__tests__/gift-houses-outputs.test.ts · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T8 -->

<a id="S10.11"></a>
## S10.11 Häuser an anderen Stellen der App

| Wo | Was |
|---|---|
| Personenseite | die Adresse eines Ereignisses in einem Haus ist ein Link zum Haus; unter **Orte** die Zeile **Häuser** mit „Haus <Nummer> ›“ und den Jahren der Person im Haus |
| Personeneditor | ab App 3.35.0 nach der Zeile **Stammlinie** das Haus, in dem die Person zuletzt lebte, „+N“ und die übrigen Häuser im Angebot ⋯ ([A4.2](A4-surnames-and-families.md#A4.2)) |
| Zeitleiste | die Sprechblase eines Ereignisses nennt das Haus |
| Zeitleiste der Stammlinie | Chip **Häuser ⌂**: Einheirat, Auszug aus dem Haus, als Letzter im Haus |
| Karte | Ebene **Häuser der Familie** (standardmäßig an, nur wenn ein Haus einen Punkt hat); ein Haus näher als 30 px am Punkt des Ortes bleibt im Ort, bis die Karte vergrößert wird; in der Migration gibt es keine Häuser |
| Fenster **Orte** | beim Ort **Häuser der Familie** mit Liste; **Häuser im Ort ›**; Eintrag **Hausgeschichte <Nummer>** |
| Tabelle | Spalte **Haus** (Haus der Geburt oder des Ereignisses, Link zur Seite, ältere Nummer in Klammern); bei Verbindungen **Haus der Heirat**; Chips **In einem Haus mit Geschichte** und **Ohne Haus** ([A6.7.2](A6-views.md#A6.7.2), [A6.7.6](A6-views.md#A6.7.6)); die Zeilen **Häuser** in einer App neuer als 3.41.0 ([A6.7](A6-views.md#A6.7)) |
| Personenlisten | Bedingungen **Wohnte im Haus**, **Hat ein Haus**, **Wohnte in einem Haus mit Geschichte** und **Ins Haus eingeheiratet** (auch in den Jahren), nach Geburt, Heirat, Volkszählung, Wohnort und Tod ([A11.2.5](A11-lists-of-people.md#A11.2.5)) |
| Statistik | Thema **Häuser** **Nach Haus** (mit **Zeitraum**, **Haus ›**) oder **Nach Ort** (**Häuser des Ortes ›**); am längsten eine Familie, Einheirat ([A13.6](A13-tree-statistics.md#A13.6)) |
| **Stammbaum-Überblick** | **Bemerkenswertes** beginnt mit dem Block **Häuser** (mit Geschichte, am längsten eine Familie, [A13.6](A13-tree-statistics.md#A13.6)); das Detail einer Stammlinie hat die Angabe **Häuser** mit dem Stammhaus ([A4.1](A4-surnames-and-families.md#A4.1)) |
| **Datenqualität** | Prüfungen der Häuser in **Stammbaum prüfen…** ([A5.8](A5-tree-check.md#A5.8)) |
| **Was die Forschung weiß** | Band **Häuser** mit Besitzern, Bewohnern und Aussehen, auch im eigenen Fenster der Übersicht ([S3.7.2](S3-what-the-research-knows.md#S3.7.2)) |
| Suche | Gruppe **Häuser** über den Personen (höchstens 5); bei einer über die Hausnummer gefundenen Person **Haus ›** |
| Warteschlange und **Wartet auf Bearbeitung** | Aufgaben **Hausgeschichte <Nummer>, <Ort>**, **Recherche für Haus <Nummer> übernehmen**, **Ortsgerüst <Ort> für Häuser**; **Hausseite ›**; eine Frage zum Haus mit „Haus <Nummer> ›“; eine neue Fassung der Erzählung „Die Erzählung über Haus <Nummer> wartet auf Freigabe“ ([S10.14](#S10.14)) |
| Fenster **Materialien** | **Verknüpfen mit…** → **Haus** ordnet eine Datei der Forschung einem Haus zu ([A3.5.4](A3-evidence-in-the-app.md#A3.5.4)); **Wo verwendet** hat die Zeile **Haus** mit einem Link auf die Hausseite ([A3.5.3](A3-evidence-in-the-app.md#A3.5.3)); Filter **Haus** und auf der Hausseite **In Materialien zeigen ›** ([A3.5.1](A3-evidence-in-the-app.md#A3.5.1)) |
| Erzählung einer Person | in der App Link **Haus <Nummer> ›** auf ein Haus mit freigegebener Erzählung (App neuer als 3.41.0: auch mit einem Entwurf) ([S10.14](#S10.14)); im Buch und in den Familienseiten auch auf einen Entwurf ([S10.14.2](#S10.14.2)) |
| GEDCOM | Datensatz `_HOUSE` nur für ein Haus mit Namen oder ein zusammengeführtes (Ort, Nummern mit Datum, Name, „dasselbe Haus“); Trennung, Lage, Ausblenden der Lage von Hand und freigegebene Ereignisse nur in JSON (ab App 3.37.0 auch in GEDCOM, [S10.15](#S10.15)); die Erzählung über das Haus trägt GEDCOM nicht |

- **Die Forschung und `_HOUSE`:** `strom sync` liest Häuser aus dem GEDCOM der App als Wort eines Menschen: Name,
  fehlende Nummer und „dasselbe Haus“. Es nimmt nichts weg; einen Ort, der kein Ort der Forschung ist, meldet es nur.
  Die Forschung schreibt `_HOUSE` nicht in die Datei; ab Forschung 1.42.0 schreibt sie es in die Datei für die App
  und liest auch Trennung, Lage, Ausblenden und freigegebene Ereignisse ([S10.15](#S10.15)).
- **Liste der Häuser der Forschung:** eine Zeile eines Hauses in `GET /houses` und `strom house list --json` hat in
  `summary` auch `located` (die Forschung gab dem Haus eine Lage, auch ein bestätigter Punkt eines Menschen) und
  `look` (das Aussehen des Hauses ist bekannt); Funktionen der Brücke `house.located` und `house.lookKnown`. Die App
  nimmt daraus „Aussehen bekannt“ ([S3.7.2](S3-what-the-research-knows.md#S3.7.2)) und ein Haus mit Geschichte ohne
  Lage in der Stammbaum-Prüfung; bei einer älteren Forschung ohne sie ist das nicht bekannt.
- **Gilt seit:** App 3.33.0, Forschung 1.38.0

<!-- zdroj: app:src/person-page.ts, src/person-houses.ts (integration.ppHouses, 4bb8b52e) · src/rod-timeline.ts, src/house-events.ts (integration.chip, f5b46c5b) · src/map-houses.ts, src/ui/map-houses-ui.ts (houses.mapLayer, 30 px, mapMigOff; 20f6ef91, 31130150, cef1ed0f) · src/ui/house-request-ui.ts familyHouses.* (fa5df8fb) · Tabulka integration.tableCol (fc7aced0) · ruleLivedIn, ruleYears (9cfd8ef1) · src/ui/tree-stats-ui.ts statsHouses, statsLongest, statsMarriedIn (6acc0762) · src/house-search.ts searchGroup, searchHouse (dfe6c13d) · src/house-tasks.ts taskHouse, taskImport, taskSkeleton (4e322dec) · src/ged-houses.ts (d3fd1e86) · research:src/core/housesync.ts planHouses, applyHouseChange (3fbde6b7), ui.sync.house.* · nález: _HOUSE jen jedním směrem · 145 T9: app:597a5e13, e80dd3bc, 6919edc8 (Statistiky), 9398ed69 (Přehled stromu, rod), 8808026a (pravidla seznamů), e1d7dc37, c7af1b3f (Tabulka), dd498b1f, a82334f1 (Co ví výzkum, okno Přehledu), dd4b37f4 (Materiály), 385cce37 src/house-bridge.ts located, look · src/validation.ts checkHouses · research:3bfe7c4f src/core/houses.ts, src/core/live.ts summary.located, summary.look, /status house.located, house.lookKnown · CHANGELOG.cs.md 3.33.0 „Domy v celém stromu“ · 1128: app:7389ceb2 src/ui/material-attach-ui.ts (attachTarget.house), app:f527db12 src/ui/material-uses-ui.ts materialHouseRow, app:28099151 src/book.ts storyHouses, src/ui/house-page-ui.ts houseHasStory (status final) · 3.35.0 editor osoby: app:09c7afac src/ui/person-modal.ts, src/person-houses.ts lastPersonHouse -->

<a id="S10.12"></a>
## S10.12 Die Befehle `strom house`

| Befehl | Was er tut |
|---|---|
| `strom house list [--town <Ort>]` | Häuser des Stammbaums, mit Datensatz und nur aus Angaben: Haus, Gemeinde, Nummer, Name, Personen, Jahre, Stand |
| `strom house show <Haus>` / `--town <Ort>` | das ganze Haus / das Ortsgerüst |
| `strom house sources` | die Gebiete der Häuser der Forschung und der Stand ihrer Quellen; `--region <Gebiet>` die ganze Liste eines Gebiets (Forschung neuer als 1.47.0, [S10.5.2](#S10.5.2)) |
| `strom house sources <Haus>` | Liste der Quellen der Aufgabe ([S10.6.1](#S10.6.1)) |
| `strom house sources find --region <Gebiet>` | Quellen eines Gebiets ermitteln, auch erneut, auf das Wort eines Menschen (Forschung neuer als 1.47.0, [S10.5.2](#S10.5.2)) |
| `strom house add <Ort> <Nummer> [--name]` | ein neues Haus, auch ohne Personen des Stammbaums |
| `strom house add <Art> <Haus> …` | Eintrag ins Haus: Ereignis, Besitzer, Bewohner, Nummer (`--proposed`), Lage (auch `--none`: nicht bestimmt, [S10.6.3](#S10.6.3)), durchgesehen, von Hand durchzugehen, unbekannt, nur im Lesesaal, Aussehen, Prüfung des Aussehens, Bild, Bild des Hauses (`look-picture`), Ansicht aus der Karte (`look-map`), Flurname, Karte, Zusammenfassung, Material, Name |
| `strom house add street --town <Ort>` | Umbenennung einer Straße oder Umnummerierung ihrer Häuser im Ortsgerüst (ab Forschung 1.44.0, [S10.6.3](#S10.6.3)) |
| `strom house confirm <Haus> renumber\|location\|not-same` | Wort eines Menschen ([S10.1.2](#S10.1.2)) |
| `strom house import` | eigene Recherche ([S10.8](#S10.8)) |
| `strom house request` | Anfordern eines Hauses ([S10.4.1](#S10.4.1)) |
| `strom house story <Haus>` | Anfordern der Erzählung über das Haus ([S10.14.1](#S10.14.1)) |
| `strom house picture <Haus>` | Übernahme von Bildern des Hauses (ab Forschung 1.44.0, [S10.7.2](#S10.7.2)); `--find`: Suche nach einem Bild des Hauses ([S10.7.3](#S10.7.3)) |
| `strom house candidates <Haus>` | Bilder des Hauses aus offenen Diensten und ob eine Ansicht aus der Karte geht (ab Forschung 1.44.0, [S10.7.3](#S10.7.3)) |
| `strom house manual <Haus> --panorama` | manuelle Aufgabe: Schnappschuss aus einem Straßenpanorama (ab Forschung 1.44.0, [S10.3.6](#S10.3.6)) |
| `strom house extend <Haus…> --dir past\|future\|both` | Geschichte des Hauses um einen Besitzer weiter, auf das Wort eines Menschen (ab Forschung 1.45.0, [S10.6.5](#S10.6.5)); der Agent schreibt das Ende des Fensters mit `strom house add window-end` |
| `strom house family add\|result` | Agent: vielleicht verwandt nach einem Eintrag, Ergebnis der Nachrecherche (ab Forschung 1.45.0, [S10.6.6](#S10.6.6)) |
| `strom house family link\|check\|find` | Mensch: eine Zeile mit einer Person des Stammbaums verknüpfen (`--same` sie ist es, `--unlink` aufheben, [S10.6.7](#S10.6.7)), Nachrecherche einer Hypothese, Familie in erforschten Häusern finden (ab Forschung 1.45.0, [S10.6.6](#S10.6.6)) |
| `strom house reread <Haus> --item u…` | Mensch: die Quelle eines Widerspruchs in den angegebenen Jahren erneut lesen, `--settled yes\|no` geklärt; Agent: `strom house reread result` (Forschung neuer als 1.47.0, [S10.3.11](#S10.3.11)) |
| `strom house add passed\|unknown <Haus> …` | Agent: gelesener Umfang (`--range whole\|targeted\|part`, `--years`, `--pages`) und Widerspruch zum Durchgegangenen (`--against`) (Forschung neuer als 1.47.0, [S10.6](#S10.6)) |
| `strom fixes show\|run\|undo house-people` | früher eingetragene Personen der Häuser, die schon im Stammbaum sind (ab Forschung 1.45.0, [S10.6.7](#S10.6.7)) |
| `strom fixes house-numbers` | auf zwei Arten geschriebene Häuser |

- **Verweis auf ein Haus:** `A0001`, der Schlüssel (`lhota|16`), `L12 16` oder `Lhota 16`. Einen mehrdeutigen Verweis
  lehnt die Forschung ab.
- **Erzählung und Aussehen in der Liste** (`strom house list --json`, für die App auch die Brücke `GET /houses`;
  ab Forschung 1.40.0):
  - jedes Haus hat `story`: die Erzählung freigegeben (`final`), ein Entwurf (`draft`, auch eine neue Version neben
    der freigegebenen) oder keine (`null`);
  - und `look`: das Aussehen bekannt (`known`), nicht bekannt (`unknown`: die Forschung oder der Mensch hat
    geschrieben, dass es nicht bekannt ist) oder nichts (`null`);
  - bei beiden die Aufgabe (`task`), solange sie lebt: in der Warteschlange (`queued`), läuft (`running`), wartet auf
    den Menschen (`waiting`), zurückgestellt (`held`). Ein Haus nur aus den Angaben des Stammbaums hat beides
    `null`; ein Strom-Archiv zeigt nur den Stand, keine Aufgabe;
  - die Ausgabe ohne `--json` hat sie nicht. Die App macht daraus ab Version 3.35.0
    Marken im Fenster **Häuser** ([S10.2](#S10.2)).
- **Quelle** eines Eintrags: `--source S… --locator … --url … --from I…`; `--replaces <id>` ersetzt nur einen Eintrag
  der Forschung.
- **`strom fixes house-numbers`** bringt Häuser in Ordnung, die vor Forschung 1.38.0 so geschrieben wurden, dass aus
  einem Haus zwei wurden: eine Notiz, die nur eine Hausnummer ist („čp. 13“), kommt ins Feld des Hauses (die Notiz
  bleibt); die Kennzeichnung vor der Nummer („čp. 16“ → „16“) und vor einer Straße („čp. Dlouhá 12“ → „Dlouhá 12“)
  entfällt. Eine Notiz mit mehreren Nummern bleibt, und die Forschung sagt, warum. Auf das Wort eines Menschen,
  kostenlos, auch im Strom-Archiv; rückgängig mit `strom fixes undo house-numbers`
  ([R13](R13-reporting-a-problem.md)).
- **Grenzen:** beim Ortsgerüst (`--town`) nur durchgesehen, von Hand durchzugehen, unbekannt, nur im Lesesaal, Karte,
  Zusammenfassung, Bild, Flurname, Straße; Zusammenfassung, Bild, Flurname und Straße nur beim Ort.
- **Gilt seit:** Forschung 1.38.0
- **Ab Forschung 1.42.0:**
  - `strom house show` sagt beim Namen des Hauses, wer ihn gegeben hat („von der Person benannt“, „durch einen Import
    benannt“), und hat die Abschnitte **Von der Person verbunden (dasselbe Haus)** und **Von der Person unterschieden
    (ein anderes Haus)** ([S10.15](#S10.15));
  - `strom house add number --proposed` mit der Nummer eines Hauses, das ein Mensch von diesem Haus abgetrennt hat,
    lehnt die Forschung ab: ein Mensch hat gesagt, dass es ein anderes Haus ist, und der Vorschlag wird nicht erneut
    gemacht.

<!-- zdroj 1.42.0: research:784474b3 src/commands/house.ts show (nameBy user|import, same, notSame), cs.json ui.house.nameBy.user, nameBy.import, same, notSame · research:8fbc7093 src/commands/house.ts add number --proposed (notSameAs, numbers[].notSame, appHouseKey → house.body) -->
<!-- zdroj: research:762a82f2, 7b7548b9 src/core/houses.ts HouseRow story/look, HouseStoryState, HouseLookState, taskState (stateOf: doing → running, waiting, open → queued, parked/held → held), houseRows (příběhy jedním průchodem fronty), listRow (bez záznamu null), archiveRow (jen status) · src/core/live.ts GET /houses, BRIDGE_FEATURES house.storyState · app 56f6db78 houseStoryLookHtml (house.storyState) · research:100aee43 src/commands/house.ts house story · research:src/commands/house.ts list 152, show 181, sources 203, add 280/367, confirm 868, import 927, request 232 (hidden) · src/core/houses.ts findHouse 359 (house.unknown, house.ambiguous) · src/core/housenumberfix.ts, src/commands/fixes.ts 1106–1111, ui.fixes.house-numbers.name · cs.json ui.house.head · strom help house (přes guard) · commity 3c69f16c, bd81894a -->

<a id="S10.13"></a>
## S10.13 Schreibgeschützter Stammbaum und Beispiel

- **Schreibgeschützter Stammbaum** (verfolgter Stammbaum, gesperrter Stammbaum, Vorschau): das Fenster **Häuser**
  lässt sich öffnen (die einzige Zeile in der Gruppe der Stammbaum-Einstellungen), und Häuser, Seiten und Karten
  lassen sich ansehen. Es fehlen: **Mit anderem Haus zusammenführen…**, **Es ist ein anderes Haus…**, der Hausname,
  **In Ausgaben zeigen**, **Bestätigen** / **Nicht dasselbe Haus**, **Punkt verschieben**, **Lage bestätigen** und
  **Material anhängen…** unter einem unbekannten Aussehen. Aktionen der Forschung (Anfordern, **Mit Agent
  besprechen**, **Material anhängen…**) bleiben, wie die Forschung sie anbietet.
- **Beispiel aus dem Web** ([S9.1.3](S9-trying-the-sample.md#S9.1.3)): Aktionen zu Häusern sind ausgeblendet.
- **Beispielforschung `strom demo`** ([S9.4](S9-trying-the-sample.md#S9.4)): ohne Anfordern eines Hauses, Übernahme
  einer Recherche, Gespräch über ein Haus und Erzählung über das Haus; Häuser, Hausseiten und Einstellungen lassen sich ansehen.
- **Gilt seit:** App 3.33.0, Forschung 1.38.0

<!-- zdroj: app:src/data.ts 2549 housesReadOnly (isReadOnly || isTreeLocked) · src/ui/tree-actions.ts housesRows (read-only: jediný řádek skupiny, 1127) · src/research-link.ts SHOWCASE_ALLOWS house: 'hide' · research:src/core/live.ts forDemo (bez house.request, house.import, house.chat, house.story – AGENT_FEATURES; house, house.material, house.confirm, house.auto, house.look zůstávají) · nálezy N5 (Probrat s agentem ve stromu jen ke čtení), N6 (řádek Historie domů se nejspíš nabídne i u strom demo, neověřeno) -->

<a id="S10.14"></a>
## S10.14 Die Erzählung über das Haus

Die Erzählung über das Haus ist ein zusammenhängender Text für die Familie: Besitzer und Familien im Haus über
Generationen, was mit dem Haus geschah, die Nummern im Lauf der Zeit und wo das Haus stand, sein Aussehen und wovon der
Ort lebte. Der Agent der Forschung schreibt sie nur aus dem, was die Forschung über das Haus und seinen Ort
herausgefunden hat; er sucht nichts neu. Wie die Erzählung einer Person ([A7.8](A7-book-pages-and-export.md#A7.8)) ist
sie keine Quelle: sie erzählt nur nach, was die Forschung belegt hat.

- **Prüft der Code:**
  - die Erzählung hält fest, worauf sie sich stützt: Einträge des Hauses (Nummern, Ereignisse, Besitzer, Bewohner) und
    Angaben der Personen des Stammbaums im Haus;
  - sie ist ein Entwurf, bis ein Mensch sie freigibt; eine freigegebene Erzählung ist gesperrt und wird nie
    überschrieben. Eine neue Fassung entsteht daneben, und der freigegebene Text gilt, bis ein Mensch entscheidet
    ([R6.3.2](R6-awaiting-action.md#R6.3.2));
  - freigeben oder eine neue Fassung verwerfen darf nur ein Mensch ([R6.6](R6-awaiting-action.md#R6.6)).
- **Nur Methodik:**
  - was die Forschung nur mit mittlerer Sicherheit, als Vermutung oder als Anhaltspunkt kennt, sagt der Text als
    unsicher („wohl“, „nach einem noch nicht geprüften Register“); eine Nummer, die nicht dasselbe Haus ist, lässt er
    aus; was nicht gefunden wurde, sagt er;
  - Personen der letzten hundert Jahre nur mit Namen und Rolle im Haus (ohne Krankheit, Gericht, Scheidung). Was von
    Lebenden gezeigt oder geteilt wird, entscheidet die App ([S10.14.2](#S10.14.2));
  - das Leben einer Person gehört in ihre Erzählung; in der Erzählung über das Haus hat eine Person einen Satz mit den
    Jahren im Haus.
- **Hausseite**, Abschnitt **Erzählung** gleich nach **Auf einen Blick**:
  - der freigegebene Text mit Überschrift und Quellen;
  - ein Entwurf mit dem Etikett „Entwurf, wartet auf Freigabe“ und der Schaltfläche **In der Forschung freigeben**
    (Link ins Terminal); Etikett und Schaltfläche gibt es nur in der App, Ausgaben geben den Entwurf ohne sie
    ([S10.14.2](#S10.14.2));
  - eine neue Fassung neben der freigegebenen: „Eine neue Fassung der Erzählung (Tag) wartet auf Freigabe; die Seite
    zeigt den freigegebenen Text.“ mit **Vergleichen**;
  - solange sie geschrieben wird, der Stand der Aufgabe: „Die Erzählung über das Haus steht in der Warteschlange der
    Forschung.“, „Die Erzählung über das Haus wird gerade geschrieben.“, „Die Aufgabe der Erzählung ist in der Forschung
    zurückgestellt.“, „Die Aufgabe der Erzählung wartet in der Forschung auf eine Antwort.“
- **Wartet auf Bearbeitung:** nur eine neue Fassung neben der freigegebenen: in der App „Die Erzählung über Haus
  <Nummer> wartet auf Freigabe“ mit dem Link **Haus <Nummer> ›** auf den Abschnitt **Erzählung**, im Terminal „Eine
  neue Fassung der Erzählung über das Haus <Haus> – die freigegebene bleibt bis zur Entscheidung“. Der erste Entwurf
  steht dort nicht: er wird auf der Hausseite freigegeben, oder mit `strom story approve A…`.
- Die **Erzählung einer Person**, die im Haus lebte, hat in der App unter dem Text den Link **Haus <Nummer> ›** auf
  die Erzählung des Hauses, nur wenn das Haus eine freigegebene Erzählung hat (in einer App neuer als 3.41.0 auch
  einen Entwurf); der Text des Hauses wird nicht wiederholt. Im Buch und in den Familienseiten siehe
  [S10.14.2](#S10.14.2).
- **Grenzen:** die App nimmt die Erzählung über das Haus nur über die Brücke der Forschung (GEDCOM trägt sie nicht);
  ohne Verbindung zur Forschung gibt es weder den Abschnitt noch den Link.
- **Bedienung:** App: Hausseite → **Erzählung**, **In der Forschung freigeben**, **Vergleichen**; Terminal:
  `strom story show A…`, `strom story approve A…`, `strom story discard A…`, Menü **Was wartet**.
- **Gilt seit:** App 3.33.0, Forschung 1.38.0

<!-- zdroj: research:100aee43 src/core/housestory.ts (House.story jako Story osoby; facts n…, e…, h…, r…, E…; draft vedle final), src/core/storykeep.ts, src/commands/story.ts (approve|discard A…, person only), src/core/waiting.ts (kind story s house jen pro novou verzi; APP_SHOWS_HOUSE_STORY), assets/method/narrate.md „for house-story“ · cs.json ui.waiting.story.house · app:3473602e src/house-page.ts storyHtml (sec.story za sum; storyDraft, storyNew, storyTask), src/ui/house-page-ui.ts (research.approveStory, story.compare, story?house=&do=final|keep), src/ui/research-overview-ui.ts houses.storyWaiting · app:3080a121 src/person-page.ts storyHousesHtml (houseLink) · zadání aplikace ↔ výzkum ZADANI_VYZKUM_145-domy.md „T4 vyprávění o domě“, „Odpověď stromu k T4“ (první koncept bez položky Co čeká – záměr) -->

<a id="S10.14.1"></a>
### S10.14.1 Wann die Erzählung entsteht: von selbst und auf Anfrage

- **Von selbst:** bei eingeschalteten Erzählungen (Einstellung `stories`, standardmäßig an), nach dem letzten Schritt
  der Forschung zum Haus (Forschung zum Haus, gegebenenfalls sein Aussehen, [S10.7](#S10.7)), wenn das Haus genug sagt:
  **2 Generationen des Stammbaums** im Haus (Elternteil und Kind) oder **3 Besitzer und Bewohner mit Quellen**. Eine
  weitere Fassung nur dann, wenn das Haus seit der letzten Fassung mindestens **2 neue Angaben** gebracht hat.
- **Auf Anfrage:** ⋯ auf der Hausseite oder im Fenster **Häuser** → **Erzählung über das Haus schreiben** (wenn es
  schon eine Erzählung gibt, **Neue Fassung der Erzählung schreiben**); im Terminal `strom house story <Haus>` (fragt,
  `--yes` ohne Frage). Die Aufgabe kommt an die Spitze der Warteschlange der Forschung, und die nächste Sitzung
  `strom run` nimmt sie; der Agent wird dadurch nicht gestartet. Das gilt unabhängig von der Schwelle und von der
  Einstellung `stories`. Eine schon vorhandene Aufgabe wird nur verschoben: „Die Aufgabe gab es schon; sie steht jetzt
  oben in der Warteschlange der Forschung.“
- **Grenzen:**
  - nur ein Haus, zu dem die Forschung schon etwas eingetragen hat; sonst „In der Forschung steht noch nichts über
    dieses Haus; die Erzählung entsteht aus seiner Erforschung.“ (zuerst die Geschichte des Hauses, [S10.4](#S10.4));
  - nur eine Forschung mit eigenem Agenten: im Strom-Archiv, in einer Forschung, die auf einen Agenten wartet, und in
    `strom demo` ([S10.13](#S10.13)) wird sie nicht angeboten;
  - die Aufgabe der Erzählung geht wie die übrigen Erzählungen durch die Warteschlange
    ([R2.2.2](R2-lines-and-queue.md#R2.2.2)); sie ändert den Stand des Hauses nicht, und eine ausgeschaltete
    Hausgeschichte ([S10.5.1](#S10.5.1)) stellt sie nicht zurück;
  - eine Aufgabe, die ein Mensch verworfen hat, entsteht nicht von selbst wieder (auch nicht für eine neue Fassung).
- **Bedienung:** App: ⋯ der Hausseite oder des Fensters **Häuser**; Terminal: `strom house story <Haus>`,
  `strom config set stories no` (schaltet die Erzählung von selbst aus).
- **Gilt seit:** Forschung 1.38.0, App 3.33.0

<!-- zdroj: research:100aee43 src/core/housestory.ts HOUSE_STORY_GENERATIONS 2, HOUSE_STORY_PEOPLE 3, houseStoryReach, houseStoryDue (STORY_NEW_FACTS 2 ze src/core/stories.ts; dropped od posledního textu → nic), raiseHouseStories (stories on, ne actsAsArchive, row.state done), askHouseStory (queueAt next, parked → open, house.story.none, house.archive), createStoryTask level narrate · src/commands/house.ts house story (--yes, NeedsInputError) · src/core/live.ts AGENT_FEATURES house.story, POST /houses/story · src/core/config.ts stories (yes výchozí) · strom help house story · app:3473602e strings.ts houses.writeStory, writeStoryAgain, storyAsked, storyMoved, errStoryNone -->

<a id="S10.14.2"></a>
### S10.14.2 Die Erzählung in Ausgaben und der Schutz von Personen

- Das Familienbuch (Teil **Häuser**), die gespeicherte Hausseite und die Familienseiten geben den freigegebenen Text.
  Solange die Erzählung nicht freigegeben ist, geben sie den Entwurf genauso wie einen freigegebenen Text: ohne das
  Etikett „Entwurf, wartet auf Freigabe“, ohne anderes Aussehen und ohne Schaltflächen. Das Etikett, **In der
  Forschung freigeben** und **Vergleichen** gibt es nur in der App. Bei einer neuen Fassung neben der freigegebenen
  kommt der freigegebene Text in die Datei, die neue Fassung nicht. Im Buch steht die Erzählung vor den Abschnitten
  des Hauses, und ihre Quellen sind unter den nummerierten Anmerkungen des Kapitels.
- Die Erzählung kommt ganz in die Ausgabe oder gar nicht; der Text wird nicht umgeschrieben. Personen der letzten rund
  100 Jahre, Personen der Forschung, die der Stammbaum nicht kennt, und Einträge des Hauses, die die Ausgabe
  ausblendet ([S10.3.2](#S10.3.2)), lassen sie nicht weg. Der übrige Schutz des Hauses gilt weiter.
- **Die gespeicherte Hausseite** enthält die Erzählung immer.
- **Das Familienbuch und die Familienseiten** haben den Schalter **Erzählungen über Häuser mit lebenden Personen**
  (standardmäßig an, gemerkt mit den übrigen Optionen des Dialogs): „Ein: Jede Erzählung über ein Haus kommt hinein.
  Aus: Eine Erzählung, in der eine lebende Person vorkommt, wird weggelassen.“
  - eine lebende Person ist eine Person des Stammbaums, die die App für lebend hält
    ([S11.1](S11-protecting-living-people.md#S11.1)); eine Person der Forschung, die der Stammbaum nicht kennt, zählt nicht
    als lebend;
  - der Schalter gilt unabhängig von der Einstellung zum Schutz Lebender und lässt nur eine solche Erzählung weg,
    sonst nichts;
  - Buch: in **Teile des Buchs** unter **Lage und Karte der Häuser** und **Fotos der Häuser aus dem Web**, nur mit dem
    Teil
    **Häuser**; Familienseiten: bei der Option **Häuser**, nur mit **In den Familienseiten, mit den Personen
    verknüpft**;
  - angeboten nur, wenn ein Haus der Auswahl eine Erzählung hat, in der eine lebende Person vorkommt. Die Ergebnisse
    der Häuser aus der Forschung liest der Dialog gleich beim Öffnen.
- **Das Geschenk** ([A7.9](A7-book-pages-and-export.md#A7.9)) nimmt Erzählungen über Häuser aus den Ergebnissen der
  Häuser aus der Forschung über die Brücke; eine Erzählung, in der eine lebende Person vorkommt, lässt es weg.
- **Ab App 3.35.0:** im Geschenk entscheidet darüber der Schalter **Erzählungen über Häuser mit lebenden Personen**
  in Schritt 4 (standardmäßig aus, wird gemerkt). Angeboten wird er bei einem Stammbaum mit einem Haus mit Nummer,
  wenn das Paket Seiten oder ein Buch hat.
- Der Link **Haus <Nummer> ›** von der Erzählung einer Person auf das Haus steht im Buch und in den Familienseiten nur,
  wenn die Ausgabe die Erzählung des Hauses zeigt, auch wenn es ein Entwurf ist.
- **Bedienung:** App: Export **Familienbuch** → Teil **Häuser**, **Erzählungen über Häuser mit lebenden Personen**;
  Hausseite → **HTML speichern** → **Hausseite speichern**; Familienseiten → **Häuser**, **Erzählungen über Häuser mit
  lebenden Personen**; **Stammbaum verschenken** → **Inhalt des Pakets** → **Erzählungen über Häuser mit lebenden
  Personen**.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:3473602e src/house-privacy.ts houseStoryForOutput · app:d7f65e13 src/book-houses.ts (vyprávění před oddíly, prameny v poznámkách kapitoly) · app:3080a121 src/family-pages-html.ts setStoryHouses · research:src/core/housestory.ts houseStoryView people {id, died} · T8: app:45d99711 src/house-privacy.ts houseStoryForOutput (nová verze vedle final → final) · 1128: app:28099151 src/house-privacy.ts houseStoryForOutput (bez recent, osob bez úmrtí a skrytých položek; leaveOutLiving), houseStoryNamesLiving (personOfRef a ctx.living, osoba mimo strom ne), src/book-houses.ts (bez book-house-story-tag), src/house-page.ts storyHtml (štítek a Schválit jen c.app), shownStory (storyLiving), src/book.ts (opts.houseStoriesLiving), src/book-options.ts housesStoryWithLiving, bookHouseStoriesLiving (výchozí zapnuto), src/book-memory.ts houseStoriesLiving (kniha i PagesChoices), src/ui/book-ui.ts book-house-stories (kniha: parts.houses a chapterHouses; stránky: houses pages), readDialogHouses, src/family-pages-html.ts setStoryHouses (houseStoriesLiving) · strings.ts book.dlg.houseStoriesLiving, houseStoriesLivingHint · src/gift-package.ts (bez houseResearch) · dirigent:prace/1128-app-dum-vypraveni-ochrana Výsledek (dárek vyprávění domů nenese; osoba mimo strom bez úmrtí není žijící) · 3.33.0: app:a2df1910 src/gift-package.ts houseResearch (most, loadBookHouseResearch), houseShots s výsledky výzkumu (houseOutputFilter: user.location, jinak research.location), webPhotos a embedWeb podle Nastavení, houseStoriesLiving false · 3.35.0: app:d51df223 src/gift-package.ts (settings.photos: bez webových obrázků a výřezů; houseStoriesLiving z GiftSettings; kniha bookHouseDefaults finishedHouses), src/ui/gift-tree-ui.ts gift-house-stories (treeHasHouses, pages nebo book), pagesSettings, src/gift-memory.ts, src/__tests__/gift-houses-outputs.test.ts · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T8 -->

<a id="S10.15"></a>
## S10.15 Häuser zwischen App und Forschung

Was ein Mensch in der App über ein Haus sagt, ist sein Wort und geht in die Forschung und zurück: der Hausname, die
Nummern, das Zusammenführen („dasselbe Haus“), die Trennung („nicht dasselbe Haus“), ein Punkt auf der Karte, den er
gesetzt oder bestätigt hat, das Ausblenden der Lage in Ausgaben von Hand und für Ausgaben freigegebene Ereignisse
([S10.1.2](#S10.1.2), [S10.3.4](#S10.3.4), [S10.3.2](#S10.3.2)).

- **Die App schreibt:** das GEDCOM der App (die eigene Datei und die Datei für die Forschung) hat einen Datensatz
  `_HOUSE` für jedes Haus, zu dem ein Mensch etwas gesagt hat, auch nur zur Lage, zum Ausblenden oder zu einem
  freigegebenen Ereignis. Ein abgetrenntes Haus braucht keinen Datensatz: der Datensatz des Hauses nennt es. Die Datei
  für ein anderes Programm, aus dem der Stammbaum kam, trägt keine Häuser.
- **Die App liest** aus der Datei alles, was der Datensatz trägt; eine Datei ohne die neuen Angaben wird gelesen wie
  bisher. Ein Punkt ohne Angabe, wie er entstand, ist von Hand gesetzt; eine Lage nur mit Breite oder nur mit Länge ist
  keine Lage. Führt ein Datensatz das Haus zusammen und trennt es ein anderer, gewinnt die Trennung. Eine Version aus
  der Forschung nimmt Häuser als Wort eines Menschen: Lage aus der Datei, abgetrennte Häuser, Ausblenden und
  freigegebene Ereignisse fügt sie hinzu; was die Datei nicht hat, nimmt sie nicht weg.
- **Die Forschung liest** die Häuser der App bei `strom sync` (GEDCOM und JSON der App) und bei `strom intake` einer
  Datei der App. Sie schreibt sie als Wort eines Menschen:
  - die Ausgabe der Synchronisation hat die Zeilen „{Ort} {Haus}: nicht dasselbe Haus wie {anderes}“, „Lage auf der
    Karte {Punkt}“, „Lage in den Ausgaben nicht gezeigt“ und „in den Ausgaben trotzdem gezeigt: {Ereignisse}“; ein
    Haus, das die Forschung nicht hat: „Haus {anderes} gibt es in der Forschung nicht“ und „nichts übernommen: das Haus
    ist nicht in der Forschung“;
  - `strom intake` eines Stammbaums aus der App sagt „Häuser, wie in der App benannt, übernommen: {N}“ und was nicht
    geschrieben wurde („nicht übernommen (diese Gemeinde oder dieses Haus gibt es in der Forschung nicht): …“). Ein
    Ort ohne Datensatz eines Ortes in der Forschung bekommt ihn, mit dem Namen, wie die Angaben ihn schreiben.
- **Zwei Fenster der App:** `strom sync` wägt, was die App über ein Haus sagt (Name, Nummern, Zusammenführen,
  Trennung, Punkt, Ausblenden, Freigabe), gegen den Stand ab, den die Kopie aus der Forschung bekam, ebenso wie die
  Angaben von Personen ([S2.3](S2-edits-from-the-app.md#S2.3)). Ein Fenster, das am Haus nichts geändert hat, macht
  nicht rückgängig, was ein Mensch in einem anderen Fenster geändert hat.
- **Die Forschung gibt** in der Datei für die App `_HOUSE` mit dem Wort eines Menschen zurück: Name, Nummern und
  Zusammenführen einer App, die Häuser liest (ab App 3.33.0); Trennung, Punkt, Ausblenden und freigegebene Ereignisse
  nur einer App, die diese Angaben lesen kann. Einer älteren App sendet sie sie nicht. Die Datei der Forschung für
  andere Programme trägt keine Häuser.
- **Ein abgetrenntes Haus** führt die Forschung nie mit dem Haus zusammen, von dem ein Mensch es abgetrennt hat, und
  eine Umnummerierung zwischen ihnen schlägt sie nicht mehr vor ([S10.12](#S10.12)).
- **Das Briefing der Person** für den Agenten führt die Häuser der Person auf: den Datensatz des Hauses, was ein Mensch
  dazu gesagt hat (Name, weitere Nummern, Zusammenführen, Trennung, Punkt), wie weit die Forschung ist und wie das
  Haus eine Quelle bekommt (`strom house add event|holder|resident … --source S…`). Das Wort eines Menschen ändert der
  Agent nicht.
- **Grenzen:** der Agent überschreibt das Wort eines Menschen zu einem Haus nicht, eine neue Angabe der Forschung
  kommt daneben ([S10.1.2](#S10.1.2)).
- **Bedienung:** App: Hausseite (⋯ **Mit anderem Haus zusammenführen…**, **Es ist ein anderes Haus…**,
  **Hausname…**, **Karte** → **Lage in Ausgaben ausblenden**, **In Ausgaben zeigen**); Senden an die Forschung;
  GEDCOM-Export. Terminal: `strom sync`, `strom intake`, `strom house show`.
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:50736636 src/ged-houses.ts (_NOTSAME, _LOC LATI/LONG/_HOW manual|confirmed, _HIDE_LOC Y, _REVEAL; saysSomething; oddělený dům bez záznamu; čtení: oddělení vyhraje nad spojením, _LOC bez _HOW = manual, půl polohy = žádná), src/ged-exporter.ts HOUSES (!options.backTo), src/houses.ts keepHouses (přidá, neubere) · research:8fbc7093 src/core/housesync.ts (gedHouses, jsonHouses, takeHouses, writeHouses), src/core/import.ts houses, src/commands/intake.ts ui.intake.houses, notWritten, src/core/sync.ts jsonHouses, src/core/stromapp.ts APP_READS_HOUSES 3.33.0, APP_READS_HOUSE_MORE (zatím nenastaveno), src/commands/output.ts (jen for strom), src/gedcom/export.ts (!strict), src/brief/brief.ts houseLines, src/core/model.ts House.notSameAs, hideLocation, reveal, confirmedPoint · research:bd32d508 appFrom (nenastavená brána zavřená) · research:784474b3 planHouses proti _STROM_HEAD, _SAME jako ukazatel · cs.json ui.sync.house.notSame, location, hideLocation, reveal, unknown, ui.sync.do.house.unknown · dirigent:spec/170 · app:docs/ZADANI_VYZKUM_dum-house.md -->
