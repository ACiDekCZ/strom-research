<a id="R5"></a>
# R5 Sprzeczności

Jak w badaniu powstaje sprzeczność, kto ją rozstrzyga, czego agent nie może nadpisać oraz gdzie sprzeczność się
pokazuje i gdzie się ją rozstrzyga. Opisuje badanie 1.25.2 i aplikację Strom 3.21.2.

<a id="R5.1"></a>
## R5.1 Sprzeczność zapisuje, że źródła się nie zgadzają

Gdy akty o jednej osobie się różnią (imię, data, wiek), agent nie wybiera po cichu jednego z nich. Zapisuje
sprzeczność: oba twierdzenia ze źródłami i pytanie, które trzeba rozstrzygnąć. Sprzeczność pozostaje otwarta, dopóki
ktoś jej nie rozstrzygnie z uzasadnieniem ([R5.3](#R5.3)).

- **Granice:**
  - sprzeczność ma co najmniej 2 twierdzenia i dotyczy co najmniej jednej osoby lub innego zapisu;
  - danę, której dotyczy, zapisuje się znacznikiem GEDCOM (BIRT, DEAT, NAME, SEX…). Aplikacja pokazuje wtedy
    sprzeczność przy tej danej;
  - sprzeczność powstaje także wtedy, gdy dwa niezależne odczyty tej samej komórki się różnią (zob.
    [R3](R3-verification-and-citation.md));
  - co by rozstrzygnęło sprzeczność, zapisuje się jako zadanie do sprzeczności;
  - otwartą sprzeczność przy osobie z udokumentowanymi danymi kontrola drzewa zgłasza jako ostrzeżenie.
- **Obsługa:** terminal: `strom conflict add "<pytanie>" --about P… --fact BIRT --claim "S…: …" --claim "S…: …"`,
  `strom conflict list [--about P…] [--all]`, `strom conflict show X…`, zadanie do sprzeczności
  `strom task add … --about X…`, kontrola `strom check`.
- **Obowiązuje od:** badanie 1.0.0

<!-- zdroj: research:assets/method/recording.md:69-85 · assets/method/core.md:38-41 „Nothing is deleted“ · assets/method/verify.md:11-12 · src/commands/analysis.ts:470-512 conflict add, :601 list, :626 show · src/core/check.ts:98 open-conflict -->

<a id="R5.1.1"></a>
### R5.1.1 Inni rodzice oznaczają dwie osoby, nie sprzeczność

Dwa akty, które przy tym samym imieniu podają innych rodziców (inną matkę), opisują **dwie osoby**. Dotyczy to także
tego samego domu i tego samego imienia ojca. Różnicy nie tłumaczy się błędem pisarza i nie rozstrzyga się jej
większością aktów.

- **Granice:** „Czy to ta sama kobieta?” to hipoteza, nie sprzeczność. Jedną osobą ze sprzecznością jest to dopiero
  wtedy, gdy udokumentuje to inny akt. Zmyślony przykład: dwa chrzty Marie Vlkovej w tej samej miejscowości, raz
  z matką Horákovą, raz z inną matką. To dwie Marie i hipoteza, czy chodzi o jedną.
- **Obsługa:** terminal: `strom hypothesis add`.
- **Obowiązuje od:** badanie 1.0.0

<!-- zdroj: research:assets/method/core.md:15-22 „A namesake is not your person“ · assets/method/recording.md:74-76 -->

<a id="R5.2"></a>
## R5.2 Zmiana z aplikacji przy danej udokumentowanej aktem

Zmiany wysłane z aplikacji Strom badanie zapisuje tak, aby nic, na czym się opiera, nie zniknęło. Do badania 1.46.0
zmiana danej, którą udokumentował akt, nie nadpisuje danej i powstaje sprzeczność między wartością z aplikacji a
wartością badania. W nowszym badaniu zmiana obowiązuje od razu, a sprzeczność powstaje tylko w wymienionych
przypadkach (niżej).

- **Granice:** co dzieje się ze zmianą z aplikacji:
  1. nowa dana lub osoba: zapisuje się jako **Wskazówka** ze źródłem „Zmiany w aplikacji Strom (…)”;
  2. zmiana danej, której akt nie dokumentuje: dana zostaje poprawiona (z powodem);
  3. uściślenie danej udokumentowanej aktem (miejsce tam, gdzie go nie było, dzień do roku, dokładniejsze miejsce):
     zostaje dopisane do danej, bez sprzeczności;
  4. inna zmiana danej udokumentowanej aktem: do badania 1.46.0 **sprzeczność**, w nowszym obowiązuje zmiana. Tak
     samo przy imieniu, tytule przed nazwiskiem i po nazwisku oraz płci;
  5. dziecko przypisane do innych rodziców niż ci, przy których badanie prowadzi je jako urodzone: zawsze sprzeczność
     „rodzice”;
  6. osoba usunięta w jednej kopii aplikacji i w międzyczasie zmieniona gdzie indziej (w innej kopii lub w badaniu):
     sprzeczność, czy zostanie w drzewie;
  7. dana, powiązanie lub osoba usunięte w aplikacji: badanie je wycofuje albo pyta, czy je usunąć
     ([S2.6](S2-edits-from-the-app.md#S2.6));
  8. okno aplikacji, które nie wczytało nowszej wartości, wysyła inną: sprzeczność z obiema wartościami, nowsza nie
     zostaje nadpisana. Pozostałe zmiany z okna zostają zapisane.
- Dana udokumentowana aktem to dana w stanie **Udokumentowane** lub **Prawdopodobne**, która cytuje źródło inne niż
  drzewo genealogiczne, pamięć rodzinna lub własny tekst autora.
- Do rozstrzygnięcia w aplikacji zostaje wartość z aplikacji, badanie ma w tym miejscu swoją.
- Ta sama zmiana wysłana ponownie nie zakłada nowej sprzeczności. Zmiana zmieniona inaczej tylko nadpisuje stronę
  aplikacji w otwartej sprzeczności, gdy wysyła ją okno, które zna w niej swoją wartość; inne okno z inną wartością
  zakłada własną sprzeczność.
- **Od badania nowszego niż 1.46.0:** zmiana z aplikacji obowiązuje od razu także przy danej udokumentowanej aktem.
  Pierwotna dana zostaje odłożona razem ze źródłem i można ją przywrócić (`strom sync undo I…`).
  - **Pytanie zostaje, gdy:**
    - badanie samo zmieniło daną od ostatniego przekazania;
    - człowiek usunął w aplikacji daną udokumentowaną aktem;
    - w zmianie brakuje części danej (daty, miejsca, opisu) i nie da się poznać, że usunął ją człowiek: plik pochodzi
      z aplikacji starszej niż 3.41.0 lub nie podaje wersji, albo tej części brakuje przy wszystkich danych tego
      samego rodzaju;
    - badanie w międzyczasie zapisało obok inne narodziny, chrzest, zgon, pogrzeb, kremację, ślub lub rozwód.
  - **Za zmianę nie liczy się** sama inna forma zapisu ani słowa przeniesione do notatki.
  - Dana usunięta w aplikacji, na której zmianę czeka już pytanie, ma jedno pytanie, nie dwa.
  - **Starsze otwarte pytania,** które według tych zasad by nie powstały, badanie przy pierwszym uruchomieniu samo
    zamyka. Najpierw robi kopię zapasową; gdy nie da się jej zrobić, nie zamyka niczego i próbuje następnym razem.
    Pytanie, w którym w zmianie brakuje tylko daty, miejsca lub opisu, zostaje otwarte. Z powrotem:
    `strom fixes undo app-edits`.
- **Obsługa:** aplikacja: po wysłaniu **Zapisano, N sprzeczności do rozstrzygnięcia** i **Pokaż**. Terminal: wydruk
  `strom sync` przy każdej zmianie podaje **sprzeczność do rozstrzygnięcia (badanie ma to z aktu)** albo
  **sprzeczność do rozstrzygnięcia (badanie podaje innych rodziców)**. Wysłanie można cofnąć: `strom sync undo I…`.
- **Obowiązuje od:** badanie 1.5.0. Uściślenie bez sprzeczności i sprzeczność rodziców od 1.12.0, sprzeczność osoby
  usuniętej od 1.20.0, punkty 7 i 8 oraz własna sprzeczność innego okna w badaniu nowszym niż 1.45.0.

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 · research:src/core/sync.ts:1-19, recordBacked :2238, výběr akce :2406-2520 (refine :2511, addsTo :3475), parentsConflict :2848, openConflict :3486, conflictOfEdit :4888 · src/core/conflicts.ts:19 isEditConflict · cs.json ui.sync.do.conflict, ui.sync.do.parents, ui.sync.do.refine, ui.sync.source.app.day · app:strings.ts sync.flyConflict, sync.showConflicts, sync.writtenConflictsSub · CHANGELOG.cs.md 1.20.0 · research:c8d30936, 01301cbd, bb64db20, b0f1f301, a93df659, f985f54d, 466566ba, 84946a33, acd382c5, b113e568, da48a5c6 src/core/sync.ts sameFactShapes -->

<a id="R5.2.1"></a>
### R5.2.1 Kiedy obowiązuje zmiana z aplikacji

Opcja drzewa wyznacza, co dzieje się ze zmianą danej udokumentowanej aktem:

- **sprzeczność do rozstrzygnięcia** (domyślnie): badanie trzyma wartość z aktu i zakłada sprzeczność;
- **obowiązuje zmiana z aplikacji:** dana z aktu zostaje wycofana z powodem i obowiązuje zmiana. Nic się nie usuwa,
  w historii zostaje.
- **Od badania nowszego niż 1.46.0** zmiana z aplikacji obowiązuje także bez tej opcji ([R5.2](#R5.2)). Opcja
  rozstrzyga wtedy tylko o danej, którą badanie w międzyczasie samo zmieniło: **sprzeczność do rozstrzygnięcia** pyta,
  **obowiązuje zmiana z aplikacji** bierze zmianę.
- **Granice:** Archiwum Strom i badanie, które czeka na swojego agenta, przyjmują zmiany z aplikacji zawsze jako
  obowiązujące. Sprzeczność rodziców i sprzeczność osoby usuniętej powstają także tam.
- **Obsługa:** terminal: `strom config set sync.edits conflict|user`. Opcja obowiązuje dla jednego drzewa. Włączyć
  **obowiązuje zmiana z aplikacji** może tylko człowiek: strom pyta „Czy zmiany w aplikacji Strom mają mieć
  pierwszeństwo przed tym, co mówi zapis?”.
- **Obowiązuje od:** badanie 1.5.0; Archiwum Strom i pytanie do człowieka od 1.12.0.

<!-- zdroj: research:v1.25.2 src/core/config.ts:283 sync.edits · src/commands/setup.ts:1163-1167 syncDecisions requireHuman · src/core/sync.ts:2283-2285 mirror · src/core/state.ts:44 actsAsArchive · cs.json ui.sync.mode.conflict, ui.sync.mode.user, ui.sync.edits.archive, ui.consent.edits.user · research:c8d30936 -->

<a id="R5.3"></a>
## R5.3 Kto rozstrzyga sprzeczność

Sprzeczność między źródłami rozstrzyga agent, gdy źródła pozwalają na wniosek. Sprzeczność ze zmiany w aplikacji
czeka na człowieka. W Archiwum Strom i w badaniu, które czeka na swojego agenta, wszystkie sprzeczności rozstrzyga
człowiek. Każde rozstrzygnięcie ma wniosek i uzasadnienie: który dowód przeważył nad którym.

- **Granice:**
  - rozstrzygnięcie bez wniosku lub bez uzasadnienia się nie zapisuje;
  - przy rozstrzygnięciu zapisuje się, kto rozstrzygnął: użytkownik (terminal bez agenta, odnośnik z aplikacji) lub
    agent (jego sesja). Z menu i z odnośnika uzasadnienie kończy się słowami „(decyzja użytkownika)”;
  - człowiek może rozstrzygnąć także sprzeczność między źródłami: wybiera twierdzenie, które obowiązuje, albo pisze
    własny wniosek;
  - rozstrzygniętą sprzeczność można rozstrzygnąć ponownie tylko z powodem. Wcześniejsze rozstrzygnięcie zostaje
    w notatce sprzeczności („wcześniej rozstrzygnął użytkownik…”, „wcześniej rozstrzygnięto w badaniu…”).
- **Obsługa:** terminal: `strom conflict resolve X… --resolution "…" --reasoning "…"`, ponownie z `--reason "…"`.
  Gdzie się rozstrzyga w menu i w aplikacji: [R5.6](#R5.6).
- **Obowiązuje od:** badanie 1.0.0. Drugie rozstrzygnięcie tylko z powodem od 1.6.0, zapis, kto rozstrzygnął,
  od 1.14.0.
- **Od badania 1.26.0:**
  - sprzeczność ze zmiany rozstrzyga tylko człowiek. Agentowi badanie rozstrzygnięcie odrzuca, dopóki człowiek mu go
    nie zostawi (`strom conflict leave X…`, w aplikacji **Zostaw agentowi**); `strom conflict leave` jest tylko dla
    człowieka;
  - sprzeczności ze zmian, które agent rozstrzygnął wcześniej, otwiera ponownie poprawka `strom fixes show|run|undo
    edit-decisions`. Rozstrzygnięcie agenta zostaje w notatce sprzeczności, dane się nie zmieniają. Poprawkę uruchamia
    tylko człowiek w terminalu, w Archiwum Strom jej nie ma. Dopóki nie zostanie wykonana, `strom check` zwraca uwagę
    na takie sprzeczności.
- **Od badania 1.42.0 (aplikacja 3.37.0):** sprzeczność między źródłami człowiek rozstrzyga także w aplikacji:
  twierdzenie albo własny wniosek i obowiązkowy powód, zapisane jak z odnośnika ([R5.6.6](#R5.6.6)).

<!-- zdroj: research:assets/method/recording.md:76-78 · src/commands/analysis.ts:515-598 conflict resolve (by :561, poznámka „earlier decided“ :572-573, zápis :581) · src/core/conflicts.ts:105-113 againAllowed conflict.decided · src/core/conflicts.ts:27 conflictsToDecide · src/cli/context.ts:577 actor · cs.json ui.link.conflict.by, ui.conflict.earlier.* · 1.26.0: src/commands/analysis.ts:525, :572 conflict.users, :625 conflict leave (commit 1189532f) · src/commands/fixes.ts edit-decisions, strom check agent-decided-edit (commit 740e1893) -->

<a id="R5.3.1"></a>
### R5.3.1 Sprzeczność ze zmiany rozstrzyga się stroną

Sprzeczność ze zmiany w aplikacji ma dwie strony: wartość z aplikacji i wartość badania. Rozstrzyga się ją wyborem
strony.

- **Wartość z aplikacji:** zapisuje się do danej. Dana z aktu zostaje wycofana z powodem i pozostaje w historii.
  Wartość z aplikacji stoi obok jako **Możliwe**. Wskazówkę poprawia się bezpośrednio.
- **Wartość badania:** dana w badaniu zostaje bez zmian. Aplikacja dostaje wartość badania po wczytaniu jego wersji
  (wcześniej zapisuje się kopia zapasowa).
- **Granice:** wniosek, który dokładnie zgadza się z wartością jednej strony, obowiązuje jako wybór tej strony.
  Wniosek, który nie odpowiada żadnej stronie, zamyka sprzeczność, ale danej nie zmienia; wydruk podaje, jak przyjąć
  wartość z aplikacji. Sprzeczność rodziców: wartość z aplikacji przenosi dziecko do rodziców z aplikacji.
- **Obsługa:** terminal: `strom conflict resolve X… --take user|research --reasoning "…"`.
- **Obowiązuje od:** badanie 1.12.0

<!-- zdroj: research:src/core/sync.ts:4771-4800 takeSide · src/commands/analysis.ts:543-550 (strana podle závěru), :596 ui.conflict.left · cs.json ui.conflict.left · app:strings.ts conflict.keepNote, conflict.takeNote -->

<a id="R5.4"></a>
## R5.4 Decyzja człowieka obowiązuje

Co rozstrzygnął człowiek (w aplikacji, odnośnikiem z niej lub w terminalu), obowiązuje. Agent rozstrzyga to ponownie
tylko na podstawie źródła, którego rozstrzygnięcie jeszcze nie ważyło, i z powodem. Nowy odczyt tego samego aktu
niczego nie zmienia.

- **Granice:**
  - zważone źródła to źródła wszystkich twierdzeń sprzeczności, a przy sprzeczności ze zmiany także źródła zmienionej
    danej;
  - ta sama zasada obowiązuje dla nowej sprzeczności o tej samej danej tej samej osoby: agent zakłada ją tylko
    z nowym źródłem i powodem;
  - raz przyjętej strony nie można przyjąć ponownie, daną zmienia się wtedy poleceniami dla danych. Wyjątek: czy
    osoba zostanie w drzewie, można rozstrzygnąć ponownie w obu kierunkach;
  - rozstrzygnięcie agenta agent może rozstrzygnąć ponownie z powodem, bez nowego źródła.
- **Obsługa:** terminal: `strom conflict resolve X… --resolution "…" --reasoning "…" --source S… --reason "<co
  nový záznam ukazuje>"`. Bez nowego źródła strom odmawia i proponuje zapytać człowieka.
- **Obowiązuje od:** badanie 1.14.0

<!-- zdroj: research:src/core/conflicts.ts:89-98 weighedSources, :100-132 againAllowed (conflict.taken, conflict.user-decided) · src/commands/analysis.ts:495-509 conflict add · assets/method/recording.md:78-82 -->

<a id="R5.5"></a>
## R5.5 Czego agent nie nadpisze

Niektóre sprawy są słowem człowieka. Agent ich nie nadpisuje, nawet gdy znajdzie coś innego. Różnicę zapisuje obok
albo pyta.

- **Transkrypcja użytkownika:** transkrypcję aktu z aplikacji agent sam czyta na ślepo. Zgodność: notatka przy
  źródle, że przeczytało je także badanie. Różnica: sprzeczność z oboma odczytami. Transkrypcji użytkownika się nie
  nadpisuje i nie traktuje jako udokumentowanej. To zasada metodyki agenta.
- **Zatwierdzona opowieść:** po zatwierdzeniu przez człowieka jest zablokowana. Nową wersję agent zapisuje obok,
  a ta czeka na człowieka: zatwierdzić zamiast starej albo zostawić starą.
- **Ręczne położenie miejsca:** położenie umieszczone ręcznie się nie zmienia. Gdy akty mówią inaczej, w **Czeka na
  załatwienie** pojawia się pytanie **Sprzeczne położenie** ([R4.3](R4-places.md#R4.3)).
- **Decyzja człowieka w sprzeczności:** [R5.4](#R5.4).
- **Obsługa:** terminal: `strom story approve P…`, `strom story discard P…`; menu **Co czeka**.
- **Obowiązuje od:** transkrypcja użytkownika badanie 1.12.0, zatwierdzona opowieść 1.10.0, ręczne położenie 1.25.0.
- **Od badania 1.26.0:** `strom story approve|discard` uruchamia tylko człowiek. Agentowi badanie odrzuca też zapis
  opowieści od razu jako zatwierdzonej (`strom story set --final`).

<!-- zdroj: research:assets/method/verify.md:19-24 · src/commands/story.ts:94-96, :103 story approve, :121 story discard (1.26.0 person only, story.final) · src/core/placeid.ts:714 personsHand, :805-808 place.manual, :924 · app:strings.ts places.dialog.whoHand, places.waiting.kind.conflict -->

<a id="R5.6"></a>
## R5.6 Gdzie widać sprzeczności i gdzie się je rozstrzyga

W aplikacji sprzeczności widać przy osobie i przy jej danych. Rozstrzygnięcie zapisuje się jednak zawsze w badaniu,
na komputerze, na którym działa badanie. Aplikacja otwiera badanie w terminalu, a ten pyta o potwierdzenie i o powód.

- **Aplikacja – gdzie widać sprzeczność:**
  - menu osoby **Co wie badanie** z liczbą sprzeczności, w oknie dialogowym sekcja **Sprzeczności** (otwarte
    i rozstrzygnięte);
  - panel badania, sekcja **Co wie badanie**: wiersz dla każdej otwartej sprzeczności;
  - w edycji osoby przy polu znacznik **sprzeczność ›**;
  - na karcie osoby znacznik sprzeczności (włącza się w **Na karcie pokazuj → Sprzeczności w źródłach**).
- **Aplikacja – sprzeczność ze zmiany:** karta ze stronami **Z aplikacji** i **W badaniu** oraz opcjami **Zachowaj
  wartość z aplikacji** i **Przyjmij wartość z badania**. Opcja otwiera badanie. Poza komputerem z badaniem karta
  podaje **Rozstrzyga się w terminalu na komputerze z badaniem: strom → Co czeka.**
- **Aplikacja – sprzeczność między źródłami:** „Tutaj różnią się źródła; rozstrzyga się to w badaniu.” Opcje
  **Rozstrzygnij w badaniu** (terminal: **Co jest prawdą?**, twierdzenie lub **Coś innego (własny tekst)**, potem
  **Dlaczego? (co rozstrzyga)**) i **Zostaw agentowi** (rozmowa z agentem; strom uprzedza, że agent pracuje w ramach
  subskrypcji lub kredytu AI). W Archiwum Strom opcji **Zostaw agentowi** nie ma.
- **Terminal:** menu **Co czeka**, grupa **Do rozstrzygnięcia – sprzeczności**, najstarsze najpierw. Opcje
  **Obowiązuje wartość z aplikacji Strom**, **Obowiązuje wartość z badania** (w archiwum **Obowiązuje wartość
  z Archiwum Strom**), **Pozostaw otwartą**. Sprzeczność między źródłami proponuje twierdzenia jak w odnośniku.
- **Granice:** w badaniu z agentem **Co czeka** pokazuje tylko sprzeczności ze zmian w aplikacji. Sprzeczności między
  źródłami są tam tylko w Archiwum Strom i w badaniu, które czeka na agenta. W przeciwnym razie terminal pokazuje je
  tylko w `strom conflict list`. W **Czeka na załatwienie** aplikacji sprzeczności nie ma.
- **Obsługa:** zob. wyżej; terminal ponadto `strom conflict show X…`.
- **Obowiązuje od:** aplikacja 3.4.0 (**Co wie badanie**, **sprzeczność ›**, **Rozstrzygnij w badaniu**, **Zostaw
  agentowi**), sekcja w panelu badania i znacznik na karcie od aplikacji 3.5.0. Wybór strony od aplikacji 3.11.0
  z badaniem 1.14.0. Sprzeczności w **Co czeka** od badania 1.20.0.
- **Od badania 1.26.0:**
  - **Zostaw agentowi** aplikacja proponuje także przy sprzeczności ze zmiany; odnośnik najpierw zostawia sprzeczność
    agentowi (`strom conflict leave`);
  - strona wybrana w aplikacji tylko się w terminalu potwierdza, powód jest nieobowiązkowy (**Dlaczego? (co
    rozstrzyga; Enter: bez powodu, 0: bez rozstrzygnięcia)**). Bez powodu zapisuje się „wybrane w aplikacji Strom”;
  - **Co czeka** proponuje opcje słowami aplikacji: **Zachowanie wartości z aplikacji**, **Przyjęcie wartości
    z badania** (w archiwum **Przyjęcie wartości z Archiwum Strom**), **Pozostaw otwartą**.
- **Od badania 1.36.0:** przy **Uruchamianie agenta z aplikacji Strom: bez potwierdzenia** **Zostaw agentowi**
  zaczyna się bez pytania ([S4.5.5](S4-research-from-the-app.md#S4.5.5)).
- **Od aplikacji 3.37.0 (badanie 1.42.0):** sprzeczność ze zmiany rozstrzyga się bezpośrednio w aplikacji, bez
  terminala, gdy aplikacja jest sparowana z badaniem ([R5.6.2](#R5.6.2)): wybór strony, nieobowiązkowy **Powód**
  i **Wyślij** ([R5.6.3](#R5.6.3)), kilka sprzeczności naraz w **Czeka na załatwienie** ([R5.6.4](#R5.6.4)).
  Sprzeczność między źródłami rozstrzyga się w aplikacji twierdzeniem albo własnym wnioskiem z obowiązkowym powodem
  ([R5.6.6](#R5.6.6), [R5.6.7](#R5.6.7)). Terminal pozostaje, gdy badanie nie działa, nie może pokazać okna z kodem
  albo chodzi o starsze badanie ([R5.6.5](#R5.6.5)).

<!-- zdroj 3.37.0: app:982ba692, e45c6855, 937e2914 src/research-decide.ts decideMode (here | pair | link | device | none) · CHANGELOG.cs.md 3.37.0 · research:c8e74f30, 5bff8324 CHANGELOG.cs.md 1.42.0 „Rozhodování v aplikaci Strom na tomto počítači“ · dirigent:spec/174 -->
<!-- zdroj: research:src/core/waiting.ts:127 TERMINAL_ONLY, :443-449 · src/cli/menu-waiting.ts:486-513 decideConflictHere · src/cli/menu-links.ts:510-561 decideConflict, pickClaim · src/commands/links.ts:235-246 · src/core/live.ts:2063 decide.link · src/core/stromapp.ts APP_DECIDES_CONFLICTS="3.11.0" · app:v3.21.2 strings.ts research.knows, research.conflicts, research.conflictTag, research.decide, research.leaveToAgent, conflict.*, cardDensity.cardConflict · ui/person-research-ui.ts:139-150, :178-210 · ui/conflict-decide-ui.ts · research-decide.ts:55 canDecideInApp · 1.26.0: research:cs.json ui.wait.conflict.take.*, ui.link.conflict.whyMaybe, ui.link.conflict.inApp (commit 1189532f) · app:src/research-conflict-card.ts conflictCardView (agent u rozporu z úpravy) -->

<a id="R5.6.1"></a>
### R5.6.1 Co można rozstrzygnąć stroną z aplikacji

Wybór strony aplikacja proponuje tylko przy otwartej sprzeczności ze zmiany, która ma obie strony i dotyczy osoby
badania.

- **Granice:**
  - chodzi o wartość wydarzenia (data, miejsce, wartość) osoby lub pary, imię, tytuł przed nazwiskiem i po
    nazwisku, płeć;
  - co najmniej jedna strona ma wartość; pusta strona pokazuje się jako **(puste)**;
  - sprzeczności rodziców nie można rozstrzygnąć stroną z aplikacji. Aplikacja pokazuje przy niej tylko
    **Rozstrzygnij w badaniu** albo rozstrzyga się ją w terminalu w **Co czeka**;
  - osoba usunięta lub zmieniona w innym oknie: aplikacja pyta **Przywróć do drzewa** / **Zostaw usuniętą** albo
    **Usuń z drzewa** / **Zostaw w drzewie**. Opcja także otwiera badanie w terminalu.
- **Obowiązuje od:** aplikacja 3.11.0 z badaniem 1.14.0
- **Od aplikacji 3.32.0 (badanie 1.37.0):** sprzeczność dwóch wysłań z różnych przeglądarek pokazuje strony jako
  **Zmiana z tej przeglądarki** i **Zmiana z Chrome · Mac** (nazwa przeglądarki, która wysłała,
  [S2.2.1](S2-edits-from-the-app.md#S2.2.1)) z opcją **Zachowaj zmianę z …** przy każdej; menu Badanie i zdania pod
  opcjami mówią o obu zmianach. Wysłanie, które nie podało przeglądarki, to „zmiana z wcześniejszego wysłania” /
  „późniejszego wysłania”.
- **Od aplikacji 3.37.0 (badanie 1.42.0):**
  - **rodziców dziecka** można rozstrzygnąć stroną. Karta pokazuje **Rodzice** obu stron (**W aplikacji**, **W
    badaniu**; brakujący rodzic „nieznana matka” / „nieznany ojciec”, para, której badanie nie ma, „nowa para, której
    badanie jeszcze nie ma”). **Zachowaj rodziców z aplikacji** przenosi dziecko w badaniu do rodziców z aplikacji:
    do ich rodziny, a gdy badanie jej nie ma, do nowej rodziny pary. Pierwotna rodzina zostaje odwracalnie wycofana
    tylko wtedy, gdy po przeniesieniu nie ma drugiego rodzica, wydarzenia, notatki ani innego dziecka; cytat
    powiązania dziecka idzie razem z nim. **Przyjmij rodziców z badania** w badaniu nic nie zapisuje, a aplikacja po
    wczytaniu wersji badania pokazuje dziecko przy jego rodzicach z badania;
  - **osoba usunięta w jednej kopii** (strony **Zmieniona** i **Usunięta**): **Zachowaj osobę w drzewie** albo **Usuń
    osobę**. Usunięcie aplikacja jeszcze potwierdza; w badaniu jest odwracalne, a rozstrzygnięcie można zmienić także
    w drugą stronę;
  - oba przypadki aplikacja proponuje tylko z badaniem, które wysyła jej te sprzeczności ze stronami (funkcje
    `decide.parents` i `decide.person` w `/status` mostu); w przeciwnym razie zostaje **Rozstrzygnij w badaniu**;
  - sprzeczności dotyczącej partnera badanie nie zakłada: partner dodany lub usunięty w aplikacji zapisuje się do
    badania bezpośrednio, a cofnąć go można jak inne wysłanie (o usuniętego partnera, którego dokumentuje akt, pyta
    badanie nowsze niż 1.45.0);
  - w **Czeka na załatwienie** sprzeczność ma strony słowami badania („Z aplikacji: … · W badaniu: …”); osoba, której
    już nie ma w drzewie aplikacji, ma imię i nazwisko oraz rok urodzenia według badania („Jan Horák (ur. 1820)”).

<!-- zdroj 3.37.0: app:f90cc1b7, 8b98cb8d src/research-decide.ts DECIDE_FACTS (FAMC s decide.parents, PERSON s decide.person; nikdy FAMS, HUSB, WIFE), canDecideInApp · src/ui/conflict-decide-ui.ts · strings.ts conflict.parentsHead, keepParents, takeParents, parentUnknownMother, parentUnknownFather, newPair, moveInResearch, moveInApp, personHead, sideEdited, sideDeleted, keepPerson, deletePerson, deletePersonAsk · research:92d093d0, 7576afcb src/core/decide.ts (FAMC take user: rodina páru nebo nová, stará vyřazena vratně jen bez druhého rodiče, události, poznámky a dítěte; take research nic nezapíše; PERSON _STROM_EFFECT keep/remove, vratně) · ZADANI_VYZKUM_rozhodnuti-v-aplikaci odpověď V2, V4, V5 -->
<!-- zdroj 3.37.0 (strany a osoba): research:5d187c35 src/core/conflicts.ts conflictForApp (values, u PERSON name, born, sent) · app:5d40004f src/research-link.ts waitingConflictPerson, values · strings.ts conflict.waitingSides, personBorn -->
<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 strings.ts goneRemove, goneKeep, olderTake, olderKeep · 3.32.0: app:src/conflict-devices.ts conflictDeviceWords, deviceWords, conflictKeepWords · src/ui/conflict-decide-ui.ts:137-147, 224-303 researchConflictDevices · src/ui/conflict-panel-ui.ts:265 · strings.ts conflict.device, conflict.sideFrom, conflict.keepFrom, conflict.keepNoteFrom, conflict.takeNoteFrom · CHANGELOG.cs.md 3.32.0 Práce s výzkumem -->
<!-- zdroj: research:src/core/conflicts.ts:48-62 BY_SIDE, sidesOf · app:v3.21.2 research-decide.ts:28-66 DECIDE_FACTS, canDecideInApp · ui/research-removed-ui.ts:97-125 · strings.ts conflict.person.* -->
- **Badanie nowsze niż 1.45.0 (aplikacja nowsza niż 3.40.0):**
  - **usunięte w aplikacji** ([S2.6](S2-edits-from-the-app.md#S2.6)): **Usuń także z badania** albo **Zostaw
    w badaniu**. Usunięte zostaje w historii badania z powodem; zostawione wraca do aplikacji z wersją badania;
  - **wartość ze starszego okna:** **Użyć wartości ze starszego okna** albo **Zachować nowszą wartość**. Użyta zostaje
    zapisana, a nowsza pozostaje w historii z powodem.

<a id="R5.6.2"></a>
### R5.6.2 Parowanie aplikacji z badaniem

Aby aplikacja na komputerze z badaniem rozstrzygała sprzeczności i hipotezy bez terminala, paruje się z badaniem
jeden raz, kodem z okna systemu. Program, który zna tylko adres mostu, bez sparowania nic nie rozstrzygnie; agent
również.

- **Pilnuje kod:**
  - parowanie zaczyna się tylko ze stron aplikacji Strom. Badanie pokazuje okno systemu **Strom**
    z sześciocyfrowym kodem: „Aplikacja Strom na tym komputerze prosi o rozstrzyganie w badaniu … Kod: … Kod wpisać
    tylko w aplikacji Strom; jeśli aplikacja o to nie prosiła, okno zamknąć.” Kod zna tylko badanie w pamięci;
  - kod obowiązuje 10 minut i na 5 prób. Naraz czeka tylko jedno parowanie;
  - sparowana aplikacja jest zapisana w badaniu jako urządzenie (w `strom phone list` wiersz „aplikacja Strom
    tutaj”). Obowiązuje tylko dla mostu na tym komputerze, także gdy połączenie z urządzeniami
    ([S5.1](S5-phone.md#S5.1)) nie jest włączone;
  - rozstrzygnięcie jest możliwe tylko przez sparowanie. Zwykłe żądanie do mostu z jego adresem nie rozstrzygnie
    sprzeczności ani hipotezy.
- **Aplikacja:**
  - po połączeniu badania raz proponuje „Sprzeczności i hipotezy można rozstrzygać bezpośrednio w aplikacji, gdy raz
    zostanie sparowana z badaniem.” z **Sparuj** (nie na urządzeniu i nie w przykładzie). W przeciwnym razie paruje
    karta sprzeczności lub hipotezy przyciskiem **Sparuj i wyślij**: „Jednorazowo na tym komputerze: badanie pokaże
    w oknie o tytule „Strom” kod, który przepisuje się tutaj. Wybór i powód zostaną wtedy wysłane.”;
  - „Oczekiwanie na badanie…”, potem pole **Kod z okna „Strom”** („Badanie pokazało w oknie o tytule „Strom” kod;
    należy go tu wpisać:”) i **Anuluj**;
  - błędny kod: „Kod się nie zgadza. Pozostałe próby: 2.”; po 10 minutach lub po ostatniej próbie „Kod wygasł.”;
    gdy czeka inne parowanie: „Badanie czeka już na kod innego parowania. Za chwilę będzie można.”; gdy badanie nie
    może pokazać okna: „Badanie nie może pokazać na tym komputerze okna z kodem; rozstrzyga się w terminalu.”
    z **Rozstrzygnij w badaniu**;
  - po sparowaniu „Aplikacja jest sparowana z badaniem.”, a wybór z powodem zostaje od razu wysłany.
- **Stan w panelu badania:** przy badaniu, które podaje stan sparowania, panel badania ma pod stanem wiersz
  **Sparowano z badaniem** z **Usuń parowanie** albo **Nie sparowano z badaniem** ze **Sparuj** (dymek: „Po
  sparowaniu sprzeczności, hipotezy i kontrole stron rozstrzyga się bezpośrednio w aplikacji.”):
  - **Sparuj** paruje tak samo jak **Sparuj i wyślij**, kodem z okna **Strom**, tylko nic się nie wysyła;
  - **Usuń parowanie** usuwa sparowanie w badaniu i w aplikacji („Aplikacja nie jest już sparowana z badaniem.”);
  - aplikacja pyta badanie, czy sparowanie obowiązuje, najwyżej raz na 5 minut. Sparowanie usunięte w terminalu
    pokaże jako **Nie sparowano z badaniem**; gdy badanie nie odpowie, sparowanie trzyma;
  - wiersz jest tylko na komputerze: nie na urządzeniu w sieci domowej, w przykładzie ani w pasku na telefonie.
- **Odwołanie:** w terminalu `strom phone list` pokazuje sparowanie, a `strom phone remove dv_…` je usuwa. Aplikacja
  przy następnym rozstrzygnięciu powie wtedy „Parowanie z badaniem już nie obowiązuje; rozstrzygnięcie nie zostało
  wysłane.” i zaproponuje ponowne sparowanie. Osobnej opcji badania, która włączałaby rozstrzyganie z aplikacji, nie
  ma: zgodą jest kod przepisany z okna badania. Ze sparowaną aplikacją można odpowiadać także na sprawdzenie witryny
  ([R6.2.2](R6-awaiting-action.md#R6.2.2)).
- **Granice:** tylko aplikacja na komputerze, na którym działa badanie. Telefon, tablet i inny komputer rozstrzygają
  przez połączenie z urządzeniami ([R5.6.3](#R5.6.3), [S5.12](S5-phone.md#S5.12)).
- **Obsługa:** aplikacja: **Sparuj** w powiadomieniu i w panelu badania, **Sparuj i wyślij** na karcie, **Usuń
  parowanie** w panelu badania; okno systemu **Strom** z kodem. Terminal: `strom phone list`, `strom phone remove
  dv_…`.
- **Obowiązuje od:** aplikacja 3.37.0 z badaniem 1.42.0
- **Od badania 1.43.0:** okno **Strom** zamknięte bez przepisania kodu nie blokuje już kolejnego parowania. Jego kod
  obowiązuje, dopóki aplikacja nie poprosi ponownie (**Sparuj**, **Sparuj i wyślij**). Wtedy badanie kończy to
  parowanie i pokazuje nowy kod w nowym oknie; stary kod aplikacja zgłasza jako „Kod wygasł.”. „Badanie czeka już na
  kod innego parowania. Za chwilę będzie można.” zostaje tylko, dopóki okno jest otwarte. Na Linuksie badanie nie
  rozpozna okna zamkniętego klawiszem Esc lub krzyżykiem: kolejna próba dostanie tam to samo zdanie, dopóki kod nie
  wygaśnie.
- **Od aplikacji 3.38.0:** w polu **Kod z okna „Strom”** na karcie sprzeczności lub hipotezy można przepisać kod
  także ze spacją, tak jak pokazuje go okno („939 712”); spacja się nie liczy.

<!-- zdroj: 1.43.0: research:4f859b72 src/core/herepair.ts (zavřené okno → další POST device/here ukončí párování, 410 pair.expired pro starý kód, nový kód, 200; otevřené okno 409 pair.asking), src/core/dialog.ts (Windows značka strom:notice-closed, macOS osascript 0, Linux zenity 0; Esc/X zenity 1 = okno neukázáno), src/core/live-here.ts windowClosed v GET device/here, live.log „asked to pair again after the window of its code was closed“ · CHANGELOG.cs.md 1.43.0 „Spárování aplikace Strom“ · app:src/research-here.ts (200 → kód, 410 → pairExpired) · dirigent:prace/1208-vyzkum-b079-win bod 2 -->
<!-- zdroj: 3.38.0: app:3474a84f src/ui/conflict-decide-ui.ts, src/ui/hypothesis-decide-ui.ts (pole kódu maxlength 7, pattern [0-9 ]*, nečíslice se při kontrole zahodí) · e2e/research-conflict-decide-pair.spec.ts · CHANGELOG.cs.md 3.38.0 „Kód párování s mezerou“ -->
<!-- zdroj: research:c8e74f30, 5bff8324 src/core/live-here.ts (POST device/here jen ze stránek aplikace, jinak 403 app.only; kód jen v paměti; device/here/pair; 10 min, 5 pokusů → 410 pair.expired; 409 pair.asking; 409 pair.no-window) · src/core/device-gateway.ts (kind computer, here: true, jen most na 127.0.0.1, nezávisle na devices.mode) · src/core/live.ts POST /conflict/X → 403 decide.link · assets/lang/cs.json ui.here.window.message, ui.phone.kind.here · help phone remove (dv_…) · app:982ba692, e45c6855 src/research-here.ts · src/ui/conflict-decide-ui.ts researchConflictFootHtml (pairSend, toTerminal při noWindow) · strings.ts conflict.pairOffer, pairOfferAction, pairSend, pairNote, pairAsking, pairCode, pairCodeLabel, pairWrong, pairExpired, pairNoWindow, pairBusy, pairLost, pairCancel, pairedToast · research-here.ts listHereDevices, removeHereDevice (bez UI) · dirigent:spec/174 rozhodnutí 1 -->
<!-- zdroj panel: research:5d187c35 src/core/live-here.ts device/me (401 device.unpaired), features here.state · app:5d40004f src/ui/here-pair-ui.ts herePairRowShown (ne skončené sezení, telefon, zařízení, ukázka; jen here.state), HERE_STATE_RECHECK_MS 5 min, pairHereFromPanel, unpairHereFromPanel · src/research-here.ts hereState (401 → unpaired, jinak unknown a klíč drží), unpairHere · strings.ts conflict.herePaired, hereUnpaired, hereUnpair, hereUnpairedToast, hereHint, pairOfferAction · app:57de9ad9 pairNote, pairCode, pairCodeLabel „Strom“ · dirigent:spec/175 K4.1, K4.2 -->

<a id="R5.6.3"></a>
### R5.6.3 Rozstrzygnięcie w aplikacji: wybór, Powód, Wyślij

Sprzeczność rozstrzyga się w aplikacji w dwóch krokach: wybór strony, potem **Wyślij**. Zapisuje ją badanie tak
samo, jakby rozstrzygnął człowiek w terminalu. Hipotezy tak samo ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3)).

- **Karta sprzeczności:** opcje **Zachowaj wartość z aplikacji** i **Przyjmij wartość z badania** (przy rodzicach
  i przy usuniętej osobie ich opcje, [R5.6.1](#R5.6.1)); pod nimi pole **Powód (opcjonalnie)** („np. księga chrztów
  podaje innych rodziców”), najwyżej 200 znaków (licznik od 160), i **Wyślij**.
- **Pilnuje kod:**
  - zapis jest decyzją człowieka jak `strom conflict resolve`. Powód zostaje przy rozstrzygnięciu w badaniu
    z dopiskiem „(decyzja użytkownika)”; bez powodu „wybrane w aplikacji Strom (decyzja użytkownika)”;
  - na urządzeniu (telefon, tablet, inny komputer, [S5.12](S5-phone.md#S5.12)) rozstrzyga się tak samo. Powód
    zapisuje się taki, jaki jest; bez powodu „rozstrzygnięto na urządzeniu …” z nazwą urządzenia;
  - terminal przed własnym zapisem czyta sprzeczność ponownie; gdy w międzyczasie rozstrzygnęła ją aplikacja, mówi to
    i nic nie zapisuje.
- **Po rozstrzygnięciu:**
  - **Zachowaj wartość z aplikacji** nie zmienia drzewa w aplikacji;
  - przyjęcie, rodzice, osoba i hipoteza: aplikacja wczytuje wersję badania, a wcześniej zapisuje kopię zapasową.
    Jeśli wersja badania ma także inne zmiany, pyta (**Wczytaj**);
  - powiadomienie z **Pokaż**; Ctrl+Z rozstrzygnięcia nie cofa.
- **Obsługa:** aplikacja: **Co wie badanie** → **Sprzeczności**, w edycji osoby **sprzeczność ›**, karta sprzeczności
  w panelu badania; **Wyślij**.
- **Obowiązuje od:** aplikacja 3.37.0 z badaniem 1.42.0

<!-- zdroj: app:937e2914, 8b98cb8d, f90cc1b7 src/ui/conflict-decide-ui.ts (volba + Odeslat, důvod, výsledek, load verze) · src/ui/decide-reason.ts (NOTE_MAX 200, počítadlo od 160) · src/research-conflict-card.ts · strings.ts conflict.keepLink, takeLink, send, reasonLabel, reasonHint, show · research:92d093d0 src/core/decide.ts (conflict resolve --take --from-app --reasoning; DECIDE_TEXT_MAX 500; každá položka vlastní commit) · assets/lang/cs.json ui.link.conflict.by („{why} (rozhodnutí uživatele)“), why „vybráno v aplikaci Strom“, device.decided · terminál čte znovu před zápisem (odpověď V3) · dirigent:spec/174 rozhodnutí 2 -->

<a id="R5.6.4"></a>
### R5.6.4 Kilka sprzeczności lub hipotez naraz

W **Czeka na załatwienie** można zaznaczyć kilka sprzeczności lub kilka hipotez i rozstrzygnąć je jednym wyborem.

- **Aplikacja:**
  - pole wyboru przy każdej sprzeczności i hipotezie, **Zaznacz wszystkie sprzeczności** / **Zaznacz wszystkie
    hipotezy**, „Zaznaczono 3”, **Wyczyść zaznaczenie**. Zaznaczać można tylko w jednej grupie („Zaznaczać można
    tylko w jednej grupie: …”), najwyżej 50 („Można zaznaczyć najwyżej 50”);
  - **Rozstrzygnięcie dla zaznaczonych:** przy sprzecznościach **Zachowaj z aplikacji** lub **Przejmij z badania**,
    przy hipotezach **Przyjmij propozycje agenta** lub **Pozostaw otwarte**; hipotezy bez propozycji zostają pominięte
    („2 z 5 nie ma propozycji i zostaną pominięte.”). Jeden nieobowiązkowy **Powód** dla wszystkich, potem
    **Rozstrzygnij**;
  - gdy wybór usuwa osobę, aplikacja pyta jeszcze raz („Rozstrzygnąć 3 sprzeczności?”) i mówi, co się stanie (np.
    „2 dzieci przejdą do innych rodzin, 1 osoba zostanie usunięta (Josef Horák)” i „Wcześniej zostanie zapisana kopia
    zapasowa.”): **Usuń i rozstrzygnij** lub **Wstecz**;
  - postęp „Zapisywanie do badania…”; przy każdej pozycji **Rozstrzygnięto**, „Już rozstrzygnięto (…)” lub „Nie
    powiodło się –” ze **Spróbuj ponownie**; podsumowanie „Rozstrzygnięto 5 z 6 · 1 już rozstrzygnięto gdzie indziej”
    i powiadomienie „Sprzeczności rozstrzygnięte: 5 z 6.”
- **Pilnuje kod:** badanie przyjmuje naraz najwyżej 50 pozycji i każdą zapisuje osobno, jako pojedyncze
  rozstrzygnięcie. Pozycję, która usuwa osobę, zapisuje tylko z potwierdzeniem usunięcia; w przeciwnym razie ją
  odrzuca, a pozostałe zapisuje.
- **Granice:**
  - niesparowana aplikacja paruje się przed pierwszym rozstrzygnięciem zbiorczym ([R5.6.2](#R5.6.2));
  - sprzeczności są w **Czeka na załatwienie** (chip **Decyzje**) tylko z badaniem, które wysyła je aplikacji;
    hipotezy jak dotąd ([S3.5.2](S3-what-the-research-knows.md#S3.5.2));
  - na urządzeniu zaznaczenie odchodzi jednym żądaniem, gdy połączenie z urządzeniami to umożliwia, w przeciwnym razie
    po jednej pozycji;
  - sprzeczność między źródłami do zaznaczenia nie należy: w **Czeka na załatwienie** ma zamiast pola wyboru
    „pojedynczo”, a badanie nie zapisze jej zbiorczo ([R5.6.7](#R5.6.7)).
- **Obsługa:** aplikacja: **Przegląd badania** → **Czeka na załatwienie**, pola wyboru i pasek zaznaczenia na dole
  grupy.
- **Obowiązuje od:** aplikacja 3.37.0 z badaniem 1.42.0

<!-- zdroj: app:6f4029cf, f730e1d5 src/ui/decide-bulk-ui.ts decideBatch (výběr jedné skupiny, ≤ 50, potvrzení jen když volba maže osobu, pair dialog, výsledek po položkách) · src/research-waiting.ts waitingSection (conflict → decide) · strings.ts conflict.decideSelectAll, decideSelected, decideClear, decideOneGroup, decideMax, decideKeep, decideTake, decideAcceptAll, decideLeaveAll, decideChoiceLabel, decideSkip, decideRun, decideWriting, decideItemDone, decideItemAlready, decideItemFailed, decideResult, decideBatchToast, decideConfirmTitle, decideConfirmDelete, decideConfirmBack, bulkChildrenTake, bulkRemoved, bulkBackup · research:11208e18 src/core/decide.ts device/decide (DECIDE_BULK_MAX 50, 400 decide.too-many; 409 conflict.removes bez confirm: remove) · src/core/live.ts /status.waiting conflictsApp · dirigent:spec/174 rozhodnutí 3, 4 -->

<a id="R5.6.5"></a>
### R5.6.5 Gdy rozstrzygnięcie w aplikacji nie jest możliwe

Czego badanie nie przyjmie, aplikacja mówi przy sprzeczności razem z powodem; nic się nie zapisuje.

- **Odmowa przez badanie:**
  - rozstrzygnięte w międzyczasie gdzie indziej: „W badaniu już rozstrzygnięto: …” i w nawiasie kto i kiedy („w
    terminalu”, „w aplikacji”, „na urządzeniu …”, „przez agenta”);
  - sprzeczności między źródłami nie rozstrzyga się stroną: w aplikacji twierdzeniem albo własnym wnioskiem
    ([R5.6.6](#R5.6.6)), przy starszym badaniu w terminalu;
  - rodzice: „Nie można: rodzice dziecka zmienili się w międzyczasie w badaniu.”, „Nie można: dziecko byłoby własnym
    przodkiem.”, „Nie można: jednego z rodziców nie ma już w badaniu.”;
  - badanie właśnie zapisuje albo drzewo w badaniu trzyma inna sesja: „Badanie właśnie zapisuje. Za chwilę będzie
    można.” i **Spróbuj ponownie**.
- **Badanie nie działa lub jest gdzie indziej:**
  - badanie na tym komputerze nie działa: „Badanie teraz nie działa; rozstrzyga się w terminalu.”;
  - przeglądarka na innym komputerze i urządzenie, które rozstrzygać nie może: „Rozstrzyga się na komputerze
    z badaniem lub na sparowanym urządzeniu.”;
  - starsze badanie: wybór otwiera terminal badania jak dotąd ([R5.6](#R5.6)).
- **Powód:** gdy w międzyczasie rozstrzygnął ktoś gdzie indziej, aplikacja nie traci wpisanego powodu: „Wpisany powód
  nie został wysłany: „…”” ze **Skopiuj powód**.
- **Obowiązuje od:** aplikacja 3.37.0 z badaniem 1.42.0

<!-- zdroj: app:f90cc1b7, 5a2ae6d0, 5c6f9c5e src/research-decide.ts (refused: unpaired, busy 409/503, locked 423, conflict.no-edit, conflict.refused reasonCode) · src/research-conflict-card.ts (busy a locked → decideBusy, retry) · src/ui/conflict-decide-ui.ts · strings.ts conflict.decidedElsewhereBy, decidedBy, notPossible, refused.parents.moved, family.own-ancestor, parents.person-gone, decideBusy, decideDown, decideAway, reasonNotSent, copyReason · research:src/core/decide.ts (404 record.none; 409 conflict.decided s decided {by, device, at}; 422 conflict.no-edit; 422 conflict.refused; 423; 503 research.busy) · assets/lang/cs.json ui.decide.refused.decided -->

<a id="R5.6.6"></a>
### R5.6.6 Sprzeczność między źródłami w aplikacji: twierdzenie, Inny wniosek, Powód

Sprzeczność między źródłami można rozstrzygnąć w aplikacji bez terminala: wybrać twierdzenie, które obowiązuje, albo
napisać własny wniosek, i zawsze dopisać powód. Rozstrzygnięcie sprzeczności między źródłami nie zmienia danej
osoby; badanie zapisuje wniosek i powód. Od aplikacji 3.40.0 aplikacja po rozstrzygnięciu proponuje osobno poprawę
danej ([R5.6.8](#R5.6.8)).

- **Gdzie:**
  - **Co wie badanie** → **Sprzeczności**: pierwsza sprzeczność, którą można rozstrzygnąć, jest otwarta jako karta
    z opcjami. Pozostałe mają tabelę twierdzeń ze zdaniem „Źródła się tu różnią. Można wybrać twierdzenie, które
    obowiązuje, albo wpisać własny wniosek.” i przyciskiem **Rozstrzygnij**, który otwiera kartę na miejscu;
  - znacznik **≠** na karcie osoby i **Czeka na załatwienie** otwierają **Co wie badanie** przy karcie tej
    sprzeczności;
  - strona osoby: przy sprzeczności przycisk **Rozstrzygnij** zamiast **Otwórz w badaniu**; otwiera **Co wie
    badanie** przy karcie sprzeczności;
  - **Zostaw agentowi** zostaje obok (nie w Archiwum Strom).
- **Karta:**
  - każde twierdzenie to jedna opcja, w kolejności badania: tekst twierdzenia, a pod nim źródło. Źródło otwiera się
    w aplikacji; twierdzenie bez źródła ma „bez źródła”, twierdzenie ze źródłem wycofanym w badaniu „źródło wycofane”
    i zdanie „Źródło tego twierdzenia zostało w badaniu wycofane.”, źródło, którego plik nie ma, tylko swój numer
    (S…). Długie twierdzenie jest skrócone do 4 wierszy z **Pełny tekst** / **Mniej**;
  - ostatnia opcja **Inny wniosek** z polem na własne słowa („np. ok. 1812–1813; dokładna data nieudokumentowana”);
  - żadna opcja nie jest wybrana z góry. Pod opcjami zdanie „Rozstrzygnięcie zamknie sprzeczność; dane osoby
    pozostaną bez zmian.”;
  - pole **Powód** jest obowiązkowe („np. wiek przy ślubie bywa dokładniejszy niż wiek przy zgonie”). Własny wniosek
    i powód mają najwyżej 200 znaków, licznik od 160;
  - **Wyślij** działa po wybraniu opcji. Gdy brakuje powodu, pod polem stoi „Brakuje powodu.”, gdy brakuje własnego
    wniosku, „Brakuje wniosku.”; nic nie zostaje wysłane. **Anuluj** odrzuca wybór i napisany tekst;
  - niesparowana aplikacja ma zamiast **Wyślij** przycisk **Sparuj i wyślij** ([R5.6.2](#R5.6.2)).
- **Pilnuje kod:**
  - kartę aplikacja proponuje tylko przy otwartej sprzeczności między źródłami (nie ze zmiany, nie propozycji agenta)
    osoby badania, która ma od 2 do 20 twierdzeń, i tylko z badaniem, które to umie (funkcje `decide.claims`
    i `decide.here` w `/status` mostu);
  - aplikacja wysyła pozycję twierdzenia i jego tekst, tak jak je pokazała; wniosek badanie składa tak samo jak
    terminal: tekst twierdzenia i numer źródła w nawiasie („1813 (S…)”), bez źródła sam tekst. Własny wniosek
    zapisuje się taki, jaki jest;
  - zapis jest decyzją człowieka jak `strom conflict resolve X… --resolution "…" --reasoning "…"` z odnośnika
    aplikacji: powód z dopiskiem „(decyzja użytkownika)”, z zapisanym miejscem rozstrzygnięcia (aplikacja, urządzenie
    z nazwą). Dana osoby nie zmienia się ani w badaniu, ani w aplikacji. Agent rozstrzyga taką decyzję ponownie tylko
    według [R5.4](#R5.4);
  - bez powodu badanie nic nie zapisuje i nie dopisuje żadnego domyślnego powodu. Strony przy sprzeczności między
    źródłami ani twierdzenia przy sprzeczności ze zmiany badanie nie przyjmuje;
  - sprzeczność między źródłami rozstrzyga się pojedynczo, nigdy zbiorczo ([R5.6.4](#R5.6.4)).
- **Obsługa:** aplikacja: **Co wie badanie** → **Sprzeczności** → **Rozstrzygnij**, opcja, **Powód**, **Wyślij**;
  strona osoby **Rozstrzygnij**. Terminal: `strom conflict resolve X… --resolution "…" --reasoning "…"`.
- **Obowiązuje od:** aplikacja 3.37.0 z badaniem 1.42.0

<!-- zdroj 3.37.0: app:b6c4739d src/research-decide.ts canDecideClaimsInApp (open, ne conflictFromEdit, ne kind, researchConflictRef, researchPersonRef, 2 ≤ values ≤ CLAIMS_MAX 20, DECIDE_CLAIMS_FEATURE decide.claims + DECIDE_HERE_FEATURE), DEVICE_CONFLICT_CLAIMS_ACTION conflict.claims · src/ui/conflict-claims-ui.ts researchClaimsDialogOpening (první rozhodnutelný nebo vyžádaný), researchClaimsFoldedHtml (claimsLead, claimsOpen, Nechat na agentovi bez archivu), researchClaimSourceHtml (prs-src, retracted, missingSourceIds, claimNoSource), researchClaimsCardHtml (claimRetractedNote, claimOther, claimsKeep), researchClaimsMeasure (claimMore/claimLess, 4 řádky), researchClaimsReady (claimOtherNeeded, reasonNeeded), researchClaimsBody ({claim, claims, was, reasoning} | {resolution, reasoning, claims}) · src/ui/conflict-decide-ui.ts researchConflictFootHtml (claims: required, Zrušit prs-cancel, pairSend) · src/ui/decide-reason.ts (NOTE_MAX 200, REASON_COUNT_FROM 160, required) · src/person-page.ts researchItems (research:claims, decideClaims) · src/ui/person-page-ui.ts research:claims · strings.ts conflict.claims*, claimOther*, reasonRequiredLabel, reasonNeeded, personPage.decideClaims · research:47e319a6 src/core/decide.ts claimAsk (claimResolution jako pickClaim, --from-app, ui.link.conflict.by; conflict.needs-reasoning, conflict.by-side, conflict.no-edit; decide.one-by-one), src/commands/analysis.ts conflict resolve (decidedIn app, decidedVia) · docs/ZADANI_VYZKUM_rozpor-pramenu.md Odpověď výzkumu V1–V8 · dirigent:spec/177 K1.1–K1.3, K1.7, rozhodnutí 7. 12. 1–4, N2, N3; ZADANI_DEV_rozpor-pramenu D3 (věta o údaji osoby) -->

<a id="R5.6.7"></a>
### R5.6.7 Sprzeczność między źródłami po rozstrzygnięciu i gdy się nie uda

Po wysłaniu karta mówi, co obowiązuje i dlaczego. Gdy badanie rozstrzygnięcia nie przyjmie, nic się nie zapisuje,
a wybór i tekst zostają w karcie.

- **Po rozstrzygnięciu:**
  - karta ma etykietę **Rozstrzygnięto**, wiersz **Obowiązuje** z tekstem twierdzenia i tytułem źródła (przy własnym
    wniosku tylko jego słowa), pod nim „Rozstrzygnięto 8.12.2026 w aplikacji · …” z powodem i „Dane osoby pozostały
    bez zmian: …”;
  - powiadomienie się nie pokazuje. Sprzeczność przestaje być otwarta, a znacznik **≠** przelicza się od razu.
    Aplikacja przejmuje wersję badania bez komunikatu o nowszej wersji, bo w drzewie nic się nie zmienia. Ctrl+Z
    rozstrzygnięcia nie cofa;
  - po chwili karta zwija się do wiersza rozstrzygniętej sprzeczności. Pod wnioskiem pokazuje on dzień, gdzie
    rozstrzygnięto, i powód („8.12.2026 w aplikacji · …”; dalej „w terminalu”, „na urządzeniu …”, „przez agenta”).
    Dotyczy to każdej rozstrzygniętej sprzeczności, do której badanie wysyła powód.
- **Gdy się nie uda:**
  - rozstrzygnięte w międzyczasie gdzie indziej (terminal, agent, inne okno, urządzenie): „W badaniu już
    rozstrzygnięto: … (kto, kiedy).”, wiersz **Obowiązuje** z wnioskiem badania i „Wpisany powód nie został wysłany:
    „…”” ze **Skopiuj powód**. Napisany własny wniosek się nie kopiuje;
  - twierdzenia zmieniły się w międzyczasie w badaniu (inna liczba albo inny tekst wybranego): karta pokazuje
    twierdzenia takie, jakie są teraz, i „Twierdzenia zmieniły się w międzyczasie w badaniu; wybór został anulowany,
    powód pozostał.”;
  - sprzeczności nie ma już w badaniu: „Tej sprzeczności nie ma już w badaniu.”;
  - badanie właśnie zapisuje: „Badanie właśnie zapisuje. Za chwilę będzie można.” i **Spróbuj ponownie**; odmowa
    z powodem: „Nie można: …”.
- **Gdzie rozstrzygnąć się nie da:**
  - badanie na tym komputerze nie działa: tabela twierdzeń, „Badanie teraz nie działa; rozstrzyga się
    w terminalu.”, **Rozstrzygnij w badaniu** i **Zostaw agentowi**;
  - przeglądarka na innym komputerze albo urządzenie, które rozstrzygać nie może: „Rozstrzyga się na komputerze
    z badaniem lub na sparowanym urządzeniu.”, bez opcji;
  - starsze badanie: jak dotąd „Tutaj różnią się źródła; rozstrzyga się to w badaniu.” z **Rozstrzygnij
    w badaniu** ([R5.6](#R5.6)).
- **Czeka na załatwienie:** sprzeczność między źródłami jest tam tylko tam, gdzie ma ją także terminal: w Archiwum
  Strom i w badaniu, które czeka na swojego agenta. W badaniu z agentem nie; na karcie i stronie osoby rozstrzyga się
  zawsze. Wiersz niesie osobę i twierdzenia oddzielone „ · ”, zamiast pola wyboru „pojedynczo”; kliknięcie otwiera
  kartę sprzeczności.
- **Urządzenia:** telefon, tablet i inny komputer rozstrzygają tą samą kartą, gdy pozwala na to bramka badania;
  zapis niesie nazwę urządzenia ([S5.12](S5-phone.md#S5.12)).
- **Plik Strom:** pod rozstrzygnięciem (`2 DECI`) każdej rozstrzygniętej sprzeczności badanie wysyła aplikacji powód
  słowami człowieka lub agenta, bez „(decyzja użytkownika)” (`3 _STROM_WHY`), kto rozstrzygnął (`3 _BY` `terminal`,
  `app`, `device`, `agent`; w Archiwum Strom nigdy `agent`), nazwę urządzenia (`3 _STROM_DEVICE`) i dzień
  rozstrzygnięcia według kalendarza komputera (`3 _AT`). Tylko aplikacji, która umie rozstrzygnąć sprzeczność między
  źródłami. Chronione wyniki aplikacji chronią te teksty ([S11.2](S11-protecting-living-people.md#S11.2)); chroniony
  plik badania nie niesie sprzeczności wcale.
- **Terminal:** `strom conflict show X…` pokazuje wniosek („rozstrzygnięcie”) i powód („dlaczego”) razem
  z „(decyzja użytkownika)”; gdzie rozstrzygnięto, mówi tylko wydruk `--json` (`decidedIn`, przy urządzeniu
  `decidedVia`).
- **Obowiązuje od:** aplikacja 3.37.0 z badaniem 1.42.0
- **Od aplikacji 3.38.0:** karta rozstrzygnięta na sparowanym urządzeniu zamiast „w aplikacji” podaje urządzenie:
  „Rozstrzygnięto 8.12.2026 na urządzeniu … · …”; bez nazwy „na innym urządzeniu”.
- **Od aplikacji 3.40.0 (badanie 1.45.0):** gdzie dana osoby różni się od rozstrzygnięcia, zamiast „Dane osoby
  pozostały bez zmian: …” stoi propozycja poprawy ([R5.6.8](#R5.6.8)); gdzie się zgadza, „Dane osoby zgadzają się
  z rozstrzygnięciem: …”.

<!-- zdroj 3.37.0: app:b6c4739d src/ui/conflict-claims-ui.ts researchClaimsAnswered (claimed, claimsElsewhere, gone, conflict.changed → changed, needs-reasoning, unpaired → pairLost, claimsError busy/locked/refused), researchClaimsCardHtml (decidedTag, valid, claimsDecidedLine + claimsInApp, claimsFactKept/Plain, decidedElsewhereBy, reasonNotSent, copyReason, claimsChanged, claimsGone), researchClaimsFoldLater (DECIDED_CARD_MS), researchConflictKeptLoad · src/ui/person-research-ui.ts researchConflictWhyHtml (claimsWhy, decidedBy terminal/app/device/agent, jen s why) · researchClaimsFoldedHtml (decideDown, decideAway) · src/ui/research-overview-ui.ts (waitingClaims, claimsCount) · src/ui/decide-bulk-ui.ts (prs-nobox, claimsOneByOne) · a4e46310 src/gift-research-trace.ts protectResearchRefs (rozpory) · research:47e319a6, 8fa00a01 src/core/decide.ts (409 conflict.decided, conflict.changed s claimsNow, 404 record.none, 400 decide.one-by-one), src/core/waiting.ts archiveWaiting (conflictsApp, claimsApp), src/gedcom/export.ts DECI › _STROM_WHY (reasonWords), _BY, _STROM_DEVICE, _AT localDayOf (opts.decideClaims), src/core/stromapp.ts APP_DECIDES_CLAIMS · src/commands/analysis.ts conflict show (ui.conflict.resolution, ui.conflict.reasoning, data.conflict) · dirigent:spec/177 K1.4–K1.6, N1, N4 -->
<!-- zdroj: 3.38.0: app:d19fd91a src/ui/conflict-claims-ui.ts claimsDecidedWhere (inDeviceMode → strings.conflict.claimsOnDevice(pairingNow().name), jinak claimsInApp) · strings.ts conflict.claimsOnDevice · src/__tests__/research-conflict-claims.test.ts · CHANGELOG.cs.md 3.38.0 „Rozpory pramenů na telefonu“ · dirigent:spec/177 -->

<a id="R5.6.8"></a>
### R5.6.8 Poprawa danych osoby po rozstrzygniętej sprzeczności

Rozstrzygnięcie sprzeczności nie zmienia danej osoby ([R5.6.6](#R5.6.6)). Gdy rozstrzygnięta sprzeczność wybrała
datę lub miejsce, które różnią się od danej osoby, aplikacja proponuje daną poprawić. Nic nie poprawia się samo:
poprawkę potwierdza człowiek, a zapisuje ją badanie.

- **Kiedy się ją proponuje:**
  - sprzeczność jest rozstrzygnięta (między źródłami i ze zmiany), a badanie wysłało z rozstrzygnięciem wartość:
    datę lub miejsce według wybranej strony, wybranego twierdzenia albo własnego wniosku, który jest pełną datą. Imię
    i nazwisko, płeć, rodzice i wniosek słowami wartości nie mają;
  - dana to data lub miejsce zdarzenia osoby (urodzenie, zgon i inne zdarzenia) albo ślubu lub rozwodu. Zdarzenie
    tego rodzaju osoba ma tylko jedno; przy ślubie i rozwodzie osoba ma tylko jeden związek;
  - wartość różni się od danej. Data zapisana inaczej to ta sama data, miejsce porównuje się bez różnic w spacjach.
    Gdzie się zgadzają, karta ma „Dane osoby zgadzają się z rozstrzygnięciem: …”.
- **Gdzie:**
  - **Co wie badanie** → **Sprzeczności**: karta rozstrzygniętej sprzeczności pokazuje „Dane osoby: 1850 · według
    rozstrzygnięcia: 1851” i przycisk **Popraw dane na 1851**. Karta się nie zwija, dopóki trwa propozycja lub jej
    stan. Wiersz rozstrzygniętej sprzeczności ma „Dane osoby są inne: 1850” z odnośnikiem **Popraw dane na 1851**;
  - strona osoby: przy sprzeczności „rozstrzygnięto 1851, dane osoby 1850” i **Popraw dane**, które otwiera **Co wie
    badanie** przy propozycji.
- **Potwierdzenie:** w miejscu propozycji „Urodzenie – Jan Horák: 1850 → 1851.” (przy ślubie oboje partnerzy)
  i zdanie „Poprawka zostanie zapisana w badaniu ze źródłem wybranego twierdzenia (…). Aplikacja przejmie potem nową
  wersję badania; wcześniej zapisze kopię zapasową.” (bez źródła „… jako rozstrzygnięcie. …”). **Popraw** wysyła
  poprawkę, **Anuluj** i Escape ją odrzucają. W jednym drzewie poprawia się tylko jedną daną naraz; pozostałe
  propozycje są do tego czasu wyłączone.
- **Odpowiedź:**
  - zapisano: „Dane poprawione: urodzenie 1851.” i „Przejmowanie nowej wersji badania…”;
  - dana zmieniła się w międzyczasie w badaniu: „Dane osoby zmieniły się w międzyczasie w badaniu; nic nie
    poprawiono.” i pod tym propozycja według nowej wersji, jeśli jest co poprawić;
  - sprzeczności nie ma już w badaniu: „Tej sprzeczności nie ma już w badaniu.”; sprzeczność jest znowu otwarta:
    „Sprzeczność jest w badaniu znowu otwarta.”;
  - badanie zapisuje: „Badanie właśnie zapisuje. Za chwilę będzie można.”; brak odpowiedzi: „Badanie nie
    odpowiedziało; nic nie poprawiono.”; oba ze **Spróbuj ponownie** i **Anuluj**;
  - odmowa: „Nie można: …” słowami aplikacji, gdy rozstrzygnięcie nie ma daty ani miejsca do zapisania albo gdy do
    badania na tym komputerze nie można zapisywać (pieczęć kluczem innego komputera, folder bez prawa zapisu, zgoda
    czekająca w terminalu); inna odmowa słowami badania.
- **Gdzie poprawić się nie da:**
  - badanie na tym komputerze nie działa: wartości, „Badanie teraz nie działa; poprawia się w terminalu.” i **Popraw
    w badaniu**, które otwiera terminal badania; tam potwierdza się poprawkę;
  - sparowane urządzenie, któremu bramka badania poprawki nie pozwala: wartości i „Poprawia się na komputerze
    z badaniem.”;
  - drzewo tylko do odczytu pokazuje tylko wartości, drzewo przykładowe propozycję wyszarza. Starsze badanie
    propozycji nie daje.
- **Pilnuje kod (badanie):**
  - badanie zapisuje wartość do daty lub miejsca danej jako daną od człowieka i cytuje źródło wybranego twierdzenia.
    Stara wartość zostaje w historii danej;
  - inny zapis tej samej danej, który niesie wartość (drugie urodzenie, alternatywny zapis z aplikacji
    [A5.3.1](A5-tree-check.md#A5.3.1)), badanie wycofuje z powodem, a jego cytaty przenosi na daną; nic się nie usuwa;
  - aplikacja wysyła wartość i daną tak, jak je pokazała. Gdy teraz różnią się w badaniu, badanie nic nie zapisuje.
    Dana, która wartość już ma, się nie zmienia. Poprawkę zapisuje tylko człowiek, nigdy agent;
  - `strom conflict resolve` po rozstrzygnięciu mówi, jak daną poprawić, gdy różni się od rozstrzygnięcia.
- **Obsługa:** aplikacja: **Popraw dane na …**, **Popraw**, **Anuluj**; strona osoby **Popraw dane**; **Popraw
  w badaniu**. Terminal: `strom conflict apply X…` (`--dry-run` pokazuje, co by się zmieniło).
- **Obowiązuje od:** aplikacja 3.40.0 z badaniem 1.45.0

<!-- zdroj: app:7b9e7308 src/research-conflict-card.ts conflictFixFact (BIRT, DEAT, MARR, DIV, tagy událostí; ne NAME, NPFX, NSFX, SEX, FAMC, PERSON, EVEN), conflictFixSlot (jedna událost druhu, jeden svazek), conflictFixValues (decided.value, celé datum, same), conflictFixStateOf (conflict.changed, no-match, open, research.busy, device.unpaired), src/ui/conflict-decide-ui.ts researchConflictFixHow (showcase, read, device conflict-apply, bridge, terminal), researchConflictFixOffer, researchConflictFixLocked, researchConflictFixHolds, researchConflictFactLineHtml (fixMatches), researchConflictFixHtml, researchConflictFixOtherHtml, src/source-retract.ts conflictApplyOffered, conflictApplyDown · app:4050ae9d src/person-page.ts, src/ui/person-page-ui.ts (decidedDiffers, fixFact) · app:ac1fcc7f conflictFixRefusedText (fixNoValue, fixReadonly podle reasonCode) · strings.ts conflict.fix*, claimsGone, decideBusy, notPossible, personPage.decidedDiffers, fixFact · research:69491cd9 _STROM_VALUE pod 2 DECI, 5cf25203 src/core/conflictapply.ts, strom conflict apply (--value, --expect, --from-app, --dry-run), POST /conflict/apply (conflict.apply), conflict&do=apply · CHANGELOG.cs.md 3.40.0 „Oprava údaje po rozhodnutém rozporu“, výzkum 1.45.0 „Rozhodnutí do údaje“ · dirigent:spec/196 K1.2 -->
