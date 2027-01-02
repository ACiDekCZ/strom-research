<a id="S11"></a>
# S11 Schutz lebender Personen

Angaben zu lebenden Personen verlassen den Stammbaum in Dateien, auf Papier und beim Teilen. App und Forschung
unterscheiden zwei Arten von Ausgaben. Eine Ausgabe **nach außen** (eine Datei oder ein Papier, das aus der Hand geht,
an einen anderen Menschen oder an ein anderes Programm) geht immer durch einen Schutz lebender Personen: dieselbe
Regel, wer lebt, dieselben Stufen in derselben Reihenfolge und dieselbe Standardstufe aus den Einstellungen. Eine
Ausgabe **für sich selbst** (Sicherung, Übertragung, das eigene Genealogieprogramm) trägt absichtlich alle Angaben und
sagt das in einem Satz. Das Kapitel beschreibt die App Strom 3.36.0 und die Forschung 1.41.0.

| Ausgabe | Art | Wo |
|---|---|---|
| **App mit den Daten (HTML)**, **GEDCOM › Zum Teilen mit anderen**, **Personentabelle (CSV)** | nach außen | [S11.4](#S11.4), [A7.7](A7-book-pages-and-export.md#A7.7), [S6.6](S6-tree-from-another-program.md#S6.6) |
| **An Verwandte senden** und das Änderungspaket | nach außen | [S11.4](#S11.4) |
| **Poster** | nach außen | [S11.4](#S11.4) |
| Drucken einer Ansicht (Strg+P, Druck des Browsers) | nach außen | [S11.4](#S11.4) |
| **Familienbuch**, **Verknüpfte Seiten** | nach außen | [A7.4](A7-book-pages-and-export.md#A7.4), [A7.5](A7-book-pages-and-export.md#A7.5) |
| Fenster **Familienseiten** und sein Druck | nach außen | [S11.4](#S11.4) |
| **Personenseite**: Fenster, Druck, **Als HTML speichern** | nach außen | [S11.4](#S11.4), [A7.6](A7-book-pages-and-export.md#A7.6) |
| **Hausseite speichern** | nach außen | [S10.3.2](S10-houses.md#S10.3.2) |
| **Stammbaum-Prüfung**: **Drucken**, **HTML speichern** | nach außen | [S11.4](#S11.4), [A5.1.5](A5-tree-check.md#A5.1.5) |
| **Statistik**: **CSV exportieren** | nach außen | [S11.4](#S11.4), [A13.5](A13-tree-statistics.md#A13.5) |
| Export der Tabelle (CSV, XLSX), CSV der Liste | nach außen | [A6.7.9](A6-views.md#A6.7.9), [A11.9](A11-lists-of-people.md#A11.9) |
| **Stammbaum verschenken** | nach außen | [A7.9.2](A7-book-pages-and-export.md#A7.9.2) |
| Forschung: `strom export gedcom --living` | nach außen | [S11.7](#S11.7) |
| Forschung: `strom export gedcom --person` | nach außen | [S11.8](#S11.8), [S11.8.1](#S11.8.1) |
| **Datensicherung (JSON)**, **In Datei speichern**, **Sicherungen** | für sich selbst | [S11.5](#S11.5), [S6.5](S6-tree-from-another-program.md#S6.5) |
| **GEDCOM › Zurück zu {program}**, GEDCOM für die Forschung | für sich selbst | [S11.5](#S11.5), [S6.6](S6-tree-from-another-program.md#S6.6) |
| Forschung: `output/tree.ged`, `strom pack` | für sich selbst | [S11.5](#S11.5) |

- **Grenzen:** Kanäle im Inneren sind keine Ausgabe, und der Schutz betrifft sie nicht: die Brücke zwischen App und
  Forschung, das Telefon im Netzwerk und die Agenten der Forschung.
- **Ab App 3.36.0** gehen alle Ausgaben nach außen durch einen Schutz mit denselben Schritten, auch das Drucken einer
  Ansicht, der Druck der Stammbaum-Prüfung und die CSV der Statistik. Mit **Lebende weglassen** lässt eine Datei sie
  weg, eine Zeichnung lässt eine leere Karte, ein Text nennt sie wie **Namen ausblenden** und lässt sie dann weg, und
  eine Namensliste (die Hausseite, die CSV der Statistik) nennt sie wie **Namen ausblenden**.

<!-- zdroj: dirigent:spec/151-soukromi-zijicich-ve-vystupech (Princip 1–4, Kde se to ukáže) · app:61f9b492, 11d35186, 47500acc, fe52bfb2, bda4fd2c, fbc447a0, 355a550d, 51223455, 0ad8f5e9 (ověřeno na 988b0f86) · src/privacy.ts applyOutputPrivacy · src/ui/privacy-block.ts privacyBlockHtml · strings.ts privacy.label · CHANGELOG.de.md aplikace 3.33.0 · research:ccfe4110, 8a0fed12 src/gedcom/privacy.ts, src/commands/output.ts · CHANGELOG.de.md výzkumu 1.38.0 -->
<!-- zdroj: 3.36.0: app:64a62a22 src/output-privacy.ts OutputKind (print, treeHealth, statsCsv, sharePacket), OUTPUT_STEPS omit file/blank/textNames/names · 8a478dca src/ui/view-print-ui.ts · de24f68d src/ui/tree-health-dialog-ui.ts · d484e066 src/ui/tree-stats-ui.ts · dirigent:spec/166 K1.5 -->

<a id="S11.1"></a>
## S11.1 Wer eine lebende Person ist

Für alle Ausgaben von App und Forschung gilt eine Regel. Entschieden wird in dieser Reihenfolge:

1. Eine von Hand als verstorben markierte Person (**Verstorben**) ist verstorben. Eine Person, bei der **Verstorben**
   von Hand abgehakt wurde, ist lebend.
2. Eine Person mit einem Eintrag zum Tod ist verstorben: Datum, Ort, Adresse, Ursache oder Alter beim Tod, oder
   Beerdigung oder Einäscherung. Eine Beerdigung oder Einäscherung ohne Sterbedatum bedeutet also eine verstorbene
   Person.
3. Eine Person ohne jeden Anhaltspunkt zum Geburtsjahr ist lebend (sichere Wahl).
4. Sonst ist sie lebend, wenn seit ihrem spätestmöglichen Geburtsjahr weniger als 110 Jahre vergangen sind.

- **Das spätestmögliche Geburtsjahr:**
  - jedes Datum zählt nach dem spätesten Jahr, das es bedeuten kann: eine Spanne nach ihrem Ende, „nach dem Jahr X“
    gibt keine Grenze;
  - die eigenen Daten und Ereignisse der Person;
  - der Beginn einer Verbindung und ihre Ereignisse (Aufgebot, Haushaltszählung): mindestens 14 Jahre davor. Das Ende
    einer Verbindung (eingereichte Scheidung, Nichtigerklärung) zählt nicht;
  - Kinder: ein Elternteil ist mindestens 12 Jahre älter als das Kind, über alle Generationen.
- **Die Forschung** urteilt ebenso nach der vollständigen GEDCOM-Datei des ganzen Stammbaums: ein Tod ist jede Zeile
  `DEAT`, `BURI` oder `CREM`; Anhaltspunkte sind die datierten Angaben der Person (außer `CHAN` und eigenen Tags `_`),
  die Angaben der Familie `FAM` (außer `DIV`, `DIVF`, `ANUL`) und die Kinder. Ein manuelles **Verstorben** ohne
  Sterbedatum und Sterbeort schreibt die GEDCOM-Datei der App als `1 DEAT Y`; ein von Hand abgehaktes **Verstorben**
  trägt die Datei nicht. App und Forschung haben in ihren Tests eine gemeinsame Tabelle von Fällen; sie geht auch
  durch die GEDCOM-Datei der App und zurück mit demselben Ergebnis.
- **Import einer GEDCOM-Datei:** ein bloßes `DEAT`, ein bloßes `BURI` und `BURI Y` bedeuten eine verstorbene Person,
  auch ohne Datum.
- **Grenzen:**
  - das Zeichen † bei einer Person im Stammbaum folgte bis App 3.35.0 einer anderen Regel (vermutlich verstorben nach
    120 Jahren) und steuerte den Schutz nicht. **Ab App 3.36.0** zeichnen die Karten und die Zeitleiste † nach dieser
    Regel (110 Jahre): Wer nicht lebend ist, hat †; eine Platzhalterperson nicht. Der Tod eines Nachkommen allein
    macht einen Vorfahren nicht zum Verstorbenen;
  - die Forschung hat für die Steuerung ihrer eigenen Arbeit (Lebende werden nicht erforscht) eine eigene Regel mit
    100 Jahren; für Ausgaben gilt sie nicht;
  - eine Platzhalterperson zählt nicht zu den Lebenden.
- **Bedienung:** das Kästchen **Verstorben** in der Bearbeitung der Person; beim Hinzufügen eines Verwandten wird es
  von selbst angehakt, wenn Sterbedatum oder Sterbeort ausgefüllt werden. Die Hilfe des Schutzblocks fasst die Regel
  zusammen und führt hierher.
- **Gilt seit:** App 1.2.0 (vorher als [A7.1](A7-book-pages-and-export.md#A7.1)); Beerdigung und Einäscherung als
  Tod, Datumsspannen nach ihrem Ende und die Forschung: App 3.33.0, Forschung 1.38.0; † nach dieser Regel App 3.36.0
- **Ab App 3.40.0:** die Ausgabe eines Ausschnitts (eine Stammlinie, **Stammbaum einer Person**, ein Zweig) beurteilt,
  wer lebt, nach dem ganzen Stammbaum, aus dem sie stammt, genauso wie der Export der Forschung: das späteste mögliche
  Geburtsjahr ergeben auch Nachkommen außerhalb des Ausschnitts. Die Schutzmarke in der GEDCOM-Datei zählt dieselben
  Lebenden.

<!-- zdroj: app:61f9b492 src/privacy.ts isLivingPerson (isDeceased true/false, hasDeathRecord, bez meze = žijící, ASSUMED_MAX_AGE 110), inferBirthUpperBounds (latestYearOf, UNION_END_EVENTS, MIN_MARRIAGE_AGE 14, MIN_PARENT_AGE 12, fixpoint), countLivingPersons (bez isPlaceholder), presumedDeceasedSet · src/ui/person-modal.ts:2118 (deceasedToggled → isDeceased) · src/ged-exporter.ts:1892 (isDeceased true) · app:f7c4aabd src/__tests__/living-rule-cases.test.ts (ruční Zemřel/a → DEAT Y a zpět; holé DEAT, holé BURI, BURI Y → zemřelá) · src/ged-exporter.ts writePerson (1 DEAT Y), src/ged-parser.ts case 'DEAT' (deceased) na app:c10e7295 · strings.ts privacy.who, person.deceased · research:ccfe4110 src/gedcom/privacy.ts ASSUMED_MAX_AGE, MIN_PARENT_AGE, MIN_MARRIAGE_AGE, latestYear, OWN_FACT, ENDS, livingOf · src/core/review.ts livingBorn, DEATH_AFTER_YEARS (beze změny) · test/fixtures/living-rule-cases.json (obě repa) -->
<!-- zdroj: 3.36.0: app:0231a5b6 src/privacy.ts presumedDeceasedSet (livingPersonIds, 110 let s mezemi narození stromu; ne zástupné; T35 úmrtí potomka předka neoznačí), src/timeline.ts · dirigent:spec/166 K2.8, C10 -->

<a id="S11.2"></a>
## S11.2 Schutzstufen

Jede Ausgabe nach außen bietet dieselben Stufen in derselben Reihenfolge.

| Stufe | Name einer lebenden Person | Was bleibt |
|---|---|---|
| **Alle Angaben** | unverändert | alles |
| **Initialen + Geburtsjahr** | Initialen von Vorname und Nachname; der Ehename nur als Initiale | Geburtsjahr |
| **Nur Nachname** | „Lebende Person“ und der Nachname | – |
| **Namen ausblenden** | „Lebende Person“ ohne Nachnamen | – |
| **Lebende weglassen** | Lebende sind nicht in der Ausgabe | – |

- **Was eine Stufe außer Alle Angaben den Lebenden nimmt:** Daten, Orte, Adressen, Alter und Ursache; Notizen,
  Erzählungen, das Foto und das Original des Porträts; Ereignisse, Zitate, Namensvarianten, Titel, Ehenamen, die
  offene Frage, E-Mails, REFN, die Angaben der Forschung und den Eintrag über Hinzufügen und Ändern.
- **Paare:** eine Verbindung, in der mindestens ein Partner lebt, verliert Daten, Ort, Adresse, Alter, Notiz, Zeugen,
  Erzählungen, Zitate, Ereignisse und das Paarfoto. Initialen behalten das Jahr des Beginns der Verbindung.
  - **Ab App 3.36.0:** eine Verbindung zweier geschützter lebender Partner hat kein Jahr, auch nicht bei Initialen.
    Mit einem verstorbenen oder vollständig gezeigten Partner bleibt das Jahr. Das gilt in allen Ausgaben; die
    Forschung ebenso ab 1.41.0 ([S11.7](#S11.7)).
- **Ab App 3.36.0 – Paten und Zeugen:** ein Pate oder Zeuge eines Ereignisses, der auf eine geschützte lebende Person
  verweist, behält in der Ausgabe die Rolle und den Verweis, aber nicht den aus dem Kirchenbuch geschriebenen Namen und
  die Notiz (JSON, HTML, **An Verwandte senden**, Geschenk, GEDCOM). Mit **Lebende weglassen** verschwindet er ganz aus
  dem Ereignis, und GEDCOM nennt ihn auch nicht als Zeugen.
- **Ab App 3.39.0 – Personenlisten:** die Notiz zu einer geschützten lebenden Person in einer Liste mit Hinweis
  ([A11.11.1](A11-lists-of-people.md#A11.11.1)) wird in einer Ausgabe wie ihre eigenen Notizen weggelassen (HTML,
  **An Verwandte senden**, Familienseiten, Export, Geschenk). Eine Notiz der Liste nennt eine geschützte lebende Person
  (mit Namen und Nummer P…) nur so, wie die Ausgabe sie zeigt. Eine Ausgabe ohne Notizen lässt auch die Notizen der
  Listen weg. Das Geschenk lässt geschützte Lebende ganz aus den Listen weg und blendet eine Notiz aus, die eine von
  ihnen nennt ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)).
- **Verstorbene:** bleiben in allen Ausgaben und bei jeder Stufe vollständig, auch mit Quellen, Zitaten und Anhängen.
  Eine Quelle, die nur eine lebende Person zitiert, fällt weg; Anhänge Lebender und ihrer Verbindungen fallen weg.
- **Lebende in den Texten Verstorbener (App neuer als 3.41.0):** der volle Name einer geschützten lebenden Person
  (auch gebeugt), ihr Spitzname und ihre Nummer in der Forschung werden in Notizen, Erzählungen, Ereignissen, Zeugen
  und Quellen Verstorbener so geschrieben, wie der Schutz sie schreibt („J. H.“). Ein Vorname oder Nachname allein und
  der Name eines verstorbenen Namensvetters bleiben. Der Stammbaum in der App und Alle Angaben ändern sich nicht;
  kehrt eine geteilte Datei in den Stammbaum zurück, überschreibt der gekürzte Text den ursprünglichen nicht.
- **Außerdem:** der Verlauf der Zusammenführungen kommt nicht in eine geschützte Ausgabe; ein Haus, in dem Menschen der
  letzten etwa 100 Jahre lebten, verliert seinen Namen ([S10.3.2](S10-houses.md#S10.3.2)).
- **Grenzen:** bei den ersten vier Stufen bleibt die Struktur immer: Personen, Beziehungen und Geschlecht. Der Text
  von Erzählungen wird bis App 3.41.0 nicht umgeschrieben, in einer neueren nur die Namen geschützter lebender
  Personen (oben): die Erzählung einer lebenden Person fällt mit ihren Angaben weg, die Geschichte eines Hauses
  steuert der Schalter der Ausgabe ([S10.14.2](S10-houses.md#S10.14.2)).
- **Lebende weglassen** (ab App 3.35.0) nimmt die Lebenden ganz heraus, auch aus der Struktur. Der Satz der Stufe:
  „Lebende sind nicht in der Ausgabe: eine Datei lässt sie weg, eine Zeichnung behält eine leere Karte ohne Text, ein
  Text erwähnt sie nicht.“
  - **Datei** (GEDCOM, JSON, HTML, **An Verwandte senden**): eine lebende Person ist nicht darin, und nichts zeigt auf
    sie. Ein Paar aus zwei Verstorbenen bleibt ganz. Sind in der Verbindung eines lebenden Partners Kinder geblieben,
    steht an der Stelle des Partners eine Platzhalterperson „?“; eine Platzhalterperson, die bei niemandem mehr
    steht, fällt weg;
  - **Zeichnung** (Poster, Fächer und die übrigen Ansichten auf dem Poster): eine lebende Person bleibt als leere
    Karte ohne Text, damit die Zeichnung ihre Form nicht verliert. Die Fußzeile des Posters nennt die zentrale Person
    nicht, wenn sie lebt;
  - **Text** (Familienbuch, verknüpfte Seiten und das Fenster Familienseiten, Personenseite, Hausseite): über Lebende
    wird nicht geschrieben; sie fallen auch als Paten und Zeugen weg;
  - **Tabelle** (Export der Tabelle und CSV der Liste): eine lebende Person hat keine Zeile.
- **Zahl unter den Wahlmöglichkeiten** (ab App 3.35.0): die Zeile „In der Ausgabe sind 3 lebende Personen:
  Initialen + Geburtsjahr“, bei Lebende weglassen „3 lebende Personen ausgelassen“. Sie ändert sich mit der Wahl.
- **Bedienung:** der Block **Schutz lebender Personen** im Dialog der Ausgabe: Überschrift, woher die Stufe kommt
  ([S11.3](#S11.3)), die Hilfe **?** (sie führt in dieses Kapitel S11, wie die Hilfe der Zeile in den
  Einstellungen), die Wahlmöglichkeiten und der Satz der Stufe mit „Verstorbene bleiben
  vollständig, auch mit Quellen.“ Auf dem Telefon haben die Wahlmöglichkeiten kurze Namen (**Alle Angaben**,
  **Initialen**, **Nachname**, **Ohne Namen**, **Ohne Lebende**).
- **Gilt seit:** App 1.2.0 (vorher als [A7.2](A7-book-pages-and-export.md#A7.2)); einheitliche Namen, Reihenfolge und
  die Quellen Verstorbener in allen Ausgaben App 3.33.0; **Lebende weglassen** und die Zahl unter den
  Wahlmöglichkeiten App 3.35.0
- **Ab App 3.36.0 – Texte der Forschung:** eine geschützte Datei (**App mit den Daten (HTML)**, JSON eines
  Umfangs, **An Verwandte senden**, das Geschenk, die Spur der Forschung im GEDCOM
  [A7.9.7](A7-book-pages-and-export.md#A7.9.7)) trägt die Hypothesen der Forschung zu Verstorbenen. Ihre Texte
  (Titel, Notiz, Versionen, Entscheidung) sagen über eine geschützte lebende Person nicht mehr als der Rest der Datei:
  - der ganze Name (in jeder Reihenfolge und Form, auch ohne diakritische Zeichen) hat die Form aus der Datei:
    Initialen, „Lebende Person“ mit oder ohne Nachnamen; eine Person, die die Datei nicht hat, „lebende Person
    (ausgelassen)“;
  - die Nummer der Forschung (P…) einer Person, die sie in der Datei nicht hat, verschwindet aus den Verbindungen und
    aus den Verknüpfungen der Versionen; im Text steht an ihrer Stelle der Name aus der Datei, bei einer ausgelassenen
    Person „…“;
  - ein Vorname oder Nachname allein wird durch „…“ ersetzt, außer ihn trägt auch eine Person, die die Datei
    unverändert nennt;
  - bei einem Ausschnitt (**Stammbaum einer Person**, das Geschenk, ein Zweig) gilt dasselbe für die Lebenden des
    ganzen Stammbaums außerhalb des Ausschnitts; die Namen Verstorbener außerhalb des Ausschnitts bleiben;
  - **Grenzen:** die Formen der Namen werden näherungsweise erkannt (übliche Endungen in cs, pl, de, en); ein
    Namenswort am Satzanfang gilt als Name. Mit **Alle Angaben** ändern sich die Texte nicht.
  - **Ab Forschung 1.41.0** gilt dasselbe für die Spur der Forschung in `strom export gedcom --person … --extended`
    ([S11.8.1](#S11.8.1)): die Fragen und Versionen der Hypothesen.
  - **Ab App 3.37.0** gilt dasselbe für die Widersprüche der Forschung bei Verstorbenen: der Titel, die Angaben, die
    Entscheidung, die Begründung und der Name des Geräts ([R5.6.7](R5-conflicts.md#R5.6.7)); die Nummern geschützter
    Personen verschwinden aus dem Widerspruch. Das betrifft auch die App im Geschenk.

- **Ab App 3.40.0:** ein Rahmen auf einem Bild, der eine geschützte lebende Person nennt, verweist in einer Ausgabe
  mit Schutz lebender Personen nicht auf die Person; mit **Lebende weglassen** und bei einer Person außerhalb des
  Ausschnitts lässt die Ausgabe den Rahmen und den Rahmenvorschlag ganz weg.
- **Ab App 3.44.0:** der volle Name einer geschützten lebenden Person wird auch in Orten, Adressen und Hausnamen
  gekürzt, ebenso in Notizen, in einer Altersangabe und in einem in Worten geschriebenen Datum. Echte Daten bleiben.
  Kommt die geteilte Datei zurück, haben ein unveränderter Ort und Text im Stammbaum wieder die ursprüngliche Form
  ([A8.5.3](A8-merging-trees.md#A8.5.3)).

<!-- zdroj 3.44.0: app:2d3e948da, be8e97bfc · tester B078 -->
<!-- zdroj 3.40.0: app:7e1a49d3 src/privacy.ts protectPhotoRegions (regions personId/suggestPersonId; omit a řez vynechá rámeček) · 9b0790db src/output-privacy.ts cutLivingIds, protectForOutput s whole, značka soukromí GEDCOMu · CHANGELOG.cs.md 3.40.0 „Drobné opravy“ -->
<!-- zdroj 3.39.0: app:c4cc991c src/privacy.ts, src/output-privacy.ts (personNotes jako vlastní poznámky osoby ve všech výstupech; poznámka upozornění jmenuje žijící jako výstup; bez poznámek i poznámky seznamů) · src/gift-alerts.ts · dirigent:spec/189 K1.6 -->
<!-- zdroj: app:61f9b492 src/privacy.ts PRIVACY_ORDER, privacyModeLabel, stripDetails, stripPartnershipDetails, applyLivingPrivacy (merges, house name, keepDeceasedSources) · fe52bfb2 applyOutputPrivacy (keepDeceasedSources: true všude) · src/ui/privacy-block.ts privacyBlockHtml, privacyDescText · strings.ts privacy.label, modeFull, modeInitials, modeMinimal, modeAnonymous, short, desc.*, deceasedStay, livingPerson · app:24f94c3e nápověda bloku a řádku Nastavení → S11 · dirigent:spec/151 K1.2, K1.4, Mimo rozsah (vyprávění) -->
<!-- zdroj: 3.36.0: app:a9d624e0 src/privacy.ts stripPartnershipDetails (Iniciály: rok jen bez dvou chráněných žijících) · aaafe612 src/privacy.ts (účastník odkázaný na chráněnou žijící osobu: role a odkaz, bez jména a poznámky z matriky; omit → účastník pryč), src/ged-exporter.ts _WITN · CHANGELOG.cs.md 3.36.0 „Ochrana žijících ve všech výstupech“ · dirigent:spec/166 K1.1, B3 -->
<!-- zdroj: app:a85c48b3 src/privacy.ts PRIVACY_ORDER (omit páté), textPrivacyMode, omitLivingPersons (pár zemřelých celý, „?“ místo žijícího partnera s dětmi, osiřelá zástupná vypadne), omitLivingForText (i kmotři a svědci), applyOutputPrivacy omitAsBlank (kresba: prázdná karta) · src/ui/privacy-block.ts privacyCountText (omit → outputOmitted, jinak outputCount) · src/ui/table-view/table-privacy.ts (omit bez řádku) · src/family-pages-html.ts:216, src/book.ts:237, src/person-page.ts:575, src/house-page.ts:389 omitLiving · strings.ts privacy.modeOmit, short.omit, desc.omit, outputCount, outputOmitted · CHANGELOG.cs.md 3.35.0 „Vynechat žijící“ · dirigent:spec/151 P2 -->
<!-- zdroj: app:93007c71 src/privacy.ts applyOutputPrivacy (mode ≠ full → protectResearchRefs, whole → cutOutside), cutOutside · src/gift-research-trace.ts protectResearchRefs (čísla z joins, join, island.hypos, links/inTree verzí; scrubTexts hypotéz), livingNames (celé jméno → shownName v souboru / omitted, P… → jméno nebo „…“, slovo samo → „…“ jen bez nositele v souboru, NAME_ENDINGS, capitalized, deceased mimo výřez zůstanou) · src/gift-tree.ts giftProtectedData · src/export.ts:431 (share.whole) · strings.ts giftTree.trace.omitted · dirigent:prace/1203-app-163-vyrez-opravy, 1203-app-163-texty-zijicich, 1203-app-163-zijici-mimo-vyrez, 1203-app-163-nositele-jmen · dirigent:spec/163 K1.4 · app:b09c4c6e, 75439ba2 -->

<a id="S11.3"></a>
## S11.3 Der Standardschutz aus den Einstellungen

Alle Ausgaben nach außen haben eine Standardstufe: **Einstellungen › Daten und Datenschutz › Schutz lebender Personen
in Ausgaben**, standardmäßig **Initialen + Geburtsjahr**. Die Wahl im Dialog gilt für diese eine Ausgabe. Ab App
3.35.0 lässt sich als Standard auch **Lebende weglassen** wählen.

- **Vorausgefüllt wird sie** beim Export (HTML, GEDCOM zum Teilen, CSV), bei **An Verwandte senden**, beim Poster, beim
  Export der Tabelle, beim Speichern der Hausseite und beim Geschenk. Der Block schreibt dann an der Überschrift „Standard aus den
  Einstellungen“ mit einem Link in die Einstellungen; nach einer Änderung von Hand verschwindet das.
- **Für jeden Stammbaum merken sich die Wahl** das Familienbuch und die verknüpften Seiten (gemeinsam) und die
  Personenseite. Hat ein Stammbaum noch keine Wahl, nehmen sie den Standard aus den Einstellungen. Eine gemerkte Wahl hat an der Überschrift „zuletzt für diesen Stammbaum“.
- **Das Fenster Familienseiten** beginnt mit der Wahl von Buch und Seiten des Stammbaums, sonst mit dem Standard aus
  den Einstellungen. Eine Änderung im Fenster gilt nur für das Fenster und wird nicht zurückgeschrieben.
- **Das Poster** nimmt beim ersten Öffnen den Standard aus den Einstellungen und hält dann die letzte Wahl, solange
  die Seite offen ist (bis App 3.35.0; danach siehe das Merken unten).
- **Das Geschenk:** **Übrige Lebende** beginnen mit dem Standard aus den Einstellungen („Standard aus den
  Einstellungen“). Das Geschenk merkt sich die Wahl bei der Person oder dem Paar auf diesem Gerät; „zuletzt für
  diesen Stammbaum“ schreibt es nur, wenn es für diese Beschenkten schon eine Wahl hat, nicht beim ersten Mal
  ([A7.9](A7-book-pages-and-export.md#A7.9)).
- **Ab App 3.36.0 – Merken der Wahl:** ebenso merken sich vier Gruppen von Ausgaben die Wahl für jeden Stammbaum,
  jede für sich: das Familienbuch mit den verknüpften Seiten (auch der Beginn des Fensters **Familienseiten**), die
  Personenseite, das Poster mit dem Drucken einer Ansicht und das Geschenk (der Beginn von **Übrige Lebende** bei
  neuen Beschenkten; das Merken bei der Person oder dem Paar bleibt).
  - gemerkt wird die Stufe, mit der die Ausgabe hinausging; war es die Stufe aus den Einstellungen, wird nichts
    gemerkt, und die Ausgabe geht das nächste Mal wieder nach den Einstellungen;
  - eine gemerkte mildere Stufe gilt, solange sich die Einstellungen nicht ändern. Eine strengere Stufe, die nach der
    Wahl in den Einstellungen gesetzt wird, gewinnt;
  - das Poster merkt sich die Wahl für den Stammbaum sofort bei der Wahl, auch nach dem Schließen der Seite;
  - Buch, Seiten und Personenseite merken sich die Wahl nur, wenn in der Ausgabe Lebende sind. Initialen, die die
    Personenseite der App 3.35.0 ohne Wahl schrieb, schlagen strengere Einstellungen nicht;
  - die übrigen Ausgaben (HTML, **An Verwandte senden**, GEDCOM, CSV, Export der Tabelle, Hausseite, Statistik,
    Stammbaum-Prüfung) beginnen immer mit dem Standard aus den Einstellungen.
- **Ohne Lebende:** ist in der Ausgabe keine lebende Person, ist der Block zum Satz „In der Ausgabe sind keine
  lebenden Personen.“ zusammengeklappt, und die Ausgabe geht mit allen Angaben. Eine Personenseite ohne Lebende
  beginnt mit Alle Angaben.
- **Grenzen:** Sicherungen und Übertragungen bleiben vollständig, die Einstellungen steuern sie nicht
  ([S11.5](#S11.5)). Die Lage der Häuser hat eine eigene Einstellung **Lage der Häuser in Ausgaben**
  ([S10.3.4](S10-houses.md#S10.3.4)).
- **Bedienung:** **Einstellungen › Daten und Datenschutz › Schutz lebender Personen in Ausgaben**; der Link
  „Einstellungen“ im Schutzblock.
- **Gilt seit:** App 3.33.0; Standards je Ausgabe vorher in [A7.2.1](A7-book-pages-and-export.md#A7.2.1)

<!-- zdroj: 3.36.0: app:8073b997 src/output-privacy-default.ts (GROUP book/familyPages, personPage, poster/print, gift; outputPrivacyKey strom.outputPrivacy.{treeId}; rememberOutputPrivacy jen režim mimo Nastavení; defaultOutputPrivacy; ostatní výstupy z Nastavení) · src/output-privacy.ts rememberedOutputPrivacy (stricterThan, settings beze změny, IMPLICIT_DEFAULT bez chosen), outputPrivacyEntry · 61e88f95 src/person-page.ts (bez žijících nic, chosen) · dirigent:spec/166 K1.4, K1.5, C9 -->
<!-- zdroj: app:61f9b492 src/settings.ts getOutputPrivacy (výchozí initials), index.html output-privacy-setting · src/ui/privacy-block.ts originHtml (settings | tree), noLiving · strings.ts privacy.settingTitle, settingDesc, originSettings, originSettingsLink, originTree, noLiving · src/ui/encryption-ui.ts exportPresetPrivacy, exportPrivacyTouched · bda4fd2c src/ui/share-ui.ts, src/ui/export-image-ui.ts posterPrivacyChoice, src/ui/gift-tree-ui.ts (originTree) · app:fbbe874d src/ui/gift-tree-ui.ts othersDefault SettingsManager.getOutputPrivacy(), privacyOriginHtml (memory → tree, others = Nastavení → settings, jinak nic) · 355a550d src/ui/book-ui.ts:1262 (strom.book.{treeId}, jinak Nastavení), src/ui/family-pages-ui.ts windowPagesPrivacyPreset, src/ui/person-page-ui.ts:718, src/person-page.ts personPageExportPrivacy · 51223455 src/ui/house-page-ui.ts:578 · fbc447a0 src/ui/table-view/table-ui.ts showTableExport -->

<a id="S11.4"></a>
## S11.4 Ausgaben nach außen

Jede Ausgabe nach außen hat den Block **Schutz lebender Personen** ([S11.2](#S11.2)) mit der Standardstufe nach
[S11.3](#S11.3). Die Einzelheiten der Dialoge stehen bei den Ausgaben; hier nur, was wo anders ist.

- **Export:** **App mit den Daten (HTML)**, auch **Als App exportieren** für alle Stammbäume, **GEDCOM › Zum Teilen mit
  anderen** und **Personentabelle (CSV)**. Die Lebenden werden im Umfang des Exports gezählt (ganzer Stammbaum,
  Ansicht, Liste, Stammbaum einer Person). Eine Wahl von Hand bleibt auch nach dem Wechsel des Formats
  ([A7.7](A7-book-pages-and-export.md#A7.7), [S6.6](S6-tree-from-another-program.md#S6.6)).
- **An Verwandte senden:** der Standard aus den Einstellungen bei jedem Öffnen; die Lebenden werden im Umfang gezählt
  (ganzer Stammbaum, Zweig, Person). Eine Änderungsdatei hat keine Wahl: sie geht mit demselben Schutz wie die
  Freigabe, zu der sie gehört ([A7.10.1](A7-book-pages-and-export.md#A7.10.1)).
  - **Ab App 3.38.0:** eine Freigabe, deren Schutz nicht bekannt ist (Freigabe aus einer älteren Version), geht nur
    ganz; der Standard aus den Einstellungen wird nicht als Schutz der Freigabe eingesetzt. Seit der Freigabe vom
    Eigentümer hinzugefügte Personen gehen in der Änderungsdatei so geschützt wie in der Freigabe, nie vollständig.
    Das Zurücksenden beim Familienmitglied wählt keinen Schutz: Lebende, die die Freigabe schützte, bleiben geschützt,
    vom Familienmitglied hinzugefügte Personen gehen vollständig ([A7.10.3](A7-book-pages-and-export.md#A7.10.3)).
- **Poster:** der Dialog **Als Poster exportieren** (SVG, PNG, Drucken / PDF). Die Lebenden werden unter den Personen
  des Posters gezählt. Das Zeichen † und die Farben der Linien kommen aus den geschützten Daten: † haben nur Personen,
  die die Regel [S11.1](#S11.1) für verstorben hält.
- **Familienbuch** und **Verknüpfte Seiten:** die Lebenden werden im ganzen Stammbaum gezählt. Der Umschlag eines
  geschützten Buchs sagt „Angaben lebender Personen sind gekürzt.“; mit Alle Angaben warnen die Seiten, dass sie
  Angaben Lebender tragen werden ([A7.4](A7-book-pages-and-export.md#A7.4),
  [A7.5](A7-book-pages-and-export.md#A7.5)).
  - **Ab App 3.35.0** mit **Lebende weglassen**: der Umschlag sagt „Lebende Personen sind weggelassen.“ Ein Buch,
    dessen Ausgangsperson lebt, hat im Titel nur „Vorfahren“, „Nachkommen“ oder „Stammbaum“, ohne Namen. Eine
    Auswahl nur mit Lebenden hat nichts zu zeigen („In dieser Auswahl sind nur lebende Personen, und „Lebende
    weglassen“ lässt sie weg: Es bleibt nichts zu zeigen.“).
- **Fenster Familienseiten:** die Wahl in der Leiste des Fensters **Schutz: {Stufe} ▾** (auf dem Telefon der erste
  Eintrag von **⋯**), nur wenn im Fenster Lebende sind. Fenster und Druck zeigen die Seiten danach.
- **Personenseite:** das Fenster hat dieselbe Wahl in der Leiste vor **Drucken**; Fenster und Druck folgen ihr
  („Fenster und Druck aus dem Fenster folgen dieser Wahl. Vorausgefüllt aus dem Speichern der Personenseite.“).
  **Als HTML speichern** hat den Block nach dem Dateinamen und darunter eine Zeile, wen er betrifft („Betrifft nur
  lebende Personen: …“) ([A7.6](A7-book-pages-and-export.md#A7.6)).
  - **Ab App 3.35.0:** die Seite einer lebenden Person hat mit **Lebende weglassen** nichts zu zeigen, und die Datei
    wird nicht gespeichert („„Lebende weglassen“ lässt diese Person weg: Die Seite hat nichts zu zeigen, und es wird
    keine Datei gespeichert.“).
- **Drucken** aus dem Fenster Familienseiten und aus der Personenseite hat unter geschützten Seiten die Fußzeile „… ·
  geschützt: {Stufe} · Seite N“, nur wenn auf ihnen Lebende sind.
- **Hausseite speichern:** die Namen Lebender und der Menschen der letzten etwa 100 Jahre nach der Stufe
  ([S10.3.2](S10-houses.md#S10.3.2)).
- **Export der Tabelle** (CSV, XLSX) und **CSV der Liste:** die Zeile einer lebenden Person bleibt; sie hat den Namen
  nach der Stufe, das Geburtsjahr nur bei Initialen und die Spalten **#** und **Erledigt**, die übrigen Spalten sind
  leer („Lebende Personen: Name wie geschützt, übrige Spalten leer.“). Ein geschütztes XLSX hat keine Farben und
  Kommentare von Befunden. Die Tabelle auf dem Bildschirm ändert sich nicht ([A6.7.9](A6-views.md#A6.7.9),
  [A11.9](A11-lists-of-people.md#A11.9)).
- **Stammbaum verschenken:** dieselben Namen und dieselbe Reihenfolge der Stufen für **Übrige Lebende**; der Haushalt
  des Beschenkten und die Ausnahmen gehen vollständig ([A7.9.2](A7-book-pages-and-export.md#A7.9.2)). Ab App 3.35.0
  trägt das Paket mit **Lebende weglassen** nur die vollständig gezeigten Lebenden; die übrigen Lebenden sind nicht
  darin, und die Zusammenfassung zählt sie auch nicht unter den Personen (kurz „weggelassen“).
- **Eine geschützte Datei** (HTML, JSON, GEDCOM) trägt eine Markierung, wie viele Lebende sie schützt
  ([S11.6](#S11.6)).
- **Hausseite speichern** mit **Lebende weglassen** (ab App 3.35.0): Lebende sind nicht auf der Seite und werden
  nicht gezählt.
- **Ab App 3.36.0:**
  - **An Verwandte senden › Nur die Änderungen seit dem letzten Teilen:** das Änderungspaket trägt auch Häuser,
    Korrekturen der Stammlinien und Personenlisten (hinzugefügt, geändert, entfernt); eine ältere App des Empfängers
    übergeht sie. Die Vorschau zählt sie („2 Häuser“, „1 Korrektur der Stammlinien“, „1 Personenliste“). Das Paket geht
    durch dieselben Schritte des Schutzes wie die erste Datei und trägt nicht mehr als sie; eine von Hand verborgene
    Lage eines Hauses trägt es nie, auch nicht mit Alle Angaben;
  - **Personenlisten** in einer geschützten Datei (HTML, JSON, **An Verwandte senden**, Geschenk) nennen Lebende im
    Namen und in der Person der Regel wie die Datei;
  - **Drucken einer Ansicht:** hat der Stammbaum Lebende und ist die Stufe des Drucks nicht Alle Angaben, druckt
    Strg+P (auf dem Mac ⌘P) nicht den Bildschirm. Im Stammbaum, im Fächer, in der Zeitleiste und in den übrigen
    Ansichten außer Karte und Tabelle öffnet es den Dialog des Posters (die für Poster und Druck im Stammbaum gewählte
    Stufe, sonst aus den Einstellungen); im Fenster einer Personenseite startet es deren geschützten Druck; in Karte
    und Tabelle sagt es „Lebende Personen sind im Druck geschützt: Diese Ansicht wird mit ihnen nicht gedruckt.
    Stammbaum, Fächer und Zeitleiste werden über Poster exportieren › Druck / PDF gedruckt.“ Der Druck aus dem Menü
    des Browsers druckt statt der Ansicht nur diesen Satz (bei Ansichten mit Poster „Lebende Personen sind im Druck
    geschützt: Diese Ansicht wird über Poster exportieren › Druck / PDF gedruckt.“). Ohne Lebende und mit Alle
    Angaben ändert sich der Druck nicht;
  - **Stammbaum-Prüfung:** **Drucken** druckt dasselbe geschützte Dokument wie **HTML speichern**, nie das Fenster mit
    vollen Namen. Das Fenster hat die Zeile „Drucken und HTML speichern: In der Ausgabe sind 3 lebende Personen:
    Initialen + Geburtsjahr · Standard aus den Einstellungen“. Lebende werden nach der Stufe aus den Einstellungen
    genannt; die Zeilen des Berichts kommen aus dem geschützten Stammbaum ([A5.1.5](A5-tree-check.md#A5.1.5));
  - **Statistik › CSV exportieren:** zählt den Bereich bei jeder Stufe außer Alle Angaben ohne geschützte Lebende;
    die Person des Bereichs nennt sie nach der Stufe. Unter der Beschreibung steht die Zeile „Lebende Personen nicht
    mitgezählt: 3 · Initialen + Geburtsjahr · Standard aus den Einstellungen“. Die Stufe kommt immer aus den
    Einstellungen; das Fenster Statistik zählt weiter alle ([A13.5](A13-tree-statistics.md#A13.5));
  - **Export der Tabelle:** die Forschungsspalten werden aus den geschützten Daten gelesen; die Texte von Warten,
    Arbeit des Agenten, Warteschlange und Widersprüchen nennen Lebende wie die Datei ([A6.7.14](A6-views.md#A6.7.14));
  - **Familienbuch, Seiten und Personenseite:** der Titel des Buchs **Stammbaum einer Person**, dessen Person eine
    geschützte lebende Person ist, kommt aus dem geschützten Stammbaum („Stammbaum von “ mit dem Namen nach der
    Stufe); die Texte der Hypothesen der Forschung (Titel, Notiz) nennen Lebende wie die Ausgabe, außer bei Alle
    Angaben ([S11.2](#S11.2));
  - **Familienseiten ausgewählter Personen** (Liste, Auswahl, Familie): ist unter ihnen eine geschützte lebende
    Person, sagt die Einleitung „Seiten lebender Personen sind nicht enthalten.“, und diese Personen haben keine
    Seite.
- **Ab App 3.37.0:** eine geschützte lebende Person und ein Paar mit ihr haben keine Marke der Verlässlichkeit; eine
  Ausgabe, die Lebende schützt (Export HTML, JSON und GEDCOM, Seiten, Personenseite, **An Verwandte senden**,
  Geschenk), lässt bei ihnen Status, Herkunft, Bestätigungen, Prüfungen und Importe der Angaben weg. Das Thema
  **Belege der Angaben** in der Statistik zählt sie wie die Ausgaben: ohne die nach den Einstellungen geschützten
  Lebenden ([S7.11.2](S7-reliability-and-verification.md#S7.11.2), [A13.7](A13-tree-statistics.md#A13.7)).
- **Grenzen:** ohne Lebende in der Ausgabe geht alles mit allen Angaben, und es gibt keine Markierung.
- **Gilt seit:** App 3.33.0; **Lebende weglassen** App 3.35.0; Änderungspaket mit Häusern und Listen, Drucken einer
  Ansicht, Stammbaum-Prüfung, CSV der Statistik, Export der Tabelle und Texte des Buchs App 3.36.0
- **Ab App 3.38.0:** der Schutz des Teilens gilt auch für das, was zurückkommt. In einer Antwort auf **An Verwandte
  senden** sind die lebenden Personen des Stammbaums geschützt, wenn das Teilen sie schützte: sie überschreiben im
  Stammbaum weder Namen noch Daten. Was das Familienmitglied bei geschützten Lebenden geändert hat, ist nicht im
  Änderungspaket; das Paket trägt nur, bei wem und welche Angaben, ohne Werte, und Vorschau und Assistent zeigen sie
  als nicht übernommen ([A8.5.2](A8-merging-trees.md#A8.5.2)). Dasselbe gilt für Häuser, die die Freigabe mit ihren
  lebenden Bewohnern schützte: ihre Änderungen werden nicht übernommen, und Vorschau und Assistent nennen sie. Ist der
  Schutz der Freigabe nicht bekannt (Freigabe aus einer älteren Version), überschreiben Namen aus Initialen und
  gekürzte Daten von Personen, die in der Antwort geschützt aussehen, die Angaben des Stammbaums nicht.

<!-- zdroj 3.38.0: app:24a07080 src/share-owner.ts listShareChoices (privacyUnknown → jen celý), ownerChangePreview (addedWhole false), relativeBackPacket · src/ui/share-ui.ts renderSharePrivacyBlock (samePrivacyAs, backKeep jen při privacy ≠ full), submitShareDialog keepFull addedSinceShare · src/share.ts looksProtected · strings.ts share.samePrivacyAs, backKeep (samePrivacy a privacyUnknown odstraněny) · dirigent:spec/179 K1.2, K3.1, K5.2, K5.3 -->
<!-- zdroj 3.38.0: app:0001db69 src/share.ts replyProtectedIds · 7aeea9b2, 51dce35c src/share-diff.ts heldBack · strings.ts shareDiff.sectionHeldBack, heldBackNote · dirigent:prace/1210-app-ux-opravy C8, C9 -->
<!-- zdroj: app:11d35186, fe52bfb2 src/ui/encryption-ui.ts exportPresetPrivacy, exportLivingCount, src/ui/import-export.ts:589 (applyLivingPrivacy, privacyMarkFor) · bda4fd2c src/ui/share-ui.ts (getBaselinePrivacy ?? Nastavení), strings.ts share.samePrivacy, share.privacyUnknown, share.scopeChanges · src/ui/export-image-ui.ts posterPrivacyMode, :475 (deceased = !living) · 355a550d src/ui/book-ui.ts, strings.ts book.coverProtected, familyPages.privacyWarn · src/ui/family-pages-ui.ts winPrivacy, windowSetLiving · src/ui/person-page-ui.ts pv-compact, strings.ts privacy.compactPrefix, windowLine, personPage.privacyWho · 0ad8f5e9 src/ui/privacy-block.ts windowPrintFooterCss, privacy.printProtected, printPage · 51223455 src/ui/house-page-ui.ts · fbc447a0 src/ui/table-view/table-privacy.ts protectTableExport (LIVING_KEPT, checks null), table-ui.ts exportPersonListCsv, strings.ts table.exportPrivacyWhat, exportListTitle · src/ui/gift-tree-ui.ts (PRIVACY_ORDER, privacyModeLabel) -->
<!-- zdroj: 3.36.0: app:64a62a22 src/output-privacy.ts protectForOutput, OUTPUT_STEPS (sharePacket jako share, shared: ručně skrytá poloha domu nikdy; treeHealth z chráněného stromu) · 1e30adb1 src/share-diff.ts (domy, úpravy rodů, seznamy osob; nepovinná pole), src/output-privacy.ts protectTreeLists, strings.ts share.packet houses, lineageFixes, personLists · 8a478dca src/ui/view-print-ui.ts (isPrintShortcut, isPosterView: ne map a table, viewPrintProtected mode ≠ full a žijící, person-page-modal → printPersonPage, beforeprint print-living-note), strings.ts poster.printLiving, printLivingOther · de24f68d src/tree-health-file.ts healthLivingReplacements (namedAsLiving, textPrivacyMode), src/ui/tree-health-dialog-ui.ts healthPrivacyLineHtml, strings.ts health.outputsLine · d484e066 src/ui/tree-stats-ui.ts exportTreeStatsCsv (statsExport, SettingsManager.getOutputPrivacy), strings.ts treeStats.export.livingLeftOut · a7493cf5 src/ui/table-view/table-privacy.ts (sloupce výzkumu z chráněných dat) · 4f704057 src/book.ts bookTitlePage (titleData = chráněný strom), src/person-page.ts, src/family-pages.ts (protectResearchRefs) · dd03f315 strings.ts familyPages.selLivingNote · CHANGELOG.cs.md 3.36.0 „Ochrana žijících ve všech výstupech“ · dirigent:spec/166 K1.2, K1.3, K1.5, K1.6, C3, C7, C8 -->
<!-- zdroj: app:a85c48b3 strings.ts book.coverOmitted, titleAncestorsOnly, titleDescendantsOnly, titleGiftOnly, omitNothing, personPage.omitLeft, giftTree.statShort.omit · src/book.ts:222 (žijící výchozí osoba: název bez jména), :237, :314 · src/person-page.ts:575 · src/gift-guide.ts:229 (omit: jen domácnost a výjimky, omitted) · src/house-page.ts:389 omitLiving · src/settings.ts:816 (omit jako výchozí) -->

<a id="S11.5"></a>
## S11.5 Ausgaben für sich selbst

Ausgaben für Sicherung und Übertragung tragen alle Angaben aller Personen, auch der Lebenden. Hat der Stammbaum
Lebende, sagen sie das in einem Satz: „Enthält alle Angaben zu lebenden Personen – für die eigene Sicherung oder
Übertragung, nicht zum Weitergeben.“

- **Datensicherung (JSON)** und **Alle Stammbäume exportieren › Als JSON exportieren:** beginnen mit **Alle Angaben**
  ohne Herkunft und mit dem Satz; der Block lässt sich ändern. Eine geschützte Sicherung trägt die Markierung
  ([S11.6](#S11.6)).
- **Sicherungen** (Fenster **Sicherungsverlauf**): der Satz unter dem Fenster, wenn der Stammbaum Lebende hat
  ([S6.5](S6-tree-from-another-program.md#S6.5)).
- **GEDCOM › Zurück zu {program}:** ohne Schutzblock; stattdessen der Satz und die Zahl: „Die Datei enthält Angaben zu
  N lebenden Personen und gehört nur ins eigene Programm.“ ([S6.6](S6-tree-from-another-program.md#S6.6)).
- **GEDCOM für die Forschung:** **Änderungen an die Forschung senden › GEDCOM exportieren** hat den Satz in der
  Bestätigung.
- **In Datei speichern** (schnelles Speichern, Strg+S) ändert sich nicht: ein vollständiges JSON ohne Block und ohne
  Satz ([S8.1](S8-where-the-data-are.md#S8.1)).
- **Forschung:** `strom export gedcom` schreibt das vollständige `output/tree.ged` (und die Datei für die App Strom)
  wie bisher und gibt den Satz aus; `strom pack` gibt den Satz ebenfalls aus. Die Hilfe beider sagt das.
- **Grenzen:** in der App erscheint der Satz nur bei einem Stammbaum mit Lebenden; die Forschung gibt ihn bei jeder
  vollständigen Datei aus.
- **Gilt seit:** App 3.33.0, Forschung 1.38.0

<!-- zdroj: app:47500acc src/ui/encryption-ui.ts isSelfFormat (json, all), exportPresetPrivacy (full, origin null), :853 self · src/ui/export-gedcom-ui.ts:196 export-back-living (selfOnly + exportGed.livingNote) · index.html:40323 snapshots-self, src/ui/snapshots-ui.ts:76 · src/ui/research-ui.ts:3388 offerResearchGedcom selfLine · strings.ts privacy.selfOnly, exportGed.livingNote, research.sendHowTitle, sendExportGedcom · research:ccfe4110 src/commands/output.ts (ui.living.all u plného souboru), src/commands/pack.ts, assets/lang/de.json ui.living.all · dirigent:spec/151 K3.1 -->

<a id="S11.6"></a>
## S11.6 Eine geschützte Datei und ihr Import

Eine Datei mit geschützten Lebenden sagt, mit welcher Stufe sie entstand und wie viele Lebende sie schützt. Eine
solche Datei ist nie eine Quelle von Änderungen eines Stammbaums: die fehlenden Angaben Lebender sähen wie gelöscht
aus.

- **Die Markierung:** GEDCOM im Kopf `1 _STROM_PRIVACY initials|surname|hidden|omit` und `2 _LIVING N`; JSON und die
  Daten einer HTML-Datei das Feld `privacy` (`mode`, `living`). In der Datei heißen die Stufen wie in der Forschung: Nur
  Nachname `surname`, Namen ausblenden `hidden`. Alle Angaben und eine Ausgabe ohne Lebende haben keine Markierung.
  Eine geschützte Datei trägt nie eine Verbindung zu einer Forschung.
- **Import in der App:**
  - die Zusammenfassung des GEDCOM-Imports, **Als neuen Stammbaum importieren** und der erste Schritt des Assistenten
    zum Zusammenführen sagen: „Die Datei ist geschützt ({Stufe}): die Angaben zu N lebenden Personen fehlen darin.“;
    eine Datei mit **Lebende weglassen** (`omit`, ab App 3.35.0 und Forschung 1.40.0): „Die Datei ist geschützt
    ({Stufe}): sie lässt N lebende Personen weg.“;
  - der Assistent beginnt mit der Wahl **Daraus einen neuen Stammbaum machen**; der neue Stammbaum heißt „{Datei}
    (geschützte Kopie)“;
  - mit **Zu Stammbaum hinzufügen** ergänzt der erste Schritt „Lebende werden geschützt hinzugefügt (ohne Angaben).“
    Eine verbundene geschützte Person überschreibt im Stammbaum keine Namen und Daten;
  - die Verbindung eines JSON zu einer Forschung wird nicht übernommen;
  - eine geschützte Datei der Forschung öffnet sich nie als Stammbaum der Forschung und aktualisiert ihn nicht, und
    das Live-Verfolgen lehnt sie ab; sie geht nur in den Assistenten des Imports
    ([A2.1.1](A2-loading-a-family-tree.md#A2.1.1), [A8.6](A8-merging-trees.md#A8.6)).
- **Forschung:**
  - `strom sync` lehnt ein geschütztes GEDCOM und ein JSON der App mit dem Feld `privacy` ab: „{Datei} ist eine Datei
    mit geschützten Lebenden ({Stufe}): die Angaben zu N lebenden Personen fehlen darin — nie eine Quelle von
    Änderungen“, mit dem Rat, einen vollständigen Export aus der App zu nehmen;
  - `strom intake` legt sie nur als Material ab und übernimmt sie nicht in den Stammbaum.
- **Gilt seit:** App 3.33.0, Forschung 1.38.0; `omit` App 3.35.0, Forschung 1.40.0

<!-- zdroj: app:a85c48b3 strings.ts privacy.importProtectedOmit · research:96d9f9d6 src/gedcom/privacy.ts (omit, _STROM_PRIVACY omit) -->
<!-- zdroj: app:47500acc src/privacy.ts PrivacyMark, PRIVACY_MARK_FIELD, privacyFileMode, parsePrivacyFileMode, readPrivacyMark, privacyMarkFor, privacyMarkJson, protectedPersonIds · src/ged-exporter.ts _STROM_PRIVACY, _LIVING · src/ged-parser.ts:5661 privacyMarkOf · src/ui/import-export.ts:607 (bez research), :818 openGedcomGuide protectedImport, :977 gedcom-protected, :1436 pendingImportPrivacy (bez research), :1500 protectedCopyName, :1930 import-tree-protected · src/merge/ui.ts:233 (initialMode new), :726 protectedIds · src/merge/plan.ts:306, :496 · src/merge/write.ts:106 newTreeName · src/merge/steps/step1-what.ts merge-s1-protected, merge-s1-protected-merge · src/ui/research-ui.ts:2869, :4394, :4990 header.protected · strings.ts privacy.importProtected, importProtectedMerge, protectedCopyName · research:ccfe4110 src/gedcom/privacy.ts jsonPrivacyOf, treeFilePrivacyOf · src/core/sync.ts:1738 tree.protected · src/commands/intake.ts:328 ui.intake.protected · assets/lang/de.json ui.error.tree.protected -->

<a id="S11.7"></a>
## S11.7 Schutz in den Dateien der Forschung

`strom export gedcom` schreibt wie bisher vollständige Dateien nach `output/`. Eine Datei zum Teilen mit geschützten
Lebenden entsteht mit der Option `--living` oder nach der Einstellung `gedcom.living`. Ab Forschung 1.41.0 schützt jede Datei
nach außen (`--out` außerhalb des Ordners der Forschung) die Lebenden auch ohne Option: mit Initialen, wie die
Ausgaben der App.

- **Stufen:** `--living initials` (Initialen + Geburtsjahr), `surname` (nur Nachname), `hidden` (Namen verborgen),
  `omit` (Lebende weglassen, ab Forschung 1.40.0), `full` (vollständige Daten); auch die Namen der App `minimal` und
  `anonymous` gehen. Ein bloßes `--living` nimmt die Einstellung `gedcom.living` und, wenn sie vollständig ist,
  `initials`. Eine unbekannte Stufe ist ein Fehler.
- **Was eine geschützte Datei trägt:**
  - eine lebende Person den Namen nach der Stufe, das Geschlecht und die Verbindungen; bei Initialen das
    Geburtsjahr;
  - eine Familie mit einem lebenden Partner die Partner, die Kinder und die Angabe einer Heirat oder Scheidung; bei
    Initialen das Jahr der Heirat. Ab Forschung 1.41.0 hat eine Familie zweier geschützter lebender Partner kein
    Jahr; mit einem verstorbenen, vollständig gezeigten (`--for-self`) oder einzigen Partner bleibt das Jahr;
  - auf eine lebende Person zeigt kein anderer Datensatz; eine Quelle, die nur Lebende zitieren, wird weggelassen;
  - die Verstorbenen sind, wie sie waren;
  - der Kopf hat die Markierung ([S11.6](#S11.6)) und keine Verbindung zur Forschung.
- **`--living omit`** (ab Forschung 1.40.0; auch die Einstellung `gedcom.living omit`): eine lebende Person ist nicht
  in der Datei, und kein Datensatz zeigt auf sie.
  - eine Familie Verstorbener bleibt ganz; eine Familie nur aus Lebenden fällt weg;
  - ein verstorbenes Kind eines lebenden Elternteils bleibt in der Familie mit dem verstorbenen Elternteil;
  - eine Familie, in der nur eine einzige Person blieb, fällt weg;
  - der Kopf `1 _STROM_PRIVACY omit` und `2 _LIVING N` (wie viele Lebende sie weggelassen hat).
- **Wohin sie geht:**
  - ohne `--out`: `output/tree-<Stufe>.ged` (mit `--research G…` `output/G…-<Stufe>.ged`, für die App
    `…-strom-<Stufe>.ged`). Solche Dateien stehen in `.gitignore` und kommen nie in die Historie der Forschung;
  - `--out <Datei>` außerhalb des Ordners der Forschung; eine geschützte Datei anderswohin in den Ordner der Forschung
    ist ein Fehler („eine Datei mit geschützten Lebenden kommt in den Ordner der Forschung nur als {file} (nie in die
    Historie)“). Ein Pfad zur eigenen Datei in `output/` in anderer Schreibweise (Großbuchstaben, ein Link) wird als
    diese Datei geschrieben.
- **Die Einstellung `gedcom.living`** („Schutz der Lebenden in GEDCOM-Dateien nach außen“; bis Forschung 1.40.0
  standardmäßig vollständige Daten):
  - `--out` ohne `--living` schreibt nach ihr;
  - ist sie nicht vollständig, schreibt `strom export gedcom` ohne `--out` und `--living` neben die vollständigen
    Dateien auch eine geschützte.
  - **Ab Forschung 1.41.0:** nicht gesetzt bedeutet für eine Datei nach außen (`--out` außerhalb des Ordners der
    Forschung) Initialen; alle Angaben der Lebenden nur mit `--living full` oder der Einstellung `full`. `--out` in den
    Ordner der Forschung schreibt ohne Einstellung vollständig wie bisher. Die Dateien in `output/` bleiben
    vollständig, und eine geschützte Datei daneben entsteht nur mit einer Einstellung, die nicht vollständig ist.
    `strom config get gedcom.living` (auch `strom config where` und `--json`) sagt bei einer nicht gesetzten
    „initials (a file going out) · full (output/)“.
- **Ausgabe:** bei einer geschützten Datei „geschützt: N lebende Personen ({Stufe})“. Bei einer vollständigen Datei
  der Satz aus [S11.5](#S11.5) und der Hinweis „→ eine Datei zum Weitergeben, die Lebenden geschützt: strom export
  gedcom --living“, wenn keine geschützte entstand.
  - **Ab Forschung 1.40.0** sagt jede geschützte Datei mit dem Satz der App, wie viele Lebende sie trägt und wie:
    „In der Ausgabe sind 3 lebende Personen: Initialen + Geburtsjahr“; mit `omit` „In der Ausgabe sind 0 lebende
    Personen: Lebende weglassen (3 lebende Personen weggelassen)“.
- **`--research G…`** gibt nur die Personen einer Forschung: die zentrale Person, ihre Vorfahren und Partner.
  Geschwister und Seitenzweige lässt sie weg. Lebende schützt nur `--living`; beide Optionen gehen zusammen.
- **Grenzen:** `output/tree.ged` bleibt vollständig und in der Historie wie bisher. Die App ruft nichts davon auf; es
  geht nur um das Terminal.
- **Ab einer Forschung neuer als 1.46.0:** `--living` schreibt auch die Namen Lebender in den Texten Verstorbener so,
  wie der Schutz es vorgibt, genau wie die App ([S11.2](#S11.2)).
- **Bedienung:** Terminal: `strom export gedcom --living [Stufe]`, `--out`; `strom config set gedcom.living <Stufe>`
  (auch `--for-tree`, die Variable `STROM_GEDCOM_LIVING`); Beispiele `strom export gedcom --living --out
  ~/Desktop/horakovi.ged` und `strom export gedcom --for standard --living surname`.
- **Gilt seit:** Forschung 1.38.0; `omit` und der Satz über die Zahl Forschung 1.40.0; Initialen als Standard einer Datei nach
  außen und Jahr der Heirat zweier Lebender Forschung 1.41.0

<!-- zdroj: research:330e7f7d src/commands/output.ts export gedcom (out bez living: settingSet ? setting : holdsPath ? full : initials; beside jen s nastavením), help --out, src/core/config.ts gedcom.living (popis nenastaveného) · 84ac31c4 src/commands/setup.ts GEDCOM_LIVING_UNSET, FALLBACKS gedcom.living · b6d5bc7c src/gedcom/privacy.ts protectGedcom (bothLiving → MARR bez DATE) · CHANGELOG.cs.md výzkumu 1.41.0 „Žijící chránění v souboru ven“ · dirigent:spec/166 K1.7, B3 -->
<!-- zdroj: research:96d9f9d6 src/gedcom/privacy.ts (omit: bez záznamu žijících a odkazů, rodina zemřelých celá, rodina žijících pryč, zemřelé dítě se zemřelým rodičem, rodina jedné osoby pryč), _STROM_PRIVACY omit + _LIVING · src/core/config.ts gedcom.living omit · assets/lang/cs.json ui.export.living, ui.export.living.omit, ui.living.mode.omit, ui.error.export.living.mode.hint · strom help export gedcom (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Rodokmen osoby v souboru“ -->
<!-- zdroj: research:ccfe4110 src/gedcom/privacy.ts LIVING_MODES, MODE_ALIASES, livingModeOf, protectGedcom · src/commands/output.ts gedFile (-<režim>), IGNORE (output/*-<režim>.ged), export gedcom (setting, living, beside, holdsPath, pathForms, export.living.in-tree, export.living.mode, inTree bez living, ui.export.living, ui.living.all, ui.export.living.hint), help --research, --living, --out · 8a0fed12 (vlastní soubor output/ pod jiným zápisem, odkazy) · src/core/config.ts:376 gedcom.living (STROM_GEDCOM_LIVING, tree, výchozí full) · src/core/phrases.ts log.setting.name.gedcom.living · assets/lang/de.json ui.living.mode.*, ui.error.export.living.in-tree · strom help export gedcom · research:1d1c4da0 -->

<a id="S11.8"></a>
## S11.8 Stammbaum einer Person aus der Datei der Forschung

`strom export gedcom --person <wer> --out <Datei>` schreibt den Stammbaum einer Person in eine GEDCOM-Datei: denselben
Ausschnitt wie **Stammbaum einer Person** in der App ([A7.9.1](A7-book-pages-and-export.md#A7.9.1),
[A7.9.6](A7-book-pages-and-export.md#A7.9.6)). Es ist eine Ausgabe nach außen: die Lebenden darin sind immer
geschützt.

- **Wen die Datei trägt:** die Vorfahren der Person, ihre Nachkommen und Geschwister, die Nachkommen der Vorfahren bis
  zur Tiefe `--depth` und die Partner aller dieser Personen.
  - `--depth none` (ohne Familien der Vorfahren), `cousins` (bis zu Cousins und Cousinen), `second` (bis zu Cousins
    und Cousinen zweiten Grades, Standard), `all` (alle);
  - die Person ist `P…` oder ein Name.
- **Was für eine Datei es ist:** sie öffnet sich bei der Person, trägt keine Verbindung zur Forschung (auch keine
  Markierungen des Stammbaums und seiner Historie) und kommt nie über `strom sync` zurück ([S11.6](#S11.6)).
- **Lebende:** geschützt nach `--living`, sonst nach der Einstellung `gedcom.living` und, wenn sie vollständig ist,
  mit Initialen (Initialen + Geburtsjahr). Alle Stufen aus [S11.7](#S11.7), auch `omit`.
- **`--for-self`:** die Datei ist für diese Person: sie selbst, ihr Partner (weder geschieden noch getrennt) und die
  Kinder sind vollständig, die übrigen Lebenden geschützt. Die Ausgabe sagt das eigens („In der Ausgabe sind 4
  lebende Personen: 3 vollständig (die Person, für die die Datei ist, Partner und Kinder), die übrigen: Initialen +
  Geburtsjahr“).
- **Ausgabe:** „Stammbaum für Jan Horák (P0001): 48 Personen · Familien der Vorfahren: bis zu Cousins und Cousinen
  zweiten Grades“ und der Satz über die Zahl der Lebenden ([S11.7](#S11.7)).
- **Grenzen:**
  - nur mit `--out` außerhalb des Ordners der Forschung („der Stammbaum einer Person wird nur mit --out geschrieben,
    außerhalb des Ordners der Forschung“, „der Stammbaum einer Person kommt nur außerhalb des Ordners der Forschung
    (nie in die Historie)“);
  - `--person` und `--research` sind zwei Ausschnitte des Stammbaums: nur einer davon; `--depth` und `--for-self`
    gehören zu `--person`;
  - geht mit `--for standard` und auch mit `--for strom`.
- **Bedienung:** Terminal: `strom export gedcom --person P0001 --out ~/Desktop/horakovi.ged`,
  `strom export gedcom --person P0001 --for-self --out ~/Desktop/rodokmen.ged`, `--depth all`. App: Export ›
  **Was exportieren** › **Stammbaum einer Person…** ([A7.9.6](A7-book-pages-and-export.md#A7.9.6)).
- **Gilt seit:** Forschung 1.40.0

<!-- zdroj: research:3d479478, 96d9f9d6, 1b537765 src/commands/output.ts (--person, --depth, --for-self, export.person.out, export.person.in-tree, export.person.alone, export.person.research, export.person.depth) · assets/lang/cs.json ui.export.person, ui.export.person.depth.*, ui.export.person.self, ui.export.living.self, ui.export.living.omit.self, ui.error.export.person.* · strom help export gedcom (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Rodokmen osoby v souboru“ · dirigent:spec/093 U5 -->

<a id="S11.8.1"></a>
### S11.8.1 Stammbaum einer Person erweitert für weitere Forschung

`--extended` fügt dem Stammbaum einer Person die Familien außerhalb des Stammbaums
([R10.4](R10-people-and-hypotheses.md#R10.4)) hinzu, die die Forschung mit jemandem aus dem Ausschnitt verbinden
würde, mit der Hypothese der Verbindung. Die Regel ist dieselbe wie bei der Wahl **Erweitert – auch Personen außerhalb
des Stammbaums für weitere Forschung** in der App ([A7.9.7](A7-book-pages-and-export.md#A7.9.7)). Die Datei ist für
den, der die Forschung fortsetzen wird.

- **Welche Familien:** eine Familie außerhalb des Stammbaums kommt ganz in die Datei, wenn eine offene Hypothese sie mit
  einer Person des Ausschnitts verbindet.
  - es zählt nur, um wen es in der Hypothese geht und wen die Verknüpfungen ihrer Versionen verbinden würden; die
    Nummer einer Person (P…) nur im Text der Frage oder einer Version fügt keine Familie hinzu;
  - eine entschiedene oder aufgegebene Hypothese fügt keine Familie hinzu;
  - eine Familie, die keine offene Hypothese mit dem Ausschnitt verbindet, und die übrigen Personen außerhalb des
    Ausschnitts bleiben draußen, wie ohne die Option.
- **Die Spur der Forschung:**
  - eine Person des Ausschnitts, mit der die Hypothese eine Familie verbinden würde, bekommt eine Notiz (NOTE):
    „Forschungshypothese H… (offen) – Frage“, „Versionen: A – …; B – …“ und „Mögliche Verbindung: …“ (die Personen
    der Familie, die die Hypothese nennt, sonst die ganze Familie);
  - jede Person der Familie bekommt „Familie außerhalb des Stammbaums (Forschung): mögliche Verbindung zu Josef Horák,
    Hypothese H…“;
  - die Texte der Spur sind in der Sprache der Forschung;
  - die Datei für die Strom-App (`--for strom`) hat neben den Notizen die Marken `_STROM_EDGE` und `_STROM_ISLAND`,
    nur mit den Hypothesen und Verbindungen; die App liest sie beim Import
    ([A7.9.7](A7-book-pages-and-export.md#A7.9.7)). Die Datei für andere Programme trägt nur die Notizen;
  - Aufgaben, Warten, Suchen und die Arbeitsnotizen der Hypothesen kommen nicht in die Datei. Die Datei trägt weiter
    keine Verbindung zur Forschung.
- **Der Schutz der Lebenden** gilt für die hinzugefügten Personen wie für die übrigen Personen der Datei
  ([S11.8](#S11.8)) und hat Vorrang vor der Spur:
  - eine geschützte Person des Ausschnitts bekommt keine Notiz der Hypothese; die Verbindung zu ihr trägt nur die
    Notiz bei den Personen der Familie, mit dem Namen, wie ihn die Datei schreibt (Initialen, „Lebende Person“ mit
    oder ohne Nachnamen), bei `omit` „lebende Person (ausgelassen)“;
  - die Marken nennen nur Personen, die in der Datei ihre Nummer haben;
  - die Fragen und Versionen der Hypothesen werden wie in der App geschützt ([S11.2](#S11.2)).
- **Ausgabe:** unter der Zeile des Stammbaums der Person „erweitert für die Forschung: 2 Familien außerhalb des
  Stammbaums (7 Personen) mit den Hypothesen, die sie verbinden würden“, ohne eine solche Familie „keine Familie
  außerhalb des Stammbaums zum Verbinden“. `--json` hat bei `person` das Feld `extended` mit der Zahl der Familien
  (`families`) und Personen (`people`); mit `omit` ausgelassene Personen zählen nicht.
- **Grenzen:**
  - `--extended` geht nur mit `--person` („--extended gehört zu --person“);
  - ohne die Option, oder wenn keine Familie hinzukommt, ist die Datei dieselbe wie ohne sie;
  - eine andere Forschung übernimmt eine solche Datei mit ihren Hypothesen
    ([R11.3.1](R11-material-from-the-user.md#R11.3.1)).
- **Bedienung:** Terminal: `strom export gedcom --person P0001 --extended --for strom --out ~/Desktop/horakovi.ged`.
  App: Export › **Was exportieren** › **Stammbaum einer Person…** › **Erweitert – auch Personen außerhalb des
  Stammbaums für weitere Forschung** ([A7.9.7](A7-book-pages-and-export.md#A7.9.7)).
- **Gilt seit:** Forschung 1.41.0

<!-- zdroj: research:5a92c385, d626a5d1 src/core/extendedcut.ts extendedCut (skupina A: ostrov, jehož otevřená hypotéza spojuje jeho osoby s výřezem, celý), fieldPeople/byFields (jen subject a links variant, ne P… v textu), extendedTrace (NOTE hlavy u kotvy jen linked, traceIsland u osob rodiny, _STROM_EDGE/_STROM_ISLAND jen opts.strom a jen linked, fileName podle režimu, traceOmitted), livingNames (port aplikace) · src/core/edge.ts treeEdges (jen hypotézy state open) · src/gedcom/labels.ts traceHead, traceOpen, traceVersions, traceJoin, traceIsland, traceOmitted (cs/en/de/pl, tree.lang) · src/gedcom/export.ts traceLines (strict → jen NOTE), HEAD SOUR STROM_RESEARCH, untied bez _STROM_TREE · src/commands/output.ts personAsked (extended jen s --person: export.person.alone), writeTreeGed (persons = cut ∪ added, trace jen s rodinami, extended.people bez omit), help export gedcom (--extended, příklad) · assets/lang/cs.json ui.export.person.extended, ui.error.export.person.alone · test/cli/extended-cut.test.ts · dirigent:spec/163 U2 · dirigent:prace/1203-vyzkum-163-u2, 1203-vyzkum-163-u2-opravy › Výsledek (bez volby bajtově shodné, aplikace stopu přečte) -->
