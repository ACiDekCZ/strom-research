# Rejstřík čísel

Každé číslo kapitoly a pravidla „Jak Strom funguje“: kde je, od které verze platí, v jakém je stavu a jak se jmenuje
v každém jazyce. Číslo se nikdy nepřečísluje ani znovu nepoužije (viz [MAINTAINING.md](MAINTAINING.md)).
Kontrola: `node scripts/check-numbers.mjs`.

Stav rejstříku: **platí** od 4. 11. 2026 (části R, A a S schválené). Čísla R, A a S jsou trvalá. Řádky ve stavu `plán` nebo
`koncept` se ještě mohou změnit, dokud text není schválený.

Stav: `platí` (od verze ve sloupci Platí od) · `koncept` (napsáno, čeká na schválení) · `plán` (ještě
nenapsáno) · `neplatí od <verze>`.

| Číslo | Soubor | Platí od | Stav | cs | en | de | pl |
|---|---|---|---|---|---|---|---|
| R1 | R1-research-in-brief.md | výzkum 1.0.0 | platí | Výzkum v kostce | The research in brief | Die Forschung im Überblick | Badanie w skrócie |
| R1.1 | R1-research-in-brief.md | výzkum 1.0.0 | platí | Výzkum je záznam, ne rozhovor | The research is a record, not a conversation | Die Forschung ist eine Aufzeichnung, kein Gespräch | Badanie to zapis, nie rozmowa |
| R1.2 | R1-research-in-brief.md | výzkum 1.0.0 | platí | Na čem agent pracuje | What the agent works on | Woran der Agent arbeitet | Nad czym agent pracuje |
| R1.3 | R1-research-in-brief.md | výzkum 1.0.0 | platí | Jak agent pracuje: sezení | How the agent works: sessions | Wie der Agent arbeitet: Sitzungen | Jak agent pracuje: sesje |
| R1.4 | R1-research-in-brief.md | výzkum 1.0.0 | platí | Jak výzkum váží důkazy | How the research weighs evidence | Wie die Forschung Beweise gewichtet | Jak badanie waży dowody |
| R1.5 | R1-research-in-brief.md | výzkum 1.0.0 | platí | Co rozhoduje člověk | What a person decides | Was der Mensch entscheidet | Co rozstrzyga człowiek |
| R1.6 | R1-research-in-brief.md | výzkum 1.0.0 | platí | Výzkum a aplikace Strom | The research and the Strom app | Die Forschung und die Strom-App | Badanie i aplikacja Strom |
| R1.7 | R1-research-in-brief.md | výzkum 1.0.0 | platí | Jak výzkum čte skeny | How the research reads scans | Wie die Forschung Scans liest | Jak badanie czyta skany |
| R1.8 | R1-research-in-brief.md | výzkum 1.28.0 | platí | Jak Strom funguje: `strom doc` | How Strom works: `strom doc` | So funktioniert Strom: `strom doc` | Jak działa Strom: `strom doc` |
| R1.9 | R1-research-in-brief.md | výzkum 1.32.0 | platí | Otázky nad daty stromu: `strom query` | Questions over the tree's data: `strom query` | Fragen an die Daten des Baums: `strom query` | Pytania o dane drzewa: `strom query` |
| R1.9.1 | R1-research-in-brief.md | výzkum 1.32.0 | platí | Vyprávění: `strom query --story` | Stories: `strom query --story` | Erzählungen: `strom query --story` | Opowieści: `strom query --story` |
| R1.9.2 | R1-research-in-brief.md | výzkum 1.32.0 | platí | Vlastní tvary povolání: `strom occupation` | The research's own forms of occupations: `strom occupation` | Eigene Formen von Berufen: `strom occupation` | Własne formy zawodów: `strom occupation` |
| R1.10 | R1-research-in-brief.md | výzkum 1.38.0 | platí | Menu výzkumu v terminálu | The research's menu in the terminal | Das Menü der Forschung im Terminal | Menu badania w terminalu |
| R1.11 | R1-research-in-brief.md | výzkum 1.39.0 | platí | Deník výzkumu: `strom diary` | The research diary: `strom diary` | Forschungstagebuch: `strom diary` | Dziennik badań: `strom diary` |
| R1.12 | R1-research-in-brief.md | výzkum 1.40.0 | platí | Nápověda Stromu v rozhovoru: `strom ask` | Strom's help in a conversation: `strom ask` | Strom-Hilfe im Gespräch: `strom ask` | Pomoc Stromu w rozmowie: `strom ask` |
| R1.13 | R1-research-in-brief.md | výzkum 1.41.0 | platí | Hledání ve výzkumu: `strom find` | Searching the research: `strom find` | Suche in der Forschung: `strom find` | Wyszukiwanie w badaniu: `strom find` |
| R2 | R2-lines-and-queue.md | výzkum 1.0.0 | platí | Linie a fronta | Lines and the queue | Linien und Warteschlange | Linie i kolejka |
| R2.1 | R2-lines-and-queue.md | výzkum 1.0.0 | platí | Linie určuje, co výzkum zkoumá | A line sets what the research investigates | Die Linie bestimmt, was die Forschung untersucht | Linia wyznacza, co badanie bada |
| R2.1.1 | R2-lines-and-queue.md | výzkum 1.0.0 | platí | Druhy linií a meze | Kinds of lines and their limits | Arten von Linien und Grenzen | Rodzaje linii i ograniczenia |
| R2.1.2 | R2-lines-and-queue.md | výzkum 1.8.0 | platí | Pozastavená a ukončená linie | A paused and an ended line | Pausierte und beendete Linie | Linia wstrzymana i zakończona |
| R2.1.3 | R2-lines-and-queue.md | výzkum 1.0.0 | platí | Kdo do linie patří | Who belongs to a line | Wer zu einer Linie gehört | Kto należy do linii |
| R2.1.4 | R2-lines-and-queue.md | výzkum 1.26.0 | platí | Pořadí linií je pořadí práce | The order of the lines is the order of work | Die Reihenfolge der Linien ist die Reihenfolge der Arbeit | Kolejność linii to kolejność pracy |
| R2.1.5 | R2-lines-and-queue.md | výzkum 1.36.0 | platí | Převod úkolů do užší linie | Moving tasks into a narrower line | Aufgaben in eine engere Linie übernehmen | Przeniesienie zadań do węższej linii |
| R2.1.6 | R2-lines-and-queue.md | výzkum 1.49.0 | platí | Co linie potomků sama hledá | What a descendants line looks for by itself | Was eine Linie der Nachkommen selbst sucht | Czego linia potomków szuka sama |
| R2.1.7 | R2-lines-and-queue.md | výzkum 1.49.0, aplikace 3.44.0 | platí | Vlastní poznámka linie | Own note of a line | Eigene Notiz einer Linie | Własna notatka linii |
| R2.2 | R2-lines-and-queue.md | výzkum 1.0.0 | platí | Fronta určuje, který úkol přijde na řadu | The queue sets which task comes next | Die Warteschlange bestimmt, welche Aufgabe an die Reihe kommt | Kolejka wyznacza, które zadanie przychodzi na kolej |
| R2.2.1 | R2-lines-and-queue.md | výzkum 1.0.0 | platí | Strategie fronty | The queue strategy | Strategie der Warteschlange | Strategia kolejki |
| R2.2.2 | R2-lines-and-queue.md | výzkum 1.1.0 | platí | Vyprávění na řadě | A story is due | Erzählung an der Reihe | Opowieść na kolei |
| R2.2.3 | R2-lines-and-queue.md | výzkum 1.9.0 | platí | Úkoly, které čekají mimo frontu | Tasks that wait outside the queue | Aufgaben, die außerhalb der Warteschlange warten | Zadania, które czekają poza kolejką |
| R2.2.4 | R2-lines-and-queue.md | výzkum 1.35.0 | platí | Další úkol téže knihy: `queue.sameBook` | The next task of the same book: `queue.sameBook` | Die nächste Aufgabe desselben Buchs: `queue.sameBook` | Następne zadanie tej samej księgi: `queue.sameBook` |
| R2.2.5 | R2-lines-and-queue.md | výzkum 1.44.0 | platí | Úkoly k přehodnocení po změně stromu | Tasks to reconsider after a change of the tree | Aufgaben zur Überprüfung nach einer Änderung des Baums | Zadania do ponownej oceny po zmianie drzewa |
| R2.3 | R2-lines-and-queue.md | výzkum 1.25.0 | platí | Práce mimo linie | Work off the lines | Arbeit außerhalb der Linien | Praca poza liniami |
| R2.3.1 | R2-lines-and-queue.md | výzkum 1.26.0 | platí | Volba pro jednu větev a jeden úkol | A choice for one branch and one task | Wahl für einen Zweig und eine Aufgabe | Wybór dla jednej gałęzi i jednego zadania |
| R2.3.2 | R2-lines-and-queue.md | výzkum 1.26.0 | platí | Rostoucí větev dostane návrh linie | A growing branch gets a line proposed | Ein wachsender Zweig bekommt einen Vorschlag für eine Linie | Rosnąca gałąź dostaje propozycję linii |
| R2.3.3 | R2-lines-and-queue.md | výzkum 1.44.0 | platí | Návrhy linií: `strom research suggest` | Suggested lines: `strom research suggest` | Vorgeschlagene Linien: `strom research suggest` | Propozycje linii: `strom research suggest` |
| R2.4 | R2-lines-and-queue.md | výzkum 1.26.0 | platí | Proč úkol stojí, kde stojí | Why a task stands where it stands | Warum eine Aufgabe steht, wo sie steht | Dlaczego zadanie stoi tam, gdzie stoi |
| R2.5 | R2-lines-and-queue.md | výzkum novější než 1.46.0, aplikace novější než 3.41.0 | platí | Předání úkolu jinému člověku nebo na jiný počítač | Handing a task over to another person or computer | Übergabe einer Aufgabe an eine andere Person oder einen anderen Computer | Przekazanie zadania innej osobie lub na inny komputer |
| R2.5.1 | R2-lines-and-queue.md | výzkum novější než 1.46.0 | platí | Co se souborem odejde a co zůstane | What goes with the file and what stays | Was mit der Datei mitgeht und was bleibt | Co odejdzie z plikiem, a co zostanie |
| R2.5.2 | R2-lines-and-queue.md | výzkum novější než 1.46.0 | platí | Převzetí výsledku | Taking the result in | Übernahme des Ergebnisses | Przejęcie wyniku |
| R2.5.3 | R2-lines-and-queue.md | výzkum novější než 1.46.0 | platí | Vzít úkol zpět, vrátit převzetí | Taking a task back, undoing the taking in | Aufgabe zurücknehmen, Übernahme rückgängig machen | Cofnięcie przekazania i przejęcia |
| R2.5.4 | R2-lines-and-queue.md | výzkum novější než 1.46.0, aplikace novější než 3.41.0 | platí | Předání, vrácení a přijetí v aplikaci | Handing over, returning and accepting in the app | Übergeben, Zurückgeben und Annehmen in der App | Przekazanie, zwrot i przyjęcie w aplikacji |
| R2.5.5 | R2-lines-and-queue.md | výzkum novější než 1.46.0, aplikace novější než 3.41.0 | platí | Víc úkolů v jednom souboru | Several tasks in one file | Mehrere Aufgaben in einer Datei | Kilka zadań w jednym pliku |
| R2.5.6 | R2-lines-and-queue.md | výzkum novější než 1.46.0, aplikace novější než 3.41.0 | platí | Kdo rozhoduje o výsledku: posouzení agentem a Rozhoduje AI | Who decides a result: the agent's review and The AI decides | Wer über ein Ergebnis entscheidet: Prüfung durch den Agenten und Die KI entscheidet | Kto rozstrzyga o wyniku: ocena agenta i Rozstrzyga AI |
| R3 | R3-verification-and-citation.md | výzkum 1.0.0 | platí | Ověřování a citace | Verification and citation | Prüfung und Zitation | Weryfikacja i cytowanie |
| R3.1 | R3-verification-and-citation.md | výzkum 1.0.0 | platí | Stupně jistoty údaje | Degrees of certainty of a fact | Grade der Sicherheit einer Angabe | Stopnie pewności danej |
| R3.1.1 | R3-verification-and-citation.md | výzkum 1.0.0 | platí | Výchozí stupeň a citace, která ho zvedne | The default degree and the citation that raises it | Standardgrad und die Zitation, die ihn hebt | Stopień domyślny i cytat, który go podnosi |
| R3.2 | R3-verification-and-citation.md | výzkum 1.0.0 | platí | Co kód pustí jako Pravděpodobné a Doložené | What the code lets through as Probable and Proven | Was der Code als Wahrscheinlich und Belegt durchlässt | Co kod przepuszcza jako Prawdopodobne i Udokumentowane |
| R3.2.1 | R3-verification-and-citation.md | výzkum 1.0.0 | platí | Pramen: forma a informace | A source: form and information | Quelle: Form und Information | Źródło: forma i informacja |
| R3.2.2 | R3-verification-and-citation.md | výzkum 1.29.0 | platí | Doložené bez původního záznamu ve starších výzkumech | Proven without the original record in older researches | Belegt ohne ursprünglichen Eintrag in älteren Forschungen | Udokumentowane bez aktu oryginalnego w starszych badaniach |
| R3.3 | R3-verification-and-citation.md | výzkum 1.0.0 | platí | Pramen, nebo vodítko | A source, or a lead | Quelle oder Hinweis | Źródło czy wskazówka |
| R3.4 | R3-verification-and-citation.md | výzkum 1.1.0 | platí | Citace: výřez a přepis | A citation: clip and transcription | Zitation: Ausschnitt und Abschrift | Cytat: wycinek i transkrypcja |
| R3.4.1 | R3-verification-and-citation.md | výzkum 1.29.0, aplikace 3.25.0 | platí | Přepis člověka mění jen člověk | Only a person changes a person's transcription | Die Abschrift eines Menschen ändert nur der Mensch | Transkrypcję człowieka zmienia tylko człowiek |
| R3.4.2 | R3-verification-and-citation.md | výzkum 1.29.0 | platí | Překrývající se výřezy jsou jeden | Overlapping clips are one | Überlappende Ausschnitte sind einer | Nakładające się wycinki są jednym |
| R3.4.3 | R3-verification-and-citation.md | výzkum 1.31.0 | platí | Kde zápis stojí: folio, snímek, signatura | Where the entry stands: folio, image, call number | Wo der Eintrag steht: Folio, Bild, Signatur | Gdzie stoi wpis: folio, skan, sygnatura |
| R3.4.4 | R3-verification-and-citation.md | výzkum 1.31.0 | platí | Rozdělení starých umístění: náhled, zapíše člověk | Splitting older locators: a preview, the person writes it | Ältere Fundstellen aufteilen: Vorschau, der Mensch schreibt | Podział starszych lokalizacji: podgląd, zapisuje człowiek |
| R3.4.5 | R3-verification-and-citation.md | výzkum 1.34.0 | koncept | Pořadí citací údaje a hlavní citace | The order of a fact's citations and the main citation | Reihenfolge der Zitate einer Angabe und Hauptzitat | Kolejność cytatów faktu i cytat główny |
| R3.4.6 | R3-verification-and-citation.md | výzkum 1.34.0 | koncept | Citace odebraná uživatelem | A citation the user removed | Vom Benutzer entferntes Zitat | Cytat usunięty przez użytkownika |
| R3.4.7 | R3-verification-and-citation.md | výzkum 1.45.0 | platí | Pramen vede na snímek svého zápisu | A source leads to the image of its entry | Die Quelle führt zum Bild ihres Eintrags | Źródło prowadzi do skanu swojego wpisu |
| R3.5 | R3-verification-and-citation.md | výzkum 1.0.0 | platí | Slepé druhé čtení | A blind second reading | Blinde zweite Lesung | Ślepy drugi odczyt |
| R3.5.1 | R3-verification-and-citation.md | výzkum 1.12.0, aplikace 3.9.0 | platí | Přepisy a čtení z aplikace | Transcriptions and readings from the app | Abschriften und Lesungen aus der App | Transkrypcje i odczyty z aplikacji |
| R3.5.2 | R3-verification-and-citation.md | výzkum 1.29.0, aplikace 3.25.0 | platí | Kdy pramen přečetl uživatel | When the user has read a source | Wann der Benutzer eine Quelle gelesen hat | Kiedy źródło przeczytał użytkownik |
| R3.5.3 | R3-verification-and-citation.md | výzkum 1.1.0 | platí | Údaje čtené jen jiným modelem: druhé čtení | Facts read only by another model: a second reading | Angaben, die nur ein anderes Modell gelesen hat: zweite Lesung | Dane odczytane tylko przez inny model: drugi odczyt |
| R3.6 | R3-verification-and-citation.md | výzkum 1.0.0 | platí | Negativní hledání | A negative search | Negative Suche | Negatywne wyszukiwanie |
| R3.6.1 | R3-verification-and-citation.md | výzkum 1.36.0 | platí | Pokrytí let kolem data odhadnutého z věku | Years covered around a date estimated from an age | Abgedeckte Jahre um ein aus dem Alter geschätztes Datum | Pokrycie lat wokół daty oszacowanej z wieku |
| R3.7 | R3-verification-and-citation.md | výzkum 1.0.0 | platí | Kdy se agent ptá člověka | When the agent asks a person | Wann der Agent den Menschen fragt | Kiedy agent pyta człowieka |
| R3.8 | R3-verification-and-citation.md | aplikace 3.5.0 | platí | Jak doložení ukazuje aplikace | How the app shows evidence | Wie die App Belege zeigt | Jak udokumentowanie pokazuje aplikacja |
| R3.8.1 | R3-verification-and-citation.md | aplikace 3.5.0 | platí | Úroveň doložení osoby | The documentation level of a person | Belegstufe einer Person | Poziom udokumentowania osoby |
| R3.9 | R3-verification-and-citation.md | výzkum 1.26.0 | platí | Vyprávění drží své prameny | A story keeps its sources | Eine Erzählung behält ihre Quellen | Opowieść zachowuje swoje źródła |
| R3.9.1 | R3-verification-and-citation.md | výzkum 1.0.0 | platí | Co vyprávění tvrdí | What a story claims | Was eine Erzählung behauptet | Co twierdzi opowieść |
| R3.10 | R3-verification-and-citation.md | výzkum 1.36.0 | platí | Smazaný pramen se odvolá | A deleted source is retracted | Eine gelöschte Quelle wird zurückgezogen | Usunięte źródło zostaje wycofane |
| R3.11 | R3-verification-and-citation.md | výzkum 1.37.0 | platí | Náboženství jako údaj | Religion as a fact | Religion als Angabe | Wyznanie jako fakt |
| R4 | R4-places.md | výzkum 1.22.0 | platí | Místa | Places | Orte | Miejsca |
| R4.1 | R4-places.md | výzkum 1.25.0 | platí | Místo dostane polohu, jen když je jisté | A place gets a position only when it is certain | Ein Ort bekommt eine Lage nur, wenn er sicher ist | Miejsce dostaje położenie, tylko gdy jest pewne |
| R4.1.1 | R4-places.md | výzkum 1.25.2 | platí | Stejné jméno, jiné místo | The same name, a different place | Gleicher Name, anderer Ort | Ta sama nazwa, inne miejsce |
| R4.1.2 | R4-places.md | výzkum 1.25.0 | platí | Nedohledané místo se vrátí samo | A place not located comes back by itself | Ein nicht gefundener Ort kommt von selbst zurück | Nieodnalezione miejsce wraca samo |
| R4.2 | R4-places.md | výzkum 1.25.0 | platí | Názvy a příslušnost místa | The names and jurisdiction of a place | Namen und Zugehörigkeit eines Ortes | Nazwy i przynależność miejsca |
| R4.2.1 | R4-places.md | výzkum 1.25.0 | platí | Jak údaje zapisují místo | How facts write a place | Wie Angaben einen Ort schreiben | Jak dane zapisują miejsce |
| R4.3 | R4-places.md | výzkum 1.25.0 | platí | Polohu zadanou člověkem výzkum nemění | The research does not change a position set by a person | Eine vom Menschen eingetragene Lage ändert die Forschung nicht | Położenia wprowadzonego przez człowieka badanie nie zmienia |
| R4.4 | R4-places.md | výzkum 1.25.0 | platí | Fronta míst | The places queue | Warteschlange der Orte | Kolejka miejsc |
| R4.4.1 | R4-places.md | aplikace 3.21.0 | platí | Kdy aplikace hlásí Podezřelou polohu | When the app reports a suspicious location | Wann die App eine verdächtige Position meldet | Kiedy aplikacja zgłasza Podejrzane położenie |
| R4.5 | R4-places.md | výzkum 1.25.0 | platí | Otázky k místům v Čeká na vyřízení | Questions about places in Awaiting action | Fragen zu Orten in Wartet auf Bearbeitung | Pytania o miejsca w Czeka na załatwienie |
| R4.5.1 | R4-places.md | výzkum 1.25.2 | platí | Vrácení kroku | Undoing a step | Rücknahme eines Schritts | Cofnięcie kroku |
| R4.6 | R4-places.md | výzkum 1.24.0 | platí | Místa z jiných výzkumů na tomto počítači | Places from other researches on this computer | Orte aus anderen Forschungen auf diesem Computer | Miejsca z innych badań na tym komputerze |
| R4.7 | R4-places.md | výzkum 1.22.0 | platí | Dějiny míst | Local history | Geschichte der Orte | Historia miejsc |
| R4.7.1 | R4-places.md | výzkum 1.42.0 | platí | Úkoly dějin ve frontě | History tasks in the queue | Geschichtsaufgaben in der Warteschlange | Zadania historii w kolejce |
| R4.7.2 | R4-places.md | výzkum 1.42.0 | platí | Naplánovat, jako první, odložit, zrušit | Plan, first, park, cancel | Planen, als Erstes, zurückstellen, abbrechen | Zaplanować, jako pierwsze, odłożyć, anulować |
| R4.7.3 | R4-places.md | výzkum 1.42.0 | platí | Co výzkum hledá sám: Automaticky, nebo Jen co naplánuji | What the research looks for by itself: Automatically or Only what is planned | Was die Forschung selbst sucht: Automatisch oder Nur Geplantes | Czego badanie szuka samo: Automatycznie czy Tylko zaplanowane |
| R4.7.4 | R4-places.md | výzkum 1.42.0 | platí | Smazat, obnovit a skrýt víc událostí najednou | Deleting, restoring and hiding many events at once | Viele Ereignisse auf einmal löschen, wiederherstellen und ausblenden | Usuwanie, przywracanie i ukrywanie wielu wydarzeń naraz |
| R5 | R5-conflicts.md | výzkum 1.0.0 | platí | Rozpory | Conflicts | Widersprüche | Sprzeczności |
| R5.1 | R5-conflicts.md | výzkum 1.0.0 | platí | Rozpor zapisuje, že se prameny neshodují | A conflict records that the sources disagree | Ein Widerspruch hält fest, dass die Quellen nicht übereinstimmen | Sprzeczność zapisuje, że źródła się nie zgadzają |
| R5.1.1 | R5-conflicts.md | výzkum 1.0.0 | platí | Jiní rodiče znamenají dvě osoby, ne rozpor | Other parents mean two persons, not a conflict | Andere Eltern bedeuten zwei Personen, keinen Widerspruch | Inni rodzice oznaczają dwie osoby, nie sprzeczność |
| R5.2 | R5-conflicts.md | výzkum 1.5.0 | platí | Úprava z aplikace u údaje doloženého záznamem | An edit from the app to a fact a record documents | Eine Änderung aus der App an einer durch einen Eintrag belegten Angabe | Zmiana z aplikacji przy danej udokumentowanej aktem |
| R5.2.1 | R5-conflicts.md | výzkum 1.5.0 | platí | Když platí úprava z aplikace | When the edit from the app wins | Wenn die Änderung aus der App gilt | Kiedy obowiązuje zmiana z aplikacji |
| R5.3 | R5-conflicts.md | výzkum 1.0.0 | platí | Kdo rozpor rozhoduje | Who decides a conflict | Wer einen Widerspruch entscheidet | Kto rozstrzyga sprzeczność |
| R5.3.1 | R5-conflicts.md | výzkum 1.12.0 | platí | Rozpor z úpravy se rozhoduje stranou | A conflict from an edit is decided by a side | Ein Widerspruch aus einer Änderung wird durch eine Seite entschieden | Sprzeczność ze zmiany rozstrzyga się stroną |
| R5.4 | R5-conflicts.md | výzkum 1.14.0 | platí | Rozhodnutí člověka platí | A person's decision holds | Die Entscheidung des Menschen gilt | Decyzja człowieka obowiązuje |
| R5.5 | R5-conflicts.md | výzkum 1.10.0 | platí | Co agent nepřepíše | What the agent does not overwrite | Was der Agent nicht überschreibt | Czego agent nie nadpisze |
| R5.6 | R5-conflicts.md | aplikace 3.4.0 | platí | Kde jsou rozpory vidět a kde se rozhodují | Where conflicts are seen and where they are decided | Wo Widersprüche zu sehen sind und wo sie entschieden werden | Gdzie widać sprzeczności i gdzie się je rozstrzyga |
| R5.6.1 | R5-conflicts.md | aplikace 3.11.0 s výzkumem 1.14.0 | platí | Co jde rozhodnout stranou z aplikace | What can be decided by a side from the app | Was sich aus der App durch eine Seite entscheiden lässt | Co można rozstrzygnąć stroną z aplikacji |
| R5.6.2 | R5-conflicts.md | aplikace 3.37.0 s výzkumem 1.42.0 | platí | Spárování aplikace s výzkumem | Pairing the app with the research | Die App mit der Forschung koppeln | Parowanie aplikacji z badaniem |
| R5.6.3 | R5-conflicts.md | aplikace 3.37.0 s výzkumem 1.42.0 | platí | Rozhodnutí v aplikaci: volba, Důvod, Odeslat | Deciding in the app: choice, Reason, Send | Entscheiden in der App: Wahl, Begründung, Senden | Rozstrzygnięcie w aplikacji: wybór, Powód, Wyślij |
| R5.6.4 | R5-conflicts.md | aplikace 3.37.0 s výzkumem 1.42.0 | platí | Víc rozporů nebo hypotéz najednou | Several conflicts or hypotheses at once | Mehrere Widersprüche oder Hypothesen auf einmal | Kilka sprzeczności lub hipotez naraz |
| R5.6.5 | R5-conflicts.md | aplikace 3.37.0 s výzkumem 1.42.0 | platí | Když rozhodnutí v aplikaci nejde | When deciding in the app is not possible | Wenn die Entscheidung in der App nicht geht | Gdy rozstrzygnięcie w aplikacji nie jest możliwe |
| R5.6.6 | R5-conflicts.md | aplikace 3.37.0 s výzkumem 1.42.0 | platí | Rozpor mezi prameny v aplikaci: tvrzení, Jiný závěr, Důvod | A conflict between sources in the app: claim, Another conclusion, Reason | Widerspruch zwischen Quellen in der App: Angabe, Anderer Schluss, Begründung | Sprzeczność między źródłami w aplikacji: twierdzenie, Inny wniosek, Powód |
| R5.6.7 | R5-conflicts.md | aplikace 3.37.0 s výzkumem 1.42.0 | platí | Rozpor mezi prameny po rozhodnutí a když se nepovede | A conflict between sources after the decision and when it fails | Widerspruch zwischen Quellen nach der Entscheidung und wenn es nicht gelingt | Sprzeczność między źródłami po rozstrzygnięciu i gdy się nie uda |
| R5.6.8 | R5-conflicts.md | aplikace 3.40.0 s výzkumem 1.45.0 | platí | Oprava údaje osoby po rozhodnutém rozporu | Correcting the person's fact after a decided conflict | Korrektur der Angabe der Person nach einem entschiedenen Widerspruch | Poprawa danych osoby po rozstrzygniętej sprzeczności |
| R6 | R6-awaiting-action.md | výzkum 1.3.0 | platí | Čeká na vyřízení | Awaiting action | Wartet auf Bearbeitung | Czeka na załatwienie |
| R6.1 | R6-awaiting-action.md | výzkum 1.3.0 | platí | Co čeká je jeden seznam | What waits is one list | Was wartet, ist eine einzige Liste | Co czeka to jedna lista |
| R6.1.1 | R6-awaiting-action.md | výzkum 1.21.0 | platí | Počet a co je jen v terminálu | The count and what is only in the terminal | Die Zahl und was nur im Terminal ist | Liczba i co jest tylko w terminalu |
| R6.2 | R6-awaiting-action.md | výzkum 1.0.0 | platí | Úkol čeká na člověka | A task waits for a person | Eine Aufgabe wartet auf den Menschen | Zadanie czeka na człowieka |
| R6.2.1 | R6-awaiting-action.md | výzkum 1.0.0 | platí | Snímky uložené ručně | Images saved by hand | Von Hand gespeicherte Bilder | Skany zapisane ręcznie |
| R6.2.2 | R6-awaiting-action.md | výzkum 1.14.0 | platí | Ověřit web | A site to check | Seite prüfen | Witryna do sprawdzenia |
| R6.2.3 | R6-awaiting-action.md | výzkum 1.39.0 | platí | Čeká na prohlížeč agenta | Waiting for the agent's browser | Warten auf den Browser des Agenten | Czeka na przeglądarkę agenta |
| R6.3 | R6-awaiting-action.md | výzkum 1.14.0 | platí | Rozhodnutí | Decisions | Entscheidungen | Decyzje |
| R6.3.1 | R6-awaiting-action.md | výzkum 1.14.0 | platí | Svolení archivu | An archive's permission | Erlaubnis eines Archivs | Zgoda archiwum |
| R6.3.2 | R6-awaiting-action.md | výzkum 1.14.0 | platí | Vyprávění ke schválení | A story to approve | Erzählung zur Freigabe | Opowieść do zatwierdzenia |
| R6.3.3 | R6-awaiting-action.md | výzkum 1.26.0 | platí | Větve mimo linie | Branches off the lines | Zweige außerhalb der Linien | Gałęzie poza liniami |
| R6.3.4 | R6-awaiting-action.md | výzkum 1.28.0 | platí | Hypotézy k rozhodnutí | Hypotheses to decide | Hypothesen zu entscheiden | Hipotezy do rozstrzygnięcia |
| R6.3.5 | R6-awaiting-action.md | výzkum 1.38.0 | platí | Přišlo to z rodokmenu? | Did this come from a family tree? | Stammt das aus einem Stammbaum? | Czy to pochodzi z drzewa genealogicznego? |
| R6.3.6 | R6-awaiting-action.md | výzkum 1.44.0, aplikace 3.39.0 | platí | Úkoly k přehodnocení | Tasks to reconsider | Aufgaben zur Überprüfung | Zadania do ponownej oceny |
| R6.4 | R6-awaiting-action.md | výzkum 1.14.0 | platí | Skupiny a pořadí | Groups and order | Gruppen und Reihenfolge | Grupy i kolejność |
| R6.4.1 | R6-awaiting-action.md | výzkum 1.37.0 | platí | Co nejvíc pomůže | What helps most | Was am meisten hilft | Co najbardziej pomoże |
| R6.5 | R6-awaiting-action.md | výzkum 1.14.0 | platí | Co jde vyřídit kde | What can be dealt with where | Was sich wo erledigen lässt | Co można załatwić gdzie |
| R6.6 | R6-awaiting-action.md | výzkum 1.14.0 | platí | Co smí jen člověk | What only a person may do | Was nur der Mensch darf | Co może tylko człowiek |
| R6.7 | R6-awaiting-action.md | výzkum 1.14.0 | platí | Odesláno, odpověď a návrat do fronty | Sent, the answer and the return to the queue | Gesendet, Antwort und Rückkehr in die Warteschlange | Wysłano, odpowiedź i powrót do kolejki |
| R6.7.1 | R6-awaiting-action.md | výzkum 1.3.0 | platí | Odpověď souborem nebo slovy | An answer as a file or in words | Antwort als Datei oder in Worten | Odpowiedź plikiem lub słowami |
| R6.7.2 | R6-awaiting-action.md | výzkum 1.0.0 | platí | Kdy se úkol vrátí sám a odložení | When a task returns by itself, and parking | Wann eine Aufgabe von selbst zurückkehrt, und das Zurückstellen | Kiedy zadanie wraca samo i odłożenie |
| R6.7.3 | R6-awaiting-action.md | výzkum 1.37.0 | platí | Vrátit agentovi | Return to the agent | An den Agenten zurückgeben | Zwrócić agentowi |
| R6.7.4 | R6-awaiting-action.md | výzkum 1.44.0 | platí | Odpověď první ve frontě, úprava a vzetí zpět: `strom task answer` | The answer first in the queue, set right or taken back: `strom task answer` | Die Antwort zuerst in der Warteschlange, berichtigt oder zurückgenommen: `strom task answer` | Odpowiedź pierwsza w kolejce, poprawa i wycofanie: `strom task answer` |
| R6.7.5 | R6-awaiting-action.md | výzkum 1.49.0, aplikace 3.44.0 | platí | Co zrovna nejde, zkusí se znovu samo | What does not work just now is tried again by itself | Was gerade nicht geht, wird von selbst erneut versucht | Co akurat się nie udaje, jest próbowane ponownie samo |
| R6.8 | R6-awaiting-action.md | výzkum 1.35.0 | platí | Knihy s nejvíc úkoly | Books with the most tasks | Bücher mit den meisten Aufgaben | Księgi z największą liczbą zadań |
| R6.8.1 | R6-awaiting-action.md | výzkum 1.35.0 | platí | Co z knihy jde stáhnout: podmínky archivu | What can be downloaded from a book: the archive's terms | Was sich aus einem Buch herunterladen lässt: die Bedingungen des Archivs | Co można pobrać z księgi: warunki archiwum |
| R6.8.2 | R6-awaiting-action.md | výzkum 1.35.0 | platí | Snímky uložené do složky knihy | Images saved to the book's folder | Bilder im Ordner des Buchs | Skany zapisane w folderze księgi |
| R6.8.3 | R6-awaiting-action.md | výzkum 1.35.0 | platí | Nastavení knih | The books' settings | Einstellungen der Bücher | Ustawienia ksiąg |
| R6.8.4 | R6-awaiting-action.md | výzkum 1.35.0 | platí | Pod kterou knihou úkol čeká | Which book a task waits under | Unter welchem Buch eine Aufgabe wartet | Pod którą księgą czeka zadanie |
| R6.8.5 | R6-awaiting-action.md | výzkum 1.40.0 | platí | Celá kniha ke stažení: přepínač člověka a oprava úkolů | Whole book to download: the person's switch and fixing the tasks | Ganzes Buch zum Herunterladen: der Schalter der Person und die Korrektur der Aufgaben | Cała księga do pobrania: przełącznik osoby i poprawka zadań |
| R6.9 | R6-awaiting-action.md | výzkum 1.35.0 | platí | Kontrola zápisu čekání: `strom task audit` | Checking how waits are written: `strom task audit` | Prüfung, wie das Warten erfasst ist: `strom task audit` | Kontrola zapisu czekania: `strom task audit` |
| R6.9.1 | R6-awaiting-action.md | výzkum 1.35.0 | platí | Oprava v jednom kroku a cesta zpět | The fix in one step and the way back | Korrektur in einem Schritt und der Weg zurück | Poprawka w jednym kroku i droga z powrotem |
| R6.9.2 | R6-awaiting-action.md | výzkum 1.35.0 | platí | Čekání se nezapíše špatně a agent se to dozví | A wait is not written wrongly, and the agent learns of it | Das Warten wird nicht falsch geschrieben, und der Agent erfährt es | Czekanie nie zapisze się źle, a agent się o tym dowie |
| R7 | R7-when-the-agent-works.md | výzkum 1.0.0 | platí | Kdy a jak dlouho agent pracuje | When and how long the agent works | Wann und wie lange der Agent arbeitet | Kiedy i jak długo agent pracuje |
| R7.1 | R7-when-the-agent-works.md | výzkum 1.0.0 | platí | Samostatná práce běží po sezeních | Working alone runs in sessions | Die Arbeit allein läuft in Sitzungen | Samodzielna praca przebiega sesjami |
| R7.1.1 | R7-when-the-agent-works.md | výzkum 1.0.0 | platí | Proč běh skončí | Why a run ends | Warum ein Lauf endet | Dlaczego przebieg się kończy |
| R7.1.2 | R7-when-the-agent-works.md | výzkum 1.32.0 | platí | Práce na frontě z odkazu aplikace Strom | Work on the queue from a Strom app link | Arbeit an der Warteschlange über einen Link der Strom-App | Praca nad kolejką z linku aplikacji Strom |
| R7.2 | R7-when-the-agent-works.md | výzkum 1.0.0 | platí | Každé sezení má časový limit | Each session has a time limit | Jede Sitzung hat ein Zeitlimit | Każda sesja ma limit czasu |
| R7.3 | R7-when-the-agent-works.md | výzkum 1.8.0 | platí | Sezení jde požádat o dokončení | A session can be asked to finish | Eine Sitzung lässt sich um Abschluss bitten | Sesję można poprosić o dokończenie |
| R7.4 | R7-when-the-agent-works.md | výzkum 1.2.0 | platí | Podmínka rozhoduje, zda začne další sezení | A condition decides whether the next session starts | Die Bedingung entscheidet, ob die nächste Sitzung beginnt | Warunek rozstrzyga, czy zacznie się kolejna sesja |
| R7.4.1 | R7-when-the-agent-works.md | výzkum 1.2.0 | platí | Ručně spuštěné úkoly: „Spustit přesto?“ | Tasks started by hand: “Start anyway?” | Von Hand gestartete Aufgaben: „Trotzdem starten?“ | Zadania uruchomione ręcznie: „Uruchomić mimo to?” |
| R7.4.2 | R7-when-the-agent-works.md | výzkum 1.14.0 | platí | Strop: pevná hranice | The cap: a hard limit | Obergrenze: eine feste Grenze | Pułap: sztywna granica |
| R7.4.3 | R7-when-the-agent-works.md | výzkum 1.14.0 | platí | Záznam odpovědí podmínky | The record of the condition's answers | Aufzeichnung der Antworten der Bedingung | Zapis odpowiedzi warunku |
| R7.5 | R7-when-the-agent-works.md | výzkum 1.2.0 | platí | Podmínka claude-usage drží tempo týdne | The claude-usage condition keeps the week's pace | Die Bedingung claude-usage hält das Tempo der Woche | Warunek claude-usage trzyma tempo tygodnia |
| R7.5.1 | R7-when-the-agent-works.md | výzkum 1.15.0 | platí | Začátek týdne | The start of the week | Anfang der Woche | Początek tygodnia |
| R7.5.2 | R7-when-the-agent-works.md | výzkum 1.22.0 | platí | Přídavek po čekání | The extra after waiting | Zuschlag nach dem Warten | Dodatek po czekaniu |
| R7.5.3 | R7-when-the-agent-works.md | výzkum 1.2.0 | platí | Jak dlouho čeká | How long it waits | Wie lange sie wartet | Jak długo czeka |
| R7.5.4 | R7-when-the-agent-works.md | výzkum 1.14.0 | platí | Strop týdne | The week's cap | Obergrenze der Woche | Pułap tygodnia |
| R7.6 | R7-when-the-agent-works.md | výzkum 1.0.0 | platí | Limit předplatného zastaví běh | The subscription limit stops the run | Das Limit des Abonnements hält den Lauf an | Limit subskrypcji zatrzymuje przebieg |
| R7.7 | R7-when-the-agent-works.md | výzkum 1.25.2 | platí | Nepřihlášený agent | An agent not logged in | Ein nicht angemeldeter Agent | Niezalogowany agent |
| R7.8 | R7-when-the-agent-works.md | výzkum 1.12.0 | platí | Archiv Stromu: výzkum, na kterém agent nepracuje | Strom archive: a research the agent does not work on | Strom-Archiv: eine Forschung, an der kein Agent arbeitet | Archiwum Strom: badanie, nad którym agent nie pracuje |
| R7.8.1 | R7-when-the-agent-works.md | výzkum 1.15.0 | platí | Výzkum čeká na agenta | A research waiting for an agent | Eine Forschung wartet auf einen Agenten | Badanie czeka na agenta |
| R7.9 | R7-when-the-agent-works.md | výzkum 1.36.0 | platí | Úkol drží sezení, které na něm pracuje | A task is held by the session working on it | Eine Aufgabe hält die Sitzung, die an ihr arbeitet | Zadanie trzyma sesja, która nad nim pracuje |
| R7.10 | R7-when-the-agent-works.md | výzkum 1.36.0 | platí | Běh linie: každá linie může mít vlastní běh | A run of a line: each line can have a run of its own | Lauf einer Linie: jede Linie kann einen eigenen Lauf haben | Przebieg linii: każda linia może mieć własny przebieg |
| R7.10.1 | R7-when-the-agent-works.md | výzkum 1.36.0 | platí | Nejvýš běhů najednou: `run.parallel` | Runs at once, at most: `run.parallel` | Höchstens so viele Läufe gleichzeitig: `run.parallel` | Najwyżej przebiegów naraz: `run.parallel` |
| R7.10.2 | R7-when-the-agent-works.md | výzkum 1.36.0 | platí | Zastavit jeden běh | Stopping one run | Einen Lauf anhalten | Zatrzymanie jednego przebiegu |
| R7.10.3 | R7-when-the-agent-works.md | výzkum 1.36.0 | platí | Co si běhy na počítači dělí | What runs on a computer share | Was sich die Läufe auf einem Computer teilen | Co dzielą przebiegi na komputerze |
| R7.10.4 | R7-when-the-agent-works.md | výzkum 1.36.0 | platí | Běh linie z odkazu aplikace Strom | A run of a line from a link of the Strom app | Lauf einer Linie über einen Link der App Strom | Przebieg linii z odnośnika aplikacji Strom |
| R8 | R8-reading-scans.md | výzkum 1.0.0 | platí | Hledání a čtení záznamů ve skenech | Finding and reading entries in scans | Einträge in Scans finden und lesen | Wyszukiwanie i odczyt wpisów w skanach |
| R8.1 | R8-reading-scans.md | výzkum 1.0.0 | platí | Nejdřív kniha | The book first | Zuerst das Buch | Najpierw księga |
| R8.1.1 | R8-reading-scans.md | výzkum 1.14.0 | platí | Rejstřík před listováním | An index before browsing | Ein Register vor dem Durchblättern | Indeks przed przeglądaniem |
| R8.1.2 | R8-reading-scans.md | výzkum 1.0.0 | platí | Poučení ke knize | A lesson about a book | Eine Lehre zu einem Buch | Wniosek o księdze |
| R8.2 | R8-reading-scans.md | výzkum 1.0.0 | platí | Snímky jen přes stahovač | Images only through a downloader | Bilder nur über einen Downloader | Skany tylko przez program pobierający |
| R8.3 | R8-reading-scans.md | výzkum 1.0.0 | platí | Čtenáři: kdo snímky čte | Readers: who reads the images | Leser: wer die Bilder liest | Czytelnicy: kto czyta skany |
| R8.3.1 | R8-reading-scans.md | výzkum 1.0.0 | platí | Dávky, souběh a rozsah | Batches, readers at once and range | Stapel, gleichzeitige Leser und Umfang | Partie, czytelnicy naraz i zakres |
| R8.3.2 | R8-reading-scans.md | výzkum 1.14.0 | platí | Velikost pohledů a dvoustrana v půlkách | View size and a double page in halves | Größe der Ansichten und eine Doppelseite in Hälften | Rozmiar widoków i rozkładówka w połówkach |
| R8.3.3 | R8-reading-scans.md | výzkum 1.0.0 | platí | Co čtenář píše | What a reader writes | Was ein Leser schreibt | Co pisze czytelnik |
| R8.3.4 | R8-reading-scans.md | výzkum 1.14.0 | platí | Časový limit čtenáře a výpadek služby | A reader's time limit and a service outage | Zeitlimit eines Lesers und Ausfall des Dienstes | Limit czasu czytelnika i awaria usługi |
| R8.3.5 | R8-reading-scans.md | výzkum 1.15.0 | platí | Čtení do nálezu | Reading until found | Lesen bis zum Fund | Czytanie do znalezienia |
| R8.3.6 | R8-reading-scans.md | výzkum 1.15.0 | platí | Čtení knihy, která se stahuje | Reading a book that is being downloaded | Lesen eines Buches, das gerade geladen wird | Czytanie księgi w trakcie pobierania |
| R8.3.7 | R8-reading-scans.md | výzkum 1.0.0 | platí | Co se vrátí agentovi | What comes back to the agent | Was der Agent zurückbekommt | Co wraca do agenta |
| R8.3.8 | R8-reading-scans.md | výzkum novější než 1.47.0 | platí | Víc otázek jedním čtením | More questions in one reading | Mehr Fragen in einem Durchgang | Więcej pytań w jednym odczycie |
| R8.4 | R8-reading-scans.md | výzkum 1.14.0 | platí | Samoladění čtení | Self-tuning of reading | Selbstabstimmung des Lesens | Samodostrajanie odczytu |
| R8.5 | R8-reading-scans.md | výzkum 1.0.0 | platí | Vlastní čtení hlavního agenta | The main agent's own reading | Eigenes Lesen des Hauptagenten | Własny odczyt głównego agenta |
| R8.5.1 | R8-reading-scans.md | výzkum 1.4.1 | platí | Jméno a místo pro další hledání | A name and place for the next search | Name und Ort für die weitere Suche | Imię i miejsce do dalszego szukania |
| R8.5.2 | R8-reading-scans.md | výzkum 1.14.0 | platí | Nejistě přečtené místo je vodítko | An uncertainly read place is a lead | Ein unsicher gelesener Ort ist ein Hinweis | Niepewnie odczytane miejsce to wskazówka |
| R8.6 | R8-reading-scans.md | výzkum 1.0.0 | platí | Zápis nálezu | Recording a find | Erfassen eines Fundes | Zapis znaleziska |
| R8.7 | R8-reading-scans.md | výzkum 1.0.0 | platí | Jistota a ověření přečteného | Certainty and verification of what was read | Sicherheit und Prüfung des Gelesenen | Pewność i weryfikacja odczytu |
| R8.8 | R8-reading-scans.md | aplikace 3.14.0, výzkum 1.18.0 | platí | Přečíst dokument z aplikace | Reading a document from the app | Ein Dokument aus der App lesen | Odczytanie dokumentu z aplikacji |
| R8.8.1 | R8-reading-scans.md | výzkum 1.29.0, aplikace 3.25.0 | platí | Čtenáři: program, model a důkladnost | Readers: program, model and thoroughness | Leser: Programm, Modell und Gründlichkeit | Czytelnicy: program, model i dokładność |
| R8.8.2 | R8-reading-scans.md | výzkum 1.29.0, aplikace 3.25.0 | platí | Přečíst znovu pramen z originálu | Reading a source again from its original | Eine Quelle erneut aus dem Original lesen | Ponowny odczyt źródła z oryginału |
| R8.8.3 | R8-reading-scans.md | výzkum 1.29.0, aplikace 3.25.0 | platí | Úkol z nového čtení | Task from a new reading | Aufgabe aus einer neuen Lesung | Zadanie z nowego odczytu |
| R8.9 | R8-reading-scans.md | výzkum 1.0.0 | koncept | Kdo čte: přehled a příklad jednoho zápisu | Who reads: an overview and an example of one entry | Wer liest: Überblick und Beispiel eines Eintrags | Kto czyta: przegląd i przykład jednego wpisu |
| R8.10 | R8-reading-scans.md | výzkum 1.0.0 | platí | Jak model vidí sken: zvětšení, ostřejší výřez a dva čtenáři | How a model sees a scan: enlarging, a sharper crop and two readers | Wie ein Modell einen Scan sieht: Vergrößerung, schärferer Ausschnitt und zwei Leser | Jak model widzi skan: powiększenie, ostrzejszy wycinek i dwóch czytelników |
| R9 | R9-archives.md | výzkum 1.14.0 | koncept | Archivy: co smí agent a co udělá člověk | Archives: what the agent may do and what a person does | Archive: was der Agent darf und was der Mensch tut | Archiwa: co wolno agentowi, a co robi człowiek |
| R9.1 | R9-archives.md | výzkum 1.14.0 | koncept | Druhy archivů | Kinds of archives | Arten von Archiven | Rodzaje archiwów |
| R9.1.1 | R9-archives.md | výzkum 1.14.0 | koncept | Web, který výzkum nezná | A site the research does not know | Eine Website, die die Forschung nicht kennt | Strona, której badanie nie zna |
| R9.2 | R9-archives.md | výzkum 1.14.0 | koncept | Svolení člověka | A person's permission | Die Erlaubnis des Menschen | Zgoda człowieka |
| R9.2.1 | R9-archives.md | výzkum novější než 1.46.0, aplikace novější než 3.41.0 | platí | Archivy v nastavení aplikace | Archives in the app's settings | Archive in den Einstellungen der App | Archiwa w ustawieniach aplikacji |
| R9.3 | R9-archives.md | výzkum 1.14.0 | koncept | Stažení webu agentem | The agent's web fetch | Webabruf durch den Agenten | Pobieranie stron przez agenta |
| R9.4 | R9-archives.md | výzkum 1.27.0 | koncept | Prohlížeč agenta | The agent's browser | Der Browser des Agenten | Przeglądarka agenta |
| R9.4.1 | R9-archives.md | výzkum 1.14.0 | koncept | Kdy sezení dostane Chrome | When a session gets Chrome | Wann eine Sitzung Chrome bekommt | Kiedy sesja dostaje Chrome |
| R9.4.2 | R9-archives.md | výzkum 1.27.0 | koncept | Vestavěné prohlížeče a ovládání počítače: nedoporučené | Built-in browsers and computer use: not recommended | Eingebaute Browser und Computersteuerung: nicht empfohlen | Wbudowane przeglądarki i sterowanie komputerem: niepolecane |
| R9.4.3 | R9-archives.md | výzkum 1.27.0 | koncept | Stav prohlížeče ve strom doctor a v aplikaci | The browser's state in strom doctor and the app | Zustand des Browsers in strom doctor und in der App | Stan przeglądarki w strom doctor i w aplikacji |
| R9.5 | R9-archives.md | výzkum 1.27.0 | koncept | Snímek přes prohlížeč agenta | An image through the agent's browser | Ein Bild über den Browser des Agenten | Skan przez przeglądarkę agenta |
| R9.5.1 | R9-archives.md | výzkum 1.33.0 | koncept | Ostřejší kopie snímku | A sharper copy of an image | Eine schärfere Kopie eines Bildes | Ostrzejsza kopia skanu |
| R9.5.2 | R9-archives.md | výzkum 1.32.0 | koncept | Prohlížeč, který kreslí kartu pomalu | A browser that draws the tab slowly | Ein Browser, der den Tab langsam zeichnet | Przeglądarka, która rysuje kartę powoli |
| R9.5.3 | R9-archives.md | výzkum 1.39.0 | platí | Tempo prohlížeče agenta | The pace of the agent's browser | Das Tempo des Browsers des Agenten | Tempo przeglądarki agenta |
| R9.5.4 | R9-archives.md | výzkum 1.39.0 | platí | Dávky snímků | Batches of images | Stapel von Bildern | Partie skanów |
| R9.6 | R9-archives.md | výzkum 1.0.0 | koncept | Čekání na snímky a návrat úkolu | Waiting for images and the task's return | Warten auf Bilder und Rückkehr der Aufgabe | Oczekiwanie na skany i powrót zadania |
| R9.7 | R9-archives.md | výzkum 1.14.0 | koncept | Automatické sezení a chat | An automatic session and a chat | Automatische Sitzung und Chat | Sesja automatyczna i czat |
| R9.8 | R9-archives.md | výzkum 1.27.0 | koncept | Co se stane s úkolem: tabulka | What happens to a task: a table | Was mit einer Aufgabe geschieht: eine Tabelle | Co dzieje się z zadaniem: tabela |
| R9.8.1 | R9-archives.md | výzkum 1.27.0 | koncept | Průběh úkolu, který čeká na snímky | The course of a task waiting for images | Ablauf einer Aufgabe, die auf Bilder wartet | Przebieg zadania czekającego na skany |
| R9.9 | R9-archives.md | výzkum 1.27.0 | koncept | Co udělá člověk | What a person does | Was der Mensch tut | Co robi człowiek |
| R9.10 | R9-archives.md | výzkum 1.27.0 | koncept | Příklady | Examples | Beispiele | Przykłady |
| R9.10.1 | R9-archives.md | výzkum 1.27.0 | koncept | Moravský zemský archiv (Acta Publica) | Moravský zemský archiv (Acta Publica) | Moravský zemský archiv (Acta Publica) | Moravský zemský archiv (Acta Publica) |
| R9.10.2 | R9-archives.md | výzkum 1.27.0 | koncept | Zemský archiv v Opavě (digi.archives.cz) | Zemský archiv v Opavě (digi.archives.cz) | Zemský archiv v Opavě (digi.archives.cz) | Zemský archiv v Opavě (digi.archives.cz) |
| R9.10.3 | R9-archives.md | výzkum 1.27.0 | koncept | eBadatelna SOA Praha | eBadatelna SOA Praha | eBadatelna SOA Praha | eBadatelna SOA Praha |
| R9.10.4 | R9-archives.md | výzkum 1.14.0 | koncept | Matricula | Matricula | Matricula | Matricula |
| R9.10.5 | R9-archives.md | výzkum 1.27.0 | koncept | Szukaj w Archiwach | Szukaj w Archiwach | Szukaj w Archiwach | Szukaj w Archiwach |
| R9.10.6 | R9-archives.md | výzkum 1.28.0 | koncept | DigiArchiv SOA Třeboň | DigiArchiv SOA Třeboň | DigiArchiv SOA Třeboň | DigiArchiv SOA Třeboň |
| R9.10.7 | R9-archives.md | výzkum 1.35.0 | platí | Brandenburgisches Landeshauptarchiv (BLHA) | Brandenburgisches Landeshauptarchiv (BLHA) | Brandenburgisches Landeshauptarchiv (BLHA) | Brandenburgisches Landeshauptarchiv (BLHA) |
| R9.10.8 | R9-archives.md | výzkum 1.42.0 | platí | APERTUS (Landesarchivverwaltung Rheinland-Pfalz) | APERTUS (Landesarchivverwaltung Rheinland-Pfalz) | APERTUS (Landesarchivverwaltung Rheinland-Pfalz) | APERTUS (Landesarchivverwaltung Rheinland-Pfalz) |
| R9.10.9 | R9-archives.md | výzkum 1.42.0 | platí | Arcinsys Niedersachsen und Bremen | Arcinsys Niedersachsen und Bremen | Arcinsys Niedersachsen und Bremen | Arcinsys Niedersachsen und Bremen |
| R9.12 | R9-archives.md | výzkum 1.36.0, aplikace 3.31.0 | platí | Sčítání lidu jako pramen | Census records as a source | Volkszählungen als Quelle | Spisy ludności jako źródło |
| R9.12.1 | R9-archives.md | výzkum 1.36.0 | platí | Návrh zapnout sčítání | Proposal to switch census records on | Vorschlag, Volkszählungen einzuschalten | Propozycja włączenia spisów ludności |
| R9.12.2 | R9-archives.md | výzkum 1.36.0 | platí | Kdy a kde agent sčítání hledá | When and where the agent looks for census records | Wann und wo der Agent Volkszählungen sucht | Kiedy i gdzie agent szuka spisów ludności |
| R9.12.3 | R9-archives.md | výzkum 1.36.0, aplikace 3.31.0 | platí | Domácnost: jedna společná událost | A household: one shared event | Ein Haushalt: ein gemeinsames Ereignis | Gospodarstwo domowe: jedno wspólne wydarzenie |
| R9.12.4 | R9-archives.md | výzkum 1.36.0 | platí | Vypnuté sčítání: odložené úkoly | Census records off: tasks set aside | Volkszählungen aus: zurückgestellte Aufgaben | Spisy ludności wyłączone: odłożone zadania |
| R9.13 | R9-archives.md | výzkum 1.36.0 | platí | Omezený archiv: jedno sezení najednou | A restricted archive: one session at a time | Ein eingeschränktes Archiv: eine Sitzung zur Zeit | Archiwum z ograniczeniami: jedna sesja naraz |
| R10 | R10-people-and-hypotheses.md | výzkum 1.0.0 | platí | Osoby: ztotožnění, jména a hypotézy | People: identification, names and hypotheses | Personen: Identifizierung, Namen und Hypothesen | Osoby: identyfikacja, imiona i hipotezy |
| R10.1 | R10-people-and-hypotheses.md | výzkum 1.0.0 | platí | Jmenovec není hledaná osoba | A namesake is not the person sought | Ein Namensvetter ist nicht die gesuchte Person | Imiennik to nie poszukiwana osoba |
| R10.2 | R10-people-and-hypotheses.md | výzkum 1.0.0 | platí | Dva záznamy jedné osoby: sloučení | Two records of one person: merging | Zwei Einträge einer Person: Zusammenführen | Dwa wpisy jednej osoby: scalenie |
| R10.3 | R10-people-and-hypotheses.md | výzkum 1.0.0 | platí | Hypotéza: soupeřící vysvětlení | A hypothesis: competing explanations | Eine Hypothese: konkurrierende Erklärungen | Hipoteza: konkurujące wyjaśnienia |
| R10.3.1 | R10-people-and-hypotheses.md | výzkum 1.0.0 | platí | Rozhodnutí hypotézy | Deciding a hypothesis | Entscheidung einer Hypothese | Rozstrzygnięcie hipotezy |
| R10.3.2 | R10-people-and-hypotheses.md | výzkum 1.29.0, aplikace 3.25.0 | platí | Kdo rozhoduje hypotézy: člověk, nebo AI | Who decides the hypotheses: the user or the AI | Wer die Hypothesen entscheidet: der Mensch oder die KI | Kto rozstrzyga hipotezy: człowiek czy AI |
| R10.3.3 | R10-people-and-hypotheses.md | výzkum 1.31.0, aplikace 3.27.0 | platí | Hypotéza rozhodnutá v aplikaci Strom | A hypothesis decided in the Strom app | Eine in der App Strom entschiedene Hypothese | Hipoteza rozstrzygnięta w aplikacji Strom |
| R10.3.4 | R10-people-and-hypotheses.md | výzkum 1.44.0, aplikace 3.39.0 | platí | Přesun dítěte po rozhodnutí hypotézy | Moving a child after a hypothesis is decided | Verschieben eines Kindes nach der Entscheidung einer Hypothese | Przeniesienie dziecka po rozstrzygnięciu hipotezy |
| R10.4 | R10-people-and-hypotheses.md | výzkum 1.9.0 | platí | Rodina mimo strom čeká na doloženou vazbu | A family outside the tree waits for a proven link | Eine Familie außerhalb des Stammbaums wartet auf eine belegte Verbindung | Rodzina poza drzewem czeka na udokumentowane powiązanie |
| R10.5 | R10-people-and-hypotheses.md | výzkum 1.0.0 | platí | Jména osoby | A person's names | Die Namen einer Person | Imiona i nazwiska osoby |
| R10.5.1 | R10-people-and-hypotheses.md | výzkum 1.18.0 | platí | Chybné jméno a poznámka se odvolají | A wrong name and a note are retracted | Ein falscher Name und eine Notiz werden zurückgezogen | Błędne imię i notatka zostają wycofane |
| R10.5.2 | R10-people-and-hypotheses.md | výzkum 1.36.0 | platí | Jak jisté je jméno | How sure a name is | Wie sicher ein Name ist | Na ile pewne jest imię i nazwisko |
| R10.5.3 | R10-people-and-hypotheses.md | výzkum 1.36.0 | platí | Jistota jmen ve starších výzkumech | How sure names are in older researches | Sicherheit der Namen in älteren Forschungen | Pewność imion i nazwisk w starszych badaniach |
| R10.6 | R10-people-and-hypotheses.md | výzkum 1.0.0 | platí | Lidé, které zápis jmenuje | People a record names | Personen, die ein Eintrag nennt | Osoby wymienione we wpisie |
| R11 | R11-material-from-the-user.md | výzkum 1.0.0 | platí | Podklady od uživatele | Material from the user | Unterlagen vom Benutzer | Materiały od użytkownika |
| R11.1 | R11-material-from-the-user.md | výzkum 1.0.0 | platí | Každý soubor je podklad s úkolem | Every file is material with a task | Jede Datei ist eine Unterlage mit einer Aufgabe | Każdy plik to materiał z zadaniem |
| R11.2 | R11-material-from-the-user.md | výzkum 1.0.0 | platí | Doklad je pramen, ostatní je vodítko | A document is a source, the rest is a lead | Eine Urkunde ist eine Quelle, der Rest ist ein Hinweis | Dokument jest źródłem, reszta jest wskazówką |
| R11.3 | R11-material-from-the-user.md | výzkum 1.0.0 | platí | Převzatý rodokmen | An imported family tree | Ein übernommener Stammbaum | Przejęte drzewo genealogiczne |
| R11.3.1 | R11-material-from-the-user.md | výzkum 1.41.0 | platí | Hypotézy z rodokmenu rozšířeného pro výzkum | Hypotheses from a family tree extended for the research | Hypothesen aus einem für die Forschung erweiterten Stammbaum | Hipotezy z drzewa genealogicznego rozszerzonego dla badań |
| R11.4 | R11-material-from-the-user.md | výzkum 1.12.0 | platí | Dávka z aplikace | A batch from the app | Ein Stapel aus der App | Partia z aplikacji |
| R11.5 | R11-material-from-the-user.md | výzkum 1.35.0 | platí | Materiál výzkumu a soubory stromu z aplikace | The research's material and the tree's files from the app | Material der Forschung und Dateien des Stammbaums aus der App | Materiał badania i pliki drzewa z aplikacji |
| R11.5.1 | R11-material-from-the-user.md | výzkum 1.35.0 | platí | Soubory stromu z aplikace | The tree's files from the app | Dateien des Stammbaums aus der App | Pliki drzewa z aplikacji |
| R11.5.2 | R11-material-from-the-user.md | výzkum 1.20.0 | platí | Titulek, druh, datum a osoby z terminálu | Title, kind, date and people from the terminal | Titel, Art, Datum und Personen aus dem Terminal | Tytuł, rodzaj, data i osoby z terminala |
| R11.5.3 | R11-material-from-the-user.md | výzkum 1.35.0 | platí | Třídění materiálu: `strom material sort` | Sorting material: `strom material sort` | Material sortieren: `strom material sort` | Porządkowanie materiału: `strom material sort` |
| R11.5.4 | R11-material-from-the-user.md | výzkum 1.35.0 | platí | Materiál přes most | Material through the bridge | Material über die Brücke | Materiał przez most |
| R11.5.5 | R11-material-from-the-user.md | výzkum 1.35.0 | platí | Běh třídění z aplikace | A sorting run from the app | Ein Lauf des Sortierens aus der App | Przebieg porządkowania z aplikacji |
| R11.5.6 | R11-material-from-the-user.md | výzkum 1.35.0 | platí | Smazat natrvalo: `strom input delete` | Delete permanently: `strom input delete` | Endgültig löschen: `strom input delete` | Usuń trwale: `strom input delete` |
| R11.6 | R11-material-from-the-user.md | výzkum 1.36.0 | platí | Poslané soubory projde agent jen po zapnutí | Sent files are gone through by the agent only once switched on | Gesendete Dateien geht der Agent erst nach dem Einschalten durch | Wysłane pliki agent przejrzy dopiero po włączeniu |
| R11.7 | R11-material-from-the-user.md | výzkum 1.37.0 | platí | Materiál k seznamu osob | Material for a list of people | Material zu einer Personenliste | Materiał do listy osób |
| R11.8 | R11-material-from-the-user.md | výzkum 1.42.0 | platí | Úkol s pokynem člověka | A task with the person's instruction | Eine Aufgabe mit der Anweisung des Menschen | Zadanie z poleceniem człowieka |
| R11.8.1 | R11-material-from-the-user.md | výzkum 1.42.0 | platí | Jen doplňovat | Only add | Nur ergänzen | Tylko uzupełniać |
| R11.8.2 | R11-material-from-the-user.md | výzkum 1.42.0 | platí | Vrácení změn úkolu: `strom task undo` | Undoing a task's changes: `strom task undo` | Änderungen einer Aufgabe zurücknehmen: `strom task undo` | Cofnięcie zmian zadania: `strom task undo` |
| R11.8.3 | R11-material-from-the-user.md | výzkum 1.43.0 | platí | Vzít zpět jen na ano člověka | Taking back only on the person's yes | Zurücknehmen nur auf das Ja des Menschen | Wycofanie tylko na „tak” człowieka |
| R12 | R12-where-the-agent-works.md | výzkum 1.29.0 | koncept | Kde agent pracuje a co strom hlídá | Where the agent works and what strom watches | Wo der Agent arbeitet und was strom überwacht | Gdzie agent pracuje i czego strom pilnuje |
| R12.1 | R12-where-the-agent-works.md | výzkum 1.29.0 | koncept | Způsoby práce: tabulka | Ways of working: a table | Arten zu arbeiten: eine Tabelle | Sposoby pracy: tabela |
| R12.2 | R12-where-the-agent-works.md | výzkum 1.29.0 | koncept | Prohlížeč v aplikaci Claude | The browser in the Claude app | Der Browser in der App Claude | Przeglądarka w aplikacji Claude |
| R12.3 | R12-where-the-agent-works.md | výzkum 1.29.0 | koncept | Terminál aplikace Claude | The Claude app's terminal | Das Terminal der App Claude | Terminal aplikacji Claude |
| R12.4 | R12-where-the-agent-works.md | výzkum 1.29.0 | koncept | Aplikace Claude bez Claude Code v terminálu | The Claude app without Claude Code in the terminal | Die App Claude ohne Claude Code im Terminal | Aplikacja Claude bez Claude Code w terminalu |
| R12.5 | R12-where-the-agent-works.md | výzkum 1.27.0 | koncept | Codex: v terminálu a v aplikaci ChatGPT | Codex: in the terminal and in the ChatGPT app | Codex: im Terminal und in der App ChatGPT | Codex: w terminalu i w aplikacji ChatGPT |
| R12.5.1 | R12-where-the-agent-works.md | výzkum 1.30.0 | koncept | Prohlížeč aplikace ChatGPT | The ChatGPT app's browser | Der Browser der App ChatGPT | Przeglądarka aplikacji ChatGPT |
| R12.6 | R12-where-the-agent-works.md | výzkum 1.29.0 | koncept | Co ověřené není | What is not verified | Was nicht geprüft ist | Czego nie sprawdzono |
| R12.7 | R12-where-the-agent-works.md | výzkum 1.0.0 | koncept | Antigravity | Antigravity | Antigravity | Antigravity |
| R12.8 | R12-where-the-agent-works.md | výzkum 1.4.0 | koncept | Grok Build | Grok Build | Grok Build | Grok Build |
| R12.9 | R12-where-the-agent-works.md | výzkum 1.0.0 | koncept | OpenCode | OpenCode | OpenCode | OpenCode |
| R12.10 | R12-where-the-agent-works.md | výzkum 1.29.0 | koncept | Ovládání počítače (computer use) | Computer use | Computersteuerung (Computer Use) | Sterowanie komputerem (computer use) |
| R12.11 | R12-where-the-agent-works.md | výzkum 1.14.0 | platí | Hloubka uvažování agenta: `model.effort` | The agent's reasoning effort: `model.effort` | Der Denkaufwand des Agenten: `model.effort` | Głębokość rozumowania agenta: `model.effort` |
| R12.12 | R12-where-the-agent-works.md | výzkum 1.43.0 | platí | Strom z příkazové řádky agenta na Windows | strom from the agent's command line on Windows | strom aus der Kommandozeile des Agenten unter Windows | strom z wiersza poleceń agenta w Windows |
| R13 | R13-reporting-a-problem.md | výzkum 1.30.0 | koncept | Nahlásit problém: `strom error` | Report a problem: `strom error` | Ein Problem melden: `strom error` | Zgłosić problem: `strom error` |
| R13.1 | R13-reporting-a-problem.md | výzkum 1.30.0 | koncept | Jeden příkaz, jeden soubor | One command, one file | Ein Befehl, eine Datei | Jedno polecenie, jeden plik |
| R13.2 | R13-reporting-a-problem.md | výzkum 1.30.0 | koncept | Co zpráva obsahuje a co ne | What the report holds and what not | Was der Bericht enthält und was nicht | Co zawiera raport, a czego nie |
| R13.3 | R13-reporting-a-problem.md | výzkum 1.30.0 | koncept | Který problém, jaký příkaz | Which problem, which command | Welches Problem, welcher Befehl | Jaki problem, jakie polecenie |
| R13.4 | R13-reporting-a-problem.md | výzkum 1.30.0 | koncept | Kde se problém stal a co se stalo | Where the problem happened and what happened | Wo das Problem auftrat und was geschah | Gdzie wystąpił problem i co się stało |
| R13.5 | R13-reporting-a-problem.md | výzkum 1.30.0 | koncept | Údaje osob jen se souhlasem | Data of people only with consent | Daten von Personen nur mit Zustimmung | Dane osób tylko za zgodą |
| R13.6 | R13-reporting-a-problem.md | výzkum 1.30.0 | koncept | Rozbitý výzkum, Archiv Stromu a mimo výzkum | A broken research, the Strom archive and outside a research | Eine beschädigte Forschung, das Strom-Archiv und außerhalb einer Forschung | Uszkodzone badanie, Archiwum Strom i poza badaniem |
| R13.7 | R13-reporting-a-problem.md | výzkum 1.30.0 | koncept | Agent a nahlášení problému | The agent and reporting a problem | Der Agent und das Melden eines Problems | Agent i zgłaszanie problemu |
| R14 | R14-seal-and-integrity.md | výzkum 1.30.1 | koncept | Pečeť a celistvost výzkumu | The seal and the integrity of a research | Siegel und Unversehrtheit der Forschung | Pieczęć i integralność badania |
| R14.1 | R14-seal-and-integrity.md | výzkum 1.30.1 | koncept | Co nesedí s pečetí a cesty dál | What does not match its seal, and the ways on | Was nicht zu seinem Siegel passt, und die Wege weiter | Co nie zgadza się z pieczęcią i drogi dalej |
| R14.1.1 | R14-seal-and-integrity.md | výzkum 1.31.0 | koncept | Historie starší než výzkum: `history-reverted` | A history older than the research: `history-reverted` | Eine Geschichte, älter als die Forschung: `history-reverted` | Historia starsza niż badanie: `history-reverted` |
| R14.2 | R14-seal-and-integrity.md | výzkum 1.30.1 | koncept | Přijmout výzkum tak, jak je: `strom seal accept` | Accepting a research as it is: `strom seal accept` | Die Forschung annehmen, wie sie ist: `strom seal accept` | Przyjąć badanie takie, jakie jest: `strom seal accept` |
| R14.2.1 | R14-seal-and-integrity.md | výzkum 1.30.1 | koncept | Co přijetí udělá | What accepting does | Was das Annehmen tut | Co robi przyjęcie |
| R14.2.2 | R14-seal-and-integrity.md | výzkum 1.30.1 | koncept | Co přijetí hlídá a nikdy neřeší | What accepting guards and never settles | Was das Annehmen hütet und nie regelt | Czego przyjęcie pilnuje i czego nigdy nie rozwiązuje |
| R14.3 | R14-seal-and-integrity.md | výzkum 1.31.0 | koncept | `strom repair` se ptá člověka | `strom repair` asks the person | `strom repair` fragt den Menschen | `strom repair` pyta człowieka |
| R14.3.1 | R14-seal-and-integrity.md | výzkum 1.31.0 | koncept | Vrátit opravu: `strom repair undo` | Undoing a repair: `strom repair undo` | Eine Reparatur rückgängig machen: `strom repair undo` | Cofnąć naprawę: `strom repair undo` |
| R14.4 | R14-seal-and-integrity.md | výzkum 1.49.0 | platí | Přerušený zápis velkého rodokmenu | An interrupted write of a large family tree | Unterbrochenes Schreiben eines großen Stammbaums | Przerwany zapis dużego drzewa |
| A1 | A1-the-app-in-brief.md | aplikace 1.0.0 | platí | Aplikace v kostce | The app in brief | Die App im Überblick | Aplikacja w skrócie |
| A1.1 | A1-the-app-in-brief.md | aplikace 1.0.0 | platí | Rodokmen v prohlížeči, data na zařízení | A family tree in the browser, data on the device | Stammbaum im Browser, Daten auf dem Gerät | Drzewo genealogiczne w przeglądarce, dane na urządzeniu |
| A1.2 | A1-the-app-in-brief.md | aplikace 1.0.0 | platí | Osoby, vztahy a rody | People, relationships and family lines | Personen, Beziehungen und Stammlinien | Osoby, relacje i rody |
| A1.3 | A1-the-app-in-brief.md | aplikace 1.0.0 | platí | Pohledy: okolí jedné osoby | Views: the surroundings of one person | Ansichten: das Umfeld einer Person | Widoki: otoczenie jednej osoby |
| A1.4 | A1-the-app-in-brief.md | aplikace 1.0.0 | platí | Načtení a výstupy | Loading and outputs | Einlesen und Ausgaben | Wczytanie i wyniki |
| A1.5 | A1-the-app-in-brief.md | aplikace 1.0.0 | platí | Prameny, doložení a kontrola | Sources, evidence and checks | Quellen, Belege und Prüfung | Źródła, udokumentowanie i kontrola |
| A1.6 | A1-the-app-in-brief.md | aplikace 1.0.0 | platí | Aplikace a výzkum | The app and the research | App und Forschung | Aplikacja i badanie |
| A1.7 | A1-the-app-in-brief.md | aplikace 3.24.0 | platí | Jak Strom funguje v aplikaci | How Strom works in the app | So funktioniert Strom in der App | Jak działa Strom w aplikacji |
| A2 | A2-loading-a-family-tree.md | aplikace 1.9.0 | platí | Načtení rodokmenu (GEDCOM) | Loading a family tree (GEDCOM) | Einlesen eines Stammbaums (GEDCOM) | Wczytanie drzewa genealogicznego (GEDCOM) |
| A2.1 | A2-loading-a-family-tree.md | aplikace 1.9.0 | platí | Co se načte a co ne | What is loaded and what is not | Was eingelesen wird und was nicht | Co się wczytuje, a co nie |
| A2.1.1 | A2-loading-a-family-tree.md | aplikace 1.9.0 | platí | Souhrn importu | Import summary | Zusammenfassung des Imports | Podsumowanie importu |
| A2.2 | A2-loading-a-family-tree.md | aplikace 1.16.0 | platí | Kódování a verze GEDCOM | Encoding and GEDCOM version | Kodierung und Version von GEDCOM | Kodowanie i wersja GEDCOM |
| A2.3 | A2-loading-a-family-tree.md | aplikace 3.10.0 | platí | Jména a příjmení | Given names and surnames | Vornamen und Nachnamen | Imiona i nazwiska |
| A2.4 | A2-loading-a-family-tree.md | aplikace 3.0.0 | platí | Data a jejich tvary | Dates and their forms | Daten und ihre Formen | Daty i ich formy |
| A2.4.1 | A2-loading-a-family-tree.md | aplikace 3.27.0 | platí | Data psaná lidsky | Dates written the way people write them | Daten, wie Menschen sie schreiben | Daty zapisane tak, jak piszą je ludzie |
| A2.5 | A2-loading-a-family-tree.md | aplikace 3.0.0 | platí | Vztahy a stav páru | Relationships and the status of a couple | Beziehungen und Stand des Paares | Relacje i stan pary |
| A2.6 | A2-loading-a-family-tree.md | aplikace 1.9.4 | platí | Prameny, citace a QUAY | Sources, citations and QUAY | Quellen, Zitationen und QUAY | Źródła, cytaty i QUAY |
| A2.6.1 | A2-loading-a-family-tree.md | aplikace 3.27.0 | platí | Spolehlivost u citace | Reliability at the citation | Zuverlässigkeit bei der Zitation | Wiarygodność przy cytacie |
| A2.7 | A2-loading-a-family-tree.md | aplikace 3.9.0 | platí | Vlastní značky Stromu a co se vrací | Strom's own tags and what comes back | Eigene Tags von Strom und was zurückkommt | Własne znaczniki Stromu i co wraca |
| A2.8 | A2-loading-a-family-tree.md | aplikace 1.0.0 | platí | Opakovaný import a sloučení | Repeated import and merging | Wiederholter Import und Zusammenführen | Ponowny import i scalanie |
| A3 | A3-evidence-in-the-app.md | aplikace 1.4.0 | platí | Doložení v aplikaci | Evidence in the app | Belege in der App | Udokumentowanie w aplikacji |
| A3.1 | A3-evidence-in-the-app.md | aplikace 1.4.0 | platí | Pramen je jeden zápis | A source is one entry | Eine Quelle ist ein Eintrag | Źródło to jeden zapis |
| A3.1.1 | A3-evidence-in-the-app.md | aplikace 3.9.0 | platí | Přepis a Přepis ověřen | Transcript and Transcription verified | Transkription und Abschrift geprüft | Transkrypcja i Transkrypcja zweryfikowana |
| A3.1.2 | A3-evidence-in-the-app.md | aplikace 3.31.0, výzkum 1.36.0 | platí | Smazat pramen u sledovaného stromu | Delete source in a followed tree | Quelle löschen im verfolgten Stammbaum | Usuń źródło w śledzonym drzewie |
| A3.1.3 | A3-evidence-in-the-app.md | aplikace 3.25.0, výzkum 1.29.0 | platí | Potvrdit přepis výzkumu | Confirm the research's transcription | Abschrift der Forschung bestätigen | Potwierdzenie transkrypcji badania |
| A3.2 | A3-evidence-in-the-app.md | aplikace 1.4.0 | platí | Citace: co pramen dokládá | Citation: what a source supports | Zitation: was eine Quelle belegt | Cytat: co źródło dokumentuje |
| A3.2.1 | A3-evidence-in-the-app.md | aplikace 3.1.0 | platí | Výběr pramene | Source picker | Auswahl der Quelle | Wybór źródła |
| A3.2.2 | A3-evidence-in-the-app.md | aplikace 3.29.0 | koncept | Pořadí citací a hlavní citace | The order of citations and the main citation | Reihenfolge der Zitate und Hauptzitat | Kolejność cytatów i cytat główny |
| A3.2.3 | A3-evidence-in-the-app.md | aplikace 1.4.0 | koncept | Odebrat citaci | Remove citation | Zitat entfernen | Usuń cytowanie |
| A3.2.4 | A3-evidence-in-the-app.md | aplikace 3.38.0 | platí | Stejná kniha i pro sourozence | Same book for the siblings | Dasselbe Buch auch für die Geschwister | Ta sama księga także dla rodzeństwa |
| A3.3 | A3-evidence-in-the-app.md | aplikace 3.1.0 | platí | Výřez zápisu | Excerpt of the entry | Ausschnitt des Eintrags | Wycinek zapisu |
| A3.4 | A3-evidence-in-the-app.md | aplikace 1.4.0 | platí | Přílohy | Attachments | Anhänge | Załączniki |
| A3.4.1 | A3-evidence-in-the-app.md | aplikace 3.9.0 | platí | Originály pro výzkum | Originals for the research | Originale für die Forschung | Oryginały dla badania |
| A3.4.2 | A3-evidence-in-the-app.md | aplikace 3.38.0 | platí | Údaje přílohy hned po přidání | An attachment's details right after adding it | Angaben zum Anhang gleich nach dem Hinzufügen | Dane załącznika zaraz po dodaniu |
| A3.5 | A3-evidence-in-the-app.md | aplikace 3.9.0 | platí | Materiály | Materials | Materialien | Materiały |
| A3.5.1 | A3-evidence-in-the-app.md | aplikace 3.30.0 | platí | Okno Materiály | The window Materials | Das Fenster Materialien | Okno Materiały |
| A3.5.2 | A3-evidence-in-the-app.md | aplikace 3.30.0 | platí | Titulek, druh a datum | Title, kind and date | Titel, Art und Datum | Tytuł, rodzaj i data |
| A3.5.3 | A3-evidence-in-the-app.md | aplikace 3.30.0 | platí | Kde je použit | Where used | Wo verwendet | Gdzie użyto |
| A3.5.4 | A3-evidence-in-the-app.md | aplikace 3.30.0 | platí | Připojit k… | Link to… | Verknüpfen mit… | Połącz z… |
| A3.5.5 | A3-evidence-in-the-app.md | aplikace 3.30.0 | platí | Pramen ze souboru a doklad pramene | A source from a file and the evidence of a source | Quelle aus einer Datei und Beleg einer Quelle | Źródło z pliku i dowód źródła |
| A3.5.6 | A3-evidence-in-the-app.md | aplikace 3.30.0 | platí | Odstranit ze stromu a Vrátit | Remove from the tree and Restore | Aus dem Stammbaum entfernen und Wiederherstellen | Usuń z drzewa i Przywróć |
| A3.5.7 | A3-evidence-in-the-app.md | aplikace 3.30.0 | platí | Projít a hromadné úpravy | Go through and bulk edits | Durchgehen und Sammeländerungen | Przejrzyj i zmiany zbiorcze |
| A3.5.8 | A3-evidence-in-the-app.md | aplikace 3.30.0, výzkum 1.35.0 | platí | Roztřídit agentem | Sort with the agent | Mit dem Agenten sortieren | Uporządkuj agentem |
| A3.5.9 | A3-evidence-in-the-app.md | aplikace 3.30.0, výzkum 1.35.0 | platí | Netýká se rodiny | Not about the family | Betrifft nicht die Familie | Nie dotyczy rodziny |
| A3.5.10 | A3-evidence-in-the-app.md | aplikace 3.30.0, výzkum 1.35.0 | platí | Pruh třídění a konec návrhu | The sorting band and the end of the proposal | Das Band des Sortierens und das Ende des Vorschlags | Pasek porządkowania i koniec propozycji |
| A3.5.11 | A3-evidence-in-the-app.md | aplikace 3.30.0, výzkum 1.35.0 | platí | Co roztřídit: dávky a co se nepošle | What to sort: batches and what is not sent | Was sortieren: Stapel und was nicht gesendet wird | Co uporządkować: partie i co się nie wysyła |
| A3.5.12 | A3-evidence-in-the-app.md | aplikace 3.30.0, výzkum 1.35.0 | platí | Běh po dávkách | A run in batches | Ein Lauf in Stapeln | Przebieg partiami |
| A3.5.13 | A3-evidence-in-the-app.md | aplikace 3.30.0, výzkum 1.35.0 | platí | Rub a portrét v návrhu | Back and portrait in the proposal | Rückseite und Porträt im Vorschlag | Rewers i portret w propozycji |
| A3.5.14 | A3-evidence-in-the-app.md | aplikace 3.30.0, výzkum 1.35.0 | platí | Agent nezařadil, Stejný obsah a Zdroj pramene | Not assigned by the agent, Same content and File of a source | Vom Agenten nicht zugeordnet, Gleicher Inhalt und Datei einer Quelle | Agent nie przypisał, Ta sama treść i Plik źródła |
| A3.5.15 | A3-evidence-in-the-app.md | aplikace 3.30.0 | platí | Přidat materiály… v okně | Add materials… in the window | Materialien hinzufügen… im Fenster | Dodaj materiały… w oknie |
| A3.5.16 | A3-evidence-in-the-app.md | aplikace 3.30.0, výzkum 1.35.0 | platí | Smazat natrvalo | Delete permanently | Endgültig löschen | Usuń trwale |
| A3.5.17 | A3-evidence-in-the-app.md | aplikace 3.31.0, výzkum 1.36.0 | platí | Soubor rodokmenu v Materiálech | A family tree file in Materials | Stammbaumdatei in den Materialien | Plik drzewa genealogicznego w Materiałach |
| A3.5.18 | A3-evidence-in-the-app.md | aplikace 3.32.0, výzkum 1.37.0 | platí | Materiál k seznamu osob | Material for a list of people | Material zu einer Personenliste | Materiał do listy osób |
| A3.5.19 | A3-evidence-in-the-app.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Přijatý a odmítnutý návrh | An accepted and a rejected proposal | Angenommener und abgelehnter Vorschlag | Propozycja przyjęta i odrzucona |
| A3.5.20 | A3-evidence-in-the-app.md | aplikace novější než 3.41.0, výzkum novější než 1.46.0 | platí | Kdo je na fotkách | Who is in the photos | Wer ist auf den Fotos | Kto jest na zdjęciach |
| A3.6 | A3-evidence-in-the-app.md | aplikace 3.3.0 | platí | Prameny osoby | Sources of a person | Quellen einer Person | Źródła osoby |
| A3.7 | A3-evidence-in-the-app.md | aplikace 3.4.0 | platí | Kde chybí doklady | Where evidence is missing | Wo Belege fehlen | Gdzie brakuje dowodów |
| A3.8 | A3-evidence-in-the-app.md | aplikace 3.14.0 | platí | Obraz jen ve výzkumu | Image only in the research | Bild nur in der Forschung | Obraz tylko w badaniu |
| A3.9 | A3-evidence-in-the-app.md | aplikace 3.27.0 | platí | Kde zápis v knize stojí | Where the entry stands in the book | Wo der Eintrag im Buch steht | Gdzie stoi wpis w księdze |
| A3.9.1 | A3-evidence-in-the-app.md | aplikace 3.27.0, výzkum 1.31.0 | platí | Rozdělit umístění podle návrhu | Split as suggested | Nach Vorschlag aufteilen | Podziel według propozycji |
| A4 | A4-surnames-and-families.md | aplikace 1.15.0 | platí | Rody a příjmení | Family lines and surnames | Stammlinien und Nachnamen | Rody i nazwiska |
| A4.1 | A4-surnames-and-families.md | aplikace 3.19.0 | platí | Rod a jeho zakladatel | A family line and its founder | Die Stammlinie und ihr Stammvater | Ród i jego założyciel |
| A4.1.1 | A4-surnames-and-families.md | aplikace 3.19.0 | platí | Ruční úprava rodu | Editing a family line by hand | Stammlinie von Hand bearbeiten | Ręczna edycja rodu |
| A4.2 | A4-surnames-and-families.md | aplikace 3.19.0 | platí | Rodný rod, přivdaní a přiženění | Family line by birth, and those who married in | Herkunftslinie und Eingeheiratete | Ród z urodzenia i osoby wżenione |
| A4.3 | A4-surnames-and-families.md | aplikace 3.19.0 | platí | Malé rody a Další rodiny | Small family lines and Other families | Kleine Stammlinien und Weitere Familien | Małe rody i Inne rodziny |
| A4.4 | A4-surnames-and-families.md | aplikace 3.19.0 | platí | Pořadí a názvy rodů | Order and names of family lines | Reihenfolge und Namen der Stammlinien | Kolejność i nazwy rodów |
| A4.5 | A4-surnames-and-families.md | aplikace 1.16.0 | platí | Ženské a mužské tvary příjmení | Feminine and masculine forms of a surname | Weibliche und männliche Formen des Nachnamens | Żeńskie i męskie formy nazwiska |
| A4.6 | A4-surnames-and-families.md | aplikace 3.13.0 | platí | Příjmení po sňatku a používané příjmení | Married surname and the surname in use | Ehename und geführter Nachname | Nazwisko po ślubie i używane nazwisko |
| A4.6.1 | A4-surnames-and-families.md | aplikace 3.31.0, výzkum 1.36.0 | platí | Více sňatků: příjmení z posledního sňatku | Several marriages: the surname of the last marriage | Mehrere Ehen: der Nachname aus der letzten Ehe | Kilka małżeństw: nazwisko z ostatniego małżeństwa |
| A4.6.2 | A4-surnames-and-families.md | aplikace 3.31.0, výzkum 1.36.0 | platí | Ruční změna příjmení po sňatku | Changing the married surname by hand | Den Ehenamen von Hand ändern | Ręczna zmiana nazwiska po ślubie |
| A4.6.3 | A4-surnames-and-families.md | aplikace 3.39.0, výzkum 1.44.0 | platí | Obě příjmení jako jedno jméno | Both surnames as one name | Beide Nachnamen als ein Name | Oba nazwiska jako jedno |
| A4.7 | A4-surnames-and-families.md | aplikace 1.15.0 | platí | Tvary příjmení stromu a návrhy z výzkumu | Surname spellings of the tree and suggestions from the research | Namensschreibweisen des Stammbaums und Vorschläge aus der Forschung | Formy nazwiska drzewa i propozycje z badania |
| A4.7.1 | A4-surnames-and-families.md | aplikace 3.38.0 | platí | Jiné tvary jména a jejich druh | Other forms of the name and their kind | Andere Namensformen und ihre Art | Inne formy imienia i nazwiska i ich rodzaj |
| A4.8 | A4-surnames-and-families.md | aplikace 3.0.0 | platí | Hledání a řazení jmen | Searching and sorting names | Suche und Sortierung von Namen | Wyszukiwanie i sortowanie imion i nazwisk |
| A4.8.1 | A4-surnames-and-families.md | aplikace 3.28.0 | platí | Stejná jména ve výběru osoby | Same names in a person list | Gleiche Namen in der Personenauswahl | Te same imiona i nazwiska w wyborze osoby |
| A4.8.2 | A4-surnames-and-families.md | aplikace 3.32.0 | platí | Rozsah hledání: Celý strom, Přímá linie, V pohledu | Search scope: Whole tree, Direct line, In view | Suchbereich: Ganzer Stammbaum, Direkte Linie, In der Ansicht | Zakres wyszukiwania: Całe drzewo, Linia prosta, W widoku |
| A5 | A5-tree-check.md | aplikace 1.0.0 | platí | Kontrola stromu | Tree check | Prüfung des Stammbaums | Kontrola drzewa |
| A5.1 | A5-tree-check.md | aplikace 3.17.0 | platí | Kontrola a její nálezy | The check and its findings | Die Prüfung und ihre Befunde | Kontrola i jej wyniki |
| A5.1.1 | A5-tree-check.md | aplikace 1.10.0 | platí | Oprava jedním klikem | One-click fix | Behebung mit einem Klick | Naprawa jednym kliknięciem |
| A5.1.2 | A5-tree-check.md | aplikace 3.33.0 | platí | Rozsah a kde se kontrola spouští | Scope and where the check starts | Umfang und wo die Prüfung startet | Zakres i gdzie uruchamia się kontrolę |
| A5.1.3 | A5-tree-check.md | aplikace 3.33.0 | platí | Zabudované kontroly a doporučené kroky | Built-in checks and suggested steps | Eingebaute Prüfungen und empfohlene Schritte | Wbudowane kontrole i zalecane kroki |
| A5.1.4 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Řádky a kroky výzkumu | The research's rows and steps | Zeilen und Schritte der Forschung | Wiersze i kroki badania |
| A5.1.5 | A5-tree-check.md | aplikace 3.33.0 | platí | Starší zprávy, tisk a Uložit HTML | Older reports, print and Save HTML | Ältere Berichte, Drucken und HTML speichern | Starsze raporty, druk i Zapisz HTML |
| A5.1.6 | A5-tree-check.md | aplikace 3.33.0 | platí | AI kontroly ve volbě | AI checks in the choice | KI-Prüfungen in der Wahl | Kontrole AI w wyborze |
| A5.1.7 | A5-tree-check.md | aplikace 3.33.0 | platí | Běh AI kontroly | The AI check at work | Die KI-Prüfung bei der Arbeit | Kontrola AI w toku |
| A5.1.8 | A5-tree-check.md | aplikace 3.33.0 | platí | Nálezy AI a rozhodnutí | AI findings and decisions | KI-Befunde und Entscheidungen | Ustalenia AI i decyzje |
| A5.1.9 | A5-tree-check.md | aplikace 3.33.0 | platí | Souhrn a pořadí kroků podle AI | Summary and order of steps by the AI | Übersicht und Reihenfolge der Schritte nach der KI | Podsumowanie i kolejność kroków według AI |
| A5.1.10 | A5-tree-check.md | aplikace 3.39.0 | platí | Zprávy na jednom místě a tečka nových nálezů | Reports in one place and the dot of new findings | Berichte an einem Ort und der Punkt neuer Befunde | Raporty w jednym miejscu i kropka nowych ustaleń |
| A5.1.11 | A5-tree-check.md | aplikace 3.39.0, výzkum 1.44.0 | platí | AI kontrola hned, nebo po aktuálním úkolu | An AI check now or after the current task | KI-Prüfung sofort oder nach der aktuellen Aufgabe | Kontrola AI teraz lub po bieżącym zadaniu |
| A5.2 | A5-tree-check.md | aplikace 1.16.0 | platí | Vazby v rodině | Family links | Verbindungen in der Familie | Relacje w rodzinie |
| A5.3 | A5-tree-check.md | aplikace 3.17.0 | platí | Data a věk | Dates and age | Daten und Alter | Daty i wiek |
| A5.3.1 | A5-tree-check.md | aplikace 3.40.0 s výzkumem 1.45.0 | platí | Alternativní záznam narození nebo úmrtí | Alternative record of the birth or death | Alternativer Eintrag der Geburt oder des Todes | Alternatywny zapis urodzenia lub zgonu |
| A5.3.2 | A5-tree-check.md | aplikace 3.40.0 s výzkumem 1.45.0 | platí | Sourozenci stejného jména a sourozenci narození blízko sebe | Siblings of the same name and siblings born close together | Geschwister mit gleichem Vornamen und kurz nacheinander geborene Geschwister | Rodzeństwo o tym samym imieniu i rodzeństwo urodzone blisko siebie |
| A5.4 | A5-tree-check.md | aplikace 3.9.0 | platí | Prameny, přílohy a sloučení při importu | Sources, attachments and merges on import | Quellen, Anhänge und Verschmelzung beim Import | Źródła, załączniki i scalenie przy imporcie |
| A5.5 | A5-tree-check.md | aplikace 3.17.0 | platí | Stopy: kmotři a zápisy míst | Leads: godparents and spellings of places | Hinweise: Paten und Schreibungen von Orten | Wskazówki: chrzestni i zapisy miejsc |
| A5.5.1 | A5-tree-check.md | aplikace 3.17.0 | platí | Jak se pozná tentýž kmotr | How the same godparent is recognised | Wie derselbe Pate erkannt wird | Jak rozpoznaje się tego samego chrzestnego |
| A5.5.2 | A5-tree-check.md | aplikace 3.40.0 s výzkumem 1.45.0 | platí | Rodné příjmení po manželovi | Birth surname after the husband | Geburtsname nach dem Ehemann | Nazwisko rodowe po mężu |
| A5.6 | A5-tree-check.md | aplikace 3.17.0 | platí | Možná duplicitní osoba | Possible duplicate person | Mögliche doppelte Person | Możliwy duplikat osoby |
| A5.6.1 | A5-tree-check.md | aplikace 3.17.0 (výzkum 1.22.0) | platí | Verdikt výzkumu | The research's verdict | Urteil der Forschung | Werdykt badania |
| A5.6.2 | A5-tree-check.md | aplikace 1.4.0 | platí | Upozornění při zadávání osoby | Warning when entering a person | Hinweis beim Erfassen einer Person | Podpowiedź przy wpisywaniu osoby |
| A5.6.3 | A5-tree-check.md | aplikace 3.38.0 | platí | Sloučit osoby | Merge people | Personen zusammenführen | Scalanie osób |
| A5.7 | A5-tree-check.md | aplikace 3.17.0 (výzkum 1.22.0) | platí | Není chyba | Not an error | Kein Fehler | To nie błąd |
| A5.8 | A5-tree-check.md | aplikace 3.17.0 | platí | Přehled stromu → Kvalita dat | Tree overview → Data quality | Stammbaum-Überblick → Datenqualität | Przegląd drzewa → Jakość danych |
| A5.9 | A5-tree-check.md | výzkum 1.38.0 | platí | `strom health` v terminálu | `strom health` in the terminal | `strom health` im Terminal | `strom health` w terminalu |
| A5.9.1 | A5-tree-check.md | výzkum 1.38.0 | platí | AI kontroly v terminálu: `strom health --ai` a `strom audit` | AI checks in the terminal: `strom health --ai` and `strom audit` | KI-Prüfungen im Terminal: `strom health --ai` und `strom audit` | Kontrole AI w terminalu: `strom health --ai` i `strom audit` |
| A5.10 | A5-tree-check.md | aplikace 3.33.0 | platí | Domy v kontrole | Houses in the check | Häuser in der Prüfung | Domy w kontroli |
| A5.11 | A5-tree-check.md | aplikace 3.33.0 | platí | Co hledá která zabudovaná kontrola aplikace | What each built-in check of the app looks for | Was jede eingebaute Prüfung der App sucht | Czego szuka każda wbudowana kontrola aplikacji |
| A5.11.1 | A5-tree-check.md | aplikace 3.33.0 | platí | Chyby v datech | Data issues | Fehler in den Daten | Błędy w danych |
| A5.11.2 | A5-tree-check.md | aplikace 3.33.0 | platí | Úplnost a doklady | Completeness and evidence | Vollständigkeit und Belege | Kompletność i dowody |
| A5.11.3 | A5-tree-check.md | aplikace 3.33.0 | platí | Struktura | Structure | Struktur | Struktura |
| A5.11.4 | A5-tree-check.md | aplikace 3.33.0 | platí | Bezpečí dat | Data safety | Datensicherheit | Bezpieczeństwo danych |
| A5.11.5 | A5-tree-check.md | aplikace 3.33.0 | platí | Pokrytí předků | Ancestor coverage | Abdeckung der Vorfahren | Pokrycie przodków |
| A5.11.6 | A5-tree-check.md | aplikace 3.33.0 | platí | Místa k určení | Places to identify | Zu bestimmende Orte | Miejsca do określenia |
| A5.11.7 | A5-tree-check.md | aplikace 3.33.0 | platí | Domy | Houses | Häuser | Domy |
| A5.12 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Co hledají řádky výzkumu | What the research's rows look for | Was die Zeilen der Forschung suchen | Czego szukają wiersze badania |
| A5.12.1 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Jistota údajů z výzkumu | Certainty of research facts | Sicherheit der Forschungsangaben | Pewność danych z badania |
| A5.12.2 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Čeká na vyřízení a audit úkolů | Awaiting action and task audit | Ausstehend und Prüfung der Aufgaben | Oczekujące i audyt zadań |
| A5.12.3 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Linie a fronta | Directions and queue | Richtungen und Warteschlange | Linie i kolejka |
| A5.12.4 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Opravy Stromu | Strom fixes | Strom-Korrekturen | Poprawki Stromu |
| A5.12.5 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Ověření proti originálům | Verification against originals | Abgleich mit Originalen | Weryfikacja z oryginałami |
| A5.12.6 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Rozhodnutí | Decisions | Entscheidungen | Decyzje |
| A5.12.7 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Konce větví | Branch ends | Enden der Zweige | Końce gałęzi |
| A5.12.8 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Materiály a dávky | Material and batches | Material und Stapel | Materiały i partie |
| A5.12.9 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Konzistence výzkumu | Research consistency | Konsistenz der Forschung | Spójność badań |
| A5.12.10 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Růst stromu | Tree growth | Wachstum des Stammbaums | Wzrost drzewa |
| A5.13 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Co dělá která AI kontrola | What each AI check does | Was jede KI-Prüfung tut | Co robi każda kontrola AI |
| A5.13.1 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | G · Kde hledat dál | G · Where to search next | G · Wo weitersuchen | G · Gdzie szukać dalej |
| A5.13.2 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | A · Vyprávění a poznámky | A · Stories and notes | A · Erzählungen und Notizen | A · Opowieści i notatki |
| A5.13.3 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | B · Hypotézy a rozpory | B · Hypotheses and conflicts | B · Hypothesen und Widersprüche | B · Hipotezy i sprzeczności |
| A5.13.4 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | C · Nedokončený převod | C · Unfinished import | C · Unvollständige Übernahme | C · Niedokończony import |
| A5.13.5 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | D · Místa | D · Places | D · Orte | D · Miejsca |
| A5.13.6 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | H · Prameny | H · Sources | H · Quellen | H · Źródła |
| A5.13.7 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | I · Jména v rodu | I · Names in a family line | I · Namen im Geschlecht | I · Nazwiska w rodzie |
| A5.13.8 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | L · Domy | L · Houses | L · Häuser | L · Domy |
| A5.13.9 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | E · Možné duplicity | E · Possible duplicates | E · Mögliche Dubletten | E · Możliwe duplikaty |
| A5.13.10 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | F · Citace proti přepisu | F · Citation against transcript | F · Zitat gegen Abschrift | F · Cytat a odpis |
| A5.13.11 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | J · Rodiny a mezery | J · Families and gaps | J · Familien und Lücken | J · Rodziny i luki |
| A5.13.12 | A5-tree-check.md | aplikace 3.33.0, výzkum 1.38.0 | platí | K · Životopis a čas | K · Life and time | K · Lebenslauf und Zeit | K · Życiorys i czas |
| A6 | A6-views.md | aplikace 1.0.0 | platí | Pohledy a výběr osob | Views and the choice of people | Ansichten und Auswahl der Personen | Widoki i wybór osób |
| A6.1 | A6-views.md | aplikace 1.0.0 | platí | Okolí ústřední osoby v pohledu Rodina | The surroundings of the central person in the Family view | Umfeld der zentralen Person in der Ansicht Familie | Otoczenie osoby w centrum w widoku Rodzina |
| A6.1.1 | A6-views.md | aplikace 1.0.0 | platí | Výchozí osoba a pohled | Default person and view | Standardperson und -ansicht | Domyślna osoba i widok |
| A6.1.2 | A6-views.md | aplikace 3.27.0 | platí | Rozestupy: Normální a Husté | Spacing: Normal and Dense | Abstände: Normal und Dicht | Odstępy: Normalne i Gęste |
| A6.1.3 | A6-views.md | aplikace 3.28.0 | platí | Děti a sourozenci najednou | Children and siblings at once | Kinder und Geschwister auf einmal | Dzieci i rodzeństwo naraz |
| A6.1.4 | A6-views.md | aplikace 3.29.0 | koncept | Fotka na kartě | Photo on the card | Foto auf der Karte | Zdjęcie na karcie |
| A6.1.5 | A6-views.md | aplikace 3.30.0 | koncept | Značení linií | Lineage markers | Linienmarkierung | Oznaczenie linii |
| A6.1.6 | A6-views.md | aplikace 3.30.0 | platí | Zpět na výchozí osobu: ⌂ | Back to the default person: ⌂ | Zurück zur Standardperson: ⌂ | Powrót do osoby domyślnej: ⌂ |
| A6.1.7 | A6-views.md | aplikace 3.33.0 | platí | Pořadí sňatků | Order of marriages | Reihenfolge der Ehen | Kolejność małżeństw |
| A6.1.8 | A6-views.md | aplikace 3.37.0 | platí | Rodiče na místě, když jsou předci příbuzní přes víc větví | Parents in place where ancestors are related through more than one line | Eltern an Ort und Stelle, wenn Vorfahren über mehrere Linien verwandt sind | Rodzice na miejscu, gdy przodkowie są spokrewnieni przez kilka linii |
| A6.1.9 | A6-views.md | aplikace 3.44.0 | platí | Velký strom | A large tree | Ein großer Stammbaum | Duże drzewo |
| A6.2 | A6-views.md | aplikace 1.4.0 | platí | Pohled Potomci | The Descendants view | Ansicht Nachkommen | Widok Potomkowie |
| A6.3 | A6-views.md | aplikace 1.5.0 | platí | Časová osa | Timeline | Zeitleiste | Oś czasu |
| A6.3.1 | A6-views.md | aplikace 3.31.0 | platí | Řádek dějin přes celou osu | The history row across the whole timeline | Die Zeile der Geschichte über die ganze Zeitleiste | Wiersz historii przez całą oś |
| A6.3.2 | A6-views.md | aplikace 3.31.0 | platí | Volby dějin: druhy a země | History options: kinds and country | Optionen der Geschichte: Arten und Land | Opcje historii: rodzaje i kraj |
| A6.3.3 | A6-views.md | aplikace 3.31.0 | platí | Místní dějiny na čarách osob | Local history on the life lines | Ortsgeschichte auf den Lebenslinien | Historia lokalna na liniach życia |
| A6.3.4 | A6-views.md | aplikace 3.35.0 | platí | Detail osoby na ose, přiblížení a čára času | The person's detail on the axis, zoom and the line of time | Personendetail auf der Achse, Zoom und Zeitlinie | Szczegóły osoby na osi, przybliżenie i linia czasu |
| A6.3.5 | A6-views.md | aplikace 3.36.0 | platí | Oddíl Rodina a kruhy příbuznosti | The Family section and the circles of kinship | Der Abschnitt Familie und die Verwandtschaftskreise | Sekcja Rodzina i kręgi pokrewieństwa |
| A6.3.6 | A6-views.md | aplikace 3.36.0 | platí | Rodina osoby na ose a společný čas | A person's family on the axis and the shared time | Die Familie einer Person auf der Achse und die gemeinsame Zeit | Rodzina osoby na osi i wspólny czas |
| A6.3.7 | A6-views.md | aplikace 3.36.0 | platí | Vztah k osobě v chronologii | The relation to the person in the chronology | Die Beziehung zur Person in der Chronologie | Relacja z osobą w chronologii |
| A6.3.8 | A6-views.md | aplikace 3.36.0 | platí | Dějiny za života osoby | A person's history during the life | Geschichte zu Lebzeiten einer Person | Historia za życia osoby |
| A6.3.9 | A6-views.md | aplikace 3.37.0 | platí | Sloupec jmen | The column of names | Die Namensspalte | Kolumna imion i nazwisk |
| A6.4 | A6-views.md | aplikace 1.8.0 | platí | Vějíř | Fan | Fächer | Wachlarz |
| A6.4.1 | A6-views.md | aplikace 3.30.0 | platí | Barvy rodů a zvýraznění rodu | Family line colours and highlighting a family line | Stammlinienfarben und Hervorheben einer Stammlinie | Kolory rodów i wyróżnienie rodu |
| A6.4.2 | A6-views.md | aplikace 3.31.0 | platí | Vzhled vějíře | Fan appearance | Darstellung des Fächers | Wygląd wachlarza |
| A6.4.3 | A6-views.md | aplikace 3.31.0 | platí | Vzhled plakátu | Poster appearance | Darstellung des Posters | Wygląd plakatu |
| A6.5 | A6-views.md | aplikace 1.10.0 | platí | Mapa | Map | Karte | Mapa |
| A6.5.1 | A6-views.md | aplikace 1.10.0 | platí | Odkud mapa bere polohu místa | Where the map gets a place's location | Woher die Karte die Lage eines Ortes nimmt | Skąd mapa bierze położenie miejsca |
| A6.5.2 | A6-views.md | aplikace 3.25.0 | platí | Místa mimo mapu dohledat ve výzkumu | Looking up places off the map in the research | Orte ohne Karte in der Forschung suchen | Odszukanie miejsc poza mapą w badaniu |
| A6.5.3 | A6-views.md | aplikace 2.4.0 | platí | Migrace v čase | Migration over time | Migration im Zeitverlauf | Migracja w czasie |
| A6.5.4 | A6-views.md | aplikace 3.28.0 | platí | Cesta předků k osobě | The ancestors' path to a person | Der Weg der Vorfahren zu einer Person | Droga przodków do osoby |
| A6.5.5 | A6-views.md | aplikace 3.28.0 | platí | Barvy rodů a legenda Rody | Line colours and the Family lines legend | Linienfarben und die Legende Stammlinien | Kolory rodów i legenda Rody |
| A6.5.6 | A6-views.md | aplikace 3.28.0 | platí | Přehrát cestu k osobě | Playing the path to a person | Den Weg zu einer Person abspielen | Odtwarzanie drogi do osoby |
| A6.5.7 | A6-views.md | aplikace 3.31.0 | platí | Mapa s rozsahem Výběr | The map with the scope Selection | Die Karte mit dem Bereich Auswahl | Mapa z zakresem Wybór |
| A6.5.8 | A6-views.md | aplikace 3.31.0 | platí | Osoby výběru bez místa | People of the selection without a place | Personen der Auswahl ohne Ort | Osoby z wyboru bez miejsca |
| A6.5.9 | A6-views.md | aplikace 3.37.0 | platí | Zdroj polohy | The source of a location | Herkunft der Position | Źródło położenia |
| A6.5.10 | A6-views.md | aplikace 3.37.0 | platí | Okno Místa: stav a co je na řadě | The Places window: the state and whose turn it is | Fenster Orte: Zustand und wer an der Reihe ist | Okno Miejsca: stan i kto jest na kolei |
| A6.5.11 | A6-views.md | aplikace 3.37.0 | platí | Mapa nenašla | Not found by the map | Von der Karte nicht gefunden | Mapa nie znalazła |
| A6.5.12 | A6-views.md | aplikace 3.37.0 | platí | Místo v detailu osoby | A place in the person's detail | Ort im Personendetail | Miejsce w szczegółach osoby |
| A6.5.13 | A6-views.md | aplikace 3.39.0 | platí | Cesta předků po domech | The ancestors' path by houses | Der Weg der Vorfahren über die Häuser | Droga przodków przez domy |
| A6.6 | A6-views.md | aplikace 3.21.0 | platí | Výběr osob | The selection of people | Personenauswahl | Wybór osób |
| A6.6.1 | A6-views.md | aplikace 3.31.0 | platí | Nabídka Výběr ▾ | The menu Selection ▾ | Das Menü Auswahl ▾ | Menu Wybór ▾ |
| A6.6.2 | A6-views.md | aplikace 3.31.0 | platí | Skrýt ostatní | Hide others | Andere ausblenden | Ukryj pozostałe |
| A6.6.3 | A6-views.md | aplikace 3.31.0 | platí | Ústřední osoba mimo výběr | The central person outside the selection | Die zentrale Person außerhalb der Auswahl | Osoba w centrum poza wyborem |
| A6.6.4 | A6-views.md | aplikace 3.31.0 | platí | Výběr v oknech a v paměti | The selection in windows and in memory | Die Auswahl in Fenstern und im Speicher | Wybór w oknach i w pamięci |
| A6.6.5 | A6-views.md | aplikace 3.36.0 | platí | Rodina osoby jako výběr | Family of a person as the selection | Die Familie einer Person als Auswahl | Rodzina osoby jako wybór |
| A6.7 | A6-views.md | aplikace 3.27.0 | platí | Tabulka | Table | Tabelle | Tabela |
| A6.7.1 | A6-views.md | aplikace 3.27.0 | platí | Svazky v tabulce osob | Unions in the People table | Verbindungen in der Personentabelle | Związki w tabeli osób |
| A6.7.2 | A6-views.md | aplikace 3.27.0 | platí | Sloupce | Columns | Spalten | Kolumny |
| A6.7.3 | A6-views.md | aplikace 3.27.0 | platí | Dopočtené a náhradní hodnoty | Computed and substitute values | Berechnete und Ersatzwerte | Wartości obliczone i zastępcze |
| A6.7.4 | A6-views.md | aplikace 3.27.0 | platí | Úplnost a řádek pokrytí | Completeness and the coverage row | Vollständigkeit und Abdeckungszeile | Kompletność i wiersz pokrycia |
| A6.7.5 | A6-views.md | aplikace 3.27.0 | platí | Nálezy kontroly v buňkách | Findings of the check in the cells | Befunde der Prüfung in den Zellen | Ustalenia kontroli w komórkach |
| A6.7.6 | A6-views.md | aplikace 3.27.0 | platí | Filtr, hledání a řazení | Filter, search and sort | Filter, Suche und Sortierung | Filtr, wyszukiwanie i sortowanie |
| A6.7.7 | A6-views.md | aplikace 3.27.0 | platí | Pohledy tabulky | Table views | Tabellenansichten | Widoki tabeli |
| A6.7.8 | A6-views.md | aplikace 3.27.0 | platí | Akce u řádku a úpravy | Row actions and edits | Zeilenaktionen und Bearbeitung | Akcje wiersza i edycja |
| A6.7.9 | A6-views.md | aplikace 3.27.0 | platí | Export CSV a XLSX | CSV and XLSX export | CSV- und XLSX-Export | Eksport CSV i XLSX |
| A6.7.10 | A6-views.md | aplikace 3.27.0 | platí | Události v řádcích | Events in rows | Ereignisse in Zeilen | Wydarzenia w wierszach |
| A6.7.11 | A6-views.md | aplikace 3.27.0 | platí | Prameny v řádcích | Sources in rows | Quellen in Zeilen | Źródła w wierszach |
| A6.7.12 | A6-views.md | aplikace 3.27.0 | platí | Citace a kmotři v tabulce osob | Citations and godparents in the People table | Quellenangaben und Paten in der Personentabelle | Cytowania i chrzestni w tabeli osób |
| A6.7.13 | A6-views.md | aplikace 3.27.0 | platí | Značky v buňkách | Marks in the cells | Zeichen in den Zellen | Oznaczenia w komórkach |
| A6.7.14 | A6-views.md | aplikace 3.27.0 | platí | Výzkum v tabulce | The research in the Table | Die Forschung in der Tabelle | Badanie w tabeli |
| A6.7.15 | A6-views.md | aplikace 3.27.0 | platí | Aktivní buňka, nabídka buňky a úprava na místě | The active cell, the cell menu and editing in place | Aktive Zelle, Zellenmenü und Bearbeiten an Ort und Stelle | Aktywna komórka, menu komórki i edycja w miejscu |
| A6.7.16 | A6-views.md | aplikace 3.30.0 | platí | Odkazy na osoby a skoky ‹ › | Links to people and jumps ‹ › | Links zu Personen und Sprünge ‹ › | Odnośniki do osób i skoki ‹ › |
| A6.7.17 | A6-views.md | aplikace 3.30.0 | platí | Ukotvené řádky | Pinned rows | Angeheftete Zeilen | Przypięte wiersze |
| A6.7.18 | A6-views.md | aplikace 3.30.0 | platí | Výzkum v Tabulce dalšího okna | The research in the Table of another window | Die Forschung in der Tabelle eines weiteren Fensters | Badanie w tabeli innego okna |
| A6.7.19 | A6-views.md | aplikace 3.30.0 | platí | Rozsah: seznam osob | Scope: a list of people | Umfang: eine Personenliste | Zakres: lista osób |
| A6.7.20 | A6-views.md | aplikace 3.30.0 | platí | Seskupit podle | Group by | Gruppieren nach | Grupuj według |
| A6.7.21 | A6-views.md | aplikace 3.38.0 | platí | Výběr řádků a Vyplnit u vybraných | Selecting rows and Fill in for the selected | Zeilen auswählen und Bei Ausgewählten ausfüllen | Zaznaczanie wierszy i Wypełnij u zaznaczonych |
| A6.8 | A6-views.md | aplikace 3.28.0 | platí | Pohled v samostatném okně | A view in a separate window | Ansicht in einem eigenen Fenster | Widok w osobnym oknie |
| A6.8.1 | A6-views.md | aplikace 3.28.0 | platí | Vybraná osoba | Chosen person | Gewählte Person | Wybrana osoba |
| A6.8.2 | A6-views.md | aplikace 3.28.0 | platí | Když hlavní okno chybí | When the main window is missing | Wenn das Hauptfenster fehlt | Gdy brakuje okna głównego |
| A6.8.3 | A6-views.md | aplikace 3.28.0 | platí | Druhá karta aplikace | A second tab of the app | Ein zweiter Tab der App | Druga karta aplikacji |
| A6.8.4 | A6-views.md | aplikace 3.30.0 | platí | Co výběr v dalším okně udělá v hlavním okně | What a choice in another window does in the main window | Was eine Wahl in einem weiteren Fenster im Hauptfenster bewirkt | Co wybór w kolejnym oknie zrobi w oknie głównym |
| A6.8.5 | A6-views.md | aplikace 3.35.0 | platí | Zapamatovaná okna | Remembered windows | Gemerkte Fenster | Zapamiętane okna |
| A6.8.6 | A6-views.md | aplikace 3.35.0 | platí | Zapamatované okno na jiné obrazovce | A remembered window on another screen | Ein gemerktes Fenster auf einem anderen Bildschirm | Zapamiętane okno na innym ekranie |
| A6.9 | A6-views.md | aplikace novější než 3.41.0 | platí | Průlet stromem, fotkami a domy | Slideshow of the tree, photos and houses | Diashow von Stammbaum, Fotos und Häusern | Pokaz drzewa, zdjęć i domów |
| A7 | A7-book-pages-and-export.md | aplikace 1.0.0 | platí | Kniha, stránky a export | Book, pages and export | Buch, Seiten und Export | Księga, strony i eksport |
| A7.1 | A7-book-pages-and-export.md | aplikace 1.2.0 | neplatí od 3.33.0 | Kdo je žijící osoba | Who is a living person | Wer eine lebende Person ist | Kto jest osobą żyjącą |
| A7.2 | A7-book-pages-and-export.md | aplikace 1.2.0 | neplatí od 3.33.0 | Ochrana žijících | Privacy of living people | Schutz lebender Personen | Ochrona osób żyjących |
| A7.2.1 | A7-book-pages-and-export.md | aplikace 1.2.0 | neplatí od 3.33.0 | Výchozí ochrana podle výstupu | Default privacy by output | Standardschutz je nach Ausgabe | Domyślna ochrona według wyniku |
| A7.3 | A7-book-pages-and-export.md | aplikace 2.4.0 | platí | Obsah souboru | Content of the file | Inhalt der Datei | Zawartość pliku |
| A7.4 | A7-book-pages-and-export.md | aplikace 3.19.0 | platí | Kniha rodu | Family book | Familienbuch | Księga rodu |
| A7.4.1 | A7-book-pages-and-export.md | aplikace 3.19.0 | platí | Výběr osob do knihy a stránek | Choice of people for the book and the pages | Auswahl der Personen für Buch und Seiten | Wybór osób do księgi i stron |
| A7.4.2 | A7-book-pages-and-export.md | aplikace 3.36.0 | platí | Osoba a rodina v knize, na stránkách a v dárku | The person and the family in the book, the pages and the gift | Person und Familie im Buch, auf den Seiten und im Geschenk | Osoba i rodzina w księdze, na stronach i w prezencie |
| A7.4.3 | A7-book-pages-and-export.md | aplikace 3.37.0 | platí | Vějíř předků v knize a na rodinných stránkách | The ancestor fan in the book and on the family pages | Der Ahnenfächer im Buch und auf den Familienseiten | Wachlarz przodków w księdze i na stronach rodziny |
| A7.5 | A7-book-pages-and-export.md | aplikace 3.20.0 | platí | Stránky rodu a stránky stromu | Family pages and tree pages | Familienseiten und Seiten des Stammbaums | Strony rodu i strony drzewa |
| A7.5.1 | A7-book-pages-and-export.md | aplikace 3.31.0 | platí | Dějiny na časové ose rodu | History on the timeline of a line | Geschichte auf der Zeitleiste der Stammlinie | Historia na osi czasu rodu |
| A7.6 | A7-book-pages-and-export.md | aplikace 3.18.0 | platí | Stránka osoby | Person page | Personenseite | Strona osoby |
| A7.7 | A7-book-pages-and-export.md | aplikace 1.0.0 | platí | Uložené HTML (samostatný soubor) | Saved HTML (a standalone file) | Gespeichertes HTML (eigenständige Datei) | Zapisany HTML (samodzielny plik) |
| A7.8 | A7-book-pages-and-export.md | aplikace 2.8.0 | platí | Vyprávění | Stories | Erzählungen | Opowieść |
| A7.9 | A7-book-pages-and-export.md | aplikace 3.33.0 | platí | Darovat rodokmen | Give a family tree | Stammbaum verschenken | Podarować rodowód |
| A7.9.1 | A7-book-pages-and-export.md | aplikace 3.33.0 | platí | Kdo v rodokmenu bude (výřez) | Who is in it (the cut) | Wer dazugehört (der Ausschnitt) | Kto w nim będzie (wycinek) |
| A7.9.2 | A7-book-pages-and-export.md | aplikace 3.33.0 | platí | Údaje žijících v daru | Living people in the gift | Lebende Personen im Geschenk | Dane żyjących w prezencie |
| A7.9.3 | A7-book-pages-and-export.md | aplikace 3.33.0 | platí | Co v balíčku bude | What the package holds | Inhalt des Pakets | Co będzie w paczce |
| A7.9.4 | A7-book-pages-and-export.md | aplikace 3.33.0 | platí | Průvodní list (Začít zde) | Cover letter (Start here) | Begleitbrief (Hier beginnen) | List przewodni (Zacznij tutaj) |
| A7.9.5 | A7-book-pages-and-export.md | aplikace 3.33.0 | platí | Hromadně pro seznam osob nebo výběr | In bulk for a list of people or a selection | In Serie für eine Personenliste oder Auswahl | Hurtowo dla listy osób lub wyboru |
| A7.9.6 | A7-book-pages-and-export.md | aplikace 3.33.0 | platí | Rozsah exportu Rodokmen osoby | The export scope Person’s family tree | Exportumfang Stammbaum einer Person | Zakres eksportu Rodowód osoby |
| A7.9.7 | A7-book-pages-and-export.md | aplikace 3.36.0 | platí | Rozšířený výřez (osoby mimo strom) | Extended cut (people outside the tree) | Erweiterter Ausschnitt (Personen außerhalb des Stammbaums) | Rozszerzony wycinek (osoby spoza drzewa) |
| A7.10 | A7-book-pages-and-export.md | aplikace 1.6.0 | platí | Poslat rodině | Send to a relative | An Verwandte senden | Wyślij rodzinie |
| A7.10.1 | A7-book-pages-and-export.md | aplikace 3.38.0 | platí | Pro koho a jen změny | Shared with, and only the changes | Geteilt mit und nur die Änderungen | Dla kogo i tylko zmiany |
| A7.10.2 | A7-book-pages-and-export.md | aplikace 3.38.0 | platí | Fotky a velikost souboru | Photos and the file's size | Fotos und Dateigröße | Zdjęcia i rozmiar pliku |
| A7.10.3 | A7-book-pages-and-export.md | aplikace 3.38.0 | platí | Poslat zpět | Send back | Zurücksenden | Odeślij |
| A8 | A8-merging-trees.md | aplikace 1.0.0 | platí | Sloučení stromů | Merging trees | Zusammenführen von Stammbäumen | Scalanie drzew |
| A8.1 | A8-merging-trees.md | aplikace 1.0.0 | neplatí od 3.32.0 | Sloučení vždy založí nový strom | A merge always creates a new tree | Zusammenführen legt immer einen neuen Stammbaum an | Scalenie zawsze zakłada nowe drzewo |
| A8.2 | A8-merging-trees.md | aplikace 1.0.0 | platí | Párování osob | Pairing people | Abgleich der Personen | Łączenie osób w pary |
| A8.3 | A8-merging-trees.md | aplikace 1.0.0 | platí | Co rozhoduje člověk | What a person decides | Was der Mensch entscheidet | Co rozstrzyga człowiek |
| A8.4 | A8-merging-trees.md | aplikace 1.0.0 | platí | Co se přenese se stromem | What comes along with the tree | Was mit dem Stammbaum übernommen wird | Co przechodzi z drzewem |
| A8.5 | A8-merging-trees.md | aplikace 3.32.0 | platí | Průvodce Sloučení stromů | The Merge trees guide | Der Assistent Stammbäume zusammenführen | Kreator Scalanie drzew |
| A8.5.1 | A8-merging-trees.md | aplikace 3.32.0 | platí | Soubor nebo strom puštěný myší | A file or tree dropped with the mouse | Eine mit der Maus abgelegte Datei oder ein Stammbaum | Plik lub drzewo upuszczone myszą |
| A8.5.2 | A8-merging-trees.md | aplikace 1.6.0 | platí | Odpověď na sdílený strom | A reply to a shared tree | Antwort auf einen geteilten Stammbaum | Odpowiedź na udostępnione drzewo |
| A8.5.3 | A8-merging-trees.md | aplikace 3.38.0 | platí | Opravy příbuzného u stávajících osob | A relative's fixes to people already in the tree | Korrekturen der Verwandten an vorhandenen Personen | Poprawki krewnego u istniejących osób |
| A8.6 | A8-merging-trees.md | aplikace 3.32.0 | platí | Krok Odkud a kam | The From where to where step | Der Schritt Woher und wohin | Krok Skąd i dokąd |
| A8.6.1 | A8-merging-trees.md | aplikace 3.32.0 | platí | Pravidla pro soubory jednoho programu | Rules for the files of one program | Regeln für die Dateien eines Programms | Reguły dla plików jednego programu |
| A8.7 | A8-merging-trees.md | aplikace 3.32.0 | platí | Krok Stejné osoby | The Same people step | Der Schritt Dieselben Personen | Krok Te same osoby |
| A8.8 | A8-merging-trees.md | aplikace 3.32.0 | platí | Krok Koho přidat | The Whom to add step | Der Schritt Wen hinzufügen | Krok Kogo dodać |
| A8.9 | A8-merging-trees.md | aplikace 3.32.0 | platí | Krok Co platí | The What applies step | Der Schritt Was gilt | Krok Co obowiązuje |
| A8.10 | A8-merging-trees.md | aplikace 3.32.0 | platí | Shrnutí a zápis | The summary and the write | Die Zusammenfassung und das Schreiben | Podsumowanie i zapis |
| A8.11 | A8-merging-trees.md | aplikace 3.32.0 | platí | Krok Hotovo a Historie sloučení | The Done step and Merge history | Der Schritt Fertig und der Verlauf der Zusammenführungen | Krok Gotowe i Historia scaleń |
| A8.12 | A8-merging-trees.md | aplikace 3.32.0 | platí | Vrácení sloučení | Undoing a merge | Zurücknehmen einer Zusammenführung | Cofnięcie scalenia |
| A8.13 | A8-merging-trees.md | aplikace 3.32.0 | platí | Sloučení do stromu s výzkumem | A merge into a tree with a research | Zusammenführen in einen Stammbaum mit Forschung | Scalenie do drzewa z badaniem |
| A9 | A9-using-the-app.md | aplikace 3.25.0 | koncept | Ovládání aplikace | Using the app | Bedienung der App | Obsługa aplikacji |
| A9.1 | A9-using-the-app.md | aplikace 3.25.0 | koncept | Kde co je | Where things are | Wo was ist | Gdzie co jest |
| A9.2 | A9-using-the-app.md | aplikace 3.25.0 | koncept | Prvky mají čitelný název | Controls have a readable name | Bedienelemente haben einen lesbaren Namen | Elementy mają czytelną nazwę |
| A9.3 | A9-using-the-app.md | aplikace 3.25.0 | koncept | Úpravy během sledování výzkumu | Editing while following the research | Bearbeiten beim Verfolgen der Forschung | Edycja podczas śledzenia badania |
| A9.4 | A9-using-the-app.md | výzkum 1.29.0, aplikace 3.25.0 | koncept | Agent v aplikaci | The agent in the app | Der Agent in der App | Agent w aplikacji |
| A9.5 | A9-using-the-app.md | aplikace 3.28.0 | platí | Dolní lišta na telefonu a tabletu | The bottom bar on a phone and a tablet | Die untere Leiste auf Telefon und Tablet | Dolny pasek na telefonie i tablecie |
| A9.6 | A9-using-the-app.md | aplikace 3.28.0 | platí | Minimapa a legenda stromu jdou sbalit | The minimap and the tree legend fold away | Minikarte und Stammbaum-Legende lassen sich einklappen | Minimapę i legendę drzewa można zwinąć |
| A9.7 | A9-using-the-app.md | aplikace 3.30.0 | platí | Akce, která chvíli trvá | An action that takes a while | Eine Aktion, die eine Weile dauert | Działanie, które chwilę trwa |
| A9.7.1 | A9-using-the-app.md | aplikace 3.30.0 | platí | Dlouhá akce: průběh v oznámení | A long action: progress in a notice | Eine lange Aktion: Fortschritt in einer Meldung | Długie działanie: postęp w powiadomieniu |
| A9.7.2 | A9-using-the-app.md | aplikace 3.30.0 | platí | Zápis do výzkumu, který se ukáže hned | A write to the research shown at once | Ein Schreiben in die Forschung, sofort sichtbar | Zapis do badania widoczny od razu |
| A9.7.3 | A9-using-the-app.md | aplikace 3.30.0 | platí | Výpočet a soubory v aplikaci | Calculations and files in the app | Berechnungen und Dateien in der App | Obliczenia i pliki w aplikacji |
| A9.7.4 | A9-using-the-app.md | aplikace 3.30.0 | platí | Když výzkum nebo služba mlčí | When the research or a service is silent | Wenn die Forschung oder ein Dienst schweigt | Gdy badanie lub usługa milczy |
| A9.8 | A9-using-the-app.md | aplikace 3.30.0 | platí | Klávesové zkratky | Keyboard shortcuts | Tastenkürzel | Skróty klawiszowe |
| A9.9 | A9-using-the-app.md | aplikace 3.33.0 | platí | Režim prohlížení | View mode | Ansichtsmodus | Tryb przeglądania |
| A9.9.1 | A9-using-the-app.md | aplikace 3.33.0 | platí | Co zůstává ke čtení | What stays to read | Was zum Lesen bleibt | Co zostaje do czytania |
| A9.9.2 | A9-using-the-app.md | aplikace 3.33.0 | platí | Zapnout a vypnout | Turning it on and off | Ein- und ausschalten | Włączanie i wyłączanie |
| A9.9.3 | A9-using-the-app.md | aplikace 3.33.0 | platí | Dárek a soubor HTML v režimu prohlížení | A gift and an HTML file in view mode | Geschenk und HTML-Datei im Ansichtsmodus | Prezent i plik HTML w trybie przeglądania |
| A9.9.4 | A9-using-the-app.md | aplikace 3.40.0 | platí | Úvod obdarovaného | The recipient's introduction | Einstieg der beschenkten Person | Wprowadzenie dla obdarowanego |
| A9.9.5 | A9-using-the-app.md | aplikace 3.44.0 | platí | Soubor otevřený znovu: uložená kopie | A file opened again: the saved copy | Eine Datei erneut geöffnet: die gespeicherte Kopie | Plik otwarty ponownie: zapisana kopia |
| A9.10 | A9-using-the-app.md | aplikace 3.36.0 | platí | Hledání ve stromu | Search of the tree | Suche im Stammbaum | Wyszukiwanie w drzewie |
| A9.10.1 | A9-using-the-app.md | aplikace 3.36.0 | platí | Panel Výsledky hledání | The panel Search results | Panel Suchergebnisse | Panel Wyniki wyszukiwania |
| A9.10.2 | A9-using-the-app.md | aplikace 3.36.0 | platí | Kam vede výsledek | Where a result leads | Wohin ein Ergebnis führt | Dokąd prowadzi wynik |
| A9.11 | A9-using-the-app.md | aplikace 3.38.0 | platí | Přidat rodiče, partnera, dítě nebo sourozence | Add a parent, partner, child or sibling | Elternteil, Partner, Kind oder Geschwister hinzufügen | Dodawanie rodzica, partnera, dziecka lub rodzeństwa |
| A9.12 | A9-using-the-app.md | aplikace 3.38.0 | platí | Průvodce Přidat rodinu | The Add family guide | Der Assistent Familie hinzufügen | Kreator Dodaj rodzinę |
| A9.13 | A9-using-the-app.md | aplikace 3.38.0 | platí | Úprava osoby, vztahy a Zpět | Editing a person, relationships and Undo | Person bearbeiten, Beziehungen und Rückgängig | Edycja osoby, relacje i Cofnij |
| A9.14 | A9-using-the-app.md | aplikace 3.38.0 | platí | Nová osoba se ukáže | A person just added shows | Eine neu hinzugefügte Person wird gezeigt | Nowo dodana osoba jest pokazana |
| A10 | A10-shared-events.md | aplikace 3.28.0 | platí | Jedna událost u více osob | One event of several people | Ein Ereignis mehrerer Personen | Jedno wydarzenie wielu osób |
| A10.1 | A10-shared-events.md | aplikace 3.28.0 | platí | Společná událost: Spolu s | A shared event: Shared with | Ein gemeinsames Ereignis: Gemeinsam mit | Wspólne wydarzenie: Razem z |
| A10.1.1 | A10-shared-events.md | aplikace 3.28.0 | platí | Přidat osobu | Add a person | Person hinzufügen | Dodaj osobę |
| A10.2 | A10-shared-events.md | aplikace 3.28.0 | platí | Kde se společná událost ukáže | Where a shared event shows | Wo ein gemeinsames Ereignis erscheint | Gdzie widać wspólne wydarzenie |
| A10.3 | A10-shared-events.md | aplikace 3.28.0 | platí | Kopie se liší: Sjednotit | Copies differ: Make all match | Kopien weichen ab: Angleichen | Kopie się różnią: Ujednolić |
| A10.4 | A10-shared-events.md | aplikace 3.28.0 | platí | Stejná událost zapsaná zvlášť: Spojit do jedné události | The same event recorded separately: Join into one event | Dasselbe Ereignis getrennt eingetragen: Zu einem Ereignis verbinden | To samo wydarzenie zapisane osobno: Połącz w jedno wydarzenie |
| A10.5 | A10-shared-events.md | aplikace 3.28.0 | platí | Kmotři, svědci a další účastníci v životě osoby | Godparents, witnesses and other participants in a person's life | Paten, Zeugen und weitere Beteiligte im Leben einer Person | Chrzestni, świadkowie i inni uczestnicy w życiu osoby |
| A10.5.1 | A10-shared-events.md | aplikace 3.28.0 | platí | Zapsat i jako vlastní událost | Also record as an own event | Auch als eigenes Ereignis eintragen | Zapisz też jako własne wydarzenie |
| A10.5.2 | A10-shared-events.md | aplikace 3.28.0 | platí | Propojit kmotra a svědka zapsaného jménem | Linking a godparent or witness recorded by name | Namentlich eingetragene Paten und Zeugen verknüpfen | Połączenie chrzestnego i świadka zapisanego z nazwiska |
| A10.6 | A10-shared-events.md | aplikace 3.28.0 | platí | Sloučení osob a stromů | Merging people and trees | Personen und Stammbäume zusammenführen | Scalanie osób i drzew |
| A10.7 | A10-shared-events.md | aplikace 3.28.0 | platí | Stromy uložené dřív | Trees saved earlier | Früher gespeicherte Stammbäume | Drzewa zapisane wcześniej |
| A11 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Seznamy osob | Lists of people | Personenlisten | Listy osób |
| A11.1 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Pevný, automatický a pracovní seznam | Fixed list, automatic list and checklist | Feste Liste, automatische Liste und Arbeitsliste | Lista stała, automatyczna i robocza |
| A11.2 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Pravidlo seznamu | The rule of a list | Die Regel einer Liste | Reguła listy |
| A11.2.1 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Doplnit podle pravidla | Add from the rule | Nach Regel ergänzen | Uzupełnij według reguły |
| A11.2.2 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Zmrazit automatický seznam | Freezing an automatic list | Eine automatische Liste einfrieren | Zamrażanie listy automatycznej |
| A11.2.3 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Pravidlo, které už nic nenajde | A rule that finds nothing any more | Eine Regel, die nichts mehr findet | Reguła, która nic już nie znajduje |
| A11.2.4 | A11-lists-of-people.md | aplikace 3.32.0 | platí | Vlastní pravidlo: podmínky a skupiny | Custom rule: conditions and groups | Eigene Regel: Bedingungen und Gruppen | Własna reguła: warunki i grupy |
| A11.2.5 | A11-lists-of-people.md | aplikace 3.32.0 | platí | Podmínky vlastního pravidla | Conditions of a custom rule | Bedingungen einer eigenen Regel | Warunki własnej reguły |
| A11.2.6 | A11-lists-of-people.md | aplikace 3.32.0 | platí | Rodina osoby | Family of a person | Familie einer Person | Rodzina osoby |
| A11.2.7 | A11-lists-of-people.md | aplikace 3.32.0 | platí | Místo a okolí | Place and surroundings | Ort und Umgebung | Miejsce i okolica |
| A11.2.8 | A11-lists-of-people.md | aplikace 3.32.0 | platí | Jiný seznam | Another list | Andere Liste | Inna lista |
| A11.2.9 | A11-lists-of-people.md | aplikace 3.32.0 | platí | Počty a Ukázat ve stromu | Counts and Show in the tree | Zahlen und Im Stammbaum zeigen | Liczby i Pokaż w drzewie |
| A11.2.10 | A11-lists-of-people.md | aplikace 3.32.0 | platí | Šablony seznamů | List templates | Vorlagen für Listen | Szablony list |
| A11.2.11 | A11-lists-of-people.md | aplikace 3.32.0 | platí | Chybějící osoba, místo nebo seznam v pravidle | A missing person, place or list in a rule | Fehlende Person, fehlender Ort oder fehlende Liste in einer Regel | Brakująca osoba, miejsce lub lista w regule |
| A11.3 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Správa seznamů: Seznamy osob | Managing the lists: Lists of people | Listen verwalten: Personenlisten | Zarządzanie listami: Listy osób |
| A11.3.1 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Souhrn seznamu | The summary of a list | Die Zusammenfassung einer Liste | Podsumowanie listy |
| A11.4 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Řazení seznamu | The order of a list | Die Sortierung einer Liste | Sortowanie listy |
| A11.5 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Přidat do seznamu a odebrat | Add to list and remove | Zur Personenliste hinzufügen und entfernen | Dodaj do listy i usuń |
| A11.6 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Uložit pohled jako seznam | Saving a view as a list | Eine Ansicht als Liste speichern | Zapisanie widoku jako listy |
| A11.7 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Kdy osoba přibyla: Přidáno za posledních 30 dní | When a person came: Added in the last 30 days | Wann eine Person hinzukam: In den letzten 30 Tagen hinzugefügt | Kiedy osoba doszła: Dodane w ostatnich 30 dniach |
| A11.8 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Pracovní seznam: Odškrtávat hotové | A checklist: Tick off done | Arbeitsliste: Erledigtes abhaken | Lista robocza: Odhaczaj gotowe |
| A11.9 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Export seznamu | Exporting a list | Export einer Liste | Eksport listy |
| A11.10 | A11-lists-of-people.md | aplikace 3.30.0 | platí | Seznamy v datech stromu | Lists in the data of the tree | Listen in den Daten des Stammbaums | Listy w danych drzewa |
| A11.11 | A11-lists-of-people.md | aplikace 3.39.0 | platí | Seznam, který upozorňuje | A list that highlights | Eine Liste, die hinweist | Lista, która wyróżnia |
| A11.11.1 | A11-lists-of-people.md | aplikace 3.39.0 | platí | Symbol, poznámky a kde upozorňovat | Symbol, notes and where to highlight | Symbol, Notizen und wo hinweisen | Symbol, notatki i gdzie wyróżniać |
| A11.11.2 | A11-lists-of-people.md | aplikace 3.39.0 | platí | Upozornit… z nabídky osoby | Highlight… from the person menu | Hinweisen… im Menü der Person | Wyróżnij… z menu osoby |
| A11.11.3 | A11-lists-of-people.md | aplikace 3.39.0 | platí | Značka na kartičce, bublina a panel | The mark on the card, the bubble and the panel | Das Zeichen auf der Karte, die Blase und das Panel | Znacznik na karcie, dymek i panel |
| A11.11.4 | A11-lists-of-people.md | aplikace 3.39.0 | platí | Upozornění v Tabulce | Highlights in the Table | Hinweise in der Tabelle | Wyróżnienia w Tabeli |
| A11.11.5 | A11-lists-of-people.md | aplikace 3.39.0 | platí | Doporučujeme prohlédnout: režim prohlížení a Dárek | Recommended to look at: view mode and the Gift | Zum Ansehen empfohlen: Ansichtsmodus und Geschenk | Polecamy obejrzeć: tryb przeglądania i Prezent |
| A11.11.6 | A11-lists-of-people.md | aplikace 3.40.0 | platí | Prohlídka po seznamech a pokračování | The tour by list and continuing | Führung nach Listen und Fortsetzen | Oprowadzanie po listach i kontynuacja |
| A11.12 | A11-lists-of-people.md | aplikace 3.39.0, výzkum 1.44.0 | platí | Seznam od agenta | A list from the agent | Eine Liste vom Agenten | Lista od agenta |
| A11.12.1 | A11-lists-of-people.md | aplikace 3.39.0, výzkum 1.44.0 | platí | Zadání a úkol ve frontě výzkumu | The brief and the task in the research queue | Der Auftrag und die Aufgabe in der Warteschlange der Forschung | Zlecenie i zadanie w kolejce badania |
| A11.12.2 | A11-lists-of-people.md | aplikace 3.39.0, výzkum 1.44.0 | platí | Návrhy agenta: Ke kontrole a Potvrdit | The agent's proposals: To check and Confirm | Vorschläge des Agenten: Zu prüfen und Bestätigen | Propozycje agenta: Do sprawdzenia i Potwierdź |
| A11.12.3 | A11-lists-of-people.md | aplikace 3.39.0, výzkum 1.44.0 | platí | Doplnit podle zadání a Ručně odebráno | Add from the brief and Removed by hand | Nach Auftrag ergänzen und Von Hand entfernt | Uzupełnij według zlecenia i Usunięte ręcznie |
| A11.12.4 | A11-lists-of-people.md | výzkum 1.44.0 | platí | Seznamy v terminálu: strom list | Lists in the terminal: strom list | Listen im Terminal: strom list | Listy w terminalu: strom list |
| A11.13 | A11-lists-of-people.md | aplikace novější než 3.41.0 | platí | Seznamy domů a materiálů | Lists of houses and materials | Listen von Häusern und Materialien | Listy domów i materiałów |
| A12 | A12-portrait-and-couple-photo.md | aplikace 3.30.0 | platí | Portrét a fotka svazku | The portrait and the couple's photo | Porträt und Paarfoto | Portret i zdjęcie pary |
| A12.1 | A12-portrait-and-couple-photo.md | aplikace 3.30.0 | platí | Editor výřezu portrétu | The portrait crop editor | Der Editor für den Porträtausschnitt | Edytor kadrowania portretu |
| A12.1.1 | A12-portrait-and-couple-photo.md | aplikace 3.30.0 | platí | Klávesnice, myš a dotyk v editoru | Keyboard, mouse and touch in the editor | Tastatur, Maus und Touch im Editor | Klawiatura, mysz i dotyk w edytorze |
| A12.2 | A12-portrait-and-couple-photo.md | aplikace 3.30.0 | platí | Originál a štítek Portrét | The original and the Portrait tag | Das Original und die Markierung Porträt | Oryginał i etykieta Portret |
| A12.3 | A12-portrait-and-couple-photo.md | aplikace 3.30.0 | platí | Upravit výřez později | Editing the crop later | Den Ausschnitt später bearbeiten | Późniejsza edycja kadru |
| A12.4 | A12-portrait-and-couple-photo.md | aplikace 3.30.0 | platí | Fotka svazku | The couple's photo | Das Paarfoto | Zdjęcie pary |
| A12.5 | A12-portrait-and-couple-photo.md | aplikace 3.30.0 | platí | Portréty z fotky svazku | Portraits from the couple's photo | Porträts aus dem Paarfoto | Portrety ze zdjęcia pary |
| A12.6 | A12-portrait-and-couple-photo.md | aplikace 3.30.0 | platí | Kde se portrét a fotka svazku ukážou | Where the portrait and the couple's photo appear | Wo Porträt und Paarfoto erscheinen | Gdzie widać portret i zdjęcie pary |
| A12.7 | A12-portrait-and-couple-photo.md | aplikace 3.30.0 | platí | Export, ochrana žijících a GEDCOM | Export, privacy of living people and GEDCOM | Export, Schutz lebender Personen und GEDCOM | Eksport, ochrona osób żyjących i GEDCOM |
| A12.8 | A12-portrait-and-couple-photo.md | aplikace 3.30.0 | platí | Fotky v datech stromu | Photos in the data of the tree | Fotos in den Daten des Stammbaums | Zdjęcia w danych drzewa |
| A13 | A13-tree-statistics.md | aplikace 3.32.0 | platí | Statistiky stromu | Tree statistics | Statistik des Stammbaums | Statystyki drzewa |
| A13.1 | A13-tree-statistics.md | aplikace 3.32.0 | platí | Okno Statistiky | The Statistics window | Das Fenster Statistik | Okno Statystyki |
| A13.2 | A13-tree-statistics.md | aplikace 3.32.0 | platí | Témata a jak se počítají | Topics and how they are counted | Themen und wie sie gezählt werden | Tematy i jak się je liczy |
| A13.3 | A13-tree-statistics.md | aplikace 3.32.0 | platí | Rozsah a období narození | Scope and period of birth | Umfang und Geburtszeitraum | Zakres i okres urodzenia |
| A13.4 | A13-tree-statistics.md | aplikace 3.32.0 | platí | Z hodnoty do Tabulky | From a value to the Table | Von einem Wert zur Tabelle | Od wartości do Tabeli |
| A13.5 | A13-tree-statistics.md | aplikace 3.32.0 | platí | Export CSV | CSV export | CSV-Export | Eksport CSV |
| A13.6 | A13-tree-statistics.md | aplikace 3.33.0 | platí | Domy | Houses | Häuser | Domy |
| A13.7 | A13-tree-statistics.md | aplikace 3.37.0 | platí | Doložení údajů | How the facts are backed | Belege der Angaben | Udokumentowanie danych |
| A14 | A14-trees-and-structure.md | aplikace 3.32.0 | platí | Správa stromů a změna struktury | Managing trees and changing the structure | Stammbäume verwalten und die Struktur ändern | Zarządzanie drzewami i zmiana struktury |
| A14.1 | A14-trees-and-structure.md | aplikace 3.32.0 | platí | Správa stromů | Manage trees | Stammbäume verwalten | Zarządzanie drzewami |
| A14.2 | A14-trees-and-structure.md | aplikace 3.32.0 | platí | Změnit strukturu… | Change structure… | Struktur ändern… | Zmień strukturę… |
| A14.3 | A14-trees-and-structure.md | aplikace 3.32.0 | platí | Nový strom z výběru a kopie celého stromu | New tree from a selection and a copy of the whole tree | Neuer Stammbaum aus einer Auswahl und Kopie des ganzen Stammbaums | Nowe drzewo z wyboru i kopia całego drzewa |
| A14.4 | A14-trees-and-structure.md | aplikace 3.32.0 | platí | Rozdělit | Split | Aufteilen | Podziel |
| A14.5 | A14-trees-and-structure.md | aplikace 3.32.0 | platí | Spojit | Join | Zusammenführen | Połącz |
| S1 | S1-connecting-app-and-research.md | aplikace 3.0.0, výzkum 1.0.0 | platí | Propojení aplikace a výzkumu | Connecting the app and the research | Verbindung von App und Forschung | Połączenie aplikacji i badania |
| S1.1 | S1-connecting-app-and-research.md | výzkum 1.0.0 | platí | Most výzkumu běží jen na tomto počítači | The research's bridge runs only on this computer | Die Brücke der Forschung läuft nur auf diesem Computer | Most badania działa tylko na tym komputerze |
| S1.2 | S1-connecting-app-and-research.md | aplikace 3.0.0, výzkum 1.0.0 | platí | Výzkum se otevře v aplikaci odkazem z terminálu | The research opens in the app through a link from the terminal | Die Forschung öffnet sich in der App über einen Link aus dem Terminal | Badanie otwiera się w aplikacji linkiem z terminala |
| S1.2.1 | S1-connecting-app-and-research.md | aplikace 3.0.0 | platí | Odkazy, které aplikace přijme | Links the app accepts | Links, die die App annimmt | Linki, które aplikacja przyjmuje |
| S1.3 | S1-connecting-app-and-research.md | aplikace 3.12.0 | platí | Druhy stromů v aplikaci | Kinds of trees in the app | Arten von Stammbäumen in der App | Rodzaje drzew w aplikacji |
| S1.3.1 | S1-connecting-app-and-research.md | aplikace 3.29.0 | koncept | Ukázkový strom | The sample tree | Der Beispiel-Stammbaum | Drzewo przykładowe |
| S1.4 | S1-connecting-app-and-research.md | aplikace 3.0.0 | platí | Sledování živě | Following live | Live verfolgen | Śledzenie na żywo |
| S1.4.1 | S1-connecting-app-and-research.md | aplikace 3.31.0, výzkum 1.30.0 | platí | Strom hned, fotky přibývají | The tree at once, the photos follow | Der Stammbaum sofort, die Fotos folgen | Drzewo od razu, zdjęcia dochodzą |
| S1.4.2 | S1-connecting-app-and-research.md | aplikace 3.31.0 | platí | Výstupy čekají na fotky | Outputs wait for the photos | Ausgaben warten auf die Fotos | Wydruki i pliki czekają na zdjęcia |
| S1.5 | S1-connecting-app-and-research.md | aplikace 3.9.0 | platí | Když výzkum neběží nebo spojení nejde | When the research is not running or the connection fails | Wenn die Forschung nicht läuft oder die Verbindung nicht geht | Gdy badanie nie działa albo połączenie się nie udaje |
| S1.5.1 | S1-connecting-app-and-research.md | výzkum 1.45.0 | platí | Zápis aplikace, když výzkum zapisuje jiný | A write of the app while the research writes another | Ein Schreiben der App, während die Forschung ein anderes schreibt | Zapis aplikacji, gdy badanie zapisuje inny |
| S1.6 | S1-connecting-app-and-research.md | aplikace 3.9.0, výzkum 1.12.0 | platí | Starší a novější verze | Older and newer versions | Ältere und neuere Versionen | Starsze i nowsze wersje |
| S1.7 | S1-connecting-app-and-research.md | aplikace 3.13.1 | platí | Více výzkumů na jednom počítači | Several researches on one computer | Mehrere Forschungen auf einem Computer | Kilka badań na jednym komputerze |
| S1.8 | S1-connecting-app-and-research.md | aplikace 3.0.0 | platí | Data zůstávají na počítači | Data stay on the computer | Die Daten bleiben auf dem Computer | Dane zostają na komputerze |
| S1.9 | S1-connecting-app-and-research.md | aplikace 3.25.0, výzkum 1.29.0 | platí | Výzkum zapnutý: přepínač mostu u stromu | Research on: the bridge's switch at a tree | Forschung an: der Schalter der Brücke am Stammbaum | Badanie włączone: przełącznik mostu przy drzewie |
| S1.10 | S1-connecting-app-and-research.md | aplikace 3.32.0 | platí | Jeden výzkum, jeden strom: kopie bez výzkumu | One research, one tree: a copy without research | Eine Forschung, ein Stammbaum: Kopie ohne Forschung | Jedno badanie, jedno drzewo: kopia bez badania |
| S1.10.1 | S1-connecting-app-and-research.md | aplikace 3.32.0 | platí | Výzkum pro kopii stromu | Research for a copy of a tree | Forschung für eine Kopie | Badanie dla kopii drzewa |
| S1.10.2 | S1-connecting-app-and-research.md | aplikace 3.32.0 | platí | Jednorázové odpojení stromů, které sdílely výzkum | One-time detaching of trees that shared a research | Einmaliges Trennen von Stammbäumen, die eine Forschung teilten | Jednorazowe odłączenie drzew, które dzieliły badanie |
| S1.11 | S1-connecting-app-and-research.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Značka Výzkum vypnutý | The mark Research off | Die Markierung Forschung aus | Znacznik Badanie wyłączone |
| S1.11.1 | S1-connecting-app-and-research.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Kde značka je a co říká | Where the mark is and what it says | Wo die Markierung steht und was sie sagt | Gdzie jest znacznik i co mówi |
| S1.11.2 | S1-connecting-app-and-research.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Telefon, jiný počítač a výzkum bez zapnutí z aplikace | A phone, another computer and a research that cannot be switched on from the app | Telefon, ein anderer Computer und eine Forschung ohne Einschalten aus der App | Telefon, inny komputer i badanie bez włączania z aplikacji |
| S1.11.3 | S1-connecting-app-and-research.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Zapnutí po `strom live stop` | Switching on after `strom live stop` | Einschalten nach `strom live stop` | Włączenie po `strom live stop` |
| S2 | S2-edits-from-the-app.md | aplikace 3.0.0, výzkum 1.0.0 | platí | Úpravy z aplikace ve výzkumu | Edits from the app in the research | Änderungen aus der App in der Forschung | Zmiany z aplikacji w badaniu |
| S2.1 | S2-edits-from-the-app.md | výzkum 1.0.0 | platí | Hlavní je strom v aplikaci | The tree in the app is the main one | Maßgeblich ist der Stammbaum in der App | Główne jest drzewo w aplikacji |
| S2.2 | S2-edits-from-the-app.md | aplikace 3.9.0, výzkum 1.12.0 | platí | Kdy se úpravy posílají | When edits are sent | Wann Änderungen gesendet werden | Kiedy zmiany są wysyłane |
| S2.2.1 | S2-edits-from-the-app.md | aplikace 3.14.0 | platí | Co se pošle | What will be sent | Was gesendet wird | Co zostanie wysłane |
| S2.2.2 | S2-edits-from-the-app.md | aplikace 3.27.0, výzkum 1.31.0 | platí | Folium, snímek a signatura z aplikace | Folio, image and call number from the app | Folio, Bild und Signatur aus der App | Folio, skan i sygnatura z aplikacji |
| S2.2.3 | S2-edits-from-the-app.md | aplikace 3.29.0 | koncept | Který strom se pošle | Which tree is sent | Welcher Stammbaum gesendet wird | Które drzewo zostaje wysłane |
| S2.2.4 | S2-edits-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Seznamy osob, pohledy tabulky a výřezy portrétů ve výzkumu | Lists of people, table views and portrait crops in the research | Personenlisten, Tabellenansichten und Porträtausschnitte in der Forschung | Listy osób, widoki tabeli i kadry portretów w badaniu |
| S2.3 | S2-edits-from-the-app.md | výzkum 1.5.0 | platí | Co výzkum s poslanými úpravami udělá | What the research does with sent edits | Was die Forschung mit gesendeten Änderungen tut | Co badanie zrobi z wysłanymi zmianami |
| S2.3.1 | S2-edits-from-the-app.md | aplikace 3.29.0, výzkum 1.34.0 | koncept | Hlavní citace a odebraná citace z aplikace | The main citation and a removed citation from the app | Hauptzitat und entferntes Zitat aus der App | Cytat główny i usunięty cytat z aplikacji |
| S2.3.2 | S2-edits-from-the-app.md | výzkum 1.35.0 | platí | Poznámka účastníka z aplikace | A participant's note from the app | Notiz eines Beteiligten aus der App | Notatka uczestnika z aplikacji |
| S2.3.3 | S2-edits-from-the-app.md | výzkum 1.38.0 | platí | Pořadí sňatků z aplikace | The order of marriages from the app | Reihenfolge der Ehen aus der App | Kolejność małżeństw z aplikacji |
| S2.3.4 | S2-edits-from-the-app.md | výzkum 1.44.0 | platí | Odebrané a přepsané v aplikaci: poznámky, jména, vyprávění, materiály a pramen | Removed and rewritten in the app: notes, names, stories, materials and a source | In der App Entferntes und Überschriebenes: Notizen, Namen, Erzählungen, Materialien und Quelle | Usunięte i nadpisane w aplikacji: notatki, imiona, opowieści, materiały i źródło |
| S2.4 | S2-edits-from-the-app.md | výzkum 1.12.0 | platí | Archiv Stromu a výzkum bez agenta | A Strom archive and a research without an agent | Strom-Archiv und Forschung ohne Agent | Archiwum Strom i badanie bez agenta |
| S2.5 | S2-edits-from-the-app.md | aplikace 3.11.0, výzkum 1.12.0 | platí | Co výzkum nepřijme | What the research does not accept | Was die Forschung nicht annimmt | Czego badanie nie przyjmie |
| S2.5.1 | S2-edits-from-the-app.md | aplikace 3.29.0, výzkum 1.34.0 | koncept | Nepřevzaté změny jmenovitě | Changes not taken, by name | Nicht übernommene Änderungen einzeln | Nieprzyjęte zmiany z nazwy |
| S2.6 | S2-edits-from-the-app.md | výzkum 1.0.0 | platí | Osoba odebraná v aplikaci | A person removed in the app | In der App entfernte Person | Osoba usunięta w aplikacji |
| S2.6.1 | S2-edits-from-the-app.md | aplikace 3.31.0, výzkum 1.36.0 | platí | Pramen smazaný v aplikaci | A source deleted in the app | In der App gelöschte Quelle | Źródło usunięte w aplikacji |
| S2.7 | S2-edits-from-the-app.md | aplikace 3.4.0, výzkum 1.0.0 | platí | Vrácení poslání | Undoing a send | Senden zurücknehmen | Cofnięcie wysłania |
| S2.7.1 | S2-edits-from-the-app.md | aplikace 3.9.0 | koncept | Načíst verzi výzkumu? | Load the research version? | Version der Forschung laden? | Wczytać wersję badania? |
| S3 | S3-what-the-research-knows.md | aplikace 3.4.0 | platí | Co ví výzkum | What the research knows | Was die Forschung weiß | Co wie badanie |
| S3.1 | S3-what-the-research-knows.md | aplikace 3.4.0 | platí | Co ví výzkum jen čte to, co výzkum poslal | What the research knows only reads what the research sent | Was die Forschung weiß liest nur, was die Forschung gesendet hat | Co wie badanie tylko czyta to, co badanie wysłało |
| S3.1.1 | S3-what-the-research-knows.md | aplikace 3.4.0 | platí | Kdy výzkum bloky posílá | When the research sends the blocks | Wann die Forschung die Blöcke sendet | Kiedy badanie wysyła bloki |
| S3.2 | S3-what-the-research-knows.md | aplikace 3.4.0 | platí | Kde se Co ví výzkum otevře | Where What the research knows opens | Wo sich Was die Forschung weiß öffnet | Gdzie otwiera się Co wie badanie |
| S3.3 | S3-what-the-research-knows.md | aplikace 3.6.0 | platí | Nad osobou ukazuje, kde strom končí a co dál | Above the person shows where the tree ends and what comes next | Über der Person zeigt, wo der Stammbaum endet und was weiter geschieht | Nad osobą pokazuje, gdzie kończy się drzewo i co dalej |
| S3.3.1 | S3-what-the-research-knows.md | aplikace 3.6.0 | platí | Akce u Nad osobou | Actions at Above the person | Aktionen bei Über der Person | Działania przy Nad osobą |
| S3.4 | S3-what-the-research-knows.md | aplikace 3.4.0 | platí | Rozpory | Conflicts | Widersprüche | Sprzeczności |
| S3.4.1 | S3-what-the-research-knows.md | aplikace 3.31.0, výzkum 1.36.0 | platí | Pramen odvolán – přezkoumat | Source retracted – to review | Quelle zurückgezogen – prüfen | Źródło wycofane – do przejrzenia |
| S3.5 | S3-what-the-research-knows.md | aplikace 3.4.0 | platí | Hypotézy | Hypotheses | Hypothesen | Hipotezy |
| S3.5.1 | S3-what-the-research-knows.md | aplikace 3.11.0 | platí | Ukázat: připojeno jen v zobrazení | Show: linked in the view only | Zeigen: nur in der Ansicht verbunden | Pokaż: połączone tylko w widoku |
| S3.5.2 | S3-what-the-research-knows.md | aplikace 3.27.0 | platí | Rozhodnout hypotézu v aplikaci | Deciding a hypothesis in the app | Eine Hypothese in der App entscheiden | Rozstrzygnięcie hipotezy w aplikacji |
| S3.6 | S3-what-the-research-knows.md | aplikace 3.4.0 | platí | Prohledáno | Searched | Durchsucht | Przeszukano |
| S3.7 | S3-what-the-research-knows.md | aplikace 3.5.0 | platí | Oddíl Co ví výzkum v panelu výzkumu | The section What the research knows in the research panel | Abschnitt Was die Forschung weiß im Panel der Forschung | Sekcja Co wie badanie w panelu badania |
| S3.7.1 | S3-what-the-research-knows.md | aplikace 3.28.0 | platí | Hledání v Co ví výzkum | Searching What the research knows | Suche in Was die Forschung weiß | Wyszukiwanie w Co wie badanie |
| S3.7.2 | S3-what-the-research-knows.md | aplikace 3.33.0 | platí | Domy v Co ví výzkum | Houses in What the research knows | Häuser in Was die Forschung weiß | Domy w Co wie badanie |
| S3.7.3 | S3-what-the-research-knows.md | aplikace 3.32.0 | platí | Seskupit Co ví výzkum | Grouping What the research knows | Was die Forschung weiß gruppieren | Grupowanie Co wie badanie |
| S4 | S4-research-from-the-app.md | aplikace 3.4.0 | platí | Výzkum řízený z aplikace | Research run from the app | Forschung aus der App gesteuert | Badanie sterowane z aplikacji |
| S4.1 | S4-research-from-the-app.md | aplikace 3.5.0 | platí | Panel a Přehled výzkumu ukazují běžící práci | The panel and the Research overview show running work | Panel und Forschungsübersicht zeigen die laufende Arbeit | Panel i Przegląd badania pokazują bieżącą pracę |
| S4.1.1 | S4-research-from-the-app.md | aplikace 3.5.0 | platí | Sledovat agenta ve stromu | Follow the agent in the tree | Agenten im Stammbaum folgen | Śledź agenta w drzewie |
| S4.1.2 | S4-research-from-the-app.md | aplikace 3.22.0 | platí | Přizpůsobení panelu | Customizing the panel | Panel anpassen | Dostosowanie panelu |
| S4.1.3 | S4-research-from-the-app.md | aplikace 3.24.0 | platí | Sledovat ve vějíři a na mapě | Following in the fan and on the map | Folgen im Fächer und auf der Karte | Śledzenie w wachlarzu i na mapie |
| S4.1.4 | S4-research-from-the-app.md | aplikace 3.24.0 | platí | Změny z výzkumu bez blikání | Changes from the research without flicker | Änderungen aus der Forschung ohne Flackern | Zmiany z badania bez migania |
| S4.1.5 | S4-research-from-the-app.md | aplikace 3.27.0 | platí | Přehled výzkumu bez sledování | The Research overview without following | Forschungsübersicht ohne Folgen | Przegląd badania bez śledzenia |
| S4.1.6 | S4-research-from-the-app.md | aplikace 3.28.0 | platí | Přehled výzkumu v samostatném okně | The Research overview in a separate window | Forschungsübersicht in einem eigenen Fenster | Przegląd badania w osobnym oknie |
| S4.1.7 | S4-research-from-the-app.md | aplikace 3.30.0 | platí | Sledovat agenta v dalších oknech | Following the agent in other windows | Dem Agenten in weiteren Fenstern folgen | Śledzenie agenta w innych oknach |
| S4.1.8 | S4-research-from-the-app.md | aplikace 3.31.0, výzkum 1.36.0 | platí | Teď s více běhy | Now with several runs | Jetzt mit mehreren Läufen | Teraz z kilkoma przebiegami |
| S4.1.9 | S4-research-from-the-app.md | aplikace 3.34.0, výzkum 1.39.0 | platí | Deník výzkumu | Research diary | Forschungstagebuch | Dziennik badań |
| S4.1.10 | S4-research-from-the-app.md | aplikace 3.34.0, výzkum 1.39.0 | platí | Deník: období a filtry | Diary: period and filters | Tagebuch: Zeitraum und Filter | Dziennik: okres i filtry |
| S4.1.11 | S4-research-from-the-app.md | aplikace 3.34.0, výzkum 1.39.0 | platí | Deník: hledání a výchozí pohled | Diary: search and default view | Tagebuch: Suche und Standardansicht | Dziennik: wyszukiwanie i widok domyślny |
| S4.1.12 | S4-research-from-the-app.md | aplikace 3.35.0 | platí | Sekce Přehledu v samostatném okně | A section of the Research overview in a separate window | Ein Abschnitt der Forschungsübersicht in einem eigenen Fenster | Sekcja przeglądu badania w osobnym oknie |
| S4.2 | S4-research-from-the-app.md | aplikace 3.5.0 | platí | Fronta v aplikaci | The queue in the app | Warteschlange in der App | Kolejka w aplikacji |
| S4.2.1 | S4-research-from-the-app.md | aplikace 3.28.0 | platí | Hledání ve frontě | Searching the queue | Suche in der Warteschlange | Wyszukiwanie w kolejce |
| S4.2.2 | S4-research-from-the-app.md | aplikace 3.28.0 | platí | Udělat jako další a Vrátit | Do next and Undo | Als Nächstes erledigen und Rückgängig | Zrób jako następne i Cofnij |
| S4.2.3 | S4-research-from-the-app.md | aplikace 3.28.0 | platí | Pracovat na frontě… | Work on the queue… | An der Warteschlange arbeiten… | Praca nad kolejką… |
| S4.2.4 | S4-research-from-the-app.md | aplikace 3.31.0, výzkum 1.36.0 | platí | Fronta podle druhu úkolu | The queue by task type | Warteschlange nach Aufgabenart | Kolejka według rodzaju zadania |
| S4.2.5 | S4-research-from-the-app.md | aplikace 3.38.0, výzkum 1.43.0 | platí | Více úkolů najednou a jedno Zpět | Several tasks at once and one Undo | Mehrere Aufgaben auf einmal und ein Rückgängig | Kilka zadań naraz i jedno Cofnij |
| S4.3 | S4-research-from-the-app.md | aplikace 3.5.0 | platí | Linie v aplikaci | Directions in the app | Linien in der App | Linie w aplikacji |
| S4.3.1 | S4-research-from-the-app.md | aplikace 3.22.0 | platí | Správa linií z aplikace | Managing directions from the app | Verwaltung der Linien aus der App | Zarządzanie liniami z aplikacji |
| S4.3.2 | S4-research-from-the-app.md | aplikace 3.22.0 | platí | Práce mimo linie po větvích | Work outside the directions by branches | Arbeit außerhalb der Linien nach Zweigen | Praca poza liniami według gałęzi |
| S4.3.3 | S4-research-from-the-app.md | aplikace 3.31.0, výzkum 1.36.0 | platí | Pustit agenta na tuto linii | Put an agent on this direction | Agent auf diese Richtung ansetzen | Uruchom agenta na tej linii |
| S4.3.4 | S4-research-from-the-app.md | aplikace 3.39.0, výzkum 1.44.0 | platí | Návrhy linií | Suggested directions | Vorgeschlagene Richtungen | Propozycje linii |
| S4.4 | S4-research-from-the-app.md | aplikace 3.4.0 | platí | Čeká na vyřízení v aplikaci | Awaiting action in the app | Wartet auf Bearbeitung in der App | Czeka na załatwienie w aplikacji |
| S4.4.1 | S4-research-from-the-app.md | aplikace 3.27.0 | platí | Více značek na kartě osoby | Several marks on a person card | Mehrere Marken auf der Personenkarte | Kilka oznaczeń na karcie osoby |
| S4.4.2 | S4-research-from-the-app.md | aplikace 3.28.0 | platí | Hledání v Čeká na vyřízení | Searching Awaiting action | Suche in Wartet auf Bearbeitung | Wyszukiwanie w Czeka na załatwienie |
| S4.4.3 | S4-research-from-the-app.md | aplikace 3.30.0 | platí | Pořadí v Čeká na vyřízení | The order of Awaiting action | Reihenfolge in Wartet auf Bearbeitung | Kolejność w Czeka na załatwienie |
| S4.4.4 | S4-research-from-the-app.md | výzkum 1.35.0, aplikace 3.30.0 | platí | Čeká na vyřízení podle knihy | Awaiting action by book | Wartet auf Bearbeitung nach Buch | Czeka na załatwienie według księgi |
| S4.4.5 | S4-research-from-the-app.md | výzkum 1.35.0, aplikace 3.30.0 | platí | Urychlit stažením | Faster by downloading | Schneller durch Herunterladen | Szybciej dzięki pobraniu |
| S4.4.6 | S4-research-from-the-app.md | výzkum 1.35.0, aplikace 3.30.0 | platí | Výzkum u stromu › Knihy | Research for this tree › Books | Forschung für diesen Stammbaum › Bücher | Badanie dla drzewa › Księgi |
| S4.4.7 | S4-research-from-the-app.md | aplikace 3.30.0 | platí | Položka čekající na snímky | An item waiting for images | Ein Eintrag, der auf Bilder wartet | Pozycja czekająca na skany |
| S4.4.8 | S4-research-from-the-app.md | aplikace 3.30.0, výzkum 1.35.0 | platí | Úkol, který není zapsaný, jak má | A task not recorded as needed | Eine Aufgabe, die nicht wie nötig erfasst ist | Zadanie, które nie jest zapisane tak, jak trzeba |
| S4.4.9 | S4-research-from-the-app.md | aplikace 3.30.0, výzkum 1.35.0 | platí | Náhled opravy a Vrátit | Preview of the fix and Undo | Vorschau der Korrektur und Rückgängig | Podgląd poprawki i Cofnij |
| S4.4.10 | S4-research-from-the-app.md | výzkum 1.36.0, aplikace 3.31.0 | platí | Výzkum u stromu › Sčítání lidu | Research for this tree › Census records | Forschung für diesen Stammbaum › Volkszählungen | Badanie dla drzewa › Spisy ludności |
| S4.4.11 | S4-research-from-the-app.md | výzkum 1.36.0, aplikace 3.31.0 | platí | Výzkum u stromu › Materiály: soubory projde agent sám | Research for this tree › Materials: the agent goes through files by itself | Forschung für diesen Stammbaum › Materialien: Dateien geht der Agent selbst durch | Badanie dla drzewa › Materiały: pliki agent przejrzy sam |
| S4.4.12 | S4-research-from-the-app.md | aplikace 3.31.0, výzkum 1.36.0 | platí | Výzkum u stromu › Nejvýš agentů najednou | Research for this tree › Agents at once, at most | Forschung für diesen Stammbaum › Agenten gleichzeitig höchstens | Badanie dla drzewa › Najwyżej agentów naraz |
| S4.4.13 | S4-research-from-the-app.md | aplikace 3.32.0, výzkum 1.37.0 | platí | Výzkum u stromu › Materiály: třídit agentem bez ptaní | Research for this tree › Materials: sort with the agent without asking | Forschung für diesen Stammbaum › Materialien: mit dem Agenten sortieren ohne Nachfrage | Badanie dla drzewa › Materiały: porządkowanie agentem bez pytania |
| S4.4.14 | S4-research-from-the-app.md | aplikace 3.32.0, výzkum 1.37.0 | platí | Zkusit znovu přes agenta | Retry with the agent | Erneut über den Agenten versuchen | Spróbuj ponownie przez agenta |
| S4.4.15 | S4-research-from-the-app.md | aplikace 3.32.0, výzkum 1.37.0 | platí | Výzkum u stromu › Spouštění agenta: spouštět agenta bez potvrzení | Research for this tree › Starting the agent: start the agent without confirming | Forschung für diesen Stammbaum › Start des Agenten: Agenten ohne Bestätigung starten | Badanie dla drzewa › Uruchamianie agenta: start agenta bez potwierdzenia |
| S4.4.16 | S4-research-from-the-app.md | aplikace 3.38.0 | platí | Filtr v Čeká na vyřízení | The filter in Awaiting action | Der Filter in Wartet auf Bearbeitung | Filtr w Czeka na załatwienie |
| S4.4.17 | S4-research-from-the-app.md | aplikace 3.38.0, výzkum 1.43.0 | platí | Výzkum u stromu › Agent, model a důkladnost | Research for this tree › Agent, model and thoroughness | Forschung für diesen Stammbaum › Agent, Modell und Gründlichkeit | Badanie dla drzewa › Agent, model i dokładność |
| S4.4.18 | S4-research-from-the-app.md | aplikace 3.39.0, výzkum 1.44.0 | platí | Odpovědět v aplikaci | Answering in the app | In der App antworten | Odpowiedź w aplikacji |
| S4.4.19 | S4-research-from-the-app.md | aplikace 3.40.0 | platí | Úkoly pro agenta | Tasks for an agent | Aufgaben für einen Agenten | Zadania dla agenta |
| S4.5 | S4-research-from-the-app.md | aplikace 3.4.0 | platí | Akce, které otevřou výzkum | Actions that open the research | Aktionen, die die Forschung öffnen | Działania, które otwierają badanie |
| S4.5.1 | S4-research-from-the-app.md | aplikace 3.21.0 | platí | Značky akcí | Action marks | Marken der Aktionen | Oznaczenia działań |
| S4.5.2 | S4-research-from-the-app.md | aplikace 3.4.0 | platí | Kde akce jsou | Where the actions are | Wo die Aktionen sind | Gdzie są działania |
| S4.5.3 | S4-research-from-the-app.md | výzkum 1.29.0, aplikace 3.25.0 | platí | Otevřít úkol ve frontě | Opening a task in the queue | Eine Aufgabe in der Warteschlange öffnen | Otwarcie zadania w kolejce |
| S4.5.4 | S4-research-from-the-app.md | aplikace 3.30.0, výzkum 1.35.0 | platí | Výzkum potvrdí převzatý odkaz | The research confirms a link it has taken | Die Forschung bestätigt einen übernommenen Link | Badanie potwierdza przejęty link |
| S4.5.5 | S4-research-from-the-app.md | výzkum 1.36.0 | platí | Spouštění agenta z aplikace bez potvrzení | Starting the agent from the app without confirmation | Den Agenten aus der App ohne Bestätigung starten | Uruchamianie agenta z aplikacji bez potwierdzenia |
| S4.6 | S4-research-from-the-app.md | aplikace 3.4.0 | platí | Co je jen v terminálu | What is only in the terminal | Was nur im Terminal geht | Co jest tylko w terminalu |
| S4.7 | S4-research-from-the-app.md | aplikace 3.36.0, výzkum 1.41.0 | platí | Hledání ve výzkumu z aplikace | Searching the research from the app | Suche in der Forschung aus der App | Wyszukiwanie w badaniu z aplikacji |
| S4.8 | S4-research-from-the-app.md | aplikace 3.17.0 | platí | Dějiny míst z aplikace | History of places from the app | Geschichte der Orte aus der App | Historia miejsc z aplikacji |
| S4.8.1 | S4-research-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Detail místa | A place's detail | Detail eines Ortes | Szczegóły miejsca |
| S4.8.2 | S4-research-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Výběr víc událostí: skrýt, smazat, obnovit | Selecting many events: hide, delete, restore | Mehrere Ereignisse auswählen: ausblenden, löschen, wiederherstellen | Wybór wielu wydarzeń: ukryć, usunąć, przywrócić |
| S4.8.3 | S4-research-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Úkoly dějin v okně a ve Frontě | History tasks in the window and in the Queue | Geschichtsaufgaben im Fenster und in der Warteschlange | Zadania historii w oknie i w Kolejce |
| S4.8.4 | S4-research-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Naplánovat a akce úkolu | Plan and the task's actions | Planen und die Aktionen einer Aufgabe | Zaplanować i działania zadania |
| S4.8.5 | S4-research-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Hledání: Automaticky, nebo Jen co naplánuji | Searching: Automatically or Only what is planned | Suche: Automatisch oder Nur Geplantes | Wyszukiwanie: Automatycznie czy Tylko zaplanowane |
| S4.8.6 | S4-research-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Dějiny místa v záložce Místa a na kartě osoby | Local history in the Places tab and on the person card | Ortsgeschichte im Reiter Orte und auf der Personenkarte | Historia miejsca w zakładce Miejsca i na karcie osoby |
| S4.8.7 | S4-research-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Zařízení, archiv, neběžící nebo starší výzkum | A device, an archive, a research not running or older | Gerät, Archiv, eine nicht laufende oder ältere Forschung | Urządzenie, archiwum, badanie niedziałające lub starsze |
| S4.9 | S4-research-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Úkol pro agenta | Task for the agent | Aufgabe für den Agenten | Zadanie dla agenta |
| S4.9.1 | S4-research-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Dialog Úkol pro agenta | The dialog Task for the agent | Der Dialog Aufgabe für den Agenten | Okno Zadanie dla agenta |
| S4.9.2 | S4-research-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Úkol ve Frontě a v Materiálech | The task in the Queue and in Materials | Die Aufgabe in der Warteschlange und in Materialien | Zadanie w Kolejce i w Materiałach |
| S4.9.3 | S4-research-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Co úkol změnil | What the task changed | Was die Aufgabe geändert hat | Co zmieniło zadanie |
| S4.9.4 | S4-research-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Vrátit změny úkolu | Undo the task's changes | Änderungen der Aufgabe zurücknehmen | Cofnięcie zmian zadania |
| S4.9.5 | S4-research-from-the-app.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Úkol pro agenta na zařízení | A task for the agent on a device | Aufgabe für den Agenten auf einem Gerät | Zadanie dla agenta na urządzeniu |
| S4.9.6 | S4-research-from-the-app.md | aplikace 3.38.0, výzkum 1.43.0 | platí | Ano / Ne: vzít zpět fakt nebo záznam | Yes / No: taking back a fact or a record | Ja / Nein: eine Tatsache oder einen Datensatz zurücknehmen | Tak / Nie: wycofanie faktu lub rekordu |
| S5 | S5-phone.md | výzkum 1.18.0, aplikace 3.14.0 | platí | Výzkum z jiného zařízení | Research from another device | Forschung von einem anderen Gerät | Badanie z innego urządzenia |
| S5.1 | S5-phone.md | výzkum 1.18.0, aplikace 3.14.0 | platí | Propojení s telefonem patří počítači a zapíná ho jen člověk | The phone connection belongs to the computer and only a person turns it on | Die Verbindung mit dem Telefon gehört dem Computer und nur ein Mensch schaltet sie ein | Połączenie z telefonem należy do komputera i włącza je tylko człowiek |
| S5.2 | S5-phone.md | výzkum 1.18.0, aplikace 3.14.0 | platí | Telefon se spáruje QR kódem z počítače | The phone is paired with a QR code from the computer | Das Telefon wird mit einem QR-Code vom Computer gekoppelt | Telefon paruje się kodem QR z komputera |
| S5.3 | S5-phone.md | výzkum 1.18.0 | platí | Stránka telefonu ukazuje výzkum jen ke čtení | The phone page shows the research read-only | Die Seite des Telefons zeigt die Forschung nur zum Lesen | Strona telefonu pokazuje badanie tylko do odczytu |
| S5.3.1 | S5-phone.md | výzkum 1.26.0 | platí | Linie z telefonu | Lines from the phone | Linien vom Telefon | Linie z telefonu |
| S5.4 | S5-phone.md | výzkum 1.18.0 | platí | Fotky z telefonu jdou do výzkumu po dávkách | Photos from the phone go to the research in batches | Fotos vom Telefon gehen in Stapeln in die Forschung | Zdjęcia z telefonu idą do badania partiami |
| S5.5 | S5-phone.md | výzkum 1.18.0, aplikace 3.14.0 | platí | Kdy se telefon nespojí | When the phone does not connect | Wann sich das Telefon nicht verbindet | Kiedy telefon się nie połączy |
| S5.6 | S5-phone.md | výzkum 1.18.0, aplikace 3.14.0 | platí | Odpojený telefon už nic neuvidí | An unpaired phone sees nothing any more | Ein getrenntes Telefon sieht nichts mehr | Odłączony telefon już nic nie zobaczy |
| S5.7 | S5-phone.md | aplikace 3.9.0 | platí | Aplikace Strom v telefonu výzkum neřídí | The Strom app on a phone does not run the research | Die Strom-App auf dem Telefon steuert die Forschung nicht | Aplikacja Strom w telefonie nie steruje badaniem |
| S5.8 | S5-phone.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Telefon, tablet nebo další počítač otevře výzkum v aplikaci Strom | A phone, a tablet or another computer opens the research in the Strom app | Ein Telefon, Tablet oder weiterer Computer öffnet die Forschung in der Strom-App | Telefon, tablet lub inny komputer otwiera badanie w aplikacji Strom |
| S5.9 | S5-phone.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Zařízení zapíná jen člověk, vypnout je smí kdokoli | Only a person turns the devices on, anyone may turn them off | Geräte schaltet nur ein Mensch ein, ausschalten darf sie jeder | Urządzenia włącza tylko człowiek, wyłączyć je może każdy |
| S5.10 | S5-phone.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Připojit zařízení: QR kód, jméno, seznam a odpárování | Connect a device: the QR code, the name, the list and unpairing | Gerät verbinden: QR-Code, Name, Liste und Trennen | Połącz urządzenie: kod QR, nazwa, lista i rozparowanie |
| S5.11 | S5-phone.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Na telefonu je nejdřív obrazovka Výzkum | On a phone the screen Research comes first | Auf dem Telefon kommt zuerst der Bildschirm Forschung | Na telefonie najpierw jest ekran Badanie |
| S5.11.1 | S5-phone.md | aplikace 3.44.0 | platí | Kdy telefon bere změny výzkumu | When a phone takes the changes of the research | Wann das Telefon die Änderungen der Forschung übernimmt | Kiedy telefon pobiera zmiany badania |
| S5.12 | S5-phone.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Co jde ze zařízení a co jen na počítači | What works from a device and what only on the computer | Was vom Gerät aus geht und was nur am Computer | Co można z urządzenia, a co tylko na komputerze |
| S5.13 | S5-phone.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Agent spuštěný ze zařízení běží v terminálu na počítači | An agent started from a device runs in the terminal on the computer | Ein vom Gerät gestarteter Agent läuft im Terminal am Computer | Agent uruchomiony z urządzenia działa w terminalu na komputerze |
| S5.14 | S5-phone.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Úpravy z více zařízení: kdo co poslal, rozpory a vracení | Edits from more devices: who sent what, conflicts and undoing | Änderungen von mehreren Geräten: wer was gesendet hat, Widersprüche und Zurücknehmen | Zmiany z kilku urządzeń: kto co wysłał, sprzeczności i cofanie |
| S5.15 | S5-phone.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Když zařízení není v domácí síti nebo počítač neodpovídá | When the device is not on the home network or the computer does not answer | Wenn das Gerät nicht im Heimnetz ist oder der Computer nicht antwortet | Gdy urządzenie nie jest w sieci domowej lub komputer nie odpowiada |
| S5.15.1 | S5-phone.md | aplikace 3.44.0, výzkum 1.49.0 | platí | Fotky velkého stromu zůstávají ve výzkumu | The photos of a large tree stay in the research | Die Fotos eines großen Stammbaums bleiben in der Forschung | Zdjęcia dużego drzewa zostają w badaniu |
| S5.16 | S5-phone.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Aplikace na zařízení je kopie z počítače s výzkumem | The app on a device is a copy from the computer with the research | Die App auf dem Gerät ist eine Kopie vom Computer mit der Forschung | Aplikacja na urządzeniu jest kopią z komputera z badaniem |
| S5.17 | S5-phone.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Vše zůstává v domácí síti a je šifrované | Everything stays on the home network and is encrypted | Alles bleibt im Heimnetz und ist verschlüsselt | Wszystko zostaje w sieci domowej i jest szyfrowane |
| S5.18 | S5-phone.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Seznamy, pohledy, výřezy portrétů a značky Není chyba na zařízení | Lists, views, portrait crops and Not an error marks on a device | Listen, Ansichten, Porträtausschnitte und Markierungen Kein Fehler auf einem Gerät | Listy, widoki, kadry portretów i znaczniki To nie błąd na urządzeniu |
| S6 | S6-tree-from-another-program.md | výzkum 1.30.0, aplikace 3.26.0 | koncept | Strom z jiného programu | A tree from another program | Stammbaum aus einem anderen Programm | Drzewo z innego programu |
| S6.1 | S6-tree-from-another-program.md | výzkum 1.30.0, aplikace 3.26.0 | koncept | Co se z rodokmenu načte a co se ztratí | What loads from a family tree and what is lost | Was aus einem Stammbaum geladen wird und was verloren geht | Co wczytuje się z drzewa, a co ginie |
| S6.2 | S6-tree-from-another-program.md | výzkum 1.30.0, aplikace 3.26.0 | koncept | Značky spolehlivosti: odkud údaj je | Reliability marks: where a fact comes from | Zuverlässigkeitsmarken: woher eine Angabe stammt | Znaczniki wiarygodności: skąd pochodzi dana |
| S6.3 | S6-tree-from-another-program.md | výzkum 1.30.0, aplikace 3.26.0 | koncept | Údaje z rodokmenu jsou vodítka: agent navrhuje, člověk rozhoduje | Facts from a family tree are leads: the agent proposes, a person decides | Angaben aus einem Stammbaum sind Hinweise: der Agent schlägt vor, ein Mensch entscheidet | Dane z drzewa są wskazówkami: agent proponuje, człowiek decyduje |
| S6.3.1 | S6-tree-from-another-program.md | výzkum 1.30.0, aplikace 3.26.0 | koncept | Původně z rodokmenu a Vrátit | Originally from the family tree and Revert | Ursprünglich aus dem Stammbaum und Zurücksetzen | Pierwotnie z drzewa i Przywróć |
| S6.4 | S6-tree-from-another-program.md | aplikace 3.26.0 | koncept | Karta Co teď | The What next card | Die Karte Wie weiter | Karta Co dalej |
| S6.5 | S6-tree-from-another-program.md | aplikace 3.26.0 | koncept | Zálohy a návrat v čase | Backups and going back in time | Sicherungen und Zurückgehen in der Zeit | Kopie zapasowe i powrót w czasie |
| S6.6 | S6-tree-from-another-program.md | aplikace 3.26.0 | koncept | Export zpět do programu, nebo ke sdílení | Export back to the program, or to share | Export zurück ins Programm oder zum Teilen | Eksport z powrotem do programu lub do udostępnienia |
| S6.7 | S6-tree-from-another-program.md | aplikace 3.26.0 | koncept | Rodokmen načtený znovu a sloučení | A family tree loaded again and merging | Ein erneut geladener Stammbaum und Zusammenführen | Drzewo wczytane ponownie i scalanie |
| S6.8 | S6-tree-from-another-program.md | výzkum 1.30.0 | koncept | Rodokmen ve výzkumu | A family tree in the research | Ein Stammbaum in der Forschung | Drzewo w badaniu |
| S6.9 | S6-tree-from-another-program.md | aplikace 3.32.0, výzkum 1.37.0 | platí | E-mail osoby: kontakt, ne bydliště | A person's e-mail: a contact, not a residence | Die E-Mail einer Person: ein Kontakt, kein Wohnort | E-mail osoby: kontakt, nie miejsce zamieszkania |
| S6.10 | S6-tree-from-another-program.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Údaje z rodokmenu zůstanou ○○ i ve výzkumu | Values from a family tree stay ○○ in the research too | Angaben aus dem Stammbaum bleiben auch in der Forschung ○○ | Dane z drzewa pozostają ○○ także w badaniu |
| S6.10.1 | S6-tree-from-another-program.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Otázka „Přišlo to z rodokmenu?“ | The question “Did this come from a family tree?” | Die Frage „Stammt das aus einem Stammbaum?“ | Pytanie „Czy to pochodzi z drzewa genealogicznego?” |
| S6.10.2 | S6-tree-from-another-program.md | výzkum 1.38.0 | platí | Příkaz `strom sync as-import` | The `strom sync as-import` command | Der Befehl `strom sync as-import` | Polecenie `strom sync as-import` |
| S7 | S7-reliability-and-verification.md | výzkum 1.30.0, aplikace 3.26.0 | koncept | Spolehlivost údajů a ověření podle originálů | Reliability of facts and verification against the originals | Zuverlässigkeit von Angaben und Prüfung an den Originalen | Wiarygodność danych i weryfikacja według oryginałów |
| S7.1 | S7-reliability-and-verification.md | aplikace 3.26.0 | koncept | Značka u údaje v kartě osoby | The mark at a fact in the person card | Die Marke an einer Angabe in der Personenkarte | Znacznik przy danej w karcie osoby |
| S7.2 | S7-reliability-and-verification.md | aplikace 3.26.0 | koncept | Jedna značka na kartičce ve stromu | One mark on the card in the tree | Eine Marke auf der Karte im Baum | Jeden znacznik na karcie w drzewie |
| S7.3 | S7-reliability-and-verification.md | výzkum 1.30.0, aplikace 3.26.0 | koncept | Ověřit u údaje | Verify at a fact | Prüfen an einer Angabe | Zweryfikuj przy danej |
| S7.4 | S7-reliability-and-verification.md | výzkum 1.30.0, aplikace 3.26.0 | koncept | Ověřit údaje u osoby | Verify facts at a person | Angaben prüfen bei einer Person | Zweryfikuj dane przy osobie |
| S7.5 | S7-reliability-and-verification.md | výzkum 1.30.0, aplikace 3.26.0 | koncept | Ověřit údaje ve stromu | Verify facts in the tree | Angaben im Baum prüfen | Zweryfikuj dane w drzewie |
| S7.5.1 | S7-reliability-and-verification.md | aplikace 3.31.0, výzkum 1.36.0 | koncept | Zkouška na začátku fronty a Zpracovat hned | The trial at the head of the queue and Process now | Die Probe am Anfang der Warteschlange und Jetzt bearbeiten | Próba na początku kolejki i Przetwórz teraz |
| S7.6 | S7-reliability-and-verification.md | výzkum 1.30.0 | koncept | Ověřování samo ve frontě výzkumu | Verifying by itself in the research's queue | Prüfung von selbst in der Warteschlange der Forschung | Weryfikacja sama w kolejce badania |
| S7.6.1 | S7-reliability-and-verification.md | výzkum 1.30.0, aplikace 3.26.0 | koncept | Jednorázová oprava starších výzkumů | A one-time fix of older researches | Einmalige Korrektur älterer Forschungen | Jednorazowa poprawka starszych badań |
| S7.7 | S7-reliability-and-verification.md | výzkum 1.30.0, aplikace 3.26.0 | koncept | Výsledek ověření | The result of verifying | Das Ergebnis der Prüfung | Wynik weryfikacji |
| S7.8 | S7-reliability-and-verification.md | výzkum 1.30.0, aplikace 3.26.0 | koncept | Potvrdit podle skenu: potvrzení člověkem | Confirm against the scan: confirmation by a person | Anhand des Scans bestätigen: Bestätigung durch einen Menschen | Potwierdź według skanu: potwierdzenie przez człowieka |
| S7.9 | S7-reliability-and-verification.md | výzkum 1.30.0, aplikace 3.26.0 | koncept | Co jde s mostem a co bez něj | What works with the bridge and what without it | Was mit der Brücke geht und was ohne sie | Co działa z mostem, a co bez niego |
| S7.10 | S7-reliability-and-verification.md | aplikace 3.31.0, výzkum 1.36.0 | koncept | Jméno jako údaj | The name as a fact | Der Name als Angabe | Imię i nazwisko jako dana |
| S7.11 | S7-reliability-and-verification.md | aplikace 3.37.0 | platí | Značky spolehlivosti ve výstupech | Reliability marks in outputs | Verlässlichkeitsmarken in Ausgaben | Oznaczenia wiarygodności w wynikach |
| S7.11.1 | S7-reliability-and-verification.md | aplikace 3.37.0 | platí | Kniha: Jak číst knihu | The book: How to read this book | Das Buch: So liest man dieses Buch | Książka: Jak czytać tę książkę |
| S7.11.2 | S7-reliability-and-verification.md | aplikace 3.37.0 | platí | Chránění žijící a lidé bez pramenů ve výstupu | Protected living people and people without sources in an output | Geschützte Lebende und Personen ohne Quellen in einer Ausgabe | Chronieni żyjący i osoby bez źródeł w wyniku |
| S8 | S8-where-the-data-are.md | aplikace 3.0.0, výzkum 1.0.0 | platí | Kde jsou data | Where the data are | Wo die Daten liegen | Gdzie są dane |
| S8.1 | S8-where-the-data-are.md | aplikace 3.0.0 | platí | Co je jen v prohlížeči | What is only in the browser | Was nur im Browser liegt | Co jest tylko w przeglądarce |
| S8.1.1 | S8-where-the-data-are.md | aplikace 3.44.0 | platí | Uložený strom chybí nebo je poškozený | The saved tree is missing or damaged | Der gespeicherte Stammbaum fehlt oder ist beschädigt | Zapisanego drzewa brakuje lub jest uszkodzone |
| S8.2 | S8-where-the-data-are.md | výzkum 1.0.0 | platí | Co je ve výzkumu a v Archivu Stromu | What is in the research and in the Strom archive | Was in der Forschung und im Strom-Archiv liegt | Co jest w badaniu i w Archiwum Strom |
| S8.3 | S8-where-the-data-are.md | aplikace 3.30.0, výzkum 1.35.0 | platí | Fotky a přílohy stromu ve výzkumu | The tree's photos and attachments in the research | Fotos und Anhänge des Stammbaums in der Forschung | Zdjęcia i załączniki drzewa w badaniu |
| S8.4 | S8-where-the-data-are.md | aplikace 3.0.0 | platí | Ukazatel Jen v prohlížeči | The indicator Only in browser | Die Anzeige Nur im Browser | Wskaźnik Tylko w przeglądarce |
| S8.5 | S8-where-the-data-are.md | aplikace 3.30.0, výzkum 1.35.0 | platí | Fotky z výzkumu se nepodařilo načíst | The photos from the research could not be loaded | Die Fotos aus der Forschung konnten nicht geladen werden | Nie udało się wczytać zdjęć z badania |
| S8.6 | S8-where-the-data-are.md | výzkum 1.35.0 | platí | Balík a odebrání stromu: skeny a rodinné fotky | The pack and removing a tree: scans and family photos | Paket und Entfernen eines Stammbaums: Scans und Familienfotos | Paczka i usunięcie drzewa: skany i rodzinne zdjęcia |
| S8.7 | S8-where-the-data-are.md | aplikace 3.32.0 | platí | Obrázky mimo paměť stromu | Images outside the tree's memory | Bilder außerhalb des Speichers des Stammbaums | Obrazy poza pamięcią drzewa |
| S9 | S9-trying-the-sample.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Vyzkoušet na ukázce | Trying the sample | Am Beispiel ausprobieren | Wypróbuj na przykładzie |
| S9.1 | S9-trying-the-sample.md | aplikace 3.33.0 | platí | Ukázka z webu | The sample from the web | Das Beispiel aus dem Web | Przykład z sieci |
| S9.1.1 | S9-trying-the-sample.md | aplikace 3.33.0 | platí | Druhé otevření a novější ukázka | Opening it again and a newer sample | Erneutes Öffnen und ein neueres Beispiel | Ponowne otwarcie i nowszy przykład |
| S9.1.2 | S9-trying-the-sample.md | aplikace 3.33.0 | platí | Štítek Ukázka a smazání ukázky | The Sample tag and deleting the sample | Das Etikett Beispiel und das Löschen des Beispiels | Etykieta Przykład i usunięcie przykładu |
| S9.1.3 | S9-trying-the-sample.md | aplikace 3.33.0 | platí | Výzkum ukázky jen k prohlížení | The sample's research, view only | Die Forschung des Beispiels nur zum Ansehen | Badanie przykładu tylko do przeglądania |
| S9.2 | S9-trying-the-sample.md | aplikace 3.33.0 | platí | Soubor ukázky a samostatný soubor HTML | The sample file and the standalone HTML file | Die Beispieldatei und die eigenständige HTML-Datei | Plik przykładu i samodzielny plik HTML |
| S9.3 | S9-trying-the-sample.md | aplikace 3.33.0 | platí | Když se ukázka nestáhne: malá ukázka | When the sample does not download: the small sample | Wenn das Beispiel nicht herunterlädt: das kleine Beispiel | Gdy przykład się nie pobierze: mały przykład |
| S9.4 | S9-trying-the-sample.md | výzkum 1.38.0 | platí | Ukázkový výzkum: `strom demo` | The sample research: `strom demo` | Die Beispielforschung: `strom demo` | Przykładowe badanie: `strom demo` |
| S9.4.1 | S9-trying-the-sample.md | výzkum 1.38.0 | platí | Smazání: `strom demo --remove` | Deleting it: `strom demo --remove` | Löschen: `strom demo --remove` | Usunięcie: `strom demo --remove` |
| S10 | S10-houses.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Domy | Houses | Häuser | Domy |
| S10.1 | S10-houses.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Dům: obec a číslo | A house: town and number | Ein Haus: Ort und Nummer | Dom: miejscowość i numer |
| S10.1.1 | S10-houses.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Jak se čte číslo domu | How a house number is read | Wie eine Hausnummer gelesen wird | Jak odczytuje się numer domu |
| S10.1.2 | S10-houses.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Čísla v čase, spojení a jméno po chalupě | Numbers over time, merging and the house name | Nummern im Lauf der Zeit, Zusammenführen und Hausname | Numery w czasie, połączenie i nazwa domu |
| S10.2 | S10-houses.md | aplikace 3.33.0 | platí | Okno Domy | The Houses window | Das Fenster Häuser | Okno Domy |
| S10.2.1 | S10-houses.md | aplikace 3.39.0 | platí | Domy obce na mapě | A town's houses on the map | Häuser eines Ortes auf der Karte | Domy miejscowości na mapie |
| S10.2.2 | S10-houses.md | aplikace 3.39.0 | platí | Domy obce najednou: poloha, historie, vyprávění | A town's houses at once: locations, histories, stories | Häuser eines Ortes auf einmal: Lage, Geschichte, Erzählung | Domy miejscowości naraz: położenie, historia, opowieść |
| S10.2.3 | S10-houses.md | aplikace 3.40.0 | platí | Galerie domů | House gallery | Häusergalerie | Galeria domów |
| S10.2.4 | S10-houses.md | aplikace 3.40.0 | platí | Zobrazit: domy předků, linie, všechny domy | Show: ancestors' houses, lines, all houses | Anzeigen: Häuser der Vorfahren, Linien, alle Häuser | Pokaż: domy przodków, linie, wszystkie domy |
| S10.2.5 | S10-houses.md | aplikace 3.40.0 | platí | Zobrazené domy najednou | The houses shown at once | Die angezeigten Häuser auf einmal | Wyświetlone domy naraz |
| S10.3 | S10-houses.md | aplikace 3.33.0 | platí | Stránka domu | The house page | Die Hausseite | Strona domu |
| S10.3.1 | S10-houses.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Mapa a poloha domu | Map and location of the house | Karte und Lage des Hauses | Mapa i położenie domu |
| S10.3.2 | S10-houses.md | aplikace 3.33.0 | platí | Uložená stránka domu a ochrana lidí | The saved house page and protecting people | Die gespeicherte Hausseite und der Schutz von Personen | Zapisana strona domu i ochrona osób |
| S10.3.3 | S10-houses.md | aplikace 3.33.0 | platí | Časová osa ze zápisů stromu | The timeline from the tree's records | Die Zeitleiste aus den Einträgen des Stammbaums | Oś czasu z zapisów drzewa |
| S10.3.4 | S10-houses.md | aplikace 3.33.0 | platí | Poloha domu ve výstupech | The house location in outputs | Die Lage des Hauses in Ausgaben | Położenie domu w wynikach |
| S10.3.5 | S10-houses.md | aplikace 3.39.0 | platí | Portrét domu | House portrait | Hausporträt | Portret domu |
| S10.3.6 | S10-houses.md | aplikace 3.39.0, výzkum 1.44.0 | platí | Dohledat portrét domu | Look up house portrait | Hausporträt suchen | Wyszukaj portret domu |
| S10.3.7 | S10-houses.md | aplikace 3.40.0 | platí | Prameny u držitelů a obyvatel | Sources at holders and residents | Quellen bei Besitzern und Bewohnern | Źródła przy właścicielach i mieszkańcach |
| S10.3.8 | S10-houses.md | aplikace 3.40.0, výzkum 1.45.0 | platí | Možná rodina mimo strom | Maybe family outside the tree | Vielleicht verwandt außerhalb des Stammbaums | Może rodzina spoza drzewa |
| S10.3.9 | S10-houses.md | aplikace 3.40.0, výzkum 1.45.0 | platí | Zkoumáno od–do: historie dál na vyžádání | Researched from–to: the history further on request | Untersucht von–bis: die Geschichte weiter auf Anfrage | Zbadano od–do: historia dalej na żądanie |
| S10.3.10 | S10-houses.md | aplikace 3.40.0, výzkum 1.45.0 | platí | Řádek domu je osoba ze stromu | A row of the house is a person of the tree | Eine Zeile des Hauses ist eine Person des Stammbaums | Wiersz domu to osoba z drzewa |
| S10.3.11 | S10-houses.md | aplikace novější než 3.42.0, výzkum novější než 1.47.0 | platí | Rozpor s tím, co se prošlo, a opětovné čtení | A contradiction with what was searched, and reading again | Widerspruch zum Durchgegangenen und erneutes Lesen | Sprzeczność z tym, co przejrzano, i ponowne czytanie |
| S10.3.12 | S10-houses.md | aplikace 3.44.0, výzkum 1.49.0 | platí | Portrét domu na všech zařízeních | A house portrait on every device | Hausporträt auf allen Geräten | Portret domu na wszystkich urządzeniach |
| S10.4 | S10-houses.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Prozkoumat dům | Researching a house | Ein Haus erforschen | Zbadać dom |
| S10.4.1 | S10-houses.md | výzkum 1.38.0 | platí | Vyžádání v terminálu a z odkazu | Requesting in the terminal and from a link | Anfordern im Terminal und über einen Link | Zamówienie w terminalu i z linku |
| S10.4.2 | S10-houses.md | aplikace 3.40.0 | platí | Dům, který výzkum nezná, a obec, kterou nemá | A house the research does not know, and a town it does not have | Ein Haus, das die Forschung nicht kennt, und ein Ort, den sie nicht hat | Dom nieznany badaniu i miejscowość, której nie ma |
| S10.5 | S10-houses.md | výzkum 1.38.0 | platí | Historie domů: domy samy | House history: houses on their own | Hausgeschichte: Häuser von selbst | Historia domów: domy same |
| S10.5.1 | S10-houses.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Zapnout a vypnout Historii domů | Turning House history on and off | Hausgeschichte ein- und ausschalten | Włączanie i wyłączanie Historii domów |
| S10.5.2 | S10-houses.md | výzkum novější než 1.47.0, aplikace novější než 3.42.0 | platí | Prameny k domům podle území | Sources for houses by region | Quellen zu Häusern nach Gebiet | Źródła do historii domów według krain |
| S10.6 | S10-houses.md | výzkum 1.38.0 | platí | Jak agent zkoumá dům | How the agent researches a house | Wie der Agent ein Haus erforscht | Jak agent bada dom |
| S10.6.1 | S10-houses.md | výzkum 1.38.0 | platí | Prameny domu a co nejde ven | A house's sources and what does not go out | Quellen eines Hauses und was nicht hinausgeht | Źródła domu i co nie wychodzi na zewnątrz |
| S10.6.2 | S10-houses.md | výzkum 1.38.0 | platí | Převzaté údaje s pramenem na webu | Taken-over facts with a source on the web | Übernommene Angaben mit Quelle im Web | Przejęte dane ze źródłem w sieci |
| S10.6.3 | S10-houses.md | výzkum 1.44.0 | platí | Poloha domu před obrázkem: `strom house add location --none`, `strom house add street` | Where the house stands before its picture: `strom house add location --none`, `strom house add street` | Wo das Haus steht, vor seinem Bild: `strom house add location --none`, `strom house add street` | Położenie domu przed jego zdjęciem: `strom house add location --none`, `strom house add street` |
| S10.6.4 | S10-houses.md | výzkum 1.45.0 | platí | Poloha nenalezena: ruční úkol | Location not found: a task by hand | Lage nicht gefunden: eine Aufgabe von Hand | Położenia nie znaleziono: zadanie ręczne |
| S10.6.5 | S10-houses.md | výzkum 1.45.0 | platí | Okno doby rodiny | The window of the family's time | Das Fenster der Zeit der Familie | Okno czasu rodziny |
| S10.6.6 | S10-houses.md | výzkum 1.45.0 | platí | Rodina domu mimo strom: hypotézy a dovýzkum | The house's family outside the tree: hypotheses and follow-up | Die Familie des Hauses außerhalb des Stammbaums: Hypothesen und Nachrecherche | Rodzina domu spoza drzewa: hipotezy i dodatkowe badanie |
| S10.6.7 | S10-houses.md | výzkum 1.45.0 | platí | Lidé domu, kteří už ve stromu jsou | People of the house who are in the tree already | Personen des Hauses, die schon im Stammbaum sind | Ludzie domu, którzy już są w drzewie |
| S10.7 | S10-houses.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Podoba domu | The look of the house | Das Aussehen des Hauses | Wygląd domu |
| S10.7.1 | S10-houses.md | aplikace 3.33.0 | platí | Fotky domu a obce ve výstupech | Pictures of the house and the town in outputs | Bilder des Hauses und des Ortes in Ausgaben | Zdjęcia domu i miejscowości w wynikach |
| S10.7.2 | S10-houses.md | výzkum 1.44.0, aplikace 3.39.0 | platí | Obrázek domu ve výzkumu: `strom house add look-picture`, `strom house picture` | A picture of the house in the research: `strom house add look-picture`, `strom house picture` | Ein Bild des Hauses in der Forschung: `strom house add look-picture`, `strom house picture` | Zdjęcie domu w badaniu: `strom house add look-picture`, `strom house picture` |
| S10.7.3 | S10-houses.md | výzkum 1.44.0 | platí | Hledání obrázku domu: `strom house candidates`, `strom house add look-map` | Looking for a picture of the house: `strom house candidates`, `strom house add look-map` | Suche nach einem Bild des Hauses: `strom house candidates`, `strom house add look-map` | Wyszukiwanie zdjęcia domu: `strom house candidates`, `strom house add look-map` |
| S10.7.4 | S10-houses.md | výzkum 1.44.0, aplikace 3.39.0 | platí | Obrázky pro soukromé použití | Pictures for private use | Bilder für private Nutzung | Obrazy do użytku prywatnego |
| S10.8 | S10-houses.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Vlastní rešerše a materiál k domu | Own research and material for a house | Eigene Recherche und Material zum Haus | Własna kwerenda i materiał do domu |
| S10.9 | S10-houses.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Probrat dům s agentem | Discussing a house with the agent | Ein Haus mit dem Agenten besprechen | Omówić dom z agentem |
| S10.10 | S10-houses.md | aplikace 3.33.0 | platí | Domy v knize a ve stránkách | Houses in the book and the pages | Häuser im Buch und in den Seiten | Domy w księdze i na stronach |
| S10.11 | S10-houses.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Domy jinde v aplikaci | Houses elsewhere in the app | Häuser an anderen Stellen der App | Domy w innych miejscach aplikacji |
| S10.12 | S10-houses.md | výzkum 1.38.0 | platí | Příkazy `strom house` | The `strom house` commands | Die Befehle `strom house` | Polecenia `strom house` |
| S10.13 | S10-houses.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Strom jen ke čtení a ukázka | A read-only tree and the sample | Schreibgeschützter Stammbaum und Beispiel | Drzewo tylko do odczytu i przykład |
| S10.14 | S10-houses.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Vyprávění o domě | The story of a house | Die Erzählung über das Haus | Opowieść o domu |
| S10.14.1 | S10-houses.md | výzkum 1.38.0, aplikace 3.33.0 | platí | Kdy vyprávění vznikne: samo a na požádání | When the story is written: by itself and on request | Wann die Erzählung entsteht: von selbst und auf Anfrage | Kiedy powstaje opowieść: sama i na żądanie |
| S10.14.2 | S10-houses.md | aplikace 3.33.0 | platí | Vyprávění ve výstupech a ochrana lidí | The story in outputs and protecting people | Die Erzählung in Ausgaben und der Schutz von Personen | Opowieść w wynikach i ochrona osób |
| S10.15 | S10-houses.md | aplikace 3.37.0, výzkum 1.42.0 | platí | Domy mezi aplikací a výzkumem | Houses between the app and the research | Häuser zwischen App und Forschung | Domy między aplikacją a badaniem |
| S11 | S11-protecting-living-people.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Ochrana žijících osob | Protecting living people | Schutz lebender Personen | Ochrona osób żyjących |
| S11.1 | S11-protecting-living-people.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Kdo je žijící osoba | Who is a living person | Wer eine lebende Person ist | Kto jest osobą żyjącą |
| S11.2 | S11-protecting-living-people.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Režimy ochrany | Protection modes | Schutzstufen | Tryby ochrony |
| S11.3 | S11-protecting-living-people.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Výchozí ochrana z Nastavení | The default protection from Settings | Der Standardschutz aus den Einstellungen | Domyślna ochrona z Ustawień |
| S11.4 | S11-protecting-living-people.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Výstupy ven | Outputs going out | Ausgaben nach außen | Wyniki na zewnątrz |
| S11.5 | S11-protecting-living-people.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Výstupy pro sebe | Outputs for oneself | Ausgaben für sich selbst | Wyniki dla siebie |
| S11.6 | S11-protecting-living-people.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Chráněný soubor a jeho import | A protected file and its import | Eine geschützte Datei und ihr Import | Chroniony plik i jego import |
| S11.7 | S11-protecting-living-people.md | aplikace 3.33.0, výzkum 1.38.0 | platí | Ochrana v souborech výzkumu | Protection in the research's files | Schutz in den Dateien der Forschung | Ochrona w plikach badania |
| S11.8 | S11-protecting-living-people.md | výzkum 1.40.0 | platí | Rodokmen osoby ze souboru výzkumu | A person's family tree from the research's file | Stammbaum einer Person aus der Datei der Forschung | Rodowód osoby z pliku badania |
| S11.8.1 | S11-protecting-living-people.md | výzkum 1.41.0 | platí | Rozšířený rodokmen osoby pro další výzkum | A person's family tree extended for further research | Stammbaum einer Person erweitert für weitere Forschung | Rodowód osoby rozszerzony do dalszych badań |
| S12 | S12-an-agent-that-controls-the-screen.md | aplikace 3.39.0, výzkum 1.44.0 | platí | Práce s agentem, který ovládá obrazovku | Working with an agent that controls the screen | Arbeit mit einem Agenten, der den Bildschirm steuert | Praca z agentem, który steruje ekranem |
| S12.1 | S12-an-agent-that-controls-the-screen.md | výzkum 1.29.0 | platí | Co Strom hlídá a co ne | What Strom watches and what not | Was Strom überwacht und was nicht | Czego Strom pilnuje, a czego nie |
| S12.2 | S12-an-agent-that-controls-the-screen.md | aplikace 3.39.0 | platí | Co jde na obrazovce udělat | What can be done on the screen | Was sich auf dem Bildschirm erledigen lässt | Co można zrobić na ekranie |
| S12.3 | S12-an-agent-that-controls-the-screen.md | aplikace 3.39.0, výzkum 1.44.0 | platí | Co zůstává člověku | What stays with the person | Was dem Menschen bleibt | Co pozostaje człowiekowi |
