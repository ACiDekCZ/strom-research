<a id="A5"></a>
# A5 Prüfung des Stammbaums

Was die App im Stammbaum überwacht, mit welchen Schwellen und was sich mit einem Befund tun lässt: beheben, als **Kein
Fehler** markieren oder von der Forschung bewerten lassen. Beschrieben werden die Strom-App 3.21.2 (und die Forschung
1.25.2); was später hinzukam, trägt seine Versionsnummer. Die **Stammbaum-Prüfung** mit ihrem Bericht und den
KI-Prüfungen ([A5.1](#A5.1) bis [A5.1.9](#A5.1.9)), die Prüfungen der Häuser ([A5.10](#A5.10)) und `strom health` mit
`strom audit` ([A5.9](#A5.9), [A5.9.1](#A5.9.1)) beschreiben die App 3.33.0 und die Forschung 1.38.0, ebenso wie die
Erläuterung der einzelnen Prüfungen ([A5.11](#A5.11) bis [A5.13](#A5.13)).
Die Forschung hat eine eigene Prüfung `strom check` ([R5](R5-conflicts.md)). Sie ist hier nicht beschrieben, außer an
den Stellen, an denen beide übereinstimmen.

**Was bei der Stammbaum-Prüfung geschieht:**

1. Die Wahl **Stammbaum-Prüfung** legt den Umfang fest: den ganzen Stammbaum, eine Richtung oder eine Person
   ([A5.1.2](#A5.1.2)). Bei einem Stammbaum mit laufender Forschung bietet sie auch KI-Prüfungen an ([A5.1.6](#A5.1.6)).
2. **Prüfung starten** (ohne KI-Prüfungen **Bericht erstellen**): die App berechnet sofort die Datenprüfung und die
   eingebauten Prüfungen ([A5.11](#A5.11)), im Browser, ohne KI und kostenlos.
3. Zugleich fragt sie die laufende Forschung nach deren Zeilen und Schritten ([A5.12](#A5.12)). Die Forschung berechnet
   sie selbst, ohne Agenten; die App wartet höchstens 4 s.
4. Aus beidem stellt sie den Bericht zusammen: Übersicht, was das Wachstum des Stammbaums bremst, empfohlene Schritte
   in fester Reihenfolge, Fehler in den Daten und die Zeilen der Prüfungen ([A5.1](#A5.1)).
5. Mit angekreuzten KI-Prüfungen schickt sie der Forschung eine Aufgabe an den Anfang der Warteschlange. Diese macht
   der Agent der Forschung in seiner nächsten Sitzung und verbraucht dabei das KI-Abonnement ([A5.13](#A5.13)). Die
   Befunde erscheinen im Bericht, sobald sie hinzukommen.

- **Was gespeichert wird:** der Bericht in den Daten des Stammbaums: Umfang, Anzahlen, Zeilen der Prüfungen und
  Schritte. Der Stammbaum hält den neuen Bericht und einen davor ([A5.1.5](#A5.1.5)), ab App 3.39.0 zwei
  von jedem Umfang ([A5.1.10](#A5.1.10)). Die Liste der Fehler in den
  Daten wird nicht gespeichert; sie wird bei jedem Öffnen des Berichts neu berechnet. Die KI-Prüfung, ihre Befunde und
  die Entscheidungen darüber liegen in der Forschung (Bericht C…); der Bericht in der App verweist nur auf sie.
- **Was sich nicht ändert:** weder der Stammbaum noch die Forschung. Die Korrektur macht ein Mensch, oder der Agent
  erst nach Annahme eines Befunds als Aufgabe der Warteschlange ([A5.1.8](#A5.1.8)).

<a id="A5.1"></a>
## A5.1 Die Prüfung und ihre Befunde

Die **Stammbaum-Prüfung** geht den Stammbaum durch und stellt einen Bericht zusammen: was den Stammbaum bremst, welche
Schritte sie empfiehlt und welche Fehler in den Daten sie fand. Den Stammbaum ändert sie nicht. Den Bericht legt sie in
den Daten des Stammbaums ab ([A5.1.5](#A5.1.5)).

| Abschnitt des Berichts | Was er zeigt |
|---|---|
| **Übersicht** | einen Satz: „Die Prüfung fand nichts, was den Stammbaum bremst.“, „Die Prüfung empfiehlt 3 Schritte.“ oder „Nichts bremst den Stammbaum; bei den Fehlern in den Daten gibt es etwas zu prüfen.“ |
| **Was das Wachstum bremst** | nicht verbundene Familien („2 Familien sind nicht mit dem Stammbaum verbunden“, **Struktur ›**) und die Schritte, an denen die Forschung steht ([A5.1.4](#A5.1.4)) |
| **Empfohlene Schritte** | was zu tun ist und in welcher Reihenfolge ([A5.1.3](#A5.1.3)) |
| **Fehler in den Daten** | die Befunde der Datenprüfung ([A5.2](#A5.2) bis [A5.6](#A5.6), [A5.10](#A5.10)) |
| **KI-Befunde** | die KI-Prüfung der Forschung bei der Arbeit und ihre Befunde zum Annehmen oder Ablehnen ([A5.1.7](#A5.1.7), [A5.1.8](#A5.1.8)) |
| **Eingebaute Prüfungen** | eine Zeile je Prüfung mit ihrem Ergebnis ([A5.1.3](#A5.1.3), [A5.1.4](#A5.1.4)) |
| **Seit der letzten Prüfung** | was sich seit dem letzten Bericht desselben Umfangs geändert hat ([A5.1.5](#A5.1.5)) |

Jeder Befund in **Fehler in den Daten** hat einen Schweregrad:

| Schweregrad | Unterabschnitt | Bedeutung |
|---|---|---|
| Fehler | **Fehler** | die Daten widersprechen sich oder sind beschädigt ([A5.2](#A5.2), [A5.3](#A5.3), [A5.4](#A5.4)) |
| zu prüfen | **Zu prüfen** | ein ungewöhnlicher Wert, unwahrscheinlich, aber möglich; eine Prüfung wert |
| Info | **Hinweise** | „Keine Fehler. Hinweise, die bei der Forschung helfen können.“ ([A5.5](#A5.5), [A5.6](#A5.6)) |

- **Grenzen:**
  - Die Datenprüfung läuft jedes Mal, wenn der Bericht geöffnet wird. Die Befunde in **Fehler in den Daten** sind
    immer von diesem Moment.
  - Über den Befunden stehen eine Zusammenfassung („2 Fehler, 1 zu prüfen, 3 Hinweise.“), **Alle beheben (n)**
    ([A5.1.1](#A5.1.1)) und die Wahl **Alle** · **Fehler** · **Zu prüfen** · **Hinweise** mit Anzahlen. Eine Wahl
    ohne Befunde zeigt „Nichts zu prüfen.“
  - Befunde derselben Art bilden eine Gruppe, geordnet nach Schweregrad, Größe und Name. Offen ist nur eine Gruppe
    mit einem Fehler.
    Über 50 Befunden werden weitere in Schritten von 20 gezeigt. Auf dem Telefon (bis 640 px) sind die **Hinweise**
    zugeklappt, wenn es auch Fehler oder Befunde zu prüfen gibt.
  - Platzhalterpersonen werden nicht gemeldet. Ein als **Kein Fehler** markierter Befund ([A5.7](#A5.7)) wird weder
    gezählt noch gezeigt.
  - Ein schreibgeschützter Stammbaum zeigt Befunde nur an („Der Baum ist schreibgeschützt. Befunde lassen sich
    ansehen, aber nicht beheben oder markieren.“). Den Bericht kann man lesen, seine Schritte nicht starten. Bei einem
    anderen als dem geöffneten Stammbaum öffnet eine Behebung oder Markierung zuerst den Stammbaum.
  - **Ab App 3.27.0:** der Schweregrad, der früher „Warnung“ hieß, heißt **zu prüfen**, auch in Zusammenfassungen
    und Zählungen. Die Ansicht Tabelle zeigt Befunde direkt in den Zellen und einen als **Kein Fehler** markierten
    Befund als **ungewöhnlich** ([A6.7.5](A6-views.md#A6.7.5)).
  - **Ab App 3.27.0:** der Abschnitt der Fehler und Befunde zu prüfen heißt **Zu prüfen** (früher **Probleme**). Ein
    Stammbaum ohne sie hat „Nichts zu prüfen“, mit Hinweisen „Nichts zu prüfen. 3 Hinweise.“
  - **Ab App 3.28.0:** in **Zu prüfen** steht die Gruppe **Gemeinsame Ereignisse**: Kopien eines gemeinsamen
    Ereignisses, deren gemeinsame Angaben abweichen, mit **Angleichen…** und **Abweichende Kopie abtrennen**
    ([A10.3](A10-shared-events.md#A10.3)).
  - **Ab App 3.33.0:** Fehler haben einen eigenen Unterabschnitt **Fehler**. In **Zu prüfen** bleiben die Befunde zu
    prüfen.
  - **Ab App 3.33.0:** im Ansichtsmodus öffnet sich die **Stammbaum-Prüfung** nicht, auch nicht per Taste oder Link;
    der **Stammbaum-Überblick** ist ohne den Abschnitt **Datenqualität** ([A9.9](A9-using-the-app.md#A9.9)). Ab
    App 3.39.0 lässt sich im Ansichtsmodus ein abgelegter Bericht lesen ([A5.1.10](#A5.1.10)).
  - **Ab App 3.39.0:** **Aktionen** haben **Stammbaum-Prüfung** statt **Datenqualität**; die Anzahlen lauten überall
    gleich („2 Fehler, 7 zu prüfen · 11 Hinweise“), und ein Stammbaum nur mit Hinweisen hat die Zusammenfassung „Die
    Prüfung fand nichts, was den Stammbaum bremst.“ ([A5.1.10](#A5.1.10)).
- **Bedienung:** **Aktionen › Stammbaum-Prüfung** ([A5.1.10](#A5.1.10)); **Stammbaum-Überblick → Datenqualität →
  Stammbaum-Prüfung** ([A5.8](#A5.8)): **Stammbaum prüfen…** (nur im geöffneten Stammbaum) und **Berichte ›**. Direkt
  zu **Fehler in den Daten** führen **Im Bericht zeigen ›** und „n Hinweise ›“ (nur **Hinweise**) im Block **Fehler
  in den Daten** und die Karte mit Fehlern in **Worauf achten**. Person und Richtung prüfen: [A5.1.2](#A5.1.2).
  Ab App 3.27.0 auch **Datenqualität ›** in der Blase eines Befunds in der Ansicht Tabelle: öffnet **Fehler in den
  Daten** bei der Gruppe dieses Befunds (bei einem als **Kein Fehler** markierten Befund bei der Liste der markierten).
  Nach einem Import und nach dem Zusammenführen: [A5.4](#A5.4).
- **Gilt seit:** App 1.0.0; Abschnitte **Probleme** und **Hinweise** App 3.17.0; Bezeichnung **zu prüfen** und
  Verweis aus der Ansicht Tabelle App 3.27.0; Abschnitt **Zu prüfen** und „Nichts zu prüfen“ App 3.27.0; die
  **Stammbaum-Prüfung** mit Bericht und der Unterabschnitt **Fehler** App 3.33.0 (früher ein Dialog ohne Bericht)

<!-- zdroj: app:src/validation.ts:83 validateTreeData, :1370 groupValidationIssues · strings.ts treeManager.valProblems, valLeads, leadsIntro, valReadOnly, valShowMore · 3.27.0: app:59a8eed0 strings.ts treeManager.validationWarnings „k ověření“, summaryErrors, summaryNoErrors, treeOverview.countWarnings · src/ui/table-view/table-bubble.ts (Kvalita dat ›) · table.sev.* · commit e530019b · „K ověření“: strings.ts treeManager.valProblems, commit 79764eba; „Nic k ověření“: validationPassed, summaryLeadsOnly, commit b1cbe546 (T54 G15) · 3.33.0: app:988b0f86 src/tree-health.ts buildBuiltinReport, healthSummary · src/ui/tree-health-ui.ts openTreeHealthReport (validateTreeData při každém otevření, storeHealthReport), oddíly secSummary…secCompare, holdsParts · src/ui/tree-health-errors-ui.ts (LONG_GROUP 50, GROUP_STEP, isPhone 640 px, chipy filterAll/filterErrors/filterWarnings/filterLeads, pododdíly error/warning/trace, nothingToCheck) · src/ui/tree-overview.ts health, health-report, validation, validation-leads · strings.ts health.* · CHANGELOG.cs.md 3.33.0 „Kontrola stromu“ · commity 2ecf9e43, 1b446bf4 · režim prohlížení: app:ae207f3a src/ui/tree-health-dialog-ui.ts guardEdit('check'), tree-overview.ts BROWSE_HIDDEN quality -->

<a id="A5.1.1"></a>
### A5.1.1 Behebung mit einem Klick

Manche Befunde haben die Schaltfläche **Beheben**; die Zusammenfassung über den Befunden hat **Alle beheben (n)** für
alle Befunde, die sich beheben lassen. Eine Behebung ist ein Schritt zurück („eine Reparatur aus der
Stammbaum-Prüfung“) und wird im Änderungsverlauf erfasst.

- Unter **Alle beheben (n)** steht, was behoben wird, mit Anzahlen, nur für die Arten, die der Stammbaum hat:
  „Behoben wird: beschädigte Verknüpfungen zwischen Personen und Partnerschaften (2); Partnerschaft einer Person mit
  sich selbst – wird gelöscht (1); doppelte Partnerschaft – wird mit der ersten zusammengeführt, Kinder bleiben (1);
  ein Ort, verschieden geschrieben – wird auf die häufigste Schreibweise vereinheitlicht (3). Andere Befunde bleiben
  unverändert.“ In einem schreibgeschützten Stammbaum gibt es weder die Schaltfläche noch die Zeile.
- **Ab App 3.33.0:** **Beheben** und **Alle beheben (n)** stehen im Abschnitt **Fehler in den Daten** des Berichts;
  der Schritt zurück heißt „eine Reparatur aus der Stammbaum-Prüfung“ (früher „eine Prüfungsreparatur“).

| Befund | Was die Behebung tut |
|---|---|
| Verweis auf nicht vorhandenen Datensatz, Beteiligter ohne Person | entfernt den Verweis |
| Elternteil fehlt Verweis auf das Kind, Kind auf die Eltern, Person auf die Partnerschaft | ergänzt den fehlenden Verweis (Eltern nur bei einem Kind mit weniger als 2 Eltern) |
| Partnerschaft mit sich selbst | entfernt sie |
| Doppelte Partnerschaft | behält die erste, überträgt die Kinder auf sie |
| Ein Ort auf mehrere Arten geschrieben | schreibt alle Schreibungen auf die häufigste um |

- **Gilt seit:** App 1.1.0; Behebung von Orten 1.10.0; die Zeile unter **Alle beheben (n)** App 3.27.0

<!-- zdroj: app:src/data.ts:4071 FIXABLE_TYPES, :4097 repairValidationIssue · strings.ts treeManager.valFix, valFixAll · řádek: src/ui/tree-stats.ts fixAllNoteText (orphaned*/missing* → links, selfPartnership, duplicatePartnership, placeSpelling), strings.ts treeManager.valFixAllNote, jen bez ro, commit 79764eba (T54 G15) · 3.33.0: app:988b0f86 src/ui/tree-health-errors-ui.ts validation-fix-all-btn, fixAllNoteText · strings.ts undo.repairedIssue „oprava z Kontroly stromu“ -->

<a id="A5.1.2"></a>
### A5.1.2 Umfang und wo die Prüfung startet

**Stammbaum prüfen…** öffnet die Wahl **Stammbaum-Prüfung**: den Namen des Stammbaums, die Zahl der Personen (bei
einem Stammbaum aus der Forschung „· Forschung verbunden“), **Umfang**, die Liste **Eingebaute Prüfungen**
(„Immer aktiv, ohne KI, kostenlos, sofort.“) und den Abschnitt **KI-Prüfungen** ([A5.1.6](#A5.1.6)). **Bericht
erstellen** startet die Prüfung und öffnet den Bericht; mit einer angekreuzten KI-Prüfung heißt die Schaltfläche
**Prüfung starten**.

| Umfang | Was die Prüfung durchgeht |
|---|---|
| **Ganzer Stammbaum** | den ganzen Stammbaum (Vorgabe) |
| **Richtung ▾** („Richtung wählen“) | die Person einer Richtung der Forschung und ihre Vorfahren oder ihre Nachkommen; bei einer Richtung einer Person die Person, ihre Eltern, Kinder und Partner |
| **Person ▾** („Person für die Prüfung wählen“) | eine Person |

- **Grenzen:**
  - **Richtung ▾** gibt es nur bei einem Stammbaum aus der Forschung, die Richtungen hat und gerade läuft. **Person ▾** geht
    nur im geöffneten Stammbaum, nicht im gespeicherten HTML ([A7.7](A7-book-pages-and-export.md#A7.7)).
  - Ein engerer Umfang engt **Fehler in den Daten**, **Vollständigkeit und Belege** und die Zahl der Personen ein.
    **Struktur**, **Datensicherheit**, **Zu bestimmende Orte** und **Häuser** bleiben für den ganzen Stammbaum.
    Zeilen der Forschung für den ganzen Stammbaum tragen „ganzer Stammbaum“ ([A5.1.4](#A5.1.4)).
  - Eine Richtung, deren Person der Stammbaum nicht kennt, wird als ganzer Stammbaum geprüft.
  - Eine Person ohne Forschungsnummer (P…) hat keine Zeilen der Forschung.
  - Die Liste **Eingebaute Prüfungen** hat **Häuser** nur in einem Stammbaum mit Hausnummern ([A5.10](#A5.10)).
  - Ein Bericht nach einem Import oder einer Zusammenführung hat in der Wahl (**Erneut prüfen…**) zusätzlich den
    Umfang **Was der Import hinzufügte** oder **Was die Zusammenführung hinzufügte** ([A5.4](#A5.4)).
- **Bedienung:**
  - **Stammbaum-Überblick → Datenqualität → Stammbaum-Prüfung → Stammbaum prüfen…**;
  - im Menü der Person **Person prüfen…** (Umfang **Person**);
  - auf der Personenseite im Abschnitt der Forschung **Prüfung der Person ›** mit „zuletzt am 12.3.2025“, wenn die
    Person schon einen Bericht hat (Umfang **Person**);
  - im Menü **⋯** einer Richtung **Richtung prüfen…** (Umfang **Richtung**).
  - ab App 3.39.0 **Aktionen › Stammbaum-Prüfung** › **Prüfen…**; auf der Seite der Person die Zeile **Prüfung der
    Person** mit **Prüfen…** ([A5.1.10](#A5.1.10)).
  - **Person prüfen…** und **Prüfung der Person ›** gibt es nur bei einem Stammbaum aus der Forschung, nicht im
    gespeicherten HTML und ab App 3.33.0 auch nicht im Ansichtsmodus ([A9.9](A9-using-the-app.md#A9.9)).
    **Person prüfen…** fehlt bei einer Platzhalterperson. Die gespeicherte Personenseite hat die Zeile nicht.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:988b0f86 src/ui/tree-health-dialog-ui.ts openTreeHealthDialog, healthDialogHtml (seg tree/line/person, line jen meta.research && treeLines, person disabled !active, builtinsTitle, builtinsNote, dlgSub), healthCheckAgain · src/ui/tree-health-ui.ts scopePeople, healthFacts (people → errors, noSource, persons) · src/tree-health.ts healthSourcesFor (narrowing errors, evidence, ancestors; safety, places, houses celý strom) · app:63230199 src/ui/tree-health-dialog-ui.ts (srcHouses jen hasNumberedHouse) · app:33725830 strings.ts health.startCheck · ověřeno na app:c10e7295 · src/research-health.ts healthBuiltinScopeParam (person:P…, line:G…) · src/ui/research-directions-ui.ts directionPersonIds, directionHealthItem · src/ui/context-menu.ts menuPerson · src/ui/card-signals-ui.ts · src/ui/person-page-ui.ts health:person, pageRow, pageLast · strings.ts health.scopeLabel, segTree, segLine, segPerson, pickLine, pickPerson, menuPerson, menuLine, pageRow, createReport · commit 1b446bf4 -->

<a id="A5.1.3"></a>
### A5.1.3 Eingebaute Prüfungen und empfohlene Schritte

Die eingebauten Prüfungen der App laufen immer. Jede hat im Bericht eine Zeile; wo sie etwas fand, gibt sie einen
empfohlenen Schritt.

| Prüfung | Zeile im Bericht | Empfohlener Schritt · Schaltfläche |
|---|---|---|
| **Fehler in den Daten** | Anzahlen („… (ohne „kein Fehler“)“), **Fehler in den Daten ›** | „3 Fehler in den Daten“ · **Fehler zeigen**; nur Fehler, keine Befunde zu prüfen und Hinweise |
| **Vollständigkeit und Belege** | „ohne Quelle 12 von 80 Personen“, **Datenqualität ›** | „12 Personen ohne Quelle“ · **Im Stammbaum zeigen** |
| **Struktur** | „24 Verbindungen · 2 nicht verbundene Teile“ oder „24 Verbindungen. Alle Personen sind zu einer Familie verbunden.“, **Datenqualität ›** | „Nicht verbundene Teile: 2“ · **In Familien aufteilen** |
| **Datensicherheit** | „Sicherungsdatei am 4.2.2025“, „noch nicht in einer Datei gespeichert“ oder „auf diesem Gerät unbekannt“ | „Der Stammbaum ist seit 40 Tagen nicht in einer Datei gespeichert“ · **Sicherung speichern** |
| **Abdeckung der Vorfahren** | „ab Jan Horák: Urgroßeltern 5 von 8 bekannt“, „ab Jan Horák: keine bekannte Generation mit Lücke“ oder „keine Person gewählt“, **Vorfahren ›** | „Großeltern (Jan Horák): 3 von 4 bekannt“ · **Vorfahren zeigen** |
| **Zu bestimmende Orte** | die Zahl der Orte ohne Lage oder „jeder Ort hat eine Lage“, **Orte ›** | „4 Orte ohne Lage“ · **Orte bestimmen** |
| **Häuser** | „jedes Haus mit Geschichte hat eine Lage“ oder „2 zu prüfen, 1 Hinweis“, **Fehler in den Daten ›** ([A5.10](#A5.10)) | – |

- **Grenzen:**
  - **Datensicherheit** gibt einen Schritt ab 30 Tagen ohne Speichern in eine Datei, und nur wenn der Stammbaum
    ungespeicherte Änderungen hat. Die Tage zählen ab dem letzten Speichern in eine Datei, sonst ab dem Anlegen des
    Stammbaums. Im gespeicherten HTML ist der Stand unbekannt.
  - **Abdeckung der Vorfahren** sucht die erste Generation, in der Vorfahren fehlen. Im Umfang **Person** zählt sie
    ab der geprüften Person, im Umfang **Richtung** ab der Startperson der Richtung, sonst ab der Person im Fokus des
    geöffneten Stammbaums und ohne sie ab der Startperson. Der Schritt gilt nur bis zu den Urgroßeltern
    (3. Generation).
  - **Häuser** hat nur ein Stammbaum mit Hausnummern. Die Zeile zählt die Befunde der Hausprüfungen so, wie **Fehler
    in den Daten** sie zeigt, ohne Befunde mit **Kein Fehler**.
  - Reihenfolge der Schritte: zuerst die Datensicherheit, dann was die Forschung bremst, dann die Verlässlichkeit,
    zuletzt das Wachstum des Stammbaums: Sicherung · Richtung steht · alte Anfragen · Entscheidungen · leere
    Warteschlange · Fehler in den Daten · Strom-Korrekturen · Abgleich einer Richtung · Konsistenz der Forschung ·
    Personen ohne Quelle · Enden der Zweige · Materialien · Vorfahren · Orte · nicht verbundene Teile. Die Schritte
    der Forschung beschreibt [A5.1.4](#A5.1.4). Nach einer fertigen KI-Prüfung kann die KI die Reihenfolge ändern
    ([A5.1.9](#A5.1.9)).
  - Gezeigt werden die ersten 10 Schritte, weitere hinter „und 4 weitere Schritte ›“.
- **In der Wahl:** die Liste **Eingebaute Prüfungen** in der Wahl **Stammbaum-Prüfung** ([A5.1.2](#A5.1.2)) nennt
  die Prüfungen in dieser Reihenfolge: **Fehler in den Daten**, **Vollständigkeit und Belege**, bei einem Stammbaum
  aus einer Forschung, die ihre Zeilen sendet, die 10 Zeilen der Forschung von **Sicherheit der Forschungsangaben**
  bis **Wachstum des Stammbaums** ([A5.1.4](#A5.1.4)), dann **Struktur**, **Datensicherheit**, **Abdeckung der
  Vorfahren**, **Zu bestimmende Orte** und in einem Stammbaum mit Hausnummern **Häuser**. Mit den Zeilen der
  Forschung sind es 16 Positionen (mit Häusern 17), ohne sie 6 (7). Ab App 3.37.0 sind die Zeilen der Forschung in
  der Liste bei ausgeschalteter Forschung ausgegraut.
- **Bedienung:** was jede Prüfung sucht und was sich mit einem Befund tun lässt: [A5.11](#A5.11).
- **Gilt seit:** App 3.33.0

<!-- zdroj: ve volbě: app:c10e7295, a4d0487a src/ui/tree-health-dialog-ui.ts healthDialogHtml (app: secErrors, srcEvidence, srcStructure, srcSafety, srcAncestors, srcPlaces, srcHouses jen hasNumberedHouse; withResearch part ok|off: app[0..1] + RESEARCH_HEALTH_ROWS + app[2..]; off zašedlé bb85891d, v3.37.0; researchRows 1b446bf4, v3.33.0) · src/research-health.ts RESEARCH_HEALTH_ROWS (10) · strings.ts health.builtinsTitle, builtinsNote -->
<!-- zdroj: app:988b0f86 src/tree-health.ts HEALTH_BACKUP_DAYS 30, HEALTH_STEPS_SHOWN 10, ANCESTOR_STEP_MAX_GEN 3, STEP_ORDER, buildBuiltinReport, healthSteps (errors jen report.errors.errors) · src/ui/tree-health-ui.ts healthFacts (fileCopyAt ?? createdAt, hasUnsavedChanges, isViewMode → null, ancestorGenerations, collectPlaces), rootOf (focus, defaultPersonId) · strings.ts health.src*, step*, link*, moreSteps · commit 2ecf9e43 · app:44031fb6 src/tree-health.ts healthScopeRoot (osoba, linie personIds[0]), src/ui/tree-health-ui.ts rootOf · app:63230199 src/tree-health.ts HEALTH_SOURCES houses, healthSourcesFor (count overlap + noTown, traces noLocation), src/ui/tree-health-ui.ts healthFacts houses (hasNumberedHouse, shown.issues), case 'houses' (linkErrors), strings.ts health.srcHouses, srcHousesOk, srcHousesValue · ověřeno na app:c10e7295 -->

<a id="A5.1.4"></a>
### A5.1.4 Zeilen und Schritte der Forschung

Bei einem Stammbaum aus der Forschung, die läuft und es kann, fügt die Forschung dem Bericht eigene Zeilen und
Schritte hinzu. Die App fragt sie bei jeder Prüfung danach und wartet höchstens 4 s.

| Zeile | Was sie zeigt |
|---|---|
| **Sicherheit der Forschungsangaben** | „8 Angaben zu bestätigen“ / „alles bestätigt“ |
| **Ausstehend und Prüfung der Aufgaben** | Anfragen, die vor über 30 Tagen gesendet wurden, und Aufgaben mit Prüfbefund / „nichts Altes“ |
| **Richtungen und Warteschlange** | Richtungen, wie viele stehen, offene und zurückgestellte Aufgaben der Warteschlange |
| **Strom-Korrekturen** | „2 warten“ / „keine wartet“ |
| **Abgleich mit Originalen** | Zitate ohne Seite und ohne Bild / „jedes Zitat hat Seite und Bild“ |
| **Entscheidungen** | „3 warten“ / „nichts wartet“ |
| **Enden der Zweige** | „6 nicht durchsucht“ / „alle durchsucht“ |
| **Material und Stapel** | unsortiert in Stapeln und ohne Person / „alles sortiert“ |
| **Konsistenz der Forschung** | Fehler und Warnungen von `strom check` / „keine Probleme“ |
| **Wachstum des Stammbaums** | „in 30 Tagen +12 Personen, +40 Angaben, +9 Quellen“ |

| Schritt der Forschung | Warum | Schaltfläche |
|---|---|---|
| „Die Richtung Horákovi steht“ | „Keine Aufgabe der Richtung bewegt sich.“ | **Öffnen**: Gespräch mit dem Agenten der Richtung; hat die Richtung wartende Aufgaben, **Wartet auf Bearbeitung** der Richtung |
| „2 Anfragen vor über 30 Tagen gesendet, ohne Antwort“ | „Eine Antwort kann per Post oder E-Mail gekommen sein.“ | **Antwort eintragen** |
| „3 Sachen warten auf eine Entscheidung“ | „Hypothesen, Widersprüche und Importe, die die Forschung nicht allein entscheidet.“ | **Öffnen** |
| „Die Warteschlange der Forschung ist leer“ | „Der Agent hat nichts zu tun.“ | **Forschung öffnen** |
| „2 Strom-Korrekturen warten“ | „Korrekturen der Stammbaumdaten, die die Forschung anbietet.“ | **Korrektur starten** |
| „5 Angaben mit dem Original abzugleichen · Richtung“ | „Angaben aus Indizes, nicht aus dem Originaleintrag.“ | **Richtung abgleichen** |
| „Konsistenz der Forschung: 2 Probleme“ | „Die eigene Prüfung der Forschung fand Einträge, die nicht zusammenpassen.“ | **Forschung öffnen** |
| „6 Zweigenden nicht durchsucht“ | „Personen am Ende eines Zweigs, deren Einträge noch nicht gesucht wurden.“ | **Neue Richtung** |
| „4 Materialien nicht sortiert“ | „Dateien und Stapel ohne Person.“ | **Materialien öffnen** |

- **Grenzen:**
  - Eine Richtung steht, wenn sie aktiv ist und keine Aufgabe in der Warteschlange hat. Eine leere Warteschlange ist
    nur bei einer aktiven Richtung ein Schritt.
  - Die Forschung schickt höchstens 10 Schritte. Eine stehende Richtung, alte Anfragen, Entscheidungen und eine leere
    Warteschlange kommen auch in **Was das Wachstum bremst** (**Empfohlene Schritte ›**).
  - In einem engeren Umfang gelten **Strom-Korrekturen**, **Material und Stapel**, **Konsistenz der Forschung** und
    **Wachstum des Stammbaums** für den ganzen Stammbaum (die Zeile trägt „ganzer Stammbaum“).
  - Ein Archiv und die Beispielforschung haben keine Richtungen, Warteschlange, Anfragen, Abgleich von Richtungen,
    Enden der Zweige und kein Warten von Aufgaben.
  - Ohne Zeilen der Forschung sagt die Wahl, warum: „Die eigenen Prüfungen der Forschung kommen mit einer neueren
    Strom-Forschung.“ (die Forschung kann es nicht), wenn die Forschung nicht läuft, die Markierung **Forschung aus ·
    Einschalten** mit „Die eigenen Prüfungen der Forschung laufen, sobald die Forschung läuft.“ (ab App 3.37.0; nach
    dem Einschalten laufen nur die Prüfungen der Forschung, [S1.11](S1-connecting-app-and-research.md#S1.11)), bei
    einem Stammbaum ohne Forschung „Weitere eingebaute Prüfungen kommen mit einem verbundenen Strom Research.“
  - Läuft die Forschung nicht, ist die Schaltfläche eines Schritts der Forschung ausgeschaltet („Die Forschung läuft
    gerade nicht.“). Nach einem Import geht die Prüfung nicht an die Forschung.
- **Bedienung:** Terminal `strom health` ([A5.9](#A5.9)); Verbindung mit der Forschung
  [S1](S1-connecting-app-and-research.md); was jede Zeile sucht und was sich mit einem Befund tun lässt:
  [A5.12](#A5.12).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:988b0f86 src/research-health.ts HEALTH_FEATURE 'health', researchHealthRows (wholeTree fixes, material, consistency, growth), healthBuiltinScopeParam (import → null), HEALTH_BUILTIN_TIMEOUT_MS 4000, fetchResearchHealthBuiltin GET /health/builtin, parseResearchHealthBuiltin steps.slice(0, 10) · src/ui/tree-health-ui.ts healthResearchPart (none/off/old/ok), researchStepRow (actWork/actOpen…), researchOff · src/ui/tree-health-dialog-ui.ts builtinsMore, builtinsWhyOld, builtinsWhyOff · strings.ts health.srcConfirm…srcGrowth, stepLineStuck…stepMaterial, act* · research:d8742230, 3f541f54, 818a015b src/core/health.ts builtin, stepsOf (stuck = active && queued 0, queue-empty jen s aktivní linií, archive), SENT_OLD_DAYS 30, STEPS_MAX 10 · src/core/live.ts GET /health/builtin, BRIDGE_FEATURES health · CHANGELOG.cs.md 1.38.0 „Kontrola stromu“ -->

<a id="A5.1.5"></a>
### A5.1.5 Ältere Berichte, Drucken und HTML speichern

Der Bericht liegt in den Daten des Stammbaums und geht so auch in die Sicherung und in JSON. Der Stammbaum hält den
neuen Bericht und einen davor.

- **Grenzen:**
  - Abgelegt wird er nur beim geöffneten Stammbaum, der nicht schreibgeschützt ist. Sonst sagt die Fußzeile des
    Berichts „Der Bericht wird nicht gespeichert: Der Stammbaum ist schreibgeschützt oder nicht geöffnet.“ Das
    Ablegen hat keinen Schritt zurück.
  - **Seit der letzten Prüfung** vergleicht den Bericht mit dem letzten Bericht desselben Umfangs: „Letzte Prüfung am
    4.2.2025: Fehler 3 → 1, zu prüfen 5 → 5, Hinweise 2 → 4, 1 neuer Schritt, 2 Schritte entfallen.“, „… keine
    Änderung.“ oder „Dies ist die erste Prüfung.“
  - **Ältere Berichte ▾** zeigt die abgelegten Berichte („4.2.2025 · ganzer Stammbaum · eingebaut · 3 empfohlene
    Schritte“), sonst „Kein älterer Bericht.“ Ein älterer Bericht hat seine Schritte nur zum Lesen („Ein älterer
    Bericht vom 4.2.2025; der aktuelle Stand kann anders sein.“) und zeigt keine Fehler in den Daten („Die Fehler in
    den Daten eines älteren Berichts werden nicht aufbewahrt; eine neue Prüfung zeigt die aktuellen.“).
  - Daten im Bericht stehen ohne Jahr, wenn sie aus diesem Jahr sind („12.3.“).
  - **Ab App 3.39.0:** statt **Ältere Berichte ▾** gibt es die Liste **Berichte** mit zwei Berichten von jedem Umfang,
    und ein älterer Bericht hat **Aktuellen öffnen** ([A5.1.10](#A5.1.10)).
  - **HTML speichern** speichert die Datei „Stammbaum-Prüfung – Horákovi – 2026-03-12.html“ ohne Schaltflächen und
    mit allen Abschnitten aufgeklappt. Die Namen lebender Personen ersetzt sie durch „…“ und fügt „Lebende Personen
    sind nach den Einstellungen der Ausgaben verborgen.“ hinzu. Wer eine lebende Person ist:
    [S11.1](S11-protecting-living-people.md#S11.1).
  - **Ab App 3.33.0:** ein Bericht mit einer KI-Prüfung wird mit ihr abgelegt: seine Zeile in **Ältere Berichte ▾**
    hat „eingebaut + KI“, und ein älterer Bericht zeigt die Befunde seiner KI-Prüfung ohne Aktionen
    ([A5.1.8](#A5.1.8)). Zwei Berichte eines Tages haben in der Zeile auch die Uhrzeit.
  - **Ab App 3.33.0:** **HTML speichern** schützt Lebende nach **Einstellungen › Daten und Datenschutz › Schutz
    lebender Personen in Ausgaben** ([S11.3](S11-protecting-living-people.md#S11.3)) und der einen Regel, wer lebt,
    auch mit dem aus dem Stammbaum geschätzten Geburtsjahr. Mit **Alle Angaben** lässt sie keinen Namen weg, und der
    Satz fehlt. Jede andere Stufe ersetzt den ganzen Namen einer lebenden Person durch „…“.
  - **Ab App 3.36.0:** **Drucken** druckt dasselbe geschützte Dokument wie **HTML speichern**, nie das Fenster mit
    vollen Namen. Lebende werden in der Datei und im Druck nach der Stufe aus den Einstellungen genannt wie in den
    übrigen Textausgaben (**Lebende weglassen** wie **Namen ausblenden**); „…“ bleibt nur dort, wo die Stufe keinen
    Namen lässt. Statt des Satzes über verborgene Personen hat das Dokument die Zeile „In der Ausgabe sind 3 lebende
    Personen: Initialen + Geburtsjahr“. Das Fenster des Berichts mit Lebenden hat die Zeile „Drucken und HTML
    speichern: In der Ausgabe sind 3 lebende Personen: Initialen + Geburtsjahr · Standard aus den Einstellungen“. Die
    Zeilen des Berichts kommen aus dem geschützten Stammbaum: unter **Namen ausblenden** ohne Geburtsjahr der
    Lebenden, unter **Lebende weglassen** ohne einen Befund, der nur Lebende betrifft
    ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Bedienung:** in der Kopfzeile des Berichts **Ältere Berichte ▾** (ab App 3.39.0 die Liste **Berichte**), **Drucken**, **HTML speichern**, **Erneut
  prüfen…**; auf dem Telefon im Menü **…**. **Erneut prüfen…** behält bei einem Bericht nach einem Import den Umfang
  **Was der Import hinzufügte**, **Ganzer Stammbaum** ist einen Klick entfernt. Ein Import ohne eigene Personen (etwa
  eine JSON-Datei in einen neuen Stammbaum) wird erneut als ganzer Stammbaum geprüft.
- **Gilt seit:** App 3.33.0; geschützter Druck und Namen Lebender nach der Stufe App 3.36.0

<!-- zdroj: 3.36.0: app:de24f68d src/ui/tree-health-dialog-ui.ts healthReportFile (privacyCountText), printHealthReport (iframe srcdoc), healthPrivacyLineHtml (outputsLine, originSettings) · src/tree-health-file.ts healthLivingReplacements (namedAsLiving, textPrivacyMode; „…“ bez jména) · strings.ts health.outputsLine, privacy.outputCount, outputOmitted (livingHidden odstraněno) · 64a62a22 src/output-privacy.ts OUTPUT_STEPS treeHealth (textNames) · dirigent:spec/151 O2, N12; spec/166 K1.5 -->
<!-- zdroj: app:988b0f86 src/tree-health.ts keepHealthReports (nová + jedna před ní), sameScope, compareReports, sanitizeHealthReports · src/data.ts storeHealthReport (bez undo) · src/ui/tree-health-ui.ts healthDay (letos bez roku), stored, older (at > 0), olderNote, olderErrors, footStored, footNotStored · src/ui/tree-health-dialog-ui.ts openOlderHealthReports, saveHealthReportHtml (fileName, livingHidden, saved), moreActs · strings.ts health.olderReports, olderRow, olderNone, print, saveHtml, checkAgain, compareLine, compareSame, firstCheck · commit 1b446bf4 · app:4dbf982e src/tree-health-file.ts healthLivingNames (full → [], inferBirthUpperBounds, isLivingPerson), src/ui/tree-health-dialog-ui.ts healthLivingNames(SettingsManager.getOutputPrivacy()) · app:44031fb6 src/ui/tree-health-dialog-ui.ts healthCheckAgain (import s healthScopePeople, jinak tree) · app:33725830 src/ui/tree-health-findings-ui.ts healthAiSetReportRun (report.ai, aiRun, storeHealthReport), strings.ts health.olderRow (zabudované + AI), src/tree-health.ts healthReportDays · ověřeno na app:c10e7295 -->

<a id="A5.1.6"></a>
### A5.1.6 KI-Prüfungen in der Wahl

KI-Prüfungen macht der Forschungsagent: er liest die Daten und findet, was die eingebauten Prüfungen nicht sehen,
korrigiert aber selbst nichts; jeder Befund ist ein Vorschlag, der erst durch die Annahme in die Arbeit kommt, und die
Arbeit des Agenten verbraucht das KI-Abonnement.

Bei einem Stammbaum aus der Forschung, die läuft und es kann, hat die Wahl **Stammbaum-Prüfung** den Abschnitt
**KI-Prüfungen**: „Der Forschungsagent liest die Daten und schlägt Korrekturen vor. Ohne Annahme ändert sich nichts.
Verbraucht das Abonnement.“ Die angekreuzten Prüfungen bekommt die Forschung als eine Aufgabe am Anfang der
Warteschlange ([A5.1.7](#A5.1.7)). Die eingebauten Prüfungen laufen immer, und sofort.

| Kode | Prüfung | Was sie sucht | Vorgabe |
|---|---|---|---|
| G | **Wo weitersuchen** | an Astenden und stehenden Richtungen schlägt sie Matrikenbuch, Pfarrei, Archiv, Volkszählung oder Grundbuch vor | empfohlen |
| A | **Erzählungen und Notizen** | eine Erzählung ohne Angaben, Text im Widerspruch zu den Angaben, eine Notiz, die Fehlendes verspricht | empfohlen |
| B | **Hypothesen und Widersprüche** | eine offene Hypothese oder einen Widerspruch, den die Daten schon entschieden haben; eine anderswo erledigte Aufgabe | empfohlen |
| C | **Unvollständige Übernahme** | Einträge „übernommen“, unbearbeitete Teile der Eingaben, Verweise auf fehlende Einträge | empfohlen |
| D | **Orte** | denselben Ort verschieden geschrieben, einen Ort in einer anderen Pfarrei als seine Einträge | empfohlen |
| H | **Quellen** | eine Angabe ohne Quelle, ein Zitat ohne Seite oder Scan, eine Quelle aus einer anderen Pfarrei | empfohlen |
| I | **Namen im Geschlecht** | denselben Namen uneinheitlich geschrieben; nur ein Vorschlag, Werte bleiben | empfohlen |
| L | **Häuser** | eine Person im Haus ohne Quelle, unmögliche Überschneidung der Bewohner | empfohlen; nur in einem Stammbaum mit Hausnummern |
| E | **Mögliche Dubletten** | Namensvarianten und lateinische oder deutsche Formen, die die eingebauten Prüfungen nicht sehen | **aufwendig** |
| F | **Zitat gegen Abschrift** | eine Angabe, deren zitierter Eintrag laut Abschrift von einer anderen Person oder einem anderen Jahr spricht | **aufwendig** |
| J | **Familien und Lücken** | eine Lücke zwischen Taufen der Kinder, Geschwister gleichen Namens, eine Heirat nach der Geburt der Kinder | **aufwendig** |
| K | **Lebenslauf und Zeit** | einen Paten nach dem Tod, einen Wohnort in der Abschrift gegen die Angaben | **aufwendig** |

Beispiele von Befunden (erfunden; ein echter Befund nennt die Personen und Einträge und hat **Beleg ▸** mit wörtlichen
Zitaten, [A5.1.8](#A5.1.8)) und die Aufgabenart, die aus einem angenommenen Befund in der **Warteschlange** entsteht
([S4.2.4](S4-research-from-the-app.md#S4.2.4)):

| Kode | Beispiel eines Befunds · Vorschlag | Angenommener Befund |
|---|---|---|
| G | „Der Vater von P… (Astende) wurde um 1835 in Lhota geboren; die Geburtsmatrik 1830–1850 kennt die Forschung, hat sie aber nicht durchsucht.“ · „Die Geburtsmatrik 1830–1850 durchsuchen.“ | Aufgabe **Kirchenbücher** |
| A | „Die Erzählung von P… sagt ‚wurde in Lhota geboren‘, die Angabe der Geburt hat Dolní Lhota.“ · „Die Erzählung nach der Angabe korrigieren.“ | Aufgabe **Erzählungen** |
| B | „Die Hypothese über den Vater von P… ist offen, aber der Eintrag der Hochzeit S… nennt den Vater.“ · „Die Hypothese nach dem Eintrag der Hochzeit entscheiden.“ | Aufgabe **Quellen außer Kirchenbüchern**; über die Hypothese entscheidet dann, wem die Wahl **Wer die Hypothesen entscheidet** das überlässt ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)) |
| C | „Im Fotostapel sind 3 Aufnahmen geblieben, die niemand durchgesehen hat.“ · „Die übrigen Aufnahmen des Stapels durchsehen.“ | Aufgabe **Material** |
| D | „‚Lhota‘ und ‚Lhota u Dolní Lhoty‘ bei den Taufen einer Familie sind wohl ein Ort.“ · „Den Ort vereinheitlichen.“ | Aufgabe **Quellen außer Kirchenbüchern** |
| H | „Der Tod von P… in Lhota zitiert das Kirchenbuch einer anderen Pfarrei (S…).“ · „Den Eintrag im Kirchenbuch der Pfarrei von Lhota finden.“ | Aufgabe **Quellen außer Kirchenbüchern** |
| I | „Schwestern aus einer Familie haben die Nachnamen ‚Horáková‘ (P…) und ‚Horák‘ (P…).“ · „Die Form des Nachnamens vereinheitlichen.“ | Aufgabe **Quellen außer Kirchenbüchern**, nach der Methodik nur ein Vorschlag |
| L | „P… wohnt 1850–1870 in Lhota Nr. 12, und keine Quelle sagt das.“ · „Den Wohnort mit einer Quelle belegen.“ | Aufgabe **Quellen außer Kirchenbüchern** |
| E | „P… ‚Joannes Horak‘ und P… ‚Jan Horák‘ haben dasselbe Geburtsjahr und dieselben Eltern.“ · „Beide Personen vergleichen; ist es eine, zusammenführen.“ | Aufgabe **Kirchenbücher**; Zusammenführen nach [R10.2](R10-people-and-hypotheses.md#R10.2) |
| F | „Die Geburt von P… 1864 zitiert den Eintrag S…, dessen Abschrift von einer anderen Person und dem Jahr 1846 spricht.“ · „Den richtigen Eintrag finden und das Zitat korrigieren.“ | Aufgabe **Kirchenbücher** |
| J | „Zwischen den Taufen der Kinder der Familie F… ist eine Lücke 1858–1866.“ · „Ein Kind in der Geburtsmatrik 1858–1866 suchen.“ | Aufgabe **Kirchenbücher** |
| K | „P… ist laut Abschrift S… 1885 Pate, starb aber 1880.“ · „Prüfen, ob der Pate nicht eine andere Person gleichen Namens ist.“ | Aufgabe **Quellen außer Kirchenbüchern** |

- **Annahme** (bei jeder Prüfung gleich): der Befund wird eine Aufgabe der Warteschlange der Forschung. Ziel der
  Aufgabe ist der Vorschlag des Befunds, Gegenstand seine Einträge; die Aufgabe gehört zur Richtung des Berichts, sonst
  zur aktiven Richtung, zu der die Einträge gehören. Im Stammbaum ändert die Annahme nichts; die Korrektur macht der
  Agent bei seinem regulären Lauf, mit Verlauf und umkehrbar. Die Aufgabenart in der Tabelle ist die Vorgabe der
  Prüfung; der Agent darf der Aufgabe beim Schreiben des Befunds eine andere geben. Bei einem Befund **nur ein
  Vorschlag** (ein Wert, den der Benutzer geschrieben oder bestätigt hat oder der aus einem Stammbaum kam) sagt die
  Aufgabe „– nur als Vorschlag (Werte der Nutzerin oder des Nutzers und des Stammbaums werden nie geändert)“.
- **Ablehnung** (bei jeder Prüfung gleich): im Stammbaum und in der Warteschlange geschieht nichts. Denselben Befund
  (dieselbe Prüfung, dieselben Einträge, dieselbe Art von Problem) schreibt der Agent in keinem weiteren Lauf erneut.
  Die Ablehnung eines angenommenen Befunds verwirft seine Aufgabe, wenn sie nicht begonnen hat. **Rückgängig** bei
  einem angenommenen und einem abgelehnten Befund: [A5.1.8](#A5.1.8).

- **Grenzen:**
  - **Empfohlene wählen** kreuzt die empfohlenen Prüfungen an, **Keine** nimmt alle weg. Eine Prüfung mit der Marke
    **aufwendig** wird nie von selbst angekreuzt. Die Wahl wird für jeden Stammbaum auf diesem Gerät gemerkt; ein
    Stammbaum ohne sie beginnt mit den empfohlenen.
  - **Ab App 3.39.0:** die Wahl beginnt ohne angekreuzte KI-Prüfung, mit **Empfohlen (n)** und **Wie beim letzten Mal
    (n KI-Prüfungen)**, und über der Schaltfläche steht, was geschieht ([A5.1.11](#A5.1.11)).
  - **Schätzung:** über den Schaltflächen „Eingebaute sofort. KI: etwa 20–45 Min. Agentenarbeit, höchstens 30
    Befunde.“, bei jeder Prüfung „etwa 5–10 Min.“. Die Schätzung gibt die Forschung nach der Zahl der Personen im
    Umfang (bis dahin „KI: die Schätzung kommt von der Forschung.“). Nach jeder Änderung der Wahl fragt sie neu.
  - **Nur, was sich seit 12.3. geändert hat** gibt es nur, wo der Umfang schon eine fertige KI-Prüfung hat. Der Agent
    geht dann nur die seitdem geänderten Einträge durch.
  - Ein ganzer Stammbaum mit mehr als 2000 Personen: „Der ganze Stammbaum ist groß; eine Richtung geht schneller.“
  - Eine KI-Prüfung einer Person braucht eine Person mit Forschungsnummer (P…), eine KI-Prüfung einer Richtung eine
    Richtung der Forschung.
  - **Prüfung starten** öffnet den Bericht mit den eingebauten Prüfungen und schickt die KI-Prüfung an die Forschung.
    Eine Forschung, die die Prüfung nicht annimmt, sagt es im Bericht: „Die Forschung hat die KI-Prüfung nicht
    angenommen: …“. Wartet oder läuft schon eine KI-Prüfung desselben Umfangs, zeigt der Bericht diese.
  - **Nach einem Import** läuft keine KI-Prüfung: „Die KI-Prüfung lief diesmal nicht: nach einem Import laufen nur die
    eingebauten Prüfungen.“ Der Link **Import mit KI prüfen ›** in **KI-Befunde** des Berichts nach einem Import öffnet
    die Wahl mit dem Umfang **Ganzer Stammbaum** und angekreuztem **Nur, was sich seit … geändert hat** (wenn es eine
    frühere KI-Prüfung gibt).
- **Wann der KI-Abschnitt fehlt:**
  - ein Stammbaum ohne Forschung: „KI-Prüfungen gibt es für einen mit der Strom-Forschung verbundenen Stammbaum.“ und
    **Was ist die Strom-Forschung ›**;
  - die Forschung läuft nicht: „KI-Prüfungen brauchen eine laufende Forschung.“;
  - eine ältere Version der Forschung (ohne KI-Prüfungen): „Diese Version der Forschung kann noch keine
    KI-Prüfungen.“ und im geöffneten Stammbaum **Forschung aktualisieren** ([S1](S1-connecting-app-and-research.md)).
    Katalog und Kästchen gibt es nicht, die Schaltfläche ist **Bericht erstellen**;
  - ein Telefon, Tablet oder weiterer Computer, der über das Netz mit der Forschung verbunden ist: der Katalog ist
    ausgegraut zu sehen und lässt sich nicht ankreuzen, mit dem Satz „Eine KI-Prüfung starten und Befunde entscheiden
    geht am Computer mit der Forschung.“ ([S5.7](S5-phone.md#S5.7)).
- **Bedienung:** **Stammbaum prüfen…**, **Person prüfen…**, **Richtung prüfen…** ([A5.1.2](#A5.1.2)) › Abschnitt
  **KI-Prüfungen** › **Prüfung starten** · Terminal `strom health --ai` ([A5.9.1](#A5.9.1)). Was jede KI-Prüfung
  sucht, wer sie macht und wie lange: [A5.13](#A5.13).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:33725830, 19ca7c42, c10e7295 src/research-health-ai.ts AUDIT_TYPES (G, A, B, C, D, H, I, L, E, F, J, K), HEALTH_AI_CATALOG (heavy E, F, J, K; L houses), healthAiOffered, healthAiRecommended, healthAiPickOf, researchRunsHealthAi (health + health.ai), healthRunScopeOf (person P…, line G…, import null), lastDoneRun, postHealthRun, postHealthDry · src/ui/tree-health-dialog-ui.ts healthDialogAiGate (ready, gated: researchDeviceAllows health-run), healthDialogAiRead, healthDialogEstimate (250 ms), healthDialogAiHtml (importAiNote, is-off, ai-rec, ai-none, aiChanged jen s lastDone, aiBigTree HEALTH_BIG_TREE 2000 nebo est.large), healthDialogEstimateHtml, healthDialogHtml (aiNoResearch, aiWhatIs, aiOff, aiPhone, aiOld, aiUpdate jen active), healthDialogWithAi · src/ui/tree-health-findings-ui.ts healthAiStart (health.running → běžící), healthAiSectionHtml (import, data-kai import → scope tree, aiChanged) · src/research-link.ts health-run na zařízení ne · strings.ts health.aiTitle, aiNote, aiRecommended, aiNone, aiHeavy, aiTypes, aiChanged, aiMinutes, aiEstimate, aiEstimateWait, estBuiltin, aiBigTree, startCheck, aiAskFailed, importAiNote, importAi · research:d8742230 src/core/health.ts AUDIT_CATALOG, estimate (per100, LARGE_SCOPE 2000), changedOf (lastAiReport, changedSince) · src/core/live.ts POST /health {ai, scope, changed, dry}, 409 health.running · dirigent:ZADANI_UIX_091 Dotazy D1 · CHANGELOG.cs.md 3.33.0 „Kontrola stromu“ -->
<!-- zdroj: ukázky a přijetí/odmítnutí: research:cc83c7f4 (1.38.0), 6c6106e9 src/core/audit.ts LEVEL_OF (A narrate, B enrich, C intake, D enrich, E link, F link, G locate, H enrich, I enrich, J locate, K enrich, L enrich; strom audit add --level jiný), decide (accept: úkol level nálezu, what = fix, subject records, linie zprávy nebo directionOf; dismiss: ruší otevřený úkol, audit.started), findingId (typ, záznamy, code) · src/core/taskkind.ts taskKind (narrate → story, intake → material, enrich → enrich, locate/link → records) · src/commands/health.ts findingTaskWords (doneWhen audit.done.suggest u suggestOnly) · assets/lang/cs.json audit.done.suggest · assets/method/audit.md (I --suggest-only jen metodika; E strom person compare) · assets/method/core.md:93 a R10.3.2 hypotheses.decide · app: strings.ts názvy druhů (S4.2.4) -->

<a id="A5.1.7"></a>
### A5.1.7 Die KI-Prüfung bei der Arbeit

Die KI-Prüfung macht der Agent der Forschung in seiner nächsten Sitzung, als Aufgabe am Anfang der Warteschlange. Er
liest und schlägt nur vor; Stammbaum und Forschung ändert er nicht. Bericht und **Stammbaum-Überblick** zeigen, wie
weit er ist.

| Stand | Zeile in **KI-Befunde** |
|---|---|
| in der Warteschlange | „KI-Prüfung wartet in der Warteschlange der Forschung (2 Aufgaben davor)“, **Anhalten** |
| läuft | „KI-Prüfung läuft · 3 von 7 Prüfungen fertig“ mit einem Balken, darunter „noch etwa 25 Min. · bisher 4 Befunde“, **Anhalten** |
| fertig | „Fertig am 12.3.2026 10:42 · 6 Befunde“ |
| angehalten | „Angehalten am 12.3.2026 10:42 · 2 Befunde aus fertigen Prüfungen“, **Mit KI prüfen…** |
| nicht abgeschlossen | „Nicht abgeschlossen: „…““ mit dem Grund der Forschung, **Erneut versuchen** |

- **Grenzen:**
  - „3 von 7 fertig“ zählt die Prüfungen, die der Agent schon durchgegangen ist. Die ganze KI-Prüfung ist fertig, wenn
    der Agent ihre Aufgabe abschließt. Ein Lauf schreibt höchstens 30 Befunde („Der Agent meldet höchstens 30 Befunde;
    weitere findet die nächste Prüfung.“).
  - Eine zweite KI-Prüfung desselben Umfangs startet die Forschung nicht, bevor die erste geendet hat.
  - **Anhalten:** eine Prüfung in der Warteschlange wird zurückgestellt und endet als angehalten. Eine Prüfung bei der
    Arbeit markiert die Forschung als angehalten und bittet ihre Sitzung, abzuschließen; was sie schon fand, bleibt.
  - Nicht abgeschlossen ist eine Prüfung, deren Aufgabe fehlt, verworfen wurde, auf eine Antwort wartet oder ohne
    Datum zurückgestellt ist. **Erneut versuchen** schickt dieselben Prüfungen noch einmal.
  - Ein Bericht ohne KI-Prüfung hat „Für diesen Bericht lief keine KI-Prüfung.“ und **Mit KI prüfen…**.
  - **Fertig:** wenn die Prüfung durchgelaufen ist, zeigt die App die Meldung „Stammbaum-Prüfung fertig: 6 Befunde“
    (10 s) mit **Bericht öffnen**, auch über einem offenen Bericht. In einem offenen Bericht dieses Stammbaums springt
    **Bericht öffnen** zu **KI-Befunde**, sonst öffnet es den abgelegten Bericht dieser Prüfung (ohne ihn den neuesten)
    bei **KI-Befunde**.
  - Eine Forschung, die nicht läuft: „Die Befunde liegen in der Forschung; sie erscheinen, während sie läuft.“
  - **Anhalten** gibt es nicht bei einem älteren Bericht, in einem schreibgeschützten Stammbaum und auf einem Telefon,
    Tablet oder weiteren Computer.
  - **Ab App 3.39.0 (Forschung 1.44.0):** eine KI-Prüfung kann sofort neben der laufenden Forschung beginnen, in
    ihrem Terminal ([A5.1.11](#A5.1.11)).
- **Bedienung:** der Abschnitt **KI-Befunde** des Berichts; die Zeile **Stammbaum-Prüfung** in **Stammbaum-Überblick
  → Datenqualität** ([A5.8](#A5.8)) · Terminal `strom health list`, `strom health stop` ([A5.9.1](#A5.9.1)).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:33725830 src/ui/tree-health-findings-ui.ts healthAiRunHtml (queued runQueued before, running runRunning done/total, runLeft status.left, runSoFar, canStop !older !readOnly health-stop, done runDone, stopped runStopped + aiCheckWith, failed runFailed + runRetry), healthAiSectionHtml (aiNotRun, aiCheckWith, fUnreachable), healthAiStop (health.none se nehlásí), healthAiStatusChanged (doneToast 10000, openReport: scrollTreeHealthTo findings, kept aiRun → reportId, section findings), healthAiFindingsHtml (fLimit AUDIT_MAX 30) · src/research-health-ai.ts postHealthStop, runInProgress · strings.ts health.runQueued…runStopFailed, doneToast, openReport, fLimit, fUnreachable · research:d8742230 src/core/audit.ts startRun (health.running, task enrich, queueAt next, origin health:C…), runState (built/queued/running/done/stopped/failed), stopRun (queued → park „the tree check stopped by the user“, running → stopped + askFinish), addFinding (audit.limit AUDIT_MAX 30), src/core/health.ts healthStatus (before, left) · src/commands/health.ts health stop · dirigent:ZADANI_UIX_091 Dotazy D5 -->

<a id="A5.1.8"></a>
### A5.1.8 KI-Befunde und Entscheidungen

Jeder KI-Befund ist ein Vorschlag. Im Stammbaum ändert sich nichts, bis ein Mensch ihn annimmt. Ein angenommener Befund
wird eine Aufgabe in der Warteschlange der Forschung; die Korrektur macht dann der Agent bei seinem regulären Lauf, mit
Verlauf und umkehrbar. Ein abgelehnter Befund wird nicht erneut gemeldet.

- **Befunde:** die Wahl **Offen** (Vorgabe) · **Angenommen** · **Abgelehnt** · **Alle** mit Anzahlen. Gruppen nach
  Prüfung in der Reihenfolge des Katalogs ([A5.1.6](#A5.1.6)), mit Kode und Anzahl. Ein Befund zeigt höchstens
  3 Personen (der Name als Link, sonst die Nummer des Eintrags), was falsch ist, „Vorschlag: …“, die Schätzung „etwa
  5–10 Min.“, die Marke **nur ein Vorschlag** bei Werten des Benutzers oder eines Stammbaums und **Beleg ▸** mit den
  Einträgen und ihren wörtlichen Zitaten.
- **Sprache:** der Text eines Befunds ist in der Sprache der Forschung, wie der Agent ihn schrieb; die App übersetzt
  ihn nicht.
- **Entscheidungen:**
  - **Annehmen** / **Ablehnen** beim Befund; **…** bietet **Mit dem Agenten besprechen** (ein Gespräch über die
    Aufgabe des Befunds oder über die Person) und **Im Stammbaum zeigen**;
  - eine Gruppe mit mehr als einem offenen Befund hat **Alle annehmen (n)** und **Alle ablehnen**; auf dem Telefon
    stehen sie im **…** der Gruppe. Eine Sammelentscheidung fragt zuerst („4 Befunde in G Wo weitersuchen annehmen?“ ·
    „Jeder angenommene Befund fügt der Warteschlange der Forschung eine Aufgabe hinzu. Sofort ändert sich nichts.“,
    beim Ablehnen „Abgelehnte Befunde werden nicht erneut gemeldet.“), dann zeigt sie die Meldung „4 Befunde
    angenommen“ oder „4 Befunde abgelehnt“ mit **Rückgängig** (6 s). Die ganze Gruppe geht in einem Schreibvorgang
    an die Forschung;
  - ein angenommener Befund hat den Chip **Angenommen · Aufgabe T0123 in der Warteschlange ›**, „Die Korrektur läuft
    beim regulären Lauf des Agenten (Verlauf, umkehrbar).“ und **Rückgängig**. Der Chip schließt den Bericht und öffnet
    die **Forschungsübersicht** bei **Warteschlange** mit dem Cursor in ihrer Suche
    ([S4.2.1](S4-research-from-the-app.md#S4.2.1));
  - ein abgelehnter Befund hat **Abgelehnt**, „Wird nicht erneut gemeldet.“ und **Rückgängig**.
- **Was die Forschung tut:**
  - **Annehmen:** eine Aufgabe der Warteschlange mit ihrem Gegenstand in den Einträgen des Befunds; die vorgeschlagene
    Korrektur ist ihr Ziel. Die Aufgabe gehört zur Richtung des Berichts, sonst zur aktiven Richtung, zu der die
    Einträge gehören. Bei einem Befund **nur ein Vorschlag** ändern sich Werte des Benutzers und eines Stammbaums nie;
  - **Ablehnen:** der Befund wird nie wieder gemeldet. Ein Befund hat in jedem Lauf dieselbe Nummer (Prüfung,
    Einträge und Art des Problems), daher kann der Agent ihn nicht erneut schreiben; einen angenommenen auch nicht.
    Das Ablehnen eines angenommenen Befunds verwirft seine Aufgabe, wenn sie nicht begonnen hat;
  - **Rückgängig:** der Befund ist wieder offen; die Aufgabe eines angenommenen Befunds wird verworfen, wenn sie nicht
    begonnen hat. Hat die Aufgabe begonnen, gibt es **Rückgängig** nicht, und die Forschung lehnt es ab („Die Aufgabe
    dieses Befunds hat schon begonnen; zurücknehmen lässt er sich nur, indem die Aufgabe aus der Warteschlange
    entfernt wird.“).
- **Grenzen:**
  - Es entscheidet nur ein Mensch, nie der Agent.
  - Eine Entscheidung kurz nach einer anderen rechnet mit dem Stand, den die Forschung zuletzt zurückgab. Haben sich
    die Befunde inzwischen geändert, fragt die App noch einmal mit dem neuen Stand. Eine beschäftigte Forschung fragt
    die App noch einmal nach der Zeit, die die Forschung nennt (1–10 s, sonst 5 s).
  - Eine Entscheidung, die die Forschung nicht annimmt: „Die Entscheidung kam nicht bei der Forschung an: …“ mit dem
    Grund in der Sprache der App, etwa „Die Forschung schrieb in diesem Moment etwas anderes; ein neuer Versuch ist
    gleich möglich.“ oder „Die Forschung hat diesen Befund nicht mehr.“
  - Ohne Aktionen: ein älterer Bericht („Die Befunde eines früheren Berichts stehen ohne Aktionen.“), ein
    schreibgeschützter Stammbaum, ein Telefon, Tablet oder weiterer Computer („Eine KI-Prüfung starten und Befunde
    entscheiden geht am Computer mit der Forschung.“).
  - Ohne Forschung: „Nichts. KI-Prüfungen und Empfehlungen der Forschung gibt es nur für einen mit Strom Research
    verbundenen Stammbaum.“; mit einer älteren Version der Forschung: „Nichts. Diese Version der Forschung kann keine
    KI-Prüfungen.“
  - Der neueste Bericht des Stammbaums zeigt die letzte KI-Prüfung seines Umfangs, ein älterer Bericht nur seine
    eigene.
- **Bedienung:** der Abschnitt **KI-Befunde** des Berichts; in **Stammbaum-Überblick → Datenqualität** „3 KI-Befunde
  warten auf Entscheidung“ ([A5.8](#A5.8)) · Terminal `strom audit list`, `accept`, `dismiss`, `undo`
  ([A5.9.1](#A5.9.1)).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:33725830, 19ca7c42 src/ui/tree-health-findings-ui.ts decideGate (older, off, device audit-decide, readOnly), healthAiSum, healthAiSectionHtml (findingsNoResearch, findingsOldResearch), healthAiFindingsHtml (FINDING_FILTERS, findingsByType, bulk open.length > 1, grp-more, fOlder, aiPhone, readOnly), healthAiFindingHtml (records.slice(0, 3), saidText, aiMinutes, fSuggestOnly, fProof, fAccepted / fAcceptedNoTask, undo ne při taskStarted, fFixLater, fDismissed, fDismissedNote), healthAiFindingMenu (fDiscuss task chat / chat person, fShowInTree), healthAiGroupMenu, healthAiClick task (closeTreeHealthReport, closeTreeOverview, openQueueSearch), healthAiDecide (fFailed), healthAiBulk (showConfirm fBulkAsk/fBulkNote, fBulkDismissAsk/fBulkDismissNote, toast 6000 fUndo), healthAiLoad (newestAiRun jen u nejnovější) · src/research-health-ai.ts saidText, postAuditDecide (POST /audit/<id>, POST /audit {ids}), auditExpectRev, decideAudit (health.rev znovu s novým rev, research.busy Retry-After 1–10 s, výchozí 5), healthRefusalText (busy, started, unknown, rev, body, archive, none, report, locked, appOnly, diskFull, sealForeign, notDownloaded, failed, other) · src/ui/research-overview-ui.ts openQueueSearch · strings.ts health.fFilter…fUnreachable, refused.* · research:d8742230 src/core/audit.ts decide (accept: úkol s úrovní nálezu, priorita 4 u chyby, jinak 3, původ audit:<id>, předmět records, linie zprávy nebo directionOf; dismiss ruší otevřený úkol, audit.started; undo), findingId (typ, seřazené záznamy, code), addFinding (audit.dismissed, audit.accepted) · src/commands/health.ts audit accept/dismiss/undo (person: PERSON, --expect) · src/core/live.ts POST /audit/<id>, POST /audit (jeden commit) · assets/lang/cs.json audit.done.suggest · dirigent:ZADANI_UIX_091 Dotazy D3, D4 -->

<a id="A5.1.9"></a>
### A5.1.9 Übersicht und Reihenfolge der Schritte nach der KI

Eine fertige KI-Prüfung kann dem Bericht eine eigene Übersicht und Reihenfolge der Schritte geben. Die Schritte bleiben
die Schritte der eingebauten Prüfungen und der Forschung ([A5.1.3](#A5.1.3), [A5.1.4](#A5.1.4)); die KI ordnet sie nur
um und sagt, warum.

- **Übersicht:** der Satz des Agenten ersetzt den Satz der **Übersicht** ([A5.1](#A5.1)), in der Sprache der
  Forschung.
- **Reihenfolge:** ein Schritt, den der Agent nannte (die Art, gegebenenfalls ihre Richtung oder Korrektur), rückt nach
  vorn in der Reihenfolge des Agenten und hat seine Begründung. Die übrigen Schritte bleiben dahinter in ihrer
  Reihenfolge. Der Agent nennt höchstens 10 Schritte.
- Unter den Schritten steht „Reihenfolge von der KI-Prüfung am 12.3. angepasst.“, nur wenn die KI-Prüfung mindestens
  einen Schritt des Berichts platziert hat.
- **Grenzen:** das gilt nur für die fertige KI-Prüfung dieses Berichts (beim neuesten Bericht die letzte fertige
  Prüfung seines Umfangs). Eine angehaltene, nicht abgeschlossene oder laufende Prüfung ändert die Reihenfolge nicht.
- **Bedienung:** der Abschnitt **Empfohlene Schritte** des Berichts · Terminal `strom health show C…` gibt die
  Schritte des Agenten aus ([A5.9.1](#A5.9.1)).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:33725830, c10e7295 src/ui/tree-health-findings-ui.ts healthAiOrder, healthAiOrderDay (aiOrderPlacesSteps), healthAiSummary (state done) · src/research-health-ai.ts orderedSteps, aiOrderPlacesSteps · src/ui/tree-health-ui.ts healthSummaryHtml (lead = healthAiSummary ?? …), healthStepsHtml (byAi orderByAi) · strings.ts health.orderByAi · research:d8742230 src/commands/health.ts audit order (nejvýš 10; line-stuck, sent-old, decide, queue-empty, fix, verify-line, edge, material, check), audit summary -->

<a id="A5.1.10"></a>
### A5.1.10 Berichte an einem Ort und der Punkt neuer Befunde

**Aktionen › Stammbaum-Prüfung** öffnet ein Fenster mit der Liste **Berichte** links und einem Bericht rechts. Ein
Stammbaum ohne Bericht hat im Menü stattdessen **Stammbaum prüfen…**.

| Wo | Was es zeigt |
|---|---|
| **Berichte** | jeder abgelegte Bericht: Umfang (**Ganzer Stammbaum**, „Person Jan Horák“, „Richtung …“, „Import …“), Datum, „eingebaut + 3 KI“, Stand der KI („KI läuft · 2 von 7 Prüfungen“, „fertig · 6 Befunde, 2 neu“, „KI-Prüfung gestoppt“, „KI-Prüfung fehlgeschlagen“), bei einem älteren Bericht desselben Umfangs „älter“; oben **Prüfen…** und der Filter **Alle** · **Stammbaum** · **Personen** · **Richtungen** · **Import** |
| **Aktionen › Stammbaum-Prüfung** | den Bericht mit ungelesenen KI-Befunden, sonst den neuesten Bericht des ganzen Stammbaums, sonst den neuesten Bericht beliebigen Umfangs |
| Personenseite › **Für Forschende** | die Zeile **Prüfung der Person** mit ihrem Stand („noch keine“, Tag und Schritte des letzten Berichts, „KI wartet“, „KI läuft · 2 von 7“, „fertig · 2 neue Befunde“), **Bericht ›** und **Prüfen…** |
| Personenkarte, **⋯** einer Richtung | **Bericht der Personenprüfung ›**, **Bericht der Richtungsprüfung ›**: der letzte Bericht ohne neue Prüfung; die Zeile der Richtung „KI läuft“, solange ihre KI-Prüfung wartet oder läuft |

- **Punkt:** eine fertige KI-Prüfung mit neuen Befunden setzt einen Punkt bei **Stammbaum-Prüfung**, bei **Aktionen**
  und bei der Zeile des Stammbaums (mit der Zahl solcher Berichte, „Fertige KI-Prüfungen mit neuen Befunden: 2“),
  beim **⋯** einer Richtung und bei der Zeile **Prüfung der Person**. Er verschwindet, wenn der Bericht geöffnet wird.
  Solange eine KI-Prüfung wartet oder läuft, hat **Stammbaum-Prüfung** im Menü „läuft“.
- **Wie viele Berichte:** von jedem Umfang die letzten zwei, höchstens 20 im Stammbaum („Berichte werden in den Daten
  des Stammbaums gespeichert (Sicherung und JSON); von jedem Umfang die letzten zwei.“). Ein Bericht mit laufender,
  ungelesener oder nicht entschiedener KI-Prüfung fällt nicht heraus.
- **Bericht:** er beginnt mit „Zuerst:“ und dem ersten Schritt mit seiner Schaltfläche. Unter einer Schaltfläche, die
  anderswo etwas ändert, steht was: „Ändert die Daten des Stammbaums; lässt sich rückgängig machen.“ oder „Fügt der
  Warteschlange der Forschung eine Aufgabe hinzu.“. Eine ausgegraute Schaltfläche hat ihren Grund daneben.
- **Bericht einer Person oder Richtung** zeigt nur seine eigenen Schritte und **Fehler in den Daten** nur seiner
  Personen; die Schritte des ganzen Stammbaums zählt er nur („Schritte für den ganzen Stammbaum: 4“, **Bericht des
  ganzen Stammbaums ›**). Eine Person oder Richtung, die nicht mehr im Stammbaum ist: „Person (nicht mehr im
  Stammbaum)“, „Richtung (nicht mehr vorhanden)“, „Die Person ist nicht mehr im Stammbaum.“.
- **Älterer Bericht** ist nur zum Lesen: „Älterer Bericht vom 4.2., nur zum Lesen. Die Schritte und ihre Aktionen
  stehen im aktuellen Bericht.“ mit **Aktuellen öffnen**. Seine KI-Befunde lassen sich weiter entscheiden.
- **Ein Wortlaut der Anzahlen** im Stammbaum-Überblick, auf der Karte in **Worauf achten**, in der Zusammenfassung und
  im Abschnitt des Berichts: „2 Fehler, 7 zu prüfen · 11 Hinweise“, ohne Fehler „keine Fehler“. Hinweise werden nicht
  zu den Fehlern gezählt.
- Ein Stammbaum, in dem nur Hinweise bleiben, hat die Zusammenfassung „Die Prüfung fand nichts, was den Stammbaum
  bremst.“.
- **Telefon:** das Fenster zeigt zuerst die Liste der Berichte, nach einem Tippen den Bericht mit **Zurück zu den
  Berichten**. Auf einem Telefon, Tablet oder weiteren Computer, der über das Netz verbunden ist, lassen sich
  KI-Befunde nicht entscheiden („Befunde lassen sich am Computer mit der Forschung entscheiden.“).
- **Ansichtsmodus:** ein abgelegter Bericht lässt sich lesen, eine Prüfung nicht starten.
- **Bedienung:** **Aktionen › Stammbaum-Prüfung**; **Stammbaum-Überblick → Datenqualität → Stammbaum-Prüfung →
  Berichte ›** ([A5.8](#A5.8)); Personenseite › **Prüfung der Person**; Personenkarte; **⋯** einer Richtung.
- **Gilt seit:** App 3.39.0

<!-- zdroj: app:44aadd70 src/tree-health.ts keepHealthReports (2 na rozsah, 20 celkem, běžící/nepřečtená/nerozhodnutá AI se nevyřadí), pickMenuReport (D2), healthCountsText · 2c226c60 src/ui/tree-health-dialog-ui.ts (seznam zpráv, firstStep, effectData, effectTask, olderReadOnly, openCurrent, telefon backToReports) · 3db05bd1 src/ui/tree-actions.ts healthRows (health.title/checkTree, healthMenuSignal unread → dot, menuUnread, menuRunning) · eed850ab src/ui/person-page-ui.ts (pageTitle, pageNone, pageOpen, pageCheck, pageNew, pageQueued, pageRunning), menuPersonReport · a71f3f7b menuLineReport, lineRunning · 412d19a3 · 2a7fe47c · strings.ts health.reportsTitle, checkDots, olderTag, repMeta, repDone, repRunning, repStopped, repFailed, repsFilter, footKept, treeSteps, treeReport, repPersonGone, repLineGone, personGone, deviceDecide · app:ee8531f4 · CHANGELOG.cs.md 3.39.0 „Kontrola stromu na jednom místě“ · dirigent:spec/184 -->

<a id="A5.1.11"></a>
### A5.1.11 KI-Prüfung sofort oder nach der aktuellen Aufgabe

Die Wahl **Prüfen…** beginnt ohne angekreuzte KI-Prüfung. **Empfohlen (n)** kreuzt die empfohlenen an, **Wie beim
letzten Mal (n KI-Prüfungen)** die Wahl der letzten Prüfung. Über der Schaltfläche steht, was geschieht: „Nur
eingebaute Prüfungen: sofort und kostenlos. Der Bericht öffnet sich.“, oder Umfang, Zahl der KI-Prüfungen, Schätzung
und „verbraucht das Abonnement“ („Ganzer Stammbaum · 3 KI-Prüfungen · etwa 20–45 Min. · verbraucht das Abonnement. Die
Befunde kommen in diesen Bericht; danach zeigt sie ein Punkt bei „Stammbaum-Prüfung“.“).

Mit einer KI-Prüfung und einer Forschung, die gerade arbeitet, bietet die Wahl **Beginn**:

| Wahl | Was geschieht |
|---|---|
| **Sofort (neben der laufenden Forschung)** (Vorgabe) | das Terminal der Forschung öffnet sich und ein zweiter Agent beginnt sofort; beide verbrauchen dasselbe Abonnement |
| **Nach der aktuellen Aufgabe** | die Aufgabe kommt in der Warteschlange der Forschung an den Anfang: „Beginnt nach der aktuellen Aufgabe (2 Aufgaben davor, in etwa 20 Min.).“ |

- **Grenzen:**
  - Eine Forschung, die nichts tut, hat keine Wahl: „Die Forschung ruht gerade: Die Prüfung beginnt sofort im
    Terminal der Forschung.“
  - Wenn schon die meisten Agenten auf einmal laufen ([S4.4.12](S4-research-from-the-app.md#S4.4.12)), ist **Sofort**
    abgeschaltet: „Es laufen bereits 2 Agenten (höchstens 2). Die Prüfung beginnt nach der aktuellen Aufgabe (…).“
  - Eine große Prüfung über mehrere Sitzungen bei einer Forschung, die sie im selben Lauf nicht beendet: „Große
    Prüfung: Den Rest erledigt die Forschung nach der aktuellen Aufgabe.“ Forschung 1.44.0 und neuer nimmt eine
    Prüfung, die am Zeitlimit unfertig zurückkam, im selben Lauf wieder auf, höchstens bis zu ihrer Schätzung und
    einer Sitzung mehr.
  - Telefon, Tablet, weiterer Computer und eine ältere Forschung haben keine Wahl; die Prüfung kommt wie bisher in die
    Warteschlange.
  - Eine KI-Prüfung desselben Umfangs, die schon wartet oder läuft, öffnet sich statt einer zweiten („KI-Prüfung läuft
    bereits · öffnen“, „KI-Prüfung wartet bereits · öffnen“). Solange sie läuft, lassen sich sofort nur die
    eingebauten Prüfungen neu berechnen.
  - Nach dem Drücken zeigt der Bericht „KI-Prüfung wird angelegt…“. Eine Forschung, die nicht rechtzeitig antwortet:
    „Die Forschung hat nicht rechtzeitig geantwortet. Hat sie die KI-Prüfung angelegt, erscheint sie hier.“ (kein
    Fehler). Eine sofort gestartete Prüfung hat in **KI-Befunde** „KI-Prüfung läuft im Terminal der Forschung · 3 von
    7 Prüfungen fertig“.
- **Bedienung:** **Prüfen…** › **KI-Prüfungen** › **Beginn**.
- **Gilt seit:** App 3.39.0 (Forschung 1.44.0: der Lauf neben der laufenden Forschung und das Weitermachen im selben
  Lauf)

<!-- zdroj: app:d909fd5e, 2b94f7c0 src/research-health-ai.ts healthWhenOffer (choose/idle/after, limit, finishes = health.now), healthWhenDefault (now, kromě limitu), healthStartMark (now → work, after → health-run) · src/ui/tree-health-dialog-ui.ts healthDialogWhenHtml, healthDialogEstimateHtml, healthDialogAfterWait, aiLast, aiRecommended · src/ui/tree-health-findings-ui.ts runInTerminal, aiTimeout · strings.ts health.estBuiltinOnly, estWithAi, estBusy, whenLabel, now, after, nowTwoAgents, nowOpens, afterWait, idleNow, nowLimit, nowBigA, effectQueue, aiBusyOpen, aiWaitOpen, aiCreating, aiTimeout · research 1.44.0 CHANGELOG.cs.md „Kontrola stromu vedle výzkumu v práci“ (research:4bb83f65) -->

<a id="A5.2"></a>
## A5.2 Verbindungen in der Familie

Die Prüfung sucht Verbindungen, die nicht gelten können. Alle sind Fehler, außer der doppelten Partnerschaft
(zu prüfen).

| Befund in der App | Wann |
|---|---|
| **Vorfahrenzyklus erkannt** | eine Person ist ihr eigener Vorfahr; gemeldet wird nur der erste Zyklus |
| **Partnerschaft mit sich selbst** / **Doppelte Partnerschaft** | der Partner ist dieselbe Person / zwei Partnerschaften desselben Paares |
| **Elternteil fehlt Kindverweis**, **Kind fehlt Elternverweis**, **Partnerschaft-Kind-Abweichung** | die Verbindung ist nur von einer Seite erfasst |
| **Verweis auf nicht vorhandenen Datensatz** | Elternteil, Kind, Partner oder Partnerschaft fehlt |
| **Ereignisbeteiligter verweist auf eine nicht mehr vorhandene Person** | Pate oder Zeuge (auch Trauzeuge) ist eine gelöschte Person |
| **Mehr als 2 Eltern** | |
| **Person in mehreren Generationen** | das Zählen der Generationen stößt auf einen Widerspruch; der Partner ist in derselben Generation |
| **Partner ist auch Elternteil / Kind**, **Geschwister ist auch Elternteil / Kind** | |

- **Gilt seit:** App 1.0.0; Ereignisbeteiligter 1.16.0
- **Ab App 3.33.0:** **Von Hand gesetzte Reihenfolge der Ehen passt nicht zu den Daten** (zu prüfen): eine Person,
  deren Ehen von Hand eine Reihenfolge bekamen, die gegen ihre Daten geht. Ein Befund je Person („Jan Horák: die von
  Hand gesetzte Reihenfolge der Ehen passt nicht zu den Daten“). Darunter steht das erste Paar außer der Reihe
  („3. Marie Vlková (⚭ 1885) erst nach 2. Anna Horáková (Kinder ab 1888)“, bei weiteren „… und 1 weitere“; statt
  des Heiratsjahrs das Jahr des ersten Kindes oder „Ende 1870“). Die Schaltfläche **Beziehungen…** in der Zeile öffnet
  die Beziehungen der Person, wo die Reihenfolge verschoben oder nach den Daten zurückgesetzt wird; zu beheben gibt es
  hier nichts. **Kein Fehler** gilt für diese Reihenfolge ([A5.7](#A5.7)).
  Von Hand gesetzte Reihenfolge der Ehen: [A6.1.7](A6-views.md#A6.1.7).

<!-- zdroj: app:35ac39dd, 1590aa10 src/validation.ts checkMarriageOrders (marriageOrderManual, marriageOrderClash, warning, jeden na osobu, marriageOrder jako předmět) · src/marriage-order-text.ts marriageClashText (marriageClashDetail, první dvojice, more) · strings.ts marriageOrder.clashDetail, endFrom, personPage.tree.kidsFrom · src/ui/tree-health-errors-ui.ts marriageOrderRowExtra (openRelationships), qualityMarkWhat (marriageOrderClash) · strings.ts validation.marriageOrderClash, treeManager.openRelationships · ověřeno na app:c10e7295 -->
<!-- zdroj: app:src/validation.ts:142 checkCycles, :200, :223, :255, :293, :346-464 orphaned*, :471 tooManyParents, :554 generationConflict, :621 · strings.ts treeManager.val* -->

<a id="A5.3"></a>
## A5.3 Daten und Alter

Die Prüfung meldet nur, was sicher nicht gilt. Ein unvollständiges oder ungefähres Datum rechnet sie im ganzen
möglichen Bereich: ohne Monat Januar bis Dezember, „um“ ± 2 Jahre, „vor“ bis 20 Jahre früher, „nach“ bis 20 Jahre
später, ein Zeitraum bis zu seinem Ende. Erst wenn der Verstoß im ganzen Bereich gilt, ist es ein Befund. Eine
Ausnahme sind die milderen Grenzen zu prüfen ab App 3.27.0 (unten): dort genügt es, wenn ein Ende des möglichen Alters
die Grenze überschreitet.

| Befund in der App | Schweregrad | Wann |
|---|---|---|
| **Sterbedatum liegt vor dem Geburtsdatum** | Fehler | |
| **Unplausibel lange Lebensdauer** | zu prüfen | mehr als 115 Jahre |
| **Elternteil jünger als Kind** | Fehler | nach dem Geburtsdatum |
| **Elternteil bei Geburt sehr jung / sehr alt** | zu prüfen | unter 12 / über 80 Jahre; nur Geburtsdaten |
| **Mutter bei der Geburt unter 16** / **… über 45** | zu prüfen | ab App 3.27.0, siehe unten |
| **Vater bei der Geburt unter 18** / **… über 60** | zu prüfen | ab App 3.27.0, siehe unten |
| **Ereignis vor der Geburt datiert** | zu prüfen | |
| **Ereignis nach dem Tod datiert** | zu prüfen | außer: Beerdigung, Einäscherung, Exhumierung (ab App 3.40.0), Testament, Nachlassverfahren |
| **Kind nach dem Tod der Mutter geboren** | Fehler | mehr als 1 Monat nach dem Tod; nur leibliche Eltern |
| **Kind lange nach dem Tod des Vaters geboren** (… **eines Elternteils**, Geschlecht unbekannt) | zu prüfen | mehr als 10 Monate |
| **Hochzeit vor der Geburt eines Partners datiert** | Fehler | |
| **Hochzeit nach dem Tod eines Partners datiert** | zu prüfen | |
| **Als Kind verheiratet** | zu prüfen | unter 14 Jahren |
| **Heirat unter 16 Jahren** | zu prüfen | ab App 3.27.0, siehe unten |
| **Eingetragenes Alter weicht um mehr als 2 Jahre ab** | zu prüfen | ab App 3.27.0, siehe unten |
| **Extremer Altersunterschied zwischen Partnern** | Info (**Hinweise**) | 40 Jahre und mehr |
| **Geburt/Tod als Lebensereignis erfasst** | Fehler | Geburt oder Tod in der Liste der Ereignisse |
| **Eigenes Ereignis hat keine Bezeichnung** / **Ereignis hat ein ungültiges Datum** | zu prüfen | |

- **Grenzen:** dieselben Ausnahmen nach dem Tod hat `strom check` der Forschung. Ein Elternteil ohne Art der
  Beziehung zählt als leiblich.
- **Ab App 3.27.0:** mildere Grenzen zu prüfen:
  - **Mutter** jünger als 16 oder älter als 45 und **Vater** jünger als 18 oder älter als 60 Jahre bei der Geburt
    des Kindes. Nur ein leiblicher Elternteil mit bekanntem Geschlecht, das Alter aus beiden Geburtsdaten;
  - **Heirat** im Alter unter 16 Jahren;
  - es genügt, wenn ein Ende des möglichen Alters die Grenze überschreitet (ein Alter „15–16“ liegt unter 16). Ein
    Datum mit **um** zählt als Schätzung des Alters; ein Datum mit **vor** oder **nach** wird nicht verglichen;
  - gemeldet wird nur der strengere Befund: wo schon **Elternteil jünger als Kind**, **Elternteil bei Geburt sehr
    jung / sehr alt** oder **Als Kind verheiratet** gilt, gibt es den milderen Befund nicht;
  - das **eingetragene Alter** (bei der Heirat das Alter jedes der beiden, beim Tod, bei der Geburt) wird mit dem Alter
    aus dem Geburtsdatum und dem Datum des Ereignisses verglichen. Ein Befund ist es, wenn es um mehr als 2 Jahre
    außerhalb des möglichen Bereichs liegt. Ein in Worten oder mit um, vor, nach eingetragenes Alter wird nicht
    verglichen, auch nicht, wenn eines der Daten nur eine Schätzung ist;
  - die Zeile des Befunds zeigt Daten und Alter („* 1850 → * 1866: 15–16“, „⚭ 1872: 30 ≠ 26–27“).
- **Gilt seit:** App 1.0.0 (Alter der Eltern); 1.4.0 (Ereignisse); 1.7.0 (Daten und Tod); Kind nach dem Tod eines
  Elternteils unbekannten Geschlechts 3.10.0; vier Ausnahmen nach dem Tod 3.17.0 (vorher nur Beerdigung); mildere
  Grenzen für das Alter der Eltern und bei der Heirat und das eingetragene Alter 3.27.0
- **Ab App 3.40.0 (Forschung 1.45.0):**
  - **Exhumierung** ist eine Art von Ereignis ([A2.7](A2-loading-a-family-tree.md#A2.7)). Nach dem Tod ist sie kein
    Befund, auch nicht, wenn sie ohne Art aus der Datei eines anderen Programms kam. `strom check` der Forschung meldet
    sie nach dem Tod ebenfalls nicht;
  - ein alternativer Eintrag von Geburt und Tod ([A5.3.1](#A5.3.1)) und Geschwister ([A5.3.2](#A5.3.2)) haben eigene
    Befunde.

<!-- zdroj 3.40.0: app:ed9c045b src/types.ts LifeEventType exhumation, src/validation.ts AFTER_DEATH_EVENT_TYPES (+exhumation), app:7fa27502 src/ged-parser.ts bareExhumation (1 EVEN Exhumace bez TYPE), strings.ts events.types.exhumation · research:dd13c277, cf04a686 src/core/labelkind.ts isExhumation, src/core/afterdeath.ts · CHANGELOG.cs.md 3.40.0 „Exhumace“, výzkum 1.45.0 „Exhumace“ · dirigent:spec/196 K5.1 -->
<!-- zdroj: app:src/validation.ts:493 checkAgePlausibility MIN_PARENT_AGE MAX_PARENT_AGE, :863 checkDateConsistency MAX_LIFESPAN_YEARS CHILD_MARRIAGE_YEARS PARTNER_AGE_GAP_YEARS POSTHUMOUS_FATHER_MONTHS AFTER_DEATH_EVENT_TYPES, :120 checkLifeEvents · monthRange, certainlyBefore · research:src/core/afterdeath.ts AFTER_BY_NATURE · strings.ts treeManager.val* · 3.27.0: app:59a8eed0 src/validation.ts MOTHER_MIN_AGE 16, MOTHER_MAX_AGE 45, FATHER_MIN_AGE 18, FATHER_MAX_AGE 60, checkParentAgeLimits (gender female/male, parentRelTypes biological, jen když není parentYoungerThanChild/parentTooYoung/parentTooOld), ageSpan (< > → null; ~ approxAgeBetween), spanText, MARRIAGE_MIN_YEARS 16 (else za childMarriage), checkRecordedAges SLACK_YEARS 2 (Partnership.ages, deathAge, birthAge), src/dates.ts recordedAgeGap, ageRangeBetween · strings.ts treeManager.valMotherTooYoung16, valMotherTooOld45, valFatherTooYoung18, valFatherTooOld60, valMarriageUnder16, valRecordedAgeMismatch, validationWarnings, countWarnings, summaryErrors · spec 073 §7.6 · CHANGELOG.cs.md 3.27.0 -->

<a id="A5.3.1"></a>
### A5.3.1 Alternativer Eintrag der Geburt oder des Todes

Eine Person kann neben der Geburt oder dem Tod noch das Ereignis **Geburt (alternativer Eintrag)** oder **Tod
(alternativer Eintrag)** haben: eine zweite Geburt oder einen zweiten Tod aus einer GEDCOM-Datei oder beide Werte aus
einer Zusammenführung. Kann das Datum des alternativen Eintrags nicht das Datum der Hauptangabe sein, ist es der Befund
**Alternativer Geburtseintrag mit anderem Datum** (**Alternativer Sterbeeintrag mit anderem Datum**), zu prüfen.

- **Grenzen:**
  - die Daten werden als die Tage verglichen, die sie bedeuten können, ebenso großzügig wie in [A5.3](#A5.3) („um“
    ± 2 Jahre, „vor“ und „nach“ 20 Jahre, ein Zeitraum bis zu seinem Ende). Ein Befund ist es nur, wo sie sich nicht
    überschneiden: „1850“ und „12.3.1850“ ergeben keinen Befund, „12.3.1850“ und „14.3.1850“ schon;
  - ohne Datum der Hauptangabe oder des alternativen Eintrags gibt es keinen Befund. Auch nicht dort, wo die Forschung
    zu dieser Angabe der Person einen offenen Widerspruch hat: der zeigt den Unterschied schon
    ([R5.6](R5-conflicts.md#R5.6));
  - ein Befund für jedes früheste Jahr der alternativen Daten; die Zeile zeigt beide Daten („* 1850 / 1852“);
  - ein alternativer Eintrag wird nicht als **Ereignis vor der Geburt datiert** oder **Ereignis nach dem Tod datiert**
    gemeldet;
  - die Bezeichnung eines alternativen Eintrags wird in jeder Sprache der App erkannt.
- **In der Forschung:** `strom check` gibt dieselbe Warnung; als alternativen Eintrag nimmt sie auch eine zweite
  Geburt oder einen zweiten Tod in der Forschung.
- **Was mit dem Befund geht:** die Angabe korrigieren oder **Kein Fehler** ([A5.7](#A5.7)). Die Ansicht **Tabelle**
  markiert das Geburts- oder Sterbedatum.
- **Bedienung:** **Stammbaum-Prüfung** › **Fehler in den Daten** ([A5.11.1](#A5.11.1)).
- **Gilt seit:** App 3.40.0 mit Forschung 1.45.0

<!-- zdroj: app:5a9d8a1e src/validation.ts checkAltRecords, altRecordOf, altRecordLabels (gedcomNotes.altBirth/altDeath en/cs/de/pl), dayRange, checkDateConsistency (alt !== 'birth' / 'death'), qualityFinding (rok), src/ui/table-view/table-checks.ts issueTargets (bDate, dDate) · strings.ts treeManager.valAltBirthDiffers, valAltDeathDiffers, gedcomNotes.altBirth, altDeath · research:7d220c3e, 8fa29bc0 src/core/treechecks.ts altRecords (e.kind === kind i altRecordOf), src/core/quality.ts ALT_BIRTH_DIFFERS · test/fixtures/quality/cases.json · dirigent:spec/196 K1.1, K1.3 -->

<a id="A5.3.2"></a>
### A5.3.2 Geschwister mit gleichem Vornamen und kurz nacheinander geborene Geschwister

Zwei Befunde zu prüfen suchen unter leiblichen Geschwistern, was oft ein Fehler beim Erfassen oder zwei Einträge eines
Kindes ist.

- **Geschwister mit gleichem Vornamen (kein Tod des Älteren vor der Geburt des Jüngeren):** Geschwister mit demselben
  ganzen Vornamen, von denen das ältere keinen Tod hat oder sicher erst nach der Geburt des jüngeren gestorben ist.
  Beispiel: Josef Horák *1801 ohne Tod und Josef Horák *1809 ist ein Befund; Josef *1801 †1802 und Josef *1803 nicht.
- **Geschwister weniger als 9 Monate nacheinander geboren (gleiche Mutter):** zwei Kinder derselben Mutter, deren
  Geburtsdaten sicher weniger als 9 Kalendermonate auseinanderliegen. Ein Unterschied von höchstens 2 Tagen sind
  Zwillinge, kein Befund.
- **Grenzen:**
  - Geschwister sind Kinder mindestens eines gemeinsamen leiblichen Elternteils (ohne Art der Beziehung oder
    leiblich). Eine Adoptiv-, Stief- oder Pflegebeziehung macht keine Geschwister; eine Platzhalterperson ist weder
    Elternteil noch Geschwister;
  - der Name wird ohne Groß- und Kleinschreibung und ohne Diakritik verglichen. Das Geburtsjahr wird wie bei einer
    möglichen doppelten Person genommen ([A5.6](#A5.6)): Geburt, ohne sie Taufe, ohne sie Tod mit dem Alter. Das
    ältere muss sicher älter sein; ein Paar, das eine mögliche doppelte Person sein kann, ergibt diesen Befund nicht.
    Unvereinbares Geschlecht ergibt keinen Befund. Der Tod ist das Sterbedatum, ohne es eine Beerdigung oder
    Einäscherung mit Datum;
  - bei der Mutter zählt nur ein Geburtsdatum mit Monat, ohne „um“, „vor“, „nach“ und ohne Zeitraum. Ein Jahr allein
    oder eine Taufe ergeben keinen Befund. Beurteilt wird jedes Paar von Kindern, nicht nur benachbarte;
  - die Zeile des Befunds zeigt die Geburtsjahre („* 1801 / * 1809“; aus der Taufe „~“, aus dem Tod „†“ mit dem
    Alter) oder die Geburtsdaten beider.
- **In der Forschung:** `strom check` gibt beide Warnungen; als leibliches Kind nimmt sie auch ein Kind mit
  unbestimmter Beziehung zum Elternteil.
- **Was mit dem Befund geht:** die Angabe korrigieren, die Personen zusammenführen ([A5.6.3](#A5.6.3)) oder **Kein
  Fehler** ([A5.7](#A5.7)). Die Ansicht **Tabelle** markiert die Namen oder die Geburtsdaten beider.
- **Bedienung:** **Stammbaum-Prüfung** › **Fehler in den Daten** ([A5.11.1](#A5.11.1)).
- **Gilt seit:** App 3.40.0 mit Forschung 1.45.0

<!-- zdroj: app:5a9d8a1e src/validation.ts ownChildrenByParent (rel bez typu nebo biological, bez zástupných), checkSameNameSiblings, sameNameSiblingPair (givenNameKey, gendersCompatible, birthYears, STAND_IN_YEARS_SLACK, deathRecord, bornDate, certainlyBefore), checkSiblingsTooClose (gender female, month, bez qualifier/end/period, SIBLING_MIN_MONTHS 9, TWIN_DAYS 2, addMonths, každá dvojice), src/ui/table-view/table-checks.ts issueTargets (name, bDate) · strings.ts treeManager.valSameNameSibling, valSiblingsTooClose · research:8fa29bc0 src/core/treechecks.ts sameNameSiblings, siblingsTooClose (relationTo birth|unknown) · dirigent:spec/196 K2.1, K2.2, K3.1; prace/1219-vyzkum-196-u3 Výsledek „Rozdíly proti aplikaci“ -->

<a id="A5.4"></a>
## A5.4 Quellen, Anhänge und Verschmelzung beim Import

| Befund in der App | Schweregrad | Wann |
|---|---|---|
| **Zitat verweist auf eine fehlende Quelle** | zu prüfen | Zitation bei einer Person, einem Ereignis, einer Partnerschaft oder einem Anhang |
| **Anhang hat keine verwendbaren Daten** | zu prüfen | die Daten sind weder Bild noch PDF (ein Anhang nur mit Original wird nicht gemeldet) |
| **Foto ist kein unterstütztes Bild** | zu prüfen | ein anderes Format als JPEG, PNG, WebP, GIF |
| Wahrscheinlich zwei Personen, die beim Import einer GEDCOM-Datei zu einer verschmolzen sind (Strom 3.8.1 und älter) … | Fehler | siehe unten |

Ältere Versionen konnten beim Import zwei Personen dieselbe ID geben. Die Prüfung meldet das bei einem klaren
Zeichen (mehr als 2 Eltern, eine Person ist selbst ihr Elternteil, Kind oder Partner) oder wenn ein Kind früher als
12 Jahre nach dem Elternteil geboren ist und dazu Eltern oder Partner desselben Geschlechts vorliegen. Eltern
desselben Geschlechts allein ergeben keinen Befund. Die Lösung steht im Text des Befunds: die ursprüngliche Datei
erneut als neuen Stammbaum importieren.

- **Gilt seit:** App 1.7.0 (Quellen und Anhänge); 3.0.0 (Fotos); 3.9.0 (Verschmelzung beim Import)
- **Ab App 3.33.0:** die Prüfung nach einem Import und nach dem Zusammenführen ist der Bericht
  **Stammbaum-Prüfung** (früher die Frage „Datenprüfung“):
  - eine Datei aus einem anderen Programm mit der Karte **Wie weiter**: Die Karte hat die Zeile **Stammbaum-Prüfung**
    („3 Dinge zum Ansehen gefunden. Nichts wird von selbst korrigiert.“ oder „Die Stammbaum-Prüfung fand im Import
    nichts zu prüfen.“) mit **Bericht öffnen** ([S6.4](S6-tree-from-another-program.md#S6.4));
  - ein anderer Import: Der Bericht **Was der Import hinzufügte** öffnet sich direkt bei **Fehler in den Daten**.
    Findet die Prüfung nichts, erscheint nur die Meldung „Die Stammbaum-Prüfung fand im Import nichts zu prüfen.“ mit
    **Bericht ›** (8 s). Nach dem Schließen des Berichts fragt die App gegebenenfalls nach dem Aufteilen in Familien;
  - der Bericht nach einem Import geht die Personen durch, die die Datei brachte (nach dem Importeintrag). Eine Datei
    ohne Importeintrag (etwa JSON) oder ein Import, dessen Personen nicht mehr im Stammbaum sind, geht den ganzen
    Stammbaum durch. An die Forschung geht er nicht;
  - Zusammenführen: **Stammbaum prüfen** im letzten Schritt des Assistenten und im Verlauf der Zusammenführungen
    öffnet den Bericht **Was die Zusammenführung hinzufügte** mit den hinzugefügten und verbundenen Personen und
    **‹ Zurück zur Zusammenführung** ([A8.11](A8-merging-trees.md#A8.11)).

<!-- zdroj: app:src/validation.ts:982 checkSourceIntegrity, checkPhotoData, :1199 checkImportMerges · strings.ts treeManager.valCitationMissingSource, valAttachmentNoData, valPhotoUnsafeData, valImportMerge · 3.33.0: app:988b0f86 src/ui/import-export.ts afterImport (offerImportNextCard, path merge, openTreeHealthReport section errors, quietWhenClean, scope import bez personIds, offerPostImportSplit) · src/ui/tree-health-ui.ts quietWhenClean → importClean 8000 ms, action report · src/ui/import-next-ui.ts řádek check (checkFound, checkClean, openReport) · src/research-health.ts healthBuiltinScopeParam (import → null) · app:44031fb6 src/tree-health.ts healthScopePeople (scope.importId → Person.importId bez zástupných, bez osob null = celý strom; personIds sloučení), src/ui/tree-health-ui.ts · src/merge/ui.ts:1786, src/ui/merge-history-ui.ts:173 scope import merge personIds added + joined, backToMerge · strings.ts health.scopeImport, scopeMerge, importClean, openReport, treeManager.postImportCheckTitle, importNext.checkFound, checkClean · commit ea094193 -->

<a id="A5.5"></a>
## A5.5 Hinweise: Paten und Schreibungen von Orten

**Hinweise** sind keine Fehler. Sie zeigen, wo eine Verwandtschaft oder eine uneinheitliche Schreibung liegen kann.

- **Ein Pate, der immer wieder auftaucht — oft ein Verwandter:** derselbe Pate oder Zeuge ist bei Ereignissen von
  mindestens 2 Personen, die miteinander nicht verwandt sind, und diese Personen gehören zu mindestens 2
  Geschwistergruppen. Die Zeile zeigt, bei wie vielen Ereignissen und Personen.
  Beispiel: Marie Vlková ist Patin der Kinder der Horáks und der Kinder ihrer Nachbarn.
- **Ein Ort auf mehrere Arten geschrieben:** Schreibungen, die sich nur in Groß- und Kleinschreibung, Diakritik oder
  einem Punkt oder Komma unterscheiden, z. B. „Brno“ und „brno.“. Die Zeile zeigt jede Schreibung mit ihrer Anzahl;
  die Behebung steht in [A5.1.1](#A5.1.1).
- **Grenzen:** Verwandte sind Personen höchstens 3 Schritte über Eltern, Kinder und Partner entfernt. Gezählt werden
  Beteiligte an Ereignissen der Person, Trauzeugen und Beteiligte an gemeinsamen Ereignissen des Paares. In den
  **Hinweisen** steht auch der Altersunterschied der Partner ([A5.3](#A5.3)).
- **Gilt seit:** App 1.10.0 (Orte); 1.16.0 (Paten); Geschwistergruppen und Amtspersonen 3.17.0
- **Ab App 3.28.0:** in den **Hinweisen** stehen noch:
  - dasselbe Ereignis, bei mehreren Personen getrennt eingetragen, mit **Zu einem Ereignis verbinden** oder
    **Einzeln durchgehen** ([A10.4](A10-shared-events.md#A10.4));
  - namentlich eingetragene Paten und Zeugen, denen eine Person im Stammbaum entspricht, mit **Einzeln durchgehen**
    ([A10.5.2](A10-shared-events.md#A10.5.2)).

<!-- zdroj: app:src/godparents.ts:42 RECURRING_THRESHOLD, :188 recurringParticipants, :270 siblingGroupCount, :300 godparentLeads · src/validation.ts:1034 checkPlaceSpellings, checkRecurringGodparents · strings.ts treeManager.valRecurringGodparent, valRecurringGodparentDetail, valPlaceSpelling, leadsSkipped -->

<a id="A5.5.1"></a>
### A5.5.1 Wie derselbe Pate erkannt wird

- Eine mit dem Stammbaum verbundene Person wird am Datensatz erkannt. Ein nur erfasster Name wird als Text verglichen,
  die Zeile hat dann „nach Namen abgeglichen“.
- Aus der Schreibung wird der Name bis zum ersten Komma, Kleinbuchstaben oder zur ersten Ziffer genommen. Titel und
  Anreden (kmotr, pan, Mgr. …) werden ausgelassen, Partikeln (von, de …) bleiben, Text in Klammern ist eine Notiz.
  Verglichen wird ohne Diakritik und ohne Groß- und Kleinschreibung.
- Der Name muss mindestens 2 Wörter haben. Ein Vorname allein stimmt nie überein.
- Nicht gemeldet wird, wer von Amts wegen beim Ereignis ist: der Trauende, die Hebamme und Geistliche (farář,
  kaplan, Pfarrer, parochus …). Ein als Pate erfasster Geistlicher wird gemeldet.

<!-- zdroj: app:src/godparents.ts:48 NAME_PARTICLES, :54 NAME_PREFIXES, :80 participantName, :117 CLERGY_WORDS, :121 MIDWIFE_WORDS, :134 attendsByOffice · strings.ts treeManager.valRecurringGodparentByName -->

<a id="A5.5.2"></a>
### A5.5.2 Geburtsname nach dem Ehemann

Eine Frau, deren Geburtsname gleich dem Nachnamen des Ehemanns ist und die im Stammbaum keinen Vater hat, bekommt den
Hinweis **Geburtsname ist vielleicht der Name des Ehemanns (kein Vater im Stammbaum)**. Das ist ein Anhaltspunkt, kein
Fehler: der Name nach der Heirat kann als Geburtsname erfasst sein, und der Vater, an dem es sich prüfen ließe, fehlt.

- **Grenzen:**
  - der Nachname ist gleich oder ist die weibliche Form dessen des Ehemanns nach den Regeln der Formen des Stammbaums
    (Horák → Horáková) ([A4.5](A4-surnames-and-families.md#A4.5)). Verglichen wird ohne Groß- und Kleinschreibung und
    ohne Diakritik;
  - die Verbindung ist oder war eine Ehe (auch eine geschiedene); Partner ohne Heirat ergeben keinen Hinweis;
  - der Vater ist ein leiblicher Elternteil, der ein Mann ist; eine Platzhalterperson ist kein Vater;
  - ein Hinweis für jeden solchen Ehemann; die Zeile zeigt beide Nachnamen („Horáková ~ Horák“);
  - der Hinweis steht in den **Hinweisen** (Stufe Info): er zählt weder zu den Fehlern noch zu den Befunden zu prüfen
    und ergibt keinen empfohlenen Schritt.
- **In der Forschung:** `strom check` zeigt ihn gesondert als Tipp, nie als Warnung. Weibliche Formen nimmt die
  Forschung nach ihren eigenen Regeln der Namensformen, nicht nach den Regeln des Stammbaums.
- **Was mit dem Befund geht:** den Geburtsnamen ([A4.6](A4-surnames-and-families.md#A4.6)) oder den Vater ergänzen
  oder **Kein Fehler** ([A5.7](#A5.7)). Die Ansicht **Tabelle** markiert den Namen und den Geburtsnamen.
- **Bedienung:** **Stammbaum-Prüfung** › **Fehler in den Daten** › **Hinweise**.
- **Gilt seit:** App 3.40.0 mit Forschung 1.45.0

<!-- zdroj: app:5a9d8a1e src/validation.ts checkSurnameAsHusband (married|divorced, female + male, surnameKey NFC, feminineFormIn, hasFather: rel bez typu nebo biological, male, ne isPlaceholder; 'info'; jen bez opts.summary), src/surnames.ts surnameKey, src/ui/table-view/table-checks.ts issueTargets (name, birthSurname) · strings.ts treeManager.valSurnameAsHusband · research:8fa29bc0 src/core/treechecks.ts surnameAsHusband (surnameForms, foldText; partners/separated ne), src/core/check.ts (info, tip zvlášť) · CHANGELOG výzkum 1.45.0 „Kontroly jako v aplikaci Strom“ · dirigent:spec/196 K4.1, rozhodnutí 19. 12.; prace/1219-vyzkum-196-u3 „Rozdíly proti aplikaci“ -->

<a id="A5.6"></a>
## A5.6 Mögliche doppelte Person

Zwei Personen sind möglicherweise dieselbe, wenn sie denselben Nachnamen und denselben Vornamen haben und in denselben
Jahren geboren sind. Verglichen wird ohne Groß- und Kleinschreibung und ohne Diakritik. Der Befund steht in den
**Hinweisen** in der Gruppe **Mögliche doppelte Person**.

- **Grenzen:**
  - Geburtsjahr: das Geburtsdatum; ohne es die Taufe (Jahr der Taufe oder das Jahr davor); ohne sie Tod oder
    Beerdigung mit dem Alter beim Tod. Stammen beide Jahre aus der Geburt, müssen sie sich überschneiden. Sonst
    dürfen sie 2 Jahre auseinanderliegen.
  - Fehlt der Vorname bei einer Person, genügen Nachname und Jahre.
  - Personen ohne Datum werden nur bei völlig gleichem Namen gepaart. Eine Person mit Datum wird nicht mit einer
    Person ohne Datum gepaart.
  - Nicht gemeldet werden: Platzhalter- und namenlose Personen, unvereinbares Geschlecht, Elternteil und Kind sowie
    Paare, bei denen eine Person sicher vor der Geburt (oder Taufe) der anderen gestorben ist.
- **Bedienung:** **Zwei verschiedene Personen** ([A5.7](#A5.7)); beim Urteil der Forschung **Zusammenführen…**
  ([A5.6.1](#A5.6.1)).
- **Gilt seit:** App 1.9.9; Jahre aus Taufe und Tod 3.17.0
- Das Zusammenführen zweier Personen eines Stammbaums ist etwas anderes als das Zusammenführen zweier Stammbäume
  oder der Import eines Stammbaums in einen Stammbaum ([A8](A8-merging-trees.md)): das führt ein Assistent, und es
  lässt sich zurücknehmen ([A8.12](A8-merging-trees.md#A8.12)).
- **Ab App 3.38.0:** im Fenster **Personen zusammenführen** heißt die frühere Schaltfläche **Vorschau** jetzt
  **Verwandte vergleichen**: sie zeigt die Verwandten beider Personen im Stammbaum nebeneinander. Abweichende Daten
  stehen im Fenster als Datum („10.8.1851“, „um 1850“), nicht in der gespeicherten Form. Was das Fenster vorwählt
  und was das Zusammenführen überträgt: [A5.6.3](#A5.6.3).

<!-- zdroj 3.38.0: app:f012451c index.html person-merge-compare-btn, src/ui/merge-ui.ts previewPersonMerge (TreeCompare.showComparison), shownConflictValue (formatFlexDate) · strings.ts personMerge.compareSurroundings · dirigent:prace/1210-app-ux-opravy O5 -->
<!-- zdroj: app:src/validation.ts:1084 birthYears, :1127 checkPossibleDuplicates STAND_IN_YEARS_SLACK · strings.ts treeManager.valGroupPossibleDuplicate, twoPeople · odkaz na A8: spec 134 (dokumentace „A5.6 odkaz“) -->

<a id="A5.6.1"></a>
### A5.6.1 Urteil der Forschung

Bei einem Stammbaum aus der Forschung fragt die App beim Öffnen der Prüfung die Forschung nach allen Paaren. Die
Prüfung wartet nicht auf die Antwort. Die Forschung bewertet nur Personen, die ihre Nummer haben (P…). Es entscheidet
die erste Regel, die gilt:

| Reihenfolge | Die Forschung hat festgestellt | Urteil in der App |
|---|---|---|
| 1 | sie kennt die Person nicht | keines |
| 2 | sie hat die Personen schon zusammengeführt | **In der Forschung zusammengeführt** |
| 3–9 | vom Menschen markierte zwei Personen; anderes Geschlecht; Elternteil und Kind; Geburt oder Taufe mehr als 3 Jahre auseinander; einer starb, bevor der andere geboren wurde; Geschwister (das zweite Kind erhielt den Namen des verstorbenen); andere Eltern | **Zwei Personen** |
| 10 | die Namen unterscheiden sich in der Forschung | **Unsicher** |
| 11–12 | dieselben Eltern und bekannte Jahre; derselbe Eintrag in einer Quelle bei beiden | **Wahrscheinlich dieselbe Person** |
| 13–14 | nahe Jahre und nichts weiter; bei einer Person kein Datum | **Unsicher** |

- **Grenzen:**
  - Paare mit dem Urteil **Wahrscheinlich dieselbe Person** und **In der Forschung zusammengeführt** rücken nach
    oben, dann **Unsicher**, dann ohne Urteil.
  - Paare **Zwei Personen** kommen beiseite in die Zeile **Von der Forschung unterschieden: n** und werden nicht
    gezählt.
  - Ein Urteil, das in eine offene Gruppe kommt, fügt nur ein Etikett hinzu. Neu eingeordnet wird erst beim nächsten
    Öffnen.
  - Unter der Gruppe steht **Die Forschung bewertet…** oder **Von der Forschung bewertet**. Läuft eine Forschung
    nicht, die bei der letzten Verbindung bewertet hat: die Markierung **Forschung aus · Einschalten** mit „Die
    Bewertung der Paare ergänzt die Forschung, sobald sie läuft.“ (ab App 3.37.0,
    [S1.11](S1-connecting-app-and-research.md#S1.11)). Eine Forschung, die nicht bewerten kann, wird nicht erwähnt.
- **Bedienung:** beim Urteil **Zusammenführen…** (Zusammenführen von Personen) oder **Neue Version laden** ·
  Terminal: `strom person compare P… P…`, für viele Paare `--pairs-from`. Verbindung mit der Forschung:
  [S1](S1-connecting-app-and-research.md).
- **Gilt seit:** App 3.17.0 (Forschung 1.22.0)

<!-- zdroj: app:src/duplicate-verdicts.ts:18 MAX_JUDGE_PAIRS, :54 issueResearchPair, :142 verdictRank, :154 verdictsMode, :192 verdictReasonText · src/quality-bridge.ts:172 postDuplicates · strings.ts treeManager.verdict*, reason* · research:src/core/duplicates.ts judge YEARS_CLOSE · src/core/live.ts:168-192 · src/commands/quality.ts person compare -->

<a id="A5.6.2"></a>
### A5.6.2 Hinweis beim Erfassen einer Person

Beim Erfassen einer neuen Person zeigt die App höchstens 3 ähnliche Personen („Ähnliche Personen existieren
bereits:“). Sie vergleicht anders als [A5.6](#A5.6): mit einem Ähnlichkeitswert wie beim Zusammenführen, nie mit
unvereinbarem Geschlecht.
- **Bedienung:** **Zur Person**, **Vorhandene verwenden** · ausschalten mit **Einstellungen → Hinweise →
  Duplikat-Vorschläge**.
- **Gilt seit:** App 1.4.0
- **Ab App 3.38.0:** bei **Kind hinzufügen** sagt der Hinweis auch, dass eine ähnliche Person schon ein Kind der
  Person ist: „{Name (*Jahr)} ist bereits ein Kind dieses Paares.“ oder „… ist bereits ein Kind von {Elternteil}.“
  ([A9.11](A9-using-the-app.md#A9.11)).
- **Ab App 3.38.0:**
  - jede ähnliche Person hat auch **Dieselbe Person – nicht hinzufügen**: im Dialog **… hinzufügen** nach **Vorhandene
    verwenden**, beim Bearbeiten einer neuen Person vor **Zur Person**. Es schließt das Formular ohne Speichern und
    ohne Frage nach ungespeicherten Änderungen; der Stammbaum zeigt die vorhandene Person in der Mitte und hebt sie
    hervor;
  - eine neue Person, die gespeichert wird, obwohl der Hinweis eine ähnliche Person zeigte, bekommt in der Meldung
    mit **Rückgängig** auch **Mit Jan Horák zusammenführen…** (die erste Person des Hinweises). Es öffnet **Personen
    zusammenführen** mit beiden Personen; welche behalten wird, wählt das Fenster vor ([A5.6.3](#A5.6.3)). Gilt für
    das Bearbeiten einer neuen Person und den Dialog **… hinzufügen**; nach **Hinzufügen und weiteres Kind** und
    **Hinzufügen und weiteres Geschwister** (der Dialog bleibt offen) wird es nicht angeboten.

<!-- zdroj 3.38.0: app:445ac752 src/ui/duplicate-suggest.ts renderDuplicateSuggest (buttons: person notAdd + main, relation main + notAdd; shownCandidate = results[0]), notAddSuggestedPerson (forceCloseModal / closeRelationModal, setFocus, centerOnPerson, highlightPerson), offerDuplicateMerge (addUndoToastAction), src/ui/misc.ts addUndoToastAction, src/ui/person-modal.ts (createdFirstId), src/ui/relation-modal.ts (keepOpen return před offerDuplicateMerge; jen batchOpen = nová osoba) · strings.ts duplicates.notAdd, duplicates.mergeWith · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p1 -->
<!-- zdroj 3.38.0: app:471774be src/ui/duplicate-suggest.ts alreadyChildNotes (druhý rodič z rel-other-parent-select) · strings.ts duplicates.alreadyChildOfCouple, alreadyChildOf · dirigent:prace/1210-app-ux-opravy Z12 -->
<!-- zdroj: app:src/ui/duplicate-suggest.ts:22 MAX_SUGGESTIONS, :75 runDuplicateCheck · findSimilarPersons SIMILAR_PERSON_THRESHOLD · strings.ts duplicateSuggest.settingLabel, useExisting -->

<a id="A5.6.3"></a>
### A5.6.3 Personen zusammenführen

Das Fenster **Personen zusammenführen** verbindet zwei Personen eines Stammbaums zu einer. Es wählt vor, welche
Person behalten wird und welche Angabe im Konflikt gilt; der Mensch kann das ändern. Eine Angabe, die nur eine Person
hat, geht nicht verloren.

- **Welche behalten wird:** in **Behalten** steht die Person mit mehr Angaben und Verbindungen (ausgefüllte Angaben,
  Erzählung, Namensformen, E-Mails, Eltern, Partner, Kinder, Ereignisse, zitierte Quellen, Fotos und Dokumente); bei
  Gleichstand die Person, von der aus das Fenster geöffnet wurde. Behält das Fenster die andere, steht unter
  **Behalten** „mehr Angaben und Verbindungen · geöffnet von Jan Horak“. **Tauschen** (⇄) behält die andere Person
  und berechnet die Vorwahlen der Konflikte neu. Eine andere in **Zusammenführen mit** gewählte Person setzt die
  Vorwahlen neu: behalten wird die Person mit mehr Angaben, bei Gleichstand die in **Behalten**.
- **Ohne zweite Person:** ein nur für eine Person geöffnetes Fenster füllt in **Zusammenführen mit** die ähnlichste
  Person des Stammbaums vor, mit der Notiz „ähnlichste Person – eine andere kann gewählt werden“. Es bietet keine
  Platzhalterperson und weder Eltern noch Kinder der Person an; ohne ausreichend ähnliche Person bleibt das Feld leer.
- **Was geschieht:** der Satz des Fensters, z. B. „Jan Horak wird in Jan Horák übernommen. Verbindungen, Quellen und
  Fotos werden übertragen.“
- **Konflikte:** nur Vorname, Nachname, Datum und Ort der Geburt und Datum und Ort des Todes, wenn beide Personen sie
  haben und sie sich unterscheiden. Bei jedem **Behalten** oder **Vom anderen übernehmen**; die vorgewählte
  Möglichkeit trägt einen Grund. Es entscheidet das Erste, was zutrifft:
  1. Name, Angaben zu Geburt und Tod: die Angabe einer Person ist bestätigt (von Hand, durch die Forschung oder im
     Stand **Belegt** oder **Wahrscheinlich**) oder hat eine zitierte Quelle, und die Angabe der anderen nichts davon:
     diese Angabe, „bestätigt“ oder „hat eine Quelle“;
  2. Daten: das genauere Datum (Tag, dann Monat, dann Jahr, dann Schätzung oder Zeitspanne): „genauer“;
  3. Vorname und Nachname: die der Person mit mehr Angaben: „mehr Angaben“;
  4. sonst **Behalten** ohne Grund.
- **Eine Form, die nicht übernommen wird:** unter dem Konflikt um den Namen steht z. B. „Jan Horak wird als weitere
  Form des Namens gespeichert.“ Die Form kommt ganz zu den anderen Namensformen (der nicht übernommene Nachname mit
  dem resultierenden Vornamen und umgekehrt) als **Andere Schreibweise**
  ([A4.7.1](A4-surnames-and-families.md#A4.7.1)); sie wird nicht gespeichert, wenn die Person sie schon hat oder sie
  dem resultierenden Namen gleicht.
- **Lücken werden ergänzt:** eine leere Angabe der behaltenen Person übernimmt den Wert der anderen: Vorname (auch
  statt „?“), Nachname, Geschlecht statt unbekannt, Datum, Ort, Adresse und Alter bei Geburt und Tod, Todesursache,
  Titel, Frage, verstorben, Nummer der Forschung (REFN) mit Typ, Erzählung (wird nicht verbunden), Porträt mit
  Ausschnitt und Datum, Stand der Angabe mit dem übernommenen Wert und auch die Bestätigung von Hand einer solchen
  Angabe, die Form des Datums aus der GEDCOM-Datei. Verbunden werden E-Mails, andere Namensformen mit ihrer Art,
  weitere Eltern und Kennzeichen eines anderen Programms, jedes einmal. Welche Person das Fenster behält, spielt
  dabei keine Rolle.
- **Bedienung:** App: Menü der Person › **Mehr** › **Zusammenführen mit…**; Bearbeiten der Person **Zusammenführen
  mit…**; beim Urteil der Forschung **Zusammenführen…** ([A5.6.1](#A5.6.1)); nach dem Speichern einer neuen Person
  **Mit Jan Horák zusammenführen…** ([A5.6.2](#A5.6.2)). Im Fenster **Behalten**, **Zusammenführen mit**, ⇄
  **Tauschen**, **Verwandte vergleichen** ([A5.6](#A5.6)), **Personen zusammenführen**.
- **Gilt seit:** App 3.38.0

<!-- zdroj 3.38.0: app:445ac752 src/person-merge-defaults.ts personRichness, defaultKeep, backing (factConfirmation, researchConfirmation, STRONG_STATUS proven/probable → confirmed; factIsCited → source), datePrecision, defaultConflictChoice, namesNotTaken, src/ui/merge-ui.ts showPersonMergeDialog (bestDuplicateOf), setPersonMergePair, swapPersonMerge, updatePersonMergeHints, updatePersonMergeVariantNotes, updatePersonMergePreview (personMerge.into, why jen u předvybrané volby), detectFieldConflicts, src/merge/matching.ts bestDuplicateOf (SIMILAR_PERSON_THRESHOLD, bez zástupných, rodičů a dětí) · app:35b79ab8 src/person-merge-fill.ts fillMergeGaps (TEXT_GAPS, STATUS_OF, gedcomDates, isDeceased, refn, emails, addNameForms, story, photo, alsoChildOf, gedcomExtra, potvrzení) · src/ui/context-menu.ts, person-modal.ts btn-merge, duplicate-verdicts-ui.ts, duplicate-suggest.ts offerDuplicateMerge · strings.ts personMerge.* · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p1, 1210-app-178-p2, 1211-app-178-p3 -->

<a id="A5.7"></a>
## A5.7 Kein Fehler

Ein Befund, der kein Fehler ist, wird markiert. Danach wird er nicht mehr gemeldet, auch wenn der Stammbaum erneut
geprüft wird.
Die Markierung ist eine Änderung des Stammbaums: sie hat einen Schritt zurück und einen Eintrag im Änderungsverlauf.
Bei einer möglichen doppelten Person heißt die Schaltfläche **Zwei verschiedene Personen**.

- **Grenzen:**
  - Denselben Befund erkennt die App an Art, Personen und Gegenstand. Gegenstand ist das Jahr bei einem Ereignis oder
    einer Hochzeit nach dem Tod, der Name bei einem Paten und die häufigste Schreibung bei einem Ort. Ändert sich
    etwas davon, erscheint der Befund wieder.
  - Bei einem Stammbaum aus der Forschung wird die Markierung an die Forschung gesendet, wenn alle Personen des
    Befunds eine Nummer der Forschung haben (höchstens 20 Personen). Die GEDCOM-Datei aus der Forschung trägt keine
    Markierungen; beim Laden einer neuen Version werden sie aus der alten Version des Stammbaums übernommen.
  - Die Forschung respektiert Markierungen bei einem Ereignis und einer Hochzeit nach dem Tod: `strom check` meldet
    sie nicht, und der Agent untersucht sie nicht.
  - Stand der Markierung: **An die Forschung gesendet**, **Wartet auf die Forschung** (die Forschung läuft nicht,
    gesendet wird bei der nächsten Verbindung), **Nur in der App** (die Forschung hat sie nicht angenommen oder die
    Personen haben keine Nummer; sie wird nicht erneut gesendet), **In der Forschung markiert**.
  - Eine Markierung bei einem Ort hat keine Personen, darum wird sie nicht an die Forschung gesendet. Beim Abtrennen
    eines Teils des Stammbaums bleiben nur Markierungen, deren Personen alle bleiben.
  - Eine in der Forschung erfasste Markierung kennt die App nur beim geöffneten Stammbaum aus der Forschung, wenn die
    Forschung läuft.
  - **Ab App 3.27.0:** Gegenstand ist bei **Heirat unter 16 Jahren** das Jahr der Heirat, bei **Eingetragenes Alter
    weicht um mehr als 2 Jahre ab** die Angabe (Geburt, Heirat, Tod) und bei einer Heirat ihr Jahr. Einen markierten
    Befund zeigt die Ansicht Tabelle als **ungewöhnlich**, und von dort lässt er sich auch markieren und
    wiederherstellen ([A6.7.5](A6-views.md#A6.7.5)).
  - **Ab App 3.33.0:** eine Markierung an einem Haus (**Hausnummern überschneiden sich zeitlich**, **Haus mit
    Geschichte ohne Lage**, [A5.10](#A5.10)) behält die Kennung des Hauses, keine Personen, und die Liste zeigt das Haus
    so, wie es jetzt geschrieben ist. An die Forschung geht sie nicht. Eine Markierung an **Von Hand gesetzte
    Reihenfolge der Ehen passt nicht zu den Daten** gilt für diese Reihenfolge der Ehen; eine andere von Hand gesetzte
    Reihenfolge zeigt den Befund wieder.
  - **Ab App 3.37.0 (Forschung 1.42.0):** eine Markierung an einem Haus geht an die Forschung nach der Kennung des
    Hauses, ohne Personen. Markierungen an Häusern, die früher **Nur in der App** blieben, werden erneut gesendet. Ein
    Gerät, das den Stammbaum aus der Forschung öffnet, hat die Markierungen an Personen und Häusern wie der Computer
    ([S5.18](S5-phone.md#S5.18)). Der Export **Zum Teilen mit anderen** mit der Stufe **Alle Angaben** und dem ganzen
    Stammbaum trägt die Markierungen, und eine zurück in Strom geladene Datei bringt sie zurück
    ([S6.6](S6-tree-from-another-program.md#S6.6)); eine Datei aus der Forschung trägt sie weiterhin nicht.
  - **Ab App 3.40.0 (Forschung 1.45.0):** Gegenstand ist beim alternativen Eintrag der Geburt oder des Todes
    ([A5.3.1](#A5.3.1)) das früheste Jahr seines Datums; bei Geschwistern ([A5.3.2](#A5.3.2)) und beim Geburtsnamen
    nach dem Ehemann ([A5.5.2](#A5.5.2)) nur die Personen. Die Forschung respektiert diese Markierungen ebenso:
    `strom check` meldet sie nicht.
- **Bedienung:** in der Zeile des Befunds **Kein Fehler** / **Zwei verschiedene Personen**, 6 s lang das Angebot
  **Rückgängig**. Die Liste **Als kein Fehler markiert: n** unter den Befunden (ab App 3.33.0 am Ende von **Fehler in
  den Daten** im Bericht [A5.1](#A5.1)), bei jeder Markierung das Datum oder
  **In der Forschung markiert**, Schaltfläche **Wiederherstellen** · Terminal: `strom quality list`,
  `strom quality dismiss possibleDuplicate P… P…`, `strom quality dismiss eventAfterDeath P… --subject 1861`,
  `strom quality dismiss sameNameSibling P… P…` (ab Forschung 1.45.0), `strom quality undo …`. Die Markierung setzt
  nur der Mensch, nie der Agent.
- **Gilt seit:** App 3.17.0 (Forschung 1.22.0)

<!-- zdroj: app:c34a8e7a src/quality-dismiss.ts QUALITY_HOUSE_FEATURE quality.house (persons [], subject = id domu), qualityReleaseHouseMarks · src/ged-lists.ts _STROM_NOTERR (noErrMarks, jen soubor) · src/ui/import-export.ts wholeFile · research:9e415881, 1d553cdc src/core/live.ts quality.house, src/core/apprecords.ts (_STROM_NOTERR projde, značky jen /quality) · dirigent:prace/1207-app-168-u4 (e2e e4562735: značka domu houseNoLocation až do dat zařízení) · spec/168 O1 -->
<!-- zdroj: app:src/validation.ts:1415 qualityFinding (3.27.0: marriageUnder16 rok, recordedAgeMismatch field + rok) · src/ui/table-view/table-bubble.ts · src/quality-dismiss.ts:47 sanitizeQualityDismissed, :152 dismissalFor, :186 dismissBody, mergeResearchMarks, carryOverTreeDecisions, dismissalsWithin · src/quality-bridge.ts:74 dismissReply · src/ui/quality-ui.ts:155 flushQuality, :257 readQualityMarks · src/data.ts:1674 dismissQualityFinding · src/ui/tree-stats.ts:104 DISMISS_TOAST_MS (3.33.0: app:988b0f86 src/ui/tree-health-errors-ui.ts DISMISS_TOAST_MS, qualityDismissedHtml) · 3.33.0: app:63230199 src/ui/tree-health-errors-ui.ts qualityMarkWhat (houseNumbersOverlap, houseNoLocation: id domu · čísla, houseTitle), app:35ac39dd qualityMarkWhat (marriageOrderClash: pořadí jako klíč) · strings.ts treeManager.notAnError, twoPeople, dismissedRow, sentToResearch, waitingForResearch, appOnly, markedInResearch · research:src/commands/quality.ts PERSON · src/core/afterdeath.ts -->
<!-- zdroj 3.40.0: app:5a9d8a1e src/validation.ts qualityFinding (altBirthDiffers/altDeathDiffers: rok), src/ui/tree-health-errors-ui.ts qualityMarkWhat (dated) · research:8fa29bc0 src/commands/quality.ts (altBirthDiffers / altDeathDiffers --subject, sameNameSibling, siblingsTooClose, surnameAsHusband), src/core/quality.ts · dirigent:spec/196 „Všechny nové nálezy jde označit“ -->

<a id="A5.8"></a>
## A5.8 Stammbaum-Überblick → Datenqualität

Der Abschnitt fasst die Prüfung und die Vollständigkeit des Stammbaums zusammen. Er zählt wie **Fehler in den Daten**
([A5.1](#A5.1)), ohne markierte Befunde und ohne Paare, die die Forschung unterschieden hat.

| Block | Was er zeigt |
|---|---|
| **Stammbaum-Prüfung** | „Zuletzt am 12.3. · ganzer Stammbaum · 3 empfohlene Schritte“ (ab App 3.39.0 der Bericht, den **Aktionen › Stammbaum-Prüfung** öffnet, mit seinem Umfang) oder „Noch kein Bericht“; **Berichte ›**, **Stammbaum prüfen…** ([A5.1.2](#A5.1.2)); nur ein Stammbaum mit Personen. Der Stand der KI-Prüfung der Forschung: „KI-Prüfung wartet in der Warteschlange“, „KI-Prüfung läuft · 3 von 7“ mit einem Balken, „KI-Prüfung fertig · 2 neue Befunde“ mit einem Punkt oder „2 KI-Befunde warten auf Entscheidung“ ([A5.1.7](#A5.1.7)) |
| **Fehler in den Daten** (bis App 3.38.0 **Konsistenz**) | ab App 3.39.0 nur die Anzahlen („2 Fehler, 7 zu prüfen · 11 Hinweise“, sonst „keine Fehler“), **Im Bericht zeigen ›** und „11 Hinweise ›“. Bis App 3.38.0 Zusammenfassung, die 5 schwersten Fehler und Befunde zu prüfen, „und n weitere…“, bei einem Befund am Haus „Haus: Lhota čp. 12“ ([A5.10](#A5.10), [S10.11](S10-houses.md#S10.11)) |
| **Vollständigkeit** | Anteil der Personen mit **Geburtsdatum**, **Sterbedatum (Verstorbene)**, **Geburtsort**, **Foto**; unter 50 % hervorgehoben; „Inhalt:“ (Fotos, Ereignisse, Quellen, Anhänge) |
| **Sicherheit der Forschungsangaben**, **Wo Belege fehlen** | Belege, siehe [R3.8](R3-verification-and-citation.md#R3.8) und [A3](A3-evidence-in-the-app.md) |
| **Struktur** | Zahl der Verbindungen; unverbundene Teile oder „Alle Personen sind zu einer Familie verbunden.“ |
| **Schnellaktionen** | **Verwaiste Orte bereinigen (n)**, **In Familien aufteilen**; bis App 3.38.0 auch **Fehler in den Daten ›** |

- **Grenzen:**
  - Über 10 MB an Fotos und Anhängen kommt ein Hinweis hinzu („Medien über 10 MB. Die Stammbaumdatei wird langsamer
    gespeichert und geteilt.“). Ein verwaister Ort ist ein Ort, auf den nichts verweist.
  - Ein unverbundener Teil hat keinen Weg zur Hauptfamilie; er lässt sich abtrennen (**Nicht verbundene Teile
    trennen**).
  - Die Karte in **Worauf achten** zeigt die Zahl der Fehler und die häufigste Art. Sie hat die Schaltfläche
    **Beheben** (geöffneter Stammbaum) oder **Fehler in den Daten ›**; beide öffnen den Bericht bei **Fehler in den
    Daten**.
  - **Stammbaum prüfen…** geht nur im geöffneten Stammbaum. **Bericht ›** gibt es, sobald der Stammbaum einen Bericht
    des ganzen Stammbaums hat.
  - **Ab App 3.33.0:** der Block **Stammbaum-Prüfung**; **Fehler in den Daten ›** und die Zeile „n Hinweise ›“ öffnen
    den Bericht (früher **Validierungsdetails** und der Dialog **Stammbaum-Prüfung**).
  - **Ab App 3.33.0:** den Stand der KI-Prüfung zeigt der Block nur im geöffneten Stammbaum, wenn die Forschung
    desselben Stammbaums läuft. Es ist die letzte KI-Prüfung der Forschung; offene Befunde zählt er, wenn sie geendet
    hat.
  - **Ab App 3.39.0:** **Im Bericht zeigen ›** und „n Hinweise ›“ legen keinen neuen Bericht an, sondern berechnen die
    eingebauten Prüfungen des letzten Berichts des ganzen Stammbaums an Ort und Stelle neu (derselbe Bericht und
    dasselbe Datum, „eingebaute Prüfungen neu berechnet 14:05“) und lassen seine KI-Befunde. Einen neuen Bericht legen
    sie nur an, wenn der Stammbaum keinen Bericht des ganzen Stammbaums hat. Ebenso die Karte in **Worauf achten** und
    der Link aus der Ansicht Tabelle. Der Bericht hat **Stammbaum-Übersicht ›** zurück.
- **Bedienung:** **Stammbaum-Überblick → Datenqualität**; im Angebot des Stammbaums bis App 3.38.0 auch direkt
  **Datenqualität**, ab App 3.39.0 an ihrer Stelle **Stammbaum-Prüfung** ([A5.1.10](#A5.1.10)).
  Aktionen, die Daten ändern, gehen nur im geöffneten Stammbaum.
- **Gilt seit:** App 3.13.0; Hinweise und Markierungen 3.17.0; „zu prüfen“ statt „Warnung“ 3.27.0; der Block
  **Stammbaum-Prüfung** 3.33.0; der Block **Fehler in den Daten** nur mit Anzahlen und **Im Bericht zeigen ›** 3.39.0

<!-- zdroj: app:src/ui/tree-overview.ts:101 TOP_ISSUES, :108 LOW_SHARE, :1882 treeOverviewQualityHtml, :925 selectFocusCards · src/ui/tree-actions.ts:191 overview-quality · strings.ts treeOverview.consistencyTitle, completenessTitle, field*, contentLabel, mediaWarning, structureTitle, allConnected, quickActions, actValidation, actCleanPlaces, actSplitFamilies, cardValidation · 3.33.0: app:988b0f86 src/ui/tree-overview.ts blok check (q.persons === 0 → bez bloku, last = healthReports scope tree, lastRun, stepsCount, notRun, report, checkTree jen st.active, disabledHint), akce health, health-report, validation, validation-leads · strings.ts health.title, lastRun, notRun, report, checkTree, treeOverview.actValidation „Chyby v datech ›“ · app:33725830 src/ui/tree-overview.ts aiRun (st.active, liveSession health.last, !ended, treeId), rowQueued, rowRunning, rowFindings (counts.new) · app:63230199 src/ui/tree-overview.ts consistencyFindingSubject (findingHouse, houseNumberNoTown subject) · ověřeno na app:c10e7295 · 3.39.0: app:44aadd70 src/ui/tree-overview.ts treeOverviewQualityHtml (errorsRow, healthCountsHtml, showInReport, overviewLeads), openTreeHealthErrors (rebuiltAt) · 3db05bd1 overviewLast, noReport, reports, rowDoneNew · strings.ts treeOverview.errorsRow, showInReport, health.linkQuality, rebuiltAt · app:ee8531f4 -->

<a id="A5.9"></a>
## A5.9 `strom health` im Terminal

`strom health` gibt den eingebauten Teil der Stammbaum-Prüfung aus, wie ihn die Forschung kennt. Es ist derselbe Teil,
den die Forschung in den Bericht in der App schickt ([A5.1.4](#A5.1.4)). Es ändert nichts.

| Zeile der Ausgabe | Was sie zeigt |
|---|---|
| „Prüfung des Stammbaums · der ganze Baum · …“ | den Umfang und den Stand der Historie der Forschung |
| „Datenprüfung: in Ordnung“ / „Datenprüfung: PROBLEM“ | den Stand von `strom check`: Fehler, Warnungen, Personen ohne Beleg |
| „In 30 Tagen hinzugekommen: …“ | neue Personen, Angaben und Quellen |
| „Linien: …“, „Warteschlange: 4 offen, 1 zurückgestellt“ | Linien (in der Warteschlange, wartend, STEHT STILL) und die Warteschlange („LEER“) |
| „Gesendet und lange ohne Antwort: …“ | Anfragen, die vor über 30 Tagen gesendet wurden |
| „Wartet auf eine Entscheidung: 3“, „Wartende Korrekturen von strom: …“ | Entscheidungen und Strom-Korrekturen |
| „Zu prüfende Angaben: 5“ | Angaben zum Abgleich mit dem Original, nach Linien |
| „Nie gesuchte Enden der Zweige: 6“ | Enden der Zweige; nennt höchstens 8 Personen |
| „Material, das auf das Sortieren wartet: 4“ | Material ohne Person und offene Stapel |
| „Aufgaben, die nicht so warten, wie strom es braucht: 1“ | Aufgaben mit Prüfbefund |
| „Zitate von Originalen: 2 ohne Seite, 7 ohne Bild“ | Zitate ohne Seite und ohne Bild |
| „Nächste Schritte:“ | höchstens 10 Schritte, jeder mit einem Befehl („1. die Warteschlange ist leer → strom run“) |
| „Die KI-Prüfungen: strom health --ai default --dry (was sie brauchen), dann strom health --ai default“ | wie die KI-Prüfungen starten ([A5.9.1](#A5.9.1)); nicht mit `--save`, in einem Archiv und in der Beispielforschung |

| Schritt | Befehl |
|---|---|
| die Datenprüfung fand Fehler | `strom check` |
| die Linie steht still, wartende Aufgaben / nichts in ihrer Warteschlange | `strom task list --research G… --state waiting` / `strom run --research G…` |
| Anfragen lange ohne Antwort | `strom task list --state waiting` |
| wartet auf eine Entscheidung | `strom status` |
| die Warteschlange ist leer | `strom run` |
| eine Korrektur von strom | `strom fixes show …` |
| zu prüfende Angaben in einer Linie | `strom verify bulk --scope line --of G… --dry-run` |
| nie gesuchte Enden der Zweige | `strom edge` |
| Material, das auf das Sortieren wartet | `strom input list` |

- **Grenzen:**
  - Reihenfolge der Schritte: Konsistenz der Forschung, Linien, die still stehen, alte Anfragen, Entscheidungen, eine
    leere Warteschlange, Strom-Korrekturen, Abgleich nach Linien (die meisten Angaben zuerst), Enden der Zweige,
    Material.
  - Eine Linie steht still, wenn sie aktiv ist und keine Aufgabe in der Warteschlange hat. Eine leere Warteschlange
    ist nur bei einer aktiven Linie ein Schritt.
  - Ein Archiv und die Beispielforschung lassen Linien, Warteschlange, Anfragen, Abgleich, Enden der Zweige und das
    Warten von Aufgaben weg.
  - Die Ausgabe ist in der Sprache der Forschung, mit `--lang` in einer anderen.
- **Bedienung:** Terminal:
  - `strom health` der ganze Stammbaum; `--scope line:G…` eine Linie, `--scope person:P…` eine Person;
  - `--json` Ausgabe für Programme;
  - `--save` legt die Ausgabe als Bericht C… ab (Stand „gespeichert“);
  - `strom health list` die abgelegten Berichte ab dem neuesten, die 10 neuesten (`--all` alle);
    ohne Bericht „noch kein Bericht …“;
  - `strom health show C…` ein Bericht.
- **Gilt seit:** Forschung 1.38.0

<!-- zdroj: research:d8742230, 3f541f54, 818a015b src/commands/health.ts (register health, health list, health show; builtinLines; stepWords → příkazy; „  1. {what} → {command}“; edges.people.slice(0, 8)) · src/core/health.ts builtin (archive), stepsOf (pořadí, stuck, queue-empty), SENT_OLD_DAYS 30, STEPS_MAX 10, EDGE_PEOPLE_MAX 50 · src/core/live.ts GET /health/builtin · assets/lang/cs.json ui.health.head, check.ok, check.problem, growth, lines, line.*, queue, queue.empty, sent, decide, fixes, verify, edges, material, batches, tasks, citations, steps, step.*, saved, list.none, run.state.built · help: strom help health, health list, health show · CHANGELOG.cs.md 1.38.0 „Kontrola stromu“ -->

<a id="A5.9.1"></a>
### A5.9.1 KI-Prüfungen im Terminal: `strom health --ai` und `strom audit`

Eine KI-Prüfung lässt sich auch im Terminal starten, verfolgen, anhalten und entscheiden. Es ist dieselbe Prüfung mit
denselben Befunden wie in der App ([A5.1.6](#A5.1.6) bis [A5.1.9](#A5.1.9)); was im Terminal entschieden wird, zeigt die
App und umgekehrt.

| Befehl | Was er tut |
|---|---|
| `strom health --ai default --dry` | nur die Schätzung: Minuten Agentenarbeit und die Zahl der Sitzungen; schreibt nichts |
| `strom health --ai default` | eine Aufgabe der KI-Prüfungen am Anfang der Warteschlange und einen Bericht C…; die nächste Sitzung macht sie |
| `strom health --ai G,A --scope person:P0001` | gewählte Prüfungen einer Person (`--scope line:G…` einer Linie) |
| `strom health --ai default --changed` | nur, was sich seit der letzten KI-Prüfung desselben Umfangs geändert hat |
| `strom health list` | Berichte mit ihrem Stand: gespeichert, in der Warteschlange, läuft, fertig, gestoppt, nicht beendet; bei einer KI-Prüfung die fertigen Prüfungen, die Befunde und wie viele neu, angenommen und abgelehnt sind |
| `strom health show C0002` | ein Bericht: der Stand, die Reihenfolge der Schritte des Agenten, die Befunde mit der vorgeschlagenen Korrektur und der eingebaute Teil jener Zeit |
| `strom health stop` | hält die KI-Prüfung an, die wartet oder läuft (`strom health stop C0002` eine von ihnen) |
| `strom audit list` | KI-Befunde; `--run C0002` eines Berichts, `--state new\|accepted\|dismissed` nur die so entschiedenen |
| `strom audit accept A-1a2b3c4d` | nimmt einen Befund an: er wird eine Aufgabe der Warteschlange |
| `strom audit dismiss A-1a2b3c4d` | lehnt einen Befund ab: er wird nicht erneut gemeldet |
| `strom audit undo A-1a2b3c4d` | nimmt eine Entscheidung zurück: der Befund ist wieder neu, die Aufgabe eines angenommenen wird verworfen, wenn sie nicht begonnen hat |

- **Grenzen:**
  - `--ai default` ist G, A, B, C, D, H, I und L, wenn Häuser eingeschaltet sind; `all` alle von A bis L; `none` nur
    der eingebaute Teil. Die Kodes der Prüfungen stehen in [A5.1.6](#A5.1.6).
  - `--changed` braucht `--ai`. Ohne frühere KI-Prüfung desselben Umfangs geht es alles durch.
  - Der Agent liest und schlägt nur vor; Stammbaum und Forschung ändert er nicht. Ein Lauf schreibt höchstens 30
    Befunde.
  - Eine zweite KI-Prüfung desselben Umfangs startet die Forschung nicht, solange die erste nicht geendet hat.
  - Ein Strom-Archiv und die Beispielforschung lassen keine KI-Prüfung laufen.
  - `strom audit accept`, `dismiss` und `undo` sind nur für einen Menschen, nie für den Agenten. Mehrere Befunde gehen
    alle oder keiner in einem Schreibvorgang an die Forschung. `--expect` lehnt die Entscheidung ab, wenn sich die
    Befunde inzwischen geändert haben.
  - Ein angenommener Befund lässt sich nicht zurücknehmen oder ablehnen, wenn seine Aufgabe begonnen hat.
- **Bedienung:** Terminal; in der App die Abschnitte **KI-Prüfungen** in der Wahl und **KI-Befunde** im Bericht.
- **Gilt seit:** Forschung 1.38.0

<!-- zdroj: research:d8742230, 3f541f54, 818a015b src/commands/health.ts (health --ai, --scope, --changed, --dry; health list, health show, health stop; audit list --run --state; audit accept, dismiss, undo --expect, person PERSON; audit add, checked, summary, order jen agent) · src/core/audit.ts AUDIT_MAX 30, startRun (health.running, health.archive), decide (vše nebo nic, audit.started), stopRun · src/core/health.ts estimate (sessions), changedOf · assets/lang/cs.json ui.health.ai, run.state.* · help: strom help health, health stop, audit list, audit accept, audit dismiss, audit undo (výzkum fc7eb632) · CHANGELOG.cs.md 1.38.0 -->

<a id="A5.10"></a>
## A5.10 Häuser in der Prüfung

In einem Stammbaum mit Hausnummern ([S10.1](S10-houses.md#S10.1)) sucht die Datenprüfung drei Befunde an Häusern.
**Fehler in den Daten** ([A5.1](#A5.1)) zeigt sie, und die Zeile **Häuser** der eingebauten Prüfungen zählt sie
([A5.1.3](#A5.1.3)).

| Befund in der App | Schweregrad | Wann | Schaltflächen in der Zeile |
|---|---|---|---|
| **Hausnummern überschneiden sich zeitlich** | zu prüfen | zwei Nummern eines Hauses (eigene, von Hand oder von der Forschung verbundene) gelten mehr als 1 Jahr gleichzeitig; „čp. 9 (1820–1880) und čp. 16 (1872–1915)“ | **Haus ›** (Nummern in der Zeit), **Haus teilen…** |
| **Hausnummer ohne Ort** | zu prüfen | eine Angabe mit Hausnummer und ohne Ort; „Wohnort 1851: čp. 27“, „der Ort fehlt, es entsteht kein Haus“ | **Bearbeiten…** |
| **Haus mit Geschichte ohne Lage** | Hinweis (**Hinweise**) | ein Haus mit Geschichte hat keine Lage von Hand, und die Forschung hat es nicht verortet; „1872–1915 · 5 Personen · weder von Hand noch vom Forschungsprojekt verortet“ | **Haus ›** (Karte) |

- **Grenzen:**
  - Ein Stammbaum ohne ein einziges Haus hat keinen dieser Befunde.
  - **Haus ›** öffnet die Hausseite über dem Bericht; nach dem Schließen ist der Bericht wieder da. Ein Haus eines
    anderen Stammbaums öffnet sich nach dem Wechsel des Stammbaums.
  - **Haus teilen…** öffnet das Fenster **Häuser** mit dem Teilen des Hauses ([S10.2](S10-houses.md#S10.2)). Nur im
    geöffneten Stammbaum, der sich bearbeiten lässt, nicht im gespeicherten HTML und nicht bei schreibgeschützten
    Häusern.
  - **Bearbeiten…** öffnet die Bearbeitung dieser Angabe bei der Person; nicht in einem schreibgeschützten Stammbaum.
  - Die Lage aus der Forschung kennt die Prüfung nur für den geöffneten Stammbaum, wenn die Forschung läuft und ihre
    Liste der Häuser schon geladen hat. Bis dahin meldet sie **Haus mit Geschichte ohne Lage** nicht. Ein Stammbaum
    ohne Forschung oder eine Forschung ohne Häuser zählt nur eine Lage von Hand.
  - Eine Liste der Häuser der Forschung, die nach dem Öffnen des Berichts kommt, zeigt sich erst beim nächsten Öffnen.
  - **Kein Fehler** an einem Haus behält die Kennung des Hauses, keine Personen ([A5.7](#A5.7)).
- **Bedienung:** der Bericht **Stammbaum-Prüfung** › **Fehler in den Daten**; **Stammbaum-Überblick → Datenqualität** ›
  **Konsistenz** („Haus: Lhota čp. 12“, [A5.8](#A5.8)).
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:63230199 src/validation.ts checkHouses (collectHouses prázdné → nic, HOUSE_OVERLAP_YEARS 1, withResearchNumbers, overThreshold, data.houses location, research 'unknown' → nic, row.located !== false, houseNumberWithoutTown, placeFactLabel) · src/ui/house-state-ui.ts houseValidationResearch (null bez výzkumu nebo funkce house, 'unknown') · src/ui/tree-health-errors-ui.ts houseCheckRowExtra (openHouse numbers/map, canSplit !ro !isViewMode active !housesReadOnly, editHouseFact !ro), openHouseFromHealth, splitHouseFromHealth, qualityMarkWhat · src/__tests__/validation-houses.test.ts · strings.ts treeManager.valHouseNumbersOverlap, valHouseNumberNoTown, valHouseNoLocation, editHouseFact, houses.integration.overlapDetail, noTownSubject, noTownDetail, noLocationDetail, splitHouse, searchHouse · ověřeno na app:c10e7295 -->

<a id="A5.11"></a>
## A5.11 Was jede eingebaute Prüfung der App sucht

Sieben eingebaute Prüfungen berechnet die App selbst im Browser: ohne KI, ohne Netz und kostenlos („Immer aktiv, ohne
KI, kostenlos, sofort.“). Sie laufen bei jedem Bericht und lassen sich nicht ausschalten. Jede hat im Bericht eine
Zeile ([A5.1.3](#A5.1.3)), und wenn sie etwas findet, gibt sie einen empfohlenen Schritt. Den Stammbaum ändert sie
nicht; jeder Schritt öffnet nur die Stelle, an der sich die Sache korrigieren lässt.

| Prüfung | Umfang | Schritt | Erläuterung |
|---|---|---|---|
| **Fehler in den Daten** | Personen des Umfangs | nur bei einem Fehler | [A5.11.1](#A5.11.1) |
| **Vollständigkeit und Belege** | Personen des Umfangs | ab 1 Person ohne Quelle | [A5.11.2](#A5.11.2) |
| **Struktur** | ganzer Stammbaum | ab 2 Teilen | [A5.11.3](#A5.11.3) |
| **Datensicherheit** | ganzer Stammbaum | ab 30 Tagen ohne Sicherung und mit Änderungen | [A5.11.4](#A5.11.4) |
| **Abdeckung der Vorfahren** | ab einer Person | Lücke bis zu den Urgroßeltern | [A5.11.5](#A5.11.5) |
| **Zu bestimmende Orte** | ganzer Stammbaum | ab 1 Ort ohne Lage | [A5.11.6](#A5.11.6) |
| **Häuser** | ganzer Stammbaum | keiner | [A5.11.7](#A5.11.7) |

- **Grenzen:** der Umfang **Richtung** oder **Person** engt nur **Fehler in den Daten**, **Vollständigkeit und
  Belege** und **Abdeckung der Vorfahren** ein. Die übrigen Prüfungen berechnen den ganzen Stammbaum.
  Platzhalterpersonen zählt keine von ihnen.
- **Bedienung:** Bericht **Stammbaum-Prüfung** › **Eingebaute Prüfungen**; Zeile und Schritt haben jeweils ihre
  eigene Schaltfläche.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:5591f0d7 src/tree-health.ts HEALTH_SOURCES, healthSourcesFor (narrowing errors, evidence, ancestors), buildBuiltinReport, healthSteps · src/ui/tree-health-ui.ts healthFacts · src/ui/tree-health-dialog-ui.ts builtinsNote · strings.ts health.builtinsNote -->

<a id="A5.11.1"></a>
### A5.11.1 Fehler in den Daten

Die Datenprüfung des Stammbaums: Verbindungen, Daten und Alter, Quellen und Import, Hinweise, Dubletten und Häuser
([A5.2](#A5.2) bis [A5.6](#A5.6), [A5.10](#A5.10)). Die Zeile zählt alle ihre Befunde zusammen, einen Schritt gibt sie
nur bei einem Fehler.

- **Was sie sucht:** die Regeln und Schwellen in [A5.2](#A5.2) bis [A5.6](#A5.6), etwa Eltern unter 12 oder über
  80 Jahren bei der Geburt des Kindes, ein Leben über 115 Jahre, eine Hochzeit vor der Geburt eines Partners.
  Berechnet wird über den ganzen Stammbaum, gezeigt wird, was die Personen des Umfangs betrifft.
- **Beispiel:** Josef Horák wurde 1862 geboren, seine Mutter Marie Vlková starb 1860. Die Zeile „1 Fehler (ohne
  „kein Fehler“)“, der Schritt „1 Fehler in den Daten“ mit der Begründung **Kind nach dem Tod der Mutter geboren**.
- **Was mit dem Befund geht:** die Angabe bei der Person korrigieren, bei manchen Befunden **Beheben** mit einem Klick
  ([A5.1.1](#A5.1.1)), oder den Befund als **Kein Fehler** markieren ([A5.7](#A5.7)). Ein markierter Befund wird weder
  gezählt noch gezeigt, bis die Markierung aufgehoben wird.
- **Grenzen:**
  - ein Schritt nur bei einem Fehler; Befunde zu prüfen und Hinweise geben keinen Schritt, sie bleiben in **Fehler in
    den Daten**;
  - die Begründung des Schritts nennt höchstens 2 Arten der ersten Fehler;
  - **Fehler zeigen** und **Fehler in den Daten ›** springen zum Abschnitt **Fehler in den Daten** des Berichts.
- **In der Forschung:** die Forschung hat eine eigene Prüfung `strom check` ([R5](R5-conflicts.md)); ihr Ergebnis ist
  die Zeile **Konsistenz der Forschung** ([A5.12.9](#A5.12.9)).
- **Bedienung:** Bericht › **Fehler in den Daten**; **Stammbaum-Überblick → Datenqualität** ([A5.8](#A5.8)).
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts openTreeHealthReport (validateTreeData(data) při každém otevření), healthFacts (healthErrorsShown s osobami rozsahu, validationCounts), healthStepParts case 'errors' (kinds.slice(0, 2)), runHealthStep case 'errors' scrollTreeHealthTo · src/tree-health.ts healthSteps (errors jen report.errors.errors > 0) · strings.ts health.srcErrorsValue, stepErrors, stepErrorsAct, linkErrors · src/validation.ts -->

<a id="A5.11.2"></a>
### A5.11.2 Vollständigkeit und Belege

Zählt Personen, bei denen es keine einzige Quelle gibt.

- **Was sie sucht:** eine Person, die weder bei sich selbst noch bei einem ihrer Ereignisse noch bei einer ihrer
  Partnerschaften eine zitierte Quelle hat. Die Quelle einer Hochzeit belegt so beide Partner. Platzhalterpersonen
  zählen nicht.
- **Beispiel:** Anna Horáková hat ein Geburtsdatum aus dem Familiengedächtnis und kein Zitat. Die Zeile „ohne Quelle
  12 von 80 Personen“, der Schritt „12 Personen ohne Quelle“ („Personen ganz ohne Quelle.“).
- **Was mit dem Befund geht:** **Im Stammbaum zeigen** schließt den Bericht und hebt im Stammbaum die Personen ohne
  Quelle hervor („Personen ohne Quelle: 12 Personen“). Die Zahl wird neu berechnet, während Quellen hinzukommen, und
  von dort geht es zurück zum Bericht. Eine Quelle kommt durch ein Zitat hinzu
  ([A3.2](A3-evidence-in-the-app.md#A3.2)). **Kein Fehler** gibt es hier nicht.
- **Grenzen:** im Umfang **Richtung** oder **Person** zählt sie nur die Personen des Umfangs. **Datenqualität ›**
  öffnet den **Stammbaum-Überblick** beim Abschnitt **Datenqualität** ([A5.8](#A5.8)).
- **In der Forschung:** die Forschung zählt ihre Personen ohne Beleg in `strom check` und `strom health`
  („Datenprüfung“); die KI-Prüfung **Quellen** sucht auch Zitate ohne Seite oder Bild ([A5.13.6](#A5.13.6)).
- **Bedienung:** Schritt **Im Stammbaum zeigen**; Zeile **Datenqualität ›**.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts noSource (computeEvidenceGaps(data).noSource, osoby rozsahu, isPlaceholder), runHealthStep case 'noSource' (highlightGroup kind noSource, recount, returnTo openTreeHealthReport section steps), healthSourceRow case 'evidence' (link quality) · src/evidence.ts computeEvidenceGaps · strings.ts health.srcEvidenceValue, stepNoSource, stepNoSourceWhy, stepNoSourceAct, treeOverview.hlNoSource · research:1b3685e0 src/core/health.ts builtin check.unproven -->

<a id="A5.11.3"></a>
### A5.11.3 Struktur

Stellt fest, ob alle Personen des Stammbaums zu einer Familie verbunden sind.

- **Was sie sucht:** Gruppen von Personen, die weder über Eltern noch über Kinder noch über eine Partnerschaft
  miteinander verbunden sind. Ein Teil ist auch eine einzelne Person ohne jede Verbindung. Gezählt werden nur Gruppen
  mit einer echten Person.
- **App neuer als 3.41.0:** auch ein Paar, das nur durch das Hinzufügen eines Elternteils entstand und keine Kinder
  hat ([A9.11](A9-using-the-app.md#A9.11)).
- **Beispiel:** in den Stammbaum der Horáks kam die Familie einer Schwester von Marie Vlková, aber niemand hat sie
  angeschlossen. Die Zeile „24 Verbindungen · 2 nicht verbundene Teile“, der Schritt „Nicht verbundene Teile: 2“
  („1 Familie ohne Verbindung zum übrigen Stammbaum.“), in **Was das Wachstum bremst** „1 Familie ist nicht mit dem
  Stammbaum verbunden“.
- **Was mit dem Befund geht:** die fehlende Verbindung bei der Person ergänzen, oder **In Familien aufteilen** öffnet
  **Aufteilen** ([A14.4](A14-trees-and-structure.md#A14.4)), und eigenständige Familien lassen sich als eigene
  Stammbäume speichern. **Kein Fehler** gibt es hier nicht.
- **Grenzen:**
  - die Zahl in der Zeile und im Titel des Schritts schließt die Hauptfamilie ein; die Begründung und **Was das
    Wachstum bremst** zählen sie nicht;
  - berechnet wird immer der ganze Stammbaum, auch im Umfang **Richtung** oder **Person**;
  - **Struktur ›** in **Was das Wachstum bremst** springt zu **Eingebaute Prüfungen**; **Datenqualität ›** bei der
    Zeile öffnet den **Stammbaum-Überblick** beim Abschnitt **Datenqualität**.
- **Bedienung:** Schritt **In Familien aufteilen**; Zeile **Datenqualität ›**.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts parts (findComponents(data).filter(c => c.count > 0)), healthStepParts case 'parts' (stepParts(count), stepPartsWhy(count - 1)), healthHoldsLines (holdsParts(count - 1), linkStructure → builtins), healthSourceRow case 'structure' (unions · qualityParts, allConnected, link quality), runHealthStep case 'parts' showSplitDialog · src/components.ts findComponents, describe (count = skutečné osoby) · src/tree-health.ts buildBuiltinReport (structure found při parts > 1) · strings.ts health.stepParts, stepPartsWhy, stepPartsAct, holdsParts, linkStructure, treeOverview.unions, qualityParts, allConnected -->

<a id="A5.11.4"></a>
### A5.11.4 Datensicherheit

Überwacht, wann der Stammbaum zuletzt als Ganzes in eine Datei gespeichert wurde. Ein Stammbaum im Browser kann mit den
Daten des Browsers verschwinden ([S8.1](S8-where-the-data-are.md#S8.1)); die Datei ist eine Sicherung außerhalb davon.

- **Was sie sucht:** die Tage seit dem letzten Speichern des ganzen Stammbaums in eine Datei, und wenn er nie
  gespeichert wurde, seit seinem Anlegen. Einen Schritt gibt sie ab 30 Tagen, und nur wenn sich der Stammbaum seit dem
  Speichern geändert hat.
- **Beispiel:** der Stammbaum der Horáks wurde zuletzt am 4.2. in eine Datei gespeichert, und seitdem kamen Personen
  hinzu. 40 Tage später die Zeile „Sicherungsdatei am 4.2.“ und der Schritt „Der Stammbaum ist seit 40 Tagen nicht in
  einer Datei gespeichert“ („Eine Sicherungsdatei schützt vor dem Verlust des ganzen Stammbaums.“).
- **Was mit dem Befund geht:** **Sicherung speichern** speichert den ganzen Stammbaum in eine Datei: in die Datei, mit
  der der Stammbaum verbunden ist, mit eingeschalteter Verschlüsselung verschlüsselt, sonst als neue Kopie. **Kein
  Fehler** gibt es hier nicht.
- **Grenzen:**
  - ein Stammbaum ohne Änderungen seit dem Speichern gibt keinen Schritt, auch nicht nach 30 Tagen;
  - im Ansichtsmodus und im gespeicherten HTML ist der Stand „auf diesem Gerät unbekannt“; ein noch nie gespeicherter
    Stammbaum hat „noch nicht in einer Datei gespeichert“;
  - die Zeile hat keinen Link; Speichern geht nur im geöffneten Stammbaum, ein anderer Stammbaum wird zuerst geöffnet.
- **Bedienung:** Schritt **Sicherung speichern**; die Anzeige **Nur im Browser**
  ([S8.4](S8-where-the-data-are.md#S8.4)).
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:5591f0d7 src/tree-health.ts HEALTH_BACKUP_DAYS 30, buildBuiltinReport safety (days >= 30 && unsaved) · src/ui/tree-health-ui.ts healthFacts backup (fileCopyAt ?? createdAt, hasUnsavedChanges, isViewMode → null), healthSourceRow case 'safety' (faint), runHealthStep case 'backup' (healthOpenTree, saveTreeCopy) · src/ui/file-copy-ui.ts saveTreeCopy (activeFileHandleName → saveActiveTreeToFile, isEncryptionEnabled → saveTreeCopyEncrypted, exportTreeJSON full ALL_CONTENT) · strings.ts health.stepBackup, stepBackupWhy, stepBackupAct, srcSafetySaved, srcSafetyNever, srcSafetyUnknown -->

<a id="A5.11.5"></a>
### A5.11.5 Abdeckung der Vorfahren

Findet die nächste Generation der Vorfahren einer Person, in der jemand fehlt.

- **Was sie sucht:** Generation für Generation (Eltern, Großeltern, Urgroßeltern, weitere) vergleicht sie die bekannten
  Plätze der Vorfahren mit der vollen Zahl 2, 4, 8 … Gezählt werden nur leibliche Eltern, keine Platzhalterpersonen.
  Ein Vorfahr, zu dem mehrere Wege führen, füllt mehrere Plätze. Die erste Generation, der ein Platz fehlt, ist der
  Befund.
- **Ab wem:** im Umfang **Person** ab der geprüften Person, im Umfang **Richtung** ab der Startperson der Richtung,
  sonst ab der Person im Fokus des geöffneten Stammbaums und ohne sie ab der Startperson des Stammbaums.
- **Beispiel:** Jan Horák kennt seine Eltern und drei der vier Großeltern; der Vater von Marie Vlková fehlt. Die Zeile
  „ab Jan Horák: Großeltern 3 von 4 bekannt“, der Schritt „Großeltern (Jan Horák): 3 von 4 bekannt“ („Die nächste
  Generation, in der Vorfahren fehlen.“).
- **Was mit dem Befund geht:** **Vorfahren zeigen** und **Vorfahren ›** öffnen den **Stammbaum-Überblick** bei den
  Vorfahren dieser Person. Der fehlende Vorfahr lässt sich ergänzen oder von der Forschung suchen (Enden der Zweige,
  [A5.12.7](#A5.12.7)).
- **Grenzen:**
  - ein Schritt nur bis zu den Urgroßeltern (3. Generation); eine Lücke weiter oben nur in der Zeile;
  - wenn jede Generation bis zum ältesten bekannten Vorfahren voll ist: „ab Jan Horák: keine bekannte Generation mit
    Lücke“;
  - ohne Person „keine Person gewählt“; eine Person ohne Eltern hat „Eltern 0 von 2 bekannt“.
- **Bedienung:** Schritt **Vorfahren zeigen**; Zeile **Vorfahren ›**.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts ancestors (ancestorGenerations, první g.filled < g.expected, jinak poslední plná, bez generací n 1 0 z 2), rootOf, healthSourceRow case 'ancestors' (srcAncestorsNone, srcAncestorsFull, srcAncestorsValue), runHealthSource ancestors (showTreeOverview section ancestors) · src/tree-overview.ts ancestorGenerations (bioParents, expected 2 ** n, filled po cestách, deepest), ancestorGenerationLabel · src/tree-health.ts ANCESTOR_STEP_MAX_GEN 3, healthScopeRoot · strings.ts health.stepAncestors, stepAncestorsWhy, stepAncestorsAct, linkAncestors, treeOverview.ancestorGeneration -->

<a id="A5.11.6"></a>
### A5.11.6 Zu bestimmende Orte

Zählt die Orte des Stammbaums, die noch keine Lage auf der Karte haben.

- **Was sie sucht:** jeden Ort, der bei Geburt, Tod, Ereignissen von Personen, Hochzeiten, Scheidungen und Ereignissen
  von Partnerschaften eingetragen ist und im Stammbaum keine Lage hat. Gleich geschriebene Orte sind ein Ort; Groß- und
  Kleinschreibung, Diakritik, Punkte, Kommas und Leerzeichen spielen keine Rolle.
- **Beispiel:** bei den Taufen der Kinder der Horáks steht „Dolní Lhota“, das die Karte noch nicht gefunden hat. Die
  Zeile „4 Orte ohne Lage“, der Schritt „4 Orte ohne Lage“ („Orte ohne Position fehlen auf der Karte.“).
- **Was mit dem Befund geht:** **Orte bestimmen** und **Orte ›** öffnen das Fenster **Orte** nur mit den Orten ohne
  Lage ([A6.5.10](A6-views.md#A6.5.10)). Die Lage lässt sich auf der Karte wählen, von der Karte finden lassen oder in
  der Forschung suchen ([A6.5.2](A6-views.md#A6.5.2)). **Kein Fehler** gibt es hier nicht.
- **Grenzen:** berechnet wird immer der ganze Stammbaum. Das Fenster **Orte** öffnet sich nur im geöffneten
  Stammbaum, der sich bearbeiten lässt.
- **In der Forschung:** eine Lage, die die Forschung kennt, bekommt der Ort aus der Forschung
  ([R4.1](R4-places.md#R4.1)); die KI-Prüfung **Orte** sucht verschieden geschriebene Orte ([A5.13.5](#A5.13.5)).
- **Bedienung:** Schritt **Orte bestimmen**; Zeile **Orte ›**.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts placesUnplaced ([...collectPlaces(data).keys()].filter(k => !geos[k])), runHealthSource places (healthOpenTree, showPlacesManager unplaced), healthSourceRow case 'places' (r.active && found) · src/places.ts placeKey (NFD, lowercase, [.,;], mezery), forEachPlaceFact, collectPlaces · strings.ts health.stepPlaces, stepPlacesWhy, stepPlacesAct, srcPlacesOk, linkPlaces -->

<a id="A5.11.7"></a>
### A5.11.7 Häuser

In einem Stammbaum mit Hausnummern zählt sie die Befunde der Hausprüfungen zusammen ([A5.10](#A5.10)).

- **Was sie sucht:** **Hausnummern überschneiden sich zeitlich** und **Hausnummer ohne Ort** (zu prüfen), **Haus mit
  Geschichte ohne Lage** (Hinweis). Als **Kein Fehler** markierte Befunde zählen nicht.
- **Beispiel:** das Haus der Horáks in Lhota hat čp. 9 (1820–1880) und čp. 16 (1872–1915). Die Zeile „1 zu prüfen“,
  oder „jedes Haus mit Geschichte hat eine Lage“, wenn sie nichts findet.
- **Was mit dem Befund geht:** **Fehler in den Daten ›** springt zu den Befunden an Häusern; dort **Haus ›**, **Haus
  teilen…**, **Bearbeiten…** und **Kein Fehler** ([A5.10](#A5.10)).
- **Grenzen:** die Zeile hat nur ein Stammbaum mit mindestens einem Haus; einen Schritt gibt sie nicht.
- **In der Forschung:** die Forschung führt die Häuser selbst ([S10](S10-houses.md)); die KI-Prüfung **Häuser** sucht in
  den Häusern, was die Datenprüfung nicht sieht ([A5.13.8](#A5.13.8)).
- **Bedienung:** Zeile **Fehler in den Daten ›**.
- **Gilt seit:** App 3.33.0

<!-- zdroj: app:5591f0d7 src/ui/tree-health-ui.ts healthFacts houses (hasNumberedHouse, shown.issues houseNumbersOverlap, houseNumberNoTown, houseNoLocation), healthSourceRow case 'houses' (linkErrors) · src/tree-health.ts buildBuiltinReport houses (count overlap + noTown, traces noLocation), healthSteps (houses žádný krok) · strings.ts health.srcHouses, srcHousesOk, srcHousesValue -->

<a id="A5.12"></a>
## A5.12 Was die Zeilen der Forschung suchen

Die Zeilen der Forschung ([A5.1.4](#A5.1.4)) berechnet die Forschung selbst aus ihren Daten, ohne Agenten und ohne KI,
und ändert dabei nichts. Sie stehen im Bericht bei einem Stammbaum aus der Forschung, die läuft und es kann; sonst
fehlen sie, und die Wahl sagt, warum. Dieselben Angaben gibt `strom health` aus ([A5.9](#A5.9)).

| Zeile | Befund, wenn | Umfang | Erläuterung |
|---|---|---|---|
| **Sicherheit der Forschungsangaben** | mindestens 1 Angabe wartet auf den Abgleich | des Umfangs | [A5.12.1](#A5.12.1) |
| **Ausstehend und Prüfung der Aufgaben** | eine alte Anfrage oder eine Aufgabe mit Prüfbefund | des Umfangs | [A5.12.2](#A5.12.2) |
| **Richtungen und Warteschlange** | eine Richtung steht oder die Warteschlange ist leer | des Umfangs | [A5.12.3](#A5.12.3) |
| **Strom-Korrekturen** | mindestens 1 Korrektur wartet | ganzer Stammbaum | [A5.12.4](#A5.12.4) |
| **Abgleich mit Originalen** | Zitat eines Originals ohne Seite oder Bild | des Umfangs | [A5.12.5](#A5.12.5) |
| **Entscheidungen** | mindestens 1 Sache wartet | des Umfangs | [A5.12.6](#A5.12.6) |
| **Enden der Zweige** | ein Zweigende ohne Suche | des Umfangs | [A5.12.7](#A5.12.7) |
| **Material und Stapel** | Material oder ein Stapel ohne Person | ganzer Stammbaum | [A5.12.8](#A5.12.8) |
| **Konsistenz der Forschung** | `strom check` fand einen Fehler | ganzer Stammbaum | [A5.12.9](#A5.12.9) |
| **Wachstum des Stammbaums** | nie | ganzer Stammbaum | [A5.12.10](#A5.12.10) |

- **Grenzen:**
  - Ein Strom-Archiv und die Beispielforschung haben keine Richtungen, Warteschlange, Anfragen, Abgleich, Enden der
    Zweige und keine Prüfung der Aufgaben.
  - Die Schritte der Forschung haben eine Schaltfläche nur im geöffneten Stammbaum, wenn die Forschung läuft; ein
    anderer Stammbaum wird zuerst geöffnet.
  - Die Forschung schickt höchstens 10 Schritte in der Reihenfolge: Konsistenz der Forschung, stehende Richtungen,
    alte Anfragen, Entscheidungen, leere Warteschlange, Strom-Korrekturen, Abgleich der Richtungen, Enden der Zweige,
    Materialien.
- **Bedienung:** Bericht › **Eingebaute Prüfungen** und **Empfohlene Schritte**; Terminal `strom health`.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows (found/ok, wholeTree) · research:1b3685e0 src/core/health.ts builtin (archive, lineOk, inScope), stepsOf (pořadí, STEPS_MAX 10) · src/core/live.ts GET /health/builtin -->

<a id="A5.12.1"></a>
### A5.12.1 Sicherheit der Forschungsangaben

Zählt Angaben, die die Forschung aus einem Index oder einer Abschrift übernommen hat und die auf den Abgleich mit dem
Originaleintrag warten.

- **Was sie sucht:** Angaben in Aufgaben des Abgleichs, die in der Forschung noch warten
  ([S7.6](S7-reliability-and-verification.md#S7.6)). Zu jeder Richtung mit solchen Angaben gibt sie einen Schritt, die
  Richtung mit den meisten Angaben zuerst.
- **Beispiel:** bei der Richtung Horákovi warten 5 aus einem Index übernommene Geburten. Die Zeile „5 Angaben zu
  bestätigen“, der Schritt „5 Angaben mit dem Original abzugleichen · Horákovi“ („Angaben aus Indizes, nicht aus dem
  Originaleintrag.“).
- **Was mit dem Befund geht:** **Richtung abgleichen** öffnet den Sammelabgleich der Angaben
  ([S7.5](S7-reliability-and-verification.md#S7.5)). Den Abgleich macht dann der Agent in der Warteschlange. **Kein
  Fehler** gibt es hier nicht.
- **In der Forschung:** `strom verify bulk --scope line --of G… --dry-run`.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows confirm (verify.waiting) · src/ui/tree-health-ui.ts runHealthResearchStep verify → showVerifyBulkDialog · research:1b3685e0 src/core/health.ts builtin verify (verifyWaiting, byLine), stepsOf verify-line (facts sestupně) · src/commands/health.ts step verify-line → strom verify bulk · strings.ts health.srcConfirmValue, stepVerifyLine, stepVerifyLineWhy, actVerify -->

<a id="A5.12.2"></a>
### A5.12.2 Ausstehend und Prüfung der Aufgaben

Überwacht Anfragen, auf die lange keine Antwort kam, und Aufgaben, die nicht so warten, wie die Forschung es braucht.

- **Was sie sucht:** eine Anfrage an ein Archiv oder eine Pfarrei, die vor über 30 Tagen ohne Antwort gesendet wurde,
  und Aufgaben mit einem Befund der Prüfung des Wartens (`strom task audit`, [R6.9](R6-awaiting-action.md#R6.9)).
- **Beispiel:** die Anfrage nach einem Auszug aus der Matrik von Lhota ging vor 45 Tagen hinaus. Die Zeile „1 Anfrage
  vor über 30 Tagen gesendet · 0 Aufgaben mit Prüfbefund“, der Schritt „1 Anfrage vor über 30 Tagen gesendet, ohne
  Antwort“ („Eine Antwort kann per Post oder E-Mail gekommen sein.“).
- **Was mit dem Befund geht:** **Antwort eintragen** öffnet **Wartet auf Bearbeitung** der Forschung
  ([S4.4](S4-research-from-the-app.md#S4.4)), wo die Antwort eingetragen wird. Eine Aufgabe mit Prüfbefund lässt sich
  ebendort korrigieren ([S4.4.8](S4-research-from-the-app.md#S4.4.8)). Einen Schritt geben nur alte Anfragen.
- **In der Forschung:** `strom task list --state waiting`, `strom task audit`.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows waiting (sentOld + tasksAudit) · research:1b3685e0 src/core/health.ts SENT_OLD_DAYS 30 (days > 30), sentOld, tasksAudit (auditTasks), stepsOf sent-old · app:5591f0d7 src/ui/tree-health-ui.ts researchStepTarget (waiting, decide → waiting), runHealthResearchStep (openWaitingScope, openResearchOverview showWaiting) · strings.ts health.srcWaitingValue, stepSentOld, stepSentOldWhy, actAnswer -->

<a id="A5.12.3"></a>
### A5.12.3 Richtungen und Warteschlange

Zeigt, ob der Agent etwas zu tun hat.

- **Was sie sucht:** eine aktive Richtung ohne eine einzige Aufgabe in der Warteschlange (die Richtung steht) und eine
  leere Warteschlange, wenn mindestens eine Richtung aktiv ist ([R2.2](R2-lines-and-queue.md#R2.2)). Sie gibt auch
  offene und zurückgestellte Aufgaben aus.
- **Beispiel:** die Richtung Horákovi ist aktiv, aber alle ihre Aufgaben warten auf eine Antwort. Der Schritt „Die
  Richtung Horákovi steht“ („Keine Aufgabe der Richtung bewegt sich.“).
- **Was mit dem Befund geht:** bei einer stehenden Richtung **Öffnen**: hat die Richtung wartende Aufgaben, öffnet es
  **Wartet auf Bearbeitung** dieser Richtung, sonst das Gespräch mit dem Agenten der Richtung. Den Agenten auf die
  Richtung ansetzen lässt sich auch von der Richtung aus ([S4.3.3](S4-research-from-the-app.md#S4.3.3)). Bei leerer
  Warteschlange öffnet **Forschung öffnen** die Forschung im Terminal.
- **Grenzen:** im Umfang **Richtung** nur diese Richtung.
- **In der Forschung:** `strom run --research G…`, `strom task list --research G… --state waiting`, `strom run`.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows lines · research:1b3685e0 src/core/health.ts builtin lines (stuck = active && queued 0, lineOk), queue (open, parked, empty), stepsOf line-stuck, queue-empty (jen s aktivní linií) · stepsOf line-stuck action (waiting?research= / work?research=) · app:5591f0d7 src/ui/tree-health-ui.ts researchStepTarget (work → chat, open → open), healthStepParts line-stuck (target.link === 'work' ? actWork : actOpen → vždy actOpen), queue-empty actResearch · strings.ts health.srcLinesValue, stepLineStuck, stepQueueEmpty, actOpen, actResearch -->

<a id="A5.12.4"></a>
### A5.12.4 Strom-Korrekturen

Sammelkorrekturen der Daten, die die Forschung nach einer neuen Version von Strom anbietet: was frühere Versionen in
der Forschung hinterließen und die neue anders macht.

- **Was sie sucht:** Korrekturen, über die noch nicht entschieden ist und die in der Forschung etwas finden. Die
  Schritte kommen zuerst bei Korrekturen, die Scans nicht erneut lesen, dann nach der Zahl des Gefundenen.
- **Beispiel:** die Zeile „2 warten“, der Schritt „2 Strom-Korrekturen warten“ („Korrekturen der Stammbaumdaten, die
  die Forschung anbietet.“).
- **Was mit dem Befund geht:** **Korrektur starten** öffnet das Fenster **Baumkorrekturen**. Eine Korrektur lässt sich
  ausführen, unverändert belassen oder später entscheiden; Bestätigung und Rückgängigmachen geschehen in der Forschung.
- **Grenzen:** berechnet wird immer die ganze Forschung. Eine Korrektur, die Scans erneut liest, verbraucht das
  Abonnement.
- **In der Forschung:** `strom fixes show …`, `strom fixes run …`, `strom fixes decline …`, `strom fixes undo …`.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows fixes (wholeTree) · src/ui/tree-health-ui.ts runHealthResearchStep fixes → showResearchFixesDialog · src/ui/research-fixes-ui.ts · strings.ts research.fixes.title, intro · research:1b3685e0 src/core/health.ts builtin fixes (state pending && count > 0), stepsOf fix (paid až po zdarma, count sestupně) · src/commands/fixchecks.ts paid („readers read again“) · help: strom help fixes -->

<a id="A5.12.5"></a>
### A5.12.5 Abgleich mit Originalen

Überwacht Zitate originaler Quellen, nach denen sich der Eintrag nicht wiederfinden lässt.

- **Was sie sucht:** ein Zitat einer Quelle in der Form eines Originals, das keine Seite oder kein Bild hat. Die Zeile
  zählt beides getrennt.
- **Beispiel:** die Taufe von Josef Horák zitiert die Matrik von Lhota ohne Seite. Die Zeile „1 Zitat ohne Seite ·
  3 ohne Bild“.
- **Was mit dem Befund geht:** Seite oder Bild im Zitat ergänzen ([A3.2](A3-evidence-in-the-app.md#A3.2)). Einen
  Schritt gibt sie nicht; den Abgleich einer Richtung gibt [A5.12.1](#A5.12.1).
- **In der Forschung:** `strom health` („Zitate von Originalen: …“); KI-Prüfung **Quellen** ([A5.13.6](#A5.13.6)).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows originals (citations.noPage + noImage) · research:1b3685e0 src/core/health.ts builtin citations (jen form original) · assets/lang/cs.json ui.health.citations · strings.ts health.srcOriginalsValue -->

<a id="A5.12.6"></a>
### A5.12.6 Entscheidungen

Zählt, was in der Forschung auf die Entscheidung eines Menschen wartet.

- **Was sie sucht:** Einträge des Abschnitts der Entscheidungen in **Wartet auf Bearbeitung**: Hypothesen,
  Widersprüche und Importe, die die Forschung nicht allein entscheidet ([R6.3](R6-awaiting-action.md#R6.3)).
- **Beispiel:** zwei Hypothesen über den Vater von Marie Vlková und ein Widerspruch im Datum einer Hochzeit. Die Zeile
  „3 warten“, der Schritt „3 Sachen warten auf eine Entscheidung“.
- **Was mit dem Befund geht:** **Öffnen** öffnet **Wartet auf Bearbeitung** der Forschung, wo entschieden wird
  ([S4.4](S4-research-from-the-app.md#S4.4), [R10.3.1](R10-people-and-hypotheses.md#R10.3.1)).
- **In der Forschung:** `strom status`.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows decide · research:1b3685e0 src/core/health.ts builtin decide (waitingFor section decide po druzích), stepsOf decide · strings.ts health.srcDecideValue, stepDecide, stepDecideWhy -->

<a id="A5.12.7"></a>
### A5.12.7 Enden der Zweige

Sucht Personen am Ende eines Zweigs, bei denen noch nicht gesucht wurde und für die die Forschung keinen nächsten
Schritt geplant hat.

- **Was sie sucht:** ein Zweigende mit dem Stand **Noch nicht gesucht**, **Keine bekannten Matriken des Ortes** oder
  **Geburtsort unbekannt** und ohne nächsten Schritt ([S3.3](S3-what-the-research-knows.md#S3.3)), bei Personen des
  Umfangs.
- **Beispiel:** der Vater von Marie Vlková fehlt, und seine Einträge wurden nicht gesucht. Die Zeile „6 nicht
  durchsucht“, der Schritt „6 Zweigenden nicht durchsucht“ („Personen am Ende eines Zweigs, deren Einträge noch nicht
  gesucht wurden.“).
- **Was mit dem Befund geht:** **Neue Richtung** öffnet die Forschung im Terminal
  ([S4.5](S4-research-from-the-app.md#S4.5)). Eine Richtung für ein Zweigende lässt sich auch in der App anlegen
  ([S4.3.1](S4-research-from-the-app.md#S4.3.1)). Wo zu suchen ist, schlägt die KI-Prüfung **Wo weitersuchen** vor
  ([A5.13.1](#A5.13.1)).
- **In der Forschung:** `strom edge`; `strom health` nennt höchstens 8 Personen.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows edges · research:1b3685e0 src/core/health.ts builtin edgePeople (end unsearched, no-books, no-place, next none, inScope), EDGE_PEOPLE_MAX 50 · src/commands/health.ts edges.people.slice(0, 8) · stepsOf edge action open · app:5591f0d7 src/ui/tree-health-ui.ts researchStepTarget (open → odkaz open), healthStepParts edge actNewLine · strings.ts health.srcEdgesValue, stepEdge, stepEdgeWhy, actNewLine, tree end.unsearched, noBooks, noPlace -->

<a id="A5.12.8"></a>
### A5.12.8 Material und Stapel

Zählt Material aus der App oder vom Telefon, das noch niemand einer Person zugeordnet hat.

- **Was sie sucht:** aus der App oder vom Telefon gesendete Dateien im Stand neu (nicht zurückgezogen) und unsortierte
  Teile von Stapeln ([R11.4](R11-material-from-the-user.md#R11.4)). Der Schritt nimmt die größere der beiden Zahlen.
- **Beispiel:** vier Fotos von Grabsteinen der Horáks, vom Telefon gesendet. Die Zeile „0 unsortiert in Stapeln ·
  4 ohne Person“, der Schritt „4 Materialien nicht sortiert“ („Dateien und Stapel ohne Person.“).
- **Was mit dem Befund geht:** **Materialien öffnen** ([A3.5](A3-evidence-in-the-app.md#A3.5)) und zuordnen, oder
  vom Agenten sortieren lassen.
- **Grenzen:** berechnet wird immer die ganze Forschung.
- **In der Forschung:** `strom input list`.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows material (wholeTree) · research:1b3685e0 src/core/originals.ts materialWaiting (state new, ne retracted, from app/phone), src/core/health.ts batches, stepsOf material (max(unlinked, unsorted)) · strings.ts health.srcMaterialValue, stepMaterial, stepMaterialWhy, actMaterials -->

<a id="A5.12.9"></a>
### A5.12.9 Konsistenz der Forschung

Das Ergebnis der eigenen Prüfung der Forschung `strom check` ([R5](R5-conflicts.md)).

- **Was sie sucht:** Einträge der Forschung, die nicht zusammenpassen. Die Zeile gibt Fehler und Warnungen aus; ein
  Befund ist es nur bei einem Fehler.
- **Beispiel:** ein Ereignis verweist auf eine Quelle, die es in der Forschung nicht gibt. Die Zeile „1 Fehler,
  2 Warnungen“, der Schritt „Konsistenz der Forschung: 1 Problem“ („Die eigene Prüfung der Forschung fand Einträge, die
  nicht zusammenpassen.“).
- **Was mit dem Befund geht:** **Forschung öffnen** öffnet die Forschung im Terminal; `strom check` gibt aus, was und
  wo.
- **Grenzen:** berechnet wird immer die ganze Forschung. In der Reihenfolge der Forschung ist der Schritt der erste.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows consistency (found jen !ok nebo errors > 0, wholeTree) · research:1b3685e0 src/core/health.ts checkPart (errors level error, warnings warn), stepsOf check první · strings.ts health.srcConsistencyValue, stepCheck, stepCheckWhy -->

<a id="A5.12.10"></a>
### A5.12.10 Wachstum des Stammbaums

Zeigt, was in der Forschung in den letzten 30 Tagen hinzukam. Es ist nie ein Befund und gibt keinen Schritt.

- **Beispiel:** „in 30 Tagen +12 Personen, +40 Angaben, +9 Quellen“.
- **Grenzen:** berechnet wird immer die ganze Forschung.
- **In der Forschung:** `strom health` („In 30 Tagen hinzugekommen: …“).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: app:5591f0d7 src/research-health.ts researchHealthRows growth (vždy ok, wholeTree) · research:1b3685e0 src/core/health.ts growthOf (days 30) · strings.ts health.srcGrowthValue -->

<a id="A5.13"></a>
## A5.13 Was jede KI-Prüfung tut

Die KI-Prüfungen ([A5.1.6](#A5.1.6)) macht der Agent der Forschung. Er liest die Daten der Forschung und schreibt nur
Befunde mit Beleg; über jeden entscheidet ein Mensch ([A5.1.8](#A5.1.8)).

- **Wer und wann:** **Prüfung starten** gibt der Forschung eine Aufgabe am Anfang der Warteschlange. Den Agenten
  startet es nicht: die Aufgabe macht die nächste Sitzung des Agenten, gestartet im Terminal (`strom run`,
  [R7.1](R7-when-the-agent-works.md#R7.1)) oder aus der App über **An der Warteschlange arbeiten…**
  ([S4.2.3](S4-research-from-the-app.md#S4.2.3)). Die Arbeit des Agenten verbraucht das KI-Abonnement
  ([R7.6](R7-when-the-agent-works.md#R7.6)).
- **Wie lange:** die Schätzung je 100 Personen des Umfangs steht bei jeder Prüfung unten; eine Prüfung dauert
  mindestens 3–5 Min. Die Schätzung der Sitzungen teilt die obere Grenze durch die Zeit einer Sitzung (Vorgabe
  60 Min., [R7.2](R7-when-the-agent-works.md#R7.2)). Prüfungen, die eine Sitzung nicht schafft, macht die nächste
  Sitzung fertig; durchgegangene Prüfungen werden nicht wiederholt.
- **In Teilen:** der Agent geht die Prüfungen in der Reihenfolge G, A, B, C, D, H, I, L, E, F, J, K durch. Einen
  Umfang mit mehr als 200 Personen geht er nach Richtungen und Personen durch, die älteste Generation zuerst. Mit **Nur,
  was sich seit … geändert hat** bekommt er nur die Einträge, die seit der letzten KI-Prüfung desselben Umfangs
  geändert wurden.
- **Was der Agent darf:** die Forschung mit `strom`-Befehlen lesen (Personen, Familien, Quellen, Erzählungen, Orte,
  Häuser, `strom find`, `strom edge`, `strom check`). Schreiben darf er nur Befunde, durchgegangene Prüfungen, die
  Übersicht und die Reihenfolge der Schritte.
- **Was der Agent nicht darf:** in der Sitzung der Prüfung etwas hinzufügen, ändern, widerrufen oder zusammenführen.
  Was falsch aussieht, ist ein Befund, keine Korrektur. Einen Wert, den der Benutzer eingetragen oder bestätigt hat
  oder der aus einem Stammbaum kam, schlägt er nur vor (**nur ein Vorschlag**).
- **Befund:** ein Problem mit den Einträgen und einem wörtlichen Beleg, was falsch ist, und ein Vorschlag zur
  Korrektur in einem Satz in der Sprache der Forschung, Schätzung 5–15 Min. Im ganzen Lauf höchstens 30 Befunde; G und
  A haben Vorrang. Einen abgelehnten Befund schreibt der Agent nicht erneut.
- **Ergebnis:** **KI-Befunde** des Berichts, **Stammbaum-Überblick → Datenqualität**, Terminal `strom health show C…`
  und `strom audit list` ([A5.9.1](#A5.9.1)). Ein angenommener Befund ist eine Aufgabe der Warteschlange; die Korrektur
  macht dann der Agent mit den üblichen Befehlen, mit Verlauf und umkehrbar.
- **Prüft der Code:** ein Befund nur in der Sitzung der Aufgabe der Prüfung, nur zu den beauftragten Prüfungen, mit
  Beleg; höchstens 30; ein abgelehnter oder angenommener Befund entsteht nicht erneut; entscheiden darf nur ein Mensch.
- **Nur Methodik:** das Verbot, in der Sitzung der Prüfung in die Forschung zu schreiben, **nur ein Vorschlag** bei
  Werten des Benutzers und eines Stammbaums, die Reihenfolge der Prüfungen und der Vorrang von G und A.
- **Bedienung:** Wahl **Stammbaum-Prüfung** › **KI-Prüfungen** · Terminal `strom health --ai`, `strom audit`.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md (Rules: Read only, proof, --suggest-only, at most 30, G a A first, one finding one problem, dismissed; Reading the tree) · src/core/audit.ts AUDIT_MAX 30, startRun (task enrich, queueAt next, origin health:C…), addFinding (audit.no-run, audit.type, proof, audit.dismissed, audit.accepted, audit.limit), checked, decide · src/brief/audit.ts PEOPLE_NAMED 200, checkText (gone through, --minutes 5-15, --severity), peopleText (changedSince), dismissed.slice(-100), closing · src/core/health.ts AUDIT_ORDER, AUDIT_CATALOG per100, LEAST [3, 5], estimate (sessions = ceil(hi / run.minutes), DEFAULT_RUN_MINUTES 60) · src/core/live.ts POST /health · assets/lang/cs.json ui.health.ai.queued · app:5591f0d7 strings.ts health.aiNote -->

<a id="A5.13.1"></a>
### A5.13.1 G · Wo weitersuchen

An Enden der Zweige und stehenden Richtungen schlägt sie eine konkrete Quelle für Ort und Zeit vor.

- **Was sie sucht:** nach den Zuständigkeiten der Orte, den Büchern der Forschung (`strom recordset list`), den
  Lektionen, früheren Suchen und den Archiven, die Strom kennt, ein Matrikenbuch, eine Pfarrei, ein Archiv, eine
  Volkszählung oder ein Grundbuch. Was die Forschung nicht weiß (für den Ort kennt sie keine Matrik), sagt sie, und es
  herauszufinden ist der Vorschlag zur Korrektur.
- **Beispiel:** „Vater von Marie Vlková: Geburt um 1835 in Lhota; Lhota gehörte zur Pfarrei Dolní Lhota, die Matrik N
  1830–1850 ist in den Büchern der Forschung. Vorschlag: sie durchsuchen.“
- **Vorgabe:** empfohlen; etwa 2–4 Min. je 100 Personen.
- **In der Forschung:** Enden der Zweige `strom edge` ([A5.12.7](#A5.12.7)); ein angenommener Befund ist eine Aufgabe
  der Suche.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md G · src/core/health.ts AUDIT_CATALOG G per100 [2, 4] · app:5591f0d7 src/research-health-ai.ts HEALTH_AI_CATALOG · strings.ts health.aiTypes.G -->

<a id="A5.13.2"></a>
### A5.13.2 A · Erzählungen und Notizen

Vergleicht Erzählungen und Notizen mit den Angaben.

- **Was sie sucht:** eine Erzählung, die auf keiner Angabe steht; eine Erzählung oder Notiz, die etwas anderes sagt als
  die Angaben (ein anderes Jahr, einen anderen Ort, einen anderen Partner); eine Notiz, die verspricht, was es in der
  Forschung nicht gibt.
- **Beispiel:** die Erzählung von Jan Horák sagt „er wurde in Lhota geboren“, die Angabe der Geburt hat Dolní Lhota.
- **Vorgabe:** empfohlen; etwa 1–3 Min. je 100 Personen.
- **In der Forschung:** `strom story show P…`; eine Erzählung behält ihre Quellen
  ([R3.9](R3-verification-and-citation.md#R3.9)).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md A · src/core/health.ts AUDIT_CATALOG A per100 [1, 3] -->

<a id="A5.13.3"></a>
### A5.13.3 B · Hypothesen und Widersprüche

Sucht offene Fragen, die die Daten schon entschieden haben.

- **Was sie sucht:** eine offene Hypothese oder einen Widerspruch, den die Einträge schon entscheiden (der Befund
  nennt, welche); eine Aufgabe, die wartet, obwohl ihr Ziel anderswo erfüllt ist.
- **Beispiel:** die Hypothese „Marie Vlková ist die Tochter von Josef Vlk“ ist offen, aber ein neuer Eintrag der
  Hochzeit nennt ihn als Vater.
- **Vorgabe:** empfohlen; etwa 1–2 Min. je 100 Personen.
- **In der Forschung:** Entscheidungen ([R6.3](R6-awaiting-action.md#R6.3)), Hypothesen
  ([R10.3](R10-people-and-hypotheses.md#R10.3)), Widersprüche ([R5](R5-conflicts.md)). Ein angenommener Befund ist
  eine Aufgabe; über die Hypothese entscheidet dann, wem die Wahl **Wer die Hypothesen entscheidet** das überlässt
  ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md B · src/core/health.ts AUDIT_CATALOG B per100 [1, 2] -->

<a id="A5.13.4"></a>
### A5.13.4 C · Unvollständige Übernahme

Sucht, was nach einer Übernahme oder einem Import halb geblieben ist.

- **Was sie sucht:** Einträge einer Übernahme oder eines Imports, die immer noch als übernommen markiert sind; Dateien
  der Eingaben mit Teilen, die niemand durchgegangen ist; Notizen mit Nummern von Einträgen, die es nicht gibt.
- **Beispiel:** in einem Stapel Fotos der Horáks sind 3 Bilder nicht durchgegangen geblieben.
- **Vorgabe:** empfohlen; etwa 0,5–1,5 Min. je 100 Personen.
- **In der Forschung:** `strom input list`; Material und Stapel ([R11.4](R11-material-from-the-user.md#R11.4)).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md C · src/core/health.ts AUDIT_CATALOG C per100 [0.5, 1.5] -->

<a id="A5.13.5"></a>
### A5.13.5 D · Orte

Sucht Orte, die nicht stimmen.

- **Was sie sucht:** einen Ort, verschieden geschrieben; einen Ort, der in einer anderen Pfarrei oder Herrschaft
  eingetragen ist, als seine Einträge zeigen.
- **Beispiel:** „Lhota“ und „Lhota u Dolní Lhoty“ bei Taufen derselben Familie sind wohl ein Ort.
- **Vorgabe:** empfohlen; etwa 1–2 Min. je 100 Personen.
- **In der Forschung:** `strom place show`; Orte der Forschung ([R4](R4-places.md)). Lagen auf der Karte zählt die
  eingebaute Prüfung **Zu bestimmende Orte** ([A5.11.6](#A5.11.6)).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md D · src/core/health.ts AUDIT_CATALOG D per100 [1, 2] -->

<a id="A5.13.6"></a>
### A5.13.6 H · Quellen

Prüft, womit die Angaben belegt sind.

- **Was sie sucht:** eine Angabe ohne Quelle; ein Zitat ohne Seite oder Bild; eine Quelle aus einer anderen Pfarrei als
  der Ort ihres Ereignisses.
- **Beispiel:** der Tod von Jan Horák in Lhota zitiert die Matrik einer anderen Pfarrei.
- **Vorgabe:** empfohlen; etwa 1–3 Min. je 100 Personen.
- **In der Forschung:** `strom source show S…`; Zitate ohne Seite und Bild zählt auch die Zeile **Abgleich mit
  Originalen** ([A5.12.5](#A5.12.5)), Personen ohne Quelle die Prüfung **Vollständigkeit und Belege**
  ([A5.11.2](#A5.11.2)).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md H · src/core/health.ts AUDIT_CATALOG H per100 [1, 3] -->

<a id="A5.13.7"></a>
### A5.13.7 I · Namen im Geschlecht

Sucht Vor- und Nachnamen, die im Geschlecht uneinheitlich geschrieben sind.

- **Was sie sucht:** Varianten eines Namens, weibliche Formen, eine Beschreibung statt eines Namens. Jeder Befund ist
  nur ein Vorschlag; die Werte ändern sich nicht.
- **Beispiel:** „Horáková“ bei einer Schwester und „Horák“ bei der anderen, aus einer Familie.
- **Vorgabe:** empfohlen; etwa 0,5–1,5 Min. je 100 Personen.
- **In der Forschung:** die Namen einer Person ([R10.5](R10-people-and-hypotheses.md#R10.5)); Namensschreibweisen des
  Stammbaums ([A4.7](A4-surnames-and-families.md#A4.7)).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md I (--suggest-only) · src/core/health.ts AUDIT_CATALOG I per100 [0.5, 1.5] · app:5591f0d7 strings.ts health.aiTypes.I -->

<a id="A5.13.8"></a>
### A5.13.8 L · Häuser

Prüft die Häuser der Forschung.

- **Was sie sucht:** eine Person im Haus ohne Quelle; ein Haus ohne Lage; Bewohner eines Hauses, die sich darin zu
  einer unmöglichen Zeit überschneiden.
- **Beispiel:** Josef Horák wohnt 1850–1870 in Lhota čp. 12, und keine Quelle sagt das.
- **Vorgabe:** empfohlen, nur in einem Stammbaum mit Hausnummern; etwa 1–2 Min. je 100 Personen.
- **In der Forschung:** `strom house show`; Häuser ([S10](S10-houses.md)); Prüfungen der Häuser in der App
  [A5.10](#A5.10).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)
- **Ab Forschung 1.45.0:** eine Aufgabe aus einem angenommenen Befund zählt zu den Häusern und steht in der
  **Warteschlange** der App unter **Häuser** (App 3.40.0). <!-- zdroj: research:54b8a35f (nález L → kind house) · app:5b27feee (skupina z taskKind) · CHANGELOG.cs.md 3.40.0, výzkum 1.45.0 -->

<!-- zdroj: research:1b3685e0 assets/method/audit.md L (i „a house with no position“) · src/core/health.ts AUDIT_CATALOG L per100 [1, 2], houses · app:5591f0d7 src/research-health-ai.ts HEALTH_AI_CATALOG L houses · strings.ts health.aiTypes.L (bez domu bez polohy) -->

<a id="A5.13.9"></a>
### A5.13.9 E · Mögliche Dubletten

Sucht Paare von Personen, die eine Person sein können und die die Datenprüfung nicht sieht.

- **Was sie sucht:** Namensvarianten und lateinische oder deutsche Formen. Jedes Paar vergleicht der Agent mit
  `strom person compare`, bevor er einen Befund schreibt.
- **Beispiel:** „Joannes Horak“ und „Jan Horák“ mit demselben Geburtsjahr und denselben Eltern.
- **Vorgabe:** **aufwendig**, wird nicht von selbst angekreuzt; etwa 4–8 Min. je 100 Personen.
- **In der Forschung:** mögliche Dubletten in der App [A5.6](#A5.6); Identifizierung von Personen
  [R10](R10-people-and-hypotheses.md).
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md E · src/core/health.ts AUDIT_CATALOG E heavy, per100 [4, 8] -->

<a id="A5.13.10"></a>
### A5.13.10 F · Zitat gegen Abschrift

Vergleicht eine Angabe mit der Abschrift des zitierten Eintrags.

- **Was sie sucht:** eine Angabe, deren zitierter Eintrag laut Abschrift von einer anderen Person oder einem anderen
  Jahr spricht. Mit dem Bild vergleicht sie nicht; das ist der Abgleich
  ([S7](S7-reliability-and-verification.md)).
- **Beispiel:** die Geburt von Anna Horáková 1864 zitiert einen Eintrag, dessen Abschrift auf Anna Vlková 1846 lautet.
- **Vorgabe:** **aufwendig**, wird nicht von selbst angekreuzt; etwa 4–8 Min. je 100 Personen.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md F · src/core/health.ts AUDIT_CATALOG F heavy, per100 [4, 8] -->

<a id="A5.13.11"></a>
### A5.13.11 J · Familien und Lücken

Sucht in Familien, was auf ein fehlendes Kind oder einen falschen Eintrag deutet.

- **Was sie sucht:** eine ungewöhnliche Lücke zwischen den Taufen der Kinder (ein Kind zum Nachsuchen); zwei
  Geschwister gleichen Namens ohne den Tod des älteren; eine Hochzeit nach der Geburt der Kinder ohne Legitimation.
- **Beispiel:** zwischen den Taufen der Kinder von Jan Horák und Marie Vlková liegt eine Lücke 1858–1866.
- **Vorgabe:** **aufwendig**, wird nicht von selbst angekreuzt; etwa 3–6 Min. je 100 Personen.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md J · src/core/health.ts AUDIT_CATALOG J heavy, per100 [3, 6] -->

<a id="A5.13.12"></a>
### A5.13.12 K · Lebenslauf und Zeit

Sucht in den Texten, was dem Leben einer Person widerspricht.

- **Was sie sucht:** nur, was die Texte sagen: einen Zeugen oder Paten, der nach seinem Tod eingetragen ist, einen
  Wohnort in der Abschrift gegen die Angaben.
- **Beispiel:** Jan Horák ist 1885 Pate, starb aber 1880.
- **Vorgabe:** **aufwendig**, wird nicht von selbst angekreuzt; etwa 3–6 Min. je 100 Personen.
- **Gilt seit:** App 3.33.0 (Forschung 1.38.0)

<!-- zdroj: research:1b3685e0 assets/method/audit.md K · src/core/health.ts AUDIT_CATALOG K heavy, per100 [3, 6] -->
