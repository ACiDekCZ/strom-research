<a id="R4"></a>
# R4 Miejsca

Jak badanie identyfikuje miejsca z danych, kiedy miejsce dostaje położenie na mapie i co o miejscu rozstrzyga
człowiek. Opisuje badanie 1.25.2 i aplikację Strom 3.21.2. Zmiany z nowszej wersji mają przy sobie jej numer.

<a id="R4.1"></a>
## R4.1 Miejsce dostaje położenie, tylko gdy jest pewne

Badanie ustala, która miejscowość o danej nazwie to jest, z kontekstu aktów: parafia, powiat, lata. Złe miejsce jest
gorsze niż żadne. Dlatego identyfikacja ma trzy stopnie, a współrzędne dostaje tylko miejsce pewne.

- **Pewne:** parafia, powiat i lata aktów zgadzają się z jedną miejscowością. Miejsce dostaje współrzędne, nazwy
  i przynależność.
- **Prawdopodobne:** badanie proponuje od 1 do 3 kandydatów, a rozstrzyga człowiek w Czeka na załatwienie (zob.
  [R4.5](#R4.5)).
- **Nie można ustalić:** miejsce zostaje poza mapą. Badanie zapisuje, dlaczego się nie da i co by rozstrzygnęło.
- **Granice:** najwyżej 3 kandydatów. Powód i „co by rozstrzygnęło” mają każde najwyżej 300 znaków. Badanie szuka od
  tańszego do droższego: najpierw drzewo i jego źródła, potem zasady zapisu, internet na samym końcu. Do wyszukiwania
  trafiają tylko nazwy miejsc, parafii i powiatów, nigdy imiona osób ani daty ich życia.
- **Obsługa:** aplikacja: stan miejsca **Jeszcze nie szukano**, **W kolejce badania**, **Badanie szuka…**,
  **Do potwierdzenia**, **Badanie nie ustaliło**, **Podejrzane położenie**; źródło położenia **Ustalone przez
  badanie**; w szczegółach **Dlaczego tutaj**, **Co by rozstrzygnęło**, **Źródło** · terminal: `strom place identify`,
  `strom place propose`, `strom place unlocated` (polecenia agenta)
- **Obowiązuje od:** badanie 1.25.0, aplikacja 3.21.0
- **Od aplikacji 3.37.0:** stany nazywają się **Jeszcze nie szukano** (wcześniej **Jeszcze nie na mapie**),
  **Badanie szuka…** (**Trwa wyszukiwanie…**), **Badanie nie ustaliło** (**Nieustalone**) i **Podejrzane położenie**
  (**Do sprawdzenia**). Okno **Miejsca** układa je według tego, kto jest na kolei ([A6.5.10](A6-views.md#A6.5.10)).

<!-- zdroj: research:src/commands/placeid.ts:80 identify, :124 unlocated (why/needs ≤300), :144 propose (candidate 1–3) · research:src/brief/places.ts (tři stupně, web až nakonec) · research:assets/lang/cs.json ui.link.places.private · app:src/strings.ts cs places (v3.21.2 :9897) -->

<a id="R4.1.1"></a>
### R4.1.1 Ta sama nazwa, inne miejsce

Miejscowości o tej samej nazwie bywa więcej. Rozróżnia je parafia i powiat z aktów, nie sama nazwa. Zmyślony
przykład: rodzina Horákovi mieszkała „w Lhocie”; z księgi metrykalnej znana jest parafia, a ona pokazuje, która to
Lhota.

- **Granice:** aktu innego miejsca bliżej niż 1,5 km badanie nie może przeoczyć. Albo chodzi o jedno miejsce i łączy
  akty, albo wyraźnie stwierdza, że chodzi o inne miejsce (część miejscowości, sąsiednia). Połączyć można tylko akty
  w odległości do 1,5 km, a położenie wprowadzone przez człowieka ma pierwszeństwo. Aktów położonych dalej od siebie
  badanie nie łączy i pyta człowieka. Nazwę, którą noszą dwa akty, trzeba podać identyfikatorem miejsca (L0012).
- **Obsługa:** terminal: `strom place identify --separate <L…>`, `strom place merge <L…> --into <L…>`
- **Obowiązuje od:** badanie 1.25.2

<!-- zdroj: research:src/core/placeid.ts NEAR_KM=1.5 (:575), mergePlaces, errors place.near / place.far · research:src/commands/placeid.ts:80 --separate, :203 merge · CHANGELOG.cs.md 1.25.2 -->

<a id="R4.1.2"></a>
### R4.1.2 Nieodnalezione miejsce wraca samo

Miejsce, którego nie dało się ustalić, badanie ponownie umieszcza w kolejce, gdy drzewo wie o nim więcej: przybędzie
dana z cytatem, przynależność lub miejsce nadrzędne. Człowiek nie musi o to prosić.

- **Granice:** takie miejsce nie idzie w pierwszej kolejności, bo nie umieścił go w kolejce człowiek (zob.
  [R4.4](#R4.4)).
- **Obowiązuje od:** badanie 1.25.0

<!-- zdroj: research:src/core/placeid.ts contextOf, requeue of unlocated (K2.3) · placesFirst counts only entries queued by the person · CHANGELOG.cs.md 1.25.0 -->

<a id="R4.2"></a>
## R4.2 Nazwy i przynależność miejsca

Pierwsza nazwa miejsca to dzisiejsza urzędowa nazwa w języku kraju, w którym miejsce dziś leży. Dawne nazwy, nazwy
w innych językach i inne zapisy ze źródeł są przy miejscu obok niej, z językiem i latami. Przynależność mówi, do czego
miejsce należało: parafia, gmina, powiat i inne, zawsze z latami od–do.

- **Granice:** inna nazwa ma język i lata; jeden rok oznacza, że nazwa jest w tym roku udokumentowana. Rodzaje
  przynależności: parafia, administracja cywilna, diecezja, dobra (majątek), powiat, województwo, państwo, inne.
  Usunąć można tylko nazwę, która nie jest pierwsza i której nie zapisuje już żadna dana. Błędną przynależność
  badanie usuwa tylko z podaniem powodu.
- **Obsługa:** aplikacja: w szczegółach miejsca **Dziś**, **Wcześniej**, **Inna nazwa**, **Inny zapis**; etykiety
  **forma główna**, **inny zapis**, **dawna nazwa**, **inna nazwa** · terminal: `strom place identify|verify --name --alt
  <název@jazyk:od-do> --form --jurisdiction <druh:název:od-do>`, `strom place names <L…> --drop <nazwa> --why`
- **Obowiązuje od:** badanie 1.25.0; dzisiejsza nazwa jako pierwsza i `strom place names` od badania 1.25.2

<!-- zdroj: research:src/core/placeid.ts todayName, parseJurisdiction, dropPlaceNames · research:src/core/places.ts JURISDICTIONS = parish, civil, diocese, manor, district, county, state, other · research:src/commands/placeid.ts:167 verify, :258 names · research:src/brief/places.ts (today's name rule) · app:src/strings.ts cs places tags/detail -->

<a id="R4.2.1"></a>
### R4.2.1 Jak dane zapisują miejsce

W danej miejscem jest miejscowość. Ulica i numer domu należą do osobnego pola domu. Gdy dane zapisują miejsce
inaczej, badanie zmianę tylko proponuje, a człowiek potwierdza ją pytaniem **Propozycja zapisu**.

- **Granice:** już zapisanego domu się nie nadpisuje. Transkrypcji źródła nie zmienia się w żadnym przypadku.
- **Obsługa:** aplikacja: Czeka na załatwienie, **Propozycja zapisu**, **Tak** / **Nie** · terminal: **Wprowadź dane
  w ten sposób** / **Pozostaw dane bez zmian**; `strom place rewrite --propose`, `--house`
- **Obowiązuje od:** badanie 1.25.0

<!-- zdroj: research:src/commands/placeid.ts:225 rewrite · app:src/strings.ts formExplain · research:src/cli/menu-waiting.ts:523–560 (v1.25.2) -->

<a id="R4.3"></a>
## R4.3 Położenia wprowadzonego przez człowieka badanie nie zmienia

Położenie, które człowiek umieścił ręcznie, należy do człowieka. Badanie go nie przesuwa, nie usuwa ani nie oznacza
jako nieodnalezione. Gdy akty mówią coś innego, pyta w Czeka na załatwienie pytaniem **Sprzeczne położenie**.

- **Granice:** położenie ręczne to każde położenie bez zapisu, kto je ustalił, i każde położenie z aplikacji. Badanie
  może przy nim tylko potwierdzić, że akty się zgadzają, albo zapisać, że nie da się tego rozstrzygnąć. Zapisuje przy
  tym nazwy i przynależność, współrzędne zostawia. Odpowiedź **Zachowaj** obowiązuje, dopóki położenie się nie
  zmieni; o tę samą sprzeczność badanie nie pyta ponownie. Zbiorcze załatwienie nie przyjmuje położenia ręcznego za
  człowieka (zob. [R4.5](#R4.5)).
- **Obsługa:** aplikacja: pochodzenie **Umieszczono ręcznie**, **Umieść ręcznie na mapie**; tekst „Ręcznego położenia
  badanie nie zmienia; pyta tylko w zakładce Czeka, gdy znajdzie sprzeczność.” · terminal: pochodzenie „wpisane
  ręcznie”; `strom place verify --ok|--undecided`, `strom place propose --conflict` (polecenia agenta)
- **Obowiązuje od:** badanie 1.25.0, aplikacja 3.21.0
- **Od aplikacji 3.37.0:** aplikacja rozróżnia przy położeniu źródło (**Umieszczono ręcznie**, **Wybrano z mapy**,
  **Mapa (OpenStreetMap)** i inne, [A6.5.9](A6-views.md#A6.5.9)) i pamięta, czego mapa nie znalazła
  ([A6.5.11](A6-views.md#A6.5.11)). Badanie nadal dostaje tylko współrzędne: ani źródło położenia, ani **Mapa nie
  znalazła** do niego nie trafiają, dlatego dla niego ręczne pozostaje każde położenie z aplikacji, także to, które
  wybrała sama mapa.

<!-- zdroj 3.37.0: app:da29d24a e2e/places-zero-send.spec.ts (zdroj a placesMissed nejsou změna pro výzkum) · src/research-changes.ts:533 (místa jen souřadnice) · src/data.ts markPlacesMissed (mimo otisk) -->
<!-- zdroj: research:src/core/placeid.ts personsHand (:714), proposePlace kept → place.kept · research:src/commands/sources.ts place edit ~:976 (agent refused on personsHand) · research:src/core/sync.ts:3401 byPerson · research:assets/lang/cs.json ui.wait.place.by.person · app:src/strings.ts whoHand, pvHand -->

<a id="R4.4"></a>
## R4.4 Kolejka miejsc

Miejsca do identyfikacji umieszcza w kolejce człowiek. Samo umieszczenie w kolejce niczego nie zapisuje, a agent przy
nim nie pracuje. Badanie przetwarza kolejkę w sesjach według obszarów, gdzie obszar to archiwum większości źródeł
miejsca.

- **Granice:** najwyżej 15 miejsc na sesję, małe obszary idą razem. Najpierw idą miejsca, przy których aplikacja
  zgłasza **Podejrzane położenie** (do aplikacji 3.37.0 **Do sprawdzenia**), potem według czasu umieszczenia
  w kolejce. Jedno umieszczenie obejmuje najwyżej 5000
  miejsc. Miejsce już na mapie umieszcza się w kolejce tylko do sprawdzenia. Miejsca, nad którym właśnie trwa sesja,
  nie można umieścić w kolejce ani z niej usunąć. Szacunek czasu trwania pokazuje się od razu, szacunek kosztu dopiero
  po 3 zmierzonych sesjach. Zadanie miejsc umieszczonych w kolejce przez człowieka to krótka praca, która idzie
  najpierw (klucz 5 w [R2.2](R2-lines-and-queue.md#R2.2)). Zadanie nie należy do żadnej linii, dlatego nigdy nie
  jest pracą poza liniami.
- **Obsługa:** aplikacja: **Ustal w badaniu**, **Sprawdź w badaniu**, **Usuń z kolejki**, **Uruchom teraz**,
  **Ustal wszystkie poza mapą (n)**, **Sprawdź wszystkie położenia (n)** · terminal: zadanie „Zidentyfikować
  miejsca danych w kolejce (n)”; `strom place queue [--all] [--check]`, `strom place unqueue [--all]`
- **Obowiązuje od:** badanie 1.25.0, aplikacja 3.21.0; sesje według obszarów od badania 1.25.2
- **Od aplikacji 3.37.0:**
  - **Sprawdź wszystkie przypisania (n)** nazywa się **Sprawdź wszystkie położenia (n)** („Badanie sprawdzi położenia
    na mapie, najpierw podejrzane. Najpierw podgląd.”). Sprawdzenie pomija położenia od człowieka: **Umieszczono
    ręcznie**, **Wybrano z mapy** i **Rozstrzygnięto w badaniu** (wcześniej tylko ręczne);
  - **Ustal w badaniu** i **Ustal wszystkie poza mapą** biorą także miejsca **Mapa nie znalazła**
    ([A6.5.11](A6-views.md#A6.5.11));
  - **Ustal w badaniu** i **Sprawdź w badaniu** mają plakietkę AI (praca agenta przez most), **Usuń z kolejki** nie.
    Na telefonie tych kroków nie ma, tylko odpowiedzi w zakładce Czeka.

<!-- zdroj: research:src/core/placeid.ts BATCH_MAX=15 (:31), REQUEST_MAX=5000, BATCH_MINUTES, MEASURED_MIN=3, PLACE_FLAGS, queueOrder (:225), raisePlacesTask (priority 5, level enrich), placesFirst · research:src/core/queue.ts rankTasks first (v1.25.2 :142–280) · research:src/commands/placeid.ts:283 queue, :320 unqueue · app:src/place-check.ts PLACE_FAR_KM=60 -->
<!-- zdroj 3.37.0: app:0f9f5c38, 1f5c4013 (ověřeno na 9acab771) src/research-link.ts (places-queue a places-check bridgeAgent, places-unqueue none, device zakázáno) · src/place-identity.ts bulk check bez hand/pick/decided, bulkLookPreview missed jako none · strings.ts places.research.checkAll, lookAll, menuCheckSub -->

<a id="R4.4.1"></a>
### R4.4.1 Kiedy aplikacja zgłasza Podejrzane położenie

Aplikacja sama, bez badania, oznacza położenie, które nie pasuje do drzewa. Niczego w nim nie zmienia.

- **Granice:** miejsce leży dalej niż 60 km od wszystkich innych miejsc rodziny w przedziale ±20 lat; akt z badania
  wymienia inną parafię lub powiat; znaleziony opis to ulica lub część miejscowości; wyszukiwanie znalazło więcej
  miejscowości o tej nazwie. Położenie z odpowiedzią **Zachowaj** i położenie potwierdzone przez badanie nie są
  zgłaszane, dopóki się nie przesuną.
- **Obsługa:** aplikacja: stan **Podejrzane położenie**, na mapie punkt z **!**, w szczegółach osoby **! Podejrzane**;
  **Zachowaj**, **Zmień położenie**, **Sprawdź w badaniu** ([A6.5.9](A6-views.md#A6.5.9),
  [A6.5.12](A6-views.md#A6.5.12)).
- **Obowiązuje od:** aplikacja 3.21.0; granica 60 km od aplikacji 3.21.1
- **Od aplikacji 3.37.0:** stan nazywa się **Podejrzane położenie** (wcześniej **Do sprawdzenia**), na mapie
  „Podejrzane położenie: …” z powodem. Ulicy lub części miejscowości i większej liczby miejscowości o tej nazwie
  aplikacja nie zgłasza także przy położeniu **Wybrano z mapy** (wcześniej tylko przy położeniu ręcznym).

<!-- zdroj: app:src/place-check.ts:1–31 PLACE_FAR_KM=60, PLACE_YEARS=20 · app CHANGELOG.cs.md 3.21.1 · 3.37.0: app:43f85293, d18e3f8d src/place-check.ts:300–304 (label a multi ne u hand ani pick) · strings.ts places.state.check, onMap.checkMark, dialog.dCheck -->

<a id="R4.5"></a>
## R4.5 Pytania o miejsca w Czeka na załatwienie

Na pytania o miejsca odpowiada tylko człowiek, w aplikacji lub w terminalu. Agent na nie nie odpowiada. Pytania są
trzech rodzajów: **Gdzie jest** (kandydaci), **Sprzeczne położenie** (położenie na mapie wobec aktów) i **Propozycja
zapisu** (jak dane zapisują miejsce).

| Odpowiedź (aplikacja) | Terminal | Co się dzieje |
|---|---|---|
| **To jest A** (B, C) | nazwa kandydata | Miejsce dostaje położenie kandydata jako położenie ręczne. |
| **Żaden z nich** | **Żadne z nich** | Miejsce zostaje poza mapą. |
| **Nie wiem** | **Nie można określić** | Miejsce zostaje poza mapą. |
| **Zachowaj** | **Zachowaj położenie na mapie** | Położenie zostaje, a o tę samą sprzeczność badanie nie pyta ponownie. |
| **Tak** / **Nie** | **Wprowadź dane w ten sposób** / **Pozostaw dane bez zmian** | Dane zostają nadpisane albo pozostają. |

- **Granice:** **Żaden z nich** i **Nie wiem** badanie przyjmuje tylko przy pytaniu **Gdzie jest**. Odpowiedź się nie
  zapisuje, gdy pytanie w międzyczasie się zmieniło; aplikacja odświeża wtedy Czeka. **Przyjmij wszystkie propozycje
  (n)** bierze przy pytaniu **Gdzie jest** kandydata A, przy sprzecznym położeniu zachowuje położenie. **Zachowaj
  wszystkie (n)** zachowuje położenie przy sprzecznościach. Zbiorcze przyjęcie pomija położenia ręczne; te idą
  pojedynczo albo przez **Zachowaj wszystkie**. Jeden krok **Cofnij** cofa całe zbiorcze załatwienie. Kolejność pytań wśród innych spraw w Czeka opisuje
  [R6](R6-awaiting-action.md).
- **Obsługa:** aplikacja: okno **Czeka na załatwienie · Miejsca**, grupa **Miejsca**, **Odpowiedz**, **Według obszarów:** ·
  terminal: **Co czeka → Miejsca do identyfikacji**; `strom place answer <L…> --take c1|c2|c3|keep|unknown|none|yes|no|first`
  z `--dry` i `--expect`
- **Obowiązuje od:** badanie 1.25.0, aplikacja 3.21.0
- **Od badania 1.26.0:** mała mapa przy pytaniu pokazuje tylko punkty pytania i odległość od propozycji (aplikacja 3.22.0).
- **Od badania 1.26.0:**
  - terminal mówi słowami aplikacji **Nie wiem** i **Żaden z nich**;
  - **Nie wiem** działa też przy pytaniu **Sprzeczne położenie** (położenie zostaje, pytanie znika, badanie może
    zapytać ponownie) i przy pytaniu **Propozycja zapisu** (dane zostają bez zmian). Aplikacja 3.22.0 proponuje je
    tam tylko z badaniem 1.26.0. **Żaden z nich** zostaje tylko przy pytaniu **Gdzie jest**;
  - **Przyjmij wszystkie propozycje (n)** (`--take first`) bierze kandydata A także przy sprzecznym położeniu.
    Położenia wpisanego ręcznie nie nadpisuje nigdy: taką sprzeczność pomija.
- **Od aplikacji 3.37.0:**
  - przy pytaniu **Gdzie jest** stoi „Badanie proponuje kandydatów, decyduje człowiek.”, a kandydaci mają plakietkę
    **◆ Propozycja badania**;
  - przy pytaniu **Sprzeczne położenie** jest obecne położenie ze znakiem źródła ([A6.5.9](A6-views.md#A6.5.9)). Przy
    położeniu od człowieka dodatkowo „Badanie nie zmieni położenia ustawionego ręcznie, decyduje człowiek.”;
  - **Przyjmij wszystkie propozycje (n)** pomija w aplikacji wszystkie położenia od człowieka: **Umieszczono ręcznie**,
    **Wybrano z mapy** i **Rozstrzygnięto w badaniu** („Położenia umieszczone lub wybrane przez człowieka (n) się nie
    zmieniają: tylko pojedynczo albo przez „Zachowaj wszystkie”.”).

- **Od aplikacji 3.40.0 (badanie 1.45.0):**
  - pytanie o miejsce mówi, kogo i których lat dotyczą jego dane: „Dotyczy 4 osób · 1890–1935”, przy jednej osobie
    „Dotyczy osoby” z jej imieniem i nazwiskiem jako odnośnikiem. Badanie wysyła osoby i lata osobno; ze starszym
    badaniem tego wiersza nie ma;
  - pakowanie historii badania ustępuje zapisowi, więc odpowiedź nie czeka na nie minutami;
  - gdy badanie mimo to jest zajęte i powie czym, przycisk odlicza („Ponownie za 4 s”), pod kandydatem stoi „Badanie
    jest zajęte: inna odpowiedź. Odpowiedź zostanie wysłana ponownie sama.” i ta sama odpowiedź odejdzie ponownie
    sama, gdy tylko badanie pozwoli, najwyżej przez 2 min. Bez informacji, co trzyma badanie (starsze badanie),
    aplikacja odrzuci odpowiedź jak wcześniej.

<!-- zdroj 3.40.0: app:cf4aa826 (placeAboutOne, placeAboutMany z persons/years/person), 5633def2, b3c13976 (holding → busyWaitLine, busyRetrying, znovu sama nejvýš 2 min; bez holding jako dřív), 4f6643f5 · research:f29cb7ae waiting.place.persons (on prázdné, persons, person, years), a1e478d0, 6e0491b3 (zámek kompaktace ustoupí zápisu, 503 s holding, busy.holding) · CHANGELOG.cs.md 3.40.0 „Práce s výzkumem“, výzkum 1.45.0 „Odpovědi bez čekání“ -->
<!-- zdroj: research:src/commands/placeid.ts:345 answer (person only) · research:src/core/placeid.ts PLACE_TAKES, answerOne ~:1195 · research:src/core/waiting.ts:395–420 (v1.25.2) wait.group.places · research:src/cli/menu-waiting.ts:523–560 · app:src/waiting-places.ts placeQuestionChoices :40, bulkAcceptable :140, bulkKeepable, placeAreas · app:src/strings.ts waiting.* · app CHANGELOG.cs.md 3.22.0 · 1.26.0: research:src/core/placeid.ts answerOne (first: locating.by person vynechá; unknown u conflict a form), cs.json ui.wait.place.unknown/none (commit fe59fb40) · app:src/waiting-places.ts PLACES_UNKNOWN_ALL_SINCE, ui/waiting-places-ui.ts:645 take first -->
<!-- zdroj 3.37.0: app:9bf77959 (ověřeno na 9acab771) src/waiting-places.ts conflictOrigin (geoOrigin, originOfBy), isHandConflict (isPersonOrigin), bulkAcceptable · src/ui/waiting-places-ui.ts (who, candBadge, handNote, odznak zdroje) · strings.ts waiting.who, candBadge, handNote, places.research.pvHand -->

<a id="R4.5.1"></a>
### R4.5.1 Cofnięcie kroku

Każdy krok przy miejscach można cofnąć: odpowiedź, usuniętą nazwę, porządkowanie kolejki i jednorazową poprawkę
zapisów miejsc. Cofnięcie należy do człowieka.

- **Granice:** ostatnich 20 kroków, każdy osobno według swojego identyfikatora. Kroku nie można cofnąć, gdy miejsce od
  tego czasu się zmieniło.
- **Obsługa:** aplikacja: **Cofnij** · terminal: `strom place undo <krok>`
- **Obowiązuje od:** badanie 1.25.2 (w badaniu 1.25.0 tylko ostatni krok)

<!-- zdroj: research:src/core/placeid.ts UNDO_KEPT=20 (:102), undoPlaces · research:src/commands/placeid.ts:399 undo (person only) · CHANGELOG.cs.md 1.25.0 / 1.25.2 -->

<a id="R4.6"></a>
## R4.6 Miejsca z innych badań na tym komputerze

Badanie nie przejmuje współrzędnych ani danych z innych drzew. Przejmuje tylko przypisanie miejsca do regionu historii
i pokazuje agentowi akty innych badań jako propozycję.

- **Granice:** badanie 1.24.0 przejmuje przypisanie do regionu historii tylko wtedy, gdy mają je wszystkie badania
  jednakowo. To samo miejsce to takie, które leży w odległości do 2 km, ma tę samą parafię albo ten sam powiat lub
  województwo; dalej niż 5 km to inne miejsce. Z rodziny nic się nie przenosi. Badanie 1.25.0 pokazuje przy
  identyfikacji parafię, powiat i współrzędne miejsca z innego badania. Agent używa ich tylko tam, gdzie zgadza się
  parafia lub powiat.
- **Obsługa:** terminal: `strom history adopt --dry-run` (tylko z włączoną historią)
- **Obowiązuje od:** badanie 1.24.0 (regiony), badanie 1.25.0 (propozycja przy identyfikacji)

<!-- zdroj: research:src/core/placeadopt.ts SAME_KM=2, OTHER_KM=5 · research:src/brief/places.ts othersRecords · research:src/core/placeid.ts PLACE_BY (adopted never written) · CHANGELOG.cs.md 1.24.0 (l.114), 1.25.0 (l.77) -->

<a id="R4.7"></a>
## R4.7 Historia miejsc

Historia miejsc to udokumentowane wydarzenia w miejscach, w których mieszkała rodzina. Szuka się jej tylko wtedy, gdy
człowiek ją włączy. Badanie przypisuje w tym celu miejsca do regionów historii.

- **Granice:** zadanie historii przychodzi na kolej tylko czasem: mniej więcej co 5. sesję (domyślnie), rzadko mniej
  więcej co 10., albo tylko wtedy, gdy nie zostaje inna praca (klucz 3 w [R2.2](R2-lines-and-queue.md#R2.2)).
  Przypisanie miejsc do regionów i miejsce, o które poprosił człowiek, idą przed badaniem. Historia miejsca obejmuje
  miejsce i okolice mniej więcej do 10 km. Zadanie historii agent bierze tylko przy `strom run` lub
  `strom task next --history`, w rozmowie sam nie. Miejsce, którego nie da się przypisać, oznacza się jako
  nieodnalezione.
- **Obsługa:** aplikacja: **Historia miejsc**, **Znajdź historię miejsca i okolic…**, **Przypisz region**, stany
  **Historia miejsca: czeka**, **Historia miejsca: trwa wyszukiwanie**, **Badanie nie odnalazło miejsca** · terminal:
  **Ustawienia → Samodzielna praca agenta → Historia**; `strom config set experiments.history on`,
  `strom history place <L…>`, `strom history map "<miejsce>" --region <id>[:<od>-<do>]` (raz dla każdego regionu,
  do którego miejsce należało) albo `--unlocated --why "…"`, `strom history list --event <id>` (jedno wydarzenie
  historii)
- **Obowiązuje od:** badanie 1.22.0; `history list --event` 1.33.0
- **Od badania 1.42.0:** historię można planować jako zadania kolejki ([R4.7.1](#R4.7.1), [R4.7.2](#R4.7.2)), badanie
  może szukać tylko zaplanowanej ([R4.7.3](#R4.7.3)), a wiele wydarzeń można usunąć, przywrócić albo ukryć naraz
  ([R4.7.4](#R4.7.4)). To samo z aplikacji: okno **Historia miejsc** ([S4.8](S4-research-from-the-app.md#S4.8)).

<!-- zdroj: research:src/core/pastevents.ts PACE_EVERY (:2621), experiments.historyPace · research:src/core/placehistory.ts · research:src/commands/history.ts place, map --unlocated, adopt · research:assets/lang/cs.json ui.alone.title, ui.alone.history · app:src/strings.ts history.* (v3.21.2 :13121–13235) · CHANGELOG.cs.md 1.22.0 (l.229) · 1.33.0: research:926375ea history list --event · c50f80f5 history map bez --region (nápověda celého řádku) · strom help history map, history list -->

<a id="R4.7.1"></a>
### R4.7.1 Zadania historii w kolejce

Historii szuka się w zadaniach kolejki badania. Każde zadanie należy do jednego regionu albo jednego miejsca; aplikacja
pokazuje przy regionie i miejscu jego zadanie z numerem (T…) i stanem.

| Zadanie | Czego szuka | Kiedy powstaje samo |
|---|---|---|
| wyszukiwanie regionu | historii regionu w latach, w których mieszkał w nim ktoś z drzewa | przy włączonej historii regionów, gdy regionu jeszcze nie szukano |
| uzupełnianie lat | lat regionu, których wyszukiwanie jeszcze nie przeszło (drzewo rozrosło się o kolejne lata) | przy gotowym regionie, gdy przybędą lata |
| uzupełnianie rodzajów | rodzajów wydarzeń, które dodano do wyszukiwania ([A6.3.2](A6-views.md#A6.3.2)) | po dodaniu rodzaju |
| historia miejsca i okolic | miejsca i okolic mniej więcej do 10 km | tylko z **Historią miejsc samą** ([R4.7.3](#R4.7.3)) |
| przypisanie miejsc | przypisania miejsc danych do regionów | zawsze, gdy są miejsca bez regionu |

- **Granice:**
  - zadanie historii przychodzi na kolej według częstotliwości historii (klucz 3 w [R2.2](R2-lines-and-queue.md#R2.2)):
    mniej więcej co 5. sesję, rzadko co 10., albo tylko wtedy, gdy nie zostaje inna praca; zadanie **jako pierwsze**
    idzie przed innymi ([R4.7.2](#R4.7.2));
  - zadania, które anulował człowiek, badanie samo ponownie nie zakłada; region lub miejsce czeka wtedy, aż człowiek
    je zaplanuje, przywróci do kolejki albo poprosi o nowe wyszukiwanie. Zadanie anulowane przez agenta takiej wagi
    nie ma;
  - **Historia miejsc sama** nie zakłada zadania miejsca, którego ostatnie zadanie zostało anulowane (przez
    kogokolwiek), dopóki człowiek znowu o miejsce nie poprosi.
- **Obsługa:** aplikacja: wiersz regionu i miejsca w oknie **Historia miejsc**
  ([S4.8.3](S4-research-from-the-app.md#S4.8.3)), **Kolejka** z rodzajem **Historia**
  ([S4.2.4](S4-research-from-the-app.md#S4.2.4)) · terminal: `strom task list --kind history`, `strom history status`
- **Obowiązuje od:** badanie 1.42.0 (anulowane zadanie samo się nie zakłada; zadania przy regionie i miejscu
  w aplikacji); zadania historii badanie 1.22.0

<!-- zdroj: research:65cf0c95 src/core/pastevents.ts raiseHistoryTasks (:3236 droppedBy person ≥ redo → nic), src/core/model.ts:998 Task.droppedBy, src/commands/tasks.ts:2071 (drop člověkem → droppedBy person), src/core/placehistory.ts raisePlaceTasks (:736 jen historyPlacesAuto a ne planned; dropped kýmkoli ≥ redo → nic), src/core/live.ts:3142 droppedOf · app:strings.ts history.taskWhat (hledání regionu, doplnění let, doplnění druhů, dějiny místa a okolí), queueBackMapping · CHANGELOG.cs.md výzkum 1.42.0 „Dějiny podle plánu člověka“ -->

<a id="R4.7.2"></a>
### R4.7.2 Zaplanować, jako pierwsze, odłożyć, anulować

Wyszukiwanie historii regionu lub miejsca można zaplanować jako zadanie. Zadanie można potem dać jako pierwsze,
odłożyć albo anulować jak inne zadania kolejki.

- **Zaplanuj** stawia zadanie na zwykłym miejscu w kolejce. Zadanie powstaje także tam, gdzie człowiek je wcześniej
  anulował, i także wtedy, gdy badanie szuka tylko zaplanowanego. Żywe zadanie (czeka, trwa, odłożone) zostaje, nowe
  nie przybywa.
- **Jako pierwsze** stawia zadanie na początku całej kolejki, zaraz za zadaniem, które właśnie trwa (kilka zadań jako
  pierwsze: najnowsze pierwsze); bierze je następna sesja. **Z powrotem na zwykłe miejsce** je przywraca.
- **Odłóż:** do daty albo bez daty, z powodem albo bez niego. **Z powrotem do kolejki** je przywraca.
- **Anuluj zadanie** anuluje tylko to zadanie: region lub miejsce zostaje i można je w każdej chwili zaplanować
  ponownie. **Nie szukaj** to inny wybór: regionu w drzewie nie szuka się wcale, ani uzupełniania lat i rodzajów;
  znalezione zostaje.
- **Granice:**
  - gotowego regionu lub miejsca szuka się ponownie tylko na wyraźne słowo (`--redo`); znalezione zostaje. Bez niego
    badanie odmawia (aplikacja: „Wyszukiwanie jest już gotowe.”);
  - miejsca bez regionu nie można zaplanować: najpierw trzeba przypisać region (`strom history assign`). Historia
    miejsca z karty miejsca w aplikacji ([R4.7](#R4.7)) regionu nie potrzebuje;
  - zadaniu, które już trwa, kolejności, odłożenia ani anulowania się nie zmienia;
  - planowanie to słowo człowieka: agent go nie daje.
- **Obsługa:** aplikacja: ⋯ regionu i miejsca w oknie **Historia miejsc**
  ([S4.8.4](S4-research-from-the-app.md#S4.8.4)) · terminal: `strom history plan --region <id>` (`--gaps`: tylko
  nieprzeszukane lata), `strom history plan --place <L…>`, `--first` (jako pierwsze), `--redo` (ponownie gotowe);
  `strom history first <region>`; `strom task order <T…> --default` (z powrotem na zwykłe miejsce),
  `strom task park <T…>`, `strom task drop <T…>`, `strom task wake <T…>`
- **Obowiązuje od:** badanie 1.42.0; `strom history first` badanie 1.22.0 (od 1.42.0 jako pierwsze w całej kolejce)

<!-- zdroj: research:65cf0c95 src/commands/history.ts plan (planRegion, planPlace; --region, --place, --gaps, --first, --redo), 73939b73 src/core/queue.ts (own next i pro úkoly dějin, víc next nejnovější první), askFirst, askPlace firstInQueue, planPlace bez regionu → history.region (nápověda strom history assign), skrytá --without-region jen pro POST /history/place · src/core/live.ts:7469 (úkol i po zrušení, i v planned) · strom help history plan, history first · app:strings.ts history.errTaskDone „Hledání je už hotové.“, taskRunning, taskCancelHint, skipHint · dirigent:spec/171 O4, O-E, prace/1206-vyzkum-171-n1n3 N1, N3 -->

<a id="R4.7.3"></a>
### R4.7.3 Czego badanie szuka samo: Automatycznie czy Tylko zaplanowane

Wybór `experiments.historyMode` decyduje, czy badanie szuka historii samo, czy tylko tego, co zaplanuje człowiek.

| Wybór | Czego szuka badanie |
|---|---|
| **Automatycznie** (`auto`, domyślnie) | regionów, ich nieprzeszukanych lat i rodzajów, z **Historią miejsc samą** także miejsc, według częstotliwości historii |
| **Tylko zaplanowane** (`planned`) | tylko zaplanowanych zadań ([R4.7.2](#R4.7.2)); miejsca do regionów nadal przypisuje samo |

- **Historia miejsc sama** (`experiments.historyPlaces`): badanie samo wybiera miejsca z największą liczbą osób drzewa
  (tylko miejsca z położeniem, najwyżej 3 rozpoczęte naraz) i szuka ich historii i okolic. Obowiązuje tylko przy
  wyborze **Automatycznie**.
- **Granice:**
  - przełączenie na **Tylko zaplanowane** nie anuluje zadań, które już są w kolejce; anulować je można w **Kolejce**;
  - zaplanowane zadania zajmują miejsce w kolejce według częstotliwości historii, poza zadaniem jako pierwsze;
  - na **Tylko zaplanowane** może przełączyć każdy (także agent); z powrotem na **Automatycznie** i włączyć **Historię
    miejsc samą** tylko człowiek (wyszukiwanie zużywa sesje);
  - wybór obowiązuje dla wszystkich badań na tym komputerze, z `--for-tree` tylko dla jednego drzewa; wartość drzewa
    wygrywa.
- **Obsługa:** aplikacja: **Wyszukiwanie ▾** w oknie **Historia miejsc** ([S4.8.5](S4-research-from-the-app.md#S4.8.5)) ·
  terminal: **Ustawienia → Samodzielna praca agenta → Historia → Czego się szuka**;
  `strom config set experiments.historyMode planned`, `strom config set experiments.historyPlaces on`
- **Obowiązuje od:** badanie 1.42.0; `experiments.historyPlaces` badanie 1.22.0

<!-- zdroj: research:65cf0c95, 84e429e7 src/core/config.ts:278, :434–436 experiments.historyMode (auto | planned; planned je kohokoli, auto zpět jen člověka; --for-tree, hodnota stromu vyhrává), historyMode() :1096 · src/core/placehistory.ts:736 raisePlaceTasks (AUTO_OPEN, coords, řazení podle počtu osob) · src/core/live.ts:7563–7580 POST /experiments {historyMode} · research:assets/lang/cs.json ui.history.menu.mode „Co se hledá“, ui.history.mode.auto/planned, ui.consent.history.mode · app:strings.ts history.modeAutoNote, modePlannedNote, placesSelfNote (app:104ddd51: „s polohou na mapě … nejvýš 3 rozpracovaná najednou … Místo se zrušeným úkolem sám znovu nevybere.“), planOnlyQueued, pacePlanned · prace/1206-vyzkum-171-most „Jak vyzkoušet“ 3 (menu Dějiny [4] Co se hledá) -->

<a id="R4.7.4"></a>
### R4.7.4 Usuwanie, przywracanie i ukrywanie wielu wydarzeń naraz

Wydarzenie historii można usunąć, przywrócić, ukryć i znowu pokazać pojedynczo i całymi grupami.

| Polecenie | Czego dotyczy |
|---|---|
| `strom history delete <wydarzenie> …` | wybranych wydarzeń (najwyżej 500, także z pliku `--events-from`) |
| `strom history delete --region <id>` | wszystkich wydarzeń katalogu regionu |
| `strom history delete --place <L…>` | historii miejsca i okolic oraz lokalnych wydarzeń ze źródeł przy miejscu; nigdy wydarzenia regionu |
| `strom history restore <wydarzenie> …`, `--all` | wybranych albo wszystkich wydarzeń, które usunął człowiek |
| `strom history hide` / `show <wydarzenia> --tree` albo `--place <miejsce>` | wielu wydarzeń w całym drzewie albo przy miejscu (najwyżej 500) |
| `strom history hide` / `show --region <id>` | wszystkiego z regionu |

- **Granice:**
  - wydarzenie regionu lub miejsca usuwa się z jego katalogu, który dzieli każde badanie na tym komputerze: znika ze
    wszystkich drzew. Lokalne wydarzenie ze źródeł (L…) znika tylko z tego drzewa;
  - usuniętego wydarzenia badanie ponownie nie zapisze, dopóki człowiek go nie przywróci; ten sam rodzaj i lata tylko
    ze strony pod innym adresem. Katalogu w ten sposób opróżnionego nie szuka się ponownie (nowe wyszukiwanie:
    `strom history plan --redo`);
  - usunięcie całego regionu lub miejsca pyta w terminalu człowieka z liczbą wydarzeń; bez terminala (skrypt) tylko
    z `--yes`, w przeciwnym razie nic się nie usuwa. Agent usuwać nie może, nawet z `--yes`;
  - `restore --all` przywraca bez pytania; ukrywanie nie pyta (można je cofnąć);
  - wydarzenie, które wycofało badanie (`strom history retract`), nie jest usunięte przez człowieka: przywracanie
    zostawia je, jak jest;
  - nieznane wydarzenie na liście zostaje zgłoszone, pozostałe się wykonują.
- **Obsługa:** aplikacja: **Wybierz** w szczegółach regionu i miejsca, **Usuń wszystko z regionu…**, **Usuń wszystko
  przy miejscu…**, zakładki **Ukryte** i **Usunięte** ([S4.8.2](S4-research-from-the-app.md#S4.8.2)) · terminal:
  polecenia w tabeli
- **Obowiązuje od:** badanie 1.42.0; usuwanie i przywracanie pojedynczego wydarzenia badanie 1.22.0

<!-- zdroj: research:65cf0c95 src/commands/history.ts delete, restore, hide, show (--region, --place, --events-from, nejvýš 500, refuseDeleted), 8d378474 (bez TTY jen --yes, rc 3; agent rc 4; most posílá --yes sám; restore --all bez otázky; hide/show bez otázky) · strom help history delete, restore, hide, show · CHANGELOG.cs.md výzkum 1.42.0 „Víc událostí najednou“, 1.22.0 (smazaná událost se znovu nezapíše) -->
