<a id="R5"></a>
# R5 Widersprüche

Wie in der Forschung ein Widerspruch entsteht, wer ihn entscheidet, was der Agent nicht überschreiben darf und wo ein
Widerspruch gezeigt und entschieden wird. Beschrieben werden die Forschung 1.25.2 und die Strom-App 3.21.2.

<a id="R5.1"></a>
## R5.1 Ein Widerspruch hält fest, dass die Quellen nicht übereinstimmen

Wenn sich Einträge über eine Person unterscheiden (Name, Datum, Alter), wählt der Agent nicht stillschweigend einen
von ihnen. Er erfasst einen Widerspruch: beide Aussagen mit ihren Quellen und die Frage, die zu entscheiden ist. Der
Widerspruch bleibt offen, bis ihn jemand mit Begründung entscheidet ([R5.3](#R5.3)).

- **Grenzen:**
  - ein Widerspruch hat mindestens 2 Aussagen und betrifft mindestens eine Person oder einen anderen Eintrag;
  - die betroffene Angabe wird mit einem GEDCOM-Kennzeichen erfasst (BIRT, DEAT, NAME, SEX…). Die App zeigt den
    Widerspruch dann bei dieser Angabe;
  - ein Widerspruch entsteht auch, wenn sich zwei unabhängige Lesungen derselben Zelle unterscheiden (siehe
    [R3](R3-verification-and-citation.md));
  - was den Widerspruch entscheiden würde, wird als Aufgabe zum Widerspruch erfasst;
  - einen offenen Widerspruch bei einer Person mit belegten Angaben meldet die Prüfung des Stammbaums als Warnung.
- **Bedienung:** Terminal: `strom conflict add "<Frage>" --about P… --fact BIRT --claim "S…: …" --claim "S…: …"`,
  `strom conflict list [--about P…] [--all]`, `strom conflict show X…`, Aufgabe zum Widerspruch `strom task add … --about X…`,
  Prüfung `strom check`.
- **Gilt seit:** Forschung 1.0.0

<!-- zdroj: research:assets/method/recording.md:69-85 · assets/method/core.md:38-41 „Nothing is deleted“ · assets/method/verify.md:11-12 · src/commands/analysis.ts:470-512 conflict add, :601 list, :626 show · src/core/check.ts:98 open-conflict -->

<a id="R5.1.1"></a>
### R5.1.1 Andere Eltern bedeuten zwei Personen, keinen Widerspruch

Zwei Einträge, die demselben Namen andere Eltern geben (eine andere Mutter), beschreiben **zwei Personen**. Das gilt
auch im selben Haus und beim selben Namen des Vaters. Der Unterschied wird nicht mit einem Fehler des Schreibers
erklärt und nicht nach der Mehrheit der Einträge entschieden.

- **Grenzen:** „Ist es dieselbe Frau?“ ist eine Hypothese, kein Widerspruch. Eine Person mit einem Widerspruch ist es
  erst, wenn das ein anderer Eintrag belegt. Erfundenes Beispiel: zwei Taufen einer Marie Vlková in derselben
  Gemeinde, einmal mit der Mutter Horáková, einmal mit einer anderen Mutter. Das sind zwei Maries und eine Hypothese,
  ob es eine ist.
- **Bedienung:** Terminal: `strom hypothesis add`.
- **Gilt seit:** Forschung 1.0.0

<!-- zdroj: research:assets/method/core.md:15-22 „A namesake is not your person“ · assets/method/recording.md:74-76 -->

<a id="R5.2"></a>
## R5.2 Eine Änderung aus der App an einer durch einen Eintrag belegten Angabe

Änderungen aus der Strom-App erfasst die Forschung so, dass nichts verschwindet, worauf sie sich stützt. Bis Forschung
1.46.0 überschreibt die Änderung einer Angabe, die ein Eintrag belegt hat, die Angabe nicht, und es entsteht ein
Widerspruch zwischen dem Wert aus der App und dem Wert der Forschung. In einer neueren Forschung gilt die Änderung
sofort, und ein Widerspruch entsteht nur in den aufgezählten Fällen (unten).

- **Grenzen:** was mit einer Änderung aus der App geschieht:
  1. eine neue Angabe oder Person: sie wird als **Hinweis** mit der Quelle „Änderungen in der Strom-App (…)“
     erfasst;
  2. Änderung einer Angabe, die kein Eintrag belegt: die Angabe wird berichtigt (mit Grund);
  3. Präzisierung einer durch einen Eintrag belegten Angabe (ein Ort, wo keiner war, ein Tag zum Jahr, ein genauerer
     Ort): sie wird der Angabe hinzugefügt, ohne Widerspruch;
  4. eine andere Änderung einer durch einen Eintrag belegten Angabe: bis Forschung 1.46.0 **Widerspruch**, in einer
     neueren gilt die Änderung. Ebenso beim Namen, beim Titel vor und nach dem Namen und beim Geschlecht;
  5. ein Kind, das anderen Eltern zugeordnet wurde als denen, bei denen die Forschung es als geboren führt: immer ein
     Widerspruch „Eltern“;
  6. eine Person, die in einer Kopie der App entfernt und inzwischen anderswo geändert wurde (in einer anderen Kopie
     oder in der Forschung): ein Widerspruch, ob sie im Stammbaum bleibt;
  7. eine in der App gelöschte Angabe, Verbindung oder Person: die Forschung zieht sie zurück oder fragt, ob sie zu
     entfernen ist ([S2.6](S2-edits-from-the-app.md#S2.6));
  8. ein Fenster der App, das einen neueren Wert nicht geladen hat, sendet einen anderen: ein Widerspruch mit beiden
     Werten, der neuere wird nicht überschrieben. Die übrigen Änderungen des Fensters werden geschrieben.
- Eine durch einen Eintrag belegte Angabe ist eine Angabe im Zustand **Belegt** oder **Wahrscheinlich**, die eine
  andere Quelle zitiert als einen Stammbaum, die Familienüberlieferung oder einen eigenen Text des Autors.
- Bis zur Entscheidung bleibt in der App der Wert aus der App, die Forschung hat an dieser Stelle ihren eigenen.
- Dieselbe Änderung, erneut gesendet, legt keinen neuen Widerspruch an. Eine anders geänderte Änderung überschreibt
  nur die Seite der App im offenen Widerspruch, wenn sie aus dem Fenster kommt, das seinen Wert darin kennt; ein
  anderes Fenster mit einem anderen Wert legt einen eigenen Widerspruch an.
- **Ab einer Forschung neuer als 1.46.0:** eine Änderung aus der App gilt sofort, auch bei einer durch einen Eintrag
  belegten Angabe. Die ursprüngliche Angabe wird samt Quelle beiseitegelegt und lässt sich zurückholen
  (`strom sync undo I…`).
  - **Eine Frage bleibt, wenn:**
    - die Forschung die Angabe seit der letzten Übergabe selbst geändert hat;
    - ein Mensch in der App eine durch einen Eintrag belegte Angabe gelöscht hat;
    - in der Änderung ein Teil der Angabe fehlt (Datum, Ort, Beschreibung) und nicht zu erkennen ist, dass ein Mensch
      ihn entfernt hat: die Datei stammt aus einer App älter als 3.41.0 oder nennt keine Version, oder dieser Teil
      fehlt bei allen Angaben derselben Art;
    - die Forschung inzwischen daneben eine weitere Geburt, Taufe, einen Tod, ein Begräbnis, eine Einäscherung,
      Trauung oder Scheidung geschrieben hat.
  - **Nicht als Änderung zählen** eine nur andere Schreibform und in die Notiz verschobene Wörter.
  - Eine in der App gelöschte Angabe, zu deren Änderung schon eine Frage wartet, hat eine Frage, nicht zwei.
  - **Ältere offene Fragen,** die nach diesen Regeln nicht entstünden, schließt die Forschung beim ersten Start
    selbst. Vorher macht sie eine Sicherung; geht das nicht, schließt sie nichts und versucht es beim nächsten Mal.
    Eine Frage, bei der in der Änderung nur Datum, Ort oder Beschreibung fehlt, bleibt offen. Zurück:
    `strom fixes undo app-edits`.
- **Bedienung:** App: nach dem Senden **Geschrieben, N Widersprüche zu entscheiden** und **Anzeigen**. Terminal: die
  Ausgabe von `strom sync` sagt bei jeder Änderung **ein Widerspruch zum Entscheiden (die Forschung hat es aus einem
  Eintrag)** oder **ein Widerspruch zum Entscheiden (die Forschung hat andere Eltern)**. Das Senden lässt sich
  zurücknehmen: `strom sync undo I…`.
- **Gilt seit:** Forschung 1.5.0. Präzisierung ohne Widerspruch und Widerspruch der Eltern seit 1.12.0, Widerspruch
  einer entfernten Person seit 1.20.0, die Punkte 7 und 8 und der eigene Widerspruch eines anderen Fensters in einer
  Forschung neuer als 1.45.0.

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 · research:src/core/sync.ts:1-19, recordBacked :2238, výběr akce :2406-2520 (refine :2511, addsTo :3475), parentsConflict :2848, openConflict :3486, conflictOfEdit :4888 · src/core/conflicts.ts:19 isEditConflict · cs.json ui.sync.do.conflict, ui.sync.do.parents, ui.sync.do.refine, ui.sync.source.app.day · app:strings.ts sync.flyConflict, sync.showConflicts, sync.writtenConflictsSub · CHANGELOG.cs.md 1.20.0 · research:c8d30936, 01301cbd, bb64db20, b0f1f301, a93df659, f985f54d, 466566ba, 84946a33, acd382c5, b113e568, da48a5c6 src/core/sync.ts sameFactShapes -->

<a id="R5.2.1"></a>
### R5.2.1 Wenn die Änderung aus der App gilt

Eine Option des Stammbaums bestimmt, was mit der Änderung einer durch einen Eintrag belegten Angabe geschieht:

- **ein Widerspruch zum Entscheiden** (Standard): die Forschung hält den Wert aus dem Eintrag und legt einen
  Widerspruch an;
- **Die eigene Änderung gilt:** die Angabe aus dem Eintrag wird mit Grund zurückgezogen, und die Änderung gilt. Nichts
  wird gelöscht, es bleibt in der Historie.
- **Ab einer Forschung neuer als 1.46.0** gilt die Änderung aus der App auch ohne diese Option ([R5.2](#R5.2)). Die
  Option entscheidet dann nur über eine Angabe, die die Forschung inzwischen selbst geändert hat: **ein Widerspruch
  zum Entscheiden** fragt, **Die eigene Änderung gilt** nimmt die Änderung.
- **Grenzen:** das Strom-Archiv und eine Forschung, die auf ihren Agenten wartet, nehmen Änderungen aus der App immer
  als gültig. Der Widerspruch der Eltern und der Widerspruch einer entfernten Person entstehen auch dort.
- **Bedienung:** Terminal: `strom config set sync.edits conflict|user`. Die Option gilt für einen Stammbaum.
  **Die eigene Änderung gilt** darf nur der Mensch einschalten: der Stammbaum fragt „Sollen eigene Änderungen in der
  Strom-App vor dem gelten, was ein Eintrag sagt?“.
- **Gilt seit:** Forschung 1.5.0; Strom-Archiv und die Frage an den Menschen seit 1.12.0.

<!-- zdroj: research:v1.25.2 src/core/config.ts:283 sync.edits · src/commands/setup.ts:1163-1167 syncDecisions requireHuman · src/core/sync.ts:2283-2285 mirror · src/core/state.ts:44 actsAsArchive · cs.json ui.sync.mode.conflict, ui.sync.mode.user, ui.sync.edits.archive, ui.consent.edits.user · research:c8d30936 -->

<a id="R5.3"></a>
## R5.3 Wer einen Widerspruch entscheidet

Einen Widerspruch zwischen Quellen entscheidet der Agent, wenn die Quellen eine Schlussfolgerung zulassen. Ein
Widerspruch aus einer Änderung in der App wartet auf den Menschen. Im Strom-Archiv und in einer Forschung, die auf
ihren Agenten wartet, entscheidet alle Widersprüche der Mensch. Jede Entscheidung hat eine Schlussfolgerung und eine
Begründung: welcher Beleg welchen überwog.

- **Grenzen:**
  - eine Entscheidung ohne Schlussfolgerung oder ohne Begründung wird nicht erfasst;
  - bei der Entscheidung wird erfasst, wer entschieden hat: der Benutzer (Terminal ohne Agent, Link aus der App) oder
    der Agent (seine Sitzung). Aus dem Menü und aus dem Link endet die Begründung mit den Worten „(Entscheidung des
    Nutzers)“;
  - der Mensch kann auch einen Widerspruch zwischen Quellen entscheiden: er wählt die Aussage, die stimmt, oder
    schreibt eine eigene Schlussfolgerung;
  - ein entschiedener Widerspruch lässt sich nur mit Grund erneut entscheiden. Die frühere Entscheidung bleibt in der
    Notiz des Widerspruchs („früher vom Benutzer entschieden…“, „früher in der Forschung entschieden…“).
- **Bedienung:** Terminal: `strom conflict resolve X… --resolution "…" --reasoning "…"`, erneut mit `--reason "…"`.
  Wo im Menü und in der App entschieden wird: [R5.6](#R5.6).
- **Gilt seit:** Forschung 1.0.0. Die zweite Entscheidung nur mit Grund seit 1.6.0, die Erfassung, wer entschieden
  hat, seit 1.14.0.
- **Ab Forschung 1.26.0:**
  - einen Widerspruch aus einer Änderung entscheidet nur der Mensch. Dem Agenten lehnt die Forschung die Entscheidung
    ab, bis der Mensch sie ihm überlässt (`strom conflict leave X…`, in der App **Dem Agenten überlassen**);
    `strom conflict leave` ist nur für den Menschen;
  - Widersprüche aus Änderungen, die der Agent früher entschieden hat, öffnet die Korrektur `strom fixes
    show|run|undo edit-decisions` erneut. Die Entscheidung des Agenten bleibt in der Notiz des Widerspruchs, die
    Angaben ändern sich nicht. Die Korrektur startet nur der Mensch im Terminal, im Strom-Archiv gibt es sie nicht.
    Solange sie nicht gelaufen ist, weist `strom check` auf solche Widersprüche hin.
- **Ab Forschung 1.42.0 (App 3.37.0):** einen Widerspruch zwischen Quellen entscheidet der Mensch auch in der App:
  eine Angabe oder ein eigener Schluss und eine verpflichtende Begründung, erfasst wie aus dem Link
  ([R5.6.6](#R5.6.6)).

<!-- zdroj: research:assets/method/recording.md:76-78 · src/commands/analysis.ts:515-598 conflict resolve (by :561, poznámka „earlier decided“ :572-573, zápis :581) · src/core/conflicts.ts:105-113 againAllowed conflict.decided · src/core/conflicts.ts:27 conflictsToDecide · src/cli/context.ts:577 actor · cs.json ui.link.conflict.by, ui.conflict.earlier.* · 1.26.0: src/commands/analysis.ts:525, :572 conflict.users, :625 conflict leave (commit 1189532f) · src/commands/fixes.ts edit-decisions, strom check agent-decided-edit (commit 740e1893) -->

<a id="R5.3.1"></a>
### R5.3.1 Ein Widerspruch aus einer Änderung wird durch eine Seite entschieden

Ein Widerspruch aus einer Änderung in der App hat zwei Seiten: den Wert aus der App und den Wert der Forschung.
Entschieden wird durch die Wahl einer Seite.

- **Wert aus der App:** er wird in die Angabe geschrieben. Die Angabe aus dem Eintrag wird mit Grund zurückgezogen und
  bleibt in der Historie. Der Wert aus der App steht daneben als **Möglich**. Ein Hinweis wird direkt berichtigt.
- **Wert der Forschung:** die Angabe in der Forschung bleibt, wie sie ist. Die App bekommt den Wert der Forschung,
  wenn sie deren Fassung lädt (vorher wird eine Sicherung gespeichert).
- **Grenzen:** eine Schlussfolgerung, die genau mit dem Wert einer Seite übereinstimmt, gilt als Wahl dieser Seite.
  Eine Schlussfolgerung, die keiner Seite entspricht, schließt den Widerspruch, ändert aber die Angabe nicht; die
  Ausgabe sagt, wie der Wert aus der App zu übernehmen ist. Widerspruch der Eltern: der Wert aus der App verschiebt
  das Kind zu den Eltern aus der App.
- **Bedienung:** Terminal: `strom conflict resolve X… --take user|research --reasoning "…"`.
- **Gilt seit:** Forschung 1.12.0

<!-- zdroj: research:src/core/sync.ts:4771-4800 takeSide · src/commands/analysis.ts:543-550 (strana podle závěru), :596 ui.conflict.left · cs.json ui.conflict.left · app:strings.ts conflict.keepNote, conflict.takeNote -->

<a id="R5.4"></a>
## R5.4 Die Entscheidung des Menschen gilt

Was der Mensch entschieden hat (in der App, über einen Link aus ihr oder im Terminal), gilt. Der Agent entscheidet
es nur auf Grund einer Quelle erneut, die die Entscheidung noch nicht abgewogen hat, und mit Grund. Eine neue Lesung
desselben Eintrags ändert nichts.

- **Grenzen:**
  - abgewogene Quellen sind die Quellen aller Aussagen des Widerspruchs und beim Widerspruch aus einer Änderung auch
    die Quellen der geänderten Angabe;
  - dieselbe Regel gilt für einen neuen Widerspruch zur selben Angabe derselben Person: der Agent legt ihn nur mit
    einer neuen Quelle und einem Grund an;
  - eine einmal gewählte Seite lässt sich nicht erneut wählen, die Angabe ändern dann die Befehle für Angaben.
    Ausnahme: ob eine Person im Stammbaum bleibt, lässt sich in beide Richtungen erneut entscheiden;
  - eine Entscheidung des Agenten kann der Agent mit Grund erneut entscheiden, ohne neue Quelle.
- **Bedienung:** Terminal: `strom conflict resolve X… --resolution "…" --reasoning "…" --source S… --reason "<co
  nový záznam ukazuje>"`. Ohne neue Quelle lehnt strom ab und schlägt vor, den Menschen zu fragen.
- **Gilt seit:** Forschung 1.14.0

<!-- zdroj: research:src/core/conflicts.ts:89-98 weighedSources, :100-132 againAllowed (conflict.taken, conflict.user-decided) · src/commands/analysis.ts:495-509 conflict add · assets/method/recording.md:78-82 -->

<a id="R5.5"></a>
## R5.5 Was der Agent nicht überschreibt

Manches ist das Wort des Menschen. Der Agent überschreibt es nicht, auch wenn er etwas anderes findet. Den
Unterschied erfasst er daneben, oder er fragt.

- **Abschrift des Benutzers:** eine Abschrift eines Eintrags aus der App liest der Agent selbst blind. Übereinstimmung:
  eine Notiz bei der Quelle, dass auch die Forschung sie gelesen hat. Unterschied: ein Widerspruch mit beiden
  Lesungen. Die Abschrift des Benutzers wird nicht überschrieben und gilt nicht als belegt. Das ist eine Regel der
  Methodik des Agenten.
- **Freigegebene Erzählung:** nach der Freigabe durch den Menschen ist sie gesperrt. Eine neue Fassung erfasst der
  Agent daneben, und sie wartet auf den Menschen: anstelle der alten freigeben oder die alte behalten.
- **Lage eines Ortes von Hand:** eine von Hand gesetzte Lage wird nicht geändert. Wenn die Einträge etwas anderes
  sagen, erscheint in **Wartet auf Bearbeitung** die Frage **Widerspruch der Lage** ([R4.3](R4-places.md#R4.3)).
- **Entscheidung des Menschen in einem Widerspruch:** [R5.4](#R5.4).
- **Bedienung:** Terminal: `strom story approve P…`, `strom story discard P…`; Menü **Was wartet**.
- **Gilt seit:** Abschrift des Benutzers Forschung 1.12.0, freigegebene Erzählung 1.10.0, Lage von Hand 1.25.0.
- **Ab Forschung 1.26.0:** `strom story approve|discard` startet nur der Mensch. Dem Agenten lehnt die Forschung auch
  das Erfassen einer Erzählung gleich als freigegeben ab (`strom story set --final`).

<!-- zdroj: research:assets/method/verify.md:19-24 · src/commands/story.ts:94-96, :103 story approve, :121 story discard (1.26.0 person only, story.final) · src/core/placeid.ts:714 personsHand, :805-808 place.manual, :924 · app:strings.ts places.dialog.whoHand, places.waiting.kind.conflict -->

<a id="R5.6"></a>
## R5.6 Wo Widersprüche zu sehen sind und wo sie entschieden werden

In der App sind Widersprüche bei der Person und bei ihren Angaben zu sehen. Die Entscheidung wird aber immer in der
Forschung erfasst, auf dem Computer, auf dem die Forschung läuft. Die App öffnet die Forschung im Terminal, und dieses
fragt nach Bestätigung und Grund.

- **App – wo ein Widerspruch zu sehen ist:**
  - Menü der Person **Was die Forschung weiß** mit der Zahl der Widersprüche, im Dialog der Abschnitt **Widersprüche**
    (offene und entschiedene);
  - Forschungsbereich, Abschnitt **Was die Forschung weiß**: eine Zeile für jeden offenen Widerspruch;
  - beim Bearbeiten einer Person am Feld die Marke **Widerspruch ›**;
  - auf der Karte der Person eine Marke des Widerspruchs (eingeschaltet in **Auf der Karte zeigen → Widersprüchliche
    Quellen**).
- **App – Widerspruch aus einer Änderung:** eine Karte mit den Seiten **Aus der App** und **In der Forschung** und den
  Optionen **Wert aus der App behalten** und **Wert der Forschung übernehmen**. Die Option öffnet die Forschung.
  Außerhalb des Computers mit der Forschung sagt die Karte **Entschieden wird im Terminal auf dem Computer mit der
  Forschung: strom → Was wartet.**
- **App – Widerspruch zwischen Quellen:** „Hier widersprechen sich die Quellen; entschieden wird in der Forschung.“
  Optionen **In der Forschung entscheiden** (Terminal: **Was stimmt?**, eine Aussage oder **Etwas anderes (ich
  schreibe es)**, dann **Warum? (was entscheidet)**) und **Dem Agenten überlassen** (Gespräch mit dem Agenten; strom
  sagt vorher, dass der Agent mit dem Abonnement oder dem KI-Guthaben arbeitet). Im Strom-Archiv gibt es die Option
  **Dem Agenten überlassen** nicht.
- **Terminal:** Menü **Was wartet**, Gruppe **Widersprüche zu entscheiden**, die ältesten zuerst. Optionen **Der Wert
  aus der Strom-App gilt**, **Der Wert der Forschung gilt** (im Archiv **Der Wert im Strom-Archiv gilt**), **Offen
  lassen**. Ein Widerspruch zwischen Quellen bietet die Aussagen wie im Link an.
- **Grenzen:** in einer Forschung mit Agent zeigt **Was wartet** nur Widersprüche aus Änderungen in der App.
  Widersprüche zwischen Quellen stehen dort nur im Strom-Archiv und in einer Forschung, die auf den Agenten wartet.
  Sonst zeigt sie das Terminal nur in `strom conflict list`. In **Wartet auf Bearbeitung** der App gibt es keine
  Widersprüche.
- **Bedienung:** siehe oben; im Terminal außerdem `strom conflict show X…`.
- **Gilt seit:** App 3.4.0 (**Was die Forschung weiß**, **Widerspruch ›**, **In der Forschung entscheiden**, **Dem
  Agenten überlassen**), der Abschnitt im Forschungsbereich und die Marke auf der Karte seit App 3.5.0. Die Wahl der
  Seite seit App 3.11.0 mit Forschung 1.14.0. Widersprüche in **Was wartet** seit Forschung 1.20.0.
- **Ab Forschung 1.26.0:**
  - **Dem Agenten überlassen** bietet die App auch bei einem Widerspruch aus einer Änderung an; der Link überlässt den
    Widerspruch zuerst dem Agenten (`strom conflict leave`);
  - eine in der App gewählte Seite wird im Terminal nur bestätigt, der Grund ist freiwillig (**Warum? (was
    entscheidet; Enter: ohne Grund, 0: nichts entscheiden)**). Ohne Grund wird „in der Strom-App gewählt“ erfasst;
  - **Was wartet** bietet die Optionen mit den Worten der App an: **Wert aus der App behalten**, **Wert der Forschung
    übernehmen** (im Archiv **Wert des Strom-Archivs übernehmen**), **Offen lassen**.
- **Ab Forschung 1.36.0:** Bei **Agent aus der Strom-App starten: ohne Rückfrage** beginnt **Dem Agenten überlassen**
  ohne Frage ([S4.5.5](S4-research-from-the-app.md#S4.5.5)).
- **Ab App 3.37.0 (Forschung 1.42.0):** ein Widerspruch aus einer Änderung wird direkt in der App entschieden, ohne
  Terminal, wenn die App mit der Forschung gekoppelt ist ([R5.6.2](#R5.6.2)): die Wahl der Seite, eine freiwillige
  **Begründung** und **Senden** ([R5.6.3](#R5.6.3)), mehrere Widersprüche auf einmal in **Wartet auf Bearbeitung**
  ([R5.6.4](#R5.6.4)). Ein Widerspruch zwischen Quellen wird in der App durch eine Angabe oder einen eigenen Schluss
  mit verpflichtender Begründung entschieden ([R5.6.6](#R5.6.6), [R5.6.7](#R5.6.7)). Das Terminal bleibt, wenn die
  Forschung nicht läuft, das Fenster mit dem Code nicht zeigen kann oder es eine ältere Forschung ist
  ([R5.6.5](#R5.6.5)).

<!-- zdroj 3.37.0: app:982ba692, e45c6855, 937e2914 src/research-decide.ts decideMode (here | pair | link | device | none) · CHANGELOG.cs.md 3.37.0 · research:c8e74f30, 5bff8324 CHANGELOG.cs.md 1.42.0 „Rozhodování v aplikaci Strom na tomto počítači“ · dirigent:spec/174 -->
<!-- zdroj: research:src/core/waiting.ts:127 TERMINAL_ONLY, :443-449 · src/cli/menu-waiting.ts:486-513 decideConflictHere · src/cli/menu-links.ts:510-561 decideConflict, pickClaim · src/commands/links.ts:235-246 · src/core/live.ts:2063 decide.link · src/core/stromapp.ts APP_DECIDES_CONFLICTS="3.11.0" · app:v3.21.2 strings.ts research.knows, research.conflicts, research.conflictTag, research.decide, research.leaveToAgent, conflict.*, cardDensity.cardConflict · ui/person-research-ui.ts:139-150, :178-210 · ui/conflict-decide-ui.ts · research-decide.ts:55 canDecideInApp · 1.26.0: research:cs.json ui.wait.conflict.take.*, ui.link.conflict.whyMaybe, ui.link.conflict.inApp (commit 1189532f) · app:src/research-conflict-card.ts conflictCardView (agent u rozporu z úpravy) -->

<a id="R5.6.1"></a>
### R5.6.1 Was sich aus der App durch eine Seite entscheiden lässt

Die Wahl einer Seite bietet die App nur bei einem offenen Widerspruch aus einer Änderung an, der beide Seiten hat und
eine Person der Forschung betrifft.

- **Grenzen:**
  - es geht um den Wert eines Ereignisses (Datum, Ort, Wert) einer Person oder eines Paares, den Namen, den Titel vor
    und nach dem Namen, das Geschlecht;
  - mindestens eine Seite hat einen Wert; eine leere Seite wird als **(leer)** gezeigt;
  - einen Widerspruch der Eltern kann man aus der App nicht durch eine Seite entscheiden. Die App zeigt bei ihm nur
    **In der Forschung entscheiden**, oder er wird im Terminal in **Was wartet** entschieden;
  - eine in einem anderen Fenster entfernte oder geänderte Person: die App fragt **In den Stammbaum zurückholen** /
    **Entfernt lassen** oder **Aus dem Stammbaum entfernen** / **Im Stammbaum lassen**. Die Option öffnet auch die
    Forschung im Terminal.
- **Gilt seit:** App 3.11.0 mit Forschung 1.14.0
- **Ab App 3.32.0 (Forschung 1.37.0):** ein Konflikt zweier Sendungen aus verschiedenen Browsern zeigt die Seiten als
  **Änderung von diesem Browser** und **Änderung von Chrome · Mac** (der Name des Browsers, der gesendet hat,
  [S2.2.1](S2-edits-from-the-app.md#S2.2.1)) mit der Wahl **Änderung von … behalten** bei jeder; das Menü Forschung
  und die Sätze unter den Wahlen sprechen von beiden Änderungen. Eine Sendung, die keinen Browser nannte, ist „einer
  früheren Sendung“ / „der späteren Sendung“.
- **Ab App 3.37.0 (Forschung 1.42.0):**
  - **die Eltern eines Kindes** lassen sich durch eine Seite entscheiden. Die Karte zeigt die **Eltern** beider Seiten
    (**In der App**, **In der Forschung**; ein fehlender Elternteil „unbekannte Mutter“ / „unbekannter Vater“, ein
    Paar, das die Forschung nicht hat, „neues Paar, der Forschung noch unbekannt“). **Eltern aus der App behalten**
    verschiebt das Kind in der Forschung zu den Eltern aus der App: in ihre Familie, und wenn die Forschung sie nicht
    hat, in eine neue Familie des Paares. Die ursprüngliche Familie wird nur dann umkehrbar entfernt, wenn sie nach dem
    Verschieben keinen zweiten Elternteil, kein Ereignis, keine Notiz und kein anderes Kind hat; die Zitation der
    Verbindung des Kindes geht mit ihm. **Eltern der Forschung übernehmen** schreibt in der Forschung nichts, und die
    App zeigt nach dem Laden der Forschungsversion das Kind bei seinen Eltern aus der Forschung;
  - **eine in einer Kopie gelöschte Person** (Seiten **Geändert** und **Gelöscht**): **Person im Stammbaum behalten**
    oder **Person löschen**. Das Löschen wird in der App noch bestätigt; in der Forschung ist es umkehrbar, und die
    Entscheidung lässt sich auch umgekehrt ändern;
  - beides bietet die App nur mit einer Forschung an, die ihr diese Widersprüche mit den Seiten sendet (die Funktionen
    `decide.parents` und `decide.person` in `/status` der Brücke); sonst bleibt **In der Forschung entscheiden**;
  - einen Widerspruch zum Partner legt die Forschung nicht an: ein in der App hinzugefügter oder entfernter Partner
    wird direkt in die Forschung geschrieben und lässt sich wie eine andere Sendung zurücknehmen (zu einem entfernten
    Partner, den ein Eintrag belegt, fragt eine Forschung neuer als 1.45.0);
  - in **Wartet auf Bearbeitung** hat ein Widerspruch die Seiten in den Worten der Forschung („Aus der App: … · In der
    Forschung: …“); eine Person, die nicht mehr im Stammbaum der App ist, hat Namen und Geburtsjahr aus der Forschung
    („Jan Horák (geb. 1820)“).

<!-- zdroj 3.37.0: app:f90cc1b7, 8b98cb8d src/research-decide.ts DECIDE_FACTS (FAMC s decide.parents, PERSON s decide.person; nikdy FAMS, HUSB, WIFE), canDecideInApp · src/ui/conflict-decide-ui.ts · strings.ts conflict.parentsHead, keepParents, takeParents, parentUnknownMother, parentUnknownFather, newPair, moveInResearch, moveInApp, personHead, sideEdited, sideDeleted, keepPerson, deletePerson, deletePersonAsk · research:92d093d0, 7576afcb src/core/decide.ts (FAMC take user: rodina páru nebo nová, stará vyřazena vratně jen bez druhého rodiče, události, poznámky a dítěte; take research nic nezapíše; PERSON _STROM_EFFECT keep/remove, vratně) · ZADANI_VYZKUM_rozhodnuti-v-aplikaci odpověď V2, V4, V5 -->
<!-- zdroj 3.37.0 (strany a osoba): research:5d187c35 src/core/conflicts.ts conflictForApp (values, u PERSON name, born, sent) · app:5d40004f src/research-link.ts waitingConflictPerson, values · strings.ts conflict.waitingSides, personBorn -->
<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 strings.ts goneRemove, goneKeep, olderTake, olderKeep · 3.32.0: app:src/conflict-devices.ts conflictDeviceWords, deviceWords, conflictKeepWords · src/ui/conflict-decide-ui.ts:137-147, 224-303 researchConflictDevices · src/ui/conflict-panel-ui.ts:265 · strings.ts conflict.device, conflict.sideFrom, conflict.keepFrom, conflict.keepNoteFrom, conflict.takeNoteFrom · CHANGELOG.cs.md 3.32.0 Práce s výzkumem -->
<!-- zdroj: research:src/core/conflicts.ts:48-62 BY_SIDE, sidesOf · app:v3.21.2 research-decide.ts:28-66 DECIDE_FACTS, canDecideInApp · ui/research-removed-ui.ts:97-125 · strings.ts conflict.person.* -->
- **Forschung neuer als 1.45.0 (App neuer als 3.40.0):**
  - **in der App gelöscht** ([S2.6](S2-edits-from-the-app.md#S2.6)): **Auch aus der Forschung entfernen** oder **In
    der Forschung behalten**. Entferntes bleibt mit dem Grund im Verlauf der Forschung; Behaltenes kommt mit der
    Version der Forschung in die App zurück;
  - **ein Wert aus einem älteren Fenster:** **Wert aus dem älteren Fenster verwenden** oder **Neueren Wert behalten**.
    Der verwendete wird geschrieben, der neuere bleibt mit dem Grund im Verlauf.

<a id="R5.6.2"></a>
### R5.6.2 Die App mit der Forschung koppeln

Damit die App auf dem Computer mit der Forschung Widersprüche und Hypothesen ohne Terminal entscheidet, wird sie
einmal mit der Forschung gekoppelt, mit einem Code aus einem Systemfenster. Ein Programm, das nur die Adresse der
Brücke kennt, entscheidet ohne Kopplung nichts; auch der Agent nicht.

- **Prüft der Code:**
  - die Kopplung beginnt nur von den Seiten der Strom-App aus. Die Forschung zeigt ein Systemfenster **Strom**
    mit einem sechsstelligen Code: „Die Strom-App auf diesem Computer bittet darum, in der Forschung … zu
    entscheiden. Code: … Den Code nur in der Strom-App eingeben; hat die App nicht darum gebeten, das Fenster
    schließen.“ Den Code kennt nur die Forschung, im Speicher;
  - der Code gilt 10 Minuten und für 5 Versuche. Es wartet immer nur eine Kopplung;
  - die gekoppelte App ist in der Forschung als Gerät erfasst (in `strom phone list` die Zeile „Strom-App hier“). Sie
    gilt nur für die Brücke auf diesem Computer, auch wenn die Verbindung mit Geräten ([S5.1](S5-phone.md#S5.1))
    nicht eingeschaltet ist;
  - entschieden wird nur über die Kopplung. Eine gewöhnliche Anfrage an die Brücke mit ihrer Adresse entscheidet
    weder einen Widerspruch noch eine Hypothese.
- **App:**
  - nach dem Verbinden der Forschung bietet sie einmal „Widersprüche und Hypothesen lassen sich direkt in der App
    entscheiden, sobald sie einmal mit der Forschung gekoppelt ist.“ mit **Koppeln** an (nicht auf einem Gerät und
    nicht im Beispiel-Stammbaum). Sonst koppelt die Karte eines Widerspruchs oder einer Hypothese mit der Schaltfläche
    **Koppeln und senden**: „Einmal auf diesem Computer: Die Forschung zeigt in einem Fenster mit dem Titel „Strom“
    einen Code, der hier eingegeben wird. Auswahl und Begründung werden dann gesendet.“;
  - „Warten auf die Forschung…“, dann das Feld **Code aus dem Fenster „Strom“** („Die Forschung zeigt in einem Fenster
    mit dem Titel „Strom“ einen Code; er gehört hierher:“) und **Abbrechen**;
  - ein falscher Code: „Der Code stimmt nicht. Noch 2 Versuche.“; nach 10 Minuten oder dem letzten Versuch „Der Code
    ist abgelaufen.“; wartet eine andere Kopplung: „Die Forschung wartet schon auf den Code einer anderen Kopplung.
    Gleich geht es wieder.“; kann die Forschung das Fenster nicht zeigen: „Die Forschung kann auf diesem Computer
    kein Fenster mit dem Code zeigen; entschieden wird im Terminal.“ mit **In der Forschung entscheiden**;
  - nach der Kopplung „Die App ist mit der Forschung gekoppelt.“, und die Wahl mit der Begründung wird gleich
    gesendet.
- **Stand im Forschungspanel:** mit einer Forschung, die den Stand der Kopplung mitteilt, hat das Forschungspanel
  unter dem Status die Zeile **Mit der Forschung gekoppelt** mit **Kopplung aufheben** oder **Nicht mit der Forschung
  gekoppelt** mit **Koppeln** (Blase: „Gekoppelt lassen sich Widersprüche, Hypothesen und Prüfungen von Websites
  direkt in der App entscheiden.“):
  - **Koppeln** koppelt wie **Koppeln und senden**, mit dem Code aus dem Fenster **Strom**, nur wird nichts gesendet;
  - **Kopplung aufheben** hebt die Kopplung in der Forschung und in der App auf („Die App ist nicht mehr mit der
    Forschung gekoppelt.“);
  - die App fragt die Forschung höchstens alle 5 Minuten, ob die Kopplung gilt. Eine im Terminal aufgehobene Kopplung
    zeigt sie als **Nicht mit der Forschung gekoppelt**; antwortet die Forschung nicht, bleibt die Kopplung bestehen;
  - die Zeile gibt es nur auf dem Computer: nicht auf einem Gerät im Heimnetz, nicht im Beispiel-Stammbaum und nicht
    im Streifen auf dem Telefon.
- **Widerruf:** im Terminal zeigt `strom phone list` die Kopplung, und `strom phone remove dv_…` hebt sie auf. Die App
  sagt dann bei der nächsten Entscheidung „Die Kopplung mit der Forschung gilt nicht mehr; die Entscheidung wurde
  nicht gesendet.“ und bietet an, erneut zu koppeln. Eine eigene Einstellung der Forschung, die das Entscheiden aus
  der App einschalten würde, gibt es nicht: die Zustimmung ist der aus dem Fenster der Forschung abgeschriebene Code.
  Mit der gekoppelten App lassen sich auch Prüfungen von Websites beantworten ([R6.2.2](R6-awaiting-action.md#R6.2.2)).
- **Grenzen:** nur die App auf dem Computer, auf dem die Forschung läuft. Telefon, Tablet und ein weiterer Computer
  entscheiden über die Verbindung mit Geräten ([R5.6.3](#R5.6.3), [S5.12](S5-phone.md#S5.12)).
- **Bedienung:** App: **Koppeln** in der Meldung und im Forschungspanel, **Koppeln und senden** auf der Karte,
  **Kopplung aufheben** im Forschungspanel; das Systemfenster **Strom** mit dem Code. Terminal: `strom phone list`,
  `strom phone remove dv_…`.
- **Gilt seit:** App 3.37.0 mit Forschung 1.42.0
- **Ab Forschung 1.43.0:** ein Fenster **Strom**, das ohne Abschreiben des Codes geschlossen wurde, blockiert die
  nächste Kopplung nicht mehr. Sein Code gilt, bis die App erneut fragt (**Koppeln**, **Koppeln und senden**). Dann
  beendet die Forschung diese Kopplung und zeigt einen neuen Code in einem neuen Fenster; den alten Code meldet die App
  als „Der Code ist abgelaufen.“. „Die Forschung wartet schon auf den Code einer anderen Kopplung. Gleich geht es
  wieder.“ bleibt nur, solange das Fenster offen ist. Unter Linux erkennt die Forschung ein mit Esc oder dem Kreuz
  geschlossenes Fenster nicht: ein weiterer Versuch bekommt dort denselben Satz, bis der Code abläuft.
- **Ab App 3.38.0:** in das Feld **Code aus dem Fenster „Strom“** auf der Karte eines Widerspruchs oder einer
  Hypothese lässt sich der Code auch mit Leerzeichen abschreiben, wie das Fenster ihn zeigt („939 712“); das
  Leerzeichen zählt nicht.

<!-- zdroj: 1.43.0: research:4f859b72 src/core/herepair.ts (zavřené okno → další POST device/here ukončí párování, 410 pair.expired pro starý kód, nový kód, 200; otevřené okno 409 pair.asking), src/core/dialog.ts (Windows značka strom:notice-closed, macOS osascript 0, Linux zenity 0; Esc/X zenity 1 = okno neukázáno), src/core/live-here.ts windowClosed v GET device/here, live.log „asked to pair again after the window of its code was closed“ · CHANGELOG.cs.md 1.43.0 „Spárování aplikace Strom“ · app:src/research-here.ts (200 → kód, 410 → pairExpired) · dirigent:prace/1208-vyzkum-b079-win bod 2 -->
<!-- zdroj: 3.38.0: app:3474a84f src/ui/conflict-decide-ui.ts, src/ui/hypothesis-decide-ui.ts (pole kódu maxlength 7, pattern [0-9 ]*, nečíslice se při kontrole zahodí) · e2e/research-conflict-decide-pair.spec.ts · CHANGELOG.cs.md 3.38.0 „Kód párování s mezerou“ -->
<!-- zdroj: research:c8e74f30, 5bff8324 src/core/live-here.ts (POST device/here jen ze stránek aplikace, jinak 403 app.only; kód jen v paměti; device/here/pair; 10 min, 5 pokusů → 410 pair.expired; 409 pair.asking; 409 pair.no-window) · src/core/device-gateway.ts (kind computer, here: true, jen most na 127.0.0.1, nezávisle na devices.mode) · src/core/live.ts POST /conflict/X → 403 decide.link · assets/lang/cs.json ui.here.window.message, ui.phone.kind.here · help phone remove (dv_…) · app:982ba692, e45c6855 src/research-here.ts · src/ui/conflict-decide-ui.ts researchConflictFootHtml (pairSend, toTerminal při noWindow) · strings.ts conflict.pairOffer, pairOfferAction, pairSend, pairNote, pairAsking, pairCode, pairCodeLabel, pairWrong, pairExpired, pairNoWindow, pairBusy, pairLost, pairCancel, pairedToast · research-here.ts listHereDevices, removeHereDevice (bez UI) · dirigent:spec/174 rozhodnutí 1 -->
<!-- zdroj panel: research:5d187c35 src/core/live-here.ts device/me (401 device.unpaired), features here.state · app:5d40004f src/ui/here-pair-ui.ts herePairRowShown (ne skončené sezení, telefon, zařízení, ukázka; jen here.state), HERE_STATE_RECHECK_MS 5 min, pairHereFromPanel, unpairHereFromPanel · src/research-here.ts hereState (401 → unpaired, jinak unknown a klíč drží), unpairHere · strings.ts conflict.herePaired, hereUnpaired, hereUnpair, hereUnpairedToast, hereHint, pairOfferAction · app:57de9ad9 pairNote, pairCode, pairCodeLabel „Strom“ · dirigent:spec/175 K4.1, K4.2 -->

<a id="R5.6.3"></a>
### R5.6.3 Entscheiden in der App: Wahl, Begründung, Senden

Ein Widerspruch wird in der App in zwei Schritten entschieden: die Wahl einer Seite, dann **Senden**. Die Forschung
erfasst ihn so, als hätte ein Mensch im Terminal entschieden. Hypothesen ebenso
([R10.3.3](R10-people-and-hypotheses.md#R10.3.3)).

- **Karte des Widerspruchs:** die Optionen **Wert aus der App behalten** und **Wert der Forschung übernehmen** (bei
  Eltern und bei einer gelöschten Person deren eigene Optionen, [R5.6.1](#R5.6.1)); darunter das Feld **Begründung
  (optional)** („z. B. das Taufregister nennt andere Eltern“), höchstens 200 Zeichen (Zähler ab 160), und **Senden**.
- **Prüft der Code:**
  - erfasst wird eine Entscheidung des Menschen wie mit `strom conflict resolve`. Die Begründung bleibt bei der
    Entscheidung in der Forschung mit dem Zusatz „(Entscheidung des Nutzers)“; ohne Begründung „in der Strom-App
    gewählt (Entscheidung des Nutzers)“;
  - auf einem Gerät (Telefon, Tablet, weiterer Computer, [S5.12](S5-phone.md#S5.12)) wird ebenso entschieden. Die
    Begründung wird so erfasst, wie sie ist; ohne Begründung „auf dem Gerät … entschieden“ mit dem Namen des Geräts;
  - vor dem eigenen Schreiben liest das Terminal den Widerspruch erneut; hat ihn inzwischen die App entschieden, sagt
    es das und schreibt nichts.
- **Nach der Entscheidung:**
  - **Wert aus der App behalten** ändert den Stammbaum in der App nicht;
  - Übernahme, Eltern, Person und Hypothese: die App lädt die Forschungsversion und legt vorher eine Sicherung an. Hat
    die Forschungsversion auch andere Änderungen, fragt sie (**Laden**);
  - eine Meldung mit **Zeigen**; Strg+Z nimmt die Entscheidung nicht zurück.
- **Bedienung:** App: **Was die Forschung weiß** → **Widersprüche**, beim Bearbeiten einer Person **Widerspruch ›**,
  die Karte des Widerspruchs im Forschungsbereich; **Senden**.
- **Gilt seit:** App 3.37.0 mit Forschung 1.42.0

<!-- zdroj: app:937e2914, 8b98cb8d, f90cc1b7 src/ui/conflict-decide-ui.ts (volba + Odeslat, důvod, výsledek, load verze) · src/ui/decide-reason.ts (NOTE_MAX 200, počítadlo od 160) · src/research-conflict-card.ts · strings.ts conflict.keepLink, takeLink, send, reasonLabel, reasonHint, show · research:92d093d0 src/core/decide.ts (conflict resolve --take --from-app --reasoning; DECIDE_TEXT_MAX 500; každá položka vlastní commit) · assets/lang/cs.json ui.link.conflict.by („{why} (rozhodnutí uživatele)“), why „vybráno v aplikaci Strom“, device.decided · terminál čte znovu před zápisem (odpověď V3) · dirigent:spec/174 rozhodnutí 2 -->

<a id="R5.6.4"></a>
### R5.6.4 Mehrere Widersprüche oder Hypothesen auf einmal

In **Wartet auf Bearbeitung** lassen sich mehrere Widersprüche oder mehrere Hypothesen auswählen und mit einer
einzigen Wahl entscheiden.

- **App:**
  - ein Kontrollkästchen bei jedem Widerspruch und jeder Hypothese, **Alle Widersprüche auswählen** / **Alle
    Hypothesen auswählen**, „3 ausgewählt“, **Auswahl aufheben**. Auswählen geht nur in einer Gruppe („Auswahl nur in
    einer Gruppe: …“), höchstens 50 („Höchstens 50 auswählbar“);
  - **Entscheidung für die Auswahl:** bei Widersprüchen **Aus der App behalten** oder **Aus der Forschung
    übernehmen**, bei Hypothesen **Vorschläge des Agenten annehmen** oder **Offen lassen**; Hypothesen ohne Vorschlag
    werden ausgelassen („2 von 5 haben keinen Vorschlag und werden übersprungen.“). Eine freiwillige **Begründung**
    für alle, dann **Entscheiden**;
  - löscht die Wahl eine Person, fragt die App noch einmal („3 Widersprüche entscheiden?“) und sagt, was geschieht
    (etwa „2 Kinder wechseln in andere Familien, 1 Person wird gelöscht (Josef Horák)“ und „Vorher wird eine
    Sicherung gespeichert.“): **Löschen und entscheiden** oder **Zurück**;
  - der Fortschritt „Wird in die Forschung geschrieben…“; bei jedem Eintrag **Entschieden**, „Bereits entschieden
    (…)“ oder „Fehlgeschlagen –“ mit **Erneut versuchen**; die Zusammenfassung „5 von 6 entschieden · 1 bereits
    anderswo entschieden“ und die Meldung „Widersprüche entschieden: 5 von 6.“
- **Prüft der Code:** die Forschung nimmt auf einmal höchstens 50 Einträge und schreibt jeden einzeln, als einzelne
  Entscheidung. Einen Eintrag, der eine Person löscht, schreibt sie nur mit Bestätigung des Löschens; sonst lehnt sie
  ihn ab und schreibt die übrigen.
- **Grenzen:**
  - eine nicht gekoppelte App wird vor der ersten Entscheidung mehrerer auf einmal gekoppelt ([R5.6.2](#R5.6.2));
  - Widersprüche stehen in **Wartet auf Bearbeitung** (Chip **Entscheidungen**) nur mit einer Forschung, die sie der
    App sendet; Hypothesen wie bisher ([S3.5.2](S3-what-the-research-knows.md#S3.5.2));
  - auf einem Gerät geht die Auswahl mit einer einzigen Anfrage, wenn die Verbindung mit Geräten das kann, sonst
    Eintrag für Eintrag;
  - ein Widerspruch zwischen Quellen gehört nicht zur Auswahl: in **Wartet auf Bearbeitung** hat er statt eines
    Kontrollkästchens „einzeln“, und die Forschung schreibt ihn nicht gesammelt ([R5.6.7](#R5.6.7)).
- **Bedienung:** App: **Forschungsübersicht** → **Wartet auf Bearbeitung**, die Kontrollkästchen und die Auswahlleiste
  unten in der Gruppe.
- **Gilt seit:** App 3.37.0 mit Forschung 1.42.0

<!-- zdroj: app:6f4029cf, f730e1d5 src/ui/decide-bulk-ui.ts decideBatch (výběr jedné skupiny, ≤ 50, potvrzení jen když volba maže osobu, pair dialog, výsledek po položkách) · src/research-waiting.ts waitingSection (conflict → decide) · strings.ts conflict.decideSelectAll, decideSelected, decideClear, decideOneGroup, decideMax, decideKeep, decideTake, decideAcceptAll, decideLeaveAll, decideChoiceLabel, decideSkip, decideRun, decideWriting, decideItemDone, decideItemAlready, decideItemFailed, decideResult, decideBatchToast, decideConfirmTitle, decideConfirmDelete, decideConfirmBack, bulkChildrenTake, bulkRemoved, bulkBackup · research:11208e18 src/core/decide.ts device/decide (DECIDE_BULK_MAX 50, 400 decide.too-many; 409 conflict.removes bez confirm: remove) · src/core/live.ts /status.waiting conflictsApp · dirigent:spec/174 rozhodnutí 3, 4 -->

<a id="R5.6.5"></a>
### R5.6.5 Wenn die Entscheidung in der App nicht geht

Was die Forschung nicht annimmt, sagt die App beim Widerspruch samt Grund; nichts wird erfasst.

- **Ablehnung durch die Forschung:**
  - inzwischen anderswo entschieden: „In der Forschung bereits entschieden: …“ und in Klammern wer und wann („im
    Terminal“, „in der App“, „auf …“, „vom Agenten“);
  - ein Widerspruch zwischen Quellen wird nicht durch eine Seite entschieden: in der App durch eine Angabe oder einen
    eigenen Schluss ([R5.6.6](#R5.6.6)), mit einer älteren Forschung im Terminal;
  - Eltern: „Nicht möglich: die Eltern des Kindes haben sich in der Forschung inzwischen geändert.“, „Nicht möglich:
    das Kind wäre sein eigener Vorfahr.“, „Nicht möglich: ein Elternteil ist nicht mehr in der Forschung.“;
  - die Forschung schreibt gerade, oder eine andere Sitzung hält den Stammbaum in der Forschung: „Die Forschung
    schreibt gerade. Gleich geht es wieder.“ und **Erneut versuchen**.
- **Die Forschung läuft nicht oder ist anderswo:**
  - die Forschung läuft auf diesem Computer nicht: „Die Forschung läuft gerade nicht; entschieden wird im Terminal.“;
  - ein Browser auf einem anderen Computer und ein Gerät, das nicht entscheiden kann: „Entschieden wird auf dem
    Computer mit der Forschung oder auf einem gekoppelten Gerät.“;
  - eine ältere Forschung: die Wahl öffnet das Terminal der Forschung wie bisher ([R5.6](#R5.6)).
- **Begründung:** hat inzwischen jemand anderswo entschieden, verliert die App die eingegebene Begründung nicht: „Die
  eingegebene Begründung wurde nicht gesendet: „…““ mit **Begründung kopieren**.
- **Gilt seit:** App 3.37.0 mit Forschung 1.42.0

<!-- zdroj: app:f90cc1b7, 5a2ae6d0, 5c6f9c5e src/research-decide.ts (refused: unpaired, busy 409/503, locked 423, conflict.no-edit, conflict.refused reasonCode) · src/research-conflict-card.ts (busy a locked → decideBusy, retry) · src/ui/conflict-decide-ui.ts · strings.ts conflict.decidedElsewhereBy, decidedBy, notPossible, refused.parents.moved, family.own-ancestor, parents.person-gone, decideBusy, decideDown, decideAway, reasonNotSent, copyReason · research:src/core/decide.ts (404 record.none; 409 conflict.decided s decided {by, device, at}; 422 conflict.no-edit; 422 conflict.refused; 423; 503 research.busy) · assets/lang/cs.json ui.decide.refused.decided -->

<a id="R5.6.6"></a>
### R5.6.6 Widerspruch zwischen Quellen in der App: Angabe, Anderer Schluss, Begründung

Ein Widerspruch zwischen Quellen lässt sich in der App ohne Terminal entscheiden: die Angabe wählen, die stimmt, oder
einen eigenen Schluss schreiben, und immer eine Begründung dazuschreiben. Die Entscheidung eines Widerspruchs zwischen
Quellen ändert die Angabe der Person nicht; die Forschung erfasst den Schluss und die Begründung. Ab App 3.40.0 bietet
die App nach der Entscheidung eigens die Korrektur der Angabe an ([R5.6.8](#R5.6.8)).

- **Wo:**
  - **Was die Forschung weiß** → **Widersprüche**: der erste Widerspruch, der sich entscheiden lässt, ist als Karte mit
    den Optionen geöffnet. Die übrigen haben eine Tabelle der Angaben mit dem Satz „Die Quellen widersprechen sich
    hier. Die zutreffende Angabe wählen oder einen eigenen Schluss schreiben.“ und der Schaltfläche **Entscheiden**,
    die die Karte an Ort und Stelle öffnet;
  - die Marke **≠** auf der Karte der Person und **Wartet auf Bearbeitung** öffnen **Was die Forschung weiß** bei der
    Karte dieses Widerspruchs;
  - die Personenseite: bei einem Widerspruch die Schaltfläche **Entscheiden** statt **In der Forschung öffnen**; sie
    öffnet **Was die Forschung weiß** bei der Karte des Widerspruchs;
  - **Dem Agenten überlassen** bleibt daneben (nicht im Strom-Archiv).
- **Die Karte:**
  - jede Angabe ist eine Option, in der Reihenfolge der Forschung: der Text der Angabe und darunter ihre Quelle. Die
    Quelle öffnet sich in der App; eine Angabe ohne Quelle hat „ohne Quelle“, eine Angabe, deren Quelle in der
    Forschung zurückgezogen wurde, „Quelle zurückgezogen“ und den Satz „Die Quelle dieser Angabe wurde in der
    Forschung zurückgezogen.“, eine Quelle, die die Datei nicht hat, nur ihre Nummer (S…). Eine lange Angabe ist auf 4
    Zeilen gekürzt, mit **Ganzer Text** / **Weniger**;
  - die letzte Option **Anderer Schluss** mit einem Feld für eigene Worte („z. B. etwa 1812–1813; genaues Datum nicht
    belegt“);
  - keine Option ist vorher gewählt. Unter den Optionen der Satz „Die Entscheidung schließt den Widerspruch; die
    Angabe der Person bleibt, wie sie ist.“;
  - das Feld **Begründung** ist verpflichtend („z. B. das Alter bei der Heirat ist meist genauer als beim Tod“). Der
    eigene Schluss und die Begründung haben höchstens 200 Zeichen, Zähler ab 160;
  - **Senden** geht nach der Wahl einer Option. Fehlt die Begründung, steht unter dem Feld „Eine Begründung fehlt.“,
    fehlt der eigene Schluss, „Ein Schluss fehlt.“; nichts wird gesendet. **Abbrechen** verwirft die Wahl und den
    geschriebenen Text;
  - eine nicht gekoppelte App hat statt **Senden** die Schaltfläche **Koppeln und senden** ([R5.6.2](#R5.6.2)).
- **Prüft der Code:**
  - die Karte bietet die App nur bei einem offenen Widerspruch zwischen Quellen (nicht aus einer Änderung, kein
    Vorschlag des Agenten) einer Person der Forschung an, der 2 bis 20 Angaben hat, und nur mit einer Forschung, die
    das kann (die Funktionen `decide.claims` und `decide.here` in `/status` der Brücke);
  - die App sendet die Position der Angabe und ihren Text, wie sie sie gezeigt hat; den Schluss setzt die Forschung
    genauso zusammen wie das Terminal: der Text der Angabe und die Nummer der Quelle in Klammern („1813 (S…)“), ohne
    Quelle nur der Text. Ein eigener Schluss wird so erfasst, wie er ist;
  - erfasst wird eine Entscheidung des Menschen wie `strom conflict resolve X… --resolution "…" --reasoning "…"` aus
    dem Link der App: die Begründung mit dem Zusatz „(Entscheidung des Nutzers)“, dazu der Ort der Entscheidung (die
    App, ein Gerät mit seinem Namen). Die Angabe der Person ändert sich weder in der Forschung noch in der App. Der
    Agent entscheidet eine solche Entscheidung nur nach [R5.4](#R5.4) erneut;
  - ohne Begründung erfasst die Forschung nichts und ergänzt keine Standardbegründung. Eine Seite bei einem
    Widerspruch zwischen Quellen und eine Angabe bei einem Widerspruch aus einer Änderung nimmt die Forschung nicht
    an;
  - ein Widerspruch zwischen Quellen wird einzeln entschieden, nie gesammelt ([R5.6.4](#R5.6.4)).
- **Bedienung:** App: **Was die Forschung weiß** → **Widersprüche** → **Entscheiden**, eine Option, **Begründung**,
  **Senden**; die Personenseite **Entscheiden**. Terminal: `strom conflict resolve X… --resolution "…" --reasoning
  "…"`.
- **Gilt seit:** App 3.37.0 mit Forschung 1.42.0

<!-- zdroj 3.37.0: app:b6c4739d src/research-decide.ts canDecideClaimsInApp (open, ne conflictFromEdit, ne kind, researchConflictRef, researchPersonRef, 2 ≤ values ≤ CLAIMS_MAX 20, DECIDE_CLAIMS_FEATURE decide.claims + DECIDE_HERE_FEATURE), DEVICE_CONFLICT_CLAIMS_ACTION conflict.claims · src/ui/conflict-claims-ui.ts researchClaimsDialogOpening (první rozhodnutelný nebo vyžádaný), researchClaimsFoldedHtml (claimsLead, claimsOpen, Nechat na agentovi bez archivu), researchClaimSourceHtml (prs-src, retracted, missingSourceIds, claimNoSource), researchClaimsCardHtml (claimRetractedNote, claimOther, claimsKeep), researchClaimsMeasure (claimMore/claimLess, 4 řádky), researchClaimsReady (claimOtherNeeded, reasonNeeded), researchClaimsBody ({claim, claims, was, reasoning} | {resolution, reasoning, claims}) · src/ui/conflict-decide-ui.ts researchConflictFootHtml (claims: required, Zrušit prs-cancel, pairSend) · src/ui/decide-reason.ts (NOTE_MAX 200, REASON_COUNT_FROM 160, required) · src/person-page.ts researchItems (research:claims, decideClaims) · src/ui/person-page-ui.ts research:claims · strings.ts conflict.claims*, claimOther*, reasonRequiredLabel, reasonNeeded, personPage.decideClaims · research:47e319a6 src/core/decide.ts claimAsk (claimResolution jako pickClaim, --from-app, ui.link.conflict.by; conflict.needs-reasoning, conflict.by-side, conflict.no-edit; decide.one-by-one), src/commands/analysis.ts conflict resolve (decidedIn app, decidedVia) · docs/ZADANI_VYZKUM_rozpor-pramenu.md Odpověď výzkumu V1–V8 · dirigent:spec/177 K1.1–K1.3, K1.7, rozhodnutí 7. 12. 1–4, N2, N3; ZADANI_DEV_rozpor-pramenu D3 (věta o údaji osoby) -->

<a id="R5.6.7"></a>
### R5.6.7 Widerspruch zwischen Quellen nach der Entscheidung und wenn es nicht gelingt

Nach dem Senden sagt die Karte, was gilt und warum. Nimmt die Forschung die Entscheidung nicht an, wird nichts
erfasst, und die Wahl und der Text bleiben in der Karte.

- **Nach der Entscheidung:**
  - die Karte hat die Marke **Entschieden**, die Zeile **Gilt** mit dem Text der Angabe und dem Titel der Quelle (bei
    einem eigenen Schluss nur seine Worte), darunter „Entschieden 8.12.2026 in der App · …“ mit der Begründung und
    „Die Angabe der Person blieb, wie sie war: …“;
  - eine Meldung erscheint nicht. Der Widerspruch ist nicht mehr offen, und die Marke **≠** wird sofort neu gezählt.
    Die App übernimmt die Forschungsversion ohne den Hinweis auf eine neuere Version, weil sich im Stammbaum nichts
    ändert. Strg+Z nimmt die Entscheidung nicht zurück;
  - nach einer Weile klappt die Karte zur Zeile des entschiedenen Widerspruchs zusammen. Sie zeigt unter dem Schluss
    den Tag, den Ort der Entscheidung und die Begründung („8.12.2026 in der App · …“; außerdem „im Terminal“, „auf …“
    (ein Gerät), „vom Agenten“). Das gilt für jeden entschiedenen Widerspruch, zu dem die Forschung eine Begründung
    sendet.
- **Wenn es nicht gelingt:**
  - inzwischen anderswo entschieden (Terminal, Agent, ein anderes Fenster, ein Gerät): „In der Forschung bereits
    entschieden: … (wer, wann).“, die Zeile **Gilt** mit dem Schluss der Forschung und „Die eingegebene Begründung
    wurde nicht gesendet: „…““ mit **Begründung kopieren**. Ein geschriebener eigener Schluss wird nicht kopiert;
  - die Angaben haben sich in der Forschung inzwischen geändert (eine andere Zahl oder ein anderer Text der gewählten
    Angabe): die Karte zeigt die Angaben, wie sie jetzt sind, und „Die Angaben haben sich in der Forschung inzwischen
    geändert; die Auswahl wurde aufgehoben, die Begründung bleibt.“;
  - der Widerspruch ist nicht mehr in der Forschung: „Der Widerspruch ist nicht mehr in der Forschung.“;
  - die Forschung schreibt gerade: „Die Forschung schreibt gerade. Gleich geht es wieder.“ und **Erneut versuchen**;
    eine Ablehnung mit Grund: „Nicht möglich: …“.
- **Wo sich nicht entscheiden lässt:**
  - die Forschung läuft auf diesem Computer nicht: die Tabelle der Angaben, „Die Forschung läuft gerade nicht;
    entschieden wird im Terminal.“, **In der Forschung entscheiden** und **Dem Agenten überlassen**;
  - ein Browser auf einem anderen Computer oder ein Gerät, das nicht entscheiden kann: „Entschieden wird auf dem
    Computer mit der Forschung oder auf einem gekoppelten Gerät.“, ohne Optionen;
  - eine ältere Forschung: wie bisher „Hier widersprechen sich die Quellen; entschieden wird in der Forschung.“ mit
    **In der Forschung entscheiden** ([R5.6](#R5.6)).
- **Wartet auf Bearbeitung:** ein Widerspruch zwischen Quellen steht dort nur, wo ihn auch das Terminal hat: im
  Strom-Archiv und in einer Forschung, die auf ihren Agenten wartet. In einer Forschung mit Agent nicht; auf der Karte
  und der Personenseite wird immer entschieden. Die Zeile trägt die Person und die Angaben, getrennt durch „ · “,
  statt eines Kontrollkästchens „einzeln“; ein Klick öffnet die Karte des Widerspruchs.
- **Geräte:** Telefon, Tablet und ein weiterer Computer entscheiden mit derselben Karte, wenn das Gateway der
  Forschung es erlaubt; der Eintrag trägt den Namen des Geräts ([S5.12](S5-phone.md#S5.12)).
- **Strom-Datei:** unter der Entscheidung (`2 DECI`) jedes entschiedenen Widerspruchs sendet die Forschung der App
  die Begründung in den Worten des Menschen oder des Agenten, ohne „(Entscheidung des Nutzers)“ (`3 _STROM_WHY`), wer
  entschieden hat (`3 _BY` `terminal`, `app`, `device`, `agent`; im Strom-Archiv nie `agent`), den Namen des Geräts
  (`3 _STROM_DEVICE`) und den Tag der Entscheidung nach dem Kalender des Computers (`3 _AT`). Nur einer App, die
  einen Widerspruch zwischen Quellen entscheiden kann. Die geschützten Ausgaben der App schützen diese Texte
  ([S11.2](S11-protecting-living-people.md#S11.2)); die geschützte Datei der Forschung trägt überhaupt keine
  Widersprüche.
- **Terminal:** `strom conflict show X…` zeigt den Schluss („Entscheidung“) und die Begründung („warum“) samt
  „(Entscheidung des Nutzers)“; wo entschieden wurde, sagt nur die Ausgabe `--json` (`decidedIn`, bei einem Gerät
  `decidedVia`).
- **Gilt seit:** App 3.37.0 mit Forschung 1.42.0
- **Ab App 3.38.0:** eine auf einem gekoppelten Gerät entschiedene Karte nennt statt „in der App“ das Gerät:
  „Entschieden 8.12.2026 auf dem Gerät … · …“; ohne Namen „auf einem anderen Gerät“.
- **Ab App 3.40.0 (Forschung 1.45.0):** wo die Angabe der Person von der Entscheidung abweicht, steht statt „Die
  Angabe der Person blieb, wie sie war: …“ das Angebot einer Korrektur ([R5.6.8](#R5.6.8)); wo sie übereinstimmt,
  „Die Angabe der Person entspricht der Entscheidung: …“.

<!-- zdroj 3.37.0: app:b6c4739d src/ui/conflict-claims-ui.ts researchClaimsAnswered (claimed, claimsElsewhere, gone, conflict.changed → changed, needs-reasoning, unpaired → pairLost, claimsError busy/locked/refused), researchClaimsCardHtml (decidedTag, valid, claimsDecidedLine + claimsInApp, claimsFactKept/Plain, decidedElsewhereBy, reasonNotSent, copyReason, claimsChanged, claimsGone), researchClaimsFoldLater (DECIDED_CARD_MS), researchConflictKeptLoad · src/ui/person-research-ui.ts researchConflictWhyHtml (claimsWhy, decidedBy terminal/app/device/agent, jen s why) · researchClaimsFoldedHtml (decideDown, decideAway) · src/ui/research-overview-ui.ts (waitingClaims, claimsCount) · src/ui/decide-bulk-ui.ts (prs-nobox, claimsOneByOne) · a4e46310 src/gift-research-trace.ts protectResearchRefs (rozpory) · research:47e319a6, 8fa00a01 src/core/decide.ts (409 conflict.decided, conflict.changed s claimsNow, 404 record.none, 400 decide.one-by-one), src/core/waiting.ts archiveWaiting (conflictsApp, claimsApp), src/gedcom/export.ts DECI › _STROM_WHY (reasonWords), _BY, _STROM_DEVICE, _AT localDayOf (opts.decideClaims), src/core/stromapp.ts APP_DECIDES_CLAIMS · src/commands/analysis.ts conflict show (ui.conflict.resolution, ui.conflict.reasoning, data.conflict) · dirigent:spec/177 K1.4–K1.6, N1, N4 -->
<!-- zdroj: 3.38.0: app:d19fd91a src/ui/conflict-claims-ui.ts claimsDecidedWhere (inDeviceMode → strings.conflict.claimsOnDevice(pairingNow().name), jinak claimsInApp) · strings.ts conflict.claimsOnDevice · src/__tests__/research-conflict-claims.test.ts · CHANGELOG.cs.md 3.38.0 „Rozpory pramenů na telefonu“ · dirigent:spec/177 -->

<a id="R5.6.8"></a>
### R5.6.8 Korrektur der Angabe der Person nach einem entschiedenen Widerspruch

Die Entscheidung eines Widerspruchs ändert die Angabe der Person nicht ([R5.6.6](#R5.6.6)). Hat ein entschiedener
Widerspruch ein Datum oder einen Ort gewählt, das oder der von der Angabe der Person abweicht, bietet die App an, die
Angabe zu korrigieren. Nichts wird von selbst korrigiert: die Korrektur bestätigt der Mensch, und die Forschung
schreibt sie.

- **Wann es angeboten wird:**
  - der Widerspruch ist entschieden (zwischen Quellen und aus einer Änderung), und die Forschung hat mit der
    Entscheidung einen Wert gesendet: ein Datum oder einen Ort nach der gewählten Seite, der gewählten Angabe oder
    einem eigenen Schluss, der ein ganzes Datum ist. Name, Geschlecht, Eltern und ein Schluss in Worten haben keinen
    Wert;
  - die Angabe ist Datum oder Ort eines Ereignisses der Person (Geburt, Tod und weitere Ereignisse) oder einer Heirat
    oder Scheidung. Ein Ereignis dieser Art hat die Person nur einmal; bei Heirat und Scheidung hat die Person nur
    eine Verbindung;
  - der Wert weicht von der Angabe ab. Ein anders geschriebenes Datum ist dasselbe Datum, ein Ort wird ohne
    Unterschiede in Leerzeichen verglichen. Wo sie übereinstimmen, hat die Karte „Die Angabe der Person entspricht der
    Entscheidung: …“.
- **Wo:**
  - **Was die Forschung weiß** → **Widersprüche**: die Karte des entschiedenen Widerspruchs zeigt „Angabe der Person:
    1850 · laut Entscheidung: 1851“ und die Schaltfläche **Angabe auf 1851 korrigieren**. Die Karte klappt nicht
    zusammen, solange das Angebot oder sein Stand besteht. Die Zeile eines entschiedenen Widerspruchs hat „Angabe der
    Person weicht ab: 1850“ mit dem Link **Angabe auf 1851 korrigieren**;
  - die Personenseite: beim Widerspruch „entschieden 1851, Angabe der Person 1850“ und **Angabe korrigieren**, das
    **Was die Forschung weiß** beim Angebot öffnet.
- **Bestätigung:** an der Stelle des Angebots „Geburt – Jan Horák: 1850 → 1851.“ (bei einer Heirat beide Partner)
  und der Satz „Die Korrektur wird mit der Quelle der gewählten Angabe (…) in die Forschung geschrieben. Danach
  übernimmt die App die neue Version der Forschung; vorher wird eine Sicherung gespeichert.“ (ohne Quelle „… als
  Entscheidung in die Forschung geschrieben. …“). **Korrigieren** sendet die Korrektur, **Abbrechen** und Escape
  verwerfen sie. In einem Stammbaum wird nur eine Angabe auf einmal korrigiert; die übrigen Angebote sind bis dahin
  ausgeschaltet.
- **Antwort:**
  - geschrieben: „Angabe korrigiert: Geburt 1851.“ und „Neue Version der Forschung wird übernommen…“;
  - die Angabe hat sich in der Forschung inzwischen geändert: „Die Angabe der Person hat sich in der Forschung
    inzwischen geändert; nichts wurde korrigiert.“ und darunter das Angebot nach der neuen Version, falls es etwas zu
    korrigieren gibt;
  - der Widerspruch ist nicht mehr in der Forschung: „Der Widerspruch ist nicht mehr in der Forschung.“; der
    Widerspruch ist wieder offen: „Der Widerspruch ist in der Forschung wieder offen.“;
  - die Forschung schreibt: „Die Forschung schreibt gerade. Gleich geht es wieder.“; keine Antwort: „Die Forschung hat
    nicht geantwortet; nichts wurde korrigiert.“; beides mit **Erneut versuchen** und **Abbrechen**;
  - eine Ablehnung: „Nicht möglich: …“ in den Worten der App, wenn die Entscheidung kein Datum und keinen Ort zum
    Schreiben hat oder wenn sich in die Forschung auf diesem Computer nicht schreiben lässt (Siegel mit dem Schlüssel
    eines anderen Computers, Ordner ohne Schreibrecht, eine im Terminal wartende Zustimmung); eine andere Ablehnung in
    den Worten der Forschung.
- **Wo sich nicht korrigieren lässt:**
  - die Forschung läuft auf diesem Computer nicht: die Werte, „Die Forschung läuft gerade nicht; korrigiert wird im
    Terminal.“ und **In der Forschung korrigieren**, das das Terminal der Forschung öffnet; dort wird die Korrektur
    bestätigt;
  - ein gekoppeltes Gerät, dem das Gateway der Forschung die Korrektur nicht erlaubt: die Werte und „Korrigiert wird
    auf dem Computer mit der Forschung.“;
  - ein schreibgeschützter Stammbaum zeigt nur die Werte, der Beispiel-Stammbaum graut das Angebot aus. Eine ältere
    Forschung bietet nichts an.
- **Prüft der Code (Forschung):**
  - die Forschung schreibt den Wert in Datum oder Ort der Angabe als Angabe des Menschen und zitiert die Quelle der
    gewählten Angabe. Der alte Wert bleibt in der Geschichte der Angabe;
  - einen anderen Eintrag derselben Angabe, der den Wert trägt (eine zweite Geburt, ein alternativer Eintrag aus der
    App [A5.3.1](A5-tree-check.md#A5.3.1)), zieht die Forschung mit Grund zurück und überträgt seine Zitate auf die
    Angabe; nichts wird gelöscht;
  - die App sendet den Wert und die Angabe, wie sie sie gezeigt hat. Weichen sie in der Forschung jetzt ab, schreibt
    die Forschung nichts. Eine Angabe, die den Wert schon hat, ändert sich nicht. Die Korrektur schreibt nur der
    Mensch, nie der Agent;
  - `strom conflict resolve` sagt nach der Entscheidung, wie sich die Angabe korrigieren lässt, wenn sie von der
    Entscheidung abweicht.
- **Bedienung:** App: **Angabe auf … korrigieren**, **Korrigieren**, **Abbrechen**; Personenseite **Angabe
  korrigieren**; **In der Forschung korrigieren**. Terminal: `strom conflict apply X…` (`--dry-run` zeigt, was sich
  ändern würde).
- **Gilt seit:** App 3.40.0 mit Forschung 1.45.0

<!-- zdroj: app:7b9e7308 src/research-conflict-card.ts conflictFixFact (BIRT, DEAT, MARR, DIV, tagy událostí; ne NAME, NPFX, NSFX, SEX, FAMC, PERSON, EVEN), conflictFixSlot (jedna událost druhu, jeden svazek), conflictFixValues (decided.value, celé datum, same), conflictFixStateOf (conflict.changed, no-match, open, research.busy, device.unpaired), src/ui/conflict-decide-ui.ts researchConflictFixHow (showcase, read, device conflict-apply, bridge, terminal), researchConflictFixOffer, researchConflictFixLocked, researchConflictFixHolds, researchConflictFactLineHtml (fixMatches), researchConflictFixHtml, researchConflictFixOtherHtml, src/source-retract.ts conflictApplyOffered, conflictApplyDown · app:4050ae9d src/person-page.ts, src/ui/person-page-ui.ts (decidedDiffers, fixFact) · app:ac1fcc7f conflictFixRefusedText (fixNoValue, fixReadonly podle reasonCode) · strings.ts conflict.fix*, claimsGone, decideBusy, notPossible, personPage.decidedDiffers, fixFact · research:69491cd9 _STROM_VALUE pod 2 DECI, 5cf25203 src/core/conflictapply.ts, strom conflict apply (--value, --expect, --from-app, --dry-run), POST /conflict/apply (conflict.apply), conflict&do=apply · CHANGELOG.cs.md 3.40.0 „Oprava údaje po rozhodnutém rozporu“, výzkum 1.45.0 „Rozhodnutí do údaje“ · dirigent:spec/196 K1.2 -->
