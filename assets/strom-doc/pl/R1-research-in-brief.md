<a id="R1"></a>
# R1 Badanie w skrócie

Jak badanie działa jako całość, na jednej stronie. Każda sekcja prowadzi do rozdziału z dokładnymi zasadami. Opisuje
badanie 1.25.2 i aplikację Strom 3.21.2; zmiany z nowszej wersji mają przy sobie jej numer.

<a id="R1.1"></a>
## R1.1 Badanie to zapis, nie rozmowa

Badanie to folder na komputerze. Agent AI (na przykład Claude Code lub Codex) zapisuje do niego tylko poleceniem
`strom`: osoby, wydarzenia, źródła, przeprowadzone wyszukiwania, hipotezy i sprzeczności. Co nie jest zapisane
w badaniu, przepada wraz z końcem sesji, dlatego agent zapisuje na bieżąco.

- **Granice:** nic nie jest usuwane. Błędną daną wycofuje się z podaniem powodu, zmienioną daną poprawia się z podaniem
  powodu, a w historii zostaje także pierwotna postać.
- **Obowiązuje od:** badanie 1.0.0

<!-- zdroj: research:assets/method/core.md „Nothing is deleted“, „Write as you go“ -->

<a id="R1.2"></a>
## R1.2 Nad czym agent pracuje

Co badanie bada, wyznaczają **linie**: przodkowie osoby, potomkowie osoby albo jedno pytanie. Z linii powstają
zadania, a otwarte zadania tworzą jedną **kolejkę**. Agent zawsze bierze pierwsze zadanie z kolejki. Praca nad ludźmi,
do których nie sięga żadna linia, przychodzi dopiero po pracy nad liniami.

- Zadania mają rodzaje w kolejności, w jakiej idą przy poza tym równym miejscu w kolejce: materiały od użytkownika,
  gdzie są akty, potwierdzenie powiązania, weryfikacja, wzbogacenie osoby, wniosek do archiwum, opowieść.
