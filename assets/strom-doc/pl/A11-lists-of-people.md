<a id="A11"></a>
# A11 Listy osób

Lista osób trzyma wybrane osoby drzewa pod jedną nazwą, aby można było z nimi pracować wielokrotnie: w Tabeli jako
jej zakres ([A6.7.19](A6-views.md#A6.7.19)), w eksporcie i jako lista robocza z odhaczaniem. Lista powstaje według
reguły (ród, przodkowie, potomkowie, linia badania, filtr Tabeli, kiedy osoby doszły, własna reguła z warunków),
z wyników wyszukiwania lub ręcznie. Rozdział opisuje aplikację Strom 3.39.0.

<!-- zdroj: dirigent:spec/084-seznamy-osob (K1.1–K8.4, rozhodnutí 14. a 16. 11.) · app:714a8ab2..60265541 (dirigent:prace/1116-app-084-seznamy) · app:docs/ZADANI_DEV_seznamy-osob.md §1–§13, §15, §16 · app:src/person-lists.ts, src/person-lists-data.ts · app:CHANGELOG.cs.md 3.30.0 „Pojmenované seznamy osob“ · 3.32.0 vlastní pravidla: dirigent:spec/136-pravidla-seznamu (fáze 1, K1.1–K1.10) · app:a07c78b2..efc14cff (merge 78807628) · app:CHANGELOG.cs.md 3.32.0 „Vlastní pravidla seznamů“ -->

<a id="A11.1"></a>
## A11.1 Lista stała, automatyczna i robocza

Lista jest **stała** albo **automatyczna**. Lista stała trzyma swoje osoby i zmienia się tylko ręcznie. Lista
automatyczna to zapisana reguła: jej osoby liczą się zawsze na nowo.

| Rodzaj | Co trzyma | Ręcznie dodać i usunąć | Ręczna kolejność |
|---|---|---|---|
| **stała** | osoby w ręcznej kolejności; regułę, z której powstała (**Utworzona z**), gdy jakąś ma | tak | tak |
| **automatyczna** | tylko regułę (**Według**) | nie: „Zawartość wyznacza reguła – ręcznie nic się nie dodaje ani nie usuwa.” | nie |
| **robocza** | lista stała z włączonym **Odhaczaj gotowe** ([A11.8](#A11.8)) | tak | tak |

- Rodzaj widać przy liście w przeglądzie (ikona i słowo **stała**, **automatyczna**, **robocza**), w szczegółach
  (etykieta **Lista stała**, **Lista automatyczna**, **Lista robocza**) i w **Zakres** Tabeli (ikona).
- Lista ma nazwę. Nazwa jest w drzewie jedyna; porównuje się ją bez znaków diakrytycznych, wielkości liter i zbędnych
  spacji. Zajęta nazwa się nie zapisze: „Lista o tej nazwie już istnieje. Proponowana: „{nazwa} (2)”.” (kolejny wolny
  numer).
- Osób zastępczych na liście nie ma nigdy.
- **Granice:** listy zmieniają się tylko w drzewie, które można zmieniać. W drzewie tylko do odczytu (wyeksportowana
  strona HTML, śledzone drzewo, drzewo zapisane nowszą wersją aplikacji, zablokowane drzewo) listy można przeglądać
  i otworzyć w Tabeli, edycji brak; zarządzanie ma etykietę **Tylko do odczytu**. Zablokowaną osobę do listy dodać
  można.
- Od aplikacji 3.32.0 lista stała i automatyczna może stać na własnej regule z warunków ([A11.2.4](#A11.2.4)),
  a listę stałą z regułą można znów zrobić automatyczną (**Utrzymuj według reguły**, [A11.2.2](#A11.2.2)).
- **Obsługa:** **Akcje → Listy…** ([A11.3](#A11.3)).
- **Obowiązuje od:** aplikacja 3.30.0; 3.32.0: własna reguła, **Utrzymuj według reguły**

<!-- zdroj: app:src/person-lists.ts listKind (dynamic → auto, checklist → work), listPersonIds (bez zástupných osob) · src/person-lists-data.ts foldListName, isListNameTaken, suggestListName · src/data.ts:2130 listsReadOnly (isReadOnly || isTreeLocked; isTreeLocked: sledovaný strom liveTreeId, isNewerData, isLocked) · src/ui/person-list-add.ts personListMenuRows (zamčená osoba ano, app:60265541) · strings.ts lists.kind.*, badge.*, rule.key, rule.origin, autoInfo, save.dup, readOnly · ZADANI_DEV §1, §16c, Q1 -->

<a id="A11.2"></a>
## A11.2 Reguła listy

Reguła mówi, które osoby należą do listy. Lista stała używa jej raz przy powstaniu, automatyczna za każdym razem.

| Reguła | Kogo znajdzie | Nazwa nowej listy | Domyślne sortowanie |
|---|---|---|---|
| **Pusta** | nikogo, osoby dodaje się ręcznie | – | **Ręcznie** |
| **Ród** | członków rodu związanych krwią ([A4](A4-surnames-and-families.md)) | **Ród** nazwa rodu | **Od najstarszych** |
| **Przodkowie osoby** | przodków wybranej osoby, **wszystkie pokolenia** albo **do N pokoleń** | „Przodkowie – {osoba}” | **Według pokoleń** |
| **Potomkowie osoby** | potomków wybranej osoby, wszystkie pokolenia albo do N pokoleń | „Potomkowie – {osoba}” | **Według pokoleń** |
| **Linia badania** | osoby linii badania, tak samo jak chip linii w Tabeli ([A6.7.14](A6-views.md#A6.7.14)) | nazwa linii | **Od najstarszych** |
| **Dodane w okresie** | osoby dodane do drzewa w ostatnich 7, 30, 90 lub innej liczbie dni ([A11.7](#A11.7)) | „Dodane w ostatnich {n} dniach” | **Według dodania** |
| filtr Tabeli | wiersze Tabeli po filtrze i sortowaniu ([A11.6](#A11.6)) | nazwa widoku | **Ręcznie** (kolejność Tabeli) |
| **Własna reguła** (od aplikacji 3.32.0) | osoby, które spełniają warunki złożone w grupy ([A11.2.4](#A11.2.4)) | wpisuje się; z szablonu jego nazwa ([A11.2.10](#A11.2.10)); z jedynym warunkiem **Rodzina osoby** „Rodzina – {osoba}” | **Od najstarszych** |

- **Partnerzy:** ród, przodkowie i potomkowie biorą tylko osoby związane krwią. Partnera, który wszedł do rodziny
  przez małżeństwo, na liście nie ma, dopóki nie zostanie dodany ręcznie.
- Pokolenia można wybrać od 1 do 10 albo **wszystkie pokolenia**. Liczba dni to 1 do 3650. Lista liczy od pierwszego
  dnia okresu („w ostatnich 30 dniach” = dziś i 29 dni wcześniej).
- Nazwa zmienia się z wyborem reguły, dopóki pole **Nazwa** nie zostanie nadpisane.
- Każda opcja pokazuje liczbę osób, które lista by dostała. Linia badania jest tylko w drzewie z liniami.
- **Aktualizuj automatycznie** (domyślnie wyłączone) tworzy listę automatyczną; w przeciwnym razie powstaje stała:
  „Lista stała: osoby wybiera się teraz, potem zmieniają się tylko ręcznie. Reguła zostaje dla „Uzupełnij według
  reguły”.”
- Od aplikacji 3.32.0 ostatnią opcją jest **Własna reguła** („złożyć z warunków”): zamiast opcji pokazuje się
  składanie reguły ([A11.2.4](#A11.2.4)). **Własna reguła ▾** wraca do innej opcji; regułę z jedynym warunkiem, który
  opcja zna, przejmuje razem z ustawieniami. Reguła, którą zna któraś opcja (jeden warunek bez „oprócz”), zapisuje się
  jako reguła tej opcji. **Edytuj regułę…** listy z własną regułą otwiera od razu składanie.
- Od aplikacji 3.32.0 **Przodkowie osoby** i **Potomkowie osoby** mają odnośnik **Więcej możliwości: rodzina
  osoby…**: własna reguła z jednym warunkiem **Rodzina osoby** ([A11.2.6](#A11.2.6)).
- **Obsługa:** **Listy → Nowa lista…** → **Według**, **Aktualizuj automatycznie**, **Utwórz**; przy liście
  **Edytuj regułę…**. Potem otwiera się zarządzanie z nową listą i powiadomienie „Lista „{nazwa}” zapisana.” Od
  aplikacji 3.32.0 po prawej w wierszu **Według** jest też **Zacznij od szablonu ▾** ([A11.2.10](#A11.2.10)).
- **Obowiązuje od:** aplikacja 3.30.0; 3.32.0: **Własna reguła**, **Więcej możliwości: rodzina osoby…**

<!-- zdroj: app:src/person-lists.ts rulePersonIds (rods/ancestors/descendants přes selection().memberIds – jen pokrevní, Q2; line přes personLineRole jako čip linie; tableFilter filterRows + sortRows; added: startOfDay − (days − 1) dní), ruleLabel · src/ui/person-list-new-ui.ts PERIODS 7/30/90, MAX_GENERATIONS 10, MAX_DAYS 3650, jméno podle pravidla do přepsání, počet u volby · ZADANI_DEV §3 (výchozí řazení podle pravidla), Q2 · app:e09dcacb · strings.ts lists.new.*, keep, keepOn, keepOff, create, toast.saved, rule.* · 3.32.0: src/ui/person-list-new-ui.ts (volba custom jako poslední, customToRule při uložení, moreFamily, Upravit pravidlo… vlastního pravidla rovnou do sestavení, newPersonListTemplateHtml), src/data.ts createCustomPersonList (řazení old), strings.ts lists.new.customRule, customRuleSub, fromTemplate, moreFamily, nameFamily (app:3a7e8595) -->

<a id="A11.2.1"></a>
### A11.2.1 Uzupełnij według reguły

Lista stała, która powstała z reguły, może jej użyć ponownie: **Uzupełnij według reguły** dodaje osoby, które
reguła dziś znajdzie, a których na liście nie ma.

- Osoba ręcznie usunięta z listy przez uzupełnienie nie wraca. Wraca tylko przez ręczne dodanie.
- Nowe osoby trafiają na koniec ręcznej kolejności, posortowane według sortowania listy (przy sortowaniu ręcznym
  **Od najstarszych**).
- Powiadomienie: „Dodano N osób według reguły.” z **Cofnij**; gdy nic nie dojdzie, „Lista jest kompletna.”
- Lista stała bez reguły (powstała pusta lub z wyników wyszukiwania) tej opcji nie ma.
- **Obsługa:** szczegóły listy, wiersz **Utworzona z** → **Uzupełnij według reguły**.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:src/person-lists.ts withRuleFilled (bez personIds a removed, na konec, ruční → old), withPersonsRemoved (removed jen s pravidlem), withPersonsAdded (ruční přidání vyjme z removed) · strings.ts lists.fill, toast.filled, toast.full · ZADANI_DEV §3c -->

<a id="A11.2.2"></a>
### A11.2.2 Zamrażanie listy automatycznej

**Zamroź** robi z listy automatycznej listę stałą z obecnymi osobami w obecnej kolejności („Stanie się stałą
z obecnymi osobami”). Reguła zostaje jako **Utworzona z**, od aplikacji 3.32.0 także własna reguła.

- Powiadomienie „Lista zamrożona – teraz jest stała.” z **Cofnij**.
- Do aplikacji 3.31.0 z listy stałej nie można zrobić automatycznej. Od aplikacji 3.32.0 umie to **Utrzymuj według
  reguły** („Liczona ponownie według reguły”) przy liście stałej z regułą: lista znów liczy się według reguły, ręcznie
  dodane i usunięte osoby, odhaczenia i ręczna kolejność są odrzucane (**Ręcznie** zmienia się na **Od
  najstarszych**).
  - Gdy jest co odrzucić, najpierw pyta: „Utrzymywać według reguły?” – „Lista będzie liczona według reguły. Ręcznie
    dodane ({a}) i usunięte ({r}) osoby oraz ręczna kolejność zostaną odrzucone.” (ręczna kolejność tylko wtedy, gdy
    lista ją ma).
  - Powiadomienie „Lista jest teraz liczona według reguły.”
  - Lista robocza nie może: „Najpierw wyłącz Odhaczanie zrobionych”.
- **Obsługa:** **⋯** listy automatycznej → **Zamroź**; od aplikacji 3.32.0 **⋯** listy stałej z regułą → **Utrzymuj
  według reguły**.
- **Obowiązuje od:** aplikacja 3.30.0; 3.32.0: własna reguła, **Utrzymuj według reguły**

<!-- zdroj: app:src/person-lists.ts withFrozen (dynamic false, personIds = listPersonIds, rule zůstává) · strings.ts lists.menu.freeze, freezeSub, toast.frozen · app:3dc8e709 · 3.32.0: src/person-lists.ts withFrozen (custom.auto false), keptByRuleLoss (added, removed, manual; null u pracovního), withKeptByRule (removed, done, checklist ven, manual → old) · src/ui/person-list-hooks.ts freezeAndChecklistRows, keepByRule (ptá se jen při ztrátě) · src/data.ts keepPersonListByRule · strings.ts lists.menu.keepByRule, keepByRuleSub, keepByRule.*, toast.keptByRule · app:5959ed63 -->

<a id="A11.2.3"></a>
### A11.2.3 Reguła, która nic już nie znajduje

Gdy zniknie to, na czym reguła stoi, lista zostaje, tylko pusta, i mówi dlaczego:

- „Reguła nic już nie znajduje: osoba {imię} została usunięta.” (przodkowie lub potomkowie usuniętej osoby; imię
  reguła pamięta z chwili powstania);
- „Reguła nic już nie znajduje: ród przestał istnieć.”;
- „Reguła nic już nie znajduje: linię usunięto.”
- Pod zdaniem są **Edytuj regułę…** i **Usuń listę**.
- Od aplikacji 3.32.0: własna reguła pokazuje zamiast tego, czego brakuje, i warunek z brakującym odwołaniem liczy
  jako pusty ([A11.2.11](#A11.2.11)).
- **Obowiązuje od:** aplikacja 3.30.0; 3.32.0: własna reguła

<!-- zdroj: app:src/person-lists.ts ruleBroken (person podle rule.personName, rod, line) · strings.ts lists.ruleGone, ruleGoneRod, ruleGoneLine, deleteList · ZADANI_DEV §7d -->

<a id="A11.2.4"></a>
### A11.2.4 Własna reguła: warunki i grupy

**Własna reguła** składa warunki ([A11.2.5](#A11.2.5)) w grupy. Grupa mówi, jak łączą się jej warunki: **Wszystkie**
(osoba musi spełnić każdy) albo **Którykolwiek** (wystarczy jeden).

- Warunki po pierwszym zaczynają się od „i” (**Wszystkie**) albo „lub” (**Którykolwiek**).
- **oprócz** przy warunku lub grupie odejmuje osoby, które go spełniają. Pozycje z „oprócz” stoją na końcu swojej
  grupy i odejmuje się każdą osobę, która spełnia którąkolwiek z nich. Pierwsza pozycja grupy nie może być „oprócz”;
  grupa tylko z „oprócz” nie znajdzie nikogo.
- Grupa jest pozycją jak warunek: ma własne **Wszystkie** / **Którykolwiek** i może mieć „oprócz”. Reguła ma
  najwyżej trzy poziomy (cała reguła jest pierwszym); na trzecim poziomie **+ Dodaj grupę** nie ma.
- **Zgrupuj z…** robi z warunku i warunku pod nim grupę **Wszystkie**. Dwa warunki z „oprócz” łączą się w jedną grupę
  „oprócz” z **Którykolwiek** (odejmuje te same osoby).
- Wiersz warunku: słowo łączące, nazwa warunku z ustawieniami, własna liczba osób ([A11.2.9](#A11.2.9)) i **⋯**:
  **oprócz** / **Uwzględnij**, **Przesuń wyżej** / **Przesuń niżej**, **Zgrupuj z…**, **Duplikuj**, **Usuń**. **⋯**
  grupy: **oprócz**, **Rozgrupuj**, **Przesuń wyżej** / **Przesuń niżej**, **Usuń grupę**.
- Usunięcie zgłasza „Warunek usunięty.” z **Cofnij**. Ctrl+Z (⌘Z) cofa ostatni krok składania reguły; zmian drzewa
  nie cofa.
- Nowy warunek dostaje ustawienia domyślne ([A11.2.5](#A11.2.5)); osobą jest osoba w centrum widoku.
- **Utwórz** (przy edycji **Zapisz**) czeka na regułę, którą da się zapisać. Stopka mówi dlaczego: „Jeszcze brak
  warunku”, „Warunek {i} jest niepełny”, „Grupa potrzebuje warunku bez „oprócz”” albo „Reguły nie da się tak
  zapisać” (pusta grupa, więcej niż trzy poziomy, pętla przez listy, [A11.2.8](#A11.2.8)).
- Zamknięcie okna z niedokończoną regułą, w której zmieniono więcej niż jeden warunek, pyta: „Odrzucić niedokończoną
  regułę?” (**Kontynuuj edycję** / **Odrzuć**).
- **Aktualizuj automatycznie** działa i tutaj: włączone tworzy listę automatyczną, wyłączone stałą z osobami, które
  reguła znajdzie teraz.
- **Dodaj warunek…** przy liście z regułą otwiera okno reguły z dotychczasową regułą i wyborem nowego warunku;
  reguła z opcji (np. **Przodkowie osoby**) staje się pierwszym warunkiem. Lista stała zachowuje swoje osoby, zmienia
  się tylko reguła **Utworzona z** (potem **Uzupełnij według reguły**, [A11.2.1](#A11.2.1)).
- **Granice:** najwyżej trzy poziomy grup; cofanie składania reguły najwyżej 50 kroków. Granice ustawień są
  w [A11.2.5](#A11.2.5), szybkość liczenia w [A11.2.9](#A11.2.9).
- **Obsługa:** **Nowa lista…** → **Według** → **Własna reguła**; **+ Dodaj warunek** otwiera katalog warunków z polem
  **Szukaj warunku**, **+ Dodaj grupę** grupę z jednym warunkiem z katalogu. **⋯** reguły: **Zapisz jako szablon…**
  ([A11.2.10](#A11.2.10)), **Wyczyść regułę**. Przesunięcie wiersza: przeciągnięcie za uchwyt (tylko mysz),
  Alt+↑ / Alt+↓ albo **⋯**. **⋯** listy lub odnośnik w szczegółach → **Dodaj warunek…** ([A11.3](#A11.3)). Na
  telefonie słowo łączące stoi przed nazwą warunku, a menu są panelami od dołu.
- **Obowiązuje od:** aplikacja 3.32.0

<!-- zdroj: app:src/person-list-rules.ts (RULE_MAX_DEPTH 3; skupina all = průnik kladných, any = sjednocení, minus sjednocení kromě; ruleIssues: incomplete, depth, empty, exceptFirst, exceptOnly, cycle), src/person-list-rule-edit.ts (canExcept: ne první položka; toggleExcept na konec skupiny; canAddGroup; groupWithNext: dvě kromě → skupina any s kromě), src/ui/person-list-rule-ui.ts (UNDO_MAX 50, UNDO_MS 6000, řádek a ⋯, Ctrl+Z, ruleBuilderStartAdd, důvod v patičce), src/ui/person-list-new-ui.ts (startWith addCondition, ruleToCustom, discard u víc než jedné upravené podmínky, primární Vytvořit / Uložit), src/data.ts setPersonListCustomRule (pevný si nechá personIds) · strings.ts lists.rules.all, any, and, or, except, include, addCondition, addGroup, intoGroup, dissolve, removeGroup, remove, removed, clear, noConditions, incomplete, needPlus, cantSave, discard.*, firstOfGroup, catalog.search, lists.addCondition, lists.up, down, menu.dup · app:3a7e8595, ffc7ff32, 5959ed63, 0bd2e438 · spec 136 K1.1, K1.2, K1.5 -->

<a id="A11.2.5"></a>
### A11.2.5 Warunki własnej reguły

Katalog warunków ma grupy **Rodzina i linie**, **Życie w czasie**, **Miejsca**, **Osoba**, **Dane** i **Z drzewa
i z Tabeli**, w kolejności tabeli.

| Warunek | Kogo znajdzie | Ustawienia domyślne i granice |
|---|---|---|
| **Rodzina osoby** | osobę i jej krewnych krokami w górę, w dół, wszerz i przez małżeństwa ([A11.2.6](#A11.2.6)) | osoba w centrum; 2 w górę, 2 w dół, tylko linia prosta, tylko krewni |
| **Przodkowie osoby** | przodków osoby jak opcja **Przodkowie osoby** ([A11.2](#A11.2)) | osoba w centrum; wszystkie pokolenia albo 1–10 |
| **Potomkowie osoby** | potomków osoby jak opcja **Potomkowie osoby** | osoba w centrum; wszystkie pokolenia albo 1–10 |
| **Ród** | członków rodu związanych krwią | pierwszy ród drzewa |
| **Linia badań** | osoby linii badania | pierwsza linia |
| **Inna lista** | osoby innej listy ([A11.2.8](#A11.2.8)) | listę się wybiera |
| **Urodzenie w okresie** | rok urodzenia, bez daty urodzenia rok chrztu, w zakresie | lata 1–2999, od, do albo od–do |
| **Śmierć w okresie** | rok śmierci, bez daty śmierci rok pochówku, w zakresie | jak przy urodzeniu |
| **Ślub w okresie** | rok początku któregoś związku osoby w zakresie | jak przy urodzeniu |
| **Żył w okresie** | osoby, które na pewno żyły w którymś roku zakresu; można wybrać też wiek | XIX wiek (1801–1900) |
| **Wiek w chwili śmierci** | wiek w chwili śmierci jak kolumna Tabeli | do 5 lat; 0–130 |
| **Żyjący / zmarły** | osoby żyjące albo zmarłe jak chip Tabeli | żyjący |
| **Miejsce i okolica** | urodzenie, śmierć, ślub albo zamieszkanie w miejscu i jego okolicy ([A11.2.7](#A11.2.7)) | wszystkie cztery wydarzenia, **tylko miejsce** |
| **Mieszkał(a) w domu** | urodzenie, ślub, spis, zamieszkanie lub zgon w jednym domu drzewa ([S10](S10-houses.md)); w aplikacji nowszej niż 3.41.0 także w dowolnym domu z listy domów ([A11.13](#A11.13)) | wybiera się dom lub listę domów; **w latach** opcjonalnie |
| **Ma dom** | to samo w dowolnym domu drzewa | bez ustawień |
| **Mieszkał(a) w domu z historią** | to samo w domu powyżej progu (2 pokolenia lub 30 lat) | **w latach** opcjonalnie |
| **Wszedł(a) do domu przez ślub** | kto przyszedł do domu przez ślub | **dowolny dom** albo jeden dom; **w latach** opcjonalnie |
| **Płeć** | kobiety, mężczyźni albo płeć nieznana | kobiety |
| **Zawód** | osoby z którymś z wybranych zawodów | zawody się wybiera (także kilka) |
| **Ma dane** | osoby, które dane mają (**ma**) albo nie mają (**nie ma**) | nie ma: dowód lub źródło |
| **Liczba** | co najmniej albo najwyżej N dzieci, małżeństw albo źródeł | co najmniej 5 dzieci; 0–999 |
| **Tekst w opowieści lub notatce** | tekst w opowieści, w notatce albo w obu | oba; najwyżej 200 znaków |
| **Dodane w okresie** | osoby dodane do drzewa w ciągu 24 godzin, 7 dni, 30 dni albo od daty ([A11.7](#A11.7)) | 7 dni |
| **Zmienione w okresie** | osoby, których dane zmieniły się w aplikacji, w tych samych okresach | 7 dni |
| **Zapisany filtr Tabeli** | wiersze zapisanego widoku Tabeli (Osoby lub Związki) według kopii jego filtra | pierwszy zapisany widok |

- Katalog oferuje tylko warunki, dla których drzewo ma dane: **Ród** tylko w drzewie z rodami, **Linia badań** tylko
  z liniami badania, **Inna lista** tylko z więcej niż jedną listą, **Zawód** tylko z zawodem, **Zapisany filtr
  Tabeli** tylko z zapisanym widokiem Tabeli.
- **Okresy:** warunek obowiązuje tylko wtedy, gdy cały zakres daty leży w okresie („około 1820” to 1818–1822; „przed
  1850” nie ma początku). Osoba bez daty warunku nie spełnia.
- **Żył w okresie:** osoba żyła od końca zakresu urodzenia do początku zakresu śmierci; bez daty śmierci „bez daty
  śmierci przyjmuje się 90 lat od urodzenia” (najdłużej do dziś), tylko z datą śmierci rok śmierci, bez obu dat
  warunku nie spełnia.
- **Ma dane:** datę urodzenia, miejsce urodzenia, datę śmierci, miejsce śmierci; dowód lub źródło, zdjęcie, materiał;
  rodziców, partnera, dzieci; opowieść, notatkę; w drzewie z badania także sprzeczność (nierozstrzygniętą sprzeczność
  badania) i otwarte zadanie badawcze.
- **Liczba:** dzieci to własne dzieci; małżeństwa i źródła liczą się jak w kolumnach Tabeli.
- **Tekst:** „bez względu na wielkość liter i znaki diakrytyczne”.
- **Zmienione w okresie:** czas zmiany zapisuje się przy osobie, gdy w aplikacji zmienią się jej dane, wydarzenia,
  cytowania lub rodzice, i przy obojgu partnerach, gdy zmieni się ich związek; nowa osoba go nie ma (ma dane
  „dodano”). Przy warunku stoi „czas zmiany jest zapisywany od wersji 3.32 – starsze zmiany się nie liczą”.
- **Zapisany filtr Tabeli:** warunek trzyma kopię filtra („kopia filtra: {widok}”); późniejsza zmiana widoku Tabeli
  go nie zmienia.
- **Warunki domów** (od aplikacji 3.33.0) są w grupie **Miejsca** zaraz za **Miejsce i okolica**, tylko w drzewie
  z numerami domów. Dane domu to urodzenie, ślub, spis, zamieszkanie i zgon; numery jednego domu połączone ręcznie
  to jeden dom. **w latach** przy domu bierze dane z tych lat, przy **Wszedł(a) do domu przez ślub** rok ślubu (ślub
  bez roku warunku wtedy nie spełnia). Wybór domu przy **Wszedł(a) do domu przez ślub** ma na górze **dowolny dom**
  i przy każdym domu liczbę osób, które weszły do niego przez ślub; można w nim szukać. Podgląd pod warunkiem:
  „Podgląd: 12 osób · w domach powyżej progu (2 pokolenia lub 30 lat)”. Reguła słowami: „ma dom”, „mieszkał(a)
  w domu z historią w latach 1850–1900”, „wszedł(a) do domu Bělokamen čp. 16 przez ślub”; po **oprócz** „osób
  z domem”. Dom, którego w drzewie już nie ma, pokazuje się jako **brak** ([A11.2.11](#A11.2.11)).
- **Obowiązuje od:** aplikacja 3.32.0; warunki domów aplikacja 3.33.0

<!-- zdroj: 3.33.0: app:8808026a src/person-list-rules.ts hasHouseIds (history, years přes livedAtHouse), marriedIntoHouseIds (rok sňatku v letech, bez roku ven), ruleMarriedHouseChoices, condMissing marriedIntoHouse, say.hasHouse / hasHouseNot / livedInHistoryHouse / marriedIntoHouse · src/ui/person-list-rule-house.ts registerRuleCondEditor livedInHouse (group c order 1), hasHouse 2, livedInHistoryHouse 3, marriedIntoHouse 4 (available: ruleHouseChoices), ruleAnyHouse, rulePreview* · src/person-lists-data.ts (parametry v datech seznamu) · src/types.ts RuleParamsMap · strings.ts lists.rules.cond.*, catalog.head.*, say.*; houses.integration.ruleLivedIn, ruleYears, ruleAnyHouse, rulePreviewAny, rulePreviewHistory, rulePreviewMarried · spec 145 T9 §4, spec 030 §15 -->
<!-- zdroj: app:src/types.ts RuleCondName (21 podmínek) · src/person-list-rules.ts (spanInside celé rozpětí, ABOUT_YEARS 2, LIFE_YEARS_WITHOUT_DEATH 90, livedSpan, born birthOrBaptism, died deathOrBurial, married startDate svazku, count children / uCount / srcCount, has: čipy a buňky Tabulky, conflict nerozhodnutý, openTask, text fold bez diakritiky, added/changed hours 24 / days / since, gender unknown) · src/ui/person-list-rule-editors.ts ruleCatalog (skupina, pořadí, available) · src/ui/person-list-rule-cond-editors.ts (výchozí: deathAge to 5, has nemá source, count děti aspoň 5, rod první rod, line první linie, tableFilter první pohled; HAS_GROUPS, výzkum jen ve stromu z výzkumu; CHANGED_FROM 3.32) · src/person-lists-data.ts stampChangedAt · strings.ts lists.rules.cond.*, catalog.head.*, has.*, livedHint, textHint, changedFrom, filterCopy, countWhat, cmp · app:ffc7ff32, 6f3847ec, 4bc39c94 · spec 136 K1.1 -->

<a id="A11.2.6"></a>
### A11.2.6 Rodzina osoby

**Rodzina osoby** bierze osobę i jej krewnych krokami w czterech kierunkach. Sama osoba jest w wyniku zawsze.

| Kierunek | Wybór |
|---|---|
| **W górę** | 0–10 pokoleń albo **wszystkie**; **przez oboje rodziców**, **przez ojca**, **przez matkę** |
| **W dół** | 0–10 pokoleń albo **wszystkie** |
| **Wszerz** | **tylko linia prosta**, **+ rodzeństwo**, **+ kuzyni** do 1.–5. stopnia albo **wszystkich stopni** |
| **Małżonkowie** | **tylko krewni**, **+ małżonkowie**, **+ rodziny małżonków** |

- **przez ojca** i **przez matkę** obowiązują w każdym kroku w górę. Przy dwojgu rodzicach tej samej płci stroną ojca
  jest pierwsze z nich.
- **+ rodzeństwo** to rodzeństwo osoby i każdego przodka w zasięgu **W górę**. **+ kuzyni** do N. stopnia to wszyscy
  potomkowie przodków do N + 1 pokoleń w górę (1. stopień to kuzyni i kuzynki pierwszego stopnia), najwyżej
  w zasięgu **W górę**.
- **+ małżonkowie** dodaje partnerów wszystkich osób wyniku, **+ rodziny małżonków** także rodziców i rodzeństwo tych
  partnerów.
- Krok prowadzi tylko przez własnych rodziców i dzieci; więź ojczyma, macochy i rodzica zastępczego się nie liczy.
  Przez osobę zastępczą krok przechodzi, w wyniku osoby zastępczej nie ma.
- **Szybki wybór** ustawia kierunki naraz; wybór jest włączony tylko wtedy, gdy kierunki dokładnie mu odpowiadają:

| Szybki wybór | W górę | W dół | Wszerz | Małżonkowie |
|---|---|---|---|---|
| **Najbliższa rodzina** | 1 | 1 | + rodzeństwo | + małżonkowie |
| **Przodkowie** | wszystkie | 0 | tylko linia prosta | tylko krewni |
| **Potomkowie** | 0 | wszystkie | tylko linia prosta | tylko krewni |
| **Krewni** | wszystkie | wszystkie | + kuzyni wszystkich stopni | tylko krewni |
| **Cała rodzina z małżeństwami** | wszystkie | wszystkie | + kuzyni wszystkich stopni | + rodziny małżonków |
| **Po mieczu** | wszystkie przez ojca | 0 | tylko linia prosta | tylko krewni |
| **Po kądzieli** | wszystkie przez matkę | 0 | tylko linia prosta | tylko krewni |

- Pod ustawieniami jest warunek słowami, np. „Rodzina: {osoba}, 2 pokolenia w górę, 2 pokolenia w dół” albo przy
  szybkim wyborze „Najbliższa rodzina: {osoba}”.
- Jedyny warunek **Rodzina osoby** tylko w górę albo tylko w dół (przez oboje rodziców, tylko linia prosta, tylko
  krewni) zapisuje się jako reguła **Przodkowie osoby** / **Potomkowie osoby**.
- **Obsługa:** warunek **Rodzina osoby** w katalogu; **Więcej możliwości: rodzina osoby…** przy **Przodkowie osoby**
  i **Potomkowie osoby** ([A11.2](#A11.2)); **Menu osoby → Dodaj do listy › → Lista z rodziny tej osoby…** (szybki
  wybór **Najbliższa rodzina**, [A11.5](#A11.5)).
- **Obowiązuje od:** aplikacja 3.32.0
- **Od aplikacji 3.36.0:** nad szybkim wyborem jest wiersz **Krąg pokrewieństwa**: **Krąg 1** do **Krąg 4**
  i **Wszyscy krewni** ([A6.3.5](A6-views.md#A6.3.5)). Z wybranym kręgiem warunek bierze osoby kręgu; osie **W górę**
  i **W dół** pokazują pokolenia kręgu przygaszone, a **Wszerz** „według kręgu”. Zmiana którejkolwiek osi opuszcza
  krąg i zaczyna od osi, które kręgowi w przybliżeniu odpowiadają:

| Krąg | W górę | W dół | Wszerz |
|---|---|---|---|
| **Krąg 1** | 1 | 1 | + rodzeństwo |
| **Krąg 2** | 2 | 2 | + rodzeństwo |
| **Krąg 3** | 3 | 3 | + kuzyni do 1. stopnia |
| **Krąg 4** | 4 | 4 | + kuzyni do 2. stopnia |
| **Wszyscy krewni** | wszystkie | wszystkie | + kuzyni wszystkich stopni |

- Wybór **Małżonkowie** zostaje, jaki był. Warunek słowami: „Rodzina: {osoba} · krąg 2”. Lista z kręgiem niesie
  przybliżone osie ze sobą dla starszej wersji aplikacji.

<!-- zdroj 3.36.0: app:2be36d6e src/ui/person-list-rule-family.ts familyAxesEditor (plr-ring nad rychlou volbou, ringChip, ringAll, na kruhu stepper muted a width 'ring' = byRing, change: familyWithRing → vlastní osy, spouses zachované) · src/lineage.ts ringApproxAxes, FAMILY_RINGS, familySet (spec.ring → ringSet) · src/person-list-rules.ts condLabel say.familyRing · strings.ts lists.rules.family.ringRow, ringChip, ringAll, byRing, say.familyRing · dirigent:spec/164 §5, O1 -->

<!-- zdroj: app:src/lineage.ts familySet (seenUp, via v každém kroku, parentInRole, siblings osoby a předků v dosahu, cousins: potomci předků do degree + 1 v dosahu up, spouses / families: rodiče a sourozenci partnerů, zástupné ven, descentParents bez nevlastních a pěstounských), FAMILY_PRESETS, familyPresetOf · src/ui/person-list-rule-family.ts (FAMILY_GEN_MAX 10, FAMILY_COUSIN_MAX 5, pořadí rychlých voleb, nápověda slovy) · src/person-list-rules.ts customToRule (family → ancestors / descendants) · src/ui/person-list-add.ts LIST_FROM_FAMILY_ACTION (FAMILY_PRESETS.closest) · strings.ts lists.rules.family.*, preset.*, say.family, say.preset, contextMenu.listFromFamily · app:ffc7ff32, 007581af · spec 136 K1.1 -->

<a id="A11.2.7"></a>
### A11.2.7 Miejsce i okolica

**Miejsce i okolica** znajduje osoby, które mają wybrane wydarzenie w miejscu lub w jego okolicy.

- **Wydarzenia:** urodzenie (także chrzest), śmierć (także pochówek), ślub (miejsce początku związku), zamieszkanie;
  domyślnie wszystkie cztery.
- Miejsce wybiera się z miejsc drzewa (miejsc urodzenia, śmierci, ślubu i zamieszkania), najpierw te z największą
  liczbą osób.
- Do miejsca należą też jego domy (miejsce z numerem domu lub ulicą tej samej miejscowości); **łącznie z miejscami
  podrzędnymi** (tylko gdy zapis miejsca w badaniu ma miejsca pod sobą) dodaje i te.
- **Okolica:** **tylko miejsce**, **5 km**, **10 km**, **25 km**, **50 km** albo **inne…** (domyślnie 100 km,
  1–500 km). Okolica bierze każde miejsce drzewa, którego położenie na Mapie jest w wybranej odległości od położenia
  miejsca (w linii prostej).
- Nad miejscami jest podsumowanie („W promieniu {km} km: N miejsc · M miejsc drzewa bez położenia”) i **Pokaż
  miejsca ›**: pierwsze 6 miejsc, potem „… i N więcej”; miejsca bez położenia są pod „Bez położenia (nieliczone)”
  z **Uzupełnij położenia na Mapie ›**.
- Miejsce bez położenia liczy się tylko według nazwy („Miejsce nie ma położenia na mapie – tylko według nazwy.”);
  odległości nie można wtedy wybrać, a wybór takiego miejsca przywraca **tylko miejsce**. Drzewo bez położeń miejsc:
  „Drzewo nie ma położeń miejsc – okolica zadziała po uzupełnieniu położeń na Mapie.”
- **Granice:** okolica najwyżej 500 km. Miejsce bez położenia na Mapie do okolicy się nie liczy.
- **Obowiązuje od:** aplikacja 3.32.0

<!-- zdroj: app:src/person-list-rules.ts NEAR_MAX_KM 500, placeIndexOf (birthPlace, baptism a birth; residence; startPlace svazku; deathPlace, burial a death), nearKeys (townKey: dům téže obce, below keysBelow, km > 0 haversineKm od geoOfKey), rulePlaceChoices (nejvíc osob první) · src/ui/person-list-rule-near.ts (KM_PRESETS 0/5/10/25/50, KM_OTHER 100, 6 míst a more, unplaced, noCoords, noneInTree) · strings.ts lists.rules.near.*, say.events · app:ffc7ff32, cbcb7673 · spec 136 K1.1 -->

<a id="A11.2.8"></a>
### A11.2.8 Inna lista

**Inna lista** bierze osoby innej listy: przy stałej jej osoby, przy automatycznej te, które jej reguła znajdzie
teraz.

- Lista, przez którą reguła prowadziłaby z powrotem do edytowanej listy (także przez kolejne listy), jest w wyborze
  niedostępna, z drogą pętli: „utworzyłoby pętlę: {A → B → A}”. Reguły z pętlą nie da się zapisać.
  Pętla jest rozpoznawana także przez listy domów i materiałów ([A11.13](#A11.13)).
- Od 9 list wybór ma pole **Szukaj**.
- Usunięcie listy, której używa inna lista, najpierw pyta ([A11.3](#A11.3)); warunek pokaże się potem jako „brak”
  ([A11.2.11](#A11.2.11)).
- **Granice:** warunek jest w katalogu tylko wtedy, gdy drzewo ma więcej niż jedną listę.
- **Obowiązuje od:** aplikacja 3.32.0

<!-- zdroj: app:src/person-list-rules.ts listCycle („A → B → A“), ruleIssues cycle, condSet list (listMembers, visiting), listUsedBy · src/ui/person-list-rule-cond-editors.ts list (available: víc než jeden seznam, hledání od 9) · strings.ts lists.rules.cycle, cond.list · spec 136 K1.7 -->

<a id="A11.2.9"></a>
### A11.2.9 Liczby i Pokaż w drzewie

Składanie reguły pokazuje liczby: każdy warunek i grupa własną liczbę osób w całym drzewie, stopka liczbę całej
reguły („Pasuje: N osób” albo „Nikt nie pasuje”).

- Niepełny warunek do liczby całej reguły się nie liczy.
- Gdy reguła z **Wszystkie** nie znajdzie nikogo, pozycja, po której wynik spadł do zera, ma znacznik „tu 0”.
- Liczby przeliczają się 120 ms po ostatniej zmianie. Gdy poprzednie liczenie trwało dłużej niż 200 ms, stopka
  najpierw pokazuje „Liczenie…” z poprzednią liczbą („dotąd N osób”).
- **Pokaż w drzewie** (obok liczby, tylko gdy ktoś pasuje i regułę da się zapisać): okno się ukrywa, nie zamyka;
  pokazuje się widok **Rodzina** (z innego widoku następuje przełączenie) z wyróżnionymi osobami reguły i tytułem
  „Podgląd reguły · N osób”. **Wróć do reguły**, × i Esc kończą wyróżnienie, przywracają poprzedni widok i pokazują
  okno, jakie było.
- **Obsługa:** na telefonie **⋯** reguły → **Pokaż w drzewie**.
- **Obowiązuje od:** aplikacja 3.32.0

<!-- zdroj: app:src/person-list-rules.ts evalRuleCounts (vlastní počet každé položky nad celým stromem, neúplné mimo celek, zeroAt jen u celku 0 a op all) · src/ui/person-list-rule-ui.ts RULE_COUNT_DEBOUNCE_MS 120, RULE_COUNT_SLOW_MS 200, ruleBuilderCountsBusy · src/ui/person-list-new-ui.ts newPersonListFootExtraHtml, newPersonListMoreRows (telefon), showNewPersonListInTree (skryté overlaye, setViewMode family, highlightGroup rulePreview), backToNewPersonList · strings.ts lists.rules.match, nobody, zeroHere, computing, previous, showInTree, preview, backToRule · app:ffc7ff32 · spec 136 K1.3, K1.4 -->

<a id="A11.2.10"></a>
### A11.2.10 Szablony list

Szablon to gotowa własna reguła. Oferuje się go przy zakładaniu nowej listy: **Zacznij od szablonu ▾** po prawej
w wierszu **Według** (na telefonie **⋯** własnej reguły → **Zacznij od szablonu…**).

| Grupa | Szablon | Reguła |
|---|---|---|
| **Czego brakuje w badaniach** | **Przodkowie bez źródła** | przodkowie osoby i bez dowodu lub źródła |
| | **Końce linii** | przodkowie osoby i bez rodziców |
| | **Bez daty lub miejsca urodzenia** | bez daty urodzenia lub bez miejsca urodzenia |
| | **Osoby ze sprzecznością** | ma sprzeczność (tylko drzewo z badania) |
| | **W toku** | ma otwarte zadanie badawcze (tylko drzewo z badania) |
| **Rodzina i linie** | **Linia prosta po mieczu** | **Rodzina osoby**, szybki wybór **Po mieczu** |
| | **Potomkowie do N pokoleń** | potomkowie osoby, 3 pokolenia |
| | **Z miejsca i okolicy** | urodzenie, śmierć, ślub albo zamieszkanie do 10 km od miejsca |
| | **Zmarli w dzieciństwie** | wiek w chwili śmierci do 5 lat |
| **Opowieści i udostępnianie** | **Przodkowie bez zdjęcia** | przodkowie osoby i bez zdjęcia |
| | **Osoby żyjące** | żyjący |
| | **Ostatnio dodane** | dodane w ostatnich 7 dniach |

- Menu **Szablony** ma na górze własne szablony (**Własne**), potem wbudowane według grup, bez liczb. Szablon, który
  wymaga osoby lub miejsca, ma „wymaga osoby” / „wymaga miejsca”. Szablonu z warunkiem, którego drzewo nie oferuje
  ([A11.2.5](#A11.2.5)), w menu nie ma.
- Wybór szablonu otwiera własną regułę z jego warunkami i od razu wybór pierwszej brakującej osoby lub miejsca. Nazwa
  listy to nazwa szablonu, po uzupełnieniu osoby lub miejsca „{szablon} – {osoba}”, dopóki nie zostanie nadpisana.
- Nad regułą stoi „Z szablonu: {szablon}” i **Porzuć szablon**: reguła się opróżnia, a nazwa znów idzie za regułą.
- Regułę z szablonu można edytować jak każdą inną. Lista pamięta, z którego szablonu powstała ([A11.3](#A11.3));
  nazwa wbudowanego szablonu jest w języku aplikacji.
- **Zapisz jako szablon…** (**⋯** własnej reguły) otwiera okno **Zapisz jako szablon** z polem **Nazwa szablonu**
  (domyślnie nazwa listy) i uwagą „Osoby, miejsca i listy nie są zapisywane w szablonie – uzupełnia się je przy
  użyciu. Szablon zapisuje się na tym urządzeniu i działa także w innych drzewach.” Rody i linie badania też się nie
  zapisują.
  - Zajęta nazwa dostaje obramowanie: „Szablon o tej nazwie już istnieje. Proponowana: „{nazwa} (2)”.”; **Zapisz**
    bierze proponowaną.
  - **⋯** własnego szablonu w menu: **Zmień nazwę…** (okno **Zmień nazwę szablonu**), **Usuń** (powiadomienie
    „Szablon „{nazwa}” usunięty.” z **Cofnij**).
- **Granice:** szablony tylko przy zakładaniu nowej listy, nie przy edycji reguły ani przy **Zapisz jako listę
  osób…**. Własne szablony należą do urządzenia (ustawienia aplikacji w tej przeglądarce), nie do drzewa.
- **Obowiązuje od:** aplikacja 3.32.0

<!-- zdroj: app:src/person-list-templates.ts LIST_TEMPLATES (12, skupiny missing / family / story, research jen ve stromu z výzkumu), templateRoot, listTemplateName (vestavěná podle jazyka, app:29c57b0e) · src/person-list-rules.ts stripTemplateParams (osoby, místa, seznamy, rody, linie), makeListTemplate, ruleNeeds · src/ui/person-list-new-ui.ts offeredTemplates (ruleOffered), openNewPersonListTemplates, applyNewPersonListTemplate (origin template, otevře první chybějící), dropNewPersonListTemplate, openNewPersonListTemplateActions, openListTemplateNameDialog (freeTemplateName), newPersonListMoreRows · src/types.ts ListTemplate (nastavení listTemplates, ne strom) · strings.ts lists.templates.*, lists.new.fromTemplate · app:58ad425d, 7f13e899 · spec 136 K1.9 -->

<a id="A11.2.11"></a>
### A11.2.11 Brakująca osoba, miejsce lub lista w regule

Gdy z drzewa zniknie osoba, miejsce, lista, ród lub linia badania, do których odwołuje się własna reguła, reguła
zostaje, a odwołanie pokazuje się jako „brak”.

- Warunek z brakującym odwołaniem liczy się jako pusty: nikogo nie znajduje, z „oprócz” nikogo nie odejmuje.
- Przy składaniu warunek ma „{nazwa} – brak”, a jego **⋯** oferuje najpierw **Wybierz inną osobę…** (**Wybierz inne
  miejsce…**, **Wybierz inną listę…**, **Wybierz inny ród…**, **Wybierz inną linię badań…**).
- Lista automatyczna mówi to w przeglądzie („automatyczna · Reguła odwołuje się do brakującej osoby”, …)
  i w szczegółach („Reguła odwołuje się do brakującej osoby: {imię} – warunek liczy się jako pusty.”) z **Edytuj
  regułę…**.
- Scalanie osób: odwołanie do usuniętej osoby przejmuje zachowana.
- Usunięcie listy, której używa inna lista, najpierw pyta ([A11.3](#A11.3)); **Cofnij** przywraca listę i odwołania.
- **Obowiązuje od:** aplikacja 3.32.0

<!-- zdroj: app:src/person-list-rules.ts condMissing (person, place, list, rod, line), customMissing, chybějící odkaz = prázdná množina · src/ui/person-list-rule-ui.ts (gone, pickOther první v ⋯) · src/ui/person-lists-ui.ts listMissing (jen automatický), rowMeta is-warn, pl-note--warn s edit-rule · src/person-lists-data.ts onPersonsMerged (customWithPersonMerged) · strings.ts lists.rules.missing, gone, pickOther.*, missingRef.*, missingNote · app:c76a8954 · spec 136 K1.7 -->

<a id="A11.3"></a>
## A11.3 Zarządzanie listami: Listy osób

Wszystkie listy drzewa są w jednym miejscu, w oknie **Listy**: po lewej przegląd, po prawej wybrana lista.

- **Przegląd:** każda lista z ikoną rodzaju, nazwą, liczbą osób i wierszem pod nazwą (**stała · zmieniono …**,
  **automatyczna ·** reguła, **robocza · zostało a z b**). Sortowanie **Według nazwy** lub **Według zmiany**. Od 9
  list jest nad nimi pole **Szukaj w listach** (bez względu na znaki diakrytyczne).
- **Szczegóły:** nazwa (zmienia się na miejscu: kliknięcie, ✎ lub F2; Enter zapisuje, Esc przywraca), etykieta
  rodzaju, wiersz reguły (**Według** / **Utworzona z**), podsumowanie ([A11.3.1](#A11.3.1)) i **Osoby na liście · N**
  z sortowaniem ([A11.4](#A11.4)). Przy liście stałej × przy osobie (**Usuń z listy**) i **Dodaj osobę…**
  ([A11.5](#A11.5)). Przy osobie jest według sortowania pokolenie, data dodania albo miejsce urodzenia.
- Od aplikacji 3.32.0 wiersz reguły mówi regułę słowami na najwyżej dwóch wierszach (na telefonie czterech), całą
  w podpowiedzi; na telefonie **Cała reguła ›** otwiera okno reguły (w drzewie tylko do odczytu rozwija cały tekst).
  Własna reguła słowami: warunki po kolei oddzielone „ · ”, każdy po pierwszym ze słowem „i” albo „lub”, warunki
  z „oprócz” na końcu („oprócz A lub B”), grupy w nawiasach; np. „Przodkowie: {osoba}, wszystkie pokolenia · i bez
  dowodu lub źródła”.
  - Pod regułą jest, skąd lista pochodzi: „Z szablonu „{szablon}” · {data}”; przy liście założonej ręcznie nic.
  - Lista z regułą ma obok **Edytuj regułę…** / **Uzupełnij według reguły** także **Dodaj warunek…**
    ([A11.2.4](#A11.2.4)).
- **⋯ listy** (przy wierszu w przeglądzie i w szczegółach): **Otwórz w tabeli**, **Na mapie** (od aplikacji 3.31.0),
  **Zmień nazwę**, **Duplikuj**,
  **Odhaczaj gotowe** (stała, [A11.8](#A11.8)) albo **Zamroź** (automatyczna, [A11.2.2](#A11.2.2)), **Eksportuj ›**
  ([A11.9](#A11.9)), **Usuń**. Od aplikacji 3.32.0 lista z regułą ma przed nimi **Dodaj warunek…**
  ([A11.2.4](#A11.2.4)), a lista stała z regułą za **Odhaczaj gotowe** także **Utrzymuj według reguły**
  ([A11.2.2](#A11.2.2)).
  - **Otwórz w tabeli** zamyka okno i otwiera Tabelę w zakresie listy ([A6.7.19](A6-views.md#A6.7.19)).
  - **Na mapie** (także przycisk obok **Otwórz w tabeli** w szczegółach) zamyka okno, ustawia listę jako wybór okna
    ([A6.6](A6-views.md#A6.6)) i otwiera Mapę z zakresem **Wybór** ([A6.5.7](A6-views.md#A6.5.7)). W kolejnym oknie
    wykonuje to okno główne; bez niego **Na mapie** jest niedostępne („Okno główne nie jest otwarte.”).
  - **Duplikuj** robi kopię tego samego rodzaju z tą samą regułą, kolejnością, ręcznie usuniętymi i odhaczonymi,
    z nazwą „{nazwa} (2)”.
  - **Usuń** nie pyta: powiadomienie „Lista „{nazwa}” usunięta.” z **Cofnij**. Od aplikacji 3.32.0 pyta, gdy listy
    używa inna lista w warunku **Inna lista**: „Usunąć listę „{nazwa}”?” z „Lista ma N osób; osoby zostają
    w drzewie.” i „Używana przez: {listy}. Warunek „Inna lista” pokaże się tam jako „brak”.” (najwyżej trzy nazwy,
    potem „i N innych”) oraz uwagą „Usunięcie można cofnąć – lista i odwołania do niej wrócą.”
- **Granice:**
  - szczegóły pokazują najwyżej 200 osób: „Pokazano pierwsze 200 z N osób.” z odnośnikiem do Tabeli, gdzie są
    wszystkie;
  - każda zmiana listy to jeden krok **Cofnij**; utworzenie (także duplikat), zmiana nazwy, zamrożenie i usunięcie
    mają wpis w historii zmian;
  - w innym oknie aplikacji ([A6.8](A6-views.md#A6.8)) zmiana listy zapisuje się przez okno główne.
- **Obsługa:** **Akcje → Listy…**; na telefonie **Więcej → Listy**; w Tabeli **Zakres ▾ → Zarządzaj
  listami…**. Klawisze w przeglądzie: ↑ ↓ wybór, Enter zmiana nazwy, Delete usunięcie, Esc zamyka okno. Na telefonie
  przegląd i lista zmieniają się na całym ekranie (‹ **Wróć do list**), **⋯** to panel od dołu.
- **Od aplikacji 3.39.0:** szczegóły mają sekcję **Wyróżniaj** ([A11.11](#A11.11)); lista ze zleceniem dla agenta ma
  pod nazwą blok **Zlecenie**, a w **⋯** **Zleć agentowi…** lub **Edytuj zlecenie…** ([A11.12](#A11.12)).
- **Aplikacja nowsza niż 3.41.0:** okno i wiersz menu nazywają się **Listy** (do 3.41.0 Listy osób), a okno trzyma
  także listy domów i materiałów. Przełącznik **Wszystko** / **Osoby** / **Domy** / **Materiały** pokazuje się, gdy drzewo ma
  listę innego rodzaju ([A11.13](#A11.13)).
- **Obowiązuje od:** aplikacja 3.30.0; 3.32.0: reguła słowami, pochodzenie listy, **Dodaj warunek…**, pytanie przed
  usunięciem listy, której używa inna lista

<!-- zdroj: app:79039ce6 strings.ts manage, selection.secLists -->
<!-- zdroj: app:src/ui/person-lists-ui.ts (OVERLAY_ID person-lists-modal, SEARCH_FROM 9, LIST_DETAIL_ROWS 200, NARROW_QUERY, přejmenování klik/✎/F2, klávesy ↑↓ Enter Delete) · src/ui/person-list-hooks.ts listMenu (freezeAndChecklistRows, exportRows) · src/data.ts duplicatePersonList (structuredClone, suggestPersonListName), deletePersonList (Vrátit), storePersonList audit (personList.save, :2224 přejmenování, :2254 personList.delete, :2330 zmrazení) · index.html #actions-lists-row · src/ui/bottom-sheet.ts řádek Seznamy osob v listu Více · strings.ts menu.lists, lists.title, search, byName, byChange, changed, left, people, remove, addPerson, openTable, menu.*, large, back, toast.deleted, undo.*, audit.* · app:4acf7a09, 3dc8e709 · ZADANI_DEV §2, §16 (okna 079: WindowEditSink) · 3.31.0 Na mapě: src/ui/person-lists-ui.ts (tlačítko pl-onmap v detailu, ⋯ řádek map za open), src/ui/person-list-hooks.ts showOnMap, src/windows/window-show-on-map.ts, strings.ts lists.onMap, onMapTitle, table.onMapNoMain (app:2a578474, 39020cf1, ZADANI_DEV_vyber-osob §6) · 3.32.0: src/ui/person-lists-ui.ts (pl-rule-t s title, pl-rule-whole: edit-rule nebo whole-rule ve stromu jen ke čtení, listOriginText, add-condition, deletePersonList s listUsedBy: 3 jména a more, showConfirm danger s note), src/person-list-rules.ts customLabel (·, a zároveň / nebo, kromě na konci), src/person-lists.ts listRuleLabel, src/ui/person-list-hooks.ts freezeAndChecklistRows · strings.ts lists.wholeRule, origin.*, addCondition, deleteTitle, deletePeople, deleteUsedBy, deleteUsedNote · app:c76a8954, 5959ed63 · spec 136 K1.4, K1.7 · app:e70b5542 -->

<a id="A11.3.1"></a>
### A11.3.1 Podsumowanie listy

Szczegóły listy podsumowują jej osoby w kafelkach: **osób** · **urodzenia** (najstarszy i najmłodszy rok urodzenia,
bez lat „–”) · **ze zdjęciem** · **z dowodem** · **z opowieścią**; lista robocza ma dodatkowo najpierw **zostało**.

- **Z dowodem** jest osoba z co najmniej jednym cytowaniem źródła przy osobie, jej danych, wydarzeniach lub
  związkach.
- Pod kafelkami jest odnośnik „N bez dowodu ›”: otwiera Tabelę w zakresie listy z chipem **Bez źródła**.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:src/person-lists.ts listSummary (birthMin/Max, photo, personEvidence sources > 0, story.text, noCite, left jen u pracovního) · src/ui/person-list-hooks.ts openInTable (noSource) · strings.ts lists.sum.* · app:211323e8 (Otevřít v Tabulce s čipem Bez pramene) · spec 084 K8.2 -->

<a id="A11.4"></a>
## A11.4 Sortowanie listy

Lista ma jedno z pięciu sortowań. Z kolejności listy korzysta Tabela (kolumna **#**) i eksport.

| Sortowanie | Kolejność |
|---|---|
| **Od najstarszych** | według daty urodzenia; bez daty na końcu |
| **Według pokoleń** | przy liście z przodków lub potomków pokolenie od osoby reguły, w przeciwnym razie pokolenie jak kolumna Tabeli; w pokoleniu od najstarszych |
| **Alfabetycznie** | nazwisko, potem imię, według języka aplikacji |
| **Według dodania** | od ostatnio dodanych; osoby bez danej „dodano” na końcu |
| **Ręcznie** | kolejność, którą trzyma lista stała |

- **Ręcznie** ma tylko lista stała. Przy automatycznej opcja jest niedostępna: „Ręczną kolejność ma tylko lista stała
  – Zamroź”.
- Przełączenie na inne sortowanie ręcznej kolejności nie usuwa; po powrocie do **Ręcznie** obowiązuje tak, jak była.
  Nowo dodana osoba trafia na koniec ręcznej kolejności.
- Każde przesunięcie to jeden krok **Cofnij**; czytnik ekranu je ogłasza („Przeniesiono: … jest na pozycji 3 z 12.”).
- **Obsługa:** **Sortowanie: … ▾** nad osobami listy. Ręczna kolejność: przeciąganie wiersza za uchwyt (mysz i palec),
  Esc przeciąganie anuluje; Alt+↑ / Alt+↓ na wierszu; **⋯** osoby → **Przesuń wyżej** / **Przesuń niżej**. Na
  telefonie uchwytu nie ma, tylko **⋯**.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:src/person-lists.ts sortListIds (old birthKey, gen ruleGenerations / assignGenerations, name Intl.Collator, added sestupně bez data na konec, manual), withSort (automatický bez manual), withPersonMoved, withManualOrder, withPersonsAdded (na konec) · src/ui/person-lists-ui.ts úchyt, Alt+↑/↓, Esc · strings.ts lists.sortBy, sort.*, manualOff, handle, up, down, moved · app:3dc8e709 · ZADANI_DEV §5 -->

<a id="A11.5"></a>
## A11.5 Dodaj do listy i usuń

Osobę można dodać do listy stałej z menu osoby, z Tabeli, z wyników wyszukiwania i ze szczegółów listy. Listy
automatycznej nie zmienia się ręcznie, dlatego menu jej nie oferują („Listy automatyczne wypełniają się same według
reguły.”).

- **Menu osoby → Dodaj do listy ›:** listy stałe według ostatniej zmiany, najwyżej 8, potem **Więcej list…**; lista,
  na której osoba jest, ma ✓, a kliknięcie ją z niej usuwa. Pod nimi **Nowa lista z tą osobą…**: okno nowej listy
  ([A11.2](#A11.2)), opcja **Pusta** z tą osobą; dla **Przodkowie osoby** i **Potomkowie osoby** jest wstępnie wybrana
  ta osoba. Na telefonie druga strona panelu osoby. Od aplikacji 3.32.0 jest pod nim także **Lista z rodziny tej
  osoby…**: okno nowej listy z własną regułą **Rodzina osoby** tej osoby w szybkim wyborze **Najbliższa rodzina**
  ([A11.2.6](#A11.2.6)).
- **Tabela:** menu wiersza → **Dodaj do listy ›** (osoba wiersza; przy związku oboje partnerzy, przy wydarzeniu jego
  osoby). Wybór przez kilka wierszy: **Dodaj N osób do listy ›** i **Nowa lista z tymi osobami…**. W zakresie listy
  stałej w menu wiersza jest też **Usuń z listy** ([A6.7.19](A6-views.md#A6.7.19)).
- **Wyniki wyszukiwania → Wyniki do listy ›:** dodaje wszystkie wyniki, nie tylko pokazane, albo zakłada **Nowa lista
  z wyników (N)…** (stała, nazwa „Wyszukiwanie: {zapytanie}”).
- **Szczegóły listy → Dodaj osobę…:** wybór osób według imienia, kilka naraz; osoby już na liście są szare („już na
  liście”).
- Osoba już na liście się nie dubluje („Wszystkie są już na liście „{lista}”.”). Usunięta osoba przestaje być
  odhaczona.
- Usunięcie ma **Cofnij** w powiadomieniu.
- **Granice:** w drzewie tylko do odczytu tych menu nie ma ([A11.1](#A11.1)).
- **Obowiązuje od:** aplikacja 3.30.0; 3.32.0: **Lista z rodziny tej osoby…**

<!-- zdroj: app:src/ui/person-list-add.ts MENU_LISTS 8, addTargets (pevné podle updated), personListMenuRows (✓, Další seznamy…, Nový seznam s touto osobou…, poznámka), listMenuEntries (víc osob, bez zdvojení), showAddPersonsToList (PICK_ROWS 200, inList) · src/ui/context-menu.ts getPersonMenuActions (za Hledat v archivech) · src/ui/person-list-new-ui.ts:215 (personIds → volba Prázdný s osobami; jedna osoba = osoba pravidla předků a potomků) · src/ui/table-view/table-ui.ts showTableRowMenu (toListN, tableAreaRowKeys, svazek oba partneři) · src/ui/search.ts (Výsledky do seznamu, všechny výsledky) · src/person-lists.ts withPersonsRemoved (done ven) · strings.ts contextMenu.toList, newListWith, newListWithMany, autoListsNote, moreLists, table.act.toListN, search.toList, newFromResults, lists.save.searchName, inList, addN, toast.added, removed, addedN, allIn · app:68363dbe · ZADANI_DEV §4 · 3.32.0: src/ui/person-list-add.ts LIST_FROM_FAMILY_ACTION (FAMILY_PRESETS.closest), strings.ts contextMenu.listFromFamily (app:007581af, spec 136 §12) -->

<a id="A11.6"></a>
## A11.6 Zapisanie widoku jako listy

Niektóre widoki można zapisać jako listę: tylko tam, gdzie wybór osób ma sens.

| Skąd | Opcja | Domyślnie |
|---|---|---|
| Tabela › Osoby | **⋯** Tabeli lub menu **Widok** → **Zapisz jako listę osób…** | stała: osoby w kolejności wierszy Tabeli |
| Tabela › Związki | **⋯** Tabeli → **Zapisz jako listę osób…** | stała: oboje partnerzy każdego związku, każda osoba raz |
| wyniki wyszukiwania | **Wyniki do listy ›** ([A11.5](#A11.5)) | tylko stała |
| wybór okna | **Wybór ▾**, stopka **Zapisz wybór jako listę…** (ród, przodkowie, potomkowie, linia badania, od aplikacji 3.36.0 rodzina osoby; [A6.6.1](A6-views.md#A6.6.1)); do aplikacji 3.30.0 tylko ród: **Zapisz ród {ród} jako listę…** | automatyczna |
| rodzina osoby na Osi czasu | sekcja **Rodzina** szczegółów osoby → **Zapisz jako listę…** ([A6.3.5](A6-views.md#A6.3.5)); od aplikacji 3.36.0 | automatyczna |
| linia badania | **⋯** linii → **Zapisz jako listę…** | automatyczna |

- Z Tabeli zapisują się osoby po filtrze i sortowaniu; tymczasowo pokazane wiersze nie. Przypięty wiersz poza filtrem
  się nie zapisuje („Przypięty wiersz poza filtrem (…) nie zostanie zapisany.”).
- **Aktualizuj według filtra** tworzy listę automatyczną z kopią dzisiejszego filtra i sortowania Tabeli. Późniejsza
  zmiana widoku Tabeli jej nie zmienia. **Edytuj regułę…** takiej listy otwiera Tabelę z jej filtrem i w **⋯** Tabeli
  oferuje **Zapisz do listy {nazwa}**.
- **Granice:** Wydarzenia, Źródła i widoki Rodzina, Potomkowie, Wachlarz, Oś czasu i Mapa nie zapisują się jako lista.
- **Obowiązuje od:** aplikacja 3.30.0
- **Od aplikacji 3.36.0:** rodzina osoby zapisuje się jako lista z jedynym warunkiem **Rodzina osoby** z tym samym
  kręgiem albo osiami ([A11.2.6](#A11.2.6)); kreator reguły się nie pokazuje. Nazwa „Rodzina – {osoba} · krąg 2”,
  zdanie „17 osób · Rodzina: {osoba} · krąg 2”. Lista automatyczna trzyma się reguły; stała bierze osoby, które
  rodzina ma teraz.

<!-- zdroj: app:src/ui/person-list-new-ui.ts (SAVE_ID person-list-save; zdroje table/unions/search/rod/line, pinOut, keepFilter) · src/ui/table-view/table-ui.ts saveTableAsList, saveTableRule (lists.saveRule), canSaveAsList · src/ui/rod-view.ts (rodView.saveList) · src/ui/research-directions-ui.ts:1127 directionSaveListItem · src/person-lists.ts rulePersonIds tableFilter (unions: p1, p2) · strings.ts lists.saveAs, save.*, saveRule, rodView.saveList, research.dirSaveList · app:e09dcacb, 68363dbe, 211323e8 · ZADANI_DEV §6 · spec 084 K1.4, K6.3 a · 3.31.0: src/ui/selection-picker-ui.ts saveListOptions (rod, line, selection = předci/potomci), person-list-new-ui.ts dynamic pro rod/line/selection, strings.ts selection.saveList (app:61873988, ZADANI_DEV_vyber-osob §2) · 3.36.0: app:2be36d6e src/ui/person-list-new-ui.ts saveCustom (bez stavitele), familyListName (nameFamily + timeline.ring.short), věta persons + customLabel, createCustomPersonList auto = dynamic · src/ui/selection-picker-ui.ts saveListOptions family (selectionFamilyCond) · src/ui/timeline-detail-ui.ts saveTimelineFamily · strings.ts lists.new.nameFamily, timeline.detail.famSave · dirigent:spec/164 §7, K2.2 -->

<a id="A11.7"></a>
## A11.7 Kiedy osoba doszła: Dodane w ostatnich 30 dniach

Od aplikacji 3.30.0 drzewo przy każdej osobie pamięta, kiedy do niego doszła. Tej danej nie edytuje się ręcznie
i karta osoby jej nie pokazuje; używa jej reguła **Dodane w okresie**, sortowanie **Według dodania**, kolumna
**Dodano** w Tabeli ([A6.7.2](A6-views.md#A6.7.2)) i grupowanie w Tabeli ([A6.7.20](A6-views.md#A6.7.20)).

- **Kiedy się zapisuje:**
  - nowa osoba w aplikacji: czas utworzenia (osoba zastępcza dopiero wtedy, gdy staje się z niej rzeczywista osoba);
  - wczytanie pliku GEDCOM: dzień wczytania;
  - scalenie drzew: czas scalenia przy osobach, które do drzewa doszły; scalona osoba zachowuje wcześniejszą daną;
  - nowa osoba z badania: data, którą podaje przy niej badanie, w przeciwnym razie czas wczytania.
- Osoby sprzed 3.30.0 tej danej nie mają (w szczegółach listy, w kolumnie **Dodano** i w grupach Tabeli „wcześniej”);
  nic się nie dolicza.
- **Dodane w ostatnich 30 dniach** to gotowa lista automatyczna każdego drzewa, także nowego i wczytanego. Okres można
  zmienić (**Edytuj regułę…**); nazwa zmienia się wtedy z okresem, dopóki nie zostanie zmieniona ręcznie. Usunięta już
  nie wraca. Pusta mówi „Na razie nic – data dodania jest zapisywana od wersji 3.30.”
- **Granice:** GEDCOM tej danej nie niesie. Eksport z ochroną osób żyjących pomija ją przy żyjących
  ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:src/data.ts:2636 createPerson (addedAt, ne zástupná), :2847 zástupná osoba při první úpravě, :5435 mergePersons earlierAddedAt · src/ged-parser.ts:6594 stampAddedAt(origin.at) · src/merge/executor.ts:573 (mergedAt), :1962 · src/person-lists-data.ts builtinAdded30, personListsOf (i nový strom a import, personListsDropped), keepPersonListData, stampResearchTree (research.added nebo now) · src/person-lists.ts listDisplayName (jméno podle období do přejmenování) · src/ui/person-lists-ui.ts:41 ADDED_SINCE '3.30', :534 lists.earlier · src/ui/table-view/table-group.ts:238 · src/privacy.ts:373 (stripDetails žijících: delete addedAt) · strings.ts lists.builtin.added30, addedNone, earlier · ZADANI_DEV §8, Q3 · app:714a8ab2 · sloupec Přidáno app:0971647c (table.earlier) -->

<a id="A11.8"></a>
## A11.8 Lista robocza: Odhaczaj gotowe

Listę stałą można używać jako roboczej: przy każdej osobie jest pole wyboru, a gotowe osoby się odhacza.

- Gotowa osoba jest w szczegółach przekreślona. Nad osobami jest **Wszystkie** / **Zostało N** / **Gotowe N**,
  w przeglądzie „zostało a z b”, a w podsumowaniu kafelek **zostało**.
- Odhaczenie należy do listy, nie do osoby: duplikat listy je przejmuje, inna lista nie. Usunięta osoba przestaje być
  odhaczona.
- Wyłączenie **Odhaczaj gotowe** odhaczeń nie usuwa; po ponownym włączeniu wracają.
- Odhaczenie to krok **Cofnij**, bez powiadomienia.
- W Tabeli w zakresie listy roboczej jest kolumna **Gotowe** i chipy **Zostało** i **Gotowe**
  ([A6.7.19](A6-views.md#A6.7.19)).
- **Granice:** listy automatycznej nie można odhaczać. W drzewie tylko do odczytu gotowe osoby są widoczne bez pól
  wyboru.
- **Obsługa:** **⋯** listy stałej → **Odhaczaj gotowe** (✓); pole wyboru kliknięciem lub spacją.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:src/person-lists.ts withChecklist (vypnutí drží done), withDoneToggled, withPersonsRemoved (done ven), listSummary left · src/data.ts duplicatePersonList (done převezme) · src/ui/person-lists-ui.ts zaškrtávátka, segment · strings.ts lists.menu.work, filter.*, left, sum.left, table.col.done, table.chip.left, chip.done · app:3dc8e709, 211323e8 · ZADANI_DEV §13 · spec 084 K8.4 -->

<a id="A11.9"></a>
## A11.9 Eksport listy

Listę można wyeksportować dwiema drogami: jako część drzewa (GEDCOM, kopia zapasowa JSON) albo jako tabelę (CSV).

- **Okno Eksport → Co eksportować → Lista osób:** opcja **Lista** oferuje listy otwartego drzewa, które mają osoby.
  **Eksport GEDCOM** niesie wtedy osoby listy i rodziny między nimi, **kopia zapasowa JSON** dane drzewa zawężone do
  osób listy. Ochrona osób żyjących i zawartość pliku obowiązują jak przy całym drzewie
  ([S11.2](S11-protecting-living-people.md#S11.2), [A7.3](A7-book-pages-and-export.md#A7.3)). Pozostałe formaty są
  niedostępne: „Ten format eksportuje całe drzewo”. Wybór się zapamiętuje; lista, która zniknęła, przywraca wybór do
  **Całe drzewo**.
- **⋯ listy → Eksportuj ›:**
  - **GEDCOM…** otwiera okno Eksport na tej liście;
  - **CSV (kolejność listy)** od razu pobiera tabelę osób listy w jej kolejności: kolumny, jakie ma Tabela › Osoby,
    przed nimi **#** (i **Gotowe** przy liście roboczej). Plik `{drzewo}_{lista}_{RRRR-MM-DD}.csv`. **Od aplikacji
    3.33.0** nie pobiera od razu: otwiera panel **CSV listy** z blokiem **Ochrona osób żyjących** (domyślnie
    z Ustawień) i **Pobierz CSV**; osoby żyjące są jak w eksporcie Tabeli ([A6.7.9](A6-views.md#A6.7.9)).
- **Listy w eksporcie:** kopia zapasowa JSON całego drzewa niesie listy w całości. Eksport części drzewa (lista,
  **Tylko bieżący widok**) zostawia w listach stałych tylko osoby tej części; listę, na której nikt nie został, pomija.
  Listy automatyczne zostają całe, ich reguła liczy z tym, co część ma.
- Nazwy list zostają w eksporcie także z ochroną osób żyjących.
- **Granice:** GEDCOM list nie niesie, nawet przy całym drzewie. Wyeksportowana strona HTML listy tylko pokazuje
  i otwiera w Tabeli.
- **Od aplikacji 3.37.0:** eksport GEDCOM **Do udostępnienia innym** w trybie **Pełne dane** z całym drzewem niesie
  listy w całości; plik wczytany z powrotem do Stromu je przywraca. Eksport listy lub części drzewa, eksport z ochroną
  osób żyjących i **Z powrotem do {program}** nadal ich nie niosą ([S6.6](S6-tree-from-another-program.md#S6.6)).
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:src/ui/import-export.ts exportableLists (jen s osobami, podle jména), scope 'list' (neplatný seznam → tree), exportScopeList, exportPersonListJSON (exportFocusedJSON), GEDCOM podstrom (:389), option.disabled scopeWholeOnly · src/subtree.ts:153 subsetForSubtree · src/person-lists-data.ts subsetForSubtree (pevný zúžit, prázdný ven, automatický celý) · src/ui/table-view/table-ui.ts:3215 exportPersonListCsv (leadColumnsOf: # a Hotovo, shownColumns persons, tableCsvFileName) · src/ui/person-list-hooks.ts exportRows (jen seznam s osobami) · strings.ts exportMenu.scopeLabel, scopeList, listPick, backupListDesc, gedcomListDesc, scopeWholeOnly, scopeView, lists.menu.export, export.ged, export.csv · app:33fa6cd4 · dirigent:MILAN.md 35 (4) jména seznamů v exportu zůstávají · 3.33.0: app:bda4fd2c src/ui/table-view/table-ui.ts exportPersonListCsv (panel, Nastavení), strings.ts table.exportListTitle -->

<a id="A11.10"></a>
## A11.10 Listy w danych drzewa

Listy są częścią drzewa (wersja danych 22): idą z drzewem do kopii zapasowej i przy przenoszeniu, a każda ich zmiana
ma krok **Cofnij**.

- **Usunięta osoba** znika ze wszystkich list, kolejność pozostałych zostaje. Powiadomienie o usunięciu to mówi
  („Osoba … usunięta, także z 2 list.”); **Cofnij** przywraca ją także do list.
- **Scalone osoby:** miejsce usuniętej osoby przejmuje zachowana; gdy na liście są obie, zostaje raz na wcześniejszej
  pozycji. Jest gotowa, gdy gotowa była którakolwiek; ręcznie usunięta tylko wtedy, gdy usunięte były obie. Od
  aplikacji 3.32.0 zachowana osoba przejmuje też odwołania własnych reguł.
- **Drzewo z badania** zachowuje listy i dane „dodano” przy wczytaniu nowej wersji z badania, od aplikacji 3.32.0
  także własne reguły, pochodzenie list i czas zmiany osób.
- **Od aplikacji 3.37.0 (badanie 1.42.0)** listy idą z wysłaniem do badania, a badanie zwraca je w każdej kolejnej
  wersji drzewa, dlatego ma je też urządzenie ([S2.2.4](S2-edits-from-the-app.md#S2.2.4), [S5.18](S5-phone.md#S5.18)).
  Przy wczytaniu wersji z badania listy są scalane pojedynczo: wygrywa nowsza zmiana, usunięcie obowiązuje także po
  drugiej stronie, lista, której w wersji brakuje, zostaje.
- Od aplikacji 3.32.0 (wersja danych 26) lista niesie też własną regułę i swoje pochodzenie (szablon), a osoba czas
  ostatniej zmiany (dla **Zmienione w okresie**).
  - Lista z własną regułą ma zapisane także osoby, które reguła znalazła przy ostatnim zapisie; aplikacja, która nie
    zna własnych reguł, pokazuje ją więc jako listę stałą z tymi osobami.
  - Własną regułę, której aplikacja nie odczyta w całości (z nowszej wersji), zachowuje bez zmian i trzyma listę jako
    stałą z zapisanymi osobami; aplikacja, która regułę odczyta, znów jej używa.
  - Własnych szablonów w drzewie nie ma ([A11.2.10](#A11.2.10)).
- **Granice:** starsza aplikacja (od 3.19.0) otwiera drzewo z listami tylko do odczytu i go nie zapisuje, aby list nie
  odrzuciła ([A6.7.7](A6-views.md#A6.7.7)). Drzewo zapisane aplikacją 3.32.0 (wersja danych 26) starsza aplikacja
  otwiera tylko do odczytu.
- **Od aplikacji 3.39.0 (wersja danych 32)** lista niesie też wyróżnienie i notatki o osobach ([A11.11](#A11.11))
  oraz zlecenie i propozycje agenta ([A11.12](#A11.12)). Starsza aplikacja otworzy takie drzewo tylko do odczytu.
- **Aplikacja nowsza niż 3.41.0 (wersja danych 34)** ma w drzewie także listy domów i materiałów ([A11.13](#A11.13)).
- **Obowiązuje od:** aplikacja 3.30.0; 3.32.0: własna reguła, pochodzenie listy i czas zmiany osoby w danych (wersja
  danych 26); 3.39.0: wyróżnienia i lista od agenta (wersja danych 32)

<!-- zdroj: app:0a1c0a22, c34a8e7a src/ged-lists.ts _STROM_LIST, mergeAppItems (_UPD, _DEL; chybějící nic nesmaže), src/data.ts personListsDeleted · src/ui/import-export.ts wholeFile · research:9e415881, 1d553cdc src/core/apprecords.ts lists.json · spec/168 K1.1, O4 -->
<!-- zdroj: 3.39.0: app:abc71ebc src/version.ts v32 (PersonList.alert, personNotes; request, proposed v rámci v32) · CHANGELOG.cs.md 3.39.0 „Seznamy, které upozorňují na své osoby“ -->
<!-- zdroj: app:src/types.ts STROM_DATA_VERSION 22 (seznamy, addedAt; app:714a8ab2) · src/data.ts:436 sanitizePersonLists při načtení · src/person-lists-data.ts onPersonDeleted, onPersonsMerged, keepPersonListData · src/research-link.ts:1903 keepPersonListData · strings.ts lists.toast.personDeleted · src/tree-manager.ts isTreeNewer, src/data.ts isNewerData · app:714a8ab2 · ZADANI_DEV „Data a rozhraní“, §16a, §16b · 3.32.0: src/version.ts v26 (PersonList.custom, origin, customUnknown, Person.changedAt aditivně; vlastní pravidlo dynamic false s personIds), src/person-lists-data.ts sanitizeCustomRule (celé, nebo customUnknown), withCustomSnapshot, onPersonsMerged, keepPersonListData (custom, origin, changedAt), src/types.ts ListTemplate v nastavení · app:5b16c6fc, efc14cff · spec 136 K1.8 -->

<a id="A11.11"></a>
## A11.11 Lista, która wyróżnia

Lista może **wyróżniać** swoje osoby: dostają znacznik z symbolem listy, a po najechaniu widać, dlaczego lista je
wyróżnia. Wyróżnienia robocze i wyróżnienia dla obdarowanych to to samo; różnią się tylko tym, gdzie się pokazują.

- Wyróżniać może lista stała, robocza i automatyczna, także **Dodane w ostatnich 30 dniach**. Lista automatyczna
  (np. **Miejsce i okolica** z **łącznie z miejscami podrzędnymi**, [A11.2.7](#A11.2.7)) ma symbol i notatkę listy,
  ale nie notatki o osobach.
- Wyłączenie niczego nie usuwa: „Wyróżnienie wyłączone – symbol, notatki i ustawienia zostają.” Lista bez osób nigdzie
  się nie pokaże, a Prezent jej nie zaproponuje.
- W przeglądzie list symbol stoi przed nazwą, a rodzaj ma słowo **wyróżnia** („stała · wyróżnia · zmieniono …”).
- Każda zmiana wyróżnienia (włączenie, symbol, notatki, **Gdzie wyróżniać**, **Dla obdarowanych**, **Wyróżnij…**) to
  jeden krok **Cofnij**.
- **Granice:** w drzewie tylko do odczytu ([A11.1](#A11.1)) szczegóły mają zamiast przełącznika podsumowanie
  **Wyróżnia**, a notatki tylko jako tekst.
- **Obsługa:** **Listy** → szczegóły listy → przełącznik **Wyróżniaj**; z menu osoby **Wyróżnij…**
  ([A11.11.2](#A11.11.2)).
- **Obowiązuje od:** aplikacja 3.39.0

<!-- zdroj: dirigent:spec/189-znacky-seznamu K1.1–K1.12 (K1.11 podmínka „stát (dnes)“ a „Upozornit podle státu narození“ neimplementovány: prace/1217-app-189-u3 „odloženo §12“) · app:abc71ebc, da1e3412 src/types.ts PersonListAlert, src/person-list-alerts.ts alertLists, src/ui/person-lists-ui.ts (oddíl ua-sec, rowMeta kindWord) · src/person-lists-data.ts sanitizePersonList (personNotes u automatického pryč) · strings.ts lists.alert.title, offHint, kindWord, ro, autoInfo, empty, offToast, onToast, savedToast · app:docs/ZADANI_DEV_seznam-upozornit.md §1, §18 · CHANGELOG.cs.md 3.39.0 „Seznamy, které upozorňují na své osoby“ -->

<a id="A11.11.1"></a>
### A11.11.1 Symbol, notatki i gdzie wyróżniać

Wyróżnienie ma symbol, notatkę listy, przy liście stałej notatkę o każdej osobie oraz opcje, gdzie się pokazuje.

- **Symbol:** **Gotowe symbole** ⭐ Ciekawa historia, 🎖 Żołnierz, 📜 Dokument, 📷 Zdjęcie, 🏠 Dom, ❓ Do sprawdzenia,
  🕯 Wspomnienie; **Inne emoji…** (jedno emoji); **Krótki tekst…** (1–3 litery lub cyfry, np. „PL”); **Bez
  symbolu** (ogólny znacznik aplikacji). Gotowy symbol wypełnia pustą nazwę listy swoją nazwą.
- Flagi jako emoji aplikacja nie przyjmie: „Niektóre systemy pokazują flagi jako litery – lepszy jest krótki tekst,
  np. PL.” i zaproponuje **Użyj krótkiego tekstu „PL”**.
- **Notatka listy:** co wyróżnienie mówi o osobach, najwyżej 500 znaków. **Notatka o osobie:** tylko przy liście
  stałej, pod nazwiskiem osoby w szczegółach (**+ Dodaj notatkę**), najwyżej 300 znaków. Dłuższy tekst zapisze się
  skrócony, a aplikacja to powie („Notatka zapisana do 500 znaków.”).
- **Gdzie wyróżniać** (podczas pracy, w trybie edycji): **Karta w drzewie** (domyślnie włączona) i **Tabela**
  (domyślnie wyłączona).
- **Prezent:** **Dla obdarowanych (prezent i tryb przeglądania)**, domyślnie wyłączone. Taka lista jest w Prezencie
  zaznaczona, a tryb przeglądania pokazuje tylko te listy ([A11.11.5](#A11.11.5)); pozostałe wyróżnienia są robocze.
  Przy liście dla obdarowanych nad osobami stoi „Kolejność = kolejność oprowadzania w prezencie”.
- **Usunięta osoba** znika razem z notatką („Usunięta także z 2 list z wyróżnieniem.”); przy **scalonych osobach**
  notatki obu na tej samej liście łączą się linią oddzielającą.
- **Obsługa:** szczegóły listy, sekcja **Wyróżniaj**: **Symbol**, **Notatka listy**, **Gdzie wyróżniać**,
  **Prezent**; notatka o osobie: Enter zapisuje, Shift+Enter nowy wiersz, Esc anuluje.
- **Obowiązuje od:** aplikacja 3.39.0

<!-- zdroj: app:da1e3412 src/ui/person-lists-ui.ts (Symbol, Poznámka seznamu, Kde, Dárek, + Přidat poznámku), src/person-list-alerts.ts presetName, flagText · src/person-lists-data.ts ALERT_NOTE_MAX 500, ALERT_PERSON_NOTE_MAX 300, onPersonDeleted, onPersonsMerged (a + „—“ + b) · src/types.ts PersonListAlert.where výchozí {card: true, table: false}, gift false · strings.ts lists.alert.presets, prepared, otherEmoji, shortText, shortTextSub, none, noneSub, flag, useText, note, where, card, table, whereHint, giftKey, gift, giftHint, orderHint, addNote, noteKeys, noteClipped, deletedIn · ZADANI_DEV_seznam-upozornit.md §2–§4, §18 -->

<a id="A11.11.2"></a>
### A11.11.2 Wyróżnij… z menu osoby

**Wyróżnij…** w menu osoby dodaje osobę do listy z wyróżnieniem, z notatką o osobie, bez drogi przez okno Listy.

- Okno **Wyróżnij osobę** proponuje listy stałe z włączonym wyróżnieniem (symbol, nazwa, liczba osób oraz **dla
  obdarowanych** lub **robocza**; przy liście, na której osoba już jest, „już na liście”). Pod nimi **Notatka
  o osobie (opcjonalna)**.
- **+ Nowe wyróżnienie…:** symbol, **Nazwa listy** (wypełniona według symbolu), **Gdzie** (**Karta w drzewie**,
  **Tabela**, **Dla obdarowanych**) i notatka o osobie; **Utwórz i wyróżnij** zakłada listę stałą z wyróżnieniem.
  Notatkę listy i inne opcje można uzupełnić w oknie Listy.
- Osoba, która już jest na liście: pole z jej obecną notatką, **Zapisz** oraz **Usuń z wyróżnienia** (usuwa osobę
  z listy).
- Każda czynność to jeden krok **Cofnij** z komunikatem („{osoba}: wyróżnienie na liście {lista}”).
- **Granice:** w trybie przeglądania i w drzewie tylko do odczytu **Wyróżnij…** nie ma w menu.
- **Obsługa:** menu osoby (kliknięcie karty; na telefonie arkusz od dołu) → **Wyróżnij…**
- **Obowiązuje od:** aplikacja 3.39.0

<!-- zdroj: app:da1e3412 src/ui/person-list-add.ts personListAlertRow (listsReadOnly, isBrowse) · src/ui/person-list-alert-ui.ts (jen !listIsAuto && alert.on) · strings.ts lists.alert.menu, dlgTitle, pickMeta, inList, newAlert, listName, whereShort, newHint, personNote, highlight, createHighlight, save, remove, toast, removedToast · ZADANI_DEV_seznam-upozornit.md §5 · spec 189 K1.8 (V1) -->

<a id="A11.11.3"></a>
### A11.11.3 Znacznik na karcie, dymek i panel

Osoba z listy z wyróżnieniem ma na karcie w lewym górnym rogu etykietę z symbolami swoich list.

- **Etykieta:** najwyżej 2 symbole i „+k” (wąska karta 1 symbol). Kolejność: najpierw listy dla obdarowanych, potem
  robocze, w ich obrębie według nazwy. Po oddaleniu zostaje tylko kropka z pierwszym symbolem.
- **Dymek** po najechaniu (tylko mysz): **Wyróżnienia**, dla każdej listy symbol, nazwa, notatka listy w jednym
  wierszu i notatka o osobie; najwyżej 3 listy, potem „i k więcej”; „Kliknięcie: szczegóły”.
- **Panel** po kliknięciu etykiety (na telefonie arkusz od dołu): karta dla każdej listy, nagłówek z symbolem
  i nazwą, „1 z 3” oraz **‹ ›** do poprzedniej i następnej osoby listy w jej kolejności (drzewo przesuwa się do
  osoby). Pod nim cała notatka listy, imię i nazwisko, lata osoby i jej notatka („Brak notatki o osobie.”).
  - Podczas pracy: **Edytuj notatkę** na miejscu, **Zaznacz w drzewie**, **Otwórz listę**, **Usuń z listy**; lista
    automatyczna nie ma notatki o osobie ani usuwania.
  - W trybie przeglądania: **Otwórz osobę**.
  - Esc zamyka, ← → przechodzi między osobami.
- **Zwinięta gałąź:** zakładka zwiniętych rodziców, rodzeństwa lub dzieci pokazuje symbol (przy kilku listach
  ogólny znacznik) i liczbę wyróżnionych osób w zwiniętej części; dymek zakładki wymienia pierwsze trzy
  („Wyróżnione: …”). Kliknięcie rozwija gałąź i otwiera panel na pierwszej z nich.
- Kliknięcie karty poza etykietą wybiera osobę jak dotąd. Druk, obraz i plakat znacznika nie mają.
- **Obsługa:** szczegóły listy → **Gdzie wyróżniać** → **Karta w drzewie**
- **Obowiązuje od:** aplikacja 3.39.0

<!-- zdroj: app:da1e3412 src/person-list-alerts.ts alertLists (gift první, pak localeCompare jména), alertPillHtml (2 symboly + „+k“, úzká 1), alertDotHtml, alertTipHtml (3 seznamy, more, click) · src/renderer.ts alertBranchHtml (seznam 1: symbol, víc: obecná značka; jména 3 + a další), klik ua-branch (rozbalí, openAlertPanel první) · src/ui/person-list-alert-ui.ts openAlertPanel · strings.ts lists.alert.head, more, click, pos, prev, next, noPersonNote, editNote, highlightTree, openList, removeFromList, openPerson, branch, branchLine · ZADANI_DEV_seznam-upozornit.md §6–§9 · dirigent:prace/1217-app-189-u3 (zjednodušení §9) -->

<a id="A11.11.4"></a>
### A11.11.4 Wyróżnienia w Tabeli

Przy liście z opcją **Tabela** Tabela pokazuje symbole za nazwiskiem osoby (najwyżej 2 i „+k”); najechanie pokazuje
dymek, kliknięcie panel jak na karcie ([A11.11.3](#A11.11.3)).

- Kolumna **Wyróżnienia** (grupa osoby, domyślnie ukryta): symbol i nazwa pierwszej listy z notatką o osobie oraz
  „+k”. Sortuje się według liczby list, potem według nazwy.
- Osoby jednej listy pokazuje zakres Tabeli ustawiony na listę ([A6.7.19](A6-views.md#A6.7.19)).
- **Obsługa:** szczegóły listy → **Gdzie wyróżniać** → **Tabela**; kolumna **Wyróżnienia** w panelu **Kolumny**
  Tabeli.
- **Obowiązuje od:** aplikacja 3.39.0

<!-- zdroj: app:da1e3412 src/ui/table-view/table-columns.ts tableAlerts (where table; v prohlížení gift), alertCell (sortKey počet + název), sloupec alert (group person, width 340) · src/person-list-alerts.ts alertCellSymsHtml, alertColumnText · strings.ts table.col.alert „Upozornění“, lists.alert.column · dirigent:prace/1217-app-189-u3 (D7: sloupec není ve výchozím pohledu) · ZADANI_DEV_seznam-upozornit.md §10 -->

<a id="A11.11.5"></a>
### A11.11.5 Polecamy obejrzeć: tryb przeglądania i Prezent

W trybie przeglądania ([A9.9](A9-using-the-app.md#A9.9)), w zapisanym HTML i w aplikacji z Prezentu pokazują się
tylko listy **Dla obdarowanych**, tylko do odczytu; listy robocze nie są widoczne.

- **Polecamy** na pasku narzędzi (z symbolem pierwszej listy dla obdarowanych i liczbą osób; na telefonie wiersz
  **Polecamy obejrzeć (n)** w arkuszu **Więcej**) otwiera panel **Polecamy obejrzeć**: dla każdej listy nazwa,
  notatka i osoby z latami i notatką; kliknięcie osoby przesuwa drzewo i otwiera panel osoby.
- **Oprowadzanie po N osobach ▶** uruchamia oprowadzanie: karta na dole pokazuje listę, „2 z 7”, imię i nazwisko, lata,
  notatkę o osobie (przy pierwszej osobie listy także notatkę listy), a przy osobie na kilku listach „także”
  z pozostałymi symbolami. Każdy krok ustawia osobę w centrum i rozwija jej gałąź; **‹ Poprzednia**, **Następna ›**,
  **Koniec oprowadzania** (← → i Esc). Koniec przywraca centrum tam, gdzie było.
- **Kolejność:** listy dla obdarowanych według nazwy, osoby w kolejności listy (ręczne sortowanie,
  [A11.4](#A11.4)); osoba na kilku listach tylko raz, przy pierwszej.
- **W Prezencie** przy osobie stoi też jej pokrewieństwo z obdarowanym („pradziadek stryjeczny Terezy”), obliczone
  przy tworzeniu Prezentu; we własnym drzewie w trybie przeglądania pokrewieństwa nie ma. List przewodni Prezentu ma
  sekcję **Warto obejrzeć** ([A7.9.4](A7-book-pages-and-export.md#A7.9.4)).
- **Granice:** bez listy dla obdarowanych z osobami przycisku nie ma. W Prezencie chroniona żyjąca osoba nie ma
  znacznika, notatki ani miejsca w oprowadzaniu ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)).
- **Obsługa:** szczegóły listy → **Prezent** → **Dla obdarowanych (prezent i tryb przeglądania)**; w trybie
  przeglądania **Polecamy**.
- **Obowiązuje od:** aplikacja 3.39.0
- **Od aplikacji 3.40.0:**
  - **kolejność:** w aplikacji z Prezentu listy stoją w kolejności, którą wybrał darczyńca
    ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)), a panel to mówi („…, w kolejności wybranej przez darczyńcę.”).
    Tryb przeglądania trzyma kolejność list w danych; w edycji listy są dalej według nazwy;
  - panel z kilkoma listami oferuje oprowadzanie po każdej liście osobno i także **Oprowadzanie po wszystkich · n ▶**;
    oprowadzanie pamięta, gdzie się skończyło ([A11.11.6](#A11.11.6));
  - plik w trybie przeglądania zaczyna się wprowadzeniem z polecanymi listami ([A9.9.4](A9-using-the-app.md#A9.9.4));
    ⭐ **Polecamy** po zamknięciu wprowadzenia na chwilę się wyróżni.
- **Aplikacja nowsza niż 3.41.0:** polecane są także listy domów i materiałów **Dla obdarowanych**
  ([A11.13](#A11.13)), we wprowadzeniu i w panelu; liczba przy **Polecamy** je obejmuje. Przycisk jest także bez listy
  osób. W zapisanym HTML są nadal tylko listy osób.
  - **Pokaz slajdów** przy każdej liście uruchamia jej pokaz od razu, z ostatnim wyborem i bez okna wyboru
    ([A6.9](A6-views.md#A6.9)). Wprowadzenie lub panel zostaje pod nim otwarte, a po zakończeniu fokus wraca na
    przycisk;
  - **Otwórz ›** przy liście domów otwiera okno **Domy** tylko z domami listy, przy liście materiałów okno
    **Materiały**;
  - oprowadzanie mają nadal tylko listy osób.

<!-- zdroj Promítnout: app:a870f20d, 963e9154 src/ui/person-list-alert-ui.ts recommended, recommendActs, recommendStartHtml, playRecommended, openRecommendedItems, src/ui/browse-start-ui.ts · strings.ts lists.alert.recommendPlay, recommendOpen · dirigent:spec/203 K3.1–K3.3 -->
<!-- zdroj: app:da1e3412 src/ui/person-list-alert-ui.ts (recommend: jen isBrowse, tourSteps: seznamy v pořadí alertLists, osoba jednou s notes všech, listNote u první), src/person-list-alerts.ts alertIndex mode browse (jen gift) · app:3b635a9e src/gift-alerts.ts (V3 relations při tvorbě), startAlertTour (konec vrátí obdarovaného), D3 vztah ne ve vlastním stromu · strings.ts lists.alert.recommend, recommendAria, recommendTitle, recommendRow, recommendLead, tourStart, tourEnd, tourPrev, tourNext, tourClose, tourAlso, tourPos · ZADANI_DEV_seznam-upozornit.md §11, §14 · dirigent:prace/1217-app-189-u4 (pořadí prohlídky = pořadí panelu: pro obdarované, pak podle názvu) -->

<!-- zdroj 3.40.0: app:dfa25986 src/person-list-alerts.ts (pořadí podle režimu: prohlížení pořadí dat, úpravy podle názvu), src/ui/person-list-alert-ui.ts (řádek seznamu s vlastní prohlídkou, tourAll) · strings.ts lists.alert.recommendLead, tourAll · app:06caefdd src/ui/rec-light.ts (⭐ po zavření úvodu) · CHANGELOG.cs.md 3.40.0 „Darování rodokmenu“ -->

<a id="A11.11.6"></a>
### A11.11.6 Oprowadzanie po listach i kontynuacja

Oprowadzanie po polecanych osobach ([A11.11.5](#A11.11.5)) idzie po jednej liście albo po wszystkich i pamięta, gdzie
się skończyło.

- **Zakres:** panel **Polecamy obejrzeć** z kilkoma listami ma przy każdej liście **Oprowadzanie ▶** (oprowadzanie
  tylko po tej liście) i główny przycisk **Oprowadzanie po wszystkich · n ▶**; z jedną listą
  **Oprowadzanie po N osobach ▶**. Karta oprowadzania wymienia swoją listę przyciskiem z ▾ (**Lista oprowadzania**):
  wybiera **Wszystkie listy · n** albo jedną listę (menu, na telefonie arkusz). Pod nim „1 z n” i pasek z częścią za
  każdą listę wybranego zakresu. Gdy wśród polecanych są też listy domów lub materiałów (aplikacja nowsza niż 3.41.0),
  główny przycisk zamiast **Oprowadzanie po wszystkich · n ▶** ma tekst **Oprowadzanie po N osobach ▶**: oprowadzanie
  obejmuje tylko osoby.
- **Karta:** imię i nazwisko, lata, pokrewieństwo (w Prezencie), notatka listy i osoby; notatka dłuższa niż 4 wiersze
  (na telefonie 2) jest zwinięta z **Cała notatka** / **Krócej**. **Otwórz osobę** i **Opowieść** (gdy osoba ją ma)
  otwierają okno nad kartą; karta się chowa i po zamknięciu okna wraca na tym samym kroku. **Mniejsza karta** zwija
  kartę do jednego wiersza (‹ › ⌃), **Większa karta** z powrotem. Ostatni krok ma jedyne główne **Koniec
  oprowadzania**; w pliku w trybie przeglądania także **Co jeszcze tu można ›** z powrotem do wprowadzenia
  ([A9.9.4](A9-using-the-app.md#A9.9.4)).
- **Klawisze i gesty:** ← → oraz PageUp PageDown (poprzednia, następna), Home End (pierwsza, ostatnia), Esc (zamyka
  warstwy po jednej, potem oprowadzanie); nie nad oknami, menu i polami. Na telefonie przesunięcie palcem.
- **Kontynuacja:** gdzie oprowadzanie się skończyło, pamięta ta przeglądarka dla drzewa i zakresu (jedna lista albo
  wszystkie). Panel potem proponuje „Ostatnio do osoby N.” z **Dalej od N ▶** i **Od początku**; oprowadzanie
  uruchomione od początku ma na karcie **Dalej od N**. Proponowane jest tylko miejsce za pierwszą i przed ostatnią
  osobą; koniec przy ostatniej osobie miejsce zapomina. Miejsce trzyma osoba; gdy w zakresie już jej nie ma, jej
  pozycja; inaczej nic nie jest proponowane.
- **W trakcie oprowadzania:** kliknięcie osoby w panelu lub znacznika listy na karcie drzewa przesuwa oprowadzanie na
  tę osobę (osoba spoza zakresu przełącza na wszystkie listy).
- **Odnośnik do oprowadzania:** adres aplikacji z `#tour=<lista>` lub `#tour=all` uruchamia oprowadzanie, gdy tylko
  drzewo jest narysowane, bez wprowadzenia, i usuwa go z adresu; nieznana lista otwiera aplikację jak bez niego. Takie
  odnośniki ma list przewodni Prezentu ([A7.9.4](A7-book-pages-and-export.md#A7.9.4)).
- **Odnośnik do pokazu** (aplikacja nowsza niż 3.41.0): `#play=<lista>` tak samo uruchamia pokaz polecanej listy.
- **Telefon i tablet:** karta stoi nad dolnym paskiem, na telefonie najwyżej 40 % wysokości z paskiem w jednym wierszu
  (**Koniec** · ‹ · **Następna ›**) i ⭐ z liczbą na górnym pasku; na telefonie trzymanym poziomo karta jest panelem
  po prawej.
- **Obsługa:** w trybie przeglądania ⭐ **Polecamy** → **Polecamy obejrzeć** → **Oprowadzanie ▶**, **Oprowadzanie po
  wszystkich · n ▶**, **Dalej od N ▶**, **Od początku**; na karcie przycisk listy z ▾.
- **Obowiązuje od:** aplikacja 3.40.0

<!-- zdroj: app:dfa25986 src/ui/person-list-alert-ui.ts (řádek seznamu tourList, tourAll, tlačítko seznamu s ▾ menu / list na telefonu, tourScopeAll, pruh po seznamech), src/browse-start.ts tourHashScope (#tour=<seznam>|all, neznámý nic), person-list-alert-ui.ts (spuštění po nakreslení, adresa odebrána) · app:3fc1954f src/person-list-alerts.ts AlertTourPlace, parseAlertTourPlaces, alertTourPlaceIndex (osoba, jinak index, jinak nic), alertTourResumeIndex (po první a před poslední), src/ui/person-list-alert-ui.ts tourPlacesKey (localStorage na strom), tourResumeOf, karta (openPerson, story.readerTitle, tourNoteMore 4/2 řádky, tourMin/tourMax, poslední krok tourEnd, klávesy ← → PageUp PageDown Home End Esc, přejetí, inert pod oknem, telefon 40vh, na šířku panel vpravo) · app:06caefdd browseStart.whatNext na posledním kroku souboru · strings.ts lists.alert.tourStart, tourAll, tourList, tourScopeAll, tourScopeHead, tourResume, tourResumeLink, tourRestart, tourLast, tourNoteMore, tourNoteLess, tourMin, tourMax, tourEnd, tourEndShort, openPerson · CHANGELOG.cs.md 3.40.0 „Darování rodokmenu“ · dirigent:prace/1221-app-darek-pruvodce (ZADANI_DEV_prohlidka-seznamu.md) -->

<a id="A11.12"></a>
## A11.12 Lista od agenta

Listę można zlecić agentowi badania słowami („Żołnierze I wojny światowej z udokumentowanym źródłem”). Agent przejdzie
drzewo i doda do listy stałej osoby pasujące do zlecenia, każdą z powodem i źródłem. Listę można potem dalej
edytować ręcznie.

- Zlecenie zostaje przy liście; lista nie jest automatyczna, ale można ją w każdej chwili uzupełnić ponownie
  (**Uzupełnij według zlecenia**, [A11.12.3](#A11.12.3)).
- Osoby od agenta mają znacznik **AI** (de **KI**), dopóki człowiek ich nie potwierdzi ([A11.12.2](#A11.12.2)).
- Niczego innego w drzewie agent nie zmienia; osób usuniętych ręcznie nie przywraca.
- Zlecenie listy daje tylko człowiek, nigdy agent ([A11.12.4](#A11.12.4)).
- **Granice:** wymaga Strom Research 1.44.0 lub nowszego z agentem (nie Archiwum Strom ani badania, które czeka na
  agenta), komputera z badaniem i drzewa, które można zmieniać. Przy starszym badaniu czynność nie jest proponowana.
  Gdy badanie nie działa, jest proponowana na szaro: „Listę od agenta można zlecić, gdy badanie działa.”
- **Obsługa:** **Listy** → **Nowa lista…** → **Zlecenie dla agenta**; ⋯ listy stałej → **Zleć agentowi…**
  (lista ze zleceniem: **Edytuj zlecenie…**); terminal `strom list`.
- **Obowiązuje od:** aplikacja 3.39.0, badanie 1.44.0

<!-- zdroj: dirigent:spec/190-seznamy-od-agenta K1.1, K1.2, W2, W3, W5, W6 (W4 popis seznamu a odhad délky zatím ne: rozhodnutí 17. 12., prace/1217-app-190-u4 „Navazuje“) · app:102d8393, ae228731, 93f96358, 814353ad src/ui/person-list-agent-ui.ts listAgentGateOf (agent, onComputer, LISTS_AGENT_FEATURE, deviceAllows, readOnly; offRun), listAgentMenuMode (ne automatický), src/ui/person-list-agent-detail.ts · strings.ts lists.agent.tile, tileSub, offRun, menuGive, menuEdit, reqHint, proposedSr · app:e702cb3b (odznak KI/AI podle jazyka) · research:f895fdf4, e8e4f34e (`strom list`, druh úkolu list) · CHANGELOG.cs.md 3.39.0, research CHANGELOG.cs.md 1.44.0 „Seznamy a odpovědi z aplikace Strom“ -->

<a id="A11.12.1"></a>
### A11.12.1 Zlecenie i zadanie w kolejce badania

Zlecenie pisze się w oknie **Nowa lista…** na kafelku **Zlecenie dla agenta** („agent wybierze osoby według opisu”).

- **Jakie osoby ma zawierać lista:** zlecenie słowami, najwyżej 2000 znaków (licznik od 1600). **Wzory** wstawiają
  gotowe zlecenie: **Żołnierze I wojny światowej**, **Urodzeni w miejscowości bez źródła**, **Emigranci do
  Ameryki**, **Kobiety bez nazwiska rodowego**.
- Nazwa listy wynika ze zlecenia, gdy się jej nie wpisze. Na kafelku można od razu włączyć **Wyróżniaj** z symbolem
  i opcjami ([A11.11](#A11.11)), więc lista jest od razu gotowa do Prezentu.
- **Utwórz listę** zleca zadanie: „Zadanie zlecone. Lista „{nazwa}” powstanie, gdy agent ją opracuje.” Zadanie idzie
  w kolejce badania jako pierwsze. Do tego czasu lista jest w przeglądzie List osób ze stanem **czeka w kolejce** lub
  **agent pracuje**: „Lista powstanie, gdy agent ją opracuje; przyjdzie z następną synchronizacją drzewa. Do tego
  czasu pamięta ją tylko ta aplikacja.”
- W **Kolejce** badania zadanie ma wiersz „Lista „{nazwa}”: {zlecenie}” z **Otwórz listę ›**. Odrzucone zadanie:
  „Zadanie odrzucone – lista „{nazwa}” nie powstanie.” (**Cofnij** je przywraca).
- Gdy agent przyniesie listę: „Lista „{nazwa}” od agenta: N osób, do sprawdzenia k” z **Otwórz ›**. Lista ma
  w szczegółach pod nazwą „Utworzone przez agenta · {data}”.
- Przycisk jest szary z powodem: badanie nie działa, brak zlecenia, zlecenie ma ponad 2000 znaków, lista o tej nazwie
  już istnieje, lista jest za duża, badanie nie ma teraz agenta. Gdy badanie jest zajęte, aplikacja spróbuje ponownie
  („Badanie jest zajęte – kolejna próba za {s} s.”, **Nie próbuj ponownie**).
- **Granice:** zadanie zleca tylko komputer z badaniem; na urządzeniu ([S5](S5-phone.md)) zlecenie można tylko
  edytować („Uzupełnianie działa na komputerze z badaniem.”). Agent uzupełnia tylko listę stałą.
- **Obsługa:** **Listy** → **Nowa lista…** → **Zlecenie dla agenta** → **Utwórz listę**; ⋯ listy → **Zleć
  agentowi…** / **Edytuj zlecenie…** (**Tylko zapisz**, **Zapisz i uzupełnij**); terminal `strom list task`.
- **Obowiązuje od:** aplikacja 3.39.0, badanie 1.44.0

<!-- zdroj: app:ae228731, cdfe4deb src/ui/person-list-agent-ui.ts (LIST_REQUEST_MAX 2000, LIST_REQUEST_COUNT_FROM 1600 briefCountText, listAgentWhy pořadí důvodů, listAgentErrorView, insertListTemplate, newListAgentDefaultName deriveListName, alertBlockHtml, pendingListsShown, listQueueRowText) · src/ui/person-list-agent-detail.ts computerOnly · strings.ts lists.agent.reqLabel, tplLabel, tpl, create, whyEmpty, whyTaken, whyOver, whyOff, whyLarge, whyAgent, errBusy, errBusyStop, toastSent, stQueued, stRunning, pendLead, toastArrived, open, queueRow, openList, toastDropped, saveOnly, saveAndFill, computerOnly, errAuto · lists.origin.agent · research: `strom help list task` („as a task first in the queue“) -->

<a id="A11.12.2"></a>
### A11.12.2 Propozycje agenta: Do sprawdzenia i Potwierdź

Osoby dodane przez agenta są propozycjami: w szczegółach listy mają za nazwiskiem znacznik **AI**, pod nazwiskiem
powód (notatkę o osobie) ze źródłami drzewa, na których się opiera, oraz **✓ Potwierdź**.

- **Do sprawdzenia n** pokazuje tylko niepotwierdzone propozycje; **Potwierdź wszystkie (n)** potwierdza je naraz
  (jeden krok **Cofnij**).
- Edycja notatki proponowanej osoby ją potwierdza.
- Szczegóły pokazują **Zlecenie** (dwa wiersze, **Całe zlecenie ›**) i „Zlecono {data} · agent ostatnio {data}”.
- Gdy agent nikogo nie znalazł: „Agent nie znalazł jeszcze nikogo, kto pasuje do zlecenia.”
- **Granice:** powód ma najwyżej 300 znaków razem z nazwami źródeł, najwyżej 5 źródeł. Poza Listami osób znacznik
  **AI** się nie pokazuje. Prezent, **Wyślij rodzinie** i wyniki chroniące żyjących niosą listę bez zlecenia i bez
  propozycji, jako gotową listę stałą; kopia zapasowa zachowuje jedno i drugie.
- **Obsługa:** szczegóły listy: **✓ Potwierdź**, **Do sprawdzenia n**, **Potwierdź wszystkie (n)**; terminal
  `strom list show`.
- **Obowiązuje od:** aplikacja 3.39.0, badanie 1.44.0

<!-- zdroj: app:93f96358 src/ui/person-list-agent-detail.ts (§6: značka AI za jménem, ✓ Potvrdit, důvod = poznámka osoby s prameny, filtr Ke kontrole, Potvrdit vše; mimo Seznamy osob značka nikde) · src/data.ts:3121 potvrzení jedním krokem Zpět, :3263 úprava poznámky navržené osoby ji potvrdí · src/person-lists-data.ts withoutAgentWork (Dárek, sdílení, chráněné výstupy; záloha drží) · strings.ts lists.agent.reqKey, reqMeta, wholeReq, proposedTitle, confirm, filterReview, confirmAll, toastConfirmed, noneFound · research:prace/1217-vyzkum-190-u1 (poznámka ≤ 300 grafémů, prameny ≤ 5) · spec 190 W3, rozhodnutí 17. 12. N2 -->

<a id="A11.12.3"></a>
### A11.12.3 Uzupełnij według zlecenia i Usunięte ręcznie

**Uzupełnij według zlecenia** uruchamia agenta ponownie nad zapisanym zleceniem: dodaje tylko nowe osoby; osoby na
liście i usunięte ręcznie zostają bez zmian.

- Osoba usunięta ręcznie z listy ze zleceniem lub z propozycjami agenta zostaje zapamiętana: komunikat „… Agent nie
  doda jej ponownie.” Szczegóły mają odnośnik **Usunięte ręcznie: n ›** z listą tych osób i **Przywróć na listę**;
  „Uzupełnianie według zlecenia ani reguły ich nie przywróci.”
- Wynik uzupełniania: „{lista}: agent dodał N osób” albo „{lista}: agent nie znalazł kolejnych osób”.
- Otwarte zadanie listy pokazuje zamiast **Uzupełnij według zlecenia** swój stan. Zlecenie nie zostanie zlecone
  ponownie, dopóki zadanie jest w kolejce („Zlecenie zapisane; zadanie listy jest już w kolejce.”).
- **Edytuj zlecenie…**: nowe zlecenie obowiązuje przy kolejnym uzupełnianiu.
- **Obsługa:** szczegóły listy → **Zlecenie** → **Uzupełnij według zlecenia**; ⋯ listy → **Edytuj zlecenie…**;
  terminal `strom list task "{lista}"`.
- **Obowiązuje od:** aplikacja 3.39.0, badanie 1.44.0

<!-- zdroj: app:814353ad, ae847bdd src/data.ts removePersonsFromList (toastRemovedAgent u seznamu s request nebo proposed) · src/ui/person-list-agent-detail.ts (otevřený úkol místo Doplnit) · strings.ts lists.agent.fill, fillHint, toastRemovedAgent, removedLink, removedTitle, removedLead, putBack, toastPutBack, toastAdded, toastNone, toastAgain, editLead · research: `strom help list task` („the same task while it is open, else a new one“), list.removed · spec 190 K1.2, W2 -->

<a id="A11.12.4"></a>
### A11.12.4 Listy w terminalu: strom list

Badanie zna listy aplikacji, a agent pracuje z nimi poleceniami `strom list`.

| Polecenie | Co robi |
|---|---|
| `strom list ls` | listy: liczba osób, zlecenie, wiersze zaproponowane przez agenta |
| `strom list show <lista>` | kto jest na liście i dlaczego (notatka, propozycja lub człowiek), kogo usunięto ręcznie, zlecenie |
| `strom list create <nazwa>` | nowa pusta lista stała (`--request` zlecenie; tylko człowiek) |
| `strom list add <lista> P…` | dodaje osoby z powodem (`--why`, najwyżej 300 znaków) i źródłem (`--source S…`) |
| `strom list remove <lista> P…` | usuwa osoby |
| `strom list note <lista> P… "<tekst>"` | notatka o osobie na liście (`""` ją usuwa) |
| `strom list task [<lista>]` | zlecenie listy jako zadanie pierwsze w kolejce (`--new <nazwa> --request "<słowa>"`) |

- **Pilnuje kod:**
  - wiersze agenta są propozycjami, dopóki człowiek ich nie potwierdzi; agent musi podać powód;
  - agent nie nadpisze notatki człowieka, nie usunie osoby dodanej przez człowieka i nie doda ponownie osoby, którą
    człowiek usunął;
  - listę automatyczną agent tylko czyta;
  - `strom list task` i `strom list create --request` są odmawiane każdemu agentowi (w sesji i w jego terminalu):
    zlecenie to słowo człowieka. W Archiwum Strom zadania listy się nie zleca;
  - nazwa listy jest w badaniu jedyna (bez względu na wielkość liter i znaki diakrytyczne), zlecenie najwyżej 2000
    znaków;
  - osoba zapisze się na listę tylko, gdy jest w drzewie, źródło tylko istniejące (S…).
- Listy przechodzą między aplikacją a badaniem zwykłą synchronizacją ([A11.10](#A11.10)).
- **Obsługa:** terminal `strom list …`; szczegóły `strom help list <polecenie>`.
- **Obowiązuje od:** badanie 1.44.0

<!-- zdroj: research:f895fdf4, 5dd025bc, e8e4f34e src/commands (strom list ls|show|create|add|remove|note|task), `strom help list` a `strom help list <příkaz>` · dirigent:prace/1217-vyzkum-190-u1 Výsledek (model hrozby: list.by-person, list.removed, list.auto, list.session, list.agent, list.large; poznámka ≤ 300, název ≤ 120, zadání ≤ 2000, osoba jen existující P…, prameny S… ≤ 5) · prace/1217-vyzkum-190-u1-opravy (list task a create --request odmítne každého agenta, isAgent) · research:CHANGELOG.cs.md 1.44.0 -->

<a id="A11.13"></a>
## A11.13 Listy domów i materiałów

Oprócz osób na listę można dać także domy ([S10](S10-houses.md)) albo pliki z okna **Materiały**
([A3.5.1](A3-evidence-in-the-app.md#A3.5.1)). Lista ma zawsze tylko jeden rodzaj pozycji. Jest
**stała** albo **automatyczna**: automatyczna aktualizuje się sama według reguły. Odhaczania ani zlecenia dla agenta
nie ma.

- **Tworzenie:** **Nowa lista…** w oknie **Listy** ma wiersz **Rodzaj**. Albo **Do listy…** przy domu lub pliku:
  kliknięcie listy dodaje pozycję, przy jednej pozycji drugie kliknięcie ją usuwa; przy kilku dodawane są te, których
  na liście brakuje.
- **Regułę** składa się tak jak własną regułę listy osób: grupy **Wszystkie** / **Którykolwiek** i „oprócz”
  ([A11.2.4](#A11.2.4)). Zacząć można też od gotowego wyboru (**Domy rodu**, **Domy osób z listy**, **Z obrazem**;
  **Materiały rodu**, **Materiały osób z listy**). Warunki:

  | Lista | Warunki |
  |---|---|
  | domy | osoby przy domu (rodu, linii badania, listy osób albo jedna osoba; opcjonalnie co najmniej N osób i okres) · **Ktoś wszedł do niego przez ślub** · **Ma informację** (obraz, położenie, opowieść, historia z badania, własna nazwa; ma albo nie ma) · **Dom z historią** · **Liczba** osób lub pokoleń · **Miejscowość lub okolica** · **Udokumentowany w okresie** · **Konkretny dom** · **Inna lista domów** · **Tekst w nazwie** |
  | materiały | osoby przy materiale (rodu, linii badania, listy osób albo jedna osoba) · **Bez osoby** · **Należy do domu** (dowolny dom, jeden dom albo lista domów) · **Rodzaj** · **Partia** · **Data w okresie** (cała rozpiętość daty mieści się w okresie; bez daty nie należy) · **Dodano w okresie** · **Konkretny plik** · **Inna lista materiałów** · **Tekst w nazwie lub opisie** (tytuł, nazwa pliku, folder, notatki) |

- **Aktualizuj automatycznie** czyni listę automatyczną; wyłączone (domyślnie) wybiera pozycje raz, a **Uzupełnij według
  reguły** później je uzupełnia. Pozycja, która zaczyna lub przestaje spełniać regułę, na liście automatycznej sama się
  pojawia albo znika. Ukrytego pliku nigdy na niej nie ma.
- **Listy automatycznej nie wypełnia się ręcznie.** Jedną pozycję więcej dodaje warunek **Konkretny dom** / **Konkretny
  plik** z „lub”, a wyłącza ją „oprócz”. ⋯ → **Zamroź** robi z niej listę stałą z obecną zawartością; **Utrzymuj według
  reguły** przywraca automatyczną.
- **Odwołanie do innej listy:** domy i materiały mogą odwoływać się do listy osób, materiały także do listy domów,
  a osoby do listy domów (**Mieszkał(a) w domu**, [A11.2.5](#A11.2.5)). Reguły, która prowadziłaby do pętli, nie da się
  zapisać, także gdy pętla biegnie przez listy różnych rodzajów.
- **Co wie badanie:** opowieść i historię domu oraz materiały badania zna tylko badanie. Położenie, obraz i nazwę domu
  reguła bierze z drzewa i z badania. Dopóki aplikacja nie wczyta potrzebnej informacji z badania albo badanie nie
  jest połączone, lista pokazuje ostatnio zapisaną zawartość, zamiast liczby może być „–”, a zamrozić jej nie można. W
  drzewie bez badania obowiązują położenie, obraz i nazwa z drzewa.
- **Miejscowość lub okolica** z okolicą w km mierzy od punktu, w którym mapa rysuje dom: punkt od człowieka, w
  przeciwnym razie z badania, a dopiero bez punktu miejscowość. Dom z punktem poza promieniem do listy nie należy,
  nawet gdy jego miejscowość leży w promieniu.
- **Zapisz filtr jako listę…** w oknach **Materiały** i **Domy** robi z ustawionego filtra regułę; **Aktualizuj
  automatycznie** jest tu z góry włączone. Działa to tylko przy filtrze, który reguła wyraża dokładnie: w przeciwnym
  razie wybór jest niedostępny i mówi, która część filtra przeszkadza (w oknie **Domy** np. wyszukiwanie albo domy
  przodków).
- **Sortowanie:** domy **Ręcznie**, **Według miejscowości i numeru**, **Alfabetycznie**; materiały **Ręcznie**,
  **Według daty**, **Alfabetycznie**. Pierwsze ręczne przesunięcie przełącza sortowanie na ręczne.
- **Notatka** do pozycji ma najwyżej 300 znaków.
- **Lista domów może wyróżniać:** domy z listy dostają symbol i notatkę na stronie domu, w oknie **Domy** i w Tabeli.
  Kliknięcie symbolu otwiera notatkę, a ‹ › przechodzi do następnego domu listy.
- **Lista materiałów** nigdzie nie daje plikom znacznika; jej symbol i notatka są tylko dla Prezentu i trybu
  przeglądania.
- **Dla obdarowanych (prezent i tryb przeglądania)** w sekcji **Wyróżniaj** ma lista domów i materiałów, domyślnie
  wyłączone. Taka lista jest w Prezencie zaznaczona ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)), a wśród polecanych
  można ją otworzyć i wyświetlić jako pokaz ([A11.11.5](#A11.11.5)).
- **Pozycja, której w drzewie już nie ma,** zostaje na liście ze słowami „Nie ma już w drzewie” i **Usuń**. Usuniętego
  pliku nigdy nie zastępuje inny plik o tej samej nazwie.
- **Usunięcie listy** nie usuwa domów ani plików.
- **Granice:**
  - najwyżej 1500 pozycji i 256 KiB na listę stałą; automatycznej, która daje więcej, nie można zamrozić;
  - listy niesie pełna kopia zapasowa JSON i pełny GEDCOM; zapisana strona HTML nigdy. Prezent niesie tylko wybrane
    listy z wyróżnieniem, jako stałe i tylko z tym, co w nim jest ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)).
    Lista osób, której reguła prowadzi do listy domów, trafia do HTML i do Prezentu jako stała, z osobami, które ma w
    tej chwili;
  - drzewo z taką listą (wersja danych 34) starsza aplikacja otwiera tylko do odczytu;
  - badanie listy przechowuje i oddaje bez zmian ([S2.2.4](S2-edits-from-the-app.md#S2.2.4)). `strom list ls` i
    `strom list show` je pokazują, automatyczną z zawartością z ostatniego wysłania z aplikacji; osoby ani zadania badanie do nich nie dodaje. Zmienia się je tylko w aplikacji.
- **Pokaz slajdów** w szczegółach listy osób, domów lub materiałów (na telefonie w ⋯) otwiera pokaz w kolejności listy
  ([A6.9](A6-views.md#A6.9)).
- **Obsługa:** **Akcje → Listy…**. **Do listy…**: ⋯ domu w oknie **Domy**, kafelek galerii i ⋯ strony domu,
  **Tabela › Domy** (także kilka zaznaczonych); w oknie **Materiały** pasek zaznaczenia, ⋯ pliku i przeglądarka
  plików. Lista materiałów: **Otwórz w Materiałach** albo filtr **Lista**. **Zapisz filtr jako listę…**: okno
  **Materiały** → **Lista ▾** (na telefonie **Filtry** → **Lista**), okno **Domy** → **⋯**.
- **Obowiązuje od:** aplikacja nowsza niż 3.41.0; przechowywanie w badaniu nowszym niż 1.46.0

<!-- zdroj: app:f4c77953 src/ui/person-list-alert-detail.ts itemAlertSectionHtml (giftHint) · app:3a47985b src/item-list-rules.ts askedOfResearch, NO_HOUSE_RESEARCH, hiddenOut (hNear: bod mapy, jinak obec), src/map-houses.ts mapHouseLocation · strings.ts lists.rules.unknownHint · dirigent:spec/203, spec/202 -->
<!-- zdroj: app:eb3a44b6 src/item-list-rules.ts, src/item-list-rules-media.ts, src/item-list-filter-rule.ts, src/lists-out.ts withListsPinned · strings.ts lists.items, lists.rules.h, lists.rules.m · research:f9a18dee src/core/apprecords.ts autoOf · dirigent:spec/202 -->
<!-- zdroj: app:1b6a738a, 1dac9cec, 68ed44bf, 7f5ab520, e70b5542, 3f6bd287, 34b9a3ca, 357a91da src/item-lists.ts (ITEM_SORTS, MAX_LIST_ITEMS 1500, MAX_LIST_BYTES 256 KiB), src/list-kinds.ts, src/version.ts v34 · strings.ts lists.items · research:9fb92de1 (lists.kinds) · dirigent:spec/191 -->
