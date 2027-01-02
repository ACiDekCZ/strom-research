<a id="R6"></a>
# R6 Czeka na załatwienie

Czego badanie potrzebuje od człowieka, gdzie to się pokazuje i jak zadanie po załatwieniu wraca do kolejki. Opisuje
badanie 1.25.2 i aplikację Strom 3.21.2. Zmiany z nowszej wersji mają przy sobie jej numer.

<a id="R6.1"></a>
## R6.1 Co czeka to jedna lista

Wszystko, na co badanie czeka od człowieka, tworzy jedną uporządkowaną listę: zadania ustawione na oczekiwanie, pytania
archiwów, nowe wersje zatwierdzonych opowieści i pytania o miejsca. Terminal pokazuje ponadto to, co załatwia się
tylko w nim. Lista jest za każdym razem obliczana z badania, nic się do niej nie zapisuje.

- **Granice:** zadanie, które czeka tylko na zgodę archiwum i nie ma skanów, należy do pytania archiwum. Badanie, które
  służy jako archiwum, nie ma na liście zadań ani miejsc.
- **Obsługa:** aplikacja: sekcja **Czeka na załatwienie** · terminal: menu **Co czeka (n)**, wiersz stanu **Czeka: N** ·
  strona na telefon: **Co czeka · N**.
