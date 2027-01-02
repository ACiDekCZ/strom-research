<a id="S4"></a>
# S4 Forschung aus der App gesteuert

Was die App von der Forschung zeigt und was sich aus ihr in der Forschung starten lässt: laufende Arbeit,
Warteschlange, Linien und Aktionen, die die Forschung öffnen. Beschrieben werden die Strom-App 3.21.2 (und die
Forschung 1.25.2). Änderungen aus einer neueren Version tragen deren Nummer.

<a id="S4.1"></a>
## S4.1 Panel und Forschungsübersicht zeigen die laufende Arbeit

Beim Verfolgen einer Forschung ([S1](S1-connecting-app-and-research.md)) zeigt die App ein kleines Panel
**Live-Forschung aus Strom Research** und daraus die größere **Forschungsübersicht**. Beide lesen nur. Was sie
zeigen, sendet die Forschung über die Brücke.

- **Grenzen:**
  - Panel: **In Arbeit**, **Wartet auf Bearbeitung**, **Letzte Änderungen** (die 5 neuesten, Link **Alle Änderungen
    in der Übersicht ›**),
    **Als Nächstes** (3 Aufgaben) und darunter die Zahl der Sitzungen des Agenten in diesem Monat.
  - Ist das Panel höher als das Fenster, klappt sich zuerst **Als Nächstes** von selbst zu, dann die Änderungen,
    dann **In Arbeit**. **Wartet auf Bearbeitung**
    klappt sich nie von selbst zu. Ein Abschnitt, den der Mensch zu- oder aufgeklappt hat, bleibt, wie er ist.
  - Übersicht, Abschnitte in dieser Reihenfolge: Zusammenfassung (**Status**, letzte 24 h, **Diesen Monat** mit der
    Zahl der Sitzungen), **Jetzt**, **Wartet auf Bearbeitung** (nur wenn etwas wartet), **Richtungen**
    ([S4.3](#S4.3)), **Verlauf**, **Warteschlange** ([S4.2](#S4.2)), **Was die Forschung weiß**
    ([S3](S3-what-the-research-knows.md)). **Warteschlange** und **Was die Forschung weiß** sind anfangs zugeklappt.
  - **Verlauf** fasst Schritte in 15 Minuten zusammen und zeigt höchstens 20 Schritte.
  - Die Übersicht ist in einem breiten Fenster (ab 1280 px) ein Seitenpanel neben dem Stammbaum, auf dem Tablet eine
    Ebene über dem Stammbaum, auf dem Telefon der ganze Bildschirm. Auf dem Telefon wird das Panel zu einem Streifen,
    und ein Tippen öffnet die Übersicht.
  - Ohne Verfolgen zeigt das Panel das letzte bekannte **Wartet auf Bearbeitung** mit dem Satz **Stand …. Die
    Forschung läuft gerade nicht.**
- **Bedienung:** App: Panel, Schaltflächen **⤢ Übersicht öffnen** und **Verfolgung beenden**; Menü **Forschung →
  Forschungsübersicht**.
- **Gilt seit:** App 3.5.0
- **Ab App 3.22.0:** jeder Abschnitt lässt sich aufklappen, zuklappen oder ausblenden, und die Wahl gilt für das Panel
  und die Übersicht ([S4.1.2](#S4.1.2)). **Wartet auf Bearbeitung** klappt sich auch bei einem neuen Eintrag nicht
  von selbst auf.
- **Ab Forschung 1.38.0:** eine Änderung einer Einstellung der Forschung (aus der App, dem Menü oder dem Terminal)
  steht in **Verlauf** und **Letzte Änderungen** mit ihrem Namen und Wert in der Sprache der Forschung („In der
  Forschung ausgeschaltet: Rückfrage vor dem Sortieren des Materials“, „Einstellung der Forschung geändert: … – …“,
  „Einstellung der Forschung auf den Standard zurückgesetzt: …“), nicht mehr als Schlüssel (`sort.confirm`). Ein
  Schlüssel, den strom nicht benennt, bleibt wie bisher.
- **Ab App 3.27.0:** mit Forschung 1.31.0 zeigt die Zeile in **Jetzt** bei einer Aufgabe, die zu keiner Richtung
  gehört, warum an ihr gearbeitet wird: bei einer Aufgabe, die einer Richtung nur hilft, welcher und wie („hilft der
  Richtung Vorfahren: Jan Horák · verbindet Personen mit dem Baum“; außerdem „eine Frage der Richtung“, „wie der
  Agent angibt“, „Ehepartner eines Vorfahren“, „Zweig …“), bei einer Aufgabe außerhalb der Richtungen ihren Zweig
  („außerhalb der Richtungen · Zweig Josef Horák“, unter der Überschrift **Außerhalb der Richtungen** nur „Zweig
  Josef Horák“). Was einer Richtung hilft, steht in [R2.3](R2-lines-and-queue.md#R2.3). Die Zeilen **In Arbeit** im
  kleinen Panel sagen es genauso; unter der Überschrift einer Richtung nur wie, ohne ihren Namen.
- **Ab App 3.27.0:** die **Forschungsübersicht** öffnet sich auch ohne Verfolgen ([S4.1.5](#S4.1.5)): im Menü
  **Forschung** steht sie immer an erster Stelle, an zweiter **Live verfolgen**, beim Verfolgen an seiner Stelle
  **Verfolgung beenden**; im Strom-Archiv gibt es **Live verfolgen** nicht. Aus dem **Stammbaum-Überblick** öffnet sie
  **Forschung ›** im Kopf von **Worauf achten**. Die Schaltfläche **⤢ Übersicht öffnen** im kleinen Panel gibt es nur
  beim Verfolgen.
  - Die Zusammenfassung zeigt nur eingeschaltete Teile ([S4.1.2](#S4.1.2)): **Letzte 24 Std.** Personen und Quellen,
    **Diesen Monat** die Zahl der Sitzungen. Die Kosten (Betrag und Leser der Scans) zeigt sie erst nach dem
    Einschalten, sonst auch nicht im Text beim Überfahren mit der Maus. Unter dem kleinen Panel steht „Agent diesen
    Monat: 4 Sitzungen“, der Betrag, beides oder nichts.
  - In der Zeile einer Richtung im Abschnitt **Richtungen** steht bei der Arbeit nur „wird bearbeitet“, wenn der
    Abschnitt **Jetzt** sichtbar ist (aufgeklappt oder eingeklappt); das ganze „Jetzt: …“ steht im Text beim
    Überfahren mit der Maus. Bei ausgeblendetem **Jetzt** sagt die Zeile „Jetzt: …“ ganz.
- **Ab App 3.28.0:** am Computer öffnet sich die Übersicht auch in einem eigenen Fenster ([S4.1.6](#S4.1.6)). Ab App
  3.30.0 hat das kleine Panel neben diesem Fenster nur den Kopf und **In Arbeit**.
- **Ab App 3.28.0:** das kleine Panel merkt sich auf diesem Gerät, ob es eingeklappt ist: eine Wahl für alle
  Forschungen, standardmäßig ausgeklappt. Neuladen der Seite, neues Verfolgen und das Panel einer anderen Forschung
  übernehmen sie; schreiben kann sie nur der Pfeil des Panels. Eine offene Übersicht klappt das Panel hinter sich
  nicht mehr aus. Das Telefon liest und schreibt die Wahl nicht (der Streifen öffnet die Übersicht wie bisher). Ohne
  Speicher des Browsers (privates Fenster) gilt sie, bis die Seite geschlossen wird.
- **Ab App 3.31.0:** auf einem quer gehaltenen Telefon klappt das ausgeklappte Panel einer verfolgten Forschung zum
  Streifen ein, wenn die Anzeige des Ladens der Fotos **Fotos k / n** ([S1.4.1](S1-connecting-app-and-research.md#S1.4.1)) oder eine Meldung erscheint (nicht die Pille
  **Rückgängig** und nicht die Bestätigung des Fokus). Von selbst klappt es nicht wieder aus, auch nicht, wenn die
  Anzeige oder die Meldung verschwindet; ein Tippen auf den Kopf klappt es aus. Das Einklappen wird nicht als Wahl
  des Geräts gemerkt. Am Computer, auf dem Tablet und auf einem hochkant gehaltenen Telefon ändert sich nichts.
- **Ab App 3.31.0 mit Forschung 1.36.0:** **In Arbeit** und **Jetzt** zeigen auch einen Agenten, der direkt in der
  Forschung arbeitet („Claude Code – arbeitet direkt“). Bei Arbeit, die eine Aufgabe hält
  ([R7.9](R7-when-the-agent-works.md#R7.9)), steht „zuletzt 14:31; frei spätestens um 15:01“ (zuletzt nur, wenn es
  sich vom Beginn unterscheidet; bei einem Prozess auf diesem Computer ohne die Zeit der Freigabe). Ein Lauf, der auf
  ein eingeschränktes Archiv wartet ([R9.13](R9-archives.md#R9.13)), hat den Stand „Pausiert · wartet auf das Archiv
  … (höchstens bis 14:40)“. Mit einer älteren Forschung ist alles wie bisher.
- **Ab App 3.31.0 mit Forschung 1.36.0:** bei mehreren Läufen hat **Jetzt** einen Block für jeden Lauf; jeder wird
  einzeln verfolgt und angehalten ([S4.1.8](#S4.1.8)).
- **Ab App 3.32.0 mit Forschung 1.37.0:** wenn der Agent die Bilder eines Buches über seinen Browser speichert
  ([R9.5](R9-archives.md#R9.5)), steht bei der Aufgabe seiner Zeile „Agent speichert Aufnahmen (k von n)“: im
  Live-Panel, in **Jetzt** mit einem Lauf, in der Zeile der Richtung, im Block des Laufs und bei den Richtungen. Ohne
  Fortschrittsbalken; die Zahl wächst mit den Bildern. Eine solche Aufgabe steht nicht in **Wartet auf Bearbeitung**
  und nicht in den Zahlen ([R6.2.1](R6-awaiting-action.md#R6.2.1)). Mit einer älteren Forschung sind die Zeilen wie
  bisher.
- **Ab App 3.34.0:** **Verlauf** in der Übersicht und **Letzte Änderungen** im Panel sind ein Abschnitt **Tagebuch**
  ([S4.1.9](#S4.1.9)) an der Stelle des **Verlaufs**. Das Panel zeigt unter der Überschrift **Tagebuch** weiter die 5
  neuesten Änderungen; der Link **Ganzes Tagebuch in der Übersicht ›** öffnet die Übersicht mit aufgeklapptem
  Tagebuch. Auf dem Telefon heißt der Link in die Übersicht **Tagebuch und Warteschlange**. Mit Forschung 1.39.0 hat
  das Tagebuch in der Übersicht vier Ansichten; wo die Forschung sie nicht anbietet, zeigt es nur den früheren
  **Verlauf** (die Ansicht **Änderungen**). Ohne Brücke fehlt der Abschnitt.

<!-- zdroj: 3.34.0: app:3801a9c2 src/ui/research-ui.ts drawChanges (titul live.diary.title, PANEL_CHANGES, odkaz live.diary.allDiary → showOverviewDiary, canExpandLivePanel) · src/ui/research-overview-ui.ts sections.changes (appendOverviewDiarySection jen !fromTree; bez diaryOffered jen Změny) · app:4a0a3d93 src/ui/phone-research-ui.ts renderPhoneResearch deviceResearch.moreOverview · strings.ts live.diary.title, allDiary, deviceResearch.moreOverview · CHANGELOG.cs.md 3.34.0 „Deník výzkumu“ -->
<!-- zdroj: 1.38.0: research:1.38.0 src/core/changelog.ts, src/core/phrases.ts · cs.json log.setting.on, log.setting.off, log.setting.to, log.setting.default, log.setting.name.* · CHANGELOG.cs.md 1.38.0 „Materiál roztříděný jednou, nastavení výzkumu slovy“ -->
<!-- zdroj: app:v3.21.2 src/ui/research-ui.ts:223 PANEL_CHANGES, (3.28.0: app 8da3f11e MINI_OPEN_KEY strom-research-mini-open, miniPanelFolded, rememberMiniPanelFolded, ne na telefonu; otevřený Přehled panel nerozbalí), :227 AUTO_FOLD, :3326 appendQueueSection(…, 3), renderLivePanel, renderIdleResearchPanel · src/ui/research-overview-ui.ts:5 (≥1280), :51 FOLDED_BY_DEFAULT, :53 GROUP_MS, :59 MAX_STEPS, :74, :309-311 · strings.ts live.overviewTitle, research.panelLabel, research.stop, research.atWork, research.queue · 3.27.0 Teď: app 4e4f6d8c src/research-link.ts WORKING_HELPS_FEATURE (working.helps), sanitizeWorking (helps jen s linií, branch) · src/ui/research-offline-ui.ts workingWhyText (helps → qWhyHelps + qWhyHow / qWhyHowBranch; větev mimo linie → qWhyOutBranch, ve skupině qWhyHowBranch) · src/ui/research-overview-ui.ts (Teď: důvod místo názvu linie) · strings.ts live.qWhyHelps, qWhyHow.*, qWhyHowBranch, qWhyOutBranch · spec 036 K1.8 · malý panel: app 2c018779 src/ui/research-ui.ts, research-directions-ui.ts (pod nadpisem linie jen jak) · 3.27.0 spec 057: app f05fff8e src/ui/research-actions-ui.ts overviewRows (research-item-overview první; stop při sledování, jinak followLive, ne bez agenta), src/ui/tree-actions.ts researchOverview · 8d564b35 src/ui/tree-overview.ts treeOverviewResearchLinkHtml (live.researchLink v záhlaví focus) · 28bbebeb src/ui/live-section-prefs.ts TOP_DEFAULTS (month.price false), research-overview-ui.ts appendOverviewSummary, strings.ts live.spendSessions, spendAmount · 87a6ea88 live.dirWorkedOn · strings.ts live.openOverview · 3.31.0: app 7be40d24 src/ui/landscape-panel-fold.ts (MQ_PHONE_LANDSCAPE, jen rozbalený panel, images nebo toast message, nerozbalí se sám, nepamatuje se) · SPEC.md 1120-app-108-diry · spec 116 · 3.31.0 spec 127: app:f89b5166, 040e42e6 src/research-holds.ts workingHoldText, waitsText, src/ui/research-ui.ts pausedText (statePaused · waitsArchive), workingHoldEl, src/ui/research-overview-ui.ts:921, src/research-link.ts features task.holds, archive.holds · strings.ts live.holdLast, holdFreeBy, waitsArchive · research cs.json who.agent · 3.32.0: app:7a10c93f (working[].saving jen s working.saving: kniha, dvě celá čísla, saved ≤ of) strings.ts live.workingSaving · research:81de7cdb src/core/live.ts working[].saving, feature working.saving -->

<a id="S4.1.1"></a>
### S4.1.1 Agenten im Stammbaum folgen

Der Stammbaum kann von selbst zu der Person wechseln, an der der Agent gerade arbeitet (die erste nicht pausierte
Arbeit im Abschnitt **Jetzt**).

- **Grenzen:** höchstens ein Wechsel in 8 s. Ist der Stammbaum weiter als auf 0,55 verkleinert, wird er auf 0,8
  vergrößert. Ein Verschieben des Stammbaums, die Wahl einer anderen Person oder eine andere Ansicht unterbricht das
  Folgen (**Zurück zum Agenten**); nach 20 s ohne Berührung kehrt es von selbst zurück. Die Auswahl wird für das Gerät
  gespeichert.
- **Bedienung:** App: **Forschungsübersicht → Agenten im Stammbaum folgen** / **Hier nicht mehr folgen**.
- **Gilt seit:** App 3.5.0
- **Ab App 3.24.0:** Folgen geht auch im Fächer und auf der Karte ([S4.1.3](#S4.1.3)); das Verschieben der Karte pausiert es ebenso.
- **Ab App 3.30.0:** ◎ **Hier nicht mehr folgen** stoppt die Sprünge nur in dem Fenster, in dem es geklickt wird; die
  weiteren Fenster folgen weiter, jedes in seiner eigenen Ansicht ([S4.1.7](#S4.1.7)).
- **Ab App 3.30.0:** der Bogen um das Porträt der Person, an der der Agent arbeitet, ist auch neben den Marken der
  Forschung auf der Karte zu sehen ([S4.4.1](#S4.4.1)).

<!-- zdroj: app:src/ui/live-follow-ui.ts:7, :26 ZOOM_FAR, :27 ZOOM_READABLE, :32 gap 8000 / idle 20_000 · strings.ts live.followOn, live.followOff · 3.30.0: spec 097 O1, O3, ZADANI_DEV §6 (◎ v hlavním okně další okna nevypne) · oblouk vedle značek: app:16cba085 src/card-signals.ts showAgent -->

<a id="S4.1.2"></a>
### S4.1.2 Panel anpassen

Jeder Abschnitt der Verfolgung der Forschung hat eine Wahl: **Aufgeklappt**, **Eingeklappt** oder **Ausgeblendet**.
Die Wahl gilt für das Panel und die Übersicht.

- **Grenzen:**
  - Abschnitte: **In Arbeit** (in der Übersicht **Jetzt**), **Wartet auf Bearbeitung**, **Letzte Änderungen** (in der
    Übersicht **Verlauf**), **Als Nächstes** (in der Übersicht **Warteschlange**) und nur in der Übersicht
    **Richtungen** und **Was die Forschung weiß**;
  - ein Abschnitt ohne Wahl (**Standard**) erscheint wie bisher: das Panel klappt zu, was keinen Platz hat
    (**eingeklappt, kein Platz**), die Übersicht hat **Warteschlange** und **Was die Forschung weiß** zugeklappt.
    Einen Abschnitt mit Wahl klappt das Panel nicht von selbst zu;
  - ein Klick auf die Überschrift eines Abschnitts ist eine dauerhafte Wahl (aufklappen / zuklappen);
  - die Wahl wird auf diesem Gerät für alle Stammbäume gespeichert, nichts wird synchronisiert. Ein früheres
    Zuklappen von Abschnitten von Hand wird einmal übernommen;
  - **Standard wiederherstellen** hebt alle Wahlen auf. Das Wiederherstellen des Standards und das Ausblenden eines
    Abschnitts aus seinem Menü lassen sich eine Weile zurücknehmen (**Rückgängig**). Sind alle Abschnitte
    ausgeblendet, sagt das Panel **Alle Bereiche sind ausgeblendet.**
- **Wartet auf Bearbeitung eingeklappt oder ausgeblendet:**
  - ein neuer Eintrag klappt den Abschnitt nicht auf. Die Überschrift zeigt die Zahl und **N neu**; hervorgehoben,
    wenn darunter eine Entscheidung oder Erlaubnis ist (**darunter eine Entscheidung oder Erlaubnis**);
  - ausgeblendet hinterlässt er die Marke **Wartet N** im Kopf des Panels, in der Zusammenfassung des eingeklappten
    Panels, im Streifen auf dem Telefon und in der Übersicht. Ein Klick zeigt den Abschnitt in der Übersicht, bis die
    Übersicht geschlossen wird (**Ausgeblendeter Bereich, sichtbar bis die Übersicht schließt.**).
- **Bedienung:** App: **⋯ → Panel anpassen…** im Kopf des Panels und der Übersicht; rechte Maustaste oder langes
  Drücken auf die Überschrift eines Abschnitts (auch die Menütaste oder Umschalt+F10); **Einstellungen → Forschung
  verfolgen**. Auf dem Telefon als Blatt von unten.
- **Gilt seit:** App 3.22.0
- **Ab App 3.27.0:** **Panel anpassen** hat zwei Karten, gleich im Fenster, im Blatt auf dem Telefon (es schließt
  **Fertig**) und in **Einstellungen → Forschung verfolgen**:
  - **Bereiche und Reihenfolge:** alle sechs Abschnitte in einer Liste und in einer Reihenfolge für Panel und
    Übersicht (das Panel lässt **Richtungen** und **Was die Forschung weiß** aus). Jede Zeile hat die Wahl
    **Aufgeklappt** / **Eingeklappt** / **Ausgeblendet** (eine ausgeblendete Zeile „ausgeblendet“). Eine Zeile wird
    mit den Pfeilen ↑ ↓ verschoben (an den Rändern nicht), mit Alt+↑ / Alt+↓, durch Ziehen an ⠿ (Esc bricht das
    Ziehen ab; auf dem Telefon gibt es den Griff nicht) oder im Menü des Abschnitts **Nach oben** / **Nach unten**.
    Ein Bildschirmleser sagt den neuen Platz („… an Position 2 von 6 verschoben.“). Standardreihenfolge: **In Arbeit**
    (**Jetzt**), **Wartet auf Bearbeitung**, **Richtungen**, **Letzte Änderungen** (**Verlauf**), **Als Nächstes**
    (**Warteschlange**), **Was die Forschung weiß**. Passt das Panel nicht, klappt es Abschnitte vom unteren Ende
    dieser Reihenfolge her zu;
  - **Oben:** **Status** ist immer sichtbar („immer sichtbar“). **Letzte 24 Std.** (Teile **Personen**, **Quellen**)
    und **Diesen Monat** (Teile **Sitzungen**, **Kosten**) haben je einen Schalter und ihre Teile; eine Kachel mit
    beiden Teilen ausgeschaltet verschwindet. **Kosten** ist standardmäßig aus („Kosten erscheinen erst nach dem
    Einschalten.“). Auf dem Telefon ist **Diesen Monat** grau („Auf dem Telefon nicht angezeigt.“). **Folgen in** lässt
    sich ausblenden („Nur beim Live-Folgen.“), das Folgen läuft dann in der zuvor gewählten Ansicht;
  - Fußzeile: **Standard wiederherstellen** stellt die Zustände der Abschnitte, die Reihenfolge und **Oben** zurück
    (Kosten wieder ausgeblendet), ohne Rückfrage, mit der Meldung „Standard wiederhergestellt“ und **Rückgängig** für
    8 s; **Alle Einstellungen zum Folgen ›** öffnet die Einstellungen. Das Ausblenden eines Abschnitts direkt im
    Fenster **Panel anpassen** wird nicht gemeldet, das Ausblenden aus dem Menü des Abschnitts schon („Bereich
    ausgeblendet“, **Rückgängig**);
  - die Wahl gilt auf diesem Gerät für alle Stammbäume, für das Panel und die Forschungsübersicht, mit und ohne
    Verfolgen. Früher gespeicherte Wahlen bleiben.
- **Ab App 3.34.0:** **Letzte Änderungen** und **Verlauf** sind ein Abschnitt **Tagebuch** ([S4.1.9](#S4.1.9)),
  und **Bereiche und Reihenfolge** hat wieder sechs Zeilen. Die Zeile **Tagebuch** steht an der Stelle von **Letzte
  Änderungen** (**Verlauf**); aus der Übersicht geöffnet und in **Einstellungen → Forschung verfolgen** hat sie den
  Hinweis „im Panel: Tagebuch (letzte Änderungen)“. Frühere Wahlen werden einmal übernommen: das Tagebuch ist nur
  ausgeblendet, wenn **Verlauf** und das frühere **Forschungstagebuch** beide ausgeblendet waren; war nur **Verlauf**
  ausgeblendet, hat das Tagebuch keine Wahl (aufgeklappt); sonst gilt die Wahl von **Verlauf**. Die Zeile
  **Forschungstagebuch** verlässt die Reihenfolge. **Standard wiederherstellen** vergisst auch die Standardansicht
  des Tagebuchs ([S4.1.11](#S4.1.11)).

<!-- zdroj: 3.34.0: app:1bbfeb5c src/ui/live-section-prefs.ts PREF_KEYS, DEFAULT_ORDER (diary za changes), completeOrder · src/ui/live-section-edit.ts sectionTitle diary → live.diary.editTitle, sectionAlias onlyInOverview · src/ui/research-overview-ui.ts FOLDED_BY_DEFAULT (queue, knows), offeredKeys · strings.ts live.diary.editTitle, live.onlyInOverview · app:3801a9c2 src/ui/live-section-prefs.ts PREF_KEYS (šest, diary → changes), záznam v3 migratedRecord (changes hidden jen s diary hidden, jinak bez volby; diary z pořadí pryč) · src/ui/live-section-edit.ts sectionTitle changes → live.diary.title, panelNote · app:4c12716c resetLiveSections zapomene diaryDefaultRecord · strings.ts live.diary.title, panelNote · CHANGELOG.cs.md 3.34.0 -->
<!-- zdroj: app:src/ui/live-section-prefs.ts SECTION_PREFS_KEY, PREF_KEYS, OVERVIEW_KEYS, OLD_PANEL_KEY · src/ui/live-section-edit.ts · src/ui/live-section-edit-ui.ts · src/ui/research-ui.ts:282 waitingHeadInfo, :312 waitingChip, :3180 toggle, :3215 resetLiveSections, :3225 hideLiveSection · src/ui/research-overview-ui.ts:376 shownOnce · strings.ts live.editPanel(Menu), sectionExpanded/Collapsed/Hidden/Default, resetDefaults, autoFoldedNote, allHidden, waitingShort, importantHint, shownOnce, settings groupResearchFollow · commity c4b1dcc, a56232a · spec 044 K1–K5 · 3.27.0: app 28bbebeb src/ui/live-section-prefs.ts DEFAULT_ORDER, TOP_KEYS, TOP_DEFAULTS (záznam v2: pořadí, nahoře; v1 se čte beze změny) · 0b090a80 src/ui/live-section-edit-ui.ts (Sekce a pořadí / Nahoře, ⠿ ne v listu, Alt+↑↓, Escape tažení, Hotovo) · src/ui/research-ui.ts resetLiveSections (RESTORED_TOAST_MS 8000, live.undo), hideLiveSection (hiddenToast, undo.undo) · strings.ts live.groupSections, groupTop, alwaysShown, topDay, partPersons, partSources, topMonth, partSessions, partPrice, priceHelp, monthPhoneNote, topFollowIn, followInHelp, moveUp, moveDown, movedSr, allFollowSettings, settingsNote, restoredToast, hiddenToast, done · spec 057 K1.1–K1.7, K2.1 -->

<a id="S4.1.3"></a>
### S4.1.3 Folgen im Fächer und auf der Karte

Das Folgen des Agenten ([S4.1.1](#S4.1.1)) läuft in der Familie, im Fächer und auf der Karte. Der Umschalter
**Folgen in** wechselt die Ansicht, und das Folgen bleibt eingeschaltet. Der Fächer bewegt sich dabei nicht, er
markiert nur, wo gearbeitet wird; die Karte zeigt den Ort der Arbeit mit einem Ring.

- **Fächer:**
  - die Mitte des Fächers ist die **Fokussierte Person** vor dem Einschalten des Folgens (Standard), die
    **Standardperson** oder eine **Gewählte Person** (für einen Stammbaum). Nie ist es die Person, an der der Agent
    arbeitet. **Als Mitte fixieren** hält eine Person als Mitte, **Mitte lösen** gibt sie frei; eine neue Mitte blendet
    in 150 ms über;
  - die bearbeitete Person hat einen Umriss in der Farbe der Sitzung und blinkt zweimal, wenn die Arbeit wechselt und
    wenn das Folgen in den Fächer kommt. Ein schmaler Sektor bekommt eine Marke außerhalb des Fächers;
  - eine Person außerhalb des Fächers bekommt das Schild **Außerhalb des Fächers in Bearbeitung:** bei der nächsten
    Person des Fächers, in dieser Reihenfolge: Ehemann oder Ehefrau, Geschwister, ein Vorfahr jenseits des Fächerrands,
    bei einem Nachkommen die Mitte, sonst der erste Vorfahr bis zu 12 Generationen zurück.
- **Karte:**
  - der Ort der Arbeit hat einen Ring in der Farbe der Sitzung: ein voller Ring ist der **Ort des Eintrags** (der Ort
    der Quelle, an der der Agent arbeitet, wenn die Forschung ihn sendet), ein gestrichelter der **Ort der Person** (der
    erste Ort mit Position aus Geburt, Wohnort, Heirat, Tod). Nie ist es der Sitz eines Archivs;
  - der Ring pulsiert einmal, wenn das Folgen auf die Karte kommt. Die Karte verschiebt sich nur, wenn der Ort der
    ersten Sitzung außerhalb der Ansicht liegt und die Karte nicht pausiert ist. Verschieben von Hand pausiert sie
    (**Kartenschwenk pausiert**) bis **Zurück zum Agenten**;
  - ein Ort ohne Position zeigt oben die Zeile „… – ohne Position auf der Karte“ mit **In Orte öffnen** (bis App
    3.37.0 **Position suchen**) und am Computer mit der Forschung **In der Forschung suchen**
    ([A6.5.2](A6-views.md#A6.5.2)); eine Person ohne Ort „… – ohne Ort“;
  - die Legende **Bedeutung der Markierungen** erklärt die Ringe, die Spur und die hohle Markierung.
- **Sitzungsspur:** in der Familie, im Fächer und auf der Karte verblassen die bearbeiteten Personen und Orte mit dem
  Alter: höchstens die letzten 8 Änderungen, keine älter als 60 Minuten. Auf der Karte sind es leere Ringe, die Orte
  einer Sitzung verbindet eine gepunktete Linie (nicht auf dem Telefon). Die Spur lässt sich ausschalten.
- **Grenzen:**
  - laufen mehrere Sitzungen, hat jede eine Nummer (sichtbar ab zwei) und eine Farbe: die erste die Hauptfarbe, die
    weiteren eine Akzentfarbe;
  - Arbeit an einer Heirat wird beim Paar verfolgt: fokussiert ist der Ehemann, sonst die Ehefrau;
  - die Einstellungen gelten auf diesem Gerät für alle Stammbäume, die gewählte Person nur für ihren Stammbaum. Auf dem
    Telefon ist die Darstellung vereinfacht.
- **Bedienung:** App: beim Folgen **Folgen in** (Familie, Fächer, Karte); **Einstellungen → Forschung verfolgen** →
  **Dem Agenten folgen in** (gilt beim Einschalten des Folgens und bei **Zurück zum Agenten**), **Fächermitte beim
  Folgen** (**Person wählen**, **Ändern**), **Sitzungsspur in Familie, Fächer und Karte**; im Fächer **Als Mitte
  fixieren** / **Mitte lösen**.
- **Gilt seit:** App 3.24.0
- **Ab App 3.25.0:** die Legende der Karte sagt „Hohle Markierung: Ort ohne Person unter den gezeigten Orten“ und ein
  Ort der Arbeit ohne Person auf der Karte „noch ohne Person auf der Karte“ (früher „außerhalb des Kartenbereichs“).
- **Ab App 3.30.0:** **Dem Agenten folgen in** gilt nur für das Hauptfenster; weitere Fenster folgen in der Ansicht,
  die sie zeigen ([S4.1.7](#S4.1.7)). Am Computer mit Maus (Fenster breiter als 640 px) sagt es die Hilfe in den
  Einstellungen: „Gilt für das Hauptfenster beim Start des Folgens und bei Zurück zum Agenten. Weitere Fenster folgen
  in ihrer eigenen Ansicht.“

<!-- zdroj: app:src/ui/live-follow-ui.ts (hlavička, followIn) · src/live-follow-prefs.ts · src/live-follow-targets.ts TRAIL_MAX=8, TRAIL_MAX_AGE_MS=60 min, fanCenter, sessionNumbers, sessionTone · src/live-follow-map.ts · src/fan-follow-anchor.ts MAX_UP=12 · src/ui/fan-follow-ui.ts · src/ui/map-follow-ui.ts PAN_MARGIN=64, PAN_MS=400, telefon bez čáry · strings.ts settings.groupResearchFollow, researchFollowNote, followView(Help), followFanCenter*, followTrail(Help); live.followIn, mapPaused, legendTitle, legendTrail, legendRecord, legendPerson, legendOut; fan.pin, unpin, centerLabel, workOutside; map workRecord, workPerson, outScope, noCoords, noPlace, locate · CHANGELOG.cs.md 3.24.0, 3.25.0 · spec 043 · 3.30.0: app:e7e79873 src/ui/live-section-edit-ui.ts (isMouseWide → settings.followViewHelpWindows) · src/breakpoints.ts MQ_MOUSE_WIDE · spec 097 O5, ZADANI_DEV §8 -->

<a id="S4.1.4"></a>
### S4.1.4 Änderungen aus der Forschung ohne Flackern

Eine Änderung aus der Forschung erscheint im Stammbaum sofort, ohne den ganzen Bildschirm neu zu zeichnen. Karten,
die bleiben, behalten ihren Platz; was hinzukam, wegfiel oder sich änderte, zeigt sich kurz mit Bewegung.

- **Grenzen:**
  - bleibende Karten verschieben sich fließend (320 ms). Eine neue Person wächst aus ihrer Linie, und ein Licht läuft
    die Linie entlang; eine entfernte zieht sich in ihre Linie zurück; eine zusammengeführte Person fließt in die, die
    bleibt (nach gleichem Nachnamen, Geburt ±1 Jahr, gemeinsamem Elternteil oder Partner); eine geänderte Karte hat
    einen Umriss in der Farbe der Sitzung;
  - mit Bewegung zeigen sich höchstens 12 neue Karten; bei mehr als 60 geänderten Personen entfällt die Bewegung, und
    die Änderungen erscheinen sofort. Auf Telefon und Tablet sind die Zeiten kürzer (×0,875);
  - eine neue Person außerhalb der Ansicht bekommt eine Marke am Rand („Außerhalb der Ansicht hinzugefügt: …“, 4 s).
    Zoom und fokussierte Person ändern sich nicht. Ein Bildschirmleser kündigt die Änderungen an;
  - ausgeschaltete **Bewegung beim Laden von Änderungen** und reduzierte Bewegung im System zeigen die Änderungen
    sofort, nur hervorgehoben („Im System ist reduzierte Bewegung aktiv, Änderungen erscheinen daher ohne
    Bewegung.“).
- **Bedienung:** App: **Einstellungen → Forschung verfolgen → Bewegung beim Laden von Änderungen** (standardmäßig an).
- **Ab App 3.32.0:** eine Platzhalterperson „?“, die beim Laden eine neue ID bekam, ist weder neu noch entfernt:
  weder die Marke am Rand noch ein Bildschirmleser kündigt sie an; angekündigt werden nur echte Personen. Das gilt
  auch nach dem Senden an die Forschung und nach dem Rückgängigmachen einer Zusammenführung.
- **Gilt seit:** App 3.24.0

<!-- zdroj: app:src/live-transition.ts LIVE (move 320 ms, maxAnimatedNew=12, maxChangedForScene=60, ×0.875 touch), src/live-diff.ts (merge guess: surname, birth ±1, parent/partner) · strings.ts settings.liveMotion, liveMotionHelp, liveMotionReduced, edgeAdded · CHANGELOG.cs.md 3.24.0 · spec 055 · 3.32.0: app:6c90cc34 (134 V-N6: realPeople, zástupná „?“ s novým ID se nehlásí) -->

<a id="S4.1.5"></a>
### S4.1.5 Forschungsübersicht ohne Folgen

Die **Forschungsübersicht** lässt sich bei jedem Stammbaum aus der Forschung auch ohne Verfolgen öffnen. Der Stammbaum
wechselt dabei nicht zur Forschungsversion, wird nicht gesperrt und lässt sich weiter bearbeiten. Was die Übersicht
zeigt, hängt davon ab, ob die Brücke der Forschung antwortet.

- **Die Brücke antwortet** (die Forschung läuft auf diesem Computer): die Übersicht zeigt dasselbe wie beim Verfolgen
  (Kacheln und alle Abschnitte) aus der regelmäßigen Abfrage der Brücke; unter **Status** „aktualisiert …“. **Wartet
  auf Bearbeitung** und die Verwaltung der Linien funktionieren über die Brücke. Unter dem Kopf steht „Der Stammbaum
  wechselt zur Forschungsversion und ist nicht bearbeitbar.“ mit der Schaltfläche **Live verfolgen**. Beginnt der
  Agent inzwischen zu arbeiten, steht darüber „Agent hat begonnen“, und die Schaltfläche ist stärker hervorgehoben;
  von selbst wechselt nichts. Im Strom-Archiv gibt es diesen Streifen nicht.
- **Die Brücke antwortet nicht:**
  - **Status** „Forschung läuft nicht“ mit **Einschalten** (wo sich die Forschung aus der App nicht einschalten
    lässt, steht dort, wie sie zu starten ist);
  - **Wartet auf Bearbeitung** so, wie die Forschung es zuletzt auf diesem Gerät gesagt hat, mit „Stand …“; älter als
    7 Tage erscheint es nicht;
  - **Richtungen** aus der Datei des Stammbaums: Name und Zahl der Personen, nichts über die Arbeit an ihnen; **Was
    die Forschung weiß** und in der Fußzeile **Fehlende Belege: N Personen ›**;
  - **Jetzt**, **Verlauf** und **Warteschlange** gibt es nicht; eine Zeile nennt sie, z. B. „Jetzt, Verlauf und
    Warteschlange: nach dem Einschalten der Forschung.“ (ausgeblendete Abschnitte lässt sie aus; sind alle drei
    ausgeblendet, gibt es die Zeile nicht). Sobald die Brücke antwortet, zeichnet sich die Übersicht von selbst neu.
- **Das Telefon** fragt die Brücke nicht: **Status** „Nur aus dem Stammbaum“ und „Die Arbeit des Agenten ist am
  Computer mit der Forschung sichtbar.“ Quer gehalten bleibt der Status oben, und die Abschnitte scrollen darunter.
- **Anderswo in der App:** ohne Verfolgen zeigt auch die Ansicht Tabelle die Arbeit des Agenten und die
  Warteschlange, wenn die Brücke antwortet ([A6.7.14](A6-views.md#A6.7.14)).
- **Bedienung:** App: **Forschung → Forschungsübersicht**; **Stammbaum-Überblick → Worauf achten → Forschung ›**
  (bei einem Stammbaum ohne Personen im Kopf des Dialogs); auf Telefon und Tablet in den Aktionen des Stammbaums,
  Gruppe **Forschung**; in der Übersicht **Live verfolgen**.
- **Gilt seit:** App 3.27.0
- **Ab App 3.28.0:** wenn die Brücke antwortet, ändert **⋯** bei einer Aufgabe in der **Warteschlange** ihre Stelle
  wie beim Verfolgen: **Als Nächstes erledigen** mit **Rückgängig** ([S4.2.2](#S4.2.2)) und, wo die Forschung sie
  anbietet, **Ans Ende** und **Standard wiederherstellen** ([S4.2](#S4.2)). Ebenso in den Ergebnissen der Suche
  ([S4.2.1](#S4.2.1)) und im eigenen Fenster der Übersicht ([S4.1.6](#S4.1.6)), wo es das Hauptfenster ausführt. Es
  schreibt die Brücke der Forschung; das Verfolgen beginnt nicht, der Stammbaum wechselt nicht und lässt sich weiter
  bearbeiten. Die Warteschlange wird gleich danach aus der Forschung gelesen, ohne auf die regelmäßige Abfrage zu
  warten. Ohne Brücke (die Übersicht aus dem Stammbaum, ein Telefon) ändert sich nichts.
  Ebenso fragt die Übersicht ohne Verfolgen die Brücke nach jedem Schreiben über die Brücke sofort nach dem Stand: in
  **Wartet auf Bearbeitung** eine Antwort, **Datei hinzufügen**, **Gesendet** und **Zurück zu „Zu erledigen“**, eine
  Antwort auf die Fragen zu Orten und zu einem wachsenden Zweig; in **Richtungen** das Anlegen, Bearbeiten,
  Verschieben, Pausieren, Beenden und Wiederaufnehmen einer Richtung; das Entscheiden eines Widerspruchs, das
  Zurücknehmen eines Werts und das Prüfen oder Bestätigen einer Angabe über die Brücke. Das Fenster der Übersicht
  ([S4.1.6](#S4.1.6)) bekommt den neuen Stand vom Hauptfenster, das das Schreiben ausführt.
- **Ab App 3.28.0:** die Forschungsübersicht ohne Folgen lässt sich mit ⤡ und × schließen; ein Forschungspanel, das neben ihr zu
  sehen war, erscheint nach dem Schließen der Übersicht wieder. **Verfolgung beenden** in der offenen Übersicht beendet
  nur die Verfolgung, und die Übersicht bleibt ohne Folgen offen; ein Ende, das die App selbst macht (zum Beispiel
  ein Wechsel ins Archiv), schließt sie. Der Wechsel in eine andere Ansicht schließt die Übersicht ohne Folgen wie
  ⤡; die Übersicht einer verfolgten Forschung bleibt.

<!-- zdroj: app:f05fff8e, 48573de6 src/ui/research-overview-ui.ts renderResearchOverview (source live | bridge | tree; fromTree vynechá working, changes, queue), appendOverviewStateOff (notRunning, turnOn / researchLiveStartHow; telefon phoneTreeOnly, phoneWhy), overviewFollowStrip (activeResearchAgentless → bez pruhu; agentStarted, followNote), appendOverviewWaitingAsOf (asOf), appendOverviewSkeletonLines, appendOverviewFoot (missingLink) · src/research-overview-source.ts BRIDGE_ONLY_SECTIONS, afterTurnOnKeys, skeletonLines (_STROM_DIRECTION, místa osob) · src/research-device.ts WAITING_MAX_AGE_MS = 7 dní · src/ui/research-ui.ts OverviewViewing (refreshedAt, agentStarted, waitingAt) · src/ui/tree-actions.ts researchOverview · 8d564b35 src/ui/tree-overview.ts treeOverviewResearchLinkHtml (sekce focus, bez osob v záhlaví) · strings.ts live.followNote, agentStarted, notRunning, turnOn, afterTurnOn, refreshedAgo, asOf, phoneTreeOnly, phoneWhy, researchLink, missingLink, treeOverview focus · CHANGELOG.cs.md 3.27.0 · spec 057 K1.8–K1.12 · 3.28.0: app:bb6c0d07 src/ui/research-ui.ts researchSession (sledovaný, jinak prohlížený přes most), openLiveTaskMenu, researchStatusAfterWrite / statusAfterWriteWay (bez sledování hned askResearchBridge, jen počítač), src/ui/research-offline-ui.ts taskMenuOrders (queue.next; queue.own last, default), changeTaskOrder, writeTaskOrder · CHANGELOG.cs.md 3.28.0 (c04a7199) · spec 052 K5.1, K5.6; spec 057 §7 · prace/1113-app-jako-dalsi-bez-sledovani · app:3c751bea src/ui/research-ui.ts researchStatusAfterWrite (Čeká: sent, unsent, odpověď, soubor; linie; větev), researchViewedStatusAfterWrite, viewedWriteSession (jen prohlížený přes most, ne sledovaný, ne ze stromu) · research-waiting-write-ui.ts, research-directions-ui.ts, direction-form-ui.ts, research-offline-ui.ts, research-sync-ui.ts, verify-ui.ts, waiting-places-ui.ts · e2e/overview-write-unfollowed.spec.ts (do 3 s, okno bez dotazu na most) · strings.ts live.waitingWrite.sent, unsent, file · spec 083 · prace/1113-app-hledani-v-prehledu bod 2 · od 3.28.0 zavření a Ukončit sledování: app commit 3f2e19f8 (panel výzkumu skrytý pod Přehledem bez sledování, Ukončit sledování nechá Přehled otevřený, jiný pohled ho zavře) -->

<a id="S4.1.6"></a>
### S4.1.6 Forschungsübersicht in einem eigenen Fenster

Am Computer lässt sich die **Forschungsübersicht** in einem eigenen Fenster öffnen, etwa auf einem zweiten Monitor.
Das Fenster zeigt nur: den Stand der Forschung schickt ihm das Hauptfenster, und was im Fenster getan wird, führt
das Hauptfenster aus. Mit der Brücke der Forschung spricht das Fenster nicht.

- **Wo es geht:** bei einem Stammbaum aus der Forschung, mit oder ohne Verfolgen ([S4.1.5](#S4.1.5)), unter denselben
  Bedingungen wie eine Ansicht im Fenster ([A6.8](A6-views.md#A6.8)): Computer, Fenster breiter als 640 px.
- **Aufteilung:** die Zusammenfassung über die ganze Breite, darunter die Abschnitte in Spalten nach der Breite des
  Fensters:
  - unter 1100 px eine Spalte wie die Übersicht im Hauptfenster, ab 1100 px zwei, ab 1600 px drei. Zu weniger Spalten
    kehrt das Fenster erst 24 px unter der Grenze zurück, damit das Ziehen am Rand nicht flackert;
  - eine Spalte ist höchstens 660 px breit, die Spalten stehen in der Mitte, und jede scrollt für sich;
  - die Abschnitte folgen der Reihenfolge der Übersicht (**Panel anpassen**, [S4.1.2](#S4.1.2)) und werden der Reihe
    nach so auf die Spalten verteilt, dass die höchste Spalte möglichst niedrig ist. Drei Spalten, von denen eine
    weniger als ein Fünftel der Höhe hätte, sind zwei;
  - die Verteilung ändert sich, wenn sich die Zahl der Spalten ändert, wenn ein Abschnitt eingeklappt, aufgeklappt,
    ausgeblendet oder verschoben wird, und nach **Weitere laden** in der **Warteschlange**; neue Daten aus der
    Forschung und das Tippen ändern sie nicht;
  - ein langer Abschnitt (mit Suchfeld oder mit mehr als 8 Zeilen) hat in seiner Spalte einen haftenden Kopf:
    Überschrift, Suchfeld, Chips und die Zahl der Gefundenen bleiben oben, die Zeilen scrollen darunter;
  - ändert sich die Breite über eine Grenze, bleiben die angefangene Suche, der Cursor und der Abschnitt, der zu
    sehen war;
  - die Einstellungen der Abschnitte ([S4.1.2](#S4.1.2)) gelten auch im Fenster.
- **Kopf des Fensters:** „{Stammbaum} · Forschungsübersicht“, darunter der Name der Forschung, rechts je nach Zustand
  **Live verfolgen** oder das Beenden des Verfolgens, und ⋯. Ohne ⤡, × und **Folgen in**.
- **Aktionen:** eine Person im Stammbaum zeigen, eine Antwort in **Wartet auf Bearbeitung**, die Verwaltung der
  Richtungen, die Stelle einer Aufgabe in der Warteschlange, die Suche in der **Warteschlange** ([S4.2.1](#S4.2.1)),
  **Live verfolgen** und sein Beenden, **Einschalten** und im Abschnitt **Prüfung** **Anhalten** und **Angaben im Baum
  prüfen…** ([S7.5](S7-reliability-and-verification.md#S7.5)) führt das Hauptfenster aus. Die Suche und die Seiten
  der Warteschlange liest das Hauptfenster von seiner Brücke und schickt das Ergebnis dem Fenster. Nach einer Aktion,
  deren Ergebnis im Hauptfenster zu sehen ist (etwa das Zeigen im Stammbaum oder der Dialog **Angaben im Baum
  prüfen**, der sich im Hauptfenster öffnet), bittet das Fenster, das Hauptfenster nach vorne zu holen; nach
  **Anhalten** nicht. Die Suche in **Wartet auf Bearbeitung** und **Was die Forschung weiß**
  ([S4.4.2](#S4.4.2), [S3.7.1](S3-what-the-research-knows.md#S3.7.1)) filtert das Fenster selbst.
- **Hervorhebung:** Was der Stammbaum im Hauptfenster gerade hervorhebt, zeigt das Fenster, indem es die Schaltfläche
  dieser Gruppe hervorhebt: **Im Stammbaum zeigen** bei einer Richtung in **Jetzt** und in **Richtungen**, die Zahl
  der gefundenen Personen einer Richtung und **Geänderte im Stammbaum zeigen** in **Verlauf** (ab App 3.34.0 im
  **Tagebuch**). Nach dem Ende der Hervorhebung oder dem Schließen des Hauptfensters ist nichts hervorgehoben. Hebt
  ein Filter in **Verlauf** (**Tagebuch**) die geänderten Personen erneut hervor, wird das Hauptfenster nicht nach vorne geholt; ein Filter ohne Personen beendet
  die Hervorhebung im Hauptfenster.
- **Zustände des Fensters:**

| Zustand | Was das Fenster zeigt |
|---|---|
| live verfolgt | dasselbe wie die Übersicht beim Verfolgen |
| nicht verfolgt, die Brücke antwortet | dasselbe wie die Übersicht ohne Verfolgen ([S4.1.5](#S4.1.5)) mit dem Streifen **Live verfolgen** |
| die Forschung läuft nicht | „Forschung läuft nicht · gezeigt wird, was im Stammbaum ist“ mit **Einschalten**; **Wartet auf Bearbeitung** aus dem Gedächtnis mit „Stand …“ |
| das Hauptfenster hat zu einem Stammbaum ohne Forschung gewechselt | „Dieser Stammbaum hat keine Forschung“, „Das Hauptfenster hat zu {Stammbaum} gewechselt, ohne Forschung.“ und **Fenster schließen**; zurück bei einem Stammbaum mit Forschung kommt das Fenster von selbst wieder |
| das Hauptfenster ist geschlossen | Streifen „Das Hauptfenster ist geschlossen · Stand {Zeit}, nur lesen“, der letzte Stand, Aktionen ausgegraut; **Strom öffnen** ([A6.8.2](A6-views.md#A6.8.2)) |
| der Stammbaum gelöscht oder gesperrt | wie bei einer Ansicht im Fenster ([A6.8.2](A6-views.md#A6.8.2)) |

- **Grenzen:** solange das Fenster der Übersicht offen ist, zeichnet das Hauptfenster keine eigene Übersicht; eine
  offene schließt sich, wenn das Fenster aufgeht. Das kleine Forschungspanel bleibt. **⤢ Übersicht öffnen**,
  **Forschung → Forschungsübersicht** und der Eintrag im Menü ⧉ holen dann nur das Fenster der Übersicht nach vorne
  („Die Forschungsübersicht ist in einem eigenen Fenster · Klick holt sie nach vorne“). Nach dem Schließen des
  Fensters ist alles wie vorher.
- **Ab App 3.30.0:** solange das Fenster der Übersicht offen ist, zeigt das kleine Panel im Hauptfenster am Computer
  (Fenster breiter als 1024 px) nur den Kopf und **In Arbeit**. **Wartet auf Bearbeitung**, **Letzte Änderungen**
  und **Als Nächstes** sind im Fenster der Übersicht.
  - **In Arbeit** ist immer aufgeklappt, auch wenn es in **Panel anpassen** ([S4.1.2](#S4.1.2)) eingeklappt oder
    ausgeblendet ist; die Wahl bleibt erhalten und gilt nach dem Schließen des Fensters wieder. Arbeitet der Agent
    nicht, steht dort „Gerade wird nicht gearbeitet“;
  - die Marke **Wartet N** im Kopf, die Marken wartender Einträge und neuer Änderungen in der Zusammenfassung des
    eingeklappten Panels und „Alle Bereiche sind ausgeblendet.“ gibt es dann nicht. Die Streifen unter dem Kopf
    (etwa **Folgen in**) und die Zahl der Sitzungen unter dem Panel bleiben;
  - das Panel klappt sich nicht von selbst zu; passt **In Arbeit** nicht hinein, scrollt es;
  - nach dem Schließen des Fensters der Übersicht ist das Panel ganz, und die Abschnitte sind ein- und aufgeklappt
    wie vorher. Wird das Fenster auf 1024 px und weniger verschmälert, ist das Panel ganz, nach dem Verbreitern
    wieder nur **In Arbeit**;
  - **⤢** im Panel holt das Fenster der Übersicht nach vorne;
  - Telefon, Tablet, beendetes Verfolgen und ein Panel ohne Verfolgen bleiben unverändert.
- **Bedienung:** App: ⧉ im Kopf der Übersicht (zwischen ⋯ und ⤡); ⧉ **In neuem Fenster öffnen** neben dem
  Ansichtsumschalter → **Forschungsübersicht**.
- **Ab App 3.34.0:** das **Tagebuch** ([S4.1.9](#S4.1.9)) ist auch im Fenster der Übersicht. Das Fenster übernimmt
  vom Hauptfenster die Ansicht, den Zeitraum mit den gelesenen Tagen, die Filter (Richtung, Arten, Archiv oder Ort,
  Person), die aufgeklappten Sitzungen und Listen, so zeigt es dasselbe, ohne es neu zu lesen. Weitere Tage, ältere
  Änderungen und die Suche in der ganzen Forschung liest das Hauptfenster über seine Brücke und schickt sie dem
  Fenster. Ein Klick auf eine Person zeigt sie im Stammbaum im Hauptfenster. Ein Fenster schmaler als 440 px zeigt
  das Tagebuch schmal wie ein Telefon ([S4.1.9](#S4.1.9)).
- **Ab App 3.35.0:** im Fenster der Übersicht lässt sich auch jeder Abschnitt in einem eigenen Fenster öffnen
  ([S4.1.12](#S4.1.12)). Im Kopf des Fensters der Übersicht ist ⧉ mit **Dieses Fenster merken**
  ([A6.8.5](A6-views.md#A6.8.5)); ein gemerktes Fenster der Übersicht kehrt nach dem Start an seinen Platz zurück. Die
  im Hauptfenster oder im Fenster geöffnete Übersicht öffnet auch die gemerkten Abschnitte.
- **Gilt seit:** App 3.28.0; 3.30.0: das kleine Panel neben dem Fenster nur mit **In Arbeit**

<!-- zdroj: app:4b1373a7 src/windows/overview-window.ts (research-state bez adresy a tokenu mostu, OVERVIEW_ACTION_IDS, OVERVIEW_ACTIONS_TO_MAIN, 6g) · src/windows/overview-main.ts · src/ui/research-overview-ui.ts OVERVIEW_WINDOW_COLS_MIN 1100, WINDOW_LEFT (working, waiting, directions), overviewMode 'window', overviewWindowButton (jen canOpenWindows, ne sheet), canOpenResearchOverview · index.html html.window-overview (bez ⤡, ×, ⧉, Follow in) · src/windows/window-controls.ts renderMenu (overview: focusOverviewWindow / openInNewWindow) · strings.ts win.overviewHead, overviewOffNote, noResearch, noResearchNote, overviewInWindow, mainClosed · CHANGELOG.cs.md 3.28.0 · spec 079 P3 (K3), ZADANI_DEV §6 · prace/1113-app-okna-prehled (8a7575f0..4387a662) · app:3c2fde77 src/ui/overview-window-view.ts readQueuePage přes akci queue-list do hlavního okna (okno most nevolá) · app:3f9a5ca4 overview-window-view.ts treeVerifyNow (extras.verify), verifyStop → verify-stop, showVerifyBulkDialog → verify-bulk; evidenceHighlightNow (extras.highlight), endEvidenceHighlight → highlight-end, startPersonHighlight quiet · src/ui/research-ui.ts lightsGroup, markOverviewLit (is-lit, aria-current; nic při zavřeném hlavním okně) · research-overview-ui.ts lightsGroup direction (show-in-tree v Teď), changed (showChanged) · research-directions-ui.ts lightsGroup direction (dirShow), direction-found (dirFoundPersons) · strings.ts verify.section, bulkRow, stop, live.showInTree, dirShow, showChanged · spec 079 K3 · prace/1113-app-dorovnani-052-okna (2876d570..27f0bafb) · app:7f307c74 src/overview-columns.ts OVERVIEW_WINDOW_COLS_2 1100, OVERVIEW_WINDOW_COLS_3 1600, OVERVIEW_COLS_HYSTERESIS 24, OVERVIEW_SMALL_COLUMN 0.2, OVERVIEW_COLUMN_MAX 660, partitionContiguous, planOverviewColumns · src/ui/overview-columns-ui.ts (souhrn a pruhy nad sloupci, každý sloupec se posouvá sám, nové rozdělení jen při změně sloupců, sbalení, skrytí, přesunu, Načíst další; lepkavá hlava: pole nebo > 8 řádků; fokus, výběr v poli a oddíl na očích při změně šířky) · e2e/windows-overview-columns.spec.ts · CHANGELOG.cs.md 3.28.0 (e540e4b5) · spec 083 U3 · prace/1113-app-hledani-v-prehledu · 3.30.0: app:965e83f8 src/ui/live-panel-working-only.ts livePanelWorkingOnly (okno Přehledu, isDesktop > 1024 px, ne ukončené), livePanelDrawnSections (jen working), livePanelNothingAtWork · src/ui/research-ui.ts (třída working-only, bez štítků waiting a nových změn, bez samoskládání; overviewWindowOpenChanged, placeLivePanel při přechodu 1024 px; openResearchOverview → focusOverviewWindow) · strings.ts live.nothingAtWork · e2e/windows-overview-panel.spec.ts · CHANGELOG.cs.md 3.30.0 „Panel výzkumu vedle okna Přehledu“ · spec 079 U9 (rozhodnutí 27, 16. 11.) · dirigent:test/vysledek-1116-app-079-panel.md · 3.34.0: app:db4f595a src/ui/research-ui.ts overviewWindowOpenChanged → diaryHandover, diaryViewHandover (extras.diary), src/ui/overview-window-view.ts applyDiaryHandover, applyDiaryViewHandover, setDiaryRemote diary-read · e2e/research-diary.spec.ts „⧉ takes the day…“ · app:28b9dd11 (období a filtry do okna), 258353f8 (hledání v celém výzkumu přes hlavní okno), d1bec16e (log-read), 4a0a3d93 (pod 440 px úzký) · src/ui/research-diary-ui.ts diaryViewHandover (view, toggled, allShown, expanded, lineFilter, kinds, place, person) -->

<a id="S4.1.7"></a>
### S4.1.7 Dem Agenten in weiteren Fenstern folgen

Beim Verfolgen der Forschung ([S1.4](S1-connecting-app-and-research.md#S1.4)) folgt auch jedes weitere Fenster des
Stammbaums ([A6.8](A6-views.md#A6.8)) dem Agenten, jedes in seiner eigenen Ansicht. Ein Fenster lässt sich abkoppeln,
um darin inzwischen etwas anderes anzusehen; die übrigen Fenster folgen weiter. Alle Fenster sind dabei nur lesbar.

- **Wann:** wenn das Hauptfenster die Forschung live verfolgt. Jedes weitere Fenster schließt sich an, auch eines, das
  vor dem Einschalten des Folgens (ohne Neuladen) oder erst währenddessen geöffnet wurde. Ein weiteres Fenster
  verbindet sich nicht mit der Brücke der Forschung: den Zustand des Agenten schickt ihm das Hauptfenster, ohne die
  Adresse der Brücke.
- **Ansicht:** ein Fenster folgt in der Ansicht, die es gerade zeigt. **Dem Agenten folgen in** ([S4.1.3](#S4.1.3))
  gilt nur für das Hauptfenster, und **Zurück zum Agenten** wechselt die Ansicht eines weiteren Fensters nicht.
  - **Familie**, **Fächer**, **Karte:** Sprung zum Agenten, Marken, Spur und Legende wie im Hauptfenster
    ([S4.1.1](#S4.1.1), [S4.1.3](#S4.1.3));
  - **Tabelle:** die Zeile des Agenten ([A6.7.18](A6-views.md#A6.7.18));
  - **Nachkommen**, **Zeitleiste:** ohne Sprünge, der Streifen sagt es. Verschieben darin pausiert das Folgen nicht.
    Nach dem Wechsel zu Familie, Fächer oder Karte springt das Fenster sofort zum Agenten.
- **Der Streifen unter dem Kopf des Fensters** sagt, wie das Fenster folgt (mit Symbol und Text). Als letzte
  Schaltfläche steht immer **Zum Hauptfenster**.

| Zustand des Fensters | Streifen | Schaltflächen |
|---|---|---|
| folgt | „Agent wird verfolgt · nur lesen“; in Nachkommen und Zeitleiste „Agent wird verfolgt · in dieser Ansicht ohne Sprünge · nur lesen“ | **Dieses Fenster abkoppeln** |
| folgt, der Agent arbeitet an niemandem aus diesem Stammbaum | „Der Agent arbeitet gerade nicht · nur lesen“ | **Dieses Fenster abkoppeln** |
| pausiert | „Folgen pausiert · nur lesen“ | **Zurück zum Agenten**, **Dieses Fenster abkoppeln** |
| abgekoppelt | „Dieses Fenster folgt dem Agenten nicht · nur lesen“ | **Dem Agenten folgen** |
| Verbindung zur Brücke unterbrochen | „Die Verbindung zur Forschung ist unterbrochen · neuer Versuch läuft“ (bernsteinfarben) | **Dieses Fenster abkoppeln**, im abgekoppelten Fenster **Dem Agenten folgen** |

- **Pause:** manuelles Verschieben, Zoomen oder die Wahl einer Person im Fenster (in der Tabelle Scrollen oder ein
  Klick in die Zeilen) pausiert das Folgen nur in diesem Fenster. **Zurück zum Agenten** setzt es fort, oder es kommt
  von selbst nach 20 s ohne Berührung zurück. Die Pause sagt der Streifen; ein schwebendes Pausenetikett und
  „Kartenschwenk pausiert“ hat ein weiteres Fenster nicht. Eine Pause im Hauptfenster beeinflusst die weiteren
  Fenster nicht, und eine Pause in einem weiteren Fenster beeinflusst weder das Hauptfenster noch andere Fenster. Neu
  laden des Fensters (F5) hebt die Pause auf.
- **Abkoppeln:** **Dieses Fenster abkoppeln** stoppt die Sprünge zum Agenten in diesem Fenster; das Fenster lässt sich
  frei durchsehen und bleibt nur lesbar. Die Marken des Agenten (die Karte der Person, an der gearbeitet wird, die
  Zeile des Agenten in der Tabelle, Marken und Spur im Fächer und auf der Karte) bleiben darin. **Dem Agenten folgen**
  koppelt das Fenster wieder an, und es springt sofort zum Agenten. Das Abkoppeln übersteht das Neuladen des Fensters
  (F5) und wird mit dem Ende des Folgens vergessen.
- **Wahl aus einem anderen Fenster:** ein folgendes Fenster, das nicht pausiert ist, markiert eine in einem anderen
  Fenster gewählte Person nur, auch mit **Gewählte Person** → **Dieses Fenster**: **wechseln** ([A6.8.1](A6-views.md#A6.8.1));
  die Mitte bleibt beim Agenten. Die Tabelle wählt die Zeile dieser Person aus, scrollt aber nicht zu ihr. Der Sprung
  zum Agenten wird den anderen Fenstern nicht als Wahl einer Person geschickt. Ein pausiertes und ein abgekoppeltes
  Fenster richten sich nach der Wahl **Dieses Fenster** wie außerhalb des Folgens. Eine mit **fokussieren** an das
  Hauptfenster geschickte Wahl markiert ein Hauptfenster, das dem Agenten folgt, nur ([A6.8.4](A6-views.md#A6.8.4)).
- **Ende:**
  - ◎ **Hier nicht mehr folgen** im Hauptfenster stoppt die Sprünge nur im Hauptfenster; die weiteren Fenster folgen
    weiter;
  - **Verfolgung beenden** (Forschungspanel, Menü **Forschung**, Menü der Person) und das Ende der Sitzung beenden das
    Folgen in allen Fenstern: der Streifen verschwindet, der Stammbaum lässt sich wieder bearbeiten, das Abkoppeln wird
    vergessen, und jedes weitere Fenster meldet es („Das Verfolgen der Forschung ist beendet · der Baum lässt sich
    bearbeiten“).
- **Hauptfenster während des Folgens geschlossen:** eines der weiteren Fenster wird von selbst zum Hauptfenster, und
  das Folgen geht darin weiter.
  - Das Schließen wird an 3 s ohne Nachricht vom Hauptfenster erkannt ([A6.8.2](A6-views.md#A6.8.2)). Neu laden des
    Hauptfensters (F5) löst nichts davon aus;
  - Reihenfolge: zuerst die Fenster, die dem Agenten folgen (folgende und pausierte), dann die abgekoppelten; in jeder
    Gruppe ab dem ältesten Fenster. Das Fenster der Forschungsübersicht ([S4.1.6](#S4.1.6)) wird nicht zum
    Hauptfenster. Jedes Fenster in der Reihenfolge wartet 400 ms länger als das vorige, und nur eines wird zum
    Hauptfenster;
  - dieses Fenster zeigt „Das Hauptfenster wurde geschlossen · das Folgen geht in diesem Fenster weiter…“, lädt sich
    als Hauptfenster neu mit derselben Ansicht und mit ◎ eingeschaltet, wenn es im geschlossenen Hauptfenster
    eingeschaltet war. Die übrigen Fenster melden „Ein anderes Fenster hat das Folgen übernommen“ und bleiben, wie sie
    waren (ein abgekoppeltes bleibt abgekoppelt);
  - hat dieser Browser keine gespeicherte Adresse der Brücke der Forschung, wird kein Fenster zum Hauptfenster, und
    die Fenster zeigen „Das Folgen lässt sich nicht fortsetzen · das Hauptfenster wurde geschlossen“ mit **Zum
    Hauptfenster machen** und **Strom öffnen** ([A6.8.2](A6-views.md#A6.8.2));
  - ohne Folgen gilt [A6.8.2](A6-views.md#A6.8.2) unverändert.
- **Grenzen:** weitere Fenster gibt es nur am Computer ([A6.8](A6-views.md#A6.8)); Telefon und Tablet sind
  unverändert. Das Hauptfenster zeigt nicht, wie viele Fenster folgen.
- **Bedienung:** App: im Streifen eines weiteren Fensters **Dieses Fenster abkoppeln**, **Dem Agenten folgen**,
  **Zurück zum Agenten**, **Zum Hauptfenster**; im Hauptfenster ◎ **Hier nicht mehr folgen** und **Verfolgung
  beenden**.
- **Gilt seit:** App 3.30.0

<!-- zdroj: app:9cec9c30 (od 3714c539) src/windows/agent-follow-state.ts AgentFollow attached/paused/detached, agentFollowKey (sessionStorage jen detached), setLive (konec sezení zapomene odpojení), detach, attach, setPaused · src/windows/agent-state.ts, agent-mirror.ts, src/ui/agent-window-ui.ts (stav agenta z hlavního okna bez adresy a tokenu mostu, K1.3) · src/windows/sat-states.ts SatStrip, liveStrip (lost › paused › detached › idle › attachedNoJump › attached), STRIP_ICON, AMBER, writeStrip (tlačítka, goToMain poslední) · src/main.ts noJump (descendants, timeline) · src/ui/live-follow-ui.ts (další okno: pohled okna, Zpět pohled nepřepne, bez štítku pauzy ani mapPaused, pauza jen v okně, návrat po 20 s) · src/windows/window-selection.ts (připojené okno výběr jen vyznačí; skok agenta se nerozesílá) · src/windows/takeover.ts TAKEOVER_STEP_MS 400, takeoverOrder (sledující, pak odpojená; okno bez vlastního sledování ne), hasBridge (storedResearchBridge) · src/windows/become-main.ts, window-start.ts (◎ jako v zavřeném hlavním okně) · strings.ts win.agentAttached, agentAttachedNoJump, agentIdle, agentPaused, agentDetached, detach, attach, bridgeLost, followEnded, takingOver, takenOver, takeoverFailed, goToMain; live.followOff, followBack; research.stop · CHANGELOG.cs.md 3.30.0 „Sledování agenta ve všech oknech“ · spec 097 K1.1–K1.4, K2.1–K2.6, Rozhodnutí 16. 11. O1–O5, dotazy 3–5, 8 · app:docs/ZADANI_DEV_sledovani-ve-vsech-oknech.md §1–§4, §6, §7; ZADANI_UIX dotazy 10, 12 · prace/1116-app-097-sledovani-okna -->

<a id="S4.1.8"></a>
### S4.1.8 Jetzt mit mehreren Läufen

Bei einer Forschung, die Läufe von Linien kann ([R7.10](R7-when-the-agent-works.md#R7.10)), zeigt der Bereich
**Jetzt** in der **Forschungsübersicht** einen Block für jeden Lauf: den Lauf der ganzen Warteschlange und den Lauf
jeder Richtung einzeln. Jeder Lauf lässt sich einzeln verfolgen und anhalten.

- **Block eines Laufs:**
  - Überschrift: das Zeichen der Richtung, ihr Name und ihre Nummer (G…), beim Lauf der ganzen Warteschlange **Ganze
    Warteschlange**; rechts der Zustand: **arbeitet**, **startet…**, **wartet auf das Abo-Limit bis 14:00**,
    **wartet auf das Archiv bis 14:40**, **wartet auf den Archiv-Browser** („Ein anderer Lauf nutzt den
    Archiv-Browser; dieser wartet, bis er frei ist.“), **wartet auf einen Download**, **wartet bis …**, **wird
    beendet – der Agent schreibt die Funde auf**, **beendet um 11:52**;
  - unter der Überschrift der Agent, seit wann und wie lange, und der letzte Schritt (Person – Aufgabe) wie bisher
    ([S4.1](#S4.1));
  - ein Lauf der ganzen Warteschlange, neben dem Richtungen eigene Läufe haben: „Überspringt: Vorfahren von Jan Horák,
    Nachkommen von Marie Vlková“. Schließt er gerade eine Aufgabe einer Richtung ab, die inzwischen einen eigenen
    Lauf bekommen hat: „Schließt T0103 der Richtung … ab und überspringt sie dann.“;
  - ein beendeter Lauf bleibt 60 s in **Jetzt** mit dem Zustand **beendet um …**. Darunter, nur bei einem Ende durch
    das Limit, **Das Abo-Limit ist aufgebraucht.** und bei einem Fehler **Der Agent wurde mit einem Fehler beendet;
    Einzelheiten stehen im Forschungsterminal.**; beim Lauf einer Richtung zusätzlich **Die Richtung übernimmt
    wieder die ganze Warteschlange.** Dann verschwindet der Block. Ein neues Öffnen der App zeigt beendete Blöcke
    nicht.
- **Reihenfolge der Blöcke:** zuerst der Lauf der ganzen Warteschlange, dann die Läufe der Richtungen in der
  Reihenfolge der Richtungen ([R2.1.4](R2-lines-and-queue.md#R2.1.4)). Die Überschrift des Bereichs ist „Jetzt · 3
  Agenten“; die Zusammenfassung **Status** bei zwei und mehr Läufen „3 Agenten arbeiten“ und gegebenenfalls „1 wartet
  auf das Limit bis 14:00“. Ab App 3.32.0 zählt auch ein Lauf, der auf ein Archiv, den Archiv-Browser oder einen
  Download wartet: dann nur „1 wartet“ (ohne Uhrzeit).
- **Aktionen des Blocks:**
  - **Im Stammbaum zeigen**: die Personen der Richtung, beim Lauf der ganzen Warteschlange die Person, an der der
    Agent arbeitet;
  - **Diesem Lauf folgen** / **● Wird verfolgt**: nur bei zwei und mehr Läufen und eingeschaltetem Verfolgen;
  - **Stoppen** („Schließt die laufende Aufgabe ab und beginnt keine weitere“): direkt über die Brücke, ohne
    Terminal, bei einem arbeitenden oder wartenden Lauf; während des Schreibens **Wird gestoppt…**, bei einer
    Ablehnung **Der Agent wurde nicht gestoppt.** Die Bedeutung ist die von `strom run stop`
    ([R7.10.2](R7-when-the-agent-works.md#R7.10.2));
  - **Abschließen und beenden**: öffnet das Terminal der Forschung und bittet diesen Lauf abzuschließen und zu enden
    ([R7.3](R7-when-the-agent-works.md#R7.3)); bei einem arbeitenden Lauf und bei einem Lauf, der auf den
    Archiv-Browser oder einen Download wartet. Ein Lauf, der auf das Limit oder ein Archiv wartet, hat es nicht;
  - ein Lauf, der beendet wird, hat nur **Im Stammbaum zeigen**. Das Anhalten eines Laufs ändert die übrigen nicht;
    alle auf einmal anzuhalten ist nicht möglich.
- **Verfolgen:** verfolgt wird ein Lauf. Standard ist der erste nicht pausierte Lauf in der Reihenfolge von
  **Jetzt**; ein neuer Lauf schaltet das Verfolgen nicht um. Endet der verfolgte Lauf, wird wieder der Standardlauf
  verfolgt.
  - im Stammbaum ist bei zwei und mehr Läufen die Marke **Verfolgt: Vorfahren von Jan Horák ▾** mit dem Menü **Lauf
    verfolgen** (Nummer und Name des Blocks, darunter Agent und Person; ein wartender Lauf grau mit seinem Zustand; am
    Ende **Hier nicht mehr folgen**);
  - die Personen aller Läufe sind wie bisher markiert ([S4.1.1](#S4.1.1)); der verfolgte Lauf hat die erste Farbe des
    Verfolgens, die übrigen die zweite. Statt der Nummer der Sitzung tragen sie das Zeichen des Laufs: das Zeichen der
    Richtung und die Nummer des Blocks in **Jetzt** („↑ 2“), der Lauf der ganzen Warteschlange nur die Nummer;
  - weitere Fenster des Stammbaums ([S4.1.7](#S4.1.7)) verfolgen denselben Lauf wie das Hauptfenster.
- **Telefon:** Blöcke und Zustände sind gleich, ohne **Stoppen**, **Abschließen und beenden** und die Wahl des
  verfolgten Laufs; die Marke sagt nur, welcher Lauf verfolgt wird, und markiert sind nur die Personen des verfolgten
  Laufs.
- **Ab App 3.35.0** (mit Forschung 1.40.0) hat ein Lauf statt **Abschließen und beenden** die Schaltfläche **Sofort
  beenden** („Der Agent schreibt auf, was er zur Aufgabe gefunden hat, und der Lauf endet“), direkt über die Brücke,
  ohne Terminal, auch auf dem Gerät ([S5.12](S5-phone.md#S5.12)):
  - bei einem arbeitenden Lauf, einem Lauf, der auf den Archiv-Browser oder einen Download wartet, und einem Lauf,
    der schon nach Abschluss der Aufgabe stoppen soll; auch beim einzigen Lauf der ganzen Warteschlange ohne Blöcke;
  - zuerst fragt sie: „Lauf sofort beenden?“ – „Die begonnene Aufgabe bleibt in der Warteschlange.“ – **Sofort
    beenden** oder **Weiterlaufen lassen**;
  - ein endender Lauf sagt, wo er endet: „Stoppt nach Abschluss der Aufgabe T0388 (…)“ nach **Stoppen**, „Endet
    sofort; die Aufgabe T0388 (…) bleibt in der Warteschlange“ nach **Sofort beenden**. Ein Lauf, der nach der
    Aufgabe stoppen soll, lässt sich noch sofort beenden;
  - die Bedeutung ist die von `strom run stop <run-…> --finish` ([R7.10.2](R7-when-the-agent-works.md#R7.10.2)); mit
    einer älteren Forschung bleibt **Abschließen und beenden** über das Terminal.
- **Grenzen:** bei einer älteren Forschung oder bei einem einzigen Lauf der ganzen Warteschlange ist **Jetzt** wie
  bisher.
- **Bedienung:** App: **Forschungsübersicht → Jetzt**; Marke **Verfolgt:** im Stammbaum. Terminal:
  `strom run stop <run-…> [--finish]`.
- **Gilt seit:** App 3.31.0 (Forschung 1.36.0); **Sofort beenden** App 3.35.0 (Forschung 1.40.0)
- **Ab App 3.38.0 (Forschung 1.43.0):**
  - die Zeit „seit“ in der Zeile des Agenten ist der Beginn der Sitzung, die gerade arbeitet; der Beginn des Laufs
    steht daneben mit der Anzahl seiner Sitzungen („Lauf seit 09:51 · 62 Sitzungen“), im Panel, in **Jetzt**, bei der
    Richtung und auf dem Telefon. Eine ältere Forschung nennt nur den Beginn des Laufs;
  - der Block des Laufs nennt Agent, Modell und Gründlichkeit („Codex · gpt-6 · höher“; auf dem Telefon ohne
    Gründlichkeit, ganz in der Beschriftung der Zeile). Ein Lauf, der mit einer einmaligen Wahl gestartet wurde
    ([S4.2.3](#S4.2.3)), hat das Etikett **einmalig** („Anders als der Standard gestartet (…).“). Eine ältere
    Forschung nennt nur den Agenten;
  - ein Lauf, der endete, weil der Agent das Modell nicht angenommen hat
    ([R7.1.1](R7-when-the-agent-works.md#R7.1.1)), sagt „Der Lauf endete: Codex kennt das Modell gpt-6 nicht oder
    lässt es gerade nicht zu.“ mit **Mit dem Standard starten** (Marke KI und Terminal). Das öffnet den Start
    desselben Umfangs (ganze Warteschlange oder Richtung) mit dem Standard-Agenten und -Modell, startet nie sofort;
    auf dem gekoppelten Telefon gibt es das nicht.

<!-- zdroj: app:9eac48c2 src/research-runs-text.ts (working[].sessionSince, runs[].sessions), strings.ts live.runSince · app:ff308d09 src/research-runs-text.ts runWithText (agent · model · důkladnost; telefon bez důkladnosti, title), runOnceTag + runOnceTitle, src/ui/research-overview-ui.ts runEndedModel + runWithDefault (why model, stejný rozsah, nikdy hned) · strings.ts live.runOnceTag, runOnceTitle, runEndedModel, runWithDefault · research:198013dc, 006d84be src/core/live.ts runs[].modelName, effort, chosen, runsEnded[].why model -->

<!-- zdroj: app:a85c48b3 src/ui/research-overview-ui.ts overviewEndNowButton (finishable, finishing+stop), finishRunNow, runEndsOnText · src/research-runs-write.ts · src/research-link.ts run-finish, RUN_FINISH_FEATURE · src/ui/phone-research-ui.ts · strings.ts live.runEndNow, runEndNowHint, runEndNowAsk, runEndNowText, runEndNowKeep, runStopsAfter, runEndsNow · research:fd3172b6 src/core/live.ts POST runs/stop {finish: true} (run.finish) · src/core/liveruns.ts stop, taskText · dirigent:spec/157 K3.3 -->
<!-- zdroj: 3.32.0: app:f09e9722 src/research-runs-text.ts runsWaitingText (stateAgentsWaitingAny, když některý běh nečeká na limit) · app:4de0835a src/research-runs.ts (run.lines, RUN_ENDED_MS 60 s, orderRuns obecný první a linie v pořadí, runCount, noteEndedRuns jen v paměti) · src/ui/research-overview-ui.ts vykreslení bloku (runStateWorking/Starting/Limit/Archive/Waiting/WaitingUntil/Browser/Download/Finishing/Ended, runBrowserNote, runSkips, runFinishesThen, runEndedText jen limit|error, runAfterStop), overviewRunActions (Ukázat ve stromu; Sledovat tento běh jen ≥ 2 běhy a sledování, ne telefon; Zastavit s run.stop u working|waiting, ne telefon; Dokončit a skončit finish?run= u working a čekání na prohlížeč nebo stahování) · src/ui/live-follow-ui.ts pilulka followRunPill, followRunMenu, followOff · strings.ts live.nowAgents, stateAgents, stateAgentsWaiting, runWhole, run*, followRun* · app:docs/ZADANI_DEV_beh-po-liniich.md §3, §4, §7, Kolo 2 C2 · dirigent:spec/126 K2.1, K2.2, K2.5, prace/1121-app-126-linie, 1122-app-126-kolo2 · research: /status runs[], runsEnded[] (POST runs/stop) -->

<a id="S4.1.9"></a>
### S4.1.9 Forschungstagebuch

In der **Forschungsübersicht** steht an der Stelle des früheren **Verlaufs** der Abschnitt **Tagebuch**: was die
Forschung getan und gefunden hat, Tag für Tag oder über einen längeren Zeitraum ([S4.1.10](#S4.1.10)). Die Daten
schickt die Brücke der Forschung, wie für `strom diary` ([R1.11](R1-research-in-brief.md#R1.11)); der Abschnitt
liest nur, ohne KI und ohne Terminal.

- **Wann er seine Ansichten hat:** die Forschung bietet das Tagebuch an (Forschung 1.39.0) und antwortet über die
  Brücke, mit Verfolgen und ohne ([S4.1.5](#S4.1.5)). Bei einer älteren Forschung, bei einer Forschung ohne Agenten
  oder die auf ihren Agenten wartet ([R7.8](R7-when-the-agent-works.md#R7.8),
  [R7.8.1](R7-when-the-agent-works.md#R7.8.1)), im Strom-Archiv, nach dem Ende des Verfolgens oder einem Verlust der
  Verbindung und im Beispiel ([S9](S9-trying-the-sample.md)) zeigt das Tagebuch nur **Änderungen**, ohne Umschalter.
  Ohne Brücke (die Übersicht nur aus dem Stammbaum) fehlt der Abschnitt; die Zeile „…: nach dem Einschalten der
  Forschung.“ nennt ihn.
- **Ansichten:** ein Umschalter über dem Zeitraum; Pfeile, Pos1 und Ende schalten um. Das Umschalten liest nichts
  und behält den Zeitraum, die Filter und die aufgeklappten Sitzungen.
  - **Was geschah** (Standard): **Gefunden** mit der Zahl neuer Personen und Angaben; darunter **Neue Personen**
    (Jahre, „noch nicht im Stammbaum“) und **Ergänzt bei bekannten Personen** (bei einer Familie beide Partner). Bei
    einer Angabe Art, Datum, Ort, Sicherheit und wo sie gefunden wurde (Buch · Archiv · Bild, sonst der Titel des
    Eintrags); wurden alle Angaben einer Person am selben Ort gefunden, steht das einmal bei der Person. Dann
    **Quellen** und **Erzählungen** mit ihrer Zeit (über einen Zeitraum Tag und Zeit), **Vergeblich gesucht**
    (dieselbe Frage im selben Buch einmal mit „2×“, eine unentschiedene „ohne klares Ergebnis“), **Es wird
    gewartet** (die Aufgabe, worauf sie wartet, Buch, Bilder, Empfänger) und **Weiter** (der nächste Schritt jeder
    Richtung). Ohne Fund „Nichts Neues gefunden.“, und wenn nichts vergeblich gesucht wurde und nichts wartet,
    **Sitzungen ›**;
  - **Nach Personen:** **Personen** · N, eine Zeile je Person mit ihren Angaben, Quellen, Erzählungen, vergeblichen
    Suchen und wartenden Aufgaben; zuerst die meisten Angaben, dann die meisten Einträge, dann der Name. Eine Familie
    ist eine Zeile „A & B“ beim ersten Partner. **Ohne Person** · N hat, was niemanden betrifft;
  - **Sitzungen:** die Zeile ist die Aufgabe (ohne Aufgabe der erste Satz der Zusammenfassung, sonst „Sitzung ohne
    Aufgabe“), wie sie ausging und die Zeit („09:00–09:40“, eine laufende „ab 13:05 · läuft“). Ein Klick klappt die
    Zusammenfassung auf, **Gesucht in** (die Frage, das Ergebnis, Buch · Archiv · Bilder; 5 Suchen, dann „und N
    weitere Suchen“), **Neue Personen**, **Neue Angaben**, **Nächster Schritt:** und **Aufgabe in der Forschung
    öffnen** (Zeichen Terminal, [S4.5.1](#S4.5.1)). Von selbst klappt eine laufende Sitzung auf und an einem Tag mit
    höchstens 3 Sitzungen die erste beendete mit Fund. Bei zwei und mehr Richtungen stehen die Sitzungen unter den
    Überschriften der Richtungen; gezeigt werden 10 Sitzungen, dann **N weitere Sitzungen zeigen**;
  - **Änderungen:** der frühere **Verlauf** ([S4.1](#S4.1)): für heute die letzten 24 h, für einen älteren Tag oder
    einen Zeitraum die Änderungen dieser Tage, über einen Zeitraum nach Tagen („… · N Änderungen“); was älter ist,
    zeigt die Forschung (**Ältere Änderungen sind in der Forschung**).
- **Zahlen:** in **Was geschah** und **Nach Personen** am Ende, in **Sitzungen** oben: Sitzungen, erledigte und
  zurückgestellte Aufgaben, neue Personen und Angaben; die Nullen ausgelassen. Die Kosten nur mit eingeschaltetem
  Teil **Diesen Monat** › **Kosten** in **Panel anpassen** ([S4.1.2](#S4.1.2)) und nicht auf dem Telefon; „≥“, wenn
  eine Sitzung keinen Preis angegeben hat („Manche Sitzungen haben keinen Preis angegeben“).
- **Lange Listen:** bis 12 Zeilen ganz, sonst 10 und „N weitere ▸“ / „weniger ▴“; die Angaben einer Person bis 6
  ganz, sonst 5. **Nach Personen** zeigt 10 Personen und 5 Einträge je Person. Die Überschriften zählen die gezeigten
  Zeilen; ein leerer Teil wird nicht gezeigt.
- **Personen:** eine Person des Stammbaums ist ein Link, ein Klick zeigt sie im Stammbaum. **Geänderte im Stammbaum
  zeigen** hebt die Personen hervor, die die Ansicht mit ihren Filtern zeigt.
- **Telefon und schmales Fenster:** auf dem Telefon und in einem Fenster der Übersicht schmaler als 440 px
  ([S4.1.6](#S4.1.6)) steht unter der Zeile des Zeitraums eine seitwärts scrollende Zeile mit den Ansichten,
  Richtungen und Arten; **Filter aufheben** und **Geänderte im Stammbaum zeigen** darunter; Menüs als Blatt von
  unten. Das Telefon zeigt weder die Kosten noch **Aufgabe in der Forschung öffnen**.
- **Wenn es nicht lädt:** „Das Tagebuch wurde nicht geladen.“ oder „Die Forschung ist beschäftigt, das Tagebuch
  wurde nicht geladen.“ mit **Erneut versuchen**. Beim Laden bleibt der bisherige Inhalt abgedunkelt, nach einem
  Moment mit „Tagebuch wird geladen…“. Eine Richtung, die aus der Forschung verschwand: „Die Richtung ist nicht mehr
  in der Forschung.“
- **Grenzen:** keine Ansicht hat die Sätze des Tages aus `strom diary`. Die Daten der Angaben schreibt die App wie
  anderswo in ihrer Sprache. Ansicht, Zeitraum, Filter und aufgeklappte Einträge gelten, solange die Übersicht offen
  ist; ein neues Öffnen beginnt mit der Standardansicht ([S4.1.11](#S4.1.11)).
- **Bedienung:** App: **Forschungsübersicht → Tagebuch**; im kleinen Panel **Ganzes Tagebuch in der Übersicht ›**;
  der Abschnitt lässt sich in **Panel anpassen** auf- und zuklappen, ausblenden und verschieben
  ([S4.1.2](#S4.1.2)). Terminal: `strom diary`.
- **Gilt seit:** App 3.34.0, Forschung 1.39.0
- **Ab App 3.35.0 (Häuser, Forschung 1.40.0, [R1.11](R1-research-in-brief.md#R1.11)):**
  - **Was geschah** hat den Teil **Häuser**: die im Zeitraum gefundenen Einträge des Hauses beisammen beim Haus
    (zuerst das Haus mit den meisten Einträgen), bei jedem die Art (**Hausnummer**, **Lage**, **Besitzer**,
    **Bewohner**, **Ereignis**, **Gebäude**, **Karte**, **nur im Lesesaal**, **Bild**, **Flurname**), bei einem
    Ereignis das Datum vor dem Text und wo es gefunden wurde; haben alle Einträge eines Hauses denselben Fundort,
    steht er einmal beim Haus;
  - **Nach Personen** hat die Gruppe **Häuser**: die Einträge des Hauses, die vergeblichen Suchen und wartenden
    Aufgaben der Sitzungen zu einem Haus und die Erzählungen über ein Haus; nichts davon steht unter **Ohne Person**;
  - **Sitzungen** zeigt die Häuser der Sitzung und alle ihre Einträge des Hauses, auch **nicht bekannt**,
    **durchsucht** und **von Hand**; **Was geschah** und **Nach Personen** nur die gefundenen. Ein Haus ist ein Link
    auf seine Seite (**Haus öffnen: …**); ein Haus, das der Stammbaum in der Liste der Häuser nicht hat: „… ist nicht
    in der Häuserliste des Stammbaums.“ Das Ortsgerüst hat keinen Link;
  - die Adresse eines Eintrags im Web (nur http und https) öffnet sich in einem neuen Fenster;
  - ohne Forschung 1.40.0 zeigt das Tagebuch keine Häuser, sonst unverändert.
- **Ab App 3.35.0:** ein offenes Tagebuch zeigt die Arbeit von heute, sobald die Forschung über die Brücke eine
  Änderung meldet, auch ohne Verfolgen.

<!-- zdroj: app:1bbfeb5c, db4f595a src/research-diary.ts (DIARY_FEATURE diary, diaryOffered: features, ne ended, ne lostSince, ne agentless, ne inShowcase; diaryDayLabel; noteDiaryLive DIARY_REFRESH_MS 800) · src/ui/research-diary-ui.ts (DIARY_SESSIONS_SHOWN 10, DIARY_SEARCHES_SHOWN 5, LOADING_SHOWN_MS 150, sessionWhat, sessionState, sessionSpan, diaryCountsText, openByDefault, cena topPrefs month.price a ne sheet, Otevřít úkol researchLinkMark('task') ne sheet, diaryWho notInTree) · app:3801a9c2 jeden oddíl Deník (sections.changes → appendOverviewDiarySection jen !fromTree; bez diaryOffered jen Změny; přepínač pohledů segment, šipky/Home/End; Sezení bez vět dne; Změny = Průběh) · src/research-overview-source.ts afterTurnOnKeys (BRIDGE_ONLY_SECTIONS changes) · app:48420a42, a58d8078 src/research-diary-found.ts diaryFound, appendDiaryFound (Nalezeno, Nové osoby, Doplněno u známých osob, Prameny, Vyprávění, Marně se hledalo 2×, Čeká se, Dál, nothingNew + toSessions; seznamy 12/10, údaje 6/5) · app:95755781 appendDiaryByPerson (Osoby, Bez osoby, pořadí, 10 osob, 5 položek; Sezení po dnech) · app:239481ab where z mostu, partneři, awaits, sources/stories ze sezení · app:78a47820 datum údaje v jazyce aplikace · app:9e11b5d3 · app:4a0a3d93, 42f0ef11, affc8741 úzké rozvržení (NARROW_WINDOW 440, telefon list), e2e/research-diary-phone.spec.ts · strings.ts live.diary.*, live.olderInResearch, live.showChanged, live.afterTurnOn · research:6d54d6b5, 04be7cd0 src/core/live.ts GET diary, AGENT_FEATURES diary · e2e/research-diary*.spec.ts · CHANGELOG.cs.md 3.34.0 „Deník výzkumu“ · dirigent:spec/142 příběhy 5 a 6 · 3.35.0: app:d02fbce4, 89b28bff src/research-diary-found.ts, src/research-diary.ts, src/ui/research-diary-ui.ts (diary.houses, kind.houses, housesHead, houseKind, houseOpen, houseMissing; Co se stalo a Podle osob jen nalezené, Sezení vše; adresa ↗ v novém okně jen http/https; kostra obce bez odkazu) · 548a4b2e (dnešek znovu po změně přes most i bez sledování) · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T11 -->

<a id="S4.1.10"></a>
### S4.1.10 Tagebuch: Zeitraum und Filter

Über der Ansicht des Tagebuchs ([S4.1.9](#S4.1.9)) steht die Zeile des Zeitraums: ‹ Zeitraum ›, die Schaltfläche
der Art des Zeitraums („Tag ▾“) und **Heute**, wenn der Zeitraum nicht mit heute endet. Die Filter darunter
beschränken jede der vier Ansichten.

- **Zeitraum** (das Menü „Zeitraum“):
  - **Tag** (Standard): „Heute“, „Gestern“, sonst der Wochentag und das Datum (mit Jahr, wenn es nicht das laufende
    ist); heute ist das Heute der Forschung, wie die Brücke es sagt. ‹ (**Vorheriger Tag mit Arbeit**) und ›
    (**Nächster Tag mit Arbeit**) überspringen Tage ohne Arbeit, bei gewählter Richtung die Tage mit Arbeit dieser
    Richtung;
  - **Woche** sind 7 Tage und **Monat** 30 Tage, keine Kalenderwoche und kein Kalendermonat; **Von–bis…** öffnet
    einen Dialog mit **Von** und **Bis** („Höchstens 92 Tage auf einmal.“; „Von muss vor Bis liegen.“),
    **Anzeigen** und **Abbrechen**. ‹ › (**Vorheriger Zeitraum**, **Nächster Zeitraum**) verschieben um 7 Tage,
    30 Tage oder die Länge von Von–bis, nie über heute hinaus;
  - **Seit dem letzten Verfolgen** nur bei einem Stammbaum, der auf diesem Gerät verfolgt wurde: ab dem Moment, in
    dem das Verfolgen endete oder die Übersicht beim Verfolgen geschlossen wurde, ohne die Sitzungen davor und ohne
    ‹ ›. Der Moment wird auf diesem Gerät gehalten (höchstens 200 Stammbäume), nichts wird synchronisiert;
  - über 92 Tage wird nichts gelesen: „Das Tagebuch zeigt höchstens 92 Tage auf einmal; … hat N Tage.“ mit
    **letzte 92 Tage anzeigen**;
  - ein Tag ohne Arbeit: „An diesem Tag wurde nicht geforscht.“ mit **Letzter Tag mit Arbeit: … ›**; ein Zeitraum
    ohne Arbeit: „In … wurde nicht geforscht.“ und der letzte Tag mit Arbeit davor; eine Forschung ohne Tag mit
    Arbeit: „Das Tagebuch hat noch keinen Tag.“;
  - der eingeklappte Abschnitt hat in der Überschrift den Zeitraum, die Zahl der Sitzungen und der neuen Personen,
    oder „keine Arbeit“.
- **Laden:** ein Zeitraum wird auf einmal gelesen, mit einer Forschung, die einen Zeitraum gibt, in einer Anfrage,
  sonst in Stücken von 31 Tagen. Gelesene Tage werden, solange die Übersicht offen ist, nicht neu gelesen; beim
  Verfolgen wird das gezeigte Heute 0,8 s nach jeder Änderung in der Forschung neu gelesen. Die Änderungen eines
  älteren Tages oder Zeitraums, die die letzten 500 Änderungen nicht erreichen, liest die App seitenweise aus der
  Forschung, höchstens 6 Seiten; erneut erst nach einer neuen Änderung in der Forschung. Eine Forschung, die sie nicht
  gibt, hat über **Änderungen** „Änderungen seit … – die Forschung gibt die letzten 500.“
- **Filter:**
  - Richtung: die Chips **Alle** und die der Richtungen mit ihren Zahlen (**Tagebuch nach Richtung**), nur wenn es
    mindestens zwei gibt;
  - Art: **Personen**, **Häuser** (ab App 3.35.0, Forschung 1.40.0), **Quellen**, **Erzählungen**, **Vergeblich**,
    **Es wird gewartet** mit ihren Zahlen; mehrere zugleich sind möglich, eine Art ohne Einträge ist gestrichelt;
  - **Archiv oder Ort ▾**: ein Menü **Archive**, **Bücher** und **Orte** (in jedem höchstens 30), über 12 Einträge
    **In der Liste suchen** (nur in den Namen);
  - Person: das Menü des Namens (Rechtsklick, langes Drücken, Shift+F10, Menütaste) hat **Im Stammbaum zeigen** und
    **Nur diese Person**; die gewählte Person ist eine Pille mit ×. Eine Familie findet sie auch über einen Partner;
  - die Zahlen an den Chips gelten bei den übrigen Filtern; **Filter aufheben** hebt alle auf; nichts: „Nichts für die
    Filter: …“.
- **Bedienung:** App: **Forschungsübersicht → Tagebuch**, die Zeile des Zeitraums und die Filter; dasselbe im
  Fenster der Übersicht ([S4.1.6](#S4.1.6)).
- **Gilt seit:** App 3.34.0 (Forschung 1.39.0)
- **Ab App 3.38.0:** in der Ansicht **Änderungen** zählt die Art **Häuser** auch die Änderungen, die ein Haus nennen,
  etwa eine Erzählung über ein Haus; sie bleibt auch unter **Erzählungen**. Ein Klick auf **Häuser** zeigt sie.

<!-- zdroj: app:53d6d993 src/research-diary.ts (periodDays, periodReads po 31 dnech, DIARY_RANGE_MAX 92, shiftPeriod, periodLast, diaryPeriodLabel), src/live-last-followed.ts (strom-live-last-followed, nejvýš 200 stromů) · app:eb2b238d, 28b9dd11, 3ac66c2c src/ui/research-diary-ui.ts (řádek období, live.diary.period, periodItem, prevPeriod/nextPeriod, backToday, periodTooLong, periodLast, periodEmpty, changesSince; appendDiaryControls: čipy linií lineFilter jen ≥ 2, druhy DIARY_KINDS více najednou, prázdný --empty, Archiv nebo místo placeArchives/Books/Places po 30, placeSearch nad 12, personOnly/personShow, pilulka ×, clearFilters, filtersNone; diaryFilterCounts) · src/ui/research-diary-range.ts (rangeNote, rangeError, rangeShow, rangeCancel) · app:239481ab (diary.range jedním dotazem, odmítnuté po dnech, brief nikdy) · app:d1bec16e src/research-period-log.ts (/log?since=&until=, cut, LOG_PERIOD_PAGES 6, znovu po pohybu hlavy) · strings.ts live.diary.* · e2e/research-diary-period.spec.ts · CHANGELOG.cs.md 3.34.0 · dirigent:spec/142 §19, §20, D4 -->
<!-- zdroj: 3.38.0: app:a572fddd src/research-diary-found.ts (změna nese domy, které jmenuje: značka [A…] nebo záznam vyprávění „Story: A…“; druh houses je drží vedle vlastního druhu, čip počítá, co klik ukáže; K5.7) · e2e/research-diary.spec.ts · CHANGELOG.cs.md 3.38.0 „Domy v deníku výzkumu“ -->

<a id="S4.1.11"></a>
### S4.1.11 Tagebuch: Suche und Standardansicht

Das Tagebuch lässt sich im gezeigten Zeitraum und in der ganzen Forschung durchsuchen. Die Ansicht, mit der sich das
Tagebuch öffnet, lässt sich speichern.

- **Suche im Zeitraum:** das Feld „Im Tagebuch suchen“ unter der Zeile des Zeitraums (auf dem Telefon eine Lupe mit
  **Schließen** und einem Punkt, solange ein Text sucht). Es beschränkt alle vier Ansichten auf das, was alle Wörter
  enthält, unabhängig von Groß- und Kleinschreibung und diakritischen Zeichen. Es markiert die Treffer; die Zahl sagt
  „n von m gefunden“. Nichts: „Nichts für „…“ in ….“ mit **In der ganzen Forschung suchen** und **Suche aufheben**.
- **In der ganzen Forschung:**
  - mit einer Forschung, die die Suche anbietet ([R1.11](R1-research-in-brief.md#R1.11)): **In der ganzen
    Forschung** · N, eine Zeile mit der Art (Person, Angabe, Suche, Aufgabe, ab App 3.35.0 auch Haus) und dem Text;
    ein Klick öffnet diesen Tag mit derselben Suche. Höchstens die 50 neuesten („Die neuesten 50 gezeigt; es gab mehr
    Treffer.“). Ein neuer Text wird nach 0,6 s ohne Tippen erneut gesucht; ein Text gegen die Regel: „In der ganzen
    Forschung wird ein Text von 1–200 Zeichen mit einem Buchstaben oder einer Ziffer gesucht.“;
  - sonst **Namen in der ganzen Forschung suchen**: **Namen in der ganzen Forschung**, höchstens 8 Personen, mit dem
    Hinweis „Nur Namen von Personen (höchstens 8); die Suche in Angaben, Büchern und Aufgaben der ganzen Forschung
    gibt es noch nicht.“;
  - nichts: „Auch in der ganzen Forschung nichts für „…“.“ Das Fenster der Übersicht lässt das Hauptfenster suchen
    ([S4.1.6](#S4.1.6)).
- **Standardansicht:**
  - ohne Wahl **Was geschah**, **Tag**, ohne Filter;
  - **Als Standard festlegen** (nur wenn die gezeigte Ansicht nicht der Standard ist) und **Standard
    wiederherstellen** (nur wenn die gespeicherte vom Standard der App abweicht) stehen im Menü des Zeitraums und im
    ⋯ des Abschnitts. Dort steht „Standard: …“ oder „Die angezeigte Ansicht ist der Standard: …“;
  - das Speichern meldet „Standardansicht des Tagebuchs gespeichert“ mit **Rückgängig** für 6 s;
  - für alle Stammbäume werden die Ansicht, die Art des Zeitraums (Von–bis als die letzten N Tage) und die Arten
    gehalten; für diesen Stammbaum die Richtung, die Person und das Archiv oder der Ort;
  - sie wird auf diesem Gerät gehalten, nichts wird synchronisiert oder kommt in den Stammbaum. Eine Richtung, die
    aus der Forschung verschwand, und eine Person, die nicht im Stammbaum ist, werden still weggelassen. **Seit dem
    letzten Verfolgen** ohne Verfolgen auf diesem Gerät beginnt als Tag. **Standard wiederherstellen** in **Panel
    anpassen** ([S4.1.2](#S4.1.2)) vergisst die Standardansicht.
- **Bedienung:** App: **Forschungsübersicht → Tagebuch**, das Suchfeld; das Menü des Zeitraums und das ⋯ des
  Abschnitts.
- **Gilt seit:** App 3.34.0 (die Suche in der ganzen Forschung mit Forschung 1.39.0)

<!-- zdroj: app:258353f8, e16d0ea5 src/research-diary-search.ts (askWholeSearch, WHOLE_SEARCH_PAUSE_MS 600, wholeQueryOk, diary.search, jinak people.search nejvýš 8, 400 diary.q) · src/ui/research-diary-ui.ts (noteDiarySearch tokenize, diaryHit, markDiaryHits, viewRows → live.sectionSearchFound) · strings.ts live.diary.searchPlaceholder, searchClose, searchNone, searchWhole, searchWholeNames, searchWholeHead, searchWholeNote, searchWholeFound, searchWholeMore, searchWholeNone, searchWholeLoading, searchWholeBad, matchKind, matchOpen · app:4c12716c src/ui/diary-default.ts (APP_DIARY_DEFAULT found/day/bez filtrů, diaryDefault check line/person, setDiaryDefaultForTree), src/ui/live-section-prefs.ts záznam v3 d, resetLiveSections · strings.ts live.diary.setDefault, restoreDefault, defaultIs, defaultShown, defaultSaved, periodLastDays · src/ui/research-diary-ui.ts showToast(defaultSaved, 6000) · e2e/research-diary-search.spec.ts, e2e/research-diary-default.spec.ts · research:c696ed2e src/core/diarysearch.ts DIARY_SEARCH_MAX 50 · CHANGELOG.cs.md 3.34.0 · dirigent:spec/142 §21, §22 · 3.35.0: app:d02fbce4 src/research-diary-search.ts, strings.ts matchKind.house -->

<a id="S4.1.12"></a>
### S4.1.12 Ein Abschnitt der Forschungsübersicht in einem eigenen Fenster

Auf einem Computer lässt sich jeder Abschnitt der Forschungsübersicht außer der Zusammenfassung oben einzeln in einem
Fenster öffnen, etwa **Tagebuch** oder **Wartet auf Bearbeitung** neben dem Stammbaum. Das Fenster eines Abschnitts
zeigt nur, wie das Fenster der ganzen Übersicht ([S4.1.6](#S4.1.6)): den Stand schickt ihm das Hauptfenster, und was im
Fenster getan wird, führt das Hauptfenster aus. Mit der Brücke der Forschung spricht das Fenster nicht und schreibt
nichts.

- **Wo:** ⧉ **Im Fenster öffnen** in der Überschrift des Abschnitts (vor ?) und derselbe Eintrag im Menü des
  Abschnitts, bei den Abschnitten **Jetzt**, **Wartet auf Bearbeitung**, **Tagebuch**, **Warteschlange**,
  **Richtungen** und **Was die Forschung weiß**. In der Übersicht im Hauptfenster und im Fenster der Übersicht, mit
  Verfolgen und ohne, unter denselben Bedingungen wie das Fenster der Übersicht (Computer, Fenster breiter als
  640 px).
- **Das Fenster des Abschnitts:** oben der Name des Abschnitts mit seiner Zahl und darunter „{Stammbaum} ·
  Forschungsübersicht · {Forschung}“, rechts Zusammenfassung und Chips des Abschnitts, ⧉ (**Dieses Fenster merken**,
  [A6.8.5](A6-views.md#A6.8.5)) und ?. Ohne Zusammenfassung der
  Übersicht, Verfolgen und ⋯. Der Abschnitt ist immer aufgeklappt, auch wenn er in **Panel anpassen**
  ([S4.1.2](#S4.1.2)) zugeklappt oder verborgen ist. Ein leerer Abschnitt sagt es („In der Warteschlange ist nichts.“,
  „Noch kein Widerspruch, keine Hypothese und kein Haus.“).
- **Aktionen und Daten:** wie im Fenster der Übersicht: **Tagebuch** nimmt beim Öffnen Tag und Ansicht mit, weitere
  Tage, Seiten der **Warteschlange** und Suchen liest das Hauptfenster aus seiner Brücke.
- **An der Stelle des Abschnitts** in der Übersicht (im Hauptfenster und im Fenster der Übersicht) bleibt die Zeile
  „{Abschnitt} ist in einem eigenen Fenster · Klick holt es nach vorne“. Ein inzwischen verborgener Abschnitt hat keine
  Zeile; das Fenster bleibt.
- **Ein Fenster pro Abschnitt:** ein zweites ⧉ bei demselben Abschnitt und ein Klick auf die Zeile holen das Fenster
  nur nach vorne. Verschiedene Abschnitte können gleichzeitig in Fenstern sein.
- **Schließen des Fensters** bringt den Abschnitt an seine Stelle in der Übersicht zurück (er leuchtet kurz auf), mit
  seinem Zustand.
- **Größe und Platz:** 480 × 800 px neben dem Fenster, aus dem es geöffnet wurde, jedes weitere um 32 px verschoben;
  oder der Platz, an dem das Fenster desselben Abschnitts auf diesem Gerät zuletzt beim Schließen stand, wenn er ganz
  auf dem Bildschirm liegt. Ein gemerktes Fenster eines Abschnitts ([A6.8.5](A6-views.md#A6.8.5)) öffnet sich am
  gemerkten Platz und kehrt mit der Forschungsübersicht und nach dem Start zurück.
- **Das Hauptfenster:** Neuladen (F5) und Schließen verhalten sich wie beim Fenster der Übersicht: nach dem Neuladen
  bleiben die Fenster der Abschnitte und bekommen den Stand wieder; nach dem Schließen zeigen sie den letzten Stand mit
  **Strom öffnen** ([A6.8.2](A6-views.md#A6.8.2)). Ein Fenster, das der Browser blockiert hat, meldet die App mit
  **Erneut versuchen**.
- **Grenzen:** das kleine Panel der Forschung, Telefon und Tablet bieten Abschnitte im Fenster nicht an. Die
  Zusammenfassung oben (Status, letzte 24 h, dieser Monat) geht nicht ins Fenster. Ein verborgener Abschnitt öffnet
  sich nicht im Fenster.
- **Bedienung:** App: Forschungsübersicht → Überschrift des Abschnitts → ⧉ **Im Fenster öffnen**, oder Menü des
  Abschnitts → **Im Fenster öffnen**; die Zeile „… ist in einem eigenen Fenster“.
- **Gilt seit:** App 3.35.0

<!-- zdroj: app:90fa00df, 16ce8c3a src/ui/research-overview-ui.ts (windowsHere: ne sheet, ne okno sekce, canOpenWindows; sectionAwayRow, overviewSectionHead, appendEmptySection) · src/ui/live-section-edit-ui.ts (položka Otevřít v okně v nabídce sekce) · src/ui/live-section-edit.ts sectionTitle overview · src/windows/overview-window.ts openSectionWindow, focusSectionWindow, sectionWindowsOpen · src/windows/overview-main.ts sectionWindowKeys, sectionsChanged · src/windows/section-window-place.ts SECTION_WINDOW_SIZE 480 × 800, SECTION_BOUNDS_KEY · strings.ts win.sectionOpen, sectionAway, sectionWindowTitle, sectionHeadSub, live.queueEmptyWindow, knowsEmptyWindow · e2e/windows-section.spec.ts · CHANGELOG.cs.md 3.35.0 „Přehled výzkumu“ · dirigent:spec/161 K1.1–K1.8, P2 · prace/1202-app-161-sekce-okno -->

<a id="S4.2"></a>
## S4.2 Warteschlange in der App

Die App zeigt den Anfang der Warteschlange der Forschung in der Reihenfolge, in der der Agent sie abarbeitet
([R2.2](R2-lines-and-queue.md#R2.2)). Die ganze Warteschlange bleibt in der Forschung.

- **Grenzen:**
  - Das Panel zeigt 3 Aufgaben (**Als Nächstes**), die Übersicht 20 (**Warteschlange**). Den Rest zeigt die Zeile
    **und N weitere in der Forschung**, die die Forschung öffnet.
  - Mit zwei und mehr laufenden Linien lassen sich Aufgaben nach Linie filtern (**Warteschlange nach Richtung**).
  - Eine Aufgabe außerhalb der Linien hat eine Notiz: **Wartet, bis die Arbeit der Richtungen getan ist · hilft
    keiner Richtung**, **Wird nicht übernommen · Arbeit außerhalb der Richtungen ist ausgeschaltet** oder warum sie
    einer Linie hilft (**Hilft der Richtung: eine Frage der Richtung**, **Hilft der Richtung: verbindet Personen mit
    dem Baum**, **Hilft der Richtung, wie der Agent angibt**). Die Regeln stehen in
    [R2.3](R2-lines-and-queue.md#R2.3).
  - Menü der Aufgabe **Aufgabenoptionen**: **Zurückstellen** und **Aufgeben**; bei einer zurückgestellten Aufgabe
    **Fortsetzen**. Jede davon öffnet das Terminal der Forschung, und dort wird bestätigt ([S4.5](#S4.5)).
  - **Ab App 3.35.0** (mit Forschung 1.40.0) schreiben **Zurückstellen**, **Aufgeben** und **Fortsetzen** die Aufgabe
    direkt über die Brücke, ohne Terminal, auch auf dem Gerät ([S5.12](S5-phone.md#S5.12)); genauso wie
    `strom task park`, `drop` und `wake`, mit der Begründung in der Sprache der Forschung, zurückgestellt ohne Datum
    ([R6.7.2](R6-awaiting-action.md#R6.7.2)). Danach die Meldung **Zurückgestellt**, **Aus der Warteschlange
    genommen** oder **Wieder in der Warteschlange** mit **Rückgängig** (setzt sie fort oder stellt sie wieder
    zurück). Eine Ablehnung sagt bei der Aufgabe: „Der Agent arbeitet gerade an dieser Aufgabe; zurückstellen oder
    herausnehmen geht erst, wenn er fertig ist.“, „Die Aufgabe steht nicht mehr, wo sie war; die Warteschlange zeigt
    den jetzigen Stand.“ oder bei einer Aufgabe, die wegen einer Entscheidung über ein Archiv zurückgestellt ist,
    „Zurückgestellt wegen einer Entscheidung über ein Archiv: die Aufgabe kommt mit dieser Entscheidung zurück, am
    Computer mit der Recherche.“ Eine Aufgabe, die auf die Antwort eines Menschen wartet, kommt mit der Antwort in
    **Wartet auf Bearbeitung** zurück.
- **Bedienung:** App: Panel, Abschnitt **Als Nächstes**; **Forschungsübersicht**, Abschnitt **Warteschlange**; bei
  der Aufgabe **⋯**.
- **Gilt seit:** App 3.5.0. Notizen bei Aufgaben außerhalb der Linien seit 3.21.0 (Forschung 1.25.0).
- **Ab App 3.22.0:** mit der Forschung 1.26.0 hat jede Aufgabe eine Zeile, warum sie steht, wo sie steht
  ([R2.4](R2-lines-and-queue.md#R2.4)).
  **Als Nächstes** und **Ans Ende** (und **Standard wiederherstellen**) ändern den Platz der Aufgabe direkt aus der
  App, ohne Terminal ([R2.3.1](R2-lines-and-queue.md#R2.3.1)); bei einer Aufgabe, an der der Agent arbeitet, geht
  das nicht. Die Warteschlange wird seitenweise gelesen: **Weitere laden** fügt 50 Aufgaben hinzu, die Liste hält
  höchstens 300, den Rest grenzt der Filter einer Linie oder eines Zweigs ein.
  Die Marke des Zweigs (**Zweig … K**) grenzt die ganze Warteschlange auf die Aufgaben des Zweigs ein; **Ganze
  Warteschlange zeigen** hebt sie auf.
- **Ab App 3.27.0:** mit Forschung 1.31.0 hat die Warteschlange in der App dieselbe Reihenfolge, in der `strom run`
  die Aufgaben nimmt und in der das Menü der Forschung sie davor zeigt ([R2.2](R2-lines-and-queue.md#R2.2)): ist die
  Erzählung an der Reihe, steht oben eine Erzählung, und in der Warteschlange sind auch Aufgaben der Ortsgeschichte.
  Eine Aufgabe trägt hinter dem Text ein unauffälliges Etikett **Erzählung** oder **Zeitgeschehen** (in **Als
  Nächstes**, in der **Warteschlange**, bei zurückgestellten Aufgaben und in den Aufgaben eines Zweigs); eine Aufgabe
  ohne Etikett sieht aus wie bisher. Ohne Verfolgen zeigen die Warteschlange die Übersicht ([S4.1.5](#S4.1.5)) und die
  Tabelle, wenn die Brücke antwortet.
- **Ab App 3.28.0:** mit Forschung 1.32.0 lässt sich in der **Warteschlange** suchen ([S4.2.1](#S4.2.1)), eine
  Aufgabe als nächste einreihen und zurücknehmen ([S4.2.2](#S4.2.2)) und um die Arbeit des Agenten an der
  Warteschlange bitten ([S4.2.3](#S4.2.3)). Die aufgeklappte **Warteschlange** hat dann die Zahl der Aufgaben in der
  Überschrift („Warteschlange · 1.240“) statt rechts. Mit einer älteren Forschung ist die Warteschlange wie bisher.
- **Ab App 3.31.0 mit Forschung 1.36.0:** eine Aufgabe in der Warteschlange, die eine andere Sitzung hält, hat den
  Hinweis „Die Aufgabe hält Claude Code (Sitzung N0040) seit 14:05, zuletzt 14:31; frei spätestens um 15:01.“ Eine
  Aufgabe, deren eingeschränktes Archiv gerade eine andere Sitzung nutzt, hat „Das Archiv … nutzt gerade eine andere
  Forschung (seit 14:05, zuletzt 14:31); frei spätestens um 15:01.“; statt „eine andere Forschung“ kann „die Sitzung
  N0040“, „eine andere Sitzung“ oder „ein Massendownload“ stehen. Wartet eine andere Arbeit länger auf das Archiv:
  „Auf das Archiv … wartet eine andere Arbeit länger; an der Reihe spätestens um 15:01.“ Eine Aufgabe zu starten,
  die eine andere Sitzung hält, lehnt die Forschung ab ([R7.9](R7-when-the-agent-works.md#R7.9),
  [R9.13](R9-archives.md#R9.13)). Mit einer älteren Forschung ohne Hinweise.
- **Ab App 3.31.0 mit Forschung 1.36.0:** die Aufgaben einer Richtung mit eigenem Lauf
  ([R7.10](R7-when-the-agent-works.md#R7.10)) und die Aufgaben, die ihr helfen, stehen ohne Filter nicht in den
  nummerierten Zeilen. An ihrer Stelle steht über den Zeilen eine Zeile je Richtung: das Zeichen, der Name der
  Richtung, die Zahl der Aufgaben, „erledigt der eigene Agent der Richtung (Claude)“ und **Zeigen ›** (Filter der
  Richtung). Die Zahl in der **Warteschlange** und in der Marke **Alle Richtungen** sowie die Ordnungszahlen umfassen
  nur die Aufgaben für den Lauf der ganzen Warteschlange. Im Filter einer solchen Richtung sind ihre Aufgaben in ihrer
  Reihenfolge nummeriert, und über ihnen steht „An dieser Richtung arbeitet ein eigener Agent (Claude, seit 10:42).
  Die ganze Warteschlange überspringt sie.“ Die Arbeit außerhalb der Richtungen, die Zweige und die Ortsgeschichte
  bleiben beim Lauf der ganzen Warteschlange. Auf dem Telefon ist die **Warteschlange** gleich.
- **Ab App 3.38.0 (Forschung 1.43.0):** unter den Chips der Richtungen steht die Zeile **Filter ▾** mit den Arten der
  Aufgaben und dem Status ([S4.2.4](#S4.2.4)); mit **Auswählen** lassen sich Reihenfolge oder Zustand mehrerer
  Aufgaben auf einmal ändern und mit einem **Rückgängig** zurücknehmen ([S4.2.5](#S4.2.5)); die Suche findet eine
  Aufgabe auch nach ihrem Platz in der Warteschlange ([S4.2.1](#S4.2.1)). Agent, Modell und Gründlichkeit für einen
  Lauf bietet das Fenster **An der Warteschlange arbeiten** an ([S4.2.3](#S4.2.3)); die Zeile des eigenen Laufs einer
  Richtung und der Satz des Filters einer Richtung nennen Agent und Modell.
- **Ab App 3.44.0 (Forschung 1.49.0):** eine zurückgestellte Aufgabe, die strom von selbst erneut versucht, sagt warum und
  wann (nicht gespeicherte Bilder, kein Browser verbunden, ein Archiv, das nicht antwortet;
  [R6.7.5](R6-awaiting-action.md#R6.7.5)). Bei nicht gespeicherten Bildern gibt es die Schaltfläche **Manuell speichern**:
  sie öffnet dasselbe Fenster wie eine Aufgabe, die auf Bilder wartet ([S4.4.7](#S4.4.7)), und nach dem Speichern steht die
  Aufgabe wieder in der Warteschlange.

<!-- zdroj 3.44.0: app:ee3dfac70, 5c16e678a, 79e621d18 src/research-holds.ts laterText · strings.ts live.laterByHand -->
<!-- zdroj: app:a85c48b3 src/ui/research-offline-ui.ts changeTaskState, taskStateRefusedText (queue.doing, queue.state, queue.none, queue.permission), taskStateOffered · src/research-directions-write.ts QUEUE_STATE_FEATURE · strings.ts live.taskStateToast, taskStateDoing, taskStateWas, taskStatePermission, dirUndo · research:fd3172b6 src/core/live.ts queueWrite {do: park|drop|wake} · dirigent:spec/157 K1.4 -->
<!-- zdroj: app:v3.21.2 src/ui/research-ui.ts:308 queueNoteText, :3373 appendQueueSection · research-overview-ui.ts:311 (20) · strings.ts research.queue, research.park/drop/wake, research.queueMore, research.queueOffLast, research.queueOffNever, research.queueHelps · HEAD src/research-queue-pages.ts:19 QUEUE_PAGE, :28 QUEUE_ROWS_CAP · src/ui/research-ui.ts:3884 taskDoNext/taskDoLast · strings.ts live.taskDoing, live.queueLoadMore, live.queueCapNote, live.branchQueueChip, live.branchQueueChipClear · 3.27.0: app 2ee3718d (queue[].kind ze /status i ze stránek fronty, jiná hodnota zahozena) strings.ts live.queueKind · research 5f48cdaf src/core/queue.ts RUN_TURNS, runOrder (most /status queue[], GET /queue, menu před strom run), kind story|history · 3.28.0: app 4ad34832 src/ui/research-ui.ts appendQueueSection (counted: queueTitleCount místo summary, když je pole nebo akce záhlaví) · spec 052 · 3.31.0 spec 127: app:f89b5166 src/research-holds.ts heldByText, archiveHeldText, queueHoldText (linie vynechána), src/ui/research-ui.ts queueHoldNote · strings.ts live.heldByTask, archiveHeld, archiveHolderOther, archiveHolderFetch, archiveHolderOwn, archiveHolderSession, archiveHeldWaiting · app:docs/ZADANI_VYZKUM_rezervace.md Odpověď aplikace -->

<a id="S4.2.1"></a>
### S4.2.1 Suche in der Warteschlange

In der **Warteschlange** in der **Forschungsübersicht** (auch in ihrem eigenen Fenster, [S4.1.6](#S4.1.6)) gibt es
das Feld **Aufgabe, Person, Archiv suchen…**. Die
Forschung sucht in der ganzen Warteschlange, auch jenseits der geladenen Seiten; die App schickt ihr nur den gesuchten
Text ([R2.2](R2-lines-and-queue.md#R2.2)).

- **Wann es das Feld gibt:** in der aufgeklappten **Warteschlange**, mit einer Forschung, deren Brücke die Suche kann
  und antwortet, und nur, wenn in der Warteschlange mindestens eine Aufgabe ist (auch eine zurückgestellte). Mit einer
  älteren Forschung gibt es das Feld nicht, und die Warteschlange ist wie bisher.
- **Was gefunden wird:**
  - Nummer einer Aufgabe (`T0815`, `t815`, `815`): diese Aufgabe als erste, dann Aufgaben, in deren Text die Nummer
    steht;
  - Nummer einer Person (`P12`): Aufgaben zu dieser Person;
  - anderer Text: Aufgaben, die jedes Wort im Text der Aufgabe, in den Namen ihrer Personen, im Buch, in der
    Signatur, im Archiv oder Ort oder in der Nummer der Aufgabe oder Person haben; ohne Rücksicht auf Groß- und
    Kleinschreibung und diakritische Zeichen. Die Ergebnisse stehen in der Reihenfolge der Warteschlange.
- **Grenzen:**
  - gesucht wird 300 ms nach dem zuletzt getippten Zeichen, geschickt werden höchstens 100 Zeichen; ein leeres Feld
    bringt die Warteschlange zurück;
  - die Etiketten der Linie und des Zweigs ([S4.2](#S4.2)) lassen sich mit der Suche kombinieren: das Ergebnis sind
    die Aufgaben des Etiketts, die zum Text passen. Die Zahlen in den Etiketten bleiben die der Warteschlange;
  - eine Zeile des Ergebnisses ist eine Zeile der Warteschlange (Platz in der Warteschlange, Text, **⋯**) mit der
    grauen Nummer der Aufgabe. Hervorgehoben ist nur ein Treffer der Nummer der Aufgabe oder Person („P0108 Jan
    Horák“), ein Treffer im Text nicht. Zurückgestellte Aufgaben stehen am Ende mit dem Platz „–“ und dem Etikett
    **zurückgestellt**;
  - über den Ergebnissen steht ihre Zahl („12 Aufgaben gefunden“). Ohne Ergebnis **Nichts gefunden.** und **Suche
    aufheben**, mit dem Etikett einer Linie auch **In allen Richtungen suchen**;
  - die Nummer einer Aufgabe, die nicht mehr in der Warteschlange ist: „T0815 ist nicht mehr in der Warteschlange
    (erledigt)“, Zustand **erledigt**, **wartet auf Bearbeitung**, **zurückgestellt** oder **aufgegeben**;
  - mehr als 50 Ergebnisse: **Weitere laden** je 50, höchstens 300 Zeilen wie in der Warteschlange;
  - antwortet die Brücke nicht oder ist sie beschäftigt: **Die Suche ist fehlgeschlagen, die Forschung antwortet
    nicht.** oder **Die Forschung ist beschäftigt, Suchen geht gerade nicht.** und **Erneut versuchen**; der Text im
    Feld bleibt;
  - ändert sich die Warteschlange während der Suche, erneuert sich das Ergebnis von selbst; Text und Cursor im Feld
    bleiben;
  - die Suche gilt, bis sie aufgehoben wird (×, Escape im Feld, **Suche aufheben**) oder bis die Übersicht
    geschlossen wird. Der gesuchte Text wird nirgends gespeichert.
- **Bedienung:** App: **Forschungsübersicht → Warteschlange**, Suchfeld; im kleinen Panel unter **Als Nächstes** der
  Link **In der Warteschlange suchen…**: er öffnet die Übersicht, klappt die **Warteschlange** nur bis zu deren
  Schließen auf (die gespeicherte Wahl des Abschnitts ändert sich nicht) und setzt den Cursor ins Feld. Auf dem
  Telefon, wo das Panel ein Streifen ist, gibt es den Link nicht.
- **Gilt seit:** App 3.28.0 (Forschung 1.32.0)
- **Ab App 3.38.0 (Forschung 1.43.0):** das Feld sagt **Text, ID, Person oder Platz suchen…**. Eine bloße Zahl (`12`)
  oder eine Zahl mit Raute (`#12`) bringt als erste die Aufgabe auf dem 12. Platz der ganzen Warteschlange, auch beim
  Filter einer Richtung, einer Art oder eines Status ([S4.2.4](#S4.2.4)); ihr Platz in der Warteschlange ist als
  Treffer hervorgehoben. Danach findet `12` wie bisher die Aufgabe `T0012` und Aufgaben mit der Zahl im Text, `#12`
  nur Aufgaben, die „#12“ im Text haben. Mit einer älteren Forschung sucht das Feld wie bisher.

<!-- zdroj: app:541558fc src/ui/queue-search-ui.ts (queue.searchPos → queueSearchPhPos, zvýraznění pos), strings.ts live.queueSearchPhPos · research:e7b9840a src/core/live.ts searchQueue (q=12 | %2312: úkol na místě 12 první, match pos), BRIDGE_FEATURES queue.searchPos -->

<!-- zdroj: app:4ad34832 (8a10387e) src/ui/queue-search-ui.ts QUEUE_SEARCH_PAUSE_MS 300, queueSearchOffered (queue.search, queuePaged, queue/queueMore/queueCounts next+parked), resetQueueSearch (zavření Přehledu), Escape · src/research-queue-pages.ts QUEUE_QUERY_MAX 100, QUEUE_PAGE 50, QUEUE_ROWS_CAP 300, QUEUE_ELSEWHERE_STATES · src/ui/research-ui.ts appendQueueSection (searchable jen v Přehledu, ne při sbalení), appendQueueSearchResult (štítek + q, queueSearchBusy/Err, dirRetry), řádek výsledku (live-queue-num „–“, research-queue__match id/person, queueTagDeferred), live-queue-search-link (canExpandLivePanel) · src/ui/research-overview-ui.ts openQueueSearch (unfoldOverviewSection queue do zavření) · strings.ts live.queueSearch*, queueState, queueTagDeferred, queueTitleCount, dirRetry · research 1.32.0 src/core/live.ts searchQueue (TASK_NUMBER, PERSON_NUMBER, každé slovo v jednom poli, pořadí fronty, elsewhere) · spec 052 K1.1–K1.7 · ZADANI_DEV_fronta-hledani §1, §2; D1 (bez řádku pole) · app:08268b9f strings.ts live.queueSearchInDir, queueSearchNoneDir, queueSearchAllDirs (linie) · app:3c2fde77 okno Přehledu (queue-list) · spec 052 K1.1 -->

<a id="S4.2.2"></a>
### S4.2.2 Als Nächstes erledigen und Rückgängig

Eine Aufgabe lässt sich aus der App als nächste einreihen, ohne Terminal. Laufende Arbeit unterbricht der Agent
nicht: die Aufgabe kommt nach ihr an die Reihe ([R2.3.1](R2-lines-and-queue.md#R2.3.1)).

- **Grenzen:**
  - **Als Nächstes erledigen** („Kommt nach der laufenden Aufgabe an die Reihe“) ist der erste Eintrag in **⋯** bei
    einer Aufgabe in der **Warteschlange**, in den Ergebnissen der Suche ([S4.2.1](#S4.2.1)) und in **Als Nächstes**
    im kleinen Panel, ohne Marke. Es steht an der Stelle von **Als Nächstes**; **Ans Ende** und **Auf Standard
    zurücksetzen** bleiben bei einer Forschung, die sie anbietet ([S4.2](#S4.2));
  - nicht angeboten bei einer Aufgabe, die schon die erste ist, an der der Agent arbeitet oder die zurückgestellt ist;
  - es geht mit und ohne Verfolgen: in der **Forschungsübersicht**, die ohne Verfolgen geöffnet ist
    ([S4.1.5](#S4.1.5)), wenn die Brücke der Forschung antwortet; das Verfolgen beginnt nicht und der Stammbaum
    bleibt bearbeitbar. Nach der Änderung wird die Warteschlange sofort aus der Forschung gelesen;
  - die Aufgabe rückt an die erste Stelle, ihre Zeile wird kurz hervorgehoben und hat beim Text das Etikett **als
    Nächstes**, bis sie an der Reihe ist. Von mehreren Aufgaben als nächste ist die zuletzt markierte die erste; das
    Etikett haben alle. Die Suche bleibt;
  - die Meldung mit der Nummer der Aufgabe („T0103 als Nächstes“) und **Rückgängig** steht 6 s. **Rückgängig** setzt
    die Aufgabe genau auf ihren früheren Platz zurück, samt ihrer früheren Wahl; die Zeile steht dort, sobald die
    Forschung antwortet, auch im eigenen Fenster der Übersicht ([S4.1.6](#S4.1.6));
  - hat der Agent die Aufgabe inzwischen genommen: **Der Agent arbeitet gerade an dieser Aufgabe; ihr Platz lässt sich
    jetzt nicht ändern.**, und die Warteschlange wird neu geladen. Antwortet die Brücke nicht: **Die Forschung
    antwortet nicht, die Reihenfolge ist unverändert.** und **Erneut versuchen**;
  - nichts wird bestätigt: nichts wird gestartet und nichts bezahlt;
  - auf dem Telefon ist das Menü ein Blatt am unteren Rand wie die anderen Blätter der App (Griff, das Fenster
    darunter abgedunkelt) mit Nummer und Text der Aufgabe oben; ein Tippen auf das abgedunkelte Fenster oder Escape
    schließt es.
- **Bedienung:** App: bei der Aufgabe **⋯ → Als Nächstes erledigen**, in der Meldung **Rückgängig**. Terminal:
  `strom task order T… --next`, `--restore` ([R2.3.1](R2-lines-and-queue.md#R2.3.1)).
- **Gilt seit:** App 3.28.0 (Forschung 1.32.0)

<!-- zdroj: app:623d9c77 (8a10387e) src/ui/research-offline-ui.ts queueNextOffered (queue.next, most odpovídá), queueNextFor (state next, ne pozice 1, ne práce agenta), doTaskNext (toast queueMoved 6000 ms, queueUndo → restoreTaskPlace {do: restore, was}), taskOrderRefusedToast (taken → taskDoing, bridge → queueBridgeErr + dirRetry), QUEUE_FLASH_MS 1600 · src/ui/research-ui.ts openLiveTaskMenu (nextOn: queueNext místo taskDoNext; taskOrderOffered: last, default; list na telefonu ≤ 640 px s titulem), markQueueNextRow (queueTagNext) · strings.ts live.queueNext, queueNextHint, queueTagNext, queueMoved, queueUndo, queueBridgeErr, taskDoing · research 1.32.0 rankTasks (naposledy zvolený první) · spec 052 K5.1, K5.3, K5.4, K5.6 · ZADANI_DEV_fronta-hledani §4 · app:2876d570 placeQueueItemInLists (odpověď restore: pos, own, why), strings.ts live.queueMoved(id) · app:7dc924ee list ⋯ = bottom-sheet (úchyt, ztmavení, Escape) · app:3f9a5ca4 Vrátit v okně Přehledu · spec 052 K5.4 · app:bb6c0d07 bez sledování přes most (researchSession, taskMenuOrders, researchStatusAfterWrite) · spec 057 §7 -->

<a id="S4.2.3"></a>
### S4.2.3 An der Warteschlange arbeiten…

Aus der App lässt sich um selbstständige Arbeit des Agenten an der Warteschlange bitten. Die App startet nichts: sie
öffnet das Terminal der Forschung, das zeigt, was gestartet wird, und es erst auf ein Ja startet
([R7.1.2](R7-when-the-agent-works.md#R7.1.2)). Die Arbeit des Agenten verbraucht das KI-Abonnement.

- **Wann sie angeboten wird:** mit einer Brücke, die antwortet, bei einer Forschung, die den Link für die Arbeit
  gemeldet hat, mit einem Agenten (nicht im Strom-Archiv und nicht in einer Forschung, die auf einen Agenten wartet),
  nur dort, wo die App Links der Forschung öffnet ([S4.5](#S4.5)); nicht auf dem Telefon. Arbeitet der Agent oder
  läuft ein Lauf, gibt es die Aktion nicht; im Kopf der **Warteschlange** steht stattdessen **● In Arbeit ›**, das
  **Jetzt** aufklappt und zu **Abschließen und beenden** springt.
- **Im Bereich Jetzt:** wenn der Agent nicht arbeitet und kein Lauf läuft, bietet auch der Bereich **Jetzt** der
  **Forschungsübersicht**, auch in ihrem eigenen Fenster, **An der Warteschlange arbeiten…** mit derselben Marke,
  demselben Dialog und denselben Bedingungen an. Arbeitet der Agent, bleibt in **Jetzt** nur **Abschließen und
  beenden**. Das Schließen des Dialogs setzt den Fokus zurück auf die Schaltfläche in **Jetzt**.
- **Dialog An der Warteschlange arbeiten:**
  - **Automatisch** (Standard): „Der Agent nimmt eine Aufgabe nach der anderen, solange das Abo-Limit es erlaubt.“
    Meldet die Forschung, dass die Abo-Schranke (Bedingung, [R7.4](R7-when-the-agent-works.md#R7.4)) nicht
    eingerichtet ist, steht darunter **Automatische Arbeit braucht eine eingerichtete Abo-Schranke; das Terminal
    bietet die Einrichtung an.** Die Wahl bleibt;
  - **Nur 5 Aufgaben**: Zahl 1–100, Standard 5. Die Arbeit endet nach so vielen erledigten Aufgaben; mit zählt auch
    eine Aufgabe, die mit Warten, Zurückstellen oder Aufgeben endet. Nur mit einer Forschung, die das kann; sonst
    gibt es nur **Automatisch**;
  - **Als Erstes kommt**: die als nächste markierte Aufgabe ([S4.2.2](#S4.2.2)), sonst die erste Aufgabe der
    Warteschlange;
  - **Weitere (n)** unter der Aufgabe von **Als Erstes kommt** klappt die nächsten Aufgaben der Warteschlange in der
    Reihenfolge der Forschung auf: zuerst eine als nächste markierte Aufgabe, dann nach dem Platz in der
    Warteschlange; zurückgestellte Aufgaben und Aufgaben außerhalb der Linien, die nicht übernommen werden, fehlen.
    Darüber stehen **In der Reihenfolge der Warteschlange** und „Der Agent nimmt sie nicht unbedingt in dieser
    Reihenfolge.“ Eine Zeile ist Nummer und Text der Aufgabe mit ihrer Marke **als Nächstes** und ihrer Art; mit
    Plätzen in der Warteschlange sind die Zeilen „2.“, „3.“ nummeriert. Darunter „und N weitere Aufgaben in der
    Warteschlange“ mit **Forschungsübersicht ›** (klappt die **Warteschlange** auf) oder „Die Warteschlange kann
    weitere Aufgaben haben.“ **Weitere ausblenden** klappt die Liste zu. Die Zahl bei **Nur 5 Aufgaben** ändert die
    Liste nicht; jedes Öffnen des Dialogs beginnt zugeklappt, und ohne weitere Aufgaben gibt es keine Schaltfläche;
  - wenn die Forschung es meldet, die Länge der Sitzung und die Schranke („Sitzung höchstens 3 Std. · Abo-Schranke:
    …“);
  - **Abbrechen** und **Terminal öffnen** (Marke KI und Terminal) mit dem Satz **Den Start bestätigt das
    Forschungsterminal. Die Arbeit stoppt Strg-C in dessen Fenster oder „Abschließen und beenden“ im Bereich Jetzt.**
- **Bedienung:** App: **An der Warteschlange arbeiten…** rechts im Kopf der aufgeklappten **Warteschlange** in der
  **Forschungsübersicht**; Menü **Forschung → An der Warteschlange arbeiten…** ([S4.5.2](#S4.5.2)). Terminal:
  `strom run --tasks N`, `strom run --loop` ([R7.1](R7-when-the-agent-works.md#R7.1)).
- **Gilt seit:** App 3.28.0 (Forschung 1.32.0); im Bereich **Jetzt** und **Weitere (n)** seit App 3.29.0
- **Ab App 3.30.0:** nach **Terminal öffnen** steht in **Jetzt** **Arbeit an der Warteschlange wird gestartet…** mit
  „Der Agent startet im Terminal der Forschung.“, und beide Schaltflächen **An der Warteschlange arbeiten…** sagen,
  dass gestartet wird, und öffnen nichts erneut. Die Zeile verschwindet, sobald die Forschung den Link bestätigt
  ([S4.5.4](#S4.5.4)) oder eine Sitzung oder ein Lauf beginnt; dann tritt die Zeile der Sitzung an ihre Stelle. Ohne
  Bestätigung innerhalb von 30 s fragt **Jetzt** **Arbeit an der Warteschlange nicht gestartet?** („Das Terminal hat
  sich in 30 s nicht gemeldet.“) mit **Erneut versuchen** und dem Rat, und die Schaltflächen sind wieder frei.
- **Ab App 3.31.0 mit Forschung 1.36.0:** wenn Richtungen eigene Läufe haben
  ([R7.10](R7-when-the-agent-works.md#R7.10)):
  - **An der Warteschlange arbeiten…** ist nur während eines Laufs der ganzen Warteschlange belegt (**● In Arbeit ›**),
    nicht während der Läufe von Richtungen;
  - bei voller Zahl der Läufe ([S4.4.12](#S4.4.12)) ist die Schaltfläche nicht verfügbar mit „Es arbeiten 3 Agenten,
    mehr erlauben die Einstellungen nicht.“ und **Einstellungen ›**; im Menü **Forschung** ist der Punkt grau mit
    derselben Erklärung;
  - der Dialog zeigt die Warteschlange ohne die Aufgaben der Richtungen mit eigenem Lauf, und unter der Aufgabe von
    **Als Erstes kommt** „Überspringt die Richtung Vorfahren von Jan Horák (ein eigener Agent arbeitet daran).“; wenn
    schon ein Lauf arbeitet, auch „Es arbeitet bereits 1 Agent. Die Abo-Nutzung summiert sich.“
- **Ab App 3.38.0 (Forschung 1.43.0):** das Fenster hat den Block **Agent**, zugeklappt auf den Standard-Agenten,
  das Modell und die Gründlichkeit aus den Einstellungen der Forschung („Claude Code · laut Einstellungen des Agenten
  (Standard)“, [S4.4.17](#S4.4.17)):
  - **Ändern** klappt die Auswahlen **Agent**, **Modell** und **Gründlichkeit** untereinander auf. Ein anderer Agent
    bringt sein Standardmodell und seine Gründlichkeit mit; ein Agent ohne Wahl der Gründlichkeit hat die Zeile
    **Gründlichkeit** nicht. Die Gründlichkeiten gehen von der niedrigsten („schnell“, „normal“, „höher“, „am
    höchsten“), die letzte ist „laut Einstellungen des Agenten“. Bei einem Codex, der älter ist, als das Modell
    braucht, steht „Das installierte Codex ist älter und kennt dieses Modell vielleicht nicht.“ mit dem Befehl zum
    Aktualisieren; starten lässt sich weiterhin;
  - eine andere Wahl als der Standard gilt nur für diesen Lauf: „Nur für diesen Lauf; der Standard bleibt.“, mit dem
    Etikett **einmalig**; **Standard** setzt die Wahl zurück. Der Link ins Terminal trägt nur, was sich vom Standard
    unterscheidet, und das Terminal sagt es vor dem Start ([R7.1.2](R7-when-the-agent-works.md#R7.1.2));
  - Agenten, die hier gerade nicht gehen, sind nicht verfügbar, mit Grund. Wenn der Standard nicht geht: „Der
    Standard Codex geht gerade nicht: … Claude Code ist gewählt.“ Hört der gewählte Agent bei offenem Fenster auf zu
    gehen, wartet **Terminal öffnen** mit dem Satz „Codex geht gerade nicht: … Ein anderer Agent lässt sich wählen.“;
    wenn keiner geht: „Gerade ist kein Agent verfügbar; der Lauf startet nicht.“;
  - mit einer älteren Forschung ist das Fenster wie bisher.

<!-- zdroj: app:9cf43b22, 34accb13 (8a10387e) src/ui/queue-work-dialog.ts queueWorkOffer (live, ne phone/sheet, ne noAgent, linkAvailable work, work.link; busy sessions|runs → 'busy'), queueWorkHead (queue-work-busy → showOverviewNowFinish), queueWorkCounted (run.tasks), queueWorkFirst (own next, pos 1), queueWorkSessionLine, WORK_TASKS_DEFAULT 5, noGate (work.gate === null) · src/research-link.ts WORK_TASKS_MIN/MAX, WORK_LINK_FEATURE, RUN_TASKS_FEATURE · src/ui/research-ui.ts queueHeadAction (jen rozbalená Fronta) · src/ui/research-overview-ui.ts showOverviewNowFinish · strings.ts live.queueWork*, queueWorkingLink · spec 052 K6.1, K6.2, K6.4, K6.6 · ZADANI_DEV_fronta-hledani §5; D6 (řádek sezení i bez brány) · 3.29.0: app:a0a66d45 Teď nabízí Pracovat na frontě… (bez práce agenta a běhu; okno přehledu; fokus zpět) · 3c8f4128 src/ui/queue-work-dialog.ts Další (n) (pořadí: ruční další, místo ve frontě; bez odložených a mimo linie, které se neberou; queue.page; zbytek, Přehled výzkumu ›; sbalené při otevření) · strings.ts live.queueWorkMore, queueWorkLess, queueWorkByQueue, queueWorkByQueueHint, queueWorkRest, queueWorkRestUnknown, queueWorkOverview, queueTagNext · 3.30.0: app:574e7ef9 src/ui/queue-start.ts (QUEUE_START_MS 30 s, důkaz handoff nebo sezení/běh, silent → queueNotStarted, proven bez sezení zmizí potichu) · src/ui/research-overview-ui.ts (live-now-starting, terminalSilent) · strings.ts busy.queueStarting, queueStartingSub, queueNotStarted, terminalSilent -->
<!-- zdroj: app:48f56205, 212fdb4d src/ui/queue-work-dialog.ts (run-with-view jen s run.choose a work.choices; starší výzkum: lineRunAgent/lineRunAgentKept), src/ui/run-with-view.ts (runChange, runReset, runOnce, runOnceTag, runAgentDown, runDefaultDown, runNoAgent; oldCodex + CODEX_UPDATE), src/run-choices.ts RUN_CHOOSE_FEATURE, sortEfforts (none < minimal < low < medium < high < xhigh < max, '' podle nastavení agenta) · strings.ts live.lineRunAgent, lineRunAgentDefault, runChange, runReset, runOnce, runOnceTag, runAgentDown, runDefaultDown, runNoAgent, read.thorough, read.bySettings, read.oldCodex, queueWorkOpenTerm · research:198013dc src/core/live.ts /status work.choices, odkaz work agent=, model=, effort= · dirigent:spec/181 -->

<a id="S4.2.4"></a>
### S4.2.4 Warteschlange nach Aufgabenart

Mit einer Forschung, die bei den Aufgaben die Art der Arbeit angibt, hat die **Warteschlange** in der
Forschungsübersicht unter den Chips der Richtungen eine Reihe **Aufgabenart**: ein Chip für jede Art, die eine Aufgabe
in der Warteschlange hat, mit der Anzahl („Prüfung 12“). Die Art bestimmt die Forschung
([R2.2](R2-lines-and-queue.md#R2.2)).

- **Arten** in dieser Reihenfolge: **Prüfung**, **Anweisungen**, **Kirchenbücher**, **Volkszählung**, **Material**,
  **Orte**, **Quellen außer Kirchenbüchern**, **Anfragen**, **Erzählungen**, **Zeitgeschehen**, **Häuser**,
  **Sonstiges**. **Häuser** gibt es ab App 3.33.0 mit Forschung 1.38.0, **Anweisungen** (Aufgaben mit einer Anweisung
  des Menschen, [S4.9](#S4.9)) ab App 3.37.0 mit Forschung 1.42.0.
- **Grenzen:**
  - der gewählte Chip schränkt die Warteschlange auf Aufgaben dieser Art ein und zeigt ×; ein zweiter Klick hebt die
    Wahl auf („Alle Aufgabenarten zeigen“). Die gewählte Art bleibt auch mit null in der Reihe, wenn ihre letzte
    Aufgabe verschwindet;
  - der Filter verbindet sich mit Richtung oder Zweig und mit der Suche in der Warteschlange ([S4.2.1](#S4.2.1)):
    „12 Aufgaben gefunden · Art Prüfung“; ohne Ergebnis „Unter den Aufgaben der Art Prüfung nichts gefunden.“ mit
    **In allen Aufgabenarten suchen**;
  - die Wahl gilt für die Forschung, bei der sie getroffen wurde, bis sie aufgehoben wird oder das Verfolgen endet;
  - mit einer älteren Forschung erscheint die Reihe nicht, und die Warteschlange ist wie bisher;
  - **Volkszählung** gibt es nur mit einer Forschung, die Volkszählungen anbietet ([R9.12](R9-archives.md#R9.12));
    die Aufgaben der Volkszählungen stehen dann nicht unter **Sonstiges**. Zurückgestellte Aufgaben der
    Volkszählungen ([R9.12.4](R9-archives.md#R9.12.4)) sind nicht in der Warteschlange.
- **Aus dem Abschnitt Prüfung:** die Zeile „Warten auf Prüfung“ in Was die Forschung weiß › **Prüfung**
  ([S7.5](S7-reliability-and-verification.md#S7.5)) hat **In der Warteschlange zeigen**. Das öffnet die
  **Warteschlange** in der Forschungsübersicht, eingeschränkt auf **Prüfung**. Es bleibt in der App und hat keine Marke.
- **Bedienung:** App: **Forschungsübersicht** → **Warteschlange** → Reihe **Aufgabenart**; Was die Forschung weiß ›
  **Prüfung** → **In der Warteschlange zeigen**. Terminal: `strom task list --kind verify`
  ([R2.2](R2-lines-and-queue.md#R2.2)).
- **Gilt seit:** App 3.31.0, Forschung 1.36.0
- **Ab App 3.38.0 (Forschung 1.43.0):** die Reihe der Chips **Aufgabenart** gibt es nicht. Unter den Chips der
  Richtungen steht die Zeile **Filter ▾** (mit gewählten Werten „Filter · 2“), die den **Filter der Warteschlange**
  öffnet:
  - die Gruppe **Aufgabenart** (die Arten oben, mit Anzahlen) und die Gruppe **Status**: **Als Nächstes** (als
    nächste markierte Aufgaben, [S4.2.2](#S4.2.2)) und **Zurückgestellt**. Innerhalb einer Gruppe gilt „oder“,
    zwischen den Gruppen und mit der Richtung „und“;
  - mit Forschung 1.43.0 lassen sich mehrere Arten und mehrere Richtungen auf einmal wählen (die Chips der Richtungen
    sind dann Schalter). Mit einer älteren Forschung nur eine Art und eine Richtung; die Gruppe der Arten hat in der
    Überschrift „jeweils einer“;
  - die gewählten Werte stehen neben **Filter ▾** mit × („Aus dem Filter entfernen: Kirchenbücher“) und **Filter
    aufheben**. Die Etiketten in der Zeile einer Aufgabe (Art, **als Nächstes**, Richtung) sind Schaltflächen: ein
    Tippen („Filtern: Kirchenbücher“) fügt den Wert dem Filter hinzu;
  - wenn nichts zum Filter passt: „Keine Aufgabe passt zum Filter.“ mit **Filter aufheben**. Der Filter verbindet
    sich mit der Suche ([S4.2.1](#S4.2.1)) und mit der Auswahl ([S4.2.5](#S4.2.5));
  - der Filter übersteht das Erneuern der Warteschlange und gilt auch im eigenen Fenster der Übersicht (das hat einen
    eigenen); er endet mit dem Schließen der Übersicht oder dem Ende des Verfolgens und wird nirgends gespeichert;
  - auf dem Telefon ist der **Filter der Warteschlange** ein Blatt am unteren Rand, auch mit den Richtungen, mit
    **Fertig** und **12 Aufgaben zeigen**;
  - **In der Warteschlange zeigen** aus **Prüfung** und aus der Geschichte öffnet die Warteschlange mit dem Filter
    auf diese Art.

<!-- zdroj: app:56f75413 src/ui/queue-filter-ui.ts (Filtr ▾, popover/list, druhy + Stav own=next / parked, queue.kinds: více druhů a linií z counts, bez něj jeden; tagFilter u štítků řádku; queueFilterEmpty; bridge.base, okno Přehledu vlastní; konec zavřením Přehledu nebo sledování), src/research-queue-pages.ts (kind=a,b research=a,b own=next) · strings.ts live.queueFilter, queueFilterCount, queueFilterClear, queueFilterEmpty, queueFilterOne, queueFilterDialog, queueFilterLines, queueFilterState, queueStateNext, queueStateParked, queueFilterShow, queueFilterDone, queueFilterRemove, tagFilter · research:c46f167c src/core/live.ts GET /queue kind= a research= čárkou, counts, own=next; BRIDGE_FEATURES queue.kinds, queue.ownNext · dirigent:spec/180 K3 -->

<a id="S4.2.5"></a>
### S4.2.5 Mehrere Aufgaben auf einmal und ein Rückgängig

In der **Warteschlange** in der **Forschungsübersicht** lassen sich mehrere Aufgaben auswählen und ihre Reihenfolge
oder ihr Zustand auf einmal ändern, ohne Terminal. Die ganze Änderung nimmt ein **Rückgängig** zurück.

- **Auswahl:**
  - **Auswählen** in der Zeile des Filters ([S4.2.4](#S4.2.4)) setzt vor jede Aufgabe ein Kästchen und wird zu
    **Fertig**, das die Auswahl beendet. Eine Aufgabe, an der der Agent arbeitet oder die eine andere Sitzung hält,
    lässt sich nicht auswählen;
  - Umschalt wählt einen Bereich in der Reihenfolge, in der die Aufgaben auf dem Bildschirm stehen; die Leertaste
    kreuzt an, ↑ und ↓ gehen zur nächsten Zeile;
  - **Alle auswählen (n)**, mit Filter **Alles auswählen, was der Filter zeigt (n)**, wählt die angezeigten Aufgaben.
    **Alle 640 auswählen** lädt weitere Seiten der Warteschlange, höchstens 300 Aufgaben: „Die ersten 300 von 640 sind
    ausgewählt.“ oder „Die geladenen Aufgaben sind ausgewählt (120 von 640).“;
  - ausgewählte Aufgaben bleiben auch nach einer Änderung des Filters ausgewählt: die Leiste sagt „davon 2 außerhalb
    des Filters“ mit **Außerhalb des Filters abwählen**.
- **Leiste unter der Liste:** die Anzahl der ausgewählten, **Auswahl aufheben** und die Aktionen in fester
  Reihenfolge, jede mit der Anzahl der Aufgaben, die sie betrifft: **Als Nächstes erledigen**, **Ans Ende**,
  **Standard wiederherstellen**, **Zurück in die Warteschlange** (nur mit einer zurückgestellten Aufgabe in der
  Auswahl), **Zurückstellen**, **Aufgeben…**. Eine Aktion, die keine ausgewählte Aufgabe betrifft, ist nicht
  verfügbar, und unter der Leiste steht warum: „Von 5 ausgewählten: 2 ist schon als Nächstes dran, 1 zurückgestellt
  (nur Zurück in die Warteschlange und Aufgeben), an 1 arbeitet gerade ein Agent.“ **Aufgeben…** fragt „5 Aufgaben
  aufgeben?“ („Die Aufgaben verlassen die Warteschlange. „Rückgängig“ holt sie zurück.“). Eine Forschung, die
  Zurückstellen und Aufgeben über die Brücke nicht kann: „Zurückstellen und Aufgeben kann diese Forschung nicht über
  die Brücke; einzeln über ⋯.“
- **Schreiben:**
  - mit Forschung 1.43.0 eine Änderung der Forschung für alle Aufgaben, in der Reihenfolge der Liste
    ([R2.3.1](R2-lines-and-queue.md#R2.3.1)); **Als Nächstes erledigen** stellt die ausgewählten vor die früher als
    nächste markierten, in der Reihenfolge, in der sie standen. Mit einer älteren Forschung schreibt die App Aufgabe
    für Aufgabe (als nächste von der letzten zur ersten, damit die Reihenfolge bleibt) und wartet, wenn die
    Forschung beschäftigt ist; die Leiste sagt „Wird gespeichert: 3 von 12…“ mit **Anhalten**;
  - eine Aufgabe, an der inzwischen ein Agent zu arbeiten begonnen hat, wird übersprungen;
  - das Ende sagt eine Meldung: „12 Aufgaben als Nächstes“, „… am Ende“, „… wieder in Standardreihenfolge“,
    „… zurückgestellt“, „… aufgegeben“, „… wieder in der Warteschlange“, gegebenenfalls mit „2 übersprungen: ein Agent
    arbeitet daran“ oder „1 nicht möglich“;
  - Aufgaben, die nicht geschrieben wurden, bleiben ausgewählt, mit dem Grund bei der Zeile: „10 erledigt, 2 nicht
    gespeichert – der Grund steht in der Zeile. Nur diese bleiben ausgewählt.“ Wenn die Brücke nicht mehr antwortet:
    „4 von 12 gespeichert, dann antwortete die Brücke der Forschung nicht mehr. Der Rest bleibt ausgewählt.“ mit
    **Erneut versuchen**.
- **Rückgängig:** ein **Rückgängig** in der Meldung gibt jeder Aufgabe ihren Platz und Zustand zurück, wie sie waren
  (eine zurückgestellte samt Datum und Grund). Mit einer älteren Forschung nimmt die App Aufgabe für Aufgabe mit der
  umgekehrten Aktion zurück (eine zurückgestellte Aufgabe kommt ohne Datum zurück). Fortschritt: „Wird rückgängig
  gemacht… 3 von 12“, Ende **Rückgängig gemacht** oder „10 von 12 rückgängig · 2 nicht möglich“. Eine andere Änderung
  einer Aufgabe über ihr **⋯** hebt das letzte **Rückgängig** auf.
- **Telefon:** langes Drücken auf eine Aufgabe (eine halbe Sekunde, ohne den Finger zu bewegen) beginnt die Auswahl
  mit ihr; **Auswählen** bleibt. Die Leiste ist unten, mit der Hauptaktion (**Als Nächstes erledigen**, sonst die
  erste Aktion, die etwas ändert) und **Weitere ▾**: ein Blatt am unteren Rand mit der Anzahl der ausgewählten und den
  übrigen Aktionen; nicht verfügbare sind grau mit Grund, **Aufgeben…** in der Farbe der Gefahr. Auf dem Telefon im
  Querformat ist die Leiste eine Zeile.
- **Grenzen:**
  - die Auswahl übersteht das Erneuern der Warteschlange; eine Aufgabe, die aus der Warteschlange verschwunden ist,
    fällt aus der Auswahl. Sie endet mit **Fertig**, dem Schließen der Übersicht oder dem Ende des Verfolgens;
  - das eigene Fenster der Übersicht ([S4.1.6](#S4.1.6)) hat eine eigene Auswahl und schreibt über das Hauptfenster;
  - im Beispiel ist **Auswählen** nicht verfügbar.
- **Bedienung:** App: **Forschungsübersicht → Warteschlange → Auswählen**. Terminal: `strom task bulk next|last|default|park|
  drop|wake T… T…`, `strom task bulk restore` ([R2.3.1](R2-lines-and-queue.md#R2.3.1)).
- **Gilt seit:** App 3.38.0; eine Änderung und ein Rückgängig mit Forschung 1.43.0

<!-- zdroj: app:20d0e97d, fd0ce865, c2f20d88 src/ui/queue-pick-ui.ts (Vybrat/Hotovo, Shift rozsah, mezerník, ↑/↓, pickAll/pickAllShown, queuePickAll do 300, queuePickOutside + pickOutsideClear, actLabel pořadí, bulkWhy*, bulkNoState, bulkDropTitle/Text, runQueueBulkWrites, bulkSaving + bulkStop, bulkDone, bulkSkipped*, bulkFailed, bulkPartial, bulkBridgeLost + dirRetry, Zpět undoQueueBulkWrites bulkReverting/Reverted/RevertedPart; dlouhý stisk 500 ms, pohyb > 8 px, Další ▾ list), src/research-queue-bulk.ts QUEUE_BULK_FEATURE (POST /queue {do, tasks[]} po 500; restore {was}) · strings.ts history.pick, pickDone, pickAll, pickAllShown, picked, pickClear, pickOutsideClear, history.taskWake, live.queuePick*, bulk* · research:c46f167c src/commands/tasks.ts task bulk, src/core/live.ts POST /queue (jeden commit), BRIDGE_FEATURES queue.bulk · 04c655e5 restore {state, until?, reason?, by?} · dirigent:spec/180 K1.1–K1.6 -->

<!-- zdroj: dirigent:spec/065-spolehlivost-a-znovu-overeni K7.4 · app:53ef9cbe src/ui/queue-kind-ui.ts (queueKindChips: jen druhy s úkolem v pevném pořadí, vybraný i s 0; queueKindRow aria-pressed, ×, taskKindClear; volba pro bridge.base) · src/research-link.ts QUEUE_KIND_FEATURE queue.kind, QUEUE_TASK_KINDS · src/research-queue-pages.ts (kind= s linií, větví a q) · src/ui/research-ui.ts queueSearchInKind, queueSearchNoneKind, queueSearchAllKinds · src/ui/verify-person-ui.ts verifyRowsHtml (pendingQueue, bez značky), showOverviewQueueKind('verify') · strings.ts live.taskKinds, taskKindLabel, taskKindClear, queueSearchFound, verify.pendingQueue · research:7116bb60 src/core/taskkind.ts, GET /queue?kind=, queueCounts.kind · CHANGELOG.cs.md 3.31.0 · sčítání: app:6edc7dc7 src/research-link.ts QUEUE_TASK_KINDS (census za records), CENSUS_FEATURE · domy: app:8c0888c5 (v3.33.0) QUEUE_TASK_KINDS house, research:cc83c7f4 (1.38.0) taskkind.ts house · pokyny: app:ad159e8c…ffb56015 QUEUE_TASK_KINDS instruction za verify, strings.ts live.taskKinds.instruction, research:7520279b taskkind.ts instruction · src/research-queue-pages.ts queuePageQuery (kind=census jen s funkcí census, other + known=census) · strings.ts live.taskKinds.census · research:c7b117cd src/core/taskkind.ts (census, KINDS_065, kindMatches known) -->

<a id="S4.3"></a>
## S4.3 Linien in der App

Die Übersicht zeigt die Linien der Forschung ([R2.1](R2-lines-and-queue.md#R2.1)): was auf welche wartet und wie weit
sie gekommen ist. In App 3.21.2 werden Linien nur gelesen; jede Änderung wird im Terminal der Forschung bestätigt.

- **Grenzen:**
  - Den Abschnitt **Richtungen · N aktiv** gibt es nur bei zwei und mehr Linien oder bei einer Linie, wenn auch
    Arbeit außerhalb von ihr läuft (Zeile **Außerhalb der Richtungen**). Pausierte und beendete Linien sind unter
    **Pausiert und beendet · N** zugeklappt.
  - Zeile einer Linie: Art (↑ Vorfahren, ↓ Nachkommen, ⌕ Frage), Name, Person, Zahl der Aufgaben und was auf
    Bearbeitung wartet. Eine Linie ohne Arbeit hat **Nichts offen, sie kann beendet werden.**
  - Detail einer Linie: bekannte Vorfahren nach Generationen, wann zuletzt an ihr gearbeitet wurde, **An dieser
    Richtung arbeiten** (Gespräch mit dem Agenten, nicht im Strom-Archiv) und **Im Stammbaum zeigen**.
  - Menü **Aktionen der Richtung**: **Pausieren**, **Beenden**, **Neu starten**. Jede öffnet das Terminal, das sagt,
    was geschieht,
    und nach dem Grund fragt ([R2.1.2](R2-lines-and-queue.md#R2.1.2)).
  - Auf dem Telefon fehlt das Menü: **Nichts offen · beenden in der Forschung am Computer**.
  - Mit zwei und mehr Linien teilt das Panel die Arbeit nach Linien, und eine Linie lässt sich wählen; nach ihr wird
    die Warteschlange gefiltert.
- **Bedienung:** App: **Forschungsübersicht → Richtungen**, bei der Linie **⋯**.
- **Gilt seit:** App 3.5.0 (Forschung 1.8.0). Teilung des Panels nach Linien seit 3.13.1.
- **Ab App 3.22.0:** mit der Forschung 1.26.0 werden Linien direkt in der App geändert ([S4.3.1](#S4.3.1)). Die
  Zeile einer Linie zeigt, woran gerade gearbeitet wird (**Jetzt: …**), und die Grenzen (**bis N Generationen**,
  **vor …** (Jahr); bei einer pausierten Linie nicht). Das Detail einer Linie sagt, was die Linie in den letzten Tagen
  gefunden hat (**Letzte N Tage:** Sitzungen, Personen, Quellen); die Personen zeigt es im Stammbaum. Beendete
  Linien sind am Ende zugeklappt (**Beendet · N**). In einem schmalen Fenster und auf dem Telefon ist die Übersicht
  ein Blatt: statt des Griffs für die Reihenfolge Pfeile ▲▼.
- **Ab App 3.31.0 mit Forschung 1.36.0:** jede Richtung kann einen eigenen Agenten bekommen, **Agent auf diese
  Richtung ansetzen** ([S4.3.3](#S4.3.3)). Die Zeile einer Richtung mit eigenem Lauf sagt „Agent arbeitet: Claude“ mit
  dem Link **In Jetzt ›**, der **Jetzt** aufklappt und den Block des Laufs hervorhebt ([S4.1.8](#S4.1.8)). Das
  Gespräch **An dieser Richtung arbeiten** hat den Hinweis „Gespräch mit dem Agenten über die Richtung im Terminal“.
- **Ab App 3.33.0 mit Forschung 1.38.0:** wenn die Forschung bei den wartenden Einträgen ihre Richtung nennt, ist
  die Zahl in der Zeile einer Richtung ein Link („2 wartet auf Antwort ›“, auch im schmalen Fenster und auf dem
  Telefon). Er öffnet **Wartet auf Bearbeitung**, eingegrenzt auf diese Richtung ([S4.4](#S4.4)). Ohne Einträge
  dieser Richtung oder mit einer älteren Forschung ist die Zahl wie bisher Text.
- **Mit Forschung 1.49.0:** eine Richtung der Nachkommen oder einer Frage zählt weniger Aufgaben: sie nimmt nur die
  Aufgaben ihrer eigenen Personen und von den Aufgaben zu Häusern, Büchern, Quellen und Orten die, die ihnen dienen
  ([R2.1.3](R2-lines-and-queue.md#R2.1.3)). Bei einer Richtung der Nachkommen kommen Suchen hinzu, die die Forschung
  selbst vorgeschlagen hat ([R2.1.6](R2-lines-and-queue.md#R2.1.6)).
- **Ab App 3.44.0:** mit Forschung 1.49.0 hat eine Richtung das Feld **Eigene Notiz**: „Nur für Menschen: Der Agent
  bekommt sie nicht, und sie bleibt in der Forschung.“ ([R2.1.7](R2-lines-and-queue.md#R2.1.7)). Rückgängig nimmt ihre
  Änderung zurück.

<!-- zdroj 3.44.0: app:a1fc646c7 · research:3820c7df -->
<!-- zdroj: app:e4360924 src/ui/research-directions-ui.ts directionWaitingEl (scopedWaiting kind line → odkaz dirWaitingOpen, jinak dirWaiting), openWaitingScope · src/research-waiting.ts WaitingScope, scopedWaiting (w.research) · strings.ts live.dirWaitingOpen, dirWaiting · research:1bc0d87c src/core/waiting.ts (research u položky) -->
<!-- zdroj: app:v3.21.2 src/ui/research-directions-ui.ts:156 linesMulti, :350-353 appendOverviewDirections, :385 canDo, :528 dirWork · strings.ts live.dirTitle, live.dirOutside, live.dirInactive, live.dirWork · research:v1.25.2 assets/lang/cs.json ui.link.what.direction.pause/done/resume · 3.22.0: research-directions-ui.ts:703 dirEnded, :852 dirNow, :878 dirFoundIn, :720 sheet; strings.ts live.dirLimitGen, dirLimitBefore, dirFound* -->

<a id="S4.3.1"></a>
### S4.3.1 Verwaltung der Linien aus der App

Mit einer Forschung, die das kann, schreibt die App Änderungen der Linien direkt über die Brücke. Das Terminal öffnet
sich nicht, und nichts wird bezahlt.

- **Grenzen:**
  - **+ Neue Richtung** (Formular **Neue Richtung**: **Art** Vorfahren / Nachkommen / Frage, **Person**, **Frage**
    oder **Was über die Person bekannt ist (für den Agenten)**, **Name**, **Begrenzen…**). **Frage** gibt es nur bei der
    Art Frage, dort ist sie erforderlich; bei Vorfahren und Nachkommen steht an ihrer Stelle **Was über die Person bekannt
    ist (für den Agenten)**. Beim Wechsel der Art bleibt der geschriebene Text erhalten (bis App 3.41.0 hatte jede Art
    eine Frage, bei Vorfahren und Nachkommen optional). Das Anlegen kostet nichts, und der Agent beginnt mit der Linie beim nächsten Lauf. Eine
    neue Linie kommt ans Ende der Reihenfolge.
  - **Bearbeiten**: Art und Person lassen sich nicht ändern (eine andere Person = eine neue Linie). Die Änderung gilt
    ab der nächsten Wahl einer Aufgabe.
  - Reihenfolge der Linien: durch Ziehen, mit Pfeilen oder **An den Anfang**. Unter der Liste steht, wie die
    Forschung die Reihenfolge nimmt: **Die Forschung widmet sich am meisten den oberen Richtungen; die anderen laufen
    weiter.** oder **Die Forschung nimmt die Richtungen der Reihe nach.**
  - **Pausieren** und **Neu starten** lassen sich zurücknehmen (**Rückgängig**). **Beenden…** fragt nach und nimmt
    einen freiwilligen Grund.
  - Gibt es dieselbe Linie schon, sagt das Formular das (**Die Richtung … läuft bereits.**) und bietet **Anzeigen**
    oder **Trotzdem anlegen** an.
  - **Vorfahren suchen** und **Nachkommen suchen** bei einer Person öffnen dieses Formular.
  - Nur zum Lesen: im Strom-Archiv (**Archiv: Richtungen nur zum Lesen.**), auf dem Telefon (**Richtungen lassen
    sich in Strom auf dem Computer ändern, auf dem die Forschung läuft.**) und wenn die Forschung nicht läuft (**Die
    Forschung läuft nicht. Richtungen lassen sich ändern, sobald sie läuft.**).
  - Forschung älter als 1.26.0: die Aktionen bleiben im Terminal (**Die Forschung steuert Richtungen aus der App ab
    Version 1.26.0.**).
  - Lehnt die Forschung das Schreiben ab (zum Beispiel weil sie beschäftigt ist), ändert die App nichts und bietet
    **Erneut versuchen** an.
- **Bedienung:** App: **Forschungsübersicht → Richtungen**, **+ Neue Richtung**, bei der Linie **⋯**; Menü der
  Person **Forschung ›**.
- **Gilt seit:** App 3.22.0 (Forschung 1.26.0)
- **Ab App 3.31.0 mit Forschung 1.36.0:** eine neue Richtung innerhalb einer weiteren Richtung
  ([R2.1.5](R2-lines-and-queue.md#R2.1.5)): das Formular **Neue Richtung** sagt „Die neue Richtung liegt innerhalb der
  Richtung Vorfahren von Jan Horák. Die Personen darin bleiben auch in der weiteren Richtung.“ und bietet angehakt
  „7 offene Aufgaben aus der Richtung Vorfahren von Jan Horák hierher übernehmen (zu den Personen dieser Richtung)“
  (bei mehreren weiteren Richtungen „aus den weiteren Richtungen“). Nach dem Anlegen mit Übernahme bleibt 10 s die
  Meldung „Richtung angelegt. 7 Aufgaben übernommen.“ mit **Übernahme rückgängig** und **An dieser Richtung
  arbeiten**. **Übernahme rückgängig** (**Wird rückgängig gemacht…**) macht nur die Übernahme rückgängig, die Richtung
  bleibt: „Übernahme rückgängig gemacht · 7 Aufgaben zurück in der weiteren Richtung“; haben sich die Aufgaben
  inzwischen geändert, **Nichts rückgängig zu machen.** Ohne Übernahme (Feld nicht angehakt, nichts zu übernehmen,
  ältere Forschung) ist die Meldung wie bisher; auf dem Telefon ohne **An dieser Richtung arbeiten**.
- **Ab App 3.33.0:** in der Auswahl **Person** (**Ergebnisse**, **Fokus**, **Zuletzt**) bekommt eine Zeile ohne
  Jahre oder mit einem Namen, den auch eine andere Zeile hat, unter dem Namen eine graue Zeile, wer das ist. Versucht
  wird der Reihe nach: die Eltern („Sohn von …“, „Tochter von …“), ein Partner („⚭ …“), Geburtsort, Wohnort oder
  Beruf und zuletzt die Generation vom Fokus („Generation −2“, „Fokusgeneration“). In einer Gruppe gleichen Namens ist
  es die erste Angabe, die keine andere Zeile der Gruppe hat; gibt es keine, die erste bekannte, und ohne Angaben
  „keine weiteren Angaben“. Nur Angaben, die der Baum schon zeigt; eine lange Zeile wird gekürzt und steht ganz im
  Tooltip.

<!-- zdroj (pole podle druhu): app:145cba1b src/ui/direction-form-ui.ts (asks, known), src/direction-form.ts switchKindTexts · strings.ts live.dirKnown, dirQuestionRequired -->
<!-- zdroj: app:HEAD src/ui/research-directions-ui.ts:372 DIRECTIONS_WRITE_SINCE, :628 · src/research-directions-write.ts createDirection, editDirection, setDirectionState, writeDirectionOrder · src/ui/research-actions-ui.ts:1015-1024, :1067 openDirectionForm · strings.ts live.dirNew, dirFormNew, dirFree, dirEditFree, dirLocked, dirOrderWeight, dirOrderStrict, dirArchive, dirPhoneOnly, dirBridgeDown, dirOldResearch, dirBusy, dirRetry, dirDupActive, dirShowIt, dirAnyway · research:src/core/live.ts /directions · 3.33.0: app:878ea5e8 src/person-disambiguation.ts personHints, hintLine, generationsFrom · src/ui/direction-form-ui.ts renderDirectionFormPicks · strings.ts personPicker.distJob, distGeneration, distChild, distNone -->

<a id="S4.3.2"></a>
### S4.3.2 Arbeit außerhalb der Linien nach Zweigen

Bei zwei und mehr Linien zeigt die Übersicht die Arbeit außerhalb der Linien nach Zweigen. Die Optionen aus
[R2.3](R2-lines-and-queue.md#R2.3) und [R2.3.1](R2-lines-and-queue.md#R2.3.1) lassen sich direkt aus der App
einstellen.

- **Grenzen:**
  - Für die ganze Forschung: **Wie Arbeit außerhalb der Richtungen übernommen wird**: **Ab und zu**, **Am Ende**,
    **Wie üblich**, **Nie**.
  - Zeile eines Zweigs: Person des Zweigs, Bezug zur Linie (**bei der Richtung …**), Zahl der Aufgaben, **wächst**,
    **eigene Wahl**.
  - Ein Klick auf einen Zweig zeigt seine ersten Aufgaben mit dem Platz in der Warteschlange (**In der Warteschlange ·
    die ersten K von N**, **I. in der Warteschlange**) und den Link **Alle N Aufgaben in der Warteschlange
    ›**. Stehen die Aufgaben des Zweigs hinter dem geladenen Teil der Warteschlange: **Die Aufgaben des Zweigs stehen
    weiter hinten in der Warteschlange (N).**
  - Für einen Zweig: **Übernommen:** **Ab und zu** / **Am Ende** / **Wie üblich** (die Wahl der Forschung hat
    **(Standard)**), **Zur Richtung … hinzufügen** (die nächste Linie zuerst), **Richtung aus diesem Zweig
    anlegen**, **Nicht erforschen** (die Aufgaben verlassen die Warteschlange, nichts wird gelöscht), **Auf Standard
    zurücksetzen**. Nicht erforschte Zweige stehen beisammen (**Nicht erforscht · N Zweige**).
  - Fragen zu wachsenden Zweigen ([R2.3.2](R2-lines-and-queue.md#R2.3.2)) stehen in **Wartet auf Bearbeitung**:
    einer Linie hinzufügen (bei einer pausierten Linie **Zur Richtung … (pausiert) hinzufügen**), eine Linie
    anlegen, **So lassen**, nicht erforschen. Ohne Antwort wird der Zweig weiter wie bisher übernommen.
  - Fenster **Forschung für diesen Stammbaum…**, Gruppe **Arbeit außerhalb der Richtungen**: die Wahl für die ganze
    Forschung (**Ab und zu**: „Etwa 1 Aufgabe außerhalb der Richtungen auf K Aufgaben der Richtungen.“),
    **Richtungen für wachsende Zweige vorschlagen**, **Zweige mit eigener Wahl** und Aufgaben mit manueller
    Reihenfolge. Ab App 3.27.0 sagt die Einleitung der Gruppe, was einer Richtung hilft und immer mit ihr geht: „eine
    Frage der Richtung, Personen an jemanden in ihr oder an dessen Partner anbinden, ein vom Agenten genannter
    Grund“ ([R2.3](R2-lines-and-queue.md#R2.3)).
  - Die Wahl der Forschung neben der Überschrift **Außerhalb der Richtungen** (z. B. „am Ende“) öffnet **Forschung
    für diesen Stammbaum…** bei der Gruppe **Arbeit außerhalb der Richtungen** mit der gewählten Karte, auch ohne
    Verfolgen und aus dem eigenen Fenster der Übersicht (der Dialog öffnet sich im Hauptfenster). Beim Strom-Archiv
    und bei einer Forschung, die auf ihren Agenten wartet, gibt es diese Gruppe nicht, und die Wahl ist nur Text. Die
    Marke eines Zweigs ist kein Link: Sie klappt den Zweig auf wie sein ganzer Kopf.
- **Bedienung:** App: **Forschungsübersicht**, Abschnitt der Arbeit außerhalb der Linien, beim Zweig **⋯** (**Optionen
  des Zweigs**); **Forschung für diesen Stammbaum…**.
- **Gilt seit:** App 3.22.0 (Forschung 1.26.0); die Wahl neben **Außerhalb der Richtungen** ohne Verfolgen und aus
  dem Fenster der Übersicht seit App 3.29.0

<!-- zdroj: app:HEAD src/ui/research-offline-ui.ts:3, :104 (caps.offLineBranches, ≥2 linie) · src/research-directions-write.ts setBranchMode, setOffLineTree, answerBranchWaiting · strings.ts live.offModeLink, live.offModeCap, live.branchAddPick, live.branchCreate, live.branchNever, live.branchReset · research-offline-ui.ts:202-228 growingBranchLine, :542 branch choices, :680 branchQueueBeyond, :740 pick · strings.ts live.dirNear, branchGrows, branchOwnChoice, branchQueueHead, branchQueuePos, branchAllTasks, branchTaken, branchDefaultTag, branchAdd(Paused), branchNeverGroup, waitBranchLeave, waitBranchHint, setOutTitle, setOutOcc, setSuggest, setOwnChoice, setManualTasks, menu treeSettings · spec 038 K7 · 3.27.0: strings.ts live.setOutIntro (app 4e4f6d8c, spec 036 K1.8) · 3.29.0: app:70d50162 research-offline-ui.ts openOffLineSettings bez sledování (prohlížený strom), overview-window offline-settings → hlavní okno · 0a00fb2b research-tree-settings-ui.ts offLineSettingsOffered (archiv, čeká na agenta: text, ne odkaz) -->

<a id="S4.3.3"></a>
### S4.3.3 Agent auf diese Richtung ansetzen

Bei jeder aktiven Richtung lässt sich ein eigener Lauf anfordern: ein Agent, der nur die Aufgaben dieser Richtung
nimmt ([R7.10](R7-when-the-agent-works.md#R7.10)). Die App startet nichts: sie öffnet das Terminal der Forschung in
einem neuen Fenster, und dieses startet den Lauf ([R7.10.4](R7-when-the-agent-works.md#R7.10.4)). Die Arbeit des
Agenten verbraucht das KI-Abonnement.

- **Wo:** Detail der Richtung, Schaltfläche **Agent auf diese Richtung ansetzen** (Marke KI und Terminal) mit dem Satz
  „Der Agent nimmt die Aufgaben dieser Richtung selbst (7 in der Warteschlange), in einem neuen Terminalfenster.“;
  Menü **⋯** bei der Richtung, der Punkt vor **An dieser Richtung arbeiten** (Hinweis „Der Agent nimmt die Aufgaben
  der Richtung selbst“).
- **Richtung mit Lauf:** im Detail statt der Schaltfläche „● Agent arbeitet · Claude · seit 10:42“ und **In
  Jetzt ›**; im Menü fehlt der Punkt. Ein zweiter Lauf derselben Richtung ist nicht möglich.
- **Wenn es nicht geht:** Schaltfläche und Punkt bleiben, nicht verfügbar, mit dem Grund:
  - „Die Richtung ist pausiert.“ (daneben bleibt **Neu starten**);
  - „In der Warteschlange der Richtung ist nichts.“;
  - „Es arbeiten 3 Agenten, mehr erlauben die Einstellungen nicht.“ mit **Einstellungen ›** ([S4.4.12](#S4.4.12));
  - „Auf diesem Computer ist kein Agent installiert, den die Forschung starten kann.“;
  - „Am Stammbaum arbeitet ein Agent, den eine ältere Forschungsversion gestartet hat; daneben startet kein Agent der
    Richtung. Das geht, sobald er fertig ist.“;
  - sonst „Ein Agent lässt sich jetzt nicht auf diese Richtung ansetzen.“
  Bei einer beendeten Richtung fehlt die Aktion.
- **Dialog Agent auf Richtung ansetzen:** in der Überschrift Zeichen, Name und Nummer der Richtung.
  - **Agent** (nur wenn die Forschung zwei und mehr Agenten kennt): Wahl des Agenten, der Standardagent mit
    „(Standard)“, darunter „Die Wahl bleibt für diese Richtung gespeichert.“ Vorgewählt ist der Agent, mit dem die
    Richtung zuletzt lief, sonst der Standardagent der Forschung;
  - **Automatisch** („Der Agent nimmt eine Aufgabe dieser Richtung nach der anderen, solange das Abo-Limit es
    erlaubt.“) oder **Nur 5 Aufgaben**, **Als Erstes kommt** und **Weitere (n)** wie in [S4.2.3](#S4.2.3), nur aus der
    Warteschlange der Richtung; darunter „und 12 weitere Aufgaben der Richtung in der Warteschlange“;
  - wenn schon ein Lauf arbeitet: „Es arbeitet bereits 1 Agent. Die Abo-Nutzung summiert sich.“ Das blockiert nichts;
  - **Abbrechen** und **Starten** (Marke KI und Terminal) mit dem Satz „Der Agent beginnt in einem neuen
    Terminalfenster. Die Arbeit stoppt Strg-C in dessen Fenster oder „Abschließen und beenden“ im Bereich Jetzt.“
    Wird die Richtung inzwischen blockiert, ist **Starten** mit dem Grund nicht verfügbar.
- **Nach Starten:** **Jetzt** zeigt sofort „Wird gestartet… · Vorfahren von Jan Horák (G0002)“ mit „Der Agent startet
  in einem neuen Terminalfenster der Forschung.“; ohne Antwort innerhalb von 30 s „Lauf der Richtung nicht
  gestartet? · Vorfahren von Jan Horák“ mit **Erneut versuchen** wie in [S4.2.3](#S4.2.3).
- **Grenzen:** nur bei einer Forschung, die Läufe von Linien kann, mit einer Brücke, die antwortet, und mit einem
  Agenten; nicht im Strom-Archiv, nicht in einer Forschung, die auf einen Agenten wartet, und nicht auf dem Telefon
  (dort werden Läufe nur gezeigt, [S4.1.8](#S4.1.8)).
- **Bedienung:** App: **Forschungsübersicht → Richtungen**, Detail der Richtung oder **⋯**. Terminal: `strom run
  --research G…`, Menü **Den Agenten allein arbeiten lassen** ([R7.10](R7-when-the-agent-works.md#R7.10)).
- **Gilt seit:** App 3.31.0 (Forschung 1.36.0)
- **Ab App 3.33.0 mit Forschung 1.38.0:** eine Richtung mit leerer Warteschlange, deren Aufgaben in **Wartet auf
  Bearbeitung** warten, sagt statt „In der Warteschlange der Richtung ist nichts.“, warum sie steht: „Richtung steht:
  3 Aufgaben warten auf Bearbeitung ›“, warten alle auf Bilder, „Richtung steht: 3 Aufgaben warten auf Bilder ›“. Im
  Detail der Richtung ist das ein Link in **Wartet auf Bearbeitung**, eingegrenzt auf diese Richtung ([S4.4](#S4.4));
  im Menü **⋯** steht es als Grund beim nicht verfügbaren Eintrag. Im schmalen Fenster und auf dem Telefon (die
  Übersicht als Blatt) hat das Detail diese Aktion nicht.
- **Ab App 3.38.0 (Forschung 1.43.0):** der Block **Agent** im Dialog ist derselbe wie in **An der Warteschlange
  arbeiten** ([S4.2.3](#S4.2.3)): Standard-Agent, Modell und Gründlichkeit der Forschung, **Ändern** nur für diesen
  Lauf. Bei der Richtung wird nichts gespeichert; den Satz „Die Wahl bleibt für diese Richtung gespeichert.“ gibt es
  nicht. Zeile und Detail einer Richtung mit Lauf nennen Agent und Modell („● Agent arbeitet: Codex · gpt-6 · seit
  10:42“), das Detail auch das Etikett **einmalig**. Mit einer älteren Forschung ist der Dialog wie bisher.

<!-- zdroj: app:e4360924 src/ui/research-directions-ui.ts lineRunOffer (block empty + scopedWaiting kind line → held s waiting; waitingForImages → lineRunStandsImages), lineRunControl (odkaz research-direction__run-waiting → openWaitingScope) · strings.ts live.lineRunStands, lineRunStandsImages · e2e/live-runs.spec.ts -->
<!-- zdroj: app:4de0835a src/ui/research-directions-ui.ts (managedDirectionDetail blok běhu, openManagedDirectionMenu položka před dirWork, managedDirectionMeta lineRunWorkingMeta + lineRunInNow, lineRunWhy) · src/research-runs.ts lineRunBlock (ended, running, canStart/why z mostu, paused > empty > limit), atRunLimit · src/ui/queue-work-dialog.ts showLineRunDialog, syncLineRunDialog (lineRunKicker, lineRunAgent, lineRunAgentDefault, lineRunAgentKept, lineRunAutoHint, lineRunRest, runsAddUp, lineRunStart, lineRunConfirm) · beginRunWork (work?research=G&agent=), lineRunStarting, lineRunStartingSub, lineRunNotStarted · strings.ts live.lineRun*, runsLimitReached, runsSettingsLink, dirWorkHint · app:docs/ZADANI_DEV_beh-po-liniich.md §1, §2, Kolo 2 B · dirigent:spec/126 K2.1, K2.2, K2.4, K2.7, K2.8 · research: researches[].run/canStart/why/agent, agents[] -->

<a id="S4.3.4"></a>
### S4.3.4 Vorgeschlagene Richtungen

Am Ende des Abschnitts **Richtungen** in der **Forschungsübersicht** steht eine eingeklappte Zeile **Vorgeschlagene
Richtungen (N)** mit den Vorschlägen der Forschung ([R2.3.3](R2-lines-and-queue.md#R2.3.3)): „Die Forschung schlägt
sie aus den Daten des Stammbaums vor, wo keine Richtung hinführt. Das Anlegen kostet nichts.“ Jeder Vorschlag hat die
Art (Vorfahren oder Nachkommen), die Person mit Jahren, warum („3 Vorfahren ohne Eltern, Generationen 4–6“, „Zweig
außerhalb der Richtungen: 12 Aufgaben, +6 Personen“) und eine Schätzung („etwa 5 Aufgaben“).

| Aktion | Was sie tut |
|---|---|
| **Anlegen** | legt die Richtung aus dem Vorschlag an; eine Blase mit **An dieser Richtung arbeiten** |
| **Bearbeiten und anlegen…** | öffnet das Formular der neuen Richtung, ausgefüllt aus dem Vorschlag („Aus dem Vorschlag: …“) |
| **✕** (**Vorschlag schließen**) | schließt den Vorschlag sofort, Blase „Vorschlag geschlossen. Er kommt nur wieder, wenn sich im Zweig etwas ändert.“ mit **Rückgängig** |
| **Alle anlegen…** | eine Vorschau („3 Richtungen werden am Ende der Reihenfolge angelegt:“, eine Richtung, die schon läuft, „wird übersprungen“), dann die Richtungen eine nach der anderen; ohne **Rückgängig** |

- **Grenzen:**
  - **Geschlossen (N)** unter der Liste: „Ein geschlossener Vorschlag kommt frühestens nach 30 Tagen von selbst
    wieder, und nur bei einer großen Änderung im Zweig (doppelt so viele Vorfahren ohne Eltern oder Aufgaben, eine
    neue Generation).“; **Zurück zu den Vorschlägen** holt ihn sofort zurück. Ein Vorschlag, der von selbst
    wiederkam, hat sein Warum („seit dem Schließen: +2 Vorfahren ohne Eltern“).
  - Der Vorschlag eines Zweigs ist derselbe Vorschlag wie in **Wartet auf Bearbeitung** ([S4.3.2](#S4.3.2)): was an
    einer Stelle entschieden wird, verschwindet an der anderen; **Rückgängig** holt beide zurück.
  - Eine Richtung, die es schon gibt: „Die Richtung wurde nicht angelegt.“ mit **Anzeigen**. Ein Vorschlag, der
    inzwischen nicht mehr gilt: „Der Vorschlag gilt nicht mehr: der Stammbaum hat sich inzwischen geändert.“ Eine
    teilweise Ablehnung von **Alle anlegen…** bleibt im Fenster mit der Liste der nicht angelegten.
  - Ohne Vorschläge und im Archiv gibt es die Zeile nicht. Läuft die Brücke nicht, bleiben die letzten Vorschläge zum
    Lesen („Stand 14:05“), ohne Aktionen und ohne **Alle anlegen…**.
  - Telefon: **Anlegen** und das Blatt **⋯** (**Bearbeiten und anlegen…**, **Vorschlag schließen**, **Im Stammbaum
    zeigen**); ein Gerät, das keine Richtungen anlegen darf, liest die Vorschläge nur.
- **Bedienung:** **Forschungsübersicht › Richtungen › Vorgeschlagene Richtungen (N)** · Terminal `strom research
  suggest` ([R2.3.3](R2-lines-and-queue.md#R2.3.3)).
- **Gilt seit:** App 3.39.0 (Forschung 1.44.0)

<!-- zdroj: app:5997b4fe src/research-suggest.ts (/status.suggest, directions.suggest, nejvýš 5, POST directions/suggest/<S…>, ?closed=1) · deb0e4a1, 2bb2aa97, 1039053e, f2b3996e src/ui/research-directions-ui.ts · strings.ts directions.sugRow, sugIntro, sugWhyOpen, sugWhyBranch, sugEstimate, sugCreate, sugEditCreate, sugClose, sugFrom, sugToastClosed, sugGone, sugClosed, sugClosedNote, sugReopen, sugBack*, sugAll*, sugAsOf, sugCloseItem, dirNotCreated · app:ee8531f4 · CHANGELOG.cs.md 3.39.0 „Navržené linie“ · dirigent:spec/183 -->

<a id="S4.4"></a>
## S4.4 Wartet auf Bearbeitung in der App

Panel und Übersicht zeigen dieselbe Liste wie die Forschung ([R6.1](R6-awaiting-action.md#R6.1)). Was sich in der App
erledigen lässt und was nur in der Forschung, sagt [R6.5](R6-awaiting-action.md#R6.5).

- **Grenzen:** unter der Liste steht, wo geantwortet wird: **Geantwortet wird in der Forschung. Der Stammbaum
  aktualisiert sich danach selbst.**, bei Fragen zu Orten **Fragen zu Orten werden hier beantwortet.**, bei beidem
  **Fragen zu Orten werden hier beantwortet, die übrigen in der Forschung.** Einträge nur für das Terminal bekommt die
  App nicht ([R6.1.1](R6-awaiting-action.md#R6.1.1)).
- **Vom Stammbaum aus:** das Kärtchen einer Person, auf die etwas wartet, hat die Marke **!** (Popup: **Klick:
  antworten**). Ein Klick darauf und der Eintrag **Antworten · N wartend** im Menü der Person tun dasselbe:
  - wartet auf die Person ein Eintrag, öffnet sich seine Antwort wie mit der Schaltfläche in seiner Zeile im Panel;
  - warten mehrere, öffnet sich das Panel im Abschnitt **Wartet auf Bearbeitung** mit den Einträgen der Person oben,
    hervorgehoben. Auf dem Telefon, bei eingeklapptem oder ausgeblendetem Abschnitt und bei geöffneter Übersicht
    werden sie in der **Forschungsübersicht** hervorgehoben;
  - lässt sich hier auf keinen Eintrag der Person antworten (auch nicht auf einen einzigen), öffnet sich das Panel
    trotzdem, und unter jedem Eintrag steht **Hier ist keine Antwort möglich: Geantwortet wird in der Forschung, auf
    dem Computer, auf dem sie installiert ist.** Ein Klick bleibt nie ohne Reaktion;
  - eine neue Version einer Erzählung öffnet den Vergleich;
  - auf einem Touch-Gerät hat das Menü der Person statt **Antworten · N wartend** den Eintrag **Wartet auf Erledigung
    · N ›**: er hebt die Einträge der Person hervor, geantwortet wird aus ihren Zeilen.
  - hat das Kärtchen zwei oder drei Marken, bietet ein Klick an, was sich öffnen soll ([S4.4.1](#S4.4.1)).
- **Hypothesen:** mit einer Forschung, die sie in der App entscheiden lässt, stehen Hypothesen zu entscheiden in
  der Gruppe **Hypothesen zu entscheiden** (Chip **Entscheidungen**), auch mit dem Annehmen der Vorschläge des Agenten auf einmal
  ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)).
- **App neuer als 3.41.0:** ein Widerspruch aus einer Änderung in der App lässt sich direkt in der Zeile entscheiden:
  sie zeigt beide Werte und die Schaltflächen **Aus der App behalten** und **Aus der Forschung übernehmen**. Das gilt
  in der Forschungsübersicht, im Panel, im eigenen Fenster und auch auf dem Telefon.
- **Bedienung:** App: Panel, Abschnitt **Wartet auf Bearbeitung**; Menü **Forschung → Wartet auf Bearbeitung**; die
  Marke **!** auf dem Kärtchen und **Antworten · N wartend** im Menü der Person.
- **Gilt seit:** App 3.4.0. Fragen zu Orten seit Forschung 1.25.0. Die Marke **!** und **Antworten · N wartend** so
  seit App 3.26.0. Hypothesen seit App 3.27.0 mit Forschung 1.31.0. Mehrere Marken auf dem Kärtchen seit App 3.27.0
  ([S4.4.1](#S4.4.1)).
- **Ab App 3.28.0:** in der **Forschungsübersicht** hat der Abschnitt ab 10 Einträgen ein Suchfeld ([S4.4.2](#S4.4.2)).
- **Ab App 3.37.0 (Forschung 1.42.0):** mit einer Forschung, die sie der App sendet, stehen unter dem Chip
  **Entscheidungen** auch Widersprüche aus Änderungen. Eine gekoppelte App entscheidet Widersprüche und Hypothesen
  direkt in der Zeile oder mehrere auf einmal: Kontrollkästchen, **Alle Widersprüche auswählen** / **Alle
  Hypothesen auswählen**, die Wahl für die Auswahl, eine freiwillige **Begründung** und **Entscheiden**
  ([R5.6.4](R5-conflicts.md#R5.6.4)).
- **Ab App 3.37.0 (Forschung 1.42.0):** ohne Terminal geht auch:
  - die Prüfung einer Website: im geöffneten Eintrag **Was ist dort?** mit drei Wahlmöglichkeiten, **Notiz für die
    Forschung (optional)** und **Antwort senden** (eine nicht gekoppelte App **Koppeln und senden**), im Panel, in der
    **Forschungsübersicht**, in ihrem eigenen Fenster und auf einem Gerät; nach dem Senden verschwindet der Eintrag
    ([R6.2.2](R6-awaiting-action.md#R6.2.2));
  - die vorgeschlagene Fassung einer Abschrift: **An der Quelle entscheiden** öffnet den Quellenbetrachter mit dem
    Vorschlag ([R3.4.1](R3-verification-and-citation.md#R3.4.1));
  - bei einem Widerspruch stehen die Seiten („Aus der App: … · In der Forschung: …“), bei einer Person, die nicht mehr
    im Stammbaum ist, ihr Name und Geburtsjahr ([R5.6.1](R5-conflicts.md#R5.6.1));
  - ein Widerspruch zwischen Quellen (im Strom-Archiv und in einer Forschung, die auf ihren Agenten wartet) mit den
    Angaben „… · …“ und „einzeln“ statt eines Kontrollkästchens; ein Klick öffnet seine Karte in **Was die Forschung
    weiß** ([R5.6.7](R5-conflicts.md#R5.6.7)).

  Nur mit einer Forschung, die das kann; mit einer älteren bleibt der Link ins Terminal.
- **Ab App 3.30.0:** in der **Forschungsübersicht** lässt sich der Abschnitt von den neuesten oder den ältesten
  Einträgen an ordnen ([S4.4.3](#S4.4.3)).
- **Ab App 3.30.0 mit Forschung 1.35.0:** die Einträge lassen sich nach Buch gruppieren, mit der Reihenfolge
  **Meiste Aufgaben** und dem Unterabschnitt **Schneller durch Herunterladen** ([S4.4.4](#S4.4.4), [S4.4.5](#S4.4.5));
  die Einstellungen der Bücher in **Forschung für diesen Stammbaum** ([S4.4.6](#S4.4.6)).
- **Ab App 3.30.0:** Gruppen und der geöffnete Eintrag (auch bei einer Forschung ohne Bücher):
  - jede Gruppe (Ort, Archiv, Amt, Buch) steht in einer eigenen Leiste mit dem ganzen Namen, darunter Angaben und
    Aktionen der Gruppe (beim Archiv die von **Archiv-Website ↗**, **Chat**, **Gesendet** und **Text aller
    Anfragen**, die die Forschung anbietet). Der Name bricht auf höchstens 3 Zeilen um (auf dem Telefon, im kleinen
    Panel und in einer schmalen Spalte des Fensters der Übersicht auf 4); ein längerer endet mit „…“ und dem Link
    **mehr**, der den Namen aufklappt und die Gruppe nicht einklappt (**weniger** kürzt ihn wieder). Die Einträge der
    Gruppe hängen unter der Leiste an einer senkrechten Linie. Eine Liste ohne Gruppen und die Zwischenüberschrift
    **Ohne Buch** haben keine Linie;
  - der geöffnete Eintrag zeigt seinen Text ganz und nur einmal, in seiner Zeile. Der Inhalt beginnt mit dem Block
    **Wartet auf** mit der ganzen Beschreibung des Schritts von Hand, wie die Forschung sie geschrieben hat (Adressen
    im Text sind Links). Ein Text länger als 10 Zeilen (auf dem Telefon quer 3) endet mit „…“ und **mehr** /
    **weniger**. Die zweite Zeile des Blocks, **An**, sagt, an wen die Anfrage geht. Ein Eintrag, der nur auf den
    Menschen wartet, hat keinen Block. Unter dem Block der Zustand der Bilder, Person · Richtung und die Aktionen;
  - der Text „wartet auf“ hat bis zu 1500 Zeichen (vorher schnitt ihn die App auf 120 ab). Das kleine Panel zeigt ihn
    in der Zeile auf 2 Zeilen, ganz beim Überfahren mit der Maus;
  - ein Eintrag einer Website hat im geöffneten Inhalt **Website öffnen ↗** und daneben die Adresse der Website (nicht
    auf dem Telefon);
  - ein Eintrag, der auf Bilder wartet, beginnt mit dem Block **Liefern** mit Schritten ([S4.4.7](#S4.4.7)).
- **Ab App 3.30.0 mit Forschung 1.35.0:** eine Aufgabe, deren Warten auf Bilder nicht so erfasst ist, wie strom es
  braucht, hat eine Marke und im geöffneten Eintrag eine Korrektur in einem Schritt ([S4.4.8](#S4.4.8),
  [S4.4.9](#S4.4.9)).
- **Ab App 3.32.0 mit Forschung 1.37.0:** ein Eintrag, der an den Agenten zurückgehen kann, hat die Zeile **Jetzt**
  und die Schaltfläche **Erneut über den Agenten versuchen**, die Leiste eines Archivs **Alle erneut über den Agenten
  versuchen** ([S4.4.14](#S4.4.14)).
- **Ab App 3.33.0 mit Forschung 1.38.0:** **Gesendet** fragt nach dem Tag, und ein gesendeter Eintrag hat
  **Versanddatum ändern** ([R6.7](R6-awaiting-action.md#R6.7)).
- **Ab App 3.33.0 mit Forschung 1.38.0:** was bei einer Richtung und einer Person wartet:
  - **Wartet auf Bearbeitung** lässt sich auf eine Richtung oder eine Person eingrenzen: aus der Zeile einer
    Richtung und aus „Richtung steht: … ›“ ([S4.3](#S4.3), [S4.3.3](#S4.3.3)), bei einer Person mit der Schaltfläche
    „Wartet auf Bearbeitung · 2 ›“ auf der Personenseite im Abschnitt **Für Forschende**. Über der Liste steht das
    Schild „Richtung: Vorfahren von Jan Horák ✕“ oder „Person: Jan Horák ✕“ (✕ = **Filter entfernen**);
  - die Eingrenzung gilt vor der Wahl von Art, Phase, Ort und der Suche. Sie bleibt, bis ✕ oder bis die Übersicht
    sich schließt; das Fenster der Übersicht ([S4.1.6](#S4.1.6)) übernimmt sie vom Hauptfenster. Wartet in der
    Eingrenzung nichts: „Hier wartet gerade nichts.“;
  - eine Aufgabe über mehrere Personen zählt bei jeder von ihnen: die Marke **!** auf der Karte, die Zahl in
    **Antworten · N wartend** und die Einträge der Person. Bisher nur eine Aufgabe über eine Person. Eine als
    Duplikat zusammengeführte Person zählt bei der, in die sie aufging; eine zurückgezogene Person nicht;
  - die Schaltfläche auf der Personenseite gibt es nur in der App und nur, während die Forschung live verfolgt wird.
    Sie schließt die Seite und öffnet die Übersicht mit den Einträgen der Person in beiden Phasen;
  - mit einer älteren Forschung (ohne Richtung und Personen bei den Einträgen) alles wie bisher.
- **Ab App 3.38.0:** die Marke **!** und **Antworten · N wartend** zeigen zuerst in der App, was bei der Person
  wartet. Das Terminal der Forschung öffnet erst die Schaltfläche in der Zeile des Eintrags, nie ein Klick auf **!**:
  - ein Eintrag, den die App selbst erledigt (ein Vorschlag für den Wortlaut einer Transkription, eine Frage zu einem
    Ort, eine neue Version einer Erzählung, eine aus einem Buch zurückgelegte Datei …), öffnet seine Antwort wie
    bisher;
  - alles andere geht in die **Forschungsübersicht**, wann immer die Übersicht die Forschung zeigen kann: die
    Forschung wird live verfolgt, die Übersicht ist auch ohne Verfolgen offen, oder die Brücke der Forschung antwortet
    (die Übersicht öffnet sich ohne Verfolgen, [S4.1.5](#S4.1.5));
  - ein Eintrag, auf den nur im Terminal der Forschung geantwortet wird: die **Forschungsübersicht** öffnet sich bei
    diesem Eintrag im Abschnitt **Wartet auf Bearbeitung**. Der Eintrag ist hervorgehoben, mit seinem ganzen Text und
    dem Block **Wartet auf** geöffnet und in den Sichtbereich gerollt; eine Wahl der Art, eine Suche oder eine
    Eingrenzung, die ihn verbergen würde, wird aufgehoben. Das Terminal öffnet erst **Antworten** in seiner Zeile mit
    dem Zeichen Terminal ([S4.5.1](#S4.5.1)). Bisher öffnete sich das Terminal sofort;
  - mehrere Einträge: die **Forschungsübersicht** wird mit dem Schild „Person: Jan Horák ✕“ auf die Person
    eingegrenzt. Die Orte und beide Phasen (**Zu erledigen** und **Wartet auf Antwort**) sind aufgeklappt, und alle
    Einträge der Person sind hervorgehoben, auch Aufgaben zu mehreren Personen. Bei einer Person, die die Forschung
    nicht kennt, öffnet sich das Panel wie bisher;
  - eine Frage zu einem wachsenden Zweig entscheiden die Schaltflächen in der Übersicht auch ohne Verfolgen; die
    Brücke der Forschung schreibt sie ([S4.3.2](#S4.3.2));
  - wo die Übersicht die Forschung nicht zeigen kann (die Brücke antwortet nicht und die Übersicht ist nicht offen),
    öffnet sich das Panel mit den hervorgehobenen Zeilen der Person wie bisher. Eine hervorgehobene Zeile eines
    Eintrags für das Terminal hat **Antworten** mit dem Zeichen Terminal, wo sich ein Link in die Forschung öffnen
    lässt;
  - ebenso verhalten sich das Menü der Person, **Wartet auf Erledigung · N ›** auf einem Touch-Gerät, das Telefon
    und die Marke in einem weiteren Fenster der App. Sind die **Forschungsübersicht** oder der Abschnitt **Wartet auf
    Bearbeitung** in einem eigenen Fenster, werden die Einträge dort gezeigt und hervorgehoben ([S4.1.6](#S4.1.6),
    [S4.1.12](#S4.1.12)).
- **Ab App 3.38.0 (Forschung 1.43.0):**
  - die Schaltfläche „Wartet auf Bearbeitung · 2 ›“ auf der Seite einer Person gibt es auch ohne Verfolgen, wenn die
    Brücke der Forschung auf diesem Computer antwortet: sie öffnet die Übersicht, eingegrenzt auf die Person. Eine
    Brücke, die nie geantwortet hat, gibt die Schaltfläche nicht;
  - die Chips der Abschnitte lassen sich zu mehreren wählen, und darunter steht die Zeile **Filter ▾** mit Ort und
    Phase ([S4.4.16](#S4.4.16)); der Chip **Archive und Ämter** heißt **Briefe**;
  - eine Aufgabe, die eine Tatsache oder einen Datensatz zurücknehmen möchte, hat über dem Feld der Antwort **Ja,
    zurücknehmen** und **Nein, behalten** ([S4.9.6](#S4.9.6)).
- **Ab App 3.39.0:**
  - ein geöffneter Eintrag einer Aufgabe hat am Ende seiner Zeile mit den Angaben still die Nummer der Aufgabe
    (`T0412`, Tooltip **Aufgabennummer**), dieselbe wie in der Forschung (`strom task show`);
  - was der Mensch bei einem Eintrag getan und die Forschung angenommen hat, bleibt nach dem Verschwinden der Meldung
    als stille Zeile, bis die Übersicht geschlossen wird: „Beantwortet 14:02 · die Aufgabe ist wieder in der
    Warteschlange“, „An den Agenten zurückgegeben 14:02 · die Aufgabe ist wieder in der Warteschlange“, „Bilder
    hinzugefügt 14:02 · die Aufgabe ist wieder in der Warteschlange“ (an einem anderen Tag auch der Tag). Ein Eintrag,
    der verschwunden ist, hat seine Zeile oben im Abschnitt (**Gerade erledigt**: was es war, die Nummer der Aufgabe
    und was geschah); bei einem als gesendet vermerkten Eintrag, der auf Antwort wartet, steht in seinem Detail „Als
    gesendet vermerkt 14:02 · wartet auf Antwort“. Für eine Forschung höchstens 20 Zeilen, bei einem Eintrag nur die
    letzte; das Rückgängigmachen der Aktion löscht die Zeile. Die Zeilen gibt es nur im Hauptfenster, nicht im
    eigenen Fenster der Übersicht ([S4.1.6](#S4.1.6));
  - der Link `?…&show=waiting&task=T…` öffnet den Eintrag der Aufgabe mit dem Detail
    ([S1.2.1](S1-connecting-app-and-research.md#S1.2.1)).
- **Ab App 3.40.0:** unter **Entscheidungen** in der **Forschungsübersicht** gibt es keinen Rahmen „Wartet auf“:
  worauf ein Eintrag wartet, steht in einer gedämpften Zeile unter seiner Überschrift, und „ganze Forschung“ nur
  einmal. Eine Frage zu einem Ort sagt, wen und welche Jahre sie betrifft ([R4.5](R4-places.md#R4.5)). Der Abschnitt
  endet mit den Links **Aufgaben für einen Agenten** ([S4.4.19](#S4.4.19)).
- **App neuer als 3.41.0 (Forschung neuer als 1.46.0), Forschung mit zwei und mehr Richtungen:** die Arbeit an den
  Richtungen steht zuerst, die Arbeit außerhalb davon abseits:
  - die Zeile und das Detail sagen, zu welcher Richtung die Aufgabe gehört oder welcher sie hilft, bei den übrigen den
    Zweig;
  - die Überschrift des Abschnitts und der Phase zählt die Arbeit an den Richtungen und getrennt **+ N außerhalb der
    Richtungen**. Die Zahlen im Menü und an den Chips sind nur die Arbeit an den Richtungen;
  - die Arbeit außerhalb der Richtungen ist am Ende ihrer Gruppe unter **Außerhalb der Richtungen (N)** eingeklappt.
    Bei der Reihenfolge nach Zeit, bei der Suche und bei der Eingrenzung auf eine Person stehen die Einträge an ihrem
    Platz. Gruppen nur mit Arbeit außerhalb der Richtungen kommen nach den übrigen;
  - das kleine Panel zeigt die Einträge außerhalb der Richtungen nicht, es hat einen Link zu ihnen;
  - **Zweig zeigen ›** im Detail (nur am Computer) öffnet **Richtungen** und hebt den Zweig 10 Sekunden lang hervor.

<!-- zdroj: app:78bdac63 strings.ts waitingOffLineFold, waitingOffLineMore, waitingShowBranch, src/ui/research-overview-ui.ts · research:94e3711c feature waiting.offLine -->
<!-- zdroj: app:4d689f7c src/ui/research-overview-ui.ts (taskNo v meta řádku detailu, waitingDoneGoneEl na vrcholu oddílu, waitingDoneLineEl jen sent v detailu; clearWaitingDone při zavření), src/waiting-done.ts (WAITING_DONE_MAX 20, jedna poznámka na položku, forgetWaitingDone), src/ui/research-waiting-write-ui.ts noteWaitingDone (answered, retried, images při woken, sent) · strings.ts live.waitingTask.taskNo, doneList, done.* · e2e/waiting-done-line.spec.ts -->
<!-- zdroj: app:7cbdb386 src/person-page.ts waitingOpen (i bez sledování, researchBridgeUp), src/ui/person-page-ui.ts (openWaitingScope person) -->
<!-- zdroj: 3.38.0 (1209): app:5fd52189 src/ui/research-ui.ts showPersonWaitingItems (live, jinak overviewDrawsResearch: viewing nebo researchBridgeUp; jinak showPersonWaiting) · src/ui/research-overview-ui.ts openWaitingScope (sledovaný, jinak overviewViewing; neotevřený → openResearchOverview; group: i phase: pryč), sectionPartOpen fáze při scope person · src/research-waiting.ts waitingGroupOpenByDefault(person) · src/ui/research-offline-ui.ts answerGrowingBranch, changeBranchMode, showBranchTasks přes researchSession · app:74110722 src/research-device.ts noteResearchWaiting (personIds), src/ui/overview-window-view.ts setWindowWaitingFocus (extras.waitingFocus) · strings.ts live.waitingPhaseTodo, waitingPhaseSent · e2e/card-waiting-answer.spec.ts · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1209-app-drobnosti-338, 338b -->
<!-- zdroj: 3.38.0: app:43112f04 src/ui/card-signals-ui.ts answerPersonWaiting (jedna položka bez terminal → go; jinak showPersonWaitingItems) · src/ui/waiting-task-ui.ts waitingAnswerAction → { go, terminal } (is-terminal akce řádku; answerResearchTask terminal kromě researchTaskAnswersInApp: import, houseStory s domem) · src/ui/research-ui.ts showPersonWaitingItems (živé sezení stromu, ne prohlížení; 1 položka → showOverviewWaitingItem; víc → openWaitingScope person jen s researchPersonRef, jinak showPersonWaiting), panel: Odpovědět s researchLinkMark('task') i u waitingFocusIds · src/ui/research-overview-ui.ts showOverviewWaitingItem (okno Přehledu nebo okno sekce → revealWaitingInWindows), revealOverviewWaitingItem (filtr, hledání, scope pryč; detail; scrollIntoView) · src/ui/context-menu.ts signal-waiting-list · src/ui/sat-research-main.ts · e2e/card-waiting-answer.spec.ts · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1208-app-znacka-ceka -->
<!-- zdroj: app:e4360924 src/research-waiting.ts WaitingScope (line/person), waitingInScope, scopedWaiting, waitingNames (person + personIds) · src/ui/research-overview-ui.ts štítek waitingScopeLine/waitingScopePerson, waitingScopeClear, waitingScopeNone (scope před druhy, fázemi, místy a hledáním) · src/ui/overview-window-ui.ts, overview-window-view.ts (okno se ptá hlavního) · src/ui/research-ui.ts researchCardInfo, todoWaiting (person a personIds jednou) · src/ui/person-page-ui.ts (research:waiting → closePersonPage, openWaitingScope kind person) · src/person-page.ts waitingOpen (jen groups.research, c.app) · src/research-link.ts persons · strings.ts live.waitingScope*, personPage waitingOpen · e2e/card-waiting-answer.spec.ts · research:1bc0d87c src/core/waiting.ts personsOf (subject, pořadí, bez duplicit; mergedInto, retracted vynechán; bez nich pole chybí), src/core/live.ts BRIDGE_FEATURES waiting.persons · app:6112d1eb (den odeslání) -->
<!-- zdroj: app:7d7c0783 src/ui/research-overview-ui.ts overviewWaitingGroupHead, overviewWaitingBookHead (pás .research-overview__waiting-grouphead, akce skupiny v pásu, ul.is-grouped; bez skupin a Bez knihy bez linky), src/ui/waiting-order-ui.ts groupTitleMoreEl (strop GROUP_TITLE_LINES 3, telefon, panel a úzký sloupec 4; víc/méně stav title:<skupina>, stopPropagation), src/ui/research-ui.ts (panel: pás, víc, is-grouped), appendWaitingWebHost, strings.ts live.titleMore, titleLess, waitingWebHostAria · app:1176f465 overviewWaitingRow (text celý v řádku, detail ho neopakuje), overviewWaitingOnBox (waitsOnUser → bez bloku; appendLinkedText; waitingOnMoreEl 10 / na šířku 3 řádky; waitingToLabel Adresát), strings.ts live.waitingOnLabel, waitingToLabel · app:96b35bbd src/research-link.ts sanitizeWaiting MAX_WAITING_ON 1500, panel .live-waiting-on 2 řádky + title · CHANGELOG.cs.md 3.30.0 · dirigent:prace/1117-app-knihy-zahlavi, 1117-app-cekana-cely-text · app:docs/ZADANI_DEV_knihy-zahlavi.md §1–§3 -->

<!-- zdroj: app:v3.21.2 src/ui/research-ui.ts renderLivePanel (waiting) · strings.ts research.answerWhere, research.answerHere, research.answerMixed · app:7cf409bd src/ui/card-signals-ui.ts answerPersonWaiting (vyprávění → porovnání; 1 položka → waitingAnswerAction; jinak showPersonWaiting, why jen když žádná nejde), personSignalsMenuHtml (dotyk: menuWaiting → signal-waiting-list) · src/ui/research-ui.ts showPersonWaiting (telefon, sbalený/skrytý oddíl, otevřený přehled → přehled), waitingWhyEl · src/research-waiting.ts personWaiting, panelWaiting (focus první) · src/ui/waiting-task-ui.ts waitingAnswerAction · src/card-signals.ts ACTION_GLYPH waiting '!' · strings.ts card.menuAnswer, card.menuWaiting, card.tipClickAnswer, live.waitingNoAnswerHere · e2e/card-waiting-answer.spec.ts · hypotézy: app:src/ui/hypothesis-waiting-ui.ts (commit 8d7f1597), research:src/core/waiting.ts hypothesesApp · app:d46a72f6, 9e7f77e8, dbb1e946 -->

<a id="S4.4.1"></a>
### S4.4.1 Mehrere Marken auf der Personenkarte

Das Kärtchen einer Person hat in der Ecke des Porträts (Foto oder Initialen) höchstens eine Marke der Forschung je Art:
**!** (etwas wartet, [S4.4](#S4.4)), **≠** (Widerspruch der Quellen, [R5](R5-conflicts.md)) und **?** (offene Frage).
Mit einer Marke verhält sich die Karte wie bisher. Zwei oder drei Marken stehen hintereinander gestaffelt als eine
Schaltfläche.

- **Grenzen:**
  - Reihenfolge der Marken: wartet › Widerspruch › Frage; vorn, wo eine einzelne Marke steht, ist die dringendste, die
    hinteren sind ohne Zeichen. Es erscheinen nur die Arten, die in **Einstellungen → Personenkarte → Auf der Karte
    zeigen** eingeschaltet sind (**Wartet auf Bearbeitung**, **Widersprüchliche Quellen**, **Offene Fragen**);
  - das Popup beim Überfahren mit der Maus hat eine Zeile je Marke (was wartet, mit dem Text der ersten Aufgabe,
    Widersprüche und Hypothesen, Frage) und darunter „Klick: auswählen, was sich öffnet“. Ein Bildschirmleser hört,
    was wartet („3 wartend, 2 Widersprüche, 1 Hypothese, 1 Frage“);
  - ein Klick öffnet bei den Marken ein kleines Fenster mit Namen und Jahren der Person (Bildschirmleser: „{Name}: was
    wartet“) und den Wahlen: **Antworten · N wartend** mit dem Text der ersten Aufgabe (auf einem Touch-Gerät
    **Wartet auf Erledigung · N ›**), **Vergleichen** (neue Version einer Erzählung), **Was die Forschung weiß · … ›**
    (Widersprüche, Hypothesen und Frage als eine Wahl), **Forschung verfolgen ›** (der Agent arbeitet an der Person).
    Die Wahlen bleiben in der App, keine hat eine Marke der Forschung ([S4.5.1](#S4.5.1));
  - nur Widerspruch und Frage ergeben eine einzige Wahl: ein Klick öffnet direkt **Was die Forschung weiß** („Klick:
    was die Forschung weiß“);
  - das Fenster steht unter den Marken, am rechten oder unteren Rand des Fensters umgekehrt, wo es nirgends passt, oben
    und scrollt. Es schließt ein Klick daneben (der sonst nichts tut), ein zweiter Klick auf die Marken, Esc, eine
    Wahl, Verschieben oder Vergrößern des Stammbaums, eine Änderung der Fenstergröße und ein Neuzeichnen des
    Stammbaums. Auf dem Telefon (bis 640 px) ist es ein Blatt von unten mit Zeilen von 48 px, es schließt ein Tippen
    daneben oder Ziehen nach unten; auf dem Tablet und dem quer gehaltenen Telefon ein Fenster mit Zeilen von 44 px;
  - Tastatur: Enter, Leertaste oder Pfeil nach unten auf den Marken öffnet das Fenster auf der ersten Wahl, die Pfeile
    laufen im Kreis, Pos1 und Ende, Enter wählt, Esc kehrt zu den Marken zurück, Tab geht weiter;
  - ein Kärtchen ohne Porträt (**Kartendetail → Kompakt**) hat statt der Marken zwei Punkte. Ist der Stammbaum unter
    0,55 verkleinert, hat jedes Kärtchen, in jedem **Kartendetail**, statt der Marken einen Punkt. Der Druck des
    Stammbaums hat keine Marken.
- **Bedienung:** App: Klick auf die Marken in der Ecke des Porträts; **Einstellungen → Personenkarte → Auf der Karte
  zeigen**.
- **Gilt seit:** App 3.27.0
- **Ab App 3.30.0:** der Agent bei einer Person und die Marken sind zusammen zu sehen:
  - der sich drehende Bogen um das Porträt der Person, an der der Agent arbeitet, ist auch neben einer oder mehreren
    Marken zu sehen; die Marken bleiben in der Ecke. Eine Karte ohne Porträt hat statt des Bogens einen Ring um den
    Punkt der Marke;
  - ein Bildschirmleser hört beides, was wartet, und „Forschung arbeitet an dieser Person“;
  - das Menü einer Person mit Marke bietet auch **Forschung verfolgen ›** an;
  - das Häkchen nach beendeter Arbeit des Agenten erscheint nur auf einer Karte ohne Marke;
  - die Vorschau der Karte in **Einstellungen → Personenkarte** zeigt Bogen und Marke zusammen.

<!-- zdroj: app:16461aca, 85c1f704, abf7620f src/card-signals.ts ACTION_ORDER (waiting, conflict, question), presentActions (zapnuté v Na kartě ukázat), stackChoices (waiting, story, knows, agent), ACTION_GLYPH · src/card-signal-marks.ts cardActionMarksHtml (stoh n2/n3, tečky), stackAriaLabel, stackTipHtml (tipClickChoose / tipClickKnows), stackMenuItemsHtml (menuAnswer / dotyk menuWaiting, story.compare, menuKnows, menuAgent; bez značky výzkumu), placeStackMenu · index.html .card-signal-stack, #tree-canvas.zoom-far (src/zoom.ts ZOOM_FAR = 0.55; index.html:13732-13741 jedna tečka u všech Detailů karet, e2e/card-signals.spec.ts:353), body.view-mode-print bez značek, compact dvě tečky · strings.ts card.stackLabel, stackWaiting, stackMenuLabel, tipClickChoose, cardDensity.cardWaiting, cardConflict, cardQuestion, compact · CHANGELOG.cs.md 3.27.0 „Více značek na kartě“ · dirigent:prace/1111-app-karta-vice-znacek · 3.30.0: app:16cba085 src/card-signals.ts showAgent i se značkou, doneSince jen bez značky · src/renderer.ts (oblouk vedle značky, kompaktní kroužek kolem tečky, aria-label obojí) · src/ui/card-fields-ui.ts náhled · src/ui/card-signals-ui.ts signal-agent (card.menuAgent) · strings.ts card.ariaAgent, card.menuAgent · CHANGELOG.cs.md 3.30.0 „Agent při práci i vedle odznaku“ · spec 109 -->

<a id="S4.4.2"></a>
### S4.4.2 Suche in Wartet auf Bearbeitung

Der Abschnitt **Wartet auf Bearbeitung** in der **Forschungsübersicht** hat das Feld **Person, Ort, Archiv, Aufgabe
suchen…**. Die App sucht selbst in den Einträgen, die sie schon hat, und schickt nichts an die Forschung. Sie filtert
gleich beim Tippen, auch ohne Verfolgen, wenn die Forschung nicht läuft (die Einträge, die die Forschung zuletzt
gesagt hat, [S4.1.5](#S4.1.5)), und im Fenster der Übersicht ([S4.1.6](#S4.1.6)).

- **Wann das Feld da ist:** in einem aufgeklappten Abschnitt mit 10 und mehr Einträgen, unter der Überschrift des
  Abschnitts und über den Chips der Arten. Mit eingegebenem Text bleibt das Feld, auch wenn es weniger Einträge
  werden.
- **Was gefunden wird:** Einträge, die jedes eingegebene Wort haben (in beliebiger Reihenfolge; Wörter trennt ein
  Leerzeichen, ein Komma oder ein Semikolon) in dem, was ihre Zeile, ihr Detail oder die Überschrift ihrer Gruppe
  zeigt:
  - der Text des Eintrags und worauf er wartet;
  - Namen und Nummern von Personen (`P47` und `P0047`);
  - die Nummer einer Aufgabe (`T0815`, `t815`) und einer Hypothese (`H22`); eine bloße Zahl (`815`) findet die
    Aufgabe mit dieser Nummer, sonst die Hypothese, sonst Text (etwa ein Jahr);
  - der Name der Gruppe (Ort, Archiv, Amt), die Adresse des Archivs bei einer Erlaubnis und an wen ein Brief geht.
- **Übereinstimmung im Text:** ohne Rücksicht auf Groß- und Kleinschreibung und diakritische Zeichen; ß, ł, đ, ø, æ
  und œ werden auch als ss, l, d, o, ae und oe gefunden (`grosshof` findet „Großhof“). Ein Wort mit 5 und mehr
  Zeichen findet auch Wörter, die wie es ohne das letzte Zeichen beginnen (`bialy` findet „Białe“).
- **Grenzen:**
  - die Chips der Arten (**Entscheidungen**, **Bilder**, **Briefe**…; bis App 3.38.0 **Archive und Ämter**) zeigen
    die Zahl der Gefundenen; eine Art ohne Treffer ist gestrichelt und lässt sich weiter wählen. Gesucht wird in den
    gewählten Arten;
  - über der Liste „12 von 40 gefunden“ (aus den Einträgen der gewählten Art). Ohne Ergebnis **Nichts gefunden.**,
    in einer gewählten Art „In der Art Bilder nichts gefunden.“ mit **In allen Arten suchen**, und **Suche
    aufheben**;
  - Phasen (**Zu erledigen**, **Wartet auf Antwort**) und Gruppen mit Treffer klappen auf, ohne Treffer erscheinen
    sie nicht. Was während der Suche eingeklappt wird, gilt nur für diese Suche; nach dem Leeren des Felds kehrt das
    manuelle Aufklappen zurück;
  - ein Treffer bei der Nummer einer Person, Aufgabe oder Hypothese hat an der Zeile ein bernsteinfarbenes Etikett
    („P0108 Jan Horák“); ein Treffer im Text wird nicht hervorgehoben;
  - Hypothesen in der Gruppe **Hypothesen zu entscheiden**: der Kopf der Auswahl **Gefundene mit Vorschlag auswählen
    (n)** wählt nur die Gefundenen. Ausgewählte außerhalb der Suche bleiben ausgewählt, und die Fußzeile sagt es
    („5 ausgewählt, davon 2 außerhalb der Suche.“) mit **Auswahl außerhalb der Suche aufheben**. **Vorschläge
    annehmen (n)** zählt alle ausgewählten ([S3.5.2](S3-what-the-research-knows.md#S3.5.2));
  - ein eingeklappter Abschnitt mit eingegebener Suche hat in der Überschrift statt der Zusammenfassung eine Lupe und
    den gesuchten Text;
  - eine ältere Forschung ohne Arten und Gruppen: gesucht wird in den Zeilen, wie sie aufeinander folgen;
  - × oder Escape leert das Feld (Escape im leeren Feld schließt die Übersicht), ↓ geht zur ersten Zeile, ein
    Bildschirmleser sagt die Zahl nach einer kurzen Pause. Der Text gilt bis zum Schließen der Übersicht und wird
    nirgends gespeichert;
  - Telefon: das Feld ist 44 px hoch; nach einem Tippen ins Feld rückt der Abschnitt unter den Kopf der Übersicht,
    und die Übersicht endet über der Tastatur, sodass das Gefundene zwischen Feld und Tastatur steht.
- **Bedienung:** App: **Forschungsübersicht → Wartet auf Bearbeitung**, Suchfeld.
- **Gilt seit:** App 3.28.0

<!-- zdroj: app:8cbada1c src/section-search-match.ts foldSearch2 (ß ł đ ø æ œ), tokenize (mezera, čárka, středník; p/t/h + číslo, samotné číslo), matchDoc (každé slovo; n: úkol, hypotéza, text), textMatches (≥ 5 znaků bez posledního na začátku slova), fieldVisible (≥ 10 nebo text) · src/ui/section-search.ts (×, Escape: nejdřív hledání, prázdné pole zavře Přehled; ↓; searchOpen se vymaže s textem; zavření Přehledu text zahodí) · app:9ebf7f2c src/section-search-filter.ts searchSection, chipCount, sectionPartOpen, toggleSectionPart, sheetOverKeyboard · src/ui/section-search-view.ts mountSectionSearch, paintSearchChip (čárkovaný), appendSearchOutcome (sectionSearchFound, queueSearchNone, sectionSearchNoneKind + sectionSearchAllKinds, queueSearchCancel), searchHitTag, searchSummaryEl (lupa a text), bindSheetSearch, keepSheetOverKeyboard · src/ui/research-overview-ui.ts appendOverviewWaiting (pole jen v rozbaleném oddílu, starší výzkum bez skupin), waitingSearchDoc (what, on, osoby, person, partner, task, hypo, group.name / otázky k místům, host, to), overviewWaitingRow (hit t, p) · app:cd0030b0 src/ui/hypothesis-waiting-ui.ts hypothesisAcceptHeadEl (bulkSelectFound), hypothesisAcceptFootEl (bulkSelectedHidden, bulkDeselectHidden), hwr-id hit h · strings.ts live.waitingSearchPlaceholder, waitingSearchAria, sectionSearchFound, sectionSearchNoneKind, sectionSearchAllKinds, bulkSelectFound, bulkSelectedHidden, bulkDeselectHidden, sectionSearchQuoted, waitingPhaseTodo, waitingPhaseSent, waitingChips · e2e/overview-waiting-search.spec.ts · CHANGELOG.cs.md 3.28.0 (e540e4b5) · spec 083 K1.1–K1.3 · prace/1113-app-hledani-v-prehledu (pole 44 px na telefonu) -->

<a id="S4.4.3"></a>
### S4.4.3 Reihenfolge in Wartet auf Bearbeitung

Der Abschnitt **Wartet auf Bearbeitung** in der **Forschungsübersicht** lässt sich auch danach ordnen, seit wann ein
Eintrag wartet. Ein neu hinzugekommener Eintrag steht dann oben und geht zwischen Orten und Gruppen nicht verloren.

- **Reihenfolge:**
  - **Empfohlen** (Standard): die Reihenfolge der Forschung nach Phasen, Orten und Richtungen wie bisher;
  - **Neueste zuerst** und **Älteste zuerst**: nach der Zeit, seit der der Eintrag wartet, wie die Forschung sie
    geschickt hat. Geordnet wird in jeder Phase (**Zu erledigen** und **Wartet auf Antwort**). Gleiche Zeit behält die
    Reihenfolge der Forschung, Einträge ohne Zeit stehen in beiden Richtungen am Ende.
- **Gruppen** (Schalter neben der Reihenfolge, nur bei einer Reihenfolge nach Zeit und bei einer Forschung mit
  Gruppen nach Orten):
  - eingeschaltet: geordnet wird innerhalb der Gruppen, und jeder Ort steht dort, wo sein neuester (oder ältester)
    Eintrag steht; auch **Sonstige** und **Orte**, die bei **Empfohlen** am Ende stehen. Die Überschrift eines Orts
    zeigt die Zeit seines ersten Eintrags;
  - ausgeschaltet: jede Phase ist eine Liste, und jede Zeile hat ein Etikett ihres Orts (der ganze Name im Text beim
    Überfahren mit der Maus).
- **Zeit an der Zeile** (nur bei einer Reihenfolge nach Zeit): bis zu einer Stunde relativ („vor 25 Min.“), heute die
  Uhrzeit („08:30“), „gestern“, in diesem Jahr der Tag („4.11.“), früher Tag und Jahr („6.10.2025“). Die Zeit
  aktualisiert sich von selbst.
- **Etikett „neu“** (bei jeder Reihenfolge): Einträge zu erledigen, die auf diesem Gerät noch nicht im aufgeklappten
  Abschnitt **Wartet auf Bearbeitung** zu sehen waren (derselbe Vermerk wie bei **N neu**, [S4.1.2](#S4.1.2)). Das
  Etikett bleibt bis zum Schließen der Übersicht; ein eingeklappter Ort sagt „neu: 2“. Ein Stammbaum, den sich auf
  diesem Gerät noch niemand angesehen hat, hat nichts Neues.
- **Grenzen:**
  - die Wahl der Reihenfolge gibt es ab zwei Einträgen im Abschnitt;
  - die Reihenfolge und der Schalter **Gruppen** werden auf diesem Gerät für alle Stammbäume gespeichert (anfangs
    **Empfohlen**, **Gruppen** eingeschaltet); ein anderes Fenster desselben Geräts, auch das Fenster der Übersicht
    ([S4.1.6](#S4.1.6)), passt sich an;
  - die Reihenfolge gilt auch mit der Suche ([S4.4.2](#S4.4.2)) und den Chips der Arten. Kopf und Fußzeile der
    Auswahl der Hypothesen betreffen bei ausgeschalteten Gruppen die Hypothesen der ganzen Phase;
  - sie gilt in der Übersicht (als Seitenpanel und über dem Stammbaum), im Fenster der Übersicht und auf dem Telefon.
    Das kleine Panel bleibt unverändert (außer bei einer Forschung mit Büchern, [S4.4.4](#S4.4.4)).
- **Mit einer Forschung, die Bücher kennt** (Forschung 1.35.0): der Schalter **Gruppen** ist eine Wahl **Archiv** |
  **Buch** | **Keine Gruppen**, und die Reihenfolge hat eine vierte Möglichkeit **Meiste Aufgaben** ([S4.4.4](#S4.4.4)).
- **Ab App 3.32.0 mit Forschung 1.37.0:** die Reihenfolge **Am hilfreichsten**: danach, wie viel die Erledigung
  eines Eintrags der Forschung bringt. Zu jedem Eintrag, hinter dem Aufgaben stehen, schickt die Forschung eine
  Punktzahl und einen Grund ([R6.4.1](R6-awaiting-action.md#R6.4.1)):
  - die höchste Punktzahl oben; gleiche Punktzahl behält die Reihenfolge der Forschung, Einträge ohne Punktzahl
    (Erzählungen, Widersprüche, Orte…) stehen am Ende;
  - Gruppen wie bei einer Reihenfolge nach Zeit: jeder Ort steht dort, wo sein Eintrag steht, der am meisten hilft;
    ausgeschaltete Gruppen ergeben eine einzige Liste;
  - der Grund der Forschung steht leise unter der Zeile, nur in dieser Reihenfolge („eine neue Generation: die
    Eltern von Jan Horák · die direkte Linie · gibt 3 Aufgaben frei“); in der Übersicht, im Fenster der Übersicht,
    auf dem Telefon und im kleinen Panel mit Büchern. Ein langes Wort ohne Leerzeichen wird in der Zeile umbrochen;
  - die Wahl wird wie die anderen Reihenfolgen gespeichert. Eine ältere Forschung schickt keine Punktzahl und hat
    die Wahl nicht; ein gespeichertes **Am hilfreichsten** zeigt sich dort als **Empfohlen**, und die Wahl bleibt
    gespeichert.
- **Bedienung:** App: **Forschungsübersicht → Wartet auf Bearbeitung**, die Schaltfläche „⇅ Empfohlen ▾“ hinter den
  Chips der Arten (im Fenster der Übersicht im haftenden Kopf des Abschnitts) mit dem Menü **Empfohlen** · **Neueste
  zuerst** · **Älteste zuerst**, auf dem Telefon das Blatt **Reihenfolge**; Schalter **Gruppen**.
- **Gilt seit:** App 3.30.0

<!-- zdroj: app:f3bb5631 src/research-waiting.ts WaitingOrder, WAITING_ORDERS, waitingSince (at), sortWaitingByTime (stejný čas v pořadí výzkumu, bez času na konci), phaseRows (recommended = groupWaiting; skupiny podle první položky, Ostatní a Místa také; bez skupin FLAT_GROUP), waitingPhases (todo i sent) · src/live-time.ts formatWaitingSince (do hodiny relativně, dnes čas, včera, den, den s rokem) · src/ui/waiting-order-ui.ts WAITING_ORDER_KEY strom-live-overview-waiting-order, WAITING_GROUPS_KEY, storedWaitingOrder, watchWaitingOrderStorage (storage event), noteWaitingNew (todoWaiting, waitingSeen; strom bez záznamu nic nového), waitingSideEl, waitingGroupTagEl, ORDER_ICON · src/ui/research-overview-ui.ts overviewWaitingOrderEl (total >= 2; přepínač role switch jen v časovém pořadí a se skupinami; list na telefonu isPhoneBar / sheet) · src/ui/overview-columns-ui.ts (lepkavá hlava v okně) · src/ui/hypothesis-waiting-ui.ts (hlava a pata za fázi) · src/ui/live-section-prefs.ts waitingSeen, noteWaitingSeen · strings.ts live.waitingOrder, waitingOrderRec, waitingOrderNew, waitingOrderOld, waitingGroups, waitingNewTag, waitingNewCount, waitingSinceYesterday, waitingOtherGroup, places.waiting.group · e2e/overview-waiting-order.spec.ts · CHANGELOG.cs.md 3.30.0 „Pořadí v Čeká na vyřízení“ · spec 083 K5.1–K5.4, rozhodnutí H1–H5 · dirigent:test/vysledek-1116-app-103-odkazy-083-razeni.md · 3.32.0: app:5979d5c4 src/research-waiting.ts (gain: nejvyšší skóre, stejné v pořadí výzkumu, bez gain na konci; skupiny jako časové pořadí), src/research-link.ts (waiting[].gain jen s waiting.gain), src/ui/waiting-order-ui.ts, src/ui/research-overview-ui.ts (důvod pod řádkem jen v pořadí gain), f4050b1c (zalomení dlouhého slova) · strings.ts live.waitingOrderGain · research:44d3f750 src/core/waitgain.ts · dirigent:spec/105 K4.1 -->

<a id="S4.4.4"></a>
### S4.4.4 Wartet auf Bearbeitung nach Buch

Mit einer Forschung, die Bücher kennt ([R6.8](R6-awaiting-action.md#R6.8)), lassen sich die Einträge von **Wartet auf
Bearbeitung** nach dem Buch gruppieren, das sie brauchen. Beim Buch ist zu sehen, wie viele Aufgaben darauf warten,
was sich daraus herunterladen lässt und wohin die Bilder zu speichern sind.

- **Gruppen** (Wahl neben der Reihenfolge):
  - **Archiv**: Gruppen wie bisher (Orte, Archive, **Sonstige**, [S4.4.3](#S4.4.3));
  - **Buch**: in jeder Phase zuerst die Gruppen der Bücher, dann die übrigen Einträge in Gruppen der Archive unter der
    Zwischenüberschrift **Ohne Buch** (nur wenn es irgendein Buch gibt). Das Buch eines Eintrags ist das Buch, auf das
    der Eintrag wartet, sonst das einzige Buch, in dem die Aufgabe arbeitet;
  - **Keine Gruppen**: eine Liste (nur bei einer Reihenfolge nach Zeit, wie ausgeschaltete **Gruppen**).

  Bei der Reihenfolge **Empfohlen** ist die Wahl **Archiv** | **Buch**; die Gruppen der Bücher stehen nach ihrem
  ersten Eintrag, bei einer Reihenfolge nach Zeit nach der Zeit ihres ersten Eintrags.
- **Reihenfolge Meiste Aufgaben:** die Gruppen sind immer Bücher (die Wahl der Gruppen verschwindet).
  - oben die Bücher zum Herunterladen (ihnen fehlen Bilder, oder die Zahl der Bilder ist nicht bekannt), darunter die
    vollständig lokalen Bücher. In jedem Teil gehen die Bücher von dem, das die meisten Aufgaben brauchen, bei
    Gleichheit mehr wartende, dann die Nummer des Buchs. Genauso ist **Schneller durch Herunterladen** geordnet
    ([S4.4.5](#S4.4.5));
  - hat eine Phase beide Teile, stehen über ihnen die Zwischenüberschriften „Zum Herunterladen · 2 Bücher“ und
    „Vollständig lokal · 1 Buch“ (Zahlen in der Phase). Mit nur einem Teil gibt es keine Zwischenüberschrift;
  - unter der Reihenfolge steht der Satz „Oben Bücher, denen Bilder fehlen: Deren Herunterladen erledigt die meisten
    Aufgaben auf einmal. Vollständig lokale Bücher stehen darunter.“ Im Menü der Reihenfolge hat **Meiste Aufgaben**
    die zweite Zeile „Bücher zum Herunterladen oben“;
  - innerhalb eines Buchs stehen die Einträge in der Reihenfolge **Empfohlen**. Einträge ohne Buch stehen am Ende in
    Gruppen der Archive.
- **Leiste des Buchs** (wie die Leiste jeder Gruppe, [S4.4](#S4.4)):
  - Titel des Buchs (mit den Jahren) ganz, umbrochen, auf höchstens 3 Zeilen (4 auf dem Telefon) und **mehr**. Rechts
    das Etikett **Buch**, **neu: N** bei einem eingeklappten Buch und die Zahl der Einträge. Beim Überfahren mit der
    Maus Titel, Archiv und wie viele Aufgaben das Buch brauchen (davon zurückgestellt);
  - zweite Zeile: Archiv, ganz;
  - dritte Zeile: „12 Aufgaben“ (wie viele Aufgaben das Buch brauchen) · „3 warten“ · „+M in der Warteschlange“
    (Aufgaben des Buchs, die nicht warten) · „2 zurückgestellt“ · Bilder („240 Bilder · lokal 12 · fehlen 228“, ein
    vollständig lokales Buch „240 Bilder · vollständig lokal“) · „N Dateien werden übernommen“ (Dateien, die im
    Ordner des Buchs liegen und noch nicht übernommen sind) · „Archiv-Website erfordert Anmeldung“. „In der
    Warteschlange“ und „zurückgestellt“ nur über null. Bei der Reihenfolge **Meiste Aufgaben** sind die Zahl der
    Aufgaben und „fehlen N“ fett;
  - Aktionen unter den Angaben: was sich nach den Bedingungen des Archivs herunterladen lässt
    ([R6.8.1](R6-awaiting-action.md#R6.8.1)) – „Ganzes Buch herunterladbar · N Bilder“, „Bilder 31–36
    herunterladbar · 6 Bilder“ oder „Ausgewählte Bilder … herunterladbar“; **Archiv-Website ↗**; **Ordner des Buchs
    öffnen** (der Ordner des Buchs im gemeinsamen Ordner, die Forschung öffnet ihn ohne Terminal und legt ihn bei
    Bedarf an, [R6.8.2](R6-awaiting-action.md#R6.8.2)); **Chat** (nicht auf dem Telefon). Ein Klick auf eine Aktion
    klappt das Buch nicht ein;
  - ein Buch, das die Forschung in der Übersicht der Bücher nicht geschickt hat: nur Titel (oder Nummer des Buchs),
    Etikett und Zahl.
- **Suche** ([S4.4.2](#S4.4.2)) findet Einträge auch nach Titel und Archiv ihres Buchs.
- **Kleines Panel:** Schaltfläche der Reihenfolge und „Gruppen: Buch ▾“ mit Menü; Leiste des Buchs nur mit Titel
  (höchstens 4 Zeilen und **mehr**) und „N warten“, die Einträge an der Linie, Zwischenüberschrift **Ohne Buch**; die
  Aktionen der Bücher gibt es nur in der **Forschungsübersicht**. Die Zahlen der Einträge sind dieselben wie bisher.
- **Grenzen:**
  - die Wahl **Buch** und die Reihenfolge **Meiste Aufgaben** gibt es nur mit einer Forschung, die Bücher schickt,
    und nicht im Strom-Archiv oder in einer Forschung, die auf einen Agenten wartet. Sonst sieht alles aus wie vorher,
    und eine gespeicherte Wahl **Buch** oder **Meiste Aufgaben** erscheint als **Archiv** und **Empfohlen**, ohne
    überschrieben zu werden;
  - die Wahl der Gruppen wird auf diesem Gerät mit der Reihenfolge gespeichert ([S4.4.3](#S4.4.3)).
- **Bedienung:** App: **Forschungsübersicht → Wartet auf Bearbeitung**, neben der Schaltfläche der Reihenfolge der
  Schalter **Gruppen** (**Archiv** | **Buch** | **Keine Gruppen**); auf dem Telefon (auch quer) und im kleinen Panel
  die Schaltfläche „Gruppen: Buch ▾“ mit Menü (auf dem Telefon ein Blatt). Reihenfolge „⇅ … ▾“ › **Meiste
  Aufgaben**.
- **Das Buch des Eintrags** bestimmt die Forschung: eine wartende Aufgabe gehört unter das Buch, das durchsucht werden
  muss ([R6.8.4](R6-awaiting-action.md#R6.8.4)).
- **Gilt seit:** Forschung 1.35.0, App 3.30.0

<!-- zdroj: app:7d7c0783 src/research-books.ts bookMetaParts (tasks · waiting · inQueue >0 · parked >0 · obrázky · pending · login), bookHeadImagesPieces (missing 0 → wholeOnDisk), research-overview-ui.ts overviewWaitingBookHead (archiv na vlastním řádku, akce v pásu, books.folderBook), research-ui.ts appendPanelWaitingBooks (název 4 řádky + víc, is-grouped) · app:1176f465 src/research-books.ts sortBooksMost (bookWholeOnDisk napřed false, pak tasks ↓, waiting ↓, číslo), research-waiting.ts phaseRows (part download / disk jen při obou částech, počty ve fázi), research-overview-ui.ts :1200 order-note books.mostNote, :1236 books.toDownload / onDiskAll, is-key (tasks, missing), table-headmenu.ts sub books.orderMostSub · strings.ts live.books.tasks, parked, wholeOnDisk, folderBook, toDownload, onDiskAll, mostNote, orderMostSub · research:8d19d4f6 src/core/books.ts bookOfTask (waitTarget) · ZADANI_DEV_knihy-zahlavi.md §1, §2, §4 -->
<!-- zdroj: app:224a1358, 7c39e663 src/ui/waiting-order-ui.ts shownWaitingGroups (most → book; book bez knih → archive; none v doporučeném → archive), waitingGroupModesFor, storedWaitingGroupMode (klíč přepínače Skupiny) · src/research-waiting.ts phaseRows (by book, afterBooks, most: sortBooksMost, uvnitř doporučené) · src/research-books.ts booksOn, bookOfItem, bookMetaParts, bookImagesText, bookOfferText (whole/range/selected), bookHeadTitle, bookWebUrl, sortBooksMost · src/ui/research-overview-ui.ts overviewWaitingBookHead (štítek Kniha, nové, počet, meta, is-key u most), overviewWaitingBookActions (nabídka, Web archivu, Otevřít složku book?do=folder, Chat), waitingGroupsChoiceEl (segment, compact/sheet) · src/ui/research-ui.ts appendPanelWaitingBooks (malý panel: název, N čeká, Bez knihy, akce jen v přehledu) · research:b1749433 src/core/live.ts /status books (feature books; ne archiv ani čekání na agenta), bookOfTask · strings.ts live.books · dirigent:spec/105-co-nejvic-pomuze U5, K5.1 · app:docs/ZADANI_DEV_knihy-ukolu.md §1–§2 -->

<a id="S4.4.5"></a>
### S4.4.5 Schneller durch Herunterladen

Bücher, die genug Aufgaben brauchen und auf die nichts wartet, bietet die App gesondert zum Herunterladen an. Bilder
im Ordner des Buchs liest der Agent von der Festplatte, schneller und günstiger. Nichts wartet darauf, und deshalb
zählen sie nicht zu den Einträgen.

- **Was dort steht:** Bücher, die die Forschung anbietet ([R6.8](R6-awaiting-action.md#R6.8): mindestens
  `books.minTasks` Aufgaben, etwas lässt sich herunterladen) und auf die keine Aufgabe wartet. Ein Buch, auf das
  etwas wartet, steht in der Liste als Gruppe ([S4.4.4](#S4.4.4)). Reihenfolge wie **Meiste Aufgaben**.
- **Der Unterabschnitt** **Schneller durch Herunterladen · N Bücher** steht unten unter **Wartet auf Antwort**, beim
  ersten Mal eingeklappt:
  - der Satz „Bilder im Ordner des Buchs liest der Agent von der Festplatte – schneller und günstiger. Nichts wartet
    darauf.“ und der Link **Einstellungen…** (öffnet **Forschung für diesen Stammbaum** bei der Gruppe **Bücher**,
    [S4.4.6](#S4.4.6));
  - Zeile eines Buchs: Titel; Archiv · „N Aufgaben in der Warteschlange“ · Bilder · „N Dateien werden übernommen“ ·
    Anmeldung; was sich herunterladen lässt · **Archiv-Website ↗** · **Ordner öffnen**. Ein Klick auf den Titel
    klappt die Einzelheiten auf: **Aufgaben** (davon zurückgestellt), **Ordner**, **Zugang**;
  - Bücher über die Liste hinaus nur als Zahl: „und N weitere Bücher sind in der Forschung“ (die ganze Liste im
    Terminal, `strom task books`).
  - **ab App 3.35.0** sagt die Zeile eines Buchs, wie es sich herunterladen lässt: „Download: ganzes Buch auf einmal ·
    ZIP · nach der Anmeldung“ oder „Download: Bild für Bild“ ([R6.8.1](R6-awaiting-action.md#R6.8.1)). Bei einem
    Archiv, das das ganze Buch anbietet, haben die Einzelheiten die Zeile **Ganzes Buch**: „herunterladbar“ /
    „nicht herunterladbar“, mit „(laut Archivbedingungen)“, wenn ein Mensch nichts eingestellt hat, und
    **Einstellungen…**, das die Gruppe **Bücher** öffnet ([S4.4.6](#S4.4.6)).
- **Grenzen:**
  - nur mit dem Chip der Art **Alle** und **Bilder**; mit einer Suche nur Bücher, deren Titel oder Archiv passt;
  - ein leerer Unterabschnitt erscheint nicht. Er erscheint auch, wenn nichts wartet (unter dem leeren Abschnitt);
  - er zählt nicht in die Zahl des Abschnitts, die Zusammenfassung, „Wartet N“ oder das kleine Panel.
- **Kleines Panel:** unter der Liste die Zeile „Schneller durch Herunterladen · N Bücher ⤢“, die die
  **Forschungsübersicht** mit aufgeklapptem Unterabschnitt öffnet.
- **Bedienung:** App: **Forschungsübersicht → Wartet auf Bearbeitung → Schneller durch Herunterladen**. Terminal:
  `strom task books` ([R6.8](R6-awaiting-action.md#R6.8)).
- **Gilt seit:** Forschung 1.35.0, App 3.30.0

<!-- zdroj: app:bc8fc5fd src/research-books.ts urgentBooks (offer && waiting === 0, sortBooksMost), urgentBooksShown (filtr all/images, hledání název a archiv) · src/ui/research-overview-ui.ts appendOverviewBooksOffer (sectionPartOpen urgent, výchozí zavřený; urgentText, Nastavení… → openBooksSettings; more), overviewUrgentBookRow (detail Úkoly, Složka, Přístup) · src/ui/research-ui.ts renderLivePanel panelUrgent (showOverviewBooksOffer) · strings.ts live.books.urgent* · research:b1749433 src/core/live.ts booksStatus (offer, more) · ZADANI_DEV_knihy-ukolu.md §3, §5 -->

<a id="S4.4.6"></a>
### S4.4.6 Forschung für diesen Stammbaum › Bücher

Die Einstellungen der Bücher der Forschung ([R6.8.3](R6-awaiting-action.md#R6.8.3)) lassen sich auch in der App
ändern. Geschrieben wird über die Brücke in die Forschung, sodass sie genauso gelten wie im Terminal.

- **Gruppe Bücher** (nach **Dokumente lesen**, eingeklappt mit der Zusammenfassung „ab 5 Aufgaben · ohne Vorrang“):
  - **Buch angeboten ab so vielen Aufgaben**: ganze Zahl von 1 bis 999. Gespeichert wird beim Verlassen des Felds
    oder mit Enter. Ein anderer Wert zeigt „Ganze Zahl von 1 bis 999.“, und nichts wird gesendet; ein leeres Feld
    bringt den gespeicherten Wert zurück. Der Standardwert hat „(Standard)“, der Link **Standard wiederherstellen
    (5)** stellt ihn wieder her;
  - **Heruntergeladenes Buch zuerst** (Schalter): nach einer Aufgabe eines Buchs, das auf der Festplatte ist, nimmt
    die Warteschlange die nächste Aufgabe desselben Buchs, höchstens 5 Sitzungen nacheinander
    ([R2.2.4](R2-lines-and-queue.md#R2.2.4)).
- **Schreiben:** gleich nach der Änderung „Wird in der Forschung gespeichert…“, dann „Die Forschung hat bestätigt.
  Gilt auch für Änderungen im Terminal.“ Eine beschäftigte Forschung: „Die Forschung ist gerade beschäftigt, nichts
  wurde geändert.“ und **Erneut versuchen**. Ohne Brücke ist die Gruppe gedämpft. Eine Änderung aus dem Terminal
  zeichnet den Dialog neu, aber nicht das Feld, in das gerade geschrieben wird.
- **Ganzes Buch zum Herunterladen** (ab App 3.35.0 mit Forschung 1.40.0): bei jedem Archiv, dessen Bedingungen das
  ganze Buch auf einmal anbieten ([R6.8.5](R6-awaiting-action.md#R6.8.5)), die Wahl **Ja** | **Nein** | **Laut
  Archivbedingungen**. Beschreibung: „Laut den Bedingungen des Archivs lässt sich das ganze Buch auf einmal
  herunterladen. Kann das Konto beim Archiv das noch nicht, stellt ‚Nein‘ die Anleitung seiner Bücher auf Bild für
  Bild um. Gilt für alle Bücher des Archivs auf diesem Computer.“
  - unter der Wahl die Bedingungen des Archivs („Das Archiv bietet das ganze Buch auf einmal an (eine ZIP-Datei, nach
    der Anmeldung).“) und wann und wo die Wahl eingestellt wurde („Eingestellt am {Datum} in der App.“ oder „im
    Terminal“);
  - geschrieben wird nur durch die Wahl eines Menschen (Klick oder Pfeiltasten innerhalb der Wahl);
  - wenn wartende Aufgaben des Archivs die andere Art des Herunterladens nennen: „2 wartende Aufgaben des Archivs
    nennen die andere Art des Herunterladens.“ und **Aufgaben des Archivs korrigieren (2)**. Das öffnet die Vorschau
    **Was sich ändert · 2 Aufgaben** mit den Spalten **Jetzt** und **Nach der Korrektur** („ganzes Buch auf einmal“
    oder „Bild für Bild: …“), die Aufgaben, die bleiben, wie sie sind, gesondert (**Was bleibt**), und den Satz „Der
    ursprüngliche Text der Aufgabe bleibt unter der neuen Zeile; die Korrektur lässt sich zurücknehmen.“
    **Korrigieren (2)** schreibt („Korrigiert: 2 Aufgaben“); haben sich die Aufgaben inzwischen geändert, wird die
    Vorschau neu geladen und sagt es. Danach **Korrektur zurücknehmen (N)** („Die Korrektur ist zurückgenommen.“;
    eine Aufgabe, die sich seit der Korrektur geändert hat, bleibt, wie sie ist);
  - Escape oder **Abbrechen** schließt die Vorschau ohne Schreiben; während „Wird in der Forschung gespeichert…“ sind
    die Schaltflächen nicht verfügbar;
  - ab Forschung 1.42.0 zeigt die Gruppe nach der Wahl, der Korrektur und dem Zurücknehmen der Korrektur sofort den
    neuen Stand (die Wahl, die Zahl der Aufgaben mit der anderen Art des Herunterladens, **Korrektur zurücknehmen**),
    nie den Stand von vor dem Schreiben;
  - nur am Computer mit der Forschung: das Gerät hat weder den Schalter noch die Korrektur. Eine zurückgestellte Datei
    eines Buchs lässt sich ab App 3.44.0 (Forschung 1.49.0) auch vom Gerät aus erledigen.
- **Grenzen:** nur mit einer Forschung, die Bücher schickt; nicht im Strom-Archiv oder in einer Forschung, die auf
  einen Agenten wartet. Wird die Forschung inzwischen auf das Strom-Archiv umgestellt, verschwindet die Gruppe.
  **Ganzes Buch zum Herunterladen** nur mit einer Forschung, die den Schalter kennt; sonst erscheint nichts Neues.
- **Bedienung:** App: **Forschung → Weitere Aktionen → Forschung für diesen Stammbaum… → Bücher**, oder
  **Einstellungen…** in **Schneller durch Herunterladen** ([S4.4.5](#S4.4.5)). Terminal:
  [R6.8.3](R6-awaiting-action.md#R6.8.3), [R6.8.5](R6-awaiting-action.md#R6.8.5).
- **Gilt seit:** Forschung 1.35.0, App 3.30.0; **Ganzes Buch zum Herunterladen** Forschung 1.40.0, App 3.35.0

<!-- zdroj: research:90583779 src/core/livestatus.ts forget(wait) (po /books/whole a /books/fix čeká /status na nový stav), src/core/live.ts archive s fix a undoable · dirigent:spec/105 U7 -->
<!-- zdroj: app:d3347e3f, 9e638576 src/ui/research-tree-settings-ui.ts (Celá kniha ke stažení, náhled opravy, Escape/Zrušit, razítko, Vrátit opravu), src/ui/books-setting-view.ts (segment, šipky), src/research-link.ts POST books/whole, books/fix, src/history-bridge.ts (books/whole a books/fix jen počítač), src/ui/research-overview-ui.ts (Stažení: …, Celá kniha) · strings.ts researchTree.whole.* (title, desc, yes, no, byTerms, terms, own, fixHint, fix, undo, changes, toWhole, toImages, now, after, remains, note, confirm, fixed, undone, undoChanged, changed), live.books.get, detailWhole, wholeHave · CHANGELOG.cs.md 3.35.0 „Celá kniha archivu“ -->
<!-- zdroj: app:224a1358 src/ui/books-setting-view.ts (pole, (výchozí), Vrátit výchozí, přepínač) · src/ui/research-tree-settings-ui.ts showResearchTreeSettings group books, booksBody, překreslení mimo fokus · src/research-link.ts booksSettings, POST books (400 books.body, 409 directions.archive → skupina zmizí, 503 research.busy) · strings.ts researchTree.booksGroup, booksSum, minTasks*, sameBook*, resetDefault, booksOk, booksBusyErr, booksRetry · research:b1749433 src/core/live.ts POST /books · ZADANI_DEV_knihy-ukolu.md §4 -->

<a id="S4.4.7"></a>
### S4.4.7 Ein Eintrag, der auf Bilder wartet

Ein geöffneter Eintrag, der auf Bilder wartet, sagt zuerst, was zu liefern ist und wohin, und zeigt dann die Schritte
in der Reihenfolge, in der sie gemacht werden. Das Ergebnis sind Dateien in einem Ordner, keine Antwort.

- **Welche Einträge es betrifft:** eine Aufgabe, die auf Bilder wartet (Art **Bilder**), und eine Aufgabe, die auf
  eine Website wartet und der die Forschung den Ordner eines Buchs gegeben hat
  ([R6.8.4](R6-awaiting-action.md#R6.8.4)); nur wenn sich Bilder über die Brücke hinzufügen lassen. Die übrigen
  Einträge sind unverändert.
- **Block Liefern** (am Anfang des Inhalts, vor **Wartet auf**, [S4.4](#S4.4)): ein Satz, welche Bilder als Dateien
  und in welchen Ordner, zum Beispiel „Bilder 112–113 als Dateien (JPG oder PNG) im Ordner des Buchs …“ mit dem Titel
  des Buchs:
  - die Nummern sind die, die noch fehlen; ohne bekannte Nummern hat der Satz keine Nummern („Bilder als Dateien (JPG
    oder PNG) im Ordner des Buchs …“);
  - der Ordner des Buchs, wenn die Forschung ihn in der Liste der Bücher mit Ordner hat und der Link in die Forschung
    ihn öffnen kann; sonst „… im Ordner der Aufgabe“. Der Satz nennt immer den Ordner, den Schritt ② öffnet.
- **Schritte** (Computer und Tablet), dazwischen Pfeile:
  1. **Archiv-Website ↗**: die Website des Eintrags, sonst die Website des Buchs oder seines Archivs;
  2. **Ordner des Buchs öffnen** (die Forschung öffnet ihn ohne Terminal, [R6.8.2](R6-awaiting-action.md#R6.8.2)),
     sonst **Ordner öffnen** der Aufgabe (öffnet die Forschung im Terminal, mit der Marke Terminal);
  3. **Bilder hinzufügen**: die einzige Hauptaktion, öffnet die Stelle zum Hochladen der Bilder.

  Ein Schritt, der von hier aus nicht geht, fehlt, und der nächste übernimmt seine Nummer. Ein Pfeil bricht nie von
  dem Schritt um, zu dem er führt. Unter 380 px Breite stehen die Schritte untereinander ohne Pfeile. Beim Hinzufügen
  von Bildern und beim Schreiben einer Antwort werden die Schritte ausgeblendet.
- **Unter dem Block:** der Zustand der Bilder, die Stelle zum Ablegen von Dateien, Person · Richtung und der Link
  **Bilder nicht erhältlich…**. Er öffnet das Feld **Warum die Bilder nicht erhältlich sind** mit dem Hinweis
  „Hierher gehört, warum die Bilder nicht geliefert werden können oder was im Archiv fehlt. Eine Lesung des Eintrags
  gehört nicht hierher: Die Forschung liest die Bilder.“ Das Senden bringt die Aufgabe in die Warteschlange zurück wie
  jede Antwort ([R6.7](R6-awaiting-action.md#R6.7)). Die übrigen Aktionen (**Mit Agent besprechen** und weitere, die
  die Forschung anbietet) sind unter **⋯**.
- **Telefon:** nur der Block **Liefern** mit dem Satz und „Bilder werden am Computer gespeichert.“, ohne Schritte.
  **Bilder nicht erhältlich…** öffnet das Blatt der Antwort mit derselben Überschrift und demselben Hinweis.
- **Kleines Panel:** das Fenster **Bilder hinzufügen** beginnt mit demselben Block mit den Schritten untereinander;
  die Stelle zum Hochladen darunter ist der letzte Schritt.
- **Bedienung:** App: **Forschungsübersicht → Wartet auf Bearbeitung**, Klick auf einen Eintrag mit Bildern; im
  kleinen Panel **Bilder hinzufügen**.
- **Gilt seit:** App 3.30.0
- **Ab App 3.32.0 mit Forschung 1.37.0:** bei einer Aufgabe, die an den Agenten zurückgehen kann, stehen unter dem
  Block die Zeile **Jetzt** und **Erneut über den Agenten versuchen**; als Hauptaktion macht sie den Schritt **Bilder
  hinzufügen** umrandet ([S4.4.14](#S4.4.14)).
- **Ab App 3.33.0:** eine Aufgabe, die die Anzahl der Bilder nicht kennt, hat beim Stand der Bilder den Satz „Die
  Aufgabe kennt die Anzahl der Bilder nicht. Wenn alle da sind, bringt „Alle Bilder hinzugefügt“ sie zurück in die
  Warteschlange.“ und neben **Bilder nicht erhältlich…** die Schaltfläche **Alle Bilder hinzugefügt**. Sie schickt der
  Forschung die feste Antwort „Alle Bilder sind hochgeladen.“, mit **Notiz (optional)**, und die Aufgabe geht wie nach
  jeder Antwort zurück in die Warteschlange ([R6.7](R6-awaiting-action.md#R6.7)); auf dem Telefon öffnet sie sich in
  einem eigenen Blatt. Die Schaltfläche gibt es nur, wo die Brücke Antworten annimmt; sonst lautet der Satz nur „Die
  Aufgabe kennt die Anzahl der Bilder nicht.“ Eine Aufgabe, die ihre Anzahl kennt, kommt wie bisher von selbst
  zurück, sobald alle Bilder gespeichert sind.

<!-- zdroj: 3.33.0: app:b274a925 src/ui/waiting-task-ui.ts, src/ui/waiting-answer-form.ts, src/research-waiting.ts · strings.ts waitingTask.unknownHint, unknownHintNoAnswer, allImages, allImagesText, allImagesNote · CHANGELOG.cs.md 3.33.0 Výzkum a materiály -->
<!-- zdroj: app:449e6962, 429839f0 src/ui/waiting-task-ui.ts waitingTakesImages (waitingActions images přes most), waitingAnswerTexts (answerImagesLabel, answerImagesHint), waitingDeliverEl (věta deliverSentence, phone → deliverPhone bez kroků, kroky deliverSteps web → folder → images, krok ② books.folderBook přes odkaz book jen s book.folder, jinak openFolder task?do=folder se značkou, ③ haveImages waiting-action--primary → openWaitingImages, deliver-pair šipka s krokem, is-column), panel dialog (column, upload: true, title haveImages) · src/research-waiting.ts waitingForImages (images, web s inbox), waitingDeliver (chybějící čísla jen u detail full; kniha jen ze seznamu se složkou), deliverSentence, deliverWebUrl (w.url, jinak bookWebUrl), deliverSteps · src/ui/research-overview-ui.ts appendWaitingTaskActions deliver (answer → link-button cannotGet, ostatní pod ⋯, na telefonu nic pod ⋯) · strings.ts live.waitingTask.deliverLabel, deliverBook, deliverTask, deliverBookAny, deliverTaskAny, deliverPhone, stepAria, cannotGet, answerImagesLabel, answerImagesHint · e2e/waiting-images.spec.ts, overview-waiting-books.spec.ts · ZADANI_DEV_knihy-zahlavi.md §5 · dirigent:prace/1117-app-knihy-zahlavi (D12, D13) -->

<a id="S4.4.8"></a>
### S4.4.8 Eine Aufgabe, die nicht wie nötig erfasst ist

Die Forschung prüft bei wartenden Aufgaben, ob das Warten auf Bilder so erfasst ist, wie strom es braucht: Bilder
eines Buchs der Forschung, ein Buch pro Aufgabe ([R6.9](R6-awaiting-action.md#R6.9)). Ist es das nicht, bringen
gespeicherte Bilder die Aufgabe nicht in die Warteschlange zurück. Die App zeigt bei einem solchen Eintrag den Befund
und bietet eine Korrektur in einem Schritt an. Der Eintrag wartet weiter, die Zahlen ändern sich nicht.

- **Marke:** die Zeile des Eintrags hat vor dem Titel ein Warndreieck mit Ausrufezeichen (Sprechblase und
  Bildschirmleser **Aufgabe nicht wie nötig erfasst**). Im kleinen Panel gibt es nur die Marke (**Aufgabe nicht wie
  nötig erfasst – öffnet sich in der Übersicht**).
- **Block im geöffneten Eintrag** (**Forschungsübersicht**, auch in ihrem eigenen Fenster): unter dem Text des
  Wartens und dem Zustand der Bilder, über den Aktionen des Eintrags, die Überschrift **Aufgabe nicht wie nötig
  erfasst** und ein Satz, was falsch ist:

  | Befund der Forschung | Satz |
  |---|---|
  | Bilder nur im Text | **Scans nur als Text erfasst, ohne Buch – gespeicherte Scans wecken die Aufgabe nicht.** |
  | mehrere Bücher in einem Warten | **Wartet auf Scans aus mehreren Büchern**, mit einem unbekannten Buch **; eines davon ist der Forschung nicht bekannt.** |
  | ein Buch, das die Forschung nicht kennt | **Das Buch ist der Forschung nicht bekannt – die Aufgabe hat keinen Ordner für Scans.** |
  | der Ordner fehlt | **Der Ordner für Scans fehlt – die Korrektur legt ihn an.** |

  Bietet die Forschung keine Korrektur an und hat sie einen Agenten, endet der Satz mit **Der Agent nimmt das Buch in
  die Forschung auf.** Ein Befund, den die App nicht kennt, hat nur die Überschrift.
- **Aktionen des Blocks:**
  - **Korrigieren**, nur wenn die Forschung eine ganze oder teilweise Korrektur anbietet: zeigt die Vorschau der
    Korrektur ([S4.4.9](#S4.4.9));
  - **Mit Agent besprechen** (Marke KI und Terminal, [S4.5.1](#S4.5.1)) öffnet ein Gespräch zur Aufgabe: der Agent
    erhält den Befund und schlägt eine Korrektur vor. Nur bei einer Forschung mit Agent, nicht auf dem Telefon. Bei
    einem Eintrag mit Befund steht diese Aktion nicht unter **⋯**;
  - **So lassen** schreibt sofort, ohne Vorschau, dass das Warten so richtig ist. Der Befund verschwindet, und die
    Meldung **Der Befund wird nicht mehr angeboten** hat 8 s lang **Rückgängig**. Die Forschung bietet den Befund
    wieder an, wenn sich das Warten der Aufgabe ändert.
- **Grenzen:**
  - Forschung nicht erreichbar (das Verfolgen ist beendet oder die Brücke antwortet nicht): **Korrigieren** und **So
    lassen** gehen nicht, und darunter steht **Die Forschung ist nicht erreichbar – die Korrektur lässt sich jetzt
    nicht schreiben.**;
  - ein Befund, der inzwischen verschwunden ist: die Meldung **Der Befund gilt nicht mehr – die Aufgabe ist richtig
    erfasst.**;
  - ein Klick direkt nach dem Verschieben der Zeilen (ein anderer Befund wurde korrigiert oder ist verschwunden)
    bewirkt nichts, damit kein anderer Eintrag getroffen wird;
  - eine Forschung ohne die Prüfung: die Einträge sind wie bisher, ohne Marke und Block.
- **Bedienung:** App: **Forschungsübersicht → Wartet auf Bearbeitung**, Klick auf einen Eintrag mit der Marke.
  Terminal: `strom task audit` ([R6.9](R6-awaiting-action.md#R6.9)).
- **Gilt seit:** App 3.30.0, Forschung 1.35.0

<!-- zdroj: app:929d7813, ed7f7a04, 287ebc72, 01a1e760 src/research-audit.ts TASKS_AUDIT_FEATURE tasks.audit, auditExplain (text; books + BooksUnknown; unknown; folder; agentAdds jen fix none s agentem; neznámý druh jen nadpis) · src/ui/waiting-task-ui.ts waitingAuditShown, waitingAuditMarkEl (trojúhelník, title), waitingAuditEl (auditFix jen fix ≠ none, discuss s researchLinkMark task chat jen s agentem a ne sheet, auditKeep), keepWaitingAudit (toast auditKept 8000 ms, Vrátit → unkeep), waitingAuditGone (auditGone), auditResearchUnavailable (ended, lostSince), shiftHeld · src/ui/research-overview-ui.ts:1899 značka v hlavičce, :2088 blok v detailu, :2192 a :2462 chat ne pod ⋯ · src/ui/research-ui.ts panel auditMarkPanel · strings.ts live.waitingAudit.* · CHANGELOG.cs.md 3.30.0 „Kontrola úkolu“ · ZADANI_DEV_kontrola-ukolu.md · dirigent:spec/109 K1.4–K1.6, prace/1117-app-109-kontrola (D1 složka, D2 neznámý kód) · app:cf12b70d auditKindBooks „z více knih“ -->

<a id="S4.4.9"></a>
### S4.4.9 Vorschau der Korrektur und Rückgängig

**Korrigieren** schreibt nicht sofort. Es zeigt zuerst, was die Korrektur ändert, und schreibt erst mit dem zweiten
**Korrigieren** unter der Vorschau.

- **Vorschau** (an der Stelle der Aktionen des Blocks; **Vorschau wird geladen…**, bis die Forschung sie schickt):
  - **Was sich ändert**: **Diese Aufgabe** „wartet dann auf die Scans 112–113 aus dem Buch …“, „wartet dann auf Scans
    aus dem Buch …; die Scan-Nummern sind nicht bekannt“ oder „der Ordner … wird angelegt“; **Neue Aufgabe** für jedes
    weitere Buch („für die Scans … aus dem Buch …“, „für das Buch …“; bei einem Buch, das nicht in der Forschung ist,
    „das Buch fehlt in der Forschung, die neue Aufgabe wartet weiter als Text“);
  - **Was bleibt**: was die Korrektur nicht tut, zum Beispiel „Das Buch … fehlt in der Forschung – der Agent ergänzt
    es.“ Beim ersten solchen Buch steht **Mit Agent besprechen**;
  - unter der Vorschau „Die Korrektur ändert nur, worauf die Aufgabe wartet, und lässt sich rückgängig machen.“ und
    **Abbrechen** · **Korrigieren**. **Abbrechen** oder Esc schließt die Vorschau und gibt den Fokus an
    **Korrigieren** im Block zurück. Geöffnet ist immer nur eine Vorschau.
- **Nach dem Schreiben** (**Wird korrigiert…**): die Meldung **Korrigiert** mit **Rückgängig** für 8 s. Liegen die
  Bilder schon im Ordner und hat die Aufgabe alle, **Korrigiert – die Scans sind schon gespeichert, die Aufgabe läuft
  weiter.** **Rückgängig** nimmt die Korrektur ohne Vorschau zurück (**Rückgängig gemacht – die Aufgabe wartet wie
  zuvor.**). Hat sich die Aufgabe inzwischen geändert, **Rückgängig nicht mehr möglich – die Aufgabe hat sich
  inzwischen geändert.** Ist die Meldung verschwunden, lässt sich die Korrektur nur im Terminal zurücknehmen
  (`strom task audit T… --unfix`, [R6.9.1](R6-awaiting-action.md#R6.9.1)).
- **Grenzen:**
  - die Vorschau gilt für die Aufgabe, wie sie beim Anzeigen war. Hat sich die Aufgabe inzwischen geändert: **Die
    Aufgabe hat sich inzwischen geändert.** **Die Vorschau entspricht nicht dem aktuellen Stand.** mit **Neu laden**.
    Weitere Ablehnungen stehen unter der Vorschau: **Die Forschung schreibt gerade – ein neuer Versuch ist gleich
    möglich.**, **Die Forschung ist gesperrt – die Korrektur lässt sich jetzt nicht schreiben.**, **Kein Platz auf
    dem Datenträger der Forschung – die Korrektur wurde nicht geschrieben.**;
  - auf dem Telefon (bis 640 px) ist die Vorschau ein Blatt von unten mit **Abbrechen** · **Korrigieren** unten, ohne
    **Mit Agent besprechen**;
  - im eigenen Fenster der **Forschungsübersicht** zeigt das Hauptfenster die Meldung.
- **Bedienung:** App: **Korrigieren** im Block **Aufgabe nicht wie nötig erfasst**; **Rückgängig** in der Meldung.
- **Gilt seit:** App 3.30.0, Forschung 1.35.0

<!-- zdroj: app:929d7813, ed7f7a04, 287ebc72, 01a1e760 src/ui/waiting-task-ui.ts openWaitingAuditFix (GET waiting/<T>/fix, auditLoading, jeden náhled), náhled (auditChanges, auditThisTask, auditNewTask, auditRemains, chat u první knihy, ne sheet; auditFixNote), confirmWaitingAuditFix (auditBusy, expect = stamp), writeWaitingAuditFix (toast auditFixed / auditFixedWoke 8000 ms, Vrátit = waitingWrite.undo), undoWaitingAuditFix (unfix, auditUndone, auditUndoFailed), cancelWaitingAuditFix (Esc, fokus na audit-fix), auditErrorText (409 auditErr409 + auditReload, 503, locked, disk), AUDIT_SHEET_ID (telefon) · src/research-audit.ts auditChangeLines (wait-images, wait-book, folder, split), auditLeftLines · src/research-link.ts postWaitingAudit (do fix/unfix/keep/unkeep, expect) · strings.ts live.waitingAudit.* · ZADANI_DEV_kontrola-ukolu.md §2 · dirigent:prace/1117-app-109-kontrola (D3 texty náhledu z op/images/title, D5 Vrátit jen v toastu) -->

<a id="S4.4.10"></a>
### S4.4.10 Forschung für diesen Stammbaum › Volkszählungen

Volkszählungen als Quelle der Forschung ([R9.12](R9-archives.md#R9.12)) lassen sich auch in der App ein- und
ausschalten. Geschrieben wird über die Brücke sofort nach dem Klick, in beide Richtungen, und es ist die Entscheidung
des Menschen in der App: ein Systemfenster erscheint nicht.

- **Gruppe Quellen** mit dem Schalter **Volkszählungen** und dem Satz „Die Forschung darf Volkszählungen als Quelle
  nutzen: ein Haushalt in einem Jahr zeigt, wer zusammen wohnte und woher jemand kam. Die meisten Archive zeigen
  Volkszählungen nur an, die Bögen werden daher meist von Hand als Bildschirmfoto geliefert.“
- **Grenzen:**
  - nur mit einer Forschung, die Volkszählungen anbietet; mit einer älteren Forschung gibt es die Gruppe nicht. Nicht
    beim Strom-Archiv und nicht bei einer Forschung, die auf einen Agenten wartet; wechselt die Forschung inzwischen
    zum Strom-Archiv, verschwindet die Gruppe;
  - nach dem Klick erscheint der neue Zustand sofort, gestrichelt und gesperrt, bis die Forschung das Schreiben
    bestätigt;
  - ausgeschaltet mit zurückgestellten Aufgaben ([R9.12.4](R9-archives.md#R9.12.4)): unter der Zeile „Zurückgestellt:
    3 Volkszählungsaufgaben. Beim Einschalten kommen diese zurück.“;
  - ohne Brücke ist der Schalter inaktiv: „Die Forschung läuft nicht. Ändern lässt es sich, sobald sie läuft.“;
  - eine Ablehnung nennt den Grund unter der Zeile, und der Schalter bleibt, wie er war (z. B. „Die Forschung ist
    beschäftigt. Gleich geht es wieder.“, gesperrte Forschung, voller Datenträger).
- **Bedienung:** App: **Forschung → Weitere Aktionen → Forschung für diesen Stammbaum… → Quellen →
  Volkszählungen**. Terminal: [R9.12](R9-archives.md#R9.12).
- **Gilt seit:** Forschung 1.36.0, App 3.31.0

<!-- zdroj: app:6edc7dc7 src/research-link.ts CENSUS_FEATURE census, LiveCensus {on, held}, sanitizeCensus · src/history-bridge.ts postBridgeCensus, censusReply (held, invalid, archive 409 census.archive, busy, locked, full) · app:80d6358c src/ui/research-tree-settings-ui.ts renderResearchCensusRow (jen s funkcí census, ne archiv ani výzkum bez agenta, gone po 409; pend přerušovaně a zamčeno; censusHeld jen vypnuto a held > 0; bez mostu storiesBridgeDown), setResearchCensus · strings.ts history.censusSection, censusTitle, censusDesc, censusHeld, storiesBridgeDown, errBusy · e2e/research-census.spec.ts · research:c7b117cd src/core/live.ts POST /census (config set census --for-tree v prostředí aplikace, bez okna) · CHANGELOG.cs.md 3.31.0 „Sčítání lidu z výzkumu“ · dirigent:spec/106 K1.1, K1.4 -->

<a id="S4.4.11"></a>
### S4.4.11 Forschung für diesen Stammbaum › Materialien: Dateien geht der Agent selbst durch

Ob der Agent an die Forschung gesendete Dateien selbst durchgeht ([R11.6](R11-material-from-the-user.md#R11.6)),
lässt sich auch in der App ein- und ausschalten. Geschrieben wird über die Brücke sofort nach dem Klick, in beide
Richtungen, und es ist die Entscheidung des Menschen in der App.

- **Gruppe Materialien** mit dem Schalter **An die Forschung gesendete Dateien geht der Agent selbst durch** und dem
  Satz „An die Forschung gesendete Dateien (Stapel, einzelne Dateien, Scans von Quellen) erhalten Aufgaben für den
  Agenten: Er ordnet sie Personen zu, benennt sie und legt Quellen an. Nutzt das Abo oder Guthaben. Aus: Die Dateien
  warten unter Materialien und werden nur auf Anfrage sortiert.“ Standardmäßig ist er ausgeschaltet.
- **Grenzen:**
  - nur mit einer Forschung, die die Einstellung anbietet; mit einer älteren Forschung gibt es die Gruppe nicht, und
    es gelten die bisherigen Texte. Nicht beim Strom-Archiv und nicht bei einer Forschung, die auf einen Agenten
    wartet; wechselt die Forschung inzwischen zum Strom-Archiv, verschwindet die Gruppe;
  - nach dem Klick erscheint der neue Zustand sofort, gestrichelt und gesperrt, bis die Forschung das Schreiben
    bestätigt;
  - ohne Brücke ist der Schalter inaktiv: „Die Forschung läuft nicht. Ändern lässt es sich, sobald sie läuft.“;
  - eine Ablehnung nennt den Grund unter der Zeile, und der Schalter bleibt, wie die Forschung ihn hat (beschäftigte
    oder gesperrte Forschung, das Schreiben hält ein anderer, voller Datenträger);
  - der Schalter gilt für diesen Stammbaum; dieselbe Einstellung gilt auch für Fotos vom Telefon
    ([S5.4](S5-phone.md#S5.4)).
- **App neuer als 3.41.0 (Forschung neuer als 1.46.0):** statt der Gruppe **Materialien** gibt es **Materialien mit
  dem Agenten verarbeiten**. Die bisherige Einstellung bleibt, wie sie war; mit einer älteren Forschung sind die
  Zeilen wie bisher.
  - **Wann:** **Nur per Klick** (die Dateien warten unter Materialien) oder **Automatisch nach dem Hochladen** (nutzt
    das Abo oder Guthaben ohne weitere Nachfrage; Titel und Verknüpfungen werden gleich geschrieben, Rahmen warten als
    Vorschlag). Es ist die bisherige Wahl, dass der Agent Dateien selbst durchgeht.
  - **Was:** Titel, Datum und Zuordnung immer; **Personen und Häuser auf Fotos** lässt sich einschalten
    (`regions.auto`). Danach wird der Dialog **Mit dem Agenten verarbeiten…** vorausgefüllt
    ([A3.5.8](A3-evidence-in-the-app.md#A3.5.8)).
  - **Beim manuellen Start:** **Kosten vor manuellem Start nennen** ([S4.4.13](#S4.4.13)).
- **Bedienung:** App: **Forschung → Weitere Aktionen → Forschung für diesen Stammbaum… → Materialien → An die
  Forschung gesendete Dateien geht der Agent selbst durch**. Terminal: [R11.6](R11-material-from-the-user.md#R11.6).
- **Gilt seit:** Forschung 1.36.0, App 3.31.0

<!-- zdroj: app:74d06317 src/ui/research-tree-settings-ui.ts renderResearchIntakeRow (features intake.auto, /status.intake, researchAgentlessFor, storiesBridgeDown, pend), setResearchIntake (POST /intake, archive → gone, busy, held, locked, full) · src/research-link.ts postBridgeIntake · strings.ts history.intakeSection, intakeTitle, intakeDesc · research:src/core/live.ts POST /intake (intake.body, intake.archive), /status intake · dirigent:spec/130 K2.1 · app:69260176, 320d40c7 -->

<a id="S4.4.12"></a>
### S4.4.12 Forschung für diesen Stammbaum › Agenten gleichzeitig höchstens

Im Fenster **Forschung für diesen Stammbaum…** steht unter der Wahl des Agenten die Zeile **Agenten gleichzeitig
höchstens**: wie viele Läufe gleichzeitig am Stammbaum arbeiten dürfen, der Lauf der ganzen Warteschlange und die
Läufe der Richtungen zusammen ([R7.10.1](R7-when-the-agent-works.md#R7.10.1)).

- **Grenzen:**
  - ein Feld mit **−** und **+**, von 1 bis zur Obergrenze, die die Forschung angibt (10); darunter „Standard 3. Die
    Arbeit an der ganzen Warteschlange zählt mit.“;
  - ein Senken schreibt die App sofort über die Brücke. Ein Senken unter die Zahl der laufenden Läufe hält keinen an;
    neue starten nicht;
  - ein Erhöhen aus der App ist nicht möglich: der Wert kehrt zurück, und die Zeile sagt „Erhöhen lässt es sich nur
    im Terminal der Forschung.“ mit dem Befehl `strom config set run.parallel 4` zum Kopieren;
  - bei voller Zahl sind **Agent auf diese Richtung ansetzen** ([S4.3.3](#S4.3.3)) und **An der Warteschlange
    arbeiten…** ([S4.2.3](#S4.2.3)) nicht verfügbar, und der Link **Einstellungen ›** öffnet dieses Fenster bei dieser
    Zeile. Die laufenden Läufe ändern sich nicht;
  - die Zeile fehlt bei einer älteren Forschung (es gilt 3), im Strom-Archiv und bei einer Forschung, die auf einen
    Agenten wartet.
- **Bedienung:** App: **Forschung → Weitere Aktionen → Forschung für diesen Stammbaum… → Agenten gleichzeitig
  höchstens**. Terminal: `strom config set run.parallel <n>`.
- **Gilt seit:** App 3.31.0 (Forschung 1.36.0)
- **App neuer als 3.41.0 (Forschung neuer als 1.46.0):** ein Erhöhen bietet die Schaltfläche **Auf N erhöhen** mit dem
  Satz „Jetzt gilt N. Die Erhöhung bestätigt das Forschungsterminal.“ Sie öffnet das Terminal, wo ein Mensch es
  bestätigt ([R7.10.1](R7-when-the-agent-works.md#R7.10.1)). Weder das Telefon noch der Agent erhöht die Zahl.

<!-- zdroj: app:78bdac63 strings.ts runsMaxRaiseTo, runsMaxNow · research:94e3711c run.limitLink -->
<!-- zdroj: app:4de0835a src/ui/research-tree-settings-ui.ts renderResearchRunsRow (pod dl.research-tree-agent; bez run.limit, v archivu a bez agenta se nekreslí; RUN_LIMIT_MIN 1, cap z výzkumu), setResearchRunsMax (POST settings/runs, 403 runs.raise → runsMaxRaise + příkaz) · src/research-runs.ts atRunLimit · strings.ts research.runsMax, runsMaxHint, runsMaxRaise, live.runsLimitReached, runsSettingsLink · research:src/core/live.ts runsLimitWrite, src/core/liveruns.ts runLimits (cap 10) · app:docs/ZADANI_DEV_beh-po-liniich.md §5 · dirigent:spec/126 K2.3 -->

<a id="S4.4.13"></a>
### S4.4.13 Forschung für diesen Stammbaum › Materialien: mit dem Agenten sortieren ohne Nachfrage

In der Gruppe **Materialien** des Fensters **Forschung für diesen Stammbaum…** steht der Schalter **Mit dem Agenten
sortieren ohne Nachfrage** ([R11.5.3](R11-material-from-the-user.md#R11.5.3)). Ausschalten lässt er sich in der
App sofort, einschalten in der App nach einer Bestätigung oder im Terminal der Forschung.

- **Schalter:** „Mit dem Agenten sortieren… nennt die Kosten nicht vor jedem Sortieren; es startet weiterhin nur per
  Klick. Jedes Sortieren nutzt das Abo oder Guthaben. Gilt für diesen Stammbaum.“ Standardmäßig ist er
  ausgeschaltet; er zeigt, was die Forschung sagt.
- **Grenzen:**
  - das Ausschalten schreibt die App sofort über die Brücke, ohne Rückfrage;
  - das Einschalten fragt zuerst: **Mit dem Agenten sortieren ohne Nachfrage?** „Das Sortieren fragt dann nicht mehr
    jedes Mal nach der Bestätigung der Kosten und nutzt das Abo oder Guthaben des KI-Agenten ohne weitere
    Nachfrage. Gilt für diesen Stammbaum.“ mit **Einschalten**. **Abbrechen** schreibt nichts, und der Schalter
    bleibt ausgeschaltet. Nach **Einschalten** schreibt die Forschung `sort.confirm no` für diese Forschung und eine
    Zeile ins Protokoll der Brücke, dass die Strom-App auf diesem Computer die Rückfrage ausgeschaltet hat;
  - einschalten aus der App lässt es sich nur in der App auf dem Computer mit der Forschung und mit einer Forschung,
    die das anbietet. Sonst lehnt die Forschung das Einschalten ab: der Schalter bleibt ausgeschaltet, und darunter
    steht „Nicht eingeschaltet. Befehl für das Terminal der Forschung:“ mit dem Befehl
    `strom config set sort.confirm no --for-tree` zum Kopieren. Der Satz verschwindet, sobald die Forschung sagt,
    dass er eingeschaltet ist. Eine Forschung, die das Einschalten aus der App nicht anbietet, hat in der
    Beschreibung des Schalters auch den Satz „Einschalten lässt es sich nur im Terminal der Forschung.“, und die App
    fragt dann nicht vorher;
  - eingeschaltet: der Dialog **Mit dem Agenten sortieren…** nennt die Kosten nicht; das Sortieren startet weiterhin
    nur mit seiner Schaltfläche, und das Etikett KI und die Zahl der Dateien bleiben
    ([A3.5.8](A3-evidence-in-the-app.md#A3.5.8));
  - nur mit einer Forschung, die die Einstellung anbietet; nicht im Strom-Archiv und nicht bei einer Forschung, die
    auf einen Agenten wartet. Ohne Brücke ist der Schalter inaktiv wie bei **An die Forschung gesendete Dateien geht
    der Agent selbst durch** ([S4.4.11](#S4.4.11)).
- **App neuer als 3.41.0 (Forschung neuer als 1.46.0):** der Schalter heißt **Kosten vor manuellem Start nennen** und
  ist umgekehrt: eingeschaltet bedeutet dasselbe wie bisher das ausgeschaltete **Mit dem Agenten sortieren ohne
  Nachfrage**. Das Ausschalten fragt **Ohne Kostenangabe starten?** mit **Nicht nennen** und geht nur auf dem Computer
  mit der Forschung; einschalten lässt er sich von überall.
- **Bedienung:** App: **Forschung → Weitere Aktionen → Forschung für diesen Stammbaum… → Materialien → Mit dem
  Agenten sortieren ohne Nachfrage**. Terminal: `strom config set sort.confirm no|ask --for-tree`.
- **Gilt seit:** App 3.32.0 (Forschung 1.37.0)

<!-- zdroj: app:7674ee44 src/ui/research-tree-settings-ui.ts sortConfirm, showSort (SORT_CONFIRM_FEATURE, /status.sort, ne bez agenta), setResearchSortConfirm (POST /settings/sort ask hned; 403 sort.raise → příkaz, přepínač vypnutý, dokud status neřekne no; bez mostu storiesBridgeDown) · src/research-link.ts postBridgeSortConfirm · src/ui/material-sort-ui.ts (no: bez ceny, jen tlačítkem, štítek AI a počet) · strings.ts history.sortConfirmTitle, sortConfirmDesc, sortConfirmRaise · research:5520e0ac src/core/live.ts POST /settings/sort (403 sort.raise {command}, 409 sort.archive), /status sort · dirigent:spec/102 U8 · zapnutí z aplikace: app:e02c706d switchResearchConfirm (s SORT_CONFIRM_APP_FEATURE showConfirm sortConfirmAskText/Title, confirmSwitchOn; Zrušit nic), raiseNote (403 sort.raise → sortConfirmRaise + příkaz), bez sort.confirm.app sortConfirmTerminalOnly a bez dialogu · strings.ts history.sortConfirmAskTitle, sortConfirmAskText, confirmSwitchOn · research:ce89202a src/core/live.ts sortConfirmWrite (lowersFrom: jen fetch prohlížeče na tomto počítači, jinak 403 sort.raise {command}), noteLive ui.live.unasked.sort · BRIDGE_FEATURES sort.confirm.app · dirigent:spec/123 P2 K2.1–K2.6 · app:69260176, 320d40c7 -->

<a id="S4.4.14"></a>
### S4.4.14 Erneut über den Agenten versuchen

Ein Eintrag, den die Forschung an den Agenten zurückgeben lässt ([R6.7.3](R6-awaiting-action.md#R6.7.3)), sagt, warum
er jetzt wartet, und hat die Schaltfläche **Erneut über den Agenten versuchen**. Die Gruppe eines Archivs mit mehreren
solchen Einträgen gibt sie auf einmal zurück.

- **Zeile Jetzt** (geöffneter Eintrag, statt des Hinweises zum Browser): **Jetzt:** und der Grund nach der Forschung:
  - „Der Browser des Agenten hat Downloads von … zurückgehalten. Sobald automatische Downloads im Browserprofil des
    Agenten erlaubt sind, speichert der Agent sie selbst.“ (ohne bekannte Website „… von der Website des Archivs …“);
  - „Das Speichern der Bilder wurde unterbrochen; die Sitzung des Agenten endete mittendrin.“;
  - „Der Browser des Agenten ist jetzt bereit; der Agent speichert die Bilder selbst.“;
  - „Die Seite liegt in einem Archiv-Viewer, aus dem sich keine Bilder speichern lassen: Der Agent liest sie nur am
    Bildschirm, kein Bild wird gespeichert.“;
  - Erweiterung nicht verbunden: „Mit der Erweiterung Claude in Chrome würde der Agent die Bilder selbst speichern.
    Sobald die Erweiterung verbunden ist, kann die Aufgabe an den Agenten zurückgehen.“ und am Computer ein Link zur
    Erweiterung; der Agent ohne Browser: „Mit Claude Code und der Erweiterung Claude in Chrome würde der Agent die
    Bilder selbst speichern.“;
  - ein schon zurückgegebener Eintrag, der wieder wartet, endet mit „– erneut versucht 18:40, wieder
    zurückgehalten“ (oder „wartet wieder“); die Zeit heute, „gestern 18:40“, sonst mit Tag und Monat.
- **Schaltfläche des Eintrags:** **Erneut über den Agenten versuchen** mit der Zahl der Bilder, die der Aufgabe noch
  fehlen („· 2 Bilder“), bei einer Seite nur zum Lesen am Bildschirm „· nur lesen“; ohne bekannte Zahl ohne Zahl.
  - Sie ist die Hauptaktion, wenn der Agent sofort weitermachen kann (zurückgehaltene Downloads, unterbrochenes
    Speichern, bereiter Browser, Lesen am Bildschirm); der Schritt **Bilder hinzufügen** des Blocks **Liefern**
    ([S4.4.7](#S4.4.7)) ist dann nur umrandet. Mit nicht verbundener Erweiterung oder einem Agenten ohne Browser ist
    sie umrandet neben der Hauptaktion.
  - Beim Block **Liefern** steht sie unter der Zeile **Jetzt**, sonst zwischen den Aktionen des Eintrags.
  - Ein Klick gibt die Aufgabe sofort zurück, ohne Bestätigung: der Eintrag verschwindet und eine Meldung sagt „An den
    Agenten zurückgegeben – er nimmt sie als Nächstes.“ (die Forschung arbeitet gerade), sonst „An den Agenten
    zurückgegeben – als Erstes in der Warteschlange; der Agent nimmt sie beim nächsten Start.“
  - Eine Ablehnung steht in der Zeile des Eintrags: „Die Aufgabe wartet inzwischen auf etwas anderes; nicht
    zurückgegeben.“, „Die Aufgabe kann nicht mehr zurückgehen.“, „Die Recherche antwortet gerade nicht; nichts wurde
    zurückgegeben.“
- **Limit:** ein Eintrag, der 3× in 24 Stunden zurückgegeben wurde, hat statt der Schaltfläche „Kann ab morgen 9:12
  wieder an den Agenten zurückgehen – 3 Versuche in 24 Stunden.“
- **Gruppe eines Archivs:** in der Leiste eines Archivs ([S4.4](#S4.4)) mit mindestens zwei Einträgen, die jetzt
  zurückgehen können, steht **Alle erneut über den Agenten versuchen (N Aufgaben, M Bilder)**, auch bei einer
  eingeklappten Gruppe:
  - die Zahlen gelten für die ganze Gruppe, nicht nur für die Einträge, die eine Suche zeigt. Sagt ein Eintrag seine
    Zahl der Bilder nicht, steht „mindestens M Bilder“; sind alle nur zum Lesen am Bildschirm, „nur lesen“; ohne
    bekannte Bilder nur „(N Aufgaben)“. Die Einträge am Limit stehen hinter der Schaltfläche: „· 1 erst ab morgen
    9:12“;
  - ein Klick öffnet an Ort und Stelle die Frage „2 Aufgaben (5 Bilder) an den Agenten zurückgeben? Sie kommen sofort
    an die Reihe.“ mit **Zurückgeben** und **Abbrechen** (auch Esc). **Zurückgeben** gibt alle Einträge der Gruppe,
    die zurückgehen können, auf einmal zurück, oder keinen; die Meldung „An den Agenten zurückgegeben: 2 Aufgaben,
    sofort an der Reihe.“, bei einer Ablehnung „Nichts wurde zurückgegeben: …“, und die Schaltfläche bleibt;
  - warten zwei oder mehr Einträge der Gruppe aus demselben Grund, steht die Zeile **Jetzt** einmal in der Leiste und
    die Einträge haben sie nicht.
  - In Gruppen nach Buch und bei Fragen zu Orten gibt es die Schaltfläche der Gruppe nicht.
- **Telefon:** nur die Zeile **Jetzt** und der Satz „Zurückgeben an den Agenten geht in der App am Computer.“ (am
  Limit der Satz des Limits), ohne Schaltflächen; jeder Eintrag hat seine eigene Zeile **Jetzt**.
- **Grenzen:** nur in der **Forschungsübersicht** und ihrem eigenen Fenster ([S4.1.6](#S4.1.6)), nicht im kleinen
  Panel; nur mit einer Forschung, die das Zurückgeben kann. Mit einer älteren Forschung hat der Eintrag weder die
  Zeile **Jetzt** noch die Schaltfläche. Ein Agent startet die Schaltfläche nicht: zurückgeben darf nur der Mensch
  ([R6.6](R6-awaiting-action.md#R6.6)).
- **Bedienung:** App: **Forschungsübersicht → Wartet auf Bearbeitung**, geöffneter Eintrag, **Erneut über den
  Agenten versuchen**; in der Leiste eines Archivs **Alle erneut über den Agenten versuchen** · Terminal: **Was
  wartet** → **An den Agenten zurückgeben** ([R6.7.3](R6-awaiting-action.md#R6.7.3)).
- **Gilt seit:** App 3.32.0 (Forschung 1.37.0)
- **Ab App 3.34.0 mit Forschung 1.39.0:** die Forschung bietet die Rückgabe auch bei Einträgen **Web**, einer
  Prüfung einer Website und **Sonstiges** bei einem Archiv an, in das der Browser des Agenten darf
  ([R6.7.3](R6-awaiting-action.md#R6.7.3)). Ein solcher Eintrag hat die Aktionen eines Website-Eintrags: zuerst
  **Erneut über den Agenten versuchen**, dann die Antwort, die Website und den Chat; die Zeile **Jetzt** steht über
  den Aktionen. Ohne verbundene Erweiterung ist **Erneut über den Agenten versuchen** umrandet und steht nach der
  Antwort. Eine Prüfung einer Website wird im Terminal beantwortet. Dasselbe gälte für **Brief** und **Familie**,
  die Forschung bietet ihnen die Rückgabe aber nicht an. Auf dem Telefon, mit einer älteren Forschung und bei einem
  Eintrag ohne Rückgabe bleiben die Aktionen wie bisher; Entscheidungen haben sie nie.

<!-- zdroj: app:c4efff9e src/research-waiting.ts RETRY_OTHER_KINDS (other, letter, family), waitingRetryOtherKind (ctx.retry, ne phone, writes.retry, w.retry), waitingActions ANSWER_ORDER [retry, answer, web, chat, folder] (check: answer v terminálu; no-extension: retry za answer) · src/__tests__/research-waiting-retry.test.ts „another kind with retry (K1.6)“ · e2e/waiting-retry.spec.ts · research:165dd211 src/core/retry.ts retryOf (web, check, other u archivu přes prohlížeč; ne letter, family) · CHANGELOG.md 3.34.0 „Retry with the agent“ · dirigent:spec/089 K1.6 -->
<!-- zdroj: app:c574752a, 3c6a554d, 75b71f5a src/research-waiting.ts waitingRetryReason (held/heldNoHost, stopped, ready, screen, no-extension waitNoExt + afterExt + extLink, agent-without-browser waitAgent, again → againHeld/againWaits), retryWhenText (dnes, včera, zítra, den a měsíc), waitingRetryCount, waitingRetryLimitText, waitingRetryMain (ne no-extension/agent-without-browser), waitingActions ctx.retry (jen přehled, ne telefon, w.retry.can), waitingGroupRetry (n, atLeast, readOnly, later), groupRetry*Text, waitingGroupRetryReason (≥ 2, stejné why+host) · src/ui/research-overview-ui.ts waitingRetryEl (Teď, limit, telefon R.phone, tlačítko primary/secondary), waitingRetryOffered (ne sheet, can, writes.retry), waitingGroupRetryOffer (ne sheet, ne kniha, ne místa, offer.n < 2 → nic, celá skupina s.waiting), waitingGroupRetryNow (ne telefon), browserNote jen bez w.retry · src/ui/waiting-task-ui.ts waitingDeliverEl retryMain (③ obrysová) · src/ui/research-waiting-write-ui.ts retryWaitingItem (doneRunning/doneIdle podle běhu, limit → can false, waitingRetryRefusedText) · src/ui/overview-window-ui.ts waiting-agent-retry, waiting-group-agent-retry · src/research-link.ts WAITING_RETRY_FEATURE · strings.ts live.waitingRetry, research.browser.waitNoExt, waitAgent · e2e/waiting-retry.spec.ts, waiting-retry-group.spec.ts · dirigent:prace/1124-app-089-zkusit-znovu (Výsledek, odchylky sub1–sub3), spec/089 K1.1–K3.1 -->

<a id="S4.4.15"></a>
### S4.4.15 Forschung für diesen Stammbaum › Start des Agenten: Agenten ohne Bestätigung starten

In der Gruppe **Start des Agenten** des Fensters **Forschung für diesen Stammbaum…** steht der Schalter **Agenten
ohne Bestätigung starten**: die Einstellung dieses Computers `run.confirm` ([S4.5.5](#S4.5.5)) aus der App.
Ausschalten lässt er sich sofort, einschalten nach einer Bestätigung.

- **Schalter:** „Aktionen der App, die den Agenten starten, laufen im Terminal der Forschung ohne Bestätigung an.
  Jeder Lauf nutzt das Abo oder Guthaben. Gilt für alle Forschungen auf diesem Computer.“ Standardmäßig ist er
  ausgeschaltet; er zeigt, was die Forschung sagt.
- **Grenzen:**
  - er gilt für alle Forschungen auf diesem Computer, nicht nur für diesen Stammbaum;
  - das Ausschalten schreibt die App sofort über die Brücke, ohne Rückfrage (`strom config unset run.confirm`);
  - das Einschalten fragt zuerst: **Agenten ohne Bestätigung starten?** „Aktionen der App, die den KI-Agenten
    starten, laufen dann im Terminal der Forschung ohne Nachfrage an und nutzen das Abo oder Guthaben der KI. Gilt
    für alle Forschungen auf diesem Computer.“ mit **Einschalten**. **Abbrechen** schreibt nichts, und der Schalter
    bleibt ausgeschaltet. Nach **Einschalten** schreibt die Forschung `run.confirm no` und eine Zeile ins Protokoll
    der Brücke, dass die Strom-App auf diesem Computer die Rückfrage ausgeschaltet hat;
  - einschalten lässt er sich nur in der App auf dem Computer mit der Forschung. Sonst lehnt die Forschung das
    Einschalten ab: der Schalter bleibt ausgeschaltet, und darunter steht „Nicht eingeschaltet. Befehl für das
    Terminal der Forschung:“ mit dem Befehl `strom config set run.confirm no` zum Kopieren;
  - was dann ohne Rückfrage startet und was weiter fragt, bestimmt die Forschung ([S4.5.5](#S4.5.5)); eine Frage mit
    einem Preis in Geld bleibt;
  - nur mit einer Forschung, die die Einstellung anbietet; nicht im Strom-Archiv und nicht bei einer Forschung, die
    auf einen Agenten wartet. Ohne Brücke ist der Schalter inaktiv wie bei **An die Forschung gesendete Dateien geht
    der Agent selbst durch** ([S4.4.11](#S4.4.11)).
- **Bedienung:** App: **Forschung → Weitere Aktionen → Forschung für diesen Stammbaum… → Start des Agenten → Agenten
  ohne Bestätigung starten**. Terminal: [S4.5.5](#S4.5.5).
- **Gilt seit:** App 3.32.0 (Forschung 1.37.0)

<!-- zdroj: app:e02c706d src/ui/research-tree-settings-ui.ts runConfirm (RUN_CONFIRM_FEATURE, /status.work.confirm, ne bez agenta), renderResearchIntakeRow (fieldset runConfirmSection), switchResearchConfirm (vypnout hned; zapnout showConfirm runConfirmAskText/Title, confirmSwitchOn; Zrušit nic), setResearchRunConfirm (raise → raiseNote sortConfirmRaise + příkaz; archive → řádek pryč; bez mostu storiesBridgeDown) · src/history-bridge.ts postBridgeRunConfirm · strings.ts history.runConfirmSection, runConfirmTitle, runConfirmDesc, runConfirmAskTitle, runConfirmAskText, confirmSwitchOn, sortConfirmRaise · research:ce89202a src/core/live.ts POST /settings/run (ask: config unset run.confirm; no: jen fetch prohlížeče na tomto počítači, jinak 403 run.raise {command: strom config set run.confirm no}; 409 run.archive), noteLive ui.live.unasked.run · BRIDGE_FEATURES run.confirm · dirigent:spec/123 P2 K2.1–K2.6 -->

<a id="S4.4.16"></a>
### S4.4.16 Der Filter in Wartet auf Bearbeitung

Der Abschnitt **Wartet auf Bearbeitung** in der **Forschungsübersicht** lässt sich wie die Warteschlange
([S4.2.4](#S4.2.4)) eingrenzen: nach Abschnitt, Ort und Phase. Die App filtert selbst in den Einträgen, die sie schon
hat.

- **Abschnitte:** die Chips **Entscheidungen**, **Bilder**, **Briefe**, **Familie**, **Web**, **Sonstiges** sind
  Schalter; mehrere lassen sich auf einmal wählen (ein Eintrag eines von ihnen, „oder“). **Alle** hebt die Wahl auf.
  Die Wahl der Abschnitte bleibt wie bisher auf diesem Gerät gespeichert.
- **Filter ▾:** unter den Chips steht eine Zeile mit der Reihenfolge links ([S4.4.3](#S4.4.3)) und **Filter ▾**, der
  anbietet:
  - **Ort**: Archiv, Amt oder anderer Ort, unter dem die Einträge in Gruppen stehen, mit Anzahlen;
  - **Phase**: **Zu erledigen** und **Wartet auf Antwort**.

  Innerhalb einer Gruppe gilt „oder“, zwischen den Gruppen und mit den Abschnitten „und“. Eine Gruppe mit nur einem
  Wert wird nicht angeboten. Die gewählten Werte stehen in der Zeile mit × und **Filter aufheben**. Auf dem Telefon ist
  der Filter ein Blatt am unteren Rand **Filter: Wartet auf Bearbeitung** mit **5 Einträge zeigen**.
- **Grenzen:**
  - wenn nichts zum Filter passt: „Nichts Ausstehendes passt zum Filter.“ mit **Filter aufheben**;
  - **Schneller durch Herunterladen** ([S4.4.5](#S4.4.5)) gibt es nur ohne gewählten Ort und ohne gewählte Phase;
  - die Art in der Zeile eines Eintrags ist das Wort des Chips (**Briefe** auch bei einem einzigen Brief), und ein
    Tippen fügt ihren Abschnitt der Wahl hinzu;
  - Ort und Phase überstehen das Erneuern der Übersicht und gelten auch im eigenen Fenster der Übersicht; sie enden mit
    dem Schließen der Übersicht oder dem Ende des Verfolgens und werden nirgends gespeichert. Die Eingrenzung auf eine
    Richtung oder Person ([S4.4](#S4.4)) und die Suche ([S4.4.2](#S4.4.2)) verbinden sich mit dem Filter.
- **Bedienung:** App: **Forschungsübersicht → Wartet auf Bearbeitung**, Chips der Abschnitte und **Filter ▾**.
- **Gilt seit:** App 3.38.0

<!-- zdroj: app:5e62cf6f src/ui/waiting-filter-ui.ts (WAITING_FILTER_KEY strom-live-overview-waiting-filter, seznam oddílů; místo a fáze pro bridge.base, konec zavřením Přehledu nebo sledování, neukládají se), src/research-waiting.ts waitingSectionsOf, narrowWaiting, waitingPlaceTags (jen dvě a více hodnot), waitingPhase · strings.ts live.waitingChips (letter Dopisy), waitingKinds, waitingPlace, waitingPhase, waitingFilterDialog, waitingFilterEmpty, waitingFilterShow, queueFilter, queueFilterClear · dirigent:spec/180 K2.1–K2.3 -->

<a id="S4.4.17"></a>
### S4.4.17 Forschung für diesen Stammbaum › Agent, Modell und Gründlichkeit

Im Fenster **Forschung für diesen Stammbaum…** lassen sich der Standard-Agent, das Modell und die Gründlichkeit wählen,
mit denen die Forschung arbeitet: selbstständige Arbeit, Läufe von Richtungen, Gespräch und aus der App gestartete
Arbeit. Geschrieben wird sofort über die Brücke, ohne Terminal ([R12.11](R12-where-the-agent-works.md#R12.11)).

- **Zeilen:** unter der Zeile **Agent** die Auswahlen **Modell** und **Gründlichkeit**:
  - **Agent** ist eine Auswahl nur bei zwei und mehr Agenten, die die Forschung auf diesem Computer kennt; sonst
    bleibt er Text. Ein Agent, der hier nicht geht, ist nicht verfügbar, mit Grund („nicht auf diesem Computer“, „nur
    Desktop-App, keine Kommandozeile“, „gerade nicht verfügbar“). Ein Standard-Agent, der gerade nicht geht, bleibt
    gewählt, mit dem Satz „Der Standard Codex geht gerade nicht: … Läufe aus der App bieten einen anderen Agenten
    an.“;
  - **Modell** und **Gründlichkeit** bietet die Forschung für den gewählten Agenten an; die Gründlichkeiten von der
    niedrigsten („schnell“, „normal“, „höher“, „am höchsten“), die letzte „laut Einstellungen des Agenten“. Ein Agent
    ohne Wahl der Gründlichkeit hat die Zeile **Gründlichkeit** nicht. Ein anderer Agent bringt sein Modell und seine
    Gründlichkeit mit;
  - der Schalter **Nur für diesen Stammbaum** (eingeschaltet, wenn der Stammbaum einen eigenen Wert hat) mit dem Satz
    „Gilt für alle Stammbäume auf diesem Computer und für die nächsten Läufe aus der App und dem Terminal. Laufende
    Läufe enden unverändert.“, eingeschaltet „Gilt nur für diesen Stammbaum; andere behalten ihren Standard. Laufende
    Läufe enden unverändert.“
- **Grenzen:**
  - jede Änderung wird sofort geschrieben; während des Schreibens sind die Auswahlen gesperrt, danach „Gespeichert:
    …“. Eine Ablehnung stellt den früheren Wert wieder her, mit dem Grund darunter; eine beschäftigte Forschung bietet
    **Erneut versuchen** an. Ohne Brücke sind die Auswahlen nicht verfügbar;
  - schreiben darf nur die App auf dem Computer mit der Forschung. Auf einem Gerät ([S5](S5-phone.md)) sind die Zeilen
    Text mit dem Satz „Standard-Agent, Modell und Gründlichkeit lassen sich auf … ändern.“;
  - eine höhere Gründlichkeit verbraucht das Abonnement schneller; wählen darf sie nur der Mensch
    ([R12.11](R12-where-the-agent-works.md#R12.11));
  - die Wahl für einen Lauf ist im Fenster des Starts und ändert den Standard nicht ([S4.2.3](#S4.2.3));
  - mit einer älteren Forschung zeigt das Fenster den Agenten wie bisher als Text.
- **Bedienung:** App: **Forschung → Weitere Aktionen → Forschung für diesen Stammbaum…**, Zeilen **Agent**,
  **Modell**, **Gründlichkeit**, **Nur für diesen Stammbaum**. Terminal: `strom agents use <agent> --model …
  --effort … [--for-tree]` ([R12.11](R12-where-the-agent-works.md#R12.11)).
- **Gilt seit:** App 3.38.0 (Forschung 1.43.0)
- **App neuer als 3.41.0 (Forschung neuer als 1.46.0):** die Gruppe **Zweiter Leser der Bilder** schaltet eine zweite,
  unabhängige Lesung der Bilder durch einen anderen Agenten oder ein anderes Modell ein
  ([R8.3](R8-reading-scans.md#R8.3)):
  - **Aus** (Standard), **Bei Unsicherheit** (ein zweites Mal nur Bilder, deren erste Lesung unsicher ist oder nicht
    zum Baum passt) und **Immer** (jedes Bild, aus dem Angaben geschrieben werden; verbraucht am meisten). Dazu Agent,
    Modell und Gründlichkeit, **Bei Prüfaufgaben immer** (nur bei **Bei Unsicherheit**) und **Nur für diesen
    Stammbaum**;
  - es wird sofort geschrieben; das erste Einschalten wartet auf die Wahl des Agenten. Ein Leser, der gerade nicht
    lesen kann, bleibt mit dem Grund gewählt, und die Forschung läuft vorerst ohne zusätzliche Prüfung weiter;
  - einschalten oder ändern lässt er sich nur am Computer mit der Forschung, nicht am Gerät. Im Strom-Archiv und bei
    einer Forschung ohne Agenten fehlt die Gruppe;
  - wer ein Bild gelesen hat und ob die Lesungen übereinstimmen, steht bei der Quelle unter der Abschrift („Gelesen von
    …, unabhängig von … · Die Lesungen stimmen überein.“). In Exporte kommt es nicht.
- **App neuer als 3.42.0 (Forschung neuer als 1.47.0):** unter dem zweiten Leser steht der Schalter **Mehr Fragen in
  einem Durchgang**, standardmäßig aus. Einschalten geht nur am Computer mit der Forschung, ausschalten auch am Telefon.
  Was es bringt und kostet: [R8.3.8](R8-reading-scans.md#R8.3.8).

<!-- zdroj: app:78bdac63 src/ui/second-reader-view.ts, src/second-reader-text.ts, strings.ts secondGroup, secondOff, secondSmart, secondAlways, secondVerify, secondWait, secondHeld, secondRaise, whoBoth, whoAgree · research:94e3711c feature druhého čtenáře -->
<!-- zdroj: app:e49ea768, 795d1b55, 212fdb4d src/ui/research-tree-settings-ui.ts renderResearchAgentRows (agentSelect jen se 2+ agenty, model a effort výběry, bez effort řádku, scope přepínač; zařízení: text + agentOnPc), pickResearchAgentDefault, setResearchAgentDefault (POST settings/agent, zamčeno, agentSaved, odmítnutí zpět s důvodem, busy → dirRetry), src/ui/agent-default-view.ts · strings.ts install.agentRowLabel, read.colModel, read.colThorough, read.thorough, read.bySettings, research.agentForTree, agentScopeAll, agentScopeTree, agentWhyMissing, agentWhyCli, agentWhyOther, agentDefaultDown, agentSaved, agentOnPc · research:198013dc src/core/live.ts POST <token>/settings/agent {agent, model?, effort?, for: all|tree} (jen aplikace v prohlížeči na tomto počítači; zařízení 403), /status work.choices · dirigent:spec/181 -->

<a id="S4.4.18"></a>
### S4.4.18 In der App antworten

Ein Brief, eine Frage an die Familie und eine andere Anfrage, die auf eine Antwort warten, lassen sich direkt in der
App beantworten, ohne Terminal. **Antworten** ist bei ihnen die erste Aktion; in der **Forschungsübersicht** ist das
Formular im Detail des Eintrags gleich aufgeklappt.

| Teil des Formulars | Was er zeigt |
|---|---|
| Frage der Forschung | der ganze Wortlaut über dem Feld (drei Zeilen, **mehr** / **weniger**), an wen und wann sie hinausging |
| Feld | Überschrift nach Art: **Antwort des Amts oder Archivs**, **Antwort zum Brief**, **Was die Familie sagte**, **Antwort zur Aufgabe**; höchstens 4000 Zeichen |
| Dateien | **Datei hinzufügen**: unter dem Feld Name, Größe und Entfernen; sie gehen vor dem Text hinaus und werden zu Material der Personen der Aufgabe ([R6.7.1](R6-awaiting-action.md#R6.7.1)) |
| Satz | „Die Antwort wird zur Aufgabe gespeichert und die Aufgabe kehrt als erste in die Warteschlange zurück. Der Agent bearbeitet sie bei der nächsten Arbeit.“ (bei einer älteren Forschung ohne „als erste“ und mit „Ändern lässt sie sich danach nicht.“) |
| Schaltflächen | **Antwort senden**, **Jetzt bearbeiten**, **Abbrechen**; die übrigen Aktionen des Eintrags als Links unter dem Formular |

- **Nach dem Senden:** Blase „Beantwortet · Aufgabe T0012 steht als erste in der Warteschlange“ mit **Warteschlange ›**
  (zeigt die Zeile der Aufgabe in der **Warteschlange**). Die Aufgabe kommt an den Anfang der Warteschlange, hinter die
  Aufgaben, die der Mensch vor ihr vorgezogen hat ([R6.7.4](R6-awaiting-action.md#R6.7.4)).
- **Jetzt bearbeiten:** sendet die Antwort und öffnet das Fenster zum Start auf genau diese Aufgabe („mit der Antwort
  von 14:05“); der Agent beginnt im Terminal der Forschung ([S4.2.3](#S4.2.3)). Wenn ein Agent arbeitet und kein
  weiterer Lauf beginnen kann, macht es stattdessen **Als Nächstes erledigen** ([S4.2.2](#S4.2.2)).
- **Warteschlange:** eine Aufgabe mit einer Antwort, die der Agent noch nicht übernommen hat, hat statt „als
  Nächstes“ die Marke **Beantwortet** und die Zeile „Beantwortet 14:05 in der App · der Agent bearbeitet sie“ (oder
  „auf dem Gerät …“, „in der Recherche“); in der **Forschungsübersicht** darunter den Text der Antwort. Unter der Zeile
  und in ihrem **⋯** stehen:
  - **Antwort ändern**: „Die Korrektur ersetzt die Antwort. Die Aufgabe bleibt an ihrem Platz in der
    Warteschlange.“ Den vollen Wortlaut füllt es nur bei einer Antwort vor, die in diesem Fenster gesendet wurde,
    sonst den Anfang („Die gespeicherte Antwort ist länger; hier steht nur ihr Anfang.“);
  - **Zurücknehmen**: „Die Antwort wird entfernt und die Aufgabe wartet wieder.“ Nur dort, wo die Forschung es
    erlaubt („Diese Antwort lässt sich nicht zurücknehmen, nur ändern.“).
- **Personenseite und Tabelle:** sie zeigen eine Aufgabe der Person mit Antwort im Abschnitt der Forschung
  („Beantwortet · der Agent bearbeitet sie“ mit dem Text), mit **Antwort ändern** und **Zurücknehmen**; eine wartende
  Aufgabe der Person hat hinter dem Text **Antworten**. Die Tabelle zeigt bei einer Person nur mit beantworteten
  Aufgaben einen leeren Ring und in der Blase den Abschnitt **Beantwortet**.
- **Inzwischen anderswo beantwortet:** das Formular zeigt die Antwort („Die Aufgabe hat schon eine Antwort (12.3.,
  14:05):“) mit **Durch diese ersetzen** und **Behalten** („Der geschriebene Text bleibt; „Behalten“ speichert ihn als
  Entwurf.“).
- **Grenzen:**
  - Sobald ein Agent die Aufgabe übernimmt, lässt sich die Antwort nicht mehr ändern oder zurücknehmen („Der Agent
    bearbeitet die Antwort bereits; ändern oder zurücknehmen geht jetzt nicht.“), die Marke verschwindet und die
    Antwort bleibt.
  - Hat sich die Antwort inzwischen anderswo geändert, wird nichts geschrieben („Die Antwort wurde inzwischen anderswo
    geändert; nichts wurde geschrieben.“).
  - Nicht in einer gespeicherten Seite, in einem schreibgeschützten Stammbaum und im Ansichtsmodus. Prüfung einer
    Website und Erlaubnis eines Archivs haben eigene Wahlen ([R6.2.2](R6-awaiting-action.md#R6.2.2),
    [R6.3.1](R6-awaiting-action.md#R6.3.1)).
  - Eine ältere Forschung (ohne Ändern von Antworten) schreibt die Antwort wie bisher: ohne ersten Platz in der
    Warteschlange, ohne Marke und ohne Ändern.
  - Tablet, schmales Fenster und Telefon quer haben das Formular in einem Blatt von unten, die Schaltflächen
    untereinander.
- **Telefon und weitere Geräte:** der Bildschirm **Forschung** antwortet genauso (Überschrift und Beispiel nach Art,
  Frage der Forschung, Satz zur Warteschlange) über das Gateway der Forschung; **Jetzt bearbeiten** nur, wenn das Gerät den
  Agenten starten darf. Der Abschnitt **Beantwortet** unter **Wartet** zeigt die beantworteten Aufgaben der
  Warteschlange mit **Antwort ändern** und **Zurücknehmen**, wenn das Gerät Antworten ändern darf ([S5](S5-phone.md)).
- **Bedienung:** **Forschungsübersicht › Wartet auf Bearbeitung**, das kleine Panel, **!** auf der Personenkarte, die
  Personenseite, Tabelle › **Antworten** · **Warteschlange** › **Antwort ändern**, **Zurücknehmen** · Terminal:
  `strom task wake T… --answer "…" --first`, `strom task answer` ([R6.7.4](R6-awaiting-action.md#R6.7.4)).
- **Gilt seit:** App 3.39.0 (Forschung 1.44.0)
- **Ab App 3.40.0 (Forschung 1.45.0):** **Antwort ändern** bei einer in der **Warteschlange** gekürzten Antwort lädt
  zuerst ihren ganzen Wortlaut aus der Forschung („Die ganze Antwort wird geladen…“); bis dahin geht **Speichern**
  nicht. Ist der ganze Wortlaut nicht verfügbar (ältere Forschung, Lesefehler), geht Speichern gar nicht: „Die ganze
  Antwort ist hier nicht verfügbar. Speichern würde sie kürzen, daher ist Speichern nicht möglich.“ So wird eine
  Antwort nie stillschweigend gekürzt. Telefon und weitere Geräte laden den ganzen Wortlaut nur über ein Gateway der
  Forschung, das es dem Gerät erlaubt.

<!-- zdroj 3.40.0: app:8515b576 (GET tasks/<T…>/answer, waiting.answer.whole, Uložit zamčené do načtení, bez funkce nebo při chybě uložit nejde; strings answerEditLoading, answerEditMissing) · 148f713f telefon jen s waiting.answer.whole v device.actions · research:1df9c09a, c6ca1109 · CHANGELOG.cs.md 3.40.0, výzkum 1.45.0 „Celá odpověď“ -->
<!-- zdroj: app:2d740be7 src/research-waiting-write.ts (waiting.answer.edit, X-Strom-Answer-Follows, 409 waiting.answered, editWaitingAnswer, WAITING_ANSWER_MAX 4000) · c463bc2c, 16ae77ac src/ui/waiting-answer-form.ts (askMore/askLess, soubory, answerReplace/answerKeep) · 561fecdf stránka osoby · ab3d7781 /status.queue answered (výňatek 200 znaků), undoWaitingAnswer · c75dfc1b Fronta answeredTag, answeredLine, answerEdit, answerEditCut, answerUndo, answerTaken · 1debe8b7 stránka osoby, Tabulka · a876e8e5 processNow, answerWith · 8e13407b, aa1dadf7 zařízení · strings.ts live.waitingTask.answerLabel*, answerPh*, answerHintFirst, answerNoEdit, answeredToast, answeredQueue, answeredElsewhere, answerKeepDraft, answerEditHint, answerUndoConfirm, answerNoUndo, answerChangedMeanwhile · app:ee8531f4 · CHANGELOG.cs.md 3.39.0 „Odpověď na úkol v aplikaci“ · dirigent:spec/185 -->

<a id="S4.4.19"></a>
### S4.4.19 Aufgaben für einen Agenten

Der Abschnitt **Wartet auf Bearbeitung** in der **Forschungsübersicht** endet mit den Links **Aufgaben für einen
Agenten (alle)** und **Aufgaben für einen Agenten (erste 10)**. Sie öffnen in einem neuen Tab reinen Text (Markdown)
für einen KI-Agenten, zusammengestellt im Moment des Klicks, mit derselben Reihenfolge und denselben Gruppen wie in der
App, auch mit Filter und Suche.

- **Was der Text enthält:** die Forschung, die Zahlen („Zu erledigen: 12 · wartet auf Antwort: 3“) und bei jeder
  Aufgabe ihren Code, was nötig ist, worauf sie wartet, den Adressaten, die Person, die Richtung, die Website, das
  Buch, die Bilder (angefordert, gespeichert, fehlend), den Ordner, was zu liefern ist, seit wann sie wartet oder wann
  sie hinausging, bei einer Frage zu einem Ort die Möglichkeiten, bei einer Hypothese ihre Versionen. Am Ende „Wie
  antworten“: in der App bei dieser Aufgabe, bei einem Brief, einer Frage an die Familie und einer anderen Anfrage
  auch `strom task sent T…` im Terminal der Forschung.
- **Eine manuelle Aufgabe** (Forschung 1.45.0 und neuer) sagt, wo zu suchen ist, Schritt für Schritt in nummerierter
  Folge, und wann sie erledigt ist („Erfüllt, wenn“).
- **Entscheidet ein Mensch:** Erlaubnis eines Archivs, Prüfung einer Website, Übernahme, Import, Widerspruch,
  Erzählung und Bitte um Zurücknehmen tragen „Entscheidet ein Mensch.“; ein Agent überlässt sie einem Menschen.
- **Grenzen:** **(erste 10)** nennt die ersten zehn zu erledigenden Aufgaben; **(alle)** auch, was auf Antwort wartet.
  Ein leerer Abschnitt ergibt „Nichts wartet auf Bearbeitung.“ Die Links gibt es auch im eigenen Fenster der
  Übersicht, nicht auf dem Telefon und nicht auf einem Gerät im Heimnetz.
- **Bedienung:** App: **Forschungsübersicht › Wartet auf Bearbeitung** › **Aufgaben für einen Agenten (alle)**,
  **Aufgaben für einen Agenten (erste 10)**.
- **Gilt seit:** App 3.40.0 (wo zu suchen und wann erledigt mit Forschung 1.45.0)

<!-- zdroj: app:18148b0c src/ui/research-overview-ui.ts (odkazy na konci Čeká na vyřízení, nová karta, Markdown v okamžiku kliknutí, pořadí a skupiny jako v aplikaci i s filtrem a hledáním; ne na telefonu ani zařízení), strings.ts agentTasks.* (linkAll, linkFirst, counts, listedAll, listedFirst, intro, human, answer, none) · 7b823215 where (číslovaně), doneWhen z waiting.detail · research:6cb5243a waiting.detail (where, doneWhen) · CHANGELOG.cs.md 3.40.0 „Práce s výzkumem“, výzkum 1.45.0 „Přehlednější Co čeká“ -->

<a id="S4.5"></a>
## S4.5 Aktionen, die die Forschung öffnen

Die meisten Aktionen der Forschung in der App sind ein Link `strom-research://`. Der Link öffnet das Terminal der
Forschung auf demselben Computer. Das Terminal sagt, worum die App bittet, und fragt nach. Ohne Bestätigung im
Terminal wird nichts geschrieben und nichts bezahlt. Ausgenommen ist nur die Arbeit des Agenten auf das Abonnement
oder KI-Guthaben, wenn dieser Computer so eingestellt ist ([S4.5.5](#S4.5.5)).

- **Grenzen:**
  - Eine Aktion ist nur am Computer zu sehen (nicht auf einem Touch-Gerät), nur wenn die Forschung den Link gemeldet
    hat und nur wenn **Strom Research auf diesem Computer** eingeschaltet ist.
  - Der Link trägt nur Nummern von Datensätzen und feste Werte, keine Namen und keinen freien Text.
  - Das Terminal beginnt mit **Die Strom-App bittet um: … / Forschung: …** und fragt **Fortfahren?** Bei
    Arbeit des Agenten fügt es **Der Agent arbeitet auf das eigene Abonnement oder KI-Guthaben.** hinzu, bei der
    Vergabe von Aufgaben **Die Forschung schreibt Aufgaben für den Agenten – jetzt wird nichts gesucht und nichts
    bezahlt.** Bei **Agent aus der Strom-App starten: ohne Rückfrage** startet die Arbeit des Agenten ohne Frage
    ([S4.5.5](#S4.5.5)).
  - Das Strom-Archiv und eine Forschung, die auf einen Agenten wartet, lehnen Arbeit des Agenten ab (Gespräch,
    Prüfung, Suche, Orte, Geschichte).
  - Gibt es dieselbe aktive Linie schon, sagt **Vorfahren suchen** nur **Diese Forschung gibt es schon: „…“ –
    der Agent arbeitet daran weiter.**
  - Das Element, mit dem der Link geöffnet wurde, sagt **Forschung wird geöffnet…** (bei Arbeit des Agenten **Agent
    wird geöffnet…**, bei einem Link ohne Terminal **Wird geladen…**), bis die Forschung bestätigt, dass sie den Link
    übernommen hat ([S4.5.4](#S4.5.4)), höchstens 10 s (Arbeit an der Warteschlange 30 s, [S4.2.3](#S4.2.3)). Ein
    zweiter Klick öffnet inzwischen nichts erneut. Ohne Bestätigung wird das Element frei, und darunter steht
    **Terminal nicht geöffnet?** mit **Erneut versuchen** und dem Rat **Wenn sich nichts geöffnet hat, muss Strom
    Research gestartet werden.** Bei einem Link ohne Terminal steht **Wenn nichts geschieht, läuft Strom Research
    noch nicht.** Eine Forschung älter als 1.35.0 kann die Übernahme nicht bestätigen: ohne neue Sitzung des Agenten
    wird das Element nach 10 s still freigegeben, ohne Satz.
  - Den Systemdialog des Browsers, der vor dem Öffnen des Links fragt, sieht die App nicht. Spät bestätigt, löscht er
    den Satz nach dem Limit von selbst ([S4.5.4](#S4.5.4)).
- **Bedienung:** App: **Einstellungen → Daten und Datenschutz → Strom Research auf diesem Computer**.
- **Gilt seit:** App 3.4.0 (Forschung 1.6.0). Ablehnung im Strom-Archiv seit Forschung 1.14.0, beim Warten auf einen
  Agenten seit 1.15.0. Warten auf das Öffnen seit App 3.30.0; bis 3.29.0 erkannte die App nicht, ob sich das
  Terminal geöffnet hat, und zeigte nur die Meldung **Forschung wird geöffnet…** mit einem Rat.

<!-- zdroj: app:v3.21.2 src/ui/research-ui.ts researchLinkAvailable, launchResearchLink, :841 onComputer · strings.ts research.linksSetting, research.openingQuietHint · index.html linksSetting · research:v1.25.2 src/commands/links.ts:128 refusedHere, :153 inTerminal, :351 ui.research.exists · src/core/links.ts (hlavička) · assets/lang/cs.json ui.link.asks, ui.link.go, ui.link.cost, ui.link.tasks, ui.archive.refuse, ui.waiting.refuse · 3.30.0: app:574e7ef9, f63cc742 src/ui/research-ui.ts launchResearchLink → src/ui/research-open-busy.ts openResearchBusy (openingResearch / openingAgent / generic podle značky, BUSY_TIMEOUTS.terminal 10 s, queueWork 30 s, notOpened + notOpenedHint, bez terminálu research.openingQuietHint, retry) · strings.ts busy.* · CHANGELOG.cs.md 3.30.0 „Tlačítka, která čekají“ · ZADANI_DEV_tlacitka-cekani.md §3.1 · app:c3e09951 (79a05311) research-open-busy.ts unprovable → tichý konec u výzkumu bez handoffs (n1 N2) -->

<a id="S4.5.1"></a>
### S4.5.1 Marken der Aktionen

Jede Aktion der Forschung hat eine von drei Marken, je nachdem, was sie öffnet.

| Marke | Was geschieht | Aktionen |
|---|---|---|
| ohne Marke | nichts öffnet das Terminal | **Live verfolgen**, Ausschnitt und Original im Betrachter, Laden des Stammbaums |
| Terminal | das Terminal zeigt etwas oder fragt; durch den Klick wird nichts bezahlt | **Forschung öffnen**, Senden von Änderungen, **Erneut prüfen…**, **Vorfahren suchen**, **Zurückstellen**, **Aufgeben**, Aktionen der Linie, **Abschließen und beenden**, **Letztes Senden zurücknehmen**, Einstellungen, **Forschung prüfen** |
| KI und Terminal | Arbeit des Agenten, bezahlt vom KI-Abonnement | **Mit dem Agenten weitermachen**, **Den Agenten fragen**, **An dieser Richtung arbeiten**, Gespräch zu einer Aufgabe oder einem Widerspruch, Forschung zu Orten, Geschichte eines Ortes |

- **Grenzen:** bei Arbeit des Agenten sagt das Element beim Öffnen **Agent wird geöffnet…** ([S4.5](#S4.5)). Ein
  Gespräch kann statt des Terminals die App des Agenten öffnen, wenn die Forschung so eingestellt ist.
- **Gilt seit:** App 3.21.0. Bis 3.29.0 zeigte die App beim Öffnen der Arbeit des Agenten die Meldung **Agent wird
  geöffnet…** mit **Dem Agenten schreiben, was herausgefunden werden soll. Seine Arbeit nutzt das eigene KI-Abo.**
- **Ab App 3.28.0:** **An der Warteschlange arbeiten…** und in seinem Dialog **Terminal öffnen** haben die Marke KI
  und Terminal ([S4.2.3](#S4.2.3)). Die Suche in der Warteschlange, **Als Nächstes erledigen** und **Rückgängig** sind
  ohne Marke: sie gehen über die Brücke und öffnen nichts ([S4.2.1](#S4.2.1), [S4.2.2](#S4.2.2)).

<!-- zdroj: app:v3.21.2 src/research-link.ts:66 RESEARCH_LINK_MARKS, researchLinkMark (task do=chat, conflict do=agent, experiment do=off, fixes paid) · strings.ts research.openingAgent, research.openingAgentHint · research:v1.25.2 src/commands/links.ts:373 whereToTalk · 3.28.0: app 9cf43b22 researchLinkMark('work') u queue-work-btn, research-item-queue-work, Otevřít terminál; ZADANI_DEV_fronta-hledani „Značení akcí“ · 3.30.0: app:574e7ef9 research-open-busy.ts busy.openingAgent na prvku; research.openingAgentHint se už nepoužívá -->

<a id="S4.5.2"></a>
### S4.5.2 Wo die Aktionen sind

- **Menü Forschung** (nur am Computer, nicht bei einem gesperrten Stammbaum): oben höchstens 6 Einträge: **Wartet auf
  Bearbeitung**, **Mit dem Agenten weitermachen**, **Forschungsübersicht** oder **Live verfolgen**, **Forschung
  öffnen**, Senden von Änderungen. Darunter **Neue Version laden**, **Forschungswerkzeuge**, **Letztes Senden
  zurücknehmen** (höchstens 7 Tage alt) und die Einstellungen der Forschung. Unten steht **geht in der Forschung auf
  diesem Computer weiter. Ohne Bestätigung dort wird nichts geschrieben oder bezahlt.**
- **Forschungswerkzeuge**: Gruppen **Ansehen**, **Arbeit vergeben**, **Agent starten**. In 3.21.2 steht darin nur
  **Forschung prüfen**.
- Menü der Person **Forschung ›** (nur bei einer Person, die die Forschung kennt): **Erneut prüfen…** (Fenster mit dem
  Umfang: nur die Person, mit Familie,
  mit Vorfahren; **Geht im Terminal der Forschung weiter, wo die Aufgaben zu sehen und zu bestätigen sind.
  Kostenlos.**), **Vorfahren suchen**, **Nachkommen suchen**, **Den Agenten fragen**.
- **Forschungsübersicht → Jetzt**: bei einem arbeitenden Agenten **Abschließen und beenden**
  ([R7.3](R7-when-the-agent-works.md#R7.3)).
- Im Strom-Archiv fehlt alles, was einen Agenten braucht, auch **Live verfolgen**.
- **Gilt seit:** App 3.4.0; die oberen 6 Einträge seit 3.14.0, **Forschungswerkzeuge** seit 3.19.0, **Abschließen
  und beenden** seit 3.5.0
- **Ab App 3.28.0:**
  - im Menü **Forschung** steht unter **Mit dem Agenten weitermachen** der Eintrag **An der Warteschlange arbeiten…**
    ([S4.2.3](#S4.2.3)), wenn er angeboten wird. Sind es oben mehr als 6 Einträge, rückt **Forschung öffnen** als
    erster Eintrag in **Weitere Aktionen**;
  - in **Jetzt** stehen die Aktionen unter dem Text jeder Sitzung, in einer Zeile: **Im Stammbaum zeigen** ·
    **Abschließen und beenden**. Auf dem Telefon gibt es nur **Im Stammbaum zeigen**.

<!-- zdroj: app:v3.21.2 src/ui/research-actions-ui.ts:152 UNDO_MAX_AGE_MS, :158 FIRST_LEVEL_MAX, :300 researchMenuShown, :435 tools, :1000 personResearchActions · src/research-link.ts:115 RESEARCH_TOOL_GROUPS, :132 RESEARCH_TOOL_ACTIONS · research-overview-ui.ts:811, :870 finishSession · strings.ts research.footerFull, research.tools.*, research.reviewWhere, research.continueAgent · 3.28.0: app 9cf43b22 src/ui/research-actions-ui.ts research-item-queue-work za research-item-chat (queueWorkMenuOffered), FIRST_LEVEL_MAX 6: research-item-open do more · 623d9c77 src/ui/research-overview-ui.ts overviewNowActions (now-actions pod textem: showInTree · finishSession, finish ne v sheet), overviewNowLine (každé sezení svůj řádek) · ZADANI_DEV_fronta-hledani §6 (varianta A) -->

<a id="S4.5.3"></a>
### S4.5.3 Eine Aufgabe in der Warteschlange öffnen

**Aufgabe T… öffnen** öffnet eine Aufgabe in der Warteschlange im Terminal der Forschung. Das Terminal zeigt die
Aufgabe und fragt, was jetzt mit ihr geschehen soll.

- **Grenzen:**
  - das Terminal zeigt **Die Aufgabe T… steht in der Warteschlange: der Agent nimmt sie, wenn sie an der Reihe ist.**,
    **Warum: …** und **Erledigt, wenn: …** und fragt **Was nun?**:
    - **Jetzt mit dem Agenten (…) durchgehen, im Gespräch**: fragt zuerst und sagt, was ähnliche Sitzungen hier
      gekostet haben, oder dass es noch nicht bekannt ist;
    - **In der Warteschlange nach vorn (höchste Priorität)**: Priorität 5; hat die Aufgabe sie schon, geschieht nichts;
    - **In der Warteschlange lassen, wie sie ist**;
  - Enter oder 0 schreibt nichts. Mit einer Aufgabe, an der der Agent gerade arbeitet, geschieht nichts;
  - eine Aufgabe, die auf den Menschen wartet, öffnet ihre bisherige Frage.
- **Bedienung:** App: **Aufgabe T… öffnen** (Marke Terminal) nach dem Anlegen einer Aufgabe aus einer neuen Lesung und
  in der Zeile bei der Quelle ([R8.8.3](R8-reading-scans.md#R8.8.3)). Terminal: `strom chat --task T…` nimmt die
  Aufgabe aus der Warteschlange direkt ins Gespräch.
- **Gilt seit:** Forschung 1.29.0, App 3.25.0
- **Ab Forschung 1.36.0:** Bei **Agent aus der Strom-App starten: ohne Rückfrage** beginnt das Gespräch nur dann ohne
  Frage, wenn der Preis ähnlicher Sitzungen noch nicht bekannt ist. Mit bekanntem Preis wird weiter gefragt
  ([S4.5.5](#S4.5.5)).

<!-- zdroj: research:c2a690ea src/cli/menu-links.ts (odkaz task bez do, úkol open) · assets/lang/cs.json ui.link.open.title/why/done/pick/chat/ahead/keep/already/kept/busy/estimate/estimate.none, ui.chat.task.open.say · strom help chat (--task: „a task in the queue (open): gone through now, taken up in the conversation“) · commit 9bd14e84 · test/cli/link-open-task.test.ts · dirigent:prace/1107-vyzkum-drobnosti-ukoly/karta.md Výsledek (Popis chování 7; klik v aplikaci neověřen) · app:6bd8609e strings.ts read.openTaskN, src/__tests__/read-source-state-view.test.ts:75 (researchLinkMark task) -->

<a id="S4.5.4"></a>
### S4.5.4 Die Forschung bestätigt einen übernommenen Link

Die Forschung sagt der App, dass sie einen Link übernommen hat: das Terminal ist hochgefahren, oder eine Aktion, die
kein Terminal braucht, ist erledigt. Die App hört so sofort auf zu warten und meldet sich nur, wenn sich nichts
geöffnet hat ([S4.5](#S4.5)).

- **Prüft der Code:**
  - die App gibt jedem Link der Forschung eine neue Übergabenummer (`&handoff=<uuid>`). Die Forschung nimmt nur eine
    Nummer in der Form einer UUID; einen anderen Wert lässt sie still weg und führt den Link wie ohne ihn aus. Aus
    der Nummer wird nie etwas gestartet;
  - `strom link open` schreibt die Nummer nach `.strom/handoffs/` in jeder Kopie der Forschung dieses Stammbaums auf
    dem Computer. Bei einem Link, der ein Terminal öffnet, sobald das Terminal hochgefahren ist, vor der ersten Frage.
    Bei einem Link ohne Terminal (Ausschnitt, Bilder, Buch, Verfolgen und weitere) erst nach der erledigten Aktion;
  - die Nummer wird nicht geschrieben, wenn sich das Terminal nicht öffnen ließ, bei einem abgelehnten Link
    (unbekannte Forschung, Archiv, Fenster mit Meldung) und bei einem Link auf eine neue Forschung aus dem Stammbaum
    der App (`new?app=…`): dieser hat noch keine Forschung und keine Brücke. Ein Systemdialog des Browsers, der ohne
    Öffnen geschlossen wird, startet strom gar nicht;
  - die Brücke der Forschung nennt in `GET /status` (`handoffs`, auch mit `parts=1`) die Nummern der in der letzten
    Minute übernommenen Links, die neueste zuerst, höchstens 64; ältere Nummern und ihre Dateien verschwinden. Sie
    liest sie bei jeder Anfrage, nicht erst, wenn sich der Zustand der Forschung ändert. Das gilt auch im
    Strom-Archiv und in einer Forschung, die auf einen Agenten wartet;
  - die App fragt nach der Übergabe des Links jede Sekunde bei der Brücke nach, bis zum Limit. Eine Bestätigung, die
    innerhalb einer Minute nach dem Limit kommt (der Dialog des Browsers spät bestätigt), löscht den Satz **Terminal
    nicht geöffnet?**;
  - eine Brücke, die eine Anfrage vor weniger als 30 s nicht beantwortet hat, gilt als nicht erreichbar: der Satz
    erscheint sofort, ohne Warten;
  - derselbe Link, innerhalb von 400 ms erneut geöffnet, bewirkt nichts.
- **Grenzen:**
  - eine Forschung ohne die Bestätigung (älter als 1.35.0): als Bestätigung gilt eine neue Sitzung des Agenten.
    Sonst wird das Element nach dem Limit still freigegeben, ohne den Satz **Terminal nicht geöffnet?**: die App
    erkennt nicht, ob das Terminal gestartet ist. Eine Brücke, die nicht antwortet, sagt den Satz auch hier. Die
    Arbeit an der Warteschlange hat einen eigenen Nachweis und Satz ([S4.2.3](#S4.2.3));
  - ein Link auf eine neue Forschung (`new?app=…`) endet nach dem Limit still; danach wartet die App, bis die
    Forschung den Stammbaum übernimmt;
  - ohne laufende Brücke wird nichts gemeldet, und die geschriebene Datei verfällt von selbst.
- **Bedienung:** App: jede Aktion mit der Marke Terminal oder KI und Terminal ([S4.5.1](#S4.5.1)). Terminal:
  `strom link open '<Link>'`.
- **Gilt seit:** App 3.30.0, Forschung 1.35.0

<!-- zdroj: research:fbae81fc src/core/handoffs.ts (HANDOFF tvar UUID, HANDOFF_MS 60 s, HANDOFF_MAX 64, handoffsNow úklid, noteHandoff) · src/core/links.ts parseLink (handoff malými písmeny, jiná hodnota vynechána), linkText · src/commands/links.ts link open noteTaken (tty hned; bez terminálu done: true; researchesWithId) · src/core/live.ts withHandoffs (/status i parts=1, mimo stav), BRIDGE_FEATURES handoffs · test/cli/link-handoffs.test.ts · CHANGELOG.cs.md 1.35.0 (odkaz aplikace Strom … výzkum aplikaci potvrdí) · app:574e7ef9, f63cc742 src/ui/research-open-busy.ts (handoffProven: handoffs s feature handoffs, jinak nové sezení; OPEN_ASK_MS 1000, OPEN_LATE_ASK_MS 2000, OPEN_LATE_WATCH_MS 60 s, OPEN_REPEAT_MS 400, bridgeDown 30 s, quietLimit new?app=) · src/research-link.ts HANDOFFS_FEATURE · app:docs/ZADANI_VYZKUM_tlacitka-cekani.md „Odpověď výzkumu“ · app:c3e09951 (79a05311) src/ui/research-open-busy.ts unprovable (poslední status bez feature handoffs → quietEnd: po limitu bez věty a bez pozdního hlídání; most dole → věta hned; opts.proof fronty beze změny) · dirigent:prace/1118-app-tlacitka-n1 (N2, Milan 18. 11.) -->

<a id="S4.5.5"></a>
### S4.5.5 Den Agenten aus der App ohne Bestätigung starten

Die Einstellung dieses Computers **Agent aus der Strom-App starten** bestimmt, ob das Terminal vor Arbeit des Agenten,
um die die App gebeten hat, **Fortfahren?** fragt. Standard ist **mit Rückfrage**: Das Terminal sagt, worum die App
bittet, dass der Agent auf das Abonnement oder KI-Guthaben arbeitet, und wartet auf ein Ja ([S4.5](#S4.5)). **Ohne
Rückfrage** startet die Arbeit des Agenten sofort, und das Terminal sagt es in einer Zeile: **▶ Startet ohne Rückfrage
(Forschung …): …** und wo die Rückfrage wieder eingeschaltet wird.

- **Prüft der Code:**
  - ohne Frage starten nur Aktionen, die den Agenten auf das Abonnement oder KI-Guthaben starten: ein Gespräch mit dem
    Agenten (auch zu einer Person oder Richtung), ein Gespräch zu einer Aufgabe in der Warteschlange
    ([S4.5.3](#S4.5.3)) oder in **Wartet auf Bearbeitung**, ein dem Agenten überlassener Widerspruch
    ([R5.6](R5-conflicts.md#R5.6)), die Arbeit an der Warteschlange ([R7.1.2](R7-when-the-agent-works.md#R7.1.2)) und
    die Bestimmung der Orte;
  - weiter gefragt wird:
    - eine Frage, die einen Preis in Geld nennt: die Schätzung einer Aufgabe in der Warteschlange, die Bestimmung der
      Orte mit gemessenem Preis der Sitzungen;
    - jeder Link, den ein Agent oder ein Skript ohne Terminal eines Menschen öffnet;
    - das Absenden einer Anfrage, Zustimmungen zu Archiven und Hosts (`strom allow`), Löschen, die Vergabe von Aufgaben
      an den Agenten und die Geschichte eines Ortes;
    - die Bedingung der Alleinarbeit (`run.gate`): Die Arbeit an der Warteschlange fragt sie wie bisher
      ([R7.4](R7-when-the-agent-works.md#R7.4), [R7.4.1](R7-when-the-agent-works.md#R7.4.1));
  - läuft in der Forschung schon eine andere Sitzung oder ein Lauf, startet nichts weiter, auch ohne Rückfrage nicht;
  - die Einstellung gilt für alle Forschungen auf diesem Computer, nicht für einen Baum. Im Strom-Archiv bietet das
    Menü sie nicht an;
  - **ohne Rückfrage** schaltet nur der Mensch ein: Das Terminal sagt, was weiter gefragt wird, und will ein zweites
    Ja (Enter = nein). Stellt es ein Agent oder ein Befehl ohne Terminal ein, fragt ein Systemfenster den Menschen;
    ohne Fenster lehnt strom die Einstellung ab. Zurück zu **mit Rückfrage** darf jeder, ohne Frage;
  - die Strom-App zeigt und ändert sie im Fenster **Forschung für diesen Stammbaum…** mit dem Schalter **Agenten
    ohne Bestätigung starten** ([S4.4.15](#S4.4.15)); das Einschalten verlangt dort eine Bestätigung im Dialog der
    App und geht nur auf dem Computer mit der Forschung. Den Wert zeigen `strom config` und der Bericht
    `strom error` ([R13](R13-reporting-a-problem.md#R13)).
- **Bedienung:** Terminal: Menü **Einstellungen** → **Sprache, Agent, Modell, was der Agent allein darf, Geschichten…
  (die Einrichtung)** → **Agent aus der Strom-App starten: …** → **Vor dem Start fragen (Standard)** oder **Ohne
  Rückfrage starten**; `strom config set run.confirm no`, zurück `strom config unset run.confirm`. Den geltenden Wert
  zeigt `strom config where`. App: [S4.4.15](#S4.4.15).
- **Gilt seit:** Forschung 1.36.0; 1.37.0 (App 3.32.0): ein- und ausschalten lässt es sich auch aus der Strom-App
  auf diesem Computer

<!-- zdroj: research:8aa0f374 src/core/config.ts run.confirm (ask|no, tree: false, env žádná), Settings.runConfirm · src/cli/menu-links.ts asksToStart (priced || runConfirm !== no || !ctx.interactive || isAgent → asks; jinak ui.link.noconfirm) u openTask (priced = taskEstimate), waitingDo chat, placesRun (priced = est.session.usd || fronta), workRun, workOn · src/commands/links.ts conflict do=agent, chat (direction/person) · placeSearch dál asks (placeCost), review/research ui.link.tasks dál asks · src/commands/setup.ts setUserSetting run.confirm no → requireHumanYes (ui.consent.run.confirm), FALLBACKS run.confirm ask · src/cli/context.ts requireHuman (terminál → humanYes, jinak okno systému, jinak odmítnutí) · src/cli/menu-settings.ts runConfirmStep (ui.runconfirm.*, ui.runconfirm.about; jen !archive), unset pro ask · src/core/report.ts CONFIG_PLAIN runConfirm · cs.json ui.settings.runconfirm, ui.runconfirm.*, ui.link.noconfirm · strom help link · CHANGELOG.cs.md 1.36.0 „Agent z aplikace Strom bez potvrzení“ · test/cli/run-confirm.test.ts, test/cli/gates.test.ts · spec 123 K1.1–K1.5 (K1.4 bez zápisu do logu výzkumu: rozhodnutí dirigenta 20. 11.) -->

<a id="S4.6"></a>
## S4.6 Was nur im Terminal geht

Die App zeigt und bittet, das Terminal entscheidet. Was die Zustimmung des Menschen braucht oder Geld kostet, wird
immer im Terminal der Forschung bestätigt, auch wenn es mit einem Klick in der App beginnt.

- **Grenzen:**
  - Nur im Terminal: der Start selbstständiger Arbeit des Agenten und ihre Grenzen
    ([R7.1](R7-when-the-agent-works.md#R7.1)), die Bedingung, die Wahl des Agenten, die Einstellungen der
    Warteschlange und die Einträge **Nur hier im Terminal** ([R6.1.1](R6-awaiting-action.md#R6.1.1)).
  - Im Terminal bestätigt werden: alles mit der Marke Terminal oder KI ([S4.5.1](#S4.5.1)), in 3.21.2 auch Aktionen
    der Linien und der Warteschlange. Ab Forschung 1.36.0 kann die Arbeit des Agenten ohne Preis in Geld ohne
    Bestätigung starten ([S4.5.5](#S4.5.5)); das schaltet nur der Mensch ein: im Terminal, oder ab App 3.32.0 mit
    Forschung 1.37.0 nach einer Bestätigung in der App auf dem Computer mit der Forschung ([S4.4.15](#S4.4.15)).
  - Auf dem Telefon gibt es keine Links; geantwortet wird in der Forschung am Computer ([S5](S5-phone.md)). Ab
    Forschung 1.38.0 (App 3.33.0) startet ein Gerät mit der Forschung in der Strom-App den Agenten im Terminal am
    Computer ([S5.13](S5-phone.md#S5.13)).
- **Gilt seit:** App 3.4.0 (Forschung 1.6.0)
- **Ab App 3.22.0:** mit der Forschung 1.26.0 gehen ohne Terminal die Linien ([S4.3.1](#S4.3.1)), die Arbeit
  außerhalb der Linien nach Zweigen
  ([S4.3.2](#S4.3.2)) und der Platz einer Aufgabe in der Warteschlange ([S4.2](#S4.2)).
- **Ab App 3.28.0:** mit Forschung 1.32.0 lässt sich um selbstständige Arbeit des Agenten an der Warteschlange aus
  der App bitten ([S4.2.3](#S4.2.3)). Gestartet wird sie vom Terminal der Forschung erst nach der Bestätigung
  ([R7.1.2](R7-when-the-agent-works.md#R7.1.2)); die Bedingung und ihre Einstellung bleiben im Terminal.
- **Ab App 3.37.0 (Forschung 1.42.0):** Widersprüche aus Änderungen und Hypothesen entscheidet eine mit der
  Forschung gekoppelte App ohne Terminal; die Kopplung bestätigt der Mensch mit einem Code aus dem Fenster der
  Forschung ([R5.6.2](R5-conflicts.md#R5.6.2)). Eine Hypothese wieder öffnen bleibt im Terminal. Einen Widerspruch
  zwischen Quellen entscheidet die App durch eine Angabe oder einen eigenen Schluss mit Begründung
  ([R5.6.6](R5-conflicts.md#R5.6.6)); mit einer älteren Forschung bleibt er im Terminal.

- **Ab App 3.37.0 (Forschung 1.42.0):** ohne Terminal auch die Prüfung einer Website
  ([R6.2.2](R6-awaiting-action.md#R6.2.2)) und die vorgeschlagene Fassung einer Abschrift bei der Quelle
  ([R3.4.1](R3-verification-and-citation.md#R3.4.1)). Die Kopplung lässt sich auch im Forschungspanel einschalten und
  aufheben ([R5.6.2](R5-conflicts.md#R5.6.2)).
- **App neuer als 3.41.0 (Forschung neuer als 1.46.0):** ohne Terminal auch der Weg eines Archivs
  ([R9.2.1](R9-archives.md#R9.2.1)), die Übergabe einer Aufgabe und die Annahme des Ergebnisses
  ([R2.5.4](R2-lines-and-queue.md#R2.5.4)); auf dem Computer mit der Forschung nach einer Bestätigung auch das
  Einschalten von **Die KI entscheidet** ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2),
  [R2.5.6](R2-lines-and-queue.md#R2.5.6)).

<!-- zdroj 3.37.0: app:982ba692, e45c6855 src/research-decide.ts decideMode · research:c8e74f30 src/core/live-here.ts · dirigent:spec/174 rozhodnutí 1, 5 · spec 175: app:5d40004f, research:5d187c35 -->
<!-- zdroj: research:v1.25.2 src/core/links.ts (hlavička: nic se nezapíše bez slova člověka v terminálu) · src/core/live.ts (hlavička mostu) · app:v3.21.2 src/research-link.ts:66 · HEAD src/research-directions-write.ts · 3.28.0: app 9cf43b22 src/ui/queue-work-dialog.ts (aplikace nic nespouští, odkaz work) · spec 052 K6.2 (cesta terminál) -->

<a id="S4.7"></a>
## S4.7 Suche in der Forschung aus der App

Die Suche im Stammbaum ([A9.10](A9-using-the-app.md#A9.10)) reicht über die Brücke auch in die Forschung des
Stammbaums. Was die Forschung findet und der Stammbaum nicht hat, zeigt die Gruppe **In der Forschung** unter den
Gruppen des Stammbaums; Erzählungen und Geschichte eines Hauses, das der Stammbaum kennt, kommen zu den Gruppen
**Erzählungen** und **Häuser** mit „· mit der Forschung“.

- **Wann es die Gruppe gibt:** nur bei einem Stammbaum mit Forschung, deren Brücke gerade antwortet und suchen kann
  (Forschung 1.41.0 und neuer), und nur, wenn die Anfrage auch andere Typen als Personen sucht (ein Wort aus drei
  Zeichen, eine Wortfolge in Anführungszeichen, eine Nummer). Sonst fehlt die Gruppe ohne Satz: im Ansichtsmodus, in
  einem Fenster ohne eigene Brücke und auf einem Gerät im Heimnetz ([S5.8](S5-phone.md#S5.8)).
- **Was erscheint:**
  - Datensätze der Forschung in Untergruppen in der Reihenfolge **Aufgaben**, **Suchen**, **Eingänge und
    Abschriften**, **Lektionen**, **Sitzungen**, dann die übrigen (Forschungen, Datensatzsammlungen, Archive) ohne
    Überschrift; in der Liste unter dem Feld je 3 in jeder Untergruppe;
  - eine Zeile hat Nummer und Titel des Datensatzes, das Feld und einen Ausschnitt;
  - Datensätze, die der Stammbaum selbst hat (Personen, Familien, Quellen, Materialien, Hypothesen, Widersprüche,
    Orte), erscheinen nie aus der Forschung; die findet der Stammbaum;
  - die Zeile „In den Dateien der Forschung: 4 Zeilen › strom grep“, wenn auch die Dateien der Forschung (`inputs/`,
    `notes/`) den Text haben.
- **Warten:**
  - die Forschung wird 300 ms nach dem letzten Zeichen gefragt; ein neues Zeichen bricht die vorige Anfrage ab;
  - der Stand unter den Chips: „Es wird in der Forschung gesucht…“, und wenn die Forschung nicht rechtzeitig antwortet
    oder ablehnt, „Die Forschung hat nicht geantwortet.“ mit **Erneut versuchen**. Die Gruppen des Stammbaums warten
    nicht auf die Forschung;
  - die erste Anfrage nach dem Verbinden mit der Brücke wartet höchstens 15 s (die Forschung baut erst ihren Index),
    die weiteren höchstens 4 s;
  - von jedem Typ kommen höchstens 20 Zeilen für die Liste und 50 für das Panel **Suchergebnisse**; eine Anfrage hat
    höchstens 200 Zeichen.
- **Wohin ein Klick führt:**
  - Erzählung oder Geschichte eines Hauses, das der Stammbaum kennt: die Hausseite im Abschnitt der Erzählung oder
    der Geschichte;
  - eine Aufgabe, die auf den Menschen wartet: **Wartet auf Bearbeitung** in der **Forschungsübersicht**
    ([S4.4](#S4.4));
  - eine andere Aufgabe: **In der Warteschlange ›** öffnet die Suche in der **Warteschlange** ([S4.2](#S4.2));
  - übrige Datensätze: **In der Forschung öffnen** öffnet das Terminal der Forschung mit dem Datensatz
    ([S4.5](#S4.5));
  - die Zeile der Dateien: das Terminal der Forschung mit `strom grep`.
- **In der Forschung:**
  - sie sucht wie `strom find` ([R1.13](R1-research-in-brief.md#R1.13)), in einem eigenen Thread: die Brücke
    antwortet derweil weiter; den Index der Datensätze hält sie für den letzten Stand der Forschung und liest nach
    einer Änderung nur die geänderten Datensätze;
  - eine Anfrage, auf die die App nicht mehr wartet, hält an; der Thread endet nach 10 Minuten ohne Anfrage;
  - was gesucht wird, wird nirgends geschrieben (auch nicht in das Protokoll der Brücke);
  - zurückgezogene Datensätze werden nicht durchsucht; ein Strom-Archiv gibt keine Sitzungen, Lektionen und Aufgaben;
    eine beschäftigte Forschung lehnt die Anfrage ab.
- **Bedienung:** Feld **Im Stammbaum suchen…** in der Leiste; Typ **In der Forschung** unter den Chips.
- **Gilt seit:** App 3.36.0, Forschung 1.41.0

<!-- zdroj: app:cc8fc500 src/research-find.ts (FIND_TYPES, FIND_TIMEOUT_MS 4000, FIND_FIRST_TIMEOUT_MS 15000, FIND_DEBOUNCE_MS 300, FIND_LIMIT_LIST 20, FIND_LIMIT_PANEL 50, FIND_SUBS task/search/input/lesson/session/other, sortFindReply: TREE_TYPES a TREE_LETTERS nikdy, dům stromu story/timeline do Vyprávění a Domů) · src/ui/fulltext-research-ui.ts ftResearchBase (ne isBrowse, ne isBridgelessWindow, aktivní výzkum, researchBridgeUp, findFeature; zařízení v domácí síti ne), openFtResearchHit (dům → openHouse section story/timeline, úkol čekající → Čeká na vyřízení, úkol → Fronta, ostatní open&show, soubory open&grep) · src/fulltext/fulltext-research-rows.ts FT_RES_SUB_LIMIT 3, ftResNoteHtml (researchPending, researchFailed + busy.retry) · src/person-picker.ts renderFt (dotaz jen při ftQueryReady) · strings.ts search.ft.group.inres, res.*, inclResearch, researchPending, researchFailed, openInResearch, inQueue, files, busy.retry · research:f8f65d02, b38a5073, 7f516092 src/core/live.ts GET /find (q 1…200, limit 1…50 výchozí 20, bez odvolaných, archiv bez session/lesson/task, 503 research.busy, nezapisuje se, zařízení 403) · src/core/livefind.ts (vlastní vlákno, rejstřík pro commit, jen změněné záznamy, zastavené dotazy, FIND_IDLE_MS) · src/core/find.ts FIND_NOT_IN_ARCHIVE, matchQuery opts.live · CHANGELOG.cs.md výzkumu 1.41.0 „Aplikace hledá ve výzkumu“ · dirigent:spec/165 §7, U3 -->

<a id="S4.8"></a>
## S4.8 Geschichte der Orte aus der App

Das Fenster **Geschichte der Orte** zeigt, was die Forschung über die Geschichte der Regionen und Orte des Stammbaums
gefunden hat, und verwaltet es: ausblenden, löschen, wiederherstellen, die Suche planen und die Reihenfolge ihrer
Aufgaben in der Warteschlange. Regeln der Forschung: [R4.7](R4-places.md#R4.7).

- **Grenzen:**
  - der Umschalter **Regionalgeschichte** / **Ortsgeschichte**; die Reiter **Regionen**, **Orte**, **Ausgeblendet**,
    **Gelöscht**;
  - ein Ereignis der Geschichte gehört nicht zu den Daten des Stammbaums: Ausblenden und Löschen ändern den Stammbaum
    nicht;
  - eine Aktion, die die laufende Forschung nicht beherrscht, erscheint im Fenster nicht;
  - Arbeit des Agenten (KI) haben nur **Planen** und das Einschalten von **Ortsgeschichte von selbst**; die übrigen
    Aktionen gehen über die Brücke und öffnen nichts ([S4.5.1](#S4.5.1)).
- **Bedienung:** App: Menü und Legende der Geschichte auf der Zeitleiste des Lebens einer Person → **Geschichte der
  Orte verwalten ›** ([A6.3](A6-views.md#A6.3)); Karte der Geschichte → Ort; **Geschichte: … ›** in der
  **Warteschlange** ([S4.8.3](#S4.8.3))
- **Gilt seit:** App 3.17.0 (Fenster, Reiter, **Als Erstes suchen**, **Für diesen Stammbaum nicht suchen**, **Region
  zuordnen**); App 3.37.0 mit Forschung 1.42.0 (Detail des Ortes, Auswahl, Aufgaben, **Suche**)

<!-- zdroj: app:31ff572d…2f7c4345 src/ui/history-manage-ui.ts openHistoryManage (tab regions/places/hidden/deleted, site:, region), src/ui/history-card-ui.ts:563, :580, :950 manageOpen, src/ui/history-map-ui.ts:502 · strings.ts history.manage, manageOpen, switchRegions, switchPlaces, tabRegions, tabPlaces, tabHidden, tabDeleted · features history.tasks, history.plan, history.drop.keep, history.delete.bulk, history.hide.bulk, experiments.historyMode, experiments.historyPlaces.on · CHANGELOG.cs.md 3.37.0 „Správa dějin míst“ · dirigent:spec/171 K1–K8, ZADANI_DEV_sprava-dejin-2 -->

<a id="S4.8.1"></a>
### S4.8.1 Detail eines Ortes

Die Zeile eines Ortes öffnet sein Detail: den Kopf (Regionen, Zahl der Personen und Ereignisse), die Zeile
**Ortsgeschichte und Umgebung:** mit dem Zustand (**noch nicht gesucht**, **erledigt** mit Datum) und die Ereignisse des
Ortes in Gruppen nach Herkunft.

| Gruppe | Was sie enthält |
|---|---|
| **Ortsgeschichte und Umgebung** | Ereignisse, die die Forschung für den Ort und die Umgebung bis 10 km gefunden hat |
| **Geschichte der Region …** | Ereignisse der Regionen, zu denen der Ort gehört, mit Jahren („… gehört 1850–1918 zur Region“) und dem Link **Ganze Region ›** |
| **Aus Forschungsquellen** | lokale Funde aus den Quellen der Forschung beim Ort |

- **Grenzen:**
  - der Filter **Herkunft**: **alle**, **Ortsgeschichte und Umgebung**, **Region …**, **aus Forschungsquellen**;
  - das Löschen eines Ereignisses der Region aus dem Detail des Ortes fragt nach (**Ereignis der Region löschen?**):
    das Ereignis verschwindet an allen Orten der Region und aus allen Stammbäumen auf diesem Computer. Die zweite Wahl
    ist **Nur am Ort … ausblenden**;
  - ein gelöschtes Ereignis holt der Reiter **Gelöscht** zurück.
- **Bedienung:** App: Fenster **Geschichte der Orte** → **Orte** → Zeile des Ortes
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:31ff572d, 40a7bbc5, b8a79b3c src/ui/history-manage-ui.ts (site:<key>, skupiny podle původu) · strings.ts history.siteSub, siteMeta, siteOwnLine, siteStateNone, siteStateDone, groupPlace, groupRegion, groupLocal, groupRegionYears, wholeRegion, filterOrigin, originAll, originPlace, originRegion, originLocal, deleteRegionFromSiteTitle, deleteRegionFromSite, hideAtPlaceOnly · dirigent:spec/171 K1 -->

<a id="S4.8.2"></a>
### S4.8.2 Mehrere Ereignisse auswählen: ausblenden, löschen, wiederherstellen

**Auswählen** im Detail einer Region oder eines Ortes, unter **Ausgeblendet** und unter **Gelöscht** schaltet die
Liste auf Auswahl um.

- **Auswahl:** **Alle auswählen (n)**, mit Filter **Alles auswählen, was der Filter zeigt (n)**; **n ausgewählt**,
  **Auswahl aufheben**, **Außerhalb des Filters abwählen**; **Fertig** beendet die Auswahl.
- **Ausblenden:** im Detail der Region **In diesem Stammbaum ausblenden**, im Detail des Ortes **Am Ort … ausblenden**,
  oder **Ausblenden…** mit der Wahl **Am Ort …** / **Im ganzen Stammbaum**. Ausblenden fragt nicht und lässt sich
  zurücknehmen (**Ausgewählte wieder anzeigen**).
- **Löschen…** fragt mit der Zahl (**n Ereignisse löschen?**): Ereignisse der Region gehen aus dem Katalog der Region
  und verschwinden aus allen Stammbäumen auf diesem Computer; lokale Ereignisse aus den Quellen nur in diesem
  Stammbaum. Die Forschung sucht sie nicht wieder.
- **Alles der Region löschen…**: der ganze Katalog der Region; die Geschichte der Region lässt sich später erneut
  planen. **Alles am Ort löschen…**: die Ortsgeschichte und Umgebung und die Funde aus den Quellen; Ereignisse der
  Regionen bleiben (löschen lassen sie sich nur durch Auswählen, oder am Ort ausblenden).
- **Wiederherstellen:** unter **Gelöscht** **Ausgewählte wiederherstellen** und **Alle wiederherstellen (n)**.
- **Grenzen:**
  - eine Aktion schreibt die ganze Auswahl auf einmal (höchstens 500 Ereignisse, [R4.7.4](R4-places.md#R4.7.4));
  - lässt sich ein Teil nicht löschen, sagt die App „k von n gelöscht; …“, und die nicht gelöschten bleiben
    ausgewählt;
  - die Forschung läuft nicht: Ausblenden wird gespeichert, sobald sie läuft (bis dahin nur in diesem Browser);
    löschen lässt sich nur bei laufender Forschung ([S4.8.7](#S4.8.7)).
- **Bedienung:** App: **Auswählen** im Detail der Region und des Ortes, unter **Ausgeblendet** und **Gelöscht**
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:f3244345, 57e0f549 src/ui/history-manage-ui.ts (pick, jedno volání pro výběr) · strings.ts history.pick, pickDone, pickAll, pickAllShown, picked, pickClear, pickOutsideClear, pickHideTree, pickHidePlace, pickHide, pickHideAtPlace, pickHideWholeTree, pickDelete, deleteNTitle, deleteNBody, deleteNLocal, deleteAllRegion, deleteAllPlace, deleteAllRegionBody, deleteAllPlaceBody, deleteAllPlaceKeep, deletedPartly, pickNoBridge · research:65cf0c95 (nejvýš 500) · dirigent:spec/171 K2 -->

<a id="S4.8.3"></a>
### S4.8.3 Geschichtsaufgaben im Fenster und in der Warteschlange

Die Zeile einer Region und eines Ortes zeigt die Aufgabe zur Geschichte in der Warteschlange der Forschung: Nummer
(T…), Art (**Suche der Region**, **Ergänzung der Jahre**, **Ergänzung der Arten**, **Ortsgeschichte und Umgebung**) und
Zustand.

| Zustand | Text in der Zeile |
|---|---|
| wartet in der Warteschlange | **Geplant · an n. Stelle** |
| als Erstes | **Geplant · nächste Sitzung** |
| zurückgestellt | **Zurückgestellt bis …** / **Zurückgestellt** |
| abgebrochen | **Aufgabe abgebrochen** |
| erledigt | Datum mit **zuletzt** |

- **Grenzen:**
  - mehrere Aufgaben bei einer Region: die erste in der Zeile, weitere als „+n“; das Detail der Region hat den Block
    **Aufgaben in der Warteschlange · n**;
  - der Kopf des Fensters fasst zusammen: „In der Warteschlange: n Aufgaben zur Geschichte · r laufen“;
  - ein Klick auf die Nummer der Aufgabe (**In der Warteschlange der Forschung öffnen**) schließt das Fenster und öffnet
    die **Warteschlange** mit dieser Aufgabe;
  - eine Aufgabe zur Geschichte in der **Warteschlange** hat einen Weg zurück, in der Zeile und im ⋯ der Aufgabe:
    **Geschichte: … ›** (Region), **Ortsgeschichte: … ›** (Ort), **Zuordnung der Orte ›**.
- **Bedienung:** App: Fenster **Geschichte der Orte**, **Warteschlange** ([S4.2](#S4.2))
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:058020c1, 520ee55b, 6c48126f src/ui/history-manage-ui.ts:333–342 (cesta zpět), :1353 openQueueSearch · strings.ts history.taskTitle, taskPos, taskNextSession, taskParked, taskParkedNoDate, taskDropped, taskLast, taskWhat, tasksTitle, queueSummary, queueBackRegion, queueBackPlace, queueBackMapping · dirigent:spec/171 K3 -->

<a id="S4.8.4"></a>
### S4.8.4 Planen und die Aktionen einer Aufgabe

Das ⋯ einer Region oder eines Ortes bietet Aktionen nach dem Zustand ihrer Aufgabe ([R4.7.2](R4-places.md#R4.7.2)).

| Zustand | Aktionen |
|---|---|
| ohne Aufgabe | **Planen** (KI, eine Aufgabe an üblicher Stelle in der Warteschlange), **Als Erstes planen** (KI, in der nächsten Sitzung der Forschung) |
| wartet in der Warteschlange | **Als Erstes**, **Zurückstellen ›** (**Für eine Woche**, **Für einen Monat**, **Ohne Datum**, **Grund (optional)**), **Aufgabe abbrechen…** |
| als Erstes | **Zurück an die übliche Stelle** |
| zurückgestellt | **Zurück in die Warteschlange** |
| läuft | nur der Satz „Die Aufgabe läuft gerade: Reihenfolge, Zurückstellen oder Abbrechen gehen nicht mehr.“ |
| Region nicht gesucht | **Wieder suchen** |

- **Grenzen:**
  - eine Region wird sofort geplant: eine Meldung mit der Nummer der Aufgabe und „in etwa k Sitzungen“ (Platz in der
    Warteschlange ohne Aufgaben, an denen gerade gearbeitet wird) und **Rückgängig**, das die Aufgabe sofort abbricht.
    Bei einer Aufgabe, die als nächste an die Reihe kommt (auch **Als Erstes planen** hinter einer gerade laufenden
    Aufgabe), sagt die Meldung „in der nächsten Sitzung“. Dasselbe gilt für einen Ort;
  - ein Ort wird mit der Bestätigung **Ortsgeschichte von … und Umgebung planen?** geplant: Umgebung, Schätzung (eine
    Sitzung, etwa Minuten, verbraucht das Abo des KI-Agenten der Forschung) und das Häkchen **Als Erstes**;
  - **Aufgabe abbrechen…** fragt nach: die Forschung legt die Aufgabe nicht von selbst wieder an, die Region lässt sich
    jederzeit planen. Damit die Region gar nicht gesucht wird, gibt es im ⋯ **Für diesen Stammbaum nicht suchen**;
  - ein Ort ohne Region: „Die Ortsgeschichte lässt sich planen, sobald der Ort einer Region zugeordnet ist.“; eine
    Region, in der in ihren Jahren niemand aus dem Stammbaum lebte: „… Es gibt nichts zu suchen.“; eine erledigte
    Suche: „Die Suche ist bereits erledigt.“ (erneut nur im Terminal, [R4.7.2](R4-places.md#R4.7.2));
  - hat die Aufgabe inzwischen zu laufen begonnen, schließt sich das Menü („Die Aufgabe … hat inzwischen begonnen;
    das Menü wurde geschlossen.“).
- **Bedienung:** App: ⋯ in der Zeile der Region, des Ortes und der Aufgabe
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:104ddd51 src/history-manage.ts planSessions(pos, atWork), tasksAtWork (status working) · strings.ts history.toastPlannedRegion, toastPlannedPlace (k 1: „při nejbližším sezení“), placesSelfNote -->
<!-- zdroj: app:20c4be61, 2b93ed45, 2f7c4345 src/ui/history-manage-ui.ts (menu podle stavu, :1702 toastPlannedRegion s undo → setTaskState drop), src/ui/history-place-ui.ts:124–160 (planPlaceTitle, placeCost, planFirstCheck) · src/research-link.ts:4027 historyPlaceEstimate · strings.ts history.plan, planFirst, planHint, planFirstHint, taskNext, taskNextHint, taskDefault, taskPark, parkWeek, parkMonth, parkNoDate, parkReason, taskWake, taskCancel, cancelTaskBody, cancelTaskNot, taskRunning, toastPlannedRegion, undo, errUnlocated, errNobody, errTaskDone, taskChanged · ZADANI_DEV_sprava-dejin-2 (tabulka akcí podle stavu) · dirigent:spec/171 K4 -->

<a id="S4.8.5"></a>
### S4.8.5 Suche: Automatisch oder Nur Geplantes

Der Rahmen **Suche** im Kopf des Fensters fasst zusammen, wie die Forschung Geschichte sucht (z. B. „automatisch,
gelegentlich · Regionen und Orte · alle 9 Arten“), und ändert es nach dem Öffnen ([R4.7.3](R4-places.md#R4.7.3)).

- **Suchen:** **Automatisch** (die Forschung sucht selbst, nach der Häufigkeit) / **Nur Geplantes** (die Forschung
  sucht nichts, was hier nicht geplant ist; Orte ordnet sie weiterhin selbst Regionen zu).
- Nach dem Umschalten auf **Nur Geplantes** sagt die App, wie viele Aufgaben zur Geschichte in der Warteschlange
  bleiben, mit **Aufgaben zur Geschichte in der Warteschlange zeigen**; der Kopf sagt dann „Die Forschung sucht nur die
  hier geplante Geschichte.“
- **Ortsgeschichte von selbst** wird mit **Einschalten** (KI) eingeschaltet: „Die Forschung wählt selbst die Orte mit
  Position auf der Karte und den meisten Personen (höchstens 3 zugleich in Arbeit) und sucht ihre Geschichte und
  Umgebung. Einen Ort mit abgebrochener Aufgabe wählt sie nicht von selbst erneut.“
  ([R4.7.3](R4-places.md#R4.7.3), [R4.7.1](R4-places.md#R4.7.1)).
- **Grenzen:** die Sucheinstellungen lassen sich nur auf dem Computer mit der Forschung ändern; sie werden sofort in die
  Einstellungen nur dieser Forschung geschrieben (`--for-tree`, [R4.7.3](R4-places.md#R4.7.3)).
- **Bedienung:** App: Fenster **Geschichte der Orte** → **Suche**
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:3cf4c20e, 3fe90110 src/ui/history-manage-ui.ts (searchSet) · strings.ts history.searchSet, setSumAuto, setSumPlanned, setSumBoth, setSumKinds, modeLabel, modeAuto, modePlanned, modeAutoNote, modePlannedNote, planOnlyQueued, planOnlyShow, switchPlacesSelf, placesSelfNote, switchOn, pacePlanned, managePlanned, searchSetDevice · research:84e429e7 src/core/live.ts:7572–7581 POST /experiments {historyMode}, {historyPlaces} → config set … --for-tree · dirigent:spec/171 K5 -->

<a id="S4.8.6"></a>
### S4.8.6 Ortsgeschichte im Reiter Orte und auf der Personenkarte

Jeder Ort hat einen Zustand seiner eigenen Geschichte: **Ortsgeschichte:** **noch nicht gesucht**, **geplant**, **als
Erstes**, **wird gesucht**, **erledigt · n**, **nichts belegt**, **wartet**, **Aufgabe abgebrochen**, **erst nach
Zuordnung zu einer Region**.

- **Reiter Orte:** der Filter **Ortsgeschichte:** **alle**, **noch nicht gesucht (n)**, **geplant (n)**, **erledigt
  (n)**. Ortsgeschichte und Umgebung wird an geplanten Orten gesucht; von selbst nur mit eingeschalteter
  **Ortsgeschichte von selbst**.
- **Personenkarte:** die Zeile **Ortsgeschichte der Person:** mit den erledigten und geplanten Orten der Person und
  ihrem Zustand, „k von n erledigt oder in der Warteschlange“ und dem Link **n Orte ohne Geschichte ›**. Er öffnet
  **Orte der Person ohne Ortsgeschichte**, jeder mit **Ortsgeschichte planen…** (Bestätigung mit Kostenschätzung,
  [S4.8.4](#S4.8.4)).
- **Bedienung:** App: Fenster **Geschichte der Orte** → **Orte**; Personenkarte
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:23636997, 93b7fd8b src/ui/history-manage-ui.ts (places filter), src/ui/history-card-ui.ts (personPlaces) · strings.ts history.placeLine, placeLineNone…placeLineUnlocated, placesHowNote, placesFilterLabel, placesFilterAll, placesFilterNone, placesFilterPlanned, placesFilterDone, personPlaces, personPlacesMissing, personPlacesShort, personPlacesMenu, planPlaceItem, planPlaceItemHint · dirigent:spec/171 K6 -->

<a id="S4.8.7"></a>
### S4.8.7 Gerät, Archiv, eine nicht laufende oder ältere Forschung

- **Grenzen:**
  - auf einem Gerät lassen sich Ereignisse ausblenden, löschen, wiederherstellen und die Reihenfolge der Aufgaben
    ändern, ab App 3.44.0 (Forschung 1.49.0) auch die Geschichte eines Ortes suchen und **Planen**; **Suche** und
    **Ortsgeschichte von selbst** nur am Computer (bis dahin auch **Planen**: „Planen geht nur auf dem Computer mit
    der Forschung.“, [S5.12](S5-phone.md#S5.12));
  - die Forschung als Archiv: „Die Forschung ist ein Archiv: Geschichte wird darin weder gesucht noch geplant.
    Ausblenden und Löschen gehen.“;
  - eine Forschung ohne verbundenen Agenten: „Planen geht, sobald der Agent verbunden ist.“; ausblenden und löschen
    lässt sich;
  - die Forschung läuft nicht: das Fenster zeigt den letzten bekannten Stand („Stand vom …“) mit der Markierung
    **Forschung aus · Einschalten** ([S1.11](S1-connecting-app-and-research.md#S1.11)), und es lässt sich nur
    ausblenden; das Ausblenden wird gespeichert, sobald die Forschung läuft;
  - eine ältere Forschung, die nicht gesammelt löschen kann: die Auswahl lässt sich ausblenden, gelöscht wird einzeln
    im ⋯ des Ereignisses; Aufgaben und **Suche** erscheinen nicht.
- **Bedienung:** App: Fenster **Geschichte der Orte**
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:90781add, a90ae34d src/research-link.ts:324, :381 (history-plan, history-mode, history-places-self na zařízení false), :590 hide · strings.ts history.planOnComputer, manageArchive, planWaitAgent, pickNoBridge, pickOlder, statusAsOf, manageNoBridge, manageNoBridgeNote · src/history-manage.ts:1333 · dirigent:spec/171 K7, K8, O-B -->

<a id="S4.9"></a>
## S4.9 Aufgabe für den Agenten

Dem Agenten der Forschung lässt sich aus der App eine Aufgabe in eigenen Worten geben, mit den Materialien, die sie
betrifft, oder ohne sie: zum Beispiel „Die Zeichnung des Stammbaums der Horáks verarbeiten, die Personen im Stammbaum
ergänzen“. Die Aufgabe kommt in der Warteschlange nach vorn, der Agent ergänzt an ihr nur, und nach dem Ende ist zu
sehen, was sie im Stammbaum geändert hat; ihre Änderungen lassen sich als Ganzes zurücknehmen. Regeln der
Forschung: [R11.8](R11-material-from-the-user.md#R11.8).

- **Grenzen:**
  - **Aufgabe für den Agenten…** (Marke KI, ohne Terminal) gibt es nur bei einer Forschung mit verbundenem Agenten,
    die eine Aufgabe mit Anweisung kann, am Computer mit der Forschung und bei einem Stammbaum, der sich bearbeiten
    lässt. Es fehlt im Strom-Archiv, bei einer Forschung, die auf den Agenten wartet, auf Telefon und weiteren
    Geräten, im Ansichtsmodus und bei einem schreibgeschützten Stammbaum. Die Breite des Fensters entscheidet nicht;
  - läuft die Forschung nicht, ist der Eintrag in Materialien grau („Eine Aufgabe für den Agenten lässt sich stellen,
    wenn die Forschung läuft.“) und fehlt in der Warteschlange;
  - die App startet nichts: die Aufgabe nimmt der Agent bei der nächsten Arbeit an der Warteschlange;
  - mit einer älteren Forschung erscheint die Aktion nicht.
- **Bedienung:** App: Fenster **Materialien** → Auswahl → **Aufgabe für den Agenten…** (in einem schmalen Fenster
  oder wenn es nicht passt, im ⋯ der Leiste der Auswahl als Erstes); Details eines Materials → **Aufgabe für den
  Agenten…**; **Forschungsübersicht** → **Warteschlange** → Überschrift → **Aufgabe für den Agenten…** (wenn es nicht
  passt, im ⋯ **Weitere Aktionen der Warteschlange**), auch bei leerer Warteschlange. Ein eigenes Fenster der
  Übersicht öffnet den Dialog im Hauptfenster. Terminal: `strom task add "<Anweisung>" --instruction`
  ([R11.8](R11-material-from-the-user.md#R11.8)).
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:ad159e8c…ca76c362, ffb56015 src/ui/agent-task-ui.ts agentTaskGate (agent, onComputer, features task.instruction, researchDeviceAllows agent-task, ne isReadOnly; bridgeUp → on, jinak offRun), agentTaskSelWhy, src/ui/materials-window.ts (lišta výběru, ⋯), detail materiálu, research-overview-ui.ts (nadpis Fronty, headMore, queueEmpty) · strings.ts agentTask.act, offRun, headMore, queueEmpty, helpVersion · CHANGELOG.cs.md 3.37.0 „Úkol pro agenta a vypnutý výzkum na první pohled“ · research:7520279b src/core/live.ts POST /tasks, features task.instruction, task.undo · dirigent:spec/173 K1.1–K1.7 -->

<a id="S4.9.1"></a>
### S4.9.1 Der Dialog Aufgabe für den Agenten

Der Dialog **Aufgabe für den Agenten** hat unter der Überschrift „Allgemeine Aufgabe“ oder „N Materialien
angehängt“, das Feld **Anweisung für den Agenten**, die angehängten Materialien und einen Satz, wohin die Aufgabe in
der Warteschlange kommt.

- **Anweisung:** Pflicht, höchstens 2 000 Zeichen; der Zähler („1.736 / 2.000“) erscheint ab 1 600 Zeichen. Unter dem
  Feld steht: „Der Agent ergänzt nur: Er überschreibt und löscht nichts, eine abweichende Angabe trägt er als
  Alternative oder Hypothese mit Zitat ein. Die Anweisung ändert nicht, was die Forschung darf.“
- **Materialien:** **Angehängte Materialien · N** mit Vorschauen; × nimmt ein Material aus der Aufgabe. Auf einmal
  lassen sich höchstens 100 Materialien anhängen („Höchstens 100 Materialien lassen sich auf einmal anhängen.“).
  Anhängen lässt sich auch ein Material, dessen Sortiervorschlag schon übernommen wurde. Nicht angehängt wird, und
  der Dialog sagt es:
  - eine Datei, die nur im Stammbaum ist („N Dateien sind nur im Stammbaum und werden nicht angehängt.“);
  - die Stammbaumdatei („Die Stammbaumdatei wird nicht angehängt.“);
  - eine ausgeblendete Datei („N ausgeblendete Dateien werden nicht angehängt.“).

  Aus der Warteschlange wird die Aufgabe ohne Materialien gestellt: „Materialien lassen sich im Fenster Materialien
  anhängen: Auswahl › Aufgabe für den Agenten…“. Ein Material, das die Forschung inzwischen ausgeblendet oder gelöscht
  hat, lehnt die Forschung ab; im Dialog wird es grau.
- **Wohin die Aufgabe kommt:**
  - der Agent arbeitet: „Die Aufgabe kommt direkt nach der Aufgabe an die Reihe, an der der Agent gerade arbeitet.“;
  - der Agent arbeitet nicht: „Die Aufgabe steht in der Warteschlange an erster Stelle.“;
  - früher gegebene Anweisungen warten: „Die Aufgabe kommt nach der zuvor gegebenen Anweisung an die Reihe, vor den
    übrigen Aufgaben der Warteschlange.“ (bei mehreren Anweisungen mit ihrer Zahl).
- Weiter sagt der Dialog „Was der Agent öffnet, geht an den Modellanbieter.“ und „Nutzt das Abo oder Guthaben.“; den
  zweiten Satz nicht, wenn die Forschung ohne Nachfrage sortiert
  ([R11.5.3](R11-material-from-the-user.md#R11.5.3)).
- **Aufgabe stellen** (auch Strg+Enter, ⌘+Enter). Escape mit geschriebener Anweisung fragt „Anweisung verwerfen?“
  („Die geschriebene Anweisung wird nicht gespeichert.“) mit **Weiterschreiben** und **Verwerfen**. Lehnt die
  Forschung die Aufgabe ab, zeigt der Dialog ihren Satz, und die Anweisung bleibt.
- **Nach dem Stellen** eine Meldung mit **In der Warteschlange ›**:
  - „Aufgabe gestellt. Die Aufgabe kommt direkt nach der laufenden an die Reihe.“;
  - „Aufgabe gestellt. Die Aufgabe kommt nach den zuvor gegebenen Anweisungen an die Reihe.“;
  - „Aufgabe gestellt. Der Agent nimmt sie bei der nächsten Arbeit an der Warteschlange.“, wo es geht, mit **An der
    Warteschlange arbeiten…** ([S4.2.3](#S4.2.3)).

  Wenn die Aufgabe endet, sagt eine Meldung, was hinzukam („Aufgabe für den Agenten erledigt: 4 Personen,
  5 Beziehungen, 3 Angaben.“), mit **Änderungen anzeigen** ([S4.9.3](#S4.9.3)).
- **Bedienung:** App: Dialog **Aufgabe für den Agenten**
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:src/ui/agent-task-ui.ts agentTaskSplit (treeOnly, treeFile, hidden), agentTaskLeftNotes, agentTaskCountText (AGENT_TASK_COUNT_FROM 1600), agentTaskWhereText (whereAfter, whereBusy, whereIdle), agentTaskRefusalText, agentTaskRefusedIds (task.material), :287 sortAsksCost, :421 toastAfter/toastBusy/toastIdle + queueWork · src/agent-task-bridge.ts AGENT_TASK_MAX_MATERIALS 100 · src/research-link.ts TASK_INSTRUCTION_MAX 2000 · strings.ts agentTask.*, materials.agentSort.privacy, cost · research:7520279b src/core/instruction.ts (2 000 znaků, 100 materiálů, task.material) · dirigent:spec/173 K1.2–K1.4 -->

<a id="S4.9.2"></a>
### S4.9.2 Die Aufgabe in der Warteschlange und in Materialien

- **Warteschlange:** eine Aufgabe mit Anweisung hat das Etikett **Anweisung** und in der Reihe **Aufgabenart** den
  Chip **Anweisungen** ([S4.2.4](#S4.2.4)). Zweite Zeile: die Zahl der Materialien und „In der App gestellt …“ oder
  „Im Terminal gestellt …“. **Ganze Anweisung** klappt den Text der Anweisung mit Vorschauen der Materialien auf
  (**Weniger** klappt ihn zu); ein Material, das nicht mehr in der Forschung ist: „Das Material „…“ ist nicht mehr in
  der Forschung.“ Die Aufgabe vorn hat das Etikett „als Nächstes“ und das ⋯ der Aufgabe wie andere Aufgaben
  ([S4.2.2](#S4.2.2)). Das Etikett **Anweisung** hat die Aufgabe auch in **Jetzt**.
- **Erledigte Aufgaben für den Agenten (N):** unter der Warteschlange die Aufgaben mit Anweisung, die in den letzten
  14 Tagen endeten, mit Zustand und **Änderungen anzeigen**. Zustände: wartet, läuft, erledigt, wartet auf Klärung,
  zurückgestellt, abgebrochen, fehlgeschlagen, Änderungen zurückgenommen.
- **Tagebuch:** eine Sitzung einer Aufgabe mit Anweisung hat das Etikett **Anweisung** und **Änderungen anzeigen**.
- **Materialien:** ein an eine Aufgabe angehängtes Material hat auf der Vorschau und in der Liste (als erstes) das
  Etikett „Agentenaufgabe: wartet“ (läuft, erledigt, zurückgenommen, zurückgestellt, abgebrochen); bei mehreren
  Aufgaben ihre Zahl. Die Details des Materials haben die Zeile **Aufgaben für den Agenten**: Zustand und Zeit, die
  Anweisung mit **Ganze Anweisung**, bei einer wartenden Aufgabe **Aus der Warteschlange nehmen**, bei einer beendeten
  **Änderungen anzeigen**, bei einer zurückgenommenen „Änderungen am … zurückgenommen“.
- **Grenzen:** die Aufgaben einer Datei und die erledigten Aufgaben zeigt die App für 14 Tage; offene Aufgaben immer.
- **Bedienung:** App: **Forschungsübersicht** → **Warteschlange**, **Tagebuch**; Fenster **Materialien**. Terminal:
  `strom task list --kind instruction`, `strom task show T…`.
- **Gilt seit:** App 3.37.0, Forschung 1.42.0
- **Ab App 3.38.0:** in der Liste der Materialien steht das Etikett der Agentenaufgabe in der Spalte **Personen** in
  einer eigenen Zeile über den Personen; der Zustand ist immer ganz, in einem schmalen Fenster wird nur der Anfang des
  Etiketts gekürzt.

<!-- zdroj: app:src/ui/agent-task-ui.ts (listAgentTasks days 14, showQueueTask), src/agent-task-bridge.ts:53 (GET /material tasks 14 dní), :368 listAgentTasks · src/research-link.ts QUEUE_TASK_KINDS instruction · strings.ts agentTask.kind, mats, madeApp, madeTerm, whole, less, gone, doneHead, st, showChanges, tag, tagSt, tagMore, tasksRow, dropQ, undoneAt, live.taskKinds.instruction · research:7520279b GET /tasks?days=1…90, /status queue[].instruction, GET /material tasks · dirigent:spec/173 K1.5, K1.6 -->
<!-- zdroj: 3.38.0: app:6ba7d597 src/ui/materials-window.ts (řádek seznamu: mw-li-persons, štítek úkolu na vlastním řádku, stav celý, zkracuje se jen úvod) · strings.ts materials colPersons · e2e/agent-task-dialog.spec.ts „The task tag in a list row“ · CHANGELOG.cs.md 3.38.0 „Materiály jako seznam“ -->

<a id="S4.9.3"></a>
### S4.9.3 Was die Aufgabe geändert hat

**Änderungen anzeigen** öffnet die Übersicht **Was die Aufgabe geändert hat**: „Aufgabe für den Agenten · beendet … ·
N Änderungen“ und die Änderungen in Gruppen.

- **Gruppen** in dieser Reihenfolge, leere erscheinen nicht: **Hinzugefügte Personen**, **Hinzugefügte Beziehungen**,
  **Ergänzte Angaben und Ereignisse**, **Alternativen**, **Quellen**, **Hypothesen**, **Orte**, **Angelegte
  Aufgaben**. Eine Person hat das Etikett **lebend**, eine als Spur eingetragene Angabe das Etikett **Spur**. Eine
  Alternative zeigt beide Angaben: „bisher: … · aus dem Material: …“. Nach 10 Zeilen einer Gruppe **Weitere (n) ▸**.
- Unter der Übersicht: „Die Änderungen sind in der Forschung, der Stammbaum übernimmt sie bei der nächsten
  Aktualisierung.“ Eine Aufgabe ohne Änderungen: „Die Aufgabe endete ohne Änderungen im Stammbaum.“
- Nach dem Zurücknehmen: „Änderungen … zurückgenommen. Die Übersicht bleibt lesbar.“
- **Bedienung:** App: **Änderungen anzeigen** in der **Warteschlange**, in **Erledigte Aufgaben für den Agenten**, im
  **Tagebuch**, in den Details des Materials und in der Meldung über das Ende der Aufgabe. Terminal:
  `strom task show T…`.
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:src/ui/agent-task-ui.ts (přehled změn, more po 10), src/agent-task-bridge.ts GET /tasks/<T…>/changes · strings.ts agentTask.chTitle, chSub, groups, living, lead, alt, pending, none, undoneTop, more · research:7520279b, 4614407f src/core/taskchanges.ts (groups persons, families, facts, sources, hypotheses, conflicts, places, tasks; prázdné vynechány) · dirigent:spec/173 K1.6 -->

<a id="S4.9.4"></a>
### S4.9.4 Änderungen der Aufgabe zurücknehmen

**Änderungen der Aufgabe zurücknehmen…** in der Übersicht der Änderungen nimmt alles, was die Aufgabe getan hat,
auf einmal zurück. Zuerst zeigt es eine Vorschau.

- **Vorschau:** „Änderungen der Aufgabe zurücknehmen?“, „Zurückgenommen werden alle Änderungen der Aufgabe:“
  mit Zahlen und „Vorher legt die Forschung eine Sicherung an.“; **Zurücknehmen**. Danach die Meldung
  „Änderungen der Aufgabe zurückgenommen.“
- **Aufbauende Änderungen:** hat seitdem etwas auf den Änderungen der Aufgabe aufgebaut (eine andere Sitzung, der
  Mensch, ein Senden aus dem Stammbaum hat dieselben Einträge geändert oder nennt, was die Aufgabe hinzugefügt hat),
  zeigt die Vorschau statt der Zahlen „Auf den Änderungen bauen weitere auf“, höchstens 5 solche Änderungen (was und
  wer: „in der App“, „im Terminal“, „Agent“, „aus dem Stammbaum gesendet“) und „und N weitere“, darunter „Deshalb
  lassen sich die Änderungen jetzt nicht zurücknehmen. Das geht, sobald die aufbauenden Änderungen zurückgenommen
  oder von Hand angepasst sind (in der Strom-App oder im Terminal).“ **Zurücknehmen** ist dann ausgeschaltet;
  halb wird nichts zurückgenommen. Eine Person, die der Stammbaum kennt, nennt die Änderung mit ihrem Namen, wie
  ihn der Stammbaum zeigt, nicht mit der Nummer der Forschung; eine Person, die der Stammbaum nicht kennt, bleibt
  eine Nummer.
- **Grenzen:**
  - nur eine beendete Aufgabe, die noch nicht zurückgenommen wurde, am Computer mit der Forschung, ab App 3.44.0
    (Forschung 1.49.0) auch auf einem Gerät (vorher dort „Zurücknehmen geht am Computer mit der Forschung.“); läuft
    die Forschung nicht, ist die Schaltfläche grau („Änderungen der Aufgabe lassen sich zurücknehmen, wenn die
    Forschung läuft.“);
  - das Zurücknehmen des Zurücknehmens bietet die App nicht an; es geht im Terminal mit
    `strom history back <head>` ([R11.8.2](R11-material-from-the-user.md#R11.8.2));
  - eine Aufgabe, die noch nicht begonnen hat, hat nichts geschrieben: es genügt, sie aus der Warteschlange zu nehmen.
- **Bedienung:** App: **Was die Aufgabe geändert hat** → **Änderungen der Aufgabe zurücknehmen…**. Terminal:
  `strom task undo T…`, `--yes`.
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:0d0ed82a src/ui/agent-task-ui.ts agentTaskBlockedWhat ([P…]/P… → jméno osoby, neznámá zůstane), 4810b3b7 strings.ts agentTask.uDepNote · 556d5036 helpVersion odebráno -->
<!-- zdroj: app:src/ui/agent-task-ui.ts agentTaskUndoGate (task.undo), náhled GET /tasks/<T…>/undo, blocked[] po 5 (uDepMore), by.via app/terminal, byAgent, bySend · strings.ts agentTask.undo, undoOff, undoPhone, uTitle, uLead, uBackup, uGo, uDepTitle, byApp, byTerminal, byAgent, bySend, uDepMore, uDepNote, uRunErr, toastUndone · research:4614407f, 4c379ef6, 72ea02ae src/core/taskundo.ts (task.undo.blocked, running, done, state, inbox, unsaved; blocked[].what, by.via) · dirigent:spec/173 K1.7, V5 -->

<a id="S4.9.5"></a>
### S4.9.5 Aufgabe für den Agenten auf einem Gerät

Auf dem Telefon und einem weiteren gekoppelten Gerät lassen sich Aufgaben für den Agenten lesen (die Etiketten an
Materialien, die Zeilen in der **Warteschlange**, **Erledigte Aufgaben für den Agenten**, die Übersicht **Was die
Aufgabe geändert hat**), stellen und ihre Änderungen zurücknehmen ([S4.9.4](#S4.9.4)). Eine gestellte Aufgabe kommt
nur in die Warteschlange; den Agenten startet sie nicht.

- **Grenzen:** bis App 3.43.0 und Forschung 1.48.0 werden die Aufgaben auf einem Gerät nur gelesen.
- **Bedienung:** Gerät: **Warteschlange**, **Materialien**, **Änderungen anzeigen**, **Änderungen der Aufgabe
  zurücknehmen…**
- **Gilt seit:** App 3.37.0, Forschung 1.42.0; Stellen und Zurücknehmen seit App 3.44.0 mit Forschung 1.49.0

<!-- zdroj 1.49.0: app:c733ec9f src/research-link.ts DEVICE_ALLOWS agent-task: tasks.add, agent-task-undo: tasks.undo · research:5d3b09fe src/core/device-allow.ts · dirigent:spec/157 U7 -->
<!-- zdroj: app:src/ui/agent-task-ui.ts agentTaskReadOn (i na zařízení, ne viewMode), agentTaskGate (researchDeviceAllows agent-task), undoPhone · research:7520279b, 5ab372d2 (GET /tasks… zařízení, POST /tasks a /undo jen počítač, device.computer-only) · dirigent:spec/173 K1.7, spec 157 -->

<a id="S4.9.6"></a>
### S4.9.6 Ja / Nein: eine Tatsache oder einen Datensatz zurücknehmen

Eine Aufgabe mit einer Anweisung des Menschen ergänzt nur ([R11.8.1](R11-material-from-the-user.md#R11.8.1)). Wenn ihr
etwas in der Forschung falsch vorkommt (ein falsch gelesener Name, eine Spalte eines Formulars, die als Tatsache
genommen wurde), fragt sie, ob sie es zurücknehmen darf ([R11.8.3](R11-material-from-the-user.md#R11.8.3)). Die Frage
wartet in **Wartet auf Bearbeitung** wie andere Fragen der Aufgabe.

- **Antwort:** über dem Feld der Antwort stehen „Die Aufgabe möchte zurücknehmen: E0012, P0047“ und zwei
  Schaltflächen:
  - **Ja, zurücknehmen** schickt als Antwort das Wort der Forschung für Ja („ja“ in der Sprache der Forschung), genauso
    wie eine geschriebene Antwort;
  - **Nein, behalten** schickt das Wort für Nein.

  Das Feld bleibt: die Antwort lässt sich auch mit eigenen Worten schreiben. Eine solche Frage wird in der App
  beantwortet, auch wenn Aufgaben dieser Art sonst im Terminal der Forschung beantwortet werden.
- **Wo:** **Forschungsübersicht**, Dialog des kleinen Panels, Blatt auf dem Telefon und auf einem Gerät (seine
  Übersicht; der Bildschirm **Forschung** auf dem Gerät, sobald die Forschung den Eintrag dorthin schickt).
- **Nach der Antwort:** die Übersicht **Was die Aufgabe geändert hat** ([S4.9.3](#S4.9.3)) sagt „Zurücknehmen erlaubt:
  E0012“ oder „Zurücknehmen nicht erlaubt: E0012“.
- **Grenzen:** eine Aufgabe ohne eine solche Frage und eine ältere Forschung: die Antwort wie bisher, ohne
  Schaltflächen.
- **Bedienung:** App: **Wartet auf Bearbeitung**, Eintrag der Aufgabe → **Ja, zurücknehmen** / **Nein, behalten**.
  Terminal: **Was wartet**, Antwort auf die Aufgabe.
- **Gilt seit:** App 3.38.0 (Forschung 1.43.0)

<!-- zdroj: app:74a931f5 src/ui/waiting-task-ui.ts (task.takeBack: takeBackAsks, takeBackYes/No posílají wait.yes/wait.no přes POST waiting/<T…> {do: answer}; pole zůstává; odpovídá se v aplikaci i u druhu z terminálu), src/ui/agent-task-changes-ui.ts takeBackAllowed/takeBackRefused · strings.ts live.waitingTask.takeBackAsks, takeBackYes, takeBackNo, agentTask.takeBackAllowed, takeBackRefused · research:5dea253d, fbbdd9e8 src/core/takeback.ts takeBackWords (první slovo assets/terms/answers.json v jazyce výzkumu), takeBackWait, src/core/live.ts /status waiting[].wait, GET /tasks/<T…> wait, takeBack {asked, allowed}, BRIDGE_FEATURES task.takeBack -->
