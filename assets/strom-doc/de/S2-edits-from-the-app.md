<a id="S2"></a>
# S2 Änderungen aus der App in der Forschung

Was aus der App an die Forschung gesendet wird, wann, was die Forschung damit tut und was sie nicht annimmt.
Beschrieben werden die Strom-App 3.21.2 (und die Forschung 1.25.2). Wie sich die App mit der Forschung verbindet, beschreibt [S1](S1-connecting-app-and-research.md). Was aus
der Änderung einer belegten Angabe wird, beschreibt [R5.2](R5-conflicts.md#R5.2).

<a id="S2.1"></a>
## S2.1 Maßgeblich ist der Stammbaum in der App

Der Stammbaum in der App und der Stammbaum in der Forschung sind zwei Kopien. Änderungen aus der App gehen in die
Forschung, indem der ganze Stammbaum gesendet wird. Die Forschung vergleicht, was sie der App gegeben hat, was
gekommen ist und was sie jetzt hat, und schreibt nur, was sich in der App geändert hat. Was die Forschung nicht
schreibt, bleibt in der App und ist zu sehen.

- **Grenzen:**
  - Was die Forschung inzwischen selbst getan hat, nimmt sie nie als Änderung aus der App, die das zurücknehmen
    würde.
  - Ein Stammbaum aus einem anderen Programm oder ein älterer Export ohne Angabe, aus welcher Version der Forschung
    er entstand: die Forschung nimmt nur neue Angaben und zeigt Unterschiede nur an.
  - Ein Senden ist in der Geschichte der Forschung ein Eintrag mit einer Quelle und lässt sich zurücknehmen
    ([S2.7](#S2.7)).
- **Gilt seit:** Forschung 1.0.0

<!-- zdroj: research:src/core/sync.ts (v1.25.2) :1-19 · app:strings.ts treeSettings.principles -->

<a id="S2.2"></a>
## S2.2 Wann Änderungen gesendet werden

Jeder Stammbaum aus der Forschung hat seine Art des Sendens. Gewählt wird sie im Fenster **Forschung für diesen
Stammbaum**, Abschnitt **Änderungen senden**.

| Auswahl | Was geschieht |
|---|---|
| **Manuell** | gesendet wird erst mit der Schaltfläche **Senden**; vorher ist **Was gesendet wird** zu sehen |
| **Automatisch** | Änderungen werden nach einer Weile Ruhe von selbst gesendet |
| **Nur aus der Forschung laden (nichts senden)** | nichts wird gesendet, aus der Forschung wird nur geladen |

- **Grenzen:**
  - Standardauswahl: **Manuell** bei einer Forschung mit Agent, **Automatisch** beim Strom-Archiv und bei einer
    Forschung, die auf einen Agenten wartet. Ein Stammbaum, der vor App 3.9.0 mit der Forschung verbunden wurde,
    sendet automatisch. Bei einem solchen Stammbaum und bei einem aus der Forschung geöffneten Stammbaum fragt die
    App einmal **Wie sollen Änderungen an die Forschung gehen?**; die bisherige Art ist mit **(bisher)** markiert.
  - **Automatisch** sendet Änderungen nach 2 Minuten ohne weitere Änderung, beim Wechsel zu einem anderen
    Stammbaum und beim Verlassen der Seite. Es sendet nur an eine laufende Forschung und immer nur für einen
    Stammbaum auf einmal.
  - Ein live verfolgter Stammbaum ist schreibgeschützt und sendet nichts ([S1](S1-connecting-app-and-research.md)).
  - Die Forschung läuft nicht: Änderungen warten und werden nach ihrem Start gesendet. **Senden** kann sie mit
    einem Link im Terminal starten.
  - Auf die Antwort der Forschung wartet die App höchstens 2 Minuten. Dann zeigt sie **Die Forschung hat nicht
    rechtzeitig geantwortet**; die Änderungen bleiben in der App.
  - Nach dem Umschalten von **Nur aus der Forschung laden** geht das erste Senden immer von Hand über **Was
    gesendet wird**.
  - Gesendet wird nur vom Computer, auf dem die Forschung läuft, und ab Forschung 1.38.0 (App 3.33.0) auch von
    einem Gerät mit der Forschung in der Strom-App ([S5.14](S5-phone.md#S5.14)). Die auf dem Telefon aus dem Web
    geöffnete App sendet keine Änderungen ([S5.7](S5-phone.md#S5.7)).
- **Bedienung:** App: **Forschung → Weitere Aktionen → Forschung für diesen Stammbaum… → Änderungen senden**;
  Schaltfläche **Senden** (**An Forschung senden**); **Jetzt senden**; **Nächstes Mal ohne Vorschau senden**
- **Gilt seit:** App 3.9.0 (Forschung 1.12.0); Senden beim Verlassen der Seite seit App 3.16.0

<!-- zdroj: app:src/research-sync.ts:43 newTieSendMode · src/types.ts:1735 ResearchLink.sendMode · src/ui/research-sync-ui.ts (v3.21.2) AUTO_QUIET_MS :136, SEND_TIMEOUT_MS :130, pagehide :428, researchAutoSend :1438, researchSendNow · src/ui/research-tree-settings-ui.ts researchSendModeCardsHtml, maybeAskResearchSendMode · strings.ts treeSettings.sending, auto, manual, off, askTitle, askWas, deviceNote · changes.skipPreview · sync.sendNoAnswer, sync.sendWhenRunning · CHANGELOG.cs.md 3.16.0 -->

<a id="S2.2.1"></a>
### S2.2.1 Was gesendet wird

Vor einem manuellen Senden zeigt die App die Liste **Was gesendet wird**: geänderte Personen (neue Person, gelöscht,
Name, Geburt, Tod, Heirat, Ereignis, Paten, Zeugen), geänderte Quellen mit den Stellen, an denen sie zitiert sind,
Paare, Orte mit neuen Koordinaten und Varianten von Nachnamen. Jede Gruppe hat einen eigenen Abschnitt. Nach dem
Schreiben zeigt sie auf dieselbe Weise **Was geschrieben wurde** mit den Abschnitten **Übernommen** und **Nicht
übernommen**.

- **Jedes Löschen namentlich (App neuer als 3.40.0):** auch eine entfernte Datei, ein Haus, eine Liste und eine
  Ansicht (Abschnitte **Häuser · N**, **Listen und Ansichten · N**). Eine mit einer anderen zusammengeführte Person
  hat „zusammengeführt mit …“.
- **Grenzen:** lässt sich die genaue Liste nicht berechnen, wird der Stammbaum gesendet, wie er ist, und die Forschung
  schreibt nur die Unterschiede.
- **Gilt seit:** App 3.14.0
- **Ab App 3.32.0 (Forschung 1.37.0):** eine Sendung sagt, aus welchem Browser sie kam: eine dauerhafte zufällige ID,
  in diesem Browser gespeichert, und ein lesbarer Name aus Browser und System (z. B. „Chrome · Mac“, nicht übersetzt,
  nichts Persönliches). Beides geht nur mit einer Sendung an die Forschung; eine exportierte Datei trägt es nie. Eine
  Änderung im Verlauf der Forschung, die aus einem anderen Browser gesendet wurde, hat „von Chrome · Mac“ hinter sich;
  eine zurückgegebene Sendung aus einem anderen Browser sagt „Gesendet von Chrome · Mac.“. Einen Browser ohne Namen
  vertreten die ersten 8 Zeichen seiner ID. Mit einer älteren Forschung liest sich alles wie bisher.

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 strings.ts againSection, sectionHouses, sectionLists, mergedInto, asksSection · 3.32.0: app:src/device-client.ts (DEVICE_ID_KEY strom-device-id, browserOf, systemOf, deviceNameOf „Chrome · Mac“), src/research-link.ts:5883-5957 1 _STROM_CLIENT / 2 NAME jen při poslání do mostu, src/conflict-devices.ts otherDeviceWords, deviceWords (ID_SHOWN 8), src/ui/research-ui.ts:838-842, src/ui/research-sync-ui.ts:3556-3560 · strings.ts research.fromDevice, research.sentFromDevice · research:3856505e src/core/sync.ts _STROM_CLIENT · spec 094 K2.4 -->
<!-- zdroj: app:strings.ts changes.willSendTitle, changes.kind*, changes.inexact, changes.writtenSection, changes.notWrittenSection · CHANGELOG.cs.md 3.14.0 -->
- **Forschung neuer als 1.45.0 (App neuer als 3.40.0):** der Abschnitt **Nicht übernommen, wird erneut gesendet · N**
  zeigt die Änderungen, die die Forschung aus einer früheren Sendung nicht geschrieben hat: die Person, die Angabe und
  den Grund. Sie zählen auch in der Zahl an der Schaltfläche **Senden**, und solange sie bestehen, sagt die App nicht,
  dass alles übereinstimmt. Was inzwischen erneut geändert wurde, hat nur seine gewöhnliche Zeile. Nach dem Schreiben
  kommt der Abschnitt **Wartet auf Entscheidung · N** hinzu.

<a id="S2.2.2"></a>
### S2.2.2 Folio, Bild und Signatur aus der App

Eine App, die die Felder der Quelle hält ([A3.9](A3-evidence-in-the-app.md#A3.9)), schickt der Forschung Signatur,
Folio, Bild und weitere Fundstelle in Feldern. Die Forschung vergleicht sie Feld für Feld und schreibt eine Änderung
als Änderung der Seite der Quelle.

- **Löschen:** Folio, Bild oder Signatur, die der Mensch in der App löscht, löscht auch die Forschung. Zurück bringt
  sie das Zurücknehmen des Sendens ([S2.7](#S2.7)).
- **Grenzen:**
  - eine ältere App, die die Felder nicht kennt, löscht nichts. Eine Änderung der ganzen Seite aus einer älteren App
    ersetzt die Fundstelle und löscht eingetragenes Folio und Bild (das Zurücknehmen bringt sie zurück);
  - nicht gelöscht wird ein Wert, den die Datei der App noch nennt: Folio oder Bild in der Seite (`PAGE`), eine
    Signatur als ganze Seite oder auf einer eigenen Zeile der Notiz der Quelle („Signatur: …“, in jeder Sprache).
    Lieber bleibt er, als dass gelöscht wird, was die App nicht als Feld gesehen hat;
  - die Signatur des Buches und die Bildnummer aus registrierten Scans sind keine Felder der Quelle: ein Löschen in der
    App ändert sie nicht;
  - bei einer Quelle, die die Forschung gelesen hat, wird weder eine Änderung noch ein Löschen in die Quelle
    geschrieben; geschrieben wird eine Notiz daneben („Folio/Seite: in der Strom-App entfernt (war fol. 12v)“).
- **In der Liste Was gesendet wird** ([S2.2.1](#S2.2.1)) ist eine geänderte Signatur, ein geändertes Folio oder Bild
  eine Änderung der Seite der Quelle.
- **Gilt seit:** App 3.27.0 mit Forschung 1.31.0

<!-- zdroj: research:337787ff, 87785596 src/core/sync.ts:3534 SOURCE_EDITS, SOURCE_FIELDS, :3551 removedFields (fieldsKept, entryWords, locatorOverlap, isValue, noteCallNumbers, CALL_NUMBER_LABELS), removedLine (sync.reading.removed) · 4de28f00 (úprava celé PAGE ze starší aplikace nahradí locator a smaže folio/snímek, undo vrátí) · app:c3278633 src/research-changes.ts (změna signatury, folia, snímku jako strana), src/ged-exporter.ts sourceFields · CHANGELOG.cs.md 1.31.0 · dirigent:prace/1111-vyzkum-citace-most-n1, prace/1111-vyzkum-citace-pole · spec 075 U1c B -->

<a id="S2.2.3"></a>
### S2.2.3 Welcher Stammbaum gesendet wird

An die Forschung geht immer der Stammbaum, der mit ihr verbunden ist, mit seinen eigenen Daten. Ein Wechsel zu einem
anderen Stammbaum ändert daran nichts.

- **Wechsel des Stammbaums:** die nicht gesendeten Änderungen des verlassenen Stammbaums gehen sofort
  ([S2.2](#S2.2)). Der Stammbaum, zu dem gewechselt wird, wird erst geöffnet gesendet, bei der nächsten Antwort der
  Brücke. Eine während des Wechsels gespeicherte Änderung bleibt in dem Stammbaum, in dem sie entstand.
- **Eine Kopie ohne die Personen der Forschung:** die App sendet keine Kopie, die die Personen der Forschung kaum
  trägt: die Version der Forschung, auf der der Stammbaum beruht, hat mindestens 10 Personen mit einer Nummer der
  Forschung, die Sendung trüge weniger als 10 % davon, und weniger als 10 % der gesendeten Personen trügen eine
  solche Nummer. Sie sendet sie weder von selbst noch mit **Senden** noch beim Verlassen der Seite; die Änderungen
  bleiben ungesendet in der App. Ein Senden mit der Schaltfläche sagt das in der Meldung „Nicht gesendet: Der
  geöffnete Stammbaum enthält kaum Personen dieser Forschung und würde dort als anderer Stammbaum gelten. Die
  Änderungen bleiben hier.“, **Erneut senden** einer zurückgenommenen Sendung in der Meldung „Nicht erneut
  gesendet: Diese Sendung enthielt nicht die Personen dieses Stammbaums. Die Änderungen bleiben hier.“ Das Senden
  von selbst und das Verlassen der Seite melden nichts; wartende Änderungen zeigt die Markierung.
- **Der Beispiel-Stammbaum** wird nie an eine Forschung gesendet
  ([S1.3.1](S1-connecting-app-and-research.md#S1.3.1)).
- **Ab App 3.32.0:** eine Kopie eines Stammbaums aus einer Forschung wird gar nicht an die Forschung gesendet, auch
  nicht mit der Schaltfläche. Bittet die Forschung über einen Link um die Änderungen, wird der Stammbaum gesendet, der
  zur Forschung gehört ([S1.10](S1-connecting-app-and-research.md#S1.10)).
- **Grenzen:** seit Forschung 1.34.0 lehnt auch die Forschung selbst einen kleinen anderen Stammbaum unter ihrer
  Verbindung ab ([S2.5](#S2.5)). Ein zurückgenommenes Senden, das die Personen des Stammbaums nicht trug, wird nicht
  wieder angeboten ([S2.7](#S2.7)).
- **Gilt seit:** App 3.29.0

<!-- zdroj: app:7e92c784 src/data.ts switchTree/loadStartupTree (switchSeq, id stromu spolu s daty), getDataFor(treeId), save() páruje id s daty · 92f9e978 DataManager.isSwitchingTo(treeId) (odkládá se jen poslání stromu, na který se přepíná; autoDue při odpovědi mostu) · bbcc2b17 src/research-foreign-send.ts foreignSendCheck (FOREIGN_SEND_MIN_BASE 10, FOREIGN_SEND_SHARE 0.1, čísla REFN P…), src/ui/research-sync-ui.ts (auto, ruční, odchod ze stránky) · 302a2d3d (bez navigator.locks bez zámku) · CHANGELOG.cs.md 3.29.0 „Přepnutí stromu“ · prace/1115-app-prepnuti-stromu, prace/1115-app-odeslani-pred-prepnutim · hláška ručního poslání: app:65e7cba0 strings.ts sync.foreignNotSent, sync.undoneForeignNotSent (jen ručně a Poslat znovu) -->

<a id="S2.2.4"></a>
### S2.2.4 Personenlisten, Tabellenansichten und Porträtausschnitte in der Forschung

Manche Einträge hat nur die App: Personenlisten ([A11](A11-lists-of-people.md)), gespeicherte Tabellenansichten
([A6.7.7](A6-views.md#A6.7.7)) und den Ausschnitt eines Porträts aus dem ganzen Foto
([A12.3](A12-portrait-and-couple-photo.md#A12.3)). Die App sendet sie mit dem ganzen Stammbaum auch einer Forschung,
die sie speichern kann. Die Forschung speichert sie so, wie sie kamen, und gibt sie in jeder weiteren Version des
Stammbaums zurück. Deshalb hat sie auch ein Gerät, das den Stammbaum aus der Forschung öffnet
([S5.18](S5-phone.md#S5.18)).

- **Prüft der Code:**
  - die App sendet sie nur einer Forschung, die sagt, dass sie sie speichert. Eine ältere Forschung bekommt den
    Stammbaum wie bisher, ohne sie;
  - die Forschung speichert sie getrennt vom Stammbaum und liest sie nicht. Der Agent sieht sie nicht: Unterlagen,
    Suche, Übersicht und Verlauf der Forschung nennen keine Liste. Die Forschung setzt darin nur die Verweise auf
    Personen und Familien in Nummern der Forschung um. Eine Person, die die Forschung nicht findet, fällt aus der Liste; in der
    eigenen Regel einer Liste bleibt sie als fehlend;
  - die Forschung gibt sie nur einer App-Version zurück, von der sie weiß, dass sie sie lesen kann. Eine Datei für ein
    anderes Programm, eine geschützte Datei und ein Teil des Stammbaums tragen sie nie
    ([S6.6](S6-tree-from-another-program.md#S6.6));
  - jede Liste und Ansicht wird einzeln zusammengeführt: die neuere Änderung gewinnt. Ein Löschen ist eine
    Markierung, die wie jede andere Änderung gewinnt. Eine Liste, die in der Datei fehlt, wird nicht gelöscht: eine
    ältere Datei ohne diese Einträge entfernt nichts;
  - den Ausschnitt eines Porträts gibt die Forschung erst nach dem ersten Senden des Stammbaums zurück, das
    Ausschnitte trug. Bis dahin behält die App ihren eigenen;
  - die Forschung nimmt keine Liste und keine Ansicht an, die sich nicht lesen lässt, und keine Liste oder Ansicht
    über ihrer Grenze: 256 KiB eines Eintrags, höchstens 1000 Listen und 200 Ansichten je Stammbaum (auch mit den
    Markierungen des Löschens). Ein solcher Eintrag bleibt nur in der App, und die Übersicht der Änderungen nennt ihn
    ([S2.5.1](#S2.5.1)).
- **Markierungen Kein Fehler** ([A5.7](A5-tree-check.md#A5.7)) gehen nicht in die Datei des Stammbaums. Die Forschung
  bekommt sie getrennt, ab Forschung 1.42.0 auch die Markierungen an Häusern, die keine Personen haben.
- **App neuer als 3.41.0 (Forschung neuer als 1.46.0):** genauso werden auch Listen von Häusern und Materialien
  gesendet und zurückgegeben ([A11.13](A11-lists-of-people.md#A11.13)). Eine ältere Forschung bekommt sie nicht.
- **Gilt seit:** App 3.37.0, Forschung 1.42.0

<!-- zdroj: app:0a1c0a22, c34a8e7a, 4017e647 src/ged-lists.ts (hlavička _STROM_LISTS/_VIEWS/_CROPS/_NOTERRS, _STROM_LIST, _STROM_VIEW, _STROM_CROP pod OBJE, MAX_LISTS 1000, MAX_VIEWS 200, MAX_DATA_CHARS, mergeAppItems novější _UPD, _DEL, MISSING_PERSON_ID) · src/research-link.ts APP_RECORDS_FEATURE app.records, researchMediaOut · src/ged-exporter.ts:1274 appRecords jen bez privacy a backTo · src/quality-dismiss.ts QUALITY_HOUSE_FEATURE · research:9e415881 src/core/apprecords.ts (data/app/lists.json, views.json, crops.json; APP_LISTS_MAX 1000, APP_VIEWS_MAX 200, APP_DATA_MAX 256 KiB UTF-8; agent nevidí; _STROM_NOTERR projde, značky jen /quality; app.unreadable, app.tooLarge) · src/core/stromapp.ts appReadsAppRecords (brána APP_READS_APP_RECORDS) · src/gedcom/export.ts:186 · 1d553cdc (_STROM_CROPS Y až po první synchronizaci s výřezy, 168 D1) · src/core/live.ts:710 quality.house · CHANGELOG.cs.md 3.37.0 „Domy, seznamy a výzkum“ · dirigent:spec/168 K1.1, P2, O3–O5 · prace/1206-app-168-u3, 1207-app-168-u4, 1206-vyzkum-168-u2, 1207-vyzkum-168-d1 -->

<a id="S2.3"></a>
## S2.3 Was die Forschung mit gesendeten Änderungen tut

Eine Forschung mit Agent schreibt ein Senden sofort. Eine neue Angabe oder Person aus der App ist immer **Hinweis**
mit der Quelle „Änderungen in der Strom-App“, nie Belegt. Die Änderung einer durch einen Eintrag belegten Angabe wird
zum Widerspruch; in einer Forschung neuer als 1.46.0 gilt sie sofort, und eine Frage entsteht nur ausnahmsweise. Die
genauen Regeln stehen in [R5.2](R5-conflicts.md#R5.2); Abschriften von Quellen aus der App in
[R3.5.1](R3-verification-and-citation.md#R3.5.1).

- **Grenzen:**
  - Mit der Option der Forschung `sync.review on` schreibt die Forschung ein Senden nicht sofort. Sie wartet auf das
    Wort des Menschen im Terminal ([R6](R6-awaiting-action.md)); die App zeigt inzwischen **Wartet auf Bestätigung
    in der Forschung.**
  - Nach dem Schreiben lädt die App selbst die neue Version der Forschung, wenn dabei in der App nichts verloren
    ginge.
  - Durch ein Senden entstandene Widersprüche zeigt die App mit der Meldung **Geschrieben, N Widersprüche zu
    entscheiden** mit **Anzeigen**. Entschieden wird in der Forschung (**In der Forschung entscheiden**); der Wert
    aus der App bleibt bis dahin in der App.
- **Bedienung:** Terminal: `strom config set sync.review on|off`, `strom config set sync.edits conflict|user`
  ([R5.2.1](R5-conflicts.md#R5.2.1)). App: das Fenster **Forschung für diesen Stammbaum** zeigt, was die Option
  bedeutet („Änderungen werden in der Forschung erst nach Bestätigung geschrieben.“).
- **Gilt seit:** Forschung 1.5.0; `sync.review` seit 1.12.0
- **Ab Forschung 1.32.0:** `strom sync` eines Stammbaums aus der App (JSON und GEDCOM) behält gemeinsame Ereignisse,
  Rollen, die eigenen Ereignisse **Patenschaft** und **Trauzeuge** und die Beteiligten von Ereignissen
  ([A10](A10-shared-events.md)), wie die Übernahme eines Stammbaums ([R11.3](R11-material-from-the-user.md#R11.3)).
  Eine Forschung, die den Stammbaum aus der App früher übernommen hat, korrigiert sich nicht von selbst; das nächste
  `strom sync` aus der App ergänzt, was fehlt:
  - die Notiz einer Person oder Familie, die die frühere Übernahme auf 500 Zeichen gekürzt hat, auf die ganze Notiz
    (lässt sich zurücknehmen);
  - fehlende eigene Ereignisse von Pate und Trauzeuge als neue Angaben und fehlende Beteiligte von Ereignissen;
  - eine Person oder Familie, die die Übernahme von GEDCOM in der Forschung 1.31 wegen einer langen Notiz mit einem
    Zeichen außerhalb des Grundzeichensatzes (Emoji) ausgelassen hat, wird als neu angeboten.

  Notizen von Ereignissen und Notizen von Beteiligten vergleicht `strom sync` in der Forschung 1.32.0 und 1.33.0
  nicht und ergänzt sie daher nicht; die App hält sie ganz.
- **Ab App 3.28.0:** eine Forschung älter als 1.32.0 gibt gemeinsame Ereignisse und die eigenen Ereignisse von Pate
  und Trauzeuge nicht zurück. Die App übernimmt sie beim Einlesen einer neuen Version einer solchen Forschung aus dem
  vorigen Stand des Stammbaums: die Person erkennt sie an der Nummer in der Forschung, das Ereignis an Art, Datum,
  Ort und Wert, nur wenn die Übereinstimmung eindeutig ist. Ein Ereignis, das die Forschung geändert hat, ist ein
  gewöhnliches Ereignis seiner Person; die anderen Kopien bleiben verbunden.
- **Ab Forschung 1.34.0:** `strom sync` vergleicht auch die Notiz eines Ereignisses, aus der GEDCOM-Datei wie aus
  dem JSON der App, in drei Richtungen: eine Notiz,
  die die Forschung nicht hat, ergänzt es; eine Notiz, die der Benutzer seit der letzten Übergabe geändert hat,
  korrigiert es (die vorige bleibt im Verlauf der Notiz); eine auf beiden Seiten geänderte Notiz überlässt es der
  Wahl. Eine entfernte Notiz entfernt nichts (ab Forschung 1.44.0 schon, [S2.3.4](#S2.3.4)). Zeilen, die der Export in die Notiz schreibt (Stand, Worte des
  Eintrags, Alter), eigene Zeilen der Forschung und die Notiz, die die App jeder Kopie eines gemeinsamen Ereignisses
  gibt, zählen nicht als Änderung. Die Änderung lässt sich zurücknehmen. Ein vom Agenten gestartetes Sync ändert
  weder die Notiz des Benutzers noch die einer importierten Angabe. Eine neue Angabe aus der App überträgt ihre
  Notiz noch nicht.
  - **Welches Ereignis:** ein Ereignis der Datei wird dem Ereignis der Forschung zuerst nach seiner Nummer in der
    Forschung (E…) zugeordnet, die die Datei der App trägt, dann nach den Einzelheiten und dem Namen. Die Notiz eines
    Ereignisses korrigiert nie ein anderes; bei zwei gleichen Ereignissen einer Person (gleiche Art, gleicher Tag und
    gleiche Quelle), die nichts davon unterscheidet, wird bei keinem die Notiz übernommen. Ein unbearbeiteter
    Stammbaum aus der App ändert keine Notiz.
  - **Beschreibung eines benannten Ereignisses und des Militärdienstes (Forschung neuer als 1.46.0):** sie geht als
    Zeile der Notiz des Ereignisses in die App. Eine in der App überschriebene Beschreibung ersetzt in der Forschung
    die alte, eine gelöschte verschwindet auch dort, und eine dazugeschriebene Zeile ist eine Notiz. Hat inzwischen
    auch die Forschung die Beschreibung geändert, entscheidet ein Mensch. Eine Beschreibung, die in einer Datei fehlt,
    die sie nie enthielt, wird nicht entfernt.
  - **Notiz eines Beteiligten:** die Notiz eines Beteiligten eines Ereignisses (Pate, Zeuge…) übernimmt die
    Forschung 1.34.0 aus der App nicht; ab Forschung 1.35.0 übernimmt sie sie nach [S2.3.2](#S2.3.2).
  - **Notizen, die zu einem ähnlichen Ereignis geschrieben wurden:** `strom sync` einer Forschung älter als 1.34.0
    konnte zu einem Ereignis die Notiz eines anderen Ereignisses derselben Person oder Familie mit gleicher Art,
    gleichem Tag, Ort und Wert schreiben, und zu einem Beteiligten seine von der App 3.28.0 gekürzte Notiz. Die
    Forschung 1.34.0 berichtigt das selbst und einmal, beim ersten Start der neuen Version oder beim Start einer
    Brücke, während niemand am Stammbaum arbeitet; gibt es etwas zu berichtigen, wird die Forschung vorher gesichert.
    Sie stellt die Notiz so wieder her, wie sie vor dem Senden war, und die geschriebene bleibt im Verlauf der Notiz.
    Eine seit diesem Senden geänderte Notiz eines Ereignisses lässt sie, wie sie ist.
    - **Ab Forschung 1.35.0:** auf jede so belassene Notiz wartet eine Aufgabe für den Menschen, in **Was wartet** und
      in der App ([R6.2](R6-awaiting-action.md#R6.2), [S4.4](S4-research-from-the-app.md#S4.4)): „Die Notiz von
      {Ereignis} ({Person}) prüfen: eine Sendung der Strom-App schrieb dort die Notiz einer ähnlichen Angabe hinein“.
      Die Aufgabe nennt die Notiz vor dem Senden, was das Senden schrieb, und die Notiz jetzt. Früher sagte es nur
      eine Zeile im Verlauf.

<!-- zdroj: research:src/core/sync.ts (v1.25.2) :1-19 · src/core/config.ts:285 sync.review · src/core/live.ts accepts() :1455 sync.auto write|off|mirror · app:src/ui/research-sync-ui.ts :1-21 · strings.ts sync.statePendingSub, sync.flyConflict, sync.showConflicts, sync.decideInResearch, sync.writtenConflictsSub, treeSettings.effectReview · 1.32.0: research:ac489205 src/core/sync.ts readStromJson (appPersonEvent, appParticipants; fact.new, fact.part, fact.share), research:f8eb2032 note.correct (zkrácená poznámka → celá), research:01125661 (NFD zkrácená poznámka), dirigent:prace/1113-vyzkum-json-intake-drobnosti bod 5 (vynechané osoby 1.31 → nové), postřeh 2 (sync poznámek událostí a účastníků) · 3.28.0: app:80c2ffb9 src/research-link.ts keepEventShares, EVENT_SHARE_FEATURE event.share, eventMatchKey · 1.34.0: research:4cfc233c src/core/sync.ts fact.note, fact.part.note (noteEdits, pick, smazání nic), dirigent:prace/1115-vyzkum-095-cli-drobnosti B1 · párování podle čísla: src/core/sync.ts planSync (byId `2 _STROM_EID`, sure), poznámka účastníka: src/core/stromapp.ts APP_SENDS_PART_NOTES undefined (dirigent:prace/1115-release-vyzkum-1.34.0 Průběh 22:02) · poznámky k podobné události: research:7a556be2 src/core/notefix.ts settleNotes, noteFixes (alike: druh, datum, místo, hodnota; wrongPartNote cut: aplikace před 3.29.0, poznámka > 200 B), applyNoteFixes (noteEdits, marker twin-notes-1), backupBeforeNotes; src/cli/main.ts (první spuštění verze), src/core/live.ts (start mostu) · 1.35.0: research:bb79ee54 askLeftNotes (origin sync:notes-left, waiting, kind other), assets/lang/cs.json notes.left.* · CHANGELOG.cs.md 1.35.0 „Poznámka změněná po odeslání z aplikace“ · dirigent:prace/1116-vyzkum-po-134 bod 2 -->

<a id="S2.3.1"></a>
### S2.3.1 Hauptzitat und entferntes Zitat aus der App

Das Hauptzitat ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2)) und eine von einer Angabe entfernte Zitation
([A3.2.3](A3-evidence-in-the-app.md#A3.2.3)) übernimmt die Forschung als Änderung des Benutzers. Jede lässt sich
zurücknehmen ([S2.7](#S2.7)), und der Verlauf der Forschung sagt, wer und wann.

- **Hauptzitat:**
  - die in der App markierte Zitation ist auch in der Forschung das Hauptzitat
    ([R3.4.5](R3-verification-and-citation.md#R3.4.5)); eine andere Zitation derselben Angabe hört auf, Hauptzitat zu
    sein;
  - das Aufheben erkennt die Forschung, wenn die Datei aus der App auf einer Version der Forschung beruht, in der das
    Hauptzitat war, und es bei der Zitation nicht mehr ist. Bei einer Datei, der die Forschung nichts gegeben hat,
    gilt das Hauptzitat nur als Setzen;
  - ein Hauptzitat bei einer Zitation, die die Forschung nicht hat, fügt die Forschung zuerst hinzu und markiert sie
    dann. Fügt sie die Zitation nicht hinzu, setzt sie das Hauptzitat nicht und sagt es ([S2.5.1](#S2.5.1));
  - ein Hauptzitat bei einer Angabe, deren Datum oder Art der Benutzer in derselben Sendung geändert hat, schreibt
    die Forschung nicht (sie ordnet die Angabe nicht zu); es genügt, es nach dem nächsten Laden erneut zu senden.
- **Entferntes Zitat:**
  - die Forschung entfernt es von der Angabe und merkt sich das Entfernen
    ([R3.4.6](R3-verification-and-citation.md#R3.4.6)). Die Quelle und ihre Bilder bleiben. Ein entferntes Hauptzitat
    hebt auch das Hauptzitat auf;
  - bei einem gemeinsamen Ereignis wird es einmal entfernt, von dem einen gemeinsamen Ereignis der Forschung;
  - entfernt wird nur eine Zitation, die die Angabe in der Version der Forschung hatte, auf der die Datei der App
    beruht. Eine Zitation derselben Quelle, die der Agent später hinzugefügt hat, bleibt.
- **Grenzen:**
  - das Entfernen nimmt die Forschung nur aus der GEDCOM-Datei, die die App über die Brücke sendet, und nur bei
    Geburt, Tod, Ereignissen einer Person, Heirat, Ereignissen eines Paares und Scheidung. Zu einer entfernten
    Zitation einer Person, eines Namens oder eines Paares fragt eine Forschung neuer als 1.45.0 immer ([S2.6](#S2.6)),
    eine ältere behält sie;
  - fehlt in der Datei die ganze Quelle, wird nichts entfernt: die Quelle bleibt mit ihren Zitationen in der
    Forschung und wird in der Forschung gelöscht;
  - eine App, die das Entfernen noch nicht sendet, entfernt nichts; die Zitation bleibt in der Forschung;
  - aus der JSON-Datei der App liest die Forschung das Hauptzitat (ab Datenversion 21), das Entfernen nicht;
  - die App bietet das Hauptzitat nur bei einer Forschung an, die es hält, und bei einer Forschung, die das Entfernen
    nicht übernimmt, sagt sie es ([A3.2.3](A3-evidence-in-the-app.md#A3.2.3)). `_STROM_MAIN` und `1 DATA` › `2 EVEN`
    schreibt die Forschung nur einer App, die sie liest ([A2.7](A2-loading-a-family-tree.md#A2.7)).
- Was die Forschung davon nicht übernommen hat, nennt die App einzeln ([S2.5.1](#S2.5.1)).
- **Gilt seit:** App 3.29.0 mit Forschung 1.34.0

<!-- zdroj: research:355df0a5 src/core/sync.ts fact.main (op event.main, _STROM_HEAD: zrušení), fact.uncite (jen s HEAD, APP_SENDS_UNCITE, BIRT/DEAT/LifeEvent/MARR/události páru/DIV; cite.notCarried, cite.sourceRemoved, cite.olderApp, fact.noMatch, main.notCarried), :5268 · src/core/stromapp.ts:806-820 APP_READS_MAIN_CITATION, APP_SENDS_UNCITE, APP_DATA_MAIN_CITATION 21 · src/core/live.ts features citations.order, citations.main, citations.remove, sync.notWritten.codes · 4cd81f14 (vrácení) · app:src/citation-gates.ts · ZADANI_VYZKUM_hlavni-citace.md 3.2, 4.1, Upřesnění 3 a 5, V6, V7 · spec 095 K2, K3 -->

<a id="S2.3.2"></a>
### S2.3.2 Notiz eines Beteiligten aus der App

Das Detail eines Paten, Zeugen oder anderen Beteiligten eines Ereignisses (Feld **Detail (Gewerbe, „Nachbar“…)**,
[A10.5](A10-shared-events.md#A10.5)), in der App bearbeitet, übernimmt die Forschung als Änderung des Benutzers, wie
die Notiz eines Ereignisses ([S2.3](#S2.3)): eine Notiz, die die Forschung beim Beteiligten nicht hat, ergänzt sie;
eine Notiz, die der Benutzer seit der letzten Übergabe geändert hat, korrigiert sie; eine seitdem auch in der
Forschung geänderte Notiz, oder eine ohne bekannte Übergabe, überlässt sie der Wahl. Die Änderung lässt sich
zurücknehmen ([S2.7](#S2.7)).

- **Woher:** aus der GEDCOM-Datei der App 3.29.0 und neuer und aus der JSON-Datei der App mit Datenversion 21 und
  höher, aus einer Datei wie aus dem, was die App direkt über die Brücke sendet. Aus einer älteren App oder aus einer
  Datei, die ihre Version nicht nennt, wird die Notiz eines Beteiligten nicht übernommen.
- **Kürzere Notiz:** eine Notiz, die nur der Anfang der Notiz der Forschung ist, wird nie von selbst übernommen. Ein
  in der App 3.28 gespeicherter Stammbaum trägt eine längere Notiz eines Beteiligten auch in einer neueren App gekürzt,
  und die Forschung erkennt nicht, ob die App oder der Benutzer sie gekürzt hat. Als Anfang zählt auch ein Schnitt
  zwischen einem Buchstaben und seinem Akzent („sedla“ von „sedlák“) und ein zerbrochenes Zeichen am Ende.
  - kürzer als die Notiz der Forschung: `strom sync` sagt es in einer Zeile
    `nicht übernommen: kürzer als in der Forschung — ob sie übernommen wird, steht unter „Wartet“`, und das Schreiben
    legt eine Aufgabe an, die auf den Menschen wartet: „Die Notiz aus der Strom-App bei {Ereignis} ({Person}), {wer},
    ist kürzer als in der Forschung – übernehmen oder beibehalten?“, mit beiden Notizen. Die Aufgabe steht in **Was
    wartet** und in der App ([S4.4](S4-research-from-the-app.md#S4.4)). Die App 3.30.0 hat in **Was geschrieben
    wurde** ([S2.5.1](#S2.5.1)) die Zeile „kürzeres Detail eines Paten oder Zeugen nicht übernommen: die Forschung
    fragt unter „Wartet auf Bearbeitung“, ob es übernommen wird“;
  - nur kürzer als das, was die App von der Forschung bekommen hat (die Forschung hat die Notiz inzwischen geändert):
    nichts wird geschrieben und niemand gefragt.
- **Sie fragt einmal:** derselbe Stammbaum, erneut gesendet, legt keine neue Aufgabe an, auch nicht nach der
  Entscheidung. Das Zurücknehmen des Sendens ([S2.7](#S2.7)) verwirft die Aufgabe, die noch wartet.
- **Eine Frage ist keine Änderung:** `strom sync` zählt eine Frage getrennt von den Änderungen der Forschung („N
  Änderungen gegenüber der Forschung, N Fragen zu entscheiden“; gibt es nur eine Frage, „Durch … hat sich in der
  Forschung nichts geändert: N Frage wartet unter ‚Wartet‘“). Derselbe Stammbaum, erneut gesendet, solange die Frage
  wartet, sagt „Eine Frage einer früheren Sendung wartet weiter unter ‚Wartet‘“ mit der Nummer der Aufgabe.
- **Der Mensch entscheidet:** **Die kürzere Notiz aus der App übernehmen** schreibt die kürzere Notiz beim
  Beteiligten, **Die Notiz der Forschung beibehalten** lässt die Notiz der Forschung; die Aufgabe ist in beiden Fällen
  erledigt. Der Agent führt die Entscheidung nur nach der Antwort des Menschen auf die Aufgabe aus
  ([R6.6](R6-awaiting-action.md#R6.6)). Hat sich die Notiz der Forschung seit der Frage geändert, schreibt das
  Übernehmen nichts und sagt es.
- **Grenzen:** eine Notiz, die die Datei nicht mehr hat, entfernt nichts. Eine Notiz wird nur bei einem Beteiligten
  in derselben Rolle übernommen und nur bei einem Ereignis, das die Forschung sicher zuordnet ([S2.3](#S2.3),
  Welches Ereignis).
- **Bedienung:** Terminal: **Was wartet** → die Aufgabe → **Die kürzere Notiz aus der App übernehmen** oder **Die
  Notiz der Forschung beibehalten**; `strom sync note T… take|keep`.
- **Gilt seit:** Forschung 1.35.0 (App 3.29.0, Daten 21); die Zeile in **Was geschrieben wurde** ab App 3.30.0

<!-- zdroj: research:bb79ee54 src/core/stromapp.ts APP_SENDS_PART_NOTES "3.29.0", appSendsPartNotes · research:28237d57 APP_DATA_PART_NOTES 21, appDataPartNotes · src/core/sync.ts planSync partNotes, partNoteDiff (add / correct / pick; mine podle role a osoby; given; p.note povinná: odebraná nic; jen sure), cutShort (noteLine, NFD), sentNote (U+FFFD, půlka páru) · research:fb94435f src/core/shorternote.ts SHORTER_ORIGIN sync:note-shorter, shorterAsked (jednou, dropped ne), askShorterNote (waiting, kind other), decideShorterNote (personWrites nebo answers; shorter.changed) · src/commands/sync.ts sync note (person, agentMay s odpovědí) · src/cli/menu-waiting.ts shorterNote (take/keep) · assets/lang/cs.json ui.sync.do.note.shorter, note.shorter.*, ui.wait.a.shorter.* · CHANGELOG.cs.md 1.35.0 „Poznámka účastníka z aplikace Strom“ · app:2c2cec57 strings.ts sync.nw note.shorter, participantNote · dirigent:prace/1116-vyzkum-po-134, 1116-vyzkum-poznamka-kratsi, 1116-vyzkum-app-data-part-notes · research:7a4b3e5c src/commands/sync.ts asksPerson (otázka ≠ změna), ui.sync.title.asks / title.both / done.asks / done.asked, ui.sync.waiting; src/core/sync.ts planSync waiting (shorterWaiting) -->

<a id="S2.3.3"></a>
### S2.3.3 Reihenfolge der Ehen aus der App

Die von Hand gesetzte Reihenfolge der Ehen einer Person ([A6.1.7](A6-views.md#A6.1.7)) übernimmt die Forschung bei
`strom sync` als Wort des Benutzers. Sie schreibt sie bei der Person als Reihenfolge ihrer Familien mit der Marke
von Hand und ordnet danach die Familien der Person in ihren Dateien.

- **Woher:** aus der GEDCOM-Datei der App (Zeilen `FAMS` und `_STROM_FAMS_ORDER MANUAL`,
  [A2.7](A2-loading-a-family-tree.md#A2.7)) und aus einer JSON-Datei (Reihenfolge der Verbindungen und Marke der
  Reihenfolge von Hand). Eine Reihenfolge ohne Marke (anderes Programm, ältere App) ändert nichts; ein Stammbaum ohne
  Änderung der Reihenfolge ändert nichts.
- **Zeilen von `strom sync`:**
  - „{n}. {who}: Ehen in der von Hand gesetzten Reihenfolge — 1. {Partner} · 2. {Partner}“ → „als Reihenfolge der
    Ehen geschrieben“;
  - ohne die Kopie, die die Forschung der App gab, und mit einer eigenen Reihenfolge der Forschung von Hand: „nur
    nach Auswahl (--only)“;
  - „{n}. {who}: Ehen wieder nach den Daten geordnet“ → „die Reihenfolge von Hand aufgehoben (in der App nach den
    Daten)“. Die Reihenfolge der Familien bleibt, nur die Marke von Hand verschwindet.
- **Nach Daten** kommt nur dann in die Forschung zurück, wenn die App die Marke kennt (JSON-Datei mit Datenversion
  28 und höher oder eine App, die die Forschung als solche kennt), die Kopie der Forschung die Reihenfolge von Hand
  hatte, die Forschung sie von Hand hat und das Senden nicht nur ein Teil des Stammbaums ist. Geschrieben wird sie
  nur bei `strom sync` eines Menschen (Terminal oder Brücke der App). Ein Agent schreibt sie nicht: „nicht
  geschrieben: zurück zu den Daten stellt nur der Benutzer“.
- **Ausgaben der Forschung:** eine GEDCOM-Datei schreibt die Familien einer Person (`FAMS`) in ihrer Reihenfolge.
  `_STROM_FAMS_ORDER MANUAL` steht nur in der Datei für die App Strom (`output/tree-strom.ged`,
  `strom export gedcom --for strom`, Brücke), nie in der Datei für andere Programme (`output/tree.ged`). Der Name
  nach der letzten Ehe kommt bei einer Person mit Reihenfolge von Hand aus der letzten in der Reihenfolge
  ([A4.6.1](A4-surnames-and-families.md#A4.6.1)).
- **Ältere Forschung:** eine Forschung ohne Reihenfolge der Ehen (Brücke ohne die Funktion `person.marriageOrder`)
  kennt die Reihenfolge nicht. Die App lässt der Person dann beim Laden einer Version der Forschung, beim
  anschließenden Laden und bei der Entscheidung eines Widerspruchs die bisherige Reihenfolge und Marke: Personen paart
  sie nach REFN, Ehen nach der REFN des Partners, neue Ehen aus der Forschung kommen nach den übrigen. Mit einer
  neueren Forschung entscheidet die Reihenfolge der Forschung.
- **Grenzen:** eine Stammbaumdatei aus der App und ein JSON-Stammbaum, die in die Forschung übernommen werden,
  behalten die Reihenfolge von Hand. Rückgängig geht es wie bei einem anderen Senden ([S2.7](#S2.7)): der Schritt
  `person.order` stellt den vorigen Stand her.
- **Bedienung:** App: **Senden** ([S2.2](#S2.2)); Terminal: `strom sync`, `strom sync --only <Nummern>`.
- **Gilt seit:** Forschung 1.38.0, App 3.33.0

<!-- zdroj: research:c738aa1c src/core/sync.ts planSync marriage.order (famsManual, user / pick bez base s vlastním ručním; remove jen knows: strom-json dataVersion ≥ APP_DATA_FAMS_ORDER 28 nebo appKnowsFamsOrder, !partial, b.famsManual, o.famsManual), apply (remove jen person = tree.personWrites, jinak kept; families zůstanou, manual pryč; undo person.order) · src/commands/sync.ts:237 ui.sync.do.order(.dates|.kept), ui.sync.do.pick · assets/lang/cs.json ui.sync.marriage.order, marriage.order.dates, do.order* · src/gedcom/export.ts familiesInOrder, _STROM_FAMS_ORDER jen Strom soubor (appKnowsFamsOrder, liveged.ts unknown true) · src/core/stromapp.ts APP_KNOWS_FAMS_ORDER · research:583fde87, 1d4311d0, d0b1974e (importGedcom fromApp, importStromJson manualOrder; married.ts; live.ts BRIDGE_FEATURES person.marriageOrder) · app:81fd1055 src/research-link.ts keepMarriageOrder (MARRIAGE_ORDER_FEATURE; REFN osob a partnerů; načtení, navazující načtení, rozpor) · spec 152 -->
<a id="S2.3.4"></a>
### S2.3.4 In der App Entferntes und Überschriebenes: Notizen, Namen, Erzählungen, Materialien und Quelle

Die Forschung vergleicht den gesendeten Stammbaum in drei Richtungen: mit dem Stand, den die App zuletzt von der
Forschung bekommen hat, und mit dem Stand der Forschung jetzt. Was der Benutzer in der App entfernt oder
überschrieben und die Forschung seitdem nicht geändert hat, schreibt die Forschung als Änderung des Benutzers. Nichts
wird endgültig gelöscht: der vorige Wortlaut bleibt im Verlauf und lässt sich zurückholen.

| Angabe | In der App entfernt | In der App überschrieben | Zurückholen in der Forschung |
|---|---|---|---|
| Notiz einer Person und eines Paares | zurückgezogen mit dem Grund „in der Strom-App entfernt“; nur einige Zeilen entfernt = Korrektur | Korrektur an Ort und Stelle, nie eine zweite Notiz daneben | `strom note restore` |
| Notiz eines Ereignisses | die entfernten Zeilen fallen weg; keine Zeile = Notiz weg | Korrektur ([S2.3](#S2.3)) | `strom sync undo` |
| Notiz eines Beteiligten | zurückgezogen | Korrektur ([S2.3.2](#S2.3.2)) | `strom sync undo` |
| weiterer Name, den der Benutzer oder ein übernommener Stammbaum gegeben hat | zurückgezogen mit Verlauf | der neue geschrieben, der alte zurückgezogen, nie zwei Namen | `strom name restore` |
| Erzählung einer Person oder Familie | zurückgestellt mit Grund | ersetzt die Erzählung der Forschung, die vorige zurückgestellt | `strom story restore` |
| Notiz eines Materials | zurückgezogen mit Grund | Korrektur mit Verlauf | `strom note restore` |
| Notiz einer Quelle (ab Forschung 1.49.0) | zurückgezogen, wenn die Forschung sie inzwischen nicht geändert hat; sonst nur gemeldet | Korrektur | `strom sync undo` |
| Autor und Archiv einer Quelle | entfernt (Archiv nur das eigene Archiv der Quelle, nicht das Archiv des Buchs) | geschrieben, der vorige im Verlauf | `strom sync undo` |

- **Prüft der Code:**
  - **auf beiden Seiten geändert:** was die Forschung seit der Übergabe geändert hat, wird weder zurückgezogen noch
    überschrieben. Eine überschriebene Notiz (auch die Notiz einer Quelle), Erzählung, ein überschriebener Autor oder
    ein überschriebenes Archiv der Quelle sind dann eine Wahl in der Forschung; zu Entferntem fragt die Forschung
    ([S2.6](#S2.6)); in der Forschung entfernt es auch ein Befehl (`strom note retract …`, `strom name retract …`,
    `strom story retract …`, `strom input edit I… --title ""`);
  - **ohne den Stand, von dem die Sendung ausgeht** (ältere Forschung, erste Sendung): nichts wird zurückgezogen, nur
    gemeldet; eine überschriebene Erzählung, Autor und Archiv der Quelle sind eine Wahl in der Forschung;
  - zu einem Namen aus einem Eintrag, einer Transkription und einer Seite der Quelle, in der App entfernt, fragt die
    Forschung: die Worte eines Eintrags zieht eine Sendung nie von selbst zurück;
  - als Änderung zählen weder eine von der App gekürzte Notiz noch die Notiz der Geburt, die die App in der Notiz der
    Person hält. Eine Datei der App, die das Datum keines Materials trägt (etwa von Hand über `strom sync` gesendet),
    entfernt kein Datum eines Materials;
  - eine Sendung, in der etwas fehlt und die Forschung es nicht zurückgezogen hat, sagt nie „nichts Neues“: sie nennt
    die Zahl der nicht geschriebenen Änderungen mit dem Grund und die Zahl der Fragen. Ein unveränderter Stammbaum
    sind 0 Änderungen ohne Meldung;
  - **ein vom Agenten gestartetes Sync** zieht die Notiz eines Ereignisses, die Notiz eines Beteiligten und einen
    weiteren Namen des Benutzers weder zurück noch überschreibt es sie: zu Entferntem fragt es den Menschen,
    Überschriebenes sagt es nur. Eine Erzählung, die die Datei bringt, schreibt es als Entwurf zur Freigabe durch den
    Menschen ([R6.3.2](R6-awaiting-action.md#R6.3.2)); die Vorschau sagt es vorher („als Entwurf der Geschichte
    geschrieben – der Benutzer gibt ihn frei“).
- **Eine Quelle hat einen Autor:** `strom source add|edit --author "…"` (leer löscht ihn), `strom source show`; der
  Export trägt ihn als Autor der Quelle. Aus der App liest ihn die Forschung aus dem Feld des Autors oder aus der
  Zeile „Autor: …“ der Notiz der Quelle.
- **In der App:** eine nicht geschriebene Änderung in **Was geschrieben wurde** ([S2.5.1](#S2.5.1)) sagt, was sie
  betrifft: **Erzählung**, **Autor der Quelle**, **Archiv der Quelle**, **Angabe des Anhangs (Titel)** oder
  **Angaben des Anhangs (Datum, Notiz)**.
- **Bedienung:** Terminal: `strom note restore`, `strom name restore`, `strom story restore P…`,
  `strom story show P… --history`, `strom person show P…` (Erzählung der Person), `strom sync undo I…`. App: nur das
  Senden.
- **Gilt seit:** Forschung 1.44.0; die Frage zu Entferntem in einer Forschung neuer als 1.45.0 (bis dahin wurde es nur
  gemeldet); was eine nicht geschriebene Änderung betrifft, ab App 3.39.0; die Notiz einer Quelle ab Forschung 1.49.0
  mit App 3.44.0 (**Was gesendet wird** und die nicht geschriebenen Änderungen nennen sie **Notiz zur Quelle**)

<!-- zdroj 1.49.0: research:7ec14315 (source.note; sync undo) · app:635b7cad strings.ts sourceNote · app:docs/ZADANI_VYZKUM_214-ged-citace.md §4 -->
<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 · research:d2c532b8 (hláška místo „nic nového“), 54b21fae, 76d6d840 (poznámka osoby a páru), 2aecce96 (starší kopie bez _STROM_HEAD), 6bbfc776 (poznámka faktu a účastníka, další jméno, přepis a strana pramene), 10f73327 (agentův sync: poznámka faktu, účastníka, jméno uživatele jen sync.origin), f2c08123, 6902b7ed (materiály, datum jen s daty souborů), 1735c17a (vyprávění: story restore|retract, story show --history, person show), 234da68c (autor a archiv pramene, source add|edit --author, AUTH, řádek „Author|Autor:“), f6279a60, fc6a7170 (agentův sync: vyprávění jako koncept, náhled) · src/core/sync.ts storyDiff, notesDiff, mediaGone · assets/lang/cs.json ui.sync.do.story.draft · app:9d01c92f strings.ts sync.nwWhat · CHANGELOG.cs.md 1.44.0 · dirigent:spec/195 -->

<a id="S2.4"></a>
## S2.4 Strom-Archiv und Forschung ohne Agent

Das Strom-Archiv und eine Forschung, die auf ihren Agenten wartet, spiegeln den Stammbaum aus der App: es gilt das
Wort aus der App. Sie schreiben jedes Senden sofort, auch wenn `sync.review` eingeschaltet ist.

- **Grenzen:**
  - Die Änderung einer durch einen Eintrag belegten Angabe legt keinen Widerspruch an; die Angabe aus dem Eintrag
    wird mit Begründung zurückgezogen. Der Widerspruch der Eltern und der Widerspruch einer entfernten Person
    entstehen auch hier ([R5.2.1](R5-conflicts.md#R5.2.1)).
  - Was in der App gelöscht wird, legt die Forschung mit Begründung beiseite, und es lässt sich zurückholen.
  - Was das Strom-Archiv hat und dieses Fenster der App nie hatte, löscht das Archiv nicht. Die App nennt das bei
    nicht übernommenen Änderungen: **das Strom-Archiv behält sie weiterhin: dieses Fenster hatte diese Angaben nie**.
  - Aufgaben, eine Abschrift aus der App zu prüfen, entstehen hier nicht, weil niemand liest
    ([R3.5.1](R3-verification-and-citation.md#R3.5.1)).
- **Gilt seit:** Forschung 1.12.0

<!-- zdroj: research:src/core/sync.ts (v1.25.2) :2283-2287 mirror = actsAsArchive, gone :2355 · app:strings.ts treeSettings.effectArchive, sync.notWrittenKept, sync.archiveBridgeDownSub · spec 002 -->

<a id="S2.5"></a>
## S2.5 Was die Forschung nicht annimmt

Die Forschung kann ein Senden ganz ablehnen oder nur einen Teil schreiben. Änderungen, die sie nicht geschrieben hat,
bleiben in der App, und nichts geht verloren.

| Wann | Was die App sagt |
|---|---|
| der Stammbaum ist größer als 200 MB | der Stammbaum ist zu groß, um ihn so zu senden; er lässt sich als GEDCOM exportieren und in der Forschung laden |
| der Stammbaum gehört zu einer anderen Forschung | dieser Stammbaum gehört zu einer anderen Forschung |
| der Stammbaum sieht nicht nach dem Stammbaum dieser Forschung aus | er lässt sich exportieren und in der Forschung als weiterer Stammbaum laden |
| der Stammbaum kam leer oder unlesbar an | der Stammbaum kam leer oder unlesbar an |
| die Forschung übernimmt den Stammbaum gerade | die Forschung übernimmt diesen Stammbaum gerade |
| die Kopie des Stammbaums hat noch keine Nummern der Personen der Forschung | **Nicht gesendet.** Zuerst **Version der Forschung laden** |

- **Grenzen:**
  - Das Schreiben stellt die Forschung zurück, wenn der Stammbaum auf einem anderen Computer versiegelt ist (**Auf
    diesem Computer übernehmen**), wenn die Dateien im Cloud-Ordner noch nicht heruntergeladen sind oder wenn der
    Datenträger voll ist. Die Änderungen warten bis dahin ungesendet.
  - Schreibt die Forschung nur einen Teil, zeigt die App **Übernommen N, nicht übernommen M** und bei jeder
    nicht übernommenen Änderung den Grund (zum Beispiel „keine gemeinsame Grundlage: in der Forschung wählen“).
  - Nach einer Ablehnung hält das automatische Senden an. Von selbst wird erst nach einer weiteren Änderung wieder
    gesendet.
- **Bedienung:** App: **Die Forschung hat die Änderungen nicht angenommen** im Panel der Forschung, **Erneut
  versuchen**, **Details (zum Weitergeben)**
- **Gilt seit:** App 3.11.0 (Forschung 1.12.0); zurückgestelltes Schreiben seit Forschung 1.20.0
- **Ab Forschung 1.26.0:** ein großer Stammbaum (etwa 1.500 Personen und mehr), der unter Windows übernommen wird,
  wird ganz geschrieben. Früher endete das mit einem Git-Fehler über einen zu langen Befehl (ENAMETOOLONG), und
  nichts wurde geschrieben.
- **Ab Forschung 1.34.0:** die Forschung lehnt auch einen kleinen anderen Stammbaum ab, der unter ihrer Verbindung
  gesendet wurde (etwa den Beispiel-Stammbaum) und in dem weniger als die Hälfte der Personen ihres Stammbaums
  bleibt: von den gesendeten Personen haben weniger als 10 % eine Nummer der Forschung (bei 10 und mehr gesendeten)
  oder keine (bei 5 und mehr). Nichts wird geschrieben, und die Änderungen bleiben in der App. Ist es gewollt, nimmt
  das Terminal eine solche Datei: `strom sync <Datei> --force`.

<!-- zdroj: research:src/core/sync.ts (v1.25.2) SYNC_MAX_BYTES :1325, tree.empty :1218, tree.other-research :2038, tree.foreign :2068, tree.no-ids :2345 · src/core/live.ts seal.foreign, tree.not-downloaded, disk.full · app:src/research-write-held.ts · strings.ts sync.refusedCodes, sync.refusedDetails, sync.noIdsToast, sync.held, sync.writtenCount, sync.notWrittenPick, sync.rejectedAutoSub · 1.26.0: research:src/core/git.ts commitAll po částech (commit 0e7238fc) · 1.34.0: research:4a5887dc src/core/sync.ts planSync (jiný strom: poslaných ≥ 10 a s id výzkumu < 10 %, nebo ≥ 5 a žádná; kept < given/2, strangers > 0; --force) · CHANGELOG.cs.md 1.34.0 „Jiný rodokmen pod jménem výzkumu“ · prace/1115-vyzkum-cizi-strom -->

<a id="S2.5.1"></a>
### S2.5.1 Nicht übernommene Änderungen einzeln

Eine Forschung, die zu jeder nicht übernommenen Änderung den Grund als Code sendet, bekommt in der App bei jeder
solchen Änderung eine eigene Zeile mit dem Grund in den Worten der App.

- **Meldung:** wenn die Forschung aus einer Sendung nichts übernommen, die Änderungen aber benannt hat: „Die Forschung
  hat 3 Änderungen nicht übernommen. Die Änderungen bleiben hier in der App.“ mit **Anzeigen**. Der Abschnitt der
  Sendung im Panel der Forschung hat die Überschrift „3 Änderungen nicht übernommen“. Eine solche Sendung sagt nie
  „nichts Neues“.
- **Liste:** **Was geschrieben wurde** ([S2.2.1](#S2.2.1)) hat bei jeder nicht übernommenen Änderung eine Zeile
  Person · Angabe · Quelle (Person und Quelle lassen sich öffnen, was nicht bekannt ist, entfällt; „Änderung“, wenn
  weder Person noch Quelle bekannt sind) und den Grund:

| Wann | Was die App sagt |
|---|---|
| eine ältere App, die das Entfernen von Zitaten nicht sendet | Zitat bleibt in der Forschung: diese App-Version sendet Entfernungen noch nicht |
| in der Datei fehlt die ganze Quelle | die Quelle bleibt mit ihren Zitaten in der Forschung; gelöscht wird eine Quelle in der Forschung |
| die Quelle ist von einer ganzen Person oder Familie verschwunden | das Zitat bleibt in der Forschung; dort lässt es sich entfernen |
| ein Hauptzitat bei einer Zitation, die die Forschung nicht hinzugefügt hat | Hauptzitat nicht gesetzt: die Forschung hat dieses Zitat nicht übernommen |
| die Angabe wurde nicht zugeordnet | die Forschung hat diese Angabe nicht gefunden (Datum oder Art geändert) |
| die Forschung hat die Angabe inzwischen zurückgenommen | die Forschung hat diese Angabe inzwischen zurückgezogen; sie kommt nicht mehr in die App zurück |
| in der Datei fehlt eine Person, Angabe, ein Name, Kind oder Partner, und die Forschung hat es nicht zurückgezogen ([S2.6](#S2.6)) | hier entfernt, in der Forschung geblieben: Dieses Fenster hatte die Angabe nie, oder die Forschung entfernt diese Art nicht |
| eine in der App mit einer anderen zusammengeführte Person | die Person ist hier mit einer anderen zusammengeführt; in der Forschung sind es noch zwei |
| eine inzwischen anderswo entfernte Person | die Person wurde inzwischen anderswo entfernt; nach dem Laden der Forschung verschwindet sie auch hier |
| Zeugen eines Paares, zu dem die Forschung keine Hochzeit hat | Zeugen nicht geschrieben: Die Forschung hat keine Hochzeit dieses Paares |
| dazu wartet schon ein Widerspruch | dazu wartet schon ein offener Widerspruch |
| eine spätere Sendung aus einem anderen Fenster | eine spätere Sendung aus einem anderen Fenster hat die Angabe geändert; diese Kopie ist älter |
| die Bestätigung einer Angabe, die die Forschung inzwischen geändert hat | Bestätigung nicht übernommen: die Forschung hat die Angabe inzwischen geändert |
| eine Beziehung des Kindes mit einem Wort, das die Forschung nicht kennt | Beziehung des Kindes: die Forschung kennt dieses Wort nicht |
| eine Namensgruppe, die die Forschung inzwischen geändert hat | die Forschung behält ihre Namensgruppe (inzwischen geändert) |
| eine Namensgruppe mit Warnung | Namensgruppe: in der Forschung nur mit Warnung |
| ein Wert aus einem Import oder vom Benutzer, den der Agent nur vorschlägt | ein Wert aus einem Import oder vom Nutzer: die Forschung schlägt ihn nur vor |
| die Person wurde nicht zugeordnet | die Forschung hat die Person nicht zugeordnet |
| ein Schreiben, das die Forschung vornehmen wollte und das fehlgeschlagen ist | das Schreiben in der Forschung ist fehlgeschlagen |
| ein Code, den die App nicht kennt | nicht übernommen |

- Änderungen, die die Forschung schreiben wollte und bei denen es fehlgeschlagen ist, stehen in derselben Liste,
  nicht in einer eigenen Meldung. Gründe, die die App schon früher angab (wartet auf eine Wahl, das Archiv behält
  sie, Person entfernt, zurückgenommen), behalten ihre bisherigen Worte.
- **Eine Angabe, die die Forschung inzwischen zurückgenommen hat** (`strom event retract`,
  [R3.1](R3-verification-and-citation.md#R3.1)), nach der Version, auf der die Datei der App beruht: ein entferntes
  Zitat, ein Hauptzitat, ein neues Zitat, eine Notiz, ein Detail oder eine Bestätigung einer solchen Angabe wird
  nicht geschrieben, und jede hat in der Liste eine Zeile mit diesem Grund. Die Zitate der zurückgenommenen Angabe
  bleiben in der Forschung. Das Terminal schreibt bei `strom sync`: „nicht geschrieben: die Forschung hat diese
  Angabe inzwischen zurückgenommen (sie kommt nicht in die App zurück)“.
- Die Zeile eines neuen Zitats, das die Forschung nicht übernommen hat, nennt alle zitierten Quellen, die der
  Stammbaum hat, auch eine in der App neue Quelle.
- Was die Forschung nicht geschrieben hat, wird mit der nächsten Sendung erneut versucht ([S2.2.1](#S2.2.1)), und der
  Grund wird jedes Mal genannt. Wie viele Löschungen die Forschung übernommen hat, zu wie vielen sie fragt und wie
  viele sie behalten hat, sagen **In der Forschung entfernt: N**, **Wartet auf Entscheidung: N** und **Nach früherer
  Entscheidung in der Forschung geblieben: N**.
- Ein späterer Stand der Forschung ergänzt dieselbe Liste ohne Meldung.
- **Was die Änderung betrifft:** ab App 3.39.0 nennt die Zeile einer nicht übernommenen Änderung auch eine
  Erzählung, den Autor der Quelle, das Archiv der Quelle und die Angaben des Anhangs ([S2.3.4](#S2.3.4)).
- **Eine Personenliste und eine Tabellenansicht** ([S2.2.4](#S2.2.4)), die die Forschung nicht angenommen hat, haben
  die Zeile „Personenliste“ oder „Tabellenansicht“ · Name und den Grund: „die Forschung konnte es nicht lesen; es
  bleibt nur hier in der App“ oder „über der Grenze der Forschung (Größe oder Anzahl der Listen und Ansichten); es
  bleibt nur hier in der App“. Gilt ab App 3.37.0 mit Forschung 1.42.0.
- **Den Agenten fragen:** bei nicht übernommenen Änderungen hat eine App neuer als 3.41.0 einen Link, der eine Frage
  dazu an den Agenten der Forschung übergibt ([A1.7](A1-the-app-in-brief.md#A1.7)).
- **Grenzen:** eine Forschung ohne Codes verhält sich wie bisher: eine Sendung, aus der sie nichts übernommen hat,
  meldet „Die Forschung hat aus dieser Sendung nichts Neues übernommen.“ Die Gründe bei Zitationen (die ersten drei
  Zeilen der Tabelle) sendet die Forschung nur einer App, die das Hauptzitat liest; eine ältere App bekommt sie
  nicht.
- **Gilt seit:** App 3.29.0 mit Forschung 1.34.0; Personenlisten und Tabellenansichten App 3.37.0 mit Forschung
  1.42.0; Gründe und Zahlen bei Löschungen App neuer als 3.40.0 mit Forschung neuer als 1.45.0

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 strings.ts notWrittenGone, person.merged, witness.noMarriage, cite.notCarried, asksToDecide, goneRemovedN, goneKeptN · app:42743a55 src/ui/research-changes-ui.ts nwAppRecordRow · strings.ts sync.nw.app.unreadable, app.tooLarge, typeList, typeView · research:9e415881, 1d553cdc src/core/apprecords.ts notWritten app.unreadable, app.tooLarge -->
<!-- zdroj: app:1e10a1dd src/ui/research-sync-ui.ts:1985-2005 (SYNC_NW_CODES_FEATURE, notTakenToast, nothingTakenToast), :2849 notTakenTitle · src/ui/research-changes-ui.ts nwReason, NW_TODAY_WHY · strings.ts sync.notTakenToast, notTakenTitle, nw.*, nwUnknown, nothingTakenToast · research:355df0a5 src/core/sync.ts notWritten codes, skipped codes, /status sends[].notWritten (nejvýš 50) · ZADANI_VYZKUM_hlavni-citace.md V4, V5 · spec 095 K3.4 · event.retracted: app:bcf456ee strings.ts sync.nw.event.retracted (notWritten i skipped), src/ui/research-changes-ui.ts nwRowParts more (cites) · research:4a5887dc src/core/sync.ts retractedDiff (code event.retracted: fact.uncite, fact.main, fact.cite s cites, fact.note, fact.detail, fact.confirm), cli/ui.ts + cs/de/pl.json ui.sync.do.event.retracted · prace/1115-vyzkum-095-retract · app:abfaf2ea -->

<a id="S2.6"></a>
## S2.6 In der App entfernte Person

Was in der App gelöscht wird, geht mit der nächsten Sendung in die Forschung: eine Person, eine Angabe, ein Detail
davon, ein Beteiligter, ein Kind, ein Partner, ein Paar, ein weiterer Name, eine Notiz, eine Erzählung. Die Forschung
zieht es zurück und behält es mit dem Grund im Verlauf; endgültig verschwindet nichts, und die Sendung lässt sich
zurücknehmen (`strom sync undo`). Wo ein Eintrag die Angabe belegt oder nicht sicher ist, dass das Löschen gilt, fragt
die Forschung. Was sie nicht zurückgezogen hat, nennt die App mit dem Grund ([S2.5.1](#S2.5.1)). Das Strom-Archiv
spiegelt das Entfernen ([S2.4](#S2.4)).

- **Prüft der Code:** was die Forschung mit einem Löschen macht:
  - **sie zieht selbst zurück**, wenn kein Eintrag die Angabe belegt, die Forschung sie inzwischen nicht geändert hat
    und das sendende Fenster der App sie nachweislich hatte (sie war in der Version, von der seine Daten ausgehen);
  - **sie fragt** in **Wartet auf Bearbeitung** ([R5.6.1](R5-conflicts.md#R5.6.1)), wenn ein Eintrag die Angabe
    belegt, wenn die Forschung sie inzwischen geändert hat oder wenn nicht sicher ist, dass das Fenster sie hatte. Sie
    fragt auch zu jeder Person, wenn auf einmal mehr als 10 Personen und zugleich mehr als ein Zehntel des Stammbaums
    verschwunden sind, und zu jedem Löschen, wenn der Agent das Sync gestartet hat. Eine Transkription und eine Seite
    der Quelle sowie ein Zitat einer Person, eines Namens oder eines Paares entfernt sie nie ohne Frage;
  - **sie meldet nur**, wenn das Fenster die Angabe nie hatte, die Datei nur ein Teil des Stammbaums ist oder die
    Sendung die Version nicht trägt, von der sie ausgeht.
- Eine in der App mit einer anderen zusammengeführte Person ist keine gelöschte Person; die Forschung zieht sie nicht
  zurück.
- Zu demselben Löschen fragt die Forschung einmal. Was behalten werden soll, bleibt.
- **Zurücknehmen:** ein Löschen, das in der App über **Rückgängig** zurückgenommen und aus einem Fenster gesendet
  wird, das vom Löschen weiß, bringt die Angabe auch in der Forschung zurück, und eine wartende Frage schließt sich.
  Ein Fenster, das vom Löschen nichts weiß, bringt die zurückgezogene Angabe nicht zurück.
- Was früher gelöscht wurde und in der Forschung geblieben ist, wartet in einem Eintrag
  ([R6.1](R6-awaiting-action.md#R6.1)).
- **Grenzen:** entfernt ein Fenster der App eine Person und wird sie anderswo inzwischen bearbeitet, fragt die
  Forschung, ob die Person im Stammbaum bleibt ([R5.2](R5-conflicts.md#R5.2), Punkt 6). Die App zeigt eine Frage je
  Person:
  - **In einem anderen Fenster entfernt:** **In den Stammbaum zurückholen** oder **Entfernt lassen**;
  - **Anderswo bearbeitet:** **Aus dem Stammbaum entfernen** oder **Im Stammbaum lassen**.
  Die Entscheidung bestätigt die Forschung. Dann lädt die App ihre Version.
- **Gilt seit:** Forschung neuer als 1.45.0 mit App neuer als 3.40.0. Eine ältere Forschung löscht eine Person oder
  Angabe nicht selbst, sie vermerkt das Entfernen nur; Notizen, weitere Namen, Erzählungen, Angaben von Materialien
  sowie Autor und Archiv einer Quelle zieht sie ab Version 1.44.0 zurück ([S2.3.4](#S2.3.4)). Frage zur entfernten
  Person seit App 3.16.0 (Forschung 1.20.0)
- **Ab App 3.32.0:** dasselbe gilt für die Personen einer zurückgenommenen Zusammenführung von Stammbäumen
  ([A8.12](A8-merging-trees.md#A8.12)). Eine Zusammenführung, die noch nicht an die Forschung gegangen ist, wird nur
  in der App zurückgenommen, und die Forschung bekommt nichts. Eine schon gesendete Zusammenführung nimmt die App
  sofort zurück, und was sie entfernt hat, geht mit dem nächsten Senden nach den Regeln oben an die Forschung. Das ganze
  Senden lässt sich auch mit einem Schritt im Terminal der Forschung zurücknehmen, `strom sync undo I…` mit
  **Kopieren**; kennt die App die Nummer dieser Sendung nicht, verweist sie hierher. Bei einer Forschung 1.45.0 oder
  älter ist dieser Schritt nötig: bis dahin bringt die Forschung die Personen mit der nächsten Version zurück, und die
  App bietet sie zum Entfernen an ([A8.13](A8-merging-trees.md#A8.13)).
- **Ab Forschung 1.39.0:** eine fehlende Angabe wird („… nicht mehr darin — …“) nur gemeldet, wo die App sie senden konnte:
  - Geburt und Wohnort einer Person ohne Datum, Ort, Wert, Ursache, Alter, Haus, Beteiligte und Quelle (eine Notiz
    höchstens mit dem Status der Angabe) sendet die App nicht; ihr Fehlen wird nicht mehr gemeldet. Einen Tod ohne
    alles und jede andere leere Angabe sendet die App, ihr Fehlen bedeutet also weiter ein Löschen in der App;
  - ein Abschluss (GEDCOM `GRAD`), den die App als **Ausbildung** hält, zählt weder als neue Ausbildung noch als
    gelöschter Abschluss;
  - der Wert des Wohnorts eines Paares, den die App in der Notiz hält, zählt nicht als in der App geänderte Notiz.

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 src/deleted-things.ts · research:a164e67c, ca288746 src/core/sync.ts bareFact (BARE_DROPPED BIRT, RESI; ne rodina; STATUS_WORDS lead/possible), planned fact.gone !bareFact, kindOf GRAD → EDUC, snapshotOfTree coupleResi · assets/lang/cs.json ui.sync.fact.gone · test/cli/sync-bare-facts.test.ts · CHANGELOG.md 1.39.0 „Sending the tree from the Strom app“ · app:7508fd23 src/merge/undo-view.ts undoResearchView (deletionsGo: resSentGoes, resUndoStepChoice; jinak resSent, resUndoStep, resComesBack), src/ui/deleted-things-ui.ts deletionsTakenByResearch (sync.deleted) -->
<!-- zdroj: research:src/core/sync.ts (v1.25.2) :1-19 „What the app no longer has is only reported“, gone :2355 · app:src/ui/research-removed-ui.ts :1-14 · strings.ts sync.notWrittenReport, conflict.person.* · CHANGELOG.cs.md 3.16.0 · 3.32.0: app:debf50cc src/ui/merge-history-ui.ts (resSent, resUndoStep / resUndoHelp), undoResearchStep (jen záznam I\d+), src/help/topics.ts:38 HELP_LINKS.mergeUndoResearch = 'S2.6' · strings.ts mergeWizard.resSent, resUndoStep, resUndoHelp, resUndoHelpLink, resComesBack, copy · research:src/commands/sync.ts:627 sync undo · spec 134 K9.3 -->

<a id="S2.6.1"></a>
### S2.6.1 In der App gelöschte Quelle

Eine Quelle, die ein Mensch in der App bei einem Stammbaum aus der Forschung löscht, den die App bearbeitet (nicht
verfolgt), zieht die Forschung mit dem nächsten Schreiben der Änderungen zurück
([R3.10](R3-verification-and-citation.md#R3.10)): die Zitate werden in der Quelle aufbewahrt, und `strom source
restore` holt sie zurück. Ein verfolgter Stammbaum löscht die Quelle direkt in der Forschung
([A3.1.2](A3-evidence-in-the-app.md#A3.1.2)).

- **Was die App beim Löschen zeigt:**
  - eine Forschung, die das Löschen von Quellen kann, mit laufender Brücke: den Dialog **Quelle löschen?** mit einer
    Vorschau aus der Forschung wie bei einem verfolgten Stammbaum. Die Quelle wird nur in der App gelöscht und lässt
    sich mit **Rückgängig** zurückholen;
  - eine Forschung, die es kann, ohne Brücke: die bisherige Bestätigung und den Satz „Die Forschung zieht die Quelle
    beim nächsten Schreiben der Änderungen zurück.“;
  - eine Forschung, die es nicht kann: die bisherige Bestätigung und den Satz „Die Forschung behält die Quelle; beim
    nächsten Laden kehrt sie zurück.“;
  - kennt die App die Forschung nicht, die bisherige Bestätigung.
- Die Datei für die Forschung nennt die gelöschten Quellen: nur Quellen der Forschung, die in der Datei fehlen,
  höchstens 50. Eine mit **Rückgängig** zurückgeholte Quelle wird nicht genannt.
- **Prüft der Code:** die Forschung zieht die Quelle nur zurück, wenn:
  - das Schreiben ein Mensch gestartet hat, kein Agent;
  - die Datei der ganze Stammbaum ist, den die Forschung der App gab, und den Forschungsstand trägt, aus dem sie
    entstand;
  - niemand die Quelle in der Datei zitiert;
  - die Forschung die Quelle hat und sie noch nicht zurückgezogen hat.

  Sonst löscht sie nichts. Eine gelöschte Quelle kehrt mit einer späteren Datei aus der App oder einem Import nicht
  mehr zurück.
- **Änderungen** und **Was geschrieben wurde:**
  - die Zeile **Gelöschte Quelle**; wartet das Senden in der Forschung auf Bestätigung, mit dem Vermerk „wartet in
    der Forschung auf Bestätigung“;
  - ein nicht übernommenes Löschen mit Grund: „Quelle nicht zurückgezogen: die Datei ist nur ein Teil des Baums“,
    „… sie wird im Baum weiter zitiert“, „… sie ist nicht in der Forschung“, „… sie ist bereits zurückgezogen“,
    „… die Datei trägt nicht den Forschungsstand, aus dem sie entstand“, „… das Schreiben hat kein Mensch
    gestartet“;
  - ein Zitat auf eine Quelle, die die Forschung schon zurückgezogen hat, wird nicht geschrieben („die Quelle ist in
    der Forschung zurückgezogen; ein Zitat darauf wird nicht geschrieben“). Bei einer solchen Zeile steht **Quelle in
    der Forschung wiederherstellen** (über die Brücke), ohne Brücke der Satz „die Quelle lässt sich in der Forschung
    wiederherstellen“.
- **Bedienung:** App: **Quellen** → Papierkorb bei der Quelle, dann **Senden** ([S2.2](#S2.2)).
- **Gilt seit:** App 3.31.0 mit Forschung 1.36.0

<!-- zdroj: app:810319cb src/source-retract.ts sourceRetractEditModeIn (preview / plain / old / unknown), ResearchLink.deletedSources, deletedSourcesToSend (_STROM_SOURCE_DELETED, jen chybějící, max 50, zapomene se po Zpět a po odvolání) · src/ui/research-changes-ui.ts (sourceDeleted, reviewWait při sent.state pending, nwSourceRow, restoreTail now/later) · strings.ts sources.retract.editMode, editModeOld, changes.sourceDeleted, reviewWait, restoreSource, restoreLater, sync.notWritten source.retract-skipped:*, source.retracted · research:e6bbfb40 src/core/sync.ts sourcesDeleted, plan source.retract (notPerson, noHead, partial, stillCited, unknown, retracted), withholdDeleted (spec 117 J6) · SPEC.md 1120-app-117-smazani · spec 117 K1.4, §4 -->

<a id="S2.7"></a>
## S2.7 Senden zurücknehmen

Ein Senden lässt sich in der Forschung zurücknehmen. Die Änderungen in der App bleiben dabei; aus der Forschung gehen
nur die Änderungen dieses Sendens.

- **Grenzen:**
  - Aus der App lässt sich das letzte Senden innerhalb von 7 Tagen zurücknehmen. Bestätigt wird im Terminal der
    Forschung.
  - Nach dem Zurücknehmen sendet die App nichts weiter, bis gewählt wird: **Erneut senden** oder das Zurücknehmen
    behalten mit **Version der Forschung laden** (ersetzt die Änderungen aus der App, eine Sicherung bleibt).
  - Das Laden der Version der Forschung lässt sich mit **Laden rückgängig machen** zurücknehmen.
- **Bedienung:** App: **Forschung → Weitere Aktionen → Letztes Senden zurücknehmen** · Terminal: `strom sync undo`
- **Gilt seit:** App 3.4.0, Forschung 1.0.0
- **Ab Forschung 1.26.0:** ein Senden zurücknehmen (`strom sync undo`) und einen gesendeten Stammbaum verwerfen, der
  wartet (`strom sync discard`), darf nur der Mensch; dem Agenten lehnt die Forschung das ab. Die Änderungen in der
  App bleiben nach dem Verwerfen und lassen sich erneut senden.
- **Ab App 3.29.0:** ein zurückgenommenes Senden, das die Personen dieses Stammbaums nicht trug (der Eintrag der
  Forschung zu der Sendung nennt einen anderen Stammbaum der App, oder die gesendete Version nennt seine Personen
  kaum), wird weder wieder angeboten noch gesendet. Das Forschungspanel sagt „Diese Sendung enthielt nicht die
  Personen dieses Stammbaums und wird daher nicht erneut gesendet. Mit dem Laden der Version der Forschung bleibt
  die Rücknahme.“ und seine Hauptaktion ist **Version der Forschung laden**. Wo die App es nicht erkennen kann,
  bleibt die Wahl wie bisher.

<!-- zdroj: app:src/ui/research-actions-ui.ts (v3.21.2) :448 researchActionUndoSend, UNDO_MAX_AGE_MS :152 · src/research-link.ts:73 sync-undo terminal · strings.ts research.undoSend, sync.undoneSub, sync.sendAgain, sync.loadVersion, sync.againNothing, sync.restoreBeforeLoad · research:src/core/sync.ts :19 strom sync undo · 1.26.0: src/commands/sync.ts:503 sync discard (person), sync undo (person) (commit 942c56f9) · 3.29.0: app:bbcc2b17 src/ui/research-changes-ui.ts researchUndoneForeign (záznam poslání jmenuje jiný strom aplikace, nebo uložená verze poslání skoro nejmenuje osoby druhé uložené verze), strings.ts sync.undoneForeignSub -->

<a id="S2.7.1"></a>
### S2.7.1 Version der Forschung laden?

Bevor die Version der Forschung den Stammbaum in der App ersetzt, fragt die App **Version der Forschung laden?** und
zeigt, was sich in der App ändert oder wegfällt.

- **Liste:** eine Zeile je Wert: Person · Angabe · **hier → aus der Forschung**. Die ersten 8 Zeilen, die übrigen
  unter „und N weitere“. Unter der Liste, was aus der Forschung hinzukommt („Aus der Forschung kommen hinzu:
  + 2 Personen, 3 Angaben“), und „Vor dem Laden wird gesichert; ein Zurück ist möglich.“
- **Notiz zeilenweise:** wenn beide Versionen eine Notiz haben, bleiben gemeinsame Zeilen schlicht, entfernte sind
  durchgestrichen, hinzugefügte oder geänderte hervorgehoben (eine geänderte Zeile: die alte durchgestrichen, dann
  die neue). Ein Absatz, den die Forschung nur hinzugefügt hat, streicht nichts durch. Leerzeichen am Zeilenende und
  Zeilenenden aus Windows sind keine Änderung. Eine Notiz nur auf einer Seite behält **hier → aus der Forschung**.
  Geladen werden dieselben Daten wie bisher.
- **Bildnummer oder Folio hinzugekommen:** eine Quelle, deren Fundstelle die Version der Forschung nur um eine
  Bildnummer oder ein Folio ergänzt (hier fehlte es, die Fundstelle ist sonst dieselbe), gibt bei keiner ihrer
  Zitationen eine Zeile. Unter der Liste steht nur der Satz „Bei 3 Quellen ist die Bildnummer hinzugekommen.“ (beim
  Folio „Bei 3 Quellen ist das Folio hinzugekommen.“), und er zählt nicht als Änderung. Eine geänderte Fundstelle,
  eine geänderte Bildnummer und ihr Entfernen geben weiter eine Zeile.
- **Grenzen:** bei einem Stammbaum, der aus der Forschung nur lädt ([S2.2](#S2.2)), und wenn aus der letzten Sendung
  etwas nicht geschrieben wurde, sagt der Dialog, dass das Laden diese Änderungen überschreibt; die Schaltflächen
  sind **Laden und überschreiben** und **Als Kopie öffnen**.
- **Bedienung:** App: **Version der Forschung laden**
- **Gilt seit:** App 3.9.0; Notiz zeilenweise seit 3.29.0; Bildnummer oder Folio hinzugekommen seit 3.31.0
- **Ab App 3.32.0:** die Volkszählung einer Person, die die Forschung als eigenes Ereignis „Volkszählung“
  eingetragen hat (mit Forschung 1.37.0 kommt sie als Volkszählung, [R9.12.3](R9-archives.md#R9.12.3)), wird als
  Volkszählung gelesen, die der Stammbaum hat ([A10.7](A10-shared-events.md#A10.7)). Die Liste zeigt sie nicht mehr
  durchgestrichen, und dieselbe Version wird ohne Rückfrage geladen.
- **Ab App 3.44.0:** eine nicht gesendete Änderung der Notiz einer Quelle bleibt beim Laden der Version der Forschung
  erhalten. Haben beide Seiten dieselbe Zeile geändert, bleiben beide Fassungen.

<!-- zdroj: app:src/ui/research-load-ui.ts askResearchLoad (ROWS_SHOWN 8, overwrite: sendMode off nebo nezapsané z posledního poslání → loadOverwrite + research.openCopy), src/ui/research-ui.ts:2377 · 03352a9c src/line-diff.ts diffLines (LCS po řádcích, mezery na konci a CRLF nejsou změna), research-load-ui.ts notes · strings.ts sync.loadTitle, loadColChange, loadMore, loadAdded, loadBackupNote, loadOverwrite, loadOverNotWritten · CHANGELOG.cs.md 3.29.0 „Načíst verzi výzkumu?“ · v3.9.0 (loadColChange) · 3.31.0: app:2e68d373 src/research-changes.ts placeNumberAdded, pageMoved, diffValues numbersAdded; src/ui/research-load-ui.ts (věta pod seznamem, nepočítá se); strings.ts sync.loadImageNumbers, loadFolioNumbers · CHANGELOG.cs.md 3.31.0 „Načtení verze výzkumu“ · 3.32.0: app:1319a508 src/ged-parser.ts (EVEN / TYPE Sčítání lidu → census), src/research-changes.ts pairEvents · dirigent:K052 -->
- **Ab einer App neuer als 3.40.0:** der Dialog nennt auch, was nur hier gelöscht ist: „Hier gelöscht, in der
  Forschung geblieben: Das Laden bringt es zurück.“
