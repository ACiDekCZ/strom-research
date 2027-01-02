<a id="R11"></a>
# R11 Unterlagen vom Benutzer

Was die Forschung mit den Dateien, Texten und Stammbäumen tut, die ihr der Benutzer gibt: im Terminal oder aus der
Strom-App. Wie Material aus der App gesendet wird, beschreibt [A3.5](A3-evidence-in-the-app.md#A3.5); die Antwort
mit einer Datei auf eine wartende Aufgabe [R6.7.1](R6-awaiting-action.md#R6.7.1). Beschreibt die Forschung 1.27.0;
Änderungen aus einer neueren Version tragen deren Nummer.
Bei den Regeln wird unterschieden, was **der Code prüft** und was nur eine **Regel der Methodik** ist.

<a id="R11.1"></a>
## R11.1 Jede Datei ist eine Unterlage mit einer Aufgabe

Jede Datei wird in der Forschung unverändert als Unterlage gespeichert und bekommt eine Aufgabe Unterlagen. Der Agent
erfasst daraus nur, was wirklich darin steht.

- **Prüft der Code:**
  - dieselbe Datei ein zweites Mal wird übersprungen (erkannt am Inhalt, nicht am Namen);
  - Dateien bis 20 MB liegen im Stammbaum und in seiner Historie, größere im gemeinsamen Medienspeicher;
  - ein Ordner mit mehr als 20 Bildern gilt als Scans eines Buches, nicht als Familienunterlagen (`--documents` sagt
    das Gegenteil);
  - ein Stammbaum hat eine eigene Aufgabe; die übrigen Dateien eines Ordners haben eine gemeinsame Aufgabe;
  - eine Aufgabe Unterlagen wartet nie außerhalb der Warteschlange ([R2.2.3](R2-lines-and-queue.md#R2.2.3)). Im
    Strom-Archiv wird sie zurückgestellt ([R7.8](R7-when-the-agent-works.md#R7.8)).
- **Nur Methodik:** Namen und Orte werden so erfasst, wie sie geschrieben sind; vereinheitlicht werden nur Daten. Die
  Aufgabe wird mit dem geschlossen, was aus der Unterlage hervorging, und mit weiteren Aufgaben: wo nach Einträgen zu
  suchen ist, die die Hinweise belegen.
- **Warum:**
  - 20 Bilder: Scans einer Matrik gehören nicht als Hunderte Aufgaben Unterlagen in die Historie des Stammbaums.
    Familienunterlagen eines Ordners sind meist einige bis einige Dutzend Dateien; mehr als 20 Bilder sind meist
    Scans eines Buches und werden als Buch erfasst;
  - 20 MB: die Historie des Stammbaums wird nie umgeschrieben und geht mit dem Stammbaum in Sicherungen und
    Übertragungen mit. Große Dateien (Video, unkomprimierte Scans) würden sie dauerhaft vergrößern, deshalb liegen
    sie im gemeinsamen Medienspeicher.
- **Bedienung:** Terminal: `strom intake <Dateien oder Ordner>`, `strom intake --text "…"` (was der Benutzer sagt),
  `strom input list`, `strom input show I…`. App: **Material senden…**, **Materialien hinzufügen…**
  ([A3.5](A3-evidence-in-the-app.md#A3.5)).
- **Gilt seit:** Forschung 1.0.0
- **Ab Forschung 1.36.0:** eine Aufgabe Unterlagen bekommt eine Datei nur bei eingeschaltetem `intake.auto` oder mit
  `--sort`; sonst wartet sie unsortiert in den Materialien ([R11.6](#R11.6)). Ein Text (`--text`) bekommt immer eine
  Aufgabe.

<!-- zdroj: research:src/commands/intake.ts intake (description, BOOK_OF_SCANS=20, sha256 known, intakeTask) · research:src/core/media.ts MAX_IN_TREE=20 MB · research 1.0.0 = commit 48698860 · research:assets/method/intake.md kroky 1, 4, 6, 7 -->

<a id="R11.2"></a>
## R11.2 Eine Urkunde ist eine Quelle, der Rest ist ein Hinweis

Aus einer Unterlage kann eine Quelle werden, die Angaben belegt, oder nur ein Hinweis, der sagt, wo zu suchen ist. Es
entscheidet, was für ein Dokument es ist, nicht wer es gesendet hat.

- **Nur Methodik:**
  - eine amtliche oder kirchliche Urkunde (Geburts-, Heirats-, Sterbeurkunde, Auszug aus dem Kirchenbuch,
    Militärpapiere) ist eine Quelle (`--form original`; `--information primary`, wenn sie zur Zeit des Ereignisses
    geschrieben wurde);
  - Foto, Brief, Stammbaum und Erinnerung sind das Werk eines Autors oder eine abgeleitete Quelle: was aus ihnen
    stammt, bleibt **Hinweis**;
  - was der Benutzer sagt, ist eine Erinnerung der Familie (`--kind family-memory --form authored --information
    secondary`);
  - mehrere Angaben aus einer Unterlage werden in einem Stapel erfasst (`strom batch`): alles oder nichts.
- **Prüft der Code:** eine Angabe nur aus einer Erinnerung, einem Stammbaum oder einem Werk eines Autors ist nie
  Wahrscheinlich oder Belegt ([R3.2](R3-verification-and-citation.md#R3.2)).
- **Bedienung:** Terminal: `strom source add "…" --input I… --form … --information …`.
- **Gilt seit:** Forschung 1.0.0

<!-- zdroj: research:assets/method/intake.md krok 2 · research:src/core (weak sources: family-tree, family-memory, authored) -->

<a id="R11.3"></a>
## R11.3 Ein übernommener Stammbaum

Ein Stammbaum (GEDCOM oder eine Datei der Strom-App) sind die Schlüsse eines anderen, kein Eintrag. Die Forschung
übernimmt ihn ganz, aber nur als Hinweise.

- **Prüft der Code:**
  - der Stammbaum wird gleich bei der Übernahme eingelesen: jede Person und jede Angabe als **Hinweis** mit der
    Zitation einer Quelle der Art Stammbaum (`--kind family-tree`, `--form authored`). Jede Person weiß, woher sie
    kam;
  - Personen des Stammbaums dieser Forschung, die aus einer Datei der Strom-App zurückkommen, werden nach ihrer Nummer
    in der Forschung abgeglichen und nicht ein zweites Mal angelegt. Nummern einer anderen Forschung werden nie
    abgeglichen;
  - `--no-import` speichert den Stammbaum nur und liest ihn nicht ein.
- **Nur Methodik:**
  - Duplikate und unmögliche Daten werden geprüft, aber nicht aus dem Gedächtnis „berichtigt“; sie sind Hinweise;
  - eine Person des Stammbaums, die in der Forschung schon erforscht ist, wird **in** die erforschte Person
    zusammengeführt, zuerst ihre Eltern ([R10.2](R10-people-and-hypotheses.md#R10.2)). Die erforschte Person behält
    ihre Belege;
  - worin der Stammbaum abweicht, bleibt ein Hinweis oder wird ein Widerspruch; nie eine Angabe.
- **Bedienung:** Terminal: `strom intake rodokmen.ged`. Das Einlesen eines Stammbaums in die App beschreibt
  [A2](A2-loading-a-family-tree.md).
- **Gilt seit:** Forschung 1.0.0
- **Ab Forschung 1.30.0:**
  - jede Angabe hat eine Herkunft (aus dem Stammbaum, vom Menschen, aus der Forschung). Eine Angabe aus dem Stammbaum
    ändert der Agent nur mit einem zitierten Eintrag, sonst schlägt er vor; bei einer Angabe des Menschen schlägt er
    nur vor. Der Wert aus dem Stammbaum bleibt gespeichert, und zurücksetzen darf ihn nur der Mensch
    (`strom event revert`, `strom person revert`) ([S6.3](S6-tree-from-another-program.md#S6.3)). Ein Wert aus einer
    Datei der App Strom, den seit der Übernahme niemand geändert hat, stammt aus dem eigenen Stammbaum des Menschen:
    geschützt wie eine Angabe des Menschen, gilt aber nicht als vom Menschen bestätigt;
  - Programm-IDs (`_UID`, `EXID`, `_FSFTID` …) bleiben erhalten: derselbe Stammbaum, erneut übernommen, fügt niemanden
    zweimal hinzu; eine nur möglicherweise identische Person wird nicht verbunden, und das Ergebnis nennt sie
    (`candidates`); was nicht übernommen wurde, zählt das Ergebnis (`notTaken`)
    ([S6.8](S6-tree-from-another-program.md#S6.8));
  - eine Datei in Windows-1250 oder Windows-1252 („ANSI“) wird mit den richtigen Buchstaben gelesen;
  - die Quelle des Stammbaums hat keine Seite (`PAGE`): jede Angabe nennt ihre Zeile aus dem Stammbaum;
  - eine früher angelegte Forschung wird nach der Aktualisierung einmal gekennzeichnet (`strom fixes undo origins`
    nimmt das zurück).
- **Ab Forschung 1.32.0:**
  - ein Stammbaum aus der Strom-App ergibt aus einer JSON-Datei und aus GEDCOM dasselbe. Übernommen werden auch ein
    gemeinsames Ereignis mehrerer Personen mit der Rolle jeder Person ([A10.1](A10-shared-events.md#A10.1)), die
    eigenen Ereignisse **Patenschaft** und **Trauzeuge**, benannt in der Sprache der Forschung (aus einer GEDCOM-Datei ab Forschung 1.34.0, vorher nach dem TYPE der Datei in der Sprache, in der die App lief), mit Verweis auf die
    Taufe oder Heirat ([A10.5.1](A10-shared-events.md#A10.5.1)), Paten, Zeugen, Amtspersonen und die Hebamme bei
    Ereignissen der Person (mit einer Person verknüpft und nur namentlich), Trauzeugen und weitere Ereignisse des
    Paares mit Beteiligten und Notiz. Die Forschung hält sie bei jeder Angabe und gibt sie der App zurück, wie sie
    kamen;
  - aus einer JSON-Datei werden auch Todesursache und Alter beim Tod übernommen, die Adresse von Geburt und Tod,
    Adresse und Alter bei der Heirat, das Verhältnis des Kindes zu jedem Elternteil, Scheidung und Trennung mit
    Datum, die Notiz des Paares, das Alter einer Person bei einer gemeinsamen Volkszählung, eine Familie nur eines
    Elternteils und der Ehename. Platzhalterpersonen („?“) werden ausgelassen;
  - die Notiz eines Ereignisses wird ganz übernommen. Die Notiz einer Person und Familie aus dem Stammbaum des
    Menschen wird nicht auf 500 Zeichen gekürzt; die Grenze von 500 Zeichen gilt für Notizen, die die Forschung und
    der Agent schreiben;
  - die `ROLE` eines Beteiligten nach GEDCOM 7 wird auch in der Datei eines anderen Programms gelesen;
  - eine Hebamme geht in die App als **Anwesend** mit der Notiz „Hebamme“.
- **Ab Forschung 1.36.0:** in der Datei für die Strom-App hat jede Zitation eines Stammbaums ohne eigene Fundstelle
  ihre eigene Zeile aus dem Stammbaum als Seite (`PAGE`), sodass die App bei jeder Zitation ihre Zeile zeigt. Ein
  Verweis, den ein Import oder ein Abgleich geschrieben hat („I1 BIRT“, „BIRT DATE PLAC“, „family“), und eine Zitation
  ohne Zeile bekommen keine `PAGE`. Die Zeile bleibt auch in `DATA` › `TEXT`. Ein Stammbaum, den die App unverändert
  zurückgibt, ist keine Änderung des Benutzers, und nichts wird doppelt zitiert; eine in der App geänderte Zeile ist
  eine Änderung des Benutzers wie bei jeder Quelle.
- **Ab Forschung 1.49.0:** aus dem Stammbaum eines anderen Programms wird auch übernommen, was an den Quellenangaben
  steht:
  - jede Quellenangabe mit einer Notiz, einer Transkription oder einer Datei ist eine eigene Quelle bei derselben
    Angabe: die Notiz wörtlich, die Transkription mit dem Vermerk „Aus einem fremden Stammbaum, nicht geprüft“. Sie
    ist ein Hinweis, kein gelesener Eintrag;
  - die Bilder und Dokumente, die der Stammbaum nennt, werden nicht von selbst gelesen. Übernommen werden sie erst,
    wenn der Mensch den aufgeführten Ordnern zustimmt; der Agent kann nicht für ihn antworten. Genommen werden nur
    Bilder und PDFs nach ihrem Inhalt, nicht über einen Verweis, aus dem Netz oder aus den Ordnern des Stammbaums.
    Eine Frage enthält höchstens 12 Ordner, der Rest kommt beim nächsten Mal an die Reihe;
  - was nicht gefunden wurde und wo es mehrere Dateien gleichen Namens gibt, führt die Forschung auf und rät nicht.
    Ein neuer Lauf nimmt nur, was fehlt.

  **Bedienung:** Terminal: `strom input files I…` (was der Stammbaum nennt), `--notes` (nur Notizen und
  Transkriptionen, auch bei einem früher übernommenen Stammbaum), `--take` (Bilder und Dokumente nach der Zustimmung),
  `--folder "<Ordner>"` (nach dem Namen auch hier suchen, wenn die Pfade auf einen anderen Computer führen).

<!-- zdroj 1.49.0: research:3dcfabf6 src/core/citedfiles.ts (planCited, foldersOf FOLDERS_ASKED 12, lookFor) · strom help input files · assets/lang/cs.json cited.text, ui.intake.cited* · dirigent:spec/214 -->
<!-- zdroj: research:src/core/import.ts hlavička ("as LEADS", oursByRefn), source kind family-tree form authored :113-117, status lead :294 · research:src/commands/intake.ts --no-import · research:assets/method/intake.md krok 5 · research:94d75934 src/core/import.ts (soubor aplikace Strom → origin user + tree), src/core/model.ts ValueOrigin.tree · 1.32.0: research:ac489205 src/core/import.ts importStromJson (godparent/weddingWitness → EVEN v jazyce výzkumu s roleAt, participants, partnerships[].participants, shareId/shareRole), src/core/roles.ts, src/gedcom/export.ts (porodní bába RELA Present + poznámka), celá poznámka události · research:f8eb2032 Note.whole, makeNote 500, factDetails, partnersAges, childRelation · research:01125661 appNobody, appMarriedName, appUnionFacts, appLooseFamilies · research:CHANGELOG 1.32.0 „Events shared in the Strom app“ · src/core/live.ts BRIDGE_FEATURES event.share · dirigent:prace/1113-vyzkum-085-json, 1113-vyzkum-json-intake-uplny, 1113-vyzkum-json-intake-drobnosti Výsledek · 1.34.0: research:aa0d53d5 src/core/import.ts gedRoleEventLabel (B6) · 1.36.0: research:519951b3 src/gedcom/export.ts stromPage (family-tree: PAGE = locator citace, ne treePointer), citation where (DATA TEXT i vedle PAGE), src/core/sourcefields.ts treePointer · test/cli/origin-ids.test.ts · CHANGELOG.cs.md 1.36.0 -->

<a id="R11.3.1"></a>
### R11.3.1 Hypothesen aus einem für die Forschung erweiterten Stammbaum

Ein für weitere Forschung erweiterter Stammbaum trägt die offenen Hypothesen, die seine Familien außerhalb des
Stammbaums verbinden würden: das Geschenk der Strom-App mit der Wahl **Erweitert – auch Personen außerhalb des
Stammbaums für weitere Forschung** ([A7.9.7](A7-book-pages-and-export.md#A7.9.7)) oder
`strom export gedcom --person … --extended` einer anderen Forschung ([S11.8.1](S11-protecting-living-people.md#S11.8.1)).
`strom intake` übernimmt sie als offene Hypothesen der Forschung über die Personen, wie sie gekommen sind.

- **Prüft der Code:**
  - nur aus einer GEDCOM-Datei, die nicht zu dieser Forschung gehört (sie hat nicht ihr `_STROM_TREE`); eine Datei der
    eigenen Forschung hat deren Arbeit schon;
  - die Hypothesen liest er aus den Marken `_STROM_EDGE` und `_STROM_ISLAND` (Verbindungen nach der Nummer, die die
    Datei einer Person gibt, `REFN`) und aus den Notizen der Spur in cs, en, de und pl;
  - eine Hypothese geht um die Personen der Datei, die ihre Marke oder Notiz tragen, und um die Personen, mit denen ihre
    Marken sie verbinden; nur um die, die die Übernahme angelegt hat. Eine Hypothese ohne eine solche Person wird nicht
    angelegt;
  - Frage und Versionen kommen aus der Notiz der Hypothese (mindestens zwei Versionen). Sonst die Frage „Verbindung der
    Familie außerhalb des Stammbaums zu {wer} (Hypothese H… der Datei)“ und die Versionen „A – die Familie gehört dort
    in den Stammbaum“ (oder die einzige Version aus der Datei) und „B – sie gehört nicht dorthin“, in der Sprache der
    Forschung;
  - die Notiz der Hypothese: „Übernommen aus dem Stammbaum {Datei} (dessen Hypothese H…).“ und die weiteren Zeilen der
    Notiz der Spur;
  - eine Frage länger als 300 Zeichen und eine Version länger als 500 Zeichen werden nach ganzen Zeichen (auch Emoji)
    mit „…“ gekürzt; der ganze Text kommt in die Notiz der Hypothese;
  - eine Hypothese, die die Forschung schon hat (dieselbe Frage über dieselben Personen), wird nicht noch einmal
    angelegt;
  - eine Notiz einer Person, die nur die Spur einer übernommenen Hypothese ist (oder einer, die die Forschung schon
    hat), wird nicht bei der Person gespeichert. Eine Notiz mit eigenen Worten neben der Spur bleibt Notiz der Person;
  - eine Hypothese, die sich auch nach dem Kürzen nicht anlegen lässt, wird übersprungen. Die Übernahme der Personen
    geht weiter, ihre Notizen bleiben bei den Personen und die Ausgabe sagt es;
  - das Ergebnis führt die Marken `_STROM_EDGE` und `_STROM_ISLAND` nicht mehr unter dem Nicht-Übernommenen.
- **Grenzen:** eine Verbindung zu einer geschützten lebenden Person trägt die Datei nur als Notiz bei den Personen der
  Familie, ohne Nummer. Die Familie kommt als Familie außerhalb des Stammbaums
  ([R10.4](R10-people-and-hypotheses.md#R10.4)) und die Hypothese geht nur um sie; die Frage nennt die Person, wie die
  Datei sie schreibt (zum Beispiel „K. H.“). Die Nummer dieser Person trägt die Datei nicht, also verbindet die
  Hypothese nicht mit ihr.
- **Ausgabe:** „Offene Forschungshypothesen, die er enthielt, übernommen: H0007, H0008“ (Nummern in dieser Forschung);
  „Nicht übernommene Hypothesen der Datei (als Notizen der Personen behalten): H3“ (Nummern in der Datei). `--json` hat
  bei der Eingabe `hypotheses` und `hypothesesSkipped` (die Nummer in der Datei und der Grund).
- **Bedienung:** Terminal: `strom intake horakovi.ged`.
- **Gilt seit:** Forschung 1.41.0

<!-- zdroj: research:c1d7c608, d626a5d1 src/core/importtrace.ts readTrace (HEADS/ISLANDS/VERSIONS/JOINS ze všech LABELS, _STROM_EDGE/_STROM_ISLAND _HYPO _JOIN, notes jen čistá stopa), planTrace (subject = people + joins přes REFN, otázka z hlavy nebo import.trace.question, ≥ 2 verze jinak A import.trace.yes / B import.trace.no, clipText 300/500, note import.trace.note + celé texty, have: foldText otázky a stejný subject → taken, validateRecord → skipped), takeTrace (jen osoby založené, state open, try/catch), fileNumber · src/core/text.ts clipText (grafémy, „…“) · src/core/import.ts (treeId !== tree.config.id, traceNote vynechá poznámku stopy, OWN_TAGS_READ _STROM_EDGE/_STROM_ISLAND) · src/commands/intake.ts (ui.intake.hypotheses, ui.intake.hypotheses.skipped, --json inputs[].hypotheses, hypothesesSkipped), help intake · assets/lang/cs.json import.trace.*, ui.intake.hypotheses* · test/cli/import-trace.test.ts · dirigent:spec/163 U2 · dirigent:prace/1203-vyzkum-163-u2, 1203-vyzkum-163-u2-opravy › Výsledek -->

<a id="R11.4"></a>
## R11.4 Ein Stapel aus der App

Einen Ordner, eine ZIP-Datei oder eine Schachtel Dokumente, aus der App gesendet, nimmt die Forschung als einen
Stapel an. Der Agent sortiert ihn dann nach Aufgaben.

- **Prüft der Code:**
  - ein Stapel wird geschlossen, wenn die App meldet, dass er vollständig ist, oder einen Tag nach der letzten Datei
    (ein Stapel vom Telefon eine Stunde nach dem letzten Foto, [S5.4](S5-phone.md#S5.4));
  - dann werden daraus Aufgaben Unterlagen zu je etwa 25 Dateien, nach den Ordnern, in denen die Dateien kamen. Im
    Strom-Archiv warten die Aufgaben zurückgestellt;
  - die Dateien eines Stapels werden als Originale im gemeinsamen Medienspeicher gespeichert, nicht in der Historie
    des Stammbaums. Was der Agent daraus nicht erfasst, bleibt privat;
  - eine als nicht zugehörig markierte Datei (`--as unrelated`) braucht einen Grund. Sie wird übersprungen, und nichts
    daraus wird erfasst.
- **Nur Methodik:**
  - der Agent sieht zuerst günstig alle Dateien der Aufgabe durch (Vorschauen im Raster) und ordnet jede gleich ein:
    Eintrag (Quelle), Dokument, Foto, nicht zugehörig, und wem sie gehört. Gründlich liest er nur, was zu den
    Personen der Forschung gehört;
  - über eine lebende Person wurde bis Forschung 1.36.0 nichts erfasst, die Datei wurde nur eingeordnet. Ab 1.37.0
    wird das Material einer lebenden Person eingeordnet und erfasst wie bei jeder anderen; der Schutz lebender
    Personen gehört zum Export ([S11.4](S11-protecting-living-people.md#S11.4));
  - die Scans eines Buches (viele nummerierte Bilder) werden nicht Datei für Datei gelesen: sie werden als Buch
    erfasst, und die Einträge werden daraus gelesen wie aus jedem Buch ([R8](R8-reading-scans.md));
  - die Aufgabe wird geschlossen, wenn jede ihrer Dateien eingeordnet ist; ein weiterer Teil des Stapels ist eine
    eigene Aufgabe.
- **Warum:**
  - einen Tag nach der letzten Datei: die App sendet die Dateien einzeln. Ein Stapel, von dem niemand gesagt hat, dass
    er vollständig ist, wird mit dem geschlossen, was kam, damit nichts länger wartet; ein Tag ohne weitere Datei
    heißt, dass das Senden vorbei ist. Die Seite auf dem Telefon wird leicht geschlossen, ohne den Stapel zu
    übergeben, deshalb genügt dort eine Stunde;
  - 25 Dateien: eine Aufgabe Unterlagen liest eine Sitzung des Agenten, und etwa 25 Dateien passen hinein;
  - der Pfad einer Datei im Stapel sagt viel (`Babička/Dopisy/1946.jpg`); was nicht zur Familie gehört, soll nicht in
    den Stammbaum gelangen (Methodik).
- **Bedienung:** Terminal: `strom input batch` (Stapel und wie viel eingeordnet ist), `strom input sort I… --as
  source|document|photo|unrelated --person P…`. App: **Materialien hinzufügen…** im Menü der Forschung.
- **Gilt seit:** Forschung 1.12.0; Stapel vom Telefon 1.18.0
- **Ab Forschung 1.36.0:** Aufgaben zum Sortieren entstehen nur bei eingeschaltetem `intake.auto` oder wenn ein
  Mensch um das Sortieren des Stapels bittet; sonst wird der Stapel ohne Aufgaben geschlossen, und die Dateien warten
  unsortiert in den Materialien ([R11.6](#R11.6)).
- **Ab Forschung 1.37.0:** eine aus der Strom-App gesendete Datei (aus einem Stapel, auch Material einer Person),
  die im Stammbaum der App noch keine Stelle hat und die `strom input sort` als Eintrag, Dokument oder Foto von
  Personen einordnet, bekommt eine Stelle bei ihnen: zwei Partner einer Partnerschaft bei der Partnerschaft, sonst
  bei jeder Person. Die App zeigt sie dann bei der Person, nicht nur im Fenster **Materialien**. Keine Stelle bekommt
  eine Datei, die im Stammbaum eine Stelle hat oder deren Stelle in der App entfernt wurde, eine verborgene, eine
  nicht zugehörige, eigenes Material der Forschung, auch nicht bei einer daraus entfernten Person.

<!-- zdroj: 1.37.0: research:ce89202a src/commands/intake.ts input sort (MediaLink, pořadí za posledním souborem místa; pár u FAM, jinak u INDI; --json placed; bez místa: má místo nebo odebrané, skrytý, unrelated, vlastní, odebraná osoba) · assets/method/intake.md „Someone living: sort and record as anyone.“ · CHANGELOG.cs.md 1.37.0 „Materiál z aplikace zařazený do stromu“ -->
<!-- zdroj: research:src/core/batches.ts hlavička, BATCH_TASK_FILES=25 (od v1.12.0), BATCH_IDLE_MS, PHONE_BATCH_IDLE_MS (od v1.18.0) · research:src/commands/intake.ts input batch done (--idle), input sort (unrelated --reason) · research:assets/method/intake.md "A batch from the Strom app" -->

<a id="R11.5"></a>
## R11.5 Material der Forschung und Dateien des Stammbaums aus der App

Jede Datei, die die Forschung hält, ist ein Materialeintrag (`I…`): eine zu einer Person gesendete Datei, eine Datei
eines Stapels, eine Datei aus dem Terminal und eine Datei des Stammbaums aus der Strom-App. Der Eintrag hat Titel,
Art und Datum, die Personen, zu denen er gehört, und bei einer Datei des Stammbaums auch ihre Stellen im Stammbaum
der App.

- Die Art ist `photo`, `document`, `record` oder `other` (in der App **Foto**, **Dokument**, **Urkunde**,
  **Sonstiges**). Die Forschung merkt sich, wer den Titel gab: ein Mensch (App, Terminal) oder die Forschung.
- Eine ausgeblendete Datei (`unrelated`, `duplicate`, ohne Grund) bleibt mit ihrem Original in der Forschung und
  lässt sich wieder zeigen.
- **Prüft der Code:**
  - Ausblenden, Entfernen aus dem Stammbaum oder Zurücknehmen eines Schreibens löscht keine Datei: Original und
    Eintrag bleiben. Löschen kann nur `strom input delete` mit Zustimmung des Menschen ([R11.5.6](#R11.5.6));
  - eine Änderung von Titel, Art und Datum einer Datei außerhalb des Stammbaums schreibt die Forschung sofort. Bei
    einer Datei des Stammbaums erscheint die Änderung in der App mit dem nächsten Laden des Stammbaums;
  - die Forschung lehnt die ganze Änderung ab, wenn sie eine der Dateien nicht kennt oder einen Wert nicht lesen kann
    ([R11.5.2](#R11.5.2)).
- **Grenzen:** Einträge mit Stellen im Stammbaum sind im Stammbaumschema 3 (ab der Forschung 1.35.0). Der Übergang
  überschreibt nichts; ein älteres `strom` öffnet einen Stammbaum im Schema 3 nicht. Material in der App beschreibt
  [A3.5](A3-evidence-in-the-app.md#A3.5).
- **Bedienung:** Terminal: `strom input list`, `strom input show I…` (wo die Datei ist und was aus ihr entstand),
  `strom input edit`, `strom input assign`, `strom input hide`, `strom input unskip`, `strom input delete`,
  `strom material`. App: das Fenster **Materialien**.
- **Gilt seit:** Forschung 1.35.0

<!-- zdroj: research:0cc2cfca src/commands/intake.ts input delete · research:2aeeb228 src/core/model.ts SCHEMA_VERSION 3, Input (origin, working, orient, titled, materialKind, families, links), MEDIA_ORIGINS, LINK_TYPES, MATERIAL_KINDS, LINK_RETRACTIONS, HIDE_REASONS · src/core/material.ts hideMaterial, unhideMaterial, editMaterial, MATERIAL_MOST_EDIT, MATERIAL_TITLE_MAX · research:c9a4b614 CHANGELOG.cs.md 1.35.0 · help input, material -->

<a id="R11.5.1"></a>
### R11.5.1 Dateien des Stammbaums aus der App

Die Forschung 1.35.0 hält auch die Porträts, Paarfotos und Anhänge des Stammbaums aus der Strom-App. Sie speichert
jede Datei einmal, nach ihrem Inhalt, und merkt sich ihre Stellen im Stammbaum: Anhang oder Porträt einer Person,
Anhang oder Foto eines Paares, Datei eines Ereignisses, Beleg einer Quelle.

- Eine Datei, deren Original früher kam (`PUT /media`), erkennt die Forschung am Fingerabdruck des Originals; sonst
  am Fingerabdruck der gesendeten Bytes. Die verkleinerte Kopie, die die App zeigt, speichert sie unverändert neben
  dem Original.
- Ein neues Porträt ersetzt das alte: das alte bleibt als ältere Version (die Stelle mit dem Grund `replaced`
  zurückgezogen).
- Ein Eintrag ist **im Stammbaum**, solange er mindestens eine Stelle hat, die nicht zurückgezogen ist.
- **Prüft der Code:**
  - ein Entfernen in der App schreibt die Forschung nur, wenn das Schreiben alle Dateien des Stammbaums trägt
    (`media=app`), und nur gegen das, was die App mit ihren Dateien bekommen hat. Was ein anderes Fenster hinzufügte,
    entfernt sie nicht;
  - eine entfernte Datei bleibt im Material, ausgeblendet mit dem Grund **Aus dem Stammbaum entfernt**. Wieder
    gezeigt, bekommt sie die Stellen zurück, die ihr das letzte Schreiben nahm;
  - `strom sync undo I…` stellt auch die Stellen wieder her, die das Schreiben entfernte;
  - an die App geht eine Datei nach ihrem Fingerabdruck zurück (`GET /tree.ged?images=ref&media=app`), nur Dateien
    mit einer Stelle im Stammbaum. Der Ausschnitt eines Porträts im ursprünglichen Foto geht nicht zurück, das
    Porträt schon ([S8.3](S8-where-the-data-are.md#S8.3)).
- **Grenzen:** eine Forschung, die die Dateien des Stammbaums nicht hält (bis 1.34), tut nichts davon; die App zählt
  Fotos und Anhänge dann als nur im Browser ([S8.4](S8-where-the-data-are.md#S8.4)).
- **Bedienung:** App: Schreiben des Stammbaums ([S2](S2-edits-from-the-app.md)), **Aus dem Stammbaum entfernen…** und
  **Wiederherstellen** im Fenster **Materialien**; Terminal: `strom sync undo I…`, `strom input unskip I…`.
- **Gilt seit:** Forschung 1.35.0

<!-- zdroj: research:2aeeb228 · src/core/appmedia.ts (hlavička: soubor jednou podle otisku, keepBytes, MediaReader) · src/core/treemedia.ts (návrat GET /tree.ged?images=ref&media=app, POST /images, GET /image/<sha>) · research:91ab6230 (odebrání jen se všemi soubory, proti základu media=app, sync undo, restoreTakenOff) · research:d5e99375, 815bc90d, 7d7628eb · src/core/material.ts unhideMaterial (spec 102 M3) · dirigent:spec/108-kde-se-co-uklada K2.3 (photoSource se nevrací) -->

<a id="R11.5.2"></a>
### R11.5.2 Titel, Art, Datum und Personen aus dem Terminal

Titel, Art und Datum einer Datei setzt `strom input edit`, die Personen `strom input assign`. Beides gilt für Material
der Forschung und für Dateien des Stammbaums aus der App; die App bekommt sie mit der nächsten Stammbaumdatei.

- `strom input edit I… --title … --kind photo|document|record|other --date …`: höchstens 500 Dateien, ein Titel
  höchstens 200 Zeichen, ein Datum wie in GEDCOM (`1932`, `ABT 1930`, `12 MAY 1932`); `""` entfernt den Wert. Die
  Antwort nennt, was jede Datei vorher hatte (`was`): dieselbe Änderung mit diesen Werten nimmt sie zurück. Mehr
  Dateien mit `--files-from`.
- `strom input assign` fügt Personen von Dateien oder ganzen Stapeln (`--batch`) hinzu (`--add P…`) oder entfernt
  sie (`--remove P…`). Bei einer Datei des Stammbaums ist eine hinzugefügte Person eine neue Stelle: in der App ein
  Anhang der Person.
- `strom input hide I… --why unrelated|duplicate` blendet eine Datei aus; `strom input unskip I…` zeigt sie wieder.
- **Prüft der Code:** alles oder nichts: eine unbekannte Datei, ein zu langer Titel, eine unlesbare Art oder ein
  unlesbares Datum, und nichts wird geschrieben. `--dry-run` zeigt nur, was sich ändern würde.
- **Bedienung:** Terminal, siehe oben. Dasselbe tut das Fenster **Materialien** in der App über die Brücke.
- **Gilt seit:** Forschung 1.20.0 (`strom input assign`, `hide`, `unskip`); 1.35.0: `strom input edit`, Stellen der
  Dateien des Stammbaums

<!-- zdroj: research:a7df632d src/commands/intake.ts input edit, assign, hide, unskip · src/core/material.ts checkEdit, editMaterial, MATERIAL_MOST_EDIT=500, MATERIAL_TITLE_MAX=200, assignMaterial (místo u souboru stromu, spec 102 M4) · research:cc709045 příklady v helpu · help input edit, input assign, input hide -->

<a id="R11.5.3"></a>
### R11.5.3 Material sortieren: `strom material sort`

`strom material sort` lässt die Leser der Forschung die Dateien des Materials lesen. Zu jeder Datei schlagen sie
Titel, Datum, Art und Verknüpfungen zu Personen, Paaren, deren Ereignissen und Quellen des Stammbaums vor, mit
Begründung und Sicherheit. In die Forschung wird nichts geschrieben.

- Der Vorschlag ist neben der Forschung gespeichert (`strom material show <id>`). Was ein Mensch davon annimmt, wird
  als seines geschrieben: in der App oder mit `strom input edit`.
- `--text` ist, was ein Mensch über die Dateien weiß; die Leser richten sich danach, wo die Dateien nichts anderes
  sagen.
- `--queue` stellt das Sortieren nur in die Warteschlange; `strom material cancel <id>` hält es an.
- **Prüft der Code:**
  - höchstens 50 Dateien und 2000 Zeichen Text; aus einem PDF die ersten 10 Seiten. Eine Datei, die kein Leser
    öffnet, beurteilt er nach Name, Pfad und Notizen;
  - er schlägt nie einen Titel, eine Art oder ein Datum vor, die ein Mensch gab, eine Verknüpfung, die ein Mensch gab
    oder entfernte, noch eine ID, die die Forschung nicht hat. Weder ein Porträt noch ein Paarfoto schlägt er vor;
  - bezahlte Lesungen beginnen erst nach der Zustimmung eines Menschen: im eigenen Terminal (Enter ist nein) oder in
    einem Systemfenster. Ist niemand zu fragen, endet der Befehl mit Code 4. Der Agent antwortet nie für den Menschen;
  - ein Sortieren aus der App startet die Brücke nur mit ihrer eigenen Signatur, und die gilt einmal. Ein Eintrag,
    der sich nur als Sortieren aus der App ausgibt, startet nie;
  - in der Warteschlange warten höchstens 3 Sortierungen.
- **Ab Forschung 1.35.0:**
  - eine Textdatei (.txt, .md, .markdown, .text oder der Typ text/plain oder markdown) liest der Leser als Text und
    beurteilt sie nach dem, was sie sagt: höchstens die ersten 20 000 Zeichen. Bei einer längeren weiß der Leser,
    dass er nur den Anfang bekam und wie groß die Datei ist. Text in UTF-8 oder, mit Byte-Order-Mark, in UTF-16;
    sonst wird er als windows-1252 gelesen;
  - während des Sortierens sagt `strom material show`, wie viele Dateien die Leser schon beurteilt haben („N of M
    files done“); die App zeigt daraus „k von n“;
  - bei einem fertigen Sortieren hat jede Datei ohne Vorschlag einen Grund: der Leser sagte nichts zu ihr, die Datei
    hat schon alles Vorgeschlagene, der Vorschlag ließ sich nicht verwenden, der Agent hat die Datei ausgelassen,
    oder die Datei ließ sich nicht lesen (mit dem Ergebnis des Lesers). Was der Leser über die Datei schrieb, steht
    beim Grund.
  - eine Datei, die offensichtlich nicht die Familie betrifft (ein Bildschirmfoto, eine Quittung, eine versehentlich
    geschickte Datei), markiert der Leser mit `unrelated: yes`, mit Begründung und Sicherheit. Die Anweisung an den
    Leser: nur eine Datei offensichtlich außerhalb der Familie, nie eine Datei, die er nur nicht zuordnen kann. Die
    Forschung schlägt für eine solche Datei keinen Titel, kein Datum, keine Art und keine Verknüpfung vor (was der
    Leser trotzdem schrieb, verwirft sie). `strom material show` schreibt bei ihr „unrelated (not of the family)“.
    Die Forschung blendet die Datei nie von selbst aus und löscht sie nie; ausblenden kann sie nur ein Mensch: in der
    App ([A3.5.9](A3-evidence-in-the-app.md#A3.5.9)), im Terminal `strom input hide I… --why unrelated`;
  - der Leser darf auch sagen, welche der gesendeten Dateien die Rückseite eines anderen Fotos oder einer anderen
    Seite ist (Verknüpfung `back` auf die `I…` einer Datei, die derselbe Leser bekam: eine Rückseite zu einer
    Vorderseite, nie die Rückseite einer Rückseite und nie eine Textdatei) und welches Bild das Porträt einer Person
    ist (Verknüpfung `portrait` auf eine `P…`; nur ein Bild, kein Porträt, das der Mensch entfernt hat, und keine
    Datei, die schon das Porträt ist);
  - mehr als 50 Dateien lässt nur die App sortieren, als Lauf in Stapeln ([R11.5.5](#R11.5.5)).
- **Grenzen:** nur eine Forschung mit Agent: das Strom-Archiv und eine Forschung, die auf einen Agenten wartet,
  sortieren kein Material.
- **Bedienung:** Terminal: `strom material sort I… [--text …] [--queue]`, `strom material show`, `strom material
  cancel`; App: **Mit dem Agenten sortieren…** ([A3.5.8](A3-evidence-in-the-app.md#A3.5.8)).
- **Gilt seit:** Forschung 1.35.0
- **Ab Forschung 1.37.0 (Sortieren ohne Nachfrage):** die Einstellung `sort.confirm`:
  - `ask` (Standard): die Zustimmung des Menschen zu den bezahlten Lesungen vor jedem Sortieren, wie bisher;
  - `no`: `strom material sort` sortiert sofort, wenn der Mensch darum bittet, und sagt, dass nicht gefragt wurde
    (in `--json` `confirm: "no"`). Nie von selbst; ein Lauf, den niemand beobachtet, fragt weiter (und endet ohne
    Menschen mit Code 4);
  - `no` setzt nur der Mensch in seinem eigenen Terminal: `strom config set` fragt ihn („Dateien des Materials von
    Lesern der Forschung sofort sortieren, wenn darum gebeten wird, ohne Rückfrage zu den bezahlten Lesungen? …“).
    Ein Agent oder ein Befehl ohne sein Terminal bekommt Code 4, und nichts ändert sich. Für eine Forschung setzt es
    auch die Strom-App auf diesem Computer nach einer Bestätigung in ihrem Dialog; das Protokoll der Brücke sagt es in
    einer Zeile. Zurück auf `ask` setzen oder aufheben kann es jeder, auch die Strom-App
    ([S4.4.13](S4-research-from-the-app.md#S4.4.13));
  - mit `--for-tree` gilt es für diese Forschung, sonst für diesen Computer. Die Grenzen des Sortierens ändern sich
    nicht.
- **Ab Forschung 1.38.0 (übernommener Vorschlag):** eine Datei wird einmal sortiert.
  - **Prüft der Code:** eine Datei, die alles hat, was ihr das letzte fertige Sortieren vorgeschlagen hat (Titel, Art
    und Datum wie vorgeschlagen, alle vorgeschlagenen Personen), ist erledigt (`left` mit dem Grund `accepted`) und
    wird beim nächsten Mal nicht gesendet, auch wenn der Vorschlag keine Person hatte. Ein Vorschlag nur mit einer
    Partnerschaft, einem Ereignis, einer Quelle oder einer Rückseite gilt nie von selbst als übernommen; ein
    Vorschlag „betrifft nicht die Familie“ ist übernommen, wenn die Datei ausgeblendet ist;
  - das wird beim Lesen aus den Aufzeichnungen der Sortierungen berechnet; nichts wird geschrieben, und es gilt auch
    für früher angenommene Dateien. Ein Annehmen mit Änderung (anderer Titel) wird nicht von selbst erkannt; das sagt
    die App;
  - was ein Mensch in der App Strom über einen Vorschlag entschieden hat (angenommen, abgelehnt, zurückgenommen),
    speichert die Forschung bei der Aufzeichnung des Sortierens (`decided`), in die Forschung nichts. Eine solche
    Datei ist erledigt (`accepted`, `refused`), bis ein späteres Sortieren zu ihr etwas vorschlägt
    ([A3.5.19](A3-evidence-in-the-app.md#A3.5.19)).

- **Ab einer Forschung neuer als 1.46.0:** ein Lesen eines Fotos kann auch die Rahmen der Personen und Häuser darauf
  vorschlagen.
  - `strom material sort I… --what data,regions`: `data` sind Titel, Datum, Art und Verknüpfungen (auch mit einem
    Haus), `regions` die Rahmen auf Fotos. Ohne `--what` geht es um `data`, bei eingeschalteter Einstellung
    `regions.auto` um beides.
  - Kleine Köpfe auf einem großen Gruppenfoto werden noch einmal in Ausschnitten gesucht. Eine Person schlägt der
    Leser nur danach vor, wen das Foto betrifft, nie nach dem Gesicht.
  - Ein Foto, auf dem schon gesucht wurde, wird ohne Anforderung nicht erneut durchgesehen.
  - `strom material show` zeigt auch die vorgeschlagenen Rahmen.
<!-- zdroj: research:acb5d1ce src/core/sort.ts SORT_MOST_FILES=50, SORT_TEXT_MAX=2000, SORT_QUEUE_MAX=3, SORT_PDF_PAGES=10, SORT_FILES_PER_READING=10, typy vazeb person/family/event/source · research:0cc2cfca src/core/sort.ts SORT_LINK_TYPES back, portrait · research:d667304d (souhlas člověka, exit 4) · research:2978645b, 19e525e5, 5b76fb43 (podpis mostu APP_SORT_FROM, platí jednou) · src/commands/material.ts · help material sort · research:ae866bb7 src/core/sort.ts SORT_TEXT_FILE_MAX=20_000, SORT_TEXT_TYPES, isTextFile, textOfFile (UTF-8 / UTF-16 BOM, jinak windows-1252; cut), řádek „read as text (only its first … characters: the file is … KB)“, unproposedOf (nothing-said, nothing-new, dropped, left-out, reader-failed + outcome; said) · src/commands/material.ts filesDone (+ group.length po čtenáři), show „N of M files done“, „no proposal: why (outcome)“ · research:f36b3941 (ve vydání 1.35.0) src/core/sort.ts pokyn čtenáři „unrelated: yes“ (jen soubor zjevně mimo rodinu, nikdy jen nezařazený), YES, keptProposals (unrelated: jen why a sure, ostatní dropped „unrelated“) · src/commands/material.ts show „· unrelated (not of the family)“ · src/core/live.ts GET /material/sort/<id> unrelated?: true („the person hides it, never strom“) · CHANGELOG.md 1.35.0 · 1.37.0: research:5520e0ac src/core/config.ts sort.confirm (ask | no, --for-tree), requireHumanYes, assets/lang/cs.json ui.consent.sort.confirm, src/commands/material.ts (no: třídí hned, confirm no v --json; STROM_NONINTERACTIVE se ptá), src/core/live.ts /status sort, POST /settings/sort (403 sort.raise) · CHANGELOG.cs.md 1.37.0 · dirigent:spec/102 U8 · 1.38.0: research:c673ac14 src/core/material.ts LEFT_WHY (accepted, refused), leftBySorts (decided, unproposed, takenOver; pozdější návrh sundá), takenOver (title, kind, date, osoby; bez osoby taky; unrelated → skipped; jen svazek, událost, pramen, rub ne) · src/core/sort.ts decided · test/cli/material-accepted.test.ts · CHANGELOG.cs.md 1.38.0 (deba1692) · dirigent:spec/147 K1, K2 · research:f07d1fb2 · dirigent:spec/199 -->

<a id="R11.5.4"></a>
### R11.5.4 Material über die Brücke

Das Fenster **Materialien** in der App liest und ändert Material über die Brücke der Forschung. Jede Änderung ist
derselbe Befehl wie im Terminal, mit denselben Grenzen.

| Brücke | Was sie tut | Befehl |
|---|---|---|
| `GET /material` | Dateien mit Titel, Art, Datum, Personen, bei Dateien des Stammbaums Stellen und bei jeder die Verwendung; die Datei einer Quelle (`uses.of`), was der Agent nicht zugeordnet hat (`left`), gleicher Inhalt (`sameAs`) | |
| `GET /material/<I…>/uses` | Ausschnitte, Quellen und Aufgaben, die die Datei verwenden | |
| `POST /material/assign` | Personen von Dateien | `strom input assign` |
| `POST /material/hide` | ausblenden und wieder zeigen (bei einer entfernten Datei des Stammbaums mit Stellen) | `strom input hide`, `unskip` |
| `POST /material/edit` | Titel, Art und Datum, 1–500 Dateien | `strom input edit` |
| `POST /material/save` | Titel, Art, Datum und Personen vieler Dateien in einem Schreibvorgang, 1–500 Dateien (Forschung neuer als 1.46.0) | `strom input save` |
| `POST /material/sort` | Sortieren von 1–50 Dateien; Fortschritt `GET /material/sort/<id>`, Abbrechen `…/cancel` | `strom material sort` |
| `POST /material/sort` (51–1 500) | ein Lauf in Stapeln ([R11.5.5](#R11.5.5)); Fortschritt `GET /material/sort/<run-…>`, Abbrechen `…/<run-…>/cancel` | |
| `POST /material/sort/<id>/decided` | was ein Mensch über die Vorschläge eines fertigen Sortierens oder Laufs entschieden hat: `accepted`, `refused`, `open` (zurückgenommen); nur aus der App Strom | |
| `POST /material/delete` | 1–500 Dateien endgültig löschen: zuerst `dryRun` (Liste und Bestätigung), dann mit der Bestätigung | `strom input delete` |

- Die Forschung meldet, was sie kann, in `/status.features`: `media.app`, `material.links`, `material.edit`,
  `material.save`, `material.uses` und `material.sort` (nur wo ein Agent ist). Ohne sie verhält sich die App wie mit
  einer älteren Forschung.
- **Ab Forschung 1.35.0:** auch `material.sourceOf`, `material.left`, `material.sameAs`, `material.sortRun` und
  `material.delete`. Das Löschen lehnt eine geänderte Liste ab (`material.delete-changed` mit der neuen Liste), eine
  fehlende oder alte Bestätigung (`material.body`) und ein Schreiben, das nicht aus der App kam.
- **Ab Forschung 1.38.0:** auch `material.accepted` und `material.decided` (nur wo ein Agent ist). `GET /material`
  gibt dann bei einer erledigten Datei `left` auch mit dem Grund `accepted` oder `refused` zurück,
  `GET /material/sort/<id>` auch die Entscheidungen (`decided`). Eine Entscheidung wird abgelehnt bei unbekanntem
  Sortieren (`sort.none`), bei einem Sortieren, das noch nicht fertig ist (`sort.state`), bei einer Datei, die nicht
  zum Sortieren gehört, oder einem anderen Stand (`material.body`) und bei einem Schreiben, das nicht aus der App kam
  (`app.only`). Auch `material.houses`: `GET /material` und `GET /material/<I…>/uses` geben bei einer Datei, die
  Material eines Hauses ist, `houses` mit einer Liste der Häuser (`id` A… und `key`, dieselben wie in der Zeile des
  Hauses in `GET /houses`). Ein zurückgenommenes Haus und der Eintrag eines Ortes stehen nicht in der Liste; eine
  Datei ohne Haus hat kein Feld `houses`. Danach zeigt die App das Haus in **Wo verwendet**
  ([A3.5.3](A3-evidence-in-the-app.md#A3.5.3)).
- **Ab einer Forschung neuer als 1.46.0:** `POST /material/sort` und das Abschließen eines Stapels nehmen auch `what`
  (`data`, `regions`) an. `POST /material/save` schreibt auch Häuser und Rahmen: eine Datei ganz oder gar nicht. Die
  genaue Umkehrung eines Schreibens ist innerhalb von zwei Tagen möglich; was inzwischen ein Mensch geändert hat,
  bleibt. Die Forschung meldet das als `material.sort.what`, `batch.what` und `material.save.regions`.
- **Prüft der Code:** eine Änderung ist ganz oder gar nicht; eine beschäftigte Forschung antwortet, dass sie nichts
  geändert hat. Sortieren lehnt sie ab ohne Agent, mit aufgebrauchtem Leselimit, mit voller Warteschlange und wenn
  der Agent gerade nicht arbeiten kann.
- **Bedienung:** App: das Fenster **Materialien**, bei laufender Brücke
  ([S1.1](S1-connecting-app-and-research.md#S1.1)).
- **Gilt seit:** Forschung 1.35.0

<!-- zdroj: research:0cc2cfca src/core/live.ts (GET /material uses.of, left {at, sort, why, said}, sameAs; POST /material/sort run 51–1500, GET/POST /material/sort/<run-…>[/cancel]; POST /material/delete dryRun → impacts + confirm, chyby material.delete-changed, material.body, material.file, material.readonly, material.busy, app.only; BRIDGE_FEATURES material.sourceOf, left, sameAs, sortRun, delete) · research:src/core/live.ts:134-160 (GET /material, /material/<I…>/uses, POST /material/assign|hide|edit|sort, chyby material.body|date|file|readonly|busy) · src/core/live-sort.ts (sort.none, sort.limit, sort.queue, sort.not-ready) · research:a7df632d, 87376d11, 7754968e · 1.38.0: research:c673ac14 src/core/live-sort.ts decided (403 app.only, 404 sort.none, 400 material.body, 409 sort.state), src/core/live.ts BRIDGE_FEATURES material.accepted, material.decided, AGENT_FEATURES material.decided, doc GET /material left why accepted|refused · dirigent:spec/147 K2 · research:c29010f7 src/core/houses.ts houseRefs (keyOfHouse, bez retracted a h.town), src/core/material.ts Input.houses, src/core/live.ts BRIDGE_FEATURES material.houses, test/cli/houses-bridge.test.ts · CHANGELOG.cs.md 1.38.0 · research:f07d1fb2 -->

<a id="R11.5.5"></a>
### R11.5.5 Ein Lauf des Sortierens aus der App

Die App kann 51 bis 1 500 Dateien als einen Lauf (`run-…`) sortieren lassen. Die Forschung teilt ihn in Stapel zu 50
und sortiert sie nacheinander, solange die Brücke läuft. Der Vorschlag jedes fertigen Stapels ist sofort da.

- Jeder Stapel ist ein eigenes Sortieren mit eigenem Vorschlag; er trägt, zu welchem Lauf er gehört und der
  wievielte er ist.
- In der Warteschlange (höchstens 3 Sortierungen) zählt ein Lauf als eines.
- **Lesungen der App:** der erste Stapel wird gezählt, wenn die Forschung den Lauf annimmt; die weiteren, wenn sie
  starten. Lässt das Leselimit der App einen Stapel nicht zu, wartet der Lauf und versucht es von selbst erneut
  (`material.sort-waiting`).
- Ein Stapel, der scheitert, hält die weiteren Stapel nicht an. `strom material show run-…` sagt den Stand des
  Laufs, wie viele Dateien fertig sind, und seine Stapel. `strom material cancel run-…` hält den Stapel in Arbeit
  an, bricht die wartenden ab und behält die fertigen mit ihren Vorschlägen.
- **Prüft der Code:** einen Lauf startet nur die App über die Brücke; ein Agent startet nie einen Lauf, und
  `strom material sort` aus dem Terminal nimmt höchstens 50 Dateien ([R11.5.3](#R11.5.3)).
- **Grenzen:** nur eine Forschung mit Agent und mit `material.sortRun` ([R11.5.4](#R11.5.4)); eine ältere Forschung
  nimmt von der App einen Stapel.
- **Bedienung:** App: **Mit dem Agenten sortieren…** ([A3.5.12](A3-evidence-in-the-app.md#A3.5.12)); Terminal:
  `strom material show run-…`, `strom material cancel run-…`.
- **Gilt seit:** Forschung 1.35.0

<!-- zdroj: research:0cc2cfca src/core/sort.ts SORT_RUN_MOST_FILES=1500, SORT_QUEUE_MAX=3 (běh jako jedna položka), run/part/parts, první dávka započtená při přijetí, další při startu podle read.app, jinak čeká a zkusí znovu; selhaná dávka nezastaví další · src/core/live-sort.ts, src/core/live.ts POST /material/sort (51–1500 → 202 {state queued, run}), GET /material/sort/<run-…>, POST …/<run-…>/cancel · src/commands/material.ts show run-… („N of M files done“, dávky), cancel run-…, material.sort-waiting · CHANGELOG.md 1.35.0 -->

<a id="R11.5.6"></a>
### R11.5.6 Endgültig löschen: `strom input delete`

`strom input delete I…` löscht Dateien des Materials endgültig. Das darf nur ein Mensch: im Terminal mit seiner
Zustimmung oder in der App über **Endgültig löschen…** ([A3.5.16](A3-evidence-in-the-app.md#A3.5.16)).

- Bei jeder Datei wird ihr Eintrag zurückgenommen, mit ihren Stellen im Stammbaum der App. Eine Quelle, die aus ihr
  entstand, behält Text und Zitate, nur ohne die Verknüpfung zur Datei. Eine Aufgabe, die die Datei hält, lässt sie
  los; eine Aufgabe ohne weitere Dateien wird aufgegeben.
- Der Inhalt der Datei (Original, Arbeitskopie, Vorschauen) verschwindet nur, wenn keine andere Datei der Forschung
  und keine andere Forschung auf diesem Computer denselben Inhalt hat. Dann verschwinden auch Bilder von Quellen
  mit demselben Inhalt und ihre Ausschnitte; eine Quelle verliert das Bild, nie ihren Text.
- `--dry-run` sagt alles, Datei für Datei (`--json`: `impacts`). Viele Dateien: `--files-from <Datei>` (eine ID je
  Zeile, `-` ist die Standardeingabe).
- `strom input show I…` sagt bei einer gelöschten Datei, dass der Mensch sie endgültig gelöscht hat; `strom input
  list` zeigt sie nicht. Derselbe Inhalt, erneut gebracht, ist neues Material.
- **Prüft der Code:**
  - alles oder nichts: eine Datei, die die Forschung nicht hat, und es wird nichts gelöscht; höchstens 500 Dateien;
  - ohne `--dry-run` sagt der Mensch ja in seinem eigenen Terminal (Enter ist nein), sonst in einem Fenster des
    Systems; ist niemand zu fragen, endet der Befehl mit Code 4;
  - ein Agent führt ihn nie aus und bietet ihn nie an; mit der Bestätigung der App wird er abgelehnt
    (`material.agent`);
  - die Bestätigung der App gilt nur für die Liste, die der Mensch in der App sah, und höchstens 15 Minuten. Eine
    geänderte Liste (`material.delete-changed`) oder eine alte Bestätigung löscht nichts;
  - lässt sich eine andere Forschung auf diesem Computer nicht lesen (die eines neueren `strom`), bleibt der Inhalt
    gespeichert.
- **Grenzen:** in der App Strom lässt es sich nicht rückgängig machen; eine Datei bleibt nur in einer Sicherung
  (`strom backup`) oder einem Paket, das vorher entstand. Die Geschichte der Forschung behält den Eintrag.
- **Ab Forschung 1.36.0:** eine Stammbaumdatei (ein importiertes GEDCOM, die JSON-Datei der App) wird genauso
  gelöscht. Entstand aus ihr eine Quelle und gilt diese noch, endet der Befehl (`material.source-live`): die Datei
  lässt sich nur zusammen mit dieser Quelle löschen, `--retract-sources S…`. Zuerst wird die Quelle gelöscht, wie
  bei `strom source retract` ([R3.10](R3-verification-and-citation.md#R3.10)); für beides genügt ein Ja, und alles
  wird mit einem Commit geschrieben. Die Quelle lässt sich danach wiederherstellen, aber ohne die Datei.
- **Bedienung:** Terminal: `strom input delete I… [--dry-run] [--files-from …] [--retract-sources S…]`; App:
  **Endgültig löschen…** über die Brücke (`POST /material/delete`, [R11.5.4](#R11.5.4)).
- **Gilt seit:** Forschung 1.35.0

<!-- zdroj: research:0cc2cfca src/commands/intake.ts input delete (popis, --files-from, skrytý --confirm, isAgent → material.agent, checkDeleteConfirm → material.delete-changed, material.body, souhlas člověka, exit 4) · src/core/materialdelete.ts (hlavička: historie drží záznam, bajty jen v záloze nebo balíčku; DELETE_MOST_FILES=MATERIAL_MOST_EDIT=500, DELETE_CONFIRM_MS 15 min; nečitelný jiný výzkum → nic se nesmaže) · input show („deleted for good“), input list bez smazaných · CHANGELOG.md 1.35.0 · 1.36.0: e6bbfb40 src/commands/intake.ts input delete (--retract-sources, material.source-live, jeden commit), ui.input.delete.retracted · src/core/live.ts POST /material/delete {files, confirm, sources} -->

<a id="R11.6"></a>
## R11.6 Gesendete Dateien geht der Agent erst nach dem Einschalten durch

Eine an die Forschung gesendete Datei startet nicht von selbst die Arbeit des Agenten. Sie wird gespeichert und wartet
unsortiert in den Materialien, bis ein Mensch um das Sortieren bittet oder in den Einstellungen der Forschung
einschaltet, dass der Agent gesendete Dateien selbst durchgeht (`intake.auto`).

- **Prüft der Code:**
  - `intake.auto` ist standardmäßig aus, auch in früher angelegten Forschungen; nichts wird umgewandelt und nichts
    gefragt;
  - aus: ein geschlossener Stapel (App, Telefon, Schließen einen Tag nach der letzten Datei) legt keine Aufgaben zum
    Sortieren an. Eine Aufgabe entsteht auch nicht bei einer einzelnen Datei aus der App (Material einer Person, Scan
    einer Quelle, Original eines Porträts oder Fotos einer Verbindung aus dem Eintrag des Stammbaums,
    [S8.3](S8-where-the-data-are.md#S8.3)), bei einer erneut gesendeten Datei mit einer weiteren Person oder Notiz,
    bei einer erneut gezeigten Datei, bei einer ergänzten Unterlage und auch nicht bei Dateien von `strom intake`;
  - ein: wie bisher. Ein Stapel gibt Aufgaben zum Sortieren zu je etwa 25 Dateien, die in der Warteschlange vorne
    stehen ([R11.4](#R11.4)), eine Datei ihre Aufgabe Unterlagen ([R11.1](#R11.1)), ein Scan einer Quelle eine
    Aufgabe zum Lesen;
  - eine Aufgabe entsteht immer aus einer ausdrücklichen Handlung eines Menschen: **Mit dem Agenten sortieren…**
    ([R11.5.3](#R11.5.3)), `--sort`, eine Datei als Antwort auf eine wartende Aufgabe
    ([R6.7.1](R6-awaiting-action.md#R6.7.1)), **Dokument lesen…** und auch ein Text (`strom intake --text`), den ein
    Mensch sagt;
  - einschalten darf nur ein Mensch: im Terminal, im Menü oder in der Strom-App. Dem Agenten wird das Einschalten
    abgelehnt. Ausschalten darf jeder. Aufgaben zum Sortieren, die schon entstanden sind, bleiben nach dem Ausschalten;
  - die Einstellung gilt für eine Forschung (`--for-tree`) oder für alle Forschungen auf dem Computer.
- **Warum:** das Sortieren verbraucht das KI-Abonnement und ändert den Stammbaum (es ordnet Dateien Personen zu,
  benennt sie, legt Quellen an). Das bloße Hochladen einer Datei darf keine KI-Arbeit starten; Dokumente der Familie
  brauchen die Zustimmung eines Menschen.
- **In der App:** der Schalter in den Einstellungen der Forschung ([S4.4.11](S4-research-from-the-app.md#S4.4.11)),
  das Ende des Sendens eines Stapels und **Material senden…** ([A3.5](A3-evidence-in-the-app.md#A3.5)).
- **Ab einer Forschung neuer als 1.46.0:** sind `intake.auto` und `regions.auto` eingeschaltet, sind das Einordnen und
  die Suche nach Personen und Häusern auf Fotos eine Aufgabe, höchstens zu je 12 Dateien. Für einen einzelnen Stapel
  bestimmt es `strom input batch done <Stapel> --what …`.
- **Bedienung:** Terminal: `strom config set intake.auto on|off --for-tree`; Menü **Einstellungen** → „An die
  Forschung gesendete Dateien sieht der Agent selbst durch: aus“; `strom intake <Dateien> --sort` (die Dateien geht
  der Agent sofort durch); Menü **Unterlagen der Familie** fragt „Vom Agenten durchsehen lassen (Aufgaben für den
  Agenten, verbraucht das KI-Abonnement)?“ (Standard nein); `strom input batch done <Stapel> --sort` (einen ohne
  Aufgaben geschlossenen Stapel sortieren). Brücke: `POST /intake {auto}`, `POST /batch/<id>/done` mit `sort`.
- **Gilt seit:** Forschung 1.36.0

<!-- zdroj: research:da86bbe7, 90f33705 src/core/config.ts:400 intake.auto (tree: true, off|on, výchozí off), :962 intakeAuto · src/commands/setup.ts:1311, :1655-1673 intakeDecision (requireHuman, STROM_FOR_APP bez agenta, off kdokoli) · src/commands/intake.ts:202-225 (--sort, --text vždy úkol), :829-848 input batch done --sort/--no-sort · src/cli/menu-research.ts:110-125 (ui.intake.sort.ask, výchozí ne; ui.intake.done.waits) · src/cli/menu-settings.ts:98, :247-250 · src/core/live.ts:6693 POST /intake, BRIDGE_FEATURES intake.auto · cs.json ui.settings.intake(.about, .on, .off), ui.intake.sort.ask, ui.intake.done.waits · CHANGELOG.cs.md 1.36.0 · dirigent:spec/130 K1.1–K1.3, K2.1, K3.1, K4.1, rozhodnutí 21. 11. · app:docs/ZADANI_VYZKUM_trideni-davek.md (Most, Doplněk K1.3) · app:strings.ts read.menu (položka menu s „…“, titulek read.title bez) · dirigent:prace/1122-app-nalezy-330 · research:f07d1fb2 -->

<a id="R11.7"></a>
## R11.7 Material zu einer Personenliste

Die Strom-App kann einen Scan zu einer ganzen Personenliste senden (ein Zählungsbogen, eine Matrikelseite), nicht zu
einer Person ([A3.5.18](A3-evidence-in-the-app.md#A3.5.18)). Die Forschung speichert die Liste so, wie sie kam, und
der Agent ordnet die Namen aus dem Scan zuerst den Personen der Liste zu.

- **Prüft der Code:**
  - die App sendet zuerst die Liste (Name, Art: fest, automatisch oder Arbeitsliste, Regel, Nummern der Personen in
    der Forschung, wie viele Personen die Forschung nicht kennt, Zeit), und jede Datei verweist auf sie. Die Brücke
    hält die Liste, bis eine Datei sie verwendet; erneutes Senden derselben Liste ersetzt sie. Eine Datei, die auf
    eine Liste verweist, die die Forschung nicht hat, lehnt die Brücke ab, und die App sendet die Liste erneut;
  - die Unterlage behält die Liste so, wie sie gesendet wurde: sie wird in die Forschung geschrieben
    (`notes/lists/`, im Verlauf) und ändert sich nicht mehr;
  - eine Liste bis 50 Personen: alle ihre Personen sind Personen der Unterlage. Eine längere Liste ist nur benannt;
    das Verzeichnis ihrer Personen steht in der Datei der Liste, und der Agent sucht sie selbst heraus
    (`strom person show P…`);
  - die Aufgabe der Unterlage, wenn sie entsteht ([R11.6](#R11.6)), heißt nach der Liste. Der Auftrag des Agenten
    nennt die Liste (Name, Art, Regel, Zahl der Personen, wie viele die Forschung noch nicht hat, Datum des Sendens)
    und sagt, dass jeder gelesene Name zuerst den Personen der Liste zugeordnet und nur ein Name, der keiner von
    ihnen entspricht, im ganzen Stammbaum gesucht wird (`strom find "<Name>" --type person`);
  - ein zu einer Liste gesendeter Scan einer Quelle bleibt ein Bild der Quelle und behält die Liste ebenso; die
    Aufgabe, ihn zu lesen, hat unter den Personen, die sie betrifft, die Personen der Liste (bis 50);
  - eine Liste hat höchstens 100 000 Personen und 2 MB; sonst lehnt die Brücke die Liste ab;
  - im Strom-Archiv wird die Liste nur beim Material gespeichert, sonst nichts.
- **Bedienung:** App: **Material senden…** → **Betrifft** → Liste ([A3.5.18](A3-evidence-in-the-app.md#A3.5.18)).
  Terminal: `strom input show I…` zeigt die Zeile der Liste (Name, Zahl der Personen, wie viele die Forschung nicht
  hat, Regel, Datei).
- **Gilt seit:** Forschung 1.37.0 (Scan einer Quelle zu einer Liste ebenfalls 1.37.0)

<!-- zdroj: research:de5f709d src/core/lists.ts (LIST_ID, LIST_PEOPLE 50, LIST_MAX 100 000, LIST_BODY_MAX 2 MB, .strom/lists/<id>.json, notes/lists/<hash>.json, takeList), src/core/live.ts PUT <token>/lists/<id> (list.bad-body 400, list.large 413), X-Strom-List-Ref, media.no-list 404, BRIDGE_FEATURES media.list, src/brief/brief.ts listLine, src/commands/intake.ts (řádek list v input show, --list), src/core/model.ts Input.list · 5f429022 (soubor seznamu jako zapsaná operace, i v archivu) · 778846e6 scanLists (media.list.source: sken pramene, osoby seznamu do 50 v about úkolu, „match each name you read on it to them first … strom find --type person“) · CHANGELOG.md 1.37.0 „Material sent to a list of people“ · dirigent:spec/137 K2.2, K2.4, K2.5 · app:docs/ZADANI_VYZKUM_material-seznam.md (Odpověď výzkumu) -->

<a id="R11.8"></a>
## R11.8 Eine Aufgabe mit der Anweisung des Menschen

Der Mensch kann dem Agenten eine Aufgabe in eigenen Worten geben, mit den Materialien der Forschung, die sie betrifft,
oder ohne sie: zum Beispiel
`strom task add "Die Zeichnung des Stammbaums der Horáks verarbeiten, die Personen im Stammbaum ergänzen" --material I0003`.
Das ist der Auftrag einer Aufgabe, keine Änderung der Methode oder der Berechtigungen. Die Aufgabe kommt in der
Warteschlange nach vorn, und der Agent ergänzt an ihr nur ([R11.8.1](#R11.8.1)).

- **Prüft der Code:**
  - die Anweisung hat höchstens 2 000 Zeichen und darf nicht leer sein; der Text der Aufgabe ist ihre erste Zeile
    (höchstens 120 Zeichen);
  - Materialien sind nur Materialeinträge der Forschung `I…`, höchstens 100, jeder einmal; auch eine Datei, deren
    Sortiervorschlag schon übernommen wurde. Einen ausgeblendeten, gelöschten oder unbekannten Eintrag und eine
    Stammbaumdatei lehnt die Forschung ab;
  - eine Aufgabe mit Materialien hat die Ebene Unterlagen, ohne sie die Ebene Suche; die Art der Arbeit
    **Anweisungen** (`instruction`);
  - mit einer Anweisung werden Ebene, Ort, Grund und Bedingung der erledigten Aufgabe nicht angegeben (`--level`,
    `--where`, `--why`, `--done-when`); die Forschung lehnt sie ab;
  - die Anweisung gehört dem Menschen: innerhalb einer Sitzung des Agenten nimmt die Forschung sie nicht an. Auch das
    Strom-Archiv und eine Forschung, die auf den Agenten wartet, nehmen sie nicht an;
  - **Warteschlange:** Aufgaben mit Anweisung bilden einen Block vorn, vor den übrigen Aufgaben mit der Wahl
    **sofort**; innerhalb des Blocks geht die früher gegebene Anweisung zuerst. Die Aufgabe, an der der Agent
    arbeitet, wird nicht unterbrochen. Eine große Aufgabe hält den Platz vorn über mehrere Sitzungen, bis sie erledigt
    ist oder bis der Mensch sie verschiebt (`strom task order`, [R2.3.1](R2-lines-and-queue.md#R2.3.1)). Bei mehreren
    Linien gehört die Aufgabe keiner von ihnen, und der erste freie Lauf nimmt sie. Eine Aufgabe mit Anweisung
    wartet nie außerhalb der Warteschlange, auch nicht, wenn ihre Art der Arbeit ausgeschaltet ist
    ([R2.2](R2-lines-and-queue.md#R2.2)).
- **Nur Methodik:**
  - die Sitzung bekommt die Anweisung als zitierten Text des Menschen mit einer Regel darüber: es ist der Auftrag
    einer Aufgabe. Archive, Websites, Konnektoren und Zustimmungen bleiben dem Menschen, die Einstellungen der
    Forschung ändert der Agent nicht;
  - jede angehängte Datei liest der Agent, eine große in Teilen; eine große Auswahl darf er auf mehrere Sitzungen
    aufteilen, die Aufgabe bleibt eine. Material aus dem gemeinsamen Medienspeicher liest er nur über dessen Ansicht,
    nie über einen Pfad;
  - was die Anweisung will und nicht geht (löschen, Belegtes ändern, ein Archiv ohne Erlaubnis, ein unklarer
    Auftrag), tut der Agent nicht: er sagt es in der Zusammenfassung der Sitzung oder stellt eine Frage, die auf
    Bearbeitung wartet ([R6](R6-awaiting-action.md));
  - Spuren aus dem Material legen Aufgaben zum Nachschlagen und Verknüpfen an; die Zusammenfassung schreibt er in der
    Sprache der Forschung.
- **Bedienung:** Terminal: `strom task add "<Anweisung>" --instruction`, `--material I…` (wiederholt, allein bedeutet
  es eine Anweisung), `strom task list --kind instruction`, `strom task show T…` (Anweisung, Materialien, Zustand,
  Rücknahme und was die Aufgabe geändert hat). App: **Aufgabe für den Agenten…**
  ([S4.9](S4-research-from-the-app.md#S4.9)).
- **Gilt seit:** Forschung 1.42.0

<!-- zdroj: research:7520279b src/core/instruction.ts (INSTRUCTION_MAX 2000, MATERIALS 100, what první řádek 120, intake/locate, task.instruction, task.material, task.agent, task.session) · src/commands/tasks.ts add --instruction, --material, show · src/core/queue.ts ownTurn :119–121, instructed :433–435 · src/core/taskkind.ts instruction · assets/method/instruction.md („The person's instruction“, „The work“) · f000f024, 40ae3cd8 (pohled médií, nikdy cesta) · strom help task add, task list · CHANGELOG.cs.md 1.42.0 „Úkol vlastními slovy“ · dirigent:spec/173 K2.1, V1–V3, V7, V8 -->

<a id="R11.8.1"></a>
### R11.8.1 Nur ergänzen

Der Agent fügt bei einer Aufgabe mit Anweisung der Forschung nur hinzu. Nichts, was die Forschung vor der Anweisung
hatte, ändert er, zieht er zurück oder führt er weg. Das prüft der Code bei jedem Schreiben, welchen Befehl der Agent
auch verwendet; die Methodik sagt, was statt des Überschreibens einzutragen ist.

- **Prüft der Code:** bei einem Eintrag, der vor der Anweisung bestand (Person, Familie, Quelle, Ort, Hypothese,
  Widerspruch, Materialeintrag, Haus…), lehnt die Forschung ab:
  - das Zurückziehen oder Zusammenführen eines Eintrags oder einer Angabe;
  - die Änderung von Datum, Ort oder Wert einer Angabe, die ihn schon hat, und das Entfernen eines Zitats;
  - das Entfernen oder Überschreiben eines Namens und die Änderung eines bekannten Geschlechts;
  - das Entfernen eines Partners oder Kindes aus einer Familie und die Änderung einer bekannten Beziehung des Kindes
    zur Familie;
  - das Entfernen einer Notiz.

  Erlaubt ist: ein leeres Datum oder einen leeren Ort ergänzen, einen Namen hinzufügen (eine andere Schreibweise,
  einen Geburtsnamen, einen Spitznamen), eine Angabe, ein Zitat, eine Notiz, ein Kind, eine Familie und eine Person
  hinzufügen und aus einer unbekannten Beziehung des Kindes eine bekannte machen. Was die Aufgabe selbst hinzugefügt
  hat, darf sie selbst ändern und auch zurückziehen, nur solange es inzwischen niemand anderes geschrieben hat (der
  Mensch, ein Senden aus der App, eine andere Sitzung).
- **Nur Methodik (statt Überschreiben):**
  - eine Person aus dem Material ist eine neue Person des Stammbaums mit Zitat. Eine Zeichnung eines Stammbaums ist
    eine Quelle der Art Stammbaum (Sekundärinformation, [R11.3](#R11.3)); Angaben nur aus einem Stammbaum, einem
    Brief oder einer Erinnerung sind eine Spur;
  - dieselbe Person, belegt durch mehr als den Namen, führt der Agent mit der Person der Forschung zusammen (die neue
    in die bestehende); bei Unsicherheit trägt er eine Hypothese ein;
  - ein anders geschriebener Name ist ein weiterer Name der Person;
  - ein anderes Datum, ein anderer Ort oder Wert ist eine weitere Angabe derselben Art als Spur mit dem Zitat des
    Materials und ein Widerspruch, der beide Angaben nennt (in der App **Alternativen**);
  - ein anderer Elternteil oder Ehepartner ist eine Hypothese, nie eine Änderung der Familie; ein anderer Name eines
    Ortes ist ein Name des Ortes mit Zitat, kein neuer Ort.
- **Bedienung:** nur für den Agenten; in der App der Satz unter der Anweisung ([S4.9.1](S4-research-from-the-app.md#S4.9.1)).
- **Gilt seit:** Forschung 1.42.0
- **Ab Forschung 1.43.0:** eine Angabe oder einen Eintrag, der falsch aussieht, darf die Aufgabe zurückziehen, wenn
  der Mensch dazu Ja gesagt hat ([R11.8.3](#R11.8.3)).

<!-- zdroj: research:7520279b, 4614407f, 4c379ef6, 4b8a3344 src/core/addonly.ts (GUARDED person, family, source, repository, recordset, place, search, conflict, hypothesis, input, media, house; Tree.put, putMany; original: vlastní zápisy úkolu, dokud nikdo jiný nezapsal) · assets/method/instruction.md „Only add“ (family-tree --form authored --information secondary, --status lead, person merge <ours> <new>, name add, conflict add, hypothesis add) · dirigent:spec/173 V6 -->

<a id="R11.8.2"></a>
### R11.8.2 Änderungen einer Aufgabe zurücknehmen: `strom task undo`

Die Änderungen einer Aufgabe mit Anweisung nimmt nur der Mensch zurück, und nur ganz. Ohne `--yes` zeigt die
Forschung eine Vorschau: was zurückkehrt, was zurückgezogen wird, welche Aufgaben verworfen werden und was der
Rücknahme im Weg steht.

- **Prüft der Code:**
  - jeder Eintrag, den die Sitzungen der Aufgabe geschrieben haben, kehrt in den Stand vor dem ersten Schreiben der
    Aufgabe zurück; was die Aufgabe hinzugefügt hat, wird zurückgezogen (nichts wird gelöscht); Aufgaben, die die
    Aufgabe angelegt hat und die niemand begonnen hat, werden verworfen. Das ist eine Änderung der Historie, und der
    Stand davor bleibt in der Historie als Sicherung; der Weg zurück ist `strom history back <head>`;
  - hat etwas auf den Änderungen der Aufgabe aufgebaut (eine andere Sitzung, der Mensch, ein Senden aus der
    Strom-App hat dieselben Einträge geändert oder nennt, was die Aufgabe hinzugefügt hat), lehnt die Forschung die
    Rücknahme ganz ab und gibt jede solche Änderung aus, wer sie gemacht hat und wann (beim Menschen „von Hand in der
    Strom-App“ oder „von Hand im Terminal“). Die Zeit der Änderung ist die Ortszeit des Computers (z. B.
    „2026-12-07 14:32“), wie sie die App zeigt. Nichts wird halb zurückgenommen. Schreibvorgänge von Aufgaben, die
    schon zurückgenommen wurden, stehen der Rücknahme nicht im Weg;
  - die Forschung lehnt auch eine Aufgabe ab, an der gearbeitet wird, eine Aufgabe, die noch nicht begonnen hat (es
    genügt, sie zu verwerfen), eine schon zurückgenommene Aufgabe („Die Änderungen von T… wurden schon
    zurückgenommen.“) und die Rücknahme, wenn in der Forschung ein nicht geschriebenes Senden aus der App wartet
    (zuerst schreiben oder verwerfen);
  - der Agent nimmt die Änderungen einer Aufgabe nicht zurück; eine zurückgenommene Aufgabe lässt sich neu stellen.
- **Bedienung:** Terminal: `strom task undo T…` (Vorschau), `strom task undo T… --yes`. Ergebnis: „Änderungen von T…
  zurückgenommen: … Der Weg zurück: strom history back …“. App: **Änderungen der Aufgabe zurücknehmen…**
  ([S4.9.4](S4-research-from-the-app.md#S4.9.4)).
- **Gilt seit:** Forschung 1.42.0
- **Forschung neuer als 1.46.0:** derselbe Befehl nimmt auch das übernommene Ergebnis einer übergebenen Aufgabe zurück
  ([R2.5.3](R2-lines-and-queue.md#R2.5.3)).

<!-- zdroj: research:9c8ed4ae src/commands/tasks.ts localAt (čas navázané změny místním časem, dřív UTC bez označení) -->
<!-- zdroj: research:4614407f, 4c379ef6, 72ea02ae src/core/taskundo.ts (UndoCode task.none, running, done, state, unsaved, inbox, blocked; records back/out/drop; blocked[].what, by.via), src/commands/tasks.ts undo (--yes, user-only) · assets/lang/cs.json ui.task.undo.preview, done, by.person.app, by.person.terminal · strom help task undo · CHANGELOG.cs.md 1.42.0 „Úkol vlastními slovy“ · dirigent:spec/173 V5 -->

<a id="R11.8.3"></a>
### R11.8.3 Zurücknehmen nur auf das Ja des Menschen

Eine Aufgabe mit Anweisung ergänzt nur ([R11.8.1](#R11.8.1)). Eine Angabe oder einen Eintrag, den die Forschung hatte
und der falsch aussieht (ein falsch gelesener Name, eine Spalte eines Formulars, die als Angabe genommen wurde), darf
sie nur dann zurückziehen, wenn der Mensch auf die Frage dieser Aufgabe genau dazu Ja gesagt hat.

- **Prüft der Code:**
  - der Agent fragt `strom task wait T… --take-back E… --on "<was falsch aussieht und warum>"`; die Aufgabe wartet
    auf die Antwort des Menschen. Es antwortet nur der Mensch: im Menü `strom` oder in der App über die Brücke
    ([S4.9.6](S4-research-from-the-app.md#S4.9.6)), nie der Agent;
  - Ja ist eine Antwort mit dem Wort Ja und ohne das Wort Nein, in jeder Sprache aus der Liste der Forschung. Nennt
    die Antwort einige der IDs, erlaubt sie nur diese; sonst alle, nach denen die Aufgabe gefragt hat;
  - jede andere oder unklare Antwort erlaubt nichts: der Eintrag bleibt, die Aufgabe sagt es im Abschluss und fragt
    nicht noch einmal;
  - das Erlaubte darf eine weitere Sitzung der Aufgabe nur zurückziehen (nichts wird gelöscht); einen anderen Wert,
    ein Zusammenführen oder sonst etwas nicht. Das prüft dieselbe Kontrolle beim Schreiben wie bei
    [R11.8.1](#R11.8.1);
  - **Was die Aufgabe geändert hat** sagt, was die Antwort erlaubt hat und was nicht.
- **Nur Methodik:** der Agent fragt nur nach dem, was falsch aussieht; inzwischen arbeitet er weiter. Das Zurückziehen
  schreibt er mit `strom event retract E… --reason "…"`.
- **Bedienung:** Terminal: **Was wartet**, Antwort auf die Aufgabe; App: **Ja, zurücknehmen** / **Nein, behalten**
  ([S4.9.6](S4-research-from-the-app.md#S4.9.6)).
- **Gilt seit:** Forschung 1.43.0

<!-- zdroj: research:5dea253d, fbbdd9e8 src/core/takeback.ts (answerWords z assets/terms/answers.json, ano bez slova ne, jmenovaná ID, jinak nic, never asked again), src/core/addonly.ts AddOnly.allowed, asked, takeBackHint, src/cli task wait --take-back, src/core/taskchanges.ts takeBack · assets/method/instruction.md „A fact or a record that looks wrong“ · dirigent:prace/1211-vyzkum-* (D15b, T2759) -->
