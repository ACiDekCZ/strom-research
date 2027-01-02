<a id="A9"></a>
# A9 Bedienung der App

Wo in der Strom-App was ist, wie die Bedienelemente heißen und was dem Menschen bleibt. Es gilt gleich für den
Menschen, für einen Bildschirmleser und für einen Agenten, der die Seite mit den Werkzeugen des Browsers liest.
Beschreibt die Strom-App 3.25.0 und die Forschung 1.29.0; die Suche im Stammbaum ([A9.10](#A9.10)) die App 3.36.0 und die Forschung 1.41.0;
die Eingabe von Personen ([A9.11](#A9.11) bis [A9.13](#A9.13)) die App 3.38.0.

<!-- zdroj: dirigent:spec/063-computer-use-usnadnit K1.1, K1.3, K1.4, K1.5 · test/vysledek-063-pruzkum.md kolo 2 (A1–A7) · app:CHANGELOG.cs.md 3.25.0 -->

<a id="A9.1"></a>
## A9.1 Wo was ist

Die App zeigt das Umfeld einer Person ([A1.3](A1-the-app-in-brief.md#A1.3)). Was eine Person betrifft, steht im Menü
der Person; was den ganzen Stammbaum betrifft, steht in der Leiste und im Menü **Aktionen**.

| Aufgabe | Wo in der App | Regel |
|---|---|---|
| eine Person oder irgendetwas im Stammbaum finden | Feld **Im Stammbaum suchen…** in der Leiste (bis App 3.35.0 **Person suchen...**) | [A9.10](#A9.10), [A4.8](A4-surnames-and-families.md#A4.8) |
| Menü der Person | Klick auf die Personenkarte oder Enter auf der Karte; auf einem Touch-Gerät öffnet langes Drücken der Karte ein Blatt von unten mit denselben Aktionen; im Ansichtsmodus das Lesedetail der Person | [A6.1](A6-views.md#A6.1), [A9.9.1](#A9.9.1) |
| Was die Forschung über die Person weiß | Menü der Person → **Forschung → Was die Forschung weiß** | [S3.2](S3-what-the-research-knows.md#S3.2) |
| Quellen der Person | Menü der Person → **Quellen** | [A3.6](A3-evidence-in-the-app.md#A3.6) |
| Quellen des Stammbaums | **Aktionen → Quellen** | [A3.1](A3-evidence-in-the-app.md#A3.1) |
| eine Person bearbeiten | Menü der Person → **Bearbeiten** | [S2](S2-edits-from-the-app.md), beim Verfolgen [A9.3](#A9.3) |
| Ansicht Karte und weitere Ansichten | Umschalter der Ansichten in der Leiste; auf Telefon, Tablet und im Fenster bis 1024 px die untere Leiste und **Mehr → Ansicht** | [A6](A6-views.md), [A9.5](#A9.5) |
| der ganze Stammbaum in Zeilen, CSV- und XLSX-Export | **Tabelle** im Umschalter der Ansichten; auf Telefon, Tablet und im Fenster bis 1024 px **Tabelle** in der unteren Leiste | [A6.7](A6-views.md#A6.7) |
| Personenlisten (feste, automatische, Arbeitslisten) | **Aktionen → Listen…**; auf dem Telefon **Mehr → Listen** | [A11](A11-lists-of-people.md) |
| Porträtausschnitt, Paarfoto | Bearbeiten der Person → **Foto auswählen**, **Ausschnitt bearbeiten**; Bearbeiten der Person → **Beziehungen verwalten** → Zeile **Foto**; ab App 3.31.0 auch **Porträt aus einem Foto…** im Kopf der Bearbeitung der Person und auf der Seite einer Person ohne Porträt, auf der Personenseite ⋯ **Porträt ändern…** | [A12](A12-portrait-and-couple-photo.md) |
| Minikarte oder Stammbaum-Legende einklappen | Reiter über der Minikarte; **◯** in der Legende | [A9.6](#A9.6) |
| Vollbild (Telefon und Tablet) | **Mehr → Vollbild**; auf dem iPhone in Safari **Mehr → Vollbild…** | [A9.5](#A9.5) |
| eine Ansicht oder die Forschungsübersicht in einem eigenen Fenster (am Computer) | ⧉ **In neuem Fenster öffnen** neben dem Ansichtsumschalter; Strg+Klick (macOS ⌘+Klick) auf den Reiter einer Ansicht; ⧉ in der Leiste der Tabelle und im Kopf der Übersicht | [A6.8](A6-views.md#A6.8), [S4.1.6](S4-research-from-the-app.md#S4.1.6) |
| Kartenhintergrund | **Karte anzeigen** beim Hinweis, dass der Hintergrund von openstreetmap.org geladen wird | [A9.4](#A9.4) |
| Orte ohne Karte | Statusleiste der Karte → **⌖ N Orte auf der Karte finden**, **In der Forschung suchen**, **Orte**; in der Forschung der Abschnitt **Wartet auf Bearbeitung** | [A6.5.2](A6-views.md#A6.5.2), [A6.5.10](A6-views.md#A6.5.10), [R4.5](R4-places.md#R4.5) |
| Arbeit der Forschung | Panel der Forschung, **⤢ Übersicht öffnen**; Menü **Forschung → Forschungsübersicht** | [S4.1](S4-research-from-the-app.md#S4.1) |
| was auf den Menschen wartet | Panel, Abschnitt **Wartet auf Bearbeitung**; Menü **Forschung → Wartet auf Bearbeitung** | [S4.4](S4-research-from-the-app.md#S4.4) |
| Verfolgen der Forschung | **Live verfolgen**; Ende **Verfolgung beenden** | [S1.4](S1-connecting-app-and-research.md#S1.4), [A9.3](#A9.3) |
| Senden der Änderungen an die Forschung | **Forschung → Weitere Aktionen → Forschung für diesen Stammbaum… → Änderungen senden** | [S2.2](S2-edits-from-the-app.md#S2.2) |
| Regeln und Begriffe | **Aktionen → So funktioniert Strom** | [A1.7](A1-the-app-in-brief.md#A1.7) |
| zurück zur Standardperson des Stammbaums | ⌂ am Anfang von **Fokussiert auf**; die Taste H | [A6.1.6](A6-views.md#A6.1.6), [A9.8](#A9.8) |
| eine Aktion, die eine Weile dauert | der Zustand auf der Schaltfläche (ein Rad und was gerade geschieht); eine lange Aktion in einer Meldung mit Fortschritt | [A9.7](#A9.7) |
| der Stammbaum nur zum Lesen, ohne Bearbeiten, Prüfungen und Forschungsaktionen | **Aktionen → Ansichtsmodus**; **Einstellungen › Stammbaumansicht › Ansichtsmodus für diesen Stammbaum**; auf dem Telefon **Mehr → Ansichtsmodus**; zurück **Bearbeiten** in der Leiste | [A9.9](#A9.9) |

- **Grenzen:**
  - die Einträge der Forschung gibt es nur bei einem Stammbaum aus der Forschung; Schaltflächen, die die Forschung
    öffnen, nur auf dem Computer, auf dem die Forschung läuft ([S3.2](S3-what-the-research-knows.md#S3.2));
  - die App verbindet sich mit der Forschung über einen Link aus dem Terminal, `strom app`
    ([S1.2](S1-connecting-app-and-research.md#S1.2)).
- **Bedienung:** wie in der Tabelle.
- **Gilt seit:** App 3.25.0 (Übersicht; jeder Ort gilt seit der Version in seiner Regel); 3.36.0: Feld **Im Stammbaum suchen…**

<!-- zdroj: app:index.html search input (search.placeholder; od 3.36.0 app:cc8fc500 src/ui/search.ts search.placeholderTree) · src/renderer.ts card.onclick → UI.showContextMenu, klávesy Enter/Space · src/ui/bottom-sheet.ts (dlouhý stisk, menu.sectionView) · SPEC.md Long-press → bottom sheet · strings.ts search.placeholder, mobileMenu.more, menu.sectionView, map.tilesNotice, map.tilesNoticeOk, research.stop · cesty z pravidel A3.1, A3.6, A6, A6.5.2, A11 (od 3.30.0, index.html #actions-lists-row, bottom-sheet.ts sheet-lists), A12 (od 3.30.0, app:88859da2 person-modal.ts, 9a47896e relationships-panel.ts; tlačítka otočení fotky přesunuta do editoru), S1.4, S2.2, S3.2, S4.1, S4.4, A1.7 · okna: A6.8, S4.1.6 (app:4b1373a7 src/windows/window-controls.ts) · dolní lišta a Celá obrazovka: A9.5 (app:4b1373a7, commit bb5e4d12) · akce, která trvá: A9.7 (app:2d01dffd src/ui/busy.ts) · režim prohlížení: A9.9 (app:37a1d381 src/ui/browse-mode-ui.ts, src/ui/person-read-ui.ts) -->

<a id="A9.2"></a>
## A9.2 Bedienelemente haben einen lesbaren Namen

Jedes Bedienelement hat einen Namen, den ein Bildschirmleser und auch ein Werkzeug des Browsers, das die Seite liest,
lesen. Das Aussehen ändert sich dadurch nicht.

- **Grenzen:**
  - Schaltflächen nur mit einem Symbol haben einen Namen: Vergrößern, Filter, zurück und vor, Drehen eines Fotos (ab
    App 3.30.0 im Editor für den Porträtausschnitt, [A12.1](A12-portrait-and-couple-photo.md#A12.1)), Vorschau, die
    Liste bei der Personensuche (**Liste anzeigen**), eine verknüpfte Datei, der Link zur Quelle eines Ortes (**Quelle
    öffnen**) und weitere;
  - geschlossene Dialoge und Menüs werden nicht gelesen: sie sind weder im Baum der Barrierefreiheit noch in dem, was
    ein Werkzeug des Browsers auf der Seite findet;
  - das Blatt von unten nimmt während des Ausfahrens keinen Klick und kein Tippen an, damit kein anderer Eintrag
    getroffen wird;
  - mit reduzierter Bewegung (Einstellung des Systems) erscheinen Menüs, Meldungen und das Blatt von unten ohne
    Animation;
  - ein ausgegrauter Eintrag wird auch mit seinem Grund gelesen, startet aber nichts ([A9.3](#A9.3)).
- **Bedienung:** keine: es gilt von selbst. Reduzierte Bewegung: Einstellungen des Systems.
- **Gilt seit:** App 3.25.0

<!-- zdroj: app:commity c641f7b8 (aria-label ikonových prvků, e2e a11y-names), 76f08f6a + 322b08c3 (zavřené dialogy a menu mimo strom přístupnosti, spodní panel inert při vysouvání, prefers-reduced-motion), 4a8b4fed · strings.ts personPicker.showList, places…dSourceOpen · CHANGELOG.cs.md 3.25.0 „Čtečky obrazovky“ · dirigent:test/vysledek-063-pruzkum.md A1–A3 -->

<a id="A9.3"></a>
## A9.3 Bearbeiten beim Verfolgen der Forschung

Ein Stammbaum, der live verfolgt wird, ist nur zum Lesen ([S1.4](S1-connecting-app-and-research.md#S1.4)). Die App
zeigt, warum eine Bearbeitung nicht geht und wie das Verfolgen beendet wird.

- **Grenzen:**
  - beim Verfolgen zeigt das Menü der Person ein ausgegrautes **Bearbeiten** mit dem Grund **Beim Verfolgen der
    Forschung nur zum Lesen.** und gleich darunter **Verfolgung beenden**. Das gilt am Computer und auf dem Telefon;
  - **Verfolgung beenden** im Menü der Person beendet das Verfolgen genauso wie die Schaltfläche im Panel der
    Forschung;
  - nach dem Ende des Verfolgens fragt die App sofort einmal **Wie sollen Änderungen an die Forschung gehen?**, wenn
    sie beim Stammbaum noch nicht gefragt hat und die Forschung läuft und Änderungen annimmt
    ([S2.2](S2-edits-from-the-app.md#S2.2)).
- **Bedienung:** App: Menü der Person → **Verfolgung beenden**; Panel der Forschung → **Verfolgung beenden**.
- **Gilt seit:** App 3.25.0
- **Ab App 3.33.0:** im Ansichtsmodus läuft das Verfolgen weiter, aber ohne das Panel der Forschung; statt des Menüs
  der Person steht das Lesedetail ohne **Bearbeiten** und **Verfolgung beenden**. Unter der Zeile **Ansichtsmodus**
  steht **Der Stammbaum folgt der Forschung.** ([A9.9.1](#A9.9.1)).

<!-- zdroj: app:src/ui/context-menu.ts (edit-following disabled + note, live-stop link), src/ui/bottom-sheet.ts (aria-disabled), src/ui/research-sync-ui.ts researchAskSendModeAfterFollow · strings.ts contextMenu.editFollowing, research.stop, treeSettings.askTitle · commity ffed0d42, cc26c35a, cf0352cd · CHANGELOG.cs.md 3.25.0 „Úpravy během sledování výzkumu“ · dirigent:spec/063-computer-use-usnadnit K1.4 · 3.33.0: app:37371241 src/ui/research-ui.ts (isBrowse → live-panel pryč, syncLiveFollow dál), index.html #actions-browse-follow, context-menu.ts větev isBrowse · dirigent:spec/153 K1.3 -->

<a id="A9.4"></a>
## A9.4 Der Agent in der App

Ein Agent, der die Strom-App steuert, steuert sie mit den Werkzeugen der Seite im Browser, so wie ein Bildschirmleser
sie liest. Aktionen der Forschung gehen zuverlässiger mit dem Befehl `strom`. Strom empfiehlt nirgends, die
Computersteuerung einzuschalten ([R12.10](R12-where-the-agent-works.md#R12.10)).

- **Grenzen:**
  - Werkzeuge der Seite haben der eingebaute Browser der App Claude und Claude in Chrome. Die Computersteuerung in der
    App Claude liest den Browser nur (Bildschirmfoto): klicken und schreiben lässt sich darin nicht
    ([R12.10](R12-where-the-agent-works.md#R12.10));
  - die Brücke zur Strom-App bleibt dem Agenten verschlossen: der Agent arbeitet mit der Seite, nicht mit der Brücke
    ([R12.2](R12-where-the-agent-works.md#R12.2));
  - die Zustimmung zum Kartenhintergrund (**Karte anzeigen**), die Frage **Wie sollen Änderungen an die Forschung
    gehen?** und weitere Wahlen und Einstellungen des Menschen bleiben dem Menschen.
- **Nur Methodik:** der Agent klickt auf ein Bedienelement nach dem Verweis, den ihm das Werkzeug zum Suchen auf der
  Seite gegeben hat, nicht nach Koordinaten, und wartet, bis das Blatt von unten ausgefahren ist, bevor er erneut
  klickt. Aktionen der Forschung macht er mit dem Befehl `strom` in seiner Kommandozeile; in der App nur, was der
  Befehl nicht hat. Auf eine Wahl des Menschen klickt er nicht: er sagt, was auf den Menschen wartet.
- **Bedienung:** keine: es gelten die Anweisungen im Ordner der Forschung (`AGENTS.md`).
- **Gilt seit:** Forschung 1.29.0; App 3.25.0

<!-- zdroj: research:src/agents/files.ts AGENTS.md „## When you have computer use“ (page tools, click by the reference find gives, never by coordinates, wait until a sliding panel has stopped; Claude's computer use only looks at browsers; research through strom; consent or setting left to the person: map's OpenStreetMap, how edits are sent) · CHANGELOG.cs.md 1.29.0 · src/core/browser.ts + src/core/bridgeguard.ts (most odmítnut) · dirigent:test/vysledek-063-pruzkum.md kolo 1 (úrovně), kolo 2 (klik přes ref z find spolehlivý, klik podle souřadnic během vysouvání trefil jinou položku; souhlas Zobrazit mapu nekliknut; místo mimo mapu v Čeká na vyřízení) · spec/063-computer-use-usnadnit K1.2, K1.3, K1.5 -->

<a id="A9.5"></a>
## A9.5 Die untere Leiste auf Telefon und Tablet

Auf Telefon, Tablet und im Fenster bis 1024 px hat die App statt des Umschalters der Ansichten eine untere Leiste.
Die übrigen Ansichten und Aktionen stehen im Blatt **Mehr**.

- **Untere Leiste:** **Familie** | **Nachkommen** | **＋** (Person hinzufügen; nur in einem Stammbaum, der sich
  bearbeiten lässt) | **Tabelle** | **Mehr**. Eine offene Familie, Nachkommen oder Tabelle wird in der Leiste
  hervorgehoben; ein offener Fächer, eine offene Karte oder Zeitleiste hebt **Mehr** hervor.
- **Mehr → Ansicht:** **Fächer** | **Karte** | **Zeitleiste**. Auf dem Telefon steht darunter die Zeile **Auswahl**
  ([A6.6.1](A6-views.md#A6.6.1)) in Familie, Nachkommen und Fächer jedes Stammbaums mit Personen; nicht bei
  Zeitleiste, Karte und Tabelle. Bis App 3.30.0 stand dort die Wahl der Stammlinie, nur wenn der Stammbaum sie anbot.
- **Vollbild:** Im Blatt **Mehr** steht **Vollbild**, im Vollbild **Vollbild beenden**. Die Leisten des Browsers
  nehmen dann keinen Platz ein.
  - Es wird nur angeboten, wo der Browser einer Seite das Vollbild erlaubt, und nur mit der unteren Leiste. Ein
    quer gehaltenes Telefon hat es als vierte Kachel in der Zeile **Ansicht**.
  - Auf einem iPhone oder iPad, dessen Browser einer Seite kein Vollbild erlaubt (Safari auf dem iPhone), steht
    stattdessen **Vollbild…** mit einem Hinweis: Strom auf dem Home-Bildschirm (**Teilen → Zum Home-Bildschirm**)
    öffnet sich ohne die Leisten des Browsers, hat aber einen eigenen, getrennten Speicher; ein Stammbaum kommt
    durch Export und Import hinein. Die vom Home-Bildschirm gestartete App hat diese Zeile nicht.
  - Lehnt der Browser das Vollbild ab, bleibt das Fenster, wie es ist.
- **Ab App 3.33.0:** das Blatt **Mehr** hat die Zeile **Ansichtsmodus** unter **Rückgängig** und **Wiederholen**. Im
  Ansichtsmodus ist **Ansichtsmodus** die erste, ohne **Rückgängig**, **Wiederholen**, **Stammbaum:**, Forschung und
  Import; die untere Leiste ist ohne **＋** ([A9.9.1](#A9.9.1), [A9.9.2](#A9.9.2)).
- **Bedienung:** untere Leiste; **Mehr → Ansicht**; **Mehr → Vollbild**.
- **Gilt seit:** App 3.28.0 (bis 3.27.0 hatte die untere Leiste **Zeitleiste** statt **Tabelle**, und die Tabelle
  stand unter **Mehr → Ansicht**)

<!-- zdroj: app:4b1373a7 index.html #bottom-bar (bb-view-family, bb-view-descendants, bottom-bar-fab edit-only, bb-view-table, bb-view-more) · src/ui/misc.ts:530–533 (active: table na liště; fan, map, timeline → Více) · src/breakpoints.ts isTabletOrMobile (≤ 1024 px), isPhoneBar, MQ_PHONE_LANDSCAPE · src/ui/bottom-sheet.ts blok 5 (Pohled: fan, map, timeline; rodRow jen isPhoneBar, ne timeline/map/table; fullscreenRow jen isTabletOrMobile, na šířku čtvrtá dlaždice) · src/ui/fullscreen.ts fullscreenOffer (fullscreenEnabled → enter/exit; iOS a ne standalone → ios-hint; jinak nic), toggleFullscreen (odmítnutí: okno beze změny) · src/file-copy.ts isIosDevice · src/pwa.ts isStandaloneDisplay · strings.ts mobileMenu.fullscreen, fullscreenExit, fullscreenIos, fullscreenIosText, menu.sectionView, viewModeSwitch.* · commit bb5e4d12 (dřív bb-view-timeline a v Pohledu Tabulka) · dirigent:spec/082-tester-3.28 K1.1, K1.3 · prace/1112-app-tester-328-telefon · 3.33.0: app:539a937f src/ui/bottom-sheet.ts browseSheetRow, showMoreMenuSheet (browse), index.html body.browse-mode .bottom-bar-fab · dirigent:spec/153 K2.2 -->

<a id="A9.6"></a>
## A9.6 Minikarte und Stammbaum-Legende lassen sich einklappen

Minikarte und Stammbaum-Legende lassen sich einklappen, damit sie den Stammbaum nicht verdecken. Das Gerät merkt sich
die Wahl für alle Stammbäume. Einklappen ist kein Ausschalten: ob das Element überhaupt erscheint, bestimmen weiter
die Einstellungen **Minikarte** und **Stammbaum-Legende**.

- **Minikarte** (Computer und Tablet, Ansichten Familie und Nachkommen, wenn der Stammbaum größer als das Fenster
  ist):
  - an der oberen Kante des Blocks mit der Minikarte ist ein Reiter: ⌄ klappt die Minikarte ein (**Minikarte
    einklappen**), eine eingeklappte hat einen Reiter mit dem Zeichen der Minikarte (**Minikarte ausklappen**). Mit
    der Maus ist der Reiter nur beim Überfahren des Blocks oder bei Tastaturfokus sichtbar, bei Berührung immer;
  - eine eingeklappte Minikarte wird ausgeblendet und nicht gezeichnet; die Zoom-Schaltflächen bleiben an ihrem
    Platz;
  - Standard ist ausgeklappt. Das Telefon hat keine Minikarte.
- **Stammbaum-Legende:**
  - **◯** klappt die Legende zu einem Chip „◯ Legende“ ein, und der Chip klappt sie wieder aus. Schaltfläche ist der
    erste Teil der Pille (beim Überfahren wird daraus ⌄, **Legende einklappen**) und im Feld mit den Zeichen der
    Karten der ganze Kopf „◯ Legende ⌄“;
  - Standard ist ausgeklappt. Ziehen mit der Maus über die Legende außerhalb der Schaltfläche verschiebt weiter den
    Stammbaum;
  - der eingeklappte Chip hat einen Punkt, wenn die Ansicht eine Art Kartenzeichen zeigt, die die Legende auf diesem
    Gerät noch nicht ausgeklappt gezeigt hat; ein Bildschirmleser liest „Legende, neues Zeichen“. Nach dem
    Ausklappen verschwindet der Punkt;
  - **Telefon** (hochkant und quer): die Legende ist immer ein Chip. Tippen öffnet sie als Blatt von unten (quer als
    Feld rechts) mit der Überschrift „◯ Legende“ und **Fertig**. Es schließen **Fertig**, Tippen daneben, Ziehen nach
    unten (quer nach rechts) und Esc. Nach dem Neuladen der Seite öffnet es sich nicht von selbst, und das Telefon
    liest und schreibt die Wahl des Geräts nicht;
  - ab App 3.30.0 zeigt die Legende neben den Geschlechtsringen auch die **Linienmarkierung** in der gewählten Form
    ([A6.1.5](A6-views.md#A6.1.5)).
- **Grenzen:** ohne Speicher des Browsers (privates Fenster) gilt die Wahl, bis die Seite geschlossen wird.
- **Bedienung:** Reiter über der Minikarte; **◯** in der Legende, Chip „◯ Legende“. Ausschalten: Einstellungen
  **Minikarte**, **Stammbaum-Legende**.
- **Gilt seit:** App 3.28.0
- **Ab App 3.31.0:** auf dem Telefon (hochkant und quer) haben die **Einstellungen** keine Zeile **Minikarte**, weil
  die Minikarte dort nicht erscheint.

<!-- zdroj: app:f5d56ed3 src/ui/minimap.ts readMinimapOpen (strom-minimap-open, výchozí otevřeno), setMinimapFold (ouško jen když je minimapa nabízená), updateMinimap (isMinimapEnabled, mobil a telefon na šířku bez minimapy, STANDALONE_VIEWS, sbaleno: display none, nic se nekreslí) · src/ui/tree-legend.ts readTreeLegendOpen (strom-tree-legend-open, výchozí otevřeno), readTreeLegendSeen / noteTreeLegendSeen (strom-tree-legend-seen), syncTreeLegendFold (tečka, aria-label title + newMark, telefon vždy čip), openTreeLegendSheet (Hotovo = tour.done, klepnutí vedle, tažení 80 px dolů / doprava na šířku, nečte ani nepíše volbu), paměť bez úložiště · src/ui/misc.ts updateLegendMarks (data-marks: story-own, story-other, action, cross) · src/storage-keys.ts TREE_UI_STORAGE_KEYS · index.html .minimap-toggle (hover / pointer coarse), #tree-legend .tree-legend-toggle, pointer-events · strings.ts minimap.title, collapse, expand, settingLabel; legend.title, collapse, expand, newMark; settings legendLabel · app d78ba58b · dirigent:prace/1113-app-drobnosti-1112 · ZADANI_DEV_drobnosti-1112 §2 · 3.31.0: app:8bbd45cb index.html #minimap-setting-row skrytý při max-width 640px nebo telefonu na šířku · dirigent:prace/1122-app-mobil-drobnosti -->

<a id="A9.7"></a>
## A9.7 Eine Aktion, die eine Weile dauert

Eine Schaltfläche oder ein Link, deren Aktion eine Weile dauert, zeigt, dass sie arbeitet, und endet mit einer
einzigen Nachricht: es hat geklappt, oder warum nicht. Ein zweiter Klick startet inzwischen nichts erneut.

- **Grenzen:**
  - das Element sperrt sich gleich nach dem Klick. Ein zweiter Klick, Enter oder Leertaste startet nichts erneut. Das
    Element wird nicht grau, behält seine Farbe und den Tastaturfokus und ändert seine Breite nicht;
  - der Zustand erscheint erst nach 120 ms, damit kurze Aktionen nicht flackern, und bleibt mindestens 300 ms zu
    sehen: ein Rad und Worte, was gerade geschieht. Das Verb wechselt in die Form „Wird …“ (**Senden** → **Wird
    gesendet…**), sonst steht **Wird geladen…**; ein Link ins Terminal sagt **Forschung wird geöffnet…**
    ([S4.5](S4-research-from-the-app.md#S4.5)). Bei reduzierter Bewegung (Systemeinstellung) stehen statt des Rads
    drei Punkte;
  - ein Link im Text und ein Menüeintrag behalten ihren Text, das Rad steht dahinter. Eine Schaltfläche nur mit
    Symbol (⋯, ✕) hat das Rad an Stelle des Symbols in derselben Größe. Eine Aktion aus einem Menü, das sich nach dem
    Klick schließt, lässt ihren Zustand an der Zeile, zu der sie gehört (Aufgabe, Richtung, Material); ohne eine
    solche Zeile trägt ihn eine Meldung;
  - eine Liste oder ein Element, das während der Arbeit neu gezeichnet wird (die Brücke wird jede Sekunde gefragt),
    hält den Zustand ohne Unterbrechung: das neue Element hat ihn sofort, deshalb lässt es sich inzwischen nicht
    erneut anklicken;
  - ein Erfolg, wo das Ergebnis sonst nicht zu sehen ist, zeigt auf dem Element 2 s lang ein Häkchen mit einem Wort
    (**Geschrieben**, **Gespeichert**);
  - ein Misserfolg ist ein Satz direkt unter dem Element mit **Erneut versuchen**. Ist das Element inzwischen
    verschwunden (ein geschlossenes Menü oder ein geschlossener Dialog), sagt dasselbe eine Meldung; eine Meldung über
    einen Fehler schließt sich nicht von selbst und hat ✕. Ein Browserfenster mit Hinweis wird nicht verwendet.
    „Nichts gefunden“ ist kein Fehler: es steht ein neutraler Satz mit **Anders suchen** ([A9.7.4](#A9.7.4));
  - jede Aktion hat ein Zeitlimit nach dem, worauf sie wartet: eine Anfrage an die Forschung 15 s, ein Schreiben in
    die Forschung 30 s, Laden oder Senden des Stammbaums 120 s, Öffnen des Terminals 10 s, Arbeit an der
    Warteschlange 30 s, ein Dienst im Internet 10 s je Anfrage; weitere Limits stehen in [A9.7.4](#A9.7.4). Eine
    Berechnung im Browser hat kein Limit;
  - auf Telefon und Tablet gilt dasselbe. Ein Blatt mit einem Menü von Aktionen schließt sich nach der Wahl sofort,
    und die Zeile trägt den Zustand.
- **Bedienung:** nichts: gilt von selbst.
- **Gilt seit:** App 3.30.0, in der ganzen App: Links ins Terminal, **Senden**, die Übergabe des Stammbaums an die
  Forschung, das Laden einer Version aus der Forschung, das Wechseln des Stammbaums, **An der Warteschlange
  arbeiten…**, **Text aller Anfragen**, die Schaltflächen in Meldungen, Menüeinträge, Links und Symbole, Schreiben in
  die Forschung ([A9.7.2](#A9.7.2)), Berechnungen und Dateien ([A9.7.3](#A9.7.3)). Bis 3.29.0 hatten manche Stellen
  ein eigenes Rad, andere nichts, und ein arbeitendes Element wurde abgedunkelt.
- **Ab App 3.38.0 (Forschung 1.43.0):** beim Laden einer Version aus der Forschung zählt das Limit von 120 s nur die
  Stille der Forschung; solange die Forschung den Stammbaum zusammensetzt, wartet das Laden
  ([S1.4](S1-connecting-app-and-research.md#S1.4)).

<!-- zdroj: app:2d01dffd, 7b69dba9, 574e7ef9, 6ee5a7f7, f63cc742, 3f841191, 1473151c, d2bdabac, c02df469, 6093a386, 58539c82 src/ui/busy.ts (runBusy: zámek 0 ms aria-disabled, BUSY_SHOW_MS 120, BUSY_MIN_MS 300, BUSY_DONE_MS 2000, šířka v jedné buňce .bl, bez ztlumení, konec věta .busy-msg + retry, prvek pryč → toast, BUSY_TIMEOUTS bridge 15 s, write 30 s, tree 120 s, terminal 10 s, queueWork 30 s, network 10 s, local bez limitu; reducedMotion tři tečky) · strings.ts busy.generic, sending, openingResearch, done.written, done.saved, retry · CHANGELOG.cs.md 3.30.0 „Tlačítka, která čekají“ · app:docs/ZADANI_DEV_tlacitka-cekani.md §1, §10, §13.1 (fáze 0–1) · dirigent:prace/1118-app-tlacitka-a · fáze 2–4: app:79a05311 (00fd19b6..2e1ec36f, 727f2fa7) src/ui/busy.ts trailsSpinner (a, .link, menuitem: kolečko za textem), iconOnly (kolečko místo ikony), rowOf (§4: stav na řádku), toastWhenGone, MutationObserver přenos stavu na překreslený prvek (727f2fa7, dřív kontrola co 400 ms); 00852929 jediné .busy-spin, ztlumení pracujících pryč; ZADANI_DEV §4, §5, §10.1, §11.1 · BUSY_TIMEOUTS.satellite 10 s a busy.mainWindowSilent v kódu jsou, ale žádné místo je nepoužívá: nepopsáno (nález) · dirigent:prace/1118-app-tlacitka-b, 1118-app-tlacitka-n1 -->

<a id="A9.7.1"></a>
### A9.7.1 Eine lange Aktion: Fortschritt in einer Meldung

Eine Aktion, die länger dauert, zeigt ihren Fortschritt in einer Meldung: was gerade geschieht und wie lange es
dauert.

- **Grenzen:**
  - die Meldung mit Fortschritt erscheint, wenn die Aktion länger als 3 s läuft oder wenn das Element, das sie
    gestartet hat, verschwunden ist. Sie hat einen Titel, einen Schritt („2 von 5“), ab 10 s die Zeit („· 12 s“) und
    nach der doppelten üblichen Dauer, frühestens nach 20 s, **Dauert länger als üblich.** Ein Erfolg zeigt 4 s lang
    eine Zusammenfassung mit Häkchen;
  - **Abbrechen** hat nur eine Aktion, die sich wirklich abbrechen lässt. Ein Schreiben in die Forschung lässt sich
    nicht abbrechen. Das Schließen eines Dialogs bricht die Aktion nicht ab;
  - die Übergabe des Stammbaums an die Forschung zeigt die Schritte (**Sicherung wird gespeichert**, **GEDCOM wird
    erstellt**, **Die Forschung übernimmt den Stammbaum**, Laden), und der Dialog lässt sich mit **Im Hintergrund
    fortsetzen** weiterlaufen lassen;
  - das Wechseln des Stammbaums sendet zuerst die nicht gesendeten Änderungen des offenen Stammbaums an die Forschung
    (**Vor dem Wechsel werden Änderungen an die Forschung gesendet…**), höchstens 15 s. Sind sie bis dahin nicht
    gesendet, wechselt der Stammbaum nicht: **Der Wechsel hat nicht geklappt: Die Änderungen wurden in 15 s nicht
    gesendet. Der Stammbaum blieb geöffnet.** mit **Erneut versuchen**;
  - während eine Version aus der Forschung geladen, der Stammbaum übergeben oder gewechselt wird, warten Änderungen
    am Stammbaum: ein Änderungsversuch ändert nichts, und eine Meldung sagt warum (**Der Stammbaum wird gerade aus
    der Forschung geladen – Änderungen sind danach möglich.**, **Der Stammbaum wird gerade gewechselt – Änderungen
    sind danach möglich.**). Ansehen und Suchen gehen weiter;
  - eine Arbeit in Teilen zeigt, wo sie steht: das Familienbuch im neuen Fenster **Buch wird vorbereitet…** mit
    „Kapitel 3 von 12“ und im Hauptfenster eine Meldung mit Fortschritt; „3 Stammbäume erstellen“ beim Teilen
    „Stammbaum 2 von 3 wird erstellt: …“; das Verschlüsseln aller Stammbäume „Stammbaum 2 von 5 wird
    verschlüsselt…“; das Laden einer großen Datei die Zahl der schon gelesenen Personen;
  - der Fortschritt eines Stapels, des Hochladens von Bildern, des Lesens eines Dokuments, der Quellenbilder und des
    Auffindens von Orten auf der Karte sieht gleich aus: ein Balken, rechts „k von n“, die Aktionen rechts unten;
  - das Verlassen der Seite, während an die Forschung gesendet oder der Stammbaum geladen wird, bestätigt zuerst der
    Browser. Wurde die Seite während eines Schreibens geschlossen, sagt sie beim nächsten Öffnen **Vor dem Schließen
    wurde an die Forschung gesendet – das Ergebnis ist nicht bekannt.** mit **Ermitteln**.
- **Bedienung:** App: **Abbrechen**, **Im Hintergrund fortsetzen**, **Ermitteln**, **Erneut versuchen** in der
  Meldung.
- **Gilt seit:** App 3.30.0
- **Ab App 3.44.0 (Forschung 1.49.0), Übergabe eines großen Stammbaums:**
  - einen großen Stammbaum schreibt die Forschung mehrere Minuten lang. Das Fenster sagt es und kann geschlossen werden; die
    Arbeit geht weiter. Nach dem erneuten Laden der Seite fragt die App die Forschung von selbst, wie die Übergabe ausging;
  - antwortet die Forschung während der Übernahme nicht mehr, sagt die App, dass noch nicht bekannt ist, ob sie den Stammbaum
    hat, und dass die Übergabe von selbst weitergeht, sobald die Forschung läuft;
  - nach einer misslungenen Übergabe ist der Stammbaum in der App unverändert und mit keiner Forschung verbunden.
    **Forschung starten** übergibt ihn erneut an dieselbe Forschung, die leer geblieben ist. Eine leere Forschung ersetzt
    nie einen Stammbaum mit Personen.

<!-- zdroj 3.44.0: app:cefbec85b, 3d64b578d, 3a6569cb6 · strings.ts adoptLongNote, adoptBackground · research:5717a36b, b07ed641, e2cd4d24 -->
<!-- zdroj: app:2d01dffd, 3f841191, 1473151c, d2bdabac src/ui/toast.ts showProgressToast (ELAPSED_FROM_MS 10 s, TAKING_LONG_MIN_MS 20 s a 2× usualMs, SUMMARY_MS 4000, cancel jen kde jde) · src/ui/busy.ts BUSY_LONG_TOAST_MS 3000 · src/ui/adopt-progress.ts, research-adopt-ui.ts (kroky adoptBackup, adoptGedcom, adoptTaking, loadingTree; adoptBackground) · src/ui/tree-edit-lock.ts (load, adopt, switch; editsWaitLoad, editsWaitAdopt, editsWaitSwitch) · src/ui/busy-leave.ts (beforeunload při send, adopt, load; strom.busy.pending → unknownAfterLeave + findOut) · strings.ts busy.* · app:docs/ZADANI_DEV_tlacitka-cekani.md §2 · fáze 2–4: app:79a05311 src/ui/tree-switch-busy.ts (TREE_SWITCH_SEND_MS 15 s, beforeSwitchSend, switchNotSent, retry) · src/ui/book-ui.ts (nové okno book-window.ts preparingBook, chapterK, showProgressToast) · src/ui/split-ui.ts, split-families-ui.ts creatingTreeK · src/ui/encryption-ui.ts encryptingK · db6f48cd src/ui/in-parts.ts, import-export.ts (GED po částech, počet osob) · de144a3e jeden pruh .bar + .prog „k z n“ (dávka, snímky k úkolu, čtení dokumentu, obrazy pramenů, dohledání míst) · ZADANI_DEV §2.3, §2.6, §2.8, §3.4, §8 -->

<a id="A9.7.2"></a>
### A9.7.2 Ein Schreiben in die Forschung, sofort sichtbar

Eine Zeile, ein Schalter oder eine Auswahl, die in die Forschung schreiben, zeigen die Änderung sofort. Bis die
Forschung sie bestätigt, ist an ihnen zu sehen, dass gespeichert wird; eine Ablehnung nimmt die Änderung zurück und
sagt warum.

- **Grenzen:**
  - das Verschieben oder Ändern einer Zeile (ein Eintrag in **Wartet auf Bearbeitung** → **Gesendet** und zurück,
    eine in der Reihenfolge verschobene Richtung) steht sofort an der neuen Stelle. Bis zur Bestätigung stehen am
    Ende der Zeile ein Rad und „wird gespeichert“; die Zeile wird nicht abgedunkelt. Nach der Bestätigung
    verschwindet die Marke, ohne Häkchen;
  - eine Ablehnung setzt die Zeile an ihre Stelle zurück, tönt sie 10 s lang ein, und in der Zeile steht ein Satz mit
    dem Grund und **Erneut versuchen**. Ein Fokus, der in der Zeile war, geht auf den Satz. Eine Zeile, die inzwischen
    nicht zu sehen ist (Übersicht geschlossen, Abschnitt eingeklappt), sagt die Ablehnung mit einer Meldung;
  - ein Schalter, der schreibt (Arten und Suche der Geschichte, Einstellungen der Forschung zum Stammbaum,
    **Forschung an**), zeigt den neuen Stand sofort, gestrichelt umrandet und gesperrt. Nach 120 ms steht darunter
    **Wird gespeichert…** (**Wird eingeschaltet…**, **Wird ausgeschaltet…**), nach 5 s **Wartet auf die Forschung**.
    Eine Ablehnung stellt den Schalter zurück, und an ihm steht der Satz „Unverändert: <Grund>“ mit **Erneut
    versuchen**, ohne Meldung;
  - **Forschung an** wartet höchstens 30 s auf die Brücke. Dann geht der Schalter zurück, und es steht **Die
    Forschung hat sich in 30 s nicht gemeldet. Strom Research muss gestartet werden.** mit dem Befehl fürs Terminal
    und **Erneut versuchen** ([S1.9](S1-connecting-app-and-research.md#S1.9));
  - ein Filter der Warteschlange wechselt sofort, und die Liste darunter sagt **Aufgaben werden geladen…**, bis die
    Antwort kommt;
  - **Rückgängig** in einer Meldung: die Meldung verschwindet nicht, sie zeigt **Wird rückgängig gemacht…** und dann
    „Rückgängig gemacht.“ oder „Nicht rückgängig gemacht: <Grund>“ mit **Erneut versuchen**. Ein zweiter Klick
    startet inzwischen nichts.
- **Bedienung:** nichts: gilt von selbst. **Erneut versuchen** am Satz.
- **Gilt seit:** App 3.30.0. Bis 3.29.0 sagte eine Ablehnung nur eine Meldung, und ein Schalter verwarf weitere
  Klicks stillschweigend.

<!-- zdroj: app:79a05311 src/ui/research-waiting-write-ui.ts (startWaitingRows announce savingRow, endWaitingRows: vrácení, podbarvení 10 s, věta v řádku, sayWaitingRowRefused fokus na větu, řádek mimo → showWaitingRefused toast) · src/ui/research-directions-ui.ts, research-overview-ui.ts savingRow · src/ui/switch-pend.ts (data-pend, aria-busy, aria-disabled, BUSY_SHOW_MS 120, PEND_WAIT_MS 5000 waitingResearch, odmítnutí: přepínač zpět + věta role=alert + retry, bez toastu; uživatelé history-kinds-ui, history-manage-ui, history-ui, person-research-ui, research-live-ui, research-offline-ui, research-tree-settings-ui) · src/ui/research-live-ui.ts START_CONFIRM_MS 30 s, researchLiveTimedOut liveSilent + COMMAND_START + retry · src/ui/research-ui.ts queueLoadingStatus (live.queueLoading) · src/ui/toast.ts (reverting, undone, notUndone, SUMMARY_MS 4000, a901c925 akce oddělené) · strings.ts busy.savingRow, saving, turningOn, turningOff, waitingResearch, notChanged, liveSilent, reverting, undone, notUndone · ZADANI_DEV_tlacitka-cekani §4, §6, §7 · dirigent:prace/1118-app-tlacitka-b (díl 1–2b) -->

<a id="A9.7.3"></a>
### A9.7.3 Berechnungen und Dateien in der App

Was nur der Browser berechnet (das Layout des Stammbaums, die Karte, eine Prüfung, das Buch, ein Export) und was eine
Datei liest oder speichert, zeigt seinen Zustand wie eine Aktion, die auf die Forschung wartet. Der Zustand wird
gezeichnet, bevor die Berechnung beginnt, damit das Fenster nicht eingefroren wirkt.

- **Grenzen:**
  - das Layout des Stammbaums (**Im Stammbaum zeigen**, **Nächste Person ›**, eine Auswahl, die den Stammbaum neu
    zeichnet) und die Karte des ganzen Stammbaums decken die Fläche mit einer Überlagerung ab: **Layout wird
    berechnet…** oder **Karte wird berechnet…**. Die Überlagerung erscheint nach 120 ms und bleibt mindestens 300 ms;
    schnelle Neuberechnungen flackern nicht. Der **Stammbaum-Überblick** hat dieselben Zeiten;
  - eine Schaltfläche, die eine längere Berechnung startet (die Prüfung des Stammbaums, das Paaren beim
    Zusammenführen, der Export der Tabelle, das Poster), sagt, was sie tut („2.400 Personen werden geprüft…“, „Wird
    analysiert…“). Bei einem großen Stammbaum erscheint der Zustand sofort, ohne die 120 ms;
  - während des Systemfensters zur Wahl einer Datei (Import, Sicherung, **Datei hinzufügen**) gibt es keinen
    Zustand; das Element ist nur gegen ein zweites Öffnen des Fensters gesperrt. Eine abgebrochene Wahl gibt das
    Element sofort frei;
  - nach der Wahl trägt der Zustand den Namen der Datei („familie-horak.ged wird geladen…“) und dann die Zahl der
    Personen. Eine Datei, die sich nicht lesen lässt, endet mit einem Satz am Element **Die Datei lässt sich nicht
    lesen: weder GEDCOM noch eine Strom-Sicherung.** mit **Andere Datei wählen**;
  - das Speichern in eine Datei fragt zuerst im Systemfenster, wohin, und zeigt den Zustand erst danach (**Die
    Sicherung wird gespeichert…** oder **Die Datei wird gespeichert…** mit der Zahl der Personen und Fotos). Das
    Verschlüsseln und Entsperren eines Stammbaums haben ihren eigenen Zustand (**Wird verschlüsselt…**, **Wird
    entsperrt…**).
- **Bedienung:** nichts: gilt von selbst.
- **Gilt seit:** App 3.30.0. Bis 3.29.0 zeigten nur manche Stellen den Zustand einer Berechnung, und eine unlesbare
  Datei meldete ein Browserfenster.

<!-- zdroj: app:79a05311 src/ui/canvas-busy.ts (překryv .canvas-busy, nextPaint, BUSY_SHOW_MS 120, BUSY_MIN_MS 300, layout, mapCalc) · c8f8203e, 0c16ef20 Přehled stromu 120/300 ms, volby vzhledu pod překryvem · src/ui/busy.ts runHeavy (heavy, atOnce 'now') · 71fedb93 Kontrola stromu checkingPeople, fcb108b0 párování merge.analyzing, 095a3499 export tabulky, 24149806 plakát, cea9e4ec odhad knihy · src/ui/file-pick.ts (bez stavu během systémového dialogu, zámek proti dvojímu otevření, zrušení → hned zpět, loadingFile, FileUnreadableError → fileUnreadable + pickOther, bez alertu) · src/ui/encryption-ui.ts exportSaveStep (savingBackup / savingFile + filePeople, filePhotos), encryptingK, unlocking · strings.ts busy.layout, mapCalc, checking, analyzing, loadingFile, fileUnreadable, pickOther, savingBackup, savingFile, encrypting, unlocking · ZADANI_DEV_tlacitka-cekani §8, §9 · dirigent:prace/1118-app-tlacitka-b (díl 4–6b) -->

<a id="A9.7.4"></a>
### A9.7.4 Wenn die Forschung oder ein Dienst schweigt

Stellen, die früher ohne Ende warteten oder schwiegen, haben ein Limit. Danach sagen sie, was geschehen ist, und
bieten **Erneut versuchen** an.

- **Grenzen:**
  - die Liste der fehlenden Bilder, die Bewertung möglicher Duplikate, das Lesen und Schreiben der Geschichte und
    die Kartenkacheln warten höchstens 15 s. Die Bewertung sagt dann unter dem Kopf der Gruppe **Die Forschung hat
    nicht geantwortet – die Bewertung wurde nicht geladen.**, die Geschichte „Die Forschung hat in 15 s nicht
    geantwortet.“, die Karte in ihrer Ecke **Die Kartenkacheln wurden nicht geladen.**, alles mit **Erneut
    versuchen**;
  - die Suche eines Orts im Internet wartet 10 s je Anfrage und unterscheidet, warum keine Antwort kam: **Der Dienst
    ist nicht erreichbar (Netzwerkfehler).**, „Der Dienst hat in 10 s nicht geantwortet.“ oder **Der Dienst lehnt
    gerade weitere Anfragen ab (Anfragelimit). Ein neuer Versuch ist später möglich.** Das Auffinden von Orten auf
    der Karte hält dann mit dem Satz und **Erneut versuchen** an; die übrigen Orte werden nicht als nicht gefunden
    markiert;
  - ein leeres Suchergebnis ist kein Fehler: es steht neutral, mit **Anders suchen**;
  - eine Forschung, die nicht läuft: **Die Forschung läuft nicht. Strom Research muss gestartet werden.**; eine
    Forschung, die gerade eine andere Aufgabe schreibt: **Die Forschung schreibt gerade eine andere Aufgabe. Ein
    neuer Versuch ist gleich möglich.**
- **Bedienung:** App: **Erneut versuchen**, **Anders suchen**.
- **Gilt seit:** App 3.30.0. Bis 3.29.0 wartete die Liste der fehlenden Bilder ohne Limit, die Bewertung von
  Duplikaten schwieg ohne Brücke, und die Suche eines Orts ohne Antwort sagte „nicht gefunden“.

<!-- zdroj: app:79a05311 src/research-images.ts MISSING_LIST_TIMEOUT_MS 15 s (c69425d0, i pro export) · src/quality-bridge.ts, src/ui/duplicate-verdicts-ui.ts (ea76fa71: 15 s, treeManager.verdictsSilent pod hlavičkou skupiny + retry) · src/history-bridge.ts HISTORY_READ_TIMEOUT_MS 15 s, HISTORY_WRITE_TIMEOUT_MS · src/ui/history-manage-ui.ts, history-ui.ts, history-kinds-ui.ts errTimeout · src/ui/map-tiles.ts TILE_TIMEOUT_MS 15 s, tilesFailed · src/geocode.ts GEOCODE_TIMEOUT_MS 10 s, GeocodeFailure network|timeout|limit · src/ui/busy.ts serviceFailText (errNetwork, serviceTimeout, serviceLimit) · src/ui/places-find-ui.ts (věta ve výsledcích, searchOther), src/ui/map-ui.ts (70d3368b: běh se zastaví, zbylá místa ne „nenalezena“) · strings.ts busy.errOffline, errBusy, errTimeout, errNetwork, serviceTimeout, serviceLimit, searchOther, tilesFailed · ZADANI_DEV_tlacitka-cekani §10.2, §10.3 · dirigent:prace/1118-app-tlacitka-b (díl 7) -->

<a id="A9.8"></a>
## A9.8 Tastenkürzel

Die Tasten des Hauptfensters der App am Computer. Auf dem Mac gilt ⌘ statt Strg.

| Taste | Was sie tut | Wo und wann | Regel |
|---|---|---|---|
| Esc | schließt den obersten Dialog oder das oberste Menü | überall | – |
| Alt+← / Alt+→ | vorige / nächste zentrale Person | außerhalb der Tabelle; in der Tabelle Sprünge über Namen | [A6.7.16](A6-views.md#A6.7.16) |
| Strg+F, / | Cursor in **Im Stammbaum suchen…** (bis App 3.35.0 **Person suchen...**) | / nur außerhalb eines Textfelds | [A9.10](#A9.10) |
| Strg+S | **In Datei speichern** | nicht bei einem gesperrten Stammbaum und in einer Kopie nur zum Lesen | [S8](S8-where-the-data-are.md) |
| Strg+Z; Strg+Umschalt+Z oder Strg+Y | **Rückgängig**; **Wiederholen** | außerhalb eines Textfelds | – |
| Entf, Rücktaste | die zentrale Person löschen (nach Bestätigung) | Familie und Nachkommen, außerhalb eines Textfelds; nicht bei einer gesperrten Person und in einem Stammbaum nur zum Lesen | – |
| + oder =; −; 0 | vergrößern; verkleinern; Standardgröße | außerhalb eines Textfelds | – |
| H | die Standardperson fokussieren | Familie, Nachkommen, Fächer; außerhalb eines Textfelds und eines offenen Menüs | [A6.1.6](A6-views.md#A6.1.6) |
| ⌘1 (Mac), Strg+1 (Windows, Linux) | dasselbe wie H, auch aus einem Textfeld | nur wenn der Browser es an die App weitergibt | [A6.1.6](A6-views.md#A6.1.6) |
| Enter auf der Karte | Bearbeiten der Person | Karte mit Fokus; im Ansichtsmodus und in einer schreibgeschützten Kopie das Menü der Person | [A9.14](#A9.14) |
| Leertaste, Menütaste, Umschalt+F10 auf der Karte | Menü der Person | Karte mit Fokus | [A9.14](#A9.14) |
| Umschalt+Enter in den Suchergebnissen | Bearbeiten der hervorgehobenen Person | **Im Stammbaum suchen…** | [A9.14](#A9.14) |

- **Grenzen:**
  - bei offenem Dialog gelten nur Esc und die Tasten des Dialogs;
  - ⌘1 / Strg+1 nimmt in einem Browser-Tab meist der Browser (der erste Tab);
  - ab App 3.33.0 ändern im Ansichtsmodus Strg+Z, Strg+Umschalt+Z, Strg+Y und Entf oder Rücktaste auf einer Karte
    nichts und zeigen **Im Ansichtsmodus ändert sich der Stammbaum nicht.** mit **Bearbeiten**; Strg+S speichert in
    der eigenen App weiter in eine Datei ([A9.9](#A9.9));
  - Tabelle, Fenster und Dialoge haben eigene Tasten, bei ihren Regeln (zum Beispiel [A6.7.15](A6-views.md#A6.7.15),
    [A11](A11-lists-of-people.md)).
- **Bedienung:** die Tastatur; die App hat keine Übersicht der Tasten, der Tooltip von ⌂ nennt seine Taste.
- **Gilt seit:** App 3.30.0 (die Übersicht; jede Taste gilt seit der Version in ihrer Regel, H und ⌘1 / Strg+1 seit
  3.30.0); 3.36.0: Strg+F und / in das Feld **Im Stammbaum suchen…**; 3.38.0: Enter, Leertaste, Menütaste und
  Umschalt+F10 auf der Karte, Umschalt+Enter in den Suchergebnissen

<!-- zdroj 3.38.0: app:e63f16f7 src/renderer.ts klávesy karty (Enter úprava, Space, ContextMenu, Shift+F10 nabídka; režim prohlížení a kopie jen ke čtení Enter nabídka), strings.ts tooltipFoot · 7f9e656b src/ui/misc.ts toolbarSearchPicker (tužka edit, Shift+Enter) -->
<!-- zdroj: 3.36.0: app:cc8fc500 src/ui/misc.ts:1551, :1589 (toolbarSearchPicker), strings.ts search.placeholderTree, shortcutAriaTree -->
<!-- zdroj: app:401eaca4 src/ui/misc.ts keydown (Esc a dialogStack; dialog otevřený → return; Alt+←/→ goBack/goForward, v Tabulce ne; Ctrl/⌘+F a „/“ toolbarSearchPicker.focusInput; ⌘S / Ctrl+S saveTreeCopy, ne isViewMode/isLocked; defaultFocusKey H a mod1 + defaultFocusKeyHeld; typing → return; Ctrl/⌘+Z, Shift+Z, Y; Delete/Backspace confirmDelete jen family/descendants, ne isReadOnly, ne isPersonLocked; + = − 0 ZoomPan) · app:b6df0770 spec 111 §6, §8 (přehled v aplikaci ne) · 3.33.0: app:33079eb9 src/ui/misc.ts Delete/Backspace isBrowse → guardEdit, performUndo, performRedo guardEdit -->

<a id="A9.9"></a>
## A9.9 Ansichtsmodus

Der **Ansichtsmodus** zeigt den Stammbaum als fertigen Stammbaum zum Lesen: ohne Bearbeiten, Prüfungen und
Forschungsaktionen. Die Daten des Stammbaums ändern sich dadurch nicht. Der Modus ist kein Schutz der Daten, nur eine
einfachere Ansicht; Lebende schützt in Ausgaben der Schutz lebender Personen ([S11](S11-protecting-living-people.md)).

- **Grenzen:**
  - ausgeblendetes Bearbeiten: Person hinzufügen, bearbeiten, löschen und ziehen, **＋** auf den Karten und in der
    unteren Leiste, **Rückgängig** und **Wiederholen**, Bearbeiten von Häusern, Quellen, Materialien und Listen,
    Import, Ablegen einer Datei, Zusammenführen und im Stammbaum-Umschalter **Neuer Stammbaum** und **Stammbäume
    verwalten** (es bleiben nur die Stammbäume zum Wechseln). Das Formular zum Bearbeiten einer Person öffnet sich
    nicht; das Bearbeiten einer Zeile in der Tabelle öffnet das Lesedetail ([A9.9.1](#A9.9.1));
  - ausgeblendete Prüfungen und ihre Zeichen: die **Stammbaum-Prüfung** öffnet sich nicht, auch nicht per Taste oder
    Link ([A5](A5-tree-check.md)); die Karten haben keine Zeichen für den Stand der Angaben, das Schloss, Signale oder
    den Agenten; der **Stammbaum-Überblick** ist ohne die Abschnitte **Worauf achten** und **Datenqualität**; die
    Tabelle ohne Spalten der Prüfungen ([A9.9.1](#A9.9.1));
  - ausgeblendete Forschungsaktionen: Schaltfläche und Menü **Forschung**, das Panel der Forschung und jede
    Schaltfläche, die etwas an die Forschung sendet. Was der Stammbaum von der Forschung schon hat, bleibt zu sehen;
    ein Stammbaum, der der Forschung live folgt, folgt ihr weiter ([A9.9.1](#A9.9.1));
  - leere Karten „?“ (Platzhalterpersonen) werden auf dem Bildschirm nicht gezeichnet. Es bleiben nur die zentrale
    Person und ein „?“, an dem ein gezeigtes Kind hängt, damit keine Linie ohne Ende bleibt. Ausgaben (Buch, Seiten,
    Export) haben sie wie bisher;
  - die Karten haben dieselbe Größe wie beim Bearbeiten, deshalb verschiebt sich das Layout des Stammbaums nicht;
  - eine Taste oder Aktion, die den Stammbaum ändern würde (Strg+Z, Strg+Umschalt+Z, Strg+Y, Entf und Rücktaste auf
    einer Person, Ablegen einer Datei), ändert nichts und zeigt die Meldung **Im Ansichtsmodus ändert sich der
    Stammbaum nicht.** mit der Schaltfläche **Bearbeiten**: beim ersten Mal sofort, dann höchstens einmal in 5 s
    ([A9.8](#A9.8));
  - Ausgaben bleiben: **Export…**, **Poster…**, **Familienbuch**, Seiten, Speichern und Drucken der Personenseite und
    der Hausseite, alles mit dem Schutz lebender Personen wie sonst ([S11](S11-protecting-living-people.md)). Der
    Druck aus der App ist im Ansichtsmodus ohne Zeichen der Prüfungen und des Agenten;
  - Ein- und Ausschalten ist keine Änderung des Stammbaums: es wird nicht in den Verlauf von **Rückgängig** und
    **Wiederholen** geschrieben, und nach **Bearbeiten** lässt sich rückgängig machen, was davor war.
- **Bedienung:** siehe [A9.9.2](#A9.9.2); eine Datei, die sich von selbst im Modus öffnet: [A9.9.3](#A9.9.3).
- **Gilt seit:** App 3.33.0
- **Ab App 3.36.0:** der Ansichtsmodus zeigt die Verlässlichkeit der Angaben. Die Karten haben das Zeichen des
  Stands der Angaben (auch im Druck), und seine Worte stehen im Namen der Karte für einen Bildschirmleser; der Tipp zum
  Stand liest sich ohne die Aktionen der Forschung. Die Zeichen des Schlosses, der Signale und des Agenten bleiben
  ausgeblendet. Die Marken der Verlässlichkeit bleiben in **Quellen** einer Person und in einer Quelle
  ([A9.9.1](#A9.9.1)), der ★ und die Verlässlichkeit auch bei den Quellen der Personenseite
  ([A7.6](A7-book-pages-and-export.md#A7.6)).

<!-- zdroj 3.36.0: app:e6a827c5 src/renderer.ts (značka stavu v režimu prohlížení, aria), index.html (tisk), src/ui/status-tip.ts (bez akcí výzkumu), src/ui/person-sources-ui.ts, src/ui/sources.ts (štítky spolehlivosti) · dirigent:spec/166 C11 -->
<!-- zdroj: app:37a1d381 src/ui/browse-mode-ui.ts (guardEdit, noticeBrowseBlocked NOTICE_GAP_MS 5000, syncBrowseState body.browse-mode), src/data.ts isBrowse, isReadOnly (isFrozen || isBrowse), beginMutation odmítá, saveData a sledování výzkumu přes isFrozen; index.html body.browse-mode (edit-only, toolbar-buttons, research-menu-wrap, add-btn, rel-link-icon, lock-icon, card-status-mark, card-signal*, card-agent*, card-done, bottom-bar-fab) · 33079eb9 klávesy a upuštění (misc.ts keydown guardEdit, research-ui.ts initFileDrop) · 1781fd61 src/layout/pipeline/placeholders.ts (bez „?“ kromě fokusu a „?“ s vybraným dítětem), renderer.ts (velikost karet beze změny) · ae207f3a tree-health-dialog-ui.ts (guardEdit check), tree-overview.ts BROWSE_HIDDEN focus, quality · 9f7f3641 src/ui/browse-screens-ui.ts (beforeprint view-mode-print) · tree-management.ts updateTreeSwitcher (jen stromy) · strings.ts viewMode.blocked, viewMode.edit, viewMode.browseDesc · CHANGELOG.cs.md 3.33.0 „Darovat rodokmen a Prohlížení“ · dirigent:spec/153 K1.1–K1.5 -->

<a id="A9.9.1"></a>
### A9.9.1 Was zum Lesen bleibt

An der Stelle des Bearbeitens steht, was sich lesen lässt.

| Ort | Im Ansichtsmodus |
|---|---|
| Klick auf eine Karte, Enter oder Leertaste auf einer Karte, langes Drücken; **Personendetails** im Fächer | das **Lesedetail der Person** statt des Menüs der Person: ein Kopf wie auf der Personenseite (Porträt oder Initialen, Name, Angaben), die ersten ein bis zwei ganzen Sätze der Erzählung (höchstens 220 Zeichen) mit **Weiterlesen**, Eltern, Ehemann, Ehefrau oder Partner und Kinder (ein Klick auf einen Namen fokussiert diese Person) und die Schaltfläche **Personenseite**. Darunter **Fokussieren**, **Erzählung**, **Quellen** und **Materialien** mit einer Zahl (nur wenn die Person welche hat), **Verwandtschaft finden…**, **Was die Forschung weiß** (nur wenn die Forschung über die Person etwas führt) und die Zeilen, die nur die Ansicht ändern (Eltern, Geschwister, Kinder und weitere Partner hier, Auswahl). Ohne **Bearbeiten**, **Forschung ›**, Archive, **Zur Personenliste hinzufügen**, **Stammbaum verschenken…**, Zeichen und Prüfung der Person. Am Computer und Tablet ein schwebendes Feld neben der Karte, auf dem Telefon ein Blatt; Esc schließt es |
| die Personenseite ([A7.6](A7-book-pages-and-export.md#A7.6)) | ohne **Bearbeiten**, Ändern von Porträt und Ausschnitt, ohne Schaltflächen der Forschung, **Wartet auf Bearbeitung · N ›**, das Zeichen eines Unterschieds zur Forschung und **Prüfung der Person ›**. Der Abschnitt **Für Forschende** bleibt als Text. In der eigenen App bleibt **Stammbaum verschenken…** (das Geschenk ist eine neue Datei, der Stammbaum ändert sich nicht). Speichern und Drucken wie sonst |
| **Quellen** der Person und des Stammbaums, die Ansicht einer Quelle | nur zum Lesen: ohne Bearbeiten, Löschen und Hinzufügen einer Quelle, Zitieren, Suchen der Quelle in der Forschung, Hinzufügen eines Ausschnitts und Materials, ohne Bilder aus der Forschung und Etiketten der Verlässlichkeit; die Zeile einer Quelle öffnet die Ansicht nur zum Lesen. **Quellen** im Menü **Aktionen** in der eigenen App und auch in einem Geschenk und einer HTML-Datei ([A9.9.3](#A9.9.3)), nur wenn der Stammbaum eine Quelle hat |
| **Erzählung** | zum Lesen: ohne Freigabe eines Entwurfs und Vergleich einer neuen Version |
| **Was die Forschung weiß** ([S3.2](S3-what-the-research-knows.md#S3.2)) | Widersprüche mit Werten und Quellen, Hypothesen als Text und durchsuchte Quellen; ohne Entscheiden eines Widerspruchs, Überlassen an den Agenten, Angebot von Hypothesen, Warten und Warteschlange |
| das Menü **Aktionen** (⋯) | in dieser Reihenfolge: **Ansichtsmodus**, **Jahrestage**, **Listen…**, **Materialien**, **Quellen**, **Export…**, **Für die Familie ›** (**Stammbaum verschenken…** nur in der eigenen App, **Familienbuch**, Seiten, **Poster…**, **Diashow durch den Stammbaum (TV)…**, [A6.9](A6-views.md#A6.9)), **Stammbaum-Überblick**, **So funktioniert Strom**, **Einstellungen**. Ohne **Stammbaum:** und **Forschung** |
| die Tabelle ([A6.7](A6-views.md#A6.7)) | ohne Spalten der Gruppen **Prüfungen** und **Verlässlichkeit und Forschung**, Spalten der Vollständigkeit und Zeichen in Zellen; eine gespeicherte Ansicht, die sie hat, zeigt sie nur nicht und nach **Bearbeiten** wieder. Zeilen und Zellen lassen sich nicht bearbeiten, Ansicht und Regel nicht speichern; Spalten, Filter und Sortierung lassen sich nur für den Moment ändern. Ein Klick auf das Bearbeiten einer Zeile öffnet das Lesedetail |
| der **Stammbaum-Überblick** | der Kopf und die Abschnitte außer **Worauf achten** und **Datenqualität** |
| Häuser, Materialien, Karte | **Häuser**: ⋯ bei einem Haus bietet nur **Hausseite**, ohne Fragen und Aktionen der Forschung, der Punkt eines Hauses lässt sich nicht verschieben, **Hausseite speichern** bleibt; **Materialien**: ohne Hinzufügen, Ablegen, Sammelaktionen, Sortieren durch den Agenten und Chips der Prüfung; **Karte**: ohne Suchen und Bestätigen von Lagen und ohne **Orte** |
| **Statistik**, **Jahrestage**, **Listen…**, Buch und Seiten | zum Lesen und Exportieren; das Buch ohne Vergleich der Erzählungen |
| ein Stammbaum, der der Forschung live folgt ([S1.4](S1-connecting-app-and-research.md#S1.4)) | das Verfolgen läuft weiter, und der Stammbaum wird neu gezeichnet; das Panel der Forschung und die Zeichen des Agenten erscheinen nicht. Im Menü **Aktionen** (auf dem Telefon im Blatt **Mehr**) steht unter **Ansichtsmodus** der gedämpfte Satz **Der Stammbaum folgt der Forschung.** ohne Aktionen |
| ein leerer Stammbaum | nur **Der Stammbaum ist leer.** und **Bearbeiten**; ohne Hinzufügen einer Person, Import, Beispiel und Forschung |
| **Einstellungen** | ohne Einstellungen der Forschung (**Forschung auf diesem Computer**, **Forschung verfolgen**, die Optionen des Forschungsrands und der Links der Ansicht in der **Stammbaumansicht**), **Zeitgeschehen im Lebenslauf**, **Experimentelle Funktionen**, **Gespeicherte Importregeln**, **Daten verschlüsseln**, **Änderungsverlauf** und **Duplikat-Vorschläge**. Aussehen, Sprache, Karten und Fächer bleiben |

- **Grenzen:** auf dem Telefon hat in der eigenen App das Blatt **Mehr** im Ansichtsmodus oben die Zeile
  **Ansichtsmodus**, dann, was den Stammbaum liest (Listen, Materialien, **Für die Familie ›**, **Export…**,
  **Stammbaum-Überblick**), **Ansicht**, **Statistik** und die Einstellungen; ohne **Rückgängig** und
  **Wiederholen**, **Stammbaum:**, Forschung und Import ([A9.5](#A9.5)).
- **Bedienung:** wie in der Tabelle.
- **Gilt seit:** App 3.33.0
- **Ab App 3.36.0:** **Quellen** einer Person und der Quellenbetrachter haben die Marken der Verlässlichkeit auch im
  Ansichtsmodus ([A9.9](#A9.9)). Das Lesedetail der Person hat die Partner in der Reihenfolge der Ehen, Kinder und
  Geschwister nach der Geburt ([A6.1.7](A6-views.md#A6.1.7)).

<!-- zdroj 3.36.0: app:e6a827c5 · app:57e4ae9d src/ui/person-read-ui.ts (partnersInMarriageOrder, inBirthOrder) · dirigent:spec/166 C11, N5, C17 -->
<!-- zdroj: app:a39839fe src/ui/person-read-ui.ts (showPersonReadDetail, personReadHeadHtml, storyLead STORY_LEAD_MAX 220, familyHtml, detailAsSheet MQ_MOBILE/MQ_PHONE_LANDSCAPE), src/ui/context-menu.ts getPersonMenuActions větev isBrowse (focus, story, sources, materials, relationship, research-knows, inPlace, rodRows), showContextMenu → showPersonReadDetail, bottom-sheet.ts showPersonBottomSheet(read), keyboard-access.ts, fan-view.ts · 73ab67d1 src/person-page.ts ctx.browse (bez differs, waiting, health, researchItems), person-page-ui.ts (Darovat ve vlastní aplikaci) · 73ab67d1, dbc7bdbe src/ui/sources.ts, person-sources-ui.ts (bez Najít pramen, štítků spolehlivosti, citační lišty), čtečka vyprávění bez schválení a porovnání · 37371241 src/ui/person-research-ui.ts (bez akcí), research-actions-ui.ts, research-ui.ts (sledování běží, bez live-panel), index.html #actions-browse-follow, viewMode.follows · ae207f3a + e8557654 src/ui/table-view/table-columns.ts checkColumn (checks, rel, *Comp), columnKept, table-ui.ts (bez Úplnosti, Pokrytí, uložení pravidla; úprava řádku → detail) · 9f7f3641 tree-management.ts syncBrowseActionsMenu (Výročí · Seznamy · Materiály · Prameny) · 2a20cbd5 isSourcesMenuOffered (i soubor v režimu, vw-file-row) · 42682773 sources.ts sourcesReadOnly (isReadOnly: bez tužky, koše, Přidat pramen, obrázků z výzkumu, řádku rozdělení), showAddSourceModal/showEditSourceModal canEditSources, index.html body.browse-mode #research-menu-row, #actions-tree-wrap, #actions-export-reminder; houses-ui.ts, materials-window.ts, map-ui.ts, story-compare-ui.ts · index.html #vw-empty viewMode.empty, body.browse-mode #settings-modal (research-edge-settings, view-links-settings, history-*, settings-group-research-live, -follow, settings-experiments, merge-rules-row, encryption-toggle, audit-log-toggle, suggest-duplicates-toggle) · 539a937f + 8d026704 bottom-sheet.ts showMoreMenuSheet (browse, readTree, sheet-stats, sheet-browse-follow) · strings.ts viewMode.readMore, personPage.menu, contextMenu.*, treeOverview sekce focus, quality, table skupiny checks, rel · dirigent:spec/153 K1.1–K1.4 -->

<a id="A9.9.2"></a>
### A9.9.2 Ein- und ausschalten

In der eigenen App wird der Modus für einen Stammbaum eingeschaltet, und der Stammbaum merkt ihn sich. Ein anderer
Stammbaum öffnet sich in seinem eigenen Zustand.

- **Einschalten:** im Menü **Aktionen** (⋯) die erste Zeile **Ansichtsmodus** mit der Beschreibung „Stammbaum nur zum
  Lesen: ohne Bearbeiten, Prüfungen und Forschungsaktionen.“; in **Einstellungen › Stammbaumansicht** die erste Zeile
  **Ansichtsmodus für diesen Stammbaum** („Gilt für den Stammbaum „…“.“); auf dem Telefon im Blatt **Mehr** die Zeile
  **Ansichtsmodus** unter **Rückgängig** und **Wiederholen**. Alle drei Stellen zeigen denselben Zustand. Nach dem
  Einschalten die Meldung **Ansichtsmodus an – Bearbeiten, Prüfungen und Forschungsaktionen sind ausgeblendet.**
- **Zustand in der Leiste:** ein Etikett mit einem Auge **Ansichtsmodus** und daneben **Bearbeiten**. Ein Klick auf
  das Etikett öffnet eine Blase mit der Beschreibung und **Bearbeiten**. Auf dem Telefon ist in der Leiste nur das
  Auge; Tippen öffnet das Blatt **Ansichtsmodus** mit **Bearbeiten**.
- **Ausschalten:** **Bearbeiten** mit einem Klick, ohne Passwort und ohne Bestätigung; auch die Zeile
  **Ansichtsmodus** im Menü **Aktionen**, im Blatt **Mehr** oder in den Einstellungen und **Bearbeiten** in der
  Meldung. Danach die Meldung **Bearbeiten an.**
- **Grenzen:**
  - im Beispielstammbaum (Etikett **Beispiel**, [S9](S9-trying-the-sample.md)), der auch das Bearbeiten zeigen soll,
    wird er nicht angeboten;
  - umgeschaltet wird nur im Hauptfenster. Eine Ansicht in einem eigenen Fenster ([A6.8](A6-views.md#A6.8))
    übernimmt den Zustand des Hauptfensters;
  - im gespeicherten HTML ohne den Schalter ([A7.7](A7-book-pages-and-export.md#A7.7)) wird er nicht angeboten;
    eine solche Datei ist nur zum Lesen, bis sie im Browser gespeichert wird (Leiste **Datei vorerst nur zum
    Lesen**).
- **Bedienung:** App: **Aktionen › Ansichtsmodus**; **Einstellungen › Stammbaumansicht › Ansichtsmodus für diesen
  Stammbaum**; Telefon: **Mehr › Ansichtsmodus**; Leiste: **Bearbeiten**.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:37a1d381 src/tree-manager.ts isViewModeTree, setViewModeTree (TreeMetadata.viewMode, mimo historii Zpět), src/ui/browse-mode-ui.ts browseOffered (ne SettingsManager.isReadOnly, ne ukázka treeSampleKind, soubor jen s isBrowseFromFile), setBrowse, leaveBrowse, showBrowseStateBubble (na telefonu showBrowseStateSheet), syncBrowseSettingRow; index.html #actions-browse-row, #view-mode-tree-row, #vw-mode-group, #vw-edit-btn · 539a937f bottom-sheet.ts browseSheetRow (pod Zpět/Znovu, v režimu první), showBrowseStateSheet · src/windows/satellite.ts, window-registry.ts (stav hlavního okna) · strings.ts viewMode.browse, browseDesc, edit, onToast, offToast, settingLabel, settingHint, settingTree, banner, settings.groupTree · dirigent:spec/153 K2.2–K2.4, rozhodnutí 28. 11. -->

<a id="A9.9.3"></a>
### A9.9.3 Geschenk und HTML-Datei im Ansichtsmodus

Die App im Geschenk ([A7.9](A7-book-pages-and-export.md#A7.9)) öffnet sich immer im Ansichtsmodus, gespeichertes HTML
([A7.7](A7-book-pages-and-export.md#A7.7)) nur mit eingeschaltetem Schalter **Im Ansichtsmodus öffnen**.

- **Begrüßung** einer Datei, die einen Stammbaum schickt: **Ergänzen, was ich weiß** (wechselt ins Bearbeiten) und
  das hervorgehobene **Ansehen** (bleibt im Modus), darunter **Änderungen bleiben nur in diesem Browser.**
- **Bearbeiten** (in der Leiste, in der Blase und in der Meldung) hat bei einer Datei den Tipp **Änderungen bleiben
  nur in diesem Browser.** Es speichert den Stammbaum in diesem Browser als neuen Stammbaum ohne Ansichtsmodus und
  schaltet das Bearbeiten ein (**Bearbeiten an. Änderungen bleiben nur in diesem Browser.**). Ist ein Stammbaum aus
  derselben Datei schon im Browser, fragt das Fenster der gespeicherten Kopie
  ([A9.9.5](#A9.9.5)).
- Die Blase des Zustands (auf dem Telefon das Blatt) bietet bei einer Datei zusätzlich **In diesem Browser
  speichern**: der Stammbaum wird gespeichert, und der Ansichtsmodus bleibt ihm, bis die beschenkte Person ihn
  ausschaltet. Der gespeicherte Stammbaum öffnet sich das nächste Mal in seinem eigenen Zustand. **Zu stromapp.info
  gehen ↗** öffnet die App im Web.
- **Grenzen:**
  - bei einer Datei zeigt die Leiste weder **Nur im Browser** noch eine verknüpfte Datei; das Menü **Aktionen** hat
    kein **Stammbaum verschenken…**; **Quellen** sind darin zum Lesen, wenn der Stammbaum eine Quelle hat
    ([A9.9.1](#A9.9.1));
  - auf dem Telefon hat das Blatt **Mehr** einer Datei **Statistik** als eigene Zeile unter den Kacheln der Ansichten;
  - ein älteres Geschenk und eine Datei ohne den Schalter öffnen sich wie bisher: nur zum Lesen mit der Leiste
    **Datei vorerst nur zum Lesen** und mit der Begrüßung **Nur umsehen** / **Ergänzen, was ich weiß**.
- **Bedienung:** **Export… › App mit den Daten (HTML)**: der Schalter **Im Ansichtsmodus öffnen** (beim ganzen
  Stammbaum, bei der Ansicht, der Person und bei allen Stammbäumen; nicht beim schnellen Speichern). Bis App 3.41.0 ist
  er bei jedem Öffnen des Dialogs aus, in einer neueren an; er wird nicht gespeichert. **Stammbaum verschenken…** hat
  keinen Schalter; im Schritt **Vorschau und erstellen** steht bei der App „Die App öffnet sich im Ansichtsmodus;
  Bearbeiten lässt sich mit „Bearbeiten“ einschalten.“
- **Gilt seit:** App 3.33.0
- **Ab App 3.37.0:** die Marken der Verlässlichkeit bei den Angaben gibt es auch im Ansichtsmodus; das Popup der Marke
  ist ohne Aktionen. Das gespeicherte HTML und die App aus dem Geschenk zeigen die Marken nach der Datei, nicht nach
  den Einstellungen der beschenkten Person; eine geschützte lebende Person hat keine Marke
  ([S7.11](S7-reliability-and-verification.md#S7.11), [S7.11.2](S7-reliability-and-verification.md#S7.11.2)).
- **Ab App 3.39.0:** mit einer Personenliste **Für Beschenkte** hat die Leiste **Empfohlen** (am Telefon die Zeile
  **Zum Ansehen empfohlen (n)** im Blatt **Mehr**): ein Panel der empfohlenen Personen und eine Führung durch sie
  ([A11.11.5](A11-lists-of-people.md#A11.11.5)). Im Geschenk steht bei den Personen die Beziehung zum Beschenkten.
  Arbeitslisten sind im Ansichtsmodus nicht zu sehen.
- **Ab App 3.40.0:** eine Datei im Ansichtsmodus beginnt statt mit der Begrüßung mit dem Einstieg der beschenkten
  Person ([A9.9.4](#A9.9.4)).
- **App neuer als 3.41.0:** **Empfohlen** hat auch die Listen von Häusern und Materialien **Für Beschenkte** und bei
  jeder Liste **Diashow** ([A11.11.5](A11-lists-of-people.md#A11.11.5)).
- **App neuer als 3.41.0:** eine Datei mit einem Stammbaum öffnet sich ohne Leisten:
  - die Option **Im Ansichtsmodus öffnen** ist bei jedem Öffnen des Dialogs an. Das schnelle Speichern hat sie nicht,
    und seine Datei öffnet sich im Ansichtsmodus;
  - Option aus: die Datei öffnet sich direkt zum Bearbeiten. Der Stammbaum wird sofort im Browser gespeichert, und eine
    kurze Meldung sagt, dass Änderungen nur dort bleiben. Ist ein Stammbaum aus derselben Datei schon im Browser, fragt
    das Fenster der gespeicherten Kopie ([A9.9.5](#A9.9.5));
  - der Weg zu stromapp.info steht in der Blase des Ansichtsmodus und in **Über die App**. Eine Leiste hat nur eine
    Datei aus einer neueren Version der App;
  - mit einer älteren App gespeicherte Dateien ändern sich nicht.
- **Jahrestage in der Datei (App neuer als 3.41.0):** im Ansichtsmodus zeigt sich einmal am Tag nach dem Schließen des
  Einstiegs die Karte **An diesem Tag**, und unter ⋯ steht die Zahl der heutigen Jahrestage. Ob auch an Todestage
  erinnert wird, bestimmt bei einem neu erstellten Geschenk sein Autor; beim HTML-Export und bei einem älteren
  Geschenk, wer die Datei liest.
- **Jahrestage nur naher Personen (App neuer als 3.41.0):** **Einstellungen → Hinweise → Nur Verwandte der
  Standardperson und ihre Partner** (Standard aus) begrenzt die Liste **Jahrestage**, die Karte **An diesem Tag**, die
  Zahl im Menü und die Jahrestage im **Stammbaum-Überblick**. Es gilt in der eigenen App; Datei und Geschenk haben die
  Wahl nicht und zeigen die Jahrestage aller:
  - es bleiben die Blutsverwandten der Standardperson des Stammbaums ([A6.1.1](A6-views.md#A6.1.1)) in jedem Grad und
    ihre Partner; eine Hochzeit, wenn mindestens einer des Paares blutsverwandt ist;
  - ein Stammbaum ohne **Bestimmte Person** (auch mit **Zuletzt fokussiert**), oder wenn diese Person nicht mehr im
    Stammbaum ist, zeigt die Jahrestage aller, und die Einstellungen sagen es;
  - die anderen Stammbäume in der Karte **An diesem Tag** richten sich jeder nach seiner Standardperson;
  - bleibt in der Liste nichts übrig, sagt das Fenster, wie viele Jahrestage entfernterer Personen ausgeblendet sind,
    und bietet **Einstellungen öffnen** an.

<!-- zdroj: app:78bdac63 src/ui/encryption-ui.ts (exportViewMode), strings.ts exportHint, offToastLocal, localOnly, goOnline -->
<!-- zdroj 3.39.0: app:da1e3412, 3b635a9e src/ui/person-list-alert-ui.ts (recommend jen isBrowse), src/gift-alerts.ts relations · strings.ts lists.alert.recommend, recommendRow · dirigent:spec/189 K1.7 -->
<!-- zdroj 3.37.0: app:001ec1a6 (režim prohlížení: značky jako v úpravách, bublina bez akcí), app:3ccfe6ca DataManager.fileReliability, app:c87c1c87 DataManager.fileShielded · dirigent:spec/167 §4 -->
<!-- zdroj: app:37a1d381 src/types.ts EmbeddedDataEnvelope.viewMode, src/data.ts handleEmbeddedData browseFromFile, importAllEmbeddedTrees keepBrowse · 539a937f src/export.ts buildFocusAppBlob (viewMode: true vždy), exportApp, exportFocusAsApp, exportAllAsApp viewMode · src/ui/encryption-ui.ts setupExportViewMode (jen html a ne quick, vždy aria-checked false), readExportViewMode · src/ui/import-export.ts · src/ui/gift-tree-ui.ts review.appBrowse (část app) · src/ui/share-ui.ts syncShareWelcomeBrowse · src/ui/app-mode.ts initViewMode (isBrowseFromFile → bez showViewModeBanner), stayWithFile (showExistingExportDialog), importAsNew · src/ui/browse-mode-ui.ts leaveBrowse, saveBrowseFileHere, showBrowseEditHint · index.html body.browse-mode.browse-file (#unsaved-copy-indicator, #file-link-indicator) · 2a20cbd5 tree-management.ts isSourcesMenuOffered + vw-file-row (Prameny i v souboru), bottom-sheet.ts showMoreMenuSheet sheet-stats (viewMode && browse), index.html body.view-mode.browse-file .vw-file-row · strings.ts viewMode.exportSwitch, exportHint, localOnly, offToastLocal, saveHere, goOnline, banner, share.welcomeBrowse, welcomeEdit, welcomeView, giftTree.review.appBrowse, viewMode.existingTitle · dirigent:spec/153 K2.1, K2.3 · app:98710e09 -->

<a id="A9.9.4"></a>
### A9.9.4 Einstieg der beschenkten Person

Eine Datei im Ansichtsmodus (die App aus dem Geschenk, gespeichertes HTML mit **Im Ansichtsmodus öffnen**) zeigt beim
ersten Öffnen im Fenster der früheren Begrüßung einen Einstieg: was der Stammbaum bietet und wo der Anfang liegt.

- **Inhalt:** oben die empfohlenen Listen mit ihren Führungen und **Diashow**
  ([A11.11.5](A11-lists-of-people.md#A11.11.5)); dann **Sehenswert**: Karte (der Stammbaum hat Orte), Zeitleiste (der
  Stammbaum hat Jahre), Häuser (der Stammbaum hat ein Haus mit Nummer), der Fächer der Person im Fokus und die
  Übersicht des Stammbaums mit den größten Stammlinien, jedes mit **Zeigen ›**, das den Einstieg schließt und die
  Ansicht öffnet; **So liest sich der Stammbaum** mit kleinen Karten der Person im Fokus und ihrer Eltern;
  **Was hier geht** (**Person**, **Suchen** mit **Zeigen ›**, **Fotos und Dokumente**, **Für die Familie**). Unter den
  Schaltflächen, wie sich der Stammbaum bewegt, dass sich hier nichts aus Versehen ändert und wo Änderungen bleiben,
  mit einem Link in die Hilfe; in einer Datei aus dem Geschenk auch **Startseite des Pakets ›**.
- **Schaltflächen:** hervorgehoben **Ansehen**. Mit Namen oder Nachricht der schenkenden Person hat der Einstieg den
  Kopf der Begrüßung (schenkende Person, Nachricht) und zusätzlich **Ergänzen, was ich weiß** ([A9.9.3](#A9.9.3)).
  Antwort, neuere Version und ein Stammbaum, der schon im Browser ist, haben weiter ihre eigenen Dialoge.
- **Einmal:** dass der Einstieg gesehen wurde, merkt sich der Browser für die Datei (nach ihrem Export, sonst nach der
  Adresse); erlaubt der Browser nichts zu speichern, erscheint der Einstieg jedes Mal. Ein Link mit `#tour=` geht
  direkt in die Führung, mit `#play=` in die Diashow, ohne Einstieg, und zählt den Einstieg nicht als gesehen
  ([A11.11.6](A11-lists-of-people.md#A11.11.6)).
- **Wieder:** das Menü **Aktionen** (⋯) hat im Ansichtsmodus die Zeile **Einstieg**, mit Namen oder Nachricht der
  schenkenden Person **Einstieg und Nachricht**; in einer Datei als erste Zeile, in der eigenen App gleich unter dem
  Schalter des Ansichtsmodus. Außerdem steht er in der Blase des Auges und am Telefon im Blatt des Zustands unter
  **Bearbeiten** und im Blatt **Mehr** bei **Zum Ansehen empfohlen**. Ein wieder geöffneter Einstieg hat
  **Schließen** und ×, nie **Ergänzen, was ich weiß**; nach dem Schließen kehrt der Fokus dorthin zurück, von wo er
  geöffnet wurde.
- **Telefon:** der Einstieg füllt den Bildschirm, die Schaltflächen nebeneinander unten, die Nachricht auf 4 Zeilen
  eingeklappt mit **Ganze Nachricht**; die Zurück-Taste schließt ihn. Quer zwei Spalten. Auf einem Touch-Gerät sind
  die Ziele mindestens 44 px groß.
- **Grenzen:** nur im Ansichtsmodus; beim Bearbeiten hat das Menü keine Zeile **Einstieg**.
- **Bedienung:** eine Datei im Ansichtsmodus; **Aktionen** (⋯) → **Einstieg** / **Einstieg und Nachricht**; am
  Telefon **Mehr**.
- **Gilt seit:** App 3.40.0

<!-- zdroj: app:06caefdd src/browse-start.ts (model: seznamy, mapa jen s místy, časová osa s roky, domy s domem s číslem, vějíř, přehled; viděno podle exportId, jinak adresy, localStorage, jinak sessionStorage, odmítnuto obojí = pokaždé; tourHashScope), src/ui/browse-start-ui.ts (okno uvítání, Prohlížet hlavní, Doplnit, co vím jen s podpisem nebo vzkazem, Zavřít při znovuotevření, nápověda, coverHome jen na file:), src/ui/share-ui.ts (odpověď, novější verze, existující strom beze změny) · app:679f9aac (⋯ Úvod / Úvod a vzkaz jen v režimu prohlížení, v souboru první řádek, ve vlastní aplikaci pod přepínačem; Více, bublina oka, list stavu; Zavřít a ×, fokus zpět; telefon ≤ 640 celá obrazovka, vzkaz 4 řádky, Zpět zavře; na šířku dva sloupce; 44 px) · test browse-start.test.ts, browse-intro-menu.test.ts · strings.ts browseStart.* (secLook, secRead, secCan, show, personTitle, searchTitle, mediaTitle, familyTitle, help, fullMessage, menuIntro, menuIntroMsg, coverHome), share.welcomeBrowse, welcomeEdit · CHANGELOG.cs.md 3.40.0 „Darování rodokmenu“ · dirigent:prace/1221-app-darek-pruvodce (ZADANI_DEV_uvod-obdarovaneho.md) -->

<a id="A9.9.5"></a>
### A9.9.5 Eine Datei erneut geöffnet: die gespeicherte Kopie

Änderungen in einem Geschenk und in einer HTML-Datei werden in einer Kopie des Stammbaums im Browser gespeichert, die
Datei selbst ändert sich nicht. Wird dieselbe Datei erneut geöffnet, fragt das Fenster **Dieser Stammbaum ist im Browser
schon gespeichert**, mit welchem Stammbaum es weitergeht.

- **Wann das Fenster erscheint:** nach dem Öffnen einer Datei, aus der in diesem Browser schon ein Stammbaum gespeichert
  ist, und nach **Bearbeiten** in ihr. Eine Datei mit der Antwort auf einen eigenen geteilten Stammbaum bietet
  stattdessen das Zusammenführen an.

| Auswahl | Was sie tut | Die gespeicherte Kopie |
|---|---|---|
| **Mit der gespeicherten Kopie fortfahren** (hervorgehoben) | öffnet den Stammbaum mit allen Änderungen | in ihr geht es weiter |
| **Stammbaum aus der Datei ansehen** | zeigt den Stammbaum so, wie er gesendet wurde, nur zum Lesen | unverändert |
| **Neu aus der Datei beginnen…** | ersetzt die Kopie durch den Stammbaum aus der Datei und öffnet ihn | vorher wird ihre Sicherung gespeichert |

- **Grenzen:**
  - der Satz „Die Kopie wurde bearbeitet: …“ mit dem Datum steht nur dann im Fenster, wenn die Kopie etwas hat, was beim
    Ersetzen verloren ginge: eine andere Angabe, Quelle, ein anderes Foto, eine Datei, eine Liste oder eine gespeicherte
    Ansicht. Ist die Zeit der Änderung nicht bekannt, sagt das Fenster „Die Kopie unterscheidet sich von der Datei.“;
  - eine zurückgenommene Änderung, bloßes Ansehen, die Ergebnisse der Prüfung des Stammbaums und dieselben, nur anders
    gespeicherten Fotos zählen nicht. Was sich nicht vergleichen lässt (eine gesperrte Kopie, die schon einmal
    bearbeitet wurde), nimmt die App lieber als geändert;
  - **Neu aus der Datei beginnen…** fragt bei einer geänderten Kopie zuerst nach (**Kopie ersetzen**), eine unveränderte
    ersetzt es sofort. Die Sicherung **Vor dem Import** entsteht in beiden Fällen, auch bei ausgeschalteten
    automatischen Sicherungen: **Stammbäume verwalten**, Menü des Stammbaums, **Sicherungen**
    ([S6.5](S6-tree-from-another-program.md#S6.5));
  - eine verschlüsselte Kopie wird vor dem Öffnen und vor dem Ersetzen zuerst entsperrt;
  - bis die Kopie geladen ist, bleibt die Datei nur lesbar. Lässt sie sich nicht laden, bleibt die Datei angezeigt;
  - Esc und × schließen das Fenster, die Datei bleibt zum Ansehen offen und die Kopie ändert sich nicht.
- **Beispiel:** Marie Vlková bekam ein Geschenk mit einem Stammbaum und ergänzte darin ein Datum. Beim nächsten Öffnen
  der Datei sagt das Fenster „Die Kopie wurde bearbeitet: …“; **Mit der gespeicherten Kopie fortfahren** öffnet den
  Stammbaum mit dem ergänzten Datum.
- **Bedienung:** nur in einer Datei: das Fenster von selbst nach dem Öffnen, oder **Bearbeiten**.
- **Gilt seit:** App 3.44.0. Bis App 3.43.0 hieß das Fenster **Stammbaum existiert bereits**, die Auswahlen
  **Gespeicherte Version ansehen**, **Eingebettete Version ansehen** und **Speicher aktualisieren**, und es konnte eine
  Änderung melden, auch wenn nichts bearbeitet wurde. Eine mit einer älteren App gespeicherte Datei behält das frühere
  Fenster.

<!-- zdroj: app:4078d9b71 src/stored-copy.ts sameStoredCopy, KEPT_BY_THE_APP, comparable · src/data.ts storedCopyChanged, importFromViewMode update (createSnapshot pre-import vždy), getExistingTreeFromExport · src/ui/app-mode.ts showExistingExportDialog, viewStoredVersion, viewEmbeddedVersion, updateStoredVersion, stayWithFile, initViewMode (ne u odpovědi) · app:3cf058f88 src/data.ts switchToStoredVersion, isLeavingFile · index.html #existing-export-modal · strings.ts viewMode.existingTitle, existingMessage, viewStored, viewEmbedded, startAgain, copyEdited, copyDiffers, startAgainConfirm, startAgainOk · dirigent:prace/1230-app-darek-ulozena-kopie -->

<a id="A9.10"></a>
## A9.10 Suche im Stammbaum

Das Feld **Im Stammbaum suchen…** in der Leiste (in einer schmalen Leiste **Suchen…**) sucht in allem, was der
Stammbaum hat, und zeigt das Gefundene unter dem Feld in Gruppen nach Typ. Personen sucht es wie bisher nach dem
Namen ([A4.8](A4-surnames-and-families.md#A4.8)); die Personenauswahl in Dialogen bleibt **Person suchen…**.

- **Ein leeres Feld** zeigt „Sucht in Personen, Erzählungen, Notizen, Häusern, Quellen…“, die Zeile „Mehrere Wörter
  = alle. "Wortfolge" in Anführungszeichen.“ und die Liste der Personen wie bisher.
- **Die Gruppen** kommen immer in dieser Reihenfolge; eine leere Gruppe erscheint nicht:

  | Gruppe | Was sie durchsucht |
  |---|---|
  | **Personen** | Namen (auch Name und Nachname nach der Heirat, weitere Formen des Namens und des Nachnamens), Geburt und Tod (Datum, Ort, Adresse), Todesursache, Haus, offene Frage, REFN, Beruf, Ereignisse (eigener Titel, Datum, Ort, Wert), Ehen (Datum und Ort), die Rolle als Pate oder Zeuge bei einem fremden Ereignis und die Leute bei eigenen Ereignissen; keine Platzhalter |
  | **Häuser** | Titel, Name, Nummern (auch eine ältere Nummer eines verbundenen Hauses) und „Gemeinde Nummer“, wie die Suche nach Häusern ([S10](S10-houses.md)) |
  | **Erzählungen** | Titel und Text der Erzählung einer Person oder eines Paares |
  | **Notizen** | Notizen einer Person, von Ereignissen (nicht Berufen), eines Paares und seiner Ereignisse und die Anmerkung des Autors einer Erzählung |
  | **Paare** | Ort von Beginn und Ende, Adresse, beide Partner und die Ereignisse des Paares |
  | **Quellen** | Titel, Archiv, Signatur, Folio, Link, Notiz, Abschrift, Lesung, Text und Autor aus GEDCOM und die Beschriftungen von Ausschnitten |
  | **Materialien** | Titel, Dateiname und Beschreibung; keine entfernten |
  | **Hypothesen und Widersprüche** | die Forschung im Stammbaum: Hypothesen (Titel, Notiz, Entscheidung, Titel der Varianten, Nummer H…), Widersprüche (Titel, Werte, Entscheidung, Nummer X…), durchsucht und wartend |
  | **Orte** | Namen und weitere Namen eines Ortes, Grund, was fehlt, nicht gefundene Orte und Titel der Quelle |
  | **Linien und Listen** | Linien der Forschung und Personenlisten nach Namen |
  | **In der Forschung** | Datensätze der Forschung über die Brücke ([S4.7](S4-research-from-the-app.md#S4.7)) |

- **Die Anfrage:**
  - Groß- und Kleinschreibung und Diakritik zählen nicht; ß = ss, ł = l, đ = d, ø = o, æ = ae, œ = oe;
  - Wörter trennen Leerzeichen, Komma und Semikolon; mehrere Wörter = alle müssen in einem Objekt stehen, in
    beliebigen Feldern;
  - eine Wortfolge in Anführungszeichen ("…", „…“, “…”) muss ganz in einem Feld stehen; nicht geschlossene
    Anführungszeichen gelten bis zum Ende der Anfrage;
  - die Nummer einer Person, Hypothese oder eines Widerspruchs findet das Objekt nach Nummer und als Text: P12 ist
    dasselbe wie P0012 (ebenso H…, X…);
  - Personen werden ab dem ersten Zeichen nach [A4.8](A4-surnames-and-families.md#A4.8) gesucht, Häuser ab drei
    Zeichen. Die übrigen Typen erst, wenn die Anfrage ein Wort aus mindestens drei Buchstaben oder Ziffern, eine
    Wortfolge in Anführungszeichen oder eine Nummer P…, H… oder X… hat; bis dahin steht unter den Personen „Weitere
    Typen ab 3 Zeichen“.
- **Personen:** zuerst die nach dem Namen gefundenen Personen, wie [A4.8](A4-surnames-and-families.md#A4.8) sie
  sortiert; danach folgen Personen, die die Anfrage nur in anderen Feldern findet, mit Feld und Ausschnitt. Wenn der
  Stammbaum bearbeitbar ist, haben sie **Bearbeiten ›**.
- **Reihenfolge in einer Gruppe:** zuerst die nach Nummer gefundenen, dann danach, wie viele Wörter der Anfrage im
  Titel (Namen) stehen, dann alphabetisch.
- **Ausschnitt:** höchstens 120 Zeichen Text aus dem Feld, in dem die Anfrage steht, beginnend am Anfang eines Worts
  etwa ein Drittel der Länge vor dem Treffer, „…“ wo der Text weitergeht, die Treffer hervorgehoben.
- **Die Liste unter dem Feld:**
  - Kopf der Gruppe „Personen · 12“; eine Gruppe zeigt 5 Personen, von den übrigen Typen je 3. **Alle anzeigen (n)**
    öffnet das Panel **Suchergebnisse** nur mit diesem Typ ([A9.10.1](#A9.10.1));
  - findet die Anfrage nur Personen, ist die Liste wie bisher ohne Gruppen (ganz, je 50 Zeilen);
  - der Fuß **Alle Ergebnisse (n) ›**, wenn die Liste etwas gekürzt oder verborgen hat;
  - „Es wird weiter gesucht…“, solange weitere Gruppen kommen; nichts: „Nichts gefunden für „Horák Mühle““;
  - ein Bildschirmleser hört 500 ms nach Ende der Suche die Anzahl: „12 Personen · insgesamt 20“.
- **Typen:** über der Liste die Chips **Alle** und die Typen, die die Anfrage gefunden hat (wenn die Anfrage lang
  genug ist und etwas gefunden hat oder eine Wahl an ist).
  - ein Klick schaltet einen Typ ein oder aus; das Ausschalten des letzten bringt **Alle** zurück. Die Wahl gilt für
    Liste und Panel, nur im Speicher;
  - sie gilt, bis die Suche geschlossen wird: × im Feld, Esc in einem leeren Feld, **Abbrechen** auf dem Telefon,
    eine gelöschte Anfrage;
  - am Feld steht das Abzeichen „2 Typen“ mit dem Tipp „Nur gesucht in: …“;
  - verbirgt die Wahl alles: „In den gewählten Typen nichts. In den anderen: 4“ und **In allen Typen suchen**;
  - ohne den Typ Personen ist die Filter-Schaltfläche aus („Filter gelten für Personen“).
- **Suchbereich** ([A4.8.2](A4-surnames-and-families.md#A4.8.2)) engt Personen, Paare, Erzählungen, Notizen und die
  Forschung im Stammbaum auf Objekte der Personen im Bereich ein; Häuser, Quellen, Materialien, Orte und Listen
  nicht. Ein leeres Ergebnis im Bereich sagt, was im ganzen Stammbaum ist („In der direkten Linie nichts. Im ganzen
  Stammbaum: 3 Personen, 1 Notiz.“), mit **Im ganzen Stammbaum suchen**.
- **Grenzen:**
  - gesucht wird in dem, was der geöffnete Stammbaum hat. Eine Kopie (HTML-Datei, Geschenk) trägt den Schutz der
    Lebenden schon in ihren Daten: eine geschützte Person wird darin nach nichts gefunden, was die Kopie verborgen
    hat ([S11.2](S11-protecting-living-people.md#S11.2));
  - in einer schreibgeschützten Kopie und im Ansichtsmodus ([A9.9](#A9.9)) funktioniert die Suche, sie bearbeitet nur
    nichts ([A9.10.2](#A9.10.2)); die Gruppe **In der Forschung** gibt es dort nicht;
  - der Suchindex wird nach einer Änderung der Daten beim ersten Betreten des Feldes gebaut, je 1000 Objekte (auf
    dem Telefon 500).
- **Bedienung:** Feld **Im Stammbaum suchen…** in der Leiste; Tasten / und Strg+F ([A9.8](#A9.8)); Pfeile und Enter
  in der Liste. Auf dem Telefon schließt **Abbrechen** die Suche.
- **Gilt seit:** App 3.36.0
- **Ab App 3.44.0:** beim Tippen erscheinen sofort die Personen. Die übrigen Funde, auch Häuser und die Forschung, kommen nach
  einer kurzen Tipppause darunter dazu; ein weiterer Buchstabe hält sie an. Zeilen, die schon in der Liste stehen,
  verschieben sich nicht. Häuser werden auch mit einer kürzeren Anfrage als drei Zeichen gesucht („Nr. 9“).

<!-- zdroj 3.44.0: app:4a35bce5c, 46be8629b -->
<!-- zdroj: app:cc8fc500 src/fulltext/fulltext-index.ts (hlavička: pole osob, poznámek, svazků; FT_TYPES pořadí; kopie nese ochranu; dávky 1000/500 isPhoneBar) · src/fulltext/fulltext-query.ts parseQuery, ftQueryReady (FT_MIN_WORD 3, fráze, číslo) · src/fulltext/fulltext-fold.ts foldText (ß, ł, đ, ø, æ, œ) · src/fulltext/fulltext-search.ts matchFtDoc (byNumber), sortScored (číslo, titleScore, collator) · src/fulltext/fulltext-snippet.ts FT_SNIPPET_MAX 120 · src/fulltext/fulltext-choice.ts (paměť volby typů, kdy končí) · src/person-picker.ts renderFt (osoby filterAndSort + připojené z rejstříku, domy findHousesByQuery, FT_NARROWED), drawFt (5 osob, 3 ostatní, Zobrazit vše, Všechny výsledky, Hledá se dál, typesNone, min3, nothing, narrowElsewhere) · src/house-search.ts findHousesByQuery (≥ 3 znaky, nejvýš 5) · src/ui/search.ts (placeholderTree, filtersPersonsOnly :276, cancelSearch → setFtTypes(null)) · src/ui/misc.ts:1551, :1589 (Ctrl+F, /) · strings.ts search.placeholderTree, placeholderShort, shortcutAriaTree, fulltextHint, fulltextSyntax, filtersPersonsOnly, search.ft.* (group, groupHead, more, all, pending, edit, allTypes, typesNone, searchAllTypes, typesBadge, typesBadgeTitle, min3, nothing, narrowElsewhere, resultsSummary), searchScope.searchWhole · commity 236607e3, a17c8a01, d6cb45af, e9c93ef5, 8f94709f, 7cf0694d, 083bcddb, a4775428, ae50c9df, 575bc8d5, 62c535c6 · CHANGELOG.cs.md 3.36.0 „Hledání v celém stromu“ · dirigent:spec/165 §1–§6 -->

<a id="A9.10.1"></a>
### A9.10.1 Panel Suchergebnisse

**Alle Ergebnisse (n) ›** und **Alle anzeigen (n)** öffnen das Panel **Suchergebnisse** mit allen gefundenen Zeilen.

- Das Panel hat ein eigenes Feld mit der Anfrage, die Typ-Chips (dieselbe Wahl wie in der Liste) und den Untertitel
  „„Horák Mühle“ · 14 Treffer“. Zeilen werden je 50 gezeichnet. Der Suchbereich aus der Leiste gilt auch hier.
- **Ergebnisse in eine Liste ›** speichert die gefundenen Personen als Personenliste
  ([A11.5](A11-lists-of-people.md#A11.5)). Die Schaltfläche fehlt ohne gefundene Personen, wenn der Typ Personen
  nicht gewählt ist und wenn sich Listen nicht ändern lassen.
- Das Öffnen eines Ergebnisses schließt das Panel ([A9.10.2](#A9.10.2)); die Anfrage bleibt.
- **Bedienung:** **Esc**, **×** oder **Schließen** bringen den Cursor zurück in das Feld der Leiste. Auf dem Telefon
  füllt das Panel den Bildschirm.
- **Gilt seit:** App 3.36.0

<!-- zdroj: app:cc8fc500 src/ui/fulltext-results-ui.ts showFtResults (panelTitle, panelSub, ft-results-query, FT_PANEL_BATCH 50, toolbarScopeIds), :97 ft-results-tolist (search.toList + ›; skryté bez osob, bez typu person, seznamy jen ke čtení), closeFtResults (focus zpět, ne na telefonu) · strings.ts search.ft.panelTitle, panelSub, search.toList, buttons.close · dirigent:spec/165 §3 -->

<a id="A9.10.2"></a>
### A9.10.2 Wohin ein Ergebnis führt

Ein Klick auf ein Ergebnis (oder Enter) öffnet das Objekt dort, wo der Text steht. Die Liste schließt sich und die
Anfrage bleibt, so lässt sich das nächste Ergebnis öffnen.

| Ergebnis | Wohin es führt |
|---|---|
| Person | stellt die Person in der Ansicht wie bisher in den Fokus (Zeile der Tabelle, Karte, Karte im Stammbaum) |
| Person, **Bearbeiten ›** | Editor der Person mit dem Feld, in dem der Text steht, etwa 2,5 s hinterlegt; eine Ehe öffnet das Beziehungspanel, ein Ereignis den Ereigniseditor |
| Erzählung | Fenster der Erzählung mit hervorgehobenem Treffer |
| Notiz | Notizfeld im Editor des Eigentümers; Notiz eines Ereignisses des Paares den Ereigniseditor, Anmerkung des Autors einer Erzählung den Abschnitt **Grundlage des Textes** |
| Paar | Editor des Ereignisses des Paares oder das Beziehungspanel |
| Quelle | Editor der Quelle mit hinterlegtem Feld (Abschrift aufgeklappt) |
| Material | Details mit hinterlegter Beschreibung, sonst der Bildbetrachter, sonst der Eigentümer |
| Hypothese, Widerspruch | **Was die Forschung weiß** bei der Hypothese oder dem Widerspruch |
| Ort | Verwaltung **Orte** |
| Linie, Liste | Fenster der Linie; die Personenlisten |

- **Grenzen:** wo sich der Stammbaum nicht ändern lässt (schreibgeschützte Kopie, Ansichtsmodus, schreibgeschütztes
  Gerät), wird nichts bearbeitet: eine Angabe der Person öffnet die Personenseite mit hervorgehobenem Treffer, eine
  Quelle ihren Betrachter. Die Hervorhebung in einem Fenster hält, solange das Fenster offen ist.
- **Gilt seit:** App 3.36.0

<!-- zdroj: app:cc8fc500 src/ui/fulltext-reveal.ts (hlavička: osoba fokus / Upravit na poli, vyprávění markFound, poznámka v editoru vlastníka, pramen editor nebo prohlížeč, materiál, výzkum v Co ví výzkum, místo, linie a seznam; kde strom nejde měnit: stránka osoby, prohlížeč pramene; FT_FLASH_MS 2500) · src/ui/search.ts openFtHit · strings.ts search.ft.edit · dirigent:spec/165 §5 -->

<a id="A9.11"></a>
## A9.11 Elternteil, Partner, Kind oder Geschwister hinzufügen

Der Dialog **Elternteil hinzufügen**, **Partner hinzufügen**, **Kind hinzufügen** und **Geschwister hinzufügen** (aus
dem Menü der Person, von der Karte und aus dem Fenster **Beziehungen: {Name}**) legt eine neue Person an oder
verknüpft eine Person, die schon im Stammbaum ist (**Vorhandene Person verknüpfen**).

- **Schließen mit ausgefüllten Angaben:** ×, **Abbrechen** und Esc fragen wie beim Bearbeiten einer Person:
  **Ungespeicherte Änderungen** („Die Personendetails haben ungespeicherte Änderungen.“) mit **Bleiben**, **Änderungen
  verwerfen** und **Hinzufügen** (beim Verknüpfen **Verknüpfen**). Es zählen Vorname, Nachname, Datum und Ort von
  Geburt und Tod, der angehakte Tod und beim Verknüpfen die gewählte Person; das vorausgefüllte Geschlecht und der
  andere Elternteil nicht. Esc bei offener Frage führt zurück in den Dialog. Ohne Ausgefülltes schließt sich der
  Dialog sofort.
- **Enter** springt zum nächsten Feld: Vorname, Nachname, Geschlecht, Datum und Ort der Geburt, Datum und Ort des
  Todes. Im letzten sichtbaren Feld fügt es die Person hinzu. Die Tastatur des Telefons hat auf der Enter-Taste
  „Weiter“, im letzten Feld „Fertig“.
- **Geschlecht:** der Schalter **Männlich** / **Weiblich** / **Unbekannt**. Solange ihn niemand wählt, wird er nach dem
  Vornamen gesetzt, und daneben steht „nach dem Vornamen geschätzt“ oder „aus dem Vornamen nicht erkennbar“ (ein Name
  beider Geschlechter, ein Name außerhalb der Namensliste der App). Es entscheidet das erste Wort des Vornamens. Eine
  eigene Wahl beendet die Schätzung. Geschätzt wird nur bei der Eingabe von Hand (Dialoge **… hinzufügen**,
  Bearbeiten einer neuen Person), nie beim Import, in der Forschung, in der Tabelle oder bei einer gespeicherten
  Person. Die erste Person des Stammbaums hat unter dem Geschlecht „Das Geschlecht hilft, Partner und Ehenamen
  vorzuschlagen.“
- **Vorausgefüllter Nachname und Geburtsort** nach der Familie, mit einer Notiz unter dem Feld, woher sie stammen:

  | Wer | Nachname | Geburtsort |
  |---|---|---|
  | Kind | des Vaters, ohne ihn der Mutter, in der Form für das Geschlecht des Kindes („vom Vater, weibliche Form“) | Heiratsort der Eltern, sonst Geburtsort des jüngsten Geschwisterkinds |
  | Vater | des Kindes („vom Kind“) | – |
  | Geschwister | der Person („vom Geschwister“) | wie beim Kind |
  | Mutter, Partner | wird nicht vorausgefüllt; das Feld ist **Geburtsname** | – |

  × **Vorschlag verwerfen** leert das Feld dauerhaft; ein überschriebener Wert wird nicht mehr vorausgefüllt. Das
  Vorausfüllen allein ist keine ungespeicherte Änderung.
- **Vorhandene Person verknüpfen** ist ein Textlink in der Fußzeile des Dialogs.
- **Hinzufügen und weiteres Kind** / **Hinzufügen und weiteres Geschwister** (auch Strg+Enter, auf dem Mac ⌘+Enter):
  die Person wird als eigener Schritt **Rückgängig** gespeichert, und der Dialog bleibt mit Nachname, Ort und
  anderem Elternteil offen; oben steht „Hinzugefügt: …“. Auf dem Telefon steht die Hauptschaltfläche oben, darunter
  **Hinzufügen und weiteres …**, **Vorhandene Person verknüpfen** und **Abbrechen** nebeneinander.
- **Zwilling des vorigen Kindes** (nur **Kind hinzufügen**) übernimmt Datum und Ort der Geburt des vorigen Kindes:
  des im selben Dialog hinzugefügten Kindes, sonst des zuletzt geborenen Kindes des Paares mit Geburtsdatum.
  Ausgeschaltet stellt es wieder her, was in den Feldern stand.
- **Partner hinzufügen:** die Zeile **Heirat** (**Heiratsdatum**, **Heiratsort**) wird zur Partnerschaft geschrieben.
  Hat die Person Ehen ohne Ende, fragt der Dialog bei höchstens zweien: „Frühere Ehe: {Name} – wie endete sie?“ mit
  den Möglichkeiten **Tod** (vorgewählt nach dem Sterbedatum des Partners; die Ehe bleibt, und der Partner wird als
  verstorben markiert), **Scheidung** (die Partnerschaft wird geschieden) und **Unbekannt** (nichts ändert sich);
  „freiwillig – ohne Wahl ändert sich nichts“. Weitere solche Ehen: „weitere Ehen ohne Ende unter Beziehungen
  verwalten“. Das ganze Hinzufügen ist ein Schritt **Rückgängig** („Partner {Name} hinzufügen“).
- **Orte:** der Ort der Geburt und des Todes bietet die Orte des Stammbaums an. Ab App 3.44.0 stehen sie in
  alphabetischer Reihenfolge.
- **Vorhandene Person verknüpfen** sucht nach dem schon geschriebenen Namen, und der Cursor steht in der Suche.
- **Kind hinzufügen:** eine ähnliche Person, die schon ein Kind der Person ist, wird über dem Angebot ähnlicher
  Personen genannt: „{Name (*Jahr)} ist bereits ein Kind dieses Paares.“, wenn sie auch ein Kind des gewählten
  anderen Elternteils ist, sonst „{Name (*Jahr)} ist bereits ein Kind von {Elternteil}.“
  ([A5.6.2](A5-tree-check.md#A5.6.2)).
- **Datum** hat in allen Datumsfeldern (Bearbeiten einer Person, Dialog … hinzufügen, Ereignis, Partnerschaft, Quelle)
  einen Hinweis: „Genau, Jahr oder Schätzung: 15.5.1880 · um 1880 · vor 1900 · 1880–1885“, im Feld als Beispiel
  „15.5.1880 · um 1880 · vor 1900 · 1880–1885“. Ein unlesbares Datum wird nicht gespeichert.
- **Datumsprüfung unter dem Feld** (Bearbeiten einer Person, **… hinzufügen**, Assistent **Familie hinzufügen**,
  Ereignisse, Partnerschaft, Quelle): nach einer Pause beim Schreiben (etwa 0,6 s) oder beim Verlassen des Feldes
  steht statt des Hinweises, was falsch ist: „Den 31. Februar gibt es nicht (höchstens 29 Tage).“, „Einen Monat 13
  gibt es nicht.“, „Das Datum ist nicht lesbar; möglich ist z. B. 15.5.1880, um 1880, vor 1900.“ **Speichern** mit
  einem solchen Feld öffnet kein Fenster: es setzt den Fokus auf das erste solche Feld und klappt den eingeklappten
  Teil um es auf. Ein Datum mit Fragezeichen („1926?“, „5.1926?“) wird als um 1926 gespeichert, und unter dem Feld
  steht „wird als „um 1926“ gespeichert“; der Import von GEDCOM ändert sich nicht. Auf dem Telefon passt der Dialog
  mit einem Datumsfeld über die Tastatur.
- **Ein leeres Formular** fügt niemanden hinzu (**Hinzufügen**, **Hinzufügen und weiteres Kind** und Strg+Enter, auf
  dem Mac ⌘+Enter): der Dialog bleibt offen, über den Schaltflächen steht „Nichts hinzuzufügen – zuerst mindestens
  einen Namen eintragen“, und der Cursor geht in den Namen. Der Satz verschwindet, sobald etwas geschrieben oder
  gewählt wird. Ein vorausgefüllter Nachname und Ort, die nach **Hinzufügen und weiteres Kind** geblieben sind, und
  das geschätzte Geschlecht zählen nicht als Ausfüllen. Früher fügte ein leeres Formular eine Person ohne Namen („?“)
  hinzu; der zweite Elternteil „?“ bei **Kind hinzufügen** bleibt.
- **Rückgängig nach dem Hinzufügen eines Elternteils (App neuer als 3.41.0):** ein Paar, das nur durch das Hinzufügen
  eines Elternteils entstand, verschwindet im selben Schritt, in dem es das letzte Kind verliert, auch über
  **Umhängen…**. Es bleiben ein Paar mit eigenen Angaben, ein von einem Menschen eingegebenes oder aus einem Import
  übernommenes Paar und ein Paar, dessen Kind ganz aus dem Stammbaum gelöscht wurde. Früher entstandene leere Paare
  findet die Prüfung des Stammbaums ([A5.11.3](A5-tree-check.md#A5.11.3)).
- **Foto und Hinzufügen und weiter (App neuer als 3.41.0):**
  - der Kreis im Kopf des Dialogs wählt das Foto der neuen Person sofort, wie im Fenster **Person hinzufügen**
    ([A9.14](#A9.14));
  - **Hinzufügen und weiter** fügt die Person mit der Beziehung als einen Schritt **Rückgängig** hinzu und öffnet das
    Fenster zu ihrer Bearbeitung mit Ereignissen, Quellen und Anhängen. Nach dem Schließen kommt das Fenster zurück,
    aus dem hinzugefügt wurde, auch mit ungespeicherten Änderungen. Bei **Vorhandene Person verknüpfen** wird es nicht
    angeboten.
- **Bedienung:** App: Menü der Person, Karte, Fenster **Beziehungen: {Name}** › **+ … hinzufügen**; im Dialog
  **Hinzufügen und weiteres Kind**, **Zwilling des vorigen Kindes**, **Heirat**.
- **Gilt seit:** App 3.38.0

<!-- zdroj 3.38.0: app:771806f1 src/ui/gender-guess.ts (ruční zadání: Přidat… a nová osoba; ne import, výzkum, Tabulka, uložená osoba), src/given-name-gender.ts guessGender (první slovo), strings.ts guessed, notGuessed, firstGenderHint · b95f438d src/ui/relation-prefill.ts prefillSurname, prefillBirthPlace (sňatek rodičů, nejmladší sourozenec), clearPrefill, fromFather … fromSiblingNamed · 77ba9a6d src/ui/relation-modal.ts addMore (Ctrl/⌘+Enter, vlastní krok undo, Přidáno), twinSource (přidané v dialogu, jinak naposledy narozené dítě páru s datem), MAX_PREV_UNIONS 2, openMarriages, Sňatek ke svazku, undo addPartner · edc722e4 src/ui/date-field-check.ts (600 ms, opuštění pole, Uložit zaměří a rozbalí, 1926? → kolem), strings.ts dates.noSuchDay, noSuchMonth, unreadable, savedAsAbout · dirigent:spec/178 §2, §3, §5, §11 · dirigent:prace/1210-app-178-p1 -->
<!-- zdroj: app:315dc241 src/ui/relation-modal.ts (prázdný formulář: nic nepřidá, dialog zůstane; předvyplnění a odhad pohlaví se nepočítají), strings.ts relationModal.nothingToAdd · dirigent:prace/1211-app-drobnosti-338b5 T3 (důsledek: „?“ rodič/partner prázdným formulářem už ne, „?“ druhý rodič u Přidat dítě dál) -->
<!-- zdroj: app:b49b0497 src/ui/relation-modal.ts hasRelationModalChanges (rel-firstname … rel-deathplace, rel-is-deceased, v propojení relationPicker), requestCloseRelationModal (showUnsavedEditorDialog, linkButton / buttons.add), src/ui/misc.ts (Esc: otevřený dotaz → zůstat) · strings.ts personModal.unsavedMessage, relationships.unsavedTitle, unsavedStay, unsavedDiscard · app:b2717260 (Enter a enterkeyhint next/done, nextVisible) · 63ad717d (places-datalist u místa narození a úmrtí) · 471774be src/ui/relation-modal.ts (relationPicker.search napsaného jména), src/ui/duplicate-suggest.ts alreadyChildNotes, strings.ts duplicates.alreadyChildOfCouple, alreadyChildOf · 46671b2b strings.ts personModal.dateHint, placeholders.flexDate, personModal.invalidDate · src/ui/context-menu.ts, relationships-panel.ts, renderer.ts addRelation · strings.ts relationModal.addParent, addPartner, addChild, addSibling, linkExisting · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-ux-opravy C2, Z2, Z7, Z9, Z12 -->

<a id="A9.12"></a>
## A9.12 Der Assistent Familie hinzufügen

Der Assistent **Familie hinzufügen** legt um eine Person auf einmal Eltern, Partner, Geschwister und Kinder an. Der
Nachname, den eine Zeile anbietet, kommt aus der Stammlinie der Person.

- **Nachname, solange ihn niemand schreibt:**
  - **Mutter** und **Partner** haben keinen vorausgefüllten Nachnamen; bei der Mutter und einer Partnerin steht im
    leeren Feld **Geburtsname**;
  - **Vater** und **Geschwister** haben den Nachnamen der Stammlinie: den Nachnamen der Person, bei einer Frau seine
    männliche Form nach den Regeln des Stammbaums (Horáková → Horák, [A4.5](A4-surnames-and-families.md#A4.5));
  - **Kind** hat den Nachnamen des Vaters: des Mannes im Paar (die Person oder der Partner mit ausgefülltem
    Nachnamen), sonst den der Stammlinie;
  - eine Frau bekommt die weibliche Form nach den Regeln des Stammbaums (Horák → Horáková); ein Stammbaum ohne
    weibliche Formen lässt den Nachnamen, wie er ist;
  - eine Änderung des Geschlechts in der Zeile rechnet die Form neu; ein geschriebener Nachname wird nicht mehr
    überschrieben.
- **Beispiel in den Jahresfeldern:** „Geburt, z. B. um 1950“, beim Partner „Hochzeit, z. B. 1975“.
- **Enter** springt zum nächsten Feld; im letzten Feld fügt es die Familie hinzu.
- **Geschlecht** ist ein schmaler Schalter **M** / **W** / **?** (das ganze Wort im Tooltip und für den
  Bildschirmleser). Bei Geschwistern, Kindern und Partnern unbekannten Geschlechts wird es nach dem Vornamen
  geschätzt wie in [A9.11](#A9.11); unter der Zeile steht „Geschlecht nach dem Vornamen“, gegebenenfalls „ ·
  weibliche Form des Nachnamens“.
- **Geburtsort der Geschwister** und **Geburtsort der Kinder:** ein Feld für alle neuen Geschwister und eines für alle
  neuen Kinder, vorausgefüllt mit dem Geburtsort der Person („wie {Name}“, × **Vorschlag verwerfen**); es wird jeder
  neuen Person geschrieben.
- **Woher der Nachname:** einmal unter dem Teil mit der Person: „Nachnamen wie Josef Horák (Frauen in weiblicher
  Form); Mutter und Partnerin mit Geburtsnamen.“ Jeder vorgeschlagene Nachname sagt im Tooltip, von wem er ist.
- **Telefon und Tablet:** der Schalter des Geschlechts füllt die linke Spalte, und das × der Zeile steht neben ihrer
  Überschrift.
- **Bedienung:** App: **Familie hinzufügen…** (Menü der Person, Schaltfläche in der Symbolleiste).
- **Gilt seit:** App 3.38.0

<!-- zdroj 3.38.0: app:ec41f1f7 src/ui/family-wizard.ts (segment M/Ž/?, guessGender u sourozence, dítěte a partnera neznámého pohlaví, genderGuessed, feminineSurname, placeSiblings, placeChildren s fromPerson a ×, surnameNote, Enter v posledním poli přidá) · strings.ts familyWizard.genderShort, genderGuessed, feminineSurname, placeSiblings, placeChildren, fromPerson, surnameNote · dirigent:spec/178 §2, §4 · dirigent:prace/1210-app-178-p1 -->
<!-- zdroj: app:8b537def src/ui/family-wizard.ts wizardFamilySurname (masculineFormIn), wizardSurnameFor (mother, partner ''; child: muž páru), refreshWizardSurnames (birthSurname u matky a partnerky, autoLast, existingId), feminineFormIn · strings.ts familyWizard.birthSurname, roles · 46671b2b strings.ts familyWizard.year, weddingYear · b2717260 src/ui/family-wizard.ts (Enter → další pole, v posledním blur) · strings.ts familyWizard.menu, title, save · dirigent:prace/1210-app-ux-opravy C7, Z7, Z9 -->

<a id="A9.13"></a>
## A9.13 Person bearbeiten, Beziehungen und Rückgängig

Was das Bearbeiten einer Person und das Fenster **Beziehungen: {Name}** sagen, bevor sich etwas ändert, und wie der
Änderungsverlauf Personen nennt.

- **Geschlecht einer Person mit Partner:** eine Änderung Mann ↔ Frau beim Bearbeiten einer Person zeigt vor dem
  Speichern „{Name} hat einen Partner: Mit dem Geschlecht ändern sich auch die Bezeichnungen der Beziehungen
  (Ehemann ↔ Ehefrau, Vater ↔ Mutter).“ (mehrere Partner: „hat N Partner“).
- **Wohnort:** unter dem Feld **Wohnort** steht der Link **+ Adresse, seit wann**: er öffnet das letzte Ereignis
  Wohnort, in dem Haus und Datum eingetragen werden; ohne es ein neues Ereignis Wohnort mit dem Ort aus dem Feld. Bei
  einer noch nicht gespeicherten und einer gesperrten Person gibt es den Link nicht.
- **Konfession:** das Feld **Konfession** eines Ereignisses bietet die Werte des Stammbaums (die häufigsten zuerst)
  und übliche (römisch-katholisch, evangelisch A.B., evangelisch H.B., griechisch-katholisch, orthodox, jüdisch) an,
  höchstens 8, eingegrenzt durch das Geschriebene.
- **Feld Konfession beim Bearbeiten einer Person** neben Beruf und Wohnort schreibt ein Ereignis Konfession (das
  zeitlich erste); weitere Ereignisse Konfession nennt es unter dem Feld („und 2 weitere in den Ereignissen“). Es
  bietet dieselben Werte an. Der Hinweis des Teils: „Wird als Ereignisse Beruf, Wohnort und Konfession gespeichert;
  der Beruf erscheint auf der Karte in der detaillierten Dichte.“
- **Ereignistyp** wird aus einer Liste mit dem Feld **Ereignistyp suchen…** gewählt: ein Typ wird über seinen Namen
  und die Wörter seiner Art in allen Sprachen der App gefunden („náboženství“, „faith“, „Konfession“, „wyznanie“
  finden die Konfession); das Wort, das passte, steht gedämpft daneben. Nichts: „Kein Ereignistyp passt“. Auf einem
  Touch-Bildschirm bleibt die Auswahl des Systems.
- **Umhängen…** (Elternteil eines Kindes) ordnet die Kandidaten in Gruppen: **Partner des anderen Elternteils**
  (Partner des Elternteils, der bleibt, mit der Heirat „∞ Josef Horák 1886“), **Passendes Alter** (Geburt 15 bis
  50 Jahre vor dem Kind), **Andere** und zuletzt gedämpft die nach dem Kind Geborenen. Ohne Geburtsjahr des Kindes
  werden nur die Partner des anderen Elternteils unterschieden.
- **Zu einem anderen Paar verschieben…** (in der Überschrift **Eltern** des Fensters der Beziehungen) verschiebt das
  Kind zu beiden Personen eines anderen Paares: oben „{Kind} – jetzt beim Paar {a} + {b}.“, **Paare suchen**, **In
  der Nähe** (weitere Partnerschaften der Eltern, Partnerschaften ihrer Geschwister und der Großeltern), **Andere
  Paare** (nach dem Heiratsjahr), beim Paar „∞ 1886 · 3 Kinder“. Es bietet kein Paar mit dem Kind selbst oder
  seinem Nachkommen an, keines mit einem Platzhalter „?“ und keines mit einer gesperrten Person. Ohne Paar „Kein
  anderes Paar im Stammbaum.“ **Verschieben** ist ein Schritt **Rückgängig** („{Kind} von {Paar} zu {Paar}
  verschieben“), und das Fenster sagt „{Kind}: vom Paar X zum Paar Y verschoben.“
- **Quellen und Anhänge:** die Quellen der ganzen Person stehen im Teil „Weitere Quellen zur Person (über einzelne
  Angaben hinaus)“. Ein leerer Teil sagt, wie viele Zitate bei den Angaben sind: „Die Quellen zu Geburt, Tod und
  Ereignissen stehen oben bei diesen Angaben (N).“
- **Foto und Notizen:** die Übersicht des eingeklappten Teils zählt ein Foto gleich nach dem Auswählen oder
  Entfernen, noch vor dem Speichern.
- **Entfernen eines Partners mit Kindern:** die Kinder des Paares bleiben bei beiden Eltern, und das Fenster sagt es
  über den Schaltflächen: „Das Kind des Paares bleibt bei beiden Eltern.“ / „Die Kinder des Paares (N) bleiben bei
  beiden Eltern.“ Bei einer Partnerschaft mit Foto steht es schon in der Bestätigung. Eine gesperrte Person bekommt eine
  Meldung an derselben Stelle.
- **Rückgängig und der Änderungsverlauf** nennen eine Person mit dem Geburtsjahr in Worten wie im Text: „(* vor
  1930)“, „(* um 1957)“, „(*1925–1928)“, einen Zeitraum „von 1871 bis 1882“; nicht die gespeicherten Zeichen „<1930“
  oder „1925..1928“. Der Schritt **Umhängen…** nennt das ganze Umhängen: „{Kind} von {Elternteil} zu {Elternteil}
  umhängen“.
- **Bedienung:** App: **Bearbeiten…** (Bearbeiten einer Person: **Konfession**, Ereignistyp); **Beziehungen
  verwalten** (Fenster **Beziehungen: {Name}**: **Entfernen**, **Umhängen…**, **Zu einem anderen Paar
  verschieben…**); **Rückgängig** (Strg/Cmd+Z), **Änderungsverlauf**.
- **Gilt seit:** App 3.38.0

<!-- zdroj 3.38.0: app:1013bcd3 src/ui/person-modal.ts pole Vyznání (religionField, religionMore, originHint), výběr typu události s hledáním (typeSearch, keywords všech jazyků, typeSearchNone; dotyk nativní výběr) · af949e72 src/relink-candidates.ts reassignGrouping (FIT_AGE_MIN 15, FIT_AGE_MAX 50, bornAfter), moveCouples (barred potomci, „?“, zamčení; near: svazky rodičů, sourozenců rodičů, prarodičů; other podle roku), src/data.ts přesun k páru, src/person-picker.ts skupiny · strings.ts relationships.reassignGroups, moveToPair, movePair.*, undo.moveToCouple · dirigent:spec/178 §9, §15 · dirigent:prace/1211-app-178-p3 -->
<!-- zdroj: app:d5a08279, f263f5f9 src/ui/person-modal.ts updateGenderChangeNote (uložená osoba, partneři bez „?“, muž ↔ žena), src/ui/relationships-panel.ts (unionChildrenStay: s fotkou v potvrzení, jinak setRelationshipsNote; removeLocked) · strings.ts personModal.genderChangeNote, relationships.unionChildrenStay, removeLocked · app:092a3005 src/ui/person-modal.ts openResidenceEvent (latestQuickEvent, showAddEventModal s místem; skryté u nové a zamčené), src/ui/person-events.ts renderEventValueOffer (religion, max 8) · strings.ts personModal.residenceMore, events.religionCommon, valueOffer · app:c33a5a9f src/ui/sources.ts (emptyFactsAbove), src/ui/person-modal.ts updatePhotoNotesSummary · strings.ts sources.personOtherTitle, emptyFactsAbove, personModal.sectionSources, sectionPhotoNotes · app:2e1924eb src/dates.ts readableYear, src/data.ts auditPersonName · 61b8b339 src/data.ts reassignParentChild, strings.ts undo.reassignParent · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-ux-opravy O4, Z15, P4, Z9 -->

<a id="A9.14"></a>
## A9.14 Eine neu hinzugefügte Person wird gezeigt

Eine Person, die gerade hinzugekommen ist, wird im Stammbaum gezeigt; Personen lassen sich über die Tastatur und aus
der Suche öffnen.

- **Nach dem Hinzufügen** (Dialoge **… hinzufügen**, Assistent **Familie hinzufügen**, eine neue Person aus dem
  Bearbeiten einer Person, Schließen von **Hinzufügen und weiteres …** mit der zuletzt hinzugefügten Person) leuchtet
  die Karte der neuen Person zwei Sekunden lang auf. Liegt sie außerhalb des Bildschirms, verschiebt sich die Ansicht
  zu ihr. Ein Großelternteil jenseits der eingestellten Tiefe der Vorfahren erhöht die Tiefe um eins. Eine Person
  ohne Verwandte wird zur zentralen Person. Bei reduzierter Bewegung leuchtet die Karte nicht auf.
- **Zeigen:** die Meldung mit **Rückgängig** nach dem Hinzufügen hat davor **Zeigen**: die Ansicht zeigt die
  hinzugefügten Personen erneut.
- **+ Familie:** die Karte einer Person ohne Eltern, Partner und Kinder hat am unteren Rand **+ Familie**, das den
  Assistenten **Familie hinzufügen** öffnet ([A9.12](#A9.12)). Auf dem Telefon ist es 28 px hoch und nimmt Tippen auf
  einer Fläche von 44 × 44 px an.
- **Tastatur auf der Karte:** Enter öffnet das Bearbeiten der Person; Leertaste, Menütaste und Umschalt+F10 das Menü
  der Person. Im Ansichtsmodus und in einer schreibgeschützten Kopie öffnet Enter das Menü. Der Tooltip der Karte
  endet mit „Klick öffnet das Menü · Eingabe bearbeitet“.
- **Suche:** jede Zeile einer Person in den Ergebnissen von **Im Stammbaum suchen…** hat einen Stift „{Name}
  bearbeiten“ (immer sichtbar; bei Touch und auf dem Telefon 44 px), der das Bearbeiten der Person sofort öffnet;
  Umschalt+Enter auf der hervorgehobenen Zeile tut dasselbe ([A9.10](#A9.10)).
- **Neue Person in einem Zug (App neuer als 3.41.0):** das Fenster **Person hinzufügen** nimmt alles auf einmal auf:
  - ein **Foto** lässt sich sofort wählen, auch vor dem Namen: per Klick auf den Kreis im Kopf, durch Ziehen eines
    Bildes darauf oder durch Einfügen aus der Zwischenablage, wenn der Kreis ausgewählt ist;
  - **Speichern und weiter** (Strg+Enter, auf dem Mac ⌘+Enter) speichert die Person als einen Schritt **Rückgängig**,
    und dasselbe Fenster geht mit ihrer Bearbeitung weiter: Ereignisse, Quellen, Anhänge und Beziehungen;
  - **Rückgängig** im Kopf nimmt die gespeicherte Person wieder weg und bringt das ausgefüllte Formular samt Foto
    zurück, solange ihr Hinzufügen die letzte Änderung ist;
  - das Schließen vor dem Speichern fragt nach, weil das ganze Formular samt Foto verworfen wird; nach dem Speichern
    werden nur die Änderungen seit dem Speichern verworfen.
- **Bedienung:** App: Karte, **Zeigen** in der Meldung, **+ Familie**, Stift in den Suchergebnissen.
- **Gilt seit:** App 3.38.0

<!-- zdroj 3.38.0: app:a6e3576e src/ui/reveal.ts (rozsvícení 2 s, posun pohledu, hloubka předků +1, osoba sama fokus, prefers-reduced-motion), undo pill Ukázat (strings.ts undo.show) · e63f16f7, e5b77638 src/renderer.ts klávesy karty, + Rodina (addFamily, 28 px, 44 × 44 px), tooltipFoot · 7f9e656b src/ui/misc.ts toolbarSearchPicker (edit, editTitle, Shift+Enter) · e2e/reveal-new-person.spec.ts · dirigent:spec/178 §12 · dirigent:prace/1211-app-178-p3 -->
