<a id="R2"></a>
# R2 Linie i kolejka

Na podstawie czego agent badania wybiera, nad czym będzie pracować. Opisuje badanie 1.25.2 i aplikację
Strom 3.21.2. Zmiany z nowszej wersji mają przy sobie jej numer.

<a id="R2.1"></a>
## R2.1 Linia wyznacza, co badanie bada

Linia badania to jeden cel: przodkowie osoby, potomkowie osoby albo jedno pytanie. Każde zadanie należy do którejś
linii, a agent pracuje nad zadaniami linii.

- **Obsługa:** aplikacja: panel badania, sekcja **Linie · aktywne: N** · terminal: menu **Rozszerz badanie →
  Nowa linia badania**, polecenie `strom research new`
- **Obowiązuje od:** badanie 1.0.0

<!-- zdroj: research:src/core/model.ts DIRECTIONS, RESEARCH_STATES · research:src/commands/research.ts · app:strings.ts live.dirTitle -->

<a id="R2.1.1"></a>
### R2.1.1 Rodzaje linii i ograniczenia

- **Przodkowie osoby**, najwyżej podana liczba pokoleń albo tylko przodkowie urodzeni przed podanym rokiem.
- **Potomkowie osoby**, najwyżej podana liczba pokoleń. Czego linia szuka sama: [R2.1.6](#R2.1.6).
- **Jedno pytanie** (zmyślony przykład: „Kto był ojcem Marie Vlkovej?”).
- **Przegląd osoby** powstaje z przeglądu osoby, nie z oferty nowej linii.
- **Obsługa:** terminal: `strom research new --direction ancestors|descendants --generations <n> --before <rok>
  --question "<pytanie>"`. Aplikacja: **+ Nowa linia**, z ograniczeniami **Najwyżej pokoleń** i **Tylko przed rokiem**
  (aplikacja 3.22.0 z badaniem 1.26.0).
- **Obowiązuje od:** badanie 1.0.0

<!-- zdroj: research:src/commands/research.ts:79 · assets/lang/cs.json ui.research.kind · app:src/ui/research-directions-ui.ts DIRECTIONS_WRITE_SINCE -->

<a id="R2.1.2"></a>
### R2.1.2 Linia wstrzymana i zakończona

- **Wstrzymana:** jej zadania czekają poza kolejką, agent bierze zadania innych linii.
- **Zakończona:** jej zadania znikają z kolejki. Nic nie jest usuwane i linię można uruchomić ponownie.
- **Obsługa:** terminal: **Rozszerz badanie → Linie badania: wstrzymaj, zakończ lub uruchom ponownie**,
  `strom research pause|done|resume`. Aplikacja: sekcja Linie, działania **Wstrzymaj**, **Zakończ**, **Uruchom
  ponownie**. W aplikacji 3.21.2 działanie potwierdza się w terminalu badania, od aplikacji 3.22.0 bezpośrednio
  w panelu.
- **Obowiązuje od:** badanie 1.8.0

<!-- zdroj: research:src/commands/research.ts:168-175 · src/cli/menu-research.ts:233-263 · app:v3.21.2 research-directions-ui.ts:554 -->

<a id="R2.1.3"></a>
### R2.1.3 Kto należy do linii

- Linia przodków: osoba, jej przodkowie w granicach linii oraz mąż lub żona przodka.
- Linia potomków: osoba i jej potomkowie w granicach linii.
- Linia z pytaniem: osoba, której dotyczy pytanie.
- Zadanie bez określonej linii należy do najwęższej linii, do której należą jego ludzie.
- **Obowiązuje od:** badanie 1.0.0. Małżonkowie i osoba pytania od 1.26.0.
- **Od badania 1.49.0** linia bierze tylko to, co do niej należy:
  - linia potomków i linia z pytaniem biorą tylko zadania swoich osób (wcześniej zadania o kimkolwiek z drzewa). Według
    osób linii idzie też kontrola drzewa i zbiorcza weryfikacja linii
    ([S7.5](S7-reliability-and-verification.md#S7.5));
  - zadanie o nikim (dom, księga, źródło, miejsce, historia) dostaje linia, której osobom służy: dom, w którym
    mieszkały albo który posiadały, razem z tym, co trzeba ustalić przed nim; źródło albo księga, które cytują ich dane
    albo w których ma szukać otwarte zadanie linii; miejsce ich zdarzeń i historia jego regionu; zadanie, które
    wymienia osobę albo dom linii. Może służyć kilku liniom;
  - zadanie o nikim, które nie służy żadnej linii, zostaje we wspólnej kolejce. Przebieg linii, której zabraknie zadań,
    podaje na końcu, ile ich tam jest: „brak otwartych zadań w G0002 – we wspólnej kolejce 12 zadań”;
  - drzewo z jedną niezakończoną linią (aktywną albo wstrzymaną): linia bierze wszystkie zadania o nikim jak dotąd;
  - otwarte zadanie o zdarzeniu po śmierci obcej osoby, które starsza wersja omyłkowo przydzieliła linii potomków albo
    pytania, zostaje od niej odłączone i pozostaje we wspólnej kolejce. Zadania rozpoczęte, czekające, odłożone
    i gotowe się nie zmieniają, nic nie jest usuwane.

<!-- zdroj: research:src/core/frontier.ts:159-194 researchPeople/linePeople · src/core/directions.ts:75-82 directionOf · CHANGELOG.cs.md 1.26.0 -->
<!-- zdroj 1.49.0: research:9d9ca9f3 src/core/frontier.ts linePeople, src/core/people.ts descendantGenerations · src/core/directions.ts ofResearch · src/core/linework.ts (hlavička, onlyLine, LineWork.serves: hasRecord, ofHouse, placeOfTask, historyRegionOf, saysName, saysHouse, isBefore) · src/core/health.ts scopePeople, src/core/verify.ts verifyBulk (linePeople) · src/commands/session.ts stopValues.common, cs.json ui.run.stop.empty.line · CHANGELOG.cs.md 1.49.0 · dirigent:prace/1230-research-linie-potomku -->

<a id="R2.1.4"></a>
### R2.1.4 Kolejność linii to kolejność pracy

Linie mają jedną kolejność i w niej przychodzi na nie praca: pierwsza linia ma pierwszeństwo.

- **Granice:**
  - linia wstrzymana i zakończona zachowuje swoje miejsce; po ponownym uruchomieniu wraca tam, gdzie była. Nowa
    linia idzie na koniec;
  - co kolejność znaczy dla kolejki, zależy od strategii ([R2.2.1](#R2.2.1)): **balanced** i **depth** dają zadaniom
    pierwszej trwającej linii dodatek 2 punktów, ostatniej 0, pozostałym proporcjonalnie; żadna linia nie stoi.
    **priority** bierze linie ściśle po kolei: pierwszą, dopóki ma pracę, potem następną; zadania bez linii dopiero
    po nich;
  - badanie bez zapisanej kolejności układa linie według priorytetu, potem według daty założenia;
  - węższa granica linii (`strom research edit`) niczego nie usuwa: zadania poza granicą czekają poza linią.
- **Obsługa:** terminal: `strom research list` (w kolejności pracy), `strom research order G… G…`,
  `strom research move G… --to <n>|--up|--down|--first`,
  `strom research edit G… --name|--question|--generations|--before`. Aplikacja: sekcja **Linie**
  ([S4.3.1](S4-research-from-the-app.md#S4.3.1)), telefon ([S5](S5-phone.md)).
- **Obowiązuje od:** badanie 1.26.0

<!-- zdroj: research:src/core/order.ts workOrder, orderMode · src/core/queue.ts:237-240 lineBonus, :396 priority lineRank · src/commands/research.ts:215 research edit, :303 research order, :326 research move -->

<a id="R2.1.5"></a>
### R2.1.5 Przeniesienie zadań do węższej linii

Linia leży wewnątrz szerszej linii, gdy jej osoba należy do szerszej (przodkowie dziadka wewnątrz przodków jego
wnuka). Otwarte zadania szerszej linii, które dotyczą tylko osób węższej linii, można przenieść do węższej linii.
O przeniesieniu decyduje człowiek i można je cofnąć.

- **Pilnuje kod:**
  - przenosi się tylko zadania, które podają szerszą linię jako własną, są otwarte albo czekają na człowieka i których
    wszyscy ludzie należą do węższej linii. Zadanie bez własnej linii już teraz liczy się dla najwęższej linii
    ([R2.1.3](#R2.1.3));
  - nigdy zadanie, nad którym się pracuje (rozpoczęte albo trzymane przez otwartą sesję,
    [R7.9](R7-when-the-agent-works.md#R7.9)), odłożone ani gotowe, zadanie bez ludzi ani zadanie z kimś spoza węższej
    linii;
  - z wstrzymanej szerszej linii nic się nie przenosi;
  - przeniesienie to jedna operacja historii, która pamięta, skąd każde zadanie przyszło. Cofnięcie bierze ostatnie
    przeniesienie linii i każde zadanie, które linię nadal ma, oddaje linii, z której przyszło.
- **Granice:**
  - przy zakładaniu linii wewnątrz szerszej: `--move-tasks` przeniesie zadania, `--keep-tasks` je zostawi; bez żadnego
    z nich pyta się człowieka przy terminalu (proponowane jest tak). Agent, `--yes` albo przebieg bez terminala
    zadania zostawia i mówi, ile by się przeniosło i że przeniesie je `strom research gather G…`;
  - agent zaczyna przeniesienie tylko wtedy, gdy prosi o nie człowiek;
  - dla przebiegu linii ([R7.10](R7-when-the-agent-works.md#R7.10)) znaczy to, że przeniesione zadania bierze jej
    przebieg, a nie przebieg szerszej linii.
- **Obsługa:** terminal: `strom research new … --move-tasks|--keep-tasks`, `strom research gather G…` (`--dry-run`
  pokaże, co by się zmieniło), `strom research gather G… --undo`. Aplikacja: formularz **Nowa linia**, **Cofnij
  przeniesienie** ([S4.3.1](S4-research-from-the-app.md#S4.3.1)).
- **Obowiązuje od:** badanie 1.36.0

<!-- zdroj: research:src/core/gather.ts widerLines (bez pozastavených a vzatých zpět), gatherable (MOVABLE open, waiting; ne doing, držené sezením, odložené, hotové, bez lidí, s někým mimo), gatherPreview, gather, lastGather, ungather; operace research.gather / research.ungather · src/commands/research.ts research new --move-tasks|--keep-tasks (dotaz u terminálu, jinak movable {count, from}), research gather [--undo] · src/core/live.ts directions/preview, POST directions moveTasks, gather/undo (409 gather.none) · help research gather, research new · dirigent:spec/126 U11 -->

<a id="R2.1.6"></a>
### R2.1.6 Czego linia potomków szuka sama

Aktywna linia potomków sama proponuje to, czego brakuje jej osobom: ślub, dalsze dzieci i zgon. Bliższe pokolenie idzie
wcześniej.

| Szuka się | U kogo | W których latach |
|---|---|---|
| ślubu | dorosły bez znanego partnera; para bez zapisanego ślubu | od 18 do 45 lat życia, najdłużej do zgonu; u pary z dziećmi od 8 lat przed pierwszym znanym dzieckiem do jego urodzenia |
| dalszych dzieci | znana para, raz na rodzinę | od ślubu (inaczej od pierwszego dziecka) do 50 lat życia matki, bez jej znanego urodzenia 25 lat; najdłużej do zgonu matki i rok po zgonie ojca albo rozwodzie |
| zgonu | osoba bez zapisanego zgonu i pogrzebu | od ostatniej znanej danej do 100 lat życia; gdy znany jest tylko chrzest, najpierw do 18 lat |

- **Granice:**
  - linia ma najwyżej 10 otwartych własnych propozycji naraz, a na osobę jedną. Następna przychodzi, gdy któraś zostanie
    ukończona;
  - nigdy u nikogo, kto może żyć (bez zapisanego zgonu i urodzony mniej niż 110 lat temu albo bez znanych lat); gdy może
    żyć jedno z pary, nie szuka się dla niej niczego;
  - nigdy w latach, których archiwa zwykle jeszcze nie udostępniają: ostatnie 80 lat przy ślubach, 110 przy chrztach
    i 80 przy zgonach. Obowiązuje tak samo dla wszystkich krajów; szukane lata się do nich skraca;
  - bez miejsca i roku nic nie jest proponowane; ani to, co obejmuje już otwarte zadanie którejkolwiek linii albo czego
    w tej samej księdze już szukano;
  - obowiązują granice linii ([R2.1.1](#R2.1.1)) i wybór **nigdy** przy gałęzi ([R2.3.1](#R2.3.1)).
- **Gdzie się szuka:** w księdze, którą badanie zna dla tego miejsca i lat. Gdy nie zna żadnej, zadanie najpierw ustala,
  gdzie są zapisy; o jedno miejsce i jego lata pyta raz.
- **Koniec szukania:** ukończone szukanie dalszych dzieci w księdze zamyka rodzinę, niezależnie od tego, czy coś się
  znalazło. Gdy zgon w dzieciństwie się nie znajdzie, osobę uznaje się za dorosłą i szuka się jej ślubu oraz
  późniejszego zgonu.
- **Przykład:** Jan Horák (ur. 1789) ma zapisany ślub z 1814 roku i dwoje dzieci. Linia proponuje przejrzeć chrzty tego
  samego miejsca, dopóki jego żona Marie mogła mieć dzieci, a potem szukać zgonu Jana.
- **Obsługa:** żadna, przebieg linii sam zakłada propozycje. Terminal: `strom frontier --research G…` je wypisuje,
  a z `--apply` zakłada.
- **Obowiązuje od:** badanie 1.49.0

<!-- zdroj: research:9d9ca9f3 src/core/descend.ts (DESCEND_OPEN_MAX 10, CLOSED_YEARS marriage 80, children 110, death 80, ADULT_AGE 18, MARRIAGE_AGE_MAX 45, MOTHER_AGE_MAX 50, AGE_MAX 100, CHILDREN_YEARS 25; look: living, partner, covered, fresh → link, jinak locate jednou na místo a roky; grown po hledání úmrtí; never neverPeople; limits.before, limits.generations; descendProposals jen state active, busy) · src/core/taskcut.ts livingOfTree · src/commands/session.ts researchProposals, frontier · CHANGELOG.cs.md 1.49.0 · uzavření rodiny po hledání dětí: research:1ddcc518 src/core/descend.ts sought, dirigent:prace/1230-research-linie-nalezy N1 -->

<a id="R2.1.7"></a>
### R2.1.7 Własna notatka linii

Linia może mieć notatkę tylko dla człowieka. Agent jej nie dostaje i zostaje w badaniu.

- **Granice:**
  - nie ma jej w poleceniu dla agenta ani w tym, co wypisują polecenia, w eksporcie GEDCOM ani w przekazanym zadaniu,
    a wyszukiwanie badania jej nie znajduje;
  - pisze ją tylko człowiek, agentowi strom odmawia;
  - najwyżej 2000 znaków; pusty tekst usuwa notatkę.
- **Obsługa:** aplikacja: pole **Własna notatka** w oknie nowej lub edytowanej linii i w szczegółach linii
  ([S4.3](S4-research-from-the-app.md#S4.3)); terminal: `strom research new|edit <G…> --own-note "<tekst>"`, w menu
  edycji linii **Notatka dla siebie, agent jej nie czyta**.
- **Obowiązuje od:** badanie 1.49.0, aplikacja 3.44.0

<!-- zdroj: research:3820c7df src/core/ownnote.ts (--own-note, 2 000 znaků, jen člověk) · app:a1fc646c7 (Vlastní poznámka ve formuláři a detailu linie) -->

<a id="R2.2"></a>
## R2.2 Kolejka wyznacza, które zadanie przychodzi na kolej

Otwarte zadania wszystkich trwających linii tworzą jedną kolejkę. Agent zawsze bierze pierwsze zadanie. Zadanie
rozpoczęte idzie przed wszystkimi.

- **Granice:** kolejność wyznaczają te klucze, każdy następny tylko przy zgodności poprzednich:
  1. zadanie rozpoczęte;
  2. ręczny wybór **od razu** / **na koniec** ([R2.3.1](#R2.3.1));
  3. zadania historii miejsc idą za pozostałymi, we własnej kolejności; gdy historia jest na kolei, jej pierwsze
     zadanie idzie naprzód;
  4. praca poza liniami ([R2.3](#R2.3));
  5. krótka praca naprzód: łączenie wariantów hipotez z osobami drzewa oraz miejsca, o których identyfikację
     poprosił człowiek;
  6. opowieść: gdy jest na kolei, idzie pierwsza ([R2.2.2](#R2.2.2)), w przeciwnym razie dopiero po badaniu;
  7. zadanie, które można wykonać od razu, przed zadaniem, które czeka na skany pobrane przez człowieka;
  8. strategia kolejki ([R2.2.1](#R2.2.1));
  9. rodzaj zadania: materiały → gdzie są akty → potwierdzenie powiązania → weryfikacja → wzbogacenie osoby →
     wniosek do archiwum → opowieść;
  10. wiek zadania.
- **Obsługa:** terminal: `strom task list` (`--all`: wszystkie zadania w każdym stanie, od badania 1.33.0),
  `strom task next`. Aplikacja: sekcja **Kolejka**.
- **Obowiązuje od:** badanie 1.0.0 (klucze 1, 7–10). Klucz 6 od 1.1.0, łączenie hipotez od 1.17.0, klucz 3 od 1.22.0,
  klucz 4 i miejsca na prośbę od 1.25.0. Klucz 2 od 1.26.0.
- **Od badania 1.32.0:** most szuka w całej kolejce (numer zadania lub osoby, imiona i nazwiska osób, słowa zadania,
  jego księga, sygnatura, archiwum i miejsce, bez względu na znaki diakrytyczne), a szukany tekst nie jest nigdzie
  zapisywany, nawet w dzienniku mostu.
  W aplikacji: pole wyszukiwania w **Kolejce** ([S4.2.1](S4-research-from-the-app.md#S4.2.1)).
- **Od badania 1.35.0:** przy `queue.sameBook yes` między kluczami 7 i 8 idzie naprzód kolejne zadanie księgi,
  w której pracowała ostatnia sesja ([R2.2.4](#R2.2.4)).
- **Od badania 1.36.0:** zadania próby zbiorczej weryfikacji (`strom verify bulk --try N`) dostają miejsce jak
  zadanie **od razu** ([R2.3.1](#R2.3.1)) i weźmie je następna sesja; dwie próby po sobie idą w kolejności zlecenia,
  starsza pierwsza ([S7.5.1](S7-reliability-and-verification.md#S7.5.1)). `strom task list --kind <rodzaj>` pokaże
  tylko zadania jednego rodzaju pracy: `verify` (weryfikacja), `records` (metryki), `material` (materiał), `places`
  (miejsca), `enrich` (źródła poza metrykami), `request` (zapytania), `story` (opowieści), `history` (historia),
  `census` (spisy ludności, [R9.12](R9-archives.md#R9.12)), `other` (inne); nieznany rodzaj kończy się błędem
  z listą rodzajów. W aplikacji rząd **Rodzaj zadania** w **Kolejce** ([S4.2.4](S4-research-from-the-app.md#S4.2.4)).
- **Od badania 1.37.0:** zadanie, które człowiek zwrócił agentowi z **Co czeka**
  ([R6.7.3](R6-awaiting-action.md#R6.7.3)), dostaje miejsce jak zadanie **od razu** (klucz 2); kilka zwróconych naraz
  między sobą w kolejności kolejki. Strategia liczy mu tylko sesje od zwrotu, a klucz 7 go nie wstrzymuje, dopóki
  jest jego kolej.
- **Od badania 1.38.0:** `strom task list --kind house` (domy).
- **Od badania 1.42.0:** zadania z poleceniem człowieka ([R11.8](R11-material-from-the-user.md#R11.8)) tworzą jeden
  blok w kluczu 2, przed pozostałymi zadaniami wybranymi **od razu**; wewnątrz bloku wcześniej wydane polecenie idzie
  pierwsze. Miejsce z przodu trzyma, dopóki zadanie nie jest gotowe, także przez kilka sesji. Rodzaj pracy
  `instruction` (`strom task list --kind instruction`).

<!-- zdroj: 1.42.0: research:7520279b src/core/queue.ts ownTurn :119–121, instructed :433–435 (blok pokynů), src/core/taskkind.ts instruction · 1.38.0: research:cc83c7f4 taskkind.ts house · strom help task list -->
<!-- zdroj: 1.36.0: research:7116bb60 src/core/taskkind.ts (TASK_KINDS, taskKind; census: research:c7b117cd), src/commands/task.ts list --kind, src/core/verify.ts verifyBulk try (priority 3, queueAt next) · CHANGELOG.cs.md 1.36.0 · research:src/core/queue.ts rankTasks (řazení :374-396), LEVEL_ORDER :52, linksFirst (hypolinks.ts:453), placesFirst · verze klíčů: git log -S na „a.blocked - b.blocked“ (v1.0.0), „a.story - b.story“ (v1.1.0), „a.first - b.first“ (v1.17.0), „a.hist - b.hist“ (v1.22.0), „a.offLine - b.offLine“ a placesFirst (v1.25.0) · 1.32.0: src/core/live.ts searchQueue, queueAsk (GET /queue?q=, q nikdy v logu mostu), funkce queue.search · CHANGELOG.cs.md 1.32.0 · 1.33.0: research:c50f80f5 task list --all (= --state all), strom help task list -->

<a id="R2.2.1"></a>
### R2.2.1 Strategia kolejki

- **balanced** (domyślna): przeplata linie. Wyżej stawia wyższy priorytet linii, bliższe pokolenie i linię, nad
  którą nie pracowano w ostatnich 4 sesjach. Niżej stawia zadanie, które już się nie powiodło.
- **depth:** trzyma się linii, nad którą właśnie trwa praca.
- **priority:** według priorytetu linii (1–5, domyślnie 3), potem według pokolenia.
- **Obsługa:** terminal: `strom config set queue.strategy balanced|depth|priority`, priorytet linii
  `strom research new … --priority <1–5>`.
- **Obowiązuje od:** badanie 1.0.0
- **Od badania 1.26.0:** znaczenie ma też kolejność linii ([R2.1.4](#R2.1.4)); **priority** bierze linie po kolei,
  wewnątrz linii według priorytetu zadania i pokolenia.

<!-- zdroj: research:src/core/queue.ts:294-299, RECENT=4 :58 · src/core/config.ts queue.strategy · model.ts priority -->

<a id="R2.2.2"></a>
### R2.2.2 Opowieść na kolei

Opowieść w przeciwnym razie czeka, aż badanie nie ma nic do zrobienia. Po 5 sesjach bez opowieści jedna czekająca
opowieść przychodzi jednak na kolej jako pierwsza (przy samodzielnej pracy agenta). Przy strategii priority to nie
obowiązuje.

- **Obowiązuje od:** badanie 1.1.0
- **Od badania 1.31.0:** przy kolei opowieści idzie naprzód tylko pierwsza opowieść w kolejności, pozostałe zostają za
  badaniem. Kolejność, w jakiej zadania bierze `strom run` (z koleją opowieści i z zadaniami historii, gdy są na
  kolei), pokazuje też menu przed `strom run` („Teraz kolej na te zadania, w kolejności, w jakiej weźmie je agent:”)
  i kolejka w aplikacji Strom ([S4.2](S4-research-from-the-app.md#S4.2)); kolejka mostu niesie przy zadaniu, czy to
  opowieść, czy historia. `strom task next` i `strom task list` mają kolejność rozmowy: bez kolei opowieści.

<!-- zdroj: research:src/core/queue.ts STORY_EVERY=5 :61 · 1.31.0: research 5f48cdaf src/core/queue.ts rankTasks (turnStory: jen první vyprávění tahu), RUN_TURNS, runOrder; src/cli/menu.ts (ui.run.next), src/core/live.ts (/status queue[], GET /queue, kind story|history), src/commands/tasks.ts CONVERSATION_ORDER (task next, task list) · CHANGELOG.cs.md 1.31.0 -->

<a id="R2.2.3"></a>
### R2.2.3 Zadania, które czekają poza kolejką

Zadania nie bierze się, dopóki:
- jego linia jest wstrzymana lub zakończona ([R2.1.2](#R2.1.2));
- dotyczy tylko ludzi, których z drzewem nie łączy żadne powiązanie rodzinne. Najpierw trzeba udokumentować
  powiązanie z drzewem, potem bada się dalej. Zadanie, które to powiązanie weryfikuje, się bierze;
- brakuje skanów księgi, którą ma czytać, i czeka się na decyzję, jak je zdobyć;
- archiwum, z którego czyta, jest chwilowo niedostępne;
- jest poza liniami z wyborem **nigdy** ([R2.3](#R2.3));
- jest przekazane innej osobie lub na inny komputer ([R2.5](#R2.5));
- zmiana w drzewie oznaczyła je do ponownej oceny, a decyzji jeszcze nie ma ([R2.2.5](#R2.2.5)); zadanie
  człowieka zostaje w kolejce.

Materiały (zadanie typu materiały) i zadanie rozpoczęte nie czekają nigdy.

- **Obsługa:** terminal: `strom task list --off-tree` (zadania poza drzewem).
- **Obowiązuje od:** badanie 1.9.0 (poza drzewem); pozostałe powody według wersji w przywołanych zasadach.
- **Od badania 1.49.0:** poza kolejką stoi także zadanie, którego skany się nie zapisały, dla którego nie była połączona
  przeglądarka agenta albo którego archiwum nie odpowiedziało. Strom je odkłada i o określonym czasie przywraca sam
  ([R6.7.5](R6-awaiting-action.md#R6.7.5)).

<!-- zdroj 1.49.0: research:c1e80a1b, b3ee2b79, d45b142a src/core/putoff.ts, src/core/putaside.ts -->
<!-- zdroj: research:src/core/queue.ts:205-210 waits · src/core/kin.ts:98 offTree · assets/method/core.md „The tree first, then above it“ -->

<a id="R2.2.4"></a>
### R2.2.4 Następne zadanie tej samej księgi: `queue.sameBook`

Przy opcji `queue.sameBook yes` kolejka po sesji w księdze, która ma skany na dysku, bierze najpierw kolejne zadanie
tej samej księgi. Skany są już pobrane, a agent czyta je z dysku.

- **Pilnuje kod:**
  - księga ostatniej sesji: księga jej zadania, która ma na dysku co najmniej jeden skan;
  - najpierw idą zadania tej samej księgi, które można wykonać od razu (nie czekają na skany pobrane przez
    człowieka). Zadania historii miejsc nie;
  - najwyżej 5 sesji z rzędu w jednej księdze, potem znów własna kolejność kolejki;
  - w kolejności [R2.2](#R2.2) to klucz między 7 i 8: zadanie rozpoczęte, ręczny wybór, praca poza liniami, krótka
    praca i opowieść na kolei nadal mają pierwszeństwo. W strategii **priority** idzie dopiero po kolejności linii;
  - `no` (domyślnie): kolejność się nie zmienia. Agent dostaje tylko zdanie, które kolejne zadania potrzebują księgi
    ([R6.8](R6-awaiting-action.md#R6.8)).
- **Obsługa:** terminal: `strom config set queue.sameBook yes|no --for-tree`, menu **Ustawienia › Archiwa › Księgi
  z największą liczbą zadań**; `strom task list` przy takim zadaniu podaje powód („the same book as the last session …”).
  Aplikacja: **Badanie dla drzewa › Księgi › Pierwszeństwo pobranej księgi** ([S4.4.6](S4-research-from-the-app.md#S4.4.6)).
- **Obowiązuje od:** badanie 1.35.0

<!-- zdroj: research:b1749433 src/core/queue.ts SAME_BOOK_MAX 5, sameBookTurn (ended[0], kniha se snímky: setsWithImages count > 0; inRow < 5), rankTasks inBook (!blocked, !forHistory), cmp (za a.blocked a lineRank u priority, před score), why „the same book as the last session …“ · src/core/mediaindex.ts setsWithImages · src/core/config.ts queue.sameBook (no výchozí) · CHANGELOG.cs.md 1.35.0 -->

<a id="R2.2.5"></a>
### R2.2.5 Zadania do ponownej oceny po zmianie drzewa

Zadanie powstaje z tego, co drzewo wiedziało w dniu jego utworzenia. Gdy drzewo potem się zmieni, strom sam, za darmo
i bez agenta oznaczy otwarte zadania, których zmiana dotyczy, jako „do ponownej oceny”, z powodem. Oznaczone zadanie
czeka poza kolejką, dopóki nie rozstrzygnie o nim agent albo człowiek (**Kto rozstrzyga** niżej). Zbędna sesja się
tak nie uruchomi.

| Zmiana w drzewie | Które otwarte zadania oznaczy | Powód przy zadaniu |
|---|---|---|
| hipoteza rozstrzygnięta, porzucona albo ponownie otwarta | zadania o hipotezie lub o jej osobach | hipoteza H… rozstrzygnięta: B / porzucona / ponownie otwarta |
| sprzeczność rozwiązana | zadania o sprzeczności lub o jej osobach | sprzeczność X… rozwiązana |
| osoby scalone | zadania scalonej osoby | P… scalona z P… |
| osoba usunięta z drzewa albo już w żadnej rodzinie | zadania o niej | P… odłączona od drzewa |
| zadanie wykonane | otwarte zadania tej samej pracy | ta sama praca co T… |
| księga przeszukana bez wyniku | inne zadania tej samej księgi i tych samych osób | przeszukano bez skutku (księga) |
| dana potwierdzona oryginałem | zadania, które tę daną (E…) wymieniają | E… potwierdzone oryginałem |

- **Pilnuje kod:**
  - **ta sama praca:** ten sam poziom, co najmniej jedna wspólna osoba i pytanie, które brzmi tak samo, albo prawie
    tak samo, gdy oba są w księdze; jak przy `strom task add` ([R2.2](#R2.2)). Kilka pytań o jedną osobę w jednej
    księdze (chrzest, ślub) to nie ta sama praca. `strom task done` takie zadania wymieni („open tasks of the same
    work: …”);
  - dziecko przeniesione z jednej rodziny do drugiej zostaje w drzewie; jego zadania nie są oznaczane;
  - oznaczenie trzyma najwyżej 10 ostatnich zmian; kolejna zmiana tego samego zadania zostaje do niego dopisana.
    Archiwum Strom niczego nie oznacza;
  - **zadania człowieka** (polecenie człowieka, materiały, wysłany wniosek) dostają oznaczenie, ale zostają w kolejce
    na swoim miejscu. Porzuca się je i scala tylko pojedynczo, nigdy hurtem według propozycji;
  - **zachowane** zadanie traci oznaczenie i ta sama zmiana już go ponownie nie oznaczy; inna zmiana tak;
  - **porzucone** zadanie nosi powód według ostatniej zmiany; jeśli porzucił je agent, także powód agenta. Jeśli hipoteza, z powodu której
    zostało porzucone, zostanie potem rozstrzygnięta inaczej (albo ponownie otwarta), porzucone zadanie dostanie
    propozycję **przywrócić**. Co porzucił agent, agent sam przywróci, jeśli nadal rozstrzyga; co porzucił człowiek,
    to tylko zaproponuje;
  - każdą decyzję (także o kilku zadaniach naraz) można cofnąć w całości, dopóki zadania w międzyczasie się nie
    zmieniły.
- **Ponowna ocena przez agenta:** `strom task review` tworzy jeden przebieg agenta nad oznaczonymi zadaniami bez
  propozycji i stawia go w kolejce na pierwszym miejscu; weźmie go `strom run`. Agent pracuje tylko na drzewie (żadne
  archiwum, skany ani sieć) i przy każdym zadaniu jednym zdaniem powie dlaczego: zachować, przeformułować (nowa
  treść), porzucić albo scalić z innym otwartym zadaniem. Jeden przebieg weźmie najwyżej
  60 zadań, resztę następny. `--dry` poda, ile zadań, i szacunek minut pracy agenta, niczego nie zapisze; `--stop`
  odłoży czekający przebieg, rozpoczęty dobiegnie do końca, a gotowe propozycje zostaną.
- **Kto rozstrzyga** (badanie nowsze niż 1.46.0): jeden wybór wspólny z hipotezami, **Kto rozstrzyga hipotezy i zadania
  do ponownej oceny** ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)). Do badania 1.46.0 zawsze rozstrzyga człowiek.
  - **Rozstrzyga AI** (domyślnie): co agent powie w przebiegu ponownej oceny, zostaje od razu wykonane. Zadanie wraca do
    kolejki albo jest porzucone; rozstrzygnięcie jest oznaczone jako agenta, ma powód i czas, a człowiek może je cofnąć;
  - **Rozstrzyga człowiek:** agent tylko proponuje, a propozycja czeka na człowieka;
  - **zawsze człowiek,** także gdy rozstrzyga AI: zadanie człowieka i scalenie z zadaniem człowieka; zadanie, którego
    agent nie jest pewny (powie to i czego); zadanie, przy którym człowiek cofnął rozstrzygnięcie agenta; zadanie, które
    zmieniło się dopiero po rozpoczęciu przebiegu; przywrócenie zadania, które porzucił człowiek; oraz propozycje, które
    już czekają, także po przełączeniu wyboru;
  - rozstrzygnięcia człowieka agent nie zmienia, a poza przebiegiem ponownej oceny rozstrzygać nie może. W Archiwum Strom
    nie rozstrzyga.
- **Samo przed `strom run`:** gdy czekają co najmniej 3 oznaczone zadania bez propozycji, oznaczone od ostatniej
  ponownej oceny, i żadna ponowna ocena nie czeka ani nie trwa, `strom run` najpierw zakolejkuje ponowną ocenę: „T…:
  3 zadania oznaczone przez zmianę w drzewie — najpierw ponowna ocena (tylko propozycje)” albo „…
  decyduje agent”. Gdy rozstrzyga agent, wystarczy i 1 zadanie, gdy tylko kolejka nie ma czego wziąć. Zadanie, o którym
  przebieg nic nie powiedział, dostanie jeszcze jeden przebieg, potem zostaje człowiekowi; przebieg zatrzymany przez
  człowieka sam się ponownie nie zacznie. Nie dotyczy przebiegu
  z wybranymi zadaniami, linią, tylko dziejami albo tylko miejscami.
- **W sesji:** brief zadania poda, co się zmieniło od jego utworzenia: rozstrzygnięte hipotezy, rozwiązane
  sprzeczności i dane jego osób potwierdzone źródłem znalezionym od tamtej pory (najwyżej 8 wierszy, najnowsze
  pierwsze). Agent tak zwróci zbędne zadanie bez pracy w archiwum.
- **Obsługa:** terminal: `strom task list --review` (zadania, zmiany, propozycje i co rozstrzygnął agent), `strom task review` (przebieg
  agenta, `--dry`, `--stop`), `--keep T…`, `--drop T…`, `--apply [T…]` (według propozycji; bez numerów wszystkie
  z propozycją), `--undo <id>` (id wypisuje każda decyzja); menu **Co czeka** → **Zadania do ponownej oceny**.
  Aplikacja: [R6.3.6](R6-awaiting-action.md#R6.3.6).
- **Obowiązuje od:** badanie 1.44.0; rozstrzyganie przez agenta badanie nowsze niż 1.46.0

<!-- zdroj (rozhoduje agent): research:6a3a7d2f, 381d4688 src/core/taskreview.ts (agentDecides, agentReview LeftToPerson own/unsure/undone/into/changed, review.waits, agentDropped → restored, dueForRun, autoReviewRun idle, undoReview person: true) · src/commands/session.ts autoReviewRun · dirigent:spec/194 K6.1–K6.5 -->
<!-- zdroj: research:14b7bc31, 9d132914 src/core/taskreview.ts (REVIEW_KINDS, marksOf: hypothesis, conflict, merge, detach — dítě v jiné rodině ne, task.done → duplicate, searched — negativní hledání úkolu v knize, proven — úkoly jmenující E…; CHANGES_MAX 10, isHumanTask instruction/intake/sent, awaitsReview, sameWork SAME_QUESTION/SAME_QUESTION_IN_BOOK, decideReview keep/drop/proposal, dropReason, restore u hypotézy rozhodnuté jinak, undoReview, RUN_TASKS_MAX 60, AUTO_REVIEW_FROM 3, autoReviewRun, stopReviewRun, reviewEstimate, changedSince max 8) · src/core/queue.ts awaitsReview mimo frontu · src/commands/session.ts step review · src/commands/tasks.ts task done openLikeDone · src/brief/taskreview.ts REVIEW_WEB_RULE · assets/lang/cs.json ui.taskreview.* · strom help task review · CHANGELOG.cs.md 1.44.0 „Přehodnocení úkolů“ -->

<a id="R2.3"></a>
## R2.3 Praca poza liniami

W badaniu z wieloma liniami **praca poza liniami** to zadanie o ludziach, do których nie sięga żadna linia (siostra
przodka i jej rodzina), które nie pomaga żadnej linii. Taka praca idzie **dopiero po pracy nad liniami**.

- **Granice:** zadanie pomaga linii, a więc nie jest poza liniami, gdy wymienia hipotezę lub sprzeczność linii,
  łączy ludzi z drzewem przez osobę linii albo jej partnera, albo agent zapisał, jak pomaga linii (rodzeństwo przodka
  jako chrzestny lub świadek, ten sam dom, nazwisko przodka). Własna rodzina rodzeństwa linii nie pomaga: łączenie
  ludzi z boczną gałęzią (na przykład z rodzeństwem przodka) należy do tej gałęzi i przychodzi na nie kolej według jej
  wyboru ([R2.3.1](#R2.3.1)). Hipoteza linii i powód zapisany przez agenta obowiązują dalej.
- **Opcje:** **na końcu, dopiero po liniach** (domyślnie) · **normalnie, jak praca linii** · **nigdy** (zadań się nie
  bierze, nic nie jest usuwane).
- **Obsługa:** terminal: **Ustawienia → Samodzielna praca agenta → Praca poza liniami**,
  `strom config set queue.offLine last|normal|never`. Aplikacja 3.21.2 pokazuje przy zadaniu **Czeka do zakończenia
  pracy linii · nie pomaga żadnej linii**.
- **Obowiązuje od:** badanie 1.25.0
- **Od badania 1.26.0:** nowa opcja domyślna **czasem, raz na jakiś czas**: jedno zadanie poza liniami na 10 sesji
  (`queue.offLineShare`), z najbliższej gałęzi. Do pracy poza liniami należy też mąż lub żona przodka
  ([R2.1.3](#R2.1.3)).
- **Od badania 1.31.0:** linii pomaga tylko łączenie ludzi z osobą linii albo z jej partnerem; wcześniej wystarczało
  połączenie z kimkolwiek z drzewa, także z rodzeństwem przodka. Most w `/status` mówi przy zadaniu, nad którym trwa
  praca, jak pomaga linii (funkcja `working.helps`). Aplikacja 3.27.0 pokazuje to w **Przeglądzie badania** w wierszu
  **Teraz** („pomaga linii … · łączy ludzi z drzewem”, „poza liniami · gałąź …”,
  [S4.1](S4-research-from-the-app.md#S4.1)) i we wstępie wyboru pracy poza liniami
  ([S4.3.2](S4-research-from-the-app.md#S4.3.2)).

<!-- zdroj: research:v1.25.2 src/core/config.ts:278 queue.offLine (popis), :715 výchozí last · HEAD model.ts OFF_LINE_CHOICES, config.ts OFF_LINE_SHARE=10 · assets/method/core.md „The lines first“ · app:strings.ts research.queueOffLast · výzkum 1.31.0: src/core/offline.ts (b: joins jen k osobě linie nebo partnerovi, jinak větev; a, c mají přednost), HelpsBy, /status working[].helps, branch · commity 576cf7e5, 2e54c8d5 · CHANGELOG.cs.md 1.31.0 „Připojení rodiny k vedlejší větvi je práce mimo linie“ · spec 036 K1.7 -->

<a id="R2.3.1"></a>
### R2.3.1 Wybór dla jednej gałęzi i jednego zadania

Oprócz wyboru dla całego badania własny wybór może mieć jedna gałąź (także „dodać do linii”) i jedno zadanie
(**od razu** / **na koniec**). Węższy wybór wygrywa: zadanie przed gałęzią, gałąź przed badaniem.

- **Granice:**
  - gałąź: **czasem**, **na końcu**, **normalnie**, **nigdy** (zadania czekają poza kolejką, nic nie jest usuwane
    i nowe zadanie się w niej nie proponuje), albo dodać do linii: zadania gałęzi wtedy pomagają linii i idą z nią.
    Wybór obowiązuje też dla nowych zadań gałęzi. Powrót do wyboru badania: domyślny;
  - zadanie **od razu** przychodzi na kolej jako następne, przed liniami, miejscami i historią miejsc, i tylko raz:
    po sesji nad nim wybór znika sam. **Na koniec** obowiązuje, dopóki zadanie nie jest gotowe albo dopóki wybór nie
    zostanie cofnięty. Zadanie, nad którym pracuje agent, miejsca nie zmienia.
- **Obsługa:** terminal: `strom offline list|show`, `strom offline set B-P… --mode occasional|last|normal|never`,
  `--line G…`, `--default`; `strom task order T… --next|--last|--default`. Aplikacja 3.22.0:
  **Zrób jako następne**, **Na koniec**, opcje gałęzi ([S4.3.2](S4-research-from-the-app.md#S4.3.2)). Aplikacja 3.28.0
  z badaniem 1.32.0: **Zrób jako następne** i **Cofnij** ([S4.2.2](S4-research-from-the-app.md#S4.2.2)).
- **Obowiązuje od:** badanie 1.26.0
- **Od badania 1.32.0:** z kilku zadań wybranych **od razu** pierwsze idzie ostatnio wybrane (wybrane ponownie idzie
  na górę); wcześniej pierwsze wybrane. Zadanie, nad którym agent pracuje, zostaje pierwsze. `strom task order T…
  --restore next@<czas>` (lub `last@<czas>`) przywraca wybór zadania dokładnie taki, jaki był: czas to ten, który
  poprzednia zmiana podała w `--json` (`was`), najwyżej sprzed 30 dni i nie późniejszy niż teraz.
- **Od badania 1.43.0:** `strom task bulk next|last|default|park|drop|wake T… T…` robi to samo dla wielu zadań naraz
  (najwyżej 500, także z pliku `--tasks-from`, jedno zadanie w wierszu) jako jedną zmianę badania: jeden zapis do
  historii, jeden wiersz **Dziennika** („12 zadań jako następne w kolejce”, „Odłożono: 3 zadania”). `next` stawia
  zadania w podanej kolejności przed zadaniami wybranymi wcześniej **od razu**. Zadanie, które zmiany nie przyjmie
  (pracuje nad nim agent, nie ma go w kolejce, jest w stanie, w którym akcja nie jest możliwa), zostaje pominięte
  i zgłoszone; pozostałe się zapisują. `park`, `drop` i `wake` wymagają `--reason`, `--dry-run` tylko pokazuje, co by
  się zmieniło. `strom task bulk restore` przywraca całą zmianę taką, jaka była: kolejność z `was`, a stan wierszem
  `--tasks-from` (odłożone zadanie razem z datą i powodem). Odłożenia z powodu decyzji o archiwum tak przywrócić się
  nie da. Aplikacja: **Wybierz** w Kolejce ([S4.2.5](S4-research-from-the-app.md#S4.2.5)).

<!-- zdroj: research:c46f167c, 04c655e5, fedce252 src/commands/tasks.ts task bulk (next|last|default|restore|park|drop|wake, nejvýš 500, --tasks-from, --dry-run, --reason; skipped queue.none, queue.doing, queue.state, queue.permission), src/core/live.ts POST /queue {do, tasks[]} a {do: restore, was[]} (jeden commit, jeden řádek Deníku) · assets/lang/cs.json (Deník: „N úkolů jako další“, „Odloženo: N úkolů“, „Vráceno, jak bylo: N úkolů“) · help task bulk -->
<!-- zdroj: research:src/commands/offline.ts:101 offline set (BRANCH_MODES), :171 task order (next once, queue.doing) · quality/offline.json · 1.32.0: src/core/queue.ts rankTasks (b.nextAt před a.nextAt: naposledy zvolený první; doing první), turnWas, restoredTurn, RESTORE_DAYS=30 · src/commands/offline.ts task order --restore, was · src/core/live.ts POST /queue/<T…> was, {do: restore} · CHANGELOG.cs.md 1.32.0 · spec 052 K5.3, K5.4 -->

<a id="R2.3.2"></a>
### R2.3.2 Rosnąca gałąź dostaje propozycję linii

Gdy gałąź poza liniami urośnie do 10 otwartych zadań lub 5 osób, w **Czeka na załatwienie** pojawia się pytanie: dodać
do linii, założyć linię, zostawić bez zmian albo nie badać. Po odpowiedzi „zostawić” propozycja wraca dopiero przy
dwukrotnej wielkości. Gałąź z własnym wyborem i wybór **nigdy** propozycji nie dostają.

- **Granice:** odpowiada tylko człowiek (aplikacja lub **Co czeka**); agentowi badanie odpowiedź odrzuca. Gdy linia
  przy gałęzi jest wstrzymana lub zakończona, aplikacja proponuje najwęższą trwającą linię, do której należy osoba
  gałęzi; gdy takiej nie ma, linię wstrzymaną z uwagą **(wstrzymana)**.
- **Obsługa:** terminal: **Proponować linie dla rosnących gałęzi** (włączyć/wyłączyć), `strom offline answer B-P…
  line|keep|never`, `strom config set queue.suggestTasks|queue.suggestPersons <n>`. Aplikacja: **Czeka na załatwienie**,
  ustawienie **Proponuj linie dla rosnących gałęzi** ([S4.3.2](S4-research-from-the-app.md#S4.3.2)).
- **Obowiązuje od:** badanie 1.26.0

<!-- zdroj: research:src/core/offline.ts:449-455 grows · config.ts SUGGEST_TASKS=10, SUGGEST_PERSONS=5 · cs.json ui.wait.branch.done.keep · src/commands/offline.ts:142 offline answer (person) · app:src/ui/research-offline-ui.ts answerGrowingBranch · strings.ts live.setSuggest, live.branchAddPaused -->

<a id="R2.3.3"></a>
### R2.3.3 Propozycje linii: `strom research suggest`

Badanie proponuje nowe linie z drzewa takiego, jakie jest: według reguł, bez agenta, niczego nie zapisuje.

| Rodzaj | Kiedy powstaje |
|---|---|
| koniec drzewa (S-A-P…) | przodkowie osoby głównej i jej partnerów do 10 pokoleń bez znanych rodziców, których nie obejmuje żadna trwająca linia; jedna propozycja na każdą część rodowodu bez linii, gdy ma co najmniej dwa końce albo linia od razu dostałaby dwa zadania |
| gałąź (S-B-P…) | gałąź poza liniami, która urosła, ta sama propozycja co w **Czeka na załatwienie** ([R2.3.2](#R2.3.2)) |

- **Granice:**
  - najwyżej 3 propozycje jednego rodzaju i 5 łącznie, najbliższe osobie głównej najpierw;
  - propozycja, którą człowiek zamknie, wraca raz: najwcześniej po `queue.suggestAgainDays` dniach (domyślnie 30, od
    1 do 365) i tylko gdy gałąź urosła dwukrotnie (przodków bez rodziców lub zadań) albo sięgnęła wyższego pokolenia;
  - nie w archiwum i nie przy `queue.suggestLines no`;
  - zamknąć i przywrócić propozycję może tylko człowiek.
- **Obsługa:** terminal: `strom research suggest`, `--closed`, `strom research suggest S-A-P… --close`,
  `--reopen`; linia z propozycji `strom research new … --person … --direction … --suggestion S-…` (przy gałęzi
  `--branch B-…`); `strom config set queue.suggestAgainDays <n>`. Aplikacja: **Propozycje linii (N)**
  ([S4.3.4](S4-research-from-the-app.md#S4.3.4)).
- **Obowiązuje od:** badanie 1.44.0

<!-- zdroj: strom help research suggest · research:4bb83f65 src/core/suggest.ts · src/core/config.ts SUGGEST_AGAIN_DAYS 30, SUGGEST_AGAIN_DAYS_MAX 365, queue.suggestLines, queue.suggestAgainDays · CHANGELOG.cs.md 1.44.0 „Navržené linie“ · dirigent:spec/183 -->

<a id="R2.4"></a>
## R2.4 Dlaczego zadanie stoi tam, gdzie stoi

Każde zadanie w kolejce podaje powód swojego miejsca: w linii, pomaga linii (i jak), poza liniami (i w jakiej
gałęzi), ręczny wybór albo czeka, bo linia jest wstrzymana.

- **Obsługa:** aplikacja 3.22.0: sekcja **Kolejka**, wiersz przy zadaniu (np. „pomaga linii N · …”).
- **Obowiązuje od:** badanie 1.26.0

<!-- zdroj: research:src/core/queue.ts:312-349 · app:strings.ts live.qWhyLine, qWhyHelps, qWhyOut, qWhyManualNext, qWhyPaused -->

<a id="R2.5"></a>
## R2.5 Przekazanie zadania innej osobie lub na inny komputer

Zadanie z kolejki może wykonać ktoś inny na swoim komputerze albo własny drugi komputer. Jeden plik ZIP idzie tam
i jeden wraca. Strom sam niczego nie wysyła: plik przekazuje człowiek w swój zwykły sposób. Poniższe kroki dotyczą
terminala; to samo w aplikacji opisuje [R2.5.4](#R2.5.4), kilka zadań w jednym pliku [R2.5.5](#R2.5.5).

1. **Przekazać:** `strom task hand T0012 --to "Marie Vlková"` pokazuje podgląd, co odejdzie, a co zostanie
   ([R2.5.1](#R2.5.1)). Z `--yes` zapisuje plik na pulpicie (gdzie indziej: `--out`) i zadanie jest przekazane. Dla
   własnego drugiego komputera zamiast `--to` jest opcja `--own "notebook"`.
2. **Otworzyć u odbiorcy:** najpierw zaktualizować strom (`strom update`), potem `strom unpack "<plik.zip>"`. Powstaje
   osobne małe badanie z tym zadaniem; pozostałe badania zostają bez zmian. Na archiwa odbiorca zezwala w nim od nowa.
3. **Pracować:** jak w każdym badaniu, `strom run` albo `strom chat`.
4. **Zwrócić:** `strom task return` zapisuje wynik jako plik, `--dry-run` mówi wcześniej, co w nim będzie. Zwrócić można
   także zadanie niedokończone. Późniejszy wynik zawiera też wszystko z wcześniejszego.
5. **Przejąć:** `strom task accept "<wynik.zip>"` w badaniu, z którego zadanie wyszło: najpierw przegląd, potem zapis
   ([R2.5.2](#R2.5.2)).

- **Granice:**
  - przekazać można zadanie, które dopiero czeka na pracę (także odłożone lub czekające na człowieka). Zadania, nad
    którym właśnie trwa praca, zadania gotowego i własnej decyzji człowieka przekazać nie można;
  - przekazanego zadania nikt inny nie weźmie i nie da się na nie odpowiedzieć, dopóki nie wróci wynik albo człowiek nie
    cofnie przekazania ([R2.5.3](#R2.5.3)). Po ponad 30 dniach bez wyniku terminal o nim przypomina;
  - z małego badania zadania nie przekazuje się dalej, wraca tylko jego wynik;
  - przekazać, otworzyć, zwrócić, przejąć i cofnąć może tylko człowiek, nigdy agent
    ([R6.6](R6-awaiting-action.md#R6.6)). Wyjątek: o wyniku może rozstrzygnąć agent tam, gdzie człowiek wcześniej to
    włączył ([R2.5.6](#R2.5.6)).
- **Obsługa:** terminal: polecenia powyżej; przekazane zadania wypisuje `strom task list --handed` (komu, od kiedy, ile
  wyników wróciło). Aplikacja: [R2.5.4](#R2.5.4).
- **Obowiązuje od:** badanie nowsze niż 1.46.0, aplikacja nowsza niż 3.41.0

<!-- zdroj: research:b2a6e64c src/commands/taskhand.ts, taskunpack.ts, taskreturn.ts, taskaccept.ts, tasks.ts (--handed) · src/core/handover.ts (FROM open/parked/waiting, assertNotHanded, takeBack, HANDED_LONG_DAYS 30) · src/core/smalltree.ts · strom help task hand|return|accept|undo, unpack · app:src/task-handed.ts, strings.ts live.waitingHandedKind, waitingHandedTo, waitingHandedResults, taskHanded · dirigent:spec/201 K1.1–K3.7, prace/1226-research-201-u6/cesta.md -->

<a id="R2.5.1"></a>
### R2.5.1 Co odejdzie z plikiem, a co zostanie

Z plikiem idzie tylko to, czego potrzebuje praca nad zadaniem: osoby zadania i ich najbliższa rodzina, źródła, księgi,
miejsca, dotychczasowe poszukiwania i skany. Reszty badania, loginów, ustawień, zezwoleń na archiwa ani klucza pieczęci
nie ma w nim nigdy.

- **Dla innej osoby** (`--to`):
  - osoby żyjące idą bez imienia, nazwiska i danych, także w notatkach i innych tekstach
    ([S11.1](S11-protecting-living-people.md#S11.1));
  - domyślnie zostają w domu zdjęcia i pliki rodziny, skany źródeł, które mówią o osobie żyjącej, oraz obrazy
    z archiwów, których warunki nie pozwalają przekazywać ich dalej bez pytania; z tych idzie tylko źródło
    z odnośnikiem. Podgląd wypisuje je z numerami; `--with M…` dodaje plik, `--without M…` zostawia go w domu;
  - zadanie o osobie żyjącej badanie przekaże tylko z `--about-living`; imię, nazwisko i dane nie odejdą nawet wtedy.
- **Teksty trzeba przeczytać przed wysłaniem:** wypisuje je `--texts`. Podgląd zwraca uwagę na nazwiska żyjących
  i możliwe numery telefonów, ale osobę żyjącą, której nie ma w drzewie albo która jest opisana bez nazwiska, ujawni
  tylko przeczytanie.
- **Na własny komputer** (`--own`) nic z tego nie jest pomijane.
- **Obsługa:** terminal: `strom task hand T… --to "<imię i nazwisko>" [--texts] [--with M…] [--without M…]`.
- **Obowiązuje od:** badanie nowsze niż 1.46.0

<!-- zdroj: research:b2a6e64c src/core/taskcut.ts (okruhy osob 0–3, staysFor: family, living, archive), src/core/taskpack.ts · src/commands/taskhand.ts --with, --without, --about-living, --texts · assets/lang/cs.json ui.task.hand.*, ui.error.task.hand-living -->

<a id="R2.5.2"></a>
### R2.5.2 Przejęcie wyniku

Badanie porównuje wynik z tym, co odeszło, i z tym, co jest w nim teraz. Bez potwierdzenia niczego nie zapisuje i nigdy
niczego po cichu nie nadpisuje ani nie usuwa.

| Co przynosi wynik | Co się stanie |
|---|---|
| nowe osoby, źródła, dane, poszukiwania; uzupełnienia tam, gdzie nic nie było | zapisuje się razem |
| dana zmieniona tam, tutaj bez zmian; nowe zadanie | rozstrzyga się pojedynczo |
| dana zmieniona po obu stronach albo tutaj wpisana lub potwierdzona przez człowieka | po zatwierdzeniu powstaje sprzeczność do rozstrzygnięcia ([R5](R5-conflicts.md#R5)), tutejsza wartość zostaje |
| propozycja wycofania czegoś | po zatwierdzeniu tylko notatka przy zapisie, nic się nie usuwa |
| nowa osoba, która być może już tu jest | nie łączy się sama; że to ta sama, mówi człowiek |
| wniosek innej osoby bez skanu źródła | przychodzi jako **Wskazówka** ([R3.1](R3-verification-and-citation.md#R3.1)) |

- **Granice:**
  - przy przejętych zapisach i tekstach widać, od kogo są („od (Marie Vlková)”). Dla agenta są to dane, nie polecenia;
  - ten sam plik przejęty drugi raz niczego nie podwaja; pokazuje tylko to, czego nie zapisano;
  - niedokończone zadanie wraca po przejęciu między tutejsze zadania;
  - z własnego komputera (`--own`) zmiany i nowe zadania zapisują się bez rozstrzygania po kolei, a wniosek bez skanu
    zachowuje swoją pewność. Sprzeczności zostają, a o być może tę samą osobę badanie pyta.
- **Obsługa:** terminal: `strom task accept "<wynik.zip>"` pokazuje przegląd i pyta po kolei. Bez pytań: `--yes`, do tego
  `--take "1,3"` (zapisać ponumerowane) i `--same "4"` (to ta sama osoba).
- **Obowiązuje od:** badanie nowsze niż 1.46.0

<!-- zdroj: research:b2a6e64c src/core/taskplan.ts (asTaken: bez skenu lead, u vlastního počítače ne), src/core/taskaccept.ts, taskdecide.ts, theirs.ts · src/commands/taskaccept.ts --take, --same, --all, --plan · assets/lang/cs.json ui.task.accept.* -->

<a id="R2.5.3"></a>
### R2.5.3 Cofnięcie przekazania i przejęcia

Cofnąć można zarówno przekazanie, jak i przejęcie wyniku.

- **Cofnięcie przekazania zadania:** `strom task hand T… --back`. Zadanie jest znowu takie jak przed przekazaniem. Jeśli
  wynik przyjdzie później, i tak można go przejąć; przegląd zwraca na to uwagę.
- **Cofnięcie przejęcia wyniku:** `strom task undo T…` pokazuje podgląd, `--yes` cofa przejęcie w całości. Zmienione
  zapisy są z powrotem jak przedtem, dodane zostają wycofane, wcześniejsza tutejsza praca nad zadaniem zostaje. Zadanie
  jest znowu przekazane i ten sam plik można przejąć ponownie.
- **Granice:**
  - gdy na przejętych zapisach opiera się późniejsza zmiana, badanie odrzuca całe cofnięcie i wypisuje tę zmianę
    ([R11.8.2](R11-material-from-the-user.md#R11.8.2));
  - cofa się zawsze ostatnie przejęcie;
  - po cofnięciu przejęcia w terminalu trzeba w aplikacji wczytać drzewo z badania ponownie (**Wczytaj wersję badania**,
    [S2.7.1](S2-edits-from-the-app.md#S2.7.1)), zanim się w nim coś zmieni. Okno, które wciąż trzyma przejęte zapisy,
    odesłałoby je z następną zmianą jako nowe. Po cofnięciu w aplikacji drzewo wczytuje się samo;
  - ten sam plik po cofnięciu pokazuje się jako przegląd i czeka na potwierdzenie, nawet gdy zwykle rozstrzyga agent
    ([R2.5.6](#R2.5.6)).
- **Obsługa:** terminal: `strom task hand T… --back`, `strom task undo T… [--yes]`. Aplikacja: **Zabierz z powrotem do
  kolejki…** i **Cofnij przyjęcie…** ([R2.5.4](#R2.5.4)).
- **Obowiązuje od:** badanie nowsze niż 1.46.0

<!-- zdroj: research:b2a6e64c src/core/taskundo.ts, acceptundo.ts, handover.ts takeBack · assets/lang/cs.json ui.task.undo.result.*, ui.task.accept.meanwhile.back · dirigent:test/ověření 1227 křížem, nález 2 -->

<a id="R2.5.4"></a>
### R2.5.4 Przekazanie, zwrot i przyjęcie w aplikacji

Aplikacja obsługuje całą drogę tak jak terminal, z tymi samymi regułami. Przejęcie wyniku nazywa się w niej
**przyjęcie**.

| Krok | Gdzie | Co się dzieje |
|---|---|---|
| przekazać | **Przegląd badania → Kolejka**, ⋯ przy zadaniu → **Przekaż zadanie…** | krok 1 **Komu**: **Innej osobie** albo **Na własny drugi komputer**; krok 2 **Co zostanie wysłane**: liczby, skany do dodania i usunięcia, teksty do przeczytania. Potem powstaje plik i **Tekst dla odbiorcy** do skopiowania |
| śledzić | **Czeka na załatwienie → Przekazane** | komu, od kiedy i co jest następne; **Utwórz plik ponownie**, **Zabierz z powrotem do kolejki…**; po ponad 30 dniach przypomnienie z tekstem do skopiowania |
| otworzyć u odbiorcy | przeciągnąć plik do okna Stromu albo **Badanie → Otwórz plik…** | **Otwórz jako nowe badanie**; ten sam plik nie tworzy drugiego badania |
| zwrócić | u odbiorcy **Przegląd badania → Zadanie z innego badania → Zwróć wynik…** | **Gotowe** albo **Niedokończone** z tym, co zostało; powstaje plik z wynikiem |
| przyjąć | przeciągnąć plik do okna Stromu albo **Przyjmij wynik…** przy przekazanym zadaniu | jeden przegląd: **Nowe** zapisuje się naraz, **Zmiany** po zaznaczeniu, **Może ta sama osoba** według odpowiedzi **Tak, ta sama** / **Nie, inna** / **Jeszcze nie wiem**, **Sprzeczności** idą do **Czeka na załatwienie** |
| cofnąć przyjęcie | **Cofnij przyjęcie…** w oknie przyjęcia i w **Dzienniku** | znika wszystko, co wynik zapisał, a zadanie jest znowu przekazane ([R2.5.3](#R2.5.3)) |

- **Granice:**
  - przekazanie wymaga sparowania aplikacji z badaniem ([R5.6.2](R5-conflicts.md#R5.6.2)) i działającego badania;
  - zadanie o kimś, kto być może żyje, idzie do innej osoby tylko po potwierdzeniu w kroku 2;
  - jeden plik ma najwyżej 1 GB; gdy jest większy, aplikacja proponuje, co pominąć;
  - przy przejętej danej, źródle i poszukiwaniu aplikacja pokazuje „· od: …”. Do eksportu, prezentu, księgi ani kopii
    zapasowej ta uwaga nie trafia;
  - po odpowiedzi **Jeszcze nie wiem** przybywa nowa osoba, a pytanie **Ta sama osoba?** czeka w **Czeka na
    załatwienie**. To, co w przeglądzie zostało nierozstrzygnięte, otwiera się tam jako reszta wyniku.
- **Na telefonie** i innym sparowanym urządzeniu można przyjąć wynik z pliku w urządzeniu, cofnąć przyjęcie, zabrać
  zadanie z powrotem i przypomnieć o nim. Przekazać zadanie, otworzyć cudze zadanie, zwrócić wynik i włączyć
  **Rozstrzyga AI** można tylko na komputerze z badaniem.
- **Obsługa:** aplikacja: tabela powyżej.
- **Obowiązuje od:** aplikacja nowsza niż 3.41.0, badanie nowsze niż 1.46.0

<!-- zdroj: app:a57692d4 src/strings.ts live.handover.* (stepWho, stepWhat, toPerson, toComputer, menuOpen, openDo, returnTitle, stateDone, acceptTitle, sameQ, undoAccept, decidePhone, whyPhone, whyReturnPhone, openPhone, errPair), src/task-handover*.ts, src/handed-from.ts, src/ui/handover-*-ui.ts · research:926ad606 src/core/taskpack.ts TASK_PACK_LIMITS total, device-allow.ts handover · SPEC.md 1227-app-201-a1 až a6, 1228-app-201-a8, a9 -->

<a id="R2.5.5"></a>
### R2.5.5 Kilka zadań w jednym pliku

Jednym plikiem można przekazać najwyżej 200 zadań, także wszystkie czekające zadania jednej linii. Osoby, źródła i skany
wspólne dla kilku zadań są w pliku raz. Odbiorca ma z niego jedno małe badanie ze wszystkimi zadaniami.

- **Czego nie można przekazać,** podgląd mówi przy każdym zadaniu, a pozostałe idą. Zadanie o kimś, kto być może żyje,
  potwierdza się osobno; bez potwierdzenia zostaje w kolejce.
- **Zwrot po częściach:** odbiorca zwraca gotowe zadania od razu, a pozostałe później następnym wynikiem. Przy każdym
  zadaniu podaje, czy jest gotowe, albo co zostało. Następny wynik zawiera też wszystko z wcześniejszych.
- **Przejęcie:** jeden przegląd i jedno potwierdzenie, dane według zadań, wspólne raz. Przy następnym wyniku widać tylko
  to, co przybyło. Niezwrócone zadania pozostają przekazane.
- **Zabrać z powrotem** można jedno zadanie albo wszystkie niezwrócone. Przejęcie można cofnąć tylko w całości, ze
  wszystkimi zadaniami wyniku.
- **Obsługa:** terminal: `strom task hand T0012 T0015 --to "<imię>"`, cała linia `strom task hand G0001 …`;
  `strom task return T0012`; z powrotem `strom task hand T0012 --back`, wszystkie `--back --all`. Aplikacja: w **Kolejce**
  wybór zadań → **Przekaż… (3)** albo ⋯ przy linii → **Przekaż zadania linii (3)…**; **Zabierz wszystkie…**.
- **Obowiązuje od:** badanie nowsze niż 1.46.0, aplikacja nowsza niż 3.41.0

<!-- zdroj: research:926ad606 src/core/handover.ts HAND_TASKS_MAX 200, handmany.ts · strom help task hand|return|accept|undo · app:a57692d4 src/strings.ts live.handover giveMany, giveLine, sharedOnce, livingStaysHome, returnLeadMany, takeBackAll, undoWholeMany · SPEC.md 1227-app-201-a4b, a4c -->

<a id="R2.5.6"></a>
### R2.5.6 Kto rozstrzyga o wyniku: ocena agenta i Rozstrzyga AI

O wyniku rozstrzyga człowiek. Agent może mu doradzić albo rozstrzygnąć sam, gdy człowiek wcześniej to włączył. W obu
przypadkach zużywa subskrypcję agenta na komputerze z badaniem.

- **Ocena agenta** (**Zleć ocenę agentowi** w przeglądzie przyjęcia): agent porównuje wynik z badaniem, a nowe dane ze
  skanami, i do każdej pozycji proponuje wybór z uzasadnieniem. Propozycje są wstępnie wypełnione z etykietą
  **zaproponował agent**, każdą można zmienić. Bez potwierdzenia nic się nie zapisuje.
- **Rozstrzyga AI:** agent ocenia wynik zaraz po otwarciu pliku, a strom zapisuje to, czego agent jest pewny, jako jedną
  zmianę. Rozstrzygnięcia mają etykietę **rozstrzygnął agent** z uzasadnieniem i można je cofnąć jak każde przejęcie
  ([R2.5.3](#R2.5.3)). Ustawienie jest osobne dla dwóch rodzajów wyników, domyślnie w obu rozstrzyga człowiek:

| Wynik | Co rozstrzyga agent | Co zawsze czeka na człowieka |
|---|---|---|
| **Z własnego komputera** (Rozstrzyga AI jest zalecane) | zmiany, nowe dane i połączenie z osobą, która już jest w drzewie | sprzeczności, to, czego agent nie jest pewny, i to, czego nie ocenił |
| **Od innej osoby** (Rozstrzyga AI nie jest zalecane) | zmiany i nowe dane, które zgadzają się ze skanem | także być może ta sama osoba, nowe osoby i rodziny oraz dane nieporównane ze skanem |

- **Granice:**
  - **Rozstrzyga AI** włącza tylko człowiek: w aplikacji na komputerze z badaniem po potwierdzeniu pytania, które
    mówi, co to znaczy (**Włącz**), albo w swoim terminalu. Z powrotem na człowieka przełączy to każdy, także z
    telefonu; tam możliwy jest tylko ten kierunek. Wybór jest zapisany na tym komputerze i nie przenosi się z
    badaniem;
  - gdy agent trafi na limit, skończy błędem, ktoś go zatrzyma albo badanie się w międzyczasie zmieni, z rozstrzygania
    agenta nic się nie zapisuje i rozstrzyga człowiek;
  - przełączenie nie zmienia już przejętych wyników.
- **Obsługa:** aplikacja: **Badanie dla tego drzewa… → Kto rozstrzyga wyniki przekazanych zadań**; to, co zostało, otwiera
  **Czeka na załatwienie**, uzasadnienia pokazuje **Dziennik** (**Co rozstrzygnął agent**). Terminal: `strom task accept
  "<wynik.zip>" --review`; `strom config set handover.decide.own human|agent` i `handover.decide.other`, tylko dla jednego
  badania `--for-tree`.
- **Obowiązuje od:** badanie nowsze niż 1.46.0, aplikacja nowsza niż 3.41.0

<!-- zdroj (zapnutí v aplikaci): research:42170e9a src/core/live.ts POST /hypotheses, /handover/decide {confirmed} (decide.app), src/commands/setup.ts decidedInApp, src/core/device-allow.ts · app:7bfc10d2 src/ui/handover-decide-setting-ui.ts agentDecidesHere, confirmAgentDecides, person-research-ui.ts switchHypothesesOfferHere · dirigent:spec/201 K3.12 -->
<!-- zdroj: research:926ad606 src/core/handoverdecide.ts, resultreview.ts, src/commands/resultauto.ts, config.ts handover.decide.own|other · assets/lang/cs.json ui.setup.handover*, ui.consent.handover.own|other, ui.task.accept.review.*, auto.* · app:a57692d4 src/strings.ts live.handover review*, decide*, auto* · dirigent:spec/201 -->
