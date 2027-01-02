<a id="S6"></a>
# S6 Stammbaum aus einem anderen Programm

Ein Stammbaum aus einem anderen Programm (MyHeritage, Gramps, FamilySearch, Windows-Programme und weitere) kommt in die
App und in die Forschung als GEDCOM-Datei. Das Kapitel führt durch den ganzen Weg: was eingelesen wird und was verloren
geht, wie zu sehen ist, woher eine Angabe stammt, warum Angaben aus dem Stammbaum nur Hinweise sind, wie sich eine
Angabe aus dem Stammbaum zurückholen lässt, was die Karte **Wie weiter** anbietet, wie sich in der Zeit zurückgehen
lässt, wie der Stammbaum zurückgeschickt wird, was ein erneut eingelesener Stammbaum bewirkt und wie Angaben aus dem
Stammbaum auch nach dem Senden in die Forschung ○○ bleiben ([S6.10](#S6.10)). Beschrieben werden die Strom-App 3.26.0
und die Forschung 1.30.0, mit Ergänzungen neuerer Versionen. Einzelheiten zum Lesen der Datei stehen in [A2](A2-loading-a-family-tree.md), der
Export in [A7](A7-book-pages-and-export.md), das Zusammenführen in [A8](A8-merging-trees.md) und die Übernahme eines
Stammbaums durch die Forschung in [R11.3](R11-material-from-the-user.md#R11.3).

Eine Datei, die Strom selbst geschrieben hat (Kopf `1 SOUR STROM`), und eine JSON-Datei der App sind kein Stammbaum
aus einem anderen Programm: sie haben keine Marke der Herkunft, keine Karte **Wie weiter** und keinen Schutz der
Angaben aus dem Stammbaum. Eine Forschung, die eine solche Datei übernimmt, hält ihre Werte für den Stammbaum des
Nutzers ([S6.3](#S6.3)).

<!-- zdroj: dirigent:spec/066-import-ged-a-ai/spec.md (rozhodnutí: GED s 1 SOUR STROM není import) · app:1c9b2392 src/ui/import-next-ui.ts, src/reliability.ts · research:v1.30.0 CHANGELOG.cs.md 1.30.0 -->

<a id="S6.1"></a>
## S6.1 Was aus einem Stammbaum geladen wird und was verloren geht

Die App übernimmt Personen, Familien, Quellen, Notizen, Ereignisse und Medien, die sie kennt, und dazu die IDs, die das
Programm Personen und Familien gegeben hat. Was sie nicht übernimmt, zählt sie und zeigt es in der Zusammenfassung des
Imports; nichts geht stillschweigend verloren.

| Programm oder Datei | Was eingelesen wird | Was nicht übertragen oder nur gezählt wird |
|---|---|---|
| MyHeritage | Personen und Familien mit Programm-IDs (`_UID`, `RIN`) und der ursprünglichen Datensatzkennung (`@I12@`); Fotos aus eigenständigen Mediendatensätzen (`0 @O1@ OBJE`) über die Verweise auf sie; eigene Tags des Programms (`_XXX`) direkt bei Person, Familie und Quelle bleiben für den Export zurück erhalten | Fotoausschnitte (`_POSITION`, `_CUTOUT`) sind Verwaltungsangaben und werden nicht gezählt; tiefere eigene Tags werden gezählt; ein Foto einer Familie über einen eigenständigen Mediendatensatz wird nur gezählt |
| FamilySearch | Personen mit FamilySearch-ID (`_FSFTID` oder `EXID` mit der Adresse familysearch.org) | wie oben |
| Gramps | Personen mit der ursprünglichen Datensatzkennung (`@I0001@`) und `RIN`, wenn die Datei sie hat | eine ID, nach der sich eine Person sicher erkennen ließe, gibt Gramps nicht (`_UID` fehlt): eine erneut eingelesene Datei wird vor allem nach Namen und Daten gepaart ([S6.7](#S6.7)) |
| Windows-Programme | Text in der Kodierung Windows-1250 (Mitteleuropa) und Windows-1252 (Westeuropa) mit den richtigen Buchstaben; bei erratener oder einbytiger Kodierung und Text mit diakritischen Zeichen die Zeile **Textkodierung** mit Namensbeispielen und der Wahl einer anderen Kodierung ([A2.2](A2-loading-a-family-tree.md#A2.2)) | – |
| GEDCOM 7 | `UID`, `EXID` als ID der Person | ein GEDZIP-Paket wird nicht eingelesen |

- **Prüft der Code:**
  - IDs von Person und Familie (`_UID`, `UID`, `RIN`, `EXID`, `_FSFTID`, `AFN`) und die ursprüngliche
    Datensatzkennung bleiben erhalten und kommen im Export ([S6.6](#S6.6)) und in der Forschung zurück;
  - die Zusammenfassung des Imports hat die Zeile „Für den Export „Zurück zu {program}“ aufbewahrt: N GEDCOM-Tags
    (…)“, wenn die Datei eigene Tags des Programms hat.
- **Grenzen:** Fotos, auf die die Datei nur mit einem Pfad oder einer Adresse verweist, sind nicht in der Datei: die
  Zusammenfassung bietet **Mediendateien anhängen…** an ([A2.1.1](A2-loading-a-family-tree.md#A2.1.1)).
- **Bedienung:** **Import → GEDCOM importieren**; die Zusammenfassung des Imports (Fenster **GEDCOM-Umwandlung**).
- **Gilt seit:** App 3.26.0 (IDs, Mediendatensätze, eigene Tags, Kodierung Windows-1250), Forschung 1.30.0
- **Ab App 3.30.0:** ein Foto der Familie wird nicht nur gezählt: das erste in der Datei enthaltene Bild einer
  Familie ist im Stammbaum das Paarfoto, und ein Foto der Familie, auf das ein Pfad verweist, wird bei den
  Verbindungen zum Anbinden angeboten ([A12.7](A12-portrait-and-couple-photo.md#A12.7)).
- **Ab App 3.38.0:**
  - weitere Namen einer Person werden als andere Namensformen mit ihrer Art geladen
    ([A4.7.1](A4-surnames-and-families.md#A4.7.1)): `NAME` mit dem Kennzeichen von Strom `_STROM_NAME_KIND`
    (`nickname`, `house`, `latin`) bekommt diese Art, `NAME` mit `TYPE nickname` eines anderen Programms ist ein
    Spitzname, die übrigen Formen sind **Andere Schreibweise**;
  - `NICK` (unter jedem `NAME` und direkt bei der Person) wird als durch Komma getrennte Liste von Spitznamen
    gelesen: „Pepa, Pepík“ sind zwei Spitznamen. Ein `NICK`, der nur Spitznamen aufzählt, die auch als `NAME`
    geschrieben sind, und ein `NICK`, der ganz eine solche Form ist (ein Spitzname mit Komma), werden nicht geteilt.
    Ein Spitzname, der in `NICK` und als `NAME` steht, ist eine Form, ein Spitzname;
  - ein Datum mit Fragezeichen („1850?“) liest der GEDCOM-Import weiterhin nicht als Datum: der geschriebene Text
    bleibt in der Notiz „Datum laut Eintrag: 1850?“ ([A2.4.1](A2-loading-a-family-tree.md#A2.4.1)). Nur das
    Datumsfeld der App liest „1850?“ als „um 1850“.
- **Ab App 3.44.0 (Forschung 1.49.0):** auch Notizen und Bilder an den Quellenangaben eines anderen Programms werden
  übernommen:
  - in der App steht die Notiz einer Quellenangabe am Ende der Notiz zur Quelle, und das Bild wird zum Anhängen
    angeboten ([A2.1.1](A2-loading-a-family-tree.md#A2.1.1)). Dieselbe Quelle, mit einer anderen Notiz, Transkription
    oder einem anderen Bild angegeben, ist eine eigene Quelle;
  - Transkriptionen an Quellenangaben zählt die App nur und gibt sie im Export **Zurück zu {program}** zurück; in die
    Forschung gelangen sie von ihr aus nicht;
  - eine Forschung, die den Stammbaum selbst übernimmt, nimmt Notizen, Transkriptionen und Bilder
    ([R11.3](R11-material-from-the-user.md#R11.3)).

<!-- zdroj 3.44.0: app:fc9a1655 docs/GEDCOM-IMPORT.md, src/ged-parser.ts · research:3dcfabf6 · app:docs/ZADANI_VYZKUM_214-ged-citace.md · dirigent:spec/214 -->
<!-- zdroj 3.38.0: app:b199ef10, 7acdf0a5 src/ged-parser.ts (KNOWN_INDI_TAGS NICK, 1 NICK a 2 NICK → indi.nicks, TYPE nickname|nick → variantNameKinds, NAME_KIND_TAG → nameKindFromGedcom, convertToStromSteps: setNameForms, přezdívka z NICK i NAME jeden tvar), src/gedcom-names.ts NAME_KIND_TAG, nameKindFromGedcom, src/name-forms.ts nicknamesOfNick · app:edc722e4 src/dates.ts questionMarkDate (jen normalizeDateInput), src/__tests__/dates-written-forms.test.ts (parseGedcomDate('1850?') '' , gedcomDatePhrase '1850?') · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1211-app-178-p3, 1211-app-178-p3-opravy, 1210-app-178-p2 -->
<!-- zdroj: app:1c9b2392 src/ged-parser.ts (původní ID, OBJE přes odkazy, _XXX úrovně 1, výřezy MyHeritage evidenční), docs/GEDCOM-IMPORT.md (kódování) · strings.ts gedcom.keptTags, encodingLabel, encodingSample, attachMedia · dirigent:prace/1108-app-066-u8/karta.md Výsledek (f9735c6a, d2551dbc, 281e19e1; FAM se podle ID nepárují; fotka rodiny přes OBJE jen spočítaná) · prace/1108-app-066-u1u2 · research:v1.30.0 src/core/import.ts candidates, notTaken · 3.30.0: app:68c232ad ged-parser.ts první obrázek rodiny → Partnership.photo, ExternalMediaRef.partnershipId -->

<a id="S6.2"></a>
## S6.2 Zuverlässigkeitsmarken: woher eine Angabe stammt

Bei jeder Angabe einer Person steht eine Marke, wie zuverlässig sie ist: wer sie bestätigt oder belegt hat, oder dass
sie aus dem Stammbaum eines anderen Programms kam und sie noch niemand geprüft hat. Die Stufen unterscheiden sich durch
Punkte, Häkchen und Rahmen, nie nur durch die Farbe.

| Marke | Bedeutung (Beschriftung beim Darüberfahren) |
|---|---|
| **Bestätigt** (✓) | **Von einem Menschen bestätigt**: die Angabe hat ein Mensch bestätigt, eingetragen oder zurückgesetzt, oder er hat einen Vorschlag der Forschung angenommen |
| **Belegt** (volle Punkte) | die Angabe ist belegt ([R3.1](R3-verification-and-citation.md#R3.1)); zwei volle Punkte nur bei zwei übereinstimmenden Lesern des Eintrags ([S7.1](S7-reliability-and-verification.md#S7.1)) |
| **Aus dem Stammbaum** (leere Punkte) | „Aus dem Stammbaum (ungeprüft): übernommen aus {program}, Datei vom {datum}“ |

Die übrigen Angaben zeigen den Grad der Sicherheit der Forschung ([R3.1](R3-verification-and-citation.md#R3.1)). Alle
Marken, die Marke auf dem Kärtchen im Stammbaum und die Prüfung der Angaben an den Originalen beschreibt
[S7](S7-reliability-and-verification.md).

- **Prüft der Code:**
  - die Marke **Aus dem Stammbaum** gilt, solange die Angabe den Wert aus der Datei hat. Eine Änderung beendet die
    Marke; bei einer teilweise geänderten Angabe wird gesagt, welcher Teil aus dem Stammbaum stammt und welchen ein
    Mensch geändert hat;
  - bei einem an die Forschung gebundenen Stammbaum ([S1](S1-connecting-app-and-research.md)) nimmt die App die
    Herkunft der Angabe aus der Forschung, sonst aus dem Vermerk über den Import in der App;
  - ein Stammbaum ohne Vermerk über den Import (ein älterer Import, eine Datei von Strom) zeigt die Marke **Aus dem
    Stammbaum** nicht: nichts wird erraten;
  - in einem Forschungsbaum hat eine Angabe, die die Forschung aus einem Stammbaum aus der App Strom übernommen hat
    und die seitdem niemand geändert hat, die Marke ihrer Sicherheitsstufe, ohne Stufe **Aus dem Stammbaum**; ✓ nie
    ([S6.3](S6-tree-from-another-program.md#S6.3));
  - eine Zeile bei der Person sagt, woher die Angaben stammen: „Alle Angaben der Person stammen aus {program} (Datei
    vom {datum}, geladen am {datum}).“ oder „Angaben mit der Marke „aus dem Stammbaum“ stammen aus …“.
- **Grenzen:** dass eine Angabe keine Quelle hat, zeigt die App bei der Angabe noch nicht: die Marke **Ohne Quelle**
  gibt es bei der Angabe nicht ([S7.1](S7-reliability-and-verification.md#S7.1)).
- **Bedienung:** Personenkarte (bei der Angabe die Marke, **Was die Marken bedeuten**); **Einstellungen →
  Personenkarte → Verlässlichkeit bei Angaben in der Personenkarte** (standardmäßig ein) und **Auf der Karte zeigen →
  Belege und Verlässlichkeit** (standardmäßig ein; das Kärtchen zeigt die schwächste der Angaben Name, Geburt, Tod,
  [S7.2](S7-reliability-and-verification.md#S7.2)).
- **Ab App 3.26.0:** zwei volle Punkte bei **Belegt** bekommt eine Angabe, bei der sich bei der Prüfung durch die
  Forschung zwei Leser des Eintrags einig waren; das Kärtchen im Stammbaum hat eine Marke statt der früheren zwei
  Optionen.
- **Ab App 3.31.0 mit Forschung 1.36.0:** ein Name aus dem Stammbaum bleibt nicht mehr für immer **Aus dem
  Stammbaum**: die Forschung gibt ihm eine Stufe nach den Einträgen, die ihn belegen, und er lässt sich prüfen und
  anhand des Scans bestätigen ([S7.10](S7-reliability-and-verification.md#S7.10),
  [R10.5.2](R10-people-and-hypotheses.md#R10.5.2)). Ist keine Angabe der Person mehr nur aus dem Stammbaum, sagt die
  Zeile bei der Person „Die Angaben der Person stammen aus {program} (Datei vom {datum}, geladen am {datum}); keine
  ist mehr nur aus dem Stammbaum.“
- **Ab App 3.33.0 mit Forschung 1.38.0:** eine Angabe aus dem Stammbaum bleibt **Aus dem Stammbaum** auch nach dem
  Senden in die Forschung und auch nach dem Zusammenführen von Stammbäumen; ✓ bekommt sie nicht. Angaben, die eine
  ältere App als Änderungen eines Menschen gesendet hat, lassen sich mit einer Entscheidung von ✓ zu ○○ ändern
  ([S6.10](#S6.10)).
- **Gilt seit:** App 3.26.0, Forschung 1.30.0

<!-- zdroj: app:7b0471f8 src/reliability.ts (pořadí human, proven, probable, possible, import, lead, none; tečky, ✓ a rámeček, ne barva; feature origin; bez záznamu o importu žádné Z rodokmenu; readers z _STROM_CHECKED, noSource nekrmeno) · src/ui/fact-status.ts · src/ui/person-reliability-ui.ts · src/settings.ts display.reliabilityCard (ON) · src/ui/card-signals-ui.ts (signál status, výchozí zapnuto) · index.html settings-group-card · strings.ts reliability.settingCard, cardDensity.cardStatus, settings.groupCard · app:669c08f0 src/reliability.ts userTreeOrigin (_STROM_ORIGIN tree) -->

<a id="S6.3"></a>
## S6.3 Angaben aus einem Stammbaum sind Hinweise: der Agent schlägt vor, ein Mensch entscheidet

Der Stammbaum eines anderen Programms sind die Schlüsse eines anderen. Die Forschung nimmt seine Angaben als Hinweise:
sie ändert sie nur nach einem Eintrag, den sie zitiert, sonst schlägt sie die Änderung nur vor. Was ein Mensch
eingetragen oder geändert hat, in der Strom-App oder in der Forschung, ändert der Agent nie: er schlägt nur vor.

- **Prüft der Code:**
  - jede Angabe in der Forschung hat eine Herkunft: aus dem Stammbaum, vom Menschen oder aus der Forschung;
  - ein Wert aus einem Stammbaum aus der App Strom (eine Datei oder ein Stammbaum der App, den die Forschung übernommen
    hat), den seit der Übernahme niemand geändert hat, gehört zum Stammbaum des Nutzers: der Agent ändert ihn nicht,
    er schlägt nur vor, wie bei einer Angabe des Menschen, aber er gilt nicht als vom Menschen bestätigt. Eine
    Bearbeitung, ein zurückgesetzter Wert, ein angenommener Vorschlag und eine aus der App gesendete Bearbeitung sind
    Angaben des Menschen;
  - eine Angabe aus dem Stammbaum ändert der Agent nur mit einem zitierten Eintrag; ohne ihn, und immer wenn über
    Hypothesen der Mensch entscheidet ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)), entsteht ein Vorschlag als
    Widerspruch zur Entscheidung des Menschen;
  - eine Angabe des Menschen ändert der Agent nie, auch nicht mit einer über `strom sync` eingelesenen Datei; immer nur
    ein Vorschlag;
  - ein Vorschlag, dessen vorgeschlagener Wert schon gilt, schließt sich von selbst. Ein Vorschlag, dessen Wert sich
    seit seiner Entstehung geändert hat, ist veraltet: er lässt sich nicht annehmen, nur mit dem behaltenen Wert
    schließen;
  - der Wert aus dem Stammbaum bleibt neben dem geänderten gespeichert ([S6.3.1](#S6.3.1)).
- **Ergebnis in der App:** bei der Angabe mit einem Vorschlag die Zeile **Die Forschung schlägt vor, eine Angabe aus
  dem Stammbaum zu ändern** (oder **Die Forschung schlägt vor, eine von einem Menschen eingetragene Angabe zu ändern**)
  und **Widerspruch ›**. Im Widerspruch stehen sich **Jetzt · aus dem Stammbaum** (oder **Jetzt · von einem Menschen
  eingetragen**) und **Vorschlag der Forschung** gegenüber; die Wahl **Aus dem Stammbaum behalten** und **Vorschlag
  annehmen**. Nach dem Annehmen ist die Angabe von einem Menschen bestätigt, und bei der Angabe bleibt **Ursprünglich
  aus dem Stammbaum: …** mit **Zurücksetzen**.
- **Warum:** ein Stammbaum gibt die Richtung der Suche, keinen Beleg. Was ein Mensch eingetragen hat, ist seine
  Entscheidung; der Agent kann sie nur mit einem Vorschlag untermauern.
- **Bedienung:** App: **Widerspruch ›** bei der Angabe. Terminal: `strom conflict list`, `strom conflict show X…`
  (der Vorschlag des Agenten und woher der heutige Wert stammt), `strom conflict resolve X… --take research|user`.
- **Gilt seit:** Forschung 1.30.0, App 3.26.0

<!-- zdroj: research:v1.30.0 CHANGELOG.cs.md 1.30.0 (údaje z převzatého rodokmenu jsou chráněné) · dirigent:prace/1108-vyzkum-066-u3/karta.md, u3-nalezy, u3-nalezy2 Výsledek (původ import/user/research; --cite/--locator; conflict proposal; event edit/retract, person edit, name primary, place rewrite, source edit --transcript, sync; conflict.stale) · strom help conflict resolve (--take user|research) · app:1c9b2392 strings.ts origin.proposeImport, proposeUser, conflictOpen, sideImport, sideUser, sideProposal, keepImport, accept, acceptNote · research:94d75934 src/core/model.ts ValueOrigin.tree, src/core/origin.ts (user i tree: agent jen navrhuje), src/core/import.ts importGedcom/importStromJson (soubor aplikace → user + tree) -->

<a id="S6.3.1"></a>
### S6.3.1 Ursprünglich aus dem Stammbaum und Zurücksetzen

Eine Angabe aus dem Stammbaum, die die Forschung oder ein Mensch geändert hat, behält den ursprünglichen Wert. Die App
zeigt ihn bei der Angabe als **Ursprünglich aus dem Stammbaum:** mit dem, wonach sie sich geändert hat, und mit der
Schaltfläche **Zurücksetzen**.

- **Prüft der Code:**
  - **Zurücksetzen** schreibt den Wert aus dem Stammbaum erneut (mit der Zitation des Stammbaums). Die zurückgesetzte
    Angabe ist dann eine Angabe des Menschen, und die Forschung ändert sie nicht mehr von selbst; der Eintrag, nach
    dem sie geändert wurde, bleibt bei der Quelle;
  - zurücksetzen darf nur der Mensch: in der App oder an seinem Terminal. Einem Agenten lehnt `strom` das Zurücksetzen
    ab;
  - zurücksetzen lassen sich Datum, Ort oder Wert eines Ereignisses (jeder Teil für sich) und Name oder Geschlecht
    einer Person.
- **Grenzen:**
  - **Zurücksetzen** geht nur auf dem Computer, auf dem die Forschung läuft (**Zurücksetzen geht, wenn die Forschung
    auf diesem Computer läuft.**); am Telefon nicht;
  - die Zeile **Ursprünglich aus dem Stammbaum** und **Zurücksetzen** hat nur ein an die Forschung gebundener
    Stammbaum; gemeinsame Angaben des Paares (Heirat, Scheidung) haben sie nicht.
- **Bedienung:** App: Personenkarte → bei der Angabe **Zurücksetzen** → **Angabe aus dem Stammbaum zurücksetzen?**.
  Terminal: `strom event revert E… [--part date|place|value]`,
  `strom person revert P… --name N [--part given|surname]`, `strom person revert P… --sex`.
- **Gilt seit:** Forschung 1.30.0, App 3.26.0

<!-- zdroj: research:v1.30.0 strom help event revert, person revert („Only the user: in the Strom app or at their own terminal“) · most /facts/revert · app:1c9b2392 strings.ts origin.was, by, accepted, revert, confirmTitle, confirmNote, noBridge, phone · src/ui (Původně/Vrátit jen s feature origin; vztahy páru bez řádku) -->

<a id="S6.4"></a>
## S6.4 Die Karte Wie weiter

Nach dem Einlesen eines Stammbaums aus einem anderen Programm zeigt die App die Karte **Wie weiter**: woher der
Stammbaum stammt und was sich damit weiter tun lässt. Sie erscheint einmal nach jedem Import, ob ein neuer Stammbaum
angelegt, eingefügt oder zusammengeführt wurde.

- **Inhalt:**
  - Herkunft: „Stammbaum aus {program} (Datei vom {datum}) · N Personen“ (beim Einfügen und Zusammenführen, in welchen
    Stammbaum und wie viele Personen);
  - die Zeile der Datenprüfung: „N Dinge zum Ansehen gefunden. Nichts wird von selbst korrigiert.“ und **Ansehen**
    ([A5](A5-tree-check.md)), oder „Die Stammbaum-Prüfung fand im Import nichts zu prüfen.“;
  - wenn die Datei mehrere Familien ohne Verbindung enthält: **Nicht verbundene Teile trennen…**;
  - Forschung: ohne Forschung auf diesem Computer **Ahnenforschung mit diesem Stammbaum** und **Ahnenforschung**; mit
    Forschung **Forschung mit diesem Stammbaum starten**; ein an die Forschung gebundener Stammbaum **Forschung mit
    diesem Stammbaum** (Orte ohne Position und Personen mit Angaben aus dem Stammbaum), **Orte suchen** und, wenn die
    Forschung die Prüfung in großem Umfang beherrscht, **Angaben an Quellen prüfen** (öffnet **Angaben im Baum
    prüfen**, [S7.5](S7-reliability-and-verification.md#S7.5));
  - der Satz „Angaben aus dem Stammbaum nimmt die Forschung als Hinweise: ohne Beleg aus einer Quelle überschreibt sie
    sie nicht, und Geändertes lässt sich zurücksetzen.“;
  - die Links **Zurück zu {program}: Export mit Quellen…** ([S6.6](#S6.6)) und die Hilfe **Stammbaum aus einem
    anderen Programm**.
- **Grenzen:** die Karte gibt es nur bei einer Datei eines anderen Programms. Sie ersetzt die früheren Fragen nach dem
  Import (Prüfung, Trennen von Familien).
- **Gilt seit:** App 3.26.0
- **Ab App 3.32.0:** die Karte erscheint nach einem Import in einen neuen Stammbaum und nach **In Stammbaum
  einfügen**. Nach dem Zusammenführen einer Datei in einen bestehenden Stammbaum erscheint sie nicht: die Datenprüfung
  ist im letzten Schritt des Assistenten (**Stammbaum prüfen**, [A8.11](A8-merging-trees.md#A8.11)).

<!-- zdroj: app:7b0471f8 src/ui/import-next-ui.ts (IMPORT_NEXT_HELP_TOPIC = 'A2', nextCardClosed, :302 verify → showVerifyBulkDialog) · src/import-next.ts IMPORT_NEXT_VERIFY_FEATURES ['verify.bulk'] · strings.ts importNext.* · dirigent:prace/1108-app-066-u5 · 3.32.0: app:debf50cc src/merge/ui.ts finishDone (afterImport jen u w.newTree s importId), step6Env noNextCard · strings.ts mergeWizard.noNextCard -->

<a id="S6.5"></a>
## S6.5 Sicherungen und Zurückgehen in der Zeit

Vor jedem Import in einen Stammbaum und vor dem Zusammenführen speichert die App eine Sicherung des Stammbaums. Zum
Zustand vor dem Import lässt sich so zurückkehren.

- **Prüft der Code:**
  - automatische Sicherungen des Stammbaums entstehen täglich und vor einem Import oder Zusammenführen; **In Stammbaum
    einfügen** legt ebenfalls eine Sicherung an;
  - Sicherungen leben in diesem Browser, nicht in der Datei mit dem Stammbaum: sie verschwinden, wenn die Daten des
    Browsers gelöscht werden, und auf einem anderen Computer sind sie nicht. Eine dauerhafte Kopie gibt der Export des
    Stammbaums in eine Datei;
  - ein Stammbaum hat höchstens 20 Sicherungen und einen festgelegten Platz; was nicht hineinpasst, wird gelöscht, die
    drei neuesten bleiben immer. Eine App neuer als 3.41.0 löscht zuerst die ältesten automatischen Sicherungen (auch
    die vor einem Import und Zusammenführen), dann die Sicherungen eines geschlossenen oder anderen Fensters und die von
    Hand erstellten zuletzt; bis 3.41.0 gingen die ältesten zuerst, gleich welcher Art;
  - automatische verschwinden ohne Meldung: wie viele gewichen sind und wann zuletzt, steht im Fenster
    **Sicherungsverlauf** unter der Zahl der Sicherungen. Das Löschen einer von Hand erstellten Sicherung oder der
    Sicherung eines Fensters meldet die App mit deren Datum. Ist der ganze Speicher des Browsers fast voll, bleiben nur
    die drei neuesten, und die App sagt es einmal; vorher weichen aber aus der Forschung geladene Bilder
    ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- **Bedienung:** App: Angebot des Stammbaums → **Sicherungen** → Fenster **Sicherungsverlauf**: **Jetzt Sicherung
  erstellen**, **Wiederherstellen**, **Herunterladen**; der Schalter **Automatische Sicherungen dieses Stammbaums**.
- **Gilt seit:** App 3.26.0 (Sicherung vor **In Stammbaum einfügen**)
- **Ab App 3.27.0:** Die Sicherung **Vor der Anpassung der Daten an eine neue Version** entsteht, bevor die App beim
  Öffnen einen mit einer älteren Version gespeicherten Stammbaum anpasst; derzeit nur, um Quellen zusammenzuführen,
  die sich nur in der Zuverlässigkeit unterschieden ([A2.6.1](A2-loading-a-family-tree.md#A2.6.1)).
- **Ab App 3.32.0:**
  - die Sicherungen **Vor dem Import** und **Vor dem Zusammenführen** entstehen immer, auch bei ausgeschaltetem
    Schalter **Automatische Sicherungen dieses Stammbaums** („Täglich; vor einem Import oder dem Zusammenführen
    immer.“); die Sicherung **Vor dem Zusammenführen** legt jedes Zusammenführen in einen Stammbaum an, aus jeder
    Quelle;
  - die Sicherung **Vor dem Zusammenführen** bleibt, solange sich die Zusammenführung zurücknehmen lässt: die Rotation
    der Sicherungen löscht sie nicht. Müsste ihretwegen eine andere gehen, fragt der Assistent
    ([A8.10](A8-merging-trees.md#A8.10));
  - ohne Sicherung wird die Zusammenführung nicht geschrieben;
  - das Rückgängigmachen einer Zusammenführung legt eine eigene Sicherung **Vor dem Rückgängigmachen der
    Zusammenführung** an, ebenfalls immer; die Rotation löscht sie nicht, solange sich die Zusammenführung wiederholen
    lässt;
  - das Trennen einer Kopie von einer geteilten Forschung legt die Sicherung **Vor der Anpassung der Daten an eine neue
    Version** an ([S1.10.2](S1-connecting-app-and-research.md#S1.10.2));
  - eine einzelne Zusammenführung lässt sich auch ohne Wiederherstellen der ganzen Sicherung zurücknehmen:
    **Zusammenführung zurücknehmen…** ([A8.12](A8-merging-trees.md#A8.12)). Eine Sicherung bringt den ganzen
    Stammbaum zurück, samt allem, was seit der Zusammenführung geschehen ist.
- **Ab App 3.33.0:** Sicherungen sind eine Ausgabe für sich selbst: alle Angaben aller Personen. Das Fenster
  **Sicherungsverlauf** eines Stammbaums mit Lebenden sagt das: „Enthält alle Angaben zu lebenden Personen – für die
  eigene Sicherung oder Übertragung, nicht zum Weitergeben.“ ([S11.5](S11-protecting-living-people.md#S11.5)).
- **Ab App 3.37.0:** ein großer Stammbaum (über 20 000 Personen oder 40 MB) wird im Browser in Teilen gespeichert;
  unter 15 000 Personen und 30 MB wieder als Ganzes. Bevor die App ihn zum ersten Mal teilt, legt sie die Sicherung
  **Vor der Anpassung der Daten an eine neue Version** an; lässt sich die Sicherung nicht speichern, bleibt der
  Stammbaum als Ganzes gespeichert. Einen in Teilen gespeicherten Stammbaum überschreibt eine ältere Version der App
  nicht ([S1.6](S1-connecting-app-and-research.md#S1.6)).
  **Stammbäume verwalten** › ⋯ › **Als einen Datensatz speichern…** („Für eine ältere Version der App auf diesem
  Gerät“), nur bei einem in Teilen gespeicherten Stammbaum, speichert ihn wieder als Ganzes, damit ihn auch eine ältere
  Version auf diesem Gerät öffnet. Die Bestätigung nennt die Größe; zuerst wird eine Sicherung gespeichert, und ohne
  sie wird nichts geschrieben („… Er bleibt in Teilen.“). Die nächste Änderung in dieser Version speichert den
  Stammbaum wieder in Teilen.
- **App neuer als 3.41.0 – Gespeicherte Stände für Ergänzungen von Verwandten:** Kopien des Stammbaums vom Moment eines
  Geschenks oder einer Freigabe haben im Fenster **Sicherungsverlauf** einen eigenen ausklappbaren Teil, wenn der
  Stammbaum welche hat. Bei jeder steht, ob sie aus einem Geschenk, einer Freigabe oder einem von Verwandten erhaltenen
  Stammbaum stammt, zu wem sie gehört, Datum und Größe.
  - Der Papierkorb an der Zeile löscht eine. **Alle aus Geschenken löschen (N)** gibt es, wenn mindestens zwei aus
    Geschenken stammen.
  - Bei Kopien aus einer älteren Version ist nicht bekannt, ob sie aus einem Geschenk oder einer Freigabe stammen; sie
    werden nur einzeln gelöscht.
  - Das Löschen lässt sich nicht zurücknehmen. Der Stammbaum und die erstellten Dateien bleiben. Eine Antwort von
    Verwandten lässt sich weiter öffnen und zusammenführen, aber nicht mehr mit dem Verschickten vergleichen
    ([A8.5.2](A8-merging-trees.md#A8.5.2)); zu einer gelöschten Freigabe lassen sich nicht mehr nur die Änderungen
    schicken, sondern nur der ganze Stammbaum.

<!-- zdroj: app:eb3a44b6 src/snapshots.ts (MAX_SNAPSHOTS_PER_TREE 20, MIN_SNAPSHOTS_KEPT 3, backupRank, planRetention, enforceRetention), src/backup-trims.ts · strings.ts snapshots.trimmedNote, trimmedOwn, trimmedWhyFull -->
<!-- zdroj: app:79039ce6 src/ui/snapshots-ui.ts (deleteKeptBaselines: gifts aspoň dva, legacy po jednom, deleteChanges), src/snapshots.ts · strings.ts snapshots.baselines -->
<!-- zdroj 3.37.0: app:d238a71b src/tree-manager.ts (joinParts: záloha, jinak nic), strings.ts treeManager.joinParts, joinPartsHint, joinPartsTitle, joinPartsMessage, joinPartsFailed · dirigent:spec/160 U3a, 337 -->
<!-- zdroj 3.37.0: app:6c3399f0, 7a9dece3 src/tree-parts.ts (persons 20 000, bytes 40 MB, zpět pod 15 000 a 30 MB, partSize 2000), src/tree-manager.ts backupBeforeParts (createSnapshot 'pre-migration'; selže → jeden záznam), PARTS_DATA_VERSION 29 · strings.ts snapshots pre-migration · dirigent:spec/160 U3a -->
<!-- zdroj: app:1c9b2392 src/snapshots.ts SnapshotReason pre-import, pre-merge · src/ui/import-export.ts:818, :940 snapshotNow('pre-import') · src/data.ts:892 · src/ui/merge-ui.ts:769 · src/ui/tree-actions.ts:196 · strings.ts snapshots.menu, title, autoLabel, autoHint, inBrowser, budgetNote, createNow, restore, download · 3.27.0: app:5721b016 src/snapshots.ts SnapshotReason pre-migration, src/tree-manager.ts joinQualityOnlySourcesOf, strings.ts pre-migration · 3.32.0: app:debf50cc src/data.ts:2047 backupBeforeMerge (bez ohledu na automatické zálohy, keepFor), snapshotNow pre-import/pre-merge vždy · src/snapshots.ts planRetention (keepFor se nesmaže), retention · src/merge/write.ts:231 · strings.ts snapshots.autoHint, mergeWizard.backupLine, retentionAsk, backupFailed, vsBackup · spec 134 K0.4 · app:e2a6d712 pre-merge-undo „Před odvoláním sloučení“ (134 N5) · e4e3eeea pre-migration před odpojením kopie · 3.33.0: app:11d35186 index.html:40323 snapshots-self, src/ui/snapshots-ui.ts:76 (jen se žijícími), strings.ts privacy.selfOnly -->

<a id="S6.6"></a>
## S6.6 Export zurück ins Programm oder zum Teilen

Der GEDCOM-Export fragt zuerst, **Wofür die Datei ist**: **Zurück zu {program}** (oder **Zurück in ein anderes
Programm**) oder **Zum Teilen mit anderen**. Danach schützt er lebende Personen und gibt die Programm-IDs zurück.

- **Zurück zu {program}:** „Der ganze Stammbaum mit Quellen und Zitaten, für das eigene Genealogieprogramm.“
  Vollständige Daten aller Personen, auch lebender; Quellen und Zitate. Personen und Familien aus dem Stammbaum dieses
  Programms bekommen ihre ursprüngliche Datensatzkennung zurück, wo das sicher ist, und die Zeilen ihrer IDs (`_UID`,
  `RIN`, `EXID` …); eine Kennung, die sich nicht verwenden lässt, geht als `REFN` mit `TYPE {program} xref`. Eigene
  Tags des Programms (`_XXX`) aus Importen desselben Programms kommen zurück.
- **Zum Teilen mit anderen:** „Schützt lebende Personen, der Inhalt lässt sich anpassen.“ (der Standardschutz aus den
  Einstellungen, [S11.3](S11-protecting-living-people.md#S11.3)). Verstorbene behalten ihre Quellen; bei lebenden
  Personen entfallen die Zitate, und das Fenster sagt es („Bei N lebenden Personen entfallen K Zitate. Verstorbene
  behalten ihre Quellen.“).
- **Prüft der Code:**
  - der GEDCOM-Export behält Quellen und Zitate Verstorbener bei jeder Auswahl
    ([S11.2](S11-protecting-living-people.md#S11.2));
  - Fotos und Anhänge hat die Datei nicht: andere Programme lesen sie aus der Datei nicht;
  - bei **Zurück zu {program}** zählt die Zeile der Zusammenfassung **Quellen und Zitate (N Quellen, M Zitate)** die
    Quelleneinträge, die die Datei schreibt. Die Quellen, die der Import aus einem Quelleneintrag für jede zitierte
    Seite gemacht hat ([A2.6](A2-loading-a-family-tree.md#A2.6)), gehen als dieser eine Eintrag zurück: zwei Matriken,
    bei 81 Angaben zitiert, ergeben „2 Quellen, 81 Zitate“. Im Stammbaum bleibt eine Quelle für jede zitierte Seite;
  - **Angaben der Forschung mit einer Notiz kennzeichnen** (standardmäßig ein, nur wenn der Stammbaum Angaben aus der
    Forschung hat): eine Angabe, die die Forschung ergänzt oder korrigiert hat, erhält die Notiz „Abgeleitet von der
    Strom-Forschung (nach: …)“;
  - sonst werden die Programm-IDs unter eigene Tags von Strom (`_STROM_IMPORT`) geschrieben, damit sie beim nächsten
    Einlesen in Strom zurückkommen.
- **Bedienung:** **Export → GEDCOM exportieren → Wofür die Datei ist**; aus der Karte **Wie weiter** der Link
  **Zurück zu {program}: Export mit Quellen…** (öffnet den Export mit der Wahl zurück).
- **Gilt seit:** App 3.26.0
- **Ab App 3.27.0:** ein Foto der Familie aus der Datei eines anderen Programms geht bei **Zurück zu {program}**
  so bei der Familie zurück, wie die Datei es geschrieben hat; ein Verweis auf einen Medieneintrag geht als Foto
  zurück, das direkt bei der Familie steht ([A2.2](A2-loading-a-family-tree.md#A2.2)).
- **Ab App 3.30.0:** ein Bild der Familie, das beim Import zum Paarfoto wurde, und ein aus einer Datei angebundenes
  Foto der Familie gehen bei **Zurück zu {program}** nicht zurück: dieser Export hat keine Fotos. Die anderen Bilder
  der Familie gehen wie in 3.27.0 zurück. **Zum Teilen mit anderen** schreibt das Paarfoto bei der Familie als `OBJE`,
  wenn der Inhalt des Exports Fotos hat ([A12.7](A12-portrait-and-couple-photo.md#A12.7)).
- **Ab App 3.33.0:**
  - **Zum Teilen mit anderen** ist eine Ausgabe nach außen: der Block **Schutz lebender Personen** beginnt mit der
    Standardstufe aus den Einstellungen, und eine geschützte Datei trägt im Kopf die Markierung `_STROM_PRIVACY`
    ([S11.4](S11-protecting-living-people.md#S11.4), [S11.6](S11-protecting-living-people.md#S11.6)). Auch JSON, HTML
    und CSV behalten die Quellen Verstorbener;
  - **Zurück zu {program}** ist eine Ausgabe für sich selbst: ohne Schutzblock, alle Angaben bleiben, und das
    Fenster sagt das im Satz „Enthält alle Angaben zu lebenden Personen – für die eigene Sicherung oder Übertragung,
    nicht zum Weitergeben. Die Datei enthält Angaben zu N lebenden Personen und gehört nur ins eigene Programm.“
    ([S11.5](S11-protecting-living-people.md#S11.5)).
- **Ab App 3.37.0:** **Zum Teilen mit anderen** mit der Stufe **Alle Angaben** und dem ganzen Stammbaum trägt auch
  Einträge, die nur die App hat: Personenlisten, gespeicherte Tabellenansichten, den Ausschnitt eines Porträts aus dem
  ganzen Foto und die Markierungen **Kein Fehler** ([S2.2.4](S2-edits-from-the-app.md#S2.2.4)). Eine solche Datei,
  zurück in Strom geladen, bringt sie zurück. Nicht tragen sie **Zurück zu {program}**, eine Datei mit geschützten
  lebenden Personen, der Export nur eines Teils des Stammbaums oder einer Liste und das Geschenk
  ([A9.9.3](A9-using-the-app.md#A9.9.3)); andere Programme lesen diese Kennzeichen von Strom nicht.
- **Ab App 3.38.0:** andere Namensformen ([A4.7.1](A4-surnames-and-families.md#A4.7.1)) gehen mit ihrer Art in
  GEDCOM:
  - jede Form ist ein weiteres `1 NAME` mit `2 TYPE aka`; Spitzname, Hofname und lateinische Form zusätzlich mit
    `2 _STROM_NAME_KIND nickname`, `house` oder `latin`, eine andere Schreibweise ohne Kennzeichen;
  - alle Spitznamen stehen zusätzlich in einem `2 NICK` unter dem Hauptnamen, durch Komma getrennt („Pepa,
    Pepík“);
  - Spitzname und Hofname gehen, wie sie geschrieben sind. Bei lateinischer Form und anderer Schreibweise kommt der
    Nachname zwischen Schrägstriche, wenn die Form mit dem Nachnamen der Person endet (Geburts- oder Ehename) oder
    mit ihrem Vornamen beginnt: „Joannes Horák“ → `Joannes /Horák/`, „Jan Horak“ (beim Zusammenführen nicht
    übernommene Form) → `Jan /Horak/`. Eine Form, die schon einen Schrägstrich hat oder nichts davon erfüllt, geht
    unverändert;
  - die Forschung hält die Formen, die Art nicht. Kommt der Stammbaum aus der Forschung zurück, bekommt eine Form
    ohne Art die Art, die sie in der App hatte (dieselbe Person nach der Nummer der Forschung, dieselbe Form). Eine
    Art, die die Forschung einer Form gibt, gilt; eine Form, die die Forschung entfernt hat, geht weg.

<!-- zdroj 3.38.0: app:b199ef10, 7acdf0a5 src/ged-exporter.ts (nameFormsOf: 2 NICK nicks.join(', ') pod hlavním NAME; každý tvar 1 NAME + 2 TYPE aka + 2 _STROM_NAME_KIND mimo other; houseName a nickname asWritten, jinak gedcomFormName: příjmení osoby (lastName, marriedSurname) na konci, křestní (firstName, marriedFirstName) na začátku, s lomítkem beze změny), src/gedcom-names.ts nameKindToGedcom, src/research-link.ts keepNameFormKinds (uniqueRefns, { ...was, ...p }, tidyNameFormKinds), src/ui/research-ui.ts, src/ui/conflict-decide-ui.ts keepNameFormKinds · research:00a11a91 src/core/model.ts NAME_KINDS (birth, married, religious, alias: druh přezdívka, chalupa, latina není) · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1211-app-178-p3, 1211-app-178-p3-opravy (N1: výzkum NICK ani druh nedrží) -->
<!-- zdroj: app:42743a55 src/ui/import-export.ts wholeFile (privacy full, bez privacyMark, scoped, backTo, traceOf) → appRecords, noErrMarks · src/ged-exporter.ts appRecords && !privacy && !backTo, _STROM_CROP jen s photoSource · src/ged-lists.ts · dirigent:spec/168 O1, O2 -->
<!-- zdroj: app:7cf409bd src/ged-exporter.ts backSourceRecordCount (sourceGroups: jeden záznam za skupinu) · src/ui/export-gedcom-ui.ts backSources → exportGed.sumSources · e2e/export-gedcom-back.spec.ts · app:1c9b2392 src/ged-exporter.ts backToXrefs (původní xref, ID řádky úrovně 1, REFN + TYPE {prog} xref, _XXX téhož programu, jinak _STROM_IMPORT / _STROM_XID) · src/ui/import-export.ts:267 keepDeceasedSources: true (jen GEDCOM) · strings.ts exportGed.* · 3.33.0: app:11d35186 src/ui/export-gedcom-ui.ts:196 export-back-living (privacy.selfOnly + exportGed.livingNote), fe52bfb2 src/privacy.ts applyOutputPrivacy, src/ui/encryption-ui.ts exportPresetPrivacy -->

<a id="S6.7"></a>
## S6.7 Ein erneut geladener Stammbaum und Zusammenführen

Ein Stammbaum desselben Programms, erneut eingelesen und mit dem Stammbaum zusammengeführt, findet seine Personen nach
der Programm-ID. Eine Person, die dieselbe ID hat, aber sonst nicht übereinstimmt, wird nur angeboten.

- **Prüft der Code:**
  - eine Übereinstimmung nach der ID gilt nur dann als sicher, wenn der Name ähnlich ist, das Geschlecht nicht Mann
    gegen Frau ist, die Geburtsjahre (sonst Taufjahre) höchstens 3 auseinanderliegen und keine andere globale ID (zum
    Beispiel FamilySearch) abweicht. Sonst ist es nur ein Vorschlag einer Übereinstimmung mit einem Wert von höchstens
    79. Der Grund der Übereinstimmung ist **Gleiche ID in der Datei**;
  - `_UID` wird mit `UID` gepaart, `_FSFTID` mit `EXID` mit der Adresse familysearch.org;
  - Datensatzkennung und `RIN` geben einer Übereinstimmung der Namen 25 Punkte dazu, nur bei Dateien desselben
    Programms; allein begründen sie keine Übereinstimmung;
  - eine unentschiedene Übereinstimmung wird beim Zusammenführen erst ab dem Wert 80 von selbst bestätigt; eine
    Übereinstimmung von 50–79 wird nur angeboten (?) und ohne Entscheidung des Menschen nicht verbunden
    ([A8.3](A8-merging-trees.md#A8.3));
  - Notizen von Person, Beziehung und Quelle werden beim Zusammenführen nicht verdoppelt;
  - Geschwister, die nur mit dem Nachnamen bekannt sind, kommen beim wiederholten Zusammenführen derselben Datei nicht
    ein zweites Mal hinzu.
- **Ein mit einer älteren Version der App geladener Stammbaum:** das Zusammenführen derselben Datei ergibt denselben
  Stammbaum und dasselbe **Zurück zu {program}** wie ein neuer Import: Familien (auch eine Familie mit einem einzigen
  benannten Elternteil) werden nicht verdoppelt, und es kommt keine Heirat hinzu, die die Datei nicht hat. Eine Person
  nur mit Vornamen und ohne Daten wird mit der gleichnamigen Person des Stammbaums über einen gepaarten Verwandten
  gepaart (Grund zum Beispiel **Kind einer abgeglichenen Person**, **Geschwister einer abgeglichenen Person**,
  **Schwiegerverwandte einer abgeglichenen Person**); Wert 50, immer nur zur Kontrolle. Nicht gepaart wird, wenn der
  Verwandte zwei gleichnamige Personen hat, das Geschlecht abweicht oder die Daten von Geburt oder Tod abweichen.
- **Grenzen:**
  - Familien werden nicht nach der ID gepaart;
  - eine ID, die im Stammbaum mehr als eine Person trägt, begründet allein keine Übereinstimmung, sie bietet sie nur
    an ([A8.2](A8-merging-trees.md#A8.2));
  - die Marken **Aus dem Stammbaum** ergänzt das Zusammenführen eines Stammbaums aus einer älteren Version nicht: seine
    Werte bleiben Angaben des Menschen. Die Marken gibt ein neuer Import der Datei;
  - Doppelgänger aus einem früheren Zusammenführen entfernt das Zusammenführen nicht; sie werden von Hand gelöscht.
- **Manuelles Zusammenführen zweier Personen** (Fenster **Personen zusammenführen**) verbindet die Notizen beider
  Personen und beider verbundenen Familien, jeden Teil einmal.
- **Bedienung:** **Import → GEDCOM importieren → Mit Vorhandenem zusammenführen** ([A8](A8-merging-trees.md)).
- **Gilt seit:** App 3.26.0; 3.27.0: eine ID mehrerer Personen im Stammbaum wird nur angeboten; manuelles
  Zusammenführen von Personen verbindet die Notizen (vorher nicht)
- **Ab App 3.32.0:** **Import → GEDCOM importieren** öffnet den Assistenten **Stammbaum importieren** mit der Wahl
  **Zu Stammbaum hinzufügen** ([A8.6](A8-merging-trees.md#A8.6)). Dieselbe Datei, erneut zusammengeführt, erkennt der
  Assistent: er fügt nur die Personen hinzu, die beim letzten Mal ausgelassen wurden, und verdoppelt verbundene
  Personen nicht. Eine Übereinstimmung von 50–79 wird ohne Entscheidung des Menschen nicht verbunden; die übrigen
  Paare lassen sich auf einmal als neu hinzufügen oder auslassen ([A8.7](A8-merging-trees.md#A8.7)).

<!-- zdroj: app:7b0471f8 CHANGELOG.cs.md 3.26.0 (Slučování) · src/merge matchSameNamedRelatives, standInsOfKnownFamilies (b3c3ce00) · strings.ts merge reasons partner_of_matched, child_of_matched, parent_of_matched, sibling_of_matched, in_law_of_matched · dirigent:prace/1109-app-slouceni-325, 1109-app-gedy-opravy (N6: značky importu se starému stromu nedoplní), 1109-app-jeden-rodic Výsledek · 3.32.0: app:debf50cc src/ui/import-export.ts openGedcomGuide, src/merge/ui.ts repeatLine (otisk souboru) · strings.ts mergeWizard.repeat, restAdd, restSkip · CHANGELOG.cs.md 3.32.0 -->

<!-- zdroj: app:1c9b2392 src/merge/matching.ts ID_MATCH_SCORE 100, ID_CANDIDATE_SCORE 60, ID_MAX_YEAR_GAP 3, WEAK_ID_BONUS 25, offerOnlyCap · src/merge/executor.ts:82 AUTO_CONFIRM_SCORE = 80 · src/merge/notes.ts · strings.ts merge reason id „Stejné ID v souboru“ · dirigent:prace/1108-app-066-u8/karta.md Výsledek (FAM se podle ID nepárují; mergePersons neslučuje poznámky) -->
<!-- zdroj: 3.27.0: app:ffe1da9f src/data.ts mergePersons (notes: mergeNoteText keep+remove; partnership note: mergeNoteText) · app:b5595ca1 src/merge/matching.ts idNamesSeveral, findDirectMatches · app:a5fc9656 src/ged-parser.ts keptMedia, extras OBJE (export zpět jako ostatní _XXX rodiny) · strings.ts personMerge.title „Sloučit osoby“ · CHANGELOG.cs.md 3.27.0 · dirigent:test/vysledek-1109-app-drobnosti-ged.md P1 (dialog poznámku jako konflikt nenabízí: detectFieldConflicts jen jméno, příjmení, narození, úmrtí) -->

<a id="S6.8"></a>
## S6.8 Ein Stammbaum in der Forschung

Die Forschung übernimmt einen Stammbaum aus einem anderen Programm mit dem Befehl `strom intake` als Hinweise
([R11.3](R11-material-from-the-user.md#R11.3)) und behält die Herkunft jeder Angabe ([S6.3](#S6.3)).

- **Prüft der Code:**
  - Programm-IDs bleiben erhalten: derselbe Stammbaum, ein zweites Mal übernommen (oder der Stammbaum eines anderen
    Programms), findet die Personen danach, fügt niemanden zweimal hinzu, und neue Angaben kommen als Hinweise dazu;
  - eine nur möglicherweise identische Person (ein anderer Name, eine andere FamilySearch-ID oder nur eine ID ohne
    `_UID` wie bei Gramps) wird nicht verbunden: das Ergebnis sagt „Vielleicht dieselbe Person wie eine der
    Forschung, nach einer ID des Programms (nicht verbunden, zu entscheiden): …“ (in `--json` `candidates`);
  - was die Datei hat und nicht übernommen wird (Mediendatensätze, Verweise auf Medien, eigene Tags des Programms),
    zählt das Ergebnis: „Aus der Datei nicht übernommen: …“ (in `--json` `notTaken`);
  - eine Datei in der Kodierung Windows-1250 oder Windows-1252 („ANSI“) wird mit den richtigen Buchstaben gelesen; ein
    Zeichen, das sich nicht lesen lässt, wird gemeldet, nie stillschweigend ersetzt;
  - die IDs kommen mit der Forschung in die Strom-App zurück;
  - eine früher angelegte Forschung wird nach der Aktualisierung einmal von selbst gekennzeichnet (welche Angaben aus
    dem Stammbaum kamen und welche vom Menschen sind); kein Wert ändert sich. Wo das nicht sicher ist, gilt die Angabe
    als Angabe des Menschen. Einen Wert aus einem Stammbaum aus der App Strom erkennt sie an der Geschichte der
    Forschung: gleich nach der Übernahme des Stammbaums war er da, vorher nicht, und er ist heute derselbe; nur ein
    solcher Wert gehört zum Stammbaum des Nutzers ([S6.3](#S6.3)). `strom fixes undo origins` nimmt die Kennzeichnung
    zurück, `strom fixes run origins` setzt
    sie dann erneut. Auch vor der Kennzeichnung findet ein erneut übernommener Stammbaum die Personen nach den IDs
    früherer Importe.
- **Bedienung:** Terminal: `strom intake rodokmen.ged`, `strom conflict list`, `strom event revert`,
  `strom person revert`, `strom fixes show origins` (was die Korrektur ist und was sie hier gefunden hat),
  `strom fixes undo origins`, `strom fixes run origins`.
- **Gilt seit:** Forschung 1.30.0

<!-- zdroj: research:v1.30.0 CHANGELOG.cs.md 1.30.0 · src/core/import.ts ImportResult.candidates, notTaken · src/commands/intake.ts:300-313 · assets/lang/cs.json ui.intake.candidates, ui.intake.notTaken* · strom help fixes run („readers, proven-originals and origins are set right by themselves once, run again only after strom fixes undo“) · dirigent:prace/1108-vyzkum-066-u3, 1108-vyzkum-066-u8 Výsledek (origins-1, nejisté → user; Gramps bez _UID kandidáti) · research:94d75934 src/core/originfix.ts ORIGINS_TREE_SETTLED origins-tree-1 (podle historie: stejná hodnota hned po převzetí, ne před ním, stejná dnes), settleOrigins · cs.json ui.fixes.origins.example.tree · strom help fixes show -->

<a id="S6.9"></a>
## S6.9 Die E-Mail einer Person: ein Kontakt, kein Wohnort

Die E-Mail-Adresse einer Person ist ihr **Kontakt**, kein Ereignis und kein Ort, an dem die Person lebte. GEDCOM hält
sie in einer Adresse unter einem Ereignis: MyHeritage schreibt eine E-Mail als Wohnort (`1 RESI` / `2 EMAIL`), andere
Programme als `1 EMAIL` direkt bei der Person. Die App und die Forschung machen daraus einen Kontakt der Person.

- **Prüft der Code (App):**
  - ein Wohnort, der nur einen Kontakt trägt (E-Mail, Telefon, Web, Fax, eine leere Adresse oder eine Adresse nur mit
    der Bezeichnung „Email“; ohne Datum, Ort, wirkliche Adresse, Notiz, Quelle und Datei), wird als Kontakt der Person
    geladen, nicht als Ereignis. Ein Wohnort mit etwas Eigenem bleibt ein Wohnort, und seine E-Mail geht in den
    Kontakt über (nicht mehr als Zeile der Notiz). `1 EMAIL` bei einer Person ist ebenfalls ein Kontakt;
  - in einem Stammbaum, den eine ältere Version der App gespeichert hat, werden die E-Mail-Zeilen, die der Import
    dort geschrieben hat, bei jedem Laden in den Kontakt übertragen. Nichts, was ein Mensch geschrieben hat, ändert
    sich; ein leerer Wohnort bleibt in den Daten, er wird nur in der Liste der Ereignisse nicht gezeigt;
  - jede Adresse steht einmal im Kontakt (ohne Rücksicht auf Groß- und Kleinschreibung), höchstens 254 Zeichen, ohne
    Leerzeichen;
  - der GEDCOM-Export schreibt jede Adresse als `1 RESI` / `2 EMAIL`; **Zurück zu {program}** schreibt ein
    `1 EMAIL`, das die Datei bei der Person hatte, genauso wie sie ([S6.6](#S6.6));
  - Schutz lebender Personen ([S11.2](S11-protecting-living-people.md#S11.2)): eine lebende Person gibt ihren Kontakt
    nicht in den Export;
  - die Personenseite zeigt die Adressen als E-Mail-Link nur im Fenster der App; eine in eine Datei gespeicherte Seite
    hat keinen Kontakt;
  - in die Forschung geht der Kontakt nur mit einer Forschung,
    die Kontakte hält; einer älteren Forschung, die ihn als Wohnort ohne Ort lesen würde, wird er nicht gesendet,
    und die App hält ihn selbst.
- **Prüft der Code (Forschung):**
  - E-Mails aus einem Stammbaum (ein Wohnort nur mit einer E-Mail, die ältere Notiz der App „E-Mail: …“) werden zum
    Kontakt der Person; `strom person show` und die Personenkarte zeigen ihn getrennt von den Angaben. Nie wird daraus
    ein Ereignis oder ein Wohnort, und der Agent bekommt ihn nicht;
  - die Synchronisierung mit der App fügt E-Mails hinzu und entfernt sie wie andere Änderungen;
  - die Prüfung `strom fixes contact-residences` („Kontakte als Wohnorte gespeichert“) findet die Wohnorte, die eine
    ältere Forschung aus E-Mails gemacht hat. Die Korrektur verschiebt die E-Mails in den Kontakt (jede einmal), zieht
    einen Wohnort nur mit einem Kontakt mit Begründung zurück und entfernt die Bezeichnung „Email“ aus dem Haus; sie
    löscht nichts. Ein Wohnort mit einem zitierten Eintrag, mit Personen oder mit einer eigenen Notiz bleibt, wie er
    ist. Die Korrektur startet nur der Mensch, sie ist kostenlos, und `strom fixes undo contact-residences` nimmt sie
    zurück.
- **Daten:** den Kontakt trägt der Stammbaum ab Datenversion 26; ältere Versionen der App öffnen einen solchen
  Stammbaum nur schreibgeschützt.
- **Bedienung:** App: Bearbeiten der Person, Abschnitt **Foto und Notizen**, Feld **E-Mail** (mehrere Adressen durch
  Kommas getrennt); das Feld ist bei eingeschalteten **Einstellungen → Personenkarte → Erweiterte Felder** zu sehen
  oder wenn die Person eine Adresse hat. Terminal: `strom person show`, `strom fixes show contact-residences`,
  `strom fixes run contact-residences`, `strom fixes undo contact-residences`.
- **Gilt seit:** App 3.32.0, Forschung 1.37.0

<!-- zdroj: app:972e73d7 src/person-contact.ts (hlavička: pravidlo RESI jen s kontaktem, 1 EMAIL; cleanEmail EMAIL_MAX 254, bez mezer; sameEmail bez velikosti písmen; isContactResidence, isEmptyResidence, moveContactsIntoPeople při každém načtení), src/ged-exporter.ts contacts (výchozí ano, do výzkumu jen s person.contact; 1 RESI / 2 EMAIL; Zpět do: 1 EMAIL jak byl), src/privacy.ts (žijící bez emails) · app:0603165b index.html #emails-group v Fotografie a poznámky, src/ui/person-modal.ts applyAdvancedFieldVisibility emails-group, emailsFromInput (čárky, středníky, mezery), src/person-page.ts jen c.app, mailto, src/ui/person-events.ts shownEvents (prázdné bydliště skryté) · src/version.ts STROM_DATA_VERSION 26 · strings.ts labels.emails, placeholders.emails, personModal.sectionPhotoNotes · research:ce89202a src/core/live.ts person.contact (1 RESI / 2 EMAIL, nejvýš tři na RESI), src/commands/fixchecks.ts CONTACT_RESIDENCES, src/commands/fixes.ts contact-residences · cs.json ui.fixes.contact-residences.* · CHANGELOG.cs.md 1.37.0 „E-maily osoby jsou kontakt“, app CHANGELOG.cs.md 3.32.0 Data · dirigent:spec/134 K0.10, U11 -->

<a id="S6.10"></a>
## S6.10 Angaben aus dem Stammbaum bleiben auch in der Forschung ○○

Die Marke ✓ **Von einem Menschen bestätigt** bedeutet, dass ein Mensch die Angabe eingetragen, geändert oder bestätigt
hat. Eine aus einem Stammbaum übernommene Angabe (Import einer Datei, Zusammenführen von Stammbäumen) hat niemand
geprüft, und deshalb soll sie ○○ **Aus dem Stammbaum** haben, auch wenn die App sie in die Forschung gesendet hat. Eine
ältere App sendete alles, was im Stammbaum war, als Änderungen eines Menschen; die Forschung hielt eine solche Angabe
als von einem Menschen eingetragen, und die App zeigte sie dann mit ✓. Die Strom-App 3.33.0 und die Forschung 1.38.0
lösen das in drei Schritten:

1. **Die App sagt bei jedem Senden, was aus dem Stammbaum ist.** Eine Angabe, die noch den Wert aus der Datei hat,
   geht mit der Marke des Imports in die Forschung, beim ersten Senden, bei jedem weiteren und auch nach dem Laden
   einer Version aus der Forschung. Eine Angabe, die ein Mensch geändert oder bestätigt hat, hat die Marke nicht und
   geht als Änderung eines Menschen.
2. **Das Zusammenführen eines Stammbaums ist ein Import.** Ein Stammbaum der App, der in einen anderen Stammbaum
   zusammengeführt wird (aus **Stammbäume verwalten**, aus einer JSON- oder HTML-Datei, aus einem geteilten Stammbaum,
   aus einem GEDCOM, das Strom geschrieben hat), in den Stammbaum der Forschung oder anderswohin, bekommt einen eigenen
   Vermerk über den Import: Programm **Strom**, Name des zusammengeführten Stammbaums oder der Datei und Tag der
   Zusammenführung. Die Beschriftung der Marke sagt dann „übernommen aus Strom „Horákovi“, Datei vom …“. Die Marke
   bekommt nicht, was der zusammengeführte Stammbaum aus seinem eigenen Import hatte (er behält seinen Vermerk), was
   ein Mensch darin geändert oder bestätigt hat, und auch nicht die Angaben des Zielstammbaums. **Rückgängig** nach dem
   Zusammenführen nimmt den Vermerk und die Marken zurück.
3. **Die Forschung korrigiert das beim Synchronisieren selbst.** Eine Angabe mit der Marke des Imports, die die
   Forschung aus einem früheren Senden als von einem Menschen eingetragen hat, schreibt sie auf eine Angabe aus dem
   Stammbaum um: Wert und Stand der Sicherheit bleiben, nur die Herkunft ändert sich, und die Quelle des Imports wird
   zuerst zitiert. Der Plan der Synchronisierung sagt es mit der Zeile „{wer}: {Angabe} — aus dem Stammbaum, keine
   Änderung eines Menschen“.

Personen, die eine ältere App schon gesendet hat, bleiben in der Forschung mit ✓: die App hat die importierte Datei
nicht und markiert sie nicht nachträglich. Nach ihnen fragt die Forschung ([S6.10.1](#S6.10.1)).

- **Prüft der Code:**
  - die Forschung schreibt die Herkunft nur bei einer Angabe um, die gleich ist wie in der Datei, die Herkunft genau
    „Mensch“ ohne früheren Wert hat (kein übernommener Vorschlag und kein Zurücksetzen), das Senden der App zitiert
    („Änderungen in der Strom-App (Tag)“) und nicht bestätigt ist;
  - sie schreibt nur den Eintrag eines Menschen um (aus der App oder aus dem Terminal), nie eine Synchronisierung des
    Agenten;
  - Wert, Stand der Sicherheit und Zitation des Sendens ändern sich nicht.
- **Grenzen:** eine bestätigte Angabe bleibt immer ✓. Eine Angabe, die ein Mensch nach dem Import geändert hat, ist
  eine Änderung eines Menschen.
- **Bedienung:** nichts wird eingestellt. Terminal: Plan `strom sync`, Zurücknehmen `strom sync undo I…`.
- **Warum:** ✓ soll nur bedeuten, was ein Mensch wirklich bestätigt hat; eine Angabe aus einem fremden Stammbaum ist ein
  Hinweis ([S6.3](#S6.3)).
- **Gilt seit:** App 3.33.0, Forschung 1.38.0

<!-- zdroj: app:35a7d513 (keepImports: značky _STROM_IMPORT po každém odeslání i po načtení verze výzkumu) · app:46973902 src/merge/merged-import.ts (záznam importu sloučeného stromu: 2 SOUR Strom, _AT den sloučení, FILE název; neznačí vlastní import, změněné, potvrzené, cílové; Zpět bere záznam i značky), src/import-origin.ts · app:3d070997 strings.ts reliability.titleImport (název stromu) · research:f19661bb (feature origin.import: user → import při shodě se souborem, origin user bez was, citace odeslání, nepotvrzeno, zápis člověka; citace importu první) · assets/lang/cs.json ui.sync.origin.import, ui.sync.do.origin.import · zadání aplikace ↔ výzkum ZADANI_VYZKUM_fajfka-import.md · dirigent:analyza/2026-11-27-fajfka-z-importu/README.md -->

<a id="S6.10.1"></a>
### S6.10.1 Die Frage „Stammt das aus einem Stammbaum?“

Wenn eine Sendung aus der App der Forschung viele Personen hinzugefügt hat und die Forschung ihre Angaben als von
einem Menschen eingetragen hält, war es wohl ein Stammbaum (Import oder Zusammenführung), kein Eintrag von Hand. Die
Forschung fragt deshalb einmal in **Wartet auf Bearbeitung**.

- **Wann sie fragt:** eine Sendung aus der App, die nicht zurückgenommen wurde, hat mindestens **20 neue Personen**
  hinzugefügt (`strom config set sync.importAsk <n>`, 0 = nie), mindestens eine davon hat noch einen Namen, den ein
  Mensch mit dieser Sendung eingetragen hat, und auf die Sendung hat noch niemand geantwortet. Sie fragt auch in einer
  Forschung, die als Archiv dient; weder Agent noch Netz sind nötig.
- **App:** **Forschungsübersicht → Wartet auf Bearbeitung**: „Stammt das aus einem Stammbaum (Import,
  Zusammenführung)?“ und darunter der Tag der Sendung, die Zahl der Personen und drei Namen („25.11.2026 · 142
  Personen: …“). Der geöffnete Eintrag rechnet aus, was sich ändert: „N Angaben wechseln von ✓ zu ○○ (M Personen).“
  und „K Angaben bleiben ✓: a seit dem Senden geändert, b bestätigt, c ein früherer Wert (übernommener Vorschlag,
  Rückgängig), d andere Herkunft.“, mit der Erklärung „✓ von einem Menschen bestätigt – ○○ aus dem Stammbaum, nicht
  anhand eines Eintrags geprüft.“ Schaltflächen **Ja, aus dem Stammbaum** und **Nein, von Hand eingetragen**.
- **Terminal:** **Was wartet**, Gruppe **Die Strom-App**, Art „Stammbaum?“: „Eine Sendung aus der Strom-App vom <Tag>
  hat N Personen hinzugefügt – stammen sie aus einem Stammbaum (Import, Zusammenführung)?“, warum („Jetzt gilt alles
  als von einem Menschen eingetragen (✓ von einem Menschen bestätigt). Aus einem Stammbaum wird es mit ○○
  gekennzeichnet …“), Beispiele von Namen, was sich ändert, und dieselben zwei Wahlmöglichkeiten.
- **Ja, aus dem Stammbaum:** die Forschung wird zuerst gesichert; dann werden die Angaben dieser Sendung, die noch so
  sind, wie sie kamen, und die niemand bestätigt hat, als aus dem Stammbaum gekennzeichnet ([S6.10.2](#S6.10.2)).
  Ergebnis: „N Angaben sind jetzt ○○ aus dem Stammbaum (M Personen).“
- **Nein, von Hand eingetragen:** nichts ändert sich; „Als von Hand eingetragen belassen. Die Frage kommt nicht
  wieder.“
- **Grenzen:**
  - weder die Werte noch ihre Sicherheit ändern sich; es ändert sich nur die Marke ✓ zu ○○;
  - die Antwort **Ja** lässt sich nur im Terminal zurücknehmen (`strom sync as-import I… --undo`), nicht durch
    Zurücknehmen der Sendung aus der App;
  - wenn inzwischen anderswo geantwortet wurde: „Die Frage wurde anderswo beantwortet oder wartet nicht mehr.“; eine
    beschäftigte Forschung: „Die Forschung ist beschäftigt; erneut möglich in N s.“
- **Bedienung:** App: **Wartet auf Bearbeitung** → **Ja, aus dem Stammbaum** / **Nein, von Hand eingetragen**;
  Terminal: **Was wartet**, `strom sync as-import`, `strom config set sync.importAsk <n>`.
- **Gilt seit:** Forschung 1.38.0, App 3.33.0

<!-- zdroj: research:dec54543 src/core/waiting.ts (kind import, feature waiting.import; nevrácené odeslání, aspoň sync.importAsk nových lidí, jméno s původem user citující odeslání, bez odpovědi; i v archivu), src/core/config.ts IMPORT_ASK 20, sync.importAsk (0 nikdy), src/cli/menu-waiting.ts · assets/lang/cs.json ui.waiting.import, ui.wait.kind.import, ui.wait.import.why, samples, change, cmd, yes, no · src/core/live.ts GET/POST <token>/waiting/W-S-I… (do: import|own) · app:7ad968e4 src/ui/research-overview-ui.ts importAskRowWho, src/research-import-ask.ts importAskWho (3 jména) · strings.ts live.importAsk (question, change, stay, stayPart, meaning, yes, no, doneImport, doneOwn, gone, busy) -->

<a id="S6.10.2"></a>
### S6.10.2 Der Befehl `strom sync as-import`

Dieselbe Entscheidung im Terminal, für eine Sendung aus der App (`I…`, `strom input list`). Nur ein Mensch darf sie
treffen; dem Agenten lehnt die Forschung den Befehl ab ([R6.6](R6-awaiting-action.md#R6.6)).

| Befehl | Was er tut |
|---|---|
| `strom sync as-import I…` | zeigt nur, was sich ändert: „Sendung I… vom <Tag>: N Personen hinzugefügt.“, welche Angaben als aus dem Stammbaum gekennzeichnet werden und welche bleiben, wie sie sind (seit der Sendung geändert, bestätigt, mit früherem Wert, anderer Herkunft) |
| `--apply` | sichert zuerst die Forschung, dann kennzeichnet es die Angaben als aus dem Stammbaum: die Sendung bekommt eine Quelle „In der Strom-App übernommener Stammbaum (gesendet am <Tag>)“, die bei der Angabe zuerst zitiert wird; die Zitation der Sendung bleibt; ein Eintrag im Verlauf der Forschung |
| `--undo` | nimmt die Angaben zurück, die noch so sind, wie `--apply` sie gekennzeichnet hat; die übrigen: „Seitdem geändert, belassen, wie es ist: N Angaben.“ |
| `--own` | die Antwort „von Hand eingetragen“: nichts ändert sich, und die Frage wird nicht erneut angeboten |

- **Prüft der Code:** gekennzeichnet wird nur eine Angabe, die genau diese Sendung eingetragen hat, heute gleich ist,
  die Herkunft genau „Mensch“ ohne früheren Wert hat und weder bestätigt noch zurückgezogen ist. Die Antwort wird bei
  der Forschung gespeichert; die Frage und der Befehl erkennen sie („Schon beantwortet: ein übernommener
  Stammbaum.“).
- **Bedienung:** Terminal: `strom sync as-import I…`, `--apply`, `--undo`, `--own`; App: Schaltflächen in **Wartet
  auf Bearbeitung** ([S6.10.1](#S6.10.1)).
- **Gilt seit:** Forschung 1.38.0

<!-- zdroj: research:dec54543 src/commands/sync.ts sync as-import (náhled; --apply záloha, pramen kind family-tree, citace první, jeden commit; --undo; --own), src/core/sendimport.ts (hodnoty podle historie git: zapsané tímto odesláním, stejné, origin user bez was, nepotvrzené, neodvolané; quality/send-imports.json), src/cli/help.ts HUMAN_COMMANDS, sync.ts person („never an agent“) · assets/lang/cs.json ui.sync.asimport.*, ui.help.cmd.sync.as-import, ui.backup.readme.asimport -->