- **Najpierw drzewo, potem ponad nim:** rodziny znalezionej w aktach, której z drzewem nie łączy żadne udokumentowane
  powiązanie, nie bada się dalej, dopóki powiązanie nie zostanie udokumentowane
  ([R10.4](R10-people-and-hypotheses.md#R10.4)).
- Co badanie robi z materiałami od użytkownika: [R11](R11-material-from-the-user.md).
- Szczegółowo: [R2](R2-lines-and-queue.md).

<!-- zdroj: research:src/core/queue.ts LEVEL_ORDER · assets/method/core.md „The tree first, then above it“ -->

<a id="R1.3"></a>
## R1.3 Jak agent pracuje: sesje

Agent pracuje w **sesjach**. Jedna sesja to jedno zadanie z limitem czasu. Na końcu agent zapisuje, co jest gotowe
i co ma przyjść dalej, i zamyka sesję. Przy samodzielnej pracy idzie sesja za sesją, dopóki jest praca i pozwala
na to warunek ustawiony przez człowieka (na przykład tempo tygodniowego limitu subskrypcji).

- Badanie może być też tylko **Archiwum Strom**, nad którym agent nie pracuje: [R7.8](R7-when-the-agent-works.md#R7.8).
- Szczegółowo: [R7](R7-when-the-agent-works.md).
- Gdzie rozmawia się z agentem (terminal, aplikacja Claude albo ChatGPT) i czego strom gdzie pilnuje: [R12](R12-where-the-agent-works.md).
- Co sesje znalazły dzień po dniu i co pozostaje otwarte: `strom diary` ([R1.11](#R1.11)).

<!-- zdroj: research:src/commands/run.ts · assets/method/core.md „The time is strom's to say“ -->

<a id="R1.4"></a>
## R1.4 Jak badanie waży dowody

Agent pracuje według **Genealogical Proof Standard** (GPS): rzetelne wyszukiwanie, cytowanie każdej danej, analiza
i porównanie dowodów, rozwiązywanie sprzeczności i spisany wniosek, który zrozumie kolejny badacz.

- Każda dana ma stopień pewności: **Wskazówka**, **Możliwe**, **Prawdopodobne**, **Udokumentowane**. Drzewo
  genealogiczne, pamięć rodzinna i indeks są zawsze tylko wskazówką: indeks prowadzi do wpisu, dokumentuje dopiero
  sam wpis (indeksu pilnuje kod od badania 1.28.0). Szczegółowo: [R3](R3-verification-and-citation.md).
- Imiennik nie jest szukaną osobą. Osobę wyznacza rok, miejsce, dom, zawód, mąż lub żona i rodzice. Dwa akty
  z tym samym imieniem i innymi rodzicami to dwie osoby. Identyfikacja osób, ich imiona i nazwiska oraz konkurujące
  hipotezy: [R10](R10-people-and-hypotheses.md).
- Nieudane wyszukiwanie to wynik. Zapisuje się, co dokładnie przeszukano, aby tej samej księgi nie przeszukiwać
  dwa razy.
- Gdy akty się różnią, agent nie wybiera po cichu: zapisuje **sprzeczność**. Szczegółowo: [R5](R5-conflicts.md).
- Miejsce dostaje położenie na mapie tylko wtedy, gdy jest pewne, które to miejsce. Szczegółowo: [R4](R4-places.md).

<!-- zdroj: research:assets/method/core.md (úvod, „Certainty is explicit“, „A namesake is not your person“, „Negative results are results“) · src/core/evidence.ts isWeak (rejstřík od 1.28.0) -->

<a id="R1.5"></a>
## R1.5 Co rozstrzyga człowiek

Niektóre decyzje należą tylko do człowieka. Badanie pyta o nie w **Czeka na załatwienie**, a agent nie odpowiada za
człowieka.

- Co czeka na człowieka (listy, skany do pobrania, pytania o miejsca, sprzeczności, hipotezy, opowieści do
  zatwierdzenia) i gdzie się to załatwia: [R6](R6-awaiting-action.md).
- Hipotezę rozstrzyga człowiek, a agent proponuje rozstrzygnięcie (od badania 1.28.0):
  [R10.3.1](R10-people-and-hypotheses.md#R10.3.1). Od badania 1.29.0 to wybór badania: bez zapisanego wyboru
  rozstrzyga agent (**Rozstrzyga AI**), **Rozstrzyga człowiek** wybiera człowiek:
  [R10.3.2](R10-people-and-hypotheses.md#R10.3.2).
- Decyzja człowieka obowiązuje. Agent zmienia ją tylko na podstawie nowego źródła: [R5.4](R5-conflicts.md#R5.4).
- Położenie miejsca wprowadzone przez człowieka się nie zmienia: [R4.3](R4-places.md#R4.3).
- Ustawienia, które zmieniają, co wolno agentowi, potwierdza człowiek (na przykład warunek samodzielnej pracy,
  [R7](R7-when-the-agent-works.md)).

<!-- zdroj: research:assets/method/waiting.md · src/core/conflicts.ts againAllowed · src/core/placeid.ts personsHand · src/core/config.ts run.gate · src/commands/analysis.ts hypothesis decide (person, od 1.28.0) -->

<a id="R1.6"></a>
## R1.6 Badanie i aplikacja Strom

Aplikacja Strom pokazuje badanie jako drzewo genealogiczne: osoby, dane z ich stopniem pewności, źródła i sprzeczności,
a gdy agent pracuje, także bieżącą pracę. Zmiany w aplikacji wracają do badania. Zmiana danej, którą udokumentował
akt, nie nadpisuje jej, lecz staje się sprzecznością ([R5](R5-conflicts.md)). Współpracę aplikacji i badania opisze
część S.

<!-- zdroj: research:src/core/sync.ts:1-19 · app:strings.ts research.knows -->

<a id="R1.7"></a>
## R1.7 Jak badanie czyta skany

Większość danych pochodzi ze skanów ksiąg metrykalnych i innych ksiąg. Badanie najpierw ustala księgę, skany pobiera
tylko przez program pobierający archiwum i tylko te potrzebne. Księgę przeglądają **czytelnicy** (`strom read`):
samodzielni agenci, każdy z partią skanów. Wpis, który będzie cytowany, główny agent czyta sam z wycinka w pełnej
rozdzielczości i zapisuje go z wycinkiem i transkrypcją. Odczyt modelem AI nie jest stuprocentowy; ważne dane powinien
najlepiej sprawdzić jeszcze człowiek.

- Szczegółowo, z przebiegiem krok po kroku: [R8](R8-reading-scans.md).
- **Obowiązuje od:** badanie 1.0.0

<!-- zdroj: research:assets/method/reading.md · assets/method/locate.md · assets/method/recording.md · src/commands/read.ts:183-200 -->

<a id="R1.8"></a>
## R1.8 Jak działa Strom: `strom doc`

Ta dokumentacja jest dołączona do badania i czyta się ją także bez internetu. `strom doc` wypisuje spis treści,
`strom doc R10.1` jedną zasadę razem z zasadami pod nią, a `strom doc <słowa>` szuka w nagłówkach, słowniczku pojęć
i tekście.

- **Granice:**
  - numer można napisać także małymi literami lub z myślnikiem (`r4.3`, `R4-3`). Nieznany numer kończy się błędem,
    który podaje najbliższe numery;
  - wyszukiwanie nie zwraca uwagi na znaki diakrytyczne ani wielkość liter. Pokazuje najwyżej 10 zasad, najlepsze
    pierwsze, i ile jest dalszych (`--limit` inna liczba);
  - tekst jest w języku badania (`--lang` inny). Język, na który dokumentacja nie jest przetłumaczona, dostaje
    angielski z uwagą;
  - przy zasadzie jest odnośnik do tej samej zasady na stromapp.info;
  - działa także poza badaniem i w Archiwum Strom i niczego nie zapisuje.
- **Tylko metodyka:** na pytanie człowieka, jak lub dlaczego Strom coś robi, agent odpowiada według `strom doc`:
  z numerem zasady i z odnośnikiem, który `strom doc` wypisuje.
- **Od badania 1.40.0:** `strom doc <kod>` wyjaśnia komunikat stromu według jego kodu (tak, jak go podaje `--json`
  w polu `code`): co komunikat mówi, co zrobić, i jego zasady w tej dokumentacji
  („Jego zasady w Jak działa Strom:”). Zasady to te, które strom przypisał do komunikatu (na przykład
  [R14.1](R14-seal-and-integrity.md#R14.1) do komunikatów o drzewie zmienionym poza stromem i o pieczęci innym kluczem), i te, których tekst kod
  wymienia. `--json` daje kod, komunikat, radę i zasady.
- **Obsługa:** terminal: `strom doc`, `strom doc R2.3`, `strom doc hypotéza --lang en`,
  `strom doc <kod>`, `--json`. Pomoc dla
  człowieka (`strom help --human`) kończy się odnośnikiem do `strom doc`. Aplikacja ma tę samą dokumentację w **Jak
  działa Strom** ([A1.7](A1-the-app-in-brief.md#A1.7)).
- **Obowiązuje od:** badanie 1.28.0; komunikat według kodu badanie 1.40.0

<!-- zdroj: research:402a0af7, a7318b03 src/core/doc.ts CODE_RULES (tree.changed-outside→R14.1, tree.git-damaged→R14.1, tree.index-leftovers→R14, seal.other-key→R14.1, tree.history-reverted→R14.1.1; pravidla, jejichž text kód jmenuje) · src/commands/doc.ts (kód: message, hint, rules; --json) · assets/lang/cs.json ui.docs.code, ui.docs.code.rules · strom help doc (97f24e5a) · CHANGELOG.cs.md výzkumu 1.40.0 „Nápověda Stromu v rozhovoru“ -->
<!-- zdroj: research:src/commands/doc.ts (SEARCH_ROWS=10, --limit, ui.docs.fallback, docUrl) · src/core/doc.ts · assets/strom-doc/ (PIN) · src/agents/files.ts:188 "answer from `strom doc`" · src/cli/help.ts (help --human, poslední řádek) · CHANGELOG.cs.md 1.28.0 · commity 314ab218, 4acfb170 -->

<a id="R1.9"></a>
## R1.9 Pytania o dane drzewa: `strom query`

Na pytanie o dane drzewa (ilu młynarzy jest w rodzie, kto mieszkał pod numerem 12, kto urodził się w jednym miejscu
w jednym stuleciu) odpowiada jedno wywołanie `strom query`. Wypisuje wiersz dla każdej danej osoby: kto to jest i jak
jest spokrewniony z osobą wyjściową, co dana mówi, gdzie, kiedy, na ile jest pewna i z jakiego źródła. Polecenie tylko
czyta: niczego nie weryfikuje i niczego nie zapisuje.

- **Granice:**
  - dana rodziny (małżeństwo) ma wiersz dla każdego partnera. Wycofane osoby i dane nigdy, obalone dane tylko
    z `--status disproven`;
  - pokrewieństwo z osobą wyjściową (ustawienie `main.person`, w przeciwnym razie `--of P…`) jest słowami w języku
    badania, ze stroną i pokoleniem, na przykład **dziadek, ze strony ojca (G3)**. G1 to osoba wyjściowa, G2 jej
    rodzice. Bez osoby wyjściowej albo gdy jest wycofana, `strom query` odmawia i mówi, jak dalej
    (`strom config set main.person P…` albo `--of P…`);
  - czyje dane (`--kin`): `ancestors` osoba wyjściowa i linia prosta; `blood` (domyślnie) przodkowie i wszyscy ich
    potomkowie, także gałęzie boczne; `family` krewni i ich partnerzy; `all` całe drzewo;
  - filtry obowiązują wszystkie naraz: `--kind` (rodzaj danej: OCCU, RESI, BIRT …; nieznany rodzaj zostaje odrzucony
    z listą prawidłowych), `--occupation`, `--value` (powtórzony: którekolwiek ze słów), `--place`, `--house` (12
    znajdzie też č. 12 i Nr. 12), `--years` (1750-1850 lub jeden rok), `--surname` (także inne formy nazwiska:
    Horáková), `--source` (S… lub słowa tytułu), `--status`;
  - słowo jest szukane na początku słowa w wartości, opisie lub przyczynie danej, nie w notatce, bez względu na znaki
    diakrytyczne. Zawód jest szukany także w formach czeskich, niemieckich, łacińskich i polskich (mlynar znajdzie też
    Müller i molitor) oraz we własnych formach badania ([R1.9.2](#R1.9.2)); nagłówek wypisu wymienia te formy. Zawód,
    którego nie zna żadna lista, jest szukany tylko w zapisanej formie i wypis to mówi. `--exact` szuka tylko samego słowa;
  - `--count` wypisuje tylko liczby osób i danych; `--by generation|kin|place|decade|surname` dzieli je na grupy
    (według pokolenia gałęzie boczne mają własną grupę), bez `--count` wiersze według grup. Wiersze idą stronami
    (`--limit`, najwyżej 100, `--page`); `--json` daje przy osobie także odnośnik, który otwiera ją w aplikacji Strom;
  - osoby, które mają szukane słowo tylko gdzie indziej (imię, notatka), są liczone osobno, z poleceniem `strom find`,
    które je znajdzie. Gdy nic się nie znajdzie, wypis proponuje `strom find` i szerszy krąg `--kin`.
- **Tylko metodyka:** na pytanie o dane agent odpowiada jednym wywołaniem `strom query`, nie szukaniem osoba po osobie.
  Osobę wymienia z imienia i nazwiska z ID w nawiasie (Jan Horák (P0012)), pokrewieństwo całe, tak jak podał je
  `strom query`, nigdy skrócone, a źródło tytułem z S… w nawiasie. Przy każdej danej mówi, na ile jest pewna: jako
  fakt tylko udokumentowaną; prawdopodobna i możliwa dana ani wskazówka nie są udokumentowane. Wiersz `strom query`
  nie wystarczy, by stwierdzić, czyj jest zapis i kto jest kim, ani by zweryfikować lub zapisać daną: to idzie dalej
  ze źródeł i według metodyki ([R3](R3-verification-and-citation.md), [R10](R10-people-and-hypotheses.md)).
- **Obsługa:** terminal: `strom query`, na przykład `strom query --occupation mlynar --count --by generation`;
  `strom app --person P…` otwiera aplikację Strom na osobie (aplikacja przed 3.21 otwiera drzewo). `strom find` nadal
  szuka słowa w dowolnym tekście badania ([R1.13](#R1.13)), a jego pomoc odsyła do `strom query`. `strom facts …` niczego nie wykonuje:
  mówi **„strom facts” to teraz „strom query” (te same opcje)** i całe wywołanie ze `strom query`.
- **Obowiązuje od:** badanie 1.32.0

<!-- zdroj: research:src/commands/query.ts (popis, volby, KIN_SETS, FACT_GROUPS, LIST_PAGE_MAX=100, elsewhereOf, tries) · src/core/query.ts (hlavička, kinSet, SHOWN_STATUSES, ASKED_STATUSES) · src/core/occupations.ts · src/commands/analysis.ts help find („the facts recorded of people … strom query“) · src/cli/execute.ts RENAMED, renamedCommand · src/agents/files.ts AGENTS.md „Questions over the data“ · src/commands/start.ts app --person · cs.json ui.query.*, ui.error.command.renamed · test/cli/query.test.ts · CHANGELOG.cs.md 1.32.0 · spec 081 K1–K7 · query bez hlavní osoby / odvolaná: src/commands/query.ts ofPerson (query.no-main, query.retracted), cs.json ui.error.query.*, commit 6cdab11b -->

<a id="R1.9.1"></a>
### R1.9.1 Opowieści: `strom query --story`

- `--story <słowo>` wypisuje osoby i pary, w których opowieści jest to słowo: wiersz na opowieść, ze zdaniem, w którym
  słowo jest, i ze źródłami, na których zdanie się opiera.
- **Granice:**
  - słowo jest szukane jak przy `--value` (bez względu na znaki diakrytyczne, z formami zawodu, `--exact`);
    powtórzone: którekolwiek;
  - długie zdanie jest skrócone wokół słowa. Opowieść czekająca na zatwierdzenie (także nowa wersja zatwierdzonej)
    ma **szkic**;
  - źródła zdania to te, które zdanie wymienia, w przeciwnym razie źródła danych opowieści z lat, o których zdanie
    wspomina. Gdy nie da się ich ustalić, wiersz pokazuje **źródła całej opowieści**;
  - opowieść pary ma wiersz dla każdego partnera. Pozostałe filtry wybierają osoby (te z pasującą daną); `--by` tylko
    `generation`, `kin`, `surname`.
- **Tylko metodyka:** opowieść opowiada dane na nowo. Agent odpowiada z danych i źródeł; opowieść tylko pokazuje, gdzie
  szukać.
- **Obowiązuje od:** badanie 1.32.0

<!-- zdroj: research:src/commands/query.ts (--story, --by place|decade odmítnuto, storyText, storyData) · src/core/query.ts findStories (hlavička: sourcesNamed, storySources, basis sentence|story) · cs.json ui.query.story.* · src/agents/files.ts „A story retells the facts“ · CHANGELOG.cs.md 1.32.0 -->

<a id="R1.9.2"></a>
### R1.9.2 Własne formy zawodów: `strom occupation`

Wbudowaną listę zawodów (83 zawody, każdy w formach czeskich, niemieckich, łacińskich i polskich) można uzupełnić
o własne formy badania: inny język, dawną pisownię lub zawód, którego lista nie zna. `strom query --occupation`
([R1.9](#R1.9)) znajdzie wtedy wszystkie formy jako jeden zawód, także z `--exact`, `--count` i `--story`
([R1.9.1](#R1.9.1)).

- **Granice:**
  - `strom occupation add` przyjmuje co najmniej dwie formy jednego zawodu. Forma, którą lista zna, dołącza do siebie
    pozostałe (kolejna forma młynarza); formy, których lista nie zna, są nowym zawodem. Forma jest w języku badania,
    inny język pisze się kodem przed formą: `de:Ölschläger`. Gdy formy są już jednym zawodem, nic się nie zapisuje;
  - każda grupa zachowuje, kto ją dodał (człowiek ręcznie lub agent podczas badania), dzień i z `--source` źródło,
    w którym forma wystąpiła;
  - człowiek dodaje i usuwa formy we własnym terminalu, bez agenta, i może usunąć każdą własną formę badania. Agent
    usuwa tylko formę dodaną przez agenta; tego, co dodał człowiek, nigdy nie zmienia ani nie usuwa. Wbudowana lista
    zostaje bez zmian;
  - `strom query` powie, gdy szukanego zawodu nie ma na żadnej liście (szukana jest tylko zapisana forma), i poda
    polecenie, które doda jego formy: „{słowo}: zawodu nie ma na liście, szukana jest tylko ta forma; inne formy doda:
    strom occupation add {słowo} <forma> [la:<forma> …]”;
  - własna lista to plik badania `quality/occupations.json` pod pieczęcią ([R14](R14-seal-and-integrity.md)). Gdy nie
    da się go odczytać, `strom query` i `strom occupation list` szukają tylko na wbudowanej liście i mówią to jednym
    wierszem ze `strom repair`; `add` i `remove` nic na nim nie zapiszą.
- **Tylko metodyka:** zawód, którego `strom query` nie znajdzie na żadnej liście, lub formę ze źródła, której lista nie
  ma, agent dodaje przez `strom occupation add … --source S…` razem z pozostałymi formami i mówi o tym użytkownikowi.
- **Obsługa:** terminal: `strom occupation add olejník de:Ölschläger`; `strom occupation list` (grupy badania: kto,
  kiedy, źródła), `strom occupation list mlynar` (formy jednego zawodu, własne z `*`), `strom occupation list --all`
  (wszystkie zawody); `strom occupation remove de:Ölschläger`.
- **Obowiązuje od:** badanie 1.32.0

<!-- zdroj: research:src/commands/occupation.ts (add: aspoň dva tvary, --source ověřený pramen, by human | agent podle tree.personWrites; list: bez slova skupiny s by/at/sources, se slovem tvary s * u vlastních, --all; remove: agent jen své, persons, builtin, unknown) · src/core/occupations.ts (OCCUPATIONS_FILE quality/occupations.json, parseForm kód jazyka, addOccupation: nic se nezapíše, když už jedno povolání; mergeOccupations, ownOrRefuse: nečitelný soubor → UsageError strom repair; writeOwn putFile zapečetěná operace) · src/commands/query.ts:254–265 (ui.query.occupation.unknown, ui.occupation.unreadable) · assets/terms/occupations.json (83 skupin) · src/agents/files.ts AGENTS.md „An occupation strom query says is in no list“ · cs.json ui.occupation.*, ui.query.occupation.unknown · commity 84e7fc0e, 0abe8793 · CHANGELOG.cs.md 1.32.0 -->

<a id="R1.10"></a>
## R1.10 Menu badania w terminalu

Polecenie `strom` bez niczego więcej otwiera menu badania. Każdy ekran menu ma ten sam kształt, aby było widać, co jest
wyborem, co tekstem, a co poleceniem do przepisania. Znaczenie niesie kształt, nie kolor.

- **Kształt ekranu:**
  - na górze droga do ekranu: **Strom › Ustawienia › Konserwacja**; długa nazwa jest w niej skrócona „…”;
  - pod nią krótkie podsumowanie i sekcje z nagłówkiem;
  - wybory jako `[1]  Etykieta   wartość  dodatek`: klawisz w nawiasach kwadratowych, etykieta, w kolumnie stan lub
    liczba (**wyłączone**, **60 min**, **4**) i bladym drukiem, co wybór zawiera. Długa etykieta zawija się pod siebie,
    wartość zostaje w kolumnie. Przełącznik mówi, jak jest teraz, i za strzałką, na co przełączy (**wyłączone  →
    włączyć**);
  - **[0]** jest zawsze ostatni, po pustym wierszu: **Wstecz**, w menu głównym **Koniec**;
  - zachęta mówi, co zrobi Enter: **Wybór (Enter = 0 Wstecz):**. W menu głównym Enter to pierwszy wybór
    (**Wybór (Enter = 1 Kontynuuj):**);
  - polecenie do przepisania stoi we własnym wierszu: `$ strom …`, nigdy w środku zdania;
  - dłuższe wyjaśnienie jest za **[?]  Szczegóły**.
- **Granice:**
  - ekran jest tak szeroki jak terminal, co najmniej 60 i najwyżej 100 znaków; poza terminalem nic się nie zawija;
  - kolory tylko uzupełniają kształt: klawisze i nagłówki pogrubione, droga i dodatki blade, polecenie cyjanowe,
    ✓ zielony, ✗ czerwony. Są tylko w terminalu człowieka: nigdy ze zmienną `NO_COLOR`, z `FORCE_COLOR=0`,
    z `TERM=dumb`, dla agenta ani poza terminalem;
  - w starym oknie konsoli Windows (nie Windows Terminal) bez bladego druku i ze znakami `+` i `x` zamiast ✓ i ✗;
  - wyjścia dla agenta i skryptów (`--json`, `strom fixes list`, pomoc) mają kształt jak dotąd.
- **Obsługa:** terminal: `strom`; wyłączenie kolorów: zmienna `NO_COLOR`.
- **Obowiązuje od:** badanie 1.38.0

<!-- zdroj: research:0a1e3780, a9b88a54, ccb2942f, 99d46a56 src/cli/screen.ts (Role, SGR key 1, crumb 2, crumbLast 1, heading 1, dim 2, command 36, ok 32, err 31; MAX_WIDTH 100, MIN_WIDTH 60, widthOf; oldConsole, asciiMarks ✓→+ ✗→x; terminalStyle: tty, NO_COLOR, FORCE_COLOR 0/false, TERM dumb, agent; commandLine „$ “; optionLines LABEL_MAX 40; crumbLine CRUMB_MAX 32) · src/cli/context.ts choose (ui.choose.enter, details → [?] ui.details) · cs.json ui.choose.enter, ui.details · test/fixtures/screens/menu-cs-80.txt, waiting-cs-80.txt · CHANGELOG.cs.md 1.38.0 „Přehlednější menu v terminálu“ · dirigent:spec/144 K1–K4, K7 -->

<a id="R1.11"></a>
## R1.11 Dziennik badań: `strom diary`

`strom diary` pokazuje dzień po dniu, najnowszy na górze, nad czym badanie pracowało: gdzie szukano, co znaleziono
i co pozostaje otwarte. Składa się tylko z tego, co badanie już ma zapisane (sesje, ich wyszukiwania i zapis zmian):
bez AI, niczego nie zapisuje i nic nie kosztuje.

- **Dzień:**
  - pierwszy wiersz: data, liczba sesji, zadania wykonane i odłożone, nowe osoby i nowe dane; gdy sesje podały koszt,
    także koszt dnia („+”, gdy któraś sesja go nie podała);
  - pod nim dwa do czterech zdań: kogo dotyczyła praca (przy sesji bez zadania osoba jej linii; gdy nikogo, „Sesje
    bez zadania o konkretnej osobie: n.”), co znaleziono (nowe osoby i pierwsze trzy nowe dane) albo „Nic nowego nie
    znaleziono.”, czego szukano na próżno i co pozostaje otwarte (następny krok ostatniej sesji każdej linii, której
    zadanie nie jest wykonane, najwyżej dwa, oraz ile sesji czeka na skany). Zdanie podaje najwyżej trzy imiona,
    resztę liczbą („i inni (n)”).
- **Sesja:** pod dniem każda osobno, według linii, a potem według czasu:
  - czas początku i końca, linia (przy sesji bez linii, na przykład w starszym badaniu, „bez linii”), koszt sesji,
    gdy go podała;
  - zadanie ludzkimi słowami, nie tylko jego numer, i jak się skończyło: **wykonane**, **odłożone**, **czeka**,
    **ciąg dalszy następnym razem**, **porzucone**, **w toku**;
  - każde wyszukiwanie: pytanie, księga z archiwum, skany i jak się skończyło (**znaleziono**, **nic nie
    znaleziono**, **znaleziono częściowo**, **nierozstrzygnięte**);
  - osoby, które sesja dodała do drzewa, z latami („Dodane do drzewa: …”), i nowe dane z datą, miejscem i stopniem
    pewności; danych najwyżej pięć, reszta liczbą;
  - wynik: **znaleziono**, **czeka na skan** (zadanie czeka na skany) albo **nie znaleziono**; żaden przy sesji bez
    wyszukiwań i bez znaleziska. Sesja, która szukała, ma **znaleziono** tylko wtedy, gdy co najmniej jedno
    wyszukiwanie skończyło się znaleziskiem, także częściowym (albo zapisała znalezisko przy domu); inaczej **nie
    znaleziono**, nawet gdy dodała osoby (na przykład sesja kontynuowana później). Sesja bez wyszukiwań ma
    **znaleziono** z nową osobą albo nową daną. **Od badania 1.40.0**; wcześniej każda nowa osoba albo dana dawała
    wynik **znaleziono**, a wiersz osób brzmiał „Nowe osoby: …”;
  - podsumowanie sesji całe, nie skrócone; sesja, która skończyła się bez podsumowania, ma „Przerwano, bez
    zapisu.”, trwająca „Wciąż trwa.”;
  - następny krok.
- **Tylko w `--json` i dla aplikacji** (wydruk w terminalu ich nie ma):
  - przy nowej danej, gdzie ją znaleziono: źródło, księga, archiwum, folio i skan. Dana rodziny wymienia oboje
    partnerów. Dana osoby, która potem została scalona z inną, stoi przy osobie, z którą ją scalono;
  - przy zadaniu, które jeszcze czeka, na co czeka: skany (księga i które skany), odpowiedź na list (do kogo),
    odpowiedź od rodziny, strona internetowa, sprawdzenie, pozwolenie, przeglądarka agenta albo coś innego;
  - źródła i opowieści, które sesja dodała (przy opowieści tytuł, szkic albo gotowa i o kim), oraz ich liczby przy
    dniu.
- **Okres:** `--from <YYYY-MM-DD>` to pierwszy dzień okresu, który kończy się dniem `--day`; zamiast `--days`, nie
  oba naraz. Okres ma najwyżej 366 dni. `--brief` daje tylko liczby dni, osoby, dane i wyszukiwania, bez zdań dnia,
  podsumowań, następnych kroków i znalezisk wyszukiwań: dla długiego okresu.
- **Wyszukiwanie w całym badaniu:** `strom diary --search <text>` szuka niezależnie od dnia i linii:
  - znajduje tylko osoby, dane, wyszukiwania i zadania, które sesja agenta dodała albo nad którymi pracowała; importu
    i zmian ręcznych nie;
  - osobę po imieniu i nazwisku; daną po rodzaju, dacie, wartości, miejscu, numerze domu, opisie, przyczynie,
    cytowanym źródle, księdze i archiwum (nazwisko osoby tylko razem ze słowem danej; samo nazwisko znajdzie osobę);
    wyszukiwanie po pytaniu, księdze, miejscach i nazwiskach; zadanie po tekście i księgach;
  - musi pasować każde słowo, bez względu na wielkość liter i znaki diakrytyczne. Tekst ma 1–200 znaków i co najmniej
    jedną literę lub cyfrę;
  - wiersz trafienia: dzień · rodzaj (**osoba**, **dana**, **szukano**, **zadanie**): tekst, przy osobie jej numer.
    Najnowsze na górze, najwyżej 50 („Tylko 50 najnowszych: kolejne słowa zawężą wyszukiwanie.”); nic: „W sesjach
    badań nic nie znaleziono.”
- **Most dla aplikacji:** dziennik dnia albo najwyżej 31 dni wstecz, okres od–do najwyżej 92 dni naraz i krótka
  postać jak `--brief`; wyszukiwanie w całym badaniu jak `--search`. Zapis zmian za wybrany okres (widok **Zmiany**,
  [S4.1.9](S4-research-from-the-app.md#S4.1.9)) daje najwyżej 500 najnowszych zmian i mówi, gdy okres ma ich więcej.
  Badanie bez agenta nie oferuje ani dziennika, ani wyszukiwania.
- **Granice:**
  - dzień to dzień według zegara tego komputera. Sesja przez północ należy do dnia, w którym się zaczęła; jej zapisy
    z kolejnych dni liczą się najwyżej przez 2 dni;
  - czytane są tylko zapisy dni, o które pyta polecenie, więc badanie z tysiącami sesji odpowiada o jeden dzień tak
    samo szybko jak małe;
  - dni bez sesji wydruk pomija. Gdy żaden z dni nie ma sesji, mówi to („Dnia … brak sesji.”) i pokazuje ostatni
    dzień pracy razem z poleceniem, które go wypisze (`strom diary --day 2026-11-18`);
  - Archiwum Strom ([R7.8](R7-when-the-agent-works.md#R7.8)) dziennika nie prowadzi: polecenie mówi, że dane
    pochodzą z aplikacji Strom;
  - teksty są w języku badania (`--lang` inny); `--json` daje to samo z numerami zapisów dla programu i aplikacji
    Strom.
- **Obsługa:** terminal: `strom diary` (dzisiaj); `--day <YYYY-MM-DD|today|yesterday>` ostatni pokazany dzień
  (domyślnie dzisiaj); `--days <n>` ile dni wstecz od niego (domyślnie 1, najwyżej 366); `--line <G…>` tylko sesje
  jednej linii; `--from <YYYY-MM-DD>`; `--brief`; `--search <text>`; `--json`. Polecenie jest w pomocy dla
  człowieka (`strom help --human`). W menu badania jest ostatnią pozycją „Przeglądaj drzewo: …”: „Dziennik badań
  (nad czym pracowano, dzień po dniu)” pokazuje dzisiaj jak `strom diary`; w Archiwum Strom jej tam nie ma.
  Aplikacja: sekcja **Dziennik** w **Przeglądzie badania** ([S4.1.9](S4-research-from-the-app.md#S4.1.9)).
- **Obowiązuje od:** badanie 1.39.0
- **Od badania 1.40.0 (domy, [S10](S10-houses.md)):**
  - przy sesji wiersz „Domy: …”: domy jej zadania (także szkielet miejscowości) i domy, do których coś zapisała,
    z nazwą domu (własna nazwa, inaczej miejscowość i numer) i numerem zapisu `A…`;
  - pod nim „Przy domach:” pozycje domu, które sesja zapisała, z rodzajem: **numer domu**, **na mapie**,
    **właściciel**, **mieszkaniec**, **wydarzenie**, **wygląd**, **mapa**, **tylko w czytelni**, **nie wiadomo**,
    **przejrzano**, **do ręcznego otwarcia**, przy miejscowości **obraz** i **nazwa miejscowa**; przy wydarzeniu
    data, przy pozycji ze źródłem księga i folio. Pozycji najwyżej pięć, reszta liczbą;
  - pozycja domu jest znaleziskiem, z wyjątkiem **przejrzano**, **nie wiadomo** i **do ręcznego otwarcia**: sesja
    z takim znaleziskiem ma wynik **znaleziono**, sesja tylko z pozostałymi pozycjami **nie znaleziono**;
  - pierwszy wiersz dnia ma „domy: n”; zdanie o znaleziskach wymienia domy ze znaleziskiem („przy domach (n): …”), po
    osobach;
  - `--search` znajduje też dom: po nazwie, miejscowości, numerach (także wcześniejszych) i słowach jego pozycji,
    tylko dom, do którego sesja agenta coś zapisała albo nad którego zadaniem pracowała. Wiersz trafienia **dom**:
    nazwa domu i jego numer `A…`;
  - `--json` i most dają to samo aplikacji Strom (przy pozycji także adres internetowy, który cytuje).

<!-- zdroj: research:6d54d6b5, 90cd53ea src/commands/diary.ts (MAX_DAYS 366, FACTS 5, --day today|yesterday|YYYY-MM-DD, --days, --line resolveResearch, actsAsArchive → ui.diary.archive, ui.diary.none.day/none.days, ui.diary.last; cost „+“ costPartial) · src/core/diary.ts (localDay, session.start ve dni = jeho den, AFTER_MS 2 dny, OpsReader jen složky dnů, lineOf: vlastní linie nebo linie úkolu, OUTCOME_OPS, result found|waiting-images|not-found|none, interrupted, about: úkol nebo focus linie, daySummary NAMES 3, vain cut 80, next cut 140 nejvýš 2, images; lastWorkDay; diaryAsked DIARY_DAYS_MAX 31) · src/cli/help.ts HUMAN_COMMANDS diary · cs.json ui.diary.*, ui.help.cmd.diary · CHANGELOG.cs.md 1.39.0 „Deník výzkumu“ · dirigent:spec/142 K1.1–K1.5 · research:04be7cd0, 163bab5b, 9a619ca4 src/core/diary.ts (DiaryWhere source, book, archive, folio, image; DiaryFact partners; liveOwner sloučení; task.awaits kind images|letter|family|web|check|permission|other|browser, book, pages, to; sources, stories title status about; briefDay; daysBetween; diaryAsked DIARY_DAYS_MAX 31, DIARY_RANGE_MAX 92 ?from ?to ?brief) · src/commands/diary.ts (--from s --days ne, MAX_DAYS 366; --brief; --search DIARY_SEARCH_LONGEST 200; entryText bez where, awaits, sources, stories) · src/core/diarysearch.ts (DIARY_SEARCH_MAX 50, searchWords foldText, jen sezení agenta, hits newest first) · src/core/live.ts GET diary/search, logPeriodAsked ?since ?until LOG_MAX 500 cut, BRIDGE_FEATURES diary.range, diary.search, log.since, AGENT_FEATURES diary, diary.range, diary.search · cs.json ui.diary.search.* · research:43899c4a src/cli/menu.ts browse (ui.browse.diary, ne v archivu) · cs.json ui.menu.browse, ui.browse.diary · CHANGELOG.cs.md 1.39.0 „Víc v deníku a hledání v něm“ · 1.40.0: research:18e7b12f src/core/diaryhouses.ts (DiaryHouse id, name diaryHouseName: vlastní jméno, jinak obec a číslo; town; DIARY_HOUSE_KINDS; housesOfTaskRecords: subject A…, housesOfTask, townRecord; houseWrites; houseFound bez passed, unknown, manual) · src/core/diary.ts entryOf (houses, houseFacts, result found s houseFound), dayOf (houses, houseFacts počty, about), daySummary ui.diary.sum.houses · src/commands/diary.ts (ui.diary.houses, ui.diary.houseFacts, FACTS 5, ui.diary.day.houses; --search dům [A…]) · src/core/diarysearch.ts (kind house: jméno, obec, čísla bez notSame, slova položek; jen sezení, které do domu zapsalo nebo pracovalo na jeho úkolu) · src/core/live.ts BRIDGE_FEATURES, AGENT_FEATURES diary.houses · cs.json ui.diary.house.kind.*, ui.diary.search.house · test/cli/diary-houses.test.ts · CHANGELOG.cs.md 1.40.0 „Domy v deníku“ · dirigent:spec/145 T11 · research:26dce6c4 src/core/diary.ts entryOf (searched: hledání found|partial; bez hledání found/persons; houseFound), cs.json ui.diary.persons · CHANGELOG.cs.md 1.40.0 „Domy a deník“ -->

<a id="R1.12"></a>
## R1.12 Pomoc Stromu w rozmowie: `strom ask`

`strom ask` otwiera rozmowę z własnym agentem człowieka (na jego subskrypcję lub kredyt AI, jak `strom chat`), który
odpowiada jako pomoc do Stromu: jak coś zrobić w badaniu lub w aplikacji Strom, dlaczego strom coś odrzucił, co
znaczy komunikat. Niczego nie zmienia: wyjaśnia i podaje dokładne polecenie, które uruchamia człowiek.

- **Na podstawie czego agent odpowiada:** dokumentacji, którą strom zawiera (`strom doc`, [R1.8](#R1.8)), pomocy
  poleceń, stanu tego drzewa i kodu dokładnie zainstalowanej wersji (publiczne repozytoria przy jej znaczniku wersji,
  nigdy rozwój w toku). Gdy nie zna odpowiedzi, mówi to i proponuje zgłoszenie dla autora (`strom error`,
  [R13](R13-reporting-a-problem.md)). Instrukcja dla agenta: `strom guide ask`.
- **Niczego nie zmienia:**
  - strom w rozmowie odrzuca każde polecenie, które zapisuje lub uruchamia pracę; `--dry-run` tylko czyta, `strom
    doctor --fix` odrzuca;
  - Claude Code działa bez narzędzi do edycji plików, Codex tylko do odczytu;
  - otwiera się także nad drzewem, do którego strom odmawia zapisu, i niczego do niego nie zapisuje;
  - w aplikacji desktopowej agenta (`--where app` lub ustawienie `agent.where app`) strom nie wymusza zakazu zapisu;
    obowiązuje tylko polecenie dla agenta.
- **Komunikat bez własnej drogi dalej:** przy błędach, które same nie mówią, co zrobić (drzewo zmienione poza
  stromem, uszkodzona historia, pozostałości w indeksie, pieczęć innym kluczem, cofnięta historia;
  [R14](R14-seal-and-integrity.md)), strom pod komunikatem proponuje: „Wyjaśni też agent jako pomoc do Stromu (tylko
  czyta, nic nie zmienia): strom ask --error <kod>”. Nie proponuje tego agentowi, z `--json`, w Archiwum Strom ani po
  błędach systemu.
- **Granice:** aplikacja Strom nie ma jeszcze odnośnika do `strom ask`; opcje `--app` i `--from` są dla niej
  przygotowane.
- **Obsługa:** terminal: `strom ask`, `strom ask "Dlaczego aplikacja nie pokazuje całego drzewa?"`, `strom ask
  --error <kod>`, `--where app|terminal`, `--print` (wypisuje polecenie agenta zamiast je uruchomić).
- **Obowiązuje od:** badanie 1.40.0

<!-- zdroj: research:402a0af7, a7318b03, f2180fff, afcbbc2a, 7246cd9b src/commands/start.ts ask, src/core/helpmode.ts, src/commands/delegate.ts (STROM_HELP: zápis a spuštění práce odmítnuto, --dry-run čte, doctor --fix odmítnuto; Claude Code bez nástrojů úprav, Codex read-only; agent.where app jen pokyn; strom ve stavu odmítnutí zápisu) · src/core/doc.ts UNCLEAR_ERRORS (tree.changed-outside, tree.git-damaged, tree.index-leftovers, seal.other-key, tree.history-reverted; ne agent, --json, archiv, systémové chyby) · assets/lang/cs.json ui.ask.* (ui.ask.offer) · strom help ask (97f24e5a) · strom guide ask · CHANGELOG.cs.md výzkumu 1.40.0 „Nápověda Stromu v rozhovoru“ · app:a85c48b3 bez odkazu ask (grep) -->

<a id="R1.13"></a>
## R1.13 Wyszukiwanie w badaniu: `strom find`

`strom find <tekst…>` znajduje słowa w dowolnym tekście rekordów badania (imiona i nazwiska, notatki, opowieści,
transkrypcje, zawody, zadania…) i pokazuje znalezione w grupach według typu. Do danych osób (ilu młynarzy, kto
mieszkał w domu nr 12) jest `strom query` ([R1.9](#R1.9)).

- **Zapytanie:**
  - słowa jednego argumentu muszą być wszystkie w jednym rekordzie, w dowolnych polach; znaki diakrytyczne nie
    decydują;
  - tekst w cudzysłowie wewnątrz argumentu ("…", „…”) znajduje się tak, jak jest napisany, w jednym polu
    (`strom find '"młyn spłonął"' olsinky`);
  - kilka argumentów to kilka wyszukiwań naraz (np. stare kody przeniesionego badania): każde ma własny nagłówek
    i grupy, a te, które nic nie znalazły, wymienia wiersz „nothing found for: …”.
- **Grupy** w stałej kolejności: `person`, `family`, `house`, `source`, `media`, `input`, `hypothesis`, `conflict`,
  `search`, `task`, `place`, `lesson`, `research`, `recordset`, `repository`, `session`. Nagłówek grupy
  „person · 12”.
  - wiersz: numer rekordu, tytuł, pole, w którym stoi tekst (`name`, `note`, `story`, `transcript`, `occupation`,
    `what`…), i fragment wokół pierwszego trafienia (najwyżej 100 znaków);
  - kolejność w grupie: rekord, którego numerem jest zapytanie, potem rekordy z zapytaniem w tytule (imieniu
    i nazwisku), potem pozostałe w kolejności plików. Osoby z zapytaniem w którymkolwiek swoim imieniu lub nazwisku
    (także w wariancie) idą przed osobami, które mają je tylko w swoim tekście (opowieść, notatka); wyszukiwanie
    z aplikacji ([S4.7](S4-research-from-the-app.md#S4.7)) tak osób nie układa;
  - dom znajduje się też według swojej miejscowości; jego posiadacze, mieszkańcy i wydarzenia to pola `holder`,
    `resident` i `timeline` (historia domu), opowieść pole `story`.
- **Przycięcie:** grupa pokazuje 5 wierszy, a pod nimi „… 7 more: strom find mlynar --type person”. Z jednym typem
  (`--type person`) są wszystkie wiersze, stronami (`--limit`, `--page`).
- **Typy:** `--type person,house` albo `--type` kilka razy (także `--kind`); nieznany typ to błąd z listą typów.
- **Pliki badania:** koniec mówi, gdy tekst mają też pliki badania (`inputs/`, `notes/`): „12 found in 3 types · also
  in 2 files: strom grep mlynar”; bez trafień w rekordach „nothing found in the records · in 2 files: strom grep …”.
  `strom grep` pokazuje te wiersze; `--no-files` plików nie przeszukuje.
- **`--json`:** `total`, `hits` (numer, typ, tytuł, fragment, pole), `groups` (typ i liczba) i `files` (pliki
  i wiersze, tylko gdy jakieś są); z kilkoma argumentami także `missing` (co nic nie znalazło) i `queries` (każde
  wyszukiwanie osobno).
- **Granice:**
  - nie szuka w tekstach, które badanie odwołało lub zastąpiło (odwołane imiona i notatki, starsze brzmienia), ani
    w tytułach osób (inż., mł.); rekord odwołany w całości `strom find` znajdzie, wyszukiwanie z aplikacji nie
    ([S4.7](S4-research-from-the-app.md#S4.7));
  - wypis jest po angielsku (nagłówki, wiersze przycięcia i podsumowania).
- **Obsługa:** terminal: `strom find "nr 12"`, `strom find mlynar --type person,house`,
  `strom find "nr 12" "nr 15" mlynar`, `--no-files`, `--json`. Aplikacja: pole **Szukaj w drzewie…**
  ([A9.10](A9-using-the-app.md#A9.10), [S4.7](S4-research-from-the-app.md#S4.7)).
- **Obowiązuje od:** badanie 1.41.0 (wyszukiwanie `strom find` bez grup jest starsze)

<!-- zdroj: research:f8f65d02, b38a5073 src/commands/analysis.ts find (FIND_SHOWN 5, row: id, label 34, field, snippet; „… N more: … --type“, jeden typ: paginate, souhrn „N found in M types · also in …“, „nothing found in the records · in …“, „nothing found for: …“, --type/--kind, unknown type, --no-files, data total/hits/groups/files, missing/queries) · src/core/find.ts FIND_ORDER, parseQuery (OPEN/CLOSE uvozovky), snippetOf (100), fieldsOf (obec domu), matchQuery (rank: ID, název, ostatní; opts.live jen most), findInFiles · research:912d0525 peopleNamedFirst, namedSo (osoby s dotazem v kterémkoli jménu před textem; most GET /find drží pořadí matchQuery), test/cli/find-people-named.test.ts, CHANGELOG.cs.md 1.41.0 „Nejdřív lidé toho jména“ · src/core/searchtext.ts searchFields (NOT_SEARCHED retractedNames, retractedNotes, edits, noteEdits; tituly osob ne; fieldOf story, timeline, holder, resident) · strom help find · CHANGELOG.cs.md výzkumu 1.41.0 „Hledání seskupené podle typu“ · dirigent:spec/165 U3 · prace/1204-vyzkum-165-find, -n1 -->
