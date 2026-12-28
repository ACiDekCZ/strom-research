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
| **An Verwandte senden** | eine Datei per E-Mail zum Öffnen, Ergänzen und Zurücksenden ([A7.10](#A7.10), Schutz [S11.4](S11-protecting-living-people.md#S11.4)) |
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
- **App neuer als 3.41.0:** die Datei trägt auch die Quellenbilder, die nur in der Forschung sind, wenn die Forschung
  läuft; ebenso das Buch ([A7.4](#A7.4)), die Familienseiten ([A7.5](#A7.5)), die gespeicherte Seite einer Person
  ([A7.6](#A7.6)) und das gespeicherte HTML ([A7.7](#A7.7)). Wie viele fehlen, sagt das Fenster
  ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- **Ab App 3.36.0:** **Personenliste** in **Was exportieren** geht auch in **An Verwandte senden**, **App mit den
  Daten (HTML)**, **Poster**, **Familienbuch**, **Verknüpfte Seiten** und **Personentabelle (CSV)**, wie **Nur aktuelle
  Ansicht**: die Ausgabe hat die Personen der Liste und schützt die Lebenden gleich
  ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Gilt seit:** App 2.4.0

<!-- zdroj: app:src/privacy.ts CONTENT_PRESETS, stripResearchWork · strings.ts privacy.contentLabel, privacy.presetComplete, privacy.presetSmall, privacy.presetSkeleton, privacy.dropsSourcesContent · 3.30.0: app:33fa6cd4 src/ui/import-export.ts scope 'list', strings.ts exportMenu.scopeLabel, scopeWhole, scopeView, scopeList · 3.33.0: app:index.html data-view-ok, data-person-ok (všechny volby kromě Propojit se souborem), src/ui/import-export.ts exportScoped (pohled: defaultPersonId = fokus), commit 6408f8f9, strings.ts exportMenu.scopePerson, familyPages.exportPages · 3.33.0: app:fe52bfb2 src/privacy.ts applyOutputPrivacy (keepDeceasedSources), src/ui/encryption-ui.ts exportPresetPrivacy -->
<!-- zdroj 3.36.0: app:8b732804 src/ui/encryption-ui.ts (rozsah list pro send, app, poster, book, pages, csv) · strings.ts export scope list · dirigent:spec/166 N10 -->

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
- **Ab App 3.36.0:**
  - **Was ins Buch kommt** bietet auch **Familie einer Person** und **Personenliste** ([A7.4.1](#A7.4.1));
  - nach **Ausschnitte und Fotos** gibt es den Teil **Materialien**, standardmäßig eingeschaltet: die eigenen Bilder
    der Person in einem Raster zu dritt (Art, Beschriftung, Jahr; eine Kachel wird nie auf zwei Seiten geteilt) und
    PDF-Dokumente nach Namen, im Kapitel der Person bei jeder Ausführlichkeit. Es sind dieselben Dateien wie in der
    Galerie der Personenseite; eine geschützte lebende Person hat keine. Ohne Bilder und Dokumente wird der Teil nicht
    angeboten: „Die Personen der Auswahl haben keine Bilder oder Dokumente.“;
  - eine Person im Buch hat die Geschichte zu Lebzeiten ([A6.3.8](A6-views.md#A6.3.8)) und dieselben Angaben wie
    auf der Personenseite ([A7.4.2](#A7.4.2)).
- **Ab App 3.37.0:** der Schalter **Verlässlichkeit der Angaben** („Bei den Angaben eine Marke, wer dahintersteht; die
  Legende in der Einleitung. Standard aus den Einstellungen.“) steht mit **Notizen zu Personen** und **Daten für
  Forschende** in der Zeile **Verlässlichkeit, Notizen und Forschungsdaten**. **Für die Familie** nimmt ihn aus den
  Einstellungen, **Für Forschende** schaltet ihn ein; der Stand der Belege bei einer Angabe ist jetzt eine Marke.
  **Daten für Forschende** sind die Widersprüche und der Abschnitt **Für Forschende** der Personenseite. Ein Buch mit
  Verlässlichkeit hat nach dem **Inhalt** das Blatt **So liest man dieses Buch**
  ([S7.11](S7-reliability-and-verification.md#S7.11), [S7.11.1](S7-reliability-and-verification.md#S7.11.1)).
- **Ab App 3.37.0:** der Teil **Ahnenfächer** gleich nach dem **Stammbaum der Linie**: eine Seite mit dem halben
  Ahnenfächer einer Person, standardmäßig ausgeschaltet ([A7.4.3](#A7.4.3)).

<!-- zdroj 3.37.0: app:141fe900 src/book-options.ts reliability, applyBookPreset, bookPresetOf, src/book-memory.ts, src/ui/book-ui.ts · strings.ts book.dlg.reliability, reliabilityHint, research, researchHint, notesRow, notesSummary · dirigent:spec/167 §3 -->

<!-- zdroj 3.36.0: app:5e23f5d3 src/book-options.ts (část materials, výchozí zapnutá), src/book-blocks.ts (mřížka po třech, PDF jménem, každá podrobnost, ne chráněná žijící) · strings.ts book.parts.materials, book.unavailable.materials · app:59891c98 · dirigent:spec/166 C33 -->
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
| Familie einer Person (ab App 3.36.0) | die Person und die Verwandten ihres Verwandtschaftskreises | Familien nach Ehen, die übrigen in **Weitere Personen** |
| Personenliste (ab App 3.36.0) | die Personen einer gespeicherten Liste | Familien nach Ehen, die übrigen in **Weitere Personen** |

- **Grenzen:** die Linie der Vorfahren und Nachkommen tragen leibliche und Adoptiveltern. Stiefelternteil und
  Pflegeelternteil tragen die Linie nicht. Vater ist der männliche Elternteil, der leibliche vor dem Adoptivvater.
- **Gilt seit:** App 3.19.0; Ausgewählte Personen App 3.21.0
- **Ab App 3.33.0:** die Auswahl **Stammbaum einer Person** (Vorfahren und ihre Familien) in Buch und Seiten: die
  Personen des Geschenkausschnitts der gewählten Person mit der Wahl **Familien der Vorfahren bis**
  ([A7.9.1](#A7.9.1)); die Familienkapitel laufen nach Generationen von den ältesten Vorfahren. Der Titel des Buchs
  ist „Stammbaum von Name“. In der Familie eines Kapitels kann auch ein Kind außerhalb des Ausschnitts genannt sein.
- **Ab App 3.36.0:** die Wahl **Familie einer Person** (die nächsten Verwandten, Kreis für Kreis) und
  **Personenliste** (die Personen einer gespeicherten Liste) im Buch und in den Seiten:
  - **Familie einer Person** hat die Person und den Kreis − / + wie die Auswahl des Fensters
    ([A6.6.5](A6-views.md#A6.6.5)); eigene Richtungen aus der Auswahl des Fensters gehen zum nächsten Kreis. Der Titel
    des Buchs ist „Familie von Name“;
  - **Personenliste** bietet die Listen des Stammbaums an, in denen jemand ist, mit der Zahl der Personen; nur in
    einem Stammbaum mit einer Personenliste. Eine gelöschte oder geleerte Liste setzt die Wahl auf den ganzen
    Stammbaum zurück. Der Titel des Buchs ist der Name der Liste;
  - der Titel nennt keine Person, die das Buch schützt;
  - in einem Buch einer Liste, der Familie einer Person oder ausgewählter Personen hat jede ausgewählte Person ihren
    Platz: wen kein Kapitel einer Familie beschreibt (weder als Partner noch als Kind), der steht im Kapitel
    **Weitere Personen** nach den Kapiteln (Inhalt, seitlicher Inhalt, Register, Schätzung und Seiten). Titelseite und
    Schätzung zählen die ausgewählten Personen, wie der Dialog;
  - Seiten aus einer Liste, einer Auswahl oder der Familie einer Person geben einer geschützten lebenden Person keine
    Seite, und die Einleitung sagt es ([S11.2](S11-protecting-living-people.md#S11.2)).

<!-- zdroj: app:src/lineage.ts selection, :279 isDescentLink · strings.ts book.dlg.kind, book.dlg.kindHint · 3.33.0: app:src/book-model.ts kind 'gift' (giftCutIds, giftLevels: generace od nejstarších), src/book-options.ts titleGift, src/ui/book-ui.ts giftDepth, commity 6408f8f9, 040aaaaf · dirigent:prace/1126-app-093-darovat-rodokmen (B5: kniha jmenuje i dítě mimo výřez) -->
<!-- zdroj 3.36.0: app:59891c98 src/book-options.ts KINDS (family, list), src/book-model.ts, src/ui/book-ui.ts (kruh − / +, vlastní osy → nejbližší kruh, seznamy s osobami, prázdný seznam → celý strom, název), src/family-pages.ts · app:3a173213 src/book.ts (Další osoby, počty) · app:dd03f315 src/family-pages.ts (selLivingNote) · strings.ts book.dlg.kind.family, book.dlg.kind.list, book.dlg.kindHint, book.titleFamily, book.otherPersons, familyPages.selLivingNote · dirigent:spec/166 O7, C29, A1 -->

<a id="A7.4.2"></a>
### A7.4.2 Person und Familie im Buch, auf den Seiten und im Geschenk

Das Familienbuch, die Familienseiten und die Seiten und das Buch des Geschenks sagen über eine Person und eine Familie
dasselbe wie die Personenseite ([A7.6](#A7.6)). Eine Familie auf den Seiten ist wie das Kapitel der Familie im Buch.

- **Andere Namensformen** (andere Schreibweise, Spitzname, Hofname) stehen unter dem Namen: „auch Jan, Johann“.
- **Geschichte zu Lebzeiten** der Person ([A6.3.8](A6-views.md#A6.3.8)): im Buch der Teil **Die Zeit (Geschichte)**,
  auf jeder Personenseite der Familienseiten und im Geschenk die Gruppe **Geschichte**; eine Person, deren Eltern
  ebenfalls keinen Ort mit Jahr haben, hat nur den Satz unter der Zeitleiste.
- **Zeitleiste der Person** im Buch hat auch die Teilnahme an einem fremden Ereignis (Pate, Zeuge,
  [A10.5](A10-shared-events.md#A10.5)), wie die Personenseite, auch unter den Hauptzeilen. Bei der Ausführlichkeit
  **Normal** bleiben Volkszählungen, Militärdienst, Einbürgerung und jedes mit anderen geteilte Ereignis; Volkszählung,
  Dienst und Einbürgerung stehen auch unter den Angaben der Person als Wohnort (Ort und Jahr), außer dem, was die Zeile
  **Familie gemeinsam** sagt.
- **Familie:**
  - ein Kind, das nicht das eigene Kind des Paars ist, sagt wie: „Adoptivkind“, „Stiefkind von Jan Horák“,
    „Pflegekind“;
  - die Heirat zeigt die Notiz der Verbindung, der Tod eines Partners seine Ursache;
  - das Paarfoto steht unter den Partnern mit Art und Datum;
  - die Zeile **Familie gemeinsam** trägt die Notiz des Ereignisses. Die Volkszählung eines Haushalts steht unter
    **Familie gemeinsam** in der Familie, die den größten Teil des Haushalts bildet, auch wenn nicht alle in ihr sind;
    eine Person außerhalb der Familie wird mit vollem Namen genannt. Die Zeitleisten der Partner haben sie nicht;
  - die Familien einer Stammlinie, einer Auswahl und eines Mitglieds und die Partner gehen in der Reihenfolge der Ehen
    ([A6.1.7](A6-views.md#A6.1.7));
  - eine Verbindung ohne Heirat ist eine Beziehung: die Ehen im Buch und **Weitere Familien** haben bei ihr ⚯, keine
    Ringe. Ab App 3.37.0 beginnt eine Beziehung auf den Familienseiten und im Buch mit Worten („Beginn der Beziehung
    1852“), nicht mit dem Zeichen ⚯, das sich in kleiner Schrift wie „oo“ las.
- **Quellen:** die Hauptzitation einer Angabe hat ★ und die Verlässlichkeit wie auf der Personenseite
  ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2)); die Familienseiten und die Seiten des Geschenks übernehmen den ★.
- **Daten:** ein Jahr, das nicht sicher ist, bleibt mit seiner Unsicherheit geschrieben: „~1798“, „<1798“, „>1919“,
  eine Spanne „1850–1855“ (Lebensjahre, Ehen, Berufe, Wohnorte, Kopf des Stammbaums, Generationen einer Stammlinie
  „geboren ~1798“, Balken der Grafiken, Zeilen der Zeitleiste einer Stammlinie, **Weitere Familien**, Register und
  Karte der Orte, Umschlag des Geschenks). Ein ganzes Datum steht in Worten in der Sprache der Ausgabe („12. März
  1860“, „um 1880“). Das Alter bei einem Tod mit unsicherem Datum ist „etwa 62“ oder keines.
- **Ab App 3.37.0:** Berufe und Wohnorte einer Person stehen im Buch nach dem Datum, nicht in der Reihenfolge der
  Eingabe: „Knecht (1778), Weber (1790), Häusler (1797)“; ohne Datum am Ende.
- **Namen** nach **Nachname anzeigen** und **Titel anzeigen** ([A4.6](A4-surnames-and-families.md#A4.6)).
- **Grenzen:** eine geschützte lebende Person hat nichts davon (Formen des Namens, Beziehung des Kindes, Notizen,
  Paarfoto, Materialien, Geschichte) ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Bedienung:** Dialog des Buchs (**Teile des Buchs**, Ausführlichkeit **Kurz** · **Normal** · **Alles**); Dialog der
  Seiten, Zeile **Personenseiten**; im Geschenk **Bucheinstellungen…** und **Seiteneinstellungen…** ([A7.9.3](#A7.9.3)).
- **Gilt seit:** App 3.36.0

<!-- zdroj: app:cc5dbd22 src/book-blocks.ts:608–611 (book-aka), src/family-pages-html.ts:1100, src/person-page.ts:1500 · strings.ts personPage.alsoKnown · app:3b9f2791, d45046d1 (dějiny, historyNoPlace) · app:4bc0a758 src/book-blocks.ts (kmotr, svědek v ose osoby) · app:592ef990 (Běžně: sčítání, vojsko, naturalizace, sdílené) · app:fe968c07 (vztah dítěte, poznámka sňatku, příčina úmrtí, fotka svazku, Rodina spolu s poznámkou) · app:ceab1338 (sčítání pod Rodina spolu v rodině většiny) · app:f08db634 · app:ca7b442f (⚯ ve sňatcích a Další rodiny) · 3.37.0: app:8ce89328 strings.ts unionStart „začátek vztahu“ · app:57f056f5, 9d1067f8 (★ hlavní citace) · app:94e9ca05, b69a0ca9, c638b6a2 src/dates.ts shownYear, lifeYears, formatFlexDate · strings.ts familyPages.familyTogether, card.ageAbout · dirigent:spec/166 C19, C21, C25, C26, B-N1–B-N5, N1, O3, X2 -->
<!-- zdroj 3.37.0 (pořadí): app:e1f7574b src/book-blocks.ts (povolání a bydliště podle data, bez data na konci), src/person-page.ts (povolání) · src/__tests__/book-occupations-order.test.ts, person-page.test.ts · dirigent:tiket K068 (b), spec/176 -->

<a id="A7.4.3"></a>
### A7.4.3 Der Ahnenfächer im Buch und auf den Familienseiten

Das Familienbuch kann eine Seite mit dem halben Ahnenfächer einer Person haben. Die Familienseiten haben den Fächer
über der Tabelle der Seite **Vorfahren einer Person**.

- **Buch:**
  - der Teil **Ahnenfächer** steht in **Teile des Buchs** gleich nach dem **Stammbaum der Linie**; standardmäßig
    ist er ausgeschaltet, und die Voreinstellungen ändern ihn nicht. **Generationen:** 4–6, Standard 5 („Halber Fächer
    auf einer A4-Seite im Querformat.“); bei 6 hat der äußere Ring nur Namen;
  - die Person in der Mitte: die Hauptperson des Buchs (**Vorfahren einer Person**, **Nachkommen einer Person**,
    **Stammbaum einer Person**, **Familie einer Person**); die übrigen Bücher haben die Wahl **Person in der Mitte:**,
    Standard ist die Person im Fokus. Ein Hausbuch hat keinen Fächer („Ein Hausbuch hat keinen Fächer: ein Haus hat
    keine Person in der Mitte.“). Eine Person ohne bekannte Eltern: „… hat keine bekannten Eltern; der Fächer wird
    nicht gedruckt.“;
  - die Seite **Ahnenfächer – Name** steht nach dem **Inhalt** und dem Blatt **So liest man dieses Buch**, vor dem
    ersten Kapitel, mit einem eigenen Eintrag im Inhalt; sie wird auf eine eigene A4-Seite im Querformat gedruckt,
    Schrift mindestens 6 Punkt. Die Schätzung der Seiten zählt sie mit;
  - die Farben immer nach Stammlinie mit der Legende der Stammlinien, Stil und Nummern der Vorfahren aus dem
    Standardaussehen des Fächers in den Einstellungen ([A6.4.3](A6-views.md#A6.4.3)); Name und Jahre, ohne Porträts;
  - der Fächer zeigt alle bekannten Vorfahren des Stammbaums, auch die ohne Kapitel im Buch. Im Fenster des Buchs
    öffnet ein Segment mit Kapitel das Kapitel („Ein Tippen auf einen Vorfahren öffnet sein Kapitel.“), der Rahmen hat
    die Lupe ＋ − ⛶; im Druck gibt es keine Links.
- **Familienseiten:** die Seite **Vorfahren einer Person** hat ab 3 Generationen den Fächer über der Tabelle. Es gibt so
  viele Ringe, wie die Seite Generationen und bekannte Vorfahren hat, höchstens 10; bei der Wahl aller Generationen in
  einem Stammbaum, der tiefer als 10 ist, der Satz „Der Fächer zeigt höchstens 10 Generationen, weitere stehen in der
  Tabelle darunter.“ (auch im Druck). Ein Segment führt zur Seite des Vorfahren; Lupe ＋ − ⛶.
- **Grenzen:** Schutz lebender Personen wie im übrigen Teil der Ausgabe
  ([S11.2](S11-protecting-living-people.md#S11.2)): eine geschützte lebende Person hat im Segment denselben Namen wie
  im Text (**Initialen + Geburtsjahr** Initialen, **Nur Nachname** und **Namen ausblenden** „Lebende Person“);
  **Lebende weglassen** lässt ihre Segmente leer (eine lebende Person in der Mitte ohne Namen in der Überschrift); die
  Zeile mit den Zahlen zählt nur, was zu sehen ist.
- **Bedienung:** Dialog des Buchs: **Teile des Buchs** → **Ahnenfächer**, **Generationen:**, **Person in der Mitte:**;
  Geschenk: **Bucheinstellungen…** ([A7.9.3](#A7.9.3)); Familienseiten: Seite **Vorfahren einer Person**
- **Gilt seit:** App 3.37.0

<!-- zdroj: app:45b976a7, 3a879886, 10a33a96, ce887c72, 567256c0, 27fa5d5c, 009b2ab8, c126625a src/book-options.ts:36 BOOK_PART_KEYS (fan za tree), :45 OPTIONAL_PARTS, :51 fan vždy vypnutý, :54 generace 4–6 výchozí 5, :304 bookFanCenter (hlavní osoba, fanCenter, focusId), :332 dům bez vějíře · src/book.ts (stránka za Obsahem a Jak číst knihu, #book-fan, @page fan, písmo ≥ 6 pt, odhad +1) · src/family-pages-html.ts:558–640 ancestorsFanFor (FAN_MIN_GENERATIONS 3, FAN_MAX_GENERATIONS 10, rings = min(hloubka, 10, nejhlubší), capped, omitFanData, Žijící osoba), src/fan-chart.ts:54–55 · strings.ts book.parts.fan, book.fanTitle, fanTap, fanNoParents, fanNoParentsTree, book.unavailable.fanHouse, book.dlg.fanCenter, fanGens, fanHint, fanHint6, familyPages.ancFanCap · CHANGELOG.cs.md 3.37.0 „Vějíř předků v rodinné knize“ · dirigent:spec/169 §1–§7, ZADANI_DEV_vejir-v-knize -->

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
- **Ab App 3.36.0:** Seiten lassen sich auch aus **Familie einer Person** und aus **Personenliste** machen
  ([A7.4.1](#A7.4.1)). Jede Personenseite hat die Geschichte zu Lebzeiten ([A6.3.8](A6-views.md#A6.3.8)), wenn die
  Gruppe **Geschichte** in der Zeile **Personenseiten** eingeschaltet ist; vorher gehörte sie zum Abschnitt für Forschende.
  Person und Familie haben dieselben Angaben wie im Buch ([A7.4.2](#A7.4.2)).
- **Ab App 3.37.0:** **Personenseiten** haben die Gruppe **Verlässlichkeit der Angaben** (wird gemerkt, Standard aus
  den Einstellungen): bei den Angaben auf den Personenseiten eine Marke, die Legende **Was die Marken bedeuten** in
  der Einleitung („Bei den Angaben auf den Personenseiten steht eine Marke, die zeigt, wer hinter dem Wert steht.“)
  und ein Link auf sie in der Fußzeile der Personenseiten. Das Fenster **Familienseiten** in der App folgt der
  Einstellung der Personenkarte ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **Ab App 3.37.0:** die Seite **Vorfahren einer Person** hat über der Tabelle den Ahnenfächer ([A7.4.3](#A7.4.3)).

- **App neuer als 3.41.0:** die Wahl **Auch private Bilder** wird beim Stammbaum gemerkt.

<!-- zdroj 3.36.0: app:3b9f2791 src/family-pages.ts (výzkumné dějiny ke každé stránce osoby, skupina history, ne vázané na research) · app:59891c98 src/ui/family-pages-ui.ts · strings.ts familyPages.groupsRow, familyPages.groups.history · dirigent:spec/166 N1, O7 -->
<!-- zdroj: app:src/family-pages.ts · strings.ts familyPages.menuItem, familyPages.treePages, familyPages.treePagesAction, familyPages.indexTitle · spec 026 · CHANGELOG.cs.md 3.20.0, 3.21.0 · 3.33.0 vyprávění: app:28099151 src/family-pages.ts houseStoriesLiving, src/family-pages-html.ts setStoryHouses, coupleChapterHtml bez draftTag, src/house-page.ts storyLiving, src/ui/book-ui.ts syncPages book-house-stories, src/book-memory.ts PagesChoices.houseStoriesLiving · chráněná osoba bez stránky: src/family-pages.ts isProtectedPerson · 3.33.0 ochrana: app:355a550d src/ui/book-ui.ts, src/ui/family-pages-ui.ts windowPagesPrivacyPreset, setWindowPagesMode, strings.ts familyPages.privacyWarn, privacy.compactPrefix · 0ad8f5e9 windowPrintFooterCss · přepínač: app:51223455 -->

<a id="A7.5.1"></a>
### A7.5.1 Geschichte auf der Zeitleiste der Stammlinie

Die Zeitleiste der Stammlinie (**Zeitleiste der Stammlinie →** auf der Seite der Stammlinie) zeigt die Geschichte in
den Orten der Linie mit dem Symbol ihrer Art.

- **Geschichte eines Landes oder einer Region** sind senkrechte Streifen über das Diagramm. Ihre Symbole haben oben
  eine eigene Zeile **Geschichte**.
- **Nahe beieinander liegende Symbole** verbinden sich zu einer runden Marke mit der Anzahl; beim Zeigen mit der Maus
  listet sie die Ereignisse auf.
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
- **Ab App 3.36.0:** die Geschichte ist aus den Orten und Jahren, in denen die Mitglieder der Stammlinie und ihre
  Ehefrauen und Ehemänner lebten, nach der Regel der Geschichte einer Person ([A6.3.8](A6-views.md#A6.3.8)), ohne die
  Orte der Eltern; jedes Ereignis einmal. Vorher die Geschichte jedes Ortes der Stammlinie über den ganzen Zeitraum der
  Stammlinie. Eine geschützte Person zählt nicht. Ein Ereignis eines Landes oder einer Region der Art „andere“ steht
  nicht in der Zeitleiste der Stammlinie.

<!-- zdroj 3.36.0: app:1a84d85b src/rod-timeline.ts buildRodTimeline (členové a manželé bez ochrany přes computeTimelineHistory, livedSpan; region kind other vynechán) · dirigent:spec/166 N8 -->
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
- **Ab App 3.36.0:** den Schutz der Personenseite merkt sich der Stammbaum nur, wenn die Seite Lebende hatte;
  Fenster und Speichern beginnen das nächste Mal mit dieser Wahl. Die Stufe aus den Einstellungen wird nicht gemerkt,
  und eine strengere Stufe, die nach der Wahl in den Einstellungen gesetzt wird, gewinnt; Initialen, die die App
  3.35.0 ohne Wahl schrieb, schlagen strengere Einstellungen nicht ([S11.3](S11-protecting-living-people.md#S11.3)).
  Die Texte der Hypothesen der Forschung auf der Seite (Titel, Notiz) nennen Lebende wie die Seite, außer bei Alle
  Angaben.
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
- **Ab App 3.36.0:** Zeilen des Abschnitts **Lebenslauf** über andere Personen nennen deren Beziehung zur Person
  („Sohn … geboren“, „Heirat — Ehefrau …“), und gleiche Namen werden durch das Geburtsjahr unterschieden; ebenso die
  gespeicherte Seite, die Familienseiten und das Buch ([A6.3.7](A6-views.md#A6.3.7)). Im Fenster der App steht oben im
  **⋯** **Familie**: die Seite schließt sich, und die Familie der Person wird in der Ansicht darunter gewählt
  ([A6.6.5](A6-views.md#A6.6.5)).
- **Ab App 3.36.0:**
  - **Quellen:** bei einer Quelle, die Angaben belegt, hat die Hauptzitation einer Angabe ★ und die Verlässlichkeit
    der Zitation (**Original**, **Abschrift / Index**, **Unsicher**), auch im Ansichtsmodus und in der gespeicherten
    Datei ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2)). Im Fenster der App hat eine Angabe mit 2 und mehr Zitationen
    nach **Quelle öffnen ›** die Schaltfläche **☆ Als Hauptzitat markieren**; das Markieren ist ein Schritt
    **Rückgängig** mit einer Meldung wie im Quellenbetrachter. Die Familienseiten übernehmen den ★;
  - **Geschichte zu Lebzeiten** ist die Geschichte der Person ([A6.3.8](A6-views.md#A6.3.8)): Geschichte nach den
    Orten der Eltern hat „nach den Orten der Eltern“, eine Person, deren Eltern ebenfalls keinen Ort mit Jahr haben,
    hat nur einen Satz unter der Zeitleiste; der Schalter der Geschichte blendet auch ihn aus;
  - Daten in Worten in der Sprache der Seite („12. März 1860“, „um 1880“), wie die Familienseiten; Jahre mit
    Unsicherheit „~1880“;
  - Namen nach **Nachname anzeigen** ([A4.6](A4-surnames-and-families.md#A4.6)), auch die Initialen des Porträts und
    die Namen auf der Karte;
  - eine Verbindung, die nie eine Ehe war, ist eine Beziehung: die Lebensgrafik hat die Marke „⚯ Beginn der Beziehung
    mit Anna Vlková“, in der Legende „Partnerschaft“ und „Partnerinnen“ / „Partner“, die Karte sagt, dass die
    Beziehung begann, die Abschnitte der Chronik sind „Vor der Beziehung“ und „Seit Beginn der Beziehung“;
  - die Lebensgrafik hat „nach der Trennung“ nach dem Ende einer Verbindung ohne Heirat, „nach der Scheidung“ nach
    einer Scheidung; beides ohne Schraffur. Die Schraffur und „Witwenschaft“ in der Legende gelten nur für die
    Witwenschaft.
- **Ab App 3.37.0:**
  - Karten, Etiketten und Beschriftungen der Verbindungen im Stammbaum auf der Personenseite und der Ahnenfächer
    schreiben das Jahr wie die übrigen Ausgaben („~1775–1840“, „1802–1804 – <1850“, „⚭ ~1888“), nicht in Worten
    („um 1775 – 1840“); der Fächer in der App behält die Worte;
  - Witwenschaft gibt es nur nach einer Ehe: nach dem Tod eines Partners, mit dem die Person nicht verheiratet war,
    hat die Lebensgrafik „nach dem Tod des Partners“ („nach dem Tod der Partnerin“), ohne Schraffur;
  - Berufe stehen nach dem Datum, nicht in der Reihenfolge der Eingabe; ohne Datum am Ende. Ebenso das Buch, auch bei
    Wohnorten ([A7.4.2](#A7.4.2)).
- **Ab App 3.37.0:** bei Name, Geburt, Tod, Heirat und den Ereignissen des Lebenslaufs steht die Marke der
  Verlässlichkeit, mit der Zeile zur Herkunft der Person und der Legende **Was die Marken bedeuten**; das Fenster folgt
  **Einstellungen → Personenkarte → Verlässlichkeit bei Angaben in der Personenkarte**. **Als HTML speichern** hat die
  Zeile **Verlässlichkeit der Angaben** (wird für den Stammbaum gemerkt, sonst aus den Einstellungen). Der Abschnitt
  **Für Forschende** hat statt der Sicherheit der Angaben die Gruppe **Belege der Angaben** („Durch Quellen belegt: 12
  von 20 Angaben“) ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **Ab App 3.38.0:** die Karte der **Lebensorte** fasst nahe Orte nach den Feldern eines Rasters zu Gruppen zusammen:
  eine Gruppe ist eine Pille mit der Anzahl, beschriftet mit dem größten Ort „und Umgebung“ (am Computer mit Jahren);
  ein langer Name wird am Wortende gekürzt, und die Beschriftungen passen in den Kartenausschnitt. Ein Klick auf eine
  Marke oder eine Gruppe listet ihre Orte in einem Feld unter der Karte auf (**Auswahl aufheben**, **In der Liste
  zeigen**), ein zweiter Klick hebt die Auswahl auf. Für den Druck und ohne JavaScript stehen unter der Karte
  **Gruppen auf der Karte** („Dolní Lhota und Umgebung (3): 1, 2, 5“). Ebenso in den Familienseiten und in
  gespeicherten Dateien.
- **Bedienung:** Angebot der Personenkarte, **Personenseite**; auch aus dem Fächer; ab App 3.35.0 auch aus dem
  Personeneditor, erster Eintrag des Angebots ⋯ bei der Zeile **Stammlinie** ([A4.2](A4-surnames-and-families.md#A4.2)).
- **Gilt seit:** App 3.18.0

<!-- zdroj: app:0984be37 src/person-page-map.ts (shluky po polích mřížky, pilulka s počtem, areaMore, panel výběru pickClear/pickShow, klíč keyTitle/keyItem), src/map-label-fit.ts, src/family-pages-html.ts · strings.ts personPage.map.* -->
<!-- zdroj 3.37.0: app:59769ebc, ffcd00aa src/person-page.ts (karty, čipy a štítky svazků, vějíř předků: krátký tvar roku), d28f9c9d (bereaved „po smrti partnera“, bez šrafy) · strings.ts personPage.chart.bereaved · CHANGELOG.cs.md 3.37.0 „Jednotné výstupy“ -->
<!-- zdroj 3.37.0: app:df3582fe src/person-page.ts (značky, řádek původu, legenda, research.certainty), src/ui/person-page-ui.ts:1541 reliability (getPersonPageExport, isOutputReliability) · strings.ts personPage.research.certainty, sourced, reliability.help · dirigent:spec/167 §2 -->

<!-- zdroj: app:5cdc90b1, d57576c1 src/person-page.ts (vějíř: linie při ≥ 2 liniích, jinak pohlaví; oboustranný s ≤ 3 generacemi potomků u osoby s dětmi; přepínač tvaru a barev pamatovaný zařízením, uložená stránka bez přepínače) · strings.ts personPage.ancestors.titleTwo, metaTwo, shapeLabel, tapHintTwo · CHANGELOG.cs.md 3.35.0 „Vějíř“ · dirigent:spec/158 -->
<!-- zdroj: 3.36.0: app:61e88f95 src/ui/person-page-ui.ts:1658 (rememberOutputPrivacy jen s living), :1552 defaultOutputPrivacy('personPage') · src/output-privacy.ts rememberedOutputPrivacy (IMPLICIT_DEFAULT, chosen) · 8073b997 src/output-privacy-default.ts · 4f704057 src/person-page.ts (protectResearchRefs hypotéz) · dirigent:spec/151 N11, C2; spec/166 K1.4 -->
<!-- zdroj 3.36.0 B: app:57f056f5 src/person-page.ts (pp-src-main ★, qualityTag i v režimu prohlížení, cite-main jen v okně s ≥ 2 citacemi faktu), src/ui/person-page-ui.ts (cite-main, citeMainToast, jeden krok) · app:d45046d1 historyNoPlace · app:c638b6a2 formatFlexDate · app:8acad4e9 shownInitials, shownNameOrEmpty · app:ca7b442f src/person-page.ts (mk.partnership, legend.partnership, partners, segRel), src/person-page-map.ts · app:b0c1f4db (chart.separated, šrafa jen vdovství) · strings.ts sources.setMain, personPage.sources.open, personPage.chart.*, personPage.segRel, history.byParents · dirigent:spec/166 B-N5, C11, D7, C18, C20, X2 -->
<!-- zdroj 3.36.0: app:bec70eaa, 043aa3cf src/chronology-kin.ts (stránka osoby, rodinné stránky, kniha) · src/ui/person-page-ui.ts personPageFamilyItem (familySel, familySelNote) · dirigent:spec/164 §8, §12 -->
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
- **Ab App 3.36.0:** die Datei trägt **Nachname anzeigen** und **Titel anzeigen** des Autors
  ([A4.6](A4-surnames-and-families.md#A4.6)), bei einem Stammbaum, einer Ansicht, einem Zweig und der App des
  Geschenks. Die geöffnete Datei zeigt die Namen, wie der Autor sie sah; ein aus der Datei gespeicherter Stammbaum (ein
  neuer Stammbaum, eine Kopie, jeder Stammbaum aus **Als App exportieren**) behält das. Die Einstellungen zeigen die
  geltenden Werte. Jede Wahl von **Nachname anzeigen** oder **Titel anzeigen** in den Einstellungen hebt die Anzeige
  des Autors in allen Stammbäumen und in der geöffneten Datei auf: es gilt die Wahl des Lesenden. Eigene Stammbäume
  folgen den Einstellungen. Ältere Dateien folgen den Einstellungen.
- **Ab App 3.37.0:** das Kästchen **Verlässlichkeit der Angaben** nach **Quellen & Zitate** (nur HTML, nicht das
  schnelle Speichern; immer aus den Einstellungen). An: die Datei trägt die Marken und zeigt sie nach sich selbst,
  nicht nach den Einstellungen dessen, der sie öffnet. Aus: Status, Herkunft, Bestätigungen, Prüfungen und Importe der
  Angaben kommen nicht in die Datei; Werte und Zitate bleiben ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **App neuer als 3.41.0:** die Option **Im Ansichtsmodus öffnen** ist bei jedem Öffnen des Dialogs an. Aus: die Datei
  öffnet sich direkt zum Bearbeiten, ohne die Leiste **Datei vorerst nur zum Lesen**
  ([A9.9.3](A9-using-the-app.md#A9.9.3)).

<!-- zdroj: app:78bdac63 src/ui/encryption-ui.ts setupExportViewMode, strings.ts exportSwitch, exportHint -->
<!-- zdroj 3.37.0: app:3ccfe6ca src/ui/encryption-ui.ts exportReliabilityOn, setupExportReliability, index.html export-content-reliability-row, src/privacy.ts applyReliability, obálka reliability {researchTree}, DataManager.fileReliability · dirigent:spec/167 §4 -->

<!-- zdroj 3.36.0: app:c8d05006 obálka HTML names { surnameDisplay, titlesShown }, TreeMetadata.authorNames, src/person-name.ts setTreeNameDisplaySource · strings.ts settings.surnameDisplay, titles.settingLabel · dirigent:spec/166 C23 -->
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
- **Ab App 3.36.0:** Familien außerhalb des Stammbaums, die die Forschung über eine Hypothese verbindet, fügt die
  Wahl **Erweitert – auch Personen außerhalb des Stammbaums für weitere Forschung** dem Ausschnitt hinzu
  ([A7.9.7](#A7.9.7)).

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
| `Ahnenfächer.svg`, `.png` | die direkten Vorfahren der beschenkten Person in einem Bild, 3 bis 10 Generationen (App neuer als 3.41.0: alle bekannten Generationen, mindestens 3); bei einem Paar ein Fächer für jeden. Jeder Vorfahre hat einen Namen, in den äußeren Ringen in kleiner Schrift zum Lesen beim Vergrößern ([A6.4.3](A6-views.md#A6.4.3)) |
| `Für andere Programme/Stammbaum.ged` | der Ausschnitt im GEDCOM-Format |

- Jeder Teil außer dem Begleitbrief lässt sich abschalten; standardmäßig sind alle an, mit Fotos. Der Assistent
  zeigt eine Schätzung der komprimierten Größe, auch ohne Fotos und ohne App.
- Das Buch hat die Bucheinstellungen ([A7.4](#A7.4), **Bucheinstellungen…**), der Fächer sein Aussehen (**Aussehen des
  Fächers…**).
- **App neuer als 3.41.0:** der Schalter **Quellenbilder aus der Forschung beilegen (N)** ist bei einem Paket mit Fotos
  von vornherein eingeschaltet. Bilder, die die App nicht hat, werden beim Erstellen des Pakets geladen; läuft die
  Forschung nicht, sagt der Schritt, wie viele im Paket fehlen werden, und wie viele sich nicht laden ließen, sagt der
  Schluss ([A3.8](A3-evidence-in-the-app.md#A3.8)).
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
- **Ab App 3.36.0:** mit dem erweiterten Ausschnitt ([A7.9.7](#A7.9.7)) haben nur die App und GEDCOM die Familien
  außerhalb des Stammbaums; GEDCOM trägt auch die Spur der Forschung. Seiten, Buch, Fächer und Begleitbrief haben den
  Ausschnitt ohne sie.
- **Ab App 3.36.0:**
  - ein Paket mit Fotos wartet auf die Fotos des Stammbaums, die noch nicht angekommen sind, wie das Buch und die
    Dateien: „Warten auf Fotos“ mit **Abbrechen**; ein Paket ohne Fotos wartet nicht;
  - die Schätzung der Größe zählt auch die Paarfotos, wie die Seiten sie zeigen; ein Paarfoto mit einem geschützten
    lebenden Partner zählt nicht;
  - die Seiten und das Buch des Geschenks haben die Geschichte zu Lebzeiten ([A6.3.8](A6-views.md#A6.3.8)) und die
    Seiten den ★ der Hauptzitation ([A7.4.2](#A7.4.2)); eine lebende Person, die das Paket schützt, hat keine
    Geschichte. Mit Fotos hat das Buch des Geschenks auch den Teil **Materialien** ([A7.4](#A7.4)).
- **Ab App 3.37.0:** der Schalter **Verlässlichkeit der Angaben** („App, Seiten und Buch zeigen bei den Angaben, wer
  dahintersteht; das Begleitblatt erklärt die Marken. Standard aus den Einstellungen.“) gilt für das ganze Paket; er
  wird für die beschenkte Person gemerkt, ein Stapel hat einen Wert. An: App, Seiten und Buch haben Marken. Aus: kein
  Teil hat Marken, und die Daten der App tragen keine Status, Herkunft, Bestätigungen, Prüfungen und Importe. Wer
  geschützt ist oder wem das Paket die Quellen genommen hat, hat keine Marke
  ([S7.11.2](S7-reliability-and-verification.md#S7.11.2)). GEDCOM und Fächer unverändert.
- **Ab App 3.37.0:** das Buch des Geschenks kann den Teil **Ahnenfächer** mit der beschenkten Person in der Mitte haben
  ([A7.4.3](#A7.4.3)); er ist ausgeschaltet, bis er in **Bucheinstellungen…** eingeschaltet wird.
- **Ab App 3.39.0:** der Schritt hat den Abschnitt **Hinweise** mit den Personenlisten mit Hinweis
  ([A11.11](A11-lists-of-people.md#A11.11)): **Für Beschenkte** (vorausgewählt) und **Arbeitsliste**, bei jeder die
  Anzahl der Personen im Stammbaum („3 von 4 Personen im Stammbaum“) und wie viele geschützte Lebende weggelassen
  werden; eine automatische Liste „wird im Stand bei der Erstellung gespeichert“.
  - Die gewählten Listen geben in der App Zeichen, Notizen und **Zum Ansehen empfohlen**
    ([A11.11.5](A11-lists-of-people.md#A11.11.5)) und auf dem Begleitbrief einen Abschnitt mit demselben Namen
    ([A7.9.4](#A7.9.4)).
  - Listen ohne Hinweis und nicht gewählte gehen nicht ins Geschenk; die gewählten gehen als feste Listen, ohne
    Auftrag und Vorschläge des Agenten ([A11.12.2](A11-lists-of-people.md#A11.12.2)).
  - Die Wahl wird nicht gemerkt: jedes Mal sind die Listen für Beschenkte gewählt. Ohne Liste mit Hinweis verweist
    der Abschnitt auf **Listen ›**.
  - Schritt 6 fasst zusammen: „N Personen in k Listen: …“ und „Weggelassen: N Personen – geschützte Lebende (…).“
    (eine Person in mehreren Listen einmal), mit **In der Liste korrigieren ›**.
  - Eine geschützte lebende Person ist in keiner Liste des Geschenks. Eine Notiz der Liste oder zur Person, die eine
    geschützte lebende Person des Stammbaums nennt (mit Namen oder Nummer P…), wird weggelassen, und Schritt 6 sagt es
    („Notiz der Liste … ausgeblendet – nennt eine geschützte lebende Person.“).
- **Ab App 3.40.0:**
  - die gewählten Listen im Abschnitt **Hinweise** lassen sich mit den Schaltflächen **Nach oben** und **Nach unten**
    ordnen (eine neu angehakte Liste kommt ans Ende; am Telefon stehen die Schaltflächen unter dem Detail der Liste):
    „In dieser Reihenfolge zeigen App und Startseite die Listen.“ In dieser Reihenfolge trägt sie das Paket und die
    Zusammenfassung in Schritt 6, und so zeigt sie die App im Paket ([A11.11.5](A11-lists-of-people.md#A11.11.5));
  - **Kartendetail** für die App im Paket: **Kompakt**, **Normal**, **Detailliert**, **Matrikel**, **Wie im
    Stammbaum** und **Eigene…** („Ein im Browser der beschenkten Person schon gewählter Kartentyp bleibt.“).
    **Eigene…** öffnet im Schritt einen eigenen Bildschirm **Karten in der App** mit denselben Einstellungen wie
    **Einstellungen** → **Personenkarte**: Kartentypen, Foto auf der Karte (Anzeige, Größe, Form, Position),
    Vorschau, Angaben der eigenen Karte, Länge des Datums und Aussehen der Karte, dazu die **Abstände** des Diagramms
    (**Normal**, **Dicht**; „Die App im Paket öffnet sich damit; ein im Browser der beschenkten Person schon gewählter
    Abstand bleibt.“). Er beginnt bei der letzten eigenen
    Einstellung des Geschenks für diesen Stammbaum, sonst bei den Einstellungen der App. **Fertig**, ‹ im Kopf,
    **Zurück** im Fuß oder Esc führen zurück in den Schritt; **Karteneinstellungen…** öffnet den Bildschirm wieder;
  - die Karteneinstellungen der App der schenkenden Person ändern sich nicht („Nur für dieses Paket: Die
    Karteneinstellungen der App bleiben, wie sie sind.“). Die App im Paket öffnet die Karten mit der eigenen
    Einstellung; die beschenkte Person kann sie umschalten. Die Wahl wird für die Person und den Stammbaum gemerkt;
    das Geschenk für die nächste beschenkte Person desselben Stammbaums beginnt bei **Eigene…** mit der letzten
    Einstellung, wenn das letzte Paket sie hatte, sonst bei **Detailliert**;
    eine Zeile des Geschenks in Serie ([A7.9.5](#A7.9.5)) kann eine eigene haben;
  - Ausschnitt und Schutz Lebender gelten unabhängig von den Karten: eine geschützte lebende Person zeigt nur, was ihr
    der Schutz aus Schritt 3 lässt ([A7.9.2](#A7.9.2)).

- **App neuer als 3.41.0:** die Wahl **Auch private Bilder** und die Bilder der Quellen aus der Forschung werden für
  die beschenkte Person gemerkt. Eine neue beschenkte Person beginnt mit der letzten Wahl im selben Stammbaum, beim
  ersten Geschenk des Stammbaums ist sie ausgeschaltet.
- **App neuer als 3.41.0:** der Schalter **Mit Ergänzungen von Verwandten rechnen** (nur wenn das Paket die App
  enthält):
  - ein (Standard): im Browser bleibt eine Kopie des Stammbaums vom Moment des Geschenks. Mit ihr wird verglichen, was
    Verwandte ergänzt haben ([A8.5.2](A8-merging-trees.md#A8.5.2));
  - aus: es wird keine Kopie gespeichert, und eine Antwort lässt sich nur ohne Vergleich zusammenführen. Kopien
    früherer Geschenke bleiben; löschen lassen sie sich im Fenster **Sicherungsverlauf**
    ([S6.5](S6-tree-from-another-program.md#S6.5));
  - die Wahl wird für die beschenkte Person gemerkt; eine neue beschenkte Person beginnt mit der letzten Wahl im selben
    Stammbaum. Das Geschenk in Serie hat eine Wahl für alle.
- **App neuer als 3.41.0:** der Abschnitt **Hinweise** bietet zusammen mit den Personenlisten auch Listen von Häusern
  und Materialien mit eingeschaltetem Hinweis an ([A11.13](A11-lists-of-people.md#A11.13)); die Listen
  **Für Beschenkte** sind vorausgewählt.
  - bei der Liste steht, wie viel davon das Geschenk trägt („2 von 4 Häusern im Stammbaum“);
  - ins Geschenk geht sie als feste Liste und nur mit den Häusern und Dateien, die wirklich im Geschenk sind. Keine
    Datei kommt wegen einer Liste hinzu; ohne Fotos im Paket hat eine Liste von Materialien nichts zu tragen;
  - eine Liste, von der nichts im Geschenk ist, wird weggelassen, und war sie gewählt, sagt es Schritt 6 („Liste …
    weggelassen – keines ihrer Häuser ist im Geschenk.“);
  - eine Notiz zur Liste, zu einem Haus oder einer Datei, die eine geschützte lebende Person nennt, wird weggelassen,
    und Schritt 6 sagt es.

<!-- zdroj seznamy domů a materiálů: app:f4c77953, 49f1d534 src/gift-alerts.ts planGiftItemLists (z chráněných dat Dárku), orderedGiftPlans, giftAlertSummary (empty, itemNotesHidden), src/ui/gift-tree-ui.ts (bez fotek media {}) · strings.ts giftTree.alert.countItems, emptyList, itemNotesHidden · dirigent:spec/203 K2.1–K2.3, K4.1 -->
<!-- zdroj: app:79039ce6 src/ui/gift-tree-ui.ts (gift-replies, keepBaseline), src/gift-memory.ts (replies, LAST_REPLIES_KEY) · strings.ts giftTree.pkg.replies, repliesHint -->
<!-- zdroj rozestupy a předvolba: app:b7fdb71e src/ui/gift-tree-ui.ts giftCardSpacingRow, gift-prev (Zpět zavře vlastní obrazovku), src/gift-memory.ts loadGiftLastCustom (@lastCards), src/gift-tree.ts view.treeSpacing · strings.ts spacing.*, giftTree.pkg.customSpacingScope -->
<!-- zdroj 3.40.0: app:dfa25986 src/ui/gift-tree-ui.ts (Výš/Níž v kroku 4, nově zaškrtnutý na konec, telefon pod detailem), src/gift-alerts.ts (pořadí výběru do balíčku a souhrnu), src/person-list-alerts.ts (prohlížení drží pořadí dat) · strings.ts giftTree.alert.moveUp, moveDown, orderNote · app:4832e491 src/gift-tree.ts GIFT_CARDS (compact, normal, detailed, register, tree, custom), src/ui/gift-tree-ui.ts giftCardsSub, giftCardsScreen, src/gift-memory.ts @cardLook (staré a vadné → Podrobná), giftCardView · test gift-package.test.ts (chráněný žijící s Vlastní… = Podrobná) · strings.ts giftTree.pkg.cardsH, cardsNote, asTree, custom, customEdit, customH, customNote, customDone, cardDensity.* · CHANGELOG.cs.md 3.40.0 „Darování rodokmenu“ · dirigent:prace/_drobnosti/app.md ř. 551 -->
<!-- zdroj 3.39.0: app:3b635a9e src/gift-alerts.ts (výběr: gift předvybrané, nepamatuje se; packageLists jen vybrané jako pevné, automatický ve stavu při vytvoření; bez chráněných; poznámka jmenující chráněnou jménem nebo P-číslem vynechána; souhrn osoba jednou), src/ui/gift-tree-ui.ts (oddíl Upozornění v kroku 4, souhrn v kroku 6, Opravit v seznamu) · src/person-lists-data.ts withoutAgentWork · strings.ts giftTree.alert.head, kindGift, kindWork, count, omitted, autoSaved, note, none, noneLink, review, leftOut, noteHidden, personNotesHidden, fix · ZADANI_DEV_seznam-upozornit.md §13, §16 · dirigent:spec/189 K1.6, K1.7 -->
<!-- zdroj 3.37.0: app:001ec1a6 src/ui/gift-tree-ui.ts (krok 4 reliability), src/gift-memory.ts reliability, src/gift-package.ts · app:c87c1c87, b13eda85 src/gift-tree.ts giftSourcesTakenIds · strings.ts giftTree.pkg.reliability, reliabilityHint · dirigent:spec/167 §4 -->

<!-- zdroj: app:src/gift-package.ts giftFileNames (složka, Začít zde, aplikace, stránky, kniha, vějíř na osobu u páru, Pro jiné programy/Rodokmen.ged), buildGiftPackage, estimateGiftSize · src/gift-tree.ts defaultGiftParts · src/filenames.ts unicodeFileName · strings.ts giftTree.files, giftTree.pkg.part, partsH, photosH, bookSettings, fanLook, zipH, zipNote, review.fileName · test/vysledek-1126-app-093.md (ZIP rozbalený ditto, macOS unzip) · dirigent:spec/093 K5.2, K5.3 · režim prohlížení: app:539a937f src/export.ts buildFocusAppBlob viewMode: true, src/ui/gift-tree-ui.ts review.appBrowse, dirigent:spec/153 K2.1 · 3.35.0: app:d51df223 src/ui/gift-tree-ui.ts gift-house-stories (treeHasHouses, pages nebo book; book.dlg.houseStoriesLiving, houseStoriesLivingHint), pagesSettings → showBookDialog(pages), src/gift-package.ts (settings.photos: bez webových obrázků domů a obcí a bez houseShots; bookHouseDefaults finishedHouses), src/gift-memory.ts houseStoriesLiving · strings.ts gift.pagesSettings · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T8 -->
<!-- zdroj 3.36.0: app:5d6819d1 (čekání na fotky, waiting, Zrušit, bez fotek nečeká) · app:c3ba656e src/family-pages.ts (fotky svazků v odhadu, ne s chráněným žijícím partnerem) · app:3b9f2791, 9d1067f8, 5e23f5d3 · strings.ts photos.waiting · dirigent:spec/166 B-N11, D-a, N1, O3, B-N5, C33 · app:270291a6 -->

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
- **Ab App 3.36.0:** mit dem erweiterten Ausschnitt und mit der App oder GEDCOM im Paket hat die Fußzeile den Satz
  „Familien außerhalb des Stammbaums sind nur in der App und im GEDCOM, für weitere Forschung“; **Der Stammbaum in
  Zahlen** zählt ohne sie ([A7.9.7](#A7.9.7)).
- **Ab App 3.37.0:** mit eingeschalteter **Verlässlichkeit der Angaben** hat der Brief einen Abschnitt über die Marken
  („Bei den Angaben in der App, auf den Seiten und im Buch steht eine kleine Marke, die zeigt, wer hinter dem Wert
  steht.“) mit der Legende der Marken, die das Paket hat ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **Ab App 3.39.0:** mit einer gewählten Liste mit Hinweis ([A7.9.3](#A7.9.3)) hat der Brief den Abschnitt **Zum
  Ansehen empfohlen**: für jede Liste Symbol, Name und Notiz, dann höchstens 5 Personen mit Jahren, der Beziehung zum
  Beschenkten und der Notiz zur Person, der Name mit Link auf die Personenseite. Weitere Personen als „und N weitere
  in der App“, am Ende **In der App ansehen ›**. Ohne gewählte Liste gibt es den Abschnitt nicht.
- **Ab App 3.40.0:**
  - die Listen stehen in der Reihenfolge, die die schenkende Person gewählt hat ([A7.9.3](#A7.9.3)). Mit der App im
    Paket hat jede Liste den Link **Liste in der App ansehen ›**: er öffnet die App direkt in der Führung durch diese
    Liste, ohne Einstieg ([A11.11.6](A11-lists-of-people.md#A11.11.6));
  - neben der Karte der App und im gedruckten Teil steht der Abschnitt **In der App**: eine Person öffnet sich mit
    Tippen oder Klick, Karte, Zeitleiste, Fächer (und Häuser, wenn der Ausschnitt Häuser mit Nummer hat), die
    empfohlenen Listen unter ⭐ in der Leiste und dass sich dort nichts aus Versehen ändert; der Einstieg
    ([A9.9.4](A9-using-the-app.md#A9.9.4)) öffnet sich wieder im Menü **Aktionen**, am Telefon im Blatt **Mehr**.
- **App neuer als 3.41.0:** der Abschnitt hat auch die gewählten Listen von Häusern (höchstens 5 Häuser mit Notiz) und
  Materialien (nur die Anzahl). Mit der App im Paket hat jede Liste den Link **Diashow in der App ›**, der die App
  direkt in der Diashow der Liste öffnet ([A6.9](A6-views.md#A6.9)); eine Liste von Materialien nur, wenn sie
  mindestens ein Bild enthält.

<!-- zdroj seznamy domů a materiálů: app:a870f20d src/gift-cover.ts coverLists (plays: aspoň jeden obrázek), recommendSectionHtml, #play= · strings.ts giftTree.cover.recommendPlayGo · dirigent:spec/203 K3.3 -->
<!-- zdroj 3.40.0: app:dfa25986 src/gift-cover.ts (odkaz #tour=<seznam> jen s aplikací, pořadí dárce) · test gift-alerts-189.test.ts · app:06caefdd, 679f9aac src/gift-cover.ts inAppHtml (inApp1–inApp4, domy jen s domem s číslem, ⭐ jen se seznamem) · strings.ts giftTree.cover.recommendListGo, inAppH, inApp1, inApp2, inApp3, inApp4, browseStart.menuIntro -->
<!-- zdroj 3.39.0: app:3b635a9e src/gift-cover.ts recommendSectionHtml (COVER_LIST_PEOPLE 5, cardYears, alertRelations, alertPages, recommendMore jen s aplikací, recommendGo), src/gift-package.ts alertPages · strings.ts giftTree.cover.recommendH, recommendMore, recommendGo · ZADANI_DEV_seznam-upozornit.md §15 · dirigent:spec/189 K1.7 -->
<!-- zdroj 3.37.0: app:001ec1a6 src/gift-cover.ts (oddíl #znacky, outputLegendHtml) · strings.ts giftCover.marksLead · dirigent:spec/167 §4 -->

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
- **Ab App 3.36.0:** die Wahl des erweiterten Ausschnitts ([A7.9.7](#A7.9.7)) ist in den gemeinsamen
  Einstellungen; **Bearbeiten…** ändert sie für eine Person.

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
- **Ab App 3.36.0:** unter **Familien der Vorfahren bis** steht die Wahl **Erweitert – auch Personen außerhalb des
  Stammbaums für weitere Forschung** ([A7.9.7](#A7.9.7)). Die Familien außerhalb des Stammbaums gehen dann in **An
  Verwandte senden**, **App mit den Daten (HTML)**, **Datensicherung (JSON)** und **GEDCOM** (mit der Spur der
  Forschung); **Poster**, **Familienbuch**, **Verknüpfte Seiten** und **Personentabelle (CSV)** haben den Ausschnitt
  ohne sie.

<!-- zdroj: app:src/ui/import-export.ts showExportDialog (fokus), setExportPerson (hloubka z paměti daru), exportPersonCutIds (branches {}), renderExportScope (scope person jen aktivní strom), exportScoped, shareFromExportDialog, posterFromExportDialog, bookFromExportDialog (selection gift), exportPersonTreeJSON, exportTargetTreeApp (scopedExportData, defaultPersonId), openGiftFromExport · index.html data-person-ok · src/subtree.ts scopedExportData · strings.ts exportMenu.scopePerson, personPick, personFrom, personFull, *PersonDesc, familyPages.exportPages · dirigent:spec/093 K2.1–K2.4 -->

<a id="A7.9.7"></a>
### A7.9.7 Erweiterter Ausschnitt (Personen außerhalb des Stammbaums)

Die Wahl **Erweitert – auch Personen außerhalb des Stammbaums für weitere Forschung** fügt dem Ausschnitt
([A7.9.1](#A7.9.1)) die Familien hinzu, die die Forschung gefunden und noch nicht verbunden hat
([R10.4](R10-people-and-hypotheses.md#R10.4)), mit der Hypothese, wie sie sich verbinden. Sie ist für den, der die
Forschung fortsetzen wird. Standardmäßig ist sie aus; ohne sie ist der Ausschnitt derselbe wie bisher.

| Personen außerhalb des Ausschnitts | Mit der Wahl |
|---|---|
| eine Familie außerhalb des Stammbaums, die eine Verbindungshypothese einer Person des Ausschnitts nennt oder deren Hypothese eine Person des Ausschnitts nennt | ganz im Ausschnitt |
| eine solche Familie, im Stammbaum als verbunden gezeigt ([S3.5.1](S3-what-the-research-knows.md#S3.5.1)) | im Ausschnitt; die Spur der Forschung nennt die gezeigte Version |
| eine Familie außerhalb des Stammbaums, die keine Hypothese mit dem Ausschnitt verbindet | nein |
| Vorfahren der Partner und Personen, die nur über Partner verbunden sind | nein, wie ohne die Wahl |
| übrige Personen ohne Beziehung zum Ausschnitt | nein |

- **Eine Familie außerhalb des Stammbaums** sind Personen, die die Forschung als Familie außerhalb des Stammbaums
  führt, verbunden über Eltern, Kinder und Partner, nicht über Personen des Ausschnitts. Eine Hypothese nennt eine
  Person mit ihrer Nummer der Forschung (P…); eine Nummer, die zwei Personen haben, wird nicht verwendet. Eine Person,
  die schon im Ausschnitt ist, zählt einmal.
- **Angebot:** die Wahl erscheint nur, wenn sie mindestens eine Person hinzufügt, mit der Zahl („+ 12 Personen
  außerhalb des Stammbaums“). Ein Stammbaum ohne Forschung hat sie nicht.
- **Familien außerhalb des Stammbaums:** mit eingeschalteter Wahl hat der Schritt **Wer dazugehört** die Liste
  **Familien außerhalb des Stammbaums**. Bei jeder Familie stehen die Personen, die die Hypothese nennt, und
  „außerhalb des Stammbaums – mögliche Verbindung zu Josef Horák“; eine Familie, die mehrere Hypothesen nennen, führt
  alle Personen des Ausschnitts an. Angehakt = die Familie geht mit dem Stammbaum. In der Vorschau haben die Personen
  außerhalb des Stammbaums eine gestrichelte Karte mit dem Etikett „außerhalb des Stammbaums“; das Menü der Karte hat
  **Familie außerhalb des Stammbaums entfernen (N Personen)**. Eine abgehakte Familie bleibt abgehakt, auch nach dem
  Aus- und Einschalten der Wahl. Die Zusammenfassung des Ausschnitts im ersten Schritt fügt „(+ 12 außerhalb des
  Stammbaums)“ hinzu.
- **Die Spur der Forschung** (nur GEDCOM):
  - eine Person des Ausschnitts, deren Hypothese die Familie verbindet, bekommt eine Notiz (NOTE):
    „Forschungshypothese H… (offen) – Titel“, die Notiz der Hypothese, „Versionen: A – …; B – …“, „Mögliche
    Verbindung: Josef Horák“ und bei der gezeigten Version „Als verbunden angezeigt: Version B“; der Stand ist *offen*,
    *entschieden* oder *aufgegeben*;
  - eine Person der Familie außerhalb des Stammbaums, deren Hypothese eine Person des Ausschnitts nennt, bekommt
    „Familie außerhalb des Stammbaums (Forschung): mögliche Verbindung zu Josef Horák, Hypothese H…“;
  - neben den Notizen stehen die Marken der Forschung `_STROM_EDGE` und `_STROM_ISLAND`, nur mit den Hypothesen und
    Verbindungen. Aufgaben, Wartezeiten, Suchen und Arbeitsnotizen der Forschung kommen nicht in die Datei.
- **Der Schutz lebender Personen** gilt für die hinzugefügten Personen wie für die übrigen Lebenden des Ausschnitts
  (im Geschenk **Übrige Lebende** [A7.9.2](#A7.9.2), im Export die Wahl des Exports). Er geht der Spur vor: eine
  Verbindung zu einer geschützten lebenden Person bleibt nur in der Notiz, mit dem Namen, wie ihn die Datei schreibt
  (Initialen, „Lebende Person“ mit oder ohne Nachnamen), bei **Lebende weglassen** „lebende Person (ausgelassen)“. Die
  Marken der Forschung nennen nur Personen, die ihre Nummer in der Datei haben. Die Texte der Hypothesen schützt
  [S11.2](S11-protecting-living-people.md#S11.2).
- **Welche Ausgaben:** eine unbestätigte Verbindung darf im Buch, auf den Seiten, im Fächer und auf dem Poster nicht
  wie eine sichere Familie aussehen.

| Ausgabe | Familien außerhalb des Stammbaums |
|---|---|
| Geschenk: App, GEDCOM | ja |
| Geschenk: Seiten, Buch, Fächer, Begleitbrief | nein |
| Export: **An Verwandte senden**, **App mit den Daten (HTML)**, **Datensicherung (JSON)**, **GEDCOM** | ja |
| Export: **Poster**, **Familienbuch**, **Verknüpfte Seiten**, **Personentabelle (CSV)** | nein |

- **Der Begleitbrief** eines Pakets mit der App oder GEDCOM sagt es in der Fußzeile: „Familien außerhalb des
  Stammbaums sind nur in der App und im GEDCOM, für weitere Forschung“. **Der Stammbaum in Zahlen** zählt ohne sie
  ([A7.9.4](#A7.9.4)).
- **Gedächtnis:** die Wahl und die abgehakten Familien werden mit den Geschenkeinstellungen der Person oder des Paares
  gespeichert ([A7.9](#A7.9)). Der Export beginnt mit der Wahl aus dem letzten Geschenk dieser Person, sonst aus, und
  schreibt eine Änderung nicht in das Gedächtnis des Geschenks. Im Export gehen alle Familien außerhalb des
  Stammbaums mit; familienweise lassen sie sich nur im Assistenten entfernen. In Serie ([A7.9.5](#A7.9.5)) ist die Wahl
  in den gemeinsamen Einstellungen, und **Bearbeiten…** ändert sie für eine Person.
- **Grenzen:** die App liest die Marken der Forschung nur aus Dateien, die die Forschung geschrieben hat; aus dem
  GEDCOM eines Geschenks übernimmt sie sie beim Import nicht. Ab Forschung 1.41.0 übernimmt die Forschung die
  Hypothesen aus einer solchen Datei (`strom intake`, [R11.3.1](R11-material-from-the-user.md#R11.3.1)) und schreibt
  eine ebenso erweiterte Datei auch selbst ([S11.8.1](S11-protecting-living-people.md#S11.8.1)).
- **Bedienung:** der Assistent **Stammbaum verschenken…**, der Schritt **Wer dazugehört**: **Erweitert – auch
  Personen außerhalb des Stammbaums für weitere Forschung** unter **Familien der Vorfahren bis**, **Familien
  außerhalb des Stammbaums**, das Menü der Karte in der Vorschau; Export › **Was exportieren** › **Stammbaum einer
  Person…**: dieselbe Wahl unter **Familien der Vorfahren bis**.
- **Gilt seit:** App 3.36.0

<!-- zdroj: app:93007c71 src/gift-tree.ts GiftCut.extended, islandsOff, giftCutIds (bloodCutIds + islandFamiliesOf, jen included), islandFamiliesOf (edge.hypos joins/join přes refnIndex bez dvojích čísel; island.hypos join → osoba výřezu; rodina = ostrovní osoby přes rodiče, děti, partnery mimo výřez), giftTreeCut (kniha, stránky, vějíř, plakát), giftIslandCount, giftIslandsIn · src/privacy.ts stripResearchWork (hypotézy a ostrov zůstanou, úkoly, hledání, čekání pryč) · src/gift-research-trace.ts giftResearchTrace (NOTE head/variants/join/shown/island, _STROM_EDGE/_STROM_ISLAND jen s číslem v souboru, omitted) · src/gift-package.ts:499 (withRefs = rozšířený pro aplikaci a GEDCOM, treeRefs = giftTreeCut pro stránky, knihu, vějíř, list), :689 outsideTree (app || gedcom) · src/gift-cover.ts:524 C.outsideTree, giftFacts z data · src/ui/gift-tree-ui.ts giftExtendedChoice (jen islandAll > 0), giftIslandList, giftSetExtended (islandsOff zůstanou), menu O.menuRemove, previewModel offTree, giftSettingsRows outside.summary, shownJoinsOf · src/gift-memory.ts parseCut extended, islandsOff · src/gift-batch.ts giftOwnDiff · src/ui/import-export.ts exportPersonExtended (z paměti daru, setExportPersonExtended neukládá), exportPersonCut (bez islandsOff), exportScoped byBlood (CSV), bookFromExportDialog (selection gift), posterFromExportDialog, exportTargetTreeGedcom researchTrace · index.html export-person-ext (hidden bez výzkumu) · src/ged-parser.ts:4559 (_STROM_* jen se SOUR STROM_RESEARCH) · strings.ts giftTree.outside.*, giftTree.trace.*, giftTree.cover.outsideTree · dirigent:spec/163 K1.1–K1.6, K2.1, K2.2 · dirigent:prace/1202-app-163-rozsireny-vyrez, 1203-app-163-vyrez-opravy -->

<a id="A7.10"></a>
## A7.10 An Verwandte senden

**An Verwandte senden** speichert den Stammbaum (ganz, einen Zweig, den Stammbaum einer Person oder eine Liste von
Personen) als eine HTML-Datei mit der App, die ein Familienmitglied im Browser öffnet, ergänzt und zurücksendet. Den
Schutz der Lebenden in der Datei beschreibt [S11.4](S11-protecting-living-people.md#S11.4), das Zusammenführen der
Antwort [A8.5.2](A8-merging-trees.md#A8.5.2).

| Wer | Was sich senden lässt | Beschreibung |
|---|---|---|
| Eigentümer des Stammbaums | ganzer Stammbaum, Zweig, Stammbaum einer Person, Liste von Personen; **Nur die Änderungen** für eine frühere Freigabe | [A7.10.1](#A7.10.1) |
| Eigentümer und Familienmitglied | Fotos verkleinert, in voller Größe oder keine; Dateigröße vorab | [A7.10.2](#A7.10.2) |
| Familienmitglied, das die Datei erhalten hat | **Nur die Änderungen** oder **Der ganze Stammbaum** zurück | [A7.10.3](#A7.10.3) |

- **Bedienung:** App: **Export…** › **An Verwandte senden**; beim Familienmitglied die Leiste über dem Stammbaum ›
  **Die Datei zurücksenden**.
- **Gilt seit:** App 1.6.0 (Änderungspaket 1.8.0); Freigabe unter einem Namen, Fotos und Zurücksenden App 3.38.0

<!-- zdroj 3.38.0: app:d3d493ae, 36b8c870, 37685130, f3ed60e3 src/ui/share-ui.ts showShareDialog, renderShareChoices, renderShareBack · index.html share-modal · strings.ts share.dialogTitle, scopeLabel, collabSend, backTitle · CHANGELOG.cs.md 3.38.0 „Poslat rodině a zpět“ · dirigent:spec/179 K1.1–K5.3 · dirigent:prace/1210-app-179-poslat-rodine-2 -->

<a id="A7.10.1"></a>
### A7.10.1 Geteilt mit und nur die Änderungen

Jede Freigabe merkt sich der Stammbaum. Die Freigabe des ganzen Stammbaums muss dann beim nächsten Mal nicht wieder
ganz gehen: es genügt eine Datei mit den Änderungen seit der letzten Datei, die das Familienmitglied erhalten hat.

- **Geteilt mit** (freiwillig): die Freigabe wird unter diesem Namen gespeichert („Die Freigabe wird unter diesem
  Namen gespeichert; beim nächsten Mal lassen sich nur die Änderungen senden.“). Ohne Namen heißt sie nach dem Datum
  („Freigabe vom 3.12.“). Der Stammbaum merkt sich höchstens 50 Freigaben, die älteste geht zuerst.
- **Was gesendet wird** hat unter den Möglichkeiten ganzer Stammbaum, Zweig und Person die Gruppe **Nur die Änderungen
  seit einer früheren Freigabe**: für jede Freigabe eine Zeile „Nur die Änderungen für Marie · 3.12. · Der ganze
  Stammbaum“. Eine Freigabe, für die nur die ganze Datei geht, ist dort inaktiv („Marie · 3.12. · nur die ganze
  Datei“).
- **Wann nur die Änderungen gehen:** bei einer Freigabe des ganzen Stammbaums, deren Stand (die Daten, wie sie
  hinausgingen) im Gerät gespeichert ist und deren Schutz der Lebenden bekannt ist. Die Freigabe eines Zweigs, des
  Stammbaums einer Person oder einer Liste geht nur ganz. Den gespeicherten Stand hält der Stammbaum für die letzten
  5 gespeicherten Dateien; eine Freigabe mit älterem Stand geht nur ganz („… lassen sich nicht nur die Änderungen
  senden: Der Stand dieser Freigabe ist nicht mehr gespeichert. Die ganze Datei wird gesendet.“). Bei eingeschalteter
  Verschlüsselung und gesperrter Sitzung wird der Stand nicht gespeichert.
- **Satz unter der Auswahl:** „Seit der Freigabe vom 3.12. geändert: … (0,4 MB). Die Datei kommt in den Stammbaum
  aus der Freigabe vom 3.12.“; hat sich nichts geändert („Seit der Freigabe vom 3.12. hat sich nichts geändert.“),
  bleibt die Schaltfläche zum Speichern inaktiv. Die Änderungen werden gegen die letzte Datei derselben Freigabe
  berechnet (die erste Freigabe oder die letzte Datei mit Änderungen).
- **Schutz:** die Änderungsdatei geht mit demselben Schutz wie die Freigabe („Derselbe Schutz wie bei der Freigabe
  vom 3.12.: {Stufe}. Wird nicht neu gewählt.“). Seit der Freigabe hinzugefügte Personen gehen ebenso geschützt,
  nie vollständig.
- **Angebot:** ist der ganze Stammbaum gewählt und steht im Feld **Geteilt mit** der Name einer Freigabe, für die nur
  die Änderungen gehen, bietet der Dialog „An Marie lassen sich nur die Änderungen seit 3.12. senden (0,4 MB).“ mit
  der Schaltfläche **Nur die Änderungen senden** an.
- **Frühere Freigaben (N):** die Liste der Freigaben mit Datum, Umfang, Schutz und der Angabe, ob die Änderungen
  gehen. **Umbenennen** ändert den Namen an Ort und Stelle (Enter oder Verlassen des Feldes speichert den Namen, Esc
  nimmt ihn zurück). **Eintrag löschen** fragt nach: „Die Freigabe „Marie“ verschwindet mit ihrem gespeicherten Stand
  aus der Liste; danach lässt sich nur die ganze Datei senden. Eine Antwort auf ihre Datei wird weiterhin erkannt.“
- **Datei** heißt `{Stammbaum}-{Geteilt mit}.strom-changes.json` (**Änderungsdatei speichern**) und hat kein
  Passwort; das Feld **Geteilt mit** gibt es dabei nicht. Nach dem Speichern ist der nächste Stand der Freigabe der
  Stammbaum, wie er in der Datei hinausging.
- **Beim Familienmitglied:** die Änderungsdatei kommt nur in den Stammbaum, der aus dieser Freigabe entstand, und nur
  einmal; erneut geöffnet sagt sie „Diese Änderungen sind bereits im Stammbaum — nichts zu übernehmen.“ Die Datei
  einer anderen Freigabe desselben Absenders öffnet das Fenster **Diese Änderungen gehören zu einer anderen Freigabe**
  („Die Änderungsdatei von Marie schließt an die Freigabe vom 3.12. an, aus der dieser Stammbaum nicht stammt. …“)
  nur mit einer Schaltfläche zum Schließen. Eine Person, die das Familienmitglied selbst hinzugefügt hat und die
  geschützt (Initialen, Jahr) zu ihm zurückkommt, ergänzt nur, was sein Stammbaum nicht hat; seine Angaben
  überschreibt sie nicht.
- **Bedienung:** **An Verwandte senden**: **Geteilt mit**, **Was gesendet wird**, **Frühere Freigaben (N)** ›
  **Umbenennen**, **Eintrag löschen**.
- **Gilt seit:** App 3.38.0

<!-- zdroj 3.38.0: app:d3d493ae, 36b8c870 src/ui/share-ui.ts renderShareChoices (optgroup changesGroup, changesFor, wholeOnly), renderShareEarlier, startShareRename (Enter/Escape/blur), deleteShareRecord, renderShareScopeSum (changesSince, changesNone → btn.disabled, noBaseline, suggestChanges), submitShareDialog recordShare (každé sdílení; bez jména unnamedShare) · src/tree-manager.ts recordShare (SHARED_EXPORT_IDS_KEPT 50), renameShare, deleteShare (sharedExportIds zůstává) · src/share-owner.ts listShareChoices (scope ≠ whole → jen celý; noBaseline; privacyUnknown), ownerChangePreview (buildProtectedChangePacket addedWhole: false; empty bez heldBack), ownerChangeFileName, advanceShareBaseline, findPacketTarget (otherShare), ownerPacketTaken · src/share-baselines.ts MAX_BASELINES_PER_TREE 5, enforceRetention, pruneShareBaselines, saveBaselineJson (šifrování zamčené → neuloží) · 12bbe53a src/share-diff.ts applyThreeWay mergeObject fill · strings.ts share.recipientLabel, recipientHint, unnamedShare, changesGroup, changesFor, wholeOnly, changesSince, changesNone, samePrivacyAs, suggestChanges, suggestChangesBtn, noBaseline, earlier, rename, deleteRecord, deleteRecordConfirm, recordMeta, saveChanges, shareDiff.alreadyApplied, otherShareTitle, otherShare · dirigent:spec/179 K3.1 -->

<a id="A7.10.2"></a>
### A7.10.2 Fotos und Dateigröße

Fotos sind das Schwerste in der Datei. Der Dialog nennt die Dateigröße, noch bevor er die Datei erstellt.

- **Fotos:** **Verkleinert** (Standard), **Volle Größe**, **Ohne Fotos**. Verkleinert: ein Bild, dessen längere
  Seite über 1600 px liegt, kommt als JPEG mit einer längeren Seite von 1600 px in die Datei; PDF und andere
  Dokumente gehen, wie sie sind. Der Stammbaum des Eigentümers ändert sich nicht, verkleinert wird nur die Kopie in
  der Datei. Der Ausschnitt des Porträts passt auch auf das verkleinerte Foto. Der Dialog merkt sich die letzte Wahl.
- **Größe:** „Die Datei wird etwa 12 MB groß (App …, Daten und 85 Fotos …).“; bei Zweig, Person und Liste nur die
  Fotos der Personen des Ausschnitts („… Nur Fotos der Personen dieses Ausschnitts.“). Während der Berechnung „Die
  Größe wird ermittelt…“.
- **Über 20 MB:** „Die Datei hat etwa 27 MB; per E-Mail kommt sie womöglich nicht an.“ mit den Schaltflächen **Fotos
  verkleinern** (bei Fotos in voller Größe) und **Ohne Fotos**, bei einer Freigabe, für die nur die Änderungen gehen,
  auch **Nur die Änderungen senden**. Speichern lässt sich die Datei trotzdem.
- **Die Änderungsdatei** trägt nur neue und geänderte Fotos („Nur neue und geänderte Fotos: 3 Fotos, verkleinert.“),
  mit **Ohne Fotos** keine („Neue und geänderte Fotos kommen nicht in die Datei.“). Die verkleinerte Kopie eines
  Fotos, das sich im Stammbaum nicht geändert hat, ist keine Änderung.
- **Quellenbilder,** die nur in der Forschung sind, trägt die Datei nicht ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- **Bedienung:** **An Verwandte senden** › **Fotos**; beim Familienmitglied beim Zurücksenden ebenso.
- **Gilt seit:** App 3.38.0

<!-- zdroj 3.38.0: app:37685130, 12bbe53a src/share-photos.ts shrinkMediaForShare (ATTACHMENT_MAX_SIDE 1600, JPEG, shrunkFrom, PDF beze změny, strom beze změny), sharePacketMedia (jen nové a změněné; zmenšená kopie není změna), estimateShareData, SHARE_SIZE_WARN_BYTES 20 MB, shareSizeText · src/attachments.ts ATTACHMENT_MAX_SIDE · src/settings.ts getSharePhotos (výchozí small, poslední volba) · src/ui/share-ui.ts renderSharePhotos, onSharePhotosChange, showSharePacketPhotos, size line (sizeWarn + shrinkPhotos jen u full, noPhotos ne u none) · strings.ts share.photosLabel, photosSmall, photosFull, photosNone, sizeSummary, sizeScoped, sizeCounting, sizeWarn, shrinkPhotos, noPhotos, packetPhotos, packetPhotosNone, packetPhotosOff · dirigent:spec/179 K4.1 -->

<a id="A7.10.3"></a>
### A7.10.3 Zurücksenden

Ein Familienmitglied, das die Datei erhalten hat, sendet sie mit der Schaltfläche **Die Datei zurücksenden** in der
Leiste über dem Stammbaum zurück. Das Fenster **Zurücksenden: {Absender}** hat zwei Möglichkeiten und fragt nicht
nach dem Schutz.

| Möglichkeit | Was hinausgeht |
|---|---|
| **Nur die Änderungen** (Standard) | eine Änderungsdatei seit dem Eingang; die Zeile „Seit dem Eingang: 0,4 MB“ |
| **Der ganze Stammbaum (etwa 12 MB)** | der ganze Stammbaum als eine Datei; „Nur wenn sich die Änderungen nicht senden lassen, z. B. für eine ältere App auf der anderen Seite.“ |

- **Der Satz oben** sagt, was hinausgeht: „Die Datei enthält 2 neue Personen, 1 geänderte Person und 3 Fotos
  (0,4 MB) und kommt in den Stammbaum, aus dem die Freigabe stammt.“; beim ganzen Stammbaum „Der ganze Stammbaum geht
  als eine Datei, etwa 12 MB. Die Datei öffnet sich auch in einer älteren App; die zurückgesendete Datei kommt über
  den Zusammenführungs-Assistenten in den Stammbaum.“ Ohne Änderungen: „Seit dem Eingang hat sich nichts geändert.“,
  und die Schaltfläche bleibt inaktiv.
- **Schutz:** wird nicht gewählt, und der Standard aus den **Einstellungen** gilt nicht. Lebende, die die Freigabe
  schützte, bleiben geschützt wie in der erhaltenen Datei; vom Familienmitglied hinzugefügte Personen gehen
  vollständig. Schützte die Freigabe Lebende, sagt es das Fenster: „Geschützte lebende Personen bleiben geschützt wie
  in der erhaltenen Datei; hier hinzugefügte Personen gehen vollständig mit.“ Gilt für beide Arten der Datei
  ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Fotos** wie in [A7.10.2](#A7.10.2). Ein Passwort lässt sich nur beim ganzen Stammbaum eingeben; die
  Änderungsdatei hat kein Passwort.
- **Ohne den Stand des Eingangs** (Stammbaum aus einer älteren Version, gelöschter Stand): „Der Stand, in dem der
  Stammbaum ankam, wurde nicht gefunden; der ganze Stammbaum geht mit.“
- **Bedienung:** Leiste über dem Stammbaum › **Die Datei zurücksenden** › **Nur die Änderungen** (**Datei mit den
  Änderungen speichern**) / **Der ganze Stammbaum**.
- **Gilt seit:** App 3.38.0

<!-- zdroj 3.38.0: app:f3ed60e3, 12bbe53a src/ui/share-ui.ts renderShareBack (backTitle, dlaždice changes/whole, fotky pod rozsahem), renderShareBackTexts (backSummary, backWholeSummary, backNothing → btn.disabled, backCounting), refreshShareScopeOption (bez baseline jen whole, backNoBaseline), submitShareDialog (keepFull addedSinceShare, heldBack) · src/share-owner.ts relativeBackPacket (ochrana sdílení, ne Nastavení; neznámá → data jak přišla, přidaní celí) · strings.ts share.collabSend, backTitle, backChanges, backChangesSize, backWhole, backWholeWhy, backSummary, backWholeSummary, backKeep, backNoBaseline, backNothing, backSave · dirigent:spec/179 K1.1–K1.3 -->
