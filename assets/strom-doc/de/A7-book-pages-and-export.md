<a id="A7"></a>
# A7 Buch, Seiten und Export

Was die Strom-App aus dem Stammbaum nach außen gibt (Familienbuch, Seiten, Dateien für die Familie und für andere
Programme). Den Schutz lebender Personen in allen Ausgaben beschreibt [S11](S11-protecting-living-people.md).
Beschrieben wird die App 3.21.2; Änderungen aus einer neueren Version tragen deren Nummer.

| Ausgabe | Was es ist |
|---|---|
| **Familienbuch** | ein Buch zum Lesen von Anfang an, zum Drucken auf A4 oder zum Speichern als HTML ([A7.4](#A7.4)) |
| **Familienseiten**, **Seiten des Stammbaums** | ein verknüpfter Satz von Seiten der Stammlinien, Familien und Personen ([A7.5](#A7.5)) |
| **Personenseite** | das ganze Leben einer Person, zum Ansehen, Drucken und Speichern als HTML ([A7.6](#A7.6)) |
| **App mit den Daten (HTML)** | eine eigenständige Datei mit der App und dem Stammbaum ([A7.7](#A7.7)) |
| **An Verwandte senden** | eine Datei per E-Mail zum Öffnen, Ergänzen und Zurücksenden ([S11.4](S11-protecting-living-people.md#S11.4)) |
| **Poster** | die aktuelle Ansicht als SVG, PNG oder mehrseitiges PDF ([S11.4](S11-protecting-living-people.md#S11.4)) |
| **Stammbaum verschenken** | ein ZIP-Paket mit dem Stammbaum einer Person oder eines Paares: Begleitbrief, App, Seiten, Buch, Fächer, GEDCOM ([A7.9](#A7.9)) |
| **Datensicherung (JSON)**, **GEDCOM**, **Personentabelle (CSV)** | Daten zum Wiederherstellen und für andere Programme ([A2](A2-loading-a-family-tree.md)); die Sicherung ist eine Ausgabe für sich selbst ([S11.5](S11-protecting-living-people.md#S11.5)); eigene Spalten, Filter und Sortierung: Export aus der Ansicht Tabelle ([A6.7.9](A6-views.md#A6.7.9)) |

- Die Sicherung und die App mit den Daten lassen sich mit einem Passwort verschlüsseln (**Mit Passwort
  verschlüsseln**); GEDCOM nicht. Die Verschlüsselung funktioniert nur unter einer sicheren Adresse: über https, auf
  `localhost` oder `127.0.0.1` und in einer vom Datenträger geöffneten Datei; unter einer Adresse `http://` im Netzwerk
  nicht, und der Dialog des Passworts sagt das ([A1.1](A1-the-app-in-brief.md#A1.1)).

<!-- zdroj: app:strings.ts importExport.app, importExport.share, importExport.poster, importExport.book, importExport.backup, importExport.gedcom, importExport.csv · src/ui/import-export.ts (exportTargetTreeJSON, exportTargetTreeApp s heslem; GEDCOM bez hesla) · šifrování jen na zabezpečené adrese: src/crypto.ts isCryptoAvailable, src/crypto-errors.ts resetPasswordError, strings.ts encryptToggle, insecureContext, commit 266d6a76, dirigent:prace/1110-app-github-11-13 -->

<a id="A7.1"></a>
## A7.1 Wer eine lebende Person ist

Gilt nicht mehr ab App 3.33.0, ersetzt durch [S11.1](S11-protecting-living-people.md#S11.1): eine Regel für alle
Ausgaben von App und Forschung.

<!-- zdroj: app:61f9b492 src/privacy.ts isLivingPerson · dirigent:spec/151 K1.1 -->

<a id="A7.2"></a>
## A7.2 Schutz lebender Personen

Gilt nicht mehr ab App 3.33.0, ersetzt durch [S11.2](S11-protecting-living-people.md#S11.2) (Schutzstufen) und
[S11.4](S11-protecting-living-people.md#S11.4) (Ausgaben nach außen).

<!-- zdroj: app:61f9b492, fe52bfb2 src/privacy.ts PRIVACY_ORDER, applyOutputPrivacy · dirigent:spec/151 K1.2, K1.4 -->

<a id="A7.2.1"></a>
### A7.2.1 Standardschutz je nach Ausgabe

Gilt nicht mehr ab App 3.33.0, ersetzt durch [S11.3](S11-protecting-living-people.md#S11.3): eine Standardstufe aus
den Einstellungen für alle Ausgaben nach außen.

<!-- zdroj: app:61f9b492 src/settings.ts getOutputPrivacy · dirigent:spec/151 K1.3 -->

<a id="A7.3"></a>
## A7.3 Inhalt der Datei

Beim Export wird neben dem Schutz der **Inhalt** gewählt: was in die Datei gespeichert wird.

| Vorgabe | Fotos | Anhänge und Quellenausschnitte | Notizen | Quellen und Zitationen |
|---|---|---|---|---|
| **Vollständiges Archiv** | ja | ja | ja | ja |
| **Kleine Datei zum Senden** | nein | nein | ja | ja |
| **Nacktes Gerüst** | nein | nein | nein | nein |

- **Grenzen:** die Struktur des Stammbaums und die Namen bleiben immer. Die Werkstatt der Forschung (Warteschlange,
  Aufgaben, Entwürfe von Erzählungen) kommt nie in den Export. Die Auswahl des Schutzes kann Quellen und Anhänge auch
  beim Vollständigen Archiv weglassen ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Ab App 3.30.0:** die Wahl **Was exportieren** hat neben **Ganzer Stammbaum** und **Nur aktuelle Ansicht** auch
  **Personenliste**: Datensicherung (JSON) und GEDCOM nur mit den Personen der Liste ([A11.9](A11-lists-of-people.md#A11.9)).
- **Ab App 3.33.0:** **Was exportieren** hat auch **Stammbaum einer Person…** ([A7.9.6](#A7.9.6)). **Nur aktuelle
  Ansicht** und Stammbaum einer Person gehen in allen Exportformaten: **An Verwandte senden**, **App mit den Daten
  (HTML)**, **Datensicherung (JSON)**, **Poster**, **Familienbuch**, **Verknüpfte Seiten**, **GEDCOM** und
  **Personentabelle (CSV)**; vorher nur Datensicherung (JSON) und Poster. Die Ausgabe der Ansicht öffnet sich bei der
  fokussierten Person. Nur **Mit Datei verbinden…** bleibt beim ganzen Stammbaum.
- **Ab App 3.30.0:** zu **Fotos** gehören auch die Originale der Porträts und die Paarfotos. Ohne Fotos verschwinden
  auch sie, auch wenn die Anhänge exportiert werden; ohne Anhänge bleiben die Porträts ohne Verknüpfung mit dem
  Original ([A12.7](A12-portrait-and-couple-photo.md#A12.7)).
- **Ab App 3.33.0:** der Schutz lässt nur Quellen weg, die allein lebende Personen zitieren, und die Anhänge Lebender
  und ihrer Verbindungen; Quellen, Zitate und Anhänge Verstorbener bleiben in allen Formaten
  ([S11.2](S11-protecting-living-people.md#S11.2)). Der Block **Schutz lebender Personen** beginnt mit der
  Standardstufe aus den Einstellungen, die Datensicherung (JSON) mit Alle Angaben
  ([S11.3](S11-protecting-living-people.md#S11.3), [S11.5](S11-protecting-living-people.md#S11.5)).
- **Gilt seit:** App 2.4.0

<!-- zdroj: app:src/privacy.ts CONTENT_PRESETS, stripResearchWork · strings.ts privacy.contentLabel, privacy.presetComplete, privacy.presetSmall, privacy.presetSkeleton, privacy.dropsSourcesContent · 3.30.0: app:33fa6cd4 src/ui/import-export.ts scope 'list', strings.ts exportMenu.scopeLabel, scopeWhole, scopeView, scopeList · 3.33.0: app:index.html data-view-ok, data-person-ok (všechny volby kromě Propojit se souborem), src/ui/import-export.ts exportScoped (pohled: defaultPersonId = fokus), commit 6408f8f9, strings.ts exportMenu.scopePerson, familyPages.exportPages · 3.33.0: app:fe52bfb2 src/privacy.ts applyOutputPrivacy (keepDeceasedSources), src/ui/encryption-ui.ts exportPresetPrivacy -->

<a id="A7.4"></a>
## A7.4 Familienbuch

Das Familienbuch ist ein Buch zum Lesen von Anfang an: Stammbaum, Familien nach Generationen, Erzählungen und
Quellen.

- **Was ins Buch kommt:** **Ganzer Stammbaum** · **Stammlinien** (eine oder mehrere) · **Vorfahren einer Person** ·
  **Nachkommen einer Person** (Auswahl der Personen [A7.4.1](#A7.4.1)).
- **Teile des Buchs** in dieser Reihenfolge: **Inhalt**, **Stammbaum der Linie**, **Familien** (immer),
  **Erzählungen**, **Lebensgrafik und Zeitleiste**, **Die Zeit (Geschichte)**, **Quellen**, **Ausschnitte und
  Fotos**, **Weitere Familien**, **Personenregister**.
- Ein Teil ohne Inhalt wird ausgelassen, und der Dialog sagt warum: Erzählungen braucht eine Erzählung, die Grafik
  eine andere Detailstufe als die knappe, Die Zeit Geschichte, Quellen zitierte Quellen, Ausschnitte ein Foto oder
  einen Ausschnitt. Weitere Familien gibt es nur im Buch des ganzen Stammbaums.
- **Voreinstellung:** **Für die Familie** (alle Teile, normale Detailstufe, ohne Notizen und Angaben für Forschende)
  · **Für Forschende** (volle Detailstufe, Notizen, Angaben für Forschende: Stand der Belege und Widersprüche,
  [R3.8](R3-verification-and-citation.md#R3.8)) · **Eigene**. Standard ist Ganzer Stammbaum, Für die Familie, der
  Schutz aus den Einstellungen ([S11.3](S11-protecting-living-people.md#S11.3)) und die Sprache der App.
- Der **Titel** entsteht aus der Auswahl (Name des Stammbaums, Stammlinie X, Vorfahren: Name, Nachkommen: Name) und
  lässt sich überschreiben.
- Die **Sprache des Buchs** ändert Überschriften und Beschriftungen; Angaben aus dem Stammbaum werden nicht übersetzt.
- Die Auswahl wird für jeden Stammbaum gespeichert.
- **Bedienung:** Export **Familienbuch**; Fenster des Buchs: Druck auf A4 und **Als HTML speichern**.
- **Gilt seit:** App 3.19.0; Voreinstellung Eigene App 3.21.0
- **Ab App 3.30.0:** der Teil **Ausschnitte und Fotos** setzt in das Kapitel der Familie auch das Paarfoto, über die
  Ereignisse des Paares; ein Stammbaum, dessen einzige Bilder Paarfotos sind, bietet diesen Teil an
  ([A12.6](A12-portrait-and-couple-photo.md#A12.6)).
- **Ab App 3.33.0:** die Auswahl **Haus** (ein Buch über ein Haus), der Teil **Häuser** und das **Häuserverzeichnis**
  ([S10.10](S10-houses.md#S10.10)); im Teil **Häuser** die Erzählung über das Haus (auch ein Entwurf, ohne Etikett),
  die Bilder des Hauses und des Ortes und mit dem Schalter **Lage und Karte der Häuser** ein Kartenausschnitt
  ([S10.14.2](S10-houses.md#S10.14.2), [S10.7.1](S10-houses.md#S10.7.1), [S10.3.4](S10-houses.md#S10.3.4)). In
  **Teile des Buchs** hat der Teil **Häuser** den Schalter **Erzählungen über Häuser mit lebenden Personen**
  (standardmäßig an); aus, lässt er eine Erzählung weg, in der eine lebende Person vorkommt. Angeboten nur, wenn das
  Buch eine solche Erzählung hat.
- **Ab App 3.33.0:** der Schutz lebender Personen ist der Block **Schutz lebender Personen**
  ([S11.2](S11-protecting-living-people.md#S11.2)). Ein Stammbaum ohne gemerkte Wahl beginnt mit der Standardstufe aus
  den Einstellungen, sonst „zuletzt für diesen Stammbaum“; das Buch teilt die Wahl mit den verknüpften Seiten
  ([S11.3](S11-protecting-living-people.md#S11.3)). Die Lebenden werden im ganzen Stammbaum gezählt; der Umschlag
  eines geschützten Buchs sagt „Angaben lebender Personen sind gekürzt.“ Der Schalter **Lage und Karte der Häuser**
  ist aus den Einstellungen vorausgefüllt ([S10.3.4](S10-houses.md#S10.3.4)).

<!-- zdroj: app:src/book-options.ts (části, předvolby, výchozí :55) · strings.ts book.dlg.kind, book.dlg.parts, book.dlg.preset, book.dlg.lang, book.parts, book.unavailable · CHANGELOG.cs.md 3.19.0, 3.21.0 · 3.33.0 vyprávění o domě: app:28099151 src/book.ts houseStoryForOutput, src/book-houses.ts (bez štítku), src/book-options.ts housesStoryWithLiving, bookHouseStoriesLiving, src/ui/book-ui.ts book-house-stories, strings.ts book.dlg.houseStoriesLiving, houseStoriesLivingHint · ochrana: app:355a550d src/ui/book-ui.ts:1262 (strom.book.{treeId}, jinak Nastavení), strings.ts book.coverProtected · přepínač: app:51223455 src/ui/book-ui.ts:485, :1264 houseMaps, strings.ts outputHouseLocation.housesSwitch -->

<a id="A7.4.1"></a>
### A7.4.1 Auswahl der Personen für Buch und Seiten

| Auswahl | Personen | Reihenfolge |
|---|---|---|
| Ganzer Stammbaum | alle Personen | nach Geburt |
| Stammlinien | Mitglieder der Stammlinien mit Familien sowie Ehefrauen und Ehemänner der Mitglieder | ein Kapitel je Stammlinie |
| Vorfahren einer Person | Vorfahren bis zur gewählten Zahl der Generationen und die Partnerschaften, aus denen die Mitglieder stammen | Generation für Generation, Vater vor Mutter |
| Nachkommen einer Person | Nachkommen bis zur gewählten Zahl der Generationen über Söhne und Töchter, mit Partnern und allen Partnerschaften | nach Geburt |
| Ausgewählte Personen (nur Seiten) | nur die ausgewählten Personen; eine Familie nur, wenn beide Partner ausgewählt sind | – |

- **Grenzen:** die Linie der Vorfahren und Nachkommen tragen leibliche und Adoptiveltern. Stiefelternteil und
  Pflegeelternteil tragen die Linie nicht. Vater ist der männliche Elternteil, der leibliche vor dem Adoptivvater.
- **Gilt seit:** App 3.19.0; Ausgewählte Personen App 3.21.0
- **Ab App 3.33.0:** die Auswahl **Stammbaum einer Person** (Vorfahren und ihre Familien) in Buch und Seiten: die
  Personen des Geschenkausschnitts der gewählten Person mit der Wahl **Familien der Vorfahren bis**
  ([A7.9.1](#A7.9.1)); die Familienkapitel laufen nach Generationen von den ältesten Vorfahren. Der Titel des Buchs
  ist „Stammbaum von Name“. In der Familie eines Kapitels kann auch ein Kind außerhalb des Ausschnitts genannt sein.

<!-- zdroj: app:src/lineage.ts selection, :279 isDescentLink · strings.ts book.dlg.kind, book.dlg.kindHint · 3.33.0: app:src/book-model.ts kind 'gift' (giftCutIds, giftLevels: generace od nejstarších), src/book-options.ts titleGift, src/ui/book-ui.ts giftDepth, commity 6408f8f9, 040aaaaf · dirigent:prace/1126-app-093-darovat-rodokmen (B5: kniha jmenuje i dítě mimo výřez) -->

<a id="A7.5"></a>
## A7.5 Familienseiten und Seiten des Stammbaums

Die Seiten sind ein verknüpfter Satz von Seiten: Stammlinie, Familien und Personen mit Links untereinander und mit
Registern der Personen, Familien, Nachnamen und Orte.

- **Familienseiten:** eine oder mehrere Stammlinien ([A4](A4-surnames-and-families.md)).
- **Seiten des Stammbaums:** **Seiten für den ganzen Stammbaum** (alle Stammlinien und Weitere Familien),
  **Ausgewählte Personen**, Vorfahren einer Person mit gewählter Zahl der Generationen.
- Schutz lebender Personen und Quellen nach [S11.2](S11-protecting-living-people.md#S11.2); Standard aus den
  Einstellungen ([S11.3](S11-protecting-living-people.md#S11.3)).
- Eine geschützte lebende Person hat keine eigene Seite und keinen Link; im Register steht sie unter dem geschützten
  Namen.
- **Gilt seit:** Familienseiten App 3.20.0; Seiten des Stammbaums App 3.21.0
- **Ab App 3.33.0:** die Option **Häuser**: Häuser mit Geschichte, das Häuserverzeichnis und eine Seite für jedes Haus
  ([S10.10](S10-houses.md#S10.10)), beim Haus auch die Erzählung (auch ein Entwurf, ohne Etikett), die Bilder des
  Hauses und des Ortes und ein Kartenausschnitt mit der Lage ([S10.14.2](S10-houses.md#S10.14.2),
  [S10.7.1](S10-houses.md#S10.7.1), [S10.3.4](S10-houses.md#S10.3.4)). Bei der Option **Häuser** steht der Schalter
  **Erzählungen über Häuser mit lebenden Personen** (standardmäßig an); aus, lässt er eine Erzählung weg, in der eine
  lebende Person vorkommt. Angeboten nur, wenn die Hausseiten eine solche Erzählung haben. Ein Entwurf der Erzählung
  einer Person oder eines Paares steht in den Seiten ohne die Marke **Entwurf** ([A7.8](#A7.8)).
- **Ab App 3.33.0:** der Schutz lebender Personen wie im Buch ([A7.4](#A7.4)): der Block **Schutz lebender
  Personen**, die Wahl gemeinsam mit dem Buch, sonst der Standard aus den Einstellungen; mit Alle Angaben warnt der
  Dialog, dass die Seiten Angaben Lebender tragen werden. Das Fenster **Familienseiten** in der App hat die Wahl in der
  Leiste **Schutz: {Stufe} ▾**; Fenster und Druck folgen ihr, und sie wird nicht zurückgeschrieben
  ([S11.4](S11-protecting-living-people.md#S11.4)). Der Schalter **Lage und Karte der Häuser** ist aus den
  Einstellungen vorausgefüllt ([S10.3.4](S10-houses.md#S10.3.4)).

<!-- zdroj: app:src/family-pages.ts · strings.ts familyPages.menuItem, familyPages.treePages, familyPages.treePagesAction, familyPages.indexTitle · spec 026 · CHANGELOG.cs.md 3.20.0, 3.21.0 · 3.33.0 vyprávění: app:28099151 src/family-pages.ts houseStoriesLiving, src/family-pages-html.ts setStoryHouses, coupleChapterHtml bez draftTag, src/house-page.ts storyLiving, src/ui/book-ui.ts syncPages book-house-stories, src/book-memory.ts PagesChoices.houseStoriesLiving · chráněná osoba bez stránky: src/family-pages.ts isProtectedPerson · 3.33.0 ochrana: app:355a550d src/ui/book-ui.ts, src/ui/family-pages-ui.ts windowPagesPrivacyPreset, setWindowPagesMode, strings.ts familyPages.privacyWarn, privacy.compactPrefix · 0ad8f5e9 windowPrintFooterCss · přepínač: app:51223455 -->

<a id="A7.5.1"></a>
### A7.5.1 Geschichte auf der Zeitleiste der Stammlinie

Die Zeitleiste der Stammlinie (**Zeitleiste der Stammlinie →** auf der Seite der Stammlinie) zeigt die Geschichte in
den Orten der Linie mit dem Symbol ihrer Art.

- **Geschichte eines Landes oder einer Region** sind senkrechte Streifen über das Diagramm mit dem Symbol der Art
  oben.
- **Ortsgeschichte** (**Ortsgeschichte**, **Aus Forschungsquellen**) eines Ortes, der im Diagramm eine eigene Zeile
  hat, ist ein Symbol in der Zeile des Ortes in der Farbe der Herkunft. Ein Ort ohne Zeile hat einen senkrechten
  Streifen wie die Geschichte eines Landes.
- **Die Liste:** Eine Zeile der Geschichte hat das Symbol der Art in der Farbe der Herkunft. Nach dem Text steht der
  Ort; bei der Geschichte eines Landes oder einer Region deren Name, nur wenn die Geschichte der Linie aus mindestens
  zwei Ländern oder Regionen stammt.
- **Arten der Geschichte:** eine zweite Reihe von Chips **Arten von Ereignissen** unter der ersten: **Alle** und die
  Arten der Geschichte auf der Seite, jede mit Symbol. Die gewählten Arten lassen nur ihre Zeilen, Streifen und
  Symbole. Die Reihe gibt es nur bei mindestens zwei Arten und nur mit dem Skript der Seite; mit ausgeschaltetem Chip
  **Geschichte** verschwindet sie.
- Der Chip **Geschichte** in **Arten von Ereignissen** hat das Symbol der Art „Sonstiges“.
- **Bedienung:** Familienseiten: **Zeitleiste der Stammlinie →**, die beiden Reihen von Chips **Arten von
  Ereignissen**
- **Gilt seit:** App 3.31.0

<!-- zdroj: app:6caa471e src/family-pages-html.ts tlSymHtml, tlScopeClass, onRow (scope ≠ region a obec s řádkem → symbol na řádku, jinak pruh se symbolem sp-tl-bandsym), histChips (rodTimelineHistKinds > 1, js-only, Vše + druhy), řádek seznamu (symbol, place ?? region), čip hist se symbolem other, skript data-hk-off · src/rod-timeline.ts RodTimelineHistory scope, region (jen při ≥ 2 regionech), rodTimelineHistKinds · src/family-pages-css.ts (skrytí s vypnutými Dějinami) · strings.ts familyPages.tlLink, tlKindsLabel, tlKinds.hist, tlHistNote, tlHistKindsLabel, history.filterAll · dirigent:spec/121 „Časová osa rodu stejně jako hlavní osa“, Rozhodnutí 20. 11. (místní na řádku obce) -->

<a id="A7.6"></a>
## A7.6 Personenseite

Die **Personenseite** zeigt das ganze Leben einer Person: Daten in Worten, die Familie als kleinen Stammbaum,
Erzählung, Lebensorte auf der Karte, den Lebenslauf mit Geschichte, Ausschnitte aus Kirchenbüchern und Quellen und
den Abschnitt **Für Forschende**.

- **Als HTML speichern** erzeugt eine einzige eigenständige Datei, die sich offline in jedem Browser öffnet. Die
  Gruppen des Inhalts und der Schutz lebender Personen lassen sich wählen
  ([S11.3](S11-protecting-living-people.md#S11.3)); die Auswahl wird gespeichert.
- **Ab App 3.28.0:** im Fenster der App führt **◎ Weg der Vorfahren auf der Karte ›** zum Weg der Vorfahren der
  Person in der Migration im Zeitverlauf ([A6.5.4](A6-views.md#A6.5.4)). Die gespeicherte Seite hat ihn nicht.
  Er steht im Abschnitt **Lebensorte**; eine Person mit höchstens einem eigenen Ort, die Vorfahren auf der Karte hat,
  hat ihn in einer eigenen Zeile dort, wo der Abschnitt wäre.
- **Ab App 3.30.0:** die Galerie **Bilder und Dokumente** beginnt mit dem Foto jeder Partnerschaft der Person
  („{A} und {B} · Paarfoto“). Die Vergrößerung eines Porträts mit Original hat den Umschalter **Porträt** | **Ganzes
  Foto**, die gespeicherte Seite den Link **Ganzes Foto**, wenn die Datei dieses Foto enthält. ⋯ **Weitere Aktionen**
  bietet **Porträtausschnitt bearbeiten** ([A12.3](A12-portrait-and-couple-photo.md#A12.3),
  [A12.6](A12-portrait-and-couple-photo.md#A12.6)).
- **Ab App 3.33.0:** eine noch nicht freigegebene Erzählung der Forschung trägt die Marke **Entwurf** nur in der
  Personenseite im Fenster der App. Die gespeicherte Seite gibt sie genauso wie eine freigegebene Erzählung, ohne
  Marke; ebenso die Erzählung eines Paares und ihren Link ([A7.8](#A7.8)).
- **Ab App 3.33.0:** das Fenster der Personenseite hat in der Leiste vor **Drucken** die Wahl **Schutz: {Stufe} ▾**
  (auf dem Telefon der erste Eintrag von **⋯**), nur wenn auf der Seite Lebende sind. Sie beginnt mit der Wahl aus
  dem Speichern der Personenseite, sonst mit dem Standard aus den Einstellungen; Fenster und Druck folgen ihr. Der
  Druck einer geschützten Seite hat in der Fußzeile „geschützt: {Stufe}“. **Als HTML speichern** hat den Block
  **Schutz lebender Personen** nach dem Dateinamen und die Zeile „Betrifft nur lebende Personen: …“; ohne Lebende
  beginnt es mit Alle Angaben ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Ab App 3.33.0:** im Ansichtsmodus öffnet sich die Seite mit der Schaltfläche **Personenseite** im Lesedetail der
  Person und ist ohne Bearbeiten, Aktionen der Forschung und Prüfung der Person; Speichern und Drucken bleiben
  ([A9.9.1](A9-using-the-app.md#A9.9.1)).
- **Ab App 3.35.0:** eine Person mit Kindern hat auf der Personenseite einen beidseitigen Fächer mit höchstens 3
  Generationen Nachkommen, den Abschnitt **Vorfahren und Nachkommen** („5 Generationen Vorfahren · 3 Generationen
  Nachkommen · 63 Personen“). Die Standardfarben sind nach Linien, wenn der Fächer mindestens zwei Linien zeigt, sonst
  nach Geschlecht; die Legende der Linien steht darunter. Die Schalter **Form des Fächers** (**Vorfahren** ·
  **Beidseitig**) und der Farben (**Stammlinien**, nur bei mindestens zwei Stammlinien · **Geschlecht** · **Linien**)
  merkt sich das Gerät; die gespeicherte Seite und der Druck zeichnen den gewählten Fächer ohne Schalter. Dieselben
  Standardfarben haben die gespeicherte Seite und der Fächer im Geschenk. Ein Tippen auf eine Person im Fächer zeigt
  ein Menü mit ihrer Seite ([A6.4](A6-views.md#A6.4)).
- **Bedienung:** Angebot der Personenkarte, **Personenseite**; auch aus dem Fächer; ab App 3.35.0 auch aus dem
  Personeneditor, erster Eintrag des Angebots ⋯ bei der Zeile **Stammlinie** ([A4.2](A4-surnames-and-families.md#A4.2)).
- **Gilt seit:** App 3.18.0

<!-- zdroj: app:5cdc90b1, d57576c1 src/person-page.ts (vějíř: linie při ≥ 2 liniích, jinak pohlaví; oboustranný s ≤ 3 generacemi potomků u osoby s dětmi; přepínač tvaru a barev pamatovaný zařízením, uložená stránka bez přepínače) · strings.ts personPage.ancestors.titleTwo, metaTwo, shapeLabel, tapHintTwo · CHANGELOG.cs.md 3.35.0 „Vějíř“ · dirigent:spec/158 -->
<!-- zdroj: app:src/person-page.ts · strings.ts personPage.save, fan.personPage · CHANGELOG.cs.md 3.18.0 · 3.28.0: app:src/person-page-map.ts pp-map-path (jen mode app), src/ui/person-page-ui.ts personPageMapPath, commit 34e82d43 · mapPathRowHtml (bez oddílu Místa života), commit caea192a · 3.33.0: app:28099151 src/person-page.ts storyDraftTagged (c.app a links app), draftTag, coupleChapterHtml draftTag, coupleChapterLinkTip · app:43794e42 src/__tests__/couple-story-chapter.test.ts · app:d3e9cdfd e2e/person-page.spec.ts · ochrana: app:355a550d src/ui/person-page-ui.ts:718 (getPersonPageExport, jinak Nastavení), pv-compact, src/person-page.ts personPageExportPrivacy, strings.ts privacy.windowLine, personPage.privacyWho · 0ad8f5e9 windowPrintFooterCss · režim prohlížení: app:73ab67d1 src/person-page.ts ctx.browse, src/ui/person-read-ui.ts (Stránka osoby) -->

<a id="A7.7"></a>
## A7.7 Gespeichertes HTML (eigenständige Datei)

**App mit den Daten (HTML)** speichert App und Stammbaum in eine einzige Datei, die sich in jedem Browser ohne
Installation öffnet. **Als App exportieren** in **Alle Stammbäume exportieren** legt alle Stammbäume in eine Datei.

- Eine solche Datei hat einen eigenen Speicher im Browser. Mit der App auf stromapp.info wird sie **nicht
  synchronisiert**; Änderungen bewahrt **Datei speichern** (lädt eine Kopie herunter), und in die Web-App kommen sie
  per Import (**Aus HTML-Datei**).
- **Grenzen:** die Datei schützt in der Grundeinstellung lebende Personen (Initialen,
  [S11.3](S11-protecting-living-people.md#S11.3)).
- **Gilt seit:** App 1.0.0
- **Ab App 3.33.0:** die Standardstufe kommt aus den Einstellungen, auch bei **Als App exportieren** für alle
  Stammbäume (vorher Alle Angaben). Eine geschützte Datei trägt die Markierung
  ([S11.6](S11-protecting-living-people.md#S11.6)). Ein Stammbaum mit einem Haus mit Lage hat den Schalter **Lage und
  Karte der Häuser**, aus den Einstellungen vorausgefüllt ([S10.3.4](S10-houses.md#S10.3.4)).
- **Ab App 3.33.0:** der Schalter **Im Ansichtsmodus öffnen** („Die Datei öffnet sich ohne Bearbeiten und Prüfungen;
  Bearbeiten lässt sich mit „Bearbeiten“ einschalten.“), beim Stammbaum, bei der Ansicht, der Person und allen
  Stammbäumen. Standard ist aus, und er wird nicht gespeichert. An: die Datei öffnet sich im Ansichtsmodus
  ([A9.9.3](A9-using-the-app.md#A9.9.3)); aus: wie bisher, nur zum Lesen mit der Leiste **Datei vorerst nur zum
  Lesen**.

<!-- zdroj: app:strings.ts importExport.app, importExport.appDesc, importExport.exportAllApp, importExport.fromHtml, embeddedMode.* · src/ui/import-export.ts · 3.33.0: app:11d35186 src/ui/encryption-ui.ts exportPresetPrivacy (html: Nastavení), src/export.ts exportAllAsApp · 47500acc privacy · 51223455 src/ui/encryption-ui.ts setupExportHouseLocation, index.html export-house-location · 539a937f src/ui/encryption-ui.ts setupExportViewMode, readExportViewMode, src/export.ts exportApp, exportFocusAsApp, exportAllAsApp viewMode, strings.ts viewMode.exportSwitch, exportHint, banner -->

<a id="A7.8"></a>
## A7.8 Erzählungen

Eine Erzählung ist ein zusammenhängender Text über eine Person oder eine Ehe, über den Fakten des Stammbaums
geschrieben. Sie ist keine Quelle: Die Fakten belegen Quellen, die Erzählung gibt sie nur wieder
([A3.6](A3-evidence-in-the-app.md#A3.6)).

- **Wo sie zu sehen ist:** das Fenster **Erzählung** (aus dem Menü der Personenkarte), die Personenseite
  ([A7.6](#A7.6)) und im Familienbuch der Teil **Erzählungen** nach **Familien** ([A7.4](#A7.4)). Die Erzählung eines
  Paares, eine je Ehe, steht unter der Erzählung der Person; im Buch hat sie ein eigenes Unterkapitel.
- **Textformat:** Eine Leerzeile trennt Absätze; eine Zeile `## …` ist ein Untertitel; Zeilen `- …` sind
  Aufzählungspunkte; `**fett**` und `*kursiv*`. Andere Zeichen bleiben einfacher Text. Weder `* 1831` (Geburt) noch
  `1. ledna` am Zeilenanfang beginnt einen Aufzählungspunkt. Ein einleitendes `# …`, das nur den Untertitel des
  Kapitels wiederholt, entfällt. Ein bloßer Quellcode im Text wird als Titel der Quelle gelesen.
- **Grenzen:**
  - die eigene Erzählung der Person lässt sich beim Bearbeiten einer Person schreiben und ändern, Abschnitt
    **Erzählung**: **Untertitel des Kapitels** und **Der Text**. Der Abschnitt ist zu sehen, wenn **Einstellungen →
    Personenkarte → Erweiterte Felder** eingeschaltet ist oder schon ein Text existiert. Die Erzählung eines Paares
    und **Stützt sich auf** (Fakten und Vorbehalt des Autors) kommen mit der Datei und sind nur lesbar;
  - ein noch nicht freigegebener Entwurf der Forschung trägt die Marke **Entwurf** und den Link **In der Forschung
    freigeben**. Eine neue Fassung der Forschung wartet neben der freigegebenen („Neue Fassung wartet“,
    **Vergleichen**); Bearbeiten in der App verwirft sie nicht, entschieden wird in der Forschung
    ([R3.9.1](R3-verification-and-citation.md#R3.9.1));
  - im Buch und im Druck stehen unter dem Text keine Quellen; die Quellen der Erzählung sind im Quellenverzeichnis
    des Buchs nummeriert;
  - in einer GEDCOM-Datei steht die Erzählung im eigenen Tag `_STORY`, nicht in einer Notiz.
- **Bedienung:** Menü der Personenkarte → **Erzählung**; Person bearbeiten → Abschnitt **Erzählung**.
- **Gilt seit:** App 2.8.0; Erzählungen von Paaren und die Personenseite 3.18.0; im Familienbuch 3.19.0
- **Ab App 3.33.0:** die Marke **Entwurf** gibt es nur in der App. Die gespeicherte Personenseite ([A7.6](#A7.6)) und
  die Familienseiten ([A7.5](#A7.5)) geben einen Entwurf genauso wie eine freigegebene Erzählung, ohne Marke. Das Buch
  kennzeichnet einen Entwurf nicht; **In der Forschung freigeben** steht nur im Fenster des Buchs, nicht in der
  gespeicherten Datei. Zur Erzählung über ein Haus siehe [S10.14.2](S10-houses.md#S10.14.2).

<!-- zdroj: app:src/story-text.ts:1 storyProseHtml (odstavce, ##, -, **, *) · src/ui/person-modal.ts:662 fillStoryFields · index.html pm-story-section · src/book-blocks.ts:594 storyBlock · src/book.ts proseHtml · src/person-page.ts · src/ged-exporter.ts:449 pushStory _STORY · strings.ts story.* · commit 52000825 (aplikace 2.8.0) · CHANGELOG.cs.md 3.18.0, 3.22.0 · 3.33.0: app:28099151 src/person-page.ts storyDraftTagged, draftTag, coupleChapterHtml draftTag · src/book-blocks.ts storyBlock (bez štítku, approve z extras), src/book.ts extras („on the screen only, never in a saved file“) -->

<a id="A7.9"></a>
## A7.9 Stammbaum verschenken

**Stammbaum verschenken…** bereitet für eine Person (die beschenkte Person) oder ein Paar eine ZIP-Datei mit ihrem
Teil des Stammbaums vor: die Vorfahren, die Familien um sie und den eigenen Haushalt, nicht den ganzen Stammbaum des
Eigentümers. Der Assistent hat sechs Schritte: **Für wen**, **Wer dazugehört** ([A7.9.1](#A7.9.1)), **Lebende
Personen** ([A7.9.2](#A7.9.2)), **Inhalt des Pakets** ([A7.9.3](#A7.9.3)), **Begleitbrief** ([A7.9.4](#A7.9.4)) und
**Vorschau und erstellen**.

- Die Startperson des Ausschnitts ist die beschenkte Person; die App im Paket öffnet sich bei ihr, im Ansichtsmodus
  ([A9.9.3](A9-using-the-app.md#A9.9.3)). Die Daten des Stammbaums ändern sich nicht; der Ausschnitt ist nur der
  Umfang der Ausgabe, kein neuer Stammbaum.
- **Für wen:** **Eine Person**, **Ein Paar** (ein Paket für zwei; die zweite Person wird als Partner aus dem
  Stammbaum vorgeschlagen) oder **Personenliste oder Auswahl** ([A7.9.5](#A7.9.5)). Die Aktion wird nur bei einer
  Person angeboten, die im Stammbaum mindestens Eltern, einen Partner oder ein Kind hat.
- **Direkt zur Vorschau ›** springt zu Schritt 6 mit den Standardeinstellungen oder den Einstellungen vom letzten
  Mal; jeder Schritt lässt sich auch danach ändern.
- Das Paket entsteht ganz im Browser; nichts wird gesendet. Am Computer wird die ZIP-Datei nach dem Erstellen sofort
  heruntergeladen; auf dem Telefon nicht von selbst, dort gibt es **Teilen…** und **In „Dateien“ sichern**. Lässt der
  Browser das Herunterladen nicht zu, geht **Erneut herunterladen** ohne neues Erstellen, solange das Fenster offen
  ist.
- Vor dem Erstellen wird geprüft, ob der Speicher des Browsers reicht ([A9.7.1](A9-using-the-app.md#A9.7.1)). Geht
  der Speicher aus, entsteht nichts und der Assistent bietet **Ohne Fotos versuchen** oder **Ohne App** an.
- Die Einstellungen (Ausschnitt, lebende Personen, Inhalt, Brief) werden bei der Person oder dem Paar auf diesem
  Gerät gespeichert, nicht in den Daten des Stammbaums und nicht im Export. Das nächste Paket für sie beginnt damit
  (**Einstellungen vom letzten Mal**; **Mit Standard neu beginnen**) und sagt, wie viele Personen seitdem zum
  Ausschnitt dazugekommen oder weggefallen sind. Das Menü der Person zeigt bei der Aktion das Datum des letzten
  Pakets.
- **Bedienung:** das Menü der Personenkarte (rechte Maustaste, auf dem Telefon langes Drücken) und ⋯ auf der
  Personenseite: **Stammbaum verschenken…**; **Aktionen › Für die Familie › Stammbaum verschenken…**; im Fenster
  **In Familien aufteilen** bei **Sicht einer Person** „Nur für eine Person, ohne den Baum zu teilen: **Stammbaum
  verschenken…**“ ([A14.4](A14-trees-and-structure.md#A14.4)); das Menü einer Personenliste und einer Auswahl:
  **Jeder Person einen Stammbaum schenken…**; Export, Umfang **Stammbaum einer Person…**, Link **Ganzes
  Geschenkpaket…** ([A7.9.6](#A7.9.6)). Im gespeicherten HTML und im Geschenk wird die Aktion nicht angeboten. Im
  Ansichtsmodus der eigenen App bleibt sie in **Aktionen › Für die Familie**, in ⋯ auf der Personenseite und auf dem
  Telefon in **Mehr**, nicht im Lesedetail der Person ([A9.9.1](A9-using-the-app.md#A9.9.1)).
- Ein Stammbaum mit einem Haus mit Lage hat im Schritt **Inhalt des Pakets** den Schalter **Lage und Karte der
  Häuser**, aus den Einstellungen vorausgefüllt ([S10.3.4](S10-houses.md#S10.3.4)).
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:src/ui/gift-tree-ui.ts (canGiftTree, giftMenuMeta, giftDownload jen na počítači, Sdílet/Uložit do Souborů na telefonu, confirmMemoryForOutput, GiftOutOfMemory → Zkusit bez fotek / Bez aplikace) · src/gift-guide.ts giftHasFamily, giftGuideStart, giftSuggestedPartner · src/gift-memory.ts (localStorage strom.gift.{treeId}, nikdy v datech) · src/gift-tree.ts giftCutData (defaultPersonId = obdarovaný) · src/ui/context-menu.ts gift-tree, src/ui/person-page-ui.ts, index.html Pro rodinu, src/ui/split-families-ui.ts splitfam-gift, src/ui/selection-picker-ui.ts, src/ui/person-list-hooks.ts · strings.ts giftTree.menu, title, stepNames, fast, menuList, splitLead, guide.mode, guide.lastH, restart, guide.cutChanged, make.share, make.saveFiles, make.downloadAgain, make.withoutApp, make.tryWithoutPhotos, review.local · dirigent:spec/093 K1.1, K2.4, K5.1, K5.4, K5.5 · dirigent:prace/1126-app-093-darovat-rodokmen (rozhodnutí B3) · přepínač: app:51223455, 6ec8204e src/ui/gift-tree-ui.ts:752, :1362 (outputHouseLocation.housesSwitch, dataSwitchHint) · režim prohlížení: app:539a937f src/export.ts buildFocusAppBlob viewMode: true, index.html body.view-mode #actions-gift-row, src/ui/person-page-ui.ts isBrowseOwn, bottom-sheet.ts sheet-gift !viewMode, context-menu.ts větev isBrowse bez gift -->

<a id="A7.9.1"></a>
### A7.9.1 Wer dazugehört (der Ausschnitt)

Der Ausschnitt ist ein Teil des Stammbaums aus der Sicht der beschenkten Person.

| Immer im Ausschnitt | Nicht im Ausschnitt |
|---|---|
| die beschenkte Person, ihre Partner und alle ihre Nachkommen mit Partnern | die Vorfahren der Partner (der Partner der beschenkten Person und der Partner der Vorfahren) |
| ihre Geschwister mit allen Nachkommen und deren Partnern | Personen, die mit der beschenkten Person nur über Partner verbunden sind |
| alle vorhandenen direkten Vorfahren und ihre Partner | Personen ohne Verbindung zur beschenkten Person (getrennte Teile des Stammbaums) |
| die Geschwister jedes Vorfahren mit Partnern (ohne Familie, wenn die Tiefe sie nicht nimmt) | Platzhalterpersonen |
| die Stiefkinder der beschenkten Person (Kinder ihrer Partner) mit ihren Familien | |

- **Familien der Vorfahren bis** (Tiefe): **Niemand** · **Cousins** (Geschwister der Eltern mit ihren Familien) ·
  **Cousins 2. Grades** (auch Geschwister der Großeltern mit ihren Familien) · **Alle** (alle Blutsverwandten der
  Vorfahren). Standard ist Cousins 2. Grades. Die Familie eines Geschwisters eines Vorfahren sind alle seine
  Nachkommen und die Partner aller von ihnen.
- **Familien der Geschwister der Vorfahren:** die Familie jedes Geschwisters eines Vorfahren lässt sich einzeln
  anhaken oder abhaken, auch über die Tiefe hinaus; ein abgehaktes Geschwister bleibt allein mit Partnern im
  Ausschnitt. Dasselbe in der Vorschau aus dem Menü der Karte (**Familie entfernen…**, **Familie hinzufügen…**). Bei
  einem Halbgeschwister eines Vorfahren nennt die Zeile seinen anderen Elternteil.
- Die Linie der Vorfahren und Nachkommen läuft über leibliche und Adoptiveltern, nicht über Stief- und Pflegeeltern
  ([A7.4.1](#A7.4.1)).
- Ein Paar: der Ausschnitt ist die Vereinigung der Ausschnitte beider.
- **Grenzen:** eine Person ohne Vorfahren im Stammbaum hat einen Ausschnitt nur aus sich, Partnern und Nachkommen;
  der Assistent sagt es und die Tiefe wird nicht verwendet. Einen Ausschnitt ab 600 Personen meldet der Assistent
  mit einer Schätzung der Paketgröße.
- **Bedienung:** der Schritt **Wer dazugehört**: die Vorschau mit der Zahl der Personen und Generationen,
  **Familien der Vorfahren bis**, **Familien der Geschwister der Vorfahren**.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:src/gift-tree.ts recipientCut (familySet up all, down all, width cousins, cousins = hloubka, spouses 'spouses', siblingFamilies = výjimky), stepchildrenOf (D5), giftCutIds (pár = sjednocení), giftBranchCandidates (half, otherParentId), GIFT_DEFAULT_DEPTH = 2 · src/lineage.ts familySet (sourozenci linie vždy, potomci předků do degree + 1, partneři krve), addDescendants, descentParents · src/__tests__/gift-tree.test.ts (hloubky, předci partnerů, ostrov) · strings.ts giftTree.cut.depthH, depth, depthDesc, branchesH, branchesNote, menuRemove, menuAdd, noAncestors, outLine, otherParent, largeLead · src/ui/gift-tree-ui.ts (≥ 600 osob) · dirigent:spec/093 K1.2, K1.3, K1.4 -->

<a id="A7.9.2"></a>
### A7.9.2 Lebende Personen im Geschenk

Der Schutz lebender Personen ([S11.1](S11-protecting-living-people.md#S11.1),
[S11.2](S11-protecting-living-people.md#S11.2)) wird einmal über den Ausschnitt angewandt, und alle Teile des Pakets
(App, Seiten, Buch, Fächer, GEDCOM und Begleitbrief) bekommen dieselben geschützten Daten. Was in einem Teil verborgen
ist, steht in keinem anderen.

- **Der Haushalt der beschenkten Person ist immer vollständig:** die beschenkte Person, ihre Partner außer
  geschiedenen und getrennten, und ihre Kinder. Bei einem Paar beide und die Kinder jedes von ihnen. Stiefkinder
  gehen nur als Ausnahme vollständig hinein.
- **Ausnahmen:** eine in der Liste **Lebende im Stammbaum** angehakte Person ist vollständig (angehakt =
  vollständig).
- **Übrige Lebende:** die Schutzstufen mit denselben Namen und in derselben Reihenfolge wie überall
  ([S11.2](S11-protecting-living-people.md#S11.2)). Sie beginnen mit dem Standard aus **Einstellungen › Daten und
  Datenschutz › Schutz lebender Personen in Ausgaben** ([S11.3](S11-protecting-living-people.md#S11.3)) mit „Standard
  aus den Einstellungen“ und einem Link in die Einstellungen. Eine gemerkte Wahl für diese Beschenkten hat „zuletzt
  für diesen Stammbaum“; beim ersten Mal steht das nicht da.
- **Bei vollständig gezeigten Lebenden** lässt sich jede Art abschalten:

| Art | Standard | Was das Abschalten entfernt |
|---|---|---|
| **Geburtsdaten** | ja | das Datum von Geburt und Taufe; das Jahr bleibt |
| **Adressen und Wohnorte** | ja | die Adressen von Geburt, Tod und Ereignissen, die Adresse des Paares, Wohnsitz- und Volkszählungsereignisse |
| **Kontakte (E-Mail, Telefon)** | nein | die E-Mails der Person ([S6.9](S6-tree-from-another-program.md#S6.9)), Notizzeilen mit einer E-Mail, eigene Zeilen eines anderen Programms (darin Telefonnummern) |
| **Fotos** | ja | Porträt und Anhänge der Person |
| **Notizen und Geschichten** | nein | Notizen, Erzählungen, die offene Frage |
| **Konfession** | ja | die Angabe der Konfession ([R3.11](R3-verification-and-citation.md#R3.11)) und Riten: Taufe, Firmung, Erstkommunion, Bar und Bat Mizwa, Weihe |
| **Quellen mit persönlichen Angaben** | ja | die Zitate der Person und ihrer Ereignisse |

- **Bei Verstorbenen:** **Todesursachen**, **Notizen und Geschichten**, **Quellen und ihre Scans**; standardmäßig
  alles behalten. Die Quellen der Verstorbenen bleiben auch beim Schutz lebender Personen.
- Standardmäßig trägt der Haushalt der beschenkten Person also Adressen, aber keine E-Mails, Telefonnummern und
  Notizen; die übrigen Lebenden nach den Einstellungen (ohne Änderung in den Einstellungen Initialen und Geburtsjahr). Kürzt der Schutz bei Lebenden etwas, sagt es der
  Begleitbrief in der Fußzeile.
- Ohne Fotos (Schritt 4) verschwinden Fotos, Anhänge und Quellenausschnitte bei allen Personen. Die
  Forschungswerkstatt kommt nie ins Geschenk ([A7.3](#A7.3)).
- **Bedienung:** der Schritt **Lebende Personen**: **Lebende im Stammbaum**, **Übrige Lebende**, **Bei vollständig
  gezeigten Lebenden**, **Bei Verstorbenen**.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:src/gift-tree.ts defaultGiftPrivacy (others initials; sensitive contacts:false, notes:false, ostatní true; dead vše true), giftHouseholdIds (bez rozvedených a odloučených; pár jen oba; děti každého), giftProtectedData (jednou před výstupy, keepDeceasedSources, stripResearchWork, stripMedia bez fotek), giftShortensLiving · src/privacy.ts LivingSensitive (komentář druhů), maskSensitive, maskSensitiveCouple, maskEvent, keepsEvent RELIGION_EVENTS, RESIDENCE_EVENTS, BIRTH_DATE_EVENTS, maskDeceased · strings.ts giftTree.guide.livingH, checkedFull, othersH, sensitiveH, sensitive, deadH, dead, giftTree.cover.shortened · test/vysledek-1126-app-093.md (Soukromí K6.2, K6.4) · dirigent:spec/093 K6.1–K6.4 · 3.33.0 názvy a pořadí: app:bda4fd2c src/ui/gift-tree-ui.ts (PRIVACY_ORDER, privacyModeLabel, originTree) · dirigent:spec/151 Okrajové případy (dárek jen názvy a pořadí) · app:fbbe874d src/ui/gift-tree-ui.ts othersDefault SettingsManager.getOutputPrivacy(), privacyOriginHtml (memory → tree, Nastavení → settings) -->

<a id="A7.9.3"></a>
### A7.9.3 Inhalt des Pakets

Die ZIP-Datei `Stammbaum – <Name> – <Jahr>.zip` enthält den Ordner `Stammbaum – <Name>`:

| Datei | Was es ist |
|---|---|
| `Hier beginnen.html` | der Begleitbrief mit Wegweiser ([A7.9.4](#A7.9.4)); immer dabei |
| `Stammbaum (App).html` | die Strom-App mit dem Ausschnitt in einer Datei ([A7.7](#A7.7)); öffnet sich offline bei der beschenkten Person im Ansichtsmodus mit Begrüßung und Nachricht. **Bearbeiten** schaltet das Bearbeiten ein; Änderungen bleiben nur in diesem Browser ([A9.9.3](A9-using-the-app.md#A9.9.3)) |
| `Familienseiten/` | die Seiten des Ausschnitts ([A7.5](#A7.5)) |
| `Familienbuch.html` | das Buch des Ausschnitts zum Drucken ([A7.4](#A7.4)); PDF über den Druck im Browser |
| `Ahnenfächer.svg`, `.png` | die direkten Vorfahren der beschenkten Person in einem Bild, 3 bis 10 Generationen; bei einem Paar ein Fächer für jeden. Jeder Vorfahre hat einen Namen, in den äußeren Ringen in kleiner Schrift zum Lesen beim Vergrößern ([A6.4.3](A6-views.md#A6.4.3)) |
| `Für andere Programme/Stammbaum.ged` | der Ausschnitt im GEDCOM-Format |

- Jeder Teil außer dem Begleitbrief lässt sich abschalten; standardmäßig sind alle an, mit Fotos. Der Assistent
  zeigt eine Schätzung der komprimierten Größe, auch ohne Fotos und ohne App.
- Das Buch hat die Bucheinstellungen ([A7.4](#A7.4), **Bucheinstellungen…**), der Fächer sein Aussehen (**Aussehen des
  Fächers…**).
- Die Dateinamen sind in der Sprache des Begleitbriefs; der Name der ZIP-Datei lässt sich in Schritt 6 ändern.
- **Grenzen:** auf dem Mac entpackt der Finder die ZIP-Datei richtig; das Werkzeug `unzip` im Terminal kann Namen
  mit diakritischen Zeichen nicht.
- **Bedienung:** der Schritt **Inhalt des Pakets**: **Teile des Pakets**, **Fotos** (**Mit Fotos** / **Ohne
  Fotos**), **Inhalt der ZIP-Datei**.
- **Gilt seit:** App 3.33.0
- **Ab App 3.35.0 (Häuser, [S10](S10-houses.md)):**
  - ein Stammbaum mit einem Haus mit Nummer hat mit den Seiten oder dem Buch den Schalter **Erzählungen über Häuser
    mit lebenden Personen** (standardmäßig aus, wird gemerkt): „Ein: Jede Erzählung über ein Haus kommt hinein. Aus:
    Eine Erzählung, in der eine lebende Person vorkommt, wird weggelassen.“
    ([S10.14.2](S10-houses.md#S10.14.2));
  - die Seiten haben daneben **Seiteneinstellungen…**, wie das Buch **Bucheinstellungen…**;
  - der Teil **Häuser** und das **Häuserverzeichnis** im Buch: die gemerkte Wahl des Buchs, sonst wie im Dialog des
    Buchs (an, wenn die Forschung die Geschichte eines Hauses des Pakets abgeschlossen hat);
  - **Ohne Fotos** lässt auch die Bilder von Häusern und Orten und die Kartenausschnitte weg; die Lage des Hauses
    bleibt nur als Koordinaten, ohne leeren Platz.

<!-- zdroj: app:src/gift-package.ts giftFileNames (složka, Začít zde, aplikace, stránky, kniha, vějíř na osobu u páru, Pro jiné programy/Rodokmen.ged), buildGiftPackage, estimateGiftSize · src/gift-tree.ts defaultGiftParts · src/filenames.ts unicodeFileName · strings.ts giftTree.files, giftTree.pkg.part, partsH, photosH, bookSettings, fanLook, zipH, zipNote, review.fileName · test/vysledek-1126-app-093.md (ZIP rozbalený ditto, macOS unzip) · dirigent:spec/093 K5.2, K5.3 · režim prohlížení: app:539a937f src/export.ts buildFocusAppBlob viewMode: true, src/ui/gift-tree-ui.ts review.appBrowse, dirigent:spec/153 K2.1 · 3.35.0: app:d51df223 src/ui/gift-tree-ui.ts gift-house-stories (treeHasHouses, pages nebo book; book.dlg.houseStoriesLiving, houseStoriesLivingHint), pagesSettings → showBookDialog(pages), src/gift-package.ts (settings.photos: bez webových obrázků domů a obcí a bez houseShots; bookHouseDefaults finishedHouses), src/gift-memory.ts houseStoriesLiving · strings.ts gift.pagesSettings · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T8 -->

<a id="A7.9.4"></a>
### A7.9.4 Begleitbrief (Hier beginnen)

`Hier beginnen.html` ist die erste Seite des Pakets: die Nachricht, Zahlen aus dem Stammbaum und der Wegweiser.

- **Nachricht:** eine Vorlage nach Sprache und Motiv, frei änderbar (**Vorlage erneut einfügen**). Der Platzhalter
  der Anrede in der Nachricht (cs `[oslovení]`, en `[name]`, de `[Name]`, pl `[imię]`) wird durch die **Anrede**
  ersetzt; Standard ist der Vorname, bei einem Paar beide. Dazu **Unterschrift** (erscheint im Brief und beim Öffnen
  der App) und **Datum** (standardmäßig heute).
- **Sprache des Briefs:** Tschechisch, Englisch, Deutsch, Polnisch; standardmäßig die Sprache der App. **Motiv:**
  **Ohne Motiv** (Standard) oder **Weihnachten**.
- **Der Stammbaum in Zahlen** sind Zahlen aus dem Ausschnitt, nicht aus dem ganzen Stammbaum: Zahl der Personen und
  Generationen, ältester Vorfahr, Stammlinien, Orte und Weg der Familie, ältester Eintrag, Personen nach
  Generationen.
- **Inhalt des Pakets:** Wegweiser zu den Teilen mit Links; wer sie öffnet, ohne die ZIP-Datei zu entpacken,
  bekommt eine Anleitung zum Entpacken.
- Der Brief lässt sich auf A4 drucken.
- **Bedienung:** der Schritt **Begleitbrief** mit Vorschau der Startseite; in Schritt 6 **Im Fenster öffnen**.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:src/gift-cover.ts buildGiftCover, giftFacts, giftLetterTemplate, giftDefaultSalutation, giftMessage (všechny čtyři tokeny) · strings.ts giftTree.salutationToken, template.none, template.xmas, cover.*, letter.langH, langName, motif, salutationH, messageH, reinsert, dateH, numbersH, guide.signature · dirigent:prace/1126-app-093-darovat-rodokmen (rozhodnutí A3, B3b tisk A4) · dirigent:spec/093 K7.1–K7.4 -->

<a id="A7.9.5"></a>
### A7.9.5 In Serie für eine Personenliste oder Auswahl

Aus einer Personenliste ([A11](A11-lists-of-people.md)) oder Auswahl entsteht für jede Person ein eigenes Paket.

- Die Tabelle **Beschenkte** zeigt jede mit Anrede, Zahl der Personen und der Lebenden. **Ehe- und Lebenspartner als
  ein Paket** verbindet Paare. Eine Person, die im Stammbaum weder Eltern noch Partner noch Kind hat, bekommt kein
  Paket.
- Die Schritte 2–5 stellen alle zugleich ein; **Bearbeiten…** gibt einer Person eigene Einstellungen, **Zurück zu
  gemeinsam** hebt sie auf. `[Name]` in der Nachricht wird durch die Anrede jeder beschenkten Person ersetzt.
- Das Ergebnis ist eine ZIP-Datei `Stammbäume <Jahr>.zip` mit einer fertigen ZIP-Datei für jede Person oder jedes
  Paar, oder einzelne ZIP-Dateien in einem gewählten Ordner (**In Ordner speichern…**). Die Pakete entstehen Person
  für Person, damit der Speicher reicht; **Alle abbrechen** löscht auch das schon Erstellte. Ein Paket, das sich nicht
  erstellen lässt, erscheint als Warnzeile; die übrigen entstehen.
- Die Einstellungen werden bei jeder Person gespeichert.
- **Grenzen:** Pakete in Serie entstehen nur am Computer; auf dem Telefon geht ein Paket für eine Person oder ein
  Paar.
- **Bedienung:** das Menü einer Personenliste und einer Auswahl: **Jeder Person einen Stammbaum schenken…**; im
  Assistenten der Schritt **Für wen**, **Personenliste oder Auswahl**.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:src/gift-batch.ts · src/gift-package.ts buildGiftBatch, giftBatchFileName · src/ui/gift-tree-ui.ts (mode list jen mimo telefon, showDirectoryPicker, Zrušit vše maže zapsané) · src/ui/selection-picker-ui.ts (ne na telefonní liště), src/ui/person-list-hooks.ts · strings.ts giftTree.batch.*, guide.mode.list, guide.listPhoneWhy, guide.listPhoneNote, menuList · dirigent:prace/1126-app-093-darovat-rodokmen (B4: zrušení u složky smaže zapsané ZIPy) · dirigent:spec/093 K8.1–K8.3 -->

<a id="A7.9.6"></a>
### A7.9.6 Exportumfang Stammbaum einer Person

Im Export hat **Was exportieren** die Wahl **Stammbaum einer Person…**: der Ausschnitt einer Person
([A7.9.1](#A7.9.1)) in jedem Format, ohne Assistent.

- Die Person ist die gerade fokussierte; eine andere lässt sich wählen. Die Tiefe **Familien der Vorfahren bis**
  kommt aus dem letzten Geschenk dieser Person, sonst Cousins 2. Grades; die manuellen Ausnahmen bei Geschwistern der
  Vorfahren verwendet der Export nicht.
- Formate: **An Verwandte senden**, **App mit den Daten (HTML)**, **Datensicherung (JSON)**, **Poster**,
  **Familienbuch**, **Verknüpfte Seiten**, **GEDCOM**, **Personentabelle (CSV)**. Die Ausgabe öffnet sich bei der
  gewählten Person und zählt Beziehungen und Generationen von ihr aus.
- Buch und Seiten bekommen die Auswahl **Stammbaum einer Person** ([A7.4.1](#A7.4.1)). Das Poster stellt die Ansicht
  auf die gewählte Person und macht ein Poster der Ansicht.
- Der Schutz lebender Personen ist die Wahl des Exports ([S11.3](S11-protecting-living-people.md#S11.3)) und gilt für
  alle Lebenden, auch für den Haushalt der gewählten Person. Die Wahlen des Geschenks ([A7.9.2](#A7.9.2)) hat nur
  **Ganzes Geschenkpaket…**, das den Assistenten mit derselben Person und Tiefe öffnet.
- **Grenzen:** nur für den geöffneten Stammbaum.
- **Bedienung:** Export › **Was exportieren** › **Stammbaum einer Person…**: **Stammbaum einer Person** (Wahl der
  Person), **Familien der Vorfahren bis**, **Ganzes Geschenkpaket…**
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:src/ui/import-export.ts showExportDialog (fokus), setExportPerson (hloubka z paměti daru), exportPersonCutIds (branches {}), renderExportScope (scope person jen aktivní strom), exportScoped, shareFromExportDialog, posterFromExportDialog, bookFromExportDialog (selection gift), exportPersonTreeJSON, exportTargetTreeApp (scopedExportData, defaultPersonId), openGiftFromExport · index.html data-person-ok · src/subtree.ts scopedExportData · strings.ts exportMenu.scopePerson, personPick, personFrom, personFull, *PersonDesc, familyPages.exportPages · dirigent:spec/093 K2.1–K2.4 -->
