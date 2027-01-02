<a id="A6"></a>
# A6 Ansichten und Auswahl der Personen

Wie die Strom-App auswählt, welche Personen sie zeigt, und wie die einzelnen Ansichten sie zeigen. Beschrieben wird
die App 3.21.2. Änderungen aus einer neueren Version tragen deren Nummer.

Eine Ansicht ist eine andere Lesart **desselben Umfelds der zentralen Person**. Das Umfeld bestimmen die zentrale
Person (die angeklickte) und die Tiefe **Vorfahren** und **Nachkommen**. Familie, Nachkommen, Zeitleiste und Karte zeigen
dasselbe Umfeld der zentralen Person. Der Fächer berechnet Vorfahren und Nachkommen selbst nach der Zahl der
Generationen ([A6.4](#A6.4)). Die Tabelle zeigt den ganzen Stammbaum ([A6.7](#A6.7)),
ab App 3.30.0 auch nur eine Personenliste ([A6.7.19](#A6.7.19)).
Ab App 3.31.0 hat das Fenster außerdem eine **Auswahl**: eine benannte Gruppe von Personen (Stammlinie, Vorfahren oder
Nachkommen einer Person, Forschungslinie, Personenliste), die Familie, Nachkommen und Fächer hervorheben und die Karte
allein zeigt ([A6.6](#A6.6)).
Am Computer lässt sich jede Ansicht auch in einem eigenen Fenster öffnen ([A6.8](#A6.8)).

Ansichten: **Familie**, **Nachkommen**, **Zeitleiste**, **Fächer**, **Karte**, **Tabelle**.

<!-- zdroj: app:src/types.ts:1237 ViewMode · strings.ts viewModeSwitch.* · Tabulka od aplikace 3.27.0 (viewModeSwitch.table) -->

<a id="A6.1"></a>
## A6.1 Umfeld der zentralen Person in der Ansicht Familie

Die Ansicht Familie zeigt die zentrale Person in ihrer Familie, nicht den ganzen Stammbaum.

- Zum Umfeld gehören:
  1. die zentrale Person und alle ihre Partner;
  2. ihre Nachkommen bis zur Tiefe **Nachkommen**, mit Partnern;
  3. die direkten Vorfahren über beide Eltern bis zur Tiefe **Vorfahren**;
  4. Geschwister, auch Halbgeschwister (ihr anderer Elternteil kommt nicht hinzu), mit Partnern und Nachkommen bis
     zur Tiefe Nachkommen;
  5. Tanten und Onkel (Geschwister der Eltern) mit Partnern;
  6. Cousins und Cousinen, also Kinder der Tanten und Onkel, die in deren Partnerschaft erfasst sind, mit
     Nachkommen bis zur Tiefe Nachkommen.
- **Grenzen:** Vorfahren eines Partners der zentralen Person kommen nie ins Umfeld. Wer nicht zum Umfeld gehört,
  bleibt im Stammbaum, die Ansicht zeigt ihn nur nicht; eine neue zentrale Person zeigt ihn.
- **Tiefe:** nach der Wahl einer neuen zentralen Person stehen Vorfahren und Nachkommen auf der größten Tiefe, die der
  Stammbaum bei dieser Person hat. Das Angebot reicht von 1 bis zu dieser größten Tiefe. Kinder eines Partners aus
  einer anderen Partnerschaft fügen eine Generation nach unten hinzu.
- **Bedienung:** Klick auf die Personenkarte; Auswahl **Vorfahren** und **Nachkommen** in der Leiste der Ansicht.
- **Gilt seit:** App 1.0.0
- **Ab App 3.33.0:** im Ansichtsmodus öffnet ein Klick auf die Karte das Lesedetail der Person statt des Menüs der
  Person, und leere Karten „?“ werden nicht gezeichnet, außer der zentralen Person und einem „?“, an dem ein
  gezeigtes Kind hängt ([A9.9](A9-using-the-app.md#A9.9), [A9.9.1](A9-using-the-app.md#A9.9.1)).
- **Ab App 3.36.0:** ein geschätztes Jahr ist auf den Karten (normale, ausführliche und eigene Karte, auch auf dem
  Poster), in den Jahren unter dem Namen und im Fächer kurz wie jedes andere Jahr: „~1880“, „<1798“, „>1919“. Ein
  ganzes Datum steht in Worten in der Sprache der App („12. März 1860“, „um 1880“). Jede Person, die die Regel der
  Lebenden ([S11.1](S11-protecting-living-people.md#S11.1)) nicht für lebend hält, hat das Zeichen †, gleich wie in
  der Zeitleiste, in der Tabelle und in den Ausgaben; vorher galt es nach 120 Jahren.
- **Ab App 3.38.0:** Jahre auf der Karte, von denen eines ein Zeitraum ist, tragen die Zeichen * und †:
  „* 1925–1928 † 2001“, auf einer schmalen Karte gekürzt „*1650–55 †1720–25“. Die übrigen bleiben „1841 – 1922“,
  „* 1958“ (lebend) und „1841 †“. Ein geschätztes Jahr schreibt die Karte in Worten wie der Änderungsverlauf: „um
  1855“, „vor 1919“, „nach 1919“ (normale Karte, Jahre der ausführlichen Karte, Datumszeile der eigenen Karte in der
  Form eines Jahres, auch das Bild des Stammbaums). In eine schmale Zeile kommen kurze Wörter („um 1855 – v. 1919“),
  und reichen auch die nicht, wird die Zeile um ganze Daten gekürzt („um 1855 – …“): kein Wort bleibt ohne Jahr, und
  mindestens ein Jahr bleibt. Personenlisten und Fächer schreiben weiter Zeichen („~1855“, „>1919“); ein Zeitraum
  bleibt „1925–1928“.
- **Ab App 3.44.0:** ein großer Stammbaum wird anders gezeichnet als ein kleinerer: [A6.1.9](#A6.1.9).

<!-- zdroj 3.44.0: app:2d8e3a3be src/card-drawing.ts -->
<!-- zdroj 3.38.0: app:1013bcd3 src/card-fields.ts CardYearForm, cardQualifiedYear, cardYear, cardDate, cardYearsCuts, cardYears · src/renderer.ts (cardYearsCuts u řádku let) · src/export-image.ts · src/fan-labels.ts beze změny (shownYear) · src/ui/person-lists-ui.ts, person-list-*.ts (form 'signs') · strings.ts card.dateWords · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p2 -->
<!-- zdroj 3.38.0: app:2e1924eb src/card-fields.ts cardLifeYears, shortenYearRanges · src/renderer.ts metaYears · dirigent:prace/1210-app-ux-opravy Z9 -->
<!-- zdroj 3.36.0: app:c638b6a2 src/dates.ts shownYear, lifeYears · src/card-fields.ts, src/fan-labels.ts, src/person-page.ts (formatFlexDate) · app:0231a5b6 src/privacy.ts presumedDeceasedSet (livingPersonIds, 110 let místo 120), src/renderer.ts:5343 · dirigent:spec/166 C18, C10, K2.8 -->
<!-- zdroj: app:src/layout/pipeline/1-select-subgraph.ts selectSubgraph · src/layout/pipeline/index.ts:962 includeSpouseAncestors: false · src/renderer.ts:719 computeTreeLayout, setFocus (maxGenerations) · src/focus-depth.ts maxAncestorDepth, maxDescendantDepth · strings.ts focus.ancestorsLabel, focus.descendantsLabel · 3.33.0: app:1781fd61 src/layout/pipeline/placeholders.ts standInPartner(browse), dropLeafPlaceholders, a39839fe src/ui/context-menu.ts → person-read-ui.ts showPersonReadDetail -->

<a id="A6.1.1"></a>
### A6.1.1 Standardperson und -ansicht

Womit sich der Stammbaum öffnet, bestimmt die Stammbaum-Einstellung **Standardperson und -ansicht**.

| Auswahl | Möglichkeiten |
|---|---|
| Person | **Zuletzt fokussiert** · **Bestimmte Person:** (ausgewählt) |
| Ansicht | **Familie** · **Zuletzt verwendet** (auf diesem Gerät) |

- **Grenzen:** ohne Einstellung öffnet sich der Stammbaum bei der ersten Person des Stammbaums. Ein Neuladen der Seite
  behält Stammbaum, Ansicht und zentrale Person.
- **App neuer als 3.41.0 (Forschung neuer als 1.46.0):** bei einem Stammbaum mit Forschung ist die erste Person des
  Stammbaums die Hauptperson der Forschung. Die App übernimmt sie beim Laden aus der Forschung und beim Verfolgen von
  selbst, ohne Frage und ohne Schritt **Rückgängig**, nur wenn der Stammbaum mit der Forschung übereinstimmt.
  **Bestimmte Person:** und **Zuletzt fokussiert** gelten weiter.
- **Bedienung:** Verwaltung der Stammbäume, beim Stammbaum **Standardperson und -ansicht**.
- **Gilt seit:** Standardperson App 1.0.0; Wahl der Ansicht und Neuladen der Seite App 3.21.0

<!-- zdroj: app:src/renderer.ts:1178 findDefaultFocusPerson, getStartupFocus · strings.ts treeManager.defaultPersonViewTitle, focus.defaultPersonLastFocused, focus.defaultPersonSpecific, focus.defaultViewFamily, focus.defaultViewLast · CHANGELOG.cs.md 3.21.0 -->

<a id="A6.1.2"></a>
### A6.1.2 Abstände: Normal und Dicht

Die Einstellung **Abstände** bestimmt die Lücken zwischen den Karten und zwischen den Generationen in den Ansichten
Familie und Nachkommen. **Dicht** macht sie kleiner, damit mehr Personen auf den Bildschirm passen. **Normal** ist der
Standard, auch auf dem Telefon.

| Lücke | Normal | Dicht |
|---|---|---|
| zwischen Karten nebeneinander | 31 px | 20 px |
| zwischen Generationen | 80 px | 48 px |
| zwischen Partnern | 18 px | 14 px |

- Nach dem Umschalten wird der Stammbaum sofort neu gezeichnet und bleibt bei derselben Person: bei der Karte der
  zentralen Person, wenn sie ganz im Bild ist, sonst bei der Karte, die der Mitte am nächsten ist. Ebenso verhält sich
  der Stammbaum nach einer Änderung von **Kartendetail**.
- **Ehefolge:** bei Dicht steht statt der Marke „1. ∞ 1866“ nur ein kurzes „∞ 1“ am Rand der Karte, also die
  Stelle dieser Ehe in der Folge. Die ganze Reihenfolge zeigt eine Blase (mit der Maus, der Tastatur und durch Tippen).
  Eine Marke, die an der Karte keinen Platz hat, wird nicht gezeichnet.
  Ab App 3.33.0 gilt auch die von Hand gesetzte Reihenfolge der Ehen ([A6.1.7](#A6.1.7)).
- **Export:** der Posterexport hat eine eigene Einstellung **Abstände** (nach dem Papierformat und der Ausrichtung).
  Weicht sie vom Bildschirm ab, werden Bild, Poster und PDF in Blättern mit den gewählten Abständen neu angeordnet,
  mit derselben Auswahl der Personen und denselben Karten; der Bildschirm ändert sich nicht. Unter jeder Möglichkeit
  steht die Zahl der Blätter („26 Blätter A4“), wenn sich die Zahlen unterscheiden. Der Druck (Strg+P) nimmt die
  Abstände des Bildschirms.
- **Grenzen:** die Einstellung gehört zum Gerät und wird nicht mit dem Stammbaum gespeichert. Zeitleiste, Fächer, Karte
  und Tabelle haben eine eigene Anordnung, die Einstellung betrifft sie nicht; der Posterexport aus dem Fächer und der
  Zeitleiste hat keine Zeile **Abstände**.
- **Bedienung:** **Einstellungen** → **Personenkarte** → **Abstände** (nach **Kartendetail**): **Normal** ·
  **Dicht**. Auf einem kleinen Bildschirm ohne Kompakt-Karte steht unter der Einstellung „Auf einem kleinen Bildschirm
  hilft auch die Kompakt-Karte.“ Export: **Poster exportieren** → **Abstände**.
- **Gilt seit:** App 3.27.0

<!-- zdroj: app:src/types.ts TreeSpacing, DEFAULT_LAYOUT_CONFIG (31/80/18), DENSE_LAYOUT_CONFIG (20/48/14), layoutConfigFor · src/settings.ts getTreeSpacing/setTreeSpacing (treeSpacing), getPosterSpacing/setPosterSpacing (posterSpacing), výchozí normal · src/renderer.ts:804 STANDALONE_VIEWS (timeline, fan, map, table), getPosterLayout({spacing}), kotva překreslení (ústřední karta celá v obraze, jinak nejbližší středu; i při změně typu karty) · src/marriage-order.ts (husté: „∞ N“ na okraji karty, bez místa se nekreslí) · src/ui/export-image-ui.ts (řádek za formátem a orientací, skrytý u vějíře a časové osy, sheetsCount) · strings.ts spacing.label, normal, dense, desc, scope, scopeExport, smallHint, marriageOrder.short, poster.menu, poster.sheetsCount, settings.groupCard, cardDensity.settingLabel · commity 68b9dde4, 03918007, 928db183, e2891a8a · spec 069 K1.1, K3.1 -->

<a id="A6.1.3"></a>
### A6.1.3 Kinder und Geschwister auf einmal

In der Ansicht Familie lassen sich mit einem Schritt an Ort und Stelle die Kinder der Person und die Geschwister der
Person und ihrer Vorfahren zeigen. Fokus, Tiefe und Zoom bleiben, die Karte der Person steht an derselben Stelle des
Bildschirms.

- **Wer hinzukommt:**
  - die Kinder der Person (nicht die Enkel);
  - die Geschwister der Person und jedes ihrer Vorfahren, der in der Ansicht ist und dessen Eltern in der Ansicht sind.
    Die oberste Reihe der Tiefe **Vorfahren** wird nicht aufgeklappt (ihre Geschwister brächten eine neue Generation,
    das ist Aufgabe der Tiefe); bei ihr bleibt „▸ Eltern“;
  - Geschwister sind die Kinder der Eltern in der Ansicht aus allen Ehen, wie beim einzelnen „Geschwister hier
    zeigen“. Mit den Kindern kommen ihr anderer Elternteil, die Partner, die die Ansicht mit ihnen zeichnet, und das,
    was die Tiefe **Nachkommen** unter ihnen hält.
- **Anzahl +n:** wie viele Karten der Schritt hinzufügt; sie berechnet dieselbe Anordnung wie die Ansicht, sodass
  nach dem Schritt genau n Karten hinzukommen. Sie wird nach jedem Zeichnen neu gezählt.
- **Grenzen:**
  - der Schritt ist eine Anordnung, ein Schritt im Verlauf und ein Schritt von **Gezeigte ausblenden · n** (n + 1).
    Rückgängig machen ihn **Zurück** im Verlauf, **Gezeigte ausblenden** (nimmt alles Gezeigte zurück) oder dieselbe
    Wahl noch einmal („Kinder und Geschwister zuklappen“);
  - an den betroffenen Karten stehen die Reiter „▾ Kinder“ und „▾ Geschwister“, und einzelne Familien lassen sich
    weiter einzeln zuklappen;
  - eine neue Person im Fokus, eine andere Ansicht oder ein anderer Stammbaum heben den Schritt auf. Eine Änderung
    der Tiefe **Vorfahren** oder **Nachkommen** beendet alle Schritte „auf einmal“: ihre Karten verschwinden,
    einzeln gezeigte Familien bleiben, und die Wahl bietet das „+n“ der neuen Tiefe an;
  - über 150 Personen fragt die App zuerst in einer Blase: „n Personen kommen hinzu“, „Der Baum wird etwa
    k Bildschirmbreiten breit. Der Zoom bleibt.“ (k aus der tatsächlichen Anordnung beim jetzigen Zoom, aufgerundet)
    und die Schaltflächen **Aufklappen +n**, **Nur 2 Vorfahrengenerationen +m** (nur die Geschwister der Person, der
    Eltern und der Großeltern; fehlt, wenn m gleich n oder 0 ist) und **Abbrechen**. Esc, ein Klick daneben oder eine
    Änderung der Fenstergröße = Abbrechen. Bis 150 Personen ohne Frage.
- **Bedienung:** App, Ansicht Familie:
  - die Leiste der Ansicht, gleich nach der Auswahl **Vorfahren** und **Nachkommen**: **Kinder & Geschwister +n** für
    die Person im Fokus. Ein eingeschalteter Schritt zeigt ✓, und ein Klick nimmt ihn zurück; gibt es nichts
    hinzuzufügen, ist die Wahl gedämpft („Alle Kinder und Geschwister sind schon sichtbar“). Auf dem Tablet Symbol
    und „+n“; passt sie nicht in die Leiste, weicht sie (das Menü der Person hat sie weiter). Das Telefon hat die Wahl
    in der Leiste nicht;
  - das Menü der Person (bei Berührung das untere Feld der Person) unter den Zeilen, die Eltern, Geschwister und
    Kinder an Ort und Stelle zeigen: **Kinder und Geschwister aufklappen · +n** mit der Unterzeile „Kinder der Person,
    Geschwister der Person und ihrer Vorfahren“, nur wenn es etwas hinzuzufügen gibt; solange der Schritt der Person
    steht, **Kinder und Geschwister zuklappen**. Bei der Person im Fokus ist es derselbe Schritt wie in der Leiste.
- **Gilt seit:** App 3.28.0

<!-- zdroj: app:f5d56ed3 src/bulk-family.ts collectBulkFamily (childrenOf osoba; siblingsOf osoba a předci v pohledu s rodiči v pohledu; maxGeneration), bulkParents, bulkNewIds (drawnPersonIds, kroky 1–5 pipeline), BULK_CONFIRM_ABOVE 150, BULK_TWO_GENERATIONS 2 · src/renderer.ts bulkFamilyPlan (jen family), bulkFamilyState (offer/on/none), bulkFamilyScreens (ceil šířka × zoom / plátno), showBulkFamily → showChildrenOf (jeden krok historie, zoom beze změny, kotva), undoBulkFamily, bulkStepOf (jen při stejné hloubce), forgetBulkSteps při změně hloubky, resetChildrenShown při změně fokusu, pohledu, stromu, hiddenShownCount (+1 za krok) · src/ui/bulk-family-ui.ts confirmBulkFamily (Esc, klik vedle, resize = zrušit; two jen m > 0 a m ≠ n), runBulkFamily, updateBulkFamilySwitches (title treeTip/menuOff/treeNone, aria-disabled) · src/ui/context-menu.ts bulkFamilyRows (offer: menu, +n, menuSub; on: menuOff) · src/ui/toolbar-fit.ts (tablet: přepínač ustoupí před hledáním, f5d56ed3) · index.html button.bulk-family (telefon skrytý) · strings.ts bulk.*, menu.showChildrenHere, showSiblingsHere, focusBar hideAllShown, history back · app 2eb013ba, cecea43f, 8dc34565, f5d56ed3 · dirigent:prace/1113-app-drobnosti-1112 · ZADANI_DEV_drobnosti-1112 §3 -->

<a id="A6.1.4"></a>
### A6.1.4 Foto auf der Karte

Die Einstellung **Foto auf der Karte** bestimmt Größe und Form des Fotos der Person auf der Karte im Stammbaum. Die
Standardwerte **Klein** und **Kreis** lassen die Karte wie bisher.

| | **Klein** | **Mittel** | **Groß** |
|---|---|---|---|
| Karte **Normal** | 188 × 64 px | 200 × 64 px | 236 × 96 px |
| Foto auf der Karte **Normal** | 34 px | 48 px | 80 px |
| Foto im Kopf der Karte **Detailliert**, **Matrikel**, **Eigene** | 30 px | 44 px | 72 px |

- Eine größere Karte gibt es nur in einer Ansicht, in der mindestens eine gezeigte Person ein Foto hat. Karten ohne
  Foto sind in dieser Ansicht gleich breit, mit kleinen Initialen, und die Namen einer Reihe stehen auf derselben
  Höhe. Eine Ansicht ohne Fotos hat Karten von 188 × 64 px.
- Die Karte **Normal** hat das Foto neben dem Namen. **Detailliert**, **Matrikel** und **Eigene** haben es im Kopf
  neben Namen und Jahren, die Zeilen der Angaben darunter in voller Breite; die Karte ist um das Foto höher
  (**Eigene** 70 oder 98 px und 17 px pro Zeile statt 56 px).
- **Ab App 3.30.0:** die gewählte Größe gilt für jede Karte mit Avatar, mit Foto und ohne. Die Initialen einer
  Karte ohne Foto haben Größe und Form des Fotos (**Normal** 48 oder 80 px, im Kopf der Karte 44 oder 72 px) und eine
  entsprechende Schrift (17 und 29 px, im Kopf 16 und 26 px). Eine Ansicht hat größere Karten, sobald in ihr
  mindestens eine Karte mit Avatar ist (vorher nur mit Foto); eine Platzhalterperson hat keinen Avatar. Bildexport,
  Poster und sein PDF zeichnen die Initialen ebenso. **Klein** sieht aus wie bisher. Der Satz unter der Einstellung:
  „Personen ohne Foto erhalten Initialen in derselben Größe. Gilt für den Baum, Bildexport und Poster auf diesem
  Gerät.“
- **Form:** **Kreis** oder **Abgerundetes Quadrat** (Rundung 12 px beim großen Foto, 5 px beim kleinen; ebenso die
  Initialen). Die Marken der Karte stehen in beiden Formen am Rand des Fotos.
- **Export:** Bildexport, Poster und sein PDF auf mehreren Blättern ([A7](A7-book-pages-and-export.md)) zeichnen die
  Karten mit der gewählten Größe und Form des Fotos wie der Bildschirm: die Karte **Normal** hat ihre Größe vom
  Bildschirm, **Detailliert** und **Matrikel** haben das Foto links im Kopf. Ein für eine lebende Person
  verborgenes Foto lässt die Initialen auf der Karte. Eine Ausgabe, in der niemand ein Foto hat, und die Vorgabe
  **Klein** mit **Kreis** sehen aus wie bisher. Der Satz unter der Einstellung: „Gilt für den Baum, Bildexport und
  Poster auf diesem Gerät.“
- **Grenzen:** die Karte **Kompakt** hat kein Foto: die Zeile bleibt, die Optionen sind ausgeschaltet, und darunter
  steht „Die kompakte Karte hat kein Foto.“; die gewählte Größe bleibt erhalten. Die Einstellung gehört zum Gerät und
  wird nicht mit dem Stammbaum gespeichert. Die Vorschau in den Einstellungen zeigt die Größe der Karte („Karte
  236 × 96 px“).
- **Bedienung:** **Einstellungen** → **Personenkarte** → **Foto auf der Karte** (zwischen **Kartendetail** und der
  Vorschau): **Größe** **Klein** · **Mittel** · **Groß**; **Form** **Kreis** · **Abgerundetes Quadrat**.
- **Gilt seit:** App 3.29.0; 3.30.0: Initialen in der Größe des Fotos; 3.37.0: **Foto** und **Position**
- **Ab App 3.37.0:** zwei weitere Einstellungen; die Vorgaben **Mit Foto** und **Neben dem Namen** lassen die Karte
  wie bisher:
  - **Foto**: **Mit Foto** · **Ohne Foto**. **Ohne Foto** nimmt Foto und Initialen von den Karten **Normal**,
    **Detailliert**, **Matrikel** und **Eigene**; die Karte ist wie ohne Avatar, und die Marken stehen als Punkt in
    der Ecke der Karte, wie bei der Karte **Kompakt**. Größe, Form und Position sind ausgeschaltet, bleiben aber
    erhalten. Der Satz unter der Einstellung: „Karten ohne Foto und Initialen. Gilt für den Baum, seinen Druck,
    Bildexport und Poster auf diesem Gerät.“ Der Editor des Porträtausschnitts sagt dann „Die Karten im Baum zeigen
    kein Foto (Einstellungen → Personenkarte).“;
  - **Position**: **Neben dem Namen** · **Über dem Namen**. **Über dem Namen** setzt das Foto mittig über den Namen:
    die Karte **Normal** ist schmaler, 150 px, und je nach Größe des Fotos 106, 120 oder 152 px hoch (ein Name auf
    mehr als zwei Zeilen verlängert die Karte); **Detailliert**, **Matrikel** und **Eigene** haben das Foto im Kopf,
    den Namen darunter;
  - beide Einstellungen gelten auch im Druck des Baums, im Bildexport, im Poster und im gespeicherten HTML-Baum
    ([A7.7](A7-book-pages-and-export.md#A7.7)); der gespeicherte Baum übernimmt sie nur, bis der Leser eine eigene
    wählt. Eine gespeicherte Einstellung aus einer älteren Version wird als **Mit Foto** und **Neben dem Namen**
    gelesen.

<!-- zdroj: app:28480ea1 src/types.ts NORMAL_PHOTO_BOX (188×64/34, 200×64/48, 236×96/80), src/settings.ts (zařízení, výchozí small + circle), src/ui/card-fields-ui.ts, src/renderer.ts · b71d561a src/card-width.ts cardAvatarSize (30/44/72), výška Vlastní 70/98 + 17 na řádek · strings.ts cardDensity.photoTitle, photoSize, photoSmall, photoMedium, photoLarge, photoShape, photoCircle, photoRounded, photoCompact, size · CHANGELOG.cs.md 3.29.0 „Fotka na kartě“ · dirigent:test/vysledek-1115-app-096-fotka.md · spec 096 P1 · export: app:64ae50ca src/export-image.ts, src/renderer.ts (poster, PDF po listech; výchozí small + circle bajt po bajtu jako dřív), strings.ts cardDensity.photoScope · spec 096 P2 · 3.30.0: app:0bed2a88 src/types.ts NORMAL_PHOTO_BOX (avatar = fotka i iniciály), src/renderer.ts viewHasAvatar (dřív viewHasPhoto), src/card-width.ts normalCardTextWidth (126 px u každého avataru), avatarInitialsSize (avatar × 0,36: 17/29, 16/26), src/export-image.ts getPosterCardPhoto (každá karta s avatarem), strings.ts cardDensity.photoScope · e2e/card-photo.spec.ts, poster-card-photo.spec.ts · CHANGELOG.cs.md 3.30.0 „Fotka na kartě“ · spec 103 K2.1–K2.3 · dirigent:test/vysledek-1116-app-103-tabulka.md -->
<!-- zdroj 3.37.0: app:9e6b9e74 src/layout-config.ts NORMAL_PHOTO_ABOVE_BOX (150 × 106/120/152), NORMAL_PHOTO_ABOVE_PAD · src/settings.ts (show, place; starší volba = s fotkou, vedle jména) · src/ui/card-fields-ui.ts · src/export-image.ts · src/ui/portrait-editor.ts:174 notOnCard · strings.ts cardDensity.photoShow, photoOn, photoOff, photoPlace, photoBeside, photoAbove, photoNone, portrait notOnCard · CHANGELOG.cs.md 3.37.0 „Rodiče na místě a fotka na kartě“ · dirigent:spec/176 K2.1–K2.3 -->

<a id="A6.1.5"></a>
### A6.1.5 Linienmarkierung

Die Linienmarkierung kennzeichnet die Karten im Stammbaum danach, zu welcher Linie die Person relativ zur zentralen
Person gehört (in den Einstellungen „fokussierte Person“): **väterlich**, **mütterlich**, **Nachkommen**. Standard
ist **Bogen** am linken Rand der Karte.

| Wahl | Wie die Markierung aussieht | Zweites Zeichen außer der Farbe |
|---|---|---|
| **Bogen** (Standard) | Streifen entlang des linken Kartenrands | keines |
| **Buchstabenetikett** | Etikett über dem linken Kartenrand | Buchstabe: V väterlich, M mütterlich, N Nachkommen |
| **Streifen** | senkrechter Streifen am linken Rand | väterlich durchgezogen, mütterlich gestrichelt, Nachkommen gepunktet |
| **Ecke** | Dreieck in der linken oberen Ecke | väterlich gefüllt, mütterlich schraffiert, Nachkommen als Umriss |
| **Ohne Form** | ohne Markierung; mit eingeschalteter Tönung kennzeichnet nur der Hintergrund der Karte die Linie | – |

- **Farben:** väterlich blau, mütterlich rosa, Nachkommen ocker. Eine feste Palette, ohne Wahl. Die Farben
  unterscheiden sich auch in der Helligkeit (väterlich dunkel, Nachkommen mittel, mütterlich hell), sodass sie sich
  auch bei schwächerem Farbsehen und in Graustufen unterscheiden lassen. Das dunkle Erscheinungsbild hat eigene Töne;
  seine Tönungen haben die Helligkeit der Karte und unterscheiden sich im Farbton, sodass sich die drei Linien und
  eine getönte von einer ungetönten Karte auch ohne Form unterscheiden lassen. Der Text der Karte hat auf jeder
  Tönung einen Kontrast von mindestens 4,5:1.
- **Karten in Linienfarbe tönen** (Standard aus) hinterlegt die Karte leicht in der Linienfarbe. Es ist ein eigener
  Schalter und gilt mit jeder Form und mit **Ohne Form**:
  - eine Form mit Tönung: Markierung und Hintergrund;
  - **Ohne Form** mit Tönung: die Karte kennzeichnet nur der Hintergrund;
  - **Ohne Form** ohne Tönung: die Karten kennzeichnen die Linie gar nicht.
- **Wer eine Markierung hat:**
  - väterliche und mütterliche Linie: der Elternteil, alle seine Vorfahren und die Geschwister jedes von ihnen
    (Tanten, Onkel, Großonkel…);
  - Nachkommen: alle Nachkommen der zentralen Person;
  - ohne Markierung sind die zentrale Person, Partner (auch Partner der Nachkommen und Stiefeltern), Geschwister der
    zentralen Person, Cousins und Cousinen und Platzhalterpersonen (leerer Platz für einen unbekannten Elternteil).
- **Eine Person in beiden Linien** (zum Beispiel ein Vorfahr aus einer Ehe unter Verwandten) hat beide Markierungen:
  **Bogen**, **Streifen** und **Ecke** geteilt in eine väterliche und eine mütterliche Hälfte, **Buchstabenetikett**
  zwei Etiketten übereinander. Bis 3.29.0 bekam sie nur die väterliche.
- **Eltern gleichen Geschlechts** (beide Eltern der zentralen Person bekannt, beide Männer oder beide Frauen): die
  Linien heißen **Linie des 1. Elternteils** und **Linie des 2. Elternteils**, das Etikett trägt 1 und 2, die Farben
  bleiben.
- **Stammbaum-Legende** (Ansichten Familie und Nachkommen, Einstellung **Stammbaum-Legende**): Geschlechtsringe, ein
  Muster jeder Linie in der gewählten Form mit Namen und die Zeile „Ohne Markierung: fokussierte Person, Partner,
  Geschwister, Cousins“. Bei **Ohne Form** mit Tönung sind die Muster Quadrate der Tönung, in der Linienfarbe
  gerahmt (ebenso in den Einstellungen); ohne Tönung fehlt der Teil über die Linien. Einklappen der Legende:
  [A9.6](A9-using-the-app.md#A9.6).
- **Ein Bildschirmleser** liest bei der Karte die Linie in Worten („väterliche Linie“, „väterliche und mütterliche
  Linie“, „Nachkomme“, „Linie des 1. Elternteils“).
- **Dieselbe Markierung anderswo:** die Zeitleiste hat ein Linienzeichen vor dem Namen ([A6.3](#A6.3)), die Tabelle
  die Spalte **Linie** ([A6.7.2](#A6.7.2)); der Fächer in den Farben **Linien** ([A6.4](#A6.4)) und der Weg der
  Vorfahren auf der Karte ([A6.5.5](#A6.5.5)) haben dieselben Töne. Bei **Ohne Form** haben weder die Zeitleiste noch
  die Tabelle ein Zeichen.
- **Export und Druck:** Bildexport und Poster zeichnen die gewählte Form und die Tönung, immer in den hellen Farben.
  Im Druck aus dem Browser haben alle Karten denselben grauen Rahmen; das Geschlecht zeigt der Ring am Foto oder an
  den Initialen, die Linie die Markierung. Die Markierung wird auch ohne Druck der Hintergründe gedruckt, die Tönung
  nicht (**Ohne Form** mit Tönung kennzeichnet im Druck nichts).
- **Grenzen:** die Markierung ist nur eine Schicht am Rand der Karte und ändert weder Größe noch Inhalt der Karte.
  Die Linie wird bei jeder Änderung der zentralen Person neu berechnet. Die Einstellung gehört zum Gerät und wird
  nicht mit dem Stammbaum gespeichert.
- **Bedienung:** **Einstellungen** → **Stammbaumansicht** → **Linienmarkierung**: **Bogen** · **Buchstabenetikett** ·
  **Streifen** · **Ecke** · **Ohne Form**; darunter **Karten in Linienfarbe tönen**. Jede Wahl hat eine Kartenvorschau.
- **Gilt seit:** Zweigfarben App 1.8.0 (orange, blau und grün); 3.30.0: **Linienmarkierung** statt des Schalters
  **Zweigfarben**, neue Farben, Formen, Tönung, beide Markierungen, Linien des 1. und 2. Elternteils. Eingeschaltete
  **Zweigfarben** werden als **Bogen** übernommen, ausgeschaltete als **Ohne Form** ohne Tönung.

<!-- zdroj: app:0e403ec6 src/branch-colors.ts classifyBranches (collectAncestorSide: předci + sourozenci každého předka; collectDescendants přes childIds; obě strany se sčítají R4; descendant jen mimo strany; focus smazán; numbered = oba rodiče známí a stejného pohlaví R5), src/settings.ts getBranchMarker (výchozí arc; branchColors false → off), isBranchTintOn (jen se značkou), isBranchTintChosen, save (migrace při prvním zápisu), src/renderer.ts renderCards (!isPlaceholder, viewMode ≠ timeline), src/branch-marker-attrs.ts (čtečka ariaPaternal/ariaBoth/ariaSlot1), index.html tokeny --branch-paternal #234e8c / --branch-maternal #d0679a / --branch-descendant #8a6400, tmavé #9cc2f2 / #f6a9cb / #e3b552, --branch-*-tint, CSS tvarů (arc, tag, stripe, corner; R4 .branch-paternal.branch-maternal) · app:c8afe382 index.html #branch-marker-setting (skupina settings.groupTree), #branch-tint-toggle, src/ui/branch-marker-ui.ts syncBranchLegend, src/ui/misc.ts (legenda jen family/descendants, isBranchLegendEnabled) · app:b94f3816 src/branch-marker-svg.ts, src/ui/export-image-ui.ts treeCardDrawing (branchMarker, branchTint, numbered; světlé hex), index.html @media print (R6: border 2px #999, white background, tiskové --branch-*, print-color-adjust) · strings.ts branchColors.* (settingLabel, markerArc…markerOff, defaultTag, tintLabel, legendPaternal…legendSlot2, legendNone, letterPaternal O, letterMaternal M, letterDescendant P) · barvy větví: app:6f86ad39 (v1.8.0) · CHANGELOG.cs.md 3.30.0 „Značení linií“ · dirigent:spec/112-znaceni-linii K1–K4, app:docs/ZADANI_DEV_linie-na-kartach.md R1–R6 · prace/1119-app-112-linie · Bez tvaru: app:999c373f src/types.ts BRANCH_MARKERS (none), src/settings.ts getBranchMarker (uložené off → none; branchColors false → none), isBranchTintOn (samostatně), isBranchMarkingOn, src/ui/branch-marker-ui.ts syncBranchLegend (none jen s podbarvením), src/branch-marker-attrs.ts, src/export-image.ts buildTreeSvg (none + tint = výplň karty), strings.ts branchColors.markerNone, tintHint · app:34aca82c index.html tmavé --branch-*-tint #172a41 / #3b1e2c / #372600 (světlost karty), světlé --text-faint #6a6254, .branch-swatch[data-shape="none"] rámeček var(--sw), src/__tests__/branch-tint-contrast.test.ts (4,5:1) · test/vysledek-1119-app-112-podbarveni -->

<a id="A6.1.6"></a>
### A6.1.6 Zurück zur Standardperson: ⌂

Die Schaltfläche ⌂ am Anfang von **Fokussiert auf** fokussiert die Standardperson des Stammbaums ([A6.1.1](#A6.1.1)),
wo auch immer die Mitte ist. Sie tut dasselbe wie Fokussieren an einer Karte: ein neuer Schritt des Verlaufs und die
Meldung „Fokus auf {Name}“ mit der Schaltfläche **Zurück** mit einem Zurück-Pfeil; **Zurück**, die Schaltfläche mit
dem Zurück-Pfeil unten links oder Alt+← bringt die vorige Mitte zurück.

| Stammbaum-Einstellung (**Standardperson und -ansicht**) | Wen ⌂ fokussiert |
|---|---|
| **Bestimmte Person:** | diese Person; ist sie nicht mehr im Stammbaum, die erste Person des Stammbaums |
| **Zuletzt fokussiert** | die Person, auf die der Stammbaum beim Öffnen fokussiert hat (oder beim Wechsel zu diesem Stammbaum) |
| ohne Einstellung | die erste Person des Stammbaums |

- **Wo ⌂ ist:**
  - Familie: in **Fokussiert auf** am Computer, in der Leiste auf dem Tablet und auf dem Telefon quer, im Personenpanel
    auf dem Telefon;
  - Nachkommen: am Anfang der Plakette der Ansicht;
  - Fächer: oben links; bei einer fixierten Mitte ([S4.1.3](S4-research-from-the-app.md#S4.1.3)) vor **Mitte: {Name} ·
    Lösen**, und die Fixierung wird zuerst gelöst.
- **Die Standardperson ist schon die Mitte:** ⌂ bleibt an seinem Platz, gefüllt und gedämpft, mit dem Tooltip
  „Standardperson ist im Fokus: {Name}“. Weder ein Klick noch die Taste tun etwas.
- **Tooltip:** „Standardperson fokussieren: {Name}“, bei der ersten Person des Stammbaums mit dem Zusatz „ – erste
  Person im Stammbaum“, bei **Zuletzt fokussiert** „ – beim Öffnen fokussiert“, und „(H)“.
- **Tasten:** H (außerhalb eines Textfelds und eines offenen Menüs); dazu ⌘1 auf dem Mac und Strg+1 unter Windows und
  Linux, wenn der Browser sie an die App weitergibt. In einem Browser-Tab nimmt der Browser sie meist selbst zum
  Wechsel auf den ersten Tab. Übersicht der Tasten: [A9.8](A9-using-the-app.md#A9.8).
- **Beim Verfolgen der Forschung** wirken ⌂ und H wie eine andere Wahl einer Person: sie unterbrechen das Folgen des
  Agenten im Hauptfenster (**Zurück zum Agenten**, [S4.1.1](S4-research-from-the-app.md#S4.1.1)). Ist die
  Standardperson schon die Mitte, nicht.
- **Grenzen:** ein leerer Stammbaum hat kein ⌂. Karte, Zeitleiste, Tabelle und weitere Fenster ([A6.8](#A6.8)) haben
  kein ⌂, und H tut dort nichts.
- **Bedienung:** ⌂ bei **Fokussiert auf** (Nachkommen: in der Plakette, Fächer: oben links); die Taste H.
- **Gilt seit:** App 3.30.0

<!-- zdroj šipky: app:b6aa60d5 index.html #focus-back-btn, #focus-forward-btn (SVG src/icons.ts back / forward místo znaků ↩ ↪), src/focus-toast.ts showFocusToast (iconSvg back + focusToastBack), strings.ts focus.focusToastBack Zpět / Back / Zurück / Wróć (bez ↩), focus.back, focus.forward · src/__tests__/no-emoji-glyphs.test.ts · dirigent:prace/1129-app-drobnosti-po-prod -->

<!-- zdroj: app:e52adde6 src/default-person.ts defaultTarget (specific, first, opened, fallbackFirst; prázdný strom null), startupPerson · src/ui/default-focus.ts FALLBACK_TO_FIRST = true, rememberOpenedFocus, isAtDefault (Vějíř: liveFollowPinned ?? focus), isDefaultFocusContext (hlavní okno, HOME_VIEWS family/descendants/fan), focusDefaultPerson (unpinFanCenter, TreeRenderer.focusFromTab → showFocusToast) · app:b6df0770 §3 telefon (panel osoby), §6 defaultFocusKey (H/h bez Ctrl/⌘/Alt mimo pole; ⌘1 / Ctrl+1 podle code Digit1 i z pole), src/ui/misc.ts defaultFocusKeyHeld, §7 Potomci (#descendants-badge), Vějíř (pilulka vlevo nahoře, pin), §9 pauza sledování · strings.ts focus.focusedOn, focusHome, focusHomeFirst, focusHomeOpened, focusHomeAt, focusToast, focusToastBack · CHANGELOG.cs.md 3.30.0 „Zpět na výchozí osobu“ · dirigent:spec/111 K1.1–K1.6 · app:docs/ZADANI_DEV_vychozi-osoba.md §1–§9 · ⌘1 / Ctrl+1 v kartě prohlížeče neměřeno (spec 111 Otevřené) -->

<a id="A6.1.7"></a>
### A6.1.7 Reihenfolge der Ehen

Die Ehen einer Person lassen sich von Hand ordnen, wenn ihre Daten fehlen oder die Reihenfolge aus einer Quelle
bekannt ist („zum zweiten Mal verheiratet“). Die von Hand gesetzte Reihenfolge gehört der Person: der Partner kann
dieselbe Ehe in seiner Reihenfolge an anderer Stelle haben. Ohne Reihenfolge von Hand gilt die Reihenfolge nach den
Daten ([A6.4](#A6.4), **Ab App 3.27.0**).

- **Wo sie gilt:** eine Reihenfolge überall: die Nummern der Ehen auf den Karten („1. ∞ 1866“, bei Dicht „∞ 1“,
  [A6.1.2](#A6.1.2)), die Partner neben der Person im Stammbaum und auf dem Poster, die Blase der Karte, die Tabelle
  ([A6.7.1](#A6.7.1)), der Fächer in der Form **Beidseitig** ([A6.4](#A6.4)), die Personenseite und die Erzählung,
  die Familienseiten, das Buch, das Geschenk und der Export eines Teils des Stammbaums, die GEDCOM-Datei
  ([A2.7](A2-loading-a-family-tree.md#A2.7)) und der Vorschlag des Ehenamens
  ([A4.6.1](A4-surnames-and-families.md#A4.6.1)). Buch und Familienseiten ordneten die Ehen bis App 3.32.0 nur nach
  dem Jahr der Heirat.
- **Eine Platzhalterfamilie „?“** kommt immer ans Ende, ohne Nummer und ohne Pfeile; sie zählt in der Reihenfolge
  nicht mit.
- **Eine neue Ehe** einer Person mit Reihenfolge von Hand kommt ans Ende; der Editor sagt „Am Ende der von Hand
  gesetzten Reihenfolge eingefügt.“.
- **Nach Daten** stellt die Reihenfolge nach den Daten wieder her. Die Reihenfolge von Hand bleibt nur für die
  Entscheidung zwischen Ehen mit demselben Datumsschlüssel.
- **Reihenfolge gegen die Daten:** eine Reihenfolge von Hand, in der eine frühere Ehe nach einer späteren steht,
  bekommt den leisen Hinweis „Die Reihenfolge passt nicht zu den Heiratsdaten.“ und einen Punkt bei beiden Ehen. Das
  Datum wird wie bei der Reihenfolge nach den Daten genommen: die Heirat, sonst das frühere aus dem Ende der
  Verbindung und der Geburt des ersten Kindes. Eine Ehe ohne diese Daten widerspricht keiner. Auch im Editor
  eingetippte Daten zählen, solange sie nicht gespeichert sind. Auf der Personenseite steht „Ehen von Hand geordnet ·
  Die Reihenfolge passt nicht zu den Heiratsdaten.“ und **Stammbaum prüfen…** führt eine solche Reihenfolge als
  Warnung auf ([A5](A5-tree-check.md)).
- **Zusammenführen von Personen:** die behaltene Person behält ihre Reihenfolge; die Ehen der entfernten Person
  kommen danach, ihre Reihenfolge von Hand wird nicht übernommen. Bleibt einer Person höchstens eine Ehe (entfernte
  Verbindung, Zusammenführung, Korrektur), verschwindet die Marke der Reihenfolge von Hand.
- **Grenzen:**
  - ↑ ↓ und **Reihenfolge der Ehen…** gibt es nur bei einer Person mit zwei und mehr Ehen, nur wenn weder Stammbaum
    noch Person gesperrt sind und der Stammbaum nicht schreibgeschützt ist;
  - **Reihenfolge der Ehen…** gibt es nur im Fenster der App, nie in einer gespeicherten Seite oder im Druck; ebenso
    den leisen Hinweis der Personenseite;
  - eine ältere App kennt die Reihenfolge von Hand nicht: sie zeigt die Ehen nach den Daten.
- **Bedienung:**
  - **Beziehungen verwalten** → **Beziehungen: {Name}**, Abschnitt **Partner**: die Ehen mit Nummern („1.“,
    „2.“ …), ↑ ↓ bei jeder, der Zustand **Reihenfolge: nach Daten** / **Reihenfolge: von Hand geordnet** und **Nach
    Daten**. **Speichern** schreibt die Reihenfolge mit den übrigen Änderungen in einem Schritt, **Abbrechen** verwirft
    sie;
  - Personenseite, Abschnitt **Familie** → **Reihenfolge der Ehen…**: der Dialog **Reihenfolge der Ehen: {Name}** mit
    Zeilen (Nummer, ⚭ Jahr oder ?, Partner mit Lebensjahren), ↑ ↓, Zustand, **Nach Daten**, Hinweis und
    **Abbrechen** / **Speichern**; Esc und × brechen ab. Auf dem Telefon ist es eine Liste von unten mit Zeilen von
    44 px;
  - jede Änderung der Reihenfolge ist ein Schritt **Rückgängig** („Reihenfolge der Ehen: {Name}“) und eine Zeile im
    Änderungsverlauf.
- **Daten:** die Marke der Reihenfolge von Hand steht in den Daten der Person (Datenversion 28); eine JSON-Sicherung
  trägt sie.
- **Forschung:** die Reihenfolge geht beim Abgleich in die Forschung ([S2.3.3](S2-edits-from-the-app.md#S2.3.3)).
- **Gilt seit:** App 3.33.0, Forschung 1.38.0
- **Ab App 3.36.0:** die Reihenfolge gilt auch dort, wo sie fehlte:
  - die Zeile der Heirat auf der Karte nennt die als Haupt markierte Verbindung, sonst die erste Ehe der Reihenfolge
    (eine Heirat „um 1840“ geht vor eine Heirat 1845);
  - das Buch, der Stammbaum der Stammlinie und die Familienseiten haben die Familien einer Stammlinie, einer Auswahl
    und eines Mitglieds in der Reihenfolge der Ehen; der Abschnitt **Familie** auf der Personenseite hat die Partner
    in der Reihenfolge der Ehen; eine geschützte Ausgabe nimmt die Reihenfolge aus dem Stammbaum vor dem Schutz, wie
    das Poster;
  - der CSV-Export, die Vorschau des Geschenks, das Lesedetail der Person ([A9.9.1](A9-using-the-app.md#A9.9.1)) und
    der Beziehungsbereich haben die Partner in der Reihenfolge der Ehen; der vorgeschlagene Partner des Geschenks
    ([A7.9](A7-book-pages-and-export.md#A7.9)) und die Namen der Partner, die in der Personenauswahl gleiche Namen
    unterscheiden, beginnen mit der letzten Ehe;
  - Kinder und Geschwister gehen nach dem ganzen Geburtsdatum (Jahr, Monat und Tag, wo bekannt; „um 1840“ vor 1845;
    ohne Geburtsdatum am Ende).

<!-- zdroj 3.36.0: app:6e910fd8 src/card-fields.ts cardMarriage (isPrimary, jinak unionsInOrder[0]) · app:f08db634 src/lineage.ts (unionsInOrder, sortByBirth přes inBirthOrder), src/book-blocks.ts, src/family-pages-html.ts, src/person-page.ts (partnersInMarriageOrder) · app:57e4ae9d src/csv-export.ts, src/gift-guide.ts (marriagesLatestFirst), src/gift-preview-model.ts, src/picker-distinguish.ts (marriagesLatestFirst), src/ui/person-read-ui.ts, src/ui/relationships-panel.ts · app:1de1446d src/csv-export.ts (pořadí nechráněného stromu) · dirigent:spec/166 C12–C17, N2–N6 -->
<!-- zdroj: app:35ac39dd src/marriage-order.ts marriageOrder (manual: pořadí partnerships, jinak compareMarriages; standIns omit|last), marriagesInOrder, marriageOrderIndex, inMarriageOrder, marriagesLatestFirst, marriageOrderClash (jen ruční, klíč A > klíč B, bez data nikdy), marriageClashDetail, tidyMarriageOrderMark · src/data.ts setMarriageOrder, clearMarriageOrder (Zpět undo.marriageOrder, auditLog.updatedPerson 'Pořadí sňatků'; false jen ke čtení / zamčená osoba; Podle dat ponechá partnerships) · merge: ponechaná osoba drží pořadí, odebrané za ní, manual nepřebírá · extractSubtree (dárek, export části) · src/ui/relationships-panel.ts, src/ui/marriage-order-ui.ts (unionOrdinal, ↑ ↓ jen bez zámku a jen ke čtení, stateAuto/stateManual, byDates, clash s neuloženými daty, added, position) · src/person-page.ts personPage.marriageOrderLink (links==='app', editovatelná osoba, 2+ svazky), dialog dialogTitle (telefon list 44 px, 560 px), clashPage jen v okně · src/book-blocks.ts, src/family-pages-html.ts marriageOrder (do 3.32.0 podle roku), src/fan-chart.ts familiesOf · src/types.ts Person.marriageOrderManual, migrateData v28 · strings.ts marriageOrder.*, undo.marriageOrder · CHANGELOG.cs.md 3.33.0 „Pořadí sňatků“ · dirigent:spec/152 -->

<a id="A6.1.8"></a>
### A6.1.8 Eltern an Ort und Stelle, wenn Vorfahren über mehrere Linien verwandt sind

Wenn zur zentralen Person ein Sohn und eine Tochter derselben Vorfahren führen (die Vorfahren sind über mehrere Linien
verwandt), zeichnet die Ansicht Familie die zweite Linie als Nachkommen. Eine in diese Linie eingeheiratete Person
stand dann ohne Eltern da, obwohl sie in die Ansicht gehören; gezeigt hat sie erst ein Fokus auf diese Person. Ab
App 3.37.0 zeigt sie der Reiter „▸ Eltern“ direkt an Ort und Stelle.

- Die Karte einer solchen Person hat den Reiter „▸ Eltern“ wie ein Vorfahr am Rand der Tiefe **Vorfahren**
  ([A6.1.3](#A6.1.3)). Ein Klick zeigt über der Karte ihre Eltern mit deren Familie und Vorfahren; ein zweiter Klick
  blendet sie wieder aus.
- Die Blase des Reiters nennt die Eltern, sagt, warum sie fehlen („Hier nicht gezeichnet: Die Familien sind über
  mehrere Linien verwandt.“), und bietet als zweiten Weg **Auf … fokussieren** an („Neue Mitte des Baums mit allen
  Zweigen.“).
- **Grenzen:** die zentrale Person, die Tiefe und die übrigen Karten bleiben; weder die Daten noch gespeicherte
  Ansichten ändern sich. Die gezeigten Eltern gelten wie andere an Ort und Stelle gezeigte Familien: eine neue
  zentrale Person, eine andere Ansicht oder ein anderer Stammbaum heben sie auf.
- **Bedienung:** App, Ansicht Familie: der Reiter „▸ Eltern“ auf der Karte der Person; in der Blase **Auf …
  fokussieren**.
- **Gilt seit:** App 3.37.0

<!-- zdroj: app:4d52c0eb src/layout/pipeline/4-measure.ts parentsWithoutBlock, src/layout/pipeline/index.ts extraDepthFor, types.ts LayoutResult.parentsNotBuilt · src/renderer.ts depthEdge (ancestorDepthEdge + parentsNotBuilt), parentsTab bublina (parentsOtherLine, nestedFocusHtml) · strings.ts focus.parentsOtherLine, nestedFocusRow, nestedFocusHint · e2e/parents-tab.spec.ts · test/implex-inlaws.json · CHANGELOG.cs.md 3.37.0 „Rodiče na místě a fotka na kartě“ · dirigent:spec/176 K1.1–K1.3, tiket K068 (a) -->

<a id="A6.1.9"></a>
### A6.1.9 Ein großer Stammbaum

Ein Stammbaum mit Tausenden Karten lässt sich verschieben und vergrößern wie ein kleiner, auch auf dem Telefon. Dafür zeichnet
ihn die App sparsamer.

| Karten in der Ansicht | Was anders ist |
|---|---|
| weniger als 1.000 | nichts |
| ab 1.000 | auf der Seite sind nur die Karten und Linien auf dem Bildschirm und darum herum, die übrigen kommen beim Verschieben dazu; von weitem erscheint der ganze Stammbaum als ein Bild |
| über 3.000 | außerdem stehen Familien näher beieinander und Kinder nahe bei den Eltern; dazu kommen Schilder der Kinder und Reiter statt langer Linien |

- **Blick von weitem:** die Karten haben dieselben Farben, Zeichen und Hervorhebungen wie aus der Nähe. Striche statt Text
  haben sie nur dort, wo er sich ohnehin nicht mehr lesen ließe. Ein Klick oder Antippen öffnet die Person.
- **Schild der Kinder:** ist kein Kind eines Paares auf dem Bildschirm, steht unter dem Paar, wie viele Kinder auf welcher
  Seite sind („◂ 3 Kinder“). Ein Klick oder Enter führt zum nächsten. Von sehr weitem erscheint das Schild nicht.
- **Reiter statt langer Linie:** eine Linie zu einer verwandten Person, die viele Bildschirme entfernt steht, ersetzt ein
  Reiter an beiden Karten. Die Blase sagt „Die Eltern stehen an anderer Stelle im Baum“ oder „Die Kinder stehen an anderer
  Stelle im Baum“, und ein Klick führt zur anderen Karte.
- **Bedienung:** keine: es gilt von selbst nach der Zahl der Karten in der Ansicht.
- **Gilt seit:** App 3.44.0

<!-- zdroj: app:bf6263ff7 CARDS_FROM_LAYOUT 1000 · 5688a7255 LARGE_TREE_CARDS 3000, 0207e0ed4 štítek dětí · 53adeb500, ccf308578 obrázek z dálky · strings.ts linkParentsTooltip, linkChildrenTooltip · CHANGELOG.cs.md 3.44.0 „Stromy s desítkami tisíc osob“ -->

<a id="A6.2"></a>
## A6.2 Ansicht Nachkommen

Die Ansicht Nachkommen zeigt nur die zentrale Person und ihre Nachkommen bis zur Tiefe Nachkommen: ohne Vorfahren,
Tanten, Onkel und Cousins.

- **Nur Blutsverwandte** (Standard): die leiblichen Nachkommen der zentralen Person.
- **Ganze Familien**: dazu weitere Partnerschaften der Partner und ihre Stiefkinder, abgeschwächt.
- **Bedienung:** Schalter in der Leiste der Ansicht; die Standardwahl hält die Einstellung **Nachkommenansicht**.
- **Gilt seit:** Ansicht App 1.4.0; Ganze Familien App 1.9.2

<!-- zdroj: app:src/layout/pipeline/index.ts includeAuntsUncles: !descendantsOnly, expandLineageOnly: descendantsOnly && !isDescendantsFullFamilies() · strings.ts viewModeSwitch.bloodOnly, viewModeSwitch.fullFamilies, viewModeSwitch.settingLabel · settings descendantsFullFamilies (výchozí false) -->

<a id="A6.3"></a>
## A6.3 Zeitleiste

Die Zeitleiste zeigt die Personen der Ansicht als Lebensbalken auf einer Jahresachse.

- Eine Zeile bekommt nur eine Person mit Geburtsjahr. Die übrigen zählt die Ansicht und schreibt „N Personen ohne
  Geburtsjahr nicht angezeigt“. Platzhalterpersonen (leerer Platz für einen unbekannten Elternteil) werden
  ausgelassen.
- Reihenfolge der Zeilen: Geburtsjahr, dann Name ohne Titel.
- Der Balken einer lebenden Person reicht bis heute. Eine verstorbene Person ohne Sterbedatum hat einen Balken bis
  zum letzten bekannten Ereignis und ein offenes Ende.
- Das Jahr der Hochzeit stammt aus dem Anfangsdatum der Partnerschaft. Die Achse ist auf Jahrzehnte gerundet.
- Unter der Jahresachse läuft die Zeile der Geschichte ([A6.3.1](#A6.3.1)). Ohne Forschung oder ohne Ereignisse der
  Geschichte gibt es die Zeile nicht.
- Ein gemeinsames Ereignis von zwei oder mehr Zeilen ([A10.2](A10-shared-events.md#A10.2)) ist eine Markierung über
  die Zeilen seiner Personen, mit Beschriftung; Überfahren der Beschriftung nennt die Personen. Liegt über der ersten
  Zeile die Zeile der Geschichte, steht die Beschriftung einer Markierung aus der ersten Zeile nicht in ihr, sondern
  tiefer neben der Markierung.
- **Gilt seit:** Zeitleiste App 1.5.0; Zeile der Geschichte App 3.19.0, über die ganze Zeitleiste App 3.31.0;
  Markierung eines gemeinsamen Ereignisses App 3.28.0
- **Ab App 3.31.0:** die Leiste der Zeitleiste hat den Umschalter des Bereichs **Diese Ansicht** · **Auswahl** ·
  **Ganzer Stammbaum**. Mit **Auswahl** stehen auf der Achse nur die Personen der Auswahl des Fensters ([A6.6](#A6.6)),
  mit den übrigen Bereichen hebt die Achse die Auswahl hervor („{n} Personen · Auswahl hervorgehoben“).
- **Ab App 3.35.0:** ein Klick auf den Lebensbalken, den Namen oder einen Punkt öffnet das Personendetail auf der
  Achse; die Achse lässt sich zoomen und zeigt die Zeitlinie ([A6.3.4](#A6.3.4)).
- **Ab App 3.36.0:** das Personendetail hat den Abschnitt **Familie** mit den Verwandtschaftskreisen
  ([A6.3.5](#A6.3.5)). Die Familie einer Person auf der Achse hat die Person oben und bei den Verwandten die gemeinsame
  Zeit; Personen der Familie ohne Geburtsjahr haben ihre Zeilen am Ende ([A6.3.6](#A6.3.6)). Zeilen der Chronologie
  über andere Personen nennen deren Beziehung zur Person ([A6.3.7](#A6.3.7)).
- **Ab App 3.36.0:** eine lebende Person (ein Balken bis heute) bestimmt dieselbe Regel wie in den Ausgaben
  ([S11.1](S11-protecting-living-people.md#S11.1)); dieselbe Regel gibt das Zeichen † auf den Karten ([A6.1](#A6.1)).
  Der Abschnitt **Geschichte zu Lebzeiten** im Detail der Person hat nur die Geschichte der Person
  ([A6.3.4](#A6.3.4), [A6.3.8](#A6.3.8)).
- **Ab App 3.37.0:** die Namensspalte ist so breit, wie die Namen es brauchen; ein langer Name wird zuerst gekürzt
  (Titel, Vornamen), dann geht er auf zwei Zeilen, und der Nachname wird nicht abgeschnitten. Auf einem Touchscreen
  zeigt ein gehaltener Finger den ganzen Namen. Poster und Druck haben die Spalte ebenfalls nach den Namen
  ([A6.3.9](#A6.3.9)).
- **Ab App 3.30.0:** mit eingeschalteter **Linienmarkierung** ([A6.1.5](#A6.1.5)) steht vor dem Namen der Person ein
  Linienzeichen in der gewählten Form (eine Person in beiden Linien zwei Zeichen, bei Eltern gleichen Geschlechts 1
  und 2); Überfahren des Zeichens nennt die Linie in Worten. Der Lebensbalken behält die Farbe des Geschlechts und
  wird nicht getönt. Das Poster der Zeitleiste zeichnet das Zeichen ebenso. Bei **Ohne Form** gibt es kein Zeichen.

<!-- zdroj: app:src/timeline.ts computeTimelineModel, :59 TimelineHistory · strings.ts timeline.omitted · CHANGELOG.cs.md 3.19.0 -->
<!-- zdroj 3.36.0: app:0231a5b6 src/privacy.ts livingPersonIds (110 let, meze narození stromu), presumedDeceasedSet · app:b7150631 src/history.ts computeTimelineDetailHistory · dirigent:spec/166 C10, K2.8 -->
<!-- zdroj: app:src/ui/timeline-scope-ui.ts (lišta Rozsah, scopeSegHtml, timelineHighlightIds: zvýraznění při Tento pohled a Celý strom, renderTimelineNote rowsHighlighted) · strings.ts scope.*, timeline.rowsHighlighted · CHANGELOG.cs.md 3.31.0 „Výběr osob v pohledech“ · 3.36.0: src/ui/timeline-detail-ui.ts timelineFamilyShared (řádky bez roku narození na konci) · dirigent:spec/164 O3 -->
<!-- zdroj: app:cecd72a4 src/renderer.ts timelineBranchSigns (znak legendy před jménem, title linie slovy, dvě značky R4, číslice R5; plakát SVG) · CHANGELOG.cs.md 3.30.0 „Značení linií“ · dirigent:spec/112-znaceni-linii -->
<!-- zdroj: app:55ac8a08 src/timeline-chart.ts sharedMarkSvg (jedna značka přes řádky, popisek jednou, jména v title) · app:f8531340 placeSharedLabels · app:cc6f3104 placeSharedLabels topTaken (s řádkem dějin popisek značky z prvního řádku níž, ne v řádku dějin) · dirigent:spec/085 §2e -->

<a id="A6.3.1"></a>
### A6.3.1 Die Zeile der Geschichte über die ganze Zeitleiste

Die Zeile der Geschichte zeigt die Geschichte der ganzen Zeit und aller Personen auf der Zeitleiste: jedes Ereignis
eines Landes oder einer Region, in dem oder der in seinem Jahr mindestens eine Person mit Zeile lebte.

- **Welche Ereignisse:** Ereignisse des Umfangs Land oder Region (**Regionalgeschichte**). Ein Ereignis wird
  genommen, wenn die Person im Jahr des Ereignisses an einem Ort lebte, dem die Forschung das Ereignis zugeordnet
  hat. Bei einem Zeitraum genügt eines seiner Jahre, und nur in den Lebensjahren der Person. Wo eine Person in
  welchem Jahr lebte, wird wie bei der Geschichte in der Personenkarte bestimmt
  ([A6.3.8](#A6.3.8)); die Orte der Eltern nimmt die Zeile nicht.
- Jedes Ereignis steht einmal in der Zeile, auch wenn es mehrere Personen betrifft. Eine Person ohne Zeile (ohne
  Geburtsjahr, Platzhalter) zählt nicht.
- **Ausblenden:** Ein im ganzen Stammbaum oder für die ganze Region ausgeblendetes Ereignis ist nirgends. Ein an
  einem Ort ausgeblendetes Ereignis zeigt ein anderer Ort der Person, der es nicht ausblendet.
- **Aussehen:** Der Hintergrund der Zeile reicht über die ganze Achse. Das Leben der zentralen Person ist eine dünne
  Linie unten in der Zeile. Zeiträume haben Streifen auf zwei Spuren.
- **Gruppen:** Nahe Ereignisse bilden eine Gruppe (am Computer 16 px, am Telefon 22 px). Eine Gruppe hat das Symbol
  der Art, die in ihr am häufigsten ist (bei Gleichstand die frühere), in der Farbe ihrer Herkunft. Mehr Ereignisse
  zeigen ein Abzeichen mit der Anzahl. Zwei Gruppen, deren Zeichen sich berühren würden, werden eins.
- **Das Land oder die Region** wird in der Beschriftung und im Detail nur genannt, wenn die Ereignisse der Zeile aus
  mindestens zwei Ländern oder Regionen stammen.
- **Detail einer Gruppe:** Überfahren zeigt eine Zeile je Ereignis (Jahr, Art, Land oder Region, Text).
  - Computer: Ein Klick öffnet ein Fenster an der Gruppe. Darin jedes Ereignis mit Jahren, Symbol, Text, „Art · Land
    oder Region“ und „Betrifft:“ mit höchstens zwei Namen und „und N weitere“; die zentrale Person steht vorn. Ein
    Name öffnet die Personenkarte in der Zeile des Ereignisses. Esc, ein Klick daneben oder Scrollen schließt das
    Fenster.
  - Telefon und Touchscreen: ein unteres Blatt „Geschichte 1880–1891“ mit den Ereignissen und unter **In der
    Personenkarte öffnen** eine Zeile für jede Person, die die Gruppe betrifft (höchstens vier und „und N weitere ›“).
    Eine Person öffnet die Karte beim ersten Ereignis der Gruppe, das sie betrifft.
- **Wann es die Zeile gibt:** Der Stammbaum hat eine Forschung mit Geschichte, in den Einstellungen ist
  **Zeitgeschehen im Lebenslauf** eingeschaltet und in der Zeitleiste der Personenkarte der Chip **Zeitgeschehen**.
  In den Einstellungen ausgeschaltete Herkünfte (**Regionalgeschichte**, **Ortsgeschichte**, **Aus
  Forschungsquellen**) werden nicht gezeichnet.
- **Grenzen:** Die Zeile der Geschichte gibt es nur auf dem Bildschirm. Druck und Poster der Zeitleiste zeichnen sie
  nicht.
- **Bedienung:** App: Ansicht **Zeitleiste**, Zeile **Geschichte ▾** ([A6.3.2](#A6.3.2))
- **Gilt seit:** App 3.31.0 (bis dahin die Zeile der Geschichte nur der zentralen Person)

<!-- zdroj: app:e843ab70 src/history.ts computeTimelineHistory (místa života personResidence, livedYear v letech života, období jeden rok, jednou na osobu, skrytí treeHidden/regionHidden/hidingFor, scope region → řádek, place/local → čáry; kinds z Nastavení) · src/timeline.ts timelineHistoryRow (jen řádky, které se kreslí; region jen při ≥ 2), timelineClusterKind, timelinePeriodTracks · app:a7391d4f src/timeline-chart.ts historyRowSvg (podklad přes celou osu, tl-hist-life, jen obrazovka) · app:79312e31 clusterTimelineHistory clearance, historyClusterClearance · app:1d2f8b55 src/ui/timeline-history-ui.ts showTimelineHistoryPopover, timelineConcernPersons (max 2, ústřední první), showTimelineHistorySheet, timelineClusterPersons (4 a „a N další ›“) · src/ui/history-ui.ts historyTimelineSource (vrstva, výzkum, čip Dějiny karty) · strings.ts history.timelineRowLabel, timelineClusterAria, timelineEventLine, timelineYearsTitle, timelineConcerns, timelinePeopleMore, openInCard, settingLabel, kindRegion, kindPlace, kindLocal · dirigent:spec/121 K1.1–K1.4, Rozhodnutí 20. 11. · prace/1120-app-121-casova-osa -->

<a id="A6.3.2"></a>
### A6.3.2 Optionen der Geschichte: Arten und Land

Die Beschriftung der Zeile **Geschichte ▾** öffnet die Optionen der Geschichte der Zeitleiste. Die Optionen gelten
für den Stammbaum, und das Gerät merkt sie sich.

- **Arten von Ereignissen:** **Alle** und neun Arten (Krieg, Epidemie, Volkszählung, Staat und Grenzen,
  Auswanderung, Recht, Wirtschaft, Katastrophe, Sonstiges), jede mit Symbol und der Anzahl der Ereignisse auf der
  Zeitleiste. Die Anzahl zählt die Zeile der Geschichte und die Ortsgeschichte auf den Lebenslinien zusammen; ein
  Ereignis auf mehreren Linien ist eines. Eine Art ohne Ereignis lässt sich wählen; der Filter bleibt für andere
  Zeitleisten.
- **Land oder Region:** nur, wenn die Ereignisse der Zeile aus mindestens zwei Ländern
  oder Regionen stammen. **Alle** und jedes Land
  oder jede Region nach der Anzahl der Ereignisse, eine Wahl. Gilt nur für die Zeile der Geschichte.
- **Auf den Lebenslinien:** die Option **Ortsgeschichte auf den Lebenslinien** ([A6.3.3](#A6.3.3)).
- **Der Filter in der Beschriftung:** „Geschichte · 3 Arten“ (die gewählten Arten, die die Zeitleiste hat),
  „Geschichte · Land oder Region“, bei beiden „Geschichte · 2 Filter“. Eine Beschriftung mit Filter ist getönt.
- **Nichts bleibt:** Die Zeile schreibt „Keine Ereignisse für die gewählten Arten“ (am Telefon „Keine Ereignisse“)
  und **Filter aufheben**. **Filter aufheben** hebt Arten und Land auf einmal auf; die Ortsgeschichte auf den
  Lebenslinien bleibt.
- **Grenzen:** Die Optionen sind keine Daten des Stammbaums: Sie gehen in keinen Export, kein GEDCOM und keine
  Sicherung. Ein Land, das die Forschung nicht mehr kennt, wird nicht verwendet. Ein weiteres Fenster ([A6.8](#A6.8))
  übernimmt die Änderung.
- **Bedienung:** App: **Geschichte ▾** → **Arten von Ereignissen**, **Land oder Region**, **Auf den Lebenslinien**,
  **Filter aufheben**. Am Computer ein Fenster unter der Beschriftung, am Telefon und Touchscreen ein unteres Blatt.
- **Gilt seit:** App 3.31.0

<!-- zdroj: app:3e3e4949 src/ui/timeline-history-ui.ts showTimelineHistoryOptions, drawTimelineHistoryOptions (oblast jen hist.regions ≥ 2 nebo uložená; místní off/none), clearTimelineHistoryFilter · src/timeline.ts filterTimelineHistory (oblast jen řádek), timelineHistoryRowState, toggleTimelineKind, clearTimelineFilter (local zůstane), timelineFilterKindCount · app:601f52d4 timelineHistoryFacets (počty jednou podle id, řádek + místní), .tl-hist-btn.is-filtered · src/timeline-chart.ts historyFilterText · src/settings.ts getTimelineHistory/setTimelineHistory (lifelineByTree.timeline, jen zařízení), TimelineHistoryOptions · src/history.ts timelineHistoryRegion (neznámá oblast → všechny) · strings.ts history.timelineOptKinds, timelineOptRegion, timelineOptAllRegions, timelineOptLines, timelineFilterKinds, timelineFilterBoth, timelineClearFilter, timelineEmptyFilter, timelineEmptyFilterShort, kinds.* · dirigent:spec/121 K3.1 -->

<a id="A6.3.3"></a>
### A6.3.3 Ortsgeschichte auf den Lebenslinien

Die Option **Ortsgeschichte auf den Lebenslinien** zeichnet die Ortsgeschichte und die Funde der Forschung aus
Quellen direkt auf den Lebensbalken der Person, im Jahr des Ereignisses.

- **Welche Ereignisse:** **Ortsgeschichte** und **Aus Forschungsquellen** ([R4.7](R4-places.md#R4.7)) im Ort, in
  dem die Person im Jahr des Ereignisses lebte. Bei einem Zeitraum ab dem ersten Jahr, in dem sie dort lebte; unter
  dem Balken läuft dann ein Streifen bis zum Ende des Zeitraums (höchstens bis zum Ende des Balkens).
- **Aussehen:** das Symbol der Art in einem Rahmen in der Farbe der Herkunft. Ein Symbol näher als 10 px am Punkt
  eines Ereignisses oder an der Markierung eines gemeinsamen Ereignisses rückt 11 px zur Seite. Nahe Symbole
  gruppieren sich wie in der Zeile der Geschichte, mit Abzeichen der Anzahl. Unter 1,5 px pro Jahr (lange Achse am
  Telefon) hat eine Linie ein Symbol mit allen Ereignissen.
- **Detail:** Überfahren zeigt eine Zeile je Ereignis mit dem Ort und bei einem Fund die Quelle. Ein Klick am
  Computer öffnet die Personenkarte in der Zeile des Ereignisses. Am Telefon und Touchscreen ein unteres Blatt mit den
  Ereignissen und **In der Personenkarte öffnen ›**.
- **Standard:** aus. Die Option gilt für den Stammbaum und wird gemerkt ([A6.3.2](#A6.3.2)). Der Filter der Arten
  gilt auch für sie.
- **Grenzen:** Sind in den Einstellungen **Ortsgeschichte** und **Aus Forschungsquellen** beide aus, lässt sich die
  Option nicht einschalten. Ohne Ortsgeschichte auf der Zeitleiste schreibt die Option „Auf der Zeitleiste gibt es
  keine Ortsgeschichte.“ Die Symbole gibt es nur auf dem Bildschirm; Druck und Poster zeichnen sie nicht. Die
  Tastatur erreicht sie nicht (Tab).
- **Bedienung:** App: **Geschichte ▾** → **Ortsgeschichte auf den Lebenslinien**
- **Gilt seit:** App 3.31.0

<!-- zdroj: app:967b6b97 src/history.ts computeTimelineHistory (place/local → čáry, rok příchodu moved, year2, source) · src/timeline.ts layoutTimelineLocal, timelineLocalX (LOCAL_CLEAR_PX 10, LOCAL_STEP_PX 11), LOCAL_DENSE_PX_PER_YEAR 1.5, timelineLocalOptionState (off/none), timelineHistoryRow (filtr druhů i na čáry) · src/timeline-chart.ts localSvg (jen screen, tl-loc-box, tl-loc-period, title se zdrojem LOCAL_SOURCE_MAX 60, role img mimo Tab) · src/ui/timeline-history-ui.ts openTimelineHistory, showTimelineLocalSheet · src/settings.ts TimelineHistoryOptions.local (výchozí false) · strings.ts history.timelineOptLocal, timelineOptLocalHint, timelineOptLocalOff, timelineOptLocalNone, timelineLocalAria, timelineLocalSource, openInCard · dirigent:spec/121 K2.1–K2.3 -->

<a id="A6.3.4"></a>
### A6.3.4 Personendetail auf der Achse, Zoom und Zeitlinie

Ein Klick auf den Lebensbalken, den Namen oder den Punkt eines Ereignisses öffnet das Personendetail direkt auf der
Zeitleiste, statt den Fokus zu verschieben. Die Jahre der Achse lassen sich zoomen und verschieben, die Zeitlinie zeigt
Jahr und Alter unter dem Zeiger.

- **Detail auf der Achse:** die Zeile der Person öffnet sich mit ihrem Leben im Maßstab der Achse, rechts ein Panel
  (auf dem Telefon ein Blatt). Abschnitte des Panels **Chronologie** (die Familie von der Person aus gesehen: „Bruder
  … geboren“, „Mutter … gestorben“; die Beziehung bei Zeilen anderer Personen, [A6.3.7](#A6.3.7)), **Familie**
  (Verwandte nach Verwandtschaftskreisen, [A6.3.5](#A6.3.5)), **Geschichte zu Lebzeiten** und **Orte und Häuser**;
  die aufgeklappten Abschnitte merkt sich das Gerät. Aktionen: **Personenseite**, **Größeres Detail**, **Auf das
  Leben zoomen**, **Familie auf der Achse**, **Fokussieren**, **Im Stammbaum zeigen**, **Auf der Karte**, in
  **Weitere Aktionen** auch **In der Forschung suchen**.
  - **Fokussieren** zeigt über der Achse den Chip „Fokus: …“ mit ×; die Zeile der fokussierten Person bleibt unter
    dem Jahreslineal angeheftet. **Familie auf der Achse** zeigt die Familie der Person als Auswahl des Fensters
    ([A6.3.6](#A6.3.6));
  - **Größeres Detail** ist eine Ebene über der Achse mit Porträt und Linienzeichen, ein Haus führt zu seiner Seite,
    Kinder „4 Kinder ›“; Escape, **← Zurück zur Achse** oder × bringen die Achse auf dieselben Jahre und dieselbe
    Verschiebung zurück. **Auf das Leben zoomen** im größeren Detail schließt es und kehrt zur Achse zurück, gezoomt
    auf das Leben der Person, mit offenem Panel und ihrer Zeile im Blick;
  - das Mausrad (und Berührung) über dem größeren Detail und über dem Panel scrollt deren Inhalt; weder der Stammbaum
    noch die Achse zoomen dabei. Das größere Detail hat eine einzige senkrechte Bildlaufleiste;
  - eine lebende Person in geschützter Ansicht: „Lebende Person: nur Initialen und Jahr.“;
  - Escape oder × schließt das Detail; ↑ und ↓ gehen zur Nachbarzeile, Enter oder Leertaste öffnet das Detail. Eine
    aus dem Detail geöffnete Personenseite kehrt zur Achse zurück, wie sie stand.
- **Zoom:** − ＋ und **Ganze Zeitleiste** in der Leiste (auf dem Telefon eine schwebende Spalte), Strg/⌘ + Mausrad und
  Zusammenziehen auf dem Touchpad um den Zeiger, Ziehen auf einer leeren Fläche, Umschalt + Mausrad verschiebt, auf
  dem Telefon zwei Finger. Ein Doppelklick auf den Balken oder **Auf das Leben zoomen** zoomt auf das Leben der
  Person. Tasten + − 0 ← →. Der Hinweis „Zoom: Ctrl + Mausrad“. Der Zoom bleibt beim Wechsel der Ansicht, nicht
  beim Wechsel des Stammbaums.
- **Zeitlinie:** eine gestrichelte Linie unter dem Zeiger mit dem Jahr und dem Alter jeder Person darin („etwa 34“
  bei geschätzter Geburt, † nach dem Tod). Ein Klick auf das Jahreslineal heftet ein Jahr an (höchstens zwei, ein
  drittes ersetzt das ältere); das Band zwischen zwei Jahren „1880 → 1914 · 34 Jahre“, die Leiste „1900 lebten 4 von
  12 Personen“.
- **Ausschnitt der Jahre:** Ziehen auf dem Lineal über mindestens 10 ganze Jahre zeigt nur diese Jahre; Escape hebt
  ihn auf. Eine Bewegung unter 6 px (mit Berührung 10 px) ist ein Klick.
- **Poster:** nur bei gezoomter Achse bietet es **Zeitraum der Zeitleiste** an: **Ganze Zeitleiste** („Die ganze
  Zeitleiste aller Jahre; der Zoom am Bildschirm bleibt.“) oder **Nur Ausschnitt 1880–1914** („Nur die Jahre
  1880–1914, alle Zeilen des Umfangs.“). Es beginnt jedes Mal mit der ganzen Zeitleiste und merkt sich nichts.
- **Überfahren** einer Zeile zeigt nach 300 ms die Karte der Person statt der Systembeschriftung.
- **Bedienung:** App: Ansicht **Zeitleiste**; Klick auf den Lebensbalken, den Namen oder einen Punkt; Leiste des
  Zooms; Jahreslineal.
- **Gilt seit:** App 3.35.0
- **Ab App 3.36.0:** der Abschnitt **Familie** ([A6.3.5](#A6.3.5)) ersetzt den Abschnitt **Zeitgenossen in der
  Familie** (Verwandte, deren Leben sich mit ihrem berührt hat, mit **Auf der Achse zeigen**). **Familie auf der
  Achse** setzt statt des Chips „Familie: …“ die Auswahl des Fensters und den Bereich der Achse **Auswahl**
  ([A6.3.6](#A6.3.6)).
- **Ab App 3.36.0:** der Abschnitt **Geschichte zu Lebzeiten** hat nur die Ereignisse, die die Person betreffen: aus
  den Orten und Jahren, in denen die Person lebte, wie die Personenkarte ([A6.3.8](#A6.3.8)); vorher alle Ereignisse
  der Zeile der Geschichte aus den Lebensjahren der Person. Der Filter der Arten der Achse ([A6.3.2](#A6.3.2)) gilt
  auch für den Abschnitt, der Filter des Landes oder der Region nicht. Ortsgeschichte ist im Abschnitt nur mit
  eingeschalteter **Ortsgeschichte auf den Lebenslinien** ([A6.3.3](#A6.3.3)). Blendet der Filter der Arten einen Teil
  der Geschichte der Person aus, sagt der Abschnitt „Der Geschichtsfilter der Zeitleiste blendet einen Teil der
  Geschichte dieser Person aus; die Personenkarte zeigt sie ganz.“ und **Geschichtsfilter** öffnet die Optionen der
  Geschichte der Achse. Die Zeile **Geschichte** zeigt weiter die Geschichte der ganzen Achse ([A6.3.1](#A6.3.1)). Der
  Wechsel zur Tabelle schließt das Detail (das Panel, das größere Detail, das Blatt auf dem Telefon und das Popover der
  Geschichte); zurück in der Zeitleiste öffnet sich das Detail nicht wieder.

<!-- zdroj 3.36.0: app:b7150631, b37cbd6a src/history.ts computeTimelineDetailHistory (parents: true, axisKinds, local jen s volbou, region filtr ne) · app:e1778677 axisHidden, src/ui/timeline-detail-ui.ts:628–634 (axisFilterHides, axisFilterOpen, byParentsNote, stateNoPlace) · app:4ae6e826 (přepnutí na Tabulku zavře panel, větší detail, list a okno dějin; po návratu se neotevře) · strings.ts timeline.detail.secHist, history.axisFilterHides, history.axisFilterOpen · dirigent:spec/166 C24 -->
<!-- zdroj: app:a85c48b3 src/ui/timeline-detail-ui.ts (detail na ose, panel, oddíly pamatované zařízením, Větší detail, čipy, HOVER_DELAY 300, přišpendlený řádek) · src/ui/timeline-zoom-ui.ts (přiblížení, čára času, piny, výřez, DRAG_PX_MOUSE 6, DRAG_PX_TOUCH 10) · src/timeline.ts TIMELINE_MIN_SPAN 10 · src/ui/export-image-ui.ts Úsek osy (jen při přiblížení, nepamatuje se) · strings.ts timeline.detail.*, timeline.actions.*, timeline.chips.*, timeline.zoom.*, timeline.time.*, print range.* · CHANGELOG.cs.md 3.35.0 „Časová osa: detail osoby přímo na ose“ · dirigent:spec/128 · app:e96e1d3d src/zoom.ts STANDALONE_VIEW_SELECTOR (.tld, .tl-hover, .tl-fzoom: kolečko detailu nativně), CSS body.tl-big-on .timeline-container overflow-y hidden, runTimelineDetailAction('life') ve velkém detailu closeTimelineBigDetail + zoomTimelineToLife + revealTimelineRow · e2e/timeline-detail-scroll.spec.ts · spec 128 §4 -->
<!-- zdroj 3.36.0: app:bd9ca3dd src/ui/timeline-detail-ui.ts timelineDetailSections (secFam místo současníků), timelineDetailActions ('family' v ⋯), showFamilyOnAxis · strings.ts timeline.detail.secFam, timeline.chips (bez čipu rodiny) · CHANGELOG.cs.md 3.36.0 „Rodina osoby na časové ose“ · dirigent:spec/164 K1.1 -->

<a id="A6.3.5"></a>
### A6.3.5 Der Abschnitt Familie und die Verwandtschaftskreise

Der Abschnitt **Familie** im Personendetail auf der Achse ([A6.3.4](#A6.3.4)) zeigt die Verwandten der Person nach
Verwandtschaftskreisen, von der engsten Familie bis zur ganzen Blutsverwandtschaft. Bei jedem Verwandten stehen die
Beziehung, die Jahre und die Zeit, die er gemeinsam mit der Person erlebt hat.

- **Kreis:** ein Verwandter steht in einem Kreis nach den Generationen bis zum gemeinsamen Vorfahren (nach oben) und
  von ihm abwärts. Die direkte Linie (Vorfahr, Nachkomme) hat den Kreis nach der Zahl der Generationen, eine
  Seitenlinie einen weniger. Die Partner der Person sind in Kreis 1, die Partner der Verwandten in keinem Kreis. Ein
  Verwandter, der auf zwei Wegen erreichbar ist, hat den kleineren der Kreise.

| Kreis | Was er hinzufügt | Gruppen |
|---|---|---|
| 1 | Engste Familie | Eltern, Geschwister, Partner, Kinder |
| 2 | + Großeltern, Onkel und Tanten | Großeltern, Onkel und Tanten, Neffen und Nichten, Enkel |
| 3 | + Cousins und Cousinen | Urgroßeltern, Großonkel und Großtanten, Cousins und Cousinen, Großneffen und Großnichten, Urenkel |
| 4 | + Cousins und Cousinen der Eltern | Ururgroßeltern, Urgroßonkel und -tanten, Cousins der Eltern, Kinder der Cousins, Urenkel der Geschwister, Ururenkel |
| **alle** | Ganze Blutsverwandtschaft | dazu Weitere Blutsverwandte |

- Ein Kreis enthält auch alle kleineren Kreise. Ein Schritt führt über Eltern und Kinder; die Verbindung eines Stief-
  oder Pflegeelternteils zählt nicht. Durch eine Platzhalterperson führt der Schritt hindurch, im Ergebnis ist die
  Platzhalterperson nicht. In einer Gruppe stehen die Verwandten nach der Geburt.
- **Bedienung des Kreises:** „Kreis − {n} +“ und was der Kreis hinzufügt; ein Kreis, der niemanden hinzufügt, hat
  „· niemand weiter“. − in Kreis 1 und + bei der ganzen Blutsverwandtschaft gehen nicht. Das Detail beginnt mit Kreis
  1; der zuletzt gewählte Kreis gilt bis zum Schließen des Fensters. Zeilen, die + hinzufügt, werden kurz
  hervorgehoben.
- **Eigene Richtungen:** ist die Auswahl des Fensters die Familie derselben Person mit eigenen Richtungen
  ([A6.6.5](#A6.6.5)), zeigt der Abschnitt diese: „eigene“ und die Regel in Worten, die Gruppe **Partner der
  Verwandten** bei **+ Ehepartner**. − geht aus eigenen Richtungen auf den größten Kreis, der ganz in sie passt, + auf
  den kleinsten Kreis, der sie ganz umfasst.
- **Zeile eines Verwandten:** die Beziehung zur Person (Ehemann oder Ehefrau in einer Ehe, sonst Partner oder
  Partnerin), der Name mit Verweis, die Jahre und die gemeinsame Zeit ([A6.3.6](#A6.3.6)); „~“ bei geschätzter
  Geburt. Eine lebende Person in geschützter Ansicht hat nur Initialen, ohne Jahre und gemeinsame Zeit.
- Eine Gruppe zeigt 12 Verwandte, dann fügt „und {n} weitere ›“ 50 weitere hinzu.
- **Aktionen:** **Bearbeiten…** öffnet den Dialog **Familie anpassen** ([A6.6.5](#A6.6.5)), **Übernehmen** zeigt das
  Ergebnis auf der Achse. **Auf der Achse zeigen** zeigt die Familie im gewählten Kreis auf der Achse
  ([A6.3.6](#A6.3.6)). **Als Liste speichern…** öffnet eine neue Liste mit der Regel **Familie einer Person**
  ([A11.6](A11-lists-of-people.md#A11.6)).
- **Grenzen:** eine Person ohne Verwandte im Stammbaum hat nur „Hat im Stammbaum keine Verwandten.“ ohne Bedienung.
  In einem schreibgeschützten Stammbaum gibt es **Bearbeiten…** nicht; in einem Stammbaum, dessen Listen
  schreibgeschützt sind, gibt es **Als Liste speichern…** nicht.
- **Bedienung:** App: Ansicht **Zeitleiste** → Personendetail → Abschnitt **Familie**.
- **Gilt seit:** App 3.36.0

<!-- zdroj: app:bd9ca3dd src/lineage.ts kinRingOf (a > 0 && b > 0 ? a + b − 1 : a + b), kinRings (descentChildren, ancestorGenerations 'both', zástupné projde, menší kruh vyhraje), ringSet (osoba + kruhy ≤ n; 'all' pokrevní + partneři osoby), ringGroupKey, groupByRing (pořadí podle narození), stepRing (− z vlastních os největší kruh uvnitř, + nejmenší, který obsáhne) · src/ui/timeline-detail-ui.ts familyHtml (famNone bez ovládání, ringStepperHtml nobody, Upravit… ne isReadOnly, Uložit jako seznam… ne listsReadOnly), familySelOf (výběr okna téže osoby, jinak detailRing výchozí 1), familyRowHtml (shielded bez let), FAM_SHOWN 12, FAM_MORE 50, NEW_RING_MS 1600 · src/chronology-kin.ts familyRelTerm, partnerTerm · strings.ts timeline.detail.secFam, famShow, famSave, famNone, famMore, famGroups.*, timeline.ring.*, selection.edit · app:640827fa · CHANGELOG.cs.md 3.36.0 „Rodina osoby na časové ose“ · dirigent:spec/164 K1.1, K1.3 -->

<a id="A6.3.6"></a>
### A6.3.6 Die Familie einer Person auf der Achse und die gemeinsame Zeit

**Auf der Achse zeigen** im Abschnitt **Familie** und **Familie auf der Achse** in den **Weiteren Aktionen** des
Details setzen die Auswahl des Fensters **Familie: {Person}** ([A6.6.5](#A6.6.5)) und den Bereich der Achse
**Auswahl**. Die Achse zeigt dann die Familie so, dass zu sehen ist, was sie gemeinsam mit der Person erlebt hat.

- **Kreis:** **Auf der Achse zeigen** nimmt den Kreis oder die eigenen Richtungen des Abschnitts, **Familie auf der
  Achse** Kreis 1.
- **Achse mit der Familie einer Person:** gilt, wenn die Auswahl des Fensters die Familie einer Person und der Bereich
  der Achse **Auswahl** ist, oder wenn die Achse die Auswahl nur hervorhebt (**Diese Ansicht**, **Ganzer
  Stammbaum**):
  - die Zeile der Person ist oben angeheftet;
  - der Lebensbalken jedes Verwandten ist blass, voll nur in den mit der Person gemeinsamen Jahren; daneben steht eine
    kurze Notiz mit der Beziehung und der gemeinsamen Zeit („Vater · 42 J. gemeinsam“), auf dem Telefon unter dem
    Namen;
  - über die ganze Achse führen gestrichelte Linien der Geburt und des Todes der Person, auf dem Jahreslineal
    „* 1850“ und „† 1920“ (die Linie des Todes fehlt bei einer lebenden Person und bei einer Person ohne Sterbedatum);
  - Personen der Familie ohne Geburtsjahr haben ihre Zeilen am Ende, nach Namen, ohne Balken, mit „Geburtsjahr
    unbekannt“;
  - Überfahren einer Zeile zeigt „{Beziehung} · {Name}: {gemeinsame Zeit}“.
- **Die gemeinsame Zeit** wird aus den Daten von Geburt und Tod berechnet; die Regeln gelten in dieser Reihenfolge:

| Fall | Im Abschnitt Familie | Notiz auf der Achse |
|---|---|---|
| die Leben überschneiden sich nicht | sind sich nie begegnet | nie begegnet |
| beide leben | leben beide noch | leben beide |
| der Tod eines von beiden ist nicht bekannt (das Leben endet mit dem letzten Eintrag) | mindestens N Jahre gemeinsam | mind. N J. gemeinsam |
| der Verwandte wurde zu Lebzeiten der Person geboren und starb zu ihren Lebzeiten | N Jahre gemeinsam | N J. gemeinsam |
| der Verwandte wurde zu Lebzeiten der Person geboren | geboren, als er/sie N war | * als er/sie N war |
| der Verwandte starb zu Lebzeiten der Person, geboren vor ihr | starb, als er/sie N war | † als er/sie N war |
| sonst (der Verwandte lebte vor der Person und nach ihr) | N Jahre gemeinsam | N J. gemeinsam |

- N ist das Alter der Person oder die Länge der gemeinsamen Jahre in ganzen Jahren. Geburt im ersten Lebensjahr der
  Person: „geboren in seinem/ihrem Geburtsjahr“, Tod darin: „starb in seinem/ihrem Geburtsjahr“. „~“ vor der Zahl:
  die Geburt eines von beiden ist geschätzt. Bei unbekanntem Tod und gemeinsamer Zeit unter 1 Jahr wird gesagt, wann
  der Verwandte geboren wurde.
- Ohne das Geburtsjahr eines von beiden und bei einer lebenden Person in geschützter Ansicht wird die gemeinsame Zeit
  nicht genannt.
- **Kreis in der Leiste:** ab einer Fensterbreite von 1024 px steht in der Leiste der Achse neben dem Umschalter des
  Bereichs der Kreis − / + der Familie und ×. − und + in der Leiste und im Abschnitt **Familie** sind ein Zustand;
  die Änderung meldet der Bildschirmleser („Familie: {Person} · Kreis 2 · 17 Personen“).
- **× Auswahl Familie: {Person} aufheben** stellt die Auswahl und den Bereich der Achse wieder her, die vor **Auf der
  Achse zeigen** galten; gibt es keine (Auswahl gemerkt oder anderswo gewählt), hebt es die Auswahl auf.
- **Grenzen:** Notizen, blasse Balken und die Linien der Geburt und des Todes gibt es nur auf dem Bildschirm, Poster
  und Druck zeichnen sie nicht. Das Löschen der Person, deren Familie die Auswahl ist, bringt die Achse auf den Bereich
  von vor **Auf der Achse zeigen** zurück.
- **Bedienung:** App: Personendetail auf der Achse → Abschnitt **Familie** → **Auf der Achse zeigen**; **Weitere
  Aktionen** (⋯, auf dem Telefon das Blatt des Details) → **Familie auf der Achse**; Leiste der Achse: Kreis − / +, ×.
- **Gilt seit:** App 3.36.0

<!-- zdroj: app:bd9ca3dd src/ui/timeline-detail-ui.ts timelineFamilyShared, showFamilyOnAxis (výběr okna family, rozsah 'sel', familyBack pro ×, scrollTop 0), runTimelineDetailAction 'family' → kruh 1, timelineDetailActions, clearFamilySelection, timelineFamilyGoneScope, timelineRingShown (≥ 1024 px, rozsah sel), renderTimelineRing (živé oznámení), sharedText, sharedShort · src/timeline.ts sharedTime (pořadí pravidel), sharedSpanOf (bez roku narození nebo chráněná žijící → null, unknownEnd poslední záznam) · src/timeline-chart.ts, src/renderer.ts (osoba nahoře, bledá čára mimo společná léta, poznámka u čáry, na telefonu pod jménem, čáry narození a úmrtí s popisky na pravítku, řádky bez roku narození na konci, jen obrazovka) · src/ui/timeline-scope-ui.ts tl-ring · app:1631a97d (smazaná osoba → rozsah předtím) · strings.ts timeline.shared.*, timeline.noBirth, timeline.actions.family, scope.clearFamily, clearFamilyTitle · app:640827fa · dirigent:spec/164 K1.3, §3, §4, O3, O4 -->

<a id="A6.3.7"></a>
### A6.3.7 Die Beziehung zur Person in der Chronologie

Eine Zeile der Chronologie über eine andere Person nennt, wer diese Person für die Person ist, deren Leben die
Chronologie beschreibt: „Sohn Josef Horák geboren“, „Tochter Marie Horáková gestorben (2 Jahre)“, „Heirat — Ehefrau
Anna Vlková“.

- **Wo:** die Chronologie im Personendetail auf der Achse ([A6.3.4](#A6.3.4)), der **Lebenslauf** in der
  Personenkarte und auf der Personenseite ([A7.6](A7-book-pages-and-export.md#A7.6)), gespeicherte Familienseiten und
  das Buch.
- **Beziehung:** Kind, Elternteil und Partner aus den Daten der Person; ein Partner aus einer Ehe (auch einer
  geschiedenen) ist Ehemann oder Ehefrau, aus einer Partnerschaft ohne Ehe Partner oder Partnerin. Die übrigen
  Verwandten haben dieselben Wörter wie der Abschnitt **Familie** ([A6.3.5](#A6.3.5)). Die Beziehung steht gedämpft
  direkt vor dem Namen.
- **Das Wort der Beziehung** richtet sich nach dem Geschlecht der anderen Person („Sohn … geboren“, „Tochter …
  geboren“, bei nicht angegebenem Geschlecht „Kind … geboren“), der Name wird nicht gebeugt.
- **Gleiche Namen:** zwei Personen mit demselben angezeigten Namen in einer Chronologie haben hinter dem Namen das
  Geburtsjahr („(* 1873)“); beim Tod eines Kindes auch das Alter („(* 1873, 2 Jahre)“, sonst „(2 Jahre)“). Eine
  lebende Person in geschützter Ansicht hat weder Jahr noch Alter.
- **Teilnahme an einem fremden Ereignis** (Pate, Zeuge, [A10.5](A10-shared-events.md#A10.5)) nennt die Beziehung nur
  bei Verwandten; eine Person, die nicht verwandt ist, hat nur den Namen.
- **Eine Beziehung ohne Heirat:** der Beginn einer Verbindung, die nie eine Ehe war, ist der Beginn einer
  Beziehung, keine Heirat: die eigene Zeile „Beginn der Beziehung — Partnerin Anna Vlková“ (ohne bekannten Partner
  „Beginn der Beziehung“), die Zeile über einen Verwandten „Tochter Marie Horáková ging eine Beziehung ein“. Ihr Ende
  ist eine Trennung.
- **Bedienung:** ohne Einstellung; gilt in der Sprache der App.
- **Gilt seit:** App 3.36.0
- **Ab App 3.37.0:** das Alter eines Verwandten beim Tod mit unsicherem Datum ist „(etwa 28)“ wie auf den
  Familienseiten; ergeben die Daten kein Alter („>1880“), keines.

<!-- zdroj 3.37.0: app:c4756970 src/chronology-kin.ts (ageReached, card.ageAbout místo ageBetween) -->
<!-- zdroj: app:bec70eaa, 043aa3cf, d5146892 src/chronology-kin.ts kinWordFor (dítě, rodič, partnerTerm: married/divorced → manžel/manželka, jinak partner; ostatní findRelationship), familyRelTerm, twinNames, afterName (kinTwin, kinAge, shielded bez roku a věku), kinPointHtml, kinCoupleEventHtml, kinNamesHtml (vztah jen u příbuzných), fillKin (span.ev-rel, nezlomitelná mezera) · strings.ts personModal.kinBorn, kinDied, kinDiedBuried, kinBuried, kinMarried, kinDivorced, kinParted, kinAge, kinTwin, lifelineMarried, sectionLifeline · CHANGELOG.cs.md 3.36.0 „Vztah v chronologii“ · app:640827fa · dirigent:spec/164 §12, K1.7 -->
<!-- zdroj: app:82793dbc src/chronology-kin.ts:236 (unmarried → kinPartnered), :241 (lifelinePartnership, lifelinePartnershipUnknown) · strings.ts personModal.kinPartnered, lifelinePartnership, lifelinePartnershipUnknown · dirigent:spec/166 D2 -->

<a id="A6.3.8"></a>
### A6.3.8 Geschichte zu Lebzeiten einer Person

Geschichte zu Lebzeiten sind die geschichtlichen Ereignisse, die eine Person betreffen: Ereignisse der Orte, an denen
die Person lebte, aus den Jahren, in denen sie dort lebte. Dieselbe Regel wählt die Geschichte in der Personenkarte,
im Detail der Person in der Zeitleiste, auf der Personenseite, im Buch, auf den Familienseiten und im Geschenk.

- **Orte der Person:** die Orte der Angaben der Person mit Jahr: Geburt, Tod, Ehen, Scheidungen, eigene Ereignisse
  der Person und Ereignisse ihrer Verbindungen. Der Ort eines Ritus oder einer Urkunde zählt nicht: **Taufe**,
  **Firmung**, **Erstkommunion**, **Bar Mitzwa**, **Bat Mitzwa**, **Ordination**, **Beerdigung**, **Einäscherung**,
  **Testament**, **Nachlassverfahren**, **Patenschaft** und **Trauzeuge**, ab App 3.40.0 auch **Exhumierung**. Bei
  einer Person ohne Geburt vertritt die erste Taufe die Geburt: mit dem Geburtsort, wenn er erfasst ist, sonst mit
  dem Ort der Taufe.
- **Jahre an einem Ort:** von 5 Jahren vor der ersten Angabe am Ort bis 5 Jahre nach der letzten, frühestens ab 1600
  und längstens bis zu diesem Jahr. Ein Zeitraum (Wohnort von–bis) zählt bis zu seinem letzten Jahr. Eine Person kann
  in einem Jahr an zwei Orten leben.
  - Mit einem Todesjahr längstens bis zum Todesjahr; der Sterbeort gilt so bis zum Ende des Lebens.
  - Eine Person ohne Tod (ohne Datum und ohne das Zeichen **Verstorben**), deren letzte Angabe aus den letzten 30
    Jahren ist, lebt am Ort der letzten Angaben bis zu diesem Jahr.
  - In einer Region oder einem Land zählen die Jahre aus allen ihren Orten, nur in den Jahren, in denen der Ort zur
    Region gehörte; ein Umzug innerhalb der Region unterbricht sie nicht.
- **Lebensjahre:** vom Geburtsjahr (ohne es von der ersten Angabe) bis zum Todesjahr. Eine Person mit dem Zeichen
  **Verstorben** ohne Todesdatum lebt bis zur letzten Angabe. Eine Person ohne Tod lebt bis zu diesem Jahr, wenn ihre
  letzte Angabe aus den letzten 30 Jahren ist, sonst bis 5 Jahre nach der letzten Angabe.
- **Welche Ereignisse:** ein Ereignis einer Region oder eines Landes nach den Jahren in der Region; die Geschichte
  eines Ortes nach den Jahren am Ort; Funde aus den Quellen der Forschung nach den Jahren am Ort und in seinen
  Regionen. Bei einem Zeitraum genügt ein gemeinsames Jahr. Immer nur in den Lebensjahren der Person. Jedes Ereignis
  steht bei der Person einmal.
- **Orte der Eltern:** eine Person ohne eigenen Ort mit Jahr bekommt die Geschichte nach den Orten der Eltern (nicht
  der Großeltern), bei jedem Elternteil bis zum Ende seines Lebens und nur in den Lebensjahren der Person. Karte und
  Detail auf der Achse sagen es mit dem Satz „Für diese Person ist kein Ort mit Jahr erfasst; die Geschichte folgt den
  Orten der Eltern.“; Personenseite und Buch haben bei jedem Ereignis „nach den Orten der Eltern“.
- **Ohne Orte:** hat weder die Person noch haben die Eltern einen Ort mit Jahr, sagen Karte, Detail auf der Achse,
  Personenseite und Buch (unter der Zeitleiste der Person) nur „Weder diese Person noch ihre Eltern haben in den Daten
  einen Ort mit Jahr; Geschichte nach Orten lässt sich nicht auswählen.“
- **Wo:**
  - die Personenkarte und der Abschnitt **Geschichte zu Lebzeiten** im Detail der Person in der Zeitleiste
    ([A6.3.4](#A6.3.4));
  - die Personenseite ([A7.6](A7-book-pages-and-export.md#A7.6)) und das Buch mit dem Teil **Die Zeit (Geschichte)**
    ([A7.4](A7-book-pages-and-export.md#A7.4)); das Buch gibt bei einer Person höchstens 3 Ereignisse, bei voller
    Ausführlichkeit 6;
  - jede Personenseite der Familienseiten, mit eingeschalteter Gruppe **Geschichte** in der Zeile **Personenseiten**
    ([A7.5](A7-book-pages-and-export.md#A7.5));
  - die Seiten und das Buch des Geschenks ([A7.9.3](A7-book-pages-and-export.md#A7.9.3));
  - die Zeitleiste einer Stammlinie: Ereignisse der Orte und Jahre der Mitglieder der Stammlinie und ihrer Ehefrauen
    und Ehemänner ([A7.5.1](A7-book-pages-and-export.md#A7.5.1)).
- **Grenzen:**
  - die Zeile der Geschichte über die ganze Achse ([A6.3.1](#A6.3.1)) und die Zeitleiste einer Stammlinie nehmen die
    Orte der Eltern nicht;
  - eine geschützte lebende Person hat in einer Ausgabe keine Geschichte nach den Orten der Eltern und keinen Satz
    ohne Orte; das Geschenk gibt ihr keine Geschichte. In der Zeitleiste einer Stammlinie zählt sie nicht
    ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Bedienung:** App: Einstellungen **Zeitgeschehen im Lebenslauf**; Zeitleiste → Detail der Person → **Geschichte zu
  Lebzeiten**; Dialog des Buchs, Teil **Die Zeit (Geschichte)**; Dialog der Seiten, Zeile **Personenseiten**, Gruppe
  **Geschichte**.
- **Gilt seit:** App 3.36.0

<!-- zdroj: app:b7150631, b37cbd6a, 236607e3, 3b9f2791, d45046d1, 1a84d85b (ověřeno na cc8fc500) · src/history.ts residencePoints (RESIDENCE_KINDS, první křest za narození), LIVED_MARGIN 5, PRESENT_YEARS 30, HISTORY_EARLIEST_YEAR 1600, lifeEndYear, livedSpan, placesInYear, personLived (kraj ze všech míst v letech vazby), livedYearOf (jen v lo–hi), parentResidences (jen rodiče, každý do konce svého života), lifeBounds (lo = narození ?? první údaj), computePersonHistory (každá událost jednou), computeTimelineHistory, computeTimelineDetailHistory · src/events.ts:146 NOT_RESIDENCE_EVENT_TYPES · src/person-page.ts:772 (parents jen mimo chráněnou žijící), historyNoPlace · src/book-blocks.ts:629 historyMax 3 / 6 · src/ui/history-card-ui.ts:323 · src/ui/timeline-detail-ui.ts:631–634 · src/rod-timeline.ts buildRodTimeline (členové a manželé, bez rodičů, chráněná osoba se nepočítá) · strings.ts history.byParents, byParentsNote, stateNoPlace, timeline.detail.secHist, eventTypes.* · CHANGELOG.cs.md 3.36.0 „Dějiny za života“ · dirigent:spec/166 K2.6, N8, N9, D7 -->
<!-- zdroj 3.40.0: app:ed9c045b src/events.ts NOT_RESIDENCE_EVENT_TYPES (+exhumation), src/ui/table-view/table-events.ts lifeCategory (exhumation → death) · CHANGELOG.cs.md 3.40.0 „Exhumace“ (místo není místem pobytu) -->

<a id="A6.3.9"></a>
### A6.3.9 Die Namensspalte

Die Namensspalte links der Achse ist so breit, wie die Namen es brauchen. Die App misst die Namen vor jedem Zeichnen
in der Schrift der Achse; wird die Schrift noch geladen, berechnet sie die Spalte nach dem Laden neu. Bis App 3.37.0
hatte die Spalte eine feste Breite (160 px, auf dem Telefon 96 px) und schnitt lange Namen ab.

- **Anordnung:** alle Zeilen haben in einem Zeichnen dieselbe Höhe.
  - am Computer stehen Name und Jahre in einer Zeile, die Jahre als Spalte rechts, wenn so alle Namen ganz passen;
  - sonst hat jeder Name seine eigene Zeile und darunter in kleiner Schrift die Jahre. Auf dem Telefon stehen die
    Jahre immer unter dem Namen; bei der Familie einer Person auf der Achse stehen dort statt der Jahre die Beziehung
    und die gemeinsame Zeit ([A6.3.6](#A6.3.6));
  - Jahre: „1705–1760“, eine lebende Person „1950–“, ein unbekanntes Ende „1705–?“, ohne Geburtsjahr „† 1709“.
- **Breite der Spalte:** am Computer von 160 px bis zu einem Viertel der Breite der Achse, wobei diese Obergrenze
  immer zwischen 220 und 300 px liegt; auf dem Telefon von 96 px bis zu einem Drittel der Breite der Achse; im Druck
  160 bis 300 px. Das Personendetail nimmt sich sein Feld vor dem Messen.
- **Kürzen:** ein Name, der nicht in die Spalte passt, wird in dieser Reihenfolge gekürzt:
  1. ohne Titel;
  2. der erste Vorname ganz, die weiteren als Initialen („Josef V. Horák“);
  3. alle Vornamen als Initialen („J. V. Horák“);
  4. zwei Zeilen: die Vornamen über dem Nachnamen, dann der erste Vorname mit Initialen über dem Nachnamen, dann der
     Nachname nach dem Bindestrich umbrochen („Horáková-“ / „Vlková“), zuletzt Initialen über dem Nachnamen.

  Der Nachname wird nicht gekürzt und bricht nur nach einem Bindestrich um. Auslassungspunkte „…“ kommen nur dort, wo
  keine Form passt. Zwei Zeilen bekommt ein Name nur, wenn er auch gekürzt nicht in eine Zeile passt; die Zeilen der
  ganzen Achse sind dann höher.
- **Gleiche Kürzung:** zwei Personen, deren Namen sich zur selben Form kürzen würden, behalten die Vornamen ganz (in
  einer Zeile oder über dem Nachnamen).
- **Notiz unter dem Namen:** Beziehung und gemeinsame Zeit auf dem Telefon verbreitern die Spalte nicht; was nicht
  passt, endet mit Auslassungspunkten. Jahre unter dem Namen verbreitern die Spalte.
- **Geöffnete Zeile:** im Detail auf der Achse ([A6.3.4](#A6.3.4)) ist der Name ganz, in der Spalte umbrochen, und die
  Zeile ist so hoch, wie der Name es braucht.
- **Finger halten:** auf einem Touchscreen zeigt ein eine halbe Sekunde auf einem Namen oder einer Linie gehaltener
  Finger ein Kärtchen mit dem ganzen Namen, wie beim Überfahren mit der Maus. Eine Bewegung des Fingers um mehr als
  10 px oder ein zweiter Finger (Zusammenziehen) bricht das Halten ab. Das Heben des Fingers blendet das Kärtchen aus
  und öffnet das Detail nicht; ein kurzes Tippen öffnet das Detail wie früher.
- **Poster:** die Namensspalte hat die Breite des längsten ganzen Namens mit Jahren und Linienzeichen, von 190 bis
  360 px; die Jahre stehen als Spalte rechts. Auslassungspunkte kommen erst über 360 px. Das PDF in Blättern hat
  dieselbe Spalte wie das Bild.
- **Druck** (Druck des Browsers, Strg+P): die ganze Achse ohne Detail, die Spalte wird gleich gekürzt wie auf dem
  Bildschirm.
- **Bedienung:** App: Ansicht **Zeitleiste**; auf einem Touchscreen den Finger auf einem Namen halten; **Poster
  exportieren**.
- **Gilt seit:** App 3.37.0

<!-- zdroj: app:e28aa5cb, fd34000e, 9acab771 src/timeline-names.ts timelineLabelBounds (print 160–300, narrow 96–w/3, jinak 160–min(300, max(220, w/4))), labelYears, nameVariants, twoLineVariants, surnameBreaks, planTimelineLabels (line/under/two, rowH 30/28, 44/40, stejný tvar → celé křestní jméno, ellipsize jen když nic nesedí, poznámka spec 164 sloupec nerozšiřuje), posterLabelW (190–360) · src/renderer.ts timelineNameMeasure, timelineFontsPending, beforeprint timelinePrinting · src/timeline-chart.ts timelineRowSub, plakát labelYears vpravo · src/ui/export-image-ui.ts timelinePosterGeometry(model, meta, branches) · src/ui/timeline-detail-ui.ts wireTimelineHold (HOLD_MS 500, HOLD_MOVE_PX 10, druhý prst, swallow click), timelineOpenRow labelW · v3.36.0 renderer LABEL_W 96/160 · CHANGELOG.cs.md 3.37.0 -->

<a id="A6.4"></a>
## A6.4 Fächer

Der Fächer zeigt die Vorfahren der zentralen Person in Kreissegmenten, Generation für Generation.

- **Form:** **Halbkreis** · **Vollkreis** · **Beidseitig** (Vorfahren und Nachkommen).
- **Generationen** der Vorfahren 3–10, Standard 5. In der Form Beidseitig **Nachkommen** 1–5, Standard 3.
  - **App neuer als 3.41.0:** die Wahl geht von 3 bis zum entferntesten bekannten Vorfahren der zentralen Person,
    dahinter steht **Alle**. **Alle** richtet sich nach der Person in der Mitte: nach dem Zentrieren einer anderen
    Person zeigt sie alle deren Generationen. Eine gewählte Zahl bleibt, auch wenn die neue Person nicht so viele
    Generationen hat; die äußeren Ringe sind dann leer. Druck und Poster haben so viele Generationen wie der
    Bildschirm, der Fächer im Geschenk alle ([A7.9](A7-book-pages-and-export.md#A7.9)), der Fächer in den
    Familienseiten höchstens 10 ([A7.4.3](A7-book-pages-and-export.md#A7.4.3)).
- Nummerierung der Vorfahren: 1 ist die zentrale Person, der Vater der Person n hat die Nummer 2n, die Mutter 2n+1.
  Die Linie des Vaters ist links. Nummern an den Segmenten schaltet die Einstellung **Fächerdiagramm**
  „Kekulé-(Ahnen-)Nummern anzeigen“ ein (Standard aus).
- Eltern sind die ersten zwei erfassten Eltern der Person. Eine nicht biologische Beziehung (Adoption, Stief-,
  Pflegeverhältnis) ist am Segment gekennzeichnet.
- Ein Vorfahr, der im Fächer ein zweites Mal vorkommt, wird erneut gezeichnet, aber nicht weiter entfaltet; Legende
  **↻ wiederholt (Ahnenschwund)**. Die Auswahl **Erstes Vorkommen zeigen** springt an seine erste Stelle.
- Nachkommen (Form Beidseitig): Partnerschaften in der Reihenfolge der Hochzeiten (Datum der Hochzeit, dann
  Reihenfolge in den Daten), Kinder nach Geburt. Ein unbekannter Partner sammelt die Kinder ohne zweiten Elternteil.
  Eine Partnerschaft ohne Kinder ist nur bei der zentralen Person zu sehen.
- **Farben:** **Geschlecht** · **Linien** (vier Linien der Großeltern: Vater des Vaters, Mutter des Vaters, Vater
  der Mutter, Mutter der Mutter) · **Stammlinien** ([A4](A4-surnames-and-families.md)).
  - **Ab App 3.30.0:** **Linien** in den Farben der **Linienmarkierung** ([A6.1.5](#A6.1.5)): die Seite des Vaters
    blau (Vater des Vaters blau, Mutter des Vaters blaugrün), die Seite der Mutter rosa (Vater der Mutter rosa,
    Mutter der Mutter himbeerrot), die Eltern in einem zarten Ton ihrer Seite, die Nachkommen in der Form Beidseitig
    ocker. Bis 3.29.0 andere Töne.
  - **Ab App 3.30.0:** **Stammlinien** färben nach der Seite des Fächers, mit einer Legende nach Seiten und dem
    Hervorheben einer Stammlinie ([A6.4.1](#A6.4.1)).
- **Ursprüngliche Person** bringt den Fächer zurück zu der Person, von der aus begonnen wurde.
- **Gilt seit:** Fächer App 1.8.0; neuer Fächer mit Formen, Farben und Ahnenschwund App 3.20.0
- **Ab App 3.27.0:** eine Partnerschaft ohne Datum der Hochzeit wird nach dem spätesten möglichen Datum der
  Hochzeit geordnet: dem früheren aus dem Ende der Partnerschaft (Scheidung) und der Geburt des ersten Kindes der
  Partnerschaft. Eine Hochzeit „vor 1982“ steht vor einer Hochzeit im Jahr 1982. Eine Partnerschaft ohne diese Daten
  kommt nach den anderen. Dieselbe Reihenfolge haben die Partner neben der Person und die Marken der Ehefolge („1. ∞“)
  auf den Karten.
- **Ab App 3.33.0:** eine Person mit Reihenfolge der Ehen von Hand hat die Partner und die Nummern der Ehen in dieser
  Reihenfolge, auch im Fächer in der Form **Beidseitig** ([A6.1.7](#A6.1.7)).
- **Ab App 3.34.0:** der Fächer zoomt (Mausrad, Zwei-Finger-Geste, **＋**) bis 6 Generationen höchstens 8×. Ein Fächer
  mit Vorfahren in einer tieferen Generation zoomt weiter, bis der schmalste Sektor einer Person eine Zeile eines
  Namens in der kleinsten Schrift fasst (auf dem Telefon 10 px): so sind auf dem Telefon auch die Namen im äußersten
  Ring von 10 Generationen lesbar. Doppeltippen zoomt 2,5× weiter. Fächer auf Personenseiten und in gespeicherten
  Seiten haben dieselbe Grenze.
- **Ab App 3.35.0:** ein Klick auf den Sektor einer Person öffnet das Menü der Person (mit der Maus am Zeiger wie die
  rechte Taste, auf einem Touchscreen und dem Telefon ein unteres Blatt): zuerst **Zentrieren** (Enter), dann
  **Personendetails**, **Personenseite** und weitere. Der Kopf des Menüs nennt die Beziehung zur zentralen Person,
  die Jahre und die Nummer des Vorfahren. Ein Klick auf die Mitte öffnet das Menü der zentralen Person mit „Zurück:
  {Name}“ an erster Stelle, wenn es ein Zurück gibt. Weder Doppelklick noch Ziehen öffnet das Menü; Esc oder ein
  Klick daneben schließt es. Enter auf einem Sektor über die Tastatur zentriert sofort. Bis 3.34.0 zentrierte ein
  Klick direkt.
- **Ab App 3.36.0:** das Menü des Sektors hat **Auswählen ›** mit denselben Zeilen wie das Menü der Person im
  Baum (Stammlinien, Vorfahren, Nachkommen, **Familie**, [A6.6](#A6.6)); am Computer als Untermenü, auf dem Telefon
  als zweite Seite des Blatts. Die Beschriftungen der Sektoren haben ein geschätztes Jahr kurz („~1880“, „<1798“), ein
  ganzes Datum in Worten („um 1880“).

<!-- zdroj 3.36.0: app:c60ef36f src/ui/fan-view.ts (menuSub Vybrat, řádky nabídky osoby ve stromu, flyout / druhá stránka listu) · app:c638b6a2 src/fan-labels.ts · strings.ts fan.menuSub · dirigent:spec/166 N7, C18 -->
<!-- zdroj: app:d7cbf1b1 src/ui/fan-view.ts tap → openMenu (context/sheet), menu: recenter (Enter), back u středu, detail, page, rod, first; sub vztah · roky · číslo (spec 158 P2); stisk zavře nabídku (K1.4) · strings.ts fan.recenter, fan.backTo · CHANGELOG.cs.md 3.35.0 „Vějíř“ · dirigent:spec/158 -->
<!-- zdroj: app:16701971 src/fan-zoom.ts FAN_ZOOM_MAX 8, FAN_DOUBLE_TAP_ZOOM 2.5, fanZoomMax · src/fan-labels.ts fanNameZoomPpu (FAN_ZOOM_FIXED_GENERATIONS, nejhlubší generace s osobou, min písmo fanScreenSizes) · src/ui/fan-view.ts setBounds(b, namePpu) · src/person-page.ts data-fan-zoom-ppu · e2e/fan-zoom-cap.spec.ts · CHANGELOG.md 3.34.0 „Fan“ -->
<!-- zdroj: app:src/fan-chart.ts FAN_MIN_GENERATIONS, FAN_MAX_GENERATIONS, FAN_DEFAULT_GENERATIONS, parentSlots, repeatOf · strings.ts fan.shapeHalf, fan.shapeFull, fan.shapeTwo, fan.colorGender, fan.colorLine, fan.colorRod, fan.legendRepeats, fan.originPerson, fan.showFirst, fanChart.kekuleHint · settings fanKekule (výchozí false) · spec 029 · CHANGELOG.cs.md 3.20.0 · 3.30.0: app:cecd72a4 src/fan-colors.ts LINE_HUE [258, 232, 352, 5], PARENT_LINE_HUE, DESCENDANT_LINE_HUE 82, parentLineColor, descLineColor (dřív 50/95/215/320, rodiče 70/250, potomci 150) · 3.27.0: app:ad1ca16c src/marriage-order.ts marriageKey (BOUND 0.5, qualifier „<“; bez sňatku min(endDate, narození dětí)), marriageDates, compareMarriages, marriagesInOrder (partneři vedle osoby, značka „1. ∞“) · src/fan-chart.ts familiesOf · CHANGELOG.cs.md 3.27.0 · dirigent:prace/1109-app-tester-vlna1 (T50, T13) -->

<a id="A6.4.1"></a>
### A6.4.1 Stammlinienfarben und Hervorheben einer Stammlinie

In den Farben **Stammlinien** hat jede Stammlinie im Fächer ihre eigene Farbe, und die Farbe sagt, auf welcher Seite
des Fächers die Stammlinie liegt: die väterliche Seite kalte Töne von Blau und Grün, die mütterliche warme Rosa- und
Orangetöne, die Nachkommen (Form Beidseitig) Ocker.

- **Seite einer Stammlinie:** die Stammlinie der zentralen Person gehört zur väterlichen Seite. Eine Stammlinie, die
  im Fächer nur unter den Nachkommen ist, gehört zu den Nachkommen. Jede andere gehört zu der Seite, auf der sie der
  Mitte am nächsten ist (im niedrigsten Ring); bei Gleichstand zur väterlichen.
- **Reihenfolge der Stammlinien:** nach der Zahl der Sektoren im Fächer (eine wiederholte Person zählt jedes Mal),
  dann nach der Größe im Stammbaum. Die ersten zehn Stammlinien mit mindestens zwei Sektoren und die Stammlinie der
  zentralen Person haben einen kräftigen Ton, die übrigen einen gedämpften.
- **Grau** sind nur Personen ohne Stammlinie, unbekannte Personen (?) und leere Plätze (+). Jede Stammlinie im Fächer
  hat eine Farbe.
- **Nachbarn:** wenn die Töne einer Seite ausgehen, wiederholen sie sich, aber nie auf benachbarten Sektoren
  (nebeneinander, über eine Generation, auch nicht über die Naht des vollen Kreises), und ein neu vergebener Ton auch
  nicht einen Sektor weiter. Den Ton einer anderen Seite nimmt eine Stammlinie nur, wenn keiner der eigenen genug
  verschieden ist.
- **Gedächtnis der Farben:** das Fenster merkt sich den Ton jeder Stammlinie, auch einer, die gerade nicht zu sehen
  ist. Nach dem Neuzentrieren und nach der Rückkehr zu einer früheren Mitte haben die Stammlinien dieselben Farben.
  Ein gemerkter Ton weicht nur einem Nachbarn mit demselben Ton, sodass nach einer Rückkehr derselbe Ton einen Sektor
  weiter erscheinen kann. Eine neue Stammlinie bekommt zuerst einen Ton, den sich keine Stammlinie merkt. Das
  Gedächtnis verschwindet nach dem Verlassen der Ansicht oder des Stammbaums; ein weiteres Fenster ([A6.8](#A6.8))
  übernimmt es vom Hauptfenster.
- **Legende:** die Gruppen **Väterliche Seite**, **Mütterliche Seite** und **Nachkommen**; in jeder zuerst die
  Stammlinie der zentralen Person („· Mitte“), dann die Stammlinien nach der Zahl der Personen im Fächer („7×“). Im
  Hauptteil stehen höchstens zwanzig Stammlinien mit mindestens zwei Sektoren und die Stammlinie der zentralen Person.
  - **Weitere · N Stammlinien** fasst die kleineren Stammlinien in eine Zeile mit zweifarbigem Muster und der Zahl
    der Personen zusammen (Personen ohne Stammlinie zählen hierher). Aufgeklappt zeigt sie die kleineren Stammlinien
    in ihren Farben, nach Zahl und Name. Das Aufklappen wird auf dem Gerät gespeichert.
  - **ohne Stammlinie** steht innerhalb von **Weitere**, und wenn **Weitere** fehlt, als eigene Zeile.
  - Die Zeilen sind Schaltflächen in einem Halt der Tab-Taste (Pfeile, Pos1, Ende). Das Überfahren einer Zeile mit
    der Maus hebt die Stammlinie als Vorschau hervor.
- **Hervorheben einer Stammlinie:** ein Klick auf eine Zeile der Legende oder **Stammlinie {Stammlinie} hervorheben**
  im Menü des Sektors hebt die Stammlinie des Stammbaums hervor ([A6.6](#A6.6)), wie in der Ansicht Familie. Die
  Sektoren der Stammlinie haben einen gestrichelten Umriss, die übrigen sind gedämpft. Die Hervorhebung bleibt beim
  Neuzentrieren. Ein zweiter Klick, **Hervorhebung der Stammlinie aufheben**, × am Etikett oder Esc heben sie auf.
  Beim Einpassen hält der Fächer den Streifen mit dem Etikett der Hervorhebung frei; eine vergrößerte Ansicht bleibt,
  wie sie ist. Ab App 3.31.0 ist die hervorgehobene Stammlinie die Auswahl des Fensters ([A6.6](#A6.6)): Sie gilt auch
  in Familie und Nachkommen, und das Aufheben der Hervorhebung hebt die Auswahl des Fensters auf.
- **Telefon:** ein Tippen auf eine Zeile im Blatt der Legende hebt die Stammlinie hervor (oder hebt das auf) und
  schließt das Blatt. Der Farben-Chip zeigt dann statt der Punkte Muster und Namen der Stammlinie. **Tablet:** die
  Zeilen der Legende haben die Größe eines Bedienelements.
- **Bild, Poster und Druck:** die Hervorhebung wird übernommen (gestrichelter Umriss, die übrigen Füllungen heller),
  der Untertitel nennt „Stammlinie {Stammlinie} hervorgehoben“, wenn eine Person der Stammlinie gezeichnet ist. Die
  Legende des Posters ist nach Seiten, die hervorgehobene Stammlinie fett und unterstrichen. Die Etiketten der
  Hervorhebung werden nicht gedruckt.
- **Grenzen:** der Fächer auf der Seite der Person hat nur die Geschlechtsfarben.
- **Bedienung:** **Farben** › **Stammlinien**; die Zeilen der Legende; im Menü des Sektors **Stammlinie {Stammlinie}
  hervorheben** / **Hervorhebung der Stammlinie aufheben**; × am Etikett; Esc.
- **Gilt seit:** App 3.30.0 (Farben **Stammlinien** seit App 3.20.0; bis 3.29.0 nur die zehn größten Stammlinien
  farbig, die übrigen grau)

<!-- zdroj: app:src/fan-rod-assign.ts (strany P/M/D: rod středu P, jen potomci D, jinak nejnižší prstenec, shoda P; pořadí počet výsečí › velikost › id; FAN_ROD_MAX_STRONG 10, FAN_ROD_LEGEND_MAIN 20, tier S/T; opakování odstínů ne na sousedních výsečích ani o jednu dál, výpůjčka jiné strany) · src/fan-colors.ts paleta P/M/D světlá, tmavá, tisk, fanRodLegend, fanRodOtherSwatch (K1.7), legendOther, legendNoRod · src/ui/fan-view.ts legenda (FAN_STORAGE_KEYS.legendOtherOpen, náhled jen při (hover: hover)), setRodSelection(…, 'legend'), forgetRodColors · strings.ts fan.legendFatherSide, legendMotherSide, legendDescendants, legendOther, legendNoRod, legendCentre, colorsChipRod, menuHighlightRod, menuUnhighlightRod, posterHighlighted · app:1d9dad0f, 7231dd13 (legenda po stranách), 77282e4e (telefon, tablet), b31c74a9 (štítky se netisknou), defe20a6, 7821ea72 (vějíř mimo štítek), 1ad91795 (paleta P/M/D), a265a3cc (paměť barev při návratu, další okna) · dirigent:spec/114-vejir-barvy-rodu · test/vysledek-1119-app-vejir-rody, vysledek-1119-app-vejir-barvy-vse · CHANGELOG.cs.md 3.30.0 · 3.31.0: src/ui/rod-view.ts selectRodFromFan → setRodSelection / clearRodSelection = clearSelection (app:51ad8fd6) -->

<a id="A6.4.2"></a>
### A6.4.2 Darstellung des Fächers

Die Schaltfläche **Darstellung** in der Leiste des Fächers (in einer schmalen Leiste nur ein Symbol) öffnet den
Bereich **Darstellung des Fächers**. Er ändert, wie der Fächer aussieht, nicht den Stammbaum: er wirkt auch in einem
schreibgeschützten Stammbaum, beim Verfolgen einer Forschung und in der gespeicherten Seite.

- **Stil:**
  - **Farbig** (für den Bildschirm): Standard, die Zeichnung wie bisher;
  - **Pastell** (weniger Tinte);
  - **Antik** (als Geschenk): Sepia und Pergament, die Schrift Strom Serif;
  - **Schwarzweiß** (Schwarzweißdrucker): Graustufen und Muster (Linien, Gitter, Punkte, Ringe, Kreuze, Striche),
    keines schräg. Die schräge Schraffur bleibt nur einer wiederholten Person (Ahnenschwund).

  Jeder Stil hat eine Form für das helle und das dunkle Erscheinungsbild und für den Druck.
- **Farben der Stammlinien** (nur bei den Farben **Stammlinien**, sonst „Nur bei Farben nach Stammlinien.“):
  - **Alle Stammlinien**: Farben wie in [A6.4.1](#A6.4.1);
  - **Hauptstammlinien**: „die 10 größten im Fächer farbig, die übrigen grau.“ Die Stammlinie der zentralen Person
    ist immer unter den Hauptstammlinien (sie ersetzt die zehnte). Die Legende hat eine graue Zeile **Weitere
    Stammlinien (N)**, der Untertitel des Posters „Farben der Hauptstammlinien“. Die Farben der Hauptstammlinien und
    das Gedächtnis der Farben ändern sich nicht.
- **Text in den Segmenten:** **Name und Jahre** (Standard) · **Name, Daten und Orte** (Geburt und Tod mit Datum und
  Ort, vom Ort nur der Teil vor dem ersten Komma, zum Beispiel „* 22.11.1888 Kessenau“; nur wo es passt) · **Nur
  Namen** (in etwas größerer Schrift). „Wo der Text nicht passt, wird er gekürzt.“
- **Porträts** (standardmäßig aus): ein rundes Porträt; in App 3.31.0 („In der Mitte, bei Eltern und Großeltern“) in
  der Mitte und in den ersten zwei Ringen, ab 3.32.0 in jedem Ring (**Ab App 3.32.0** unten). Eine geschützte
  lebende Person hat kein Porträt. Der Text hat Vorrang: ein Porträt, für das
  kein Platz bliebe, wird nicht gezeichnet. Während des Ladens sagt der Bereich „Porträts werden geladen (k / n)“;
  „Im Fächer hat noch niemand ein Porträt.“
- **Drei Ebenen der Darstellung:**
  - die **Standarddarstellung** ist in **Einstellungen → Fächer** (Stil, Farben der Stammlinien, Text, Porträts),
    und das Gerät hält sie: „Jeder Start beginnt mit dieser Darstellung; im Bereich „Darstellung“ lässt sie sich nur
    für die aktuelle Arbeit ändern.“ Ein Fächer, der die Standarddarstellung zeigt, übernimmt eine Änderung in den
    Einstellungen sofort;
  - die **aktuelle** Darstellung aus dem Bereich gilt bis zum Schließen der App; das Neuladen der Seite behält sie;
  - die **Darstellung der Ausgabe** (Poster, Bild, Druck) wird nicht gespeichert ([A6.4.3](#A6.4.3)).

  Eine niedrigere Ebene überschreibt nie eine höhere, nur **Als Standard speichern**.
<!-- zdroj 3.32.0: app:a938802d, bcdcab9e, f229be62 src/fan-chart.ts FAN_PORTRAIT_MIN_PX 32, portraitOf (každý prstenec předků i potomků, dPx < portraitMin → nic, fotka se pak ani nežádá; text výseče jako bez portrétu), opts.portrait jen pro výseče v pohledu, ne chráněná osoba · strings.ts fanLook.portraits, portraitsSub · CHANGELOG.cs.md 3.32.0 · dirigent:spec/118 K2.7, K2.8 -->
- **Fuß des Bereichs:** weicht die Darstellung vom Standard ab, „Weicht von der Standarddarstellung ab.“ mit **Als
  Standard speichern** („Als Standarddarstellung des Fächers gespeichert.“) und **Standard wiederherstellen**; die
  Schaltfläche **Darstellung** trägt dann einen Punkt. Sonst „Standarddarstellung · änderbar in den Einstellungen“;
  der Link öffnet die Einstellungen bei der Gruppe **Fächer**.
- Ein weiteres Fenster ([A6.8](#A6.8)) beginnt mit der aktuellen Darstellung des Hauptfensters und behält seine
  Änderungen nur für sich.
- **Telefon:** **Farben** und **Darstellung** sind Reiter eines Blatts von unten; das Blatt öffnet sich auf dem
  zuletzt benutzten.
- **Grenzen:** der Fächer auf der Seite der Person ändert sich nicht (nur die Geschlechtsfarben).
- **Bedienung:** Leiste des Fächers → **Darstellung**; **Einstellungen → Fächer**.
- **Gilt seit:** App 3.31.0; 3.32.0: Porträts in jedem Ring
- **Ab App 3.32.0:** **Porträts** „Vorfahren und Nachkommen, wo Platz ist; Vergrößern zeigt weitere“: ein rundes
  Porträt in der Mitte und in jedem Segment jedes Rings, bei Vorfahren und (in der Form Beidseitig) auch bei
  Nachkommen und Partnern.
  - Ein Porträt wird nur gezeichnet, wo es beim aktuellen Zoom einen Durchmesser von mindestens 32 px hat und der
    Text des Segments daneben dasselbe sagt wie ohne es; sonst hat das Segment kein Porträt. Der Text hat weiter
    Vorrang.
  - Vergrößern zeigt die Porträts der äußeren Ringe; Fotos werden nur für Segmente geladen, die zu sehen sind und ein
    Porträt zeigen würden.
  - Auf dem Poster und im Druck hat ein Porträt auf dem Papier einen Durchmesser von mindestens 7 mm
    ([A6.4.3](#A6.4.3)).

<!-- zdroj: app:53ad42f1 src/fan-look.ts (hlavička: tři úrovně, ne úprava stromu, další okno; FAN_LOOK_DEFAULT color/all/years/portraits false), storage-keys.ts FAN_STORAGE_KEYS, FAN_LOOK_SESSION_KEY · 2236bbd4 src/fan-rod-assign.ts (rodScope main: 10 největších, rod středu vždy), src/fan-colors.ts FAN_STYLES, FAN_PATTERNS (vl, hl, grid, dot, dot2, ring, plus, dash), palety světlá/tmavá/tisk · c2dc2520 src/fan-labels.ts (content years/places/names, místo před čárkou), src/fan-chart.ts portréty prstence 1–2, chránění žijící, text má přednost · 2e9d8ad0 Nastavení → Vějíř (index.html settings-group-fan, setFanDefaultLook; vějíř s výchozím vzhledem změnu převezme) · e07ed419 (stránka osoby) · strings.ts fan.look*, style*, scope*, content*, portraits*, lookDiffers, lookIsDefault, lookSaveDefault, lookResetDefault, lookSavedToast, defaultsDesc, textNote, legendOtherGrey, posterColorsMain · SPEC.md 1120-app-vejir-vzhled · spec 118 K1.1–K2.6 · CHANGELOG.cs.md 3.31.0 -->

<a id="A6.4.3"></a>
### A6.4.3 Darstellung des Posters

Der Dialog **Als Poster exportieren** (Menü **Poster exportieren**: SVG, PNG, Druck / PDF) hat beim Fächer die Gruppe
**Darstellung des Posters** mit denselben Optionen wie der Bereich **Darstellung** ([A6.4.2](#A6.4.2)) und mit
**Vorschau**.

- Die Optionen sind mit der Darstellung vom Bildschirm vorausgefüllt. „Gilt nur für diese Ausgabe; Bildschirm und
  Standard bleiben unverändert.“ Eine geänderte Option trägt „nur für diese Ausgabe geändert“; **Wie auf dem
  Bildschirm** bringt die Darstellung des Bildschirms zurück.
- Die Stammlinien behalten in einem anderen Stil oder einer anderen Farbgebung die Farben vom Bildschirm.
- Auf dem Telefon ist die Gruppe in eine Zeile zugeklappt.
- **Grenzen:** die Darstellung der Ausgabe wird nicht gespeichert; der nächste Export beginnt wieder mit der
  Darstellung des Bildschirms.
- **Bedienung:** **Poster exportieren** → **Darstellung des Posters**.
- **Gilt seit:** App 3.31.0
- **Ab App 3.32.0:** mit eingeschalteten **Porträts** zeichnen Poster und Druck des Fächers (auch Strg+P aus der
  Ansicht auf ein A4-Blatt quer) ein Porträt dort, wo es auf dem Papier einen Durchmesser von mindestens 7 mm hat;
  sonst gilt dasselbe wie auf dem Bildschirm ([A6.4.2](#A6.4.2)).
- **Ab App 3.33.0:**
  - mit eingeschaltetem **Andere ausblenden** (nur bei der Auswahl **Vorfahren: {Person}**, [A6.6.2](#A6.6.2))
    zeichnet das Poster die Sektoren der Personen außerhalb der Auswahl als leere Umrisse an ihren Plätzen. Titel,
    Untertitel und Legende (Großeltern, Familienlinien und ihre Zahlen) nennen und zählen nur die gezeichneten
    Personen. Ohne **Andere ausblenden** ist das Poster wie bisher;
  - der Dialog **Als Poster exportieren** (jede Ansicht, nicht nur der Fächer) hat den Block **Schutz lebender
    Personen**. Er beginnt mit der Standardstufe aus den Einstellungen und hält die letzte Wahl, solange die Seite
    offen ist ([S11.3](S11-protecting-living-people.md#S11.3)). Karten, Fußzeile, das Zeichen † und die Zeichen des
    Stands kommen aus den geschützten Daten; die Vorschau des Fächers wird nach einer Änderung der Stufe neu
    gezeichnet ([S11.4](S11-protecting-living-people.md#S11.4)). Vorher nannte das Poster Lebende vollständig;
  - **die SVG-Datei** (**Poster exportieren** → **SVG**) und der Ahnenfächer im Geschenk
    ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)) nennen jeden Vorfahren, auch in einem Segment, in das der Name in
    der kleinsten Druckschrift (6 pt) nicht passt: in kleinerer Schrift, bis zu einem Punkt des Posters (0,26 mm), die
    sich beim Vergrößern lesen lässt. Vorrang hat der Vorname mit dem Anfangsbuchstaben des Nachnamens, erst dann ein
    gekürzter Nachname oder die Initialen. Dasselbe gilt für das schmale Band eines Partners in der Form
    **Beidseitig**. Vorher blieben die äußeren Ringe eines Halbkreises mit zehn Generationen ohne Namen;
  - **Druck / PDF**, **PNG** und **Vorschau** geben nur die Namen, die bei 6 pt passen. Der Fächer im Geschenk hat
    auch eine PNG-Datei, aus dieser SVG-Datei gezeichnet;
  - die Namen entlang des Bogens in den ersten drei Ringen lesen auch ältere SVG-Betrachter (SVG 1.1).
- **Ab App 3.35.0:** in der Form **Beidseitig** hat auch das Band eines Partners, das waagrecht oder für seinen Bogen
  zu schmal ist, einen Namen: entlang des Bogens oder, nach dem Vergrößern, entlang des Radius, gekürzt wie in den
  übrigen Segmenten. Das gilt auf dem Bildschirm, im gespeicherten Fächer und auf dem Poster.

<!-- zdroj 3.35.0: app:3cc07145 src/fan-chart.ts (pás partnera vedle vodorovného nebo úzkého: jméno po oblouku nebo po poloměru, žebříček zkrácení) · CHANGELOG.cs.md 3.35.0 „Vějíř“ -->

<!-- zdroj 3.33.0 SVG: app:a02dcb8a src/fan-chart.ts FAN_SVG_TEXT_FLOOR_PX 1, FanSvgOptions.textFloor (partner row lo), buildFanPosterSvg xlink:href · src/fan-labels.ts fanPrintSizes (min 6 pt), fitBelowMin (BELOW_MIN_STEP 0.9, level ≤ 6 = křestní a iniciála příjmení) · src/ui/export-image-ui.ts buildPosterOutput(look, file) jen u SVG · src/gift-package.ts giftFanPoster textFloor, PNG z téhož SVG (env.png(svg)) · src/__tests__/gift-package.test.ts (10 prstenců, 2046 výsečí se jménem) · CHANGELOG.cs.md 3.33.0 Opravy · dirigent:prace/1129-app-vejir-svg-jmena -->

<!-- zdroj 3.33.0 ochrana: app:bda4fd2c src/ui/export-image-ui.ts posterPrivacyMode, renderPosterPrivacyBlock (origin settings), posterData applyLivingPrivacy keepDeceasedSources, posterFooterMeta, markIds (jen zemřelí podle pravidla), updatePosterSheets schedulePreview · index.html poster-privacy-section -->

<!-- zdroj 3.33.0: app:d27235e5 src/fan-chart.ts keptFanModel, keptRodAssignment, renderFanPoster keepOnly · src/ui/export-image-ui.ts buildCurrentPoster (TreeRenderer.getFanKeepOnly) · src/renderer.ts getFanKeepOnly · e2e/selection-fan.spec.ts · tisk Ctrl+P z pohledu neověřen -->

<!-- zdroj 3.32.0: app:a938802d, bcdcab9e, f229be62 src/fan-chart.ts FAN_PORTRAIT_MIN_MM 7, renderFanPoster portraitMinPx = 7 mm / mmPerPx (0,26), fanPrintPortraitMinPx (A4 na šířku 277 × 0,85·190 mm, ne pod 32 px) · src/ui/fan-view.ts printing → fanPrintPortraitMinPx · dirigent:spec/118 K2.8 -->

<!-- zdroj: app:2e9d8ad0 src/ui/export-image-ui.ts (PosterLook předvyplněný z obrazovky, náhled toutéž funkcí plakátu, Jako na obrazovce, sloty rodů z obrazovky, telefon jeden řádek), src/fan-look.ts (vzhled výstupu se nepamatuje) · e2e/fan-look-output.spec.ts · strings.ts poster.menu, title, lookTitle, lookPreview, lookOnlyHere, lookAsScreen, lookChanged · SPEC.md 1120-app-vejir-vzhled · spec 118 -->

<a id="A6.5"></a>
## A6.5 Karte

Die Karte zeigt die Orte der Ereignisse der Personen.

- **Umfang:** **Diese Ansicht** (Standard, Personen der Ansicht) · **Ganzer Stammbaum**. Ab App 3.31.0 steht
  dazwischen **Auswahl**, die Personen der Auswahl des Fensters ([A6.5.7](#A6.5.7)), und das Hauptfenster merkt sich
  den gewählten Bereich für jeden Stammbaum.
- **Arten:** **Geburten** · **Sterbefälle** · **Eheschließungen** · **Weitere Ereignisse**. Standardmäßig sind alle
  eingeschaltet; die Auswahl wird auf dem Gerät gespeichert.
  - Die Taufe zählt zur Geburt, Beerdigung und Einäscherung zum Tod.
  - Verlobung, Aufgebot, Heiratserlaubnis und Ehevertrag zählen zur Eheschließung. Andere Ereignisse des Paares sind
    Weitere Ereignisse.
- Der Ort der Hochzeit wird gezeigt, wenn mindestens einer der Partner in der Ansicht ist.
- Ein Ort wird in der häufigsten Schreibung geschrieben. Eine Gemeinde ist ein Punkt, auch mit Hausnummern; ein Ort
  mit eigenen genauen Koordinaten bleibt ein eigener Punkt.
- **Migration im Zeitverlauf** zeigt die Orte nach Jahren und den Weg der Vorfahren zu einer Person
  ([A6.5.3](#A6.5.3)).
- **Gilt seit:** Karte App 1.10.0; Arten der Ereignisse und Punkte der Gemeinden App 3.21.0

<!-- zdroj: app:src/places.ts collectPlaces, groupTownPoints · src/ui/map-ui.ts (localStorage strom.map.kinds) · strings.ts map.scopeView, map.scopeTree, map.kinds · CHANGELOG.cs.md 3.21.0 · 3.31.0: app:src/settings.ts mapScopeByTree, getMapScopeForTree, setMapScopeForTree · src/ui/map-scope-ui.ts (jen hlavní okno) · spec 098 -->

<a id="A6.5.1"></a>
### A6.5.1 Woher die Karte die Lage eines Ortes nimmt

Im eigenen Stammbaum (ohne Forschung) schlägt die App die Lage der Orte selbst nach, im Dienst OpenStreetMap
(Nominatim). Sie sendet nur den Namen des Ortes, wie er im Stammbaum steht, und nur mit Zustimmung. In einem
Stammbaum aus der Forschung bestimmt die Forschung die Orte ([R4](R4-places.md)).

- **Grenzen:**
  - die Karte sucht nur auf Anweisung eines Menschen: mit der Schaltfläche **N Orte auf der Karte finden** in der
    Statusleiste ([A6.5.2](#A6.5.2)), **Erneut versuchen** nach einem Fehler oder bei einem Ort im Fenster **Orte**
    und im Menü des Ortes ([A6.5.10](#A6.5.10), [A6.5.12](#A6.5.12)). Das Öffnen der Karte oder des Fensters
    **Orte** sucht selbst nichts;
  - vor der ersten Suche fragt die App (**Orte online auf der Karte finden?**, Schaltfläche **Auf der Karte finden**;
    bis App 3.37.0 **Koordinaten online nachschlagen?**). Hinaus gehen nur Ortsnamen, keine Namen von Personen, keine
    Daten und Beziehungen. Höchstens etwa eine Anfrage pro Sekunde;
  - die Koordinaten werden im Stammbaum gespeichert: jeder Ort wird einmal nachgeschlagen, und die Karte funktioniert
    dann auch ohne Verbindung;
  - das automatische Nachschlagen nimmt das **erste Ergebnis** des Dienstes für den geschriebenen Namen. Bis App
    3.23.0 unterschied es dabei gleichnamige Gemeinden nicht: ein Ort konnte so in eine gleichnamige Gemeinde
    anderswo fallen. Eine Lage, die nicht in den Stammbaum passt, markiert **Verdächtige Position** (bis App 3.37.0
    **Prüfen**, [R4.4.1](R4-places.md#R4.4.1));
  - nur ein Ort mit Hausnummer, den der Dienst nicht gefunden hat, wird nach der Gemeinde nachgeschlagen. Von den
    Gemeinden dieses Namens wird die gewählt, die den übrigen Orten des Stammbaums am nächsten liegt („Mehrere Orte
    tragen diesen Namen; gewählt wurde der, der den übrigen Orten des Stammbaums am nächsten liegt.“); beim Ort steht
    **Lage nach dem Ort …**;
  - **ab App 3.24.0** wird die nächste Gemeinde bei jedem Ort gewählt: heißen zwei oder mehr Gemeinden genau wie der
    geschriebene Ort (ohne Rücksicht auf Groß- und Kleinschreibung und diakritische Zeichen), wird die genommen, die
    der Mitte des Stammbaums am nächsten liegt, nicht das erste Ergebnis. Die Mitte ist der Median der Lagen, die von
    Hand eingetragen oder mit **Beibehalten** bestätigt sind, wenn es mindestens 3 sind; sonst der Median aller Lagen
    des Stammbaums und der Orte, die das Nachschlagen ohne Zweifel gefunden hat. Ein Ort mit weiterer Angabe („Lhota u
    Kolína“, „Lhota 16“), eine einzige Gemeinde oder ein Stammbaum ohne Lagen bekommt das erste Ergebnis wie früher.
    Es bleibt bei einer Anfrage je Ort;
  - die Prüfung des Ortes sagt, wie viele Gemeinden dieses Namens die Karte gefunden hat („Die Karte fand 3 Orte
    dieses Namens und nahm den, der den übrigen Orten des Stammbaums am nächsten liegt.“); ab App 3.24.0, früher
    immer „zwei“;
  - eine Lage, die schon im Stammbaum ist, wird nicht verschoben: das Nachschlagen sucht nur Orte ohne Lage. Auch das
    Zusammenführen mit einem anderen Stammbaum oder einer GEDCOM-Datei überschreibt eine von Hand eingetragene oder
    mit **Beibehalten** bestätigte Lage nicht, es ergänzt nur fehlende. Eine falsche ältere Lage lässt sich nur von
    Hand verschieben;
  - was nicht gefunden wird, bleibt ohne Lage. Die App rät nichts: „Schreibweise prüfen oder das Land hinzufügen“.
- **Bedienung:** App: **Einstellungen → Orte online nachschlagen**; im Fenster der Orte **Falsche Stelle? Diesen Ort
  korrigieren**, **Diesen Ort unter einem anderen Namen suchen** (nur die Lage wird ergänzt, der Eintrag im Stammbaum
  ändert sich nicht), **Auch für die übrigen Hausnummern in … verwenden**, **Verwaiste Orte bereinigen (n)**.
- **Warum:** das Nachschlagen von Orten ist der einzige Teil der App, der etwas nach außen sendet; darum nur mit
  Zustimmung, nur Namen und jeden Ort einmal (Kommentar im Code). Das Limit von einer Anfrage pro Sekunde ist eine
  Bedingung des Dienstes.
- **Gilt seit:** App 1.10.0; **Falsche Stelle? Diesen Ort korrigieren** 1.10.1; **Verwaiste Orte bereinigen** 2.1.0;
  Lage nach dem Ort 3.21.0; die nächste gleichnamige Gemeinde bei jedem Ort und die Zahl der Gemeinden in der Prüfung
  3.24.0
- **Ab App 3.37.0:**
  - eine Position, die die Karte selbst gefunden hat, schreibt der Stammbaum mit der Herkunft **Karte
    (OpenStreetMap)**, und die Karte zeichnet sie als umrissenen Punkt, bis jemand sie bestätigt
    ([A6.5.9](#A6.5.9)). In die Mitte des Stammbaums zählen auch die Positionen **Aus der Karte gewählt**;
  - Orte, die die Karte nicht gefunden hat, merkt sich der Stammbaum als **Von der Karte nicht gefunden**
    ([A6.5.11](#A6.5.11));
  - nach der Suche sagt eine Meldung, wie viele Orte die Karte gefunden hat, wie viele davon unter mehreren
    gleichnamigen Orten und wie viele sie nicht gefunden hat („Die Karte hat 12 Orte gefunden, 2 davon unter mehreren
    gleichnamigen Orten gewählt. 3 Orte hat sie nicht gefunden.“). Hat die Karte etwas nicht gefunden oder unter
    mehreren Orten gewählt, bietet sie **Prüfen ›** an: es öffnet das Fenster **Orte** mit dem Chip **Zu
    entscheiden**. Sonst bietet sie **Orte** an.

<!-- zdroj 3.37.0: app:721227fd, a53a05b6, 9bf77959 (ověřeno na 9acab771) src/ui/map-ui.ts startGeocoding (jen mapBarAction('geocode') a busy.retry), confirmGeocoding (consentTitle, consentConfirm, consentBody podle výzkumu), stampedGeo 'map', markPlacesMissed, geocodeDone (multi), geocodeCheck → filter decide · src/geocode.ts isPersonsGeo (hand, pick, keptAt) · src/ui/places-identify-ui.ts run · strings.ts map.consentTitle, consentConfirm, geocodeDone, geocodeCheck -->
<!-- zdroj: app:src/geocode.ts hlavička, REQUEST_INTERVAL_MS=1100, geocodePlace (limit 1, parseGeocodeResponse první výsledek), geocodeTown/pickTownHit nearestTo (od v3.21.0), geocodePlaces townFallback · app:src/strings.ts map.consentTitle, consentBody, settingLabel, wrongSpot (v1.10.1), searchLabel, attachOnly, useForOthers, cleanOrphans (v2.1.0), nearestTown, byTown, doneWithMisses · FB podnět 2026-11-04 (stejnojmenná obec) · od 3.24.0: geocode.ts treeCenter (medián, PERSONS_CENTER_MIN=3), sameNamedTowns, pickPlaceHit (townChoices), buildGeocodeUrl limit · place-check.ts multi count · strings.ts checkMulti(n) · merge-executor test (ruční poloha zůstane) · commit 046967d -->

<a id="A6.5.2"></a>
### A6.5.2 Orte ohne Karte in der Forschung suchen

Bei einem Stammbaum mit Forschung bietet die Statusleiste der Karte die Orte ohne Lage zum Suchen in der Forschung an
([R4.4](R4-places.md#R4.4)). Die Schaltfläche öffnet das Fenster **Orte** mit einer Vorschau; in die Warteschlange der
Forschung kommen die Orte erst nach **Vormerken**.

- **Statusleiste:**
  - solange die Karte nicht alle Orte ohne Position im Bereich gesucht hat: „N Orte auf der Karte, K ohne Position.“,
    **⌖ K Orte auf der Karte finden**, bei einem Stammbaum mit Forschung **In der Forschung suchen** und **Orte**.
    Unter den Schaltflächen eine leise Zeile „Die Karte sucht sofort und kostenlos, die Forschung bei ihrem Lauf.“;
  - wenn die Karte schon alle Orte ohne Position gesucht hat ([A6.5.11](#A6.5.11)): „N Orte auf der Karte · K nicht
    gefunden“, bei einem Stammbaum mit Forschung **In der Forschung suchen (n)** und „? N zu bestätigen ›“ (öffnet
    **Offen** im Forschungsbereich), dann **Orte**. **… auf der Karte finden** gibt es dort nicht mehr;
  - **Orte** ist immer in der Leiste, auch wenn alles auf der Karte ist.
- **Grenzen:**
  - **In der Forschung suchen** gibt es nur bei einem Stammbaum mit Forschung am Computer, auf dem die Forschung
    läuft, und nur, wenn es etwas zu suchen gibt: einen Ort ohne Position (**Noch nicht gesucht**, **Von der Karte
    nicht gefunden**) oder **Von der Forschung nicht bestimmt**, der noch nicht in der Warteschlange ist, nicht
    bearbeitet wird und nicht auf eine Antwort wartet;
  - das Fenster **Orte** zeigt die Vorschau „N Orte ohne Karte in der Forschung suchen“. Vor **N Orte vormerken** wird
    nichts vorgemerkt, und kein Ort wird doppelt vorgemerkt;
  - auf einem anderen Computer und auf dem Telefon gibt es die Schaltfläche nicht, und die leise Zeile sagt „Die
    Forschung sucht auf dem Computer, auf dem sie läuft.“; in einem Fenster ohne geöffnetes Hauptfenster „Aktionen
    der Forschung laufen über das Hauptfenster der App; das Hauptfenster ist gerade nicht geöffnet.“; mit einer
    älteren Forschung „Diese Version der Forschung sucht noch keine Orte; der Stand der Orte aus der Forschung ist
    sichtbar.“;
  - beim Verfolgen der Forschung auf der Karte ([S4.1.3](S4-research-from-the-app.md#S4.1.3)) bietet die Zeile „… –
    ohne Position auf der Karte“ **In Orte öffnen** und am Computer mit der Forschung **In der Forschung suchen**: sie
    merkt diesen einen Ort sofort vor, ohne Vorschau; das Vormerken lässt sich in der Meldung zurücknehmen. Anderswo
    steht unter den Zeilen dieselbe leise Zeile wie in der Leiste.
- **Bedienung:** App: Karte → Statusleiste → **In der Forschung suchen**, nach der Suche der Karte **In der Forschung
  suchen (n)** → Fenster **Orte** → **N Orte vormerken**.
- **Gilt seit:** App 3.25.0
- **Ab App 3.37.0:** die Schaltfläche **In der Forschung** heißt **In der Forschung suchen** und die Suche der Karte
  **K Orte auf der Karte finden**; die Leiste hat eine leise Zeile. Der Stand nach der Suche bleibt auch nach
  erneutem Öffnen des Stammbaums, weil sich der Stammbaum merkt, was die Karte nicht gefunden hat. Auf einem anderen
  Computer und auf dem Telefon sagt dasselbe statt des erklärenden Fensters die leise Zeile. Beim Verfolgen bietet die
  Zeile eines Ortes ohne Position **In Orte öffnen** statt **Position suchen**.
- **Ab App 3.44.0 (Forschung 1.49.0):** **In der Forschung suchen** und **In der Forschung prüfen** gehen auch von
  einem gekoppelten Gerät ([S5.12](S5-phone.md#S5.12)).

<!-- zdroj 3.44.0: app:c733ec9f src/research-link.ts DEVICE_ALLOWS places-queue, places-check, places-unqueue: true · dirigent:spec/157 K3.7 -->
<!-- zdroj 3.37.0: app:9bf77959, 43f85293 (ověřeno na 9acab771) src/place-actions.ts mapBarState (after = missingTried >= missing) · src/ui/map-ui.ts renderMapStatus (look jen stepAccess ok, stavy none/missed/undet; confirm jen po hledání; barSub, mapBarAwayLine), map-follow-ui.ts (map.locate, mapFollowAwayHtml) · strings.ts map.lookUp, missing, barSub, barSubAway, places.onMap.notFound, lookResearch, lookResearchShort, confirm; places.dialog.mainClosed, steps.old; map.locate (v3.36.0 „Dohledat polohu“) -->
<!-- zdroj: app:src/ui/map-ui.ts (stavový pruh, lookResearch, lookable), src/ui/place-actions.ts, src/ui/places-research-ui.ts (bulkLook, bulkLookHead, bulkLookGo, nic dvakrát), src/ui/map-follow-ui.ts (noCoords + places.research.look, Undo) · strings.ts map.onMap.notFound, lookResearch, lookResearchShort, lookResearchTitle, confirm; places.dialog.elsewhere, phoneLine, oldResearch · CHANGELOG.cs.md 3.25.0 · commit 2246ca28 · spec 058 -->

<a id="A6.5.3"></a>
### A6.5.3 Migration im Zeitverlauf

**Migration im Zeitverlauf** zeigt die Orte nach Jahren. Der Schieberegler in der Leiste unter der Karte bestimmt das
Jahr, und die Karte zeigt die Orte, die bis zu diesem Jahr hinzugekommen sind, und die Linien der Umzüge der Familie.

- **Grenzen:**
  - auf der Leiste sind nur Orte mit Jahr und Lage. Orte mit Lage, aber ohne Datum zählt die Statusleiste („N Orte
    ohne Datum werden auf der Zeitleiste nicht angezeigt.“);
  - die Leiste reicht vom ältesten bis zum jüngsten Jahr der Orte im Umfang (**Diese Ansicht** / **Ganzer
    Stammbaum**) und in den eingeschalteten Arten ([A6.5](#A6.5)). Ohne datierte Orte lässt sich der Modus nicht
    einschalten;
  - ein Punkt, an dem in den letzten zehn Jahren vor dem gewählten Jahr etwas geschah, ist hervorgehoben;
  - eine Linie führt vom Geburtsort eines Elternteils zum Geburtsort des Kindes, wenn beide Jahr und Lage haben und
    verschieden sind. Geschwister mit demselben Weg haben eine Linie. Die Linie verblasst mit dem Alter des Kindes,
    nach 60 Jahren auf 15 %. Gezeichnet werden nur Linien mit einem Ende am Kartenausschnitt, höchstens 400. Ohne die
    Art **Geburten** werden keine Linien gezeichnet („Der Familienweg erscheint nur mit Geburten.“);
  - **Abspielen** verschiebt das Jahr etwa alle 120 ms bis zum letzten Jahr. Im letzten Jahr beginnt **Abspielen**
    wieder von vorn.
- **Ab App 3.28.0:**
  - die Schaltfläche **◷ Zeitverlauf** hat neben dem Symbol auch Text;
  - die Karte bietet den Modus einmal an: solange er nicht eingeschaltet war und der Stammbaum mindestens zwei
    datierte Orte mit Lage hat, steht bei der Schaltfläche der Hinweis **Migration im Zeitverlauf** („Spielt ab, wie
    die Linien umzogen, und zeigt den Weg der Vorfahren zu einer Person.“). **Ausprobieren** schaltet den Modus ein,
    **Nicht jetzt** schließt den Hinweis. Nach einer der beiden erscheint der Hinweis auf diesem Gerät nicht mehr;
  - Tasten am Schieberegler: Pfeile um ein Jahr, PageUp und PageDown um 10 Jahre, Home und End an Anfang und Ende.
    Die Leertaste irgendwo auf der Karte (außer in Feldern und auf Schaltflächen) spielt ab oder pausiert. Ein
    Verschieben von Hand pausiert das Abspielen;
  - im Modus lässt sich eine Person wählen, zu der der Weg ihrer Vorfahren führt ([A6.5.4](#A6.5.4));
  - **Abspielen** und **Pause** sind gleich breit (so breit wie das längere der beiden Wörter in der jeweiligen
    Sprache), sodass sich Schieberegler, seine Marken und das Jahr beim Starten und Anhalten nicht verschieben. Das
    Telefon hat nur das Symbol.
- **Bedienung:** App: Karte → **◷ Zeitverlauf** (**Migration im Zeitverlauf**) → Schieberegler, **Abspielen** /
  **Pause**.
- **Gilt seit:** App 2.4.0; Arten der Orte 3.21.0; Text der Schaltfläche, einmaliges Angebot, Tasten und feste
  Breite von **Abspielen** 3.28.0

<!-- zdroj: app:src/map-time.ts collectDatedPlacePoints (undatedPlaceCount, minYear/maxYear) · src/ui/map-ui.ts drawMapTimeLayer (fresh = posledních 10 let, slice(0, 400) s koncem u výřezu), mapMigrationSegments (místa narození rodič → dítě, opacity max(0.15, 1 − věk/60·0.85), bez Narození nic), toggleMapTimePlay (setInterval 120, na konci od začátku), renderMapTimeTip / dismissMapTimeTip (strom.map.timeTipSeen, ≥ 2 datovaná místa s polohou, podklad mapy potvrzený), klávesy na posuvníku a mezerník (setMapTimeYear pozastaví) · strings.ts map.timeMode, timeModeShort, timeModeEmpty, timePlay, timePause, timeUndated, noFamilyPath, timeTipTitle, timeTipText, timeTipTry, timeTipLater · Migrace v čase od v2.4.0 (app 44a903bc) · 3.28.0: app 34e82d43, cce82a89 (app:81f2adf0) · CHANGELOG.cs.md 3.21.0, 3.28.0 · spec 054 P2 · stálá šířka Přehrát/Pozastavit: app 35ed67f9 src/ui/map-ui.ts (obě slova v jedné buňce, map-time-play-word), index.html .map-time-play-text -->

<a id="A6.5.4"></a>
### A6.5.4 Der Weg der Vorfahren zu einer Person

In der Migration im Zeitverlauf lässt sich eine Person wählen. Die Karte zeigt dann nur ihre direkten Vorfahren und
die Linien von jedem Vorfahren zu seinem Kind bis zur gewählten Person, und die Leiste endet bei ihr.

- **Grenzen:**
  - Vorfahren sind die Eltern, deren Eltern und so weiter, höchstens 30 Generationen. Die Eltern werden wie im Fächer
    genommen ([A6.4](#A6.4)). Ein Platzhalter als zweiter Elternteil einer Familie mit einem Elternteil ist kein
    Vorfahr: sein Zweig ist unbekannt;
  - ein Vorfahr, zu dem mehrere Wege führen (Ahnenschwund), ist auf der Karte ein Punkt, zählt aber in jedem Zweig,
    zu dem er gehört. Im selben Zweig werden seine Vorfahren nicht ein zweites Mal entfaltet;
  - ein Vorfahr steht am Geburtsort, ohne ihn am Taufort, ohne ihn am ersten datierten Wohnort; immer nur an einem
    Ort mit Lage. Sein Jahr ist das Geburtsjahr, ohne es das Jahr der Taufe, ohne es das Jahr dieses Ortes. Ein
    Vorfahr ohne Jahr oder ohne Ort mit Lage ist nicht auf der Leiste: die Legende zählt ihn, und **Liste ›** nennt
    ihn mit dem, was fehlt (**ohne Geburtsdatum**, **ohne Ort**, **ohne Datum und Ort**), und **Personenseite ›**
    ([A6.5.5](#A6.5.5));
  - die gewählte Person steht genauso. Sie ist das Ziel: Kreis „◎ Ziel: Name“, am Ende der Leiste ein voller Kreis
    „◎ Name · Jahr“ (beim Taufort „· Taufe Jahr“, beim Wohnort „· Wohnort Jahr“). Ein Ziel ohne Ort auf der Karte
    wird nicht gezeichnet, und am Ende der Leiste steht „… hat keinen Ort auf der Karte.“;
  - die Leiste reicht vom Jahr des ältesten Vorfahren auf der Karte bis zum späteren der Jahre des letzten Vorfahren
    und des Ziels;
  - der Weg nimmt die Vorfahren aus dem ganzen Stammbaum: statt des Umfangs steht ein Chip mit der Person, nach dem
    Aufheben des Weges kehrt der Umfang zurück. Die Arten der Orte gelten für den Weg nicht. Der Punkt einer Gemeinde
    sammelt auch ihre Häuser wie ohne Weg;
  - die Blase eines Ortes zeigt nur die Personen des Weges an diesem Ort, die Vorfahren bis zum gewählten Jahr und
    das Ziel, mit den Etiketten ihrer Stammlinien;
  - nach der Wahl der Person verschiebt und vergrößert sich die Karte einmal auf den ganzen Weg, danach bewegt sie
    sich nicht von selbst (Ausnahme am Ende des Abspielens, [A6.5.6](#A6.5.6));
  - es gibt höchstens 400 Linien wie ohne Weg. Sind es mehr, haben Vorrang: der Stamm (Eltern und Großeltern),
    Linien aus den letzten 10 Jahren, nähere Generationen, ein Ende im Kartenausschnitt, die längere Linie. Die
    Legende sagt es („N von M Linien gezeigt“, „Vorrang haben nähere Generationen und neu hinzugekommene Linien.“);
  - das Ausschalten von **Zeitverlauf** blendet den Weg nur aus. Nach dem Einschalten kehrt er zurück und läuft ab
    dem ersten Jahr. Aufgehoben wird er mit **×** am Chip;
  - ein neues Fenster mit der Karte ([A6.8](#A6.8)) übernimmt die Person des Weges, Viertel oder Achtel und die
    Farben der Stammlinien.
- **Wahl der Person:** **Weg zu einer Person** sucht im ganzen Stammbaum („Name, Nachname oder Jahr“), höchstens 30
  Personen. Ein leeres Feld zeigt die zentrale Person (**Zuletzt fokussiert**). Bei jeder Person steht, wie viele
  ihrer Vorfahren auf der Karte sind; eine Person ohne sie ist ausgegraut („Vorfahren noch ohne Orte auf der Karte“)
  und lässt sich nicht wählen. Auf dem Telefon und einem Touch-Gerät öffnet sich die Wahl als Blatt von unten. Wenn
  kein Vorfahr auf der Karte ist, sagt die Leiste „Noch kein Vorfahre hat einen Ort auf der Karte.“ und bietet
  **Andere Person wählen** an.
- **Bedienung:** App:
  - Karte → **◷ Zeitverlauf** → in der Leiste **◎ Weg zu einer Person…** → Person. Der Chip **◎ Weg zu:** Name
    öffnet die Wahl erneut (**Person ändern**), **×** hebt den Weg auf (**Weg aufheben**);
  - in der Blase eines Ortes Klick auf eine Person → **◎ Weg zu dieser Person** (neben **Personenseite ›**), auch
    ohne gewählte Person;
  - auf der Personenseite **◎ Weg der Vorfahren auf der Karte ›** ([A7.6](A7-book-pages-and-export.md#A7.6)): die
    Seite schließt sich, die Karte zeigt den Weg ab dem ersten Jahr, und die Meldung bietet **‹ Zurück zur
    Personenseite** an. Der Link steht im Abschnitt **Lebensorte**. Eine Person mit höchstens einem eigenen Ort hat
    diesen Abschnitt nicht; hat sie Vorfahren auf der Karte, steht der Link in einer eigenen Zeile dort, wo der
    Abschnitt wäre. Hat die Person Vorfahren, aber keiner ist auf der Karte, ist der Link ausgegraut („Noch kein
    Vorfahre hat einen Ort auf der Karte.“) und nur im Abschnitt **Lebensorte**. Ohne Vorfahren im Stammbaum gibt es
    den Link nicht.
- **Gilt seit:** App 3.28.0
- **Ab App 3.39.0:**
  - **◎ Weg zu einer Person…** steht auch außerhalb des Zeitverlaufs, unter der Schaltfläche **◷ Zeitverlauf**
    (Telefon: **◎ Weg** nach den Arten der Orte), solange der Stammbaum einen Vorfahren auf der Karte hat und kein Weg
    gewählt ist. Die eigene Schaltfläche des Weges in der Leiste ist weggefallen;
  - die Blase eines Ortes listet ihre Personen als Zeilen; eine aufgeklappte Zeile bietet **Personenseite ›**, **◎ Weg
    zu dieser Person** und **Im Baum zeigen ›** (die Person in der Ansicht Familie). Die Blase eines Hauses ebenso;
  - ein gewählter Weg öffnet sich mit der Leiste an seinem Ende in vollen Farben. Linien verblassen und Punkte sind
    nur beim Abspielen und vor dem Ende der Leiste frisch; die Beschriftung unter dem Schieberegler bietet dann **Zum
    Ende ›** an;
  - der Zeitverlauf hat keine Statusleiste: die Leiste steht am unteren Rand der Karte, und ihre erste Zeile sagt, was
    nötig ist (Suche der Orte mit **Abbrechen**, Person des Weges außerhalb der Auswahl, Familienweg nur mit der Art
    **Geburten** mit **Geburten einschalten**, Orte ohne Datum mit **Orte ›**). Die Fußzeile der Legende zählt die
    Orte der Vorfahren ohne Lage („3 Orte der Vorfahren ohne Lage.“) mit **Orte ›**;
  - der Weg kann über die Häuser der Vorfahren führen ([A6.5.13](#A6.5.13)).

<!-- zdroj 3.39.0: app:bd81f47b src/ui/map-path-ui.ts (vstup pod V čase, hasAncestorOnMap, pathFades, Přehrát na konci překreslí, timeToEnd), src/ui/map-ui.ts (.is-time bez stavového pruhu, první řádek lišty), bublina místa: řádky osob s pathThisPerson, popupShowInTree (app:2cf8bb41), pathUnlocatedPlaces · strings.ts map.pathPick, pathPickShort, timeToEnd, timeBirthsOn, pathNoLocation, popupShowInTree · CHANGELOG.cs.md 3.39.0 „Cesta předků i mimo V čase a po domech“ · dirigent:spec/145 T19 -->

<!-- zdroj: app:src/map-lines.ts buildPathModel (maxGen 30, fatherMother přes parentSlots jako vějíř, isPlaceholder není předek, implex záznam na cestu, expanded podle osoby a větve), placeOf (narození → křest → první datované bydliště, jen s polohou; rok narození → křest → místa), missing (date/place/both), yearFrom/yearTo, links, pathSegments (PATH_LINE_CAP 400, pořadí kmen, fresh < 10 let, generace, výřez, délka) · src/ui/map-path-ui.ts (mapEffectiveScope celý strom, čip místo rozsahu, clearMapPath vrátí rozsah, jednorázový výřez framed, cíl čárkovaný → plný, pathTargetNoPlace, pathNoAncestors + pathOtherPerson) · src/person-picker.ts PathPersonPicker (limit 30, recentId = ústřední osoba, onMapCount 0 = aria-disabled, celý strom) · src/ui/map-lines-legend-ui.ts mapPathBubbleParts · src/ui/map-ui.ts showMapPathPlace, toggleMapTime (vypnutí skryje, zapnutí od začátku) · src/ui/person-page-ui.ts personPageMapPath (on/off/null), openPersonPageMapPath (toast map-path-back) · src/person-page-map.ts (pp-map-path, aria-disabled, jen v okně aplikace; mapPathRowHtml vlastní řádek bez oddílu Místa života jen pro mapPath on, app caea192a) · src/person-page.ts mapPathRow · src/windows/view-window-state.ts MapTimeState path, mode, colors · strings.ts map.pathPick, pathPickTitle, pathPickPlaceholder, pathPickRecent, pathPickOnMap, pathPickNone, pathChip, pathChange, pathClear, pathFromPage, pathThisPerson, pathBackToPage, pathGoal, pathGoalEnd, pathTargetNoPlace, pathNoAncestors, pathOtherPerson, linesCut, linesCutWhy, missingDate, missingPlace, missingBoth · app 388e5a87, b01693bc, 5853882e, 34e82d43 (app:81f2adf0) · dirigent:prace/1113-app-mapa-rody-v-case · ZADANI_UIX_mapa-rody-v-case D3, D4 (ponechat) · spec 054 K2.1, P2 · CHANGELOG.cs.md 3.28.0 -->

<a id="A6.5.5"></a>
### A6.5.5 Linienfarben und die Legende Stammlinien

Der Weg der Vorfahren ist nach Stammlinien gefärbt. Eine Stammlinie ist hier der Zweig eines Großelternteils
(Viertel) oder eines Urgroßelternteils (Achtel) der gewählten Person, benannt nach seinem Geburtsnamen. Es ist nicht
die Stammlinie nach dem Nachnamen ([A4](A4-surnames-and-families.md)).

- **Grenzen:**
  - die Viertel sind Vater des Vaters, Mutter des Vaters, Vater der Mutter und Mutter der Mutter, in denselben Tönen
    wie die Farben **Linien** im Fächer ([A6.4](#A6.4)). Jedes Viertel hat auch ein eigenes Linienmuster (das erste
    durchgezogen), sodass sich die Stammlinien auch bei schwächerem Farbsehen unterscheiden. Die zwei Viertel
    derselben Seite (Blau und Blaugrün des Vaters, Rosa und Himbeerrot der Mutter) unterscheiden sich in Helligkeit
    und Muster. Helles und dunkles Erscheinungsbild haben eigene Töne;
  - ein Achtel hat die Farbe seines Viertels, das zweite Achtel desselben Viertels einen dunkleren Ton. Die Nummer
    des Achtels (1–8) steht auf der längsten sichtbaren Linie jedes Achtels;
  - die Linien von Eltern und Großeltern sind der Stamm: in der Textfarbe und breiter. Die Punkte der Eltern haben
    die Farbe des Stamms, die Punkte der Großeltern die Farbe ihres Viertels. Ein Punkt, an dem sich mehrere
    Stammlinien treffen, hat die Farben aller;
  - eine Linie aus den letzten 10 Jahren ist breiter. Ältere Linien verblassen, höchstens auf 55 %, damit am Ende der
    ganze Weg zu sehen ist;
  - der Nachname der Stammlinie ist der Geburtsname des Großelternteils oder Urgroßelternteils; ohne Nachnamen sein
    Vorname.
- **Legende Stammlinien** (rechts unter den Steuerelementen der Karte, wenn mindestens ein Vorfahr auf der Karte
  ist):
  - **Viertel** · **Achtel**. **Achtel** lassen sich wählen, wenn der Stammbaum mindestens zwei Achtel kennt;
  - Zeile einer Stammlinie: Linienmuster, Nachname, Beziehung und Zahl der Vorfahren auf der Karte („Vater des
    Vaters · 12 Vorfahren“). Bei den Achteln stehen die Zeilen unter der Überschrift ihres Viertels („1 ·
    Nachname“). Ein unbekannter Großelternteil hat eine Zeile ohne Farbe („Mutter des Vaters – unbekannt“). Eine
    Stammlinie, von der kein Vorfahre auf der Zeitleiste ist (alle ohne Datum oder Ort), hat eine gedämpfte Zeile wie
    eine unbekannte, mit leerem gestricheltem Muster und „außerhalb der Zeitleiste“ statt der Zahl („Mutter des
    Vaters · außerhalb der Zeitleiste“); hervorheben oder anheften lässt sie sich nicht. Die letzte Zeile ist
    **Stamm: Eltern und Großeltern**;
  - das Überfahren einer Zeile hebt die Stammlinie kurz hervor, ein Klick heftet sie an und dämpft die übrigen
    Stammlinien. Esc oder ein zweiter Klick hebt das Anheften auf, ebenso das Umschalten von Vierteln und Achteln;
  - unter den Zeilen stehen: die erste Person in zwei Zweigen („↻ Name (Jahr) gehört zu zwei Linien: … und ….“),
    die Kürzung eines großen Stammbaums ([A6.5.4](#A6.5.4)), Vorfahren außerhalb der Leiste („N Vorfahren ohne Datum
    oder Ort sind nicht auf der Zeitleiste.“ und **Liste ›**, die Liste **Vorfahren außerhalb der Zeitleiste**) und
    **Ohne Linienfarben**;
  - **Ohne Linienfarben** zeichnet den ganzen Weg in einer Farbe und blendet die Zeilen der Stammlinien aus. Der
    Stamm bleibt breiter, und die Person bleibt gewählt;
  - **▴** (**Einklappen**) klappt die Legende zu einem Chip „Stammlinien (N)“ mit den Farben der Stammlinien
    zusammen. Die Karte verschiebt sich dadurch nicht.
- **Telefon:** die Legende öffnet sich als Blatt von unten aus dem Chip **Stammlinien (N)** über der Leiste,
  **Liste ›** ebenso. Offen ist immer nur ein Blatt (Legende, Liste, Blase oder Wahl der Person). Ein Telefon im
  Querformat hat den Chip in der oberen Reihe.
- **Bedienung:** App: Karte → **◷ Zeitverlauf** → Weg zu einer Person ([A6.5.4](#A6.5.4)) → Legende
  **Stammlinien**.
- **Gilt seit:** App 3.28.0
- **Ab App 3.30.0:** die Viertel in den Tönen der **Linienmarkierung** ([A6.1.5](#A6.1.5)): die Seite des Vaters
  blau und blaugrün, die der Mutter rosa und himbeerrot. Bis 3.29.0 andere Töne.
- **Ab App 3.36.0:** neben **Viertel** · **Achtel** gibt es **Alle** (Tooltip „Eine Farbe für jede Stammlinie“):
  jede Stammlinie hat ihre Stammlinienfarbe aus dem Fächer, wie die Farben **Stammlinien** im Fächer
  ([A6.4.1](#A6.4.1)). Die Legende nennt höchstens 10 Stammlinien nach der Zahl der Vorfahren auf der Karte, mit der
  Anzahl, die übrigen in der Zeile „Weitere · N Stammlinien“, Vorfahren ohne Stammlinie in der Zeile **Ohne
  Stammlinie**. Der Stamm bleibt der Stamm. Die Wahl wird auf dem Gerät gemerkt; Standard bleibt **Viertel**.
- **Ab App 3.39.0 – eine Stammlinie hervorheben, ausblenden und allein lassen:**
  - eine angeheftete Stammlinie graut die Zeilen der Legende nicht mehr aus. Auf der Karte werden die übrigen
    Stammlinien gedämpft (Stamm und Punkte weniger), und unter der Überschrift steht die Zeile „Hervorgehoben:
    Stammlinie Horák · **Nur diese Linie** · **Aufheben** ×“;
  - jede Zeile einer Stammlinie hat ein Kästchen: eine Stammlinie ohne Haken verschwindet von der Karte, aus den
    Blasen, den Marken und dem Abspielen; die Leiste behält die Jahre des ganzen Weges, und die Karte verschiebt sich
    nicht. Der Stamm bleibt immer, bei ausgeblendeter Stammlinie schmaler („bleibt immer, schmaler“);
  - **Nur diese Linie** (an der Zeile beim Überfahren, auf einem Touch-Gerät in der Zeile des Stands) blendet die
    übrigen aus und rahmt die Karte auf den Rest. **Alle Stammlinien** zeigt alle wieder und rahmt den ganzen Weg. Die
    Zeile „Weitere · N Stammlinien“ klappt in ihre Stammlinien auf und hat ein eigenes Kästchen;
  - die eingeklappte Legende und das Telefon tragen den Stand im Chip („nur Horák“, „2 von 13 gezeigt“, der Name der
    hervorgehobenen Stammlinie) mit **×** daneben;
  - eine andere Person, eine andere Färbung oder **Ohne Linienfarben** zeigt wieder alle Stammlinien;
  - die Fußzeile der Legende geht in dieser Reihenfolge: Häuser, Ahnenschwund, Kürzung, Vorfahren außerhalb der
    Leiste, Orte ohne Lage, **Ohne Linienfarben**. Beim Weg über die Häuser ([A6.5.13](#A6.5.13)) nennt die Zeile
    einer Stammlinie ihr Haupthaus („Haupthaus …“).

<!-- zdroj 3.39.0: app:106d41d8 src/map-lines.ts filterPathModel, src/map-line-colors.ts LINE_FOCUS_DIM (0.35, kmen a body 0.5), tenký kmen, src/ui/map-lines-legend-ui.ts (stav, zaškrtávátka, Jen tento rod, Všechny rody, Ostatní, čip, pořadí paty, hlavní dům) · strings.ts map.linesPinned, linesOnly, linesOnlyShort, linesUnpin, linesShown, linesAllRods, linesShowRod, linesChipOnly, linesChipShown, linesHouseMain, linesTrunkStays, fan.legendOther · CHANGELOG.cs.md 3.39.0 · dirigent:spec/145 T19 doplnění 15. 12. -->

<!-- zdroj 3.36.0: app:8ff70452 src/map-line-colors.ts (all: barva rodu z fan-rod-assign), src/ui/map-ui.ts legenda (10 řádků, fan.legendOther, linesNoRod), localStorage · strings.ts map.linesAll, linesAllTitle, linesNoRod, fan.legendOther · dirigent:spec/166 C34 -->
<!-- zdroj: app:src/map-line-colors.ts (LINE_HUE z fan-colors.ts jako vějíř Linie, tabulka OKLCH světlý/tmavý, QUARTER_DASH, lineCap, LINE_WIDTH base 3 / fresh 4 / trunk 4.5, pathLineOpacity max(0.55, 1 − věk/60·0.45), LINE_FOCUS_DIM, pointFill, lineSwatch; hlavička: dvojice 50↔95 a 215↔320 se liší světlostí i vzorem; app:cecd72a4 LINE_HUE 258/232/352/5, tabulka OKLCH q0–q3, e1–e7 (dvojice téže strany se liší světlostí)) · src/map-lines.ts lineClassOf (gen ≤ 2 kmen), pointClassOf (rodiče kmen), branchSurname (rodné příjmení, jinak křestní), quarters/eighths · src/ui/map-path-ui.ts drawMapPathLayer (čísla osmin na nejdelší viditelné čáře, LEGEND_WIDTH) · src/ui/map-lines-legend-ui.ts mapLinesLegendHtml (eighthsOff < 2 známé osminy, řádky, neznámý, kmen, pata), mapLinesImplexText, toggleMapLineFocus, setMapLineHover, setMapLineMode (připnutí pryč), setMapLineColors, setMapLegendCollapsed, openMapLinesSheet / closeMapLinesSheets, mapLinesUndatedHtml, offTimeline (count 0: is-unknown, is-off-timeline, swatch is-empty, app caea192a) · strings.ts map.linesOffTimeline, map.linesTitle, linesChip, linesQuarters, linesEighths, linesCollapse, linesRow, linesUnknown, linesTrunk, linesOff, linesImplex, pathUndated, pathUndatedList, pathUndatedTitle, lineE8–lineE15; fan.lineFatherFather… · app 388e5a87, b01693bc, 5853882e, 8e27df4a, 34e82d43 (app:81f2adf0) · spec 054 K1.1, K1.2 · CHANGELOG.cs.md 3.28.0 -->

<a id="A6.5.6"></a>
### A6.5.6 Den Weg zu einer Person abspielen

Mit gewählter Person geht **Abspielen** die ganze Leiste in 24 Sekunden durch, vom ältesten Vorfahren bis zur
gewählten Person.

- **Grenzen:**
  - Jahr für Jahr, keines wird übersprungen. Ein Jahr, in dem ein Vorfahr oder das Ziel hinzukam, dauert fünfmal so
    lange wie ein Jahr ohne sie;
  - das Abspielen endet beim Ziel. Ein weiteres **Abspielen** beginnt von vorn;
  - angehalten wird es durch **Pause**, den Schieberegler, die Tasten ([A6.5.3](#A6.5.3)) und eine Marke über dem
    Schieberegler;
  - Marken über dem Schieberegler: jedes bekannte Viertel im Jahr seines ältesten Vorfahren auf der Karte, in der
    Farbe der Stammlinie („Nachname: ältester Vorfahr Jahr“), und das Ziel am Ende. Ein Klick auf eine Marke springt
    zu ihrem Jahr;
  - die Zeile unter dem Schieberegler sagt, was zuletzt hinzukam: „Jahr · Name · Ort des Elternteils → Ort“ mit einem
    Farbfeld der Stammlinie, das Ziel fett. Kamen in einem Jahr mehrere Personen hinzu, zeigt sie das Ziel, sonst die
    Person aus der nächsten Generation. Ein Bildschirmleser liest die Zeile bei einer Änderung vor. Ohne gewählte
    Person gibt es die Zeile nicht, und der Satz über Orte ohne Datum bleibt in der Statusleiste;
  - die Karte bewegt sich beim Abspielen nicht. Nur wenn sie seit der Wahl der Person niemand verschoben oder
    vergrößert hat und das Ziel am Ende außer Sicht ist, verschiebt sie sich einmal zu ihm;
  - auf dem Telefon ist **▶** ohne Text und die Leiste in einer Reihe.
- **Bedienung:** App: Karte → **◷ Zeitverlauf** → Weg zu einer Person ([A6.5.4](#A6.5.4)) → **Abspielen**.
- **Gilt seit:** App 3.28.0

<!-- zdroj: app:src/map-lines.ts pathPlaySchedule (PATH_PLAY_MS 24000, PATH_EVENT_WEIGHT 5, krok rok, součet 24 000), pathAddedIn (nejbližší generace, pak rel, cíl poslední), pathLastAdded · src/ui/map-path-ui.ts playMapPath (konec u cíle), panMapToPathEnd (framed, jednou), renderMapTimeMarks (čtvrtiny podle firstYear, cíl), renderMapTimeCaption (cíl, jinak items[0]; aria-live, aria-valuetext; bez cesty skryto) · src/ui/map-ui.ts toggleMapTimePlay (na konci od začátku), setMapTimeYear (pozastaví), značky → setMapTimeYear · strings.ts map.timeMarkTitle, pathGoalEnd · app cce82a89, 34e82d43 (app:81f2adf0) · ZADANI_UIX_mapa-rody-v-case D5 (ponechat) · spec 054 K2.2 · CHANGELOG.cs.md 3.28.0 -->

<a id="A6.5.7"></a>
### A6.5.7 Die Karte mit dem Bereich Auswahl

Mit dem Bereich **Auswahl** arbeitet die Karte nur mit den Personen der Auswahl des Fensters ([A6.6](#A6.6)).

- **Was aus der Auswahl berechnet wird:** die Punkte der Orte, die Anzahlen in der Leiste, die Orte zum Suchen in der
  Forschung ([A6.5.2](#A6.5.2)), **Migration im Zeitverlauf** samt dem Bereich der Jahre ([A6.5.3](#A6.5.3)) und der
  Weg der Vorfahren ([A6.5.4](#A6.5.4)).
- **Teil Auswahl** im Umschalter des Bereichs trägt den Namen der Auswahl und die Zahl der Personen („Stammlinie Horák
  · 14“); ein Fenster ohne Auswahl hat nur **Auswahl ▾**. Ein Klick auf einen Teil, der nicht gewählt ist, schaltet den
  Bereich sofort um. Ein Klick auf den gewählten Teil oder auf den Teil ohne Auswahl öffnet das Menü der Auswahl
  ([A6.6](#A6.6)). Eine auf der Karte gewählte Auswahl ist die Auswahl des Fensters: Familie hebt sie dann hervor.
- **Ort mit Personen außerhalb der Auswahl:** die Blase des Ortes zeigt nur die Personen der Auswahl und darunter „und
  {n} Personen außerhalb der Auswahl ·“ mit **Ganzer Stammbaum** (schaltet den Bereich um). Eine Heirat, von der nur
  ein Partner in der Auswahl ist, wird auf der Karte gezeigt; in der Blase steht nur dieser Partner.
- **Suche einer Person auf der Karte:** eine Person außerhalb der Auswahl hat im Ergebnis das Etikett „außerhalb der
  Auswahl“ und den Link **Im ganzen Stammbaum zeigen** (schaltet den Bereich auf **Ganzer Stammbaum** um).
- **Weg zu einer Person:** die Wahl der Person des Weges bietet nur Personen der Auswahl an. Ist das Ziel des Weges
  außerhalb der Auswahl, ist der Chip des Weges gedämpft mit „· außerhalb der Auswahl“, der Weg wird nicht gezeichnet,
  und die Leiste sagt „Die Person des Weges ist außerhalb der Auswahl – der Weg wird nicht gezeigt.“
- **Leere Auswahl:** in der Mitte der Karte „Die Auswahl ist leer.“; eine Auswahl, in der niemand einen Ort hat: „Noch
  niemand aus der Auswahl hat einen Ort.“ mit einem Link auf die Personen ohne Ort ([A6.5.8](#A6.5.8)). Die
  Statusleiste wird dann nicht gezeigt.
- **Aufheben oder Wegfall der Auswahl** setzt den Bereich auf **Diese Ansicht** zurück. Der für den Stammbaum
  gespeicherte Bereich **Auswahl** gilt nur, wenn das Fenster nach dem Öffnen des Stammbaums eine Auswahl hat.
- **Fenster Orte**, von der Karte geöffnet, hat denselben Umschalter des Bereichs (Teil **Auswahl** nur, wenn das
  Fenster eine Auswahl hat) und ändert den Bereich der Karte und die Liste der Orte. Von anderswo geöffnet zeigt es
  die Orte des ganzen Stammbaums.
- **Telefon:** statt des Umschalters steht die Schaltfläche **Bereich: {Name} ▾** neben den Arten der Ereignisse. Sie
  öffnet das Blatt **Bereich**: Abschnitt **Kartenbereich** (drei Bereiche mit der Zahl der Personen), **Auswahl
  ändern** (höchstens 5 Auswahlen: Stammlinien, Vorfahren der zentralen Person, Listen) und **Alle Auswahlen…** (das
  ganze Menü der Auswahl). Ein Telefon im Querformat hat den Umschalter wie der Computer.
- **Bedienung:** App: Karte → Umschalter des Bereichs **Diese Ansicht** · **Auswahl** · **Ganzer Stammbaum**
  (Telefon **Bereich: … ▾**); **Auf der Karte** bei einer Personenliste ([A11.3](A11-lists-of-people.md#A11.3)) und
  im **⋯** der Tabelle ([A6.7.19](#A6.7.19)).
- **Gilt seit:** App 3.31.0
- **Ab App 3.36.0:** unter den schnellen Auswahlen **Auswahl ändern** des Blatts **Bereich** steht „Familie von
  {zentrale Person}“ vor den Vorfahren. Eine Auswahl der Familie hat im Blatt den Namen mit dem Kreis und einen Block
  mit dem Kreis, **Ändern…**, **Bearbeiten…** und **Auswahl aufheben** ([A6.6.5](#A6.6.5)).

<!-- zdroj: app:src/map-scope.ts mapScopePersonIds · src/ui/map-ui.ts mapScopePersons (body, počty, mapMissingPlaces, mapTimeHarvest, map-lines) · src/ui/map-scope-ui.ts (díl Výběr: nezvolený → rozsah hned, zvolený nebo bez výběru → nabídka; vyprázdnění selEmpty / selNoPlaces; mimo výběr popupOutside, popupWhole, outside, showInTree; zrušený / zaniklý výběr → 'view'; zapamatovaný 'sel' jen s výběrem; list Rozsah s selectionQuickRows(5)) · src/ui/selection-picker-ui.ts selectionQuickRows (2 rody, předci, seznamy, další rody) · src/places.ts collectPlaces (fact.persons.filter(kept): sňatek jen s osobou výběru) · src/ui/map-path-ui.ts (osoby cesty z výběru, pathOutside) · src/ui/places-manager-ui.ts (rozsah okna Místa jen z mapy) · strings.ts map.scopeSel, scopeSelNamed, scopeAria, scopeGroup, scopeBtn, scopeSheet, scopeSheetSec, scopeViewHint, scopeChange, scopeAll, selEmpty, selNoPlaces, selUnplacedLink, outside, showInTree, popupOutside, popupWhole, popupSelCount, pathOutside · app:90c09692, 95752f6d, 74d3a34e · ZADANI_DEV_vyber-osob §3, §4, §10 · spec 098 (spec 120 K1.1–K1.3) · dirigent:test/vysledek-1121-app-098-vyber-p1.md -->

<a id="A6.5.8"></a>
### A6.5.8 Personen der Auswahl ohne Ort

Im Bereich **Auswahl** hat die Statusleiste der Karte eine zweite Zeile „{n} Personen der Auswahl haben keinen Ort ›“,
wenn mindestens eine Person der Auswahl in keiner Art der Karte einen Ort hat (Geburt, Tod, Heirat oder Scheidung,
weitere Ereignisse der Person und des Paares). Ein Ort ohne Koordinaten zählt als Ort.

- Ein Klick öffnet die **Tabelle** mit den Personen der Auswahl und dem eingeschalteten Chip **Ohne Ort**
  ([A6.7.6](#A6.7.6)): bei einer Liste im Umfang dieser Liste, bei einer anderen Auswahl im Umfang „Auswahl: {Name}“
  ([A6.7.19](#A6.7.19)). Der Chip lässt sich wie andere Filter ausschalten.
- **Grenzen:** die Zeile erscheint nicht, wenn alle einen Ort haben, während die Koordinaten nachgeschlagen werden und
  bei einem Fehler oder ohne Internet.
- **Bedienung:** App: Karte → Statusleiste → „… haben keinen Ort ›“; bei leerer Karte der Link „{n} Personen ohne
  Ort ›“.
- **Gilt seit:** App 3.31.0

<!-- zdroj: app:src/places.ts personHasMapPlace (narození, úmrtí, události osoby, svazek start/end/události; místo bez souřadnic se počítá) · src/ui/map-ui.ts renderMapStatus (map-status-unplaced, ne při geocodingu, chybě, offline) · src/ui/map-scope-ui.ts (Tabulka v rozsahu výběru s filter noPlace) · src/ui/table-view/table-ui.ts openTableForSelection · src/ui/table-view/table-filter.ts CHIP_ORDER noPlace · strings.ts map.selUnplaced, selUnplacedLink, table.chip.noPlace, chipNoPlaceTitle · app:2a578474, 39020cf1 · ZADANI_DEV_vyber-osob §5 · spec 120 K1.4 -->

<a id="A6.5.9"></a>
### A6.5.9 Herkunft der Position

Jede Position auf der Karte trägt, wer sie gewählt hat. Nach der Herkunft sagt die App, wie sicher die Position ist,
und zeichnet den Punkt gefüllt oder nur umrissen.

| Herkunft (Zeichen) | Wer die Position gewählt hat | Satz in **Warum hier** |
|---|---|---|
| ◆ **Von der Forschung bestimmt {Datum}** | die Forschung aus den Einträgen ([R4.1](R4-places.md#R4.1)) | die Begründung der Forschung |
| ◆ **In der Forschung entschieden {Datum}** | ein Mensch in der Antwort auf eine Frage der Forschung ([R4.5](R4-places.md#R4.5)) | „Ein Mensch hat es in der Forschung entschieden; die Forschung ändert es nicht.“ |
| ✛ **Von Hand gesetzt** | ein Mensch unter dem Kreuz in der Karte | „Auf der Karte gesetzt am {Datum}. Nichts überschreibt eine Position von Hand.“ |
| ⌖ **Aus der Karte gewählt** | ein Mensch aus den Suchergebnissen der Karte | „Aus den Ergebnissen der Karte gewählt am {Datum}.“ |
| ⌖ **Karte (OpenStreetMap)** | die Karte selbst nach dem Namen ([A6.5.1](#A6.5.1)) | „Die Karte hat sie selbst nach dem Namen gewählt; niemand hat sie bestätigt.“ |
| ⇄ **Von anderswo übernommen** | die Forschung hat die Position aus einer anderen Quelle übernommen | – |
| **Herkunft der Position unbekannt** (ohne Zeichen) | nicht erfasst, etwa bei einer Position aus einer früheren Version der App | „Eine ältere Position: Es ist nicht bekannt, wer sie gewählt hat; niemand hat sie bestätigt.“ |

- **Gefüllter und umrissener Punkt:** eine Position von der Forschung oder von einem Menschen zeichnet die Karte als
  gefüllten Punkt. Eine Position, die die Karte selbst gewählt hat, und eine Position ohne Herkunft, die niemand
  bestätigt hat, zeichnet sie als umrissenen Punkt, auch in der **Migration im Zeitverlauf**. **Beibehalten** bei
  einer verdächtigen Position ([R4.4.1](R4-places.md#R4.4.1)) bestätigt sie: der Punkt ist gefüllt, und **Warum
  hier** sagt „Nach der Prüfung von einem Menschen beibehalten.“ Ändert sich die Position, gilt die Bestätigung nicht
  mehr.
- **Legende** **Punkte auf der Karte** in der Statusleiste: ein gefüllter Punkt „bestätigte Position“, ein umrissener
  „von der Karte selbst gewählt“, ein Punkt mit **!** „verdächtig“. Sie erscheint nur, wenn die Karte beide Arten von
  Punkten oder eine verdächtige Position zeigt.
- **Die Blase eines Ortes** auf der Karte hat das Abzeichen des Zustands und der Herkunft und bei jeder Position
  **Warum hier ›**: wer die Position gewählt hat und den Satz zur Sicherheit, bei einer Position von der Forschung
  deren Begründung. Bei einer verdächtigen Position steht der Grund („Verdächtige Position: …“) und **Beibehalten**,
  **Position ändern** und **In der Forschung prüfen**. Auf dem Telefon und auf einem anderen Computer als dem, auf dem
  die Forschung läuft, steht statt der letzten Schaltfläche „In der Forschung prüfen geht am Computer mit der
  Forschung.“ (auf einem gekoppelten Gerät nur bis App 3.43.0).
- **Grenzen:**
  - die Herkunft wird mit der Position in den Stammbaum geschrieben: die Karte schreibt **Karte (OpenStreetMap)**, die
    Wahl aus den Ergebnissen **Aus der Karte gewählt**, das Setzen unter dem Kreuz **Von Hand gesetzt**; die Herkunft
    einer Position von der Forschung kommt mit ihrem Eintrag;
  - **In der Forschung prüfen** wird bei einer Position von einem Menschen nicht angeboten (**Von Hand gesetzt**,
    **Aus der Karte gewählt**, **In der Forschung entschieden**);
  - die Forschung bekommt nur die Koordinaten, nicht die Herkunft der Position ([R4.3](R4-places.md#R4.3)).
- **Bedienung:** App: Karte → Punkt → **Warum hier ›**, **Beibehalten**, **Position ändern**, **In der Forschung
  prüfen**; Fenster **Orte** → **Warum hier** ([A6.5.10](#A6.5.10)); Personendetail → Zeichen der Herkunft
  ([A6.5.12](#A6.5.12)).
- **Gilt seit:** App 3.37.0 (bis App 3.37.0 gab es **Warum hier** nur bei einer Position von der Forschung, und alle
  Punkte waren gefüllt)

<!-- zdroj: app:721227fd, 0f9f5c38, 1f5c4013, a53a05b6, f987f2bb, abf369d6 (ověřeno na 9acab771) src/place-identity.ts PlaceOrigin, isPersonOrigin, isConfirmedLocation (map/unknown jen s keptAt = hash polohy), placeSureText, ORIGIN glyfy · src/types.ts PlaceGeo.origin · src/places-bridge.ts originOfBy (research/person→decided/adopted→other) · src/ui/map-ui.ts startGeocoding stampedGeo 'map', mapPointMarks, mapBarLegendHtml, bublina whyHere, phoneCheck · src/places-dialog.ts canCheck, hasWhyHere · strings.ts places.origin, places.sure, places.onMap.whyHere, checkMark, phoneCheck, map.legend* -->

<a id="A6.5.10"></a>
### A6.5.10 Fenster Orte: Zustand und wer an der Reihe ist

Das Fenster **Orte** zeigt bei jedem Ort seinen Zustand und wer an der Reihe ist. Die Position suchen drei Wege, jeder
mit seinem Wort: **Finden** sucht die Karte, **Suchen** die Forschung, **Von Hand setzen** ein Mensch.

- **Oben:** der Umschalter des Bereichs (nur geöffnet aus der Karte, [A6.5.7](#A6.5.7)), die Schritte **Wie ein Ort auf
  die Karte kommt**, eine Übersicht mit Chips und die Sammelaktionen. Die Schritte:
  - ⌖ „Die Karte (OpenStreetMap) sucht nach dem Namen – sofort, kostenlos, nur der Name geht hinaus.“;
  - „Forschung – was die Karte nicht oder mehrfach findet, bestimmt sie bei ihrem Lauf aus den Einträgen (Pfarre,
    Bezirk, Jahre).“ (nur bei einem Stammbaum mit Forschung, mit dem Abzeichen KI);
  - ✛ „Mensch – wo nichts passt, wird der Ort von Hand auf der Karte gesetzt. Nichts überschreibt eine Position von
    Hand.“; ohne Forschung „Mensch – was die Karte nicht oder mehrfach findet, wird aus ihren Ergebnissen gewählt oder
    von Hand gesetzt. …“;
  - auf einem anderen Computer und auf dem Telefon der Hinweis „Suchen und prüfen geht am Computer, auf dem die
    Forschung läuft; Fragen lassen sich auch hier beantworten, in Offen.“, mit einer älteren Forschung „Diese Version
    der Forschung sucht noch keine Orte; der Stand der Orte aus der Forschung ist sichtbar.“
- **Schritte eingeklappt oder aufgeklappt:** beim ersten Öffnen auf einem Gerät aufgeklappt; immer aufgeklappt, wenn
  ein Ort auf die Suche wartet (**Noch nicht gesucht**, **Von der Karte nicht gefunden**); eingeklappt, wenn alles auf
  der Karte ist, und auf einem quer gedrehten Telefon. Auf dem Telefon klappen sie nur auf, wenn sie dort jemand
  früher aufgeklappt hat. Sonst gilt die letzte Wahl; sie wird auf dem Gerät gemerkt.
- **Gruppen und Chips:**

| Gruppe (Chip) | Zustände | Satz unter der Überschrift |
|---|---|---|
| **Wartet auf Entscheidung** (**Zu entscheiden**) | **Von der Karte nicht gefunden**, **Zu bestätigen**, **Von der Forschung nicht bestimmt**, **Verdächtige Position** | „Karte oder Forschung fanden keine sichere Position. Ein Mensch entscheidet.“ |
| **Nicht gesucht** | **Noch nicht gesucht** | „Noch hat niemand gesucht.“ |
| **Wartet auf die Forschung** (**Bei Forschung**) | **In der Warteschlange der Forschung**, **Die Forschung sucht…** | „Startet beim nächsten Lauf der Forschung.“ |
| **Erledigt** | **Auf der Karte**, **Von der Forschung bestätigt {Datum}**, **Position nach dem Ort {Ort}** | – |

  - die Gruppen gehen in dieser Reihenfolge. Die Chips gehen in der Reihenfolge **Zu entscheiden**, **Bei Forschung**,
    **Nicht gesucht**, **Erledigt**; den Chip **Bei Forschung** gibt es nur bei einem Stammbaum mit Forschung. Ein
    Chip erscheint nur mit einer Zahl über null, **Erledigt** immer;
  - Gruppenüberschriften mit Zahl gibt es nur bei der Sortierung **Nach Stand** (Standard). Die Überschrift **Wartet
    auf Entscheidung** hat **In Offen erledigen (N) ›**, wenn es Orte zu bestätigen gibt; die Überschrift **Wartet
    auf die Forschung** hat **Jetzt starten**, wenn es eine Warteschlange gibt und die Forschung auf diesem Computer
    läuft. Eine Gruppe von Einträgen eines Ortes wird nach ihrem dringendsten Eintrag eingeordnet;
  - der Zustand **Auf der Karte** hat die Herkunft daneben als eigenes Abzeichen ([A6.5.9](#A6.5.9)).
- **Aktionen beim Ort nach Zustand:**

| Zustand | Aktionen |
|---|---|
| **Noch nicht gesucht** | **Auf der Karte finden**, **In der Forschung suchen** |
| **Von der Karte nicht gefunden** | **Anders suchen**, **In der Forschung suchen**, **Von Hand setzen** |
| **In der Warteschlange der Forschung** | **Aus der Warteschlange nehmen** |
| **Die Forschung sucht…** | keine |
| **Zu bestätigen** | **In Offen antworten ›** |
| **Von der Forschung nicht bestimmt** | **Warum hier**, **Erneut suchen**, **Auf der Karte finden**, **Von Hand setzen** |
| **Verdächtige Position** | **Beibehalten**, **Position ändern**, **In der Forschung prüfen**, **Warum hier** |
| **Auf der Karte**, **Von der Forschung bestätigt**, **Position nach dem Ort …** | **Warum hier**, **Position ändern**, **In der Forschung prüfen**, **Entfernen** (nicht bei einer Position nach dem Ort) |

  Aktionen der Forschung gibt es nur bei einem Stammbaum mit Forschung. Bei Orten **Erledigt** gibt es **In der
  Forschung prüfen** nur bei einer Position, die kein Mensch gewählt hat.
- **Suche bei einem Ort:** das Öffnen des Fensters bei einem Ort (aus der Karte, dem Menü des Ortes, der Suche im
  Stammbaum, der Geschichte oder dem Verfolgen) öffnet nur seine Suche; nach der Karte fragt die App erst nach **Auf
  der Karte finden**, **Suchen** oder aus dem Menü des Ortes. Unter dem Suchfeld: „⌖ Die Karte OpenStreetMap sucht nur
  nach dem Namen. Nach der Wahl ist die Position „Aus der Karte gewählt“; der Eintrag im Stammbaum ändert sich
  nicht.“
  - die Wahl eines Ergebnisses schreibt die Position mit der Herkunft **Aus der Karte gewählt**, ebenso ein Ort, der
    in der Nähe liegt. Ein Ergebnis mit Warnung gilt sofort als **Beibehalten**;
  - ein leeres Ergebnis schreibt **Von der Karte nicht gefunden** ([A6.5.11](#A6.5.11)) und bietet „Weitere Wege, in
    dieser Reihenfolge:“ die Karte anders (eine andere Form des Namens oder ein Ort in der Nähe), die Forschung und
    einen Menschen. Unter den Ergebnissen steht **Keiner passt?**;
  - **Von Hand setzen**: „✛ Ein Mensch setzt: Der Ort kommt unter das Kreuz in der Kartenmitte.“ Der Ort ist dann
    **Von Hand gesetzt**, und die Forschung ändert ihn nicht.
- **Sammelaktionen:** **Alle ohne Position suchen (n)** und **Alle Positionen prüfen (n)** (früher **Alle Zuordnungen
  prüfen**, [R4.4](R4-places.md#R4.4)). Die Prüfung lässt Positionen aus, die ein Mensch gewählt hat, und die
  Sammelsuche nimmt auch Orte **Von der Karte nicht gefunden**.
- **Bedienung:** App: Karte → **Orte**; **Sortierung** → **Nach Stand**; Chips **Zu entscheiden** · **Bei Forschung**
  · **Nicht gesucht** · **Erledigt**.
- **Gilt seit:** App 3.37.0 (früher begann das Fenster mit einem einleitenden Satz, und die Zustände hießen **Noch
  nicht auf der Karte**, **Wird gesucht…**, **Nicht bestimmt** und **Prüfen**)
- **Ab App 3.37.0:** die kleine Karte bei einer verdächtigen Position (**Auf der Karte zeigen**) zeigt die Position
  zwischen den übrigen Orten des Stammbaums in einem Ausschnitt um den Ort, nicht den ganzen Stammbaum (früher ein
  Ausschnitt um alle Orte des Stammbaums). Im Ausschnitt sind die Orte des Stammbaums bis 60 km und bei einer Position
  weit von der Familie ([R4.4.1](R4-places.md#R4.4.1)) auch die Orte der Familie, von denen aus die Entfernung
  gemessen wird: der nächste von ihnen und die, die nicht weiter als das Doppelte seiner Entfernung liegen. Gibt es
  nichts davon, ist im Ausschnitt der nächste Ort des Stammbaums bis 300 km, sonst der Ort allein (ein Ausschnitt von
  etwa 40 km). Die Karte zoomt nicht weiter als bis Stufe 13; die übrigen Orte des Stammbaums sind eingezeichnet, wo
  sie in den Ausschnitt fallen.

<!-- zdroj: app:82931802 src/place-find.ts checkMapFit, smallMapView, MINI_MAX_ZOOM 13 · src/place-check.ts farComparedPoints (místa rodiny nálezu „daleko“), PLACE_FAR_KM 60 · src/ui/places-find-ui.ts drawPlaceCheckMap · strings.ts places.find.showOnMap, hideMap · test src/__tests__/place-check-map.test.ts · 387db149 (malá mapa u polohy k prověření od 3.25.0) -->
<!-- zdroj: app:1f5c4013, a53a05b6, f987f2bb, abf369d6, c8d6c28e, 3899773a, 9bf77959 (ověřeno na 9acab771) src/place-identity.ts placeTurn, PLACE_TURNS (decide, none, research, done), PLACE_CHIPS (decide, research, none, done), glyfy stavů · src/places-dialog.ts placeRowActions, canCheck, hasWhyHere, placesStepsOpen, DEFAULT_PLACES_SORT='state' · src/ui/places-manager-ui.ts (bez úvodní věty, kroky, nadpisy skupin jen při state, decide → waitingN, research → runNow) · src/ui/places-identify-ui.ts (run/data-run, searchWho, pick, byTown pick, prázdný výsledek → markPlacesMissed, emptyNext, noneFits, pinHead) · strings.ts places.state, places.dialog.chip, turn, turnSub, steps.*, findAgain, hand, searchWho, empty*, pinHead, research.checkAll, lookAll · v3.36.0 strings places.state -->

<a id="A6.5.11"></a>
### A6.5.11 Von der Karte nicht gefunden

Einen Ort, den die Karte gesucht und nicht gefunden hat, merkt sich der Stammbaum als **Von der Karte nicht
gefunden**. Der Zustand bleibt auch nach erneutem Öffnen des Stammbaums, sodass die Statusleiste der Karte und das
Fenster **Orte** den Stand nach der Suche zeigen.

- **Wann er geschrieben wird:** nach der Suche aus der Leiste der Karte für jeden Ort, den die Karte nicht gefunden
  hat, und nach einem leeren Ergebnis der Suche nach einem Ort im Fenster **Orte**. Mit dem Ort werden das Datum und
  die versuchten Formen des Namens (höchstens 5) geschrieben.
- **Wann er verschwindet:** der Ort bekommt eine Position (von der Karte, durch Wahl, von Hand oder von der
  Forschung), der Ort wird umbenannt oder mit einem anderen zusammengelegt. Beim erneuten Laden des Stammbaums aus der
  Forschung bleibt er, außer bei Orten, die die Forschung inzwischen gesetzt hat.
- **Grenzen:**
  - der Zustand **Von der Karte nicht gefunden** gilt nur bei einem Ort, den die Forschung nicht in ihren Einträgen
    hat; sonst zeigt der Ort den Zustand der Forschung;
  - der Eintrag ist nur im Stammbaum: er geht nicht an die Forschung, hat keinen Schritt **Rückgängig**, wird nicht in
    den Änderungsverlauf geschrieben und im schreibgeschützten Modus nicht geschrieben. Ein Ort mit Position wird
    nicht geschrieben. Der Stammbaum hält höchstens 50 000 solche Orte;
  - **N Orte auf der Karte finden** verschwindet aus der Leiste, sobald die Karte alle Orte ohne Position im Bereich
    gesucht hat ([A6.5.2](#A6.5.2)). Solange unter ihnen ein Ort **Noch nicht gesucht** ist, nimmt die Suche alle
    Orte ohne Position im Bereich, auch die, die die Karte früher nicht gefunden hat.
- **Bedienung:** App: Fenster **Orte**, Chip **Zu entscheiden**; beim Ort **Anders suchen**, **In der Forschung
  suchen**, **Von Hand setzen**.
- **Gilt seit:** App 3.37.0

<!-- zdroj: app:a53a05b6, 9bf77959 (ověřeno na 9acab771) src/types.ts StromData.placesMissed {at, q} · src/data.ts markPlacesMissed (bez Zpět, bez záznamu změn, mimo otisk, readOnly ignoruje, místa s polohou přeskočí), dropPlacesMissed (setPlaceGeos, přejmenování :3198, sjednocení :3229), sanitizePlacesMissed (50 000, 5 tvarů) · src/quality-dismiss.ts carryOverTreeDecisions · src/place-identity.ts (missed && !rec) · src/ui/map-ui.ts startGeocoding (markPlacesMissed), mapMissingPlaces (bez vyloučení missed), renderMapStatus missingTried · src/place-actions.ts mapBarState after · src/ui/places-identify-ui.ts prázdný výsledek -->

<a id="A6.5.12"></a>
### A6.5.12 Ort im Personendetail

In den Ereignissen einer Person (Personendetail, Lebenslauf) zeigt jeder Ort, wie es um seine Position steht, und
bietet den Schritt an, der an der Reihe ist.

- **Ein Ort ohne Position** hat ein kleines Abzeichen seines Zustands (**Noch nicht gesucht**, **Von der Karte nicht
  gefunden**, **In der Warteschlange der Forschung**…), das das Menü des Ortes öffnet.
- **Ein Ort mit Position** hat nur ein gedämpftes Zeichen seiner Herkunft (◆, ✛, ⌖, ⇄; der Name der Herkunft im
  Tooltip). Eine Position ohne angegebene Herkunft hat kein Zeichen. Eine verdächtige Position hat vor dem Zeichen die
  Schaltfläche **! Verdächtig**, die das Menü öffnet. Der Name eines Ortes mit Position öffnet weiter die Karte.
- **Menü des Ortes:** im Kopf das Abzeichen des Zustands und der Herkunft (bei **Von der Forschung nicht bestimmt**
  auch der Grund). Einträge nach Zustand:

| Zustand | Einträge |
|---|---|
| **Noch nicht gesucht**, **Von der Karte nicht gefunden** | **Auf der Karte finden** (Haupteintrag), **In der Forschung suchen**, **✛ Von Hand setzen**, **In Orte öffnen** |
| **In der Warteschlange der Forschung** | **Aus der Warteschlange nehmen**, **In Orte öffnen** |
| **Die Forschung sucht…** | **In Orte öffnen** |
| **Von der Forschung nicht bestimmt** | **In Orte öffnen** (Haupteintrag), **Erneut suchen**, **Auf der Karte finden**, **Von Hand setzen** |
| **Verdächtige Position** | **Auf der Karte zeigen**, **Beibehalten** (Haupteintrag), **Position ändern**, **In der Forschung prüfen**, **In Orte öffnen** |

  Am Ende des Menüs steht das Haus, wenn der Ort eines hat. Aktionen der Forschung gibt es nur bei einem Stammbaum mit
  Forschung auf diesem Computer; anderswo sagt ein Satz unter den Einträgen, wo die Forschung sucht. **In der
  Forschung prüfen** nur bei einer Position, die kein Mensch gewählt hat. **Beibehalten** bestätigt „Lage
  beibehalten. Die Markierung „verdächtig“ (!) kommt nur zurück, wenn sich die Lage ändert.“
- **Grenzen:** auf dem Telefon öffnet sich das Menü als Blatt. In einem schreibgeschützten Stammbaum ist das
  Abzeichen schlicht, und das Menü öffnet sich nicht.
- **Bedienung:** App: Personendetail → **Ereignisse** → Abzeichen des Zustands, **! Verdächtig** oder Zeichen der
  Herkunft beim Ort.
- **Gilt seit:** App 3.37.0

<!-- zdroj: app:d18e3f8d, b8a443ac, da29d24a (ověřeno na 9acab771) src/place-actions.ts (položky menu podle stavu) · src/ui/place-menu-ui.ts (hlavička se stavem a zdrojem, undet důvod, away věta, sheet na telefonu, dialog.kept) · src/ui/person-modal.ts (odznak stavu, značka zdroje s title, dCheck „! Podezřelé“, zamčený strom prostý odznak) · strings.ts places.dialog.dCheck, kept, map.locate -->

<a id="A6.5.13"></a>
### A6.5.13 Der Weg der Vorfahren über die Häuser

Der Weg zu einer Person ([A6.5.4](#A6.5.4)) lässt sich auch über die Häuser der Vorfahren zeigen
([S10](S10-houses.md)): jeder Vorfahr steht in seinem Haus, nicht im Punkt des Ortes.

- **Umschalter:** beim Chip des Weges steht **Orte** · **Häuser** („Weg über“), nur wenn mindestens ein Vorfahr des
  Weges ein Haus hat. Das Umschalten zeichnet den Weg neu, ohne neuen Kartenausschnitt; die Wahl wird auf dem Gerät
  gemerkt. Die Wahl der Person ergänzt die Zahl der Vorfahren auf der Karte um „· N in Häusern“.
- **Welches Haus:** das Haus der Geburt, sonst das Haus des ersten datierten Wohnorts, der Volkszählung oder des
  Todes, sonst das Haus der Heirat. Von Hand verbundene Häuser ([S10.1.2](S10-houses.md#S10.1.2)) sind ein Haus. Ein
  Vorfahr ohne Haus steht am Ort wie beim Weg über die Orte.
- **Auf der Karte:**
  - ein Haus mit Lage ([S10.3.1](S10-houses.md#S10.3.1)) ist ein Etikett mit der Hausnummer in den Farben der
    Stammlinie: ein Haus zweier Stammlinien hat einen Farbverlauf im Rand, ein Haus zweier Generationen zwei Lagen
    hintereinander, das Haus der Zielperson einen Kreis;
  - ein Haus ohne Lage ist eine Nummer in einem gestrichelten Etikett neben dem Punkt seines Ortes;
  - beim Herauszoomen klappt ein Haus nahe seinem Ort in den Punkt des Ortes zusammen (ab zwei Häusern „⌂ N“);
  - Elternteil und Kind aus demselben Haus haben keine Linie zwischen sich.
- **Blasen:** die Blase eines Hauses gibt den Namen des Hauses, „2 Generationen · 1890–1920 · Nachname“, die Beziehung
  jeder Person zum Ziel (**Ziel des Weges**, **Vater**, **Mutter**, **3. Generation**), **Hausseite ›** und die Häuser
  des Ortes. Die Blase eines Ortes nennt bei jeder Person ihr Haus („čp. 30 – Lage des Hauses unbekannt“) mit
  **Hausseite ›** unter den Aktionen der Zeile.
- **Legende:** die Fußzeile zählt die Vorfahren in Häusern („12 Vorfahren in Häusern, 3 nur im Ort.“) und die Häuser
  mit Lage („Die Lage ist bei 5 von 8 Häusern bekannt.“); solange die Lagen der Häuser aus der Forschung geladen
  werden, sagt sie „Lagen der Häuser aus der Forschung werden geladen · 2 von 8.“ (der Weg zeichnet sich mit jeder
  neu). Schlüssel der Punkte: **Haus mit Lage**, **Haus ohne Lage, Punkt des Orts**, **nur Ort**.
- **Ebene Häuser der Familie:** beim Weg über die Häuser lässt sie sich einschalten. Ihre Häuser werden unter dem Weg
  gezeichnet (ein Haus des Weges nur einmal, als Etikett des Weges) und öffnen ihre Blase; mit eingeschalteter Ebene
  lässt sich auch die letzte Art der Orte ausschalten, und der Weg mit den Häusern bleibt. Beim Weg über die Orte und
  in der Migration ohne Weg ist der Schalter der Ebene ausgegraut, mit einer Erklärung. Das Aufheben des Weges lässt
  die Ebene, wie sie eingestellt war.
- **Bedienung:** App: Karte → **◎ Weg zu einer Person…** → Person → **Orte** · **Häuser**.
- **Gilt seit:** App 3.39.0

<!-- zdroj: app:6a624521 src/map-lines.ts ancestorHouse(s) (narození → první datované bydliště, sčítání, úmrtí → sňatek; ručně spojené domy jeden), buildPathModel s houseOf, pathHouseGenerations, pathFoldHouses; src/ui/map-path-ui.ts (štítky, čárkovaný štítek, skládání, bez čáry rodič–dítě v jednom domě, bubliny domu a obce, mapPathUnit na zařízení, bez nového výřezu) · app:8462267c (vrstva Domy rodu při cestě po domech, druhy vypnout, po místech zašedlé, zrušení cesty vrstvu nechá) · app:0d46cf06 (dům u obce vlastní štítek při oddálení s vrstvou) · strings.ts map.pathUnitAria, pathUnitPlaces, pathUnitHouses, pathPickInHouses, housesSummary, housesKnown, housesLoading, keyHouse, keyHouseNoLoc, keyTown, houseGens, houseGenLabel, houseNoLoc, pathRelTarget, pathRelFather, pathRelMother, pathRelGen; houses.mapLayer, mapLayerOffWhy, mapMigOff · CHANGELOG.cs.md 3.39.0 „Cesta předků i mimo V čase a po domech“ · dirigent:spec/145 T19 -->

<a id="A6.6"></a>
## A6.6 Personenauswahl

Die Auswahl ist eine benannte Gruppe von Personen, die ein Fenster hat. Sie gilt in allen Ansichten des Fensters:
Familie, Nachkommen und Fächer heben sie hervor, die Karte kann sie allein zeigen ([A6.5.7](#A6.5.7)), und die
Tabelle kann sie als Umfang haben ([A6.7.19](#A6.7.19)). In die Daten des Stammbaums wird die Auswahl nicht
gespeichert; die Personenlisten ([A11](A11-lists-of-people.md)) bleiben, wie sie sind.

| Auswahl | Wen sie enthält | Name im Etikett und im Menü |
|---|---|---|
| Stammlinie | die tatsächlichen Mitglieder der Stammlinie ([A4](A4-surnames-and-families.md)) | Stammlinie {Stammlinie} |
| Vorfahren einer Person | die Vorfahren der Person wie die Regel **Vorfahren einer Person** ([A11.2](A11-lists-of-people.md#A11.2)): alle Generationen oder 1 bis 10 | Vorfahren: {Person} |
| Nachkommen einer Person | die Nachkommen der Person wie die Regel **Nachkommen einer Person**, alle Generationen oder 1 bis 10 | Nachkommen: {Person} |
| Forschungslinie | die Personen der Forschungslinie wie die Regel **Forschungslinie** | Linie: {Linie} |
| Personenliste | die Personen der Liste | Liste: {Liste} |
| Familie einer Person (ab App 3.36.0) | die Person und die Verwandten in einem Verwandtschaftskreis oder nach eigenen Richtungen ([A6.6.5](#A6.6.5)) | Familie: {Person} · Kreis {n} |

- Ein Fenster hat höchstens eine Auswahl. Die Personen der Auswahl werden nach jeder Änderung des Stammbaums neu
  berechnet (automatische Liste und die Regeln für Vorfahren, Nachkommen und Linie). Platzhalterpersonen und Personen,
  die nicht mehr im Stammbaum sind, gehören nicht zur Auswahl.
- **Hervorhebung** in Familie, Nachkommen und Fächer: die Personen der Auswahl voll, die übrigen gedämpft. Bei einer
  Stammlinie werden Ehefrauen und Ehemänner, die durch Heirat in die Stammlinie kamen, schwächer gezeigt; zur Auswahl
  gehören sie nicht.
- **Etikett der Auswahl** über dem Stammbaum: „{Name} · {n} Personen ▾“ (öffnet das Menü der Auswahl,
  [A6.6.1](#A6.6.1)), **Andere ausblenden** ([A6.6.2](#A6.6.2)), **Nächste Person ›** (fokussiert die nächste Person
  der Auswahl) und × **Auswahl aufheben** (auch Esc). Eine leere Auswahl hat ein Etikett mit der Zahl 0, und **Nächste
  Person ›** lässt sich nicht verwenden. Auf der Zeitleiste und auf der Karte wird das Etikett nicht gezeigt.
- **Eine andere Hervorhebung** (Belege, Prüfung, Live-Änderungen) überdeckt die Auswahl vorübergehend, und das Etikett
  gehört ihr. Nach ihrem Ende kehrt die Auswahl zurück; **Andere ausblenden** gilt während der Überdeckung nicht. Die
  Wahl einer Auswahl beendet eine andere Hervorhebung.
- **Aus der Auswahl ist nichts gezeichnet** (nach der Wahl einer Auswahl, nicht nach dem Wiederherstellen aus dem
  Speicher):
  - Familie und Fächer verschieben die zentrale Person auf die Person der Auswahl mit den wenigsten Schritten zu ihr
    (über Eltern, Kinder und Partner; bei Gleichstand auf die früher geborene). Ist die Auswahl mit ihr nicht
    verbunden, geht die zentrale Person auf den Stammvater der Stammlinie oder auf die Person, deren Vorfahren oder
    Nachkommen es sind; bei Linie und Liste auf die am frühesten geborene Person der Auswahl;
  - Nachkommen verschiebt die zentrale Person immer auf den Stammvater der Stammlinie, die Person der Vorfahren oder
    Nachkommen, sonst auf die am frühesten geborene;
  - die Meldung „Fokus: {Person}, Auswahl {Name}“ hat die Schaltfläche **Zurück** mit einem Zurück-Pfeil.
  - Auf der Zeitleiste, auf der Karte und in der Tabelle wird die zentrale Person nicht verschoben.
- **Bedienung:** App: **Auswahl ▾** in der Leiste von Familie, Nachkommen und Fächer; im Menü der Person **Auswählen
  ›**; Etikett der Auswahl; auf dem Telefon **Mehr → Auswahl** ([A6.6.1](#A6.6.1)).
- **Gilt seit:** App 3.21.0 (nur Stammlinie: **Stammlinien** in der Leiste, im Menü der Person **Nur Stammlinie …**);
  3.31.0: Personenauswahl (Stammlinie, Vorfahren, Nachkommen, Forschungslinie, Liste), Menü **Auswahl ▾**, **Andere
  ausblenden**; 3.36.0: Familie einer Person ([A6.6.5](#A6.6.5))

<!-- zdroj: app:src/view-selection.ts (SelectionRef rod / ancestors / descendants / line / list; selectionPersonIds: realRodMembers, rulePersonIds, listPersonIds; cache na lineage index = změnu dat; selectionLabel předpony) · src/ui/view-selection-ui.ts (jeden výběr okna, selectionGroup: rod faint realRodSpouses, zakrytí jinou skupinou a návrat selectionUncovered, setSelection ukončí jinou skupinu, ne přesun při 'restore') · src/ui/evidence-ui.ts (kind 'selection': štítek ▾ otevře nabídku, Skrýt ostatní, Další osoba, × a Esc = clearSelection; prázdný výběr 0 a Další nedostupné) · src/ui/rod-view.ts moveFocusToSelection (ne timeline, map, table) · src/rod-focus.ts selectionFocusTarget (nejméně kroků, shoda dříve narozený; root = zakladatel / osoba předků a potomků; jinak nejdříve narozený; Potomci vždy root) · strings.ts selection.pill, hideOthers, clear, moved, prefix · app:51ad8fd6, cb97070c, 61873988, 39e84ca0, e5da4a61 · ZADANI_DEV_vyber-osob §0, §1, §8, §9, §12 · spec 098 Rozhodnutí 1–5 (Milan 21. 11. „jak doporucujes“) · dřív: src/ui/rod-view.ts, spec 039, CHANGELOG.cs.md 3.21.0 -->

<a id="A6.6.1"></a>
### A6.6.1 Das Menü Auswahl ▾

Ein Menü wählt die Auswahl des Fensters überall: in der Leiste des Stammbaums, im Etikett der Auswahl, im Teil
**Auswahl** des Umschalters des Kartenbereichs und auf dem Telefon im Blatt **Mehr**.

- **Inhalt** von oben nach unten:
  1. Feld **Stammlinie, Person, Liste suchen…**;
  2. bei einer Auswahl von Vorfahren oder Nachkommen der Block **Auswahl des Fensters**: Name und Zahl, „Person:
     {Person}“ mit **Ändern…** und **Generationen** (− und +: alle oder 1 bis 10);
  3. **Keine Auswahl** (ganzer Stammbaum, Zahl der Personen des Stammbaums);
  4. Abschnitt **Stammlinien** wie die frühere Liste **Stammlinien** ([A4.4](A4-surnames-and-families.md#A4.4)):
     Stammlinien mit dem Balken des Zeitraums und der Zahl und **Weitere Familien**; nur wenn der Stammbaum eine
     Stammlinie hat, die nicht klein ist;
  5. Abschnitt **Vorfahren und Nachkommen**: „Vorfahren: {zentrale Person}“ und „Nachkommen: {zentrale Person}“ mit
     Zahlen, im Kopf **Andere Person…**;
  6. Abschnitt **Forschungslinien**, nur in einem Stammbaum mit Linien;
  7. Abschnitt **Listen**: Listen nach Namen mit dem Symbol der Art, der Art (bei einer automatischen mit der
     Regel, bei einer Arbeitsliste „a von b offen“) und der Zahl; ohne Listen „Der Stammbaum hat noch keine Listen.“;
  8. **Auswahl als Liste speichern…** (eine Auswahl, die keine Liste ist; nicht in einem schreibgeschützten
     Stammbaum) öffnet eine neue Liste mit der Regel der Auswahl ([A11.6](A11-lists-of-people.md#A11.6));
     **Listen…** öffnet die Verwaltung der Listen.
- **Suche** geht durch Stammlinien (auch Namensformen), Linien, Listen und Personen, ohne Rücksicht auf diakritische
  Zeichen. Gefundene Personen (höchstens 5, mit Jahren und Ort) stehen im Abschnitt **Personen** mit den Zeilen
  „Vorfahren: …“ und „Nachkommen: …“.
- **Menü der Person:** **Auswählen ›** bietet die Stammlinien der Person an (die Herkunftslinie zuerst, dann
  Stammlinien, in die sie eingeheiratet hat, mit mindestens zwei tatsächlichen Mitgliedern), **Vorfahren** und
  **Nachkommen** mit Zahlen (ohne sie, wenn die Person keine Vorfahren oder Nachkommen hat). Gehört die Person zur
  Auswahl des Fensters, steht darunter **Auswahl aufheben**.
- **Telefon:** die Leiste des Stammbaums hat die Schaltfläche nicht; in Familie, Nachkommen und Fächer steht im Blatt
  **Mehr** die Zeile **Auswahl** mit dem Namen der Auswahl (ohne Auswahl **Keine Auswahl**), auf der Zeitleiste, der
  Karte und in der Tabelle nicht. Das Menü ist ein Blatt mit dem Suchfeld oben. Ein Telefon im Querformat hat die
  Zeile **Auswahl** am Ende der Zeile **Ansicht**. Das Tablet hat **Auswahl ▾** rechts in der oberen Leiste.
- **Bedienung:** App: **Auswahl ▾** in der Leiste von Familie, Nachkommen und Fächer; Name ▾ im Etikett der Auswahl;
  Menü der Person **Auswählen ›**; Telefon **Mehr → Auswahl**.
- **Gilt seit:** App 3.31.0
- **Ab App 3.36.0:** der Abschnitt mit der zentralen Person heißt **Person** und beginnt mit der Zeile „Familie von
  {Person}“; auch gefundene Personen haben diese Zeile vor „Vorfahren: …“. Bei einer Auswahl der Familie gibt es den
  Block **Auswahl des Fensters** mit dem Kreis und **Bearbeiten…**, das Menü der Person hat **Auswählen › Familie**
  ([A6.6.5](#A6.6.5)).

<!-- zdroj: app:src/ui/selection-picker-ui.ts (lišta Rodiny, Potomků, Vějíře, ne timeline/map/table; tablet vpravo; každý strom s osobami; MAX_GENERATIONS 10 pak všechny; FOUND_LIMIT 5; rody jen když rodPickerOffered – ne jen malé rody; pole hledání vždy (rod-picker.ts:382); canSave ref ≠ list && !listsReadOnly; saveListOptions; Seznamy osob…) · src/rod-picker.ts selectionPickerHtml (pořadí oddílů, patička) · src/ui/rod-picker-ui.ts wireRodPicker (hledání přes oddíly, bez diakritiky) · src/ui/context-menu.ts (Vybrat ›: rodný rod první, rody sňatkem s ≥ 2 skutečnými členy, Předky / Potomky s počty, Zrušit výběr když osoba patří do výběru) · src/ui/bottom-sheet.ts (řádek Výběr v Rodině, Potomcích, Vějíři; na šířku valueInPair na konci řádku Pohled) · strings.ts selection.* · app:61873988, 07fd4946, a273ef05, 1eb97c1f, 8cfb01da · ZADANI_DEV_vyber-osob §2, §10 -->

<a id="A6.6.2"></a>
### A6.6.2 Andere ausblenden

**Andere ausblenden** im Etikett der Auswahl lässt in Familie und Nachkommen nur die Personen der Auswahl: die übrigen
Karten verschwinden, und der Stammbaum wird nur aus ihnen neu angeordnet, in den Grenzen der zentralen Person und der
Tiefe **Vorfahren** und **Nachkommen** ([A6.1](#A6.1)). Die Auswahl **Vorfahren: {Person}** zeigt so die reine Ahnentafel
der Person.

- Die zentrale Person wird immer gezeichnet ([A6.6.3](#A6.6.3)). Die Ansicht zeichnet nie mehr Karten als ohne Filter.
- Bei einer Stammlinie bleiben Ehefrauen und Ehemänner, die durch Heirat in die Stammlinie kamen, bei ihrem Mitglied.
- Linien gibt es nur zwischen Personen, die beide gezeichnet sind. Eine Familie, von der nur ein Elternteil gezeichnet
  ist, hängt unter ihm. Personen der Auswahl ohne Verbindung zu den übrigen stehen in der Reihe ihrer Generation als
  eigene Gruppen, in der Reihenfolge, die sie in der vollen Ansicht hätten.
- Die Reiter verborgener Verwandter an den Karten und **Kinder und Geschwister** ([A6.1.3](#A6.1.3)) zählen nur
  Personen der Auswahl.
- Die Karte, die der Mitte des Bildschirms am nächsten ist, bleibt nach dem Neuanordnen an ihrem Platz (sonst die
  zentrale Person); der Zoom ändert sich nicht.
- Die Option wird mit der Auswahl gespeichert ([A6.6.4](#A6.6.4)) und mit dem Aufheben der Auswahl ausgeschaltet.
- Der **Fächer** bietet die Option nur bei der Auswahl **Vorfahren: {Person}**. Die Sektoren der übrigen Personen
  bleiben an ihrem Platz als leere gestrichelte Umrisse (ohne Namen, Jahre, Füllung und **+**) und lassen sich weder
  öffnen noch mit der Tastatur erreichen; die Sektoren der Auswahl und die Mitte bleiben, wo sie waren.
- **Grenzen:** bei jeder anderen Auswahl hat der Fächer die Option nicht (die Auswahl wird nur hervorgehoben);
  **Andere ausblenden**, in Familie eingeschaltet, ändert dort nichts und bleibt eingeschaltet. Ausgaben (Bild,
  Druck, Export) zeichnen die ganze Ansicht; ab App 3.33.0 außer dem Poster des Fächers ([A6.4.3](#A6.4.3)).
- **Bedienung:** App: Etikett der Auswahl → **Andere ausblenden** (Kontrollkästchen); auf dem Telefon steht das
  Etikett in einer Zeile, und **Andere ausblenden** ist nur ein Kontrollkästchen ohne Text.
- **Gilt seit:** App 3.31.0

<!-- zdroj: app:src/layout/pipeline/person-filter.ts (filtr při sběru osob: jen osoby celého pohledu a jejich generace a pořadí, ústřední vždy; restrictSelection: čáry jen mezi nakreslenými, rodina s jedním rodičem pod ním; nespojené osoby ve vlastních skupinách vedle sebe v pořadí celého pohledu) · src/layout/pipeline/index.ts drawnOrder · src/renderer.ts setPersonFilter (Rodina a Potomci; záložky a bulk-family jen osoby výběru tabInView; karta nejblíž středu zůstane, jinak ústřední; přiblížení beze změny; výstupy kreslí celý pohled) · src/ui/evidence-ui.ts (rod: faint partneři do filtru; ve vějíři jen předci: setPersonFilter fan = ref.kind ancestors, syncEvidencePillHide evidence-pill--no-hide) · src/fan-chart.ts buildFanSvg keepOnly (offSector: prázdný čárkovaný obrys, bez +, pointer-events none, aria-hidden; střed vždy) · src/ui/fan-view.ts svgExtras keepOnly (jen obrazovka; výstup fan-chart.ts:1249 bez keepOnly), klávesnice přeskočí · app:493f330c · src/ui/view-selection-ui.ts setHideOthers (pamatuje s výběrem, bez výběru vypnuto) · strings.ts selection.hideOthers, hideOthersTitle · app:39e84ca0, e5da4a61 · ZADANI_DEV_vyber-osob §8 · dirigent:prace/1121-app-098-vyber-p1 (telefon: štítek v jednom řádku, Skrýt ostatní čtvereček 44 px), test/vysledek-1121-app-098-vyber-p1.md · 3.33.0: app:d27235e5 src/ui/export-image-ui.ts buildCurrentPoster getFanKeepOnly (plakát vějíře) -->

<a id="A6.6.3"></a>
### A6.6.3 Die zentrale Person außerhalb der Auswahl

Eine zentrale Person, die nicht zur Auswahl gehört, bleibt in Familie und Nachkommen voll sichtbar, auch mit **Andere
ausblenden**. Am oberen Rand der Karte hat sie das Etikett „außerhalb der Auswahl“; ein Bildschirmleser liest „{Name} –
außerhalb der Auswahl“.

- Im Fächer ist die Mitte nicht gedämpft; ein Etikett hat sie nicht.
- Das Folgen des Agenten der Forschung ([S4.1.7](S4-research-from-the-app.md#S4.1.7)) ändert nur die zentrale Person,
  die Auswahl bleibt und hält die Sprünge zum Agenten nicht auf. Ein Sprung auf eine Person außerhalb der Auswahl
  erscheint mit dem Etikett „außerhalb der Auswahl“.
- **Bedienung:** Klick auf die Karte einer Person außerhalb der Auswahl.
- **Gilt seit:** App 3.31.0

<!-- zdroj: app:src/renderer.ts setEvidenceHighlight (ústřední osoba nikdy dim; mimo výběr card-tag „mimo výběr“, aria; ve vějíři jen střed bez dim) · src/layout/pipeline/person-filter.ts (ústřední vždy) · src/ui/live-follow-ui.ts (skok agenta mění zaměření, výběr nechá a skoky nezdržuje) · strings.ts selection.outside, outsideAria · app:39e84ca0, e5da4a61 · ZADANI_DEV_vyber-osob §7 (sledování), §9 -->

<a id="A6.6.4"></a>
### A6.6.4 Die Auswahl in Fenstern und im Speicher

Die Auswahl gehört dem Fenster und gilt darin über alle Ansichten. Für den Stammbaum wird die Auswahl des
Hauptfensters gespeichert.

| Was | Hauptfenster | Weiteres Fenster ([A6.8](#A6.8)) |
|---|---|---|
| Auswahl und **Andere ausblenden** | wird für jeden Stammbaum auf dem Gerät gespeichert; nach dem Öffnen des Stammbaums kehrt sie zurück, und die zentrale Person bewegt sich nicht | übernimmt beim Öffnen die Auswahl des Fensters, aus dem es entstand; danach hat es eine eigene und hält sie bis zum Schließen (auch nach F5) |
| Kartenbereich ([A6.5](#A6.5)) | wird für jeden Stammbaum gespeichert | übernimmt ihn beim Öffnen, danach einen eigenen |

- Eine Änderung der Auswahl in einem Fenster ändert die anderen Fenster nicht. Ausnahme ist **Auf der Karte** aus der
  Tabelle eines weiteren Fensters: das führt das Hauptfenster aus ([A6.7.19](#A6.7.19)).
- **Weggefallene Auswahl** (gelöschte Liste, weggefallene Stammlinie, entfernte Forschungslinie, gelöschte Person der
  Vorfahren oder Nachkommen): die Auswahl wird aufgehoben, **Andere ausblenden** ausgeschaltet, und der Kartenbereich
  **Auswahl** kehrt auf **Diese Ansicht** zurück. War die Auswahl zu sehen (Hervorhebung in Familie, Nachkommen oder
  Fächer, Karte mit dem Bereich **Auswahl**), sagt die Meldung warum: „Auswahl aufgehoben: Die Liste „{Liste}“ wurde
  gelöscht.“, „Auswahl aufgehoben: Die Stammlinie {Stammlinie} existiert nicht mehr.“, „Auswahl aufgehoben: Die
  Forschungslinie wurde entfernt.“, „Auswahl aufgehoben: {Person} wurde gelöscht.“
- Ein gesperrter Stammbaum oder einer, der noch lädt, verwirft die gespeicherte Auswahl nicht; sie wird nach dem
  Entsperren oder Laden angewandt.
- Die frühere Wahl einer Stammlinie (bis App 3.30.0) wird als Auswahl der Stammlinie übernommen.
- **Gilt seit:** App 3.31.0
- **Ab App 3.36.0:** die Auswahl der Familie einer Person fällt weg, wenn diese Person gelöscht wird („Auswahl
  aufgehoben: {Person} wurde gelöscht.“); die Zeitleiste kehrt dann auf den Bereich von vor **Auf der Achse zeigen**
  zurück ([A6.3.6](#A6.3.6)).

<!-- zdroj: app:src/settings.ts selectionByTree (migrace rodByTree → { ref rod, hideOthers false }), mapScopeByTree · src/ui/view-selection-ui.ts (hlavní okno zapisuje, další okno jen stav okna; adoptWindowSelection; obnova bez přesunu; selectionDataChanged: zaniklý výběr zrušen, hideOthers vypnuto, toast jen když byl vidět; zapomenout jen u skutečně načtených dat; pending u zamčeného stromu) · src/windows/view-window-state.ts (selection, mapScope v přenášeném stavu; F5) · src/windows/window-show-on-map.ts · src/ui/map-scope-ui.ts (zrušený / zaniklý → 'view') · strings.ts selection.goneList, goneRod, goneLine, gonePerson · app:9f1fe7c4, 27e6a511, 287d10d5, f5e531e9 · ZADANI_DEV_vyber-osob §7, §12 -->

<a id="A6.6.5"></a>
### A6.6.5 Die Familie einer Person als Auswahl

Die Auswahl **Familie: {Person}** enthält die Person und ihre Verwandten in einem Verwandtschaftskreis
([A6.3.5](#A6.3.5)) oder nach eigenen Richtungen wie die Regel **Familie einer Person**
([A11.2.6](A11-lists-of-people.md#A11.2.6)). Der Name der Auswahl trägt den Kreis: „Familie: {Person} · Kreis 2“, bei
eigenen Richtungen „· eigene“; auf dem Telefon kurz „Familie: J. Horák · 2“.

- **Woher:**
  - **Auswahl ▾** und der Teil **Auswahl** des Umschalters des Bereichs: die Zeile „Familie von {Person}“ („… ·
    Kreis 1“) im Abschnitt **Person** über „Vorfahren: …“ und „Nachkommen: …“, für die zentrale Person und für
    gefundene Personen ([A6.6.1](#A6.6.1));
  - das Menü der Person **Auswählen › Familie** mit der Zahl der Personen, Kreis 1;
  - **⋯** der Personenseite, oben **Familie** mit der Notiz „wählt die Familie in der Ansicht, aus der die Seite kam“
    und der Zahl: die Seite schließt sich, und die Familie (Kreis 1) wird in der Ansicht darunter gewählt; über der
    Tabelle mit dem Umfang **Auswahl**;
  - das Personendetail auf der Zeitleiste: **Auf der Achse zeigen** und **Familie auf der Achse**
    ([A6.3.6](#A6.3.6)).
- **Auf der Zeitleiste** wirkt die Wahl der Familie von überall wie **Auf der Achse zeigen**: Bereich der Achse
  **Auswahl**, und × in der Leiste stellt die Auswahl und den Bereich von vorher wieder her. Anderswo wird die Familie
  zur Auswahl des Fensters, und der Bereich der Ansicht ändert sich nicht.
- **Block Auswahl des Fensters** in **Auswahl ▾**, wenn die Auswahl eine Familie ist: **Familie einer Person** und die
  Zahl der Personen, „Person: {Person}“ mit **Ändern…** (eine andere Person mit demselben Kreis oder denselben
  Richtungen), Kreis − / + wie im Abschnitt **Familie** ([A6.3.5](#A6.3.5)) und **Bearbeiten…**.
- **Familie anpassen** (der Dialog aus **Bearbeiten…**): die Bedingung **Familie einer Person** mit der Person, den
  Kreisen, der Schnellauswahl und den Richtungen ([A11.2.6](A11-lists-of-people.md#A11.2.6)), unten die Zahl der
  Personen, **Abbrechen** und **Übernehmen**. **Übernehmen** wählt das Ergebnis: den Kreis, wenn die Richtungen genau
  einem Kreis entsprechen, sonst eigene Richtungen.
- **Auswahl als Liste speichern…** speichert die Familie als Liste mit der Regel **Familie einer Person**
  ([A11.6](A11-lists-of-people.md#A11.6)).
- **Telefon:** das Blatt **Bereich** (Karte, Zeitleiste, Tabelle) hat in der Zeile **Auswahl** den Namen der Familie
  und darunter „Kreis {n} · {was der Kreis hinzufügt}“ oder „eigene · {Regel}“, unter den Bereichen einen Block mit dem
  Kreis, **Ändern…**, **Bearbeiten…** und **Auswahl aufheben**. Unter den schnellen Auswahlen **Auswahl ändern** steht
  „Familie von {zentrale Person}“ vor den Vorfahren.
- **Wegfall:** eine gelöschte Person der Familie hebt die Auswahl auf wie bei Vorfahren und Nachkommen
  ([A6.6.4](#A6.6.4)).
- **Grenzen:** **Auswählen › Familie** und **Familie** im ⋯ der Seite nur bei einer Person, die in Kreis 1 mindestens
  einen Verwandten hat. In einem schreibgeschützten Stammbaum gibt es **Bearbeiten…** nicht.
- **Bedienung:** App: **Auswahl ▾** → **Familie von …**; Menü der Person **Auswählen › Familie**; ⋯ der Personenseite
  → **Familie**; Telefon Blatt **Bereich**.
- **Personeneditor:** **Familie** mit der Zahl der Personen bietet auch ⋯ in der Zeile der Stammlinie im
  Personeneditor, nach **Personenseite**; es wählt die Familie in der Ansicht unter dem Editor. Nur bei einer
  Person, die im Kreis 1 mindestens einen Verwandten hat.
- **Gilt seit:** App 3.36.0

<!-- zdroj 3.36.0: app:987412b7 src/ui/person-modal.ts personModalFamilyItem (kind family, kruh 1, počet, jen s někým kromě osoby; po item person) · strings.ts personPage.familySel · dirigent:spec/166 C30 -->
<!-- zdroj: app:e3372b02, 1631a97d src/view-selection.ts (kind family: familySpecOf, ringSet přes familySet, selectionLabelText „· kruh N“ / „vlastní“, selectionLabelShort iniciála + příjmení · číslo), src/view-selection-ref.ts (fam:<id>[:2-4|all|:x:<osy>]) · src/ui/selection-picker-ui.ts personRows (Rodina osoby před Předci/Potomci, kruh 1, i nalezené osoby), familyBlock (cond.family, počet, osoba, kruh, Upravit… ne isReadOnly), selectionQuickRows (2 rody, rodina a předci, seznamy, další rody; nejvýš 5), saveListOptions family · src/ui/family-axes-dialog.ts selectPersonFamily (Časová osa → showFamilyOnAxis; jinak setSelection; ze stránky osoby nad Tabulkou rozsah sel), editSelectionFamily, showFamilyAxesDialog (dlgTitle, dlgApply, počet), familyAxesValue (kruh, jinak osy) · src/ui/context-menu.ts selectionMenuRows (menuFam s počtem, jen s někým kromě osoby) · src/ui/person-page-ui.ts personPageFamilyItem (familySel, familySelNote, počet) · src/ui/scope-seg-ui.ts showScopeSheet (familyScopeName, familyScopeBlockHtml) · src/ui/view-selection-ui.ts goneText person · strings.ts selection.famRow, menuFam, edit, changePerson, prefix.family, personPage.familySel, familySelNote, lists.rules.family.dlgTitle, dlgApply, scope.* · app:640827fa · CHANGELOG.cs.md 3.36.0 „Rodina osoby jako výběr“ · dirigent:spec/164 K2.1, K2.2, §5, §6, §8, §9, §10 -->

<a id="A6.7"></a>
## A6.7 Tabelle

Die Tabelle zeigt den ganzen Stammbaum in Zeilen: jede Person, jede Verbindung, jedes Ereignis oder jede Quelle, mit
den Angaben in Spalten. Sie dient dazu, Lücken, Widersprüche und Befunde der Prüfung quer durch den Stammbaum zu
finden. Sie hängt nicht von der Tiefe **Vorfahren** und **Nachkommen** ab. Die Ansicht Tabelle beruht auf einer
Tabelle von Ondřej Chrpa.

- **Zeilen:** Umschalter **Zeilen**: **Personen** · **Verbindungen** · **Ereignisse** · **Quellen** · **Häuser**. Jede
  Zeilenart hat eigene Spalten, Filter und Sortierung.
  - **Personen:** eine Zeile je Person des Stammbaums; Platzhalterpersonen (leerer Platz für einen unbekannten
    Elternteil) werden ausgelassen.
  - **Verbindungen:** eine Zeile je Verbindung, die mindestens einen echten Partner hat. **Partner 1** ist der aus
    dem Paar, der mit der Hauptperson blutsverwandt ist; sonst der erste Partner der Verbindung.
  - **Ereignisse:** eine Zeile je Ereignis des Stammbaums ([A6.7.10](#A6.7.10)).
  - **Quellen:** eine Zeile je Quelle des Stammbaums ([A6.7.11](#A6.7.11)).
  - **Häuser** (App neuer als 3.41.0): eine Zeile je Haus des Stammbaums ([S10](S10-houses.md)), nur zum Lesen. Spalten
    **Gemeinde**, **Hausnummer** (auch ältere), **Hausname**, **Bewohner**, **Zeitraum** und **Lage** (genau, nur nach
    der Gemeinde oder keine); unter **Spalten** lassen sich **Aussehen**, **Familien** und bei einem Stammbaum mit
    Forschung **Forschungsstand** hinzufügen. Ein Klick auf die Nummer öffnet die Seite des Hauses. Suche, Filter,
    Gruppierung nach Gemeinde, gespeicherte Ansichten und der Export CSV und XLSX arbeiten wie sonst, **Umfang**
    betrifft Häuser nicht. Ein Export mit Schutz lebender Personen lässt Personen und Ereignisse etwa der letzten 100
    Jahre weg, ebenso ein Haus, das nur neuere Einträge hat. Ausgewählte Häuser kommen mit **Zur Liste…** in eine
    Liste ([A11.13](A11-lists-of-people.md#A11.13)).
- Die **Hauptperson** ist die zentrale Person des Stammbaums ([A6.1](#A6.1)). Nach ihr werden die Spalte **Beziehung
  zur Hauptperson** und der Chip **Blutsverwandte** berechnet: die Vorfahren der Hauptperson (auch sie selbst) und
  alle ihre Nachkommen. Partner, die durch Heirat in die Familie kamen, gehören nicht dazu.
- **Generation** 1 ist die älteste Generation des Stammbaums; ein Partner hat die Generation seines Partners.
- **Lebend** (Spalte, Wert „lebend“) wird wie beim Schutz lebender Personen berechnet
  ([S11.1](S11-protecting-living-people.md#S11.1)).
- Über der Tabelle stehen die Anzahl („42 von 120 Personen“) und die Sortierung („Sortierung: …“). Das Feld **Person
  suchen...** in der Leiste wählt in der Tabelle die Zeile der Person aus und rollt zu ihr; die zentrale Person ändert
  sich nicht. Ab App 3.36.0 ist es das Feld **Im Stammbaum suchen…** ([A9.10](A9-using-the-app.md#A9.10)); eine
  gefundene Person wird in der Tabelle genauso ausgewählt.
- **Die zentrale Person zwischen den Ansichten:** nach dem Wechsel in die Tabelle ist die Zeile der zentralen Person
  die aktive Zeile, und die Tabelle rollt zu ihr (eine ausgewählte Zeile, die sie betrifft, bleibt; lassen Filter oder
  Suche die Person aus, gibt es keine aktive Zeile). Nach dem Wechsel aus der Tabelle ist die zentrale Person die
  Person der aktiven Zeile: bei einer Verbindung der Partner, der schon zentrale Person ist, sonst **Partner 1**; bei
  einem Ereignis die zentrale Person, wenn sie unter seinen Personen ist, sonst die erste Person; eine Zeile einer
  Quelle ändert die zentrale Person nicht.
- **Grenzen:**
  - die Hervorhebung einer Stammlinie ([A6.6](#A6.6)) wird in der Tabelle nicht verwendet; einen Stamm wählt der
    Chip **Stamm** ([A6.7.6](#A6.7.6)), ab App 3.31.0 auch die Auswahl des Fensters als Umfang
    ([A6.7.19](#A6.7.19));
  - Spalten, Chips und Ansichten der Forschung gibt es nur in einem Stammbaum aus der Forschung
    ([A6.7.14](#A6.7.14));
  - einen schreibgeschützten Stammbaum (verfolgter Stammbaum, von einer neueren Version der App gespeicherter
    Stammbaum, gesperrter Stammbaum, ab App 3.33.0 auch ein Stammbaum im Ansichtsmodus) zeigt die Tabelle nur an:
    „Nur lesen: Bearbeiten und „Kein Fehler“ gibt es hier nicht.“ Ansehen, Filter, Sortierung und CSV- und
    XLSX-Export funktionieren; eine Ansicht lässt sich weder speichern noch umbenennen noch löschen;
  - die Schaltflächen mit dem Zurück- und dem Vorwärts-Pfeil unten links (die vorige und die nächste zentrale Person) und Alt+← / Alt+→ gibt es in der
    Tabelle nicht: die Tabelle zeigt die zentrale Person nicht und ändert sie bei der Arbeit nicht;
  - **ab App 3.30.0** führen Alt+← / Alt+→ in der Tabelle zurück und vor durch die Sprünge über Namen von Personen
    ([A6.7.16](#A6.7.16)); die zentrale Person ändern sie auch so nicht.
- **Ab App 3.30.0:** **Umfang ▾** schränkt die Tabelle auf eine Personenliste ein ([A6.7.19](#A6.7.19)), und **⋯**
  der Tabelle (bei jeder Breite; auf dem Computer verborgen, solange die Tabelle keine Zeilen hat) bietet
  **Gruppieren nach ›** ([A6.7.20](#A6.7.20)) und **Als Personenliste speichern…**
  ([A11.6](A11-lists-of-people.md#A11.6)).
- **Ab App 3.33.0:** im Ansichtsmodus ist die Tabelle zudem ohne Spalten der Prüfungen, der Verlässlichkeit und der
  Forschung, ohne Spalten der Vollständigkeit, Zeichen in Zellen, Abdeckungszeile ([A6.7.4](#A6.7.4)) und Speichern
  einer Regel; das Bearbeiten einer Zeile öffnet das Lesedetail der Person ([A9.9.1](A9-using-the-app.md#A9.9.1)).
- **Bedienung:** in der Leiste der Ansichten **Tabelle** (nach **Karte**); auf Telefon, Tablet und im Fenster bis
  1024 px **Tabelle** in der unteren Leiste ([A9.5](A9-using-the-app.md#A9.5); bis App 3.27.0 **Mehr → Ansicht → Tabelle**). Die Ansicht wird wie die anderen gespeichert ([A6.1.1](#A6.1.1)).
- **Gilt seit:** App 3.27.0

<!-- zdroj: app:78bdac63 src/ui/table-view/table-columns.ts HOUSE_COLUMNS, table-houses.ts, strings.ts table.rows.houses · spec 198 -->
<!-- zdroj: 3.36.0: app:cc8fc500 src/ui/search.ts:100 revealTablePerson (pole placeholderTree) -->
<!-- zdroj: app:src/ui/table-view/table-model.ts ROW_TYPES, buildTableModel (isPlaceholder ven, svazek aspoň s jedním skutečným partnerem), bloodOf (předci hlavní osoby a všichni jejich potomci), makeContext (homeId, isLivingPerson) · table-columns.ts unionPartners (pokrevní partner jako Partner 1), gen (assignGenerations + 1), kin (findRelationship, kinSelf) · src/ui/table-view/table-ui.ts tableReadOnly (isReadOnly: viewMode, isLocked, isNewerData) · src/data.ts:655 isReadOnly · src/ui/bottom-sheet.ts:443 (do 3.27.0 Více → Pohled: Vějíř, Mapa, Tabulka; od 3.28.0 app:4b1373a7 index.html bb-view-table, commit bb5e4d12) · table-bar.ts countText, sortText · perf-budget test 5 000 osob · strings.ts viewModeSwitch.table, table.rows, rowType, rowTypeNote, countOf, sortedBy, readOnly, readOnlyShort · commity c34c47ff, 1b72e6d8 · spec 073 U2 · Události a Prameny (spec 073 U3 P2, K5.1–K5.4): commity 8de751c2, 63ed9def, 1a3a49f1, 3cf69ffa, strings.ts table.rows.events, rows.sources, perf-budget 5 000 osob (Události) a 2 000 pramenů · poděkování: Milan 10. 11. (dirigent:prace/1110-doc-tabulka, bod 4) · CHANGELOG.cs.md 3.27.0 · dirigent:prace/1110-app-tabulka-p1 · Žijící: strings.ts table.col.living, table.living (commit 7e648e24) · ústřední osoba mezi pohledy: commit 75de3a9b (T54 F1) · ↩ ↪ a Alt+šipky v Tabulce skryté: commity 79764eba, b1cbe546 (T54 G14) · režim prohlížení: app:ae207f3a, e8557654 src/ui/table-view/table-columns.ts checkColumn, columnKept, table-ui.ts setChecksOffer(!isBrowse), coverage, conflictAt, issueAt, tableRuleList, tableRowAction edit → detail -->

<a id="A6.7.1"></a>
### A6.7.1 Verbindungen in der Personentabelle

Eine Person mit zwei und mehr Verbindungen hat in der Personentabelle eine eigene Zeile und darunter eine Unterzeile
für jede Verbindung („Verbindung 2 von 3“). Die Zeile der Person hat in der Spalte **Partner** die Anzahl
(„3 Verbindungen“) und die übrigen Spalten der Verbindung leer.

- Die Verbindungen folgen in der Reihenfolge der Hochzeiten wie im Stammbaum ([A6.4](#A6.4)): **Verbindung 1** ist
  die, die auf der Karte die Marke „1. ∞“ hat. Eine Verbindung ohne Datum der Hochzeit wird nach dem spätesten
  möglichen Datum der Hochzeit geordnet (dem früheren aus der Scheidung und der Geburt des ersten Kindes); eine
  Verbindung ohne diese Daten kommt nach den anderen. Bei Gleichstand entscheidet die Reihenfolge der Verbindungen der
  Person in den Daten. Eine leere Platzhalterfamilie („?“) kommt ans Ende in der Reihenfolge der Erfassung.
  - **Ab App 3.33.0:** bei einer Person mit Reihenfolge der Ehen von Hand folgen die Verbindungen dieser Reihenfolge ([A6.1.7](#A6.1.7)).
- **Zugeklappt:** die Zeile der Person zeigt die erste Verbindung und die Zahl der übrigen. Standard ist
  aufgeklappt; die vorgegebene Ansicht **Lücken** hat die Verbindungen zugeklappt.
- **Ein Filter in einer Spalte der Verbindung** wird bei jeder Verbindung einzeln beurteilt. Die Person bleibt, wenn
  mindestens eine Verbindung passt; die übrigen verschwinden unter der Zeile „2 Verbindungen außerhalb des Filters · zeigen“.
  Gezeigte sind bis zur nächsten Änderung des Filters abgeschwächt.
- **Die Sortierung nach einer Spalte der Verbindung** nimmt die erste Verbindung, die dem Filter entspricht.
- Eine Person mit einer Verbindung hat deren Angaben direkt in ihrer Zeile.
- Eine Unterzeile einer Verbindung trägt nur die Befunde ihrer Verbindung. Die Befunde der Person (etwa das Alter der
  Mutter bei der Geburt) und die Streifen eingeklappter Gruppen bleiben in der Zeile der Person.
- **Bedienung:** **Verbindungen aufklappen** / **Verbindungen zuklappen** (auf dem Telefon im Menü **⋯**); die
  Tasten → und ← in der Spalte **Vollständiger Name**, * für alle Personen; das Zeilenmenü. Der Zustand wird mit der Ansicht
  gespeichert ([A6.7.7](#A6.7.7)).

<!-- zdroj: app:src/ui/table-view/table-subrows.ts defaultUnionCollapse (collapsed: false), isExpanded, setAllExpanded, passingUnions, personPassesUnions, sortUnionOf, buildLines · table-model.ts unionsInMarriageOrder (marriagesInOrder z src/marriage-order.ts: Svazek 1 = „1. ∞“; bez data sňatku podle rozvodu nebo prvního dítěte; shoda podle seznamu partnerships osoby; zástupné rodiny „?“ za nimi v pořadí dat; commit 2e0346f9, T13) · table-views.ts BUILTIN_VIEWS gaps (unions collapsed) · strings.ts table.unionsN, unionKofN, hiddenUnions, expandAll, collapseAll · commity 8833da14, 8192621d · nálezy podřádku: commit 75de3a9b (T54 F6) -->

<a id="A6.7.2"></a>
### A6.7.2 Spalten

Die Spalten stehen in Gruppen. Welche sichtbar sind und in welcher Reihenfolge, ist Teil der Ansicht
([A6.7.7](#A6.7.7)).

| Zeilen | Gruppen der Spalten |
|---|---|
| **Personen** | **Person** · **Geburt und Taufe** · **Eltern** · **Verbindungen** · **Scheidung** · **Tod und Begräbnis** · **Ereignisse** · **Quellen** · **Verlässlichkeit und Forschung** · **Prüfungen** |
| **Verbindungen** | **Paar** · **Heirat** · **Scheidung** · **Kinder und Quellen** |

- **Vollständiger Name** (bei Verbindungen **Partner 1**) ist immer links fixiert; lösen oder ausblenden lässt er
  sich nicht. Er wird nach dem Nachnamen, dann nach dem Vornamen sortiert. Er setzt sich aus den Teilen des Namens zusammen, deshalb gibt es eine eigene Spalte
  **Vorname** (standardmäßig ausgeblendet), die sich in der Zelle bearbeiten lässt ([A6.7.15](#A6.7.15)). **Nachname** ist der Ehename, sonst der Geburtsname; **Geburtsname** ist der erfasste Nachname.
  **Ab App 3.36.0** ist **Nachname** der Nachname, wie ihn **Nachname anzeigen** zeigt
  ([A4.6](A4-surnames-and-families.md#A4.6)), ohne Titel, wie auf den Karten; danach sortiert auch **Vollständiger
  Name**.
- **Forschungs-ID** zeigt nur die Nummer der Person aus der Forschung (P…). **Ref.-Nummer** ist die
  Referenznummer der Person (REFN), wie sie die GEDCOM-Datei gebracht hat (und wie sie in eine zurückgeht); sie wird als Text
  sortiert und gefiltert.
- **Offene Frage**, **⇄ In anderem Baum** (die Stammbäume auf diesem Gerät, in denen die Person ist) und **Status der
  Person** (das Zeichen der Belegung und Verlässlichkeit von der Karte, in Worten; von der stärksten an sortiert; ab App 3.27.0 nach der Zuverlässigkeit
  der Zitationen, [S7.2](S7-reliability-and-verification.md#S7.2)) gibt
  es in jedem Stammbaum. Die Gruppe **Forschung** gibt es nur in einem Stammbaum aus der Forschung
  ([A6.7.14](#A6.7.14)).
- **Ereignisse** (**Beruf**, **Wohnort**, **Konfession**, **Militärdienst**, **Auswanderung**, **Bildung**) zeigen
  jeden Wert einmal, den neuesten zuerst.
- Die Spalten **Verlässlichkeit …** und **Sicherheit aus der Forschung** haben nur in einem Stammbaum aus der
  Forschung einen Wert ([S7](S7-reliability-and-verification.md)).
- Die Spalten **Vorname**, **Ref.-Nummer**, **Offene Frage**, **⇄ In anderem Baum** und **Status der Person** sind
  standardmäßig ausgeblendet.
- **Ab App 3.36.0:**
  - in der Gruppe **Person** die Spalte **Andere Schreibweisen des Namens** (ab App 3.38.0 **Andere Namensformen**),
    standardmäßig ausgeblendet: die anderen Formen des Namens der Person (andere Schreibweise, Spitzname, Hofname),
    durch Kommas getrennt;
  - in der Gruppe **Eltern** die Spalten **Beziehung zum Vater** und **Beziehung zur Mutter**, standardmäßig
    ausgeblendet: die Art der Bindung an den Elternteil aus dem Personeneditor (**Leiblich**, **Adoptiv** …; ohne
    Eintrag **Leiblich**), ohne diesen Elternteil **Trifft nicht zu**.
- **Ab App 3.30.0:** bei Verbindungen in der Gruppe **Kinder und Quellen** die Spalte **Foto** mit einer Vorschau
  des Paarfotos, standardmäßig ausgeblendet; der Filter **mit Foto** / **ohne Foto**
  ([A12.6](A12-portrait-and-couple-photo.md#A12.6)).
- **Ab App 3.30.0:** bei Personen in der Gruppe **Person** die Spalte **Hinzugefügt**, standardmäßig ausgeblendet:
  der Tag, an dem die Person in den Stammbaum kam ([A11.7](A11-lists-of-people.md#A11.7)), in der Sprache der App.
  Eine Person ohne Angabe hat „früher“ grau kursiv; die Zelle ist leer, daher steht sie in beiden Richtungen der
  Sortierung am Ende, und **Nur leere** findet sie. Sortiert wird nach dem Zeitpunkt des Hinzufügens (innerhalb eines
  Tages nach der Uhrzeit), der Datumsfilter nach Jahr.
- **Ab App 3.30.0:** bei Personen in der Gruppe **Person** die Spalte **Linie**, standardmäßig ausgeblendet: die
  Linie der Person relativ zur zentralen Person des Stammbaums ([A6.1.5](#A6.1.5)) in Worten, **Väterlich**,
  **Väterlich und mütterlich**, **Mütterlich**, **Nachkomme** (bei Eltern gleichen Geschlechts **Linie des 1.
  Elternteils**, **Linie des 1. und 2. Elternteils**, **Linie des 2. Elternteils**), vor dem Text ein Zeichen in der
  gewählten Form (bei **Ohne Form** nur der Text). Eine Person ohne Linie hat eine leere Zelle. Sortiert wird in dieser
  Reihenfolge, leere am Ende; Filter nach Werten. Mit der Spalte **Forschungslinie** der Gruppe **Forschung**
  ([A6.7.14](#A6.7.14)) hat sie nichts zu tun.
- **Grenzen:** eine eingeklappte Gruppe ist ein schmaler Streifen; er zeigt die höchste Stufe eines Befunds in seinen
  Zellen. Auf dem Telefon ist der fixierte Name schmaler, und die Kopfzeile lässt sich nur lesen, nicht ändern.
- **Bedienung:**
  - Panel **Spalten** („12 von 58“): **Spalte suchen**, Gruppen mit dem Kästchen **alle**, Ziehen der Reihenfolge,
    **Abdeckungszeile**, **Standard wiederherstellen**, **Fertig**;
  - Menü im Spaltenkopf: **Aufsteigend sortieren**, **Absteigend sortieren**, **Zur Sortierung hinzufügen**
    (Umschalt + Klick), **Filter…**, **Links fixieren** / **Lösen**, **Nach links** / **Nach rechts**, **Spalte
    ausblenden**, **Gruppe … einklappen** / **Gruppe … ausklappen**; bei einer berechneten Spalte „Berechnet aus: …“;
  - Breite der Spalte durch Ziehen am Rand des Spaltenkopfs.
- **Reihenfolge der Spalten:**
  - im fixierten Teil lässt sich jede fixierte Spalte an jede Stelle unter den fixierten verschieben, auch
    **Vollständiger Name** (er muss nicht der erste sein);
  - außerhalb des fixierten Teils verschiebt sich eine Spalte nur innerhalb ihrer Gruppe;
  - eine Verschiebung, die nicht geht, wird nicht angeboten: Im Menü des Spaltenkopfs fehlt **Nach links** oder
    **Nach rechts**, im Panel **Spalten** der Pfeil ↑ oder ↓.
- **Ab App 3.28.0:** fixierte Spalten in beliebiger Reihenfolge. Bis 3.27.0 war **Vollständiger Name** immer der
  erste und ließ sich nicht verschieben, fixierte Spalten verschoben sich nur innerhalb ihrer Gruppe, und eine
  Verschiebung, die nicht ging, war ausgegraut.
- **Ab App 3.33.0:** in einem Stammbaum mit Hausnummern haben die Verbindungen in der Gruppe **Heirat** die Spalte
  **Haus der Heirat**: das Haus von Ort und Adresse der Heirat, wie es das Haus eines Ereignisses liest
  ([S10.11](S10-houses.md#S10.11)), mit Link zur Hausseite. Sortiert wird nach Ort und Nummer. „Berechnet aus: Ort und
  Adresse der Heirat und von Hand verbundenen Häusern“. Ein Stammbaum ohne Häuser bietet die Spalte nicht an.

<!-- zdroj 3.36.0: app:8acad4e9 src/ui/table-view/table-columns.ts:524 shownSurnameCell (shownNameParts), řazení jména · app:cc5dbd22 :528 aka (nameVariants) · app:3d4e93eb :617–618 fRel, mRel, parentRelCell (bez rodiče naCell, jinak parentRelType, výchozí biological) · strings.ts table.cols.aka, fRel, mRel, parentRelType, table.na · dirigent:spec/166 C20, C21, C27 -->
<!-- zdroj: 3.33.0: app:e1d7dc37 src/ui/table-view/table-columns.ts wHouse (group wed, computed, needsHouses, houseCell), isColumnOffered houseOffer / setHouseOffer, table-houses.ts (any, řazení rank obec a číslo) · app:c7af1b3f strings.ts table.computedWhat.wHouse · strings.ts table.col.wHouse · spec 145 T9 §5 -->
<!-- zdroj: app:4b1373a7 src/ui/table-view/table-state.ts normalizeColumns (zamčený sloupec ukotvený, kdekoli v ukotvené části), columnRun (ukotvená část: [0, pinned − 1]; mimo ni skupina), canMoveColumn, moveColumnBy · table-headmenu.ts headMenuItems (moveLeft/moveRight jen canMove; Skrýt ne u zamčeného; Uvolnit ne u zamčeného) · table-colpanel.ts (šipka jen pro možný posun) · commit 19dbb595 (dřív columnRun locked = 1, disabled/aria-disabled) · dirigent:spec/082-tester-3.28 K2.1 -->
<!-- zdroj: app:src/ui/table-view/table-columns.ts PERSON_GROUPS, UNION_GROUPS, katalog sloupců (surname marriedSurname || lastName, birthSurname lastName, researchId /^P\d{1,7}$/, eventValues nejnovější první, sortKey jména), pinnedWidth 156 na telefonu · table-state.ts MIN_COLUMN_WIDTH, BAND_WIDTH, lockedColumn · table-checks.ts bandSeverity · table-colpanel.ts panelGroups · table-headmenu.ts headMenuItems · strings.ts table.group.*, col.*, columns, columnsCount, searchColumn, all, pinnedLabel, resetColumns, done, coverageRow, sortAsc, sortDesc, sortAdd, sortAddHint, filterColumn, pin, unpin, moveLeft, moveRight, hide, collapseGroup, expandGroup, computedFrom · commity 89602f35, 49b96d92, e4a35406 · refn (skupina person, textCell p.refn; commit 7e648e24, T54 F3), question, crossTree (crossTreeCell), personStatus (personStatusCell, cardStatus, CARD_STATUS_CLASSES), strings.ts table.col.refn, question, crossTree, personStatus · „Celé jméno“ (id `name`) a sloupec firstName, záhlaví „Ref. číslo“ bez „(REFN)“: commity 79764eba, 8fdf52ca (T54 G10, G3) · 3.30.0: app:45f7ca2a table-columns.ts:732 uPhoto (group uextra, skrytý) · app:0971647c table-columns.ts addedCell (dateCell, sortKey + zlomek dne, bez údaje emptyCell s textem earlier), sloupec added (group person, nenabízí se ve výchozím stavu), strings.ts table.col.added, table.earlier · e2e/person-list-table.spec.ts, src/__tests__/table-view-added.test.ts · app:cecd72a4 table-columns.ts lineage (group person, skrytý, getFocusPersonId, řazení paternal → both → maternal → descendant, prázdné poslední, filtr hodnot), table-grid.ts lineageHtml (znak ve zvoleném tvaru), strings.ts branchColors.tableColumn, tableBoth, tableDescendant, tableSlotBoth · app:675e1c5e strings.ts table.col.rLine „Linie výzkumu“ (do 3.29.0 „Linie“), src/__tests__/table-column-labels-unique.test.ts -->

<a id="A6.7.3"></a>
### A6.7.3 Berechnete und Ersatzwerte

Was im Stammbaum nicht erfasst ist, sich aber aus den Daten berechnen lässt, berechnet die Tabelle. Dabei schreibt
sie nichts in den Stammbaum.

| Wert | Wie er berechnet wird |
|---|---|
| Alter (bei der Geburt eines Kindes, bei der Heirat, beim Tod) | aus Daten mit Tag genau („67“); aus Jahr, Monat oder Zeitraum als Bereich („28–29“); aus einem Datum mit um, vor oder nach als Schätzung („≈ 67“) |
| Ersatzdatum und -ort | ohne Geburt die Taufe („get. 3.5.1850“), ohne Tod das Begräbnis („begr. …“); ein Alter daraus ist eine Schätzung (≈) |
| **Abweichung angegebenes Alter** | um wie viele Jahre das angegebene Alter außerhalb des Bereichs des Alters aus den Daten liegt („+3“, „−2“); ein Alter in Worten und ein Alter mit um, vor, nach wird nicht verglichen |
| **Dauer der Verbindung** | von der Heirat bis zur Scheidung, sonst bis zum ersten Tod aus dem Paar |
| **Geburtsrang**, **Zahl der Geschwister**, **Zahl der Kinder**, **Zahl der Verbindungen**, **Zahl der Quellen** | aus den Beziehungen und Quellen des Stammbaums |

- Daten haben das Wort der Genauigkeit vor sich (**um**, **vor**, **nach**). Ein unsicheres Datum ist gepunktet
  unterstrichen; ein Befund ist es nicht. Ein Datum wird nach seinem Anfang sortiert.
- **Grenzen:** ein Alter wird nicht berechnet, wenn das Ende vor dem Anfang liegt. Die Spalten des Todes haben bei
  einer lebenden Person **Trifft nicht zu** (bei **Vollständigkeit Sterbefall** „lebt“). **Alter des Vaters/der
  Mutter bei der Geburt** ohne erfassten Elternteil ist **Trifft nicht zu**.
- **Bedienung:** Hinweis an der Zelle („Taufe, Geburt unbekannt“, „Begräbnis, Tod unbekannt“); bei einer berechneten
  Spalte im Menü des Spaltenkopfs „Berechnet aus: …“; die Legende **Zeichen** ([A6.7.13](#A6.7.13)).

<!-- zdroj: app:src/ui/table-view/table-columns.ts ageCell (přesně / rozsah ageRangeBetween / ≈ approxAgeBetween; nic, když konec před začátkem), dateCell, qualifierWord, birthOrBaptism, deathOrBurial (náhrada, ≈), gapCell (recordedAgeGap), unionLength, naCell, parentsOf · src/dates.ts:448 ageRangeBetween, recordedAgeGap · table-model.ts dateNumber (začátek rozsahu) · strings.ts table.na, living, subst.*, qual.*, computedFrom, from.* · commit 8833da14 -->

<a id="A6.7.4"></a>
### A6.7.4 Vollständigkeit und Abdeckungszeile

Die Spalten **Vollständigkeit …** sagen, wie viele der beobachteten Felder ausgefüllt sind, in Prozent.

| Spalte | Gezählt aus |
|---|---|
| **Vollständigkeit Geburt** | Datum, Ort, Vater, Mutter, Quelle |
| **Vollständigkeit Verbindung** | Datum, Ort, Partner, Quelle zur Heirat; bei einer Verbindung ohne Heirat (**Partner**, **Getrennt**) nur der Partner |
| **Vollständigkeit Sterbefall** | Datum, Ort, Quelle (nicht bei einer lebenden Person) |
| **Vollständigkeit gesamt** | Geburt, jede Verbindung und Tod, gewichtet nach der Zahl der Felder |

- Ein Ersatzwert (Taufe, Begräbnis) füllt kein Feld aus. Der Hinweis an der Zelle nennt, was fehlt („fehlt:
  Geburtsort, Quelle zur Geburt“).
- Die **Abdeckungszeile** unter dem Spaltenkopf zeigt bei jeder Spalte, wie viel Prozent der Zeilen einen Wert haben
  („ausgefüllt 64 %“, Hinweis „77 von 120“). Das Wort „ausgefüllt“ steht in der ersten Spalte, welche es auch ist (ab App 3.28.0;
  vorher in der Spalte des Namens), auch im XLSX-Export. Bei den Spalten **Vollständigkeit …** zeigt sie die durchschnittliche
  Vollständigkeit der Zeilen (Hinweis „Durchschnitt von 120“). Sie zählt nur die Zeilen, die gerade zu sehen sind (nach Filter und
  Suche). Zellen **Trifft nicht zu** werden nicht gezählt; bei Spalten der Verbindung werden die Verbindungen
  gezählt, die dem Filter entsprechen. Unter 50 % ist die Zahl fett; ohne eine Zelle, die sie betreffen würde, steht
  „–“.
- **Verbindung ohne Heirat** (Art **Partner** oder **Getrennt**): die leeren Zellen der Heirat (Datum, Ort, Alter und
  eingetragenes Alter beider, Abweichung des eingetragenen Alters, Trauzeugen, **Verlässlichkeit Heirat**) haben „–“
  mit dem Hinweis „Trifft nicht zu: Verbindung ohne Heirat“ und zählen weder in der Abdeckungszeile noch in der
  Vollständigkeit. Ein Wert, der dort trotzdem steht (der Beginn der Beziehung aus dem Formular der Verbindung), wird
  wie bisher gezeigt.
- **Bedienung:** **Abdeckungszeile** im Panel **Spalten** (auf dem Telefon in **⋯**); sie wird mit der Ansicht
  gespeichert.

<!-- zdroj: app:src/ui/table-view/table-columns.ts compCell, unionComp (pole a váhy, náhrada nevyplní) · table-coverage.ts cellFilled, columnCoverage, coverageCell, coverageLabel (LOW pod 50 %) · table-subrows.ts coverageUnionsOf · strings.ts table.compList.*, compField.*, missing, missingNone, compCounts, coverage, coverageOf · rozhodnutí Milan 10. 11. (spec 073, bod 5) · commit 8833da14 · průměr u sloupců úplnosti (kind percent): table-coverage.ts columnCoverage average, strings.ts table.coverageAverage, i XLSX, commit 56f3418c (T54 G12) · „vyplněno“ v prvním sloupci: app:4b1373a7 table-ui.ts coverageOf (firstId), table-xlsx.ts labelAt, commit 19dbb595 · svazek bez sňatku: table-columns.ts unionWithoutWedding (partners, separated), weddingCell, oneUnionFields (jen partner), strings.ts table.naNoWedding, compList.unionNoWedding, commit 8fdf52ca (T54 G5, MILAN.md rozhodnutí 21) -->

<a id="A6.7.5"></a>
### A6.7.5 Befunde der Prüfung in den Zellen

Die Tabelle zeigt die Befunde der Datenqualität ([A5](A5-tree-check.md)) direkt bei der Angabe, die sie betreffen:
die Zelle ist hinterlegt und hat ein Zeichen der Stufe. Die Prüfung läuft über den ganzen Stammbaum im Hintergrund,
wenn die App frei ist.

| Stufe | Zeichen in der Legende |
|---|---|
| **Fehler** | „Die Angaben widersprechen sich.“ |
| **zu prüfen** | „Ein ungewöhnlicher Wert, der geprüft werden sollte.“ |
| **Spur** | „Eine Spur für die Forschung, kein Fehler.“ |
| **ungewöhnlich** (☆) | „Ein als „Kein Fehler“ markierter Befund.“ |

- Ein Befund kommt in die Zelle seiner Angabe: das Alter eines Elternteils bei der Geburt in **Alter des Vaters/der
  Mutter bei der Geburt** beim Kind, ein Befund zur Heirat in das Alter und das Datum der Heirat, ein angegebenes
  Alter in das angegebene Alter und seine Abweichung, ein Tod vor der Geburt in beide Daten und das Alter, ein
  Ereignis in die Spalte des Ereignisses, der Altersunterschied der Partner in den Partner, eine mögliche doppelte
  Person in den Namen, die Schreibung eines Ortes in die Zellen mit diesem Ort. Ein Befund ohne eigene Zelle steht
  nur in den Spalten der Prüfungen.
- Spalten der Gruppe **Prüfungen**: **Befunde** (Anzahl; „…“, solange die Prüfung läuft), **Höchste Stufe**,
  **Ungewöhnlich, geprüft** (Zahl der als **Kein Fehler** markierten Befunde).
- Ein als **Kein Fehler** markierter Befund ([A5.7](A5-tree-check.md#A5.7)) bleibt in der Zelle als **ungewöhnlich**
  („Ungewöhnlich, aber geprüft“) und zählt nicht zu den Befunden.
- **Grenzen:** ein schreibgeschützter Stammbaum lässt keinen Befund markieren („Der Baum ist schreibgeschützt:
  Befunde lassen sich nicht markieren.“).
- **Bedienung:** ein Klick auf das Zeichen öffnet eine Blase (auf dem Telefon ein Panel von unten): Stufe, Text des
  Befunds, „Befund 1 von 2“ und
  - **Kein Fehler** (Meldung „Markiert: kein Fehler“ mit **Rückgängig**); bei einem ungewöhnlichen **Wieder
    melden**;
  - **Datenqualität ›** öffnet den Dialog der Datenqualität bei der Gruppe dieses Befunds; bei einem ungewöhnlichen
    bei der Liste der markierten.

  Die Zellen **Befunde** und **Höchste Stufe** öffnen die Liste aller Befunde der Person (Klick, Enter, Tippen; auf
  dem Telefon ein Panel von unten): bei jedem die Stufe, der Text und wen oder was er betrifft; gemeldete nach der
  Stufe, die als **Kein Fehler** markierten am Ende.

  Die Legende **Zeichen** („Zeichen in den Zellen“) erklärt auch das unsichere Datum, die Verlässlichkeit, den
  Ersatzwert, den berechneten Wert und **Trifft nicht zu**. Wie welches Zeichen aussieht: [A6.7.13](#A6.7.13).

<!-- zdroj: app:src/ui/table-view/table-checks.ts severityRank, parentAgeColumn, issueTargets (mapování nálezů na buňky), buildCheckIndex, CHECK_COLUMNS, applyChecks · table-ui.ts whenIdle (validateTreeData jednou), cellFindings · table-bubble.ts bubbleHeading, bubbleHtml, legendHtml, openBubblePanel, sheetElement · src/ui/tree-stats.ts showTreeValidationDialog (focus: skupina otevřená a posunutá; označené → seznam) · strings.ts table.sev.*, unusualChecked, notError, reReport, toQuality, dismissedToast, roNote, checksRunning, findingOf, legend, legendTitle, legendKind.*, legendText.* · commity 19cf28ea, e530019b, 59a8eed0 · seznam nálezů osoby z buněk Nálezy a Nejvyšší úroveň: commit 75de3a9b (T54 F5) -->

<a id="A6.7.6"></a>
### A6.7.6 Filter, Suche und Sortierung

Der Filter wählt die Zeilen aus, die Suche engt sie weiter ein, die Sortierung bestimmt die Reihenfolge.

- **Chips** der Personentabelle (Verbindungen haben keine Chips, Ereignisse und Quellen eigene, [A6.7.10](#A6.7.10),
  [A6.7.11](#A6.7.11)): **Lebend**, **Verstorben** (schließen sich aus), **Blutsverwandte**, **Stamm**
  (Wahl der Stämme), **Generation** (Bereich), **Mehrere Verbindungen**, **Ohne Geburtsdatum**, **Unsicheres Datum**
  (Geburt oder Tod), **Ohne Quelle**, **Mit Befund** (Fehler oder zu prüfen; Spur nicht), **Ungewöhnlich**,
  **Unbestätigt (Forschung)** (nur Stammbaum aus der Forschung). Die Chips der Befunde warten auf die Prüfung
  („Sobald die Prüfungen fertig sind“). Was nicht hineinpasst, steht unter **Weitere (n)**.
  - **Ab App 3.31.0:** nach **Ohne Geburtsdatum** steht der Chip **Ohne Ort**: Personen ohne Ort für Geburt, Heirat,
    Tod und anderes Ereignis, also ohne einen Ort, den die Karte zeigen würde ([A6.5.8](#A6.5.8)).
  - **Ab App 3.33.0:** in einem Stammbaum mit Hausnummern stehen nach **Ohne Ort** die Chips **In einem Haus mit
    Geschichte** (Geburt, Heirat, Volkszählung, Wohnort oder Tod in einem Haus über der Schwelle,
    [S10.1](S10-houses.md#S10.1)) und **Ohne Haus** (keine solche Angabe in irgendeinem Haus). Sie schließen sich aus.
- **Filter in der Spalte** (**Filter…** im Spaltenkopf) nach der Art der Spalte:
  - Werte aus einer Liste (Geschlecht, Stand der Verbindung, Stufe des Befunds, Stamm …);
  - Bereich **von**–**bis** (beim Datum **Jahr**, bei Alter, Anzahl und Prozent eine Zahl);
  - Text: **enthält** · **beginnt mit** · **ist** · **ist nicht** (ohne Rücksicht auf Groß- und Kleinschreibung und
    diakritische Zeichen; Chip „Spalte = Wert ×“ oder „Spalte ≠ Wert ×“; schnell aus dem Zellenmenü,
    [A6.7.15](#A6.7.15));
  - bei jeder **Nur leere** · **Nur ausgefüllte**.
- Es gelten alle Filter zugleich. Die Zahl der Filter steht auf **Filter (n)**, alles hebt **Filter aufheben** auf.
  Ohne Zeile: „Nichts entspricht dem Filter“.
- **In Tabelle suchen:** ab 2 Zeichen, ohne Rücksicht auf Groß- und Kleinschreibung und diakritische Zeichen, in den
  sichtbaren Spalten und auch in den Unterzeilen der Verbindungen; Treffer sind hervorgehoben, über der Tabelle
  steht ihre Zahl.
- **Sortierung:** ein Klick auf den Spaltenkopf sortiert aufsteigend, ein weiterer absteigend, der dritte hebt die
  Sortierung auf; sortiert wird nur nach dieser Spalte. Umschalt + Klick fügt die Spalte als weiteren Schlüssel hinzu
  (ein weiterer Klick dreht ihn um, der dritte entfernt ihn). Der Pfeil ↑ ↓ am Spaltenkopf trägt die Nummer der
  Reihenfolge des Schlüssels. Leere Werte stehen immer am Ende, in beiden Richtungen. Zahlen im Text werden als Zahlen
  sortiert.
- **Grenzen:** die Suche wird nicht in der Ansicht gespeichert ([A6.7.7](#A6.7.7)).
- **Ab App 3.30.0:**
  - Ausschlüsse summieren sich: jedes **Ohne „{Wert}“** aus dem Zellenmenü ([A6.7.15](#A6.7.15)) ist ein eigener
    Chip „{Spalte} ≠ {Wert} ×“ neben dem Hauptfilter der Spalte, in derselben und in einer anderen Spalte. × hebt nur
    seinen Chip auf, **Filter aufheben** alle. Das Formular eines Chips bearbeitet nur diesen Chip, das Formular im
    Spaltenkopf den Hauptfilter der Spalte;
  - ein zweites **Nur „{Wert}“** in einer Spalte fügt den Wert hinzu: „Vater = A oder B“ (ab vier Werten „A, B +2“),
    eine Zeile passt mit jedem davon. **Ohne** zu einem solchen Wert nimmt ihn wieder weg (beim letzten wird daraus
    ein Ausschluss), **Nur** zu einem ausgeschlossenen Wert hebt den Ausschluss auf. In einer Spalte mit Werten aus
    einer Liste werden die gewählten Werte ebenso hinzugefügt und weggenommen;
  - der Chip „= …“ (und der Spaltenkopf, solange sein Filter **ist** lautet) hat statt eines Textfelds die Werte der
    Spalte zum Ankreuzen: oben die angekreuzten, darunter die übrigen in der Reihenfolge der Spalte, jeder einmal
    (dieselbe Person, sonst derselbe Text ohne Rücksicht auf Groß- und Kleinschreibung und diakritische Zeichen). Ein
    angekreuzter Wert kommt hinzu, ein abgewählter verschwindet, und mit dem letzten verschwindet der Chip.
    **enthält**, **beginnt mit** oder **ist nicht** bringt das Textfeld mit dem ersten angekreuzten Wert zurück. Auf
    dem Telefon haben die Zeilen der Liste 48 px;
  - eine Person, deren Namen im Stammbaum auch eine andere Person zeigt, hat im Chip, in der Werteliste und in der
    Übersicht der Filter das Geburtsjahr: „Jan Horák (* 1850)“. Die übrigen Werte bleiben unverändert;
  - die Ansicht speichert die Chips ([A6.7.7](#A6.7.7)), eine früher gespeicherte Ansicht öffnet sich unverändert,
    und die Datenversion bleibt. Eine ältere App wendet alle Ausschlüsse an und von „A oder B“ nur den ersten Wert;
  - viele Chips werden mit „…“ gekürzt, **Filter aufheben** bleibt in der Zeile.

<!-- zdroj: 3.33.0: app:e1d7dc37 src/ui/table-view/table-filter.ts CHIP_ORDER (…noPlace, histHouse, noHouse…), HOUSE_CHIPS (jen houses().any()), setChip (histHouse × noHouse), personPassesChip (lived().history, !lived().any), table-houses.ts lived (livedAtHouse, overThreshold) · strings.ts table.chip.histHouse, noHouse · spec 145 T9 §5 -->
<!-- zdroj: app:src/ui/table-view/table-filter.ts CHIP_ORDER, setChip (Žijící × Zemřelí), personPassesChip (finding: chyba nebo k ověření; unusual; unconfirmed jen researchTree, relN/relB/relD), CHECK_CHIPS, rodChoices, generationSpan, filterKindOf, cellPasses, foldText · table-filterbar.ts SEARCH_DELAY_MS, columnFilterForm, chipChoiceForm · table-state.ts řazení (vzestupně → sestupně → vypnuto; Shift přidá, otočí, odebere; prázdné na konci; Intl.Collator numeric) · strings.ts table.chip.*, chipRod, chipGen, moreN, filters, clearFilters, search, matches, noMatch, checksWait, matchContains, matchStarts, rangeFrom, rangeTo, rangeYears, onlyEmpty, onlyFilled · commity dd1d74bc, e64b8b06, fc746037 · je / není: strings.ts table.matchEquals, matchNotEquals (commit 05d9a9ab, T54 F4) · 3.30.0: app:ec39d469 table-filter.ts isExclusionItem, addWithoutFilter, addOnlyFilter (or, picked), removeColumnItemAt, mainItemIndex, setColumnFilter(at), equalValues · strings.ts joinOr (od 4 hodnot „A, B +2“), table.filterOr · app:8891a860 table-filter.ts columnEqualValues, equalChoices, equalsOf, equalValueLabel, namesakes, table.nameBorn (nar.), table-filterbar.ts (.tv-ff-values, 48 px na telefonu) · CHANGELOG.cs.md 3.30.0 „Filtry Tabulky“ · spec 103 K1.1–K1.5 · dirigent:test/vysledek-1116-app-103-tabulka.md, vysledek-1116-app-103-odkazy-083-razeni.md -->

<a id="A6.7.7"></a>
### A6.7.7 Tabellenansichten

Eine Ansicht ist eine unter einem Namen gespeicherte Einstellung der Tabelle. Die vorgegebenen Ansichten sind fertige
Lesarten des Stammbaums; eine eigene Ansicht speichert der Mensch.

| Vorgegebene Ansicht | Zeilen | Was sie zeigt |
|---|---|---|
| **Übersicht** (Standard für Personen) | Personen | Name, Datum und Ort der Geburt, Sterbedatum, Sterbealter, Partner, Heiratsdatum und Alter dabei, Befunde, Vollständigkeit gesamt; sortiert nach dem Geburtsdatum |
| **Geburten und Eltern** | Personen | Geburt und Taufe, Eltern, ihr Alter bei der Geburt, Vollständigkeit Geburt; sortiert nach dem Geburtsdatum |
| **Heiraten** (Standard für Verbindungen) | Verbindungen | Paar, Datum und Ort der Heirat, Alter und angegebenes Alter beider, Stand, Trauzeugen, Scheidung, Kinder, Dauer, Quellen, Vollständigkeit; sortiert nach dem Heiratsdatum |
| **Sterbefälle** | Personen | Tod, Ursache, Begräbnis, Alter und angegebenes Alter beim Tod, Vollständigkeit Sterbefall; Chip **Verstorben**; sortiert nach dem Sterbedatum |
| **Quellen und Zitate** | Personen | Zahl der Quellen, Belegung, Verlässlichkeit von Geburt und Tod; von den wenigsten Quellen an |
| **Lücken** | Personen | Vollständigkeit gesamt und nach Teilen, Geburt, Eltern, Quellen; von den am wenigsten vollständigen an; Verbindungen zugeklappt |
| **Prüfungen** | Personen | Stufe und Zahl der Befunde, Daten, Alter der Eltern, Heirat; Chip **Mit Befund**; von der höchsten Stufe an, dann nach der Zahl der Befunde |
| **Alle Ereignisse** (Standard für Ereignisse) | Ereignisse | Art, Person oder Paar, Datum, Ort, Alter beim Ereignis, Paten, Trauzeugen, Amtsperson, Quelle; sortiert nach dem Datum |
| **Alle Quellen** (Standard für Quellen) | Quellen | Titel, Archiv, Buch und Signatur, online, Personen, Angaben, von der Forschung gelesen, Abschrift; sortiert nach dem Titel |

- **Die Ansicht speichert:** Zeilenart, Spalten (Reihenfolge, Breiten, Fixierung, eingeklappte Gruppen),
  Abdeckungszeile, Filter, Sortierung und das Aufklappen der Verbindungen; ab App 3.30.0 auch den Umfang
  ([A6.7.19](#A6.7.19)) und die Gruppierung der Zeilen mit den eingeklappten Gruppen von Zeilen
  ([A6.7.20](#A6.7.20)), bei Quellen nicht. Sie speichert nicht die Suche, die ausgewählte Zeile und die
  Bildlaufposition.
- Eine geänderte Ansicht hat das Etikett **geändert** und die Möglichkeiten **Speichern**, **Als neue speichern**,
  **Änderungen verwerfen**. Eine vorgegebene Ansicht ändert sich nicht und lässt sich weder umbenennen noch löschen;
  ihre Änderungen gehen nur über **Als neue speichern**. Eigene Ansicht: **Umbenennen…**, **Löschen** (mit
  Bestätigung). Eigene Ansichten sind nach dem Namen geordnet.
- Den Arbeitsstand der Tabelle merkt sich die App für jeden Stammbaum auf diesem Gerät; nach dem Neuladen der Seite
  oder einer Aktualisierung der App ist die Tabelle so, wie sie geblieben ist. Dazu gehören die ungespeicherten
  Änderungen jeder Ansicht, auch einer, aus der weggeschaltet wurde: zurück in ihr hat die Ansicht weiter das Etikett
  **geändert**. **Speichern**, **Als neue speichern** und **Änderungen verwerfen** erledigen sie. Ein beschädigter Teil
  des Arbeitsstands wird ausgelassen.
- **Gespeicherte Ansichten sind Teil des Stammbaums** (Datenversion 17): Speichern, Umbenennen und Löschen haben
  einen Schritt zurück und einen Eintrag im Änderungsverlauf. Sie gehen mit dem Stammbaum in die Sicherung (JSON) und
  beim Abtrennen eines Teils des Stammbaums auch in den neuen Stammbaum. GEDCOM trägt sie nicht; ein Stammbaum aus der
  Forschung behält sie beim Laden einer neuen Version. Eine beschädigte Ansicht wird beim Laden ausgelassen.
- **Ab App 3.37.0 (Forschung 1.42.0):** Ansichten gehen mit dem Senden in die Forschung, die Forschung gibt sie in
  jeder weiteren Version des Stammbaums zurück, und ein Gerät hat sie wie der Computer
  ([S2.2.4](S2-edits-from-the-app.md#S2.2.4), [S5.18](S5-phone.md#S5.18)). Beim Laden einer Version aus der
  Forschung werden Ansichten einzeln zusammengeführt: die neuere Änderung gewinnt, ein Löschen gilt auch auf der
  anderen Seite. GEDCOM trägt sie nur im Export **Zum Teilen mit anderen** mit der Stufe **Alle Angaben** und dem
  ganzen Stammbaum ([S6.6](S6-tree-from-another-program.md#S6.6)).
- **Grenzen:** eine ältere App (ab 3.19.0) öffnet einen von App 3.27.0 gespeicherten Stammbaum schreibgeschützt und
  speichert ihn nie; nach der Aktualisierung der App lässt sich der Stammbaum wieder ändern.
- **Bedienung:** Menü **Ansicht** in der Leiste der Tabelle (**Vorgegeben**, **Eigene**, **Als neue speichern…**,
  **Umbenennen…**, **Löschen**).

<!-- zdroj: app:0a1c0a22, c34a8e7a src/ged-lists.ts _STROM_VIEW, mergeAppItems (_UPD, _DEL), src/data.ts tableViewsDeleted · src/ui/import-export.ts wholeFile · research:9e415881, 1d553cdc src/core/apprecords.ts views.json · spec/168 K1.1, O4 -->
<!-- zdroj: app:src/ui/table-view/table-views.ts BUILTIN_VIEWS (9: overview, births, marriages, deaths, sources, gaps, checks, events, allSources), defaultViewId (události → Všechny události, prameny → Všechny prameny), defaultViewId, viewFromState, viewChanged, uniqueViewName, customViews (podle jména), workStorageKey strom.table.{treeId}, readTableWork, writeTableWork · table-columns.ts výchozí sloupce pohledů (:683 Sňatky, DEFAULT_VIEWS.events, .sources) · src/table-views-data.ts sanitizeTableView, keepTableViews (verze z výzkumu ponechá pohledy) · src/data.ts:298 sanitizeTableViews při načtení, :1720 saveTableView, deleteTableView (krok zpět, historie změn) · src/subtree.ts:148 · src/types.ts STROM_DATA_VERSION 17, StromData.tableViews · src/tree-manager.ts:630 isTreeNewer, src/data.ts:649 isNewerData (jen ke čtení, od aplikace 3.19.0) · src/ui/research-ui.ts, conflict-decide-ui.ts keepTableViews · strings.ts table.view, views.*, viewName.* (events, allSources), changed, save, saveAs, discard, builtinNote, saveAsMenu, renameMenu, deleteMenu, builtinLocked, viewWhat, deleteConfirm · commity d19a5942, c2d48747, 8ca649ff · neuložené změny všech pohledů v pracovním stavu (localStorage) se sanitizací: commit b1cbe546 (T54 G9, varianta c) -->

<a id="A6.7.8"></a>
### A6.7.8 Zeilenaktionen und Bearbeitung

Ein Klick wählt eine Zeile aus (auch eine Unterzeile einer Verbindung); die Pfeiltasten, Bild auf/ab und
Strg+Pos1/Ende verschieben die Auswahl, Esc hebt sie auf.

| Aktion | Was sie tut |
|---|---|
| **Im Baum zeigen** | wechselt in die Ansicht Familie mit der Person als zentraler Person, zentriert und hervorgehoben |
| **Person öffnen** (Enter) | öffnet die Seite der Person |
| **Bearbeiten…** (Doppelklick) | öffnet die Bearbeitung der Person; bei einer Unterzeile einer Verbindung und in der Verbindungstabelle die Beziehungen der Person in dieser Verbindung |

- In der Verbindungstabelle betreffen die Aktionen die Person **Partner 1**.
- In der Ereignistabelle betreffen sie die erste Person der Zeile, und **Bearbeiten…** öffnet die Bearbeitung dieses
  Ereignisses ([A6.7.10](#A6.7.10)); in der Quellentabelle gibt es **Quelle öffnen** ([A6.7.11](#A6.7.11)).
- Nach einer Bearbeitung die Meldung „Gespeichert: …“, die Zeile blinkt kurz, und die Zeilen bleiben in ihrer
  Reihenfolge. Eine Zeile, die dem Filter nicht mehr entspricht, bleibt mit dem Etikett „passt nicht mehr“ bis zur
  nächsten Änderung der Sortierung, des Filters oder der Ansicht. Eine Änderung aus der Forschung meldet „Die
  Forschung hat 3 Angaben geändert: …“.
- Eine Angabe lässt sich auch direkt in der Zelle bearbeiten ([A6.7.15](#A6.7.15)).
- **Ab App 3.30.0:** das Zeilenmenü (und das Panel der Zeile auf dem Telefon) hat **Zur Personenliste hinzufügen ›**
  für die Personen der Zeile, eine Auswahl über mehrere Zeilen **N Personen zur Liste hinzufügen ›**; im Umfang
  einer festen Liste auch **Aus der Liste entfernen** ([A11.5](A11-lists-of-people.md#A11.5),
  [A6.7.19](#A6.7.19)).
- **Grenzen:** in einem schreibgeschützten Stammbaum gibt es kein **Bearbeiten…** und auch kein **Zur Personenliste
  hinzufügen ›**.
- **Bedienung:** die Schaltflächen ⌖ ▤ ✎ am Ende der Zeile, über keinem Text einer Zelle: mit der Maus erscheinen
  sie, sobald der Zeiger auf der Zeile außerhalb von ihnen war, an der ausgewählten Zeile auch mit dem Zeiger
  anderswo; Zeilenmenü (rechte Maustaste; auch Aufklappen der Verbindungen). Ein Tippen mit dem Finger auf die Zeile
  (Telefon, schmales Fenster, ein vor allem per Touch bedientes Gerät) öffnet ein Panel mit den Aktionen und den
  Verbindungen („Verbindung 1: … · Bearbeiten ›“).
- **Ab App 3.28.0:** ein Klick mit Maus oder Stift wählt auf jedem Gerät nur Zeile und Zelle aus, auch auf einem
  Notebook mit Touchscreen, einem Tablet mit Maus und in einem schmalen Fenster; es entscheidet der Zeiger des
  Klicks, nicht das Gerät. Bis 3.27.0 öffnete auf einem Touch-Gerät und in einem schmalen Fenster jeder Klick das
  Panel der Zeile. Die Aktionen der Zeile stehen an ihrem Ende, sodass die Spalte der Personen auf der ausgewählten
  Zeile ihre ganze Breite behält.

<!-- zdroj: app:src/ui/table-view/table-ui.ts tableMethods (tableRowAction: tree → Rodina, focus, highlight; open; edit → dialog osoby / panel vztahů na svazku), personOfRow (Partner 1), keepWork · table-refresh.ts keepOrder, watchEdit, changedKeys, bridgeChanges, namesList · table-grid.ts FLASH_MS · strings.ts table.act.*, dblClickHint, actionsOf, unionWith, editMore, staleRow, savedToast, bridgeToast · commity da6b9786, de46ae30, e4a35406 · od 3.28.0: table-grid.ts clickPointerType, isMouseLikePointer, table-ui.ts onRowClick (panel jen klepnutí a isPhoneBar | isCoarsePointer), commit ee38c7a6; rowActions ⌖ ▤ ✎ v .tv-acts-dock, armRowActions (myš a pero), commit 80c2ffb9 -->

<a id="A6.7.9"></a>
### A6.7.9 CSV- und XLSX-Export

Der Export speichert die Tabelle, wie sie zu sehen ist, in eine Datei für Tabellenkalkulationen: **CSV** oder
**XLSX** (Excel-Arbeitsmappe).

- **Was hinausgeht:** die sichtbaren Spalten in der Reihenfolge der Tabelle (die Spalten einer eingeklappten Gruppe
  ganz) und die Zeilen nach Filter, Suche und Sortierung. Die Werte sind so, wie die Tabelle sie schreibt: Daten in
  der Schreibweise der App, „um …“, „≈ 67“, „get. …“, „–“.
- **Zeilen:** ohne Filter und Suche gehen alle Zeilen hinaus („Alles Angezeigte · 120 Personen“). Mit Filter oder
  Suche gibt es die Wahl:
  - **Angezeigte** (Standard): nur die Zeilen, die die Tabelle zeigt, mit der Anzahl und einem Hinweis auf den Filter
    („Angezeigte · 28 von 866 Personen (Filter: …)“);
  - **Alle … ohne Filter** („Alle Personen ohne Filter · 866“): alle Zeilen dieser Art in der Reihenfolge der
    Sortierung, ohne Filter und ohne Suche.

  Eine Zeile mit dem Etikett „passt nicht mehr“ ([A6.7.8](#A6.7.8)) gehört nicht zu den angezeigten.
- Eine Person mit zwei und mehr Verbindungen: die erste Verbindung, die dem Filter entspricht, steht in ihrer Zeile,
  jede weitere in einer Folgezeile mit leeren Angaben der Person. Hinter dem Namen steht die Spalte **Verbindung**
  („1 von 3“).
- **CSV:** Text, UTF-8 mit BOM-Kennung, Trennzeichen Semikolon, Zeilenenden CRLF; eine Zelle, die eine
  Tabellenkalkulation als Formel ausführen würde, wird entschärft. Zeichen der Befunde und Farben werden nicht
  exportiert.
- **XLSX:** ein Tabellenblatt, benannt nach der Ansicht.
  - Zeile 1 sind die Gruppen der Spalten (verbundene Zellen), Zeile 2 der Spaltenkopf, Zeile 3 die Abdeckungszeile
    ([A6.7.4](#A6.7.4)). Die fixierten Spalten der Tabelle und diese drei Zeilen sind im Blatt fixiert.
  - Jede Gruppe von Spalten ist eine Gliederung: sie lässt sich zuklappen, ihre erste Spalte bleibt. Die Folgezeilen
    der Verbindungen liegen eine Ebene tiefer unter der Zeile der Person (Ebene 2 der Zeilengliederung).
  - Eine Zelle mit einem Befund **Fehler** oder **zu prüfen** ist hinterlegt und hat die Befunde in einem Kommentar.
    Spur und ungewöhnlich haben weder Farbe noch Kommentar.
  - Anzahlen, Alter in ganzen Jahren und Vollständigkeit sind Zahlen (Vollständigkeit und Abdeckung als Prozent);
    das Übrige ist Text, wie ihn die Tabelle schreibt (auch „≈ 67“, „28–29“, Daten). Text wird nie zu einer Formel.
    Der Link einer Quelle ist in der Zelle ein Link.
- **Ab App 3.30.0:** im Umfang einer Personenliste sind die ersten Spalten **#** und bei einer Arbeitsliste
  **Erledigt** (✓) ([A6.7.19](#A6.7.19)); eine gruppierte Tabelle hat vor ihnen die Spalte **Gruppe**
  ([A6.7.20](#A6.7.20)).
- **Datei:** `{Stammbaum}_{Ansicht}_{JJJJ-MM-TT}.csv` oder `.xlsx`, ohne diakritische Zeichen.
- **Bedienung:** **Export ▾** in der Leiste der Tabelle (auf dem Telefon in **⋯**): **Format** „CSV · für Excel und
  Google Tabellen“ oder „XLSX · Gruppen, fixierte Spalten, Prüffarben“, **Zeilen**, **CSV herunterladen** / **XLSX
  herunterladen**; Meldung „Heruntergeladen: …“ mit der Zahl der Personen, Zeilen und Spalten.
- **Grenzen:** der Export aus dem Menü des Stammbaums (**Personentabelle (CSV)**, [A7](A7-book-pages-and-export.md))
  ist eine andere Datei mit festen Spalten.
- **Gilt seit:** App 3.27.0
- **Ab App 3.33.0:** das Panel **Export ▾** hat den Block **Schutz lebender Personen** mit der Standardstufe aus den
  Einstellungen ([S11.3](S11-protecting-living-people.md#S11.3)). Unter Schutz bleibt die Zeile einer lebenden Person
  mit dem Namen nach der Stufe, dem Geburtsjahr nur bei Initialen und den Spalten **#** und **Erledigt**; die übrigen
  Spalten sind leer („Lebende Personen: Name wie geschützt, übrige Spalten leer.“). Verbindungen und Ereignisse kommen
  aus den geschützten Daten. Ein geschütztes XLSX hat keine Farben und Kommentare von Befunden. Ohne Lebende ändert
  sich nichts ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Ab App 3.36.0:** die Forschungsspalten eines geschützten Exports werden aus den geschützten Daten gelesen: eine
  geschützte lebende Person hat darin keine Forschungs-ID, und die Texte von Warten, Arbeit des Agenten, Warteschlange
  und Widersprüchen nennen Lebende wie die Datei ([A6.7.14](#A6.7.14)).

<!-- zdroj: 3.36.0: app:a7493cf5 src/ui/table-view/table-privacy.ts protectTableExport, protectedResearchEnv (livingNames, scrubItem waiting/working/queue/conflictsOf) · dirigent:spec/151 C4, spec/166 K1.5 -->

<!-- zdroj 3.33.0: app:bda4fd2c, fbc447a0 src/ui/table-view/table-privacy.ts protectTableExport (LIVING_KEPT, checks null, blank), src/ui/table-view/table-ui.ts showTableExport (Nastavení, origin settings), table-viewbar.ts exportForm · strings.ts table.exportPrivacyWhat -->

<!-- zdroj: app:src/ui/table-view/table-export.ts tableCsvField (neutralizace vzorců), buildExportTable, buildTableCsv (BOM, ;, CRLF, pokračovací řádky, sloupec Svazek), fileNamePart, tableCsvFileName (csv | xlsx) · table-xlsx.ts buildTableXlsx (řádky 1–3, merges, outline sloupců za ukotvenou částí, pokračovací řádky outline 1, freeze, errorFill/warningFill + findingsComment jen chyba a k ověření, href), xlsxNumber (COUNT_COLUMNS, věk ^\d+$, procento) · src/xlsx.ts (ignoredErrors numberStoredAsText, styl @ pro text) · table-viewbar.ts exportForm (Formát, Řádky: Zobrazené / Všechny bez filtru jen s filtrem nebo hledáním) · table-ui.ts tableExportNow (unfiltered: všechny řádky typu v řazení, stale ven) · strings.ts table.export, exportFormat, exportRows, exportCsv, exportXlsx, exportAll, exportShown, exportFilterNote, exportUnfiltered.*, exportWhat.*, exportWhatAll.*, exportFile, exportDownload, exportDownloadXlsx, csvUnionCol, csvUnionOf, exportedToast · commity 2368683b, 5a67797b, 4308633b, e0ce4ec2, ebc1542f, e5b97725 · dirigent:prace/1110-app-tabulka-p2, 1110-app-tabulka-opravy -->

<a id="A6.7.10"></a>
### A6.7.10 Ereignisse in Zeilen

Die Ereignistabelle hat eine Zeile für jedes Ereignis des Stammbaums: wer, wann, wo, in welchem Alter und wer dabei
war.

- **Was eine Zeile ist:**
  - jedes Ereignis einer Person (Taufe, Beruf, Wohnort, Militärdienst …) und jedes Ereignis eines Paares;
  - Geburt und Tod aus den Angaben der Person, wenn dazu etwas erfasst ist (Datum, Ort, Adresse, Quelle; beim Tod
    auch die Ursache oder das Alter);
  - die Heirat einer Verbindung: bei einer Ehe immer, bei einer anderen Beziehung („Beginn der Beziehung“) nur mit
    einer erfassten Angabe; die Scheidung („Ende der Beziehung“), wenn die Verbindung geschieden ist oder ihr Ende
    erfasst ist.
- **Ein gemeinsames Ereignis** (Wohnort, Volkszählung, Militärdienst, Auswanderung, Einwanderung, Einbürgerung, eigenes Ereignis),
  das bei mehreren Personen gleich erfasst ist, ist eine Zeile mit allen diesen Personen. Gleich heißt gleiche Art,
  gleiches Datum, gleicher Ort, gleiche Adresse, Notiz und Quellen; das Datum muss erfasst sein und dazu ein Ort oder
  eine Quelle. Taufe, Beruf oder Titel gehören immer nur einer Person.
- **Ab App 3.28.0:**
  - ein gemeinsames Ereignis ([A10.1](A10-shared-events.md#A10.1)) ist eine Zeile mit allen seinen Personen, auch
    wenn seine Kopien abweichen. Gleiche Kopien ohne gemeinsames Ereignis (ältere Daten) werden weiter nach ihren
    Angaben zu einer Zeile verbunden; das ist nur eine Ansicht, eine Bearbeitung geht in eine Kopie;
  - die Zelle der Personen hat eine Anzahl („N Personen“). Das Alter zeigt das Alter jeder Person („42 · 38“) mit
    dem Tooltip „Alter laut Eintrag · je Person“; weichen die Kopien ab, hat die Zelle „weicht bei N ab“
    ([A10.3](A10-shared-events.md#A10.3));
  - eine Bearbeitung von **Datum** oder **Ort** direkt in der Zelle ändert alle Kopien des gemeinsamen Ereignisses
    („{Feld}: bei N Personen geändert ({Ereignis}).“), ein Schritt **Rückgängig**.
- **Spalten** in den Gruppen **Ereignis** · **Beteiligte** · **Quelle**:
  - **Art**, **Person oder Paar** (beim Paar zuerst der Blutsverwandte der Hauptperson), **Datum**, **Ort**;
  - **Alter beim Ereignis** wie anderswo ([A6.7.3](#A6.7.3)); bis zu einem Jahr aus genauen Daten in Tagen
    („12 T.“); bei mehreren Personen das Alter jeder in der Reihenfolge der Namen („–“ unbekannt); bei der Geburt
    **Trifft nicht zu**;
  - **Angabe**: der Wert des Ereignisses (Beruf, Titel), sonst die Ursache; beim Tod die Todesursache;
  - **Paten**, **Trauzeugen**, **Amtsperson**, **Weitere Anwesende**: die Beteiligten nach Rolle; eine Person des
    Stammbaums ist ein Link;
  - **Quelle**: die zitierten Quellen „Titel, Signatur“, mehrere durch Semikolon getrennt; **Verlässlichkeit** der
    Angabe.
- **Ab App 3.36.0:** die Spalte **Notiz** in der Gruppe **Ereignis** zeigt die Notiz des Ereignisses (zum Beispiel
  den Haushalt bei einer Volkszählung); in der Standardansicht ist sie nicht. Bei Beruf und Titel ist die Notiz der
  Wert in der Spalte **Angabe** und die Zelle **Notiz** ist leer. Eine Bearbeitung der Zelle ändert jede Kopie eines
  gemeinsamen Ereignisses, wie bei **Datum** und **Ort**.
- **Chips:** **Geburten und Taufen** (auch Geburten aus den Angaben der Person), **Heiraten** (auch Verlobung,
  Aufgebot, Erlaubnis, Vertrag), **Sterbefälle und Begräbnisse** (auch Einäscherung, ab App 3.40.0 auch
  Exhumierung), **Andere Ereignisse**, **Ohne Quelle**.
- **Filter nach Beteiligten:** ein Klick auf den Namen eines Beteiligten bietet „Filter: Pate …“ an (bei einer Person
  des Stammbaums auch **Person öffnen**). Der Filter ist der Chip „Pate: … ×“ (Zeuge, Amtsperson, Anwesend) und
  ersetzt den vorigen Filter nach Beteiligten. Eine Person des Stammbaums wird nach der Person gesucht, ein
  geschriebener Name nach den Buchstaben ohne Rücksicht auf Groß- und Kleinschreibung, diakritische Zeichen und
  Leerzeichen.
  **Ab App 3.30.0** beginnt das Menü (auch das Panel von unten auf dem Telefon und einem Touch-Gerät) eines
  Beteiligten, der eine Person des Stammbaums ist, mit dem Eintrag **Zu {Name} wechseln**: ein Sprung zu seiner Zeile
  in der Personentabelle ([A6.7.16](#A6.7.16)). Die Namen in der Spalte **Person oder Paar** bleiben, wie sie waren.
- **Ein Pate, der immer wieder auftaucht** ([A5.5](A5-tree-check.md#A5.5)), steht in der Zelle des Beteiligten als
  **Spur**.
- **Bedienung:** die vorgegebene Ansicht **Alle Ereignisse**; die Zeilenaktionen ([A6.7.8](#A6.7.8)) betreffen die
  erste Person der Zeile. **Bearbeiten…** öffnet beim Ereignis einer Person die Bearbeitung der Person bei diesem
  Ereignis (beim gemeinsamen bei der ersten Kopie), bei Geburt und Tod die Bearbeitung der Person, beim Ereignis
  eines Paares dessen Dialog, bei Heirat und Scheidung die Beziehungen der Person in dieser Verbindung.
- **Grenzen:** Platzhalterpersonen haben keine Zeilen; Geburt und Tod ohne erfasste Angabe haben keine Zeile.
- **Gilt seit:** App 3.27.0; 3.28.0: eine Volkszählung bei einer Person ist ein gemeinsames Ereignis, ein
  gemeinsames Ereignis ist eine Zeile; 3.30.0: **Zu … wechseln** im Menü eines Beteiligten

<!-- zdroj 3.36.0: app:88f48b73 src/ui/table-view/table-columns.ts:1052 evNote, eventNoteCell (eventValueIsOnTag → prázdná), úprava všech kopií · strings.ts table.cols.evNote · dirigent:spec/166 B-N1 -->
<!-- zdroj: app:src/ui/table-view/table-events.ts buildEventRows (narození/úmrtí jen se zapsaným údajem, weddingRow: manželství vždy kromě marriageUnrecorded, partnersStart jen se zápisem; divorceRow), SHARED_TYPES (od 3.28.0 i census, app:34b2174c), shareKey (typ, vlastní název, datum, místo, adresa, poznámka, prameny; datum a místo nebo pramen), mergeParticipants, eventEditTarget, MARRIAGE_COUPLE_TYPES · table-columns.ts EVENT_COLUMNS, eventPersons (pokrevní první), eventAgeCell, eventAge (dny < 366), eventValueCell, eventSourceCell, eventPill, DEFAULT_VIEWS.events · table-filter.ts EVENT_CHIP_ORDER, EVENT_KIND_CHIPS, lifeCategory, participantChip, eventHasParticipant (foldName), setParticipantFilter · table-ui.ts tableNameAction, tableRowAction (event → editTableEvent) · table-checks.ts PARTICIPANT_ROLE, recurring (recurringGodparent v buňkách účastníků) · 3.28.0: app:80c2ffb9 table-events.ts (shareId → jeden řádek, bez shareId odhad podle shareKey), strings.ts table agePerPerson, sharedDiffers, events.sharedCellChanged · strings.ts table.rows.events, group.event, participants, source, col.ev*, godparents, witnesses, officiants, others, chip.ev*, chipParticipant.*, filterParticipant.*, evKind.*, ageDays, viewName.events · commity 8de751c2, 63ed9def · spec 073 §14.1 · dirigent:prace/1110-app-tabulka-p2 · 3.30.0: app:0b833e3d table-ui.ts tableNameAction (goTo první, i v listu isPhoneBar | isCoarsePointer; jména Osoba nebo pár beze změny), strings.ts table.link.goTo · spec 103 rozhodnutí D6 c -->

<a id="A6.7.11"></a>
### A6.7.11 Quellen in Zeilen

Die Quellentabelle hat eine Zeile für jede Quelle des Stammbaums (**Aktionen → Quellen**,
[A3.1](A3-evidence-in-the-app.md#A3.1)) und sagt, wie viel die Quelle im Stammbaum belegt.

- **Spalten** in den Gruppen **Quelle** · **Verwendung**:
  - **Titel**, **Archiv**, **Signatur**, **Folio/Seite**, **Bild**, **Weitere Fundstelle**
    ([A3.9](A3-evidence-in-the-app.md#A3.9)), **Online** (die Adresse der Quelle, sonst die Seite ihres ersten
    Auszugs, ohne `https://`; eine Webadresse ist ein Link ↗ in ein neues Fenster, nur http und https; eine ohne
    Schema geschriebene („www.…“) öffnet sich über https; ein Klick auf den Link ändert die Auswahl der Zeile nicht);
  - **Personen**: wie viele Personen eine Angabe haben, die die Quelle zitiert; eine Angabe der Verbindung belegt
    beide Partner;
  - **Angaben**: wie viele Angaben die Quelle zitieren. Eine Angabe ist eine Liste von Zitaten: das Zitat der Person,
    Geburt, Tod, jedes Ereignis der Person, Heirat, Scheidung und jedes Ereignis des Paares;
  - **Von der Forschung gelesen**: wie viele Leser die Abschrift gelesen haben („1 Leser“, „2 Leser“: ein Mensch in
    der App und die Forschung), sonst „nein“;
  - **Abschrift**: ja / nein; im Katalog der Spalten gibt es auch **Datum des Eintrags**.
- Vorgegebene Spalten: **Titel**, **Archiv**, **Signatur**, **Folio/Seite**, **Bild**, **Weitere Fundstelle**,
  **Online**, **Personen**, **Angaben**. **Von der Forschung gelesen** und **Abschrift** gibt es nur im Panel
  **Spalten**.
- Eine ältere Quelle hat die ganze Fundstelle in **Weitere Fundstelle** und die neuen Zellen leer. **Signatur**,
  **Folio/Seite** und **Bild** werden natürlich sortiert (9 vor 10, 57–58 nach 34), leere in beiden Richtungen am
  Ende; gefiltert werden sie als Text.
- Über der Tabelle kann das Angebot **Nach Vorschlag aufteilen…** stehen ([A3.9.1](A3-evidence-in-the-app.md#A3.9.1)).
- Zitate von Platzhalterpersonen und Quellen einer Geschichte werden nicht gezählt.
- **Chips:** **Ohne Person** (keine Person zitiert sie), **Ungelesen**, **Mit Abschrift**, **Online** (wie die Spalte
  **Online**, auch mit einer Adresse ohne `https://`).
- **Bedienung:** die vorgegebene Ansicht **Alle Quellen**. An der Zeile **Quelle öffnen** und **Bearbeiten…**; **Im
  Baum zeigen** gibt es hier nicht.
  - **Quelle öffnen** öffnet den Quellenbetrachter (Ausschnitte, Zitate; darin **Bearbeiten**, wenn sich der Stammbaum
    ändern lässt).
  - **Bearbeiten…** (auch Doppelklick, auf dem Telefon **Bearbeiten…** im Panel der Zeile) öffnet direkt die
    Bearbeitung der Quelle, dieselbe wie in der Quellenverwaltung.
  - Nach dem Schließen ist die Tabelle, wie sie war: Auswahl, Bildlaufposition und aktive Zelle. Die
    Quellenverwaltung (**Aktionen → Quellen**) öffnet sich weiter aus dem Menü.
  - Bis App 3.29.0 öffneten **Quelle öffnen** und **Bearbeiten…** die Quellenverwaltung bei dieser Quelle.
- **Grenzen:** in einem schreibgeschützten (auch gesperrten) Stammbaum wird die Quelle nur angezeigt, ohne
  Bearbeitung.
- **Gilt seit:** App 3.27.0; **Signatur**, **Folio/Seite**, **Bild** und **Weitere Fundstelle** (früher **Buch,
  Signatur, Folio**) ebenfalls 3.27.0; Quellenbetrachter und direkte Bearbeitung 3.30.0

<!-- zdroj: app:a97de984 table-columns.ts:898-901 srcSig/srcFolio/srcImageNo, :1026 DEFAULT_VIEWS.sources, přirozené řazení · 8dd21adf table-bar.ts nabídka rozdělení · app:src/ui/table-view/table-sources.ts sourceUsage (PERSON_CITATION_FIELDS, události, PARTNERSHIP_CITATION_FIELDS pro oba partnery, bez zástupných, ne příběh), buildSourceRows (katalog data.sources), sourceReaders (readBy user/research/both) · table-columns.ts SOURCE_COLUMNS, urlCell, shortUrl, readersCell, DEFAULT_VIEWS.sources · table-filter.ts SOURCE_CHIP_ORDER (srcNoPerson persons 0, srcUnread, srcTranscript, srcOnline safeHttpUrl) · table-grid.ts rowTail (source: open + edit) · table-ui.ts tableRowAction (source → openTableSource), openTableSourceId (zamčený strom → showSourceViewer readOnly; od 3.30.0 app:05e24806: bez edit → showSourceViewer, s edit → showEditSourceModal, jen ke čtení → prohlížeč, focusTableAfterSource) · strings.ts table.rows.sources, group.source, group.use, col.src*, chip.src*, readers, act.openSource, viewName.allSources, sources.readBy.* · commity 1a3a49f1, 3cf69ffa · spec 073 §14.2 · dirigent:prace/1110-app-tabulka-p2 · odkaz a čip Online: safeWebUrl (http/https, www. → https, rel noopener noreferrer), commit 7e648e24 (T54 F10, F11) -->

<a id="A6.7.12"></a>
### A6.7.12 Quellenangaben und Paten in der Personentabelle

Die Personentabelle hat Spalten, die zeigen, aus welcher Quelle Geburt, Heirat und Tod stammen und wer Pate war.

- **Quellenangaben** (Gruppe **Quellen**): **Geburt: Archiv**, **Geburt: Signatur**, **Geburt: Folio/Seite**,
  **Geburt: Bild**, **Geburt: weitere Fundstelle**, **Geburt: URL** und dasselbe für **Heirat** und **Tod**, in dieser
  Reihenfolge; vorgegeben sind sie nicht. Die Zelle zeigt den Wert der ersten zitierten Quelle; weitere Quellen stehen
  in der Schaltfläche „+N“. Eine ältere Quelle hat die ganze Fundstelle in **… weitere Fundstelle**. Die Blase
  **Weitere Quellenangaben**, das Panel einer Quellenzeile auf dem Telefon und die Spalte der Quelle in der
  Ereignistabelle nennen auch Signatur, Folio und Bild. Eine Webadresse in der Spalte **… URL** ist ein Link in ein neues Fenster,
  wie in der Spalte **Online** ([A6.7.11](#A6.7.11)).
  - Geburt nimmt die Zitate der Geburt, dann der Ereignisse Geburt und Taufe; Tod die Zitate des Todes, dann der
    Ereignisse Tod, Begräbnis und Einäscherung; Heirat die Zitate der Verbindung (bei einer Unterzeile der
    Verbindung die dieser Verbindung). Jede Quelle einmal.
  - Quellen aus der Herkunft einer Angabe in der Forschung werden nicht gezählt, nur Zitate in den Daten.
  - Bei einer lebenden Person haben die Spalten des Todes **Trifft nicht zu**.
  - Sortiert und gefiltert wird nach der ersten Quelle.
- **Ab App 3.27.0:** Spalten für Signatur, Folio/Seite, Bild und weitere Fundstelle (**… Signatur** zeigte früher die
  ganze Fundstelle).
- **Paten** (Gruppe **Geburt und Taufe**): die Paten der Ereignisse Geburt und Taufe, jeder einmal; eine Person des
  Stammbaums ist ein Link. Ein Pate, der immer wieder auftaucht ([A5.5](A5-tree-check.md#A5.5)), hat in der Zelle
  das Zeichen **Spur**.
- **Bedienung:** die Spalten werden einzeln im Panel **Spalten** eingeschaltet ([A6.7.2](#A6.7.2)). Ein Klick auf
  „+N“ öffnet die Blase **Weitere Quellenangaben** (auf dem Telefon ein Panel von unten); ein Klick auf eine Quelle
  darin öffnet den Quellenbetrachter (darin **Bearbeiten**), bis App 3.29.0 die Quellenverwaltung. Nach dem
  Schließen ist die Tabelle, wie sie war.
- **Gilt seit:** App 3.27.0; Quellenbetrachter 3.30.0

<!-- zdroj: app:src/ui/table-view/table-sources.ts factCitations (narození: birthSourceIds + birth/baptism; úmrtí: deathSourceIds + death/burial/cremation; sňatek: sourceIds svazku; neznámé id ven, každý jednou) · table-columns.ts citeCell (první pramen, moreSources), bArch…dUrl (group sources, unionScoped, deathOnly → naCell), godparentsCell (group birth), personGodparents · table-checks.ts personRecurring (sloupec godparents) · table-grid.ts moreCitesHtml · table-ui.ts showTableCites, openTableSourceId (od 3.30.0 prohlížeč pramene, app:05e24806) · strings.ts table.col.bArch…dUrl (bUrl „Narození: URL“, commit 7e648e24, T54 F10); 3.27.0: a97de984 bSig/bFolio/bImage/bRef…dRef, table-bubble.ts, table-events source text, godparents, moreCites, citesTitle · commity 208d8b92, 21a132c1 · spec 073 §14.3, §14.5 · dirigent:prace/1110-app-tabulka-p2 (citace: jen citace v datech, ne FactReliability.sourceIds) -->

<a id="A6.7.13"></a>
### A6.7.13 Zeichen in den Zellen

Übersicht über alles, womit die Tabelle eine Zelle oder eine Zeile kennzeichnet. Die Legende **Zeichen ⓘ** rechts
über der Tabelle (Blase „Zeichen in den Zellen“, auf dem Telefon ein Panel von unten) zeigt die ersten zwei Tabellen:
vier Stufen eines Befunds und fünf Arten eines Werts; in einem Stammbaum aus der Forschung auch die dritte, die
Zeichen der Forschung.

**Befunde der Prüfung** ([A6.7.5](#A6.7.5)). Das Zeichen steht am Ende der Zelle hinter dem Wert; ein Klick auf eine
Zelle mit Befund öffnet die Blase des Befunds.

| Zeichen | Wie es aussieht | Was es bedeutet (Legende) | Wo es erscheint |
|---|---|---|---|
| **Fehler** | ein voller roter Kreis mit weißem „!“; die Zelle rötlich hinterlegt | „Die Angaben widersprechen sich.“ | die Zelle der Angabe, die der Befund betrifft; **Befunde**, **Höchste Stufe**; eine eingeklappte Gruppe |
| **zu prüfen** | ein volles bernsteinfarbenes Quadrat mit abgerundeten Ecken und „?“; die Zelle bernsteinfarben hinterlegt | „Ein ungewöhnlicher Wert, der geprüft werden sollte.“ | wie Fehler |
| **Spur** | ein kleiner leerer grauer Ring; die Zelle nicht hinterlegt | „Eine Spur für die Forschung, kein Fehler.“ | wie Fehler; ein Pate, der immer wieder auftaucht ([A6.7.10](#A6.7.10), [A6.7.12](#A6.7.12)) |
| **ungewöhnlich** | ein grauer leerer Stern „☆“; die Zelle nicht hinterlegt | „Ein als „Kein Fehler“ markierter Befund.“ | die Zelle der Angabe; **Ungewöhnlich, geprüft**; **Höchste Stufe**, wenn alle Befunde der Person markiert sind |

- Kreis und Quadrat unterscheiden sich in Form und Zeichen, nicht nur in der Farbe. Ein Bildschirmleser liest das
  Zeichen als Stufe und Text des Befunds vor.
- **Befunde** hat das Zeichen der höchsten Stufe hinter der Anzahl; **Höchste Stufe** hat es vor dem Wort. Eine Person
  ohne Befund hat in der Spalte **Befunde** eine blasse „0“.
- Eine eingeklappte Gruppe von Spalten (schmaler Streifen) zeigt das höchste Zeichen aus ihren Zellen.

**Arten eines Werts.** Keine davon ist ein Befund.

| Zeichen | Wie es aussieht | Was es bedeutet (Legende) | Wo es erscheint |
|---|---|---|---|
| **unsicheres Datum** | das Datum gepunktet unterstrichen; das Wort **um**, **vor** oder **nach** in kleinerer grauer Schrift vor dem Datum | „Etwa, vor, nach oder ein Zeitraum; kein Befund.“ | Spalten der Daten ([A6.7.3](#A6.7.3)) |
| **Verlässlichkeit** | der Name der Stufe in Grau (in der Legende **Bestätigt**): **Bestätigt**, **Belegt**, **Wahrscheinlich**, **Möglich**, **Aus dem Stammbaum**, **Hinweis**, **Ohne Quelle** | „In den Spalten Verlässlichkeit und Forschung; bei Verbindungen in der Gruppe Heirat, bei Ereignissen in der Gruppe Quelle.“ | **Verlässlichkeit Name**, **Verlässlichkeit Geburt**, **Verlässlichkeit Tod**, **Verlässlichkeit Heirat** (Personen, Verbindungen), **Verlässlichkeit** (Ereignisse); Stufen: [S7.1](S7-reliability-and-verification.md#S7.1) |
| **Ersatzwert** | die Abkürzung **get.** oder **begr.** in einem kleinen Rahmen vor dem Wert, der Wert kursiv; Hinweis „Taufe, Geburt unbekannt“, „Begräbnis, Tod unbekannt“ | „Taufe statt Geburt, Begräbnis statt Tod.“ | Datum und Ort von Geburt und Tod ([A6.7.3](#A6.7.3)) |
| **berechnet** | graue Schrift; „≈ 67“ eine Schätzung, „28–29“ ein Bereich | „Ein Bereich aus ungenauem Datum, ≈ aus einer Schätzung.“ | Alter, Abweichung des angegebenen Alters, Dauer der Verbindung, Anzahlen, Generation, Vollständigkeit; am Spaltenkopf „Berechnet aus: …“ |
| **trifft nicht zu** | „–“ in grauer Kursivschrift, in der Legende ebenso; Hinweis „Trifft nicht zu“ | „Betrifft die Person nicht.“ | der Tod bei einer lebenden Person (bei **Vollständigkeit Sterbefall** „lebt“), das Alter des Vaters oder der Mutter ohne erfassten Elternteil, die Spalten der Verbindung bei einer Person ohne Verbindung, die Zellen der Heirat bei einer Verbindung ohne Heirat (Hinweis „Trifft nicht zu: Verbindung ohne Heirat“, [A6.7.4](#A6.7.4)), **Alter beim Ereignis** bei der Geburt |

- In den Spalten **Verlässlichkeit …** wird von **Bestätigt** bis **Ohne Quelle** in der Reihenfolge aus der Tabelle
  sortiert.

**Zeichen der Forschung** ([A6.7.14](#A6.7.14)), nur in einem Stammbaum aus der Forschung. Der Kreis der Forschung hat
einen Rand, so dass er sich auch ohne Farbe vom Kreis des Fehlers (ohne Rand) und vom Quadrat „zu prüfen“
unterscheidet. Die Legende ergänzt: „Ein Kreis mit Rand steht für die Forschung. ! und ? der Forschung stehen nur in
den Spalten Forschung, an einer Angabe nur ≠.“

| Zeichen | Wie es aussieht | Was es bedeutet (Legende) | Wo es erscheint |
|---|---|---|---|
| **wartet** | ein voller bernsteinfarbener Kreis mit Rand und „!“ | „Die Forschung wartet auf eine Entscheidung.“ | **Forschung**, **Wartet auf Entscheidung** |
| **wartet auf andere** | ein leerer bernsteinfarbener Ring mit „!“ | „Eine Antwort von außen steht aus (Brief, Archiv); zu entscheiden gibt es nichts.“ | **Forschung**, **Wartet auf Entscheidung** |
| **Widerspruch** | ein voller bernsteinfarbener Kreis mit Rand und „≠“ | „Die Quellen stimmen nicht überein. Das ist kein Fehler in den Daten: Es geht darum, welcher Quelle man folgt.“ | vor dem Wert in der Zelle der Angabe (ohne Hinterlegung, ein Klick öffnet die Widersprüche); **Forschung**, **Widersprüche** |
| **Frage** | ein voller bernsteinfarbener Kreis mit Rand und „?“ | „Eine offene Frage oder eine Hypothese.“ | **Forschung**, **Hypothesen** |
| **Agent** | ein sich drehender Bogen (bei reduzierter Bewegung steht er still) | „Der Agent arbeitet gerade an der Person (nur beim Verfolgen).“ | **Forschung**, **Agent**; am Namen der Person ein senkrechter Balken von 3 px |
| **fertig** | „✓“ | „Der Agent hat die Arbeit beendet (4 s lang).“ | hinter dem Namen, **Agent** |

- In der Spalte **Forschung** hat eine Person in der Warteschlange des Agenten einen grauen Punkt „·“ mit „in der
  Warteschlange“; „+2“ hinter dem Zeichen sind weitere Arten von Signalen. Neu aus der Forschung hat in seiner Spalte
  den Punkt „•“.
- Eine Spalte, die nur beim Verfolgen der Forschung einen Wert hat, hat ohne Verfolgen „–“ mit dem Etikett „live“
  (Hinweis „Nur beim Verfolgen der Forschung“). Ab App 3.27.0 nur dann, wenn auch die Brücke der Forschung nicht
  antwortet ([A6.7.14](#A6.7.14)).

**Weitere Zeichen** (die Legende zeigt sie nicht):

| Zeichen | Wie es aussieht | Was es bedeutet | Wo es erscheint |
|---|---|---|---|
| „…“ | drei blasse Punkte; Hinweis „Prüfungen laufen…“ | die Prüfung des Stammbaums läuft noch | **Befunde**, **Höchste Stufe**, **Ungewöhnlich, geprüft** |
| „◌ Prüfungen laufen…“ | ein leerer Ring und Text rechts über der Tabelle | dasselbe für die ganze Tabelle; die Chips der Befunde warten noch | über der Tabelle, neben **Zeichen ⓘ** |
| Prozent mit Balken | eine Zahl und ein kurzer Balken, dessen gefüllter Teil der Wert ist | Vollständigkeit ([A6.7.4](#A6.7.4)) | Spalten **Vollständigkeit …** |
| fette Zahl, „–“ | in der Abdeckungszeile | Abdeckung unter 50 % (bei den Spalten der Vollständigkeit ein Durchschnitt unter 50 %); „–“ eine Spalte ohne eine Zelle, die sie betreffen würde | **Abdeckungszeile** ([A6.7.4](#A6.7.4)) |
| „+2“ | eine Zahl in einem ovalen Rahmen hinter dem ersten Zitat | weitere zitierte Quellen; ein Klick öffnet **Weitere Quellenangaben** | Quellenangaben zu Geburt, Heirat, Tod ([A6.7.12](#A6.7.12)) |
| „↗“ | hinter einer unterstrichenen Webadresse | ein Link in ein neues Fenster | **Online**, Quellenangaben „… URL“ ([A6.7.11](#A6.7.11), [A6.7.12](#A6.7.12)) |
| Umriss der Zelle | ein dünner Umriss von 1 px | die aktive Zelle ([A6.7.15](#A6.7.15)) | eine Zelle der ausgewählten Zeile |
| Textcursor | beim Überfahren mit der Maus | die Zelle lässt sich an Ort und Stelle bearbeiten ([A6.7.15](#A6.7.15)) | bearbeitbare Zellen |
| ●○, ●● | ein oder zwei volle Punkte vor „1 Leser“, „2 Leser“; Hinweis, wer die Abschrift gelesen hat | wie viele Leser die Abschrift gelesen haben | **Von der Forschung gelesen** ([A6.7.11](#A6.7.11)) |
| „12 T.“ | eine Zahl mit „T.“ | ein Alter bis zu einem Jahr in Tagen | **Alter beim Ereignis** ([A6.7.10](#A6.7.10)) |
| ▾, ▸ | ein Dreieck vor dem Namen | die Verbindungen der Person aufgeklappt, zugeklappt ([A6.7.1](#A6.7.1)) | **Vollständiger Name** einer Person mit zwei und mehr Verbindungen |
| „3 Verbindungen“ | bei einer zugeklappten Person in einem ovalen Rahmen hinter dem Namen; bei einer aufgeklappten in der Spalte **Partner** in grauer Kursivschrift | die Zahl der Verbindungen der Person | Zeile der Person |
| „└ Verbindung 2 von 3“ | eine eingerückte Unterzeile | eine Verbindung der Person | Unterzeile der Verbindung |
| „2 Verbindungen außerhalb des Filters · zeigen“ | eine Schaltfläche in einer eingerückten Zeile | Verbindungen, die dem Filter nicht entsprechen; gezeigte sind abgeschwächt | unter den Unterzeilen der Verbindungen |
| „passt nicht mehr“ | die ganze Zeile blass, Text kursiv am Ende | die Zeile entspricht nach einer Bearbeitung dem Filter nicht mehr ([A6.7.8](#A6.7.8)) | bis zur nächsten Änderung der Sortierung, des Filters oder der Ansicht |
| Hervorhebung | hinterlegte Schrift des Treffers | ein Treffer der Suche ([A6.7.6](#A6.7.6)) | sichtbare Spalten |
| ↑, ↓ (↑1, ↓2) | ein Pfeil im Spaltenkopf, mit Nummer bei mehreren Schlüsseln | Richtung und Reihenfolge des Schlüssels der Sortierung ([A6.7.6](#A6.7.6)) | Spaltenkopf |
| −, + | ein Zeichen beim Namen der Gruppe | eine Gruppe von Spalten einklappen, ausklappen ([A6.7.2](#A6.7.2)) | Zeile der Gruppen über dem Spaltenkopf |

- **Grenzen:** der CSV-Export trägt weder Zeichen noch Farben; XLSX trägt nur die Hinterlegung und den Kommentar bei
  Fehler und zu prüfen ([A6.7.9](#A6.7.9)).
- **Bedienung:** **Zeichen ⓘ** rechts über der Tabelle.
- **Gilt seit:** App 3.27.0

<!-- zdroj: app:src/ui/table-view/table-grid.ts MARK_GLYPH (error „!“, warning „?“, info prázdný, unusual „☆“), markHtml (role img, aria-label úroveň: text), cellClasses (aggregate, na, computed, uncertain, subst, ghost, issue), cellText („–“), cellInner (značka za hodnotou; u čísla vpravo za, jinak před slovem), moreCitesHtml „+N“, cellValueCore (tv-comp proužek 30 px, tv-subst, tv-qual), linkHtml „ ↗“, readersHtml (fs-dots), nameCell (▾/▸, tv-unions-pill unionsN, └ unionKofN, hiddenUnions), sort mark ↑/↓ s číslem, tv-group-toggle −/+ · table-bubble.ts legendHtml (4 značky + uncertain „1890–1892“, reliability ✓, subst křt., computed „≈ 67“, na „–“) · table-bar.ts createStatus (◌ checksRunning, legenda „Značky ⓘ“) · table-columns.ts checksPendingCell („…“ ghost), findingsCell („0“ ghost), topSeverityCell, unusualCell (☆), pillCell + reliabilityText + RELIABILITY_RANK (human, proven, probable, possible, import, lead, none), readersCell (dots [true, n > 1]), naCell (relD, fAge, mAge, unionScoped bez svazku, evAge narození), eventAge (ageDays) · table-subrows.ts aggregate „n svazků“ · table-checks.ts bandSeverity · table-coverage.ts LOW pod 50 % · index.html CSS .tv-mark--error (kolečko 16 px, --danger), --warning (čtverec radius 3px, --warning), --info (kroužek 10 px, okraj --text-faint), --unusual, .tv-cell--error/--warning (danger-soft, warning-soft), --uncertain (dotted), --na (kurzíva), --computed, .tv-subst, .tv-cites-more, .tv-row.is-stale, .tv-stale-note, mark.tv-hit · strings.ts table.legend, legendTitle, legendKind.*, legendText.*, sev.*, subst.*, qual.*, na, living, checksRunning, moreCites, citesTitle, readers, ageDays, unionsN, unionKofN, hiddenUnions, staleRow, col.relN/relB/relD/relW/evRel, reliability.human/proven/import/none, factStatus.probable/possible/lead · app f34d41e1 · Milan 10. 11. (dirigent:prace/1110-doc-tabulka-znacky bod 1) · pořadí stupňů podle RELIABILITY_RANK (Z rodokmenu před Vodítko), dirigent:prace/_drobnosti/doc.md · značky výzkumu: table-grid.ts RESEARCH_GLYPH (wait „!“, ext „!“, conf „≠“, q „?“, agent oblouk, done „✓“, queue „·“, new „•“), researchMarkHtml, conflictMarkHtml (≠ před hodnotou) · index.html .tv-rmark--wait/conf/q (kolečko 16 px, --signal-warn, lem box-shadow), --ext (prázdný kroužek), --agent (agSpin, prefers-reduced-motion), --done, .tv-agent-bar (3 px) · strings.ts table.res.legendName, legendText, legendNote, liveTag, liveOnly · aktivní buňka a kurzor: commity 05d9a9ab, be9ca8cd · spec 073 §16.3, U7 -->

<a id="A6.7.14"></a>
### A6.7.14 Die Forschung in der Tabelle

In einem Stammbaum aus der Forschung ([S1](S1-connecting-app-and-research.md)) zeigt die Tabelle auch, was die
Forschung über die Personen weiß: was auf Entscheidung wartet, Widersprüche der Quellen, Hypothesen, die Arbeit des
Agenten, die Linien und den Austausch mit dem Stammbaum. In den Stammbaum schreibt sie nichts.

- **Spalten der Personen** (Gruppe **Forschung**, standardmäßig ausgeblendet; das Kästchen **alle** schaltet
  **Forschung**, **Wartet auf Entscheidung**, **Widersprüche**, **Hypothesen** und **Agent** ein):

  | Spalte | Was sie zeigt |
  |---|---|
  | **Forschung** | das dringendste Signal der Person in der Reihenfolge wartet › Widerspruch › Frage oder Hypothese › Agent › in der Warteschlange; „+n“ weitere Arten |
  | **Wartet auf Entscheidung** | die Anzahl und der erste Eintrag; beim Warten auf andere „von außen: …“ (Brief gesendet, Anfrage in der Familie …) |
  | **Widersprüche** | die Zahl der offenen Widersprüche und die Angaben („· Geburt, …“); „· in der App entscheidbar“, wo das geht ([S2](S2-edits-from-the-app.md)) |
  | **Hypothesen** | die Zahl der offenen Hypothesen; „vom Agenten entschieden“ |
  | **Forschungsaufgaben** | die Aufgaben der Person in der Warteschlange („2 · nächste Nr. 3 in der Warteschlange“, „1 · läuft gerade“) |
  | **Agent** | „arbeitet: {Aufgabe}“, „in der Warteschlange“, „fertig“ |
  | **Forschungslinie** (bis App 3.29.0 **Linie**) | der Platz der Person zwischen den Linien (unten) |
  | **Materialien**, **Baum endet hier**, **Gesucht, nichts gefunden**, **Austausch mit der Forschung**, **Ursprünglich im Stammbaum**, **Geschichte**, **Wo es bearbeitet wird**, **Neu aus der Forschung**, **Verfügbarkeit der Quellen**, **Pfarrei (Forschung)**, **Geschätzte Geburt** | was die Forschung über die Materialien der Person weiß, über den Rand des Stammbaums, über den Austausch mit dem Stammbaum, über Quellen und Orte |

- **Verbindungen:** **Forschungs-ID** (F…), **Forschungslinie** (nach dem Partner aus der Linie), **Agent** („arbeitet
  am Paar: …“) und **Widersprüche** (Widersprüche zu Heirat und Scheidung bei beiden Partnern). **Quellen:**
  **Forschungs-ID** (S…) und **Scan**: „auf dem Rechner der Forschung“, „Scan fehlt auf dem Rechner der Forschung“
  (hervorgehoben), „online (Archiv)“.
- **Forschungslinie:** in einer Linie (der Partner einer Person aus der Linie „· Partner“; ein zur Linie hinzugefügter
  Seitenzweig gehört zu dieser Linie), „Seitenzweig: {Name}“, „Insel“, „außerhalb der Linien“. **Außerhalb der
  Linien** sind nicht zu einer Linie hinzugefügte Seitenzweige, Inseln und die übrigen
  ([R2.3](R2-lines-and-queue.md#R2.3)). Die Linien nimmt die Tabelle live aus der Forschung, sonst aus der Datei der
  Forschung; sortiert wird in der Reihenfolge der Linien der Forschung, dann Zweige, Inseln und außerhalb der Linien,
  darin nach der Generation. Die Spalte und die Chips der Linien gibt es nur bei einer Forschung mit Linien.
- **Widerspruch an einer Angabe:** die Zelle einer Angabe mit offenem Widerspruch der Quellen hat vor dem Wert „≠“,
  ohne Hinterlegung. Ein Klick auf „≠“ öffnet die Blase mit den Widersprüchen; ein Bildschirmleser liest „{Wert},
  Widerspruch der Quellen: {Angabe}“. Die Zeichen „!“ und „?“ der Forschung stehen nur in den Spalten der Forschung
  ([A6.7.13](#A6.7.13)).
- **Chip Forschung ▾:** ein Chip mit einem Menü in den Abschnitten **Signale**, **Linien**, **Austausch, Quellen und
  Orte**, **Weitere Filter der Forschung** und **Neu aus der Forschung**; „Eine Auswahl öffnet den Block Forschung in
  der Leiste.“ Chips: **Wartet auf Entscheidung**, **Mit Widerspruch**, **Mit offener Frage**, **Agent arbeitet /
  wartet**, einer für jede Linie und **Außerhalb der Linien** (mit Anzahlen), **Nicht gesendet**, **Von der Forschung
  geändert**, **Hier zu entscheiden**, **Wartet auf andere**, **Neu aus der Forschung** (letzte 24 Std., letzte
  7 Tage, seit dem letzten Öffnen), **Nur im Lesesaal**, **Ort unbestimmt**, **Vom Agenten entschieden**, **Pausiert /
  zurückgestellt**, **Baum endet hier**. Auf dem Telefon ist der Abschnitt **Forschung** im Panel **Filter**, seltenere
  Chips unter **Weitere Forschung (n)**.
- **Vorgegebene Ansichten** (Abschnitt **Forschung** im Menü **Ansicht**; wie die anderen vorgegebenen ändern sie sich
  nicht, [A6.7.7](#A6.7.7)):

  | Ansicht | Was sie zeigt |
  |---|---|
  | **Forschung** | Personen mit einem Signal: Name, Forschung, Wartet auf Entscheidung, Widersprüche, Hypothesen, Agent, Forschungsaufgaben, Geburt, Tod; vom dringendsten an sortiert, dann nach dem Namen |
  | **Linie: {Linie}** (für jede Linie) und **Außerhalb der Linien** | Name, Forschungslinie, Generation, Forschung, Geburt, Tod, Widersprüche, Agent; Chip der Linie; nach der Linie sortiert |
  | **Austausch mit der Forschung** | Personen mit einem Austausch: Name, Austausch mit der Forschung, Ursprünglich im Stammbaum, Neu aus der Forschung, Widersprüche, Geburt |

  Die Verbindungen sind darin zugeklappt und die Abdeckungszeile eingeschaltet. Eine leere Ansicht sagt „Die
  Forschung braucht gerade nichts“ oder „Baum und Forschung sind abgeglichen“.
- **Blase der Forschung:** ein Klick auf eine Zelle der Forschung öffnet eine Blase (auf dem Telefon ein Panel von
  unten) mit Abschnitten danach, was die Person hat: **Wartet auf Entscheidung · n** (**Versionen vergleichen ›**,
  **Wartet auf Bearbeitung ›**), **Wartet auf andere**, **Widersprüche der Quellen · n** (**Entscheiden ›**),
  **Hypothesen** oder **Offene Frage** (**Was die Forschung weiß ›**, [S3.5](S3-what-the-research-knows.md#S3.5)),
  **Agent arbeitet** (**Forschung verfolgen ›**), **Forschungsaufgaben in der Warteschlange** (**Aufgabe in der
  Forschung öffnen**), **Materialien ›**, **Linie** oder **Außerhalb der Linien** (**Linie im Baum zeigen**, **In der
  Forschung ändern**), **Ursprünglich im Stammbaum** (**Wert aus dem Stammbaum wiederherstellen**, nur mit der
  Forschung auf diesem Rechner) und **Verfügbarkeit der Quellen**. Eine Aktion, die in der Forschung bestätigt wird,
  hat ein Zeichen wie anderswo ([S4.5.1](S4-research-from-the-app.md#S4.5.1)).
- **Live:** beim Verfolgen der Forschung ändern sich nur die Zellen, die die Änderung betrifft; die Reihenfolge der
  Zeilen bleibt. Am Namen der Person, an der der Agent arbeitet, läuft ein senkrechter Balken. Über der Tabelle steht
  „● Forschung live verfolgt“, sonst „Forschung: Stand vom {wann}“.
- **Export:** CSV und XLSX tragen Texte und Anzahlen („wartet; Widerspruch (1)“, „1: Geburt“, ohne Widerspruch „0“),
  ohne Zeichen. Ohne Verfolgen (ab App 3.27.0 nur ohne Antwort der Brücke) sind **Agent** und **Forschungsaufgaben**
  leer, und die Meldung sagt „Agent und Forschungsaufgaben sind leer: Die Forschung wird nicht verfolgt.“ Die
  Abdeckungszeile hat bei den Spalten der Forschung „–“.
- **Grenzen:**
  - ohne Agenten (Strom-Archiv) und in einem schreibgeschützten Stammbaum gibt es weder **Wartet auf Entscheidung**,
    **Forschungsaufgaben** und **Agent** noch die Chips **Nicht gesendet** und **Hier zu entscheiden**; die Ansicht
    **Austausch mit der Forschung** gibt es nur in einer Forschung mit Agenten, die sich ändern lässt;
  - **Agent** und **Forschungsaufgaben** haben nur beim Verfolgen der Forschung einen Wert, sonst „–“ mit dem Etikett
    „live“; der Chip **Agent arbeitet / wartet** filtert ohne Verfolgen nicht. Ab App 3.27.0 gilt beides nur ohne
    Antwort der Brücke (unten);
  - in einem schreibgeschützten Stammbaum hat die Blase keine Aktionen: „Schreibgeschützt: Widersprüche lassen sich
    hier nicht entscheiden.“
- **Ohne Verfolgen mit Brücke:** antwortet die Brücke der Forschung auf diesem Computer, nehmen **Agent** und
  **Forschungsaufgaben** (auch der Balken am Namen, der Chip **Agent arbeitet / wartet** und der Export) die Arbeit
  des Agenten und die Warteschlange aus der regelmäßigen Abfrage der Brücke und sehen aus wie beim Verfolgen. Eine
  leere Warteschlange der Brücke lässt die Zellen leer. Die Tabelle wird neu gezeichnet, wenn sich die Antwort der
  Brücke ändert. Das Telefon fragt die Brücke nicht. Genauso funktioniert die Forschungsübersicht ohne Verfolgen
  ([S4.1.5](S4-research-from-the-app.md#S4.1.5)).
- **Bedienung:** Panel **Spalten** → Gruppe **Forschung**; Chip **Forschung ▾**; **Ansicht** → Abschnitt
  **Forschung**; **Zeichen ⓘ**.
- **Gilt seit:** App 3.27.0 mit Forschung 1.31.0
- **Ab App 3.30.0:** Forschung in der Tabelle eines weiteren Fensters, die Zeile des Agenten und das Scrollen zu ihr,
  der Hinweis „Der Forschungsfilter wird gerade nicht angewendet“: [A6.7.18](#A6.7.18).
- **Ab App 3.36.0:** ein Export mit geschützten Lebenden ([A6.7.9](#A6.7.9)) nimmt die Forschungsspalten aus den
  geschützten Daten; die Texte von Warten, Arbeit des Agenten, Warteschlange und Widersprüchen darin nennen Lebende wie
  die Datei ([S11.4](S11-protecting-living-people.md#S11.4)).

<!-- zdroj: 3.36.0: app:a7493cf5 src/ui/table-view/table-privacy.ts protectedResearchEnv · dirigent:spec/151 C4 -->

<!-- zdroj: app:src/ui/table-view/table-research.ts RESEARCH_COLUMNS, RESEARCH_DEFAULT_COLUMNS (rSum, rWait, rConf, rHyp, rAgent), LIVE_ONLY (rTasks, rAgent), NEEDS_AGENT (rWait, rTasks, rAgent), rSum pořadí (čeká 5 › rozpor 4 › otázka 3 › agent 2 › fronta 1), researchLinesOf (živě /directions/people, jinak soubor _STROM_DIRECTION), personLineRole, isOffLine, researchChips, RESEARCH_SIGNAL_CHIPS, RESEARCH_MORE_CHIPS, researchChipOffer (xUnsent, xDecideHere jen research a ne jen ke čtení), researchChipActive (live), unionLineRole, unionResearchCell (UNION_FACTS), sourceImageCell, unionResearchIdCell, sourceResearchIdCell · table-views.ts pohledy Výzkum, Linie, Mimo linie, Výměna s výzkumem · table-research-bubble.ts, table-research-ui.ts · table-grid.ts conflictMarkHtml · table-export.ts (exportNotLive) · strings.ts table.res.*, table.col.r*, uResearchId, srcResearchId, srcImage · commity 53137620, 99b60acb, a2e1dc73, 02e88e9a, 32958eb4, fd9c220f, cf9e63d8, 4635c16e, 5857be6b, 970e6b88, 6b66e037, 9e51ff66 · research: GET /directions/people, funkce directions.places, brána APP_SHOWS_RESEARCH_TABLE (src/core/stromapp.ts), CHANGELOG.cs.md 1.31.0 „Výzkum v tabulce aplikace Strom“ · spec 073 §16, K7.1–K7.8 · bez sledování s mostem: app 8d564b35 src/ui/research-ui.ts unfollowedAgentNow (onComputer, researchStatusNow, status.working a queue), src/ui/table-view/table-ui.ts tableResearchAgentChanged · spec 057 K1.12 -->

<a id="A6.7.15"></a>
### A6.7.15 Aktive Zelle, Zellenmenü und Bearbeiten an Ort und Stelle

Ein Klick auf eine Zelle wählt die Zeile aus und macht die Zelle zur aktiven Zelle (dünner Umriss); die Pfeiltasten
verschieben sie. Die aktive Zelle lässt sich kopieren, nach ihrem Wert filtern und die Angabe in ihr direkt in der
Tabelle bearbeiten.

- **Kopieren:** Strg/Cmd+C ohne ausgewählten Text kopiert den Text, den die aktive Zelle zeigt, ohne Zeichen, Symbole
  und Marken. Von Hand ausgewählter Text wird wie gewohnt kopiert.
- **Zellenmenü:** das Zeilenmenü (rechte Maustaste, Umschalt+F10) und das Panel der Zeile (Tippen mit dem Finger auf
  die Zelle) beginnen mit den Möglichkeiten der Zelle **Kopieren**, **Nur „{Wert}“** und **Ohne „{Wert}“** (der Wert
  auf etwa 24 Zeichen gekürzt, mit „…“); darunter stehen die Zeilenaktionen ([A6.7.8](#A6.7.8)). Das Menü öffnet sich
  an der Zelle, auch wenn eine andere Zeile ausgewählt war.
  - **Nur** und **Ohne** setzen den Filter der Spalte **ist** / **ist nicht** ([A6.7.6](#A6.7.6)), Chip „{Spalte} =
    {Wert} ×“ oder „{Spalte} ≠ {Wert} ×“; verglichen wird ohne Rücksicht auf Groß- und Kleinschreibung und
    diakritische Zeichen. Eine Zelle mit dem Namen einer Person vergleicht die Person: **Nur „{Vater}“** in der Spalte
    **Vater** zeigt die Geschwister, nicht die Kinder eines Namensvetters.
  - Eine leere Zelle bietet **Nur leere** und **Nur ausgefüllte**, eine Zelle mit einer Werteliste setzt den Filter
    der Werte. Eine Zelle ohne einen einzelnen Wert zum Vergleichen (Zeichen der Forschung, mehrere Namen,
    Vollständigkeit, Zahl der Verbindungen) bietet nur **Kopieren**; der eigene Name oder Titel der Zeile hat nur die
    Zeilenaktionen.
  - Der Filter wird mit der Ansicht gespeichert ([A6.7.7](#A6.7.7)).
  - **Ab App 3.30.0:** **Ohne** fügt einen weiteren Ausschluss neben den früheren hinzu, und ein zweites **Nur** in
    einer Spalte fügt seinen Wert hinzu („= A oder B“), statt den Filter der Spalte zu ersetzen ([A6.7.6](#A6.7.6)).
    Eine Zelle mit dem Namen einer Person ist ein Link zu ihrer Zeile ([A6.7.16](#A6.7.16)); das Zeilenmenü hat
    zusätzlich **Zeile anheften** ([A6.7.17](#A6.7.17)).
- **Bearbeiten an Ort und Stelle:** bearbeiten lässt sich eine Zelle, die für eine Angabe des Stammbaums steht:
  - **Vorname**, **Nachname** (zeigt er den Ehenamen, wird dieser bearbeitet), **Geburtsname**, **Ehename**;
  - **Geschlecht** durch Auswahl (**Männlich**, **Weiblich**, **Unbekannt**) und **Ref.-Nummer**;
  - Datum und Ort von Geburt, Taufe, Tod und Begräbnis, **Todesursache** und **Eingetragenes Sterbealter**;
  - **Beruf**, solange die Person höchstens einen hat;
  - die Angaben der Verbindung (Verbindungstabelle, Unterzeile der Verbindung, Zeile einer Person mit einer
    Verbindung): **Stand der Verbindung** durch Auswahl (**Verheiratet**, **Partner**, **Geschieden**, **Getrennt**, wie
    im Formular der Verbindung), Datum und Ort der Heirat, das eingetragene Alter jedes Partners bei der Heirat
    (**Eingetragenes Heiratsalter**, **Eingetragenes Alter des Partners**, **Eingetragen 1** und **2**),
    **Scheidungsdatum** und **Scheidungsort**. Eine leere Zelle legt die Angabe der Verbindung an, wie sie das Formular
    der Verbindung anlegt. Bei einer Verbindung ohne Heirat ([A6.7.4](#A6.7.4)) werden die Zellen der Heirat nicht
    bearbeitet.

  **Vollständiger Name** wird in der Zelle nicht bearbeitet (er besteht aus mehreren Teilen), ebenso wenig berechnete Zellen,
  Prüfungen, Forschung, Quellenangaben, Anzahlen und Beziehungen; ein Doppelklick darauf öffnet **Bearbeiten…**.
- **Das Feld** steht in der Zelle. Nur in einer Spalte, die schmaler ist als die kleinste Breite des Felds (Text und
  Datum 100 px, Ort 140 px, Auswahl 90 px), ist das Feld breiter und liegt mit einem Schatten über der Zeile (ab App
  3.28.0; vorher lag es über der nächsten Zelle). **Enter** speichert, **Esc** bricht ab, **Tab** und **Umschalt+Tab** speichern und
  gehen zur nächsten oder vorigen bearbeitbaren Zelle der Zeile, ein Klick anderswohin speichert. In einer Auswahl speichert ein
  Mausklick den Wert sofort; nach der Wahl mit den Pfeilen speichern ihn Enter, Tab oder ein Klick anderswohin. Das
  Datum wird wie im
  Formular der Person gelesen; ein unlesbares bleibt im Feld mit dem Fehler „Das Datum ist nicht lesbar (z. B.
  15.5.1880, 1880, um 1880)“. Der Ort bietet die Orte des Stammbaums an. Ohne Vor- und Nachname wird nichts
  gespeichert: „Vor- oder Nachname muss bleiben“.
- **Das Speichern** geht denselben Weg wie das Formular der Person (die Angaben der Verbindung wie das Formular der
  Verbindung) und ist ein Schritt zurück (Strg/Cmd+Z), auch wenn eine leere Zelle die Angabe angelegt hat. Taufe und
  Begräbnis bearbeiten das erste solche Ereignis (seine übrigen Angaben und Zitate bleiben) oder fügen eines hinzu;
  ein leeres Feld löscht nur diese Angabe. Dann blinkt die Zeile, bleibt an ihrem Platz, und die Meldung sagt
  „Gespeichert: {Name}“.
- **Grenzen:** an Ort und Stelle lässt sich nicht bearbeiten in einem schreibgeschützten oder gesperrten Stammbaum,
  im Strom-Archiv, auf dem Telefon und bei einer gesperrten Person. Auf dem Telefon wird eine Angabe über das Panel
  der Zeile → **Bearbeiten…** bearbeitet.
- **Bedienung:** Doppelklick, **F2**, **Enter** auf der aktiven Zelle (bei einer Zelle mit Befund öffnet Enter zuerst
  die Blase des Befunds), im Zeilenmenü **Zelle bearbeiten** (F2). Eine bearbeitbare Zelle hat beim Überfahren mit der
  Maus einen Textcursor.
- **Gilt seit:** App 3.27.0

<!-- zdroj: app:src/ui/table-view/table-grid.ts copyKey (Ctrl/Cmd+C, copyPlainText), F2, Enter (has-issue → onIssue, has-finds → onFindings, jinak startEditAt, jinak open), Escape, Tab · table-ui.ts showTableRowMenu (cellPart, cell-edit „Upravit buňku“ s F2), tableCellChoices, tableCellSheetBlocks, :1663 úprava na místě ne v jen ke čtení, archivu, na telefonu (isPhoneBar) · table-edit.ts editTargetOf, PERSON_FIELDS (surname: marriedSurname || lastName, birthSurname, marriedSurname, bDate…burPlace, occ), UNION_FIELDS (wDate, wPlace), editChangeOf (normalizeDateInput, první křest a pohřeb, prázdné pole smaže jen údaj, beze jména neuloží) · strings.ts table.cell.copy, only, without, edit, badDate, nameNeeded, editLabel, onlyEmpty, onlyFilled, matchEquals, matchNotEquals, savedToast · commity 05d9a9ab, be9ca8cd, 28aabdc8 · spec 073 U9 (T54 F4, F8, F9) · T54 2. kolo: table-edit.ts PERSON_FIELDS (firstName, gender, refn, dCause, dAgeRec), UNION_FIELDS (wAgeRec, pAgeRec, rec1, rec2, divDate, divPlace, uStatus), WEDDING_FIELDS (ne u unionWithoutWedding), editOptionsOf (GENDERS, UNION_STATUSES v pořadí formuláře svazku), table-grid.ts select (klik myší uloží hned), commity 8fdf52ca, 79764eba (T54 G3, G10) · nabídka u buňky jiného řádku: commit 400ccda8 (T54 G7) · pole v buňce: table-grid.ts EDITOR_MIN_WIDTH (text 100, date 100, place 140, select 90), placeEditor, commit 80c2ffb9 · panel klepnutím: commit ee38c7a6 · 3.30.0: app:ec39d469 table-ui.ts tableCellChoices (addOnlyFilter, addWithoutFilter) -->

<a id="A6.7.16"></a>
### A6.7.16 Links zu Personen und Sprünge ‹ ›

In der Personen- und der Verbindungstabelle ist der Name einer Person des Stammbaums in einer Zelle ein Link zu ihrer
Zeile. So führt der Weg von Vater, Mutter, Partner, Pate oder Zeuge ohne Suchen zu deren Zeile und zurück.

- **Wo:** Zellen der Personen- und der Verbindungstabelle, die eine Person des Stammbaums nennen: **Vater**,
  **Mutter**, **Partner**, Paten, Zeugen, Partner der Verbindung. Der eigene Name der Zeile (**Vollständiger Name**)
  ist kein Link. Der Name sieht aus wie der Text der Zelle und wird nur unter dem Mauszeiger unterstrichen; der
  Tooltip zeigt den vollständigen Namen. Mehrere Namen in einer Zelle haben jeder einen eigenen Link.
- **Sprung:** führt immer in die Personentabelle (auch aus der Verbindungstabelle). Die Zeile der Person steht in der
  Mitte, die Spalte rollt ins Blickfeld, die Zelle ist aktiv, und die Zeile blinkt kurz. Die Zielzelle:
  - über einen Partner die Zelle **Partner** in der Zeile dieser Verbindung (die Verbindung klappt auf); in ihr ist
    der Name markiert, von dem der Sprung kam, solange die Zelle aktiv ist;
  - sonst die Zelle **Vollständiger Name**; auch wenn die Spalte **Partner** nicht sichtbar ist.
- **‹ ›:** am Anfang der Leiste der Tabelle ab dem ersten Sprung. ‹ bringt Zeilenart, Bildlaufposition und Zelle
  zurück, von denen der Sprung ausging, und klappt die Verbindung zu, die der Sprung aufgeklappt hat; › wiederholt den
  Sprung. Der Tooltip sagt, wohin („Zurück zu Jan Horák“, „Weiter zu Marie Vlková“); ohne Schritt in diese Richtung
  ist die Schaltfläche ausgeschaltet. Schritte sind nur Sprünge über Namen, keine Änderung von Zeilenart, Ansicht oder
  Filter von Hand. Der Speicher fasst 50 Schritte, und jedes Fenster ([A6.8](#A6.8)) hat seinen eigenen; ein anderer
  Stammbaum beginnt ihn neu.
- **Eine von Filter oder Suche ausgeblendete Person:** der Sprung wird nicht ausgeführt, und unter der Leiste
  erscheint der Streifen „Vom Filter ausgeblendet: {Name}.“:
  - **Vorübergehend zeigen** zeigt die Zeile an ihrem Platz in der Sortierung, gedämpft mit „außerhalb des
    Filters“, außerhalb der Zeilenzahl. Sie verschwindet mit einer Änderung von Filter, Sortierung, Ansicht oder
    Zeilenart und mit ‹;
  - **Filter aufheben** schaltet Filter und Suche aus und führt den Sprung aus;
  - × oder Esc schließt den Streifen, nichts ändert sich.
  - eine Person, deren Zeile angeheftet ist ([A6.7.17](#A6.7.17)): der Sprung führt direkt zu ihrer angehefteten
    Zeile unter dem Tabellenkopf, ohne Streifen.
- **Ereignisse:** in der Ereignistabelle sind Namen keine Links; das Menü eines Beteiligten beginnt mit **Zu {Name}
  wechseln** ([A6.7.10](#A6.7.10)).
- **Grenzen:**
  - einen Sprung löst nur ein einfacher Klick mit Maus oder Stift aus (ohne Strg, Umschalt, Alt und ohne Ziehen).
    Textauswahl, Bearbeiten der Zelle per Doppelklick anderswo in der Zelle und F2 funktionieren wie bisher; ein
    Doppelklick direkt nach einem Sprung bewirkt nichts;
  - Tippen mit dem Finger öffnet wie bisher das Panel der Zeile; es beginnt mit dem Abschnitt **Personen in der
    Zelle** mit einer Zeile **Zu {Name} wechseln** für jede Person der Zelle;
  - die zentrale Person des Stammbaums ändert sich durch einen Sprung nicht.
- **Bedienung:** Klick auf den Namen; **Enter** auf der aktiven Zelle springt bei einem Namen, bei mehreren Namen
  bietet es **Wechseln zu…** an; ‹ › in der Leiste und Alt+← / Alt+→ in der Tabelle.
- **Gilt seit:** App 3.30.0

<!-- zdroj: app:0b833e3d src/ui/table-view/table-grid.ts personLinks (osoba bez role účastníka, ne agregát), namesHtml (tv-nm--jump, title celé jméno), linksIn (ne sloupec name), klik jen isMouseLikePointer bez modifikátorů a e.detail 1, jumpedAt + JUMP_DOUBLE_MS (dvojklik po skoku nic), Enter (tableLinkPick), Alt+←/→ onHistory · table-ui.ts tableNameAction (persons, unions), tableJumpStep (přes p1/p2 nebo partner → via partner), tableJumpBy, tablePersonShown, tableRunJump (rowType persons, setExpanded, flash, jumpTo), tableHistory (rowType, scroll, buňka, zavře rozbalený svazek, ruší dočasné zobrazení), tableLinkPick, showTableRowSheet (link.inCell) · table-jump.ts JUMP_HISTORY_MAX 50, JumpHistory, jumpTargetCell (partner jen je-li sloupec vidět, jinak name) · table-notice.ts (role status, Zobrazit dočasně, Zrušit filtry, ×, Esc) · table-bar.ts updateNav (vidět od prvního skoku, aria-disabled) · strings.ts table.link.goTo, pick, inCell, enterHint, hidden, showTemp; table.nav.back, backTo, forward, forwardTo; table.outsideFilter · e2e/table-view-links.spec.ts · CHANGELOG.cs.md 3.30.0 „Odkazy v Tabulce“ · spec 103 K3.1–K3.3, ZADANI_DEV_tabulka-odkazy-ukotveni D1–D4, D6 · dirigent:test/vysledek-1116-app-103-odkazy-083-razeni.md · ukotvená osoba skrytá filtrem: app:9b2b6dca table-ui.ts tablePersonPinned, grid.jumpToPin (bez pruhu) · spec 103 Rozhodnutí 16. 11. (díl C) -->

<a id="A6.7.17"></a>
### A6.7.17 Angeheftete Zeilen

Eine angeheftete Zeile bleibt unter dem Tabellenkopf, während die Tabelle rollt. Sie dient zum Vergleich von Zeilen,
die in der Tabelle weit voneinander entfernt sind.

- **Wie eine Zeile angeheftet wird:** Zeilenmenü → **Zeile anheften** (nach **Bearbeiten…**). Über mehrere Zeilen
  ausgewählter Text (durch Ziehen oder Umschalt+Klick) und ein Rechtsklick hinein bieten **Zeilen anheften (n)** für
  die Personen dieser Zeilen an; eine Unterzeile einer Verbindung zählt als ihre Person. Auf einer angehefteten Zeile
  steht dort stattdessen **Zeile lösen**.
- **Wie sie aussehen:** unter dem Tabellenkopf in der Reihenfolge der Tabelle, eine Person samt den Unterzeilen ihrer
  Verbindungen wie im Körper der Tabelle. Der Name einer angehefteten Zeile hat eine gefüllte Stecknadel, ihre eigene
  Zeile im Körper der Tabelle eine umrissene. Sie nehmen höchstens ein Drittel der Höhe der Tabelle ein, mehr Zeilen
  rollen in einer eigenen Bildlaufleiste. Aktive Zelle, Bearbeiten in der Zelle, Tastatur und Zeilenaktionen
  funktionieren in ihnen.
- **Der Filter blendet eine angeheftete Zeile nicht aus:** eine Zeile, die Filter oder Suche ausblenden, bleibt
  angeheftet, gedämpft mit „außerhalb des Filters“.
- **Der Chip** „Angeheftete Zeilen (n) ×“ am Anfang der Reihe der Filter: × löst alle. **Filter aufheben** lässt die
  Anheftung.
- **Grenzen:**
  - höchstens 10 Zeilen; ein Eintrag, der die Grenze überschreiten würde, ist ausgeschaltet mit „Höchstens 10 Zeilen
    lassen sich anheften.“;
  - die Anheftung gilt für einen Stammbaum und eine Zeilenart in diesem Fenster: ein anderer Stammbaum oder eine
    andere Zeilenart löst sie, Ansicht, Filter und Suche nicht. Sie wird nicht in der Ansicht gespeichert, und die
    Ansicht hat ihretwegen nicht **geändert**. Nach dem Schließen des Stammbaums oder dem Neuladen der Seite ist sie
    weg;
  - die Reihenfolge der angehefteten Zeilen ändert sich nach einer Bearbeitung nicht, bis sich Sortierung, Filter,
    Suche oder Ansicht ändern;
  - eine Zeile, die aus dem Stammbaum verschwindet, wird von selbst gelöst;
  - nur Computer und Tablet (auf dem Tablet im Panel der Zeile). Das Telefon hat keine Anheftung, auch nicht im
    Querformat.
- **Bedienung:** Zeilenmenü (rechte Maustaste, Umschalt+F10) **Zeile anheften** / **Zeilen anheften (n)** / **Zeile
  lösen**; Chip **Angeheftete Zeilen (n)** mit ×.
- **Gilt seit:** App 3.30.0
- **Ab App 3.38.0:** in der Tabelle der Personen wählt Umschalt+Klick Zeilen aus ([A6.7.21](#A6.7.21)), nicht Text.
  **Zeilen anheften (n)** und das Hinzufügen zu einer Liste bieten weiterhin nur Text an, der durch Ziehen über
  mehrere Zeilen markiert ist; die Auswahl der Zeilen verwenden sie nicht.

<!-- zdroj 3.38.0: app:e48cbcd3 src/ui/table-view/table-grid.ts (Shift+mousedown preventDefault, výběr řádků), table-ui.ts tableRowPinEntry a act.toListN dál z tableAreaRowKeys · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p2 -->
<!-- zdroj: app:354e3675 src/ui/table-view/table-pins.ts PIN_MAX 10, TablePins (jeden strom a typ řádků; pohled, filtr, hledání je nechají; jen paměť okna, ne v pohledu), prune, ordered (pořadí do změny řazení, filtru, hledání, pohledu; D7 a), pinRanks · table-ui.ts tableRowPinEntry (ne isPhoneBar; many z tableAreaRowKeys, unpin, disabled + limit), tablePinnedLines (podřádky svazků jako v těle, D5 a; outside), showTableRowSheet (tablet), changeTablePins · table-grid.ts .tv-pinrows (role rowgroup, nejvýš třetina těla s vlastním posuvem), tv-outside · table-filterbar.ts štítek pinRow.chip s × (unpinAll; Zrušit filtry ukotvení nechá) · strings.ts table.pinRow.one, many, unpin, chip, unpinAll, zone, rowSr, limit; table.outsideFilter · e2e/table-view-pins.spec.ts · CHANGELOG.cs.md 3.30.0 „Odkazy v Tabulce“ · spec 103 K4.1–K4.4, D5, D7 · dirigent:test/vysledek-1116-app-103-odkazy-083-razeni.md -->

<a id="A6.7.18"></a>
### A6.7.18 Die Forschung in der Tabelle eines weiteren Fensters

Die Tabelle in einem weiteren Fenster ([A6.8](#A6.8)) zeigt die Forschung so, wie das Hauptfenster sie hat: die
Spalten, Chips und Ansichten der Forschung, die Marke des Agenten bei der Person, an der er arbeitet, und seine
Warteschlange ([A6.7.14](#A6.7.14)). Mit der Forschung spricht nur das Hauptfenster; ein weiteres Fenster bekommt
dessen Zustand. Beim Verfolgen der Forschung folgt die Tabelle eines weiteren Fensters dem Agenten
([S4.1.7](S4-research-from-the-app.md#S4.1.7)).

- **Chips und Ansichten:** die Gruppe **Forschung** gibt es in der Tabelle jedes Fensters mit einem Stammbaum der
  Forschung. Chips, die nur beim Folgen gelten, sind live, wenn das Hauptfenster die Forschung verfolgt, sonst sind
  sie wie im Hauptfenster ([A6.7.14](#A6.7.14)). Eine gespeicherte Ansicht mit Forschungsfiltern öffnet sich in beiden
  Fenstern gleich.
- **Forschungsfilter ohne Forschung** (in jedem Fenster, auch im Hauptfenster): eine Ansicht, die nach der Forschung
  filtert (ein Chip der Forschung oder ein Filter einer Forschungsspalte), zeigt alle Zeilen, wenn die Tabelle keine
  Daten der Forschung hat, und sagt neben dem Namen der Ansicht „Der Forschungsfilter wird gerade nicht angewendet“.
  Auf dem Telefon steht dort nur ein bernsteinfarbener Punkt mit diesem Text im Tooltip.
- **Die Zeile des Agenten:** die Zeile der Person, an der der Agent arbeitet, hat in einem weiteren Fenster einen
  Hintergrund in der Farbe des Folgens, eine Linie in der Namenszelle und den Namen fett, auch in einem abgekoppelten
  Fenster. Das Hauptfenster behält den senkrechten Balken am Namen ([A6.7.14](#A6.7.14)).
- **Scrollen zum Agenten:** ein Fenster, das dem Agenten folgt und nicht pausiert ist, scrollt die Zeile des Agenten
  in die Mitte, wenn der Agent zu einer anderen Person wechselt und deren Zeile nicht ganz sichtbar ist. Das Scrollen
  ist weich (300 ms, bei reduzierter Bewegung sofort); aktive Zelle, Auswahl und Fokus ändern sich nicht, und
  waagerecht scrollt nichts. Eine sichtbare Zeile und eine angeheftete Zeile des Agenten ([A6.7.17](#A6.7.17)) scrollen
  die Tabelle nicht. Ein pausiertes oder abgekoppeltes Fenster scrollt nicht.
- **Pause:** das Mausrad über dem Raster, das Ziehen der Bildlaufleiste, ein Druck in die Zeilen (Zelle, Name) und die
  Tasten zum Bewegen und Scrollen im Raster pausieren das Folgen im Fenster
  ([S4.1.7](S4-research-from-the-app.md#S4.1.7)). Leiste, Tabellenkopf und Statuszeile der Tabelle starten keine
  Pause, sie verlängern nur eine laufende.
- **Die Zeile des Agenten ausgefiltert:** in einem Fenster, das dem Agenten folgt (auch einem pausierten), scrollt die
  Tabelle nicht, und die Statuszeile sagt „Die Zeile des Agenten ist ausgefiltert“ mit **Vorübergehend zeigen**. Das
  zeigt eine vorübergehende Zeile wie beim Sprung zu einer Person ([A6.7.16](#A6.7.16)) und scrollt zu ihr. Der
  Hinweis verschwindet, sobald die Zeile des Agenten sichtbar ist. Solange der Hinweis zu sehen ist, weichen der
  Zustand der Forschung und „Nur lesen“ in der Statuszeile (beides sagt der Streifen des Fensters); in einem Fenster
  bis 400 px weichen auch die Zeilenzahl und **Zeichen ⓘ**. Eine angeheftete Zeile des Agenten hat keinen Hinweis.
- **Blasen der Forschung:** eine Aktion aus der Blase einer Forschungszelle ([A6.7.14](#A6.7.14)) führt das
  Hauptfenster aus: es startet sie nur, wenn seine Blase sie bei dieser Person gerade anbietet, und kommt in den
  Vordergrund (nicht bei einer Aktion, die das Terminal der Forschung öffnet). Eine Quelle in der Quellentabelle und
  die Website eines Archivs öffnen sich im weiteren Fenster. Eine eigene Antwort auf einen wartenden Eintrag wird im
  weiteren Fenster nicht angeboten; **Wartet auf Bearbeitung ›** öffnet das Panel im Hauptfenster. Ist das
  Hauptfenster geschlossen, fehlen in der Blase die Aktionen, die es ausführen würde.
- **Bedienung:** App: **Vorübergehend zeigen** in der Statuszeile der Tabelle; der Zustand des Folgens im Streifen
  des Fensters ([S4.1.7](S4-research-from-the-app.md#S4.1.7)).
- **Gilt seit:** App 3.30.0

<!-- zdroj: app:34513c94 src/windows/agent-state.ts, agent-mirror.ts, src/ui/agent-window-ui.ts (zrcadlo stavu agenta, Tabulka čte vstup výzkumu z hlavního okna) · src/ui/table-view/table-filter.ts researchFilterIdle (čip výzkumu nebo sloupec fromResearch, bez ctx.research) · table-viewbar.ts .tv-view-note (role status) · index.html .tv-view-note na telefonu jen tečka · d24ff2ec src/ui/table-view/table-ui.ts tableAgentRow (jen windowAgentFollow, tj. další okno; attached posune, attached/paused poznámka, ukotvený ne), tableShowAgentRow, tableAgentFollowChanged · table-grid.ts revealKey(center, smooth, keepSelection), REVEAL_GLIDE_MS 300, prefers-reduced-motion · index.html .tv-row.is-agent (--follow-c1-soft, linka, font-weight 600, bez tv-agent-bar) · src/ui/live-follow-ui.ts (pauza Tabulky: kolečko, posuvník, stisk v řádcích, klávesy; lišta, hlava, stavový řádek ne) · table-bar.ts updateAgentNote (tv-status-agent, aria-live polite, showTemp) · 18dbb544 (poznámka: stav výzkumu a jen ke čtení ustoupí; do 400 px počet, Značky, ◎) · b8d21457 src/windows/window-table-research.ts (TABLE_BUBBLE_ACTION, bubbleRunsHere source / web, hlavní okno ověří nabídku, do popředí ne u terminálu, bez odpovědi čekající položky, při zavřeném hlavním okně vynechané) · strings.ts table.agentRowHidden, table.researchFilterOff, table.link.showTemp · CHANGELOG.cs.md 3.30.0 „Výzkum v Tabulce dalšího okna“, „Sledování agenta ve všech oknech“ · spec 097 K1.2, K3.1, K3.2, O4, dotaz 6 · app:docs/ZADANI_DEV_sledovani-ve-vsech-oknech.md §5; ZADANI_UIX dotazy 11, 14, 15 · prace/1116-app-097-sledovani-okna -->

<a id="A6.7.19"></a>
### A6.7.19 Umfang: eine Personenliste

Die Tabelle zeigt den ganzen Stammbaum oder eine Personenliste ([A11](A11-lists-of-people.md)). Der Umfang schränkt
die Zeilen auf die Personen der Liste ein; Filter, Suche und Chips gelten dann innerhalb davon.

| Zeilen | Im Umfang einer Liste |
|---|---|
| **Personen** | die Personen der Liste in der Reihenfolge der Liste; die erste Spalte **#** ist die Reihenfolge, Sortierung „Sortierung: # (Reihenfolge der Liste)“ |
| **Verbindungen** | Verbindungen, bei denen mindestens ein Partner in der Liste ist; ein Partner außerhalb der Liste ist grau |
| **Ereignisse** | Ereignisse, an denen mindestens eine Person der Liste teilnimmt |
| **Quellen** | immer der ganze Stammbaum: „Quellen haben keinen Umfang nach Liste.“ |

- Der Umfang gilt für Personen, Verbindungen und Ereignisse zugleich. Die Anzahlen im Umschalter **Zeilen** und über
  der Tabelle zählen nur den Umfang. Sortieren nach einer anderen Spalte geht; nach der Rückkehr zum ganzen Stammbaum
  verschwindet die Reihenfolge der Liste.
- Der Umfang ist kein Chip des Filters: **Filter aufheben** hebt ihn nicht auf.
- **Arbeitsliste** ([A11.8](A11-lists-of-people.md#A11.8)): nach **#** steht die Spalte **Erledigt** (Kästchen, Klick
  oder Leertaste) und unter den Chips **Offen** und **Erledigt** (sie schließen sich aus).
- **Aus der Liste entfernen:** im Umfang einer festen Liste im Zeilenmenü einer Person (auch für eine Auswahl über
  mehrere Zeilen); die Person verschwindet sofort aus der Tabelle, die Meldung hat **Rückgängig**.
- **Person außerhalb der Liste:** ein Sprung per Link ([A6.7.16](#A6.7.16)) zu einer Person, die nicht in der Liste
  ist, sagt „Nicht in der Liste: {Name}.“ mit **Vorübergehend zeigen** · **Ganzer Stammbaum** · ×. Eine vorübergehend
  gezeigte oder angeheftete Zeile ([A6.7.17](#A6.7.17)) außerhalb der Liste ist abgeschwächt, hat bei **#** „–“ und
  das Etikett „außerhalb der Liste“.
- **Gelöschte Liste:** die Tabelle kehrt zum ganzen Stammbaum zurück und sagt „Die Liste der Ansicht gibt es nicht
  mehr; der ganze Stammbaum wird gezeigt.“
- Der Umfang wird mit der Ansicht gespeichert ([A6.7.7](#A6.7.7)), mit dem laufenden Zustand der Tabelle und in einem
  neuen Fenster (⧉, [A6.8](#A6.8)).
- **Export CSV und XLSX** ([A6.7.9](#A6.7.9)) trägt im Umfang die Spalten **#** und **Erledigt** zuerst; **Alle …
  ohne Filter** bedeutet alle Zeilen des Umfangs.
- **Grenzen:** ein Stammbaum ohne Listen hat unter **Umfang** nur **Ganzer Stammbaum** und **Listen verwalten…**; in
  einem schreibgeschützten Stammbaum gibt es weder **Listen verwalten…** noch **Erledigt** und **Aus der Liste
  entfernen** als Bearbeitung.
- **Bedienung:** **Umfang ▾** in der Leiste der Tabelle: **Ganzer Stammbaum**, **Listen** (Symbol der Art,
  Zahl der Personen, ✓ bei der gewählten), **Listen verwalten…**. Auf dem Computer bleibt die erste Zeile der Leiste
  eine einzige: wo wenig Platz ist, wird die Aufschrift **Umfang** verborgen und der ganze Stammbaum ist nur ein
  Zeichen. Auf dem Telefon **⋯ → Umfang ›**. Aus einer Liste: **In Tabelle öffnen**
  ([A11.3](A11-lists-of-people.md#A11.3)).
- **Gilt seit:** App 3.30.0
- **Ab App 3.31.0:**
  - die **Auswahl des Fensters** ([A6.6](#A6.6)), die keine Liste ist (Stammlinie, Vorfahren, Nachkommen,
    Forschungslinie), steht unter **Umfang ▾** als Abschnitt **Auswahl des Fensters** mit der Zeile „Auswahl: {Name} ·
    {Zahl}“; die Leiste der Tabelle zeigt dann „Auswahl: {Name}“. Die Zeilen sind wie im Umfang einer Liste, nur ohne
    eigene Reihenfolge: ohne die Spalten **#** und **Erledigt**. Person außerhalb der Auswahl: „Nicht in der Auswahl:
    {Name}.“;
  - der Umfang einer Auswahl folgt der Auswahl des Fensters: eine andere Auswahl ersetzt ihn, die Auswahl einer Liste
    schaltet auf den Umfang dieser Liste um, eine aufgehobene oder weggefallene Auswahl stellt **Ganzer Stammbaum**
    wieder her. Der Umfang einer Auswahl gehört dem Fenster und wird nicht mit der Ansicht der Tabelle gespeichert;
  - im Umfang einer Liste oder Auswahl ist im **⋯** der Tabelle die letzte Zeile **Auf der Karte**: die Auswahl des
    Fensters wird auf diese Liste oder Auswahl gesetzt, und die Karte öffnet sich mit dem Bereich **Auswahl**
    ([A6.5.7](#A6.5.7)). In einem weiteren Fenster ([A6.8](#A6.8)) führt das das Hauptfenster aus; ohne Hauptfenster
    ist die Zeile nicht verfügbar („Das Hauptfenster ist nicht geöffnet.“).
- **Ab App 3.36.0:** die Auswahl des Fensters kann auch die Familie einer Person sein ([A6.6.5](#A6.6.5)).
  **Familie** im **⋯** einer über der Tabelle geöffneten Personenseite schaltet die Tabelle auf den Umfang **Auswahl**
  um. Unter den schnellen Auswahlen **Auswahl ändern** in **Umfang ▾** steht „Familie von {zentrale Person}“ vor den
  Vorfahren.

<!-- zdroj 3.31.0: app:src/ui/table-view/table-scope.ts (kind 'selection', klíč sel:…, jen pos, bez # a Hotovo) · table-ui.ts (oddíl scopeSelGroup jen pro výběr, který není seznam; rozsah sleduje výběr okna; openTableForSelection; ⋯ Na mapě jen v rozsahu seznamu nebo výběru, poslední řádek) · table-views.ts (rozsah výběru se s pohledem neukládá) · table-bar.ts (název výběru a ikona druhu) · table-notice.ts notInSelection · src/windows/window-show-on-map.ts (další okno → hlavní okno) · strings.ts table.scopeSelGroup, scopeSel, notInSelection, onMap, onMapNoMain · app:2a578474, 39020cf1 · ZADANI_DEV_vyber-osob §5, §6 · spec 098 -->
<!-- zdroj: app:src/ui/table-view/table-scope.ts tableScopeOf, scopeRows (Osoby v pořadí, svazek s partnerem, událost s osobou, prameny nikdy), scopeCounts, outsideScope, applyScopeCells · table-ui.ts setTableScope (Osoby, Svazky, Události najednou; LIST_SORT # ↑; zpět bez num), dropGoneScopes + scopeGone, tableScopeRows (Spravovat seznamy… ne v isReadOnly), showTableScopeMenu, tableScopeSheetRows, toggleTableDone, tableRowRemoveIds, hiddenJump.outsideList (:2204), leadColumnsOf (# a Hotovo), export :3125 scopeRows · table-notice.ts:60 (scopeGone, notInList, Celý strom) · table-views.ts:258, :272 view.scope · table-bar.ts tv-scope-btn · strings.ts table.scope, scopeWhole, scopeManage, scopeSources, scopeGone, notInList, outsideList, sortList, col.num, col.done, chip.left, chip.done, lists.toast.removed · app:211323e8, 33fa6cd4 (# a Hotovo v exportu), 9681a1f4 (N1 jeden řádek lišty) · ZADANI_DEV §9, §13d · spec 084 K3.* -->

<a id="A6.7.20"></a>
### A6.7.20 Gruppieren nach

Die Zeilen der Tabelle lassen sich nach einem Wert gruppieren. Jede Gruppe hat einen Kopf mit dem Wert und der Zahl
der Zeilen und lässt sich einklappen.

| Zeilen | Gruppieren nach |
|---|---|
| **Personen** | **Forschungslinie** (nur Stammbaum mit Linien), **Stamm**, **Nachname**, **Geburtsort**, **Geburtsjahrhundert**, **Geburtsjahrzehnt**, **Generation**, **Geschlecht**, **Beruf**, **Hinzugefügt – Tag** / **Monat** / **Jahr** ([A11.7](A11-lists-of-people.md#A11.7)), **Erledigt / offen** (nur im Umfang einer Arbeitsliste) |
| **Verbindungen** | **Heiratsjahrzehnt**, **Heiratsort**, **Stamm der Partner**, **Anzahl Kinder** |
| **Ereignisse** | **Ereignisart**, **Jahrzehnt**, **Ort** |
| **Quellen** | werden nicht gruppiert |

- Gruppiert wird nur in einer Ebene. Die Gruppen gehen aufsteigend nach dem Wert (Zeit, Zahl, Alphabet); Zeilen ohne
  Wert sind die letzte Gruppe „ohne Wert“ (bei Hinzugefügt „früher“). Innerhalb der Gruppe gilt die Sortierung der
  Tabelle. Eine leere Gruppe wird nicht gezeigt.
- Eine Zeile mit mehreren Werten (mehrere Linien, mehrere Berufe, eine Verbindung zweier Stammlinien) ist in jeder
  ihrer Gruppen. Die Statuszeile sagt dann „N verschiedene Personen · K Gruppen“.
- Die Gruppierung ist als Chip „Gruppiert: …“ mit × zu sehen; Filter und Suche gelten weiter. Ein Sprung zu einer
  Zeile in einer eingeklappten Gruppe öffnet sie.
- Die Gruppierung wird mit der Ansicht gespeichert ([A6.7.7](#A6.7.7)). Ein Wert, den die Zeilenart oder der
  Stammbaum nicht anbietet, wird nicht verwendet.
- **Export CSV und XLSX** einer gruppierten Tabelle hat als erste Spalte **Gruppe**; eine Zeile in mehreren Gruppen
  ist dort in jeder.
- **Bedienung:** **⋯** der Tabelle → **Gruppieren nach ›** (**Ohne Gruppierung** hebt sie auf), **Alle Gruppen
  einklappen** / **Alle Gruppen ausklappen**. Kopf der Gruppe: Klick, Enter oder Leertaste klappt ein und aus,
  ← klappt ein, → klappt aus. Auf dem Telefon **⋯ → Gruppieren nach**; der Kopf der Gruppe bleibt beim Bildlauf
  oben.
- **Gilt seit:** App 3.30.0

<!-- zdroj: app:src/ui/table-view/table-group.ts PERSON_KEYS, UNION_KEYS, EVENT_KEYS, offeredGroupKeys (lines jen s liniemi, done jen pracovní seznam), multiValued, groupRows (vzestupně, NO_VALUE_KEY poslední, řazení uvnitř, prázdné ne), noValueLabel (lists.earlier), groupKeysOfRow (skok otevře), groupedExportRows · table-export.ts:131 groupCol · table-views.ts:259, :273 view.group, groupingFits · table-ui.ts tableGroupOffer, tableExportGroups, setTableGroupBy, ⋯ Tabulky :3377, telefon :3423 · strings.ts table.groupBy, groupNone, grouped, groupsCollapse, groupsExpand, groupKey.*, groupNoValue, distinct, groupsN, groupCol · app:84331c31 · ZADANI_DEV §10, §11 · spec 084 K4.* -->

<a id="A6.7.21"></a>
### A6.7.21 Zeilen auswählen und Bei Ausgewählten ausfüllen

In der Tabelle der Personen lassen sich mehrere Zeilen auswählen und mit einem Wert eine Spalte bei allen auf einmal
ausfüllen, z. B. den Geburtsort bei Geschwistern aus einer Matrik.

- **Zeilen auswählen:** Umschalt+Klick wählt die Zeilen ab der zuletzt angeklickten aus, Cmd+Klick (Strg+Klick)
  fügt eine Zeile hinzu oder entfernt sie; auf dem Tablet dasselbe durch langes Drücken einer Zeile. Die erste
  hinzugefügte Zeile lässt auch die bisherige Zeile ausgewählt. Ab zwei Zeilen zeigt die Statuszeile „3 ausgewählt“ ·
  **Bei Ausgewählten ausfüllen…** · **Auswahl aufheben** (ausgewählt bleibt nur die aktive Zeile). Ohne Auswahl von
  Zeilen zählt **Bei Ausgewählten ausfüllen** auch die Zeilen eines über mehrere Zeilen markierten Textes.
- **Wo es sich öffnet:** die Statuszeile; das Zeilenmenü und das Panel der Zeile auf dem Tablet **Bei Ausgewählten
  ausfüllen (n)…** (wählt die Spalte der angeklickten Zelle vor); **⋯** der Tabelle als erster Eintrag. Das Telefon
  hat keine Auswahl von Zeilen: **⋯** › **Bei den Zeilen des Filters ausfüllen…** füllt alle Zeilen des Filters aus
  („Alle Zeilen des Filters (12)“, ohne Filter „Alle angezeigten Zeilen (12)“), in einem Fenster über die ganze Höhe.
- **Fenster:** **Spalte** (**Geburtsort**, **Sterbeort**, **Nachname**, **Geburtsname**, **Wohnort**, **Konfession**,
  **Beruf**), **Wert** mit dem Angebot der Werte des Stammbaums (Orte, Nachnamen nach Häufigkeit, Konfessionen auch
  die üblichen, Berufe) und **Welche Zellen**: **Nur leere** (vorgewählt) oder **Auch ausgefüllte überschreiben**.
- **Vorschau vor dem Schreiben:** „Ändert sich bei 3 Personen“, dann Zeilen „Name: alt → neu“; gedämpft die, die sich
  nicht ändern: „(unverändert)“, „(ausgefüllt, wird nicht überschrieben)“, „(mehrere Werte, bleibt unverändert)“
  (eine Person mit mehreren Berufen, Wohnorten oder Konfessionen) und „(gesperrt, bleibt unverändert)“. Höchstens
  100 Zeilen, dann „und n weitere“. Die Schaltfläche „Bei 3 Personen ausfüllen“ ist ohne Änderung inaktiv; Enter
  füllt aus, Esc, × oder **Abbrechen** schließt.
- **Schreiben:** jede Zelle wie ihre eigene Bearbeitung ([A6.7.15](#A6.7.15)): **Nachname** schreibt bei einer Person
  mit Ehenamen diesen; **Wohnort** und **Konfession** schreiben das einzige Ereignis der Person, ohne es fügen sie
  eines hinzu. Das ganze Ausfüllen ist ein Schritt **Rückgängig** („Geburtsort bei 3 Personen ausfüllen“); geänderte
  Zeilen blinken, und die Auswahl bleibt. Im Fenster der Tabelle geht der Schritt in das Hauptfenster.
- **Grenzen:**
  - nur Zeilen **Personen**; die Auswahl wird nicht in der Ansicht gespeichert und geht nicht in ein neues Fenster
    über; eine Zeile, die die Tabelle nicht mehr zeigt, fällt aus der Auswahl;
  - nicht angeboten in einem schreibgeschützten Stammbaum, in einem Strom-Archiv und im Ansichtsmodus;
  - **Zeilen anheften (n)** und das Hinzufügen zu einer Liste verwenden die Auswahl der Zeilen nicht
    ([A6.7.17](#A6.7.17)).
- **Bedienung:** App: Umschalt+Klick, Cmd/Strg+Klick, langes Drücken; **Bei Ausgewählten ausfüllen…**, **Bei
  Ausgewählten ausfüllen (n)…**, **Bei den Zeilen des Filters ausfüllen…** (Telefon), **Auswahl aufheben**.
- **Gilt seit:** App 3.38.0

<!-- zdroj 3.38.0: app:e48cbcd3 src/ui/table-view/table-fill.ts FillStatus, fillPreview, fillCount, fillChanges, writeFill (runBatch undo.fill), table-state.ts (výběr řádků, kotva, jen p, prune), table-grid.ts (Shift+klik, Cmd/Ctrl+klik, dlouhé podržení 500 ms), table-bar.ts (selectedN, fillSelected, clearSelection), table-ui.ts (nabídka řádku fillSelectedN, ⋯ Tabulky, telefon fillFiltered, panel; tableAreaRowKeys; isReadOnly, archiv, prohlížení), table-edit.ts editChangeOf (příjmení → marriedSurname, bydliště a vyznání jedna událost) · strings.ts table.selectedN, fillSelected, fillSelectedN, fillFiltered, clearSelection, table.fill.*, undo.fill · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p2 -->

<a id="A6.8"></a>
## A6.8 Ansicht in einem eigenen Fenster

Am Computer lässt sich jede Ansicht in einem eigenen Fenster öffnen, etwa auf einem zweiten Monitor, und zwar in
beliebiger Zahl. Das Hauptfenster bleibt bei seiner Ansicht. Nur das Hauptfenster speichert; die anderen Fenster
schicken ihm ihre Änderungen und bekommen von ihm den Stammbaum.

- **Wo es geht:** am Computer (Windows, macOS, Linux, ChromeOS), auch mit Touchscreen, in einem Fenster breiter als
  640 px. Auf Telefon und Tablet (Android, iOS, iPadOS) und in der exportierten App (HTML-Datei) erscheint ⧉ nicht,
  und die Kurzbefehle öffnen nichts.
- **Was das Fenster übernimmt:** den Stammbaum, die Person in der Mitte und das, was die Ansicht zeigt: bei der
  Tabelle Zeilentyp, Filter, Suche, gespeicherte Ansicht, Sortierung und die gewählte Zeile; bei Familie den Zoom,
  beim Fächer die Kreise, bei der Karte Orte und Zoom. Danach hat das Fenster einen eigenen Zustand. Neu laden des
  Fensters (F5) behält Ansicht und Person.
- **Was das Fenster hat:** statt der Leiste der App einen Kopf: Name des Stammbaums, Ansichtsumschalter (unter
  960 px als „{Ansicht} ▾“), **Auswahl folgen** ([A6.8.1](#A6.8.1)), **Rückgängig**, **Wiederholen** und ⧉ **Weiteres Fenster
  öffnen**. Stammbaum-Umschalter, Menü **Forschung**, Einstellungen und das kleine Forschungspanel hat das Fenster
  nicht. Ab App 3.30.0 steht statt **Auswahl folgen** der Schalter **Auswahl** ([A6.8.4](#A6.8.4)), ab App 3.31.0
  heißt er **Gewählte Person** ([A6.8.1](#A6.8.1)). Eine Personenauswahl ([A6.6](#A6.6)) hat das Fenster für sich.
- **Änderungen:** im Fenster lässt sich eine Person bearbeiten (Menü der Person, **Bearbeiten**) und eine Zelle der
  Tabelle. Das Hauptfenster speichert sie, sie lassen sich als seine Schritte rückgängig machen und erscheinen sofort in allen Fenstern.
  **Rückgängig** und **Wiederholen** im Kopf des Fensters nehmen Schritte des Hauptfensters zurück oder wiederholen sie. Wurde
  der Stammbaum inzwischen in einem anderen Fenster geändert, wird die Änderung nicht übernommen: „Der Stammbaum wurde
  inzwischen in einem anderen Fenster geändert. Die Änderung wurde nicht übernommen, die Daten sind aktualisiert.“ Eine
  angefangene Zelle der Tabelle bleibt dabei erhalten („Entwurf bleibt · Enter übernimmt, Esc verwirft“).
- **Forschung:** die Verbindung zur Forschung (Brücke, Verfolgen, Senden von Änderungen) bedient nur das
  Hauptfenster. Die Forschungseinträge im Menü der Person stehen im Fenster unter der Überschrift **Forschung · läuft
  im Hauptfenster**, und das Hauptfenster führt sie aus. Beim Live-Verfolgen der Forschung
  ([S1.4](S1-connecting-app-and-research.md#S1.4)) sind die Fenster wie das Hauptfenster nur lesbar: „Nur lesen · das
  Hauptfenster verfolgt die Forschung“ mit **Zum Hauptfenster**.
- **Grenzen:**
  - ⧉ im Hauptfenster zeigt die Zahl weiterer Fenster („2 weitere Fenster“, unter 1280 px nur die Zahl). Sein Menü
    hat oben **Geöffnete Fenster** (jedes mit **In den Vordergrund** und ×) und **Alle schließen**;
  - ab 5 offenen Fenstern weist die App darauf hin, dass jedes weitere Fenster Speicher braucht; sie verbietet nichts;
  - ein vom Browser blockiertes Fenster wird gemeldet („Der Browser hat das neue Fenster blockiert…“), mit **Erneut
    versuchen**;
  - der Titel des Fensters nennt Ansicht und Stammbaum („Tabelle – Horák – Strom“), der des Hauptfensters den
    Stammbaum („Horák – Strom“).
- **Bedienung:** App: ⧉ **In neuem Fenster öffnen** neben dem Ansichtsumschalter (Menü mit den sechs Ansichten, bei
  einem Stammbaum aus der Forschung auch **Forschungsübersicht**, [S4.1.6](S4-research-from-the-app.md#S4.1.6)); ⧉ in
  der Leiste der Tabelle nach **Export ▾**; am Reiter einer Ansicht Strg+Klick (macOS ⌘+Klick), mittlere Maustaste
  oder Rechtsklick (Umschalt+F10) → **{Ansicht} in neuem Fenster**.
- **Gilt seit:** App 3.28.0
- **Ab App 3.30.0:** beim Live-Verfolgen der Forschung folgt jedes Fenster dem Agenten in seiner eigenen Ansicht, und
  der Streifen des Fensters sagt, wie das Fenster folgt, statt „Nur lesen · das Hauptfenster verfolgt die Forschung“
  ([S4.1.7](S4-research-from-the-app.md#S4.1.7)). Die Tabelle in einem Fenster zeigt die Forschung wie im
  Hauptfenster ([A6.7.18](#A6.7.18)).
- **Ab App 3.35.0:** ⧉ im Kopf des Fensters öffnet ein Menü mit **Weiteres Fenster öffnen** und **Dieses Fenster
  merken**; bei einem Stammbaum mit gemerkten Fenstern hat das Menü ⧉ des Hauptfensters unter **Geöffnete Fenster**
  die Gruppe **Fensteranordnung** ([A6.8.5](#A6.8.5)). Ein Fenster einer gemerkten Art öffnet sich an seinem Platz,
  auch auf einem anderen Bildschirm ([A6.8.6](#A6.8.6)).

<!-- zdroj: app:4b1373a7 src/windows/window-open.ts isDesktopSystem, windowsOffered (role main, ne isViewMode, > MOBILE_MAX 640, ne isPhoneBar), openInNewWindow · src/windows/window-controls.ts openWindow (BLOCKED_TOAST_MS 10 s, win.retry; MANY_WINDOWS 5, manyWindows), INDICATOR_TEXT_MIN_WIDTH 1280, renderMenu (6 pohledů, thisView, overview jen UI.canOpenResearchOverview), wireTabs (ctrl/meta click, auxclick button 1, contextmenu, Shift+F10 / ContextMenu) · src/windows/view-window-state.ts (přenos stavu, F5 satelitu) · src/windows/sat-header.ts · src/windows/satellite.ts readOnly (live, locked) · src/windows/sat-states.ts (live strip readOnlyLive, goToMain; CONFLICT_TOAST_MS) · src/windows/window-drafts.ts (draftKept) · src/windows/window-research-menu.ts (researchInMain) · src/windows/window-title.ts · index.html html.window-satellite .toolbar skryto · strings.ts win.* · CHANGELOG.cs.md 3.28.0 · spec 079 K1.1–K1.4, K1.7 · prace/1112-app-okna-zaklad, 1112-app-okna-pohledy -->

<a id="A6.8.1"></a>
### A6.8.1 Gewählte Person

Die gewählte Person ist zwischen den Fenstern geteilt. Was eine Wahl in einem anderen Fenster in diesem Fenster
bewirkt, bestimmt der Schalter **Auswahl folgen** im Kopf des Fensters.

| Modus | Was eine in einem anderen Fenster gewählte Person bewirkt | Standard in den Ansichten |
|---|---|---|
| **wechseln** | sie wird zur Mitte des Fensters wie nach Fokussieren: Nachkommen zeigt ihre Nachkommen, der Fächer ihre Vorfahren, Familie ihre Familie | Familie, Nachkommen, Fächer |
| **nur markieren** | sie wird nur markiert: die Karte mit einem Ring, im Fächer ein Sektor, in der Zeitleiste eine Zeile, auf der Karte ihre Orte, in der Tabelle eine Zeile; die Mitte bleibt | Zeitleiste, Karte, Tabelle |
| **aus** | nichts; das Fenster hat eine eigene Auswahl und schickt sie nicht | – |

- **Grenzen:**
  - **wechseln** gibt es nur in Familie, Nachkommen und Fächer; sonst nur **nur markieren** und **aus**;
  - ein eigener Klick im Fenster ändert die Mitte nur in diesem Fenster; ein Fenster, das nach einem anderen
    gewechselt hat, gibt die Wahl nicht weiter;
  - das Hauptfenster folgt der Auswahl immer und hat keinen Schalter;
  - die Wahl gilt für ein Fenster und übersteht sein Neuladen (F5). Ein gewählter Modus, der nicht der Standard ist,
    gilt auch nach einem Wechsel der Ansicht im Fenster (**wechseln**, wo es fehlt, wie **nur markieren**); sonst gilt
    der Standard der neuen Ansicht.
- **Bedienung:** App: im Kopf des Fensters **Auswahl folgen: {Modus} ▾**.
- **Gilt seit:** App 3.28.0
- **Ab App 3.30.0:** ein Fenster, das beim Verfolgen der Forschung dem Agenten folgt und nicht pausiert ist, markiert
  eine in einem anderen Fenster gewählte Person nur, auch im Modus **wechseln**; der Sprung zum Agenten wird nicht als
  Wahl einer Person geschickt ([S4.1.7](S4-research-from-the-app.md#S4.1.7)).
- **Ab App 3.30.0:** der Schalter heißt **Auswahl ▾**, und diese Modi stehen in seiner Gruppe **Dieses Fenster** ·
  Auswahl aus anderen Fenstern. Die zweite Gruppe **Hauptfenster** sagt, was eine Wahl in diesem Fenster im
  Hauptfenster bewirkt ([A6.8.4](#A6.8.4)).
- **Ab App 3.31.0:** der Schalter heißt **Gewählte Person ▾**, seine Gruppen heißen **Dieses Fenster** · in einem
  anderen Fenster gewählte Person und **Hauptfenster** · in diesem Fenster gewählte Person. Bei **aus** steht „Das Fenster
  behält seine gewählte Person und sendet keine.“ Das Wort **Auswahl** bedeutet in der App nur die Personenauswahl
  ([A6.6](#A6.6)).

<!-- zdroj: app:4b1373a7 src/windows/follow-mode.ts RECENTERING (family, descendants, fan), defaultFollowMode, followModesFor, effectiveFollowMode, followChoiceToStore (sessionStorage pro okno) · src/windows/window-selection.ts (origin, bez smyčky) · src/windows/sat-header.ts · strings.ts win.followSelectionState, followModeSwitch, followModeMark, followModeOff, followModeSwitchNote, followModeMarkNote, followSelectionOff · spec 079 K1.3, K2.1 · prace/1112-app-okna-sledovat (7bb1b8b2) · 3.31.0: strings.ts satFollow.menu, label, groupThisSub, groupMainSub, recvOffNote, sendDisabled, agentNote (app:51ad8fd6, ZADANI_DEV_vyber-osob §1.1) -->

<a id="A6.8.2"></a>
### A6.8.2 Wenn das Hauptfenster fehlt

Ein Fenster ohne Hauptfenster verliert nichts, und nichts schließt sich von selbst. Es bleibt mit den letzten Daten
nur lesbar.

| Zustand | Was das Fenster zeigt | Auswahl |
|---|---|---|
| das Hauptfenster ist geschlossen (3 s ohne Nachricht von ihm) | Streifen „Das Hauptfenster ist geschlossen · Stand {Zeit}, nur lesen“; die Forschungseinträge im Menü der Person unter **Forschung · nur mit Hauptfenster** sind nicht nutzbar | **Strom öffnen**, **Zum Hauptfenster machen** |
| der Stammbaum wurde im Hauptfenster gelöscht | „Der Stammbaum existiert nicht mehr“ statt des Inhalts | **Fenster schließen** |
| der Stammbaum ist gesperrt | „Der Stammbaum ist gesperrt · Das Passwort wird im Hauptfenster eingegeben.“ | **Zum Hauptfenster** |
| das Hauptfenster hat den Stammbaum gewechselt | das Fenster wechselt mit, die Ansicht bleibt, die Auswahl wird aufgehoben („{Stammbaum} → {Stammbaum}“) | – |

- **Grenzen:**
  - **Strom öffnen** öffnet ein neues Hauptfenster; die Fenster verbinden sich damit, und der Streifen verschwindet;
  - **Zum Hauptfenster machen** macht dieses Fenster zum Hauptfenster: es lädt den Stammbaum aus dem Speicher (die
    Daten im Fenster können älter sein als die gespeicherten), bekommt die Leiste der App, und die Ansicht bleibt.
    Ist inzwischen ein anderes Hauptfenster entstanden, geschieht nichts;
  - Neuladen des Hauptfensters (F5) zeigt den Streifen nicht.
- **Bedienung:** App: die Schaltflächen im Streifen und anstelle des Fensterinhalts.
- **Gilt seit:** App 3.28.0
- **Ab App 3.30.0:** schließt sich das Hauptfenster während des Verfolgens der Forschung, wird eines der weiteren
  Fenster von selbst zum Hauptfenster, und das Folgen geht darin weiter ([S4.1.7](S4-research-from-the-app.md#S4.1.7)).
  Geht das nicht, zeigen die Fenster „Das Folgen lässt sich nicht fortsetzen · das Hauptfenster wurde geschlossen“
  mit **Zum Hauptfenster machen** und **Strom öffnen**.

<!-- zdroj: app:4b1373a7 src/windows/satellite.ts MAIN_SILENCE_MS 3000, lastHeardAt, treeGone · src/windows/sat-states.ts (closed strip mainClosed, treeGone, treeLocked, SWITCHED_TOAST_MS) · src/windows/become-main.ts (zámek ifAvailable, znovunačtení jako hlavní z IndexedDB) · src/windows/window-research-menu.ts researchMainOnly · strings.ts win.mainClosed, openStrom, makeMain, treeGone, treeGoneNote, treeLocked, treeLockedNote, closeWindow, goToMain, treeSwitched · spec 079 K1.5 · prace/1112-app-okna-zaklad (stavy 1–6) -->

<a id="A6.8.3"></a>
### A6.8.3 Ein zweiter Tab der App

Die App, ein zweites Mal in einem gewöhnlichen Tab oder Fenster des Browsers geöffnet, lädt keine zweite Kopie des
Stammbaums. Sie zeigt „Strom ist bereits in einem anderen Fenster geöffnet“ mit der Erklärung „Nur ein Fenster
speichert, damit sich Änderungen nicht gegenseitig überschreiben. Weitere Fenster verbinden sich damit.“

- **Grenzen:**
  - **Dorthin wechseln** holt das Hauptfenster nach vorne. Lässt der Browser das nicht zu, sagt es der Tab und fügt
    „Dieser Tab kann geschlossen werden.“ hinzu;
  - **Als weiteres Fenster öffnen** macht aus dem Tab ein Fenster wie in [A6.8](#A6.8), mit der Tabelle;
  - ein im zweiten Tab geöffneter Link (Person, Suche, Links der Forschung, eine von der installierten App geöffnete
    Datei) geht genau einmal an das Hauptfenster: „Der Link wurde im Hauptfenster geöffnet.“;
  - der zweite Tab schreibt nichts in die Liste der Stammbäume und nichts in die Einstellungen.
- **Bedienung:** App: **Dorthin wechseln**, **Als weiteres Fenster öffnen**.
- **Gilt seit:** App 3.28.0

<!-- zdroj: app:4b1373a7 src/windows/window-role.ts (Web Lock strom-main ifAvailable → main, jinak second-tab) · src/windows/second-tab.ts (secondTabSatelliteKind table) · src/windows/window-link.ts (předání odkazu hlavnímu jednou) · src/windows/window-start.ts openLinkFromWindow · strings.ts win.alreadyOpen, alreadyOpenNote, switchThere, openAsWindow, switchFailed, tabCanClose, linkForwarded · CHANGELOG.cs.md 3.28.0 · spec 079 K1.6 · prace/1112-app-okna-zaklad (7d22e396) -->

<a id="A6.8.4"></a>
### A6.8.4 Was eine Wahl in einem weiteren Fenster im Hauptfenster bewirkt

Eine in der Tabelle, in der Zeitleiste oder auf der Karte eines weiteren Fensters gewählte Person wird im Hauptfenster
markiert oder wird zu seiner Mitte. Das bestimmt die Gruppe **Hauptfenster** im Schalter **Auswahl** (ab App 3.31.0
**Gewählte Person**) im Kopf des weiteren Fensters.

| Wahl | Was im Hauptfenster geschieht |
|---|---|
| **nur markieren** (Standard auf der Zeitleiste und der Karte) | die Person wird markiert wie im Modus **nur markieren** ([A6.8.1](#A6.8.1)); die Mitte bleibt |
| **fokussieren** (Standard in der Tabelle) | die Person wird zur Mitte des Hauptfensters wie nach Fokussieren an einer Karte, und der Baum wird um sie neu gezeichnet, auch wenn er sie vorher nicht zeichnete |

- **Wo:** die Wahl haben Tabelle, Zeitleiste und Karte eines weiteren Fensters (auf der Karte die Wahl einer Person an
  einem Ort; ein Klick auf den Ort allein schickt nichts). Familie, Nachkommen und Fächer eines weiteren Fensters
  ändern mit einem Klick ihre eigene Mitte und markieren die Person im Hauptfenster nur.
- **Durch die Zeilen gehen:** Pfeiltasten und Klick tun dasselbe. Das Hauptfenster markiert die Person sofort und
  ändert die Mitte erst 200 ms nach der letzten Wahl, und nur auf die zuletzt gewählte Person. Ein Durchgehen der
  Zeilen mit den Pfeiltasten ändert die Mitte so einmal.
- **Meldung und Rückkehr:** unten in der Mitte des Stammbaums im Hauptfenster steht „Mitte in anderem Fenster gewählt“
  mit der Schaltfläche **↶ {Name}** (die Mitte vor der ersten Wahl) und ×. Eine Reihe von Wahlen aus einem Fenster ist
  im Verlauf des Hauptfensters ein Schritt: ein Schritt zurück (die Schaltfläche mit dem Zurück-Pfeil unten links, Alt+←) oder ↶ bringt die Mitte von
  davor zurück. Die Reihe endet mit einem eigenen Schritt im Hauptfenster (Fokussieren, Gehe zu, Zurück- oder Vorwärts-Pfeil, eine andere
  Ansicht), mit dem Schließen der Meldung, mit dem Umstellen der Wahl auf **nur markieren** und mit dem Schließen des
  weiteren Fensters. Das Umstellen der Wahl bringt die Mitte nicht zurück.
- **Eine Person, die das Hauptfenster nicht zeichnet** (bei **nur markieren**): die Ansicht Familie, Nachkommen oder
  Fächer des Hauptfensters sagt „{Name} ist in dieser Ansicht nicht enthalten.“ mit **Gehe zu** (die Person wird zur
  Mitte) und ×.
- **Grenzen:**
  - ein Hauptfenster, das dem Agenten der Forschung folgt, markiert die Person nur; die Mitte bleibt beim Agenten
    ([S4.1.7](S4-research-from-the-app.md#S4.1.7)). Einmal je Reihe sagt es „Agent wird verfolgt – eine in einem
    anderen Fenster gewählte Person wird nur markiert.“; das weitere Fenster hat bei der Wahl „(Agent)“ und im Menü
    „Das Hauptfenster folgt dem Agenten – die gewählte Person wird dort nur markiert.“ Nach einer Pause oder dem Ende des Folgens
    wird nichts nachträglich umgestellt: **fokussieren** gilt ab der nächsten Wahl;
  - eine Person, die inzwischen nicht mehr im Stammbaum ist: die Mitte bleibt, „Die gewählte Person ist nicht mehr im
    Baum.“ Eine Meldung ohne × verschwindet nach 6 s;
  - eine Person, die die Tabelle des Hauptfensters auslässt (Filter, Suche oder Liste; keine angeheftete Zeile und
    keine nur vorübergehend gezeigte Zeile): die Mitte bleibt, die Person wird nicht markiert und die Meldung ohne
    Namen „Die gewählte Person ist in diesem Fenster ausgeblendet.“ verschwindet nach 6 s. Familie, Nachkommen und
    Fächer blenden niemanden aus;
  - eine Person, die schon die Mitte ist: nichts geschieht;
  - bei **aus** in der Gruppe **Dieses Fenster** und wenn das Hauptfenster nicht geöffnet ist, ist die Gruppe
    **Hauptfenster** ausgegraut mit dem Hinweis „Nicht verfügbar – das Teilen der gewählten Person ist in diesem Fenster aus.“
    oder „Das Hauptfenster ist nicht geöffnet.“; die Wahl bleibt gespeichert;
  - die Wahl gilt für ein Fenster und seine Tabelle, Zeitleiste und Karte und übersteht das Neuladen des Fensters
    (F5); jedes weitere Fenster hat seine eigene. Solange keine gewählt ist, entscheidet die Ansicht: die Tabelle
    fokussiert, Zeitleiste und Karte markieren. Ein gewähltes **nur markieren** gilt auch in der Tabelle und
    übersteht das Neuladen des Fensters.
- **Bedienung:** App: im Kopf eines weiteren Fensters **Gewählte Person ▾** → **Hauptfenster** · in diesem Fenster
  gewählte Person: **nur markieren**, **fokussieren**. Der geschlossene Schalter zeigt, was gewählt ist (in einem
  schmalen Fenster verkürzt mit Symbolen); den ganzen Wortlaut hat sein Tooltip.
- **Gilt seit:** App 3.30.0

<!-- zdroj: app:e7d3bb11 src/windows/follow-mode.ts SendMode mark|focus, SENDING table/timeline/map, sendModeKey (sessionStorage okna), getSendModeChoice · src/windows/sat-header.ts followControlParts (FOLLOW_LABEL_MIN_WIDTH 1280, FOLLOW_BOTH_MIN_WIDTH 1100), followSendGroupState (off, no-main, agent), sendModeName = contextMenu.focus malým písmenem, followControlAria · src/windows/satellite.ts sendMode (followSelection && sendModeAvailable), post select intent, seq · app:edaec740 src/windows/window-focus.ts WINDOW_FOCUS_DELAY_MS 200, take (seq), fire (deleted, hidden, followingAgent, focusId), run push/replace, endRun · src/windows/window-selection.ts wireMainSelection (markNotice not-in-view, VIEW_STEP_EVENT, onSendEnded), src/windows/window-start.ts mainFocusDeps (hidden: () => false, drawn family/descendants/fan) · src/ui/window-notice.ts PLAIN_NOTICE_MS 6000 · strings.ts satFollow.*, mainNotice.* · CHANGELOG.cs.md 3.30.0 · dirigent:spec/110 (rozhodnutí 18. 11. 17:35 a 17:45: „Zaměřit“ = nový střed) · app:docs/ZADANI_DEV_vyber-z-okna.md §1–§7 · app:6be873dc src/windows/follow-mode.ts defaultSendMode (table → focus, jinak mark), parseSendMode, setSendMode (ukládá focus i mark) · app:4927ccab src/ui/table-view/table-ui.ts tableHidesPerson (filtr, hledání, seznam; ne pinOutside, tempShown, sources), src/windows/window-start.ts mainFocusDeps hidden, src/windows/window-focus.ts { kind: 'hidden' }, strings.ts mainNotice (skrytá osoba), e2e/windows-send-focus.spec.ts -->

<a id="A6.8.5"></a>
### A6.8.5 Gemerkte Fenster

Ein weiteres Fenster ([A6.8](#A6.8)), das Fenster der Forschungsübersicht
([S4.1.6](S4-research-from-the-app.md#S4.1.6)) und das Fenster eines Abschnitts
([S4.1.12](S4-research-from-the-app.md#S4.1.12)) merkt sich die App auf Wunsch für den Stammbaum. Ein gemerktes
Fenster kehrt nach dem Start der App und nach dem Wechsel zu diesem Stammbaum an seinen Platz zurück. Von selbst wird
nichts gespeichert.

- **Merken:** ⧉ im Kopf des Fensters (**Fenstermenü**) bietet **Weiteres Fenster öffnen** (im Fenster einer Ansicht)
  und **Dieses Fenster merken**. Gespeichert werden die Art des Fensters (eine Ansicht, die Forschungsübersicht, ein
  Abschnitt), Platz, Größe und Bildschirm ([A6.8.6](#A6.8.6)), für den Stammbaum, den das Fenster zeigt. Der Inhalt des
  Fensters (Person, Zoom, Filter der Tabelle) wird nicht gespeichert: das Fenster bekommt ihn vom Hauptfenster wie nach
  ⧉ ([A6.8](#A6.8)). Meldung „Fenster gemerkt“.
- **Erneut und vergessen:** ein gemerktes Fenster hat im Menü **Dieses Fenster erneut merken** (speichert, wie das
  Fenster jetzt steht) und **Dieses Fenster vergessen** („Fenster vergessen“). Ein Verschieben oder eine Änderung der
  Größe nach dem Merken wird nicht gespeichert.
- **Eins je Art:** für einen Stammbaum ist höchstens ein Fenster jeder Ansicht, ein Fenster der Übersicht und ein
  Fenster jedes Abschnitts gemerkt; erneutes Merken derselben Art ersetzt das alte.
- **Öffnen an seinem Platz:** ein Fenster einer gemerkten Art öffnet sich am gemerkten Platz, wie auch immer es
  geöffnet wird (⧉, Strg+Klick, Menü eines weiteren Fensters), ganz auf dem Bildschirm. Läuft schon ein solches
  Fenster, steht das nächste 30 px tiefer und weiter rechts.
- **Nach dem Start und nach dem Wechsel des Stammbaums:** die App wartet 2 s, bis sich die laufenden Fenster melden,
  und bringt die gemerkten Fenster des Stammbaums zurück, die fehlen:
  - erlaubt der Browser der Seite Pop-ups, öffnet sie alle selbst;
  - sonst zeigt sie die Leiste „Gemerkte Fenster: Tabelle, Karte“ (höchstens drei Namen, dann „+ N“) mit **Fenster
    wiederherstellen (N)**. Pro Klick öffnet der Browser nur ein Fenster; die Leiste bietet dann **Nächstes Fenster
    wiederherstellen (noch N)** mit dem Hinweis „Der Browser öffnet pro Klick nur ein Fenster. Alle auf einmal öffnet
    er, wenn Pop-ups für diese Seite erlaubt sind (Symbol neben der Adresse).“;
  - die Leiste verschwindet nach × (**Wiederherstellungsangebot ausblenden**), Esc, nach dem Öffnen eines Fensters auf
    anderem Weg und nach 60 s. Sie wird einmal je Lauf der App und Stammbaum angeboten;
  - die Fenster der Übersicht und der Abschnitte kehren nur bei einem Stammbaum zurück, der die Forschungsübersicht
    öffnen kann (ein Stammbaum aus einer Forschung).
- **Die Übersicht bringt ihre Abschnitte:** die geöffnete Forschungsübersicht (im Hauptfenster wie im Fenster) öffnet
  auch die gemerkten Abschnitte, die nicht laufen, so viele der Klick erlaubt; den Rest bietet die Leiste an.
- **Ein einzeln geschlossenes Fenster:** ein gemerktes Fenster, das geschlossen wird, während das Hauptfenster weiter
  läuft, ist ins Hauptfenster zurückgekehrt: nach dem nächsten Start wird es nicht wiederhergestellt, und die Leiste
  zählt es nicht. Platz, Größe und Bildschirm bleiben; ⧉ öffnet es an seinem Platz, und von da an wird es wieder
  wiederhergestellt. Ein mit dem Hauptfenster geschlossenes Fenster (Schließen, Neuladen der Seite, Beenden des
  Browsers) und das Neuladen des Fensters selbst zählen nicht: nach dem Start kehrt das Fenster zurück.
- **Fensteranordnung:** bei einem Stammbaum mit gemerkten Fenstern hat das Menü ⧉ des Hauptfensters unter **Geöffnete
  Fenster** die Gruppe **Fensteranordnung**: eine Aufzählung („Tabelle, Karte · 2 Fenster“), **Fenster
  wiederherstellen (N)** (wenn welche fehlen; öffnet sie im Klick wie die Leiste) und **Anordnung vergessen**. Das
  vergisst alle gemerkten Fenster des Stammbaums; Meldung „Fensteranordnung vergessen“ mit **Rückgängig**.
- **Grenzen:**
  - die Anordnung gehört zum Stammbaum: ein anderer Stammbaum hat seine eigene oder keine. Sie wird in diesem Browser
    auf diesem Computer gehalten, für höchstens 20 Stammbäume (es geht der am längsten nicht geschriebene); nichts
    geht in den Stammbaum oder in die Forschung;
  - ohne Hauptfenster lässt sich ein Fenster nicht merken: die Einträge sind ausgegraut mit dem Grund „Ohne
    Hauptfenster lässt sich das Fenster nicht merken.“;
  - Telefon, Tablet, ein Fenster schmaler als 640 px und die exportierte App (HTML-Datei) bieten keine Fenster an
    ([A6.8](#A6.8)), also auch keine Anordnung.
- **Bedienung:** App: ⧉ im Kopf eines weiteren Fensters, des Fensters der Übersicht und des Fensters eines
  Abschnitts → **Dieses Fenster merken**, **Dieses Fenster erneut merken**, **Dieses Fenster vergessen**; ⧉ des
  Hauptfensters → **Fensteranordnung** → **Fenster wiederherstellen (N)**, **Anordnung vergessen**; die Leiste
  **Fenster wiederherstellen (N)** nach dem Start.
- **Gilt seit:** App 3.35.0

<!-- zdroj: app:d2281cb1 (3.35.0, commity dd4e6dfd, 5aa47a33) src/windows/window-layout.ts (LAYOUT_KEY localStorage, MAX_LAYOUT_TREES 20, LAYOUT_LIST_NAMES 3, layoutKey druh/sekce, rememberWindow nahradí, inMain, missingWindows, forgetLayout/restoreLayout) · src/windows/window-menu.ts windowMenuItems (another, remember, again, forget; rememberNoMain) · src/windows/window-restore.ts (RESTORE_WAIT_MS 2000, RESTORE_OFFER_MS 60 000, offered jednou za běh a strom, první okno bez klepnutí, continueRun, openSections, otherOpened, canOverview) · src/windows/window-registry.ts placeOf (zapamatované místo, +30 px u dalšího téhož druhu), IN_MAIN_DELAY_MS 1500, markInMain/clearInMain, leave (pagehide) · src/windows/window-controls.ts layoutSection (layoutGroup, layoutSummary, restoreWindows, forgetLayout, layoutForgotten s undo), restore.start po spuštění a změně stromu, onResearchOverviewOpened · src/main.ts overviewWindowMenuButton (isDesktopSystem) · src/ui/research-overview-ui.ts windowMenu v hlavičce okna a sekce · strings.ts win.rememberWindow, rememberAgain, forgetWindow, windowRemembered, windowForgotten, rememberNoMain, windowMenu, openAnother, restoreWindows, restoreNext, restoreLead, restoreMore, restoreOnePerClick, restoreHide, layoutGroup, layoutSummary, forgetLayout, layoutForgotten · e2e/windows-layout.spec.ts · CHANGELOG.cs.md 3.35.0 „Okna“ · dirigent:spec/162 (Otevřené 2. 12.: ručně „Pamatovat si toto okno“; Rozhodnutí: vrácené okno) · prace/1202-app-162-okna, 1202-app-162-monitor -->

<a id="A6.8.6"></a>
### A6.8.6 Ein gemerktes Fenster auf einem anderen Bildschirm

Den Bildschirm eines gemerkten Fensters kennt die App nur mit der Berechtigung des Browsers zur Fensterverwaltung.
Selbst fragt sie nie danach: nur nach einem Klick und dem Satz „Der Browser fragt jetzt nach der Berechtigung zur
Fensterverwaltung. Die App braucht sie nur, um Fenster auf dem zweiten Bildschirm zu platzieren.“ mit **Weiter** und
**Abbrechen**. **Weiter** stellt die Frage des Browsers; die Erlaubnis gibt der Mensch.

| Zustand | Wo sich das Fenster öffnet |
|---|---|
| gemerkt auf dem Bildschirm des Hauptfensters | dort, ganz darauf |
| auf einem anderen Bildschirm, Berechtigung erlaubt | auf diesem Bildschirm (nach seinem Namen, sonst nach dem Platz), ganz darauf |
| dieser Bildschirm nicht angeschlossen | auf dem Bildschirm des Hauptfensters; nach der Wiederherstellung „Der zweite Bildschirm ist nicht angeschlossen: 1 Fenster wurde auf diesem geöffnet.“ |
| auf einem anderen Bildschirm, Berechtigung noch nicht gewählt | zuerst der Satz mit **Weiter** und **Abbrechen**; erlaubt auf seinem Bildschirm, nach **Abbrechen** auf dem Bildschirm des Hauptfensters |
| Berechtigung abgelehnt | auf dem Bildschirm des Hauptfensters mit einem Satz, wo sie erlaubt wird (unten) |
| Browser ohne Fensterverwaltung (Firefox, Safari) | auf dem Bildschirm des Hauptfensters, ohne Satz |

- **Dieses Fenster merken** in einem Fenster außerhalb des Hauptbildschirms fragt bei nicht gewählter Berechtigung
  ebenso. Erlaubt, wird auch der Bildschirm gespeichert; nach **Abbrechen** wird das Fenster ohne ihn gespeichert. Bei
  abgelehnter Berechtigung: „Fenster ohne Bildschirm gemerkt: Ohne Berechtigung zur Fensterverwaltung öffnet es sich
  auf dem Hauptbildschirm. Die Fensterverwaltung lässt sich über das Symbol neben der Adresse › Website-Einstellungen
  erlauben.“
- **⧉ bei einem Fenster von einem anderen Bildschirm** mit abgelehnter Berechtigung: „Ohne Berechtigung zur
  Fensterverwaltung wurde das Fenster auf diesem Bildschirm geöffnet. Die Fensterverwaltung lässt sich über das Symbol
  neben der Adresse › Website-Einstellungen erlauben.“ Öffnet der Browser das Fenster nach seiner Frage nicht mehr (der
  Klick ist inzwischen abgelaufen): „Der Browser hat das Fenster nach seiner Frage nicht geöffnet: Ein weiterer Klick
  öffnet es.“ mit **Fenster öffnen**.
- **Wiederherstellung nach dem Start:** ein Fenster von einem anderen Bildschirm öffnet die App bei nicht gewählter
  Berechtigung nicht ohne Klick; die Leiste bietet es an, und der Klick zeigt den Satz vor der Frage. Bei abgelehnter
  Berechtigung sagt die Leiste einmal „Die Berechtigung zur Fensterverwaltung wurde abgelehnt. Erlauben lässt sie sich
  über das Symbol neben der Adresse › Website-Einstellungen.“, oder nach der Wiederherstellung „Ohne Berechtigung zur
  Fensterverwaltung wurde 1 Fenster vom zweiten Bildschirm auf diesem geöffnet.“ mit dem Satz, wo sich die
  Fensterverwaltung erlauben lässt.
- **Grenzen:** das Hauptfenster wird nicht gemerkt; seine Größe und seinen Platz ändert die App nicht.
- **Bedienung:** Browser: Symbol neben der Adresse › **Website-Einstellungen** › Fensterverwaltung; App: **Weiter**,
  **Abbrechen**, **Fenster öffnen**.
- **Gilt seit:** App 3.35.0

<!-- zdroj: app:d2281cb1 src/windows/window-screens.ts placeRemembered (here, other, missing, ask, denied, silent: bez API), findScreen podle label, clampToScreen, rememberScreenStep, offPrimaryScreen, currentScreenOf (jen granted) · src/windows/window-screen-ask.ts askScreenFirst (screenPermission, continue, cancel; SCREEN_ASK_MS 60 s), openWithScreenAsk (screenDeniedOne, screenOpenClick, openWindowNow; SCREEN_SAY_MS 10 s) · src/windows/window-restore.ts placeOf, showAsk, finish (screenMissing, screenNotAllowed + screenAllowHow), showBar (screenDenied místo restoreOnePerClick) · src/windows/window-menu.ts rememberDeps (rememberedNoScreen) · strings.ts win.screenPermission, continue, screenDenied, screenMissing, screenNotAllowed, screenAllowHow, screenDeniedOne, rememberedNoScreen, screenOpenClick, openWindowNow · e2e/windows-layout.spec.ts (dva podvržené monitory) · dirigent:spec/162 Omezení prohlížeče, Rozhodnutí 2. 12. (monitor) · prace/1202-app-162-monitor -->

<a id="A6.9"></a>
## A6.9 Diashow von Stammbaum, Fotos und Häusern

Die Diashow zeigt Personen, Fotos oder Häuser im Vollbild, eine Station nach der anderen, auf dem Fernseher oder
Beamer bei einem Familientreffen. Stammbaum und Listen ändert sie nicht; nach dem Ende sind Ansicht und zentrale
Person wie vorher.

| Art | Woher |
|---|---|
| **Diashow durch den Stammbaum (TV)** | **Aktionen › Für die Familie › Diashow durch den Stammbaum (TV)…** öffnet den Dialog; das Menü der Person **Diashow ›** Stammlinie / Vorfahren / Nachkommen startet sie sofort mit der letzten Wahl; eine Personenliste **Diashow** |
| **Diashow der Häuser (TV)** | Fenster **Häuser** **Diashow** (angezeigte Häuser); **Tabelle › Häuser** mit zwei oder mehr ausgewählten Zeilen: Statuszeile oder rechte Maustaste; eine Häuserliste **Diashow** |
| **Foto-Diashow (TV)** | Fenster **Materialien** **Diashow** (angezeigte Dateien) oder dasselbe in der Auswahlleiste (ausgewählte); eine Liste von Materialien **Diashow** |

- **Empfohlene Listen:** im Ansichtsmodus startet auch **Diashow** im Einstieg und im Panel **Zum Ansehen empfohlen**
  die Diashow einer Liste ([A11.11.5](A11-lists-of-people.md#A11.11.5)).
- **Inhalt der Diashow** bei Personen: die Stammlinie, die Vorfahren oder die Nachkommen einer Person, **Personen auf
  dem Bildschirm** oder eine **Liste**. Bei Häusern
  und Fotos die angezeigten oder ausgewählten Einträge, oder eine **Liste**. Unter der Wahl steht, wie viele Einträge
  die Diashow hat, wie viele davon lebend sind, wie viele übersprungen werden und wie viele Minuten sie dauert.
- **Liste** in der Diashow aus dem Menü **Aktionen** und aus dem Menü der Person bietet Listen aller Arten in den
  Gruppen **Personen**, **Häuser**, **Fotos und Dateien** an. Die Wahl einer Liste von Häusern oder Fotos schaltet den
  Dialog auf die Diashow dieser Art um, mit deren eigenen Einstellungen.
- **Personen, die der Agent für eine Liste vorgeschlagen hat,** werden wie die bestätigten gezählt und gezeigt.
- **Reihenfolge:** eine Stammlinie nach Generationen ab der ältesten; Vorfahren von der Person zurück; Nachkommen von
  der Person abwärts, Geschwister nach Geburt; Personen auf dem Bildschirm ab der ältesten; eine Liste in ihrer
  eigenen Reihenfolge. Jede Person kommt einmal vor.
- **Weiterschalten:** **Automatisch** (Standard) oder **Per Klick**: weiter mit Klick, Leertaste, Pfeil oder
  Presenter.
- **Tempo** beim automatischen Weiterschalten: **Langsam**, **Mittel** (Standard), **Schnell**. Ein Foto steht 15, 8
  oder 5 s, eine Person bei mittlerem Tempo 5 bis 12 s je nach Länge des Textes.
- **Inhalt und Datenschutz › Angezeigte Angaben:** der Dialog bietet nur an, was mindestens ein Eintrag hat, und sagt,
  wie viele es haben.

  | Station | Standard | Zuschaltbar |
  |---|---|---|
  | Person | **Jahre und Orte**, **Beruf**, **Partner und Kinder**, **Geschichte** | **Verwandtschaft**, **Haus**, **Karte des Geburtsorts**, **Weitere Fotos**, **Kirchenbucheintrag**, **Zeitleiste** |
  | Haus | **Wer hier lebte**, **Zeitraum** | **Wer hier geboren wurde**, **Frühere Nummern**, **Geschichte des Hauses** |
  | Foto | **Datum** | **Namen bei Gesichtern**, **Zoom auf Gesichter**, **Alter der Personen**, **Haus**, **Zwischentitel mit Jahr** (nur bei nach Datum geordneten Fotos) |

  Name und Porträt hat eine Person immer. Von den Ergänzungen **Weitere Fotos**, **Karte des Geburtsorts**, **Haus**,
  **Kirchenbucheintrag** und **Zeitleiste** zeigt eine Station höchstens eine, in dieser Reihenfolge. Das
  **Startbild** mit dem Namen der Diashow ist eingeschaltet.
- **Geschichte** sind höchstens die ersten zwei Sätze der Erzählung der Person, freigegeben oder nicht, ohne
  Kennzeichnung. Wartet neben einer freigegebenen Erzählung eine neue Fassung, erscheint die freigegebene. Eine Person
  ohne Erzählung hat einen Satz aus den Angaben.
- **Geschichte des Hauses** wird aus der laufenden Forschung gelesen, auch wenn die Hausseite noch nicht geöffnet war;
  die Wahl erscheint im Dialog, sobald sie gelesen ist. Die Diashow wartet nicht auf die Geschichten und läuft ohne
  sie, wenn die Forschung nicht läuft.
- **Was nie erscheint:** Zitate, Signaturen, Nummern der Forschung, Hypothesen, Notizen und Dateinamen. Eine Angabe,
  die als Hinweis oder nur als möglich gekennzeichnet ist, wird ausgelassen. Einen Namen beim Gesicht gibt nur ein
  Rahmen, den ein Mensch bestätigt hat.
- **Lebende Personen:**

  | Wahl | Was geschieht |
  |---|---|
  | **Alles zeigen** (Standard) | Lebende erscheinen wie die anderen |
  | **Nur Name und Foto** | die Station einer lebenden Person hat nur Name und Porträt |
  | **Auslassen** | Lebende haben keine Station, und ihre Namen stehen auch bei Fotos und Häusern nicht; in Erzählungen und Titeln steht statt des vollen Namens „lebende Person (ausgelassen)“. Ein Vorname oder Nachname allein bleibt im Text, ebenso die Fotos, auf denen Lebende sind |

  Ein Kirchenbucheintrag, in dem eine lebende Person stehen kann, erscheint bei keiner Wahl.
- **Flug über die Karte:** zwischen den Häusern fliegt die Diashow über die Karte. Ein Haus ohne genaue Lage erscheint
  nur in seiner Gemeinde, ohne Punkt. Ohne Internet stehen statt der Karte die Umrisse der Länder.
- **Fotos, die nur die Forschung hat:** läuft die Forschung, erscheint die ganze Datei (bis 40 MB), sonst eine
  Vorschau. Eine Datei ohne beides und eine Datei, die kein Bild ist, werden übersprungen.
- **Während der Diashow:**

  | Was | Taste oder Bewegung |
  |---|---|
  | anhalten und fortsetzen | Leertaste, Mausklick (bei **Automatisch**) |
  | weiter | →, Bild ab; bei **Per Klick** auch Leertaste, Klick und Tippen |
  | zurück | ←, Bild auf; bei **Per Klick** auch Tippen ins linke Drittel |
  | Bewegen auf dem Touchscreen | seitliches Wischen |
  | Ende | Esc, **Diashow beenden** |

  Die Schaltflächen und die Position („4 von 21“) kommen mit einer Mausbewegung oder Berührung und verschwinden nach 3
  s. Der Bildschirm schaltet sich während der Diashow nicht ab.
- **Ende:** das letzte Bild bleibt mit **Noch einmal** und **Beenden** stehen und sagt, wie viele Fotos nicht geladen
  wurden.
- **Grenzen:**
  - die Wahl merkt sich das Gerät für jeden Stammbaum und jede Art der Diashow; in einer HTML-Datei und im
    Ansichtsmodus nur bis zum Schließen der Seite;
  - die Diashow durch den Stammbaum läuft in der Ansicht **Familie**; aus Fächer, Zeitleiste und Karte schaltet sie
    dorthin um und kehrt nach dem Ende zurück;
  - mit reduzierter Bewegung im System gibt es keinen Flug, und die Bilder wechseln nur;
  - ein Paarfoto erscheint in der Diashow durch den Stammbaum nicht
    ([A12.4](A12-portrait-and-couple-photo.md#A12.4)).
- **Bedienung:** App: die Stellen in der ersten Tabelle; im Dialog **Starten** (Enter). Auf dem Telefon ist
  **Diashow** bei einer Liste unter ⋯, in den Fenstern **Häuser** und **Materialien** nur als Symbol.
- **Gilt seit:** App neuer als 3.41.0. Bis 3.41.0 ging die Diashow nur durch die Personen auf dem Bildschirm, ohne
  Dialog und ohne Wahl.

<!-- zdroj: app:79039ce6 src/slideshow-items.ts, src/ui/slideshow-dialog.ts (listGroups všech druhů, navržené osoby se počítají), src/ui/slideshow-houses.ts readHousesAhead, src/slideshow-stop.ts houseStory · strings.ts slideshow.* -->
<!-- zdroj: app:6b4f2dde, b62ffe69, c4d391d0, 34abb282, ab430142, 96d8af29, a5266d52, fe8ef202, da1880a3, f4226817, 8d5eb18e, 4c4d3539, 7a1e4444, 9afd6fa0, 0fc7cda0, 56a57c93 src/slideshow-items.ts (pořadí), src/slideshow-stop.ts (SLIDESHOW_DETAILS, SLIDESHOW_DEFAULT_DETAILS, storyLine, isTold, personStop extra, registerEntry), src/slideshow-tempo.ts, src/slideshow-prefs.ts (strom.slideshow.v1), src/slideshow-map.ts, src/ui/slideshow.ts slideshowKey, onSlideshowClick, src/ui/slideshow-dialog.ts, slideshow-files.ts, slideshow-houses.ts · strings.ts slideshow.* · SPEC.md 1225-app-056-* · dirigent:spec/056 -->
