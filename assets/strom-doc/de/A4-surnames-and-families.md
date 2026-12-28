<a id="A4"></a>
# A4 Stammlinien und Nachnamen

Das Kapitel beschreibt, wie die App aus dem Stammbaum Stammlinien bildet und wie sie mit Nachnamen umgeht. Dazu
gehören der Geburtsname, der Ehename, weibliche Formen und verbundene Formen eines Namens.
Beschrieben wird die Strom-App 3.21.2. Änderungen aus einer neueren Version tragen deren Nummer.
Wie die Namen aus GEDCOM in den Stammbaum kommen, beschreibt [A2](A2-loading-a-family-tree.md).

<a id="A4.1"></a>
## A4.1 Die Stammlinie und ihr Stammvater

Eine Stammlinie ist die Linie in männlicher Folge vom ältesten bekannten Träger des Namens. Die App berechnet sie nur
aus den Daten des Stammbaums und speichert nur Korrekturen von Hand, sodass derselbe Stammbaum immer dieselben
Stammlinien ergibt.
Die Stammlinie bestimmt der Stammvater, nicht der Nachname. Sie heißt nach dem häufigsten Nachnamen ihrer Mitglieder
([A4.4](#A4.4)). Ein Nachname kann so mehrere unverbundene Stammlinien
haben, und eine Stammlinie kann mehrere Schreibungen des Namens haben.

Jede Person hat eine Herkunftslinie. Die App findet sie über den „Elternteil in der Linie“:

| Situation | Elternteil in der Linie |
|---|---|
| Ein Vater ist erfasst | der Vater, auch wenn der Nachname des Kindes anders geschrieben ist |
| Das Kind trägt den Nachnamen der Mutter und nicht den des Vaters | die Mutter (das Kind gehört zu ihrer Herkunftslinie) |
| Der Vater fehlt und das Kind trägt nicht den Nachnamen der Mutter | niemand, das Kind begründet eine eigene Stammlinie |
| Person ohne brauchbaren Nachnamen | der Vater, sonst die Mutter |

- **Grenzen:**
  - Ohne brauchbaren Nachnamen sind eine Platzhalterperson, eine Person ohne Nachnamen und eine Frau, die unter dem
    Nachnamen des Ehemanns erfasst ist, wenn sie keinen erfassten Vater hat. Eine solche Person teilt nie eine
    Stammlinie und begründet keine.
  - Ein Stief- und ein Pflegeelternteil gibt die Stammlinie nicht weiter. Ein Adoptivelternteil gibt sie weiter, wenn
    kein anderer Vater erfasst ist.
  - Eine Stammlinie entsteht nur dort, wo mindestens eine echte Person mit Nachnamen ist. Stammvater ist die Person an
    der Spitze der Linie, wenn sie echt ist und einen Nachnamen hat. Sonst ist es der älteste Träger des Namens in der
    höchsten Generation, die einen hat.
  - Eine andere Schreibung des Nachnamens in der Linie teilt die Stammlinie nicht. Sie erscheint als unbestätigte
    Form der Stammlinie, siehe [A4.7](#A4.7).
  - „Ältester bekannter“ heißt nicht belegt. Die Belegstufe einer Person bestimmt
    [R3.8](R3-verification-and-citation.md#R3.8), auf die Stammlinie hat sie keinen Einfluss.
  - Eine Tochter bleibt Mitglied der Stammlinie ihres Vaters. Eine Ehefrau, die in die Stammlinie eingeheiratet hat,
    erscheint in der Stammlinie neben den Mitgliedern, wird aber nicht zu den Mitgliedern gezählt.
- **Bedienung:** **Stammbaum-Überblick → Stammlinien**. Das Detail einer Stammlinie zeigt **Orte**, **Namensformen**
  und **Mitglieder nach Generationen**; die Generationen werden vom Stammvater an römisch nummeriert.
- **Gilt seit:** App 3.19.0
- **Ab App 3.33.0:** in einem Stammbaum mit Hausnummern hat das Detail einer Stammlinie die Angabe **Häuser**:
  „4 Häuser · Stammhaus Bělokamen čp. 16 (1781–1923)“. Gezählt werden die Häuser, in denen ein Mitglied der
  Stammlinie oder eine eingeheiratete Person Geburt, Heirat, Volkszählung, Wohnort oder Tod hat (nur echte Personen).
  Das Stammhaus ist das mit der längsten Spanne der Jahre dieser Einträge, bei Gleichstand das mit mehr Personen der
  Stammlinie, dann das mit dem früheren Beginn. Die Zahl der Häuser öffnet **Statistik › Häuser** über der Stammlinie
  ([A13.6](A13-tree-statistics.md#A13.6)), im gespeicherten HTML ([A7.7](A7-book-pages-and-export.md#A7.7)) ist sie
  nur Text; das Stammhaus öffnet die Hausseite ([S10.3](S10-houses.md#S10.3)). Eine Stammlinie ohne Haus hat die
  Angabe nicht.

<!-- zdroj: 3.33.0: app:9398ed69 src/rods-overview.ts rodHouses (memberIds + spouses, bez zástupných, LIVED_FACT_KINDS, rozpětí, pak osoby, pak dřívější from), src/ui/tree-overview.ts rodHousesFactHtml (data-tov stats topic houses rod; viewMode text; mainHouse), treeOverviewRodHousesHtml · strings.ts treeOverview.rods.houses, housesValue, mainHouse · spec 145 T9 §6 -->
<!-- zdroj: app:src/lineage.ts:1 hlavička modulu · :296 fatherOf · :317 surnameLooksMarried · :328 birthSurname · :393 computeLineages (kroky 1–4) · :756 rodGenerations · strings.ts treeOverview.rods.intro -->

<a id="A4.1.1"></a>
### A4.1.1 Stammlinie von Hand bearbeiten

Die Berechnung und der Name lassen sich im Dialog **Stammlinie bearbeiten…** korrigieren (Detail der Stammlinie oder das Angebot
**Aktionen zur Stammlinie** bei der Zeile **Stammlinie** einer Person).

| Bearbeitung | Element | Was geschieht |
|---|---|---|
| Anderer Stammvater | **Stammvater → Ändern…** | die Linie über der gewählten Person gibt die Stammlinie nicht weiter |
| Eigene Linie | **Linie ab Person beginnen…** (bei einer Person **Stammlinie ab dieser Person beginnen…**) | die Person und ihre Nachkommen bilden eine neue Stammlinie |
| Rückkehr | **Automatisch wiederherstellen** | die Stammlinie folgt wieder der Berechnung |
| Name | **Name der Stammlinie → Ändern…**, **Umbenennen** | die Stammlinie trägt einen aus ihr gewählten Nachnamen oder einen eigenen Namen (höchstens 60 Zeichen); die Nachnamen der Personen ändern sich nicht |
| Automatischer Name | **Automatischen wiederherstellen** | die Stammlinie heißt wieder nach dem häufigsten Nachnamen ([A4.4](#A4.4)) |
| Namensform | **+ Form**, **Form entfernen** | ändert die Formen des Nachnamens im ganzen Stammbaum ([A4.7](#A4.7)) |

- **Grenzen:**
  - Vor jeder Änderung erscheint die Vorschau **Was sich ändert** mit der Zahl der Mitglieder und Eingeheirateten.
    Eine Änderung ist ein Schritt zurück: „Jede Änderung lässt sich rückgängig machen (Rückgängig,
    Änderungsverlauf).“
  - Eine hinzugefügte Form kann zwei Stammlinien zusammenführen, und eine entfernte Form kann eine Stammlinie teilen.
    Stammlinien verbindet die Beziehung Eltern–Kind, nicht die Namensform („Die Linien verbindet keine Namensform,
    sondern eine Eltern-Kind-Beziehung.“).
  - Ein schreibgeschützter und ein verfolgter Stammbaum lassen sich nur ansehen. Ändern lässt sich nur der geöffnete
    Stammbaum.
  - Bei einem mit der Forschung verbundenen Stammbaum bekommt die Forschung die Korrektur der Stammlinie genauso wie
    die Gruppen von Formen (Senden der Änderungen siehe S2). Einen eigenen Namen überträgt nur eine Forschung neuer als
    1.46.0; mit einer älteren bleibt er in der App.
  - Ein eigener Name bleibt, auch wenn über dem Stammvater ein älterer Vorfahre hinzukommt. Schließt sich die Linie einer
    größeren Stammlinie mit anderem Namen an, wird der Name nicht gezeigt; nach dem Trennen der Linien gilt er wieder.
- **Gilt seit:** App 3.19.0; der Name der Stammlinie in einer App neuer als 3.41.0

<!-- zdroj (název): app:a57692d4 src/lineage.ts ROD_NAME_MAX 60, applyLineNames (aspoň polovina skutečných členů, nebo stejné automatické jméno), src/ui/lineage-edit-ui.ts, strings.ts lineage.edit.name, revertName, rename, preview.named, namedAuto, surnamesStay · src/ged-exporter.ts _STROM_LINE_NAME · research:12b13551 · dirigent:spec/207 -->

<!-- zdroj: app:src/lineage.ts:1036 LineageChange · :1176 applyLineageChange · :1247 previewOverride · src/ui/lineage-edit-ui.ts · src/ged-exporter.ts _STROM_LINE · strings.ts lineage.edit.*, lineage.preview.* -->

<a id="A4.2"></a>
## A4.2 Herkunftslinie und Eingeheiratete

Die Personenkarte und die Personenseite haben die Zeile **Stammlinie**. Ein Mitglied der Stammlinie hat dort die
Herkunftslinie und gegebenenfalls „· heiratete in Stammlinie …“. Wer in die Stammlinie eingeheiratet hat, hat
„Ehefrau in Stammlinie …“ oder „Ehemann in Stammlinie …“ und gegebenenfalls „· Herkunft: …“.

- **Grenzen:**
  - Als Ehefrau oder Ehemann erscheint eine Person, wenn sie keine eigene Stammlinie hat, wenn ihre Stammlinie nur
    sie selbst ist oder wenn ihre Stammlinie klein ist ([A4.3](#A4.3)) und die Heirat in eine große Stammlinie führt.
    Sonst erscheint sie als Mitglied.
  - Die Herkunftslinie des Ehemanns oder der Ehefrau wird nur genannt, wenn sie mehr als eine Person hat.
  - Eine Platzhalterperson und eine Person ohne Stammlinie und ohne Heirat in eine Stammlinie haben keine Zeile.
  - In Seiten und Exporten mit Schutz lebender Personen erscheint die Zeile bei einer lebenden Person nur bei der
    Option **Vollständige Daten** oder **Nur Nachname behalten**.
- **Ab App 3.35.0:** In einem Stammbaum mit Häusern zeigt der Personeneditor nach der Stammlinie unauffällig das Haus,
  in dem die Person zuletzt lebte (das späteste Jahr ihrer Einträge im Haus; ohne Jahre das erste Haus): „· Haus
  čp. 12, Bělokamen“. Ein Klick öffnet die Hausseite ([S10.3](S10-houses.md#S10.3)). Mehrere Häuser: dahinter „+N“
  und alle Häuser als Einträge des Angebots ⋯. Eine Person ohne Stammlinie mit Haus hat die Zeile nur mit dem Haus
  und das Angebot **Aktionen zur Person**; eine Person ohne Stammlinie und ohne Haus hat keine Zeile.
- **Bedienung:** das Angebot **Aktionen zur Stammlinie** (⋯) bei der Zeile im Personeneditor: **Personenseite** (ab
  App 3.35.0 zuerst), die Häuser der Person (nur bei mehreren Häusern), **Stammlinie im Baum zeigen**, **Seite der
  Linie**, die Familienseite, **Buch der Stammlinie…**, **Seiten für ausgewählte Personen…**, **Stammlinie
  bearbeiten…**, **Stammlinie ab dieser Person beginnen…**. Die Stammlinie als Personenauswahl in der Ansicht des
  Stammbaums beschreibt [A6.6](A6-views.md#A6.6).
- **Gilt seit:** App 3.19.0

<!-- zdroj: app:src/lineage.ts:793 marriedInto · :857 personRodRow · src/lineage-row.ts:40 personRodRowValue · :70 rodRowShown · strings.ts lineage.row.* · 3.35.0: app:09c7afac src/ui/person-modal.ts updatePersonModalRod (item person první, houseItems při > 1 domu, pm-rod-house-link → openHouse, menuPerson bez rodu), src/person-houses.ts lastPersonHouse (nejpozdější to, bez roků první), personHouses(treeHouseIndex) · strings.ts lineage.row.menuPerson, personPage.menu, houses.integration.houseTip, familyPages.rodPage, selPersonsAction · CHANGELOG.cs.md 3.35.0 „Editor osoby a Základy bádání“ · prace/_drobnosti/app.md (editor osoby, 1. 12.) -->

<a id="A4.3"></a>
## A4.3 Kleine Stammlinien und Weitere Familien

Eine Stammlinie mit höchstens 4 echten Mitgliedern ist klein. Eingeheiratete werden in diese 4 nicht gezählt. Kleine
Stammlinien stehen unter **Weitere Familien** (bis 4 Personen), große Stammlinien haben eine eigene Zeile.

- **Grenzen:**
  - Zu den **Weiteren Familien** gehört keine Stammlinie, die aus einer einzigen Person besteht, die in eine andere
    Stammlinie eingeheiratet hat. Eine solche Stammlinie steht gar nicht in der Liste der Stammlinien; die Person ist
    bei der Stammlinie zu sehen, in die sie eingeheiratet hat.
  - Zwei unterschiedliche Regeln: eine große Stammlinie wird von gleichnamigen Stammlinien nur gegenüber anderen
    großen unterschieden, eine kleine gegenüber allen ([A4.4](#A4.4)).
- **Bedienung:** **Stammbaum-Überblick → Stammlinien → Weitere Familien**. In der Werkzeugleiste **Auswahl ▾ → Stammlinien →
  Weitere Familien** ([A6.6.1](A6-views.md#A6.6.1); bis App 3.30.0 **Stammlinien → Weitere Familien**).
- **Gilt seit:** App 3.19.0

<!-- zdroj: app:src/lineage.ts:72 SMALL_ROD_MAX_MEMBERS · :710 isMarriedInOnly · :722 otherFamilyRods · strings.ts treeOverview.rods, familyPages.otherFams -->

<a id="A4.4"></a>
## A4.4 Reihenfolge und Namen der Stammlinien

Eine Stammlinie heißt nach dem Nachnamen, den die meisten ihrer Mitglieder tragen, oder so, wie ein Mensch sie benannt
hat ([A4.1.1](#A4.1.1)). Hat eine Stammlinie denselben Namen wie andere Stammlinien, bekommt sie in Klammern eine
Unterscheidung.

- **Der häufigste Nachname:** gezählt werden echte Mitglieder; alle Schreibungen sowie die männlichen und weiblichen
  Formen eines Namens zählen zusammen, und verwendet wird die häufigste männliche Schreibung. Eine Frau, die unter dem
  Nachnamen des Mannes erfasst ist, zählt nicht. Bei Gleichstand entscheidet der Nachname, den die jüngere Generation
  trägt, und wenn auch das nicht entscheidet, der Nachname des Stammvaters.
- **Früher:** hieß der Stammvater anders als die Stammlinie, zeigt ihr Detail die Zeile **Früher** mit seinem Nachnamen.
  Die Suche findet die Stammlinie auch danach. Eine andere Schreibung oder die weibliche Form desselben Namens erscheint
  nicht als **Früher**.
- **Beispiel:** Matěj Vlk hatte einen Sohn Jan Horák, und nach ihm kamen neun Horáks. Die Stammlinie heißt Horák,
  früher Vlk.

| Reihenfolge der Unterscheidung | Beispiel |
|---|---|
| häufigster Ort der Stammlinie, wenn ihn keine andere Stammlinie hat | Horák (Brno) |
| Jahr des Stammvaters, wenn es keine andere Stammlinie hat | Horák (1702) |
| Vorname des Stammvaters | Horák (Jan) |
| Vorname und Jahr | Horák (Jan, 1702) |

- **Grenzen:**
  - Die Stammlinien sind von der größten an nach der Zahl der echten Mitglieder geordnet, bei Gleichstand nach der
    Geburt des Stammvaters.
  - Das Jahr des Stammvaters ist das Geburtsjahr, sonst das der Taufe, sonst das des ältesten Eintrags. Ein
    ungefähres Jahr wird „um“ gelesen.
  - Der Ort des Stammvaters ist der Geburtsort, sonst der Taufort, sonst das erste Ereignis mit Ort.
  - Sortierung im Überblick: **Größe** (Mitglieder und Eingeheiratete), **älteste** (Beginn der Stammlinie),
    **alphabetisch** (nach dem Namen in der Sprache der App). Die Wahl wird im Gerät gemerkt, nicht im Stammbaum.
  - Ab 20 großen Stammlinien hat der Überblick eine Suche und zeigt die ersten 20 Stammlinien, den Rest nach dem
    Aufklappen. Gesucht wird im Namen, in den Namensformen, Orten und Namen der Mitglieder.
  - Die Zeitleiste der Stammlinien ist auf 50 Jahre gerundet.
- **Bedienung:** **Stammbaum-Überblick → Stammlinien**, Feld „Stammlinie, Ort oder Person suchen…“. Der Abschnitt
  **Stammlinien** des Menüs **Auswahl ▾** in der Werkzeugleiste hat dieselbe Reihenfolge und dieselben Namen, mit
  **Weitere Familien** ([A6.6.1](A6-views.md#A6.6.1)).
- **Gilt seit:** App 3.19.0 (Liste **Stammlinien** in der Werkzeugleiste 3.21.0, ab 3.31.0 Abschnitt **Stammlinien**
  des Menüs **Auswahl ▾**). Der Name nach dem häufigsten Nachnamen und die Zeile **Früher** in einer App neuer als
  3.41.0; bis Version 3.41.0 heißt eine Stammlinie nach dem Nachnamen des Stammvaters, eine von einer Frau begründete
  nach der Form des ersten Mannes in der Linie.
- **Ab App 3.36.0:** in einer geschützten Ausgabe nimmt der Name einer Stammlinie nichts von einer geschützten
  lebenden Person ([S11.2](S11-protecting-living-people.md#S11.2)): der unterscheidende Ort zählt nur die Einträge, die
  die Ausgabe zeigt (das Buch: Kapitel, Kolumnentitel, Titelseite, Titel des Buchfensters; die Familienseiten). Ein
  ausgeblendeter Begründer gibt kein Jahr und keinen Vornamen.
- **Im gespeicherten HTML und im Geschenk** (App neuer als 3.41.0) wird der Name nur aus den Nachnamen berechnet, die die
  Ausgabe zeigt, und kann von der App abweichen. Ein Nachname, den nur geschützte Personen tragen, erscheint nicht als
  Name, auch nicht in einem eigenen Namen.

<!-- zdroj (novější než 3.41.0): app:a57692d4 src/lineage.ts autoNameOf, rodFormerSurname, withShownNames, src/ui/tree-overview.ts fact former, strings.ts treeOverview.rods.formerName · dirigent:spec/207 K1.1–K1.4 -->

<!-- zdroj 3.36.0: app:36eef2f6 src/lineage.ts rodLabel (obec jen ze záznamů výstupu, skrytý zakladatel bez roku a jména), src/book.ts, src/book-model.ts, src/ui/book-ui.ts, src/person-page.ts · dirigent:spec/166 D-b -->
<!-- zdroj: app:src/lineage.ts:393 computeLineages (řazení) · :567 summarise · :672 founderYearOf · :938 rodLabel · src/rods-overview.ts:23 rodSize · :33 sortRods · :46 AXIS_STEP · :79 rodMatches · :98 ROD_SEARCH_FROM · :114 founderPlace · src/ui/tree-overview.ts:160 RODS_SORT_KEY -->

<a id="A4.5"></a>
## A4.5 Weibliche und männliche Formen des Nachnamens

Die App paart die männliche und die weibliche Form eines Nachnamens als einen Namen: Horák und Horáková, Vlk und
Vlková, Jaworski und Jaworska. Die Paarung gilt für die Suche, das Zusammenführen von Personen, die Stammlinien und
den Vorschlag eines Ehenamens.

| Regel | Wann sie gilt | Beispiel |
|---|---|---|
| polnisch -ski/-cki/-dzki ↔ -ska/-cka/-dzka | männliche Form immer | Jaworski → Jaworska |
| tschechisch -ský ↔ -ská, -ý ↔ -á | in einem tschechischen Stammbaum | Lomský ↔ Lomská |
| tschechisch + -ová, -a → -ová | in einem tschechischen Stammbaum | Horák → Horáková, Vlk → Vlková |
| ausgefallenes e vor k, c, l | in einem tschechischen Stammbaum | Jalůvek → Jalůvková, Krušec → Krušcová |
| undeklinierbar -ů, -í, -ých | ändert sich nie | Macků, Kočí |

- **Grenzen:**
  - Ein Stammbaum ist tschechisch, wenn die App auf Tschechisch läuft oder wenn ein Nachname oder eine Gruppe von
    Formen einen tschechischen Buchstaben enthält (á é í ý č ď ě ň ř š ť ů ž ú ľ ĺ ŕ ä ô). Der Buchstabe ó macht
    einen Stammbaum nicht tschechisch.
  - Außerhalb eines tschechischen Stammbaums werden die tschechischen Regeln nicht angewandt. Ivanova wird so nicht
    mit Ivan gepaart.
  - Die weibliche Form -ska/-cka/-dzka gehört außerhalb eines tschechischen Stammbaums zu -ski. In einem tschechischen
    Stammbaum bleibt sie unter den tschechischen Regeln, weil es eine Schreibung ohne Diakritik sein kann (Liska statt
    Liška). Jaworski wird mit Jaworska trotzdem gepaart, aber die Suche „Jaworski“ findet eine als Jaworska erfasste
    Frau nicht.
  - Die polnische Form muss vor der Endung -i/-a mindestens 4 Zeichen haben. Ein Nachname mit weniger als 3 Zeichen
    bekommt keine weibliche Form.
  - Von -ová zurück werden alle möglichen männlichen Formen versucht (Jalůvková → Jalůvk, Jalůvka, Jalůvek). Der
    Stamm muss mindestens 3 Zeichen haben, sonst wird -ová als Adjektiv gelesen (Nová → Nový).
  - Formen, die der Benutzer verbindet ([A4.7](#A4.7)), gelten immer, auch außerhalb eines tschechischen Stammbaums.
- **Ab App 3.22.0:** Ein Stammbaum mit überwiegend polnischen Nachnamen ist polnisch und bekommt die
  tschechischen Regeln auch dann nicht, wenn die App auf Tschechisch läuft (Nowak bekommt nicht die Form Nowaková).
  Die weibliche Form -ska wird mit -ski in jedem Stammbaum gepaart, in dem -ski vorkommt.
- **Gilt seit:** App 1.16.0 (polnische Formen 3.21.2)

<!-- zdroj: app:src/surnames.ts (v3.21.2):29 CZECH_LETTERS · :39 POLISH_ADJECTIVAL · :42 polishPair · :64 genderRulesApply · :69 ruleForms · :89 czechRulesApply · :132 masculineForm · :164 masculineCandidates · :192 feminineForm · :263 sameSurname · HEAD src/surnames.ts treeSignals · CHANGELOG.cs.md 3.21.2, 3.22.0 -->

<a id="A4.6"></a>
## A4.6 Ehename und geführter Nachname

Eine Person hat den Geburtsnamen **Nachname** und getrennt davon den **Ehename**. Der Geburtsname bestimmt die
Stammlinie und die Namensformen. Der Ehename dient der Anzeige und der Suche.

Ist bei einer Frau der Ehename leer, bietet der Personeneditor „Vorschlag: …“ aus dem Nachnamen des Ehemanns an, in
die weibliche Form gesetzt nach [A4.5](#A4.5). **Übernehmen** füllt ihn aus, **Vorschlag ausblenden** blendet ihn
aus, und derselbe Vorschlag wird nicht mehr angeboten.

- **Grenzen:**
  - Ehemann ist der Mann aus einer Verbindung, die eine Ehe ist oder war (auch eine geschiedene). Unter den Ehen mit
    Datum gewinnt die mit dem spätesten Datum, sonst die letzte in der Reihenfolge. Eine Verbindung ohne Ehe ergibt
    keinen Vorschlag.
  - Ein platzhaltender Ehemann ergibt keinen Vorschlag. Der Vorschlag wird nicht angeboten, wenn er mit dem
    Geburtsnamen übereinstimmt.
  - Wo die Regeln nicht gelten, wird der Nachname des Ehemanns unverändert angeboten (Brenntaler).
  - Das Feld **Ehename** ist zu sehen, wenn es ausgefüllt ist, bei einer Frau mit einer Verbindung oder nach **+
    Ehename**.
  - **Geführter Nachname** (**Geburtsname** / **Ehename**, ab App 3.39.0 auch **Beide**, [A4.6.3](#A4.6.3))
    erscheint nur unter einem ausgefüllten Ehenamen. Das passt etwa nach einer Scheidung.
- **Bedienung:** die Anzeige aller Personen ändert **Einstellungen → Personenkarte → Nachname anzeigen**:

| Option | Geführt wird der Ehename | Geführt wird der Geburtsname |
|---|---|---|
| **Geburtsname** | Marie Horáková | Marie Horáková |
| **Ehename (geb. Geburtsname)** (Standard) | Marie Vlková (geb. Horáková) | Marie Horáková (früher Vlková) |
| **Ehename** | Marie Vlková | Marie Horáková (früher Vlková) |

  Der Vermerk „früher“ steht nur im Detail der Person (Angebot der Karte, Beziehungsbereich, Kopf des Editors), nicht
  auf den Karten.
- **Ab App 3.22.0:** bei einer Frau hat das Feld des Geburtsnamens den Hinweis „Nachname bei der Geburt“, und ein
  leerer Ehename sagt, dass hierher der durch Heirat erworbene Nachname gehört.
- **Gilt seit:** App 3.13.0 (geführter Nachname 3.18.0)
- **Ab App 3.36.0:** Ehename und gebräuchlicher Nachname folgen einer Regel überall, wo ein Name steht: auf den
  Karten, in der Tabelle (die Spalte **Nachname** und die Sortierung von **Vollständiger Name**,
  [A6.7.2](A6-views.md#A6.7.2)), auf der Personenseite (auch die Initialen des Porträts und die Namen auf der Karte),
  im Buch (seitlicher Inhalt, Listen der Stammlinien) und auf den Familienseiten. Die Familienseiten schreiben
  „geb. …“ nur mit **Ehename (geb. Geburtsname)** und nennen ein Paar mit den gezeigten Vornamen. Nur das Register
  des Buchs sortiert nach dem Geburtsnamen mit „verh. …“ und einem Verweis. Gespeichertes HTML trägt die Anzeige des
  Autors ([A7.7](A7-book-pages-and-export.md#A7.7)).

<!-- zdroj 3.36.0: app:8acad4e9 src/person-name.ts shownNameParts (birthNote jen při both), src/ui/table-view/table-columns.ts shownSurnameCell, src/family-pages-html.ts (birthAbbr, familyFirstNames), src/book-blocks.ts shownGivenOrSurname, BOOK_INDEX_BY_BIRTH_SURNAME, bookIndexName, src/person-page.ts shownInitials, shownNameOrEmpty · strings.ts name.birthAbbr, book.indexMarried · dirigent:spec/166 C20, B-N10 -->
<!-- zdroj: app:src/married-suggestion.ts:46 suggestionHusband · :65 wifeSurnameOf · :83 suggestMarriedSurname · src/person-name.ts:46 surnameDisplay · :79 shownNameParts · src/ui/person-modal.ts:1483 refreshMarriedSurname · strings.ts person.*, settings.surnameDisplay, name.* -->

<a id="A4.6.1"></a>
### A4.6.1 Mehrere Ehen: der Nachname aus der letzten Ehe

Eine Person mit mehreren Namen nach der Heirat hat als **Ehename** den aus der letzten Ehe, nicht den zuletzt
geschriebenen. Die anderen Namen nach der Heirat stehen unter **Andere Namensformen** (bis App 3.38.0 **Andere
Schreibweisen des Namens**).

Marie Horáková hat zwei Ehen: 1880 (Ehemann Jan Vlk) und 1900 (Ehemann Josef Jaworski). Die Forschung schrieb
zuerst „Marie Jaworska“, dann „Marie Vlková“. Der **Ehename** ist Jaworska, „Marie Vlková“ steht unter **Andere
Namensformen**.

- **Grenzen:**
  - Eine Ehe ist eine Verbindung, die eine Ehe ist oder war (auch eine geschiedene); eine Verbindung ohne Ehe
    (**Partner**, **Getrennt**) zählt nicht.
  - Es gewinnt der Name, dessen Nachname zum Partner der Ehe mit dem spätesten Datum gehört. Ehen ohne Datum kommen
    erst danach an die Reihe, von der letzten in der Reihenfolge der Ehen an ([A6.4](A6-views.md#A6.4)).
  - Ein Nachname gehört zum Partner auch in der weiblichen Form (Vlk → Vlková, Jaworski → Jaworska), unabhängig von
    Groß- und Kleinschreibung und diakritischen Zeichen, auch in einem Stammbaum, in dem die Regeln der Formen
    ([A4.5](#A4.5)) keine weibliche Form ergeben.
  - Ein Name, der zu keinem Partner gehört, kommt erst nach ihnen an die Reihe; gehört keiner, gilt der zuletzt
    geschriebene.
  - Die nicht gewählten Namen nach der Heirat bleiben unter **Andere Namensformen**, mit ihren eigenen Vornamen. Nichts wird gelöscht.
  - Es gilt beim Laden eines Stammbaums aus der Forschung und einer GEDCOM-Datei eines anderen Programms (`NAME` mit
    `TYPE married` und `_MARNM`). Die Forschung ordnet die Namen nach der Heirat in ihrer Datei für die App nach
    derselben Regel, den aktuellen zuletzt, und die App übernimmt ihre Reihenfolge, wie sie ist. Bei einer älteren
    Forschung und bei einer Datei eines anderen Programms ermittelt die App die Regel selbst. Eine ältere App nimmt
    den zuletzt geschriebenen Namen und bekommt so von der Forschung ebenfalls den aktuellen.
- **Warum:** Namen nach der Heirat kommen in der Reihenfolge hinzu, in der die Forschung sie findet: ein neuerer
  Nachname etwa aus einem Sterbeeintrag vor einem älteren aus dem Traueintrag. Der zuletzt geschriebene muss also
  nicht der aus der letzten Ehe sein.
- **Bedienung:** ein anderer Ehename wird von Hand gewählt ([A4.6.2](#A4.6.2)).
- **Gilt seit:** App 3.31.0, Forschung 1.36.0 (vorher galt der zuletzt geschriebene Name nach der Heirat)
- **Ab App 3.33.0:** bei einer Person mit Reihenfolge der Ehen von Hand ([A6.1.7](A6-views.md#A6.1.7)) ist die
  letzte Ehe die letzte in dieser Reihenfolge; die Daten der Ehen entscheiden nicht. Das gilt für den Vorschlag des
  Ehenamens, beim Laden einer GEDCOM-Datei und für die Stammlinie („Ehefrau in der Stammlinie Horák“).
- **Ab Forschung 1.38.0:** die Forschung nimmt bei einer Person mit Reihenfolge von Hand den Namen nach der letzten
  Ehe aus der letzten in dieser Reihenfolge.

<!-- zdroj: 3.33.0: app:35ac39dd src/marriage-order.ts marriagesLatestFirst (ruční pořadí obráceně), src/married-suggestion.ts marriagePartnersLatestFirst, lastMarriageSurnameIndex, src/ged-parser.ts chooseLastMarriageName (po řazení FAMS), src/lineage.ts · research:c738aa1c src/core/married.ts marriagesOf manual (ruční pořadí platí, data nic) · spec 152 -->
<!-- zdroj: app:bb706ed0 src/married-suggestion.ts marriagePartnersLatestFirst (married|divorced; s datem od nejpozdějšího, pak bez data od posledního v marriagesInOrder), surnameOfSpouse (surnameKey, wifeSurnameOf, feminineForm, masculineFormIn), lastMarriageSurnameIndex (bez shody Infinity, shoda → poslední v pořadí souboru) · src/ged-parser.ts readMarriedSurname (TYPE married, _MARNM), chooseLastMarriageName (nevybrané do nameVariants s křestními), MARRIED_LAST_TAG (se značkou bez přepočtu) · test src/__tests__/married-surname-last-marriage.test.ts · research:5476514e src/core/married.ts marriagesOf (union partners|separated mimo), marriedInOrder, namesInOrder · src/gedcom/export.ts (Strom soubor: jména po sňatku na konci, aktuální poslední; HEAD _STROM_MARRIED_LAST) · spec 010 K4.1, K4.3, K4.4 · dirigent:prace/1120-app-010-posledni-snatek, 1120-vyzkum-010-posledni-snatek -->

<a id="A4.6.2"></a>
### A4.6.2 Den Ehenamen von Hand ändern

Die Änderung des **Ehename** auf einen anderen Nachnamen (im Personeneditor oder in der Tabelle) ist eine Wahl des
Benutzers: Der frühere Ehename bleibt unter **Andere Namensformen**, und der gewählte verlässt sie.

- **Grenzen:**
  - Eine Korrektur der Schreibung (derselbe Nachname, nur diakritische Zeichen oder Groß- und Kleinschreibung
    anders) und das Leeren des Feldes fügen den anderen Schreibweisen nichts hinzu.
  - Der frühere Name behält seine eigenen Vornamen, wenn er welche hatte.
  - Die Forschung übernimmt die Wahl als aktuellen Namen nach der Heirat und hält sie gegen die Regel
    [A4.6.1](#A4.6.1), auch nach neuen Einträgen und einer neuen Ehe, bis in der App ein anderer gewählt wird. Die
    anderen Namen nach der Heirat bleiben in der Forschung.
  - Einen Namen nach der Heirat, den die Forschung noch nicht hat, fügt die Forschung hinzu und nimmt ihn gleich als
    aktuellen.
  - Eine Wahl ist nur eine Änderung gegenüber der Version, die die App von der Forschung bekam. Eine App, die eine
    neuere Version noch nicht geladen hat, wählt nichts.
  - Der Name, mit dem die Person in der Forschung gezeigt wird (`strom name primary`,
    [R10.5](R10-people-and-hypotheses.md#R10.5)), hat Vorrang vor der Wahl aus der App.
  - Die Wahl eines Namens, den die Forschung inzwischen entfernt oder zurückgezogen hat
    ([R10.5.1](R10-people-and-hypotheses.md#R10.5.1)), wird nicht übernommen.
  - Mit einer Forschung älter als 1.36.0 kehrt die Wahl beim nächsten Laden des Stammbaums zur Regel
    [A4.6.1](#A4.6.1) zurück.
- **Warum:** Der aktuelle Nachname muss nicht der aus der letzten Ehe sein, etwa ein nach einer Scheidung behaltener
  Nachname.
- **Bedienung:** die Wahl setzt nur die App (Feld **Ehename**); das Terminal hat dafür keinen Befehl. Bei der
  Übernahme zeigt `strom sync` die Zeile „aktueller Name nach der Heirat — …“, `strom sync undo I…` nimmt die Wahl
  zurück.
- **Gilt seit:** App 3.31.0, Forschung 1.36.0

<!-- zdroj: app:bb706ed0 src/data.ts updatePerson (marriedBefore/marriedNow, surnameKey: oprava pravopisu nic nepřidá, vymazání nic nepřidá, dřívější s marriedFirstName do nameVariants, zvolené z nameVariants pryč) · src/ui/table-view/table-ui.ts updatePerson · research:5476514e src/core/sync.ts name.now (porovnání se základem _STROM_HEAD, off: odebrané od základu nebo retractedNames, shown/primaryName přednost), apply name.now (addName kind married, marriedNow), undo name.now · src/core/married.ts marriedInOrder (primary > marriedNow > pravidlo) · assets/lang/cs.json ui.sync.name.now, ui.sync.do.name.now · strings.ts person.marriedSurname, nameVariants „Další tvary jména“ · spec 010 K4.2, K4.4 · ZADANI_VYZKUM_prijmeni-posledni-snatek.md „Odpověď výzkumu“ (odchylky) · Name.marriedNow a HEAD _STROM_MARRIED_LAST se nepopisují (vnitřní) -->

<a id="A4.6.3"></a>
### A4.6.3 Beide Nachnamen als ein Name

Die Option **Beide** bei **Geführter Nachname** zeigt die Person unter beiden Nachnamen als einem amtlichen Namen:
zuerst der Ehename, dann der Geburtsname. Marie mit dem Geburtsnamen Horáková und dem Ehenamen Vlková ist „Marie
Vlková Horáková“.

- Der Name ist überall gleich: auf der Karte und im Baum, in der Tabelle, auf der Personenseite, im Buch, im
  Geschenk, im gespeicherten HTML und auf den Familienseiten. Ohne „geb.“ und „früher“, bei jeder Option von
  **Nachname anzeigen** ([A4.6](#A4.6)), die die Option **Beide** nicht überstimmt.
- Beide Nachnamen stehen genau so, wie sie eingetragen sind; nichts wird in die weibliche Form gebracht. Das gilt
  auch für Männer.
- Initialen und das Sortieren nach Nachnamen nehmen den ersten Nachnamen (den Ehenamen). Das Personenregister des
  Buchs sortiert weiter nach dem Geburtsnamen mit „verh. …“.
- Die Suche und die Suche nach Dubletten finden die Person unter jedem der beiden Nachnamen und unter dem ganzen
  Doppelnamen.
- Ist der Geburtsname gleich dem Ehenamen, erscheint er einmal.
- **Grenzen:**
  - ein anderer zweiter Nachname als der Geburtsname (aus einer früheren Ehe, in anderer Reihenfolge oder mit
    Bindestrich) wird ganz in **Ehename** eingetragen, mit der Option **Ehename**;
  - eine geschützte lebende Person trägt die Option in Ausgaben nicht ([S11](S11-protecting-living-people.md#S11));
  - die GEDCOM-Datei der App trägt den Hauptnamen mit beiden Nachnamen (`1 NAME Marie /Vlková Horáková/`), Geburts-
    und Ehenamen getrennt und die Option **Beide**; das Laden der Datei bringt die Option zurück. Ein Doppelname aus
    der Datei eines anderen Programms bleibt ein Nachname;
  - eine Forschung älter als 1.44.0 behält die Option **Beide** nicht: die App lässt sie der Person, bis die
    Forschung eine andere Option schickt.
- **Bedienung:** Personeneditor → **Geführter Nachname** → **Beide** (die Pfeile ← → schalten im Kreis); Terminal
  `strom name primary P… "Marie /Vlková/" --both` ([R10.5](R10-people-and-hypotheses.md#R10.5)).
- **Gilt seit:** App 3.39.0, Forschung 1.44.0

<!-- zdroj: dirigent:spec/192 K1.1–K1.9 · app:2b7cd71b src/person-name.ts (both: shownNameParts married + birth, bez birthNote; shodné → jedno), src/model-values.ts bothSurnames, src/ui/person-modal.ts (třetí volba, šipky dokola), src/ged-exporter.ts (_STROM_PRIMARY BOTH, NAME s oběma, TYPE birth/married), src/ged-parser.ts (BOTH zpět; cizí dvojité jedno příjmení), src/name-search.ts (oba i celé), src/book-blocks.ts bookIndexName (provd.), src/research-link.ts keepPrimaryName (PRIMARY_BOTH_FEATURE person.primary.both) · strings.ts person.primaryBoth, primaryBothHint, csv primaryBoth, audit primaryBoth · CHANGELOG.cs.md 3.39.0 „Obě příjmení jako jedno jméno“ · research:fbd59980 `strom help name primary` (--both) -->

<a id="A4.7"></a>
## A4.7 Namensschreibweisen des Stammbaums und Vorschläge aus der Forschung

Verschiedene Schreibungen eines Namens (Horák, Horak, Horrák) lassen sich zu einer Gruppe verbinden. Die Gruppe gilt
für den ganzen Stammbaum: Suche, Zusammenführen von Personen und Stammlinien nehmen die Formen dann als einen Namen,
auch bei später hinzugefügten Personen. Die männliche und die weibliche Form (Horák, Horáková) verbinden sich von
selbst ([A4.5](#A4.5)); von Hand werden nur verschiedene Schreibungen verbunden. Eine Gruppe von Formen gibt der
Stammlinie keinen anderen Nachnamen, dafür ist **Name der Stammlinie** da ([A4.1.1](#A4.1.1)).

- **Grenzen:**
  - Eine Gruppe, die sich mit einer anderen überschneidet, wird mit ihr zu einer verbunden.
  - Eine entfernte Form merkt sich der Stammbaum als abgelehntes Paar.
  - Die Form einer einzelnen Person (Spitzname, Hofname) gehört zu **Andere Namensformen** bei der Person
    ([A4.7.1](#A4.7.1); bis App 3.38.0 das Feld **Andere Schreibweisen des Namens**), nicht zu den Gruppen des
    Stammbaums. Suche ([A4.8](#A4.8)) und Zusammenführen von Personen vergleichen
    auch diese Formen; nach dem Zusammenführen bleiben die Formen beider Personen, und die Schreibweise, die in einem
    Namenskonflikt unterlag, kommt hinzu.
  - **Aus der Forschung vorschlagen** zeigt die Vorschläge der Forschung in zwei Stufen: **Belegt** und **Nach
    Regeln**, jeder mit Grund und Belegen. Nichts wird ohne Bestätigung verbunden (**Übernehmen** / **Ablehnen**,
    **Rückgängig**).
  - Vorschläge werden nicht angeboten, wenn sie abgelehnt sind, schon in einer Gruppe liegen oder zwei Gruppen
    verbinden würden. Gezeigt werden 10 Vorschläge, weitere nach **Weitere … anzeigen**.
  - **Alle belegten übernehmen** und **Alle übernehmen, die sich nur in der Diakritik unterscheiden** erscheinen ab 2
    Vorschlägen.
  - „Vorschläge sind verfügbar, solange die Forschung läuft.“ Ohne Forschung erscheinen die zuletzt geladenen
    Vorschläge. Eine übernommene Gruppe „geht mit dem nächsten Senden an die Forschung“ (S2).
- **Bedienung:** **Stammbaum-Einstellungen → Namensschreibweisen…** (nur beim geöffneten Stammbaum), **Verknüpfen**,
  **Verknüpfung lösen**, **Aus der Forschung vorschlagen**. Die Form einer Stammlinie: **Stammlinie bearbeiten… → +
  Form** ([A4.1.1](#A4.1.1)).
- **Gilt seit:** App 1.15.0 (Vorschläge aus der Forschung 3.17.0)

<!-- zdroj: app:src/surnames.ts:291 addSurnameGroup · :329 removeSurnameForm · src/surname-suggest.ts:197 isRejected · :208 suggestionGroup · src/ui/surname-suggest-ui.ts:41 PAGE · src/ui/surnames-ui.ts · src/ui/tree-actions.ts:217 · strings.ts surnames.*, surnameSuggest.* · src/merge/matching.ts:197 writtenSurnames · src/merge/executor.ts:781 addLosingNameVariant, :951 nameVariants -->

<a id="A4.7.1"></a>
### A4.7.1 Andere Namensformen und ihre Art

Eine Person kann neben ihrem Namen weitere Formen haben: einen Spitznamen, einen Hofnamen, eine lateinische Form aus
der Matrik oder eine andere Schreibweise. Jede Form hat ihre Art. Die Suche findet die Person nach jeder von ihnen
([A4.8](#A4.8)).

- **Arten:** **Spitzname**, **Hofname**, **Lateinische Form**, **Andere Schreibweise**. Formen, die vor App 3.38.0
  geschrieben wurden, sind **Andere Schreibweise**; der Stammbaum wird deswegen nicht umgeschrieben.
- **Beim Bearbeiten der Person:** der Link **+ andere Namensform** unter dem Namen (neben **+ Ehename**) fügt eine
  Zeile mit der vorgewählten Art **Spitzname** und dem Cursor im Feld der Form hinzu. Jede Form ist eine Zeile des
  Teils **Andere Namensformen**: Art, Form und × (**Namensform entfernen**). Der Teil ist nur sichtbar, wenn die
  Person eine Form hat. Eine leere Zeile wird nicht gespeichert, dieselbe Form ein zweites Mal (ohne Rücksicht auf
  Groß- und Kleinschreibung und Leerzeichen) wird einmal gespeichert. Bei einer gesperrten Person sind die Formen
  sichtbar, ändern sich aber nicht, und der Link fehlt.
- **Grenzen:**
  - Das Fenster **Personen zusammenführen** ([A5.6.3](A5-tree-check.md#A5.6.3)), das Zusammenführen von Stammbäumen
    und die Antwort eines Familienmitglieds auf einen geteilten Stammbaum ([A8.5.2](A8-merging-trees.md#A8.5.2))
    übertragen die Formen mit ihrer Art. Eine Form, die die behaltene Person schon hat, behält ihre Art; nur
    **Andere Schreibweise** bekommt die Art von der anderen Person.
  - Eine Namensform, die beim Zusammenführen zweier Personen nicht übernommen wird, wird ganz gespeichert, als
    andere Schreibweise: aus einem Konflikt der Nachnamen „Horák“ × „Horak“ bei Jan Horák entsteht die Form „Jan
    Horak“. Der GEDCOM-Export schreibt dann „Horak“ als Nachnamen ([S6.6](S6-tree-from-another-program.md#S6.6)).
  - Eine Freigabe an ein Familienmitglied trägt die Formen und ihre Arten; eine lebende Person, die die Freigabe
    schützt, hat weder Formen noch Arten ([S11.4](S11-protecting-living-people.md#S11.4)).
  - GEDCOM und Forschung: [S6.1](S6-tree-from-another-program.md#S6.1), [S6.6](S6-tree-from-another-program.md#S6.6).
  - Die Spalte der Tabelle zeigt die Formen ohne Art ([A6.7.2](A6-views.md#A6.7.2)). Die Spalte der Tabelle, das
    Feld beim Zusammenführen von Personen, das Hilfethema und die Meldung nach dem Zusammenführen heißen **Andere
    Namensformen** wie im Personeneditor; früher **Andere Schreibweisen des Namens**.
- **Daten:** die Art der Form steht in den Daten des Stammbaums ab Datenversion 30. Eine ältere App öffnet einen
  solchen Stammbaum nur zum Lesen und sagt warum, damit sie die Arten der Formen beim nächsten Speichern nicht
  verwirft.
- **Bedienung:** App: **Bearbeiten…** (Bearbeiten der Person) › **+ andere Namensform**; früher das Feld **Andere
  Schreibweisen des Namens** in den erweiterten Feldern, Formen durch Komma getrennt.
- **Gilt seit:** App 3.38.0

<!-- zdroj 3.38.0: app:b199ef10, 7acdf0a5 src/name-forms.ts NAME_FORM_CHOICES, nameFormKey, setNameForms, addNameForms (tvar, který into má, nechá svůj druh, jen other převezme), src/ui/name-forms-ui.ts (setup: nový řádek nickname, refresh, setReadOnly), index.html name-forms-more, name-forms, src/ui/person-modal.ts (input-name-variants pryč, applyAdvancedFieldVisibility bez name-variants-group), src/person-merge-defaults.ts namesNotTaken (celé jméno), src/person-merge-fill.ts addNameForms, src/merge/executor.ts mergePersonData addNameForms, src/share-diff.ts MAP_FIELDS nameFormKinds, src/privacy.ts stripDetails, src/version.ts STROM_DATA_VERSION 30 (komentář v30), src/data.ts announceNewerData, src/ui/app-mode.ts syncNewerDataState (jen ke čtení, storageSafety.newerReadOnly), src/help/topics.ts nameVariants → A4.7, src/name-search.ts (hledání i v nameVariants) · table-columns.ts aka · strings.ts personModal.addNameForm, personModal.nameForms.*, table.col.aka · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1211-app-178-p3, 1211-app-178-p3-opravy -->
<!-- zdroj: app:91d3fe40 strings.ts table.col.aka, merge pole a zpráva, téma nápovědy a nápověda nastavení: Jiné tvary jména (dřív Další tvary jména) -->

<a id="A4.8"></a>
## A4.8 Suche und Sortierung von Namen

Die Suche nach einer Person beachtet weder Groß- und Kleinschreibung noch Diakritik noch Satzzeichen. Sie findet eine
Person unter dem Geburtsnamen, dem Ehenamen, allen ihren Formen ([A4.5](#A4.5), [A4.7](#A4.7)) und unter ihren
anderen Schreibweisen des Namens.

| Treffer der Anfrage | Rang |
|---|---|
| Anfang des Vornamens | 1. |
| Anfang des Nachnamens | 2. |
| Anfang des ganzen Namens | 3. |
| innerhalb des Vornamens, dann innerhalb des Nachnamens (früher im Text steht höher) | 4.–5. |
| andere Form des Nachnamens oder Namens: Anfang, dann innerhalb | 6.–7. |
| mehrere Wörter verteilt auf Namen und andere Form | 8. |
| Geburtsjahr | 9. |
| Todesursache oder Haus (nur Suche in der Werkzeugleiste) | 10. |

- **Grenzen:**
  - Bei Gleichstand und ohne Anfrage wird nach „Nachname Vorname“ sortiert, in der Sortierfolge des Browsers.
  - Findet die Person nur ein Nachname, den der Name auf der Karte nicht zeigt, nennt das Ergebnis ihn unter dem
    Namen („Ehename …“, „geb. …“, „früher …“).
  - Lateinische und deutsche Formen des Vornamens (Wenceslaus, Wenzel × Václav) werden nur beim Vergleich eines
    gelesenen Dokuments mit dem Stammbaum gepaart, nicht in der Suche.
- **Bedienung:** Suche in der Werkzeugleiste, Auswahl einer Person und Feld Nachname im erweiterten Filter.
- **Gilt seit:** App 3.0.0 (Ehename in der Suche 3.13.0)
- **Ab App 3.36.0:** das Feld in der Leiste ist **Im Stammbaum suchen…** und sucht auch in weiteren Typen
  ([A9.10](A9-using-the-app.md#A9.10)). Personen findet und sortiert darin weiter diese Regel; Personen, die die
  Anfrage nur in anderen Feldern findet (Beruf, Ereignis, Ehe), kommen danach.

<!-- zdroj: 3.36.0: app:cc8fc500 src/person-picker.ts renderFt (filterAndSort beze změny, osoby z rejstříku za nimi) · strings.ts search.placeholderTree -->
<!-- zdroj: app:src/name-search.ts:26 searchableSurnames · :82 surnameMatchesQuery · src/merge/matching.ts:38 normalizeName · src/person-picker.ts:18 sortByName · :28 calculateMatchScore · :98 hiddenSurnameMatchHtml · src/search-filter.ts:95 · src/given-names.ts -->

<a id="A4.8.1"></a>
### A4.8.1 Gleiche Namen in der Personenauswahl

Wiederholt sich im Suchergebnis derselbe Name, hat jede solche Zeile unter dem Namen eine zweite, graue Zeile mit der
kürzesten Angabe, die sie von den anderen gleichnamigen unterscheidet. Eine Zeile mit eindeutigem Namen sieht aus
wie bisher.

- **Wann:** gleich ist, was die Zeile zeigt: der Name mit Titeln und dem Hinweis auf den Geburts- oder früheren
  Nachnamen sowie das Geburtsjahr, wenn die Liste es hinter den Namen schreibt. Verglichen wird wie bei der Suche,
  ohne Groß- und Kleinschreibung und diakritische Zeichen. Gezählt wird im ganzen Ergebnis, auch in den Zeilen nach
  den ersten 50.
- **Reihenfolge der Angaben:**
  1. Jahre: „* 1820 – † 1866“, nur die bekannten Teile und nur das Jahr. Ein Geburtsjahr, das die Liste hinter den
     Namen schreibt, wird nicht wiederholt;
  2. Partner: „⚭ Name“; bei mehreren Ehen der erste Partner, den die anderen Zeilen nicht haben;
  3. Eltern: „Tochter von Vater und Mutter“ (beim Mann „Sohn von“, ohne Geschlecht „Kind von“), nur bekannte Eltern;
  4. Ort: „Geburtsort …“, ohne ihn „Wohnort …“ (der letzte Wohnort mit Ort).
- **Grenzen:**
  - die Angaben werden in dieser Reihenfolge genommen, bis die Kombination keiner anderen Zeile der Gruppe entspricht.
    Gezeigt wird davon nur, was bekannt ist und was nicht alle anderen Zeilen der Gruppe gleich haben, verbunden mit
    „ · “. Schwestern mit denselben Eltern unterscheidet so der Geburtsort, nicht die Eltern; zwei „Radegunda
    Pokusná“, geboren 1900, haben „⚭ Bohuchval Zkoušek“ und „⚭ Sudivoj Pokus“, nicht „* 1900 · ⚭ …“. Eine Angabe,
    die nur einige Zeilen gleich haben, wird gezeigt;
  - unterscheidet die Zeile nur eine Angabe, die bei ihr nicht bekannt ist, wird ihre erste bekannte Angabe gezeigt,
    die nicht alle anderen gleich haben, und gibt es keine solche, „keine weiteren Angaben“. Eine Zeile, die nichts
    von einer anderen unterscheidet, zeigt alle ihre bekannten Angaben;
  - eine über eine Angabe gefundene Person (Ehename, Todesursache, Haus, [A4.8](#A4.8)) hat eine Zeile: die
    Unterscheidung und nach „ · “ den Fund. Ein Jahr, das der Fund schon nennt („† 1866 …“), wird in der
    Unterscheidung nicht wiederholt;
  - die Unterscheidungszeile verbreitert die Liste nicht: ein längeres Ende wird mit „…“ gekürzt. Der ganze Text
    steht im Tooltip der Zeile, und ein Bildschirmleser liest die Zeile als „Name, Unterscheidung“;
  - am Telefon ist die Liste so breit wie der Bildschirm.
- **Wo:** jede Auswahl einer Person aus einem Feld: die Suche in der Werkzeugleiste, das Hinzufügen einer Beziehung,
  das Ermitteln einer Verwandtschaft, das Lesen eines Dokuments, die Standardperson des Stammbaums und weitere. Die
  Auswahl einer Person für den Weg der Vorfahren auf der Karte ([A6.5.4](A6-views.md#A6.5.4)) hat eine eigene Liste
  ohne Unterscheidung.
- **Bedienung:** keine: es gilt von selbst. Tasten und das Laden zu je 50 Zeilen bleiben unverändert.
- **Gilt seit:** App 3.28.0

<!-- zdroj: app:f5d56ed3 src/picker-distinguish.ts rowKey (shownNameParts + birthNoteText, rok narození jen se showBirthYear, normalizeSearchText), distinguishFeatures (roky * – †, bez roku v řádku a bez části, kterou říká nález; partner první, kterého jiné řádky nemají; rodiče otec, matka, ostatní, bez zástupných; rodiště, jinak poslední bydliště s místem), distinguishLine (nejkratší předpona údajů, kterou nemá nikdo jiný; jinak první známý; jinak distNone), PickerDistinguisher (celý výsledek, i za 50) · src/person-picker.ts renderItem (person-picker-dist, nález na jednom řádku za „ · “, role option, aria-label a title „jméno, rozlišení“) · index.html .person-picker-dist (výpustka, min-width 330 px, telefon 100vw) · všechny new PersonPicker (search.ts, relation-modal.ts, kinship-ui.ts, read-document-ui.ts, tree-management.ts …); PathPersonPicker samostatný · strings.ts personPicker.distNone, distChild, distAnd, distBorn, distLived · app ac34f598 · dirigent:prace/1113-app-drobnosti-1112 · ZADANI_DEV_drobnosti-1112 §1 · app:1c4b7d19 distinguishLine (údaj shodný u všech ostatních řádků skupiny se vynechá; jinak první známý nesdílený; bez rozlišení vše) · dirigent:spec/085 A4.8.1 -->

<a id="A4.8.2"></a>
### A4.8.2 Suchbereich: Ganzer Stammbaum, Direkte Linie, In der Ansicht

Die Ergebnisse der Personensuche lassen sich auf die direkte Linie einer Person oder auf die Personen eingrenzen, die
die Ansicht gerade zeigt. Der Schalter **Suchbereich** ist im Kopf der aufgeklappten Ergebnisse: **Ganzer
Stammbaum**, **Direkte Linie**, **In der Ansicht**.

- **Direkte Linie** ist die Person selbst, alle ihre Vorfahren und alle ihre Nachkommen, ohne Partner, Geschwister
  und Platzhalterpersonen. Eine Zeile unter dem Schalter sagt, wessen: „Direkte Linie: Jan Horák · mit Vorfahren und
  Nachkommen“.
- **In der Ansicht** sind die Personen, die die Ansicht gerade zeigt: der gezeichnete Stammbaum oder Fächer, die
  Auswahl auf der Karte, die Zeilen der Tabelle nach dem Filter („In der Ansicht: Tabelle, gefiltert · 24 Personen“).
- **Wessen Linie:**
  - in der Werkzeugleiste die Person in der Mitte der Ansicht; auf der Karte und in der Tabelle die Hauptperson des
    Stammbaums („Direkte Linie: Jan Horák, Hauptperson des Stammbaums · mit Vorfahren und Nachkommen“): die Person aus
    **Standardperson und -ansicht** ([A6.1.1](A6-views.md#A6.1.1)), ohne sie die erste Person des Stammbaums;
  - in der Personenauswahl eines Dialogs die Person, aus der sich der Dialog geöffnet hat; in den Materialien die
    Person des Materials, ohne sie die Hauptperson des Stammbaums.
- **Grenzen:**
  - die Eingrenzung ist kein Filter: die Zahl der aktiven Filter ändert sich nicht und für sich hebt sie nichts
    hervor. Mit einer Suchanfrage oder einem Filter grenzt sie die Ergebnisse, die Hervorhebung im Stammbaum und die
    Zahlen ein; die Fußzeile der Filterleiste ergänzt „nur direkte Linie“ oder „nur in der Ansicht“, auf dem Telefon
    sagt die Filterliste „Gesucht wird nur in der direkten Linie: Jan Horák.“;
  - ein Bereich, den die Auswahl nicht anbieten kann, erscheint nicht, und gesucht wird im ganzen Stammbaum:
    **Direkte Linie** ohne Person, **In der Ansicht** ohne Ansicht hinter dem Dialog (ein anderer Dialog, eine
    Personenseite, das Fenster Listen oder Materialien verdeckt sie) und bei einer Ansicht, die den ganzen
    Stammbaum zeigt (Zeitleiste mit dem ganzen Stammbaum);
  - wenn im eingegrenzten Bereich niemand ist, sagt das Ergebnis „In der direkten Linie niemand. Im ganzen Stammbaum
    3 Treffer.“ (oder „In der Ansicht niemand. …“) mit dem Link **Im ganzen Stammbaum suchen**; Enter sucht dort;
  - die Wahl gilt gemeinsam für die Werkzeugleiste und alle Personenauswahlen, bis die App geschlossen wird. Sie wird
    nicht gespeichert: nach dem Start ist immer **Ganzer Stammbaum** gewählt.
- **Wo:** Suche in der Werkzeugleiste; Personenauswahl in den Dialogen zum Hinzufügen einer Beziehung, der Eltern
  eines Kindes, eines gemeinsamen Ereignisses, **Verwandtschaft finden…**, Zusammenführen zweier Personen; Zuordnen
  einer Person in den Materialien und im Dialog des Materials.
- **Bedienung:** Klick auf den Bereich; Alt+←/→ zwischen den Bereichen (die Sprechblase zeigt „(Alt+←/→)“). Die
  Sprechblase des Bereichs sagt, was die Eingrenzung umfasst („Nur Jan Horák mit Vorfahren und Nachkommen“, „Nur die
  Personen, die die Ansicht gerade zeigt (24)“). Auf dem Telefon steht die Zahl der Ergebnisse am Ende der Zeile unter
  dem Schalter.
- **Gilt seit:** App 3.32.0

<!-- zdroj: app:82cfdbd3 src/search-scope.ts SearchScope, SEARCH_SCOPES, getSearchScope/setSearchScope (jen v paměti, po startu 'tree'), directLineIds (selection ancestors + descendants, bez zástupných), effectiveScope, offeredScopes, narrowIds, stepScope · app:7a72bd1e src/person-picker.ts PickerScopeSource, renderScopeHead (skryté nenabízené rozsahy, titulky, altKeys, lineRef/lineRefMain/viewRef, telefon počet na konci řádku), prázdné zúžení emptyLine/emptyView + searchWhole, Enter · src/ui/search-scope-ui.ts toolbarRefPerson (střed, mapa a tabulka hlavní osoba), mainPerson (defaultPersonId, startupPerson), toolbarViewIds (mapScopePersons, timelineScope 'tree' = null, tableShownPersonIds, getVisiblePersonIds), toolbarScopeSource, viewBehindDialog (stránka osoby, Seznamy osob, Materiály, víc dialogů), dialogScopeSource, materialScopeSource, toolbarScopeNote (footLine/footView, sheetLine/sheetView) · src/ui/search.ts applySearchFilter (zúžení není filtr, zvýraznění a počty) · scope: v relation-modal.ts, relationships-panel.ts, person-events.ts, kinship-ui.ts, merge-ui.ts, materials-window.ts, material-attach-ui.ts, search.ts · strings.ts searchScope.* · app:d5b87792 · dirigent:spec/137 K1, prace/1123-app-137-linie-material (Výsledek, dotazy A1–A2: osa s celým stromem bez V pohledu; bez hlavní osoby první osoba stromu) · ZADANI_UIX_hledani-linie-material-seznam „Rozhodnuto 23. 11.“ bod 4 (bez partnerů) -->