- **Obowiązuje od:** badanie 1.3.0. Lista według miejsc załatwienia i w aplikacji od 1.14.0 (aplikacja 3.11.0).
- **Od badania 1.37.0:** skany, które zapisuje przeglądarka agenta ([R9.5](R9-archives.md#R9.5)), są pracą
  agenta. Dopóki sesja agenta je zapisuje, zadania nie ma na liście ani w liczbach, etykietach i powiadomieniach;
  aplikacja Strom pokazuje je jako pracę („agent zapisuje skany (k z n)”, [S4.1](S4-research-from-the-app.md#S4.1)).
  Na człowieka czeka tylko skan, który przeglądarka zatrzymała, i zapisywanie, którego sesja skończyła się w połowie
  ([R6.2.1](#R6.2.1)). Wcześniej zapisane oczekiwania pokazują się tak same.

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 src/ui/waiting-deleted-ui.ts, strings.ts deletedAsk · src/commands/sync.ts sync deleted · research:src/core/waiting.ts:1-12, waitingFor :303-460 (filtr :321), actsAsArchive (v1.15.0) · src/cli/menu.ts:234, :379 · CHANGELOG.cs.md 1.14.0 · app:src/ui/research-overview-ui.ts research.waiting · 1.37.0: research:81de7cdb src/core/waiting.ts savedByAgentNow (ne ve waitingFor ani v počtech; zadržený snímek a sezení, které už úkol nedrží, čekají na člověka), src/core/ownsave.ts agentSaveWait · aae8f1aa src/cli/menu-waiting.ts (terminál Co čeká bez snímků, které ukládá agent) · 1c8a4380 (vlastní čekání agenta na snímek je hned člověka) -->
- **Badanie nowsze niż 1.45.0 (aplikacja nowsza niż 3.40.0):** to, co wcześniej usunięto w aplikacji, co badanie tylko
  odnotowało i nadal ma, czeka w jednej pozycji **Usunięte w aplikacji, w badaniu pozostaje: N** (w terminalu „N
  danych usuniętych wcześniej w aplikacji Strom i nadal w badaniu – wycofać czy zostawić?”):
  - lista podaje osoby, dane, dzieci, partnerów, imiona i nazwiska, notatki i opowieści, przy każdym dzień wysłania
    i to, czy dokumentuje to akt. Jest kompletna; aplikacja pokazuje pierwszych 50 i **Pokaż wszystkie (N)**. Pod nią
    jest liczba dalszych niezapisanych zmian z tych samych wysłań, przy których nie da się już ustalić, czego
    dotyczyły;
  - z góry nic nie jest zaznaczone. **Odwołaj zaznaczone** wycofuje zaznaczone, pozostałe zostają w badaniu i badanie
    nie pyta o nie ponownie. **Zachowaj wszystko** zachowuje wszystko. Jedno i drugie cofa **Cofnij**;
  - tego, co w międzyczasie wycofano, przywrócono w aplikacji lub już rozstrzygnięto, na liście nie ma. Archiwum Strom
    tej pozycji nie ma;
  - terminal: **Co czeka** → pozycja albo `strom sync deleted`, `--take <klucz>`, `--keep`, `--undo`. Decyduje
    człowiek, nigdy agent.
- **Badanie nowsze niż 1.46.0 (aplikacja nowsza niż 3.41.0):** gdy w wysłanym pliku brakuje ponad 10 osób i zarazem
  ponad jednej dziesiątej osób badania, czeka jedna pozycja **W wysłanym pliku brakuje N z M osób** (w terminalu
  „W pliku brakuje N osób z M”) zamiast pytania o każdą osobę:
  - zwykle jest to niepełna kopia, a nie usuwanie. Do czasu decyzji nic nie znika z badania;
  - **Zachowaj wszystkie** (w terminalu **Zostawić wszystkie**) zachowuje wszystkie osoby i badanie nie pyta o nie
    ponownie. **Przejrzyj pojedynczo** (w terminalu **Przejrzeć pojedynczo**) zadaje pytanie o każdą z nich. Usunięcie
    wszystkich naraz nie jest możliwe. **Cofnij** cofa odpowiedź, dopóki o żadnym z tych pytań nie zdecydowano;
  - kolejne wysłanie zastępuje pozycję własną; gdy osoby wracają do pliku, pozycja znika sama;
  - przy mniejszym ubytku i przy wysłaniu ze starszej aplikacji pytania są o osoby, jak dotąd. Pozycję ma też Archiwum
    Strom;
  - terminal: **Co czeka** → pozycja albo `strom sync missing`, `--keep`, `--each`, `--undo`. Decyduje człowiek, nigdy
    agent.

<!-- zdroj: research:94e3711c src/core/missing.ts (MISSING_LIMIT 10, zároveň > 1/10), src/core/sync.ts people.missing, src/core/waiting.ts missingAskedItems, src/commands/sync.ts sync missing, src/cli/menu-waiting.ts decideMissing · app:78bdac63 src/ui/waiting-missing-ui.ts, strings.ts missingAsk -->

- **Badanie nowsze niż 1.47.0:** do pozycji **Usunięte w aplikacji, w badaniu pozostaje** trafia raz także to,
  co dodano w aplikacji i cofnięto, zanim
  badanie do 1.46.0 zdążyło to zapisać: dana, osoba, dziecko rodziców, kolejne imię lub nazwisko, notatka. Tego, co
  dokumentuje źródło, co człowiek już rozstrzygnął i co jest niepewne, badanie nie proponuje. Po **Zachowaj** nie pyta
  ponownie.

<!-- zdroj: research:b76a3f3a src/core/sync.ts (přidané a zrušené v aplikaci, než to výzkum do 1.46.0 zapsal; jednou) -->

<a id="R6.1.1"></a>
### R6.1.1 Liczba i co jest tylko w terminalu

- Wiersz **Czeka: N (w tym X tylko tutaj w terminalu, Y czeka na odpowiedź)** dzieli liczbę tak jak aplikacja.
  Liczba w aplikacji to N bez pozycji tylko dla terminala i bez wysłanych zapytań.
- Tylko w terminalu są drzewa wysłane z aplikacji (**Aplikacja Strom**), pytania do odczytu skanów (**Odczyt
  skanów**), sprzeczności (**Do rozstrzygnięcia – sprzeczności**, zob. [R5](R5-conflicts.md)), hipotezy do
  rozstrzygnięcia (od badania 1.28.0; od 1.31.0 dostaje je też aplikacja Strom, która umie je rozstrzygnąć,
  [R6.3.4](#R6.3.4)) i łagodniejsze warunki archiwum. W przeglądzie **Co czeka** idą najpierw pod nagłówkiem **Tylko tutaj w terminalu (nie ma ich w aplikacji
  Strom)**, za nimi **Także w aplikacji Strom**.
- Strona na telefon tylko czyta: bez pozycji tylko dla terminala, z opowieściami, najpierw 20 pozycji, najwyżej 200
  naraz. Podaje **Decyzje podejmuje się na komputerze w Przeglądzie badania.**
- **Obowiązuje od:** badanie 1.21.0. Strona na telefon od 1.18.0, zapamiętana liczba w menu od 1.22.0.
- **Od badania 1.42.0 (aplikacja 3.37.0):** sprzeczności ze zmian dostaje także aplikacja Strom, która umie je
  rozstrzygnąć (sparowana z badaniem, [R5.6.4](R5-conflicts.md#R5.6.4)); w terminalu są wtedy pod **Także w aplikacji
  Strom**. Badanie wysyła je tylko tej wersji aplikacji, którą zna. W Archiwum Strom i w badaniu, które czeka na
  swojego agenta, aplikacja, która to umie, dostaje także sprzeczności między źródłami; rozstrzyga się je pojedynczo
  ([R5.6.7](R5-conflicts.md#R5.6.7)).
- **Od badania 1.42.0:** odłożone pliki księgi ([R9.5.1](R9-archives.md#R9.5.1)) nie liczą się do liczby **tylko
  tutaj w terminalu**; aplikacja Strom załatwia je przy księdze.

<!-- zdroj 1.42.0 (odložené soubory): research:5d187c35 src/core/waiting.ts TERMINAL_ONLY bez aside, waitingFor aside bez terminalOnly (aplikace: /status books.aside) · dirigent:spec/175 K3.1 -->
<!-- zdroj 1.42.0: research:c8e74f30, 11208e18 src/core/live.ts conflictsApp (rozpory v /status.waiting jen aplikaci, kterou zná: stromapp.ts APP_DECIDES_HERE) · src/core/waiting.ts:757 · app:6f4029cf src/research-waiting.ts waitingSection (conflict → decide) -->
<!-- zdroj: research:src/core/waiting.ts:127 TERMINAL_ONLY, :139 waitingSplit, :149 waitingLine · src/cli/menu-waiting.ts:215-232 · src/core/waitkept.ts · src/core/phone-watch.ts WAITING_SHOWN, WAITING_ASKED · assets/lang/cs.json ui.waiting.split*, ui.wait.only.head, ui.phone.page.waiting.where -->

<a id="R6.2"></a>
## R6.2 Zadanie czeka na człowieka

Gdy agent nie może kontynuować bez człowieka, ustawia zadanie na oczekiwanie i bezosobowo zapisuje, co jest potrzebne.
Rodzaj oczekiwania wyznacza sekcję, grupę i możliwe akcje: **skany**, **witryna do sprawdzenia**, **zgoda archiwum**,
**list**, **rodzina**, **internet**, **inne**.

- **Granice:** `--kind` przyjmuje tylko `letter`, `family`, `web`, `other`; skany i sprawdzenie witryny mają własne
  opcje, których nie można łączyć. Bez `--kind` rodzaj wywodzi się ze słów: pytanie do człowieka to **rodzina**,
  w przeciwnym razie rozstrzyga pierwsze zdanie, potem cały tekst, gdy wymienia dokładnie jeden rodzaj; w przeciwnym
  razie **inne**. Tekst zwracający się do człowieka badanie odrzuca. Nowe ustawienie oczekiwania usuwa poprzednie
  i znacznik wysłania.
- **Obsługa:** terminal: `strom task wait T… --on "<co>" --kind <rodzaj> --to "<komu>" --request notes/<plik>
  --url <adres>`, później `strom task edit T… --kind --to --request`.
- **Od badania 1.26.0:** `--kind images` przy `--images` i `--kind check` przy `--check` traktuje się jako powtórzenie,
  nie błąd.
- **Obowiązuje od:** badanie 1.0.0. Rodzaje, `--to` i `--request` od 1.14.0.
- **Od badania 1.39.0 (najpierw przeglądarka agenta):** agent nie zapisze oczekiwania przy adresie lub księdze
  archiwum, do którego jego przeglądarka ma dostęp (zgoda **przez przeglądarkę**) i jest gotowa, dopóki jego
  przeglądarka nie otworzyła tam w tej sesji żadnej strony. Polecenie zostaje odrzucone, nic się nie zapisuje, a agent
  słyszy drogę przez swoją przeglądarkę: zapisać lub odczytać skany, znaleźć wolumin i jego odnośnik. Oczekiwanie się
  zapisuje, gdy przeglądarka tam była i się nie udało (sprawdzenie, czy przy komputerze jest człowiek, logowanie,
  archiwum ją zatrzymało), albo gdy przeglądarka nie jest gotowa. Nie dotyczy to listu i rodziny ani oczekiwania na
  przeglądarkę (`--browser`, [R6.2.3](#R6.2.3)).
- **Od badania 1.49.0:** niezapisane skany, niepołączona przeglądarka agenta i archiwum, które nie odpowiada, nie czekają od
  razu na człowieka: strom odkłada zadanie i sam próbuje ponownie. Pyta dopiero, gdy nie uda się także ostatnia próba
  ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:c1e80a1b, b3ee2b79, d45b142a src/core/putoff.ts, src/core/putaside.ts -->
<!-- zdroj: research:src/commands/tasks.ts:975-1050 task wait, :497-520 waitOptions, :392-417 stateChange · src/core/model.ts:540 WAIT_KINDS · src/core/waitkind.ts:150 waitKindOf (ASK_USER, firstClause) · assets/method/waiting.md · 1.39.0: research:165dd211 src/commands/tasks.ts refuseOwnBrowserWait (isAgent; ne letter/family; bookBrowserArchive permitted; browserState ready; currentSession; siteAskedSince, lastTabOn; task.wait-own-browser), src/core/metrics.ts siteAskedSince · CHANGELOG.cs.md 1.39.0 (agent už takové snímky či stránky nenechá na člověku dřív, než tam zkusí svůj prohlížeč) -->

<a id="R6.2.1"></a>
### R6.2.1 Skany zapisane ręcznie

- Badanie przygotowuje folder w `inbox/` folderu współdzielonego. Plik nosi numer skanu (`9.jpg`, `9a.jpg`).
- Po zapisaniu skanów do badania zadanie się budzi z notatką, których skanów brakuje ([R6.7.2](#R6.7.2)).
- **Obsługa:** terminal: `strom task wait T… --images B…:<od>-<do>`, potem `strom media add --inbox`; w **Co czeka**
  **Otwórz folder (zapisano M/N)**. Aplikacja: **Otwórz folder** (od aplikacji 3.23.0; wcześniej **Folder**).
- **Lista w terminalu** (badanie nowsze niż 1.46.0): `strom task manual` wypisze zadania, które czekają na pliki
  zapisane ręcznie do folderu: co zrobić, link, księgę, numery skanów, folder, nazwę pliku i stan (co leży w folderze,
  czego brakuje, co badanie już ma). `--short` daje jeden wiersz na zadanie: numer, stronę, brakujące skany i co
  zrobić. Z numerami zadań (`strom task manual T0001`) doda dlaczego, gdzie, cel i notatki. Zadania ze stroną, ale bez
  folderu tylko policzy. Tylko czyta. Z `--all` doda też pozostałe czekające zadania według tego, na co czekają (strona
  bez folderu, list lub e-mail, rodzina, inne): czego się dowiedzieć, link, osoby i księgi, co wiadomo i jak zapisuje
  się odpowiedź. Zadanie, które wykona tylko człowiek, jest oznaczone; wysłane prośby, strony do sprawdzenia i zgody
  archiwów tylko liczy.
- Archiwa tylko przez przeglądarkę, skany z aplikacji i co robi człowiek: [R9.6](R9-archives.md#R9.6), [R9.9](R9-archives.md#R9.9).
- **Od aplikacji 3.30.0:** otwarta pozycja w aplikacji zaczyna się blokiem **Dostarczyć** (które skany i do którego
  folderu) z krokami **Strona archiwum ↗** → **Otwórz folder księgi** albo **Otwórz folder** → **Dodaj skany**
  ([S4.4.7](S4-research-from-the-app.md#S4.4.7)).
- **Od badania 1.35.0:** czekania na skany zapisanego inaczej (skany tylko w słowach, kilka ksiąg, księga, której
  badanie nie ma) `strom task wait` nie zapisze, a `strom task audit` takie zadania znajduje i poprawia
  ([R6.9](#R6.9)).
- **Od badania 1.37.0:** plik, z którego nie da się rozpoznać numeru skanu (`000.jpg`), nie wstrzymuje pozostałych
  skanów: zostaje w folderze i jest zgłaszany raz. Pliki nazwane inaczej (według aktów, `001-004.jpg`) są przejmowane
  w kolejności folderu, gdy przez 20 minut nic więcej się nie zapisze; zadanie, do którego przyszła tylko część
  skanów, wraca po tym samym czasie z tym, co przyszło i czego brakuje ([R9.6](R9-archives.md#R9.6)).
- **Od badania 1.37.0:** oczekiwanie na skany, które zapisuje przeglądarka agenta, mówi człowiekowi tylko dwie
  rzeczy: skan zatrzymany przez przeglądarkę („w przeglądarce zezwolić na pobieranie wielu plików z witryny …”)
  i zapisywanie zatrzymane końcem sesji („zapisywanie przez przeglądarkę agenta zatrzymane na skanie 12 księgi
  B0003 …: sesja agenta się zakończyła – kontynuuje ją następna sesja; albo skany 12-15 zapisać ręcznie z … do
  folderu zadania”). Dotyczy to także oczekiwań zapisanych przez starsze badanie.
  Gdy przeszkoda minęła, człowiek zwraca zadanie agentowi ([R6.7.3](#R6.7.3)).
- **Od badania 1.39.0:** zapisywanie zatrzymane końcem sesji wraca do agenta samo na początku jego następnej sesji
  ([R6.7.3](#R6.7.3)); w **Co czeka** zostaje dopiero wtedy, gdy zadanie w ciągu 24 godzin wróciło już 3×. Skan,
  z którego zapisu nic nie było, zapisuje ponownie agent; na zgodę na pobieranie się nie czeka
  ([R9.5](R9-archives.md#R9.5)).
- **Od badania 1.40.0:** gdy skany z archiwum tylko przez przeglądarkę agent zapisałby sam po jednym kroku
  (rozszerzenie Claude in Chrome, zgoda „przez przeglądarkę” albo Claude Code zamiast agenta, którego przeglądarki
  strom nie pilnuje), ten krok podaje **Co czeka**, `strom status` i `strom doctor` ([R9.4.3](R9-archives.md#R9.4.3)).
  Przy Codexie tylko to, że skany zapisuje się ręcznie.
- **Obowiązuje od:** badanie 1.0.0. Budzenie po zapisaniu od 1.15.0.
- **Od badania 1.49.0:** także skan zatrzymany przez przeglądarkę nie czeka od razu na człowieka. Zadanie zostaje odłożone
  i jest próbowane ponownie; do **Co czeka** trafia dopiero po ostatniej próbie, z wyborem: zezwolić na pobieranie albo
  zapisać skany ręcznie ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:43ad920c, c1e80a1b src/core/saveagain.ts -->
<!-- zdroj: research:src/core/manualtasks.ts manualTask, manualTasks (noFolder) · strom help task manual -->
<!-- zdroj: research:fd3172b6 src/core/browserfix.ts browserFix, browserFixWords · src/commands/tasks.ts fixOf · src/cli/menu-waiting.ts browserFixHere · dirigent:spec/156 -->
<!-- zdroj: research:62e335eb, 6fee0f71 src/core/inboxwait.ts (000.jpg jednou, pořadí složky po 20 min, částečný příchod) · 81de7cdb src/core/waiting.ts waitOnNow, ownSaveSaid (browser.wait.held, browser.wait.stopped) · 1.39.0: research:9cdc7b7e src/core/retry.ts resumeStoppedSaves (retryLimit), src/commands/session.ts resumeStopped · 48d079a1, 476f065d src/commands/media.ts heldSaves (savedNothing), src/core/waiting.ts ownWaitNow · src/commands/tasks.ts:1000-1025 (--images, inbox) · src/commands/media.ts:135-170 wakeWaiting · assets/method/waiting.md · app:src/research-waiting.ts:251 waitingActions (folder) · src/ui/research-overview-ui.ts:1023, src/ui/waiting-task-ui.ts:231 · src/strings.ts waitingTask.openFolder -->

<a id="R6.2.2"></a>
### R6.2.2 Witryna do sprawdzenia

Zadanie czeka, aż człowiek obejrzy stronę, której agent sam nie otworzy. Odpowiedź to **Działa – widać księgę
i skany**, **Tylko do przeglądania** lub **Nie działa**, z opcjonalną notatką.

- **Granice:** `--check` wymaga wyszukiwania zapisanego w tej sesji lub przy zadaniu, które wymienia tę samą witrynę.
  Odpowiada tylko człowiek ([R6.6](#R6.6)). Pozycja należy do **decyzji**, nie do **internetu**.
- **Obsługa:** terminal: `strom task wait T… --check <adres> --on "<co>"`; w **Co czeka** **Co tam jest?**,
  `strom task wake T… --check=works|view|no`.
- **Obowiązuje od:** badanie 1.14.0
- **Od badania 1.42.0 (aplikacja 3.37.0):** odpowiedź można dać także w aplikacji Strom sparowanej z badaniem
  ([R5.6.2](R5-conflicts.md#R5.6.2)), na komputerze i na urządzeniu w sieci domowej ([S5.12](S5-phone.md#S5.12)), bez
  terminala:
  - w pozycji **Co tam jest?** trzy opcje badania, pole **Notatka dla badania (opcjonalna)** i **Wyślij odpowiedź**;
    niesparowana aplikacja ma **Sparuj i wyślij** i najpierw paruje się kodem z okna **Strom**. Odnośnik do
    sprawdzanej strony zostaje;
  - badanie zapisuje odpowiedź jako `strom task wake T… --check=… --answer "…"` w terminalu człowieka: odpowiedź jest
    przy zadaniu z informacją, że przyszła z aplikacji Strom (z urządzenia także z jego nazwą), a zadanie wraca do
    kolejki („Kontrola zapisana, zadanie jest z powrotem w kolejce.”);
  - pozycja, która w międzyczasie zmieniła się gdzie indziej, się nie zapisuje: „T… zmienił się w międzyczasie gdzie
    indziej. Nic nie zapisano.” Zadanie, które już nie czeka: „T… nie czeka teraz na żadną odpowiedź. Nic nie
    zapisano.”;
  - **Pilnuje kod:** odpowiedź jest możliwa tylko przez sparowanie. Żądanie do mostu tylko z jego adresem (może go
    mieć także agent) badanie odrzuca: „T… załatwia się w terminalu przez swój link albo w aplikacji Strom sparowanej
    na tym komputerze. Nic nie zapisano.”;
  - przy starszym badaniu pozycja ma dalej odnośnik do terminala.

<!-- zdroj 1.42.0: research:5d187c35 src/core/checkapp.ts checkAsk (check works|view|no, text ≤ ANSWER_MAX, expect; 404 waiting.none, 409 waiting.changed, 409 waiting.no-check → argv task wake --check --answer --expect), src/core/live-here.ts device/check/<T>, src/core/device-gateway.ts (akce check, device.actions waiting.check), src/core/live.ts POST /waiting/T {do:check} → 403 check.link, features waiting.check · assets/lang/cs.json ui.check.refused.* · app:5d40004f src/ui/waiting-answer-form.ts (check: checkPick, checkNoteLabel, answerSend), src/ui/waiting-task-ui.ts waitingAnswerTexts (pairSend bez spárování), src/research-link.ts waiting-check (DEVICE_ALLOWS waiting.check) · strings.ts live.waitingTask.check*, conflict.pairSend · dirigent:spec/175 K1.1–K1.4 -->

<!-- zdroj: research:src/commands/tasks.ts:439-470 checkUrl (task.check-search) · src/core/model.ts:510 CHECK_ANSWERS · src/core/waiting.ts:51-65 SECTION · src/cli/menu-waiting.ts:637 checkSite -->

<a id="R6.2.3"></a>
### R6.2.3 Czeka na przeglądarkę agenta

Zadanie potrzebuje przeglądarki agenta do archiwum dostępnego tylko przez przeglądarkę człowieka
([R9.5](R9-archives.md#R9.5)), ale żadna przeglądarka nie jest połączona albo połączonych jest kilka i żadna nie jest
na tym komputerze. Zadanie czeka wtedy na przeglądarkę, nie na ręcznie zapisane skany.

- **Pilnuje kod:**
  - `strom task wait T… --browser none` (żadna połączona): tekst oczekiwania pisze sam strom, „przeglądarka agenta –
    teraz żadna nie jest połączona; zadanie wróci samo, gdy przeglądarka otworzy stronę w tym badaniu”. Zadanie wraca
    do kolejki samo po pierwszej stronie, którą przeglądarka agenta (Claude in Chrome) otworzy w tym badaniu, w
    dowolnej sesji; albo człowiek zwróci je z Co czeka (**Zwrócić agentowi**, [R6.7.3](#R6.7.3)). Od człowieka nic
    nie jest potrzebne;
  - `strom task wait T… --browser "A|B"` (kilka połączonych, żadna na tym komputerze): zadanie czeka na odpowiedź
    człowieka, „Której przeglądarki ma używać agent: A / B? (żadna z nich nie jest na tym komputerze; odpowiedź
    zostanie zapamiętana dla tego komputera)”. Nazwy są te, które podaje lista połączonych przeglądarek, co najmniej
    dwie, każda najwyżej 200 znaków;
  - odpowiedź musi wskazać jedną z oferowanych przeglądarek: tę samą nazwę bez względu na wielkość liter i znaki
    diakrytyczne albo jednoznaczną część nazwy. Inaczej zostaje odrzucona i nic się nie zapisuje. Wybór zapisuje się
    jako ustawienie tego komputera `browser.name` i przywraca do kolejki także inne zadania badania, które czekały na
    wybór. Brief agenta wybiera potem tę przeglądarkę, gdy jest połączona;
  - `--browser` nie idzie razem z `--images` ani `--check` i nie potrzebuje `--on`. Rodzaj oczekiwania to **inne**.
    Nowe oczekiwanie zadania usuwa oczekiwanie na przeglądarkę.
- **Tylko metodyka:** przeglądarki innego komputera agent nigdy sam nie wybiera; ktoś może przy nim pracować. W sesji
  automatycznej: kilka połączonych, wybiera `browser.name`, inaczej przeglądarkę na tym komputerze, inaczej lokalną;
  żadna z nich, czeka z `--browser "A|B"`; żadna połączona, czeka z `--browser none`; potem sesja się kończy. W
  czacie agent pyta człowieka.
- **Obsługa:** terminal: `strom task wait T… --browser none|"<nazwa>|<nazwa>"`, odpowiedź w **Co czeka** albo
  `strom task wake T… --answer "<nazwa>"`; `strom config set browser.name "<nazwa>"` i `strom config unset
  browser.name` (agent zapyta znowu), oba tylko człowiek. Aplikacja: odpowiedź przy pozycji w Czeka na załatwienie.
- **Obowiązuje od:** badanie 1.39.0
- **Od badania 1.49.0:** zadanie z `--browser none` zostaje odłożone i strom sam próbuje je ponownie, nawet gdy przeglądarka
  nie otworzyła w tym czasie żadnej strony. Gdy tylko otworzy ją w tym badaniu, wszystkie takie zadania wracają od razu. Po
  ostatniej próbie do **Co czeka** trafia jedno pytanie dla całego badania: połączyć przeglądarkę agenta
  ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:b3ee2b79, d45b142a src/core/putaside.ts · cs.json browser.none.later -->
<!-- zdroj: research:e8050986 src/commands/tasks.ts task wait --browser (awaitsBrowser, none|"A|B", ≥ 2 názvy, ≤ 200 znaků, ne s --images/--check, wait.kind other, browserWaitSaid), task wake --answer (chosenBrowser, task.browser-name, saveUserConfig browserName, ostatní waitsForBrowser(true) zpět), stateChange (awaitsBrowser smazáno) · src/core/browserwait.ts waitsForBrowser, chosenBrowser (foldText, jednoznačná část), wakeBrowserWaits · src/core/chromehook.ts answerChromeEvent (post, ne app ani codex → wakeBrowserWaits) · src/core/retry.ts retryOf (awaitsBrowser bez názvů → retry.browser; s názvy ne) · src/core/config.ts browser.name (kind text) · src/commands/setup.ts requireHuman browser.name · src/brief/brief.ts browserRules (chosen, --browser) · assets/lang/cs.json browser.none, browser.which, retry.browser · test/cli/browser-wait.test.ts -->

<a id="R6.3"></a>
## R6.3 Decyzje

Sekcja **decyzje** zbiera pytania, które wstrzymują agenta: zgoda archiwum, programy pobierające do potwierdzenia,
łagodniejsze warunki, witryna do sprawdzenia, opowieść, miejsce (zob. [R4](R4-places.md)), sprzeczność (zob.
[R5](R5-conflicts.md)), hipoteza (zob. [R6.3.4](#R6.3.4)), drzewa z aplikacji, odczyt skanów i propozycja brzmienia transkrypcji (grupa **Do rozstrzygnięcia –
transkrypcje**, zob. [R3.4.1](R3-verification-and-citation.md#R3.4.1)). Decyzje idą na liście pierwsze.

- **Obsługa:** terminal: **Co czeka** → pozycja; `strom allow archive --way`, `strom place answer`,
  `strom conflict resolve`, `strom media calibrate --answer`.
- **Obowiązuje od:** badanie 1.14.0. Sprzeczności od 1.20.0, miejsca od 1.25.0, hipotezy od 1.28.0, transkrypcje od 1.29.0.

<!-- zdroj: research:src/core/waiting.ts:51-65 SECTION, :75 DECIDE_RANK · src/cli/menu-waiting.ts:486 decideConflictHere, :518 decidePlace, :712 decideTune · CHANGELOG.cs.md 1.20.0, 1.25.0 · 1.29.0: src/core/waiting.ts:375-390 (kind transcript, section decide, wait.group.transcripts) -->

<a id="R6.3.1"></a>
### R6.3.1 Zgoda archiwum

- O archiwum, o którym nikt nie rozstrzygnął, strom nie pyta z góry: idzie drogą domyślną
  ([R9.2](R9-archives.md#R9.2)). Pytanie powstaje dopiero wtedy, gdy dalej można tylko z pomocą człowieka: połączyć
  przeglądarkę, zalogować się, przejść kontrolę witryny albo zezwolić w przeglądarce na pobieranie wielu plików.
- To jedno pytanie dla całego archiwum. Zadania pod nim czekają bez własnej pozycji i po odpowiedzi wracają same; po
  połączeniu przeglądarki przy następnym rozpoczęciu pracy. Odpowiedzi: pomoc jest gotowa i praca idzie dalej, tylko
  ręcznie albo zostawić tak, jak jest.
- Programy pobierające do zatwierdzenia są w grupie **Programy pobierające**.
- Decyzja budzi zadania czekające na to archiwum we wszystkich badaniach na komputerze. Przy opcji **Tylko ręcznie –
  skany zapisuje się do przygotowanego folderu** zadania czekają dalej na ręcznie zapisane skany. Zadanie **witryna do
  sprawdzenia** nie budzi się nigdy.
- **Obsługa:** terminal: Co czeka, `strom allow archive <witryna> --done` (pomoc jest gotowa) albo `--way`, menu
  archiwów. Aplikacja: odnośnik do terminala.
- **Obowiązuje od:** badanie 1.14.0; bez pytania z góry i jedno pytanie na archiwum w badaniu nowszym niż 1.46.0. Do
  badania 1.46.0, a przy ustawieniu `archive.way ask` nadal, zadanie czeka na decyzję, gdy tylko pobieranie natrafi na
  takie archiwum
- **Od badania 1.49.0:** pytanie stoi pod stroną, na której księga jest, nie pod archiwum księgi. Strony, która księgi
  tylko wykazuje i nie ma skanów, się nie otwiera: **Co czeka** proponuje zamiast tego **Zlecić znalezienie adresów
  ksiąg w ich archiwum (zadanie dla agenta)**. Na nic się tym nie zezwala. Terminal: `strom recordset catalog
  <strona>` (jedno zadanie, najwyżej 20 ksiąg)
- **Od badania 1.49.0:** gdy agentowi brakuje rozszerzenia przeglądarki, pytanie pokazuje się dopiero po czasie, w którym
  strom wyczerpie swoje próby (bez innego ustawienia po ponad dobie). Przy agencie, którego przeglądarki strom nie pilnuje,
  pokazuje się od razu. Logowanie, sprawdzenie, czy przy komputerze jest człowiek, i zgoda archiwum nie są odkładane
  ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:src/core/archivewait.ts quietUntil (trouble browser, saveAgainMinutes; agent-without-browser hned) -->
<!-- zdroj 1.49.0: research:789b49d0 src/core/catalogs.ts ADDRESS_BOOKS 20 · assets/lang/cs.json ui.archive.floor.catalog.* · strom help recordset catalog -->
<!-- zdroj (novější než 1.46.0): research:c48ac36d src/core/terms.ts autoWay, src/core/archivetrouble.ts, browsernext.ts · cs.json ui.archive.trouble.* · dirigent:spec/205 -->
<!-- zdroj: research:src/core/archivewait.ts:188-215 wakeForArchive (way "manual", check :205), waitingForDecision · src/core/waiting.ts:303-340 · assets/lang/cs.json wait.group.takeover -->

<a id="R6.3.2"></a>
### R6.3.2 Opowieść do zatwierdzenia

- Na liście jest tylko nowa wersja już zatwierdzonej opowieści, w grupie **Opowieści**. Wybór: **nową wersję, zamiast
  starej** albo **zostawić starą (nowa wersja zostanie odrzucona)**.
- **Obsługa:** aplikacja: **Nowa wersja opowieści**, **Porównaj**, decyzja odnośnikiem do terminala. Terminal:
  **Którą opowieść ma mieć Księga rodu?**, `strom story approve|discard`.
- **Obowiązuje od:** badanie 1.14.0
- **Od badania 1.26.0:** decyduje tylko człowiek; agentowi badanie `strom story approve|discard` odrzuca
  ([R6.6](#R6.6)).
- **Od badania 1.38.0:** tak samo nowa wersja opowieści o domu: „Nowa wersja opowieści o domu <dom> – do czasu decyzji
  obowiązuje wersja zatwierdzona”, w aplikacji 3.33.0 „Opowieść o domu <numer> czeka na zatwierdzenie” z linkiem do
  strony domu ([S10.14](S10-houses.md#S10.14)). Pierwszego szkicu opowieści o domu na liście nie ma; zatwierdza się go
  na stronie domu.

<!-- zdroj: research:src/core/stories.ts:169 storiesToApprove · src/core/waiting.ts:369-390 · src/cli/menu-waiting.ts:686 decideStory · src/commands/story.ts:102-134 · app:src/ui/story-compare-ui.ts · 1.38.0: research:100aee43 src/core/waiting.ts (story s house, skupina stories, jen nová verze; APP_SHOWS_HOUSE_STORY), assets/lang/cs.json ui.waiting.story.house · app:3473602e strings.ts houses.storyWaiting -->

<a id="R6.3.3"></a>
### R6.3.3 Gałęzie poza liniami

- Rosnąca gałąź poza liniami dostaje pytanie w grupie **Gałęzie poza liniami** ([R2.3.2](R2-lines-and-queue.md#R2.3.2)):
  **Dodać do linii**, **Założyć linię**, **Zostawić bez zmian**, **Nie badać**.
- **Granice:** odpowiada tylko człowiek ([R6.6](#R6.6)).
- **Obsługa:** terminal: **Co czeka** → pozycja, `strom offline answer`.
- **Obowiązuje od:** badanie 1.26.0

<!-- zdroj: research:HEAD src/core/waiting.ts:428-451 (group branches) · src/cli/menu-waiting.ts decideBranch · assets/lang/cs.json:2359 wait.group.branches -->

<a id="R6.3.4"></a>
### R6.3.4 Hipotezy do rozstrzygnięcia

- Hipoteza, której rozstrzygnięcie zaproponował agent ([R10.3.1](R10-people-and-hypotheses.md#R10.3.1)), czeka
  w grupie **Hipotezy do rozstrzygnięcia**: pytanie, wersje i propozycja („Propozycja: wariant B – …”). Wybór:
  **Rozstrzygnąć zgodnie z propozycją**, **Rozstrzygnąć inaczej** (inna wersja albo żadna, z powodem), **Zostawić bez
  zmian (propozycja nieprzyjęta)**.
- Po propozycjach czekają otwarte hipotezy bez propozycji. Wybór: **Rozstrzygnąć** (wersja albo żadna, z tekstem
  rozstrzygnięcia), **Zostawić otwartą**. Zostawiona hipoteza pojawi się w Co czeka znowu, gdy agent zaproponuje, jak
  ją rozstrzygnąć.
- Rozstrzygnięta albo porzucona hipoteza otwarta z menu oferuje **Zmienić rozstrzygnięcie**: nowy tekst
  rozstrzygnięcia jest obowiązkowy i jest zarazem powodem zmiany. Jeśli rozstrzygnął ją agent, stoi przy niej
  **Rozstrzygnął agent (dzień).**
- **Granice:** obowiązuje, gdy hipotezy rozstrzyga człowiek (zapisany wybór **Rozstrzyga człowiek**; bez zapisanego
  wyboru rozstrzyga AI, [R10.3.2](R10-people-and-hypotheses.md#R10.3.2)); rozstrzyga tylko człowiek ([R6.6](#R6.6)).
  Gdy czeka 10 lub więcej otwartych hipotez, aplikacja w **Co wie badanie** proponuje przełączenie na **Rozstrzyga
  AI** (potwierdza się w aplikacji, ze starszym badaniem w terminalu). Przy **Rozstrzyga AI** agent rozstrzyga sam to,
  co potwierdza cytowany akt, i czekają tylko jego propozycje (rozstrzygnięcia, których sam podjąć nie może).
  Aplikacja Strom, która umie rozstrzygać hipotezy, też pokazuje tę grupę
  ([S3.5.2](S3-what-the-research-knows.md#S3.5.2)); starsza aplikacja jej nie dostaje ([R6.1.1](#R6.1.1)). W Archiwum
  Strom tej grupy nie ma.
- **Obsługa:** terminal: **Co czeka** → pozycja, `strom hypothesis decide H… --proposed | --keep-open`. Te same wybory
  są w przeglądzie osoby: **Rozszerz badanie** → **Przegląd osoby** → **Hipotezy o osobie (n)**.
- **Aplikacja nowsza niż 3.42.0 z badaniem nowszym niż 1.47.0:** **Rozstrzygnął agent** pokazuje rzeczywistą liczbę
  i wszystkie rozstrzygnięcia, po 20 aż do najstarszego; także najstarsze można cofnąć.
  - wyszukiwanie obejmuje wszystkie: treść (także poprzednią), powód, imiona i nazwiska osób, numer zadania i osoby;
  - **Co zrobił agent** zawęża listę: **Zachowane**, **Treść zmieniona**, **Porzucone**, **Scalone**, **Przywrócone**;
  - gdy badanie nie działa, starsze rozstrzygnięcia pokażą się, gdy zacznie działać.
- **Obowiązuje od:** badanie 1.28.0
- **Od badania 1.29.0:** także otwarte hipotezy bez propozycji (**Rozstrzygnąć**, **Zostawić otwartą**), **Zmienić
  rozstrzygnięcie** i wybór **Kto rozstrzyga hipotezy**.
- **Od badania 1.42.0 (aplikacja 3.37.0):** sparowana aplikacja rozstrzyga hipotezę bez terminala, z nieobowiązkowym
  powodem, także kilka naraz ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3), [R5.6.4](R5-conflicts.md#R5.6.4)).

<!-- zdroj: research:src/core/waiting.ts (kind hypothesis, section decide, DECIDE_RANK 0, open: priority -1 a hypothesesOpen jen při person, leftOpen, TERMINAL_ONLY hypotheses, actsAsArchive) · src/cli/menu-waiting.ts decideHypothesis (proposed / open / decided) · src/cli/menu-research.ts:532 · assets/lang/cs.json wait.group.hypotheses, ui.wait.hypothesis.proposed/accept/other/keep/decide/keepOpen/change/byAgent · CHANGELOG.cs.md 1.29.0 · src/cli/wizard.ts 5c (doporučení) · app:src/ui/person-research-ui.ts HYPOTHESES_OFFER_MIN -->

<!-- zdroj: app:9bb579fc, 77536d53, b5a331ed src/strings.ts reconsider.decided (filter, po 20, hledání) · research:da917b8b, 271617c8 -->

<a id="R6.3.5"></a>
### R6.3.5 Czy to pochodzi z drzewa genealogicznego?

- Wysyłka z aplikacji Strom, która dodała wiele osób zapisanych jako zmiany człowieka, czeka w grupie **Aplikacja
  Strom** z pytaniem, czy pochodzi z drzewa genealogicznego (import, scalenie). Wybór: **Tak, z drzewa
  genealogicznego** (dane przechodzą z ✓ na ○○, wartości zostają), **Nie, wpisane ręcznie** (nic się nie zmienia,
  pytanie już nie wróci). Kiedy pyta i co dokładnie się zmieni, opisuje
  [S6.10.1](S6-tree-from-another-program.md#S6.10.1).
- **Granice:** odpowiada tylko człowiek ([R6.6](#R6.6)); pyta także badanie, które służy jako archiwum.
- **Obsługa:** aplikacja: **Czeka na załatwienie**; terminal: **Co czeka** → pozycja, `strom sync as-import I… --apply |
  --own`.
- **Obowiązuje od:** badanie 1.38.0

<!-- zdroj: research:dec54543 src/core/waiting.ts (kind import, group app, section decide), src/cli/menu-waiting.ts (sync as-import --apply|--own) · assets/lang/cs.json ui.waiting.import, ui.wait.kind.import · app:strings.ts live.importAsk -->

<a id="R6.3.6"></a>
### R6.3.6 Zadania do ponownej oceny

Zadania, które zmiana w drzewie oznaczyła do ponownej oceny ([R2.2.5](R2-lines-and-queue.md#R2.2.5)), czekają
w grupie **Zadania do ponownej oceny**. Terminal pokaże ją jako jedną pozycję z liczbą i poleceniem („3 zadania do
ponownej oceny po zmianie w drzewie: strom task list --review”), aplikacja Strom zadanie po zadaniu.

- **W aplikacji:** **Czeka na załatwienie** → **Zadania do ponownej oceny** („5 zadań · 3 z propozycją agenta”). Przy
  każdym zadaniu jego treść, kiedy zostało utworzone, co się od tego czasu zmieniło (**Od utworzenia:** „Hipoteza H…
  rozstrzygnięta: …”, „Sprzeczność X… rozstrzygnięta”, „Osoby scalone: …”, „Osoba odłączona: …”, „To samo zadanie:
  T…”, „Fakt udokumentowany: …”, „Księga przeszukana bez wyniku: …”) i propozycja agenta z powodem (zachować,
  porzucić, zmienić treść z **Nowa treść:**, scalić z T…, przywrócić).
  - **Opcje:** pierwsza jest propozycja agenta, potem pozostałe: **Zachowaj**, **Porzuć**, **Zmień treść**, **Scal
    z T…**; przy porzuconym zadaniu **Przywróć** i **Zostaw porzucone**. Zadanie bez propozycji: „Bez propozycji –
    oceń z agentem albo zdecyduj od razu.”;
  - **kilka naraz:** zaznaczone zadania (**Co z zaznaczonymi**) i **Wszystko wg propozycji** z potwierdzeniem
    „Wykonać propozycje dla 5 zadań? … · Pominięte: 1.” Zadanie człowieka i zadanie bez propozycji zostają pominięte.
    Zaznaczać można tylko w jednej grupie (sprzeczności, hipotezy albo zadania do ponownej oceny);
  - **zadanie człowieka** ma etykietę „zadanie człowieka – zostaje w kolejce”; jego porzucenie pyta: „Porzucić
    zadanie człowieka T…? Zniknie też z kolejki.”;
  - każdą decyzję można cofnąć (**Cofnij**); gdy zadania w międzyczasie się zmieniły: „Nie da się już cofnąć:
    zadania zmieniły się w międzyczasie.” O zadaniu, nad którym agent właśnie pracuje, decyduje się, gdy skończy.
- **Oceń ponownie z agentem** z szacunkiem („ok. 3–7 min”) tworzy przebieg agenta. Gdy w terminalu badania nic nie
  trwa, uruchomi go od razu tam („Ocena uruchamia się w terminalu badania…”); inaczej przebieg czeka („Ocena czeka
  na start…”), a **Uruchom teraz** uruchomi go w terminalu badania. W trakcie przebiegu „Ocenianie: 2 z 5” (przy
  zadaniu „Agent właśnie je ocenia…”) i **Zatrzymaj**; ponowna ocena, którą badanie uruchomiło samo, „Badanie ocenia
  samo przed dalszą pracą: 2 z 5”. Na końcu „Propozycje do 5 zadań są gotowe.” Badanie bez agenta: „to badanie nie
  ma teraz agenta”.
- **Gdy rozstrzyga agent** (aplikacja nowsza niż 3.41.0 z badaniem nowszym niż 1.46.0; kto rozstrzyga i co zawsze zostaje
  człowiekowi: [R2.2.5](R2-lines-and-queue.md#R2.2.5)):
  - do czekających, także na telefonie, liczą się tylko zadania, które czekają na człowieka; przy pozostałych jest
    „2 rozstrzygnie agent” i „Rozstrzygnie agent przy następnym uruchomieniu; zdecydować można też od razu.”;
  - propozycja, której agent nie jest pewny, ma „Agent nie ma pewności:” i powód;
  - **Rozstrzygnął agent** to zwinięta lista zaraz za grupą, od najnowszych, najwyżej 100 zadań. Nic z niej nie czeka.
    Przy każdym zadaniu jest, co się z nim stało (**zachowane**, **treść zmieniona**, **porzucone**, **scalone z T…**,
    **przywrócone**), powód agenta i dzień; przy zmienionej treści także zmiana słów;
  - **Cofnij** zwraca zadanie do **Zadania do ponownej oceny** z propozycją agenta i etykietą „decyzja agenta cofnięta –
    rozstrzyga człowiek”. Gdy zadanie od tego czasu się zmieniło: „Nie da się już cofnąć: zadanie zmieniło się od tego
    czasu.”
- **Gdzie indziej w aplikacji:**
  - **Kolejka** powie „Poza kolejką do ponownej oceny: 5” z **Pokaż ›**; zadanie człowieka, które w kolejce zostaje,
    ma etykietę **do oceny**;
  - **Tabela:** dymek osoby wypisze jej zadania do ponownej oceny z etykietą **do oceny** i **Oceń ›**;
  - karta rozstrzygniętej hipotezy: „Rozstrzygnięcie oznaczyło 3 zadania do ponownej oceny ›” otworzy grupę;
  - **telefon i inne urządzenia:** grupa **Do oceny** w **Czeka** z **Wszystko wg propozycji** i opcjami przy
    zadaniach; przebieg agenta tylko na komputerze („Ocena z agentem działa na komputerze z badaniem.”).
- **Granice:** z badaniem do 1.46.0 rozstrzyga tylko człowiek, a agent tylko proponuje. Aplikacja starsza niż 3.39.0 dostanie tylko pozycję
  z poleceniem do terminala. Badanie starsze niż 1.44.0 zadań nie oznacza i grupy nie ma. W Archiwum Strom grupy nie
  ma.
- **Obsługa:** aplikacja: **Czeka na załatwienie** → **Zadania do ponownej oceny**; terminal: **Co czeka**,
  `strom task review` ([R2.2.5](R2-lines-and-queue.md#R2.2.5)).
- **Obowiązuje od:** badanie 1.44.0 z aplikacją 3.39.0; **Rozstrzygnął agent** badanie nowsze niż 1.46.0 z aplikacją
  nowszą niż 3.41.0

<!-- zdroj (rozhodl agent): app:b2a8e554 src/ui/review-waiting-ui.ts (reviewTodoCount, reviewDecidedOf, reviewDecidedRow, reviewDecidedUndo), strings.ts research.reconsider.sumAgent, byAgentNext, unsure, returned, decided.* · research:6a3a7d2f src/core/taskreview.ts DECIDED_MAX 100, forPerson · dirigent:spec/194 K6.6 -->
<!-- zdroj: research:14b7bc31 src/core/waiting.ts (W-review, wait.group.review, section decide; ne v archivu; APP_READS_REVIEW) · assets/lang/cs.json review.waiting · app:af618ee2, 3399dcde, a7bedeb3, 7231e600, 3a4d8971, fc5d2c76, 1dfba24f src/ui/review-waiting-ui.ts (volby podle návrhu :1070–1088, Vše podle návrhu, askHuman), src/ui/table-view/table-research-bubble.ts (reconsider), src/ui/person-research-ui.ts cardLine, src/ui/phone-research-ui.ts, src/ui/phone-review.ts · strings.ts research.reconsider.*, decideOneGroup · CHANGELOG.cs.md 3.39.0 „Odpověď na úkol a úkoly k přehodnocení v aplikaci“ -->

<a id="R6.4"></a>
## R6.4 Grupy i kolejność

Każda pozycja należy do grupy według miejsca, gdzie się ją załatwia: archiwum, urząd, rodzina, internet lub inne.
Pozycje jednej grupy trzymają się razem w miejscu swojej pierwszej pozycji, aby można je było załatwić jedną
wiadomością.

- **Granice:** kolejność wyznaczają te klucze, każdy następny tylko przy równości poprzednich:
  1. **Do załatwienia** przed **Czeka na odpowiedź**; wysłane od najdawniej wysłanego;
  2. sekcja: decyzje → skany i internet → archiwa i urzędy, rodzina → inne;
  3. w decyzjach: drzewa z aplikacji i sprzeczności → zgoda archiwum → programy pobierające → łagodniejsze warunki →
     witryna do sprawdzenia → opowieści i miejsca (oraz gałęzie) → odczyt skanów;
  4. priorytet zadania, wyższy najpierw;
  5. wiek, starsze najpierw.
- Grupa zadania: adresat `--to` (urząd lub archiwum badania) → **Rodzina** → urząd z listu → archiwum lub serwer
  z adresu witryny → archiwum księgi zadania → archiwum według adresu → urząd → serwer → **Inne**. Stałe grupy:
  **Opowieści**, **Programy pobierające**, **Aplikacja Strom**, **Odczyt skanów**, **Do rozstrzygnięcia –
  sprzeczności**, **Miejsca do identyfikacji**, **Gałęzie poza liniami**.
- **Obsługa:** aplikacja: **Do załatwienia** / **Czeka na odpowiedź**, filtr **Pokaż według rodzaju** (**Decyzje**,
  **Obrazy**, **Listy** (do aplikacji 3.38.0 **Archiwa i urzędy**), **Rodzina**, **Internet**, **Inne**; od
  aplikacji 3.38.0 po kilka naraz i z miejscem i etapem, [S4.4.16](S4-research-from-the-app.md#S4.4.16)) · terminal:
  w **Co czeka** litera sekcji,
  `?` przełącza na **Czeka na odpowiedź**.
- **Dlaczego ręcznie** (aplikacja nowsza niż 3.42.0 z badaniem nowszym niż 1.47.0): przy zadaniu, które wykonuje
  człowiek, stoi w **Do załatwienia** powód „Ręcznie: …”, np. logowanie, płatny dostęp lub warunki strony
  ([S10.5.2](S10-houses.md#S10.5.2)).
- **Obowiązuje od:** badanie 1.14.0
- **Od badania 1.35.0:** badanie przy pozycji wysyła także jej księgę. Aplikacja 3.30.0 umie pogrupować pozycje według
  księgi ([S4.4.4](S4-research-from-the-app.md#S4.4.4)); w **Co czeka** jest przegląd ksiąg z największą liczbą
  zadań ([R6.8](#R6.8)).
- **Od badania 1.37.0:** przy pozycji, za którą stoją zadania, wysyła też, ile jej załatwienie pomoże
  ([R6.4.1](#R6.4.1)).
- **Od badania 1.38.0:** **Co czeka** w terminalu ma kształt pozostałych ekranów menu
  ([R1.10](R1-research-in-brief.md#R1.10)): na górze **Strom › Co czeka** i liczby („do załatwienia 3 · czeka na
  odpowiedź 1”), pod nimi wiersz **Rodzaj:** z klawiszami sekcji i liczbami (`[a] archiwa i urzędy 2  [r] rodzina
  1`), grupy jako wybory z liczbą w kolumnie, **[?]  czeka na odpowiedź N** (albo **[?]  do załatwienia N**)
  i **[k]  księgi z największą liczbą zadań N** we własnych wierszach i **[0]  Wstecz** ostatni; z filtrem
  **[0]  Bez filtra**. Grupa pokazuje drogę do siebie (**Strom › Co czeka › Matriční úřad …**, długa nazwa skrócona
  „…”) także po każdej akcji. Treść i kolejność się nie zmieniły.
- **Badanie nowsze niż 1.46.0:** w badaniu z dwiema i więcej liniami zadania poza liniami, które żadnej linii nie
  pomagają, stoją w **Co czeka** dopiero za pracą na liniach, z powodem jak w kolejce
  ([R2.3](R2-lines-and-queue.md#R2.3)). Liczą się osobno („5 + 2”). Aplikacja:
  [S4.4](S4-research-from-the-app.md#S4.4).

<!-- zdroj: research:aa7b5630 src/core/signedwait.ts BY_HAND · app:2e7b08de strings „Ručně: …“ · dirigent:spec/211 -->

<!-- zdroj: research:94e3711c src/core/waiting.ts offLines, waitingCounts, ordered, src/core/offline.ts waitStanding, ui.waiting.split.offline -->
<!-- zdroj: research:src/core/waiting.ts:73 SECTION_RANK, :75 DECIDE_RANK, :468 together, :478-492 ordered · src/core/waitkind.ts:238 waitGroupOf · assets/lang/cs.json:2313-2320 wait.group.* (:2359) · src/cli/menu-waiting.ts:205-232 · app:strings.ts:11958 waitingFilterLabel · 1.38.0: research:0a1e3780, ccb2942f, 99d46a56 src/cli/menu-waiting.ts, src/cli/screen.ts listLines, crumbLine · cs.json ui.wait.kinds, ui.wait.f.sent, ui.wait.f.todo, ui.wait.f.back, ui.wait.f.unfilter, ui.wait.c.books, ui.wait.prompt · test/fixtures/screens/waiting-cs-80.txt · dirigent:spec/144 K5 -->

<a id="R6.4.1"></a>
### R6.4.1 Co najbardziej pomoże

Do każdej pozycji, za którą stoją zadania, badanie oblicza, jak bardzo jej załatwienie rozszerzy drzewo
genealogiczne, i kilkoma słowami mówi dlaczego. Koszt pobrania nie jest ważony; liczy się tylko, o ile drzewo
urośnie. Nic nie jest czytane, wysyłane ani zapisywane.

- **Wynik:** suma części:
  - **nowe pokolenie** (+50): osoba, której dotyczy pozycja, stoi na skraju drzewa bez obojga rodziców albo jednego
    z nich, a badanie do niej zmierza (w zakresie linii, nie za jej granicą, nie przy osobie wstrzymanej, ukończonej
    ani prawdopodobnie żyjącej, nie przy rodzicu, który jest tylko nieudokumentowany). Część wymienia jedną taką
    osobę: najwyższe pokolenie w linii, potem najniższe ID;
  - **linia prosta** (+30): osoba, której dotyczy pozycja, jest przodkiem ludzi, dla których jest badanie;
  - **zadania** (+10 za każde, najwyżej 10): zadania, które załatwienie uwolni – własne i każde otwarte lub odłożone
    zadanie, które potrzebuje księgi któregoś z nich. Inne czekające zadania tej samej księgi się nie liczą; każde
    jest osobną pozycją. Mówi się o tym dopiero od dwóch zadań.
- **Powód:** części w języku badania połączone „ · ”: „nowe pokolenie: rodzice osoby Jan Horák” (albo „ojciec osoby
  …”, „matka osoby …”), „linia prosta”, „odblokuje 3 zadania”. Pozycja z jednym zadaniem i niczym więcej ma wynik
  bez powodu.
- **Granice:** pozycje bez zadań (opowieści, wysyłki, sprzeczności, miejsca, gałęzie, hipotezy, nowe brzmienia
  transkrypcji) i pozycje z wynikiem 0 wyniku nie mają. Oblicza się raz dla całego **Co czeka**.
- **Obsługa:** aplikacja: kolejność **Najbardziej pomocne** w **Czeka na załatwienie**
  ([S4.4.3](S4-research-from-the-app.md#S4.4.3)). Terminal: `strom task list --state waiting --order gain` (tylko
  ze `--state waiting`, bez `--book` i `--off-tree`).
- **Obowiązuje od:** badanie 1.37.0 (aplikacja 3.32.0)

<!-- zdroj: research:44d3f750 src/core/waitgain.ts GAIN_POINTS (generation 50, line 30, task 10), UNBLOCKS_MAX 10, waitGains (edgeReach scope in, ne proof; kinship 0; bookOfTask, bookTasks open + parked; část unblocks od n ≥ 2; bez skóre 0), gainSays · src/core/waiting.ts (gain), src/core/live.ts waiting[].gain, feature waiting.gain · src/commands/tasks.ts task list --order gain (task.order) · assets/lang/cs.json wait.gain.* · CHANGELOG.cs.md 1.37.0 „Co nejvíc pomůže“ · dirigent:spec/105 K4.1 -->

<a id="R6.5"></a>
## R6.5 Co można załatwić gdzie

Aplikacja sama zapisuje tylko fakt: zapytanie zostało wysłane, wraca do załatwienia, przyszedł plik z odpowiedzią.
Decyzje i zgody przyjmuje tylko terminal; przyciski, które ich wymagają, otwierają terminal badania na komputerze.

- **Granice:**
  - Aplikacja załatwia sama: **Wysłano** (także za grupę), **Przywróć do załatwienia**, **Dodaj plik** (tylko obrazy
    i PDF), **Treść wszystkich zapytań** i odpowiedź na pytanie o miejsce (okno **Czeka na załatwienie · Miejsca**).
  - Odnośnikiem do terminala: **Odpowiedz**, **Czat**, **Treść zapytania**, **Folder**, opowieść, zgoda archiwum.
  - Na wąskim ekranie aplikacja nie ma odnośników i podaje **odpowiedź w badaniu na komputerze**; na pytania
    o miejsca można odpowiedzieć także tam.
- **Obsługa:** terminal: **Co czeka** → grupa (**Tekst wszystkich zapytań naraz**, **Wysłano za całą grupę**,
  **Rozmowa z agentem o całej grupie**) lub pozycja.
- **Obowiązuje od:** badanie 1.14.0 (aplikacja 3.11.0). Miejsca od 1.25.0.
- **Od badania 1.37.0 (aplikacja 3.32.0):** aplikacja sama zwraca agentowi zadanie czekające na skany, z którymi
  agent poradzi sobie sam (**Spróbuj ponownie przez agenta**, także za całą grupę archiwum; [R6.7.3](#R6.7.3),
  [S4.4.14](S4-research-from-the-app.md#S4.4.14)).
- **Od badania 1.38.0 (aplikacja 3.33.0):** **Wysłano** pyta o dzień wysłania, a dzień wysłanej pozycji można
  poprawić: w aplikacji **Zmień datę wysłania**, w terminalu **Poprawić datę wysłania** ([R6.7](#R6.7)). W aplikacji
  listę można zawęzić do jednej linii lub jednej osoby ([S4.4](S4-research-from-the-app.md#S4.4)).
- **Od badania 1.42.0 (aplikacja 3.37.0):** sprzeczności ze zmian i hipotezy rozstrzyga sama aplikacja sparowana
  z badaniem, bez terminala, pojedynczo i także kilka naraz ([R5.6.2](R5-conflicts.md#R5.6.2)–[R5.6.4](R5-conflicts.md#R5.6.4)).
  Przywrócić hipotezę jako otwartą można nadal tylko w terminalu.
- **Od badania 1.42.0 (aplikacja 3.37.0):** sparowana aplikacja odpowiada także na sprawdzenie witryny
  ([R6.2.2](#R6.2.2)). Propozycję brzmienia transkrypcji otwiera z wiersza przycisk **Zdecydować przy źródle**: podgląd
  źródła z propozycją w aplikacji ([R3.4.1](R3-verification-and-citation.md#R3.4.1)), nie terminal.

<!-- zdroj 1.42.0 (ověření webu, přepis): app:5d40004f src/ui/waiting-task-ui.ts waitingProposalButton (proposal.source → showSourceViewer), src/research-link.ts waitingProposalSource · strings.ts live.waitingTask.proposalOpen · research:5d187c35 · dirigent:spec/175 K1, K2.1 -->
<!-- zdroj: research:src/core/live.ts:60-80 (POST /waiting, /group, PUT /media X-Strom-Task, POST /places/answer, /conflict 403), :2761 · src/core/waiting.ts:78-88 actionsOf · app:src/ui/research-overview-ui.ts · strings.ts:9972, :10078, :11953 · 1.38.0: research:fdfc1f26 src/core/live.ts POST /waiting {"do":"sent","at"}, /group (waiting.sentDay), src/cli/menu-waiting.ts ui.wait.a.redate · 1bc0d87c src/core/waiting.ts personsOf (waiting.persons) · app:6112d1eb src/research-waiting-write.ts waitingWrites (sentDay) · e4360924 src/research-waiting.ts WaitingScope, scopedWaiting -->

<a id="R6.6"></a>
## R6.6 Co może tylko człowiek

Odpowiedzi za człowieka agent nie napisze. Gdy polecenie zastrzeżone dla człowieka uruchomi agent, badanie pyta
człowieka w oknie systemowym albo odrzuca polecenie.

- **Granice:**
  - tylko człowiek: odpowiedź na czekające zadanie, odpowiedź na sprawdzenie witryny, zgoda archiwum, odpowiedź na
    pytanie do odczytu skanów i na pytanie o miejsce; zadania czekającego na sprawdzenie witryny agent bez odpowiedzi
    nie budzi;
  - zatwierdzenie opowieści i **Wysłano** agent wykonuje tylko na słowo człowieka; tak mówi metodyka.
- **Obsługa:** terminal: **Odpowiedz tekstem** (najwyżej 300 znaków), `strom task wake T… --answer "<tekst>"`.
- **Obowiązuje od:** badanie 1.14.0. Miejsca od 1.25.0.
- **Od badania 1.26.0:** tylko człowiek także: zatwierdzenie i odrzucenie opowieści (`strom story approve|discard`;
  agentowi badanie odrzuca też `strom story set --final`), odpowiedź na rosnącą gałąź (`strom offline answer`),
  zostawienie sprzeczności ze zmiany agentowi (`strom conflict leave`), cofnięcie i odrzucenie wysłania z aplikacji
  (`strom sync undo|discard`) oraz poprawki `strom fixes … edit-decisions|woken-waits`.
- **Od badania 1.28.0:** tylko człowiek także rozstrzyga hipotezę (`strom hypothesis decide`, także wewnątrz
  `strom batch`); agent ją tylko proponuje ([R10.3.1](R10-people-and-hypotheses.md#R10.3.1)).
- **Od badania 1.29.0:** obowiązuje to przy **Rozstrzyga człowiek**; bez zapisanego wyboru rozstrzyga AI
  ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)). Zapisać **Rozstrzyga AI** tam, gdzie zapisane jest **Rozstrzyga
  człowiek**, albo ten wybór usunąć może tylko człowiek. Tylko człowiek decyduje też, co dalej ze źródłem przeczytanym ponownie
  (`strom source reading`, [R8.8.3](R8-reading-scans.md#R8.8.3)), i o propozycji brzmienia transkrypcji, którą napisał
  lub potwierdził (`strom source proposal`, także o jej cofnięciu, [R3.4.1](R3-verification-and-citation.md#R3.4.1)).
- **Od badania 1.35.0:** tylko człowiek decyduje też, czy przejąć krótszą notatkę uczestnika z aplikacji
  (`strom sync note`, [S2.3.2](S2-edits-from-the-app.md#S2.3.2)); agent wykonuje tylko odpowiedź człowieka na to
  zadanie.
- **Od badania 1.37.0:** tylko człowiek także zwraca czekające zadanie agentowi (`strom task wake --retry`,
  [R6.7.3](#R6.7.3)): w menu **Co czeka** albo w aplikacji Strom przez most. Agentowi i poleceniu strom w sesji
  agenta badanie polecenie odrzuci.
- **Od badania 1.38.0:** tylko człowiek także odpowiada, czy wysyłka z aplikacji pochodzi z drzewa genealogicznego
  (`strom sync as-import`, [S6.10.2](S6-tree-from-another-program.md#S6.10.2)), i zamawia opowieść o domu
  (`strom house story`, [S10.14.1](S10-houses.md#S10.14.1)).
- **Od badania 1.42.0:** odpowiedź na sprawdzenie witryny człowiek daje także w aplikacji Strom sparowanej z badaniem
  ([R6.2.2](#R6.2.2)); sparowanie potwierdził kodem z okna badania. Agent nie da jej przez most: żądanie tylko
  z adresem mostu badanie odrzuca.

<!-- zdroj: research:src/commands/tasks.ts:897-970 (requireHuman :941, task.check-person :932) · src/commands/archives.ts:586-645 · src/commands/calibrate.ts:320 · src/commands/placeid.ts:343 person · assets/method/waiting.md, narrate.md:26-31 · src/cli/menu-waiting.ts:45 ANSWER_MAX · 1.26.0: userOnly u story approve/discard, offline answer, conflict leave, sync undo/discard (commity 4683a22d, 1189532f, 942c56f9), fixes.ts edit-decisions/woken-waits (person at the terminal) · 1.28.0: analysis.ts hypothesis decide (person), batch.ts def.person (commit 9b12256a) · 1.29.0: setup.ts syncDecisions hypotheses.decide (requireHuman), config.ts hypothesesDecide výchozí agent; strom help source reading („The person's alone … an agent never decides it“), strom help source proposal („Only the person decides it“) · 1.35.0: research:fb94435f src/commands/sync.ts sync note (person, agentMay s odpovědí), src/core/shorternote.ts decideShorterNote (shorter.person) · 1.38.0: research:src/cli/help.ts HUMAN_COMMANDS „sync as-import“, src/commands/sync.ts sync as-import person („never an agent“), src/commands/house.ts house story person, src/cli/main.ts:310 requireHuman -->

<a id="R6.7"></a>
## R6.7 Wysłano, odpowiedź i powrót do kolejki

List, zapytanie do rodziny lub inne zapytanie po wysłaniu przechodzi do **Czeka na odpowiedź**. Odpowiedź przywraca
zadanie do kolejki, a agent przetwarza ją przy następnej pracy.

- **Granice:** **Wysłano** można tylko przy czekającym zadaniu rodzaju list, rodzina lub inne. Po 30 dniach bez
  odpowiedzi terminal podaje **bez odpowiedzi ponad 30 dni**.
- **Obsługa:** aplikacja: **Wysłano**, **Przywróć do załatwienia** · terminal: **Wysłano**, `strom task sent T…`,
  cofnięcie `--undo`.
- **Obowiązuje od:** badanie 1.14.0
- **Od badania 1.38.0:** dzień, w którym zapytanie wyszło:
  - `strom task sent T… --date 2026-11-24` zapisuje podany dzień. Dzień musi być w kalendarzu i nie może dopiero
    nadejść; dzień sprzed początku czekania przechodzi. `--date` razem z `--undo` badanie odrzuca;
  - przy zadaniu już wysłanym `--date` poprawia dzień, a zadanie czeka dalej. Wynik podaje dzień poprzedni i polecenie
    cofnięcia, np. „T0003 sent on 2026-11-24 (was 2026-11-28) — back: strom task sent T0003 --date 2026-11-28”. Ten
    sam dzień ponownie niczego nie zmienia;
  - podany dzień jest tym samym dniem na każdym zegarze. Wysłanie zapisane bez podanego dnia liczy się jako dzień
    według kalendarza tego komputera;
  - jak długo zadanie czeka, liczy się w dniach kalendarza tego komputera, nie w 24 godzinach. **bez odpowiedzi
    ponad 30 dni** pojawia się 31. dnia po dniu wysłania;
  - menu **Co czeka**: po **Wysłano** i potwierdzeniu pyta „Dzień wysłania (Enter = dziś; np. 24. 11. 2026 lub
    2026-11-24)”. Przyjmuje dzień z kropkami (bez roku to bieżący rok) i postać 2026-11-24; 0 wraca i niczego nie
    zapisuje. Dzień, którego nie ma w kalendarzu albo który dopiero nadejdzie, menu podaje i pyta ponownie.
    **Wysłano za całą grupę** pyta raz i daje wszystkim pozycjom grupy ten sam dzień;
  - wysłana pozycja ma w menu wybór **Poprawić datę wysłania** („Rzeczywisty dzień wysłania …”; Enter lub 0 wraca);
  - odnośnik z aplikacji do terminala nie pyta o dzień i zapisuje dzisiejszy, jak dotąd.
- **Od aplikacji 3.33.0 z badaniem 1.38.0:** **Wysłano** w aplikacji otwiera pod przyciskiem małe okienko **Dzień
  wysłania** z dzisiejszym dniem. Dnia w przyszłości wybrać nie można („Ten dzień dopiero nadejdzie.”). **Zapisz**
  (lub Enter) zapisuje; **Anuluj**, Escape lub kliknięcie poza okienkiem je zamyka. Przy grupie okienko podaje, ilu
  pozycjom dzień przypada („Jeden dzień dla 3 pozycji”). Powiadomienie podaje dzień, który zapisało badanie
  („Zapisano jako wysłane 24.11”, z **Cofnij**):
  - wysłana pozycja ma po **Przywróć do załatwienia** akcję **Zmień datę wysłania**: to samo okienko z dotychczasowym
    dniem. Powiadomienie „Data wysłania zmieniona na 24.11” ma **Cofnij**, które zapisuje z powrotem dzień
    poprzedni;
  - dzień bieżącego roku jest bez roku, dzień innego roku w całości;
  - dzień, którego badanie nie przyjmie: „Nie zapisano: badanie nie przyjmuje tego dnia (nie ma go w kalendarzu albo
    dopiero nadejdzie).”;
  - na telefonie tak samo;
  - z badaniem, które dnia nie przyjmuje, **Wysłano** zapisuje dzisiejszy dzień jak dotąd, a **Zmień datę wysłania**
    nie ma.

<!-- zdroj: research:src/commands/tasks.ts:1053-1118 task sent (task.not-waiting, task.not-sendable) · src/core/waitkind.ts:23 SENDABLE · src/cli/menu-waiting.ts:49 NO_REPLY_DAYS, :126 · 1.38.0: research:fdfc1f26 src/core/waitkind.ts sentOn (poledne UTC), sentDay, localDay, daysFrom, givenSentDay · src/commands/tasks.ts task sent --date (--undo s --date odmítnuto; op task.sent.date, „(was …) — back: strom task sent T… --date …“, „already — nothing changed“) · src/cli/menu-links.ts typedDay, askSentDay (Enter dnes, 0 zpět, ui.wait.day.bad), waitingDo (odkaz bez dotazu) · src/cli/menu-waiting.ts sentWords (days > NO_REPLY_DAYS), skupina (ui.wait.group.sent.on.done), ui.wait.a.redate, ui.wait.redate.day, ui.wait.redate.done · assets/lang/cs.json ui.wait.sent.day, ui.wait.sent.on.done · 79b5e917 test/cli menu Co čeká na pevných hodinách · strom help task sent · app:6112d1eb, 0c9d69b8 src/research-waiting-write.ts waitingWrites (waiting.sent + waiting.sentDay), src/ui/waiting-sent-day.ts (dnešek, max dnes, Enter, Escape, klik mimo), src/ui/research-waiting-write-ui.ts askWaitingSentDay, markWaitingSent (sentToast, undo), changeWaitingSentDay (sentDayChangedToast, undo s předchozím dnem), markWaitingGroupSent (groupSentToast), waitingDayShown · src/ui/phone-research-ui.ts · strings.ts live.waitingWrite.sentDayTitle, sentDayGroup, sentDaySave, sentDayCancel, sentDayFuture, changeSentDay, sentDayChangedToast, sentToast, groupSentToast, badDate -->

<a id="R6.7.1"></a>
### R6.7.1 Odpowiedź plikiem lub słowami

- **Plikiem:** pliki stają się materiałami osób zadania, a zadanie wraca do kolejki. Zadanie przyjęcia materiałów nie
  powstaje. Pliku nie można dodać do zadania, które nie czeka, czeka na sprawdzenie witryny lub na zgodę archiwum.
- **Słowami:** odpowiedź zapisuje się przy zadaniu razem z pytaniem, a zadanie wraca do kolejki. `intake --text`
  z `--answers` badanie odrzuca: odpowiedź słowami należy tylko do człowieka.
- **Obsługa:** aplikacja: **Dodaj plik** · terminal: **Dodaj plik**, **Odpowiedz tekstem**;
  `strom intake <plik> --answers T…`, `strom task wake T… --answer "<tekst>"`.
- **Obowiązuje od:** badanie 1.3.0 (słowami). Plikiem od 1.14.0.
- **Od badania 1.44.0 (aplikacja 3.39.0):** odpowiedź słowami można dać także z aplikacji, z plikami: pliki idą przed
  tekstem, a zadanie czeka dalej, dopóki nie przyjdzie tekst. Zadanie z odpowiedzią idzie w kolejce pierwsze,
  a odpowiedź można do przejęcia przez agenta poprawić lub wycofać ([R6.7.4](#R6.7.4),
  [S4.4.18](S4-research-from-the-app.md#S4.4.18)).

<!-- zdroj: research:src/commands/intake.ts:164-205 (--answers) · src/core/taskfiles.ts fileRefused · src/commands/tasks.ts:969 answers · src/core/live.ts PUT /media X-Strom-Task -->

<a id="R6.7.2"></a>
### R6.7.2 Kiedy zadanie wraca samo i odłożenie

- Zadanie wraca samo, gdy do badania zapisze się skany księgi, na którą czeka lub którą wymienia, albo gdy archiwum
  dostanie decyzję ([R6.3.1](#R6.3.1)).
- Zadania odłożonego nie ma na liście ani w kolejce. Z datą `--until` wraca samo, otwarte jest już w tym dniu. Bez daty
  czeka, aż ktoś je obudzi. Odłożenie wymaga powodu.
- **Obsługa:** terminal: `strom task park T… --reason "<dlaczego>" --until RRRR-MM-DD`, cofnięcie `strom task wake T…`.
  Aplikacja: sekcja **Kolejka**, **Odłóż** (odnośnik do terminala, bez daty); od aplikacji 3.35.0 z badaniem 1.40.0
  **Odłóż**, **Porzuć** i **Przywróć** bezpośrednio, bez terminala, także z urządzenia
  ([S4.2](S4-research-from-the-app.md#S4.2)). Bez powodu badanie napisze go samo, w języku badania. Zadanie odłożone
  z powodu decyzji o archiwum przywróci tylko ta decyzja na komputerze.
- **Obowiązuje od:** badanie 1.0.0. Powrót po skanach od 1.15.0, po decyzji archiwum od 1.14.0.
- **Od badania 1.26.0:**
  - skany przywracają tylko zadanie, które czeka na skany właśnie tej księgi. Zadania czekającego na sprawdzenie
    witryny przez człowieka nie przywracają nigdy. List, zapytanie do rodziny lub internet przywraca tylko księga, na
    którą zadanie czeka, a nie księga, w której tylko pracuje;
  - od badania 1.27.0 zadanie czekające na internet (`--kind web`) przywraca także jedyna księga, w której pracuje:
    zapisane tam skany są tym, na co czekało. List i zapytanie do rodziny nadal tylko księga, na którą czekają;
  - od badania 1.35.0 zadanie czekające na internet przywraca zamiast jedynej księgi, w której pracuje, księga, pod
    którą czeka ([R6.8.4](#R6.8.4)). Zadanie, które czeka bez księgi, przywraca tylko księga, którą wymienia;
  - zadania, które skany przywróciły wcześniej niesłusznie, przywraca do czekania poprawka `strom fixes show|run|undo
    woken-waits`: zadanie czeka jak przedtem, także z wysłaniem. Zadanie, nad którym w międzyczasie pracowano,
    zostaje. Poprawkę uruchamia tylko człowiek w terminalu, w Archiwum Strom jej nie ma. Dopóki nie zostanie
    wykonana, `strom check` zwraca uwagę na takie zadania.
- **Od badania 1.49.0:** to, co akurat się nie udaje, strom odkłada sam i sam też przywraca; daty się nie podaje
  ([R6.7.5](#R6.7.5)).

<!-- zdroj 1.49.0: research:d45b142a src/core/putoff.ts -->
<!-- zdroj: research:src/commands/media.ts:135-170 wakeWaiting (1.26.0: awaits jen ta kniha, check nikdy, letter/family/web jen waitingOn; 1.27.0: web i singleBook) · src/commands/fixes.ts:835 woken-waits (commit 740e1893) · src/core/archivewait.ts:188 wakeForArchive · src/commands/tasks.ts:880-895 task park · src/core/queue.ts:112 effectiveState · app:src/ui/research-ui.ts:3473-3500 -->

<a id="R6.7.3"></a>
### R6.7.3 Zwrócić agentowi

Zadanie, które czeka na skany archiwum dostępnego tylko przez przeglądarkę, człowiek zwraca agentowi, gdy przeszkoda
przeglądarki minęła (na przykład zezwolono na pobieranie albo podłączono rozszerzenie). Nic nie zapisuje się jako
odpowiedź człowieka, a zadanie trafia od razu na początek kolejki.

- **Których zadań dotyczy:** tylko czekania na skany, z którymi agent poradzi sobie sam:
  - przeglądarka agenta wstrzymała pobieranie ze strony archiwum (w profilu, w którym agent pracuje, brakuje zgody
    na pobieranie wielu plików);
  - zapisywanie przez przeglądarkę agenta zatrzymało się, bo sesja agenta zakończyła się w połowie;
  - skany do zapisania ręcznie z księgi, do której przeglądarka agenta ma dostęp: archiwum tylko przez przeglądarkę
    ze zgodą **przez przeglądarkę** ([R9.2](R9-archives.md#R9.2)) albo konektor, którego skany idą przez
    przeglądarkę;
  - strona w przeglądarce archiwum, której `strom media save` nie zna (dziś ARON Morawskiego Archiwum Krajowego,
    `www.mza.cz/aron/…`), tylko ze zgodą **przez przeglądarkę**: agent tylko odczytuje skany z ekranu, żaden się nie
    zapisuje;
  - od badania 1.39.0 zadanie, które czeka na przeglądarkę agenta, bo żadna nie była połączona (`--browser none`,
    [R6.2.3](#R6.2.3)); powód „przeglądarka agenta – po połączeniu praca idzie dalej”. Zadanie, które czeka na wybór
    przeglądarki, przywraca tylko odpowiedź człowieka;
  - od badania 1.39.0 witryna do obejrzenia, sprawdzenie strony (`--check`) i oczekiwanie **inne** przy archiwum, do
    którego przeglądarka agenta ma dostęp (zgoda **przez przeglądarkę**), także zapisane wcześniej: to, co robiłby
    tam człowiek, robi przeglądarka agenta (zapisuje lub odczytuje skany, znajduje wolumin i jego odnośnik).
    Oczekiwanie **inne** tylko według adresu, który samo podaje, nie według archiwum swojej księgi. Zwrócone
    sprawdzenie strony nie zapisuje odpowiedzi człowieka;
  - od badania 1.39.0 oczekiwanie **inne** przy księdze z odłożonymi plikami innego skanu: o nich rozstrzyga agent sam
    ([R9.5.1](R9-archives.md#R9.5.1)).
- **Nigdy:** list, zapytanie do rodziny, zgoda archiwum, wysłane zapytanie, propozycja transkrypcji, archiwum tylko
  ręcznie, skany lub strony, do których przeglądarka agenta nie ma dostępu (logowanie, archiwum bez zgody **przez
  przeglądarkę**, ścieżka, od której lista stroma trzyma z dala wszystkie automatyczne narzędzia), i nic w badaniu,
  które służy jako archiwum. Sprawdzenie strony należało tu do badania 1.38.0.
- **Dlaczego czeka teraz:** przy takim zadaniu badanie podaje powód obecnego czekania, nie tekst zapisany wcześniej:
  wstrzymane pobieranie (ze stroną archiwum), zatrzymane zapisywanie, przeglądarka agenta sięga teraz do archiwum,
  rozszerzenie Claude in Chrome nie jest podłączone w żadnej przeglądarce, od badania 1.39.0 „przeglądarka agenta
  sięga teraz do … – sama tam zajrzy” (internet, sprawdzenie strony, inne) i „odłożone pliki księgi B… (n) – który
  jest skanem, rozstrzyga teraz sam agent”, albo strom nie pilnuje przeglądarki agenta
  badania (inny agent niż Claude Code, Codex bez potwierdzonego hooka stroma lub bez skilla wtyczki przeglądarki; [R9.4.3](R9-archives.md#R9.4.3)). Zadanie już raz zwrócone, które znów czeka, kończy się „ponowiono 18:40,
  znów wstrzymane” (albo „znów czeka”); czas starszy niż dzisiejszy jest z dniem. Badanie podaje też liczbę skanów,
  których zadaniu brakuje, gdy ją zna.
- **Co robi zwrot:**
  - zadanie jest znów otwarte i w kolejce trafia od razu na początek, jak wybór **od razu**
    ([R2.2](R2-lines-and-queue.md#R2.2)); kilka zwróconych naraz idzie między sobą w kolejności kolejki. Wcześniejsze
    sesje nad zadaniem nie liczą się mu w kolejce (liczą się tylko sesje od zwrotu) i nie czeka za pracą, którą da się
    zrobić od razu, z powodu skanów, które pobierałby człowiek;
  - do zadania dochodzi notatka „zwrócone agentowi z Co czeka; czekało na: …” (z aplikacji „… z Co czeka
    w aplikacji Strom; …”), żeby agent wiedział, czego brakowało. Odpowiedź człowieka się nie zapisuje;
  - to, co przeglądarka agenta miała dla zadania zapisać i nie zapisała, zostaje odrzucone; następna sesja zapisze to
    od nowa;
  - nic się nie uruchamia ani nie płaci: zadanie weźmie trwające badanie (`strom run`), w przeciwnym razie czeka
    pierwsze w kolejce na następne uruchomienie;
  - od badania 1.39.0 zadanie, którego zapisywanie przez przeglądarkę agenta zatrzymał koniec sesji, zwraca samo
    badanie, bez człowieka: na początku następnej sesji agenta (`strom session start`, `strom run`), gdy nic nie jest
    wstrzymane i zadania nie trzyma żadna otwarta sesja. Zadanie trafia od razu na początek kolejki z notatką
    „z powrotem do agenta: sesja, która zapisywała jego skany przez przeglądarkę, skończyła się w połowie – zapisze
    je następna” i liczy się do limitu 3× w ciągu 24 godzin.
- **Granice:**
  - jedno zadanie najwyżej 3× w ciągu 24 godzin. Potem badanie mówi, od kiedy znów można; gdy przyczyna trwa,
    zadanie znów trafia do **Co czeka** i nie krąży;
  - kilka zadań wraca wszystkie albo żadne: jedno, którego nie da się zwrócić, zatrzymuje cały zwrot i nic się nie
    zapisuje;
  - zwraca tylko człowiek: w terminalu (menu **Co czeka**) albo w aplikacji Strom przez most. Agentowi i poleceniu
    strom w sesji agenta badanie polecenie odrzuci ([R6.6](#R6.6));
  - zadanie, którego czekanie w międzyczasie się zmieniło, z aplikacji nie wróci (badanie odmówi i nic nie zapisze).
- **Obsługa:** terminal: **Co czeka** → pozycja: wiersz **teraz: …** i ostatni wybór **Zwrócić agentowi (N skanów)**
  (bez znanej liczby **Zwrócić agentowi**); po zwrocie „✓ Zwrócone agentowi, od razu w kolejce: weźmie je trwające
  badanie, inaczej następne uruchomienie.” Po limicie zamiast wyboru „W ciągu doby zwrócone agentowi już 3× –
  ponownie od …”. W grupie archiwum z co najmniej dwoma takimi zadaniami **Zwrócić agentowi wszystko (N zadań,
  M skanów)**. Polecenie: `strom task wake T… [T…] --retry`. Aplikacja: **Spróbuj ponownie przez agenta**
  ([S4.4.14](S4-research-from-the-app.md#S4.4.14)).
- **Obowiązuje od:** badanie 1.37.0 (aplikacja 3.32.0)
- **Od badania 1.49.0:** zatrzymane pobieranie i niepołączoną przeglądarkę strom najpierw kilka razy próbuje sam
  ([R6.7.5](#R6.7.5)); człowiek zwraca zadanie, gdy nie chce czekać. Jeśli zwróci jedno z zadań, które czekają na to samo
  (przeglądarkę albo to samo archiwum), wracają wszystkie, a próby liczą się od początku.

<!-- zdroj 1.49.0: research:26546d8e, e5c059de src/core/putaside.ts, src/commands/tasks.ts -->
<!-- zdroj: research:9d626062 src/core/retry.ts retryOf (held, stopped, screen jen se svolením permitted, ruční awaits jen bookBrowserArchive permitted nebo viaConnector; ne letter/family/check/permission, proposal, awaitsCheck, waitPhaseOf ≠ todo, actsAsArchive), RETRY_MAX 3, RETRY_WINDOW_MS 24 h, when (HH:MM dnes, jinak humanWhen) · src/commands/tasks.ts retryWake (task.retry-answer, task.retry-person: isAgent nebo STROM_SESSION bez STROM_FOR_APP, task.not-waiting, task.changed --expect, task.retry-not, task.retry-limit; vše nebo nic pod zámkem; stateChange open, queueAt {do: next, at} stejný čas, retried {at, by, givenIn app, times}, poznámka retry.note/retry.note.app, saves bez taken zahozené) · src/core/queue.ts rankTasks (tried jen sezení po retried.at; returned → ne lacksImages/blocked) · src/cli/menu-waiting.ts (ui.wait.d.retry, ui.wait.a.retry, ui.wait.retry.until, ui.wait.retry.done, skupina back.length ≥ 2 ui.wait.group.retry) · assets/lang/cs.json retry.* · assets/archives.json mza.cz screenOnly /aron/ · src/core/live.ts POST /waiting/<T…> a /group/<key> {"do":"retry"}, feature waiting.retry · strom help task wake · CHANGELOG.cs.md 1.37.0 · dirigent:spec/089 K1.1–K1.5, K1.2b, K2.1, K3.1 · 1.39.0: research:c696ed2e src/core/retry.ts retryOf (kind letter/family/permission → nic; web/check/other bez awaits u bookBrowserArchive permitted → retry.web, jinak stav prohlížeče; other jen ownUrlOf; aside → retry.aside), resumeStoppedSaves (stopped bez held, heldTasks, retryLimit; open, queueAt next, retried, retry.note.resumed; neuložené SaveRecord zahozeny) · src/commands/session.ts resumeStopped (session start, strom run) · src/core/browserhelp.ts bookBrowserArchive (cesta z knownDisallow) · src/commands/tasks.ts retryWake (task.retry-not: „a letter, the family, an archive's permission, a request sent, a site or images its browser may not go to“), help task wake --retry · assets/lang/cs.json retry.web, retry.aside, retry.note.resumed · commits 165dd211, 9cdc7b7e · CHANGELOG.cs.md 1.39.0 (Zpět agentovi i víc z „Co čeká“) · dirigent:spec/089 K1.6–K1.9 -->

<a id="R6.7.4"></a>
### R6.7.4 Odpowiedź pierwsza w kolejce, poprawa i wycofanie: `strom task answer`

Odpowiedź człowieka czeka przy zadaniu na następną sesję agenta. Do tego czasu człowiek może ją poprawić lub wycofać.

- **Pierwsza w kolejce:** `strom task wake T… --answer "…" --first` stawia zadanie z odpowiedzią na początku kolejki
  jak „zrób jako następne” człowieka (za zadaniami, które przesunął do przodu wcześniej). Odpowiedź z aplikacji idzie
  tak zawsze.
- **Odpowiedziano:** `strom task show` pisze „answered”, `strom task list` oznacza zadanie.
- **Poprawa:** `strom task answer T… --edit "<tekst>"` zapisuje odpowiedź od nowa (najwyżej 4000 znaków); zadanie
  zostaje w kolejce na swoim miejscu.
- **Wycofanie:** `--undo` przywraca zadanie do czekania, tak jak czekało przed odpowiedzią (na co czekało, wysłana
  prośba i jej dzień); miejsce z przodu kolejki, które dała odpowiedź, znika.
- **Granice:**
  - gdy tylko sesja przejmie zadanie (nawet jeśli je potem zwróci), badanie odrzuci poprawę i wycofanie;
  - odpowiedź z czasu, gdy badanie nie przechowywało czekania, i wybór przeglądarki agenta można tylko poprawić, nie
    wycofać;
  - `--expect <at>`: tylko gdy odpowiedź jest wciąż tą, którą wtedy dano; inaczej odrzucone;
  - tylko człowiek: jego terminal lub most aplikacji Strom, nigdy agent.
- **Obsługa:** terminal: `strom task answer T… --edit "…"`, `strom task answer T… --undo`; aplikacja: **Kolejka**
  › **Edytuj odpowiedź**, **Cofnij** ([S4.4.18](S4-research-from-the-app.md#S4.4.18)).
- **Obowiązuje od:** badanie 1.44.0
- **Od badania 1.45.0:** aplikacja Strom i telefon przed edycją wczytują całe brzmienie odpowiedzi, nie tylko
  początek pokazany w kolejce ([S4.4.18](S4-research-from-the-app.md#S4.4.18)).

<!-- zdroj 1.45.0: research:1df9c09a GET tasks/<T…>/answer, feature waiting.answer.whole, c6ca1109 i brána zařízení · CHANGELOG.cs.md 1.45.0 „Celá odpověď“ -->
<!-- zdroj: strom help task answer, strom help task wake (--first) · research 1.44.0 CHANGELOG.cs.md „Odpovědi z aplikace Strom“ (research:4bb83f65) · dirigent:spec/185 -->

<a id="R6.7.5"></a>
### R6.7.5 Co akurat się nie udaje, jest próbowane ponownie samo

Gdy zadaniu przeszkadza coś, co może naprawić się samo, strom odkłada je i później sam próbuje ponownie. Człowieka pyta
dopiero, gdy nie udała się także ostatnia próba.

| Co akurat się nie udaje | Kiedy zadanie zostaje odłożone | Co przywraca je wcześniej | Pytanie po ostatniej próbie |
|---|---|---|---|
| skany nie zapisały się przez przeglądarkę agenta | od razu, gdy przeglądarka zatrzymała pliki; gdy zapisywanie w ogóle się nie zaczęło, zadanie za pierwszym razem od razu wraca na swoją kolej, a odłożone zostaje dopiero za drugim | ręczne zapisanie skanów | zezwolić na pobieranie albo zapisać skany ręcznie |
| żadna przeglądarka agenta nie jest połączona | po `strom task wait T… --browser none` | przeglądarka agenta otworzy stronę w tym badaniu | połączyć przeglądarkę |
| archiwum albo katalog nie odpowiada | po dwóch sesjach, które nic nie zapisały, albo gdy agent odnotuje to przy zadaniu | archiwum znów odpowie | co dalej z archiwum |

- **Pilnuje kod:**
  - ponowna próba następuje po 1 godzinie, potem po 6 i po 24 godzinach; każdy czas liczy się od poprzedniej próby. Pytanie
    pojawia się więc najwcześniej po czwartej próbie i po ponad dobie. Czasy zmienia ustawienie `browser.again`, które
    obowiązuje dla wszystkich trzech wierszy tabeli;
  - jedno zadanie próbuje za wszystkie: niepołączona przeglądarka ma jeden zegar dla całego badania, archiwum jeden dla
    wszystkich swoich zadań. Gdy uda się jednemu, od razu wracają wszystkie;
  - pytanie też jest wtedy tylko jedno. Przy przeglądarce pozostałe zadania zostają odłożone, a jedno z nich próbuje dalej,
    bez innego ustawienia raz na dobę;
  - już jeden zapisany skan albo sesja, która coś zapisała, zaczyna liczenie od nowa.
- **O co strom pyta od razu:** logowanie, sprawdzenie, czy przy komputerze jest człowiek, płatny dostęp, odmowa, zgoda
  archiwum, list i wybór spośród kilku połączonych przeglądarek. Tego czekanie nie naprawi.
- **Tymczasem ręcznie:** niezapisane skany można zapisać także wcześniej. `strom task show` podaje stronę i folder,
  a aplikacja ma obok czasu następnej próby **Zapisz ręcznie**. Po zapisaniu zadanie jest znów w kolejce.
- **Granice:** odłożonego zadania nie ma w kolejce ani w **Co czeka**. Powód i czas następnej próby są przy nim w terminalu
  i w aplikacji. Gdy czas minie, a badanie nie działa, próba nastąpi przy następnym uruchomieniu.
- **Obsługa:** terminal: `strom config set browser.again "1h 6h 24h"` (od 1 do 10 czasów, każdy od 5 minut do 30 dni), `auto`
  przywraca wartość domyślną; `strom task show T…`; `strom task park T… --down <adres> --reason "<dlaczego>"` (archiwum nie
  odpowiada, zapisuje agent). Aplikacja: **Zapisz ręcznie** przy odłożonym zadaniu w kolejce, w gałęzi i przy materiale
  ([S4.2](S4-research-from-the-app.md#S4.2)).
- **Obowiązuje od:** badanie 1.49.0; **Zapisz ręcznie** aplikacja 3.44.0

<!-- zdroj: research:43ad920c, c1e80a1b, b3ee2b79, d45b142a, 26546d8e, e5c059de, 2c16c1b1 src/core/putoff.ts, src/core/putaside.ts, src/core/saveagain.ts, src/core/config.ts DEFAULT_SAVE_AGAIN, parseSaveAgain · src/commands/tasks.ts park --down · cs.json browser.later*, browser.none.later, archive.silent.later · app:ee3dfac70, 5c16e678a, 79e621d18 strings.ts live.laterByHand, laterAt, laterNextRun -->

<a id="R6.8"></a>
## R6.8 Księgi z największą liczbą zadań

Badanie oblicza, których ksiąg potrzebuje najwięcej jego zadań. Jedno ręczne pobranie księgi służy wtedy wszystkim
jej zadaniom naraz. To propozycja, a nie pozycja, która czeka: do liczby **Czeka: N** się nie wlicza, a bez pobrania
agent czyta księgę dalej online.

- **Pilnuje kod:**
  - liczą się zadania otwarte (także rozpoczęte), odłożone i czekające. Księga zadania to księga (B…), którą zadanie
    wymienia w tym, gdzie pracuje, księga, na której skany czeka, a przy czekającym zadaniu księga, którą dał mu
    agent (`--book`, [R6.8.4](#R6.8.4)). Zadanie, które księgi nie wymienia, się nie liczy i księga nie jest mu
    dopowiadana: liczby są dolną granicą, nie szacunkiem;
  - księga scalona z inną liczy się jako ta druga, księga wycofana jako żadna;
  - kolejność: najwięcej zadań, przy równości najwięcej czekających, potem numer księgi;
  - przy księdze: archiwum, lata, dostęp, ile zadań jej potrzebuje (w tym czekające i odłożone), skany łącznie, na
    dysku i brakujące (łącznie i brakujące tylko tam, gdzie katalog zna liczbę skanów), potrzebne skany, których
    jeszcze nie ma na dysku (numery, na które czekają jej czekające zadania), folder w folderze współdzielonym i adres
    księgi;
  - księga zostaje **zaproponowana** do pobrania, gdy potrzebuje jej co najmniej `books.minTasks` zadań (domyślnie 5,
    [R6.8.3](#R6.8.3)), dostęp jest wolny lub z logowaniem (`online-free`, `online-login`), nie jest cała na dysku
    i jest co zaproponować: cała księga tam, gdzie pozwalają na to warunki archiwum, w przeciwnym razie potrzebne
    skany, których jeszcze nie ma na dysku ([R6.8.1](#R6.8.1)). Księga, z której warunki nie pozwalają pobrać
    niczego, nie zostaje zaproponowana nigdy;
  - Archiwum Strom ksiąg nie proponuje ([R7.8](R7-when-the-agent-works.md#R7.8)).
- **Agent przy zadaniu:** na początku zadania agent dowiaduje się, które kolejne zadania potrzebują tej samej księgi,
  aby wykonał je razem: w briefie przy księdze i w `strom task show` wiersz „the same book is needed by N more tasks:
  …”. Najpierw otwarte, potem czekające i odłożone, najwyżej 10 numerów zadań, reszta liczbą.
- **Obsługa:** terminal:
  - `strom task books`: proponowane księgi; `--min <n>` inna granica tylko dla tego wypisu (1–999), `--all` każda
    księga, której potrzebuje jakieś zadanie, `--json`;
  - `strom task list --book B…`: zadania jednej księgi, najpierw otwarte, potem odłożone i czekające; z `--state`
    tylko zadania tego stanu;
  - menu **Co czeka**: klawisz **k** „księgi z największą liczbą zadań N”; gdy nic nie czeka, księgi pokazują się
    pod **Nic nie czeka.** Ekran pokazuje najwyżej 9 ksiąg, pozostałe `strom task books`.

  Aplikacja: Czeka na załatwienie, grupy według księgi i **Szybciej dzięki pobraniu**
  ([S4.4.4](S4-research-from-the-app.md#S4.4.4), [S4.4.5](S4-research-from-the-app.md#S4.4.5)).
- **Dlaczego:** skany należą do księgi, nie do zadania: jeden folder i jedno pobranie służą wszystkim zadaniom księgi.
- **Obowiązuje od:** badanie 1.35.0

<!-- zdroj: research:c533bc0e, 198eed31, b1749433 src/core/books.ts needsBooks (open, doing, parked, waiting; ne proposal ani shorterNote), liveBook (mergedInto, retracted), booksOfTask (where B…, awaits.recordset), bookRows (registered, missing jen s images, need = awaits.images bez registrovaných, řazení tasks ↓, waiting ↓, id), offerable (minTasks, DOWNLOADABLE online-free/online-login, missing !== 0, whole nebo range/selected s needCount), tasksOfBook (open, parked, waiting), sameBookLine (SAME_BOOK_IDS_MAX 10) · src/brief/brief.ts sameBookLine u knihy (ne u odhadnutého místa) · src/commands/tasks.ts task books (--min 1–999, --all, --json), task list --book (task.book), taskDetail řádek book · src/cli/menu-waiting.ts booksHere (actsAsArchive → žádné), showBooks (BOOKS_SHOWN 9), ui.wait.c.books · src/cli/menu.ts (Nic nečeká → showBooks) · assets/lang/cs.json ui.wait.c.books, ui.books.* · CHANGELOG.cs.md 1.35.0 „Knihy s nejvíc úkoly“ · dirigent:spec/105-co-nejvic-pomuze K1.1–K1.3 -->

<a id="R6.8.1"></a>
### R6.8.1 Co można pobrać z księgi: warunki archiwum

Co badanie zaproponuje z księgi, mówią warunki archiwum. Lista archiwów, którą strom ma u siebie, podaje przy
archiwum, co człowiek może z księgi pobrać ręcznie, z dosłownym cytatem warunków, ich strony albo pisemnej odpowiedzi
archiwum.

- **Pilnuje kod:**

  | Warunki archiwum | Co zostaje zaproponowane |
  |---|---|
  | archiwum oferuje całą księgę (przycisk, ZIP) albo warunki pozwalają ją pobrać | cała księga |
  | tylko wybrane skany, nigdy cała księga ani jej istotna część | tylko potrzebne skany, których nie ma na dysku |
  | nic | nic, księga nie zostaje zaproponowana |
  | lista archiwum nie zna | potrzebne skany, których nie ma na dysku |

  - rozstrzyga adres księgi, w przeciwnym razie adres jej archiwum;
  - potrzebne skany znają tylko zadania, które na skany czekają. Księga bez czekającego zadania nie zostaje więc
    zaproponowana poza archiwami, które pozwalają na całą księgę.
- **Przykłady z listy:** cała księga: eBadatelna SOA Praha (pobierać mogą zarejestrowani) i inne archiwa,
  których warunki na to pozwalają; tylko wybrane skany: DigiArchiv SOA Třeboň (pisemna odpowiedź archiwum); nic:
  FamilySearch, Archion. Moravský zemský archiv nie ma na liście tej
  informacji (brak dosłownego cytatu): proponowane są potrzebne skany ([R9.10.1](R9-archives.md#R9.10.1)).
- **Granice:** warunki archiwum mają pierwszeństwo przed propozycją. Całą księgę aplikacja i terminal zaproponują
  tylko wtedy, gdy mówią tak warunki.
- **Od badania 1.40.0** księga mówi też, jak ją zdobyć ręcznie (pole `get`): **cała księga naraz**, przy archiwum,
  które ją tak daje, „jako jeden plik ZIP po zalogowaniu w archiwum” (eBadatelna SOA Praha), w przeciwnym razie
  **skan po skanie**. Całą księgę naraz archiwum daje tylko kontu, które zatwierdziło; czy człowiek je ma, mówi jego
  przełącznik ([R6.8.5](#R6.8.5)). Bez niego: „pobieranie: skan po skanie – cała księga naraz z tym kontem
  niedostępna (strom task books whole {archiwum} yes, gdy będzie)”. Tak samo mówi pozycja **Co czeka** zadania, które
  czeka na skany księgi: „Pobrać całą księgę … naraz jako jeden plik ZIP, po zalogowaniu w archiwum do folderu …
  w skrzynce – są w niej skany …, których potrzebuje zadanie.”, albo „Zapisywać skan po skanie (księgi naraz nie da
  się teraz pobrać z tego archiwum): …”.
- **Obsługa:** terminal: `strom task books --json` (pole `download`: `whole`, `range`, `selected`, `none`, oraz
  cytat `downloadTerms`; od badania 1.40.0 `get`: `whole` lub `images`). Aplikacja: „Do pobrania cała księga”, „Do
  pobrania skany …”, „Do pobrania wybrane skany …” ([S4.4.4](S4-research-from-the-app.md#S4.4.4)).
- **Obowiązuje od:** badanie 1.35.0; jak zdobyć księgę badanie 1.40.0

<!-- zdroj: research:fd3172b6 assets/archives.json (ebadatelna.soapraha.cz wholeBook zip, login) · src/core/books.ts get (whole | images podle přepínače) · src/core/wholestate.ts · assets/lang/cs.json ui.books.get.*, wait.get.whole*, wait.get.images · strom help task books (97f24e5a) -->
<!-- zdroj: research:b1749433 assets/archives.json wholeBook {how offered|allowed|selected|never, says, from terms|termsPage|reply} (ebadatelna.soapraha.cz offered termsPage; digi.ceskearchivy.cz, www.ceskearchivy.cz selected reply; aron./imgx.vychodoceskearchivy.cz, vychodoceskearchivy.cz, www.landesarchiv-nrw.de, apertus.rlp.de allowed terms; agad.gov.pl, agadd*.home.net.pl allowed reply; familysearch.org, www.archion.de never; mza.cz bez wholeBook) · src/core/terms.ts wholeBookFor · src/core/books.ts downloadOf (b.url, jinak repo.url; bez údaje range), offerable · karta prace/1116-vyzkum-105-knihy-a (V4: čísla snímků znají jen čekající úkoly), -b (MZA bez citace, range) · spec 105 rozhodnutí U1 -->

<a id="R6.8.2"></a>
### R6.8.2 Skany zapisane w folderze księgi

Skany, które człowiek zapisze w folderze księgi w folderze współdzielonym, strom bierze sam, nawet gdy na księgę nie
czeka żadne zadanie. Należą do księgi i wszystkie jej zadania czytają je potem z dysku.

- **Pilnuje kod:**
  - folder jest taki sam jak przy oczekiwaniu na skany, `inbox/<B… tytuł księgi>` ([R9.6](R9-archives.md#R9.6)).
    Tworzy go odnośnik **Otwórz folder** z aplikacji, bez terminala; most pilnuje tylko folderów, które już są;
  - przejęcie: od razu, gdy działa most do aplikacji Strom (plik dopiero po 3 s bez zmian); w przeciwnym razie przy
    starcie kolejnej sesji; albo poleceniem `strom media add --inbox --waiting`. Najpierw foldery czekających zadań,
    potem foldery ksiąg;
  - numer skanu bierze się **tylko z nazwy pliku** (`40.jpg`), nigdy z kolejności. Plik bez numeru zostaje w folderze
    i wypis mówi, ile ich zostało; pozostałe zostają przejęte. Gdy numeru nie ma żaden plik, nie zostaje przejęte nic,
    a badanie mówi, jak pliki nazwać;
  - pliki JPEG 2000 (`.jp2`) z portalu Moravský zemský archiv mają w nazwie skan × 10: strom przelicza je z powrotem.
    Numer, który nie jest wielokrotnością 10, nie jest numerem skanu i plik zostaje w folderze;
  - księga, która jest cała na dysku, znika z propozycji. Pliki, które leżą w folderze i jeszcze nie zostały
    przejęte, aplikacja pokazuje jako „N plików do przejęcia”;
  - kopia od menedżera plików („33 2.jpg”, „33 kopie.jpg”) to skan 33, a plik, który jest tym samym skanem co skan
    pod innym numerem, odkłada się obok jako `<plik>.same-as-M…` i zgłasza, nigdy nie usuwa się go po cichu; tak samo
    jak w folderze czekającego zadania ([R9.6](R9-archives.md#R9.6)).
  - **od badania 1.40.0** plik ZIP całej księgi, zapisany w folderze księgi lub czekającego zadania, zostaje
    najpierw rozpakowany do tego samego folderu, a jego skany są potem brane według numerów w swoich nazwach jak
    pozostałe (nazwa, której numeru strom nie zna, zostaje i zostaje zgłoszona). Rozpakowuje się tylko bezpiecznie,
    w przeciwnym razie wcale: nazwa poza folderem, więcej niż 20 000 plików, skan powyżej 512 MB lub wszystkie
    powyżej 32 GB, plik skompresowany o wiele bardziej, niż to możliwe przy skanie (bomba ZIP), dwie takie same
    nazwy, plik o tej samej nazwie już w folderze, za mało miejsca na dysku albo ZIP, którego strom nie przeczyta
    (ZIP64, uszkodzony), zostawiają cały ZIP i strom mówi dlaczego. Z rozpakowanego tylko skany (foldery ZIP-a
    spłaszczone, reszta pominięta), nic nie zostaje nadpisane; ZIP trafia potem do kosza systemu (w przeciwnym razie
    do ukrytego folderu `.strom-unpacked/` obok), nigdy nie jest usuwany na stałe. ZIP, który jeszcze się zapisuje,
    czeka.
- **Granice:** foldery czekających zadań rządzą się [R9.6](R9-archives.md#R9.6) (tam inaczej nazwane pliki numeruje
  się także według kolejności).
- **Obsługa:** terminal: `strom media add --inbox --waiting`, folder w `strom task books`. Aplikacja: **Otwórz
  folder** przy księdze ([S4.4.4](S4-research-from-the-app.md#S4.4.4)).
- **Obowiązuje od:** badanie 1.35.0; ZIP całej księgi badanie 1.40.0

<!-- zdroj: research:fd3172b6 src/core/inboxzip.ts (ZIP_IN_MAX_FILES 20 000, ZIP_IN_MAX_FILE 512 MB, ZIP_IN_MAX_TOTAL 32 GB, ZIP_IN_MAX_RATIO 50, ZIP_IN_SPARE, UNPACKED_DIR .strom-unpacked, ZIP_REFUSED, moveToTrash, unsettled) · src/commands/media.ts unpackZips (složky čekajících úkolů i knih), zipLines · src/core/inboxwatch.ts -->
<!-- zdroj: research:b1749433 src/core/inboxwait.ts bookFolders (knihy, které úkoly potřebují, bez čekající složky; nic se nevytváří), imageFileTimesOf (assets/archives.json mza.cz imageFileTimes 10) · edfd2b88 numberBookFiles (jen čísla ze jmen, .jp2 ÷ times, nenásobek → bez čísla, left; žádné číslo → inbox.unnamed), src/commands/media.ts (po čekajících složky knih, book: true, „N file(s) left lying“), src/core/live.ts (live.log) · src/core/inboxwatch.ts (most hlídá i složky knih) · src/commands/links.ts book?tree=&id=&do=folder (mkdir, openForUser, bez terminálu) · src/core/live.ts booksStatus pending · CHANGELOG.cs.md 1.35.0 „Snímky uložené do složky knihy“ · karta prace/1116-vyzkum-105-knihy-c · research:dddeb8a6 numberBookFiles stem = copyless(f), takeFiles same-as (i u knih: asideLine(b, …)) · 18fd10ec -->

<a id="R6.8.3"></a>
### R6.8.3 Ustawienia ksiąg

Od ilu zadań księga jest proponowana i czy kolejka kontynuuje w tej samej księdze, każde badanie ma swoje.

- **Pilnuje kod:**
  - `books.minTasks`: od ilu zadań księga zostaje zaproponowana ([R6.8](#R6.8)). Liczba całkowita od 1 do 999,
    domyślnie 5;
  - `queue.sameBook`: `no` (domyślnie: agent dostaje tylko zdanie o kolejnych zadaniach księgi) albo `yes` (kolejka
    po sesji w księdze ze skanami na dysku bierze najpierw kolejne zadanie tej samej księgi,
    [R2.2.4](R2-lines-and-queue.md#R2.2.4));
  - zmiana w terminalu pokazuje się w aplikacji i odwrotnie (aplikacja zapisuje przez most tymi samymi poleceniami).
- **Obsługa:** terminal: `strom config set books.minTasks <1–999> --for-tree`,
  `strom config set queue.sameBook yes|no --for-tree`, wartość domyślna `strom config unset … --for-tree`; menu
  **Ustawienia › Archiwa › Księgi z największą liczbą zadań** (**Księga proponowana do ręcznego pobrania od N zadań**,
  **Następna sesja w tej samej księdze**). Aplikacja: **Badanie dla drzewa › Księgi**
  ([S4.4.6](S4-research-from-the-app.md#S4.4.6)).
- **Obowiązuje od:** badanie 1.35.0

<!-- zdroj: research:b1749433 src/core/config.ts BOOKS_MIN_TASKS 5, BOOKS_MIN_TASKS_MAX 999, SETTINGS books.minTasks, queue.sameBook (tree, no|yes), validace „whole number from 1 to 999“ · src/cli/menu-settings.ts booksSettings (1 ui.books.min, 2 ui.books.same), položka Archivy ui.archives.books (poslední) · src/core/live.ts POST /books (config set/unset --for-tree), booksSettings · assets/lang/cs.json ui.books.settings.title, ui.books.min, ui.books.same · CHANGELOG.cs.md 1.35.0 „Knihy v aplikaci Strom a jejich nastavení“ -->

<a id="R6.8.4"></a>
### R6.8.4 Pod którą księgą czeka zadanie

Czekające zadanie należy do księgi, którą trzeba przeszukać, a nie do księgi, w której agent znalazł ślad (notatka
w księdze urodzeń, która prowadzi do księgi ślubów innej parafii). Pod tą księgą pokazuje je aplikacja Strom
w grupach według księgi ([S4.4.4](S4-research-from-the-app.md#S4.4.4)) i do jej folderu zapisuje się skany dla
zadania czekającego na internet.

- **Pilnuje kod:** księga czekającego zadania, w tej kolejności:
  1. zadanie czeka na skany z numerami (`--images`): księga tych skanów;
  2. księga, którą zadaniu dał agent (`strom task wait|edit --book B…`);
  3. jedyna księga, której numer (B…) stoi w tekście tego, na co zadanie czeka, i która nie jest wśród ksiąg,
     w których zadanie pracuje. Numerów więcej: obowiązują kolejne punkty;
  4. zadanie czeka na internet albo na sprawdzenie witryny (`--kind web`, `--check`), pracuje w jednej księdze i obok
     niej wymienia wolnym tekstem miejsce albo księgę, której dopiero się szuka: **bez księgi** (w aplikacji pod
     **Bez księgi**). Numery rekordów (B…, R…) nie liczą się jako wolny tekst;
  5. w przeciwnym razie jedyna księga, w której zadanie pracuje; żadna albo więcej: bez księgi.
- **Co od tego zależy:**
  - księga pozycji w aplikacji Strom i liczby ksiąg ([R6.8](#R6.8); księga z `--book` liczy się obok księgi, w której
    zadanie pracuje);
  - zadanie czekające na internet: jego folder w folderze współdzielonym (w **Co czeka** **Otwórz folder**,
    w aplikacji blok **Dostarczyć**, [S4.4.7](S4-research-from-the-app.md#S4.4.7)) i powrót zadania po zapisaniu do
    niego skanów ([R6.7.2](#R6.7.2)). Zadanie bez księgi folderu nie ma, a folder księgi, w której znaleziono ślad,
    nie jest mu proponowany.
- **Granice:**
  - tylko dla czekających zadań. Kolejka, zadania otwarte i odłożone zostają przy księdze, w której zadanie pracuje;
  - nic się nie nadpisuje: punkty 3–5 oblicza się przy odczycie, tekst oczekiwania ani odpowiedzi ludzi się nie
    zmieniają;
  - `--book` tylko przy czekającym zadaniu i tylko z istniejącą księgą (nieznana albo wycofana to błąd). Z `--images`
    tylko ta sama księga co przy skanach, inna to błąd. Nowe ustawienie oczekiwania `--book` usuwa ([R6.2](#R6.2)).
    Starszy strom pole zostawia bez zmian.
- **Agent przy zadaniu:** `strom task show` pokazuje wiersz `book B… — the book to be searched`. Gdy zadanie czekające
  na internet albo na sprawdzenie witryny księgi nie ma, wypis `strom task wait` mówi agentowi, jak ją dać, gdy
  zostanie założona (`strom recordset add`, potem `strom task edit T… --book B…`).
- **Tylko metodyka:** przewodnik agenta: księga do przeszukania, nie ta, w której znaleziono ślad: `--book B…`.
- **Dlaczego:** lepiej żadna księga niż cudza.
- **Obsługa:** terminal: `strom task wait T… --kind web --book B… --on "<co>"`, `strom task edit T… --book B…`,
  `strom task show T…`. Aplikacja: **Czeka na załatwienie**, grupy według księgi
  ([S4.4.4](S4-research-from-the-app.md#S4.4.4)).
- **Obowiązuje od:** badanie 1.35.0

<!-- zdroj: research:8d19d4f6 src/core/books.ts waitTarget (jen waiting bez awaits: wait.book → jediné živé B… ve waitingOn mimo where (BOOK_ID_IN) → null pro web/check s jednou knihou ve where a volným textem (RECORD_ID) → undefined), bookOfTask (awaits → waitTarget → jediná kniha where), booksOfTask (+ wait.book u waiting) · src/core/inboxwait.ts webWaitBook, inboxWaitOf (web) · src/commands/media.ts wakeWaiting (web: named || webWaitBook) · src/core/waiting.ts:441 book · src/core/live.ts:2180 · src/commands/tasks.ts waitOptions --book (requireRecord recordset, liveBook → chyba vzatá zpět, s --images jen táž kniha), task edit (jen waiting, task.not-waiting), taskDetail řádek book, task wait řádek pro web/check bez knihy · src/core/model.ts wait.book · assets/method/core.md (locate, request) „The book to search, not the one the trail was found in: `--book B…`.“ · CHANGELOG.cs.md 1.35.0 „Čekající úkol pod knihou, kterou je třeba prohledat“ · dirigent:prace/1117-vyzkum-kniha-cile (Návrh A–F, „lepší žádná kniha než cizí“), 1117-research-kniha-cile -->

<a id="R6.8.5"></a>
### R6.8.5 Cała księga do pobrania: przełącznik osoby i poprawka zadań

Archiwum, którego warunki oferują lub dopuszczają całą księgę naraz (jeden ZIP po zalogowaniu), daje ją tylko kontu,
które zatwierdziło. Czy człowiek je ma, mówi jego przełącznik dla archiwum: dotyczy wszystkich ksiąg archiwum na tym
komputerze.

- **Pilnuje kod:**
  - `strom task books whole <archiwum> yes|no|default`: `no` (nie jest do pobrania) – księgi archiwum skan po skanie;
    `yes` (jest) – znowu cała księga naraz; `default` – według warunków archiwum (jest). Bez wartości wypisuje, co
    jest ustawione. Archiwum to księga (`B…`), archiwum badania (`R…`), jego adres lub host. Archiwum, którego
    warunki nie oferują całej księgi, nie ma czego ustawiać;
  - przełącznik należy tylko do człowieka (jego terminal, menu drzewa, aplikacja Strom), nigdy do agenta: agent go
    tylko czyta i mówi, jak go ustawić. Zapisuje się w folderze ustawień użytkownika obok zgód archiwów, gdzie agent
    niczego nie zapisuje;
  - **poprawka zadań** po przełączeniu, `strom task books fix <archiwum>`: czekające zadania ksiąg archiwum, których
    słowa mówią odwrotny sposób pobierania niż ten, który człowiek ma teraz. Księga jest do pobrania: zadanie, które
    czeka na skany według numerów, dostaje najpierw sposób całej księgi (ZIP księgi je zawiera; dalej czeka na te same
    skany). Księga nie jest do pobrania: zadanie, którego słowa mówią całą księgę (ZIP), dostaje najpierw sposób skan
    po skanie. Zadanie, które czeka na strony księgi bez numerów skanów, zostaje, jak jest, i zostaje to powiedziane
    (których skanów to dotyczy, strom nie wie);
  - bez `--apply` poprawka jest tylko pokazana (bezpłatnie, nic się nie zapisuje), także ze znacznikiem; `--apply`
    zapisuje ją jedną operacją, z `--expect <znacznik>` tylko wtedy, gdy od podglądu nic się nie zmieniło. `--undo`
    zwraca każdemu poprawionemu zadaniu jego własne słowa, jeśli nikt ich w międzyczasie nie zmienił. `--task`
    ogranicza poprawkę do wybranych zadań. Zapisać i cofnąć może tylko człowiek;
  - w zadaniu nie zmienia się nic innego: na co czeka, jego księga ani folder.
- **Obsługa:** terminal: `strom task books whole ebadatelna.soapraha.cz no`, `strom task books fix
  ebadatelna.soapraha.cz`, `--apply`, `--undo`. Aplikacja: **Badanie dla tego drzewa… › Księgi › Cała księga do
  pobrania** ([S4.4.6](S4-research-from-the-app.md#S4.4.6)).
- **Obowiązuje od:** badanie 1.40.0

<!-- zdroj: research:fd3172b6 src/core/wholebook.ts (záhlaví: K6.1–K6.4, wholeOfArg B…/R…/adresa/host, WHOLE_WORDS), src/core/wholestate.ts setWhole (core/terms.ts ArchiveRecord.wholeBook, složka nastavení uživatele), src/commands/tasks.ts strom task books whole (yes|no|default, jen člověk) a fix (--apply, --undo, --task, --expect, --dry-run) · src/core/live.ts POST /books/whole, POST /books/fix · strom help task books whole, task books fix (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Celá kniha archivu“ · dirigent:spec/105 U7 -->

<a id="R6.9"></a>
## R6.9 Kontrola zapisu czekania: `strom task audit`

Zadanie czekające na skany, które człowiek zapisuje ręcznie, wraca do kolejki samo tylko wtedy, gdy jego czekanie
jest zapisane tak, jak potrzebuje tego strom: skany jednej księgi badania według numerów (`--images B…:<numery>`)
albo według księgi (`--kind web --book B…`). Jedna księga na zadanie; księga jest w badaniu (B…) i ma folder
w folderze współdzielonym. `strom task audit` znajduje czekające zadania zapisane inaczej i do każdego podaje
poprawkę.

- **Pilnuje kod:**
  - sprawdzane są czekające zadania, które nie są wycofane, nie czekają na sprawdzenie ani na zgodę i nie czekają na
    list, rodzinę ani na inne;
  - ustalenia:

    | Kod | Co jest źle |
    |---|---|
    | `images-as-text` | skany księgi są tylko w słowach, bez księgi i numerów; także czekanie według księgi, którego tekst wymienia dokładne numery skanów tej księgi |
    | `several-books` | jedno czekanie chce skanów dwóch lub więcej ksiąg |
    | `book-unknown` | księga, której badanie nie ma (B…) |
    | `folder-missing` | zadaniu brakuje jego folderu w folderze współdzielonym; tylko gdy czekanie poza tym się nie zmienia |

  - szacunek („≈ sk. 160”, „około”, „ok.”) nie jest numerem skanu. Słowa oznaczające skany rozpoznaje się po czesku,
    niemiecku, angielsku i polsku;
  - przy każdym ustaleniu jest poprawka, którą strom proponuje: cała (`whole`), częściowa (`part`) lub żadna
    (`none`, poprawkę napisze agent), i dokładne polecenia ([R6.9.1](#R6.9.1));
  - tylko czyta, za darmo, bez sieci. Zadanie, przy którym człowiek zostawił czekanie bez zmian, nie jest wypisywane
    ([R6.9.1](#R6.9.1)).
- **Agent przy zadaniu:** agent dowiaduje się o ustaleniu, gdy zapisuje czekanie, a strom takiego czekania nie
  zapisze ([R6.9.2](#R6.9.2)).
- **Obsługa:** terminal:
  - `strom task audit`: wszystkie czekające zadania z ustaleniem; na końcu lista kontrolna czekania (`each wait: …`).
    Bez ustalenia „every waiting task's wait is as strom needs it”;
  - `strom task audit T…`: jedno zadanie; `--all` także zadania, które człowiek zostawił bez zmian; `--json`.

  Aplikacja: oznaczenie i poprawka w **Czeka na załatwienie** ([S4.4.8](S4-research-from-the-app.md#S4.4.8)).
- **Obowiązuje od:** badanie 1.35.0

<!-- zdroj: research:61c95c53, 1fe47bf3, 15312d00, 6775c199 src/core/taskaudit.ts audited (waiting, ne retracted, awaitsCheck, awaitsPermission, ne letter/family/other), findingsOf (images-as-text, several-books, book-unknown, folder-missing jen se sdílenou schránkou a bez jiného přepisu), fixOf (can whole/part/none), odhad ≈/asi/cca není číslo, slova snímků cs/de/en/pl, WAIT_CHECKLIST · src/commands/tasks.ts task audit (--all, --json, „every waiting task's wait is as strom needs it“, each wait: checklist) · strom help task audit („Reads only, free, no network.“) · CHANGELOG.cs.md 1.35.0 · app:docs/ZADANI_VYZKUM_kontrola-ukolu.md „Odpověď výzkumu (U2)“ · dirigent:spec/109 K1.3 -->

<a id="R6.9.1"></a>
### R6.9.1 Poprawka w jednym kroku i droga z powrotem

Poprawka zapisuje się jedną operacją i można ją wycofać, dopóki nic z niej się nie zmieniło. Co człowiek chce
zostawić bez zmian, może zostawić.

- **Pilnuje kod:**
  - `--fix` (operacja `task.audit-fix`, jeden commit): zadanie czeka na skany jednej księgi, według numerów,
    w przeciwnym razie według księgi. Każda kolejna księga dostaje własne zadanie z tym samym co, dlaczego i gotowe,
    gdy, oddzielone od pierwotnego. Tekst czekania dzieli się tak, żeby żadne słowo nie zginęło: nagłówek listy idzie
    z każdym zadaniem, zakończenie i części bez księgi zostają przy pierwotnym, pozycja księgi zostaje cała;
  - księga, której badanie nie ma, zostaje czekaniem w słowach we własnym zadaniu: najpierw księga
    (`strom recordset add`), potem `--images`. Gdy wszystkie księgi są nieznane, strom niczego nie zmienia, a poprawkę
    napisze agent;
  - poprawka tworzy foldery i bierze skany, które już w nich leżą: zadanie, które ma wszystkie skany, wraca do
    kolejki;
  - `--expect <stamp>`: zapisuje tylko zadanie, które jest takie samo jak przy propozycji poprawki, w przeciwnym
    razie odmawia (`audit.changed`). Zadanie, które już nie czeka, lub poprawka bez zmiany zostaje odrzucona
    (`audit.none`);
  - `--unfix` (operacja `task.audit-unfix`) wycofuje poprawkę, dopóki żadne z jej zadań się nie zmieniło,
    w przeciwnym razie `audit.changed`. Oddzielone zadania zostają wycofane (nigdy usunięte), pierwotne zadanie czeka
    dokładnie jak wcześniej. Zapisane skany zostają zarejestrowane;
  - `--keep` (operacja `task.audit-keep`): człowiek zostawia czekanie bez zmian. Tylko człowiek; agentowi strom
    `--keep` i `--unkeep` odmawia (`audit.person-only`). Obowiązuje, dopóki czekanie się nie zmieni, a nowe ustalenia
    są wśród tych, które człowiek zostawił. Zapisuje się, kto to dał i gdzie (terminal lub aplikacja). `--unkeep`
    (operacja `task.audit-unkeep`) to wycofuje.
- **Historia zadania:** `strom task show T…` pokazuje wiersz „audit  kept as it is …” lub „fixed by the audit … (T…
  split off) — undone by strom task audit T… --unfix”. Od badania 1.42.0 czas poprawki jest czasem lokalnym
  komputera.
- **Aplikacja:** most podaje przy czekającej pozycji ustalenie (`audit`: rodzaje, poprawka, stempel), podgląd
  poprawki (`GET <token>/waiting/<T…>/fix`) i zapis (`POST <token>/waiting/<T…>` z `do: fix|unfix|keep|unkeep`
  i `expect`), funkcja `tasks.audit`. Dotyczy to także Archiwum Strom
  ([S4.4.8](S4-research-from-the-app.md#S4.4.8), [S4.4.9](S4-research-from-the-app.md#S4.4.9)).
- **Obsługa:** terminal: `strom task audit T… --fix`, `--unfix`, `--keep`, `--unkeep`, `--expect <stamp>`,
  `--dry-run`. Aplikacja: **Poprawić**, **Cofnij** w powiadomieniu, **Pozostawić bez zmian**.
- **Obowiązuje od:** badanie 1.35.0

<!-- zdroj: research:9c8ed4ae src/commands/tasks.ts task show localAt (fixed by the audit místním časem) -->
<!-- zdroj: research:61c95c53, 15312d00, 6775c199 src/core/taskaudit.ts fixOf (wait-images / wait-book, split, left book-unknown, jen neznámé → nic), applyAuditFix (atomicky, expect → audit.changed, bez změn audit.none, before, rozdělení textu, splitFrom, op task.audit-fix), takeWaiting, sealAuditFix, undoAuditFix (audit.changed, dropped + retracted, original přesně, snímky zůstanou, op task.audit-unfix), keepAudit (auditKept at, by, givenIn, kinds, wait; podmnožina druhů; op task.audit-keep / task.audit-unkeep) · src/commands/tasks.ts task audit (--fix, --unfix, --keep, --unkeep, --expect jen s fix/keep, audit.person-only, STROM_FOR_APP → by app), task show řádky audit · strom help task audit · app:docs/ZADANI_VYZKUM_kontrola-ukolu.md „Odpověď výzkumu (U2)“ (most, kódy 409/404/503/423/507, i v archivu) · dirigent:spec/109 K1.5 -->

<a id="R6.9.2"></a>
### R6.9.2 Czekanie nie zapisze się źle, a agent się o tym dowie

Strom nie zapisze czekania z ustaleniem i mówi agentowi, co przy zadaniu jeszcze nie jest takie, jak być powinno.

- **Pilnuje kod:**
  - `strom task wait` i `strom task edit` z `--on`, `--kind`, `--url` lub `--book` odrzucają czekanie z ustaleniem
    (`task.wait-images`) i podają dokładne polecenia. Brakujący folder nie jest odrzucany;
  - po `strom task wait` agent dostaje wiersz „check the task's wait: …” z listą kontrolną, gdy czekanie nie jest
    jeszcze takie, jak być powinno. `strom task park`, którego powód wymienia skany księgi badania, mówi agentowi, że
    ręcznie zapisywane skany to czekanie, a nie odłożenie, z dokładnym poleceniem;
  - `strom session close` mówi to samo za zadania sesji (`--json`: `audit`); `strom session finish` nie;
  - `strom chat --task T…` przy zadaniu z ustaleniem zaczyna się dla agenta zdaniem „Jego oczekiwanie nie jest
    zapisane tak, jak potrzebuje tego strom (…). Uruchom `strom task audit T…`, zaproponuj mi poprawkę i zapisz ją
    dopiero, gdy się tu na nią zgodzę.”
- **Granice:** agent zapisuje poprawkę dopiero po zgodzie człowieka w rozmowie. Zostawić czekanie bez zmian może
  tylko człowiek ([R6.9.1](#R6.9.1)).
- **Obsługa:** terminal: `strom task wait`, `strom task edit`, `strom task park`, `strom session close`,
  `strom chat --task T…`. Aplikacja: **Omów z agentem** przy ustaleniu
  ([S4.4.8](S4-research-from-the-app.md#S4.4.8)).
- **Obowiązuje od:** badanie 1.35.0

<!-- zdroj: research:61c95c53, 15312d00 src/core/taskaudit.ts refuseWait (task.wait-images, kromě folder-missing, waitCommands), WAIT_CHECKLIST · src/commands/tasks.ts checkWaitLine, parkedForImages · src/commands/session.ts:373 session close (check of each wait, --json audit) · assets/lang/cs.json ui.chat.task.audit.say, ui.chat.task.audit.images/books/unknown/folder.say · CHANGELOG.cs.md 1.35.0 · app:docs/ZADANI_VYZKUM_kontrola-ukolu.md „Odpověď výzkumu (U2)“ K1.1, K1.2, V11 · dirigent:spec/109 K1.1, K1.2 -->
