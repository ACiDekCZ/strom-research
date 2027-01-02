<a id="A6"></a>
# A6 Widoki i wybór osób

Jak aplikacja Strom wybiera, które osoby pokaże, i jak pokazują je poszczególne widoki. Opisuje aplikację
3.21.2; zmiany z nowszej wersji mają przy sobie jej numer.

Widok to inne odczytanie **tego samego otoczenia osoby w centrum**. Otoczenie określa osoba w centrum (ta, którą się
kliknie) i głębokość **Przodkowie** oraz **Potomkowie**. Rodzina, Potomkowie, Oś czasu i Mapa pokazują to samo
otoczenie osoby w centrum. Wachlarz liczy przodków i potomków sam według liczby pokoleń ([A6.4](#A6.4)). Tabela pokazuje
całe drzewo ([A6.7](#A6.7)), od aplikacji 3.30.0 także tylko jedną listę osób ([A6.7.19](#A6.7.19)).
Od aplikacji 3.31.0 okno ma ponadto **Wybór**: jedną nazwaną grupę osób (ród, przodkowie lub potomkowie osoby, linia
badania, lista osób), którą Rodzina, Potomkowie i Wachlarz wyróżniają, a Mapa pokazuje samą ([A6.6](#A6.6)).
Na komputerze każdy widok można otworzyć także w osobnym oknie ([A6.8](#A6.8)).

Widoki: **Rodzina**, **Potomkowie**, **Oś czasu**, **Wachlarz**, **Mapa**, **Tabela**.

<!-- zdroj: app:src/types.ts:1237 ViewMode · strings.ts viewModeSwitch.* · Tabulka od aplikace 3.27.0 (viewModeSwitch.table) -->

<a id="A6.1"></a>
## A6.1 Otoczenie osoby w centrum w widoku Rodzina

Widok Rodzina pokazuje osobę w centrum w jej rodzinie, nie całe drzewo.

- Do otoczenia należą:
  1. osoba w centrum i wszyscy jej partnerzy;
  2. jej potomkowie do głębokości **Potomkowie**, z partnerami;
  3. bezpośredni przodkowie przez oboje rodziców do głębokości **Przodkowie**;
  4. rodzeństwo, także przyrodnie (ich drugiego rodzica się nie dodaje), z partnerami i potomkami do głębokości
     Potomkowie;
  5. ciotki i wujowie (rodzeństwo rodziców) z partnerami;
  6. kuzyni i kuzynki, czyli dzieci ciotek i wujów zapisane w ich związku, z potomkami do głębokości Potomkowie.
- **Granice:** przodków partnera osoby w centrum nie dodaje się do otoczenia nigdy. Kto nie należy do otoczenia,
  zostaje w drzewie, tylko widok go nie pokazuje; pokaże go nowa osoba w centrum.
- **Głębokość:** po wyborze nowej osoby w centrum Przodkowie i Potomkowie są ustawione na największą głębokość, jaką
  drzewo ma przy tej osobie. Menu daje od 1 do tej największej głębokości. Dzieci partnera z innego związku dodają
  jedno pokolenie w dół.
- **Obsługa:** kliknięcie karty osoby; opcje **Przodkowie** i **Potomkowie** na pasku widoku.
- **Obowiązuje od:** aplikacja 1.0.0
- **Od aplikacji 3.33.0:** w trybie przeglądania kliknięcie karty otwiera szczegół osoby do czytania zamiast menu
  osoby, a puste karty „?” się nie rysują, poza osobą w centrum i „?”, od którego zwisa pokazane dziecko
  ([A9.9](A9-using-the-app.md#A9.9), [A9.9.1](A9-using-the-app.md#A9.9.1)).
- **Od aplikacji 3.36.0:** szacowany rok jest na kartach (zwykła, szczegółowa i własna karta, także na plakacie),
  w latach pod imieniem i w wachlarzu krótki jak każdy inny rok: „~1880”, „<1798”, „>1919”. Całą datę zapisuje się
  słowami w języku aplikacji („12 marca 1860”, „ok. 1880”). Każda osoba, której reguła żyjących
  ([S11.1](S11-protecting-living-people.md#S11.1)) nie uznaje za żyjącą, ma znak †, tak samo jak na Osi czasu,
  w Tabeli i w wynikach; wcześniej obowiązywał po 120 latach.
- **Od aplikacji 3.38.0:** lata na karcie, z których któryś jest przedziałem, mają znaki * i †: „* 1925–1928 † 2001”,
  na wąskiej karcie skrótowo „*1650–55 †1720–25”. Pozostałe zostają „1841 – 1922”, „* 1958” (żyjący) i „1841 †”.
  Rok szacunkowy karta pisze słowami jak Historia: „ok. 1855”, „przed 1919”, „po 1919” (zwykła karta, lata
  szczegółowej karty, wiersz daty własnej karty w postaci roku, także obraz drzewa). Gdy wiersz jest wąski, a nie
  mieszczą się nawet te słowa, wiersz skraca się o całe daty („ok. 1855 – …”): słowo nie zostanie bez roku i co
  najmniej jeden rok zostanie. Listy osób i wachlarz nadal piszą znaki („~1855”, „>1919”); przedział zostaje
  „1925–1928”.
- **Od aplikacji 3.44.0:** duże drzewo rysuje się inaczej niż mniejsze: [A6.1.9](#A6.1.9).

<!-- zdroj 3.44.0: app:2d8e3a3be src/card-drawing.ts -->
<!-- zdroj 3.38.0: app:1013bcd3 src/card-fields.ts CardYearForm, cardQualifiedYear, cardYear, cardDate, cardYearsCuts, cardYears · src/renderer.ts (cardYearsCuts u řádku let) · src/export-image.ts · src/fan-labels.ts beze změny (shownYear) · src/ui/person-lists-ui.ts, person-list-*.ts (form 'signs') · strings.ts card.dateWords · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p2 -->
<!-- zdroj 3.38.0: app:2e1924eb src/card-fields.ts cardLifeYears, shortenYearRanges · src/renderer.ts metaYears · dirigent:prace/1210-app-ux-opravy Z9 -->
<!-- zdroj 3.36.0: app:c638b6a2 src/dates.ts shownYear, lifeYears · src/card-fields.ts, src/fan-labels.ts, src/person-page.ts (formatFlexDate) · app:0231a5b6 src/privacy.ts presumedDeceasedSet (livingPersonIds, 110 let místo 120), src/renderer.ts:5343 · dirigent:spec/166 C18, C10, K2.8 -->
<!-- zdroj: app:src/layout/pipeline/1-select-subgraph.ts selectSubgraph · src/layout/pipeline/index.ts:962 includeSpouseAncestors: false · src/renderer.ts:719 computeTreeLayout, setFocus (maxGenerations) · src/focus-depth.ts maxAncestorDepth, maxDescendantDepth · strings.ts focus.ancestorsLabel, focus.descendantsLabel · 3.33.0: app:1781fd61 src/layout/pipeline/placeholders.ts standInPartner(browse), dropLeafPlaceholders, a39839fe src/ui/context-menu.ts → person-read-ui.ts showPersonReadDetail -->

<a id="A6.1.1"></a>
### A6.1.1 Domyślna osoba i widok

Z czym otwiera się drzewo, określa ustawienie drzewa **Domyślna osoba i widok**.

| Opcja | Możliwości |
|---|---|
| osoba | **Ostatnio wyświetlana** · **Konkretna osoba:** (wybrana) |
| widok | **Rodzina** · **Ostatnio używany** (na tym urządzeniu) |

- **Granice:** bez ustawienia drzewo otwiera się na pierwszej osobie drzewa. Odświeżenie strony zachowuje drzewo,
  widok i osobę w centrum.
- **Aplikacja nowsza niż 3.41.0 (badanie nowsze niż 1.46.0):** w drzewie z badaniem pierwszą osobą drzewa jest główna
  osoba badania. Aplikacja przejmuje ją sama przy wczytaniu z badania i przy śledzeniu, bez pytania i bez kroku
  **Cofnij**, tylko gdy drzewo jest zgodne z badaniem. **Konkretna osoba:** i **Ostatnio wyświetlana** obowiązują
  dalej.
- **Obsługa:** zarządzanie drzewami, przy drzewie **Domyślna osoba i widok**.
- **Obowiązuje od:** domyślna osoba aplikacja 1.0.0; wybór widoku i odświeżenie strony aplikacja 3.21.0

<!-- zdroj: app:src/renderer.ts:1178 findDefaultFocusPerson, getStartupFocus · strings.ts treeManager.defaultPersonViewTitle, focus.defaultPersonLastFocused, focus.defaultPersonSpecific, focus.defaultViewFamily, focus.defaultViewLast · CHANGELOG.cs.md 3.21.0 -->

<a id="A6.1.2"></a>
### A6.1.2 Odstępy: Normalne i Gęste

Ustawienie **Odstępy** określa odstępy między kartami i między pokoleniami w widokach Rodzina i Potomkowie. **Gęste**
je zmniejsza, aby na ekranie zmieściło się więcej osób. **Normalne** jest domyślne, także na telefonie.

| Odstęp | Normalne | Gęste |
|---|---|---|
| między kartami obok siebie | 31 px | 20 px |
| między pokoleniami | 80 px | 48 px |
| między partnerami | 18 px | 14 px |

- Po przełączeniu drzewo od razu się przerysuje i zostaje przy tej samej osobie: przy karcie osoby w centrum, gdy jest
  cała widoczna, w przeciwnym razie przy karcie najbliższej środka. Tak samo drzewo zachowuje się po zmianie
  **Szczegóły kart**.
- **Kolejność małżeństwa:** w Gęste zamiast pigułki „1. ∞ 1866” jest tylko krótkie „∞ 1” na brzegu karty, czyli
  kolejność tego małżeństwa. Całą kolejność pokazuje dymek (myszą, klawiaturą i stuknięciem). Pigułka, która nie ma
  przy karcie miejsca, nie jest rysowana.
  Od aplikacji 3.33.0 obowiązuje też ręcznie ułożona kolejność małżeństw ([A6.1.7](#A6.1.7)).
- **Eksport:** eksport plakatu ma własne ustawienie **Odstępy** (za formatem papieru i orientacją). Gdy różni się od
  ekranu, obraz, plakat i PDF w arkuszach układają się na nowo z wybranymi odstępami, z tym samym wyborem osób i tymi
  samymi kartami; ekran się nie zmienia. Pod każdą opcją jest liczba arkuszy („26 arkuszy A4”), gdy liczby się różnią.
  Druk (Ctrl+P) bierze odstępy ekranu.
- **Granice:** ustawienie należy do urządzenia i nie zapisuje się z drzewem. Oś czasu, Wachlarz, Mapa i Tabela mają
  własny układ i ustawienie ich nie dotyczy; eksport plakatu z Wachlarza i Osi czasu nie ma wiersza **Odstępy**.
- **Obsługa:** **Ustawienia** → **Karta osoby** → **Odstępy** (za **Szczegóły kart**): **Normalne** · **Gęste**. Na
  małym ekranie bez kompaktowej karty pod ustawieniem jest „Na małym ekranie pomogą też karty Kompaktowe.” Eksport:
  **Eksport plakatu** → **Odstępy**.
- **Obowiązuje od:** aplikacja 3.27.0

<!-- zdroj: app:src/types.ts TreeSpacing, DEFAULT_LAYOUT_CONFIG (31/80/18), DENSE_LAYOUT_CONFIG (20/48/14), layoutConfigFor · src/settings.ts getTreeSpacing/setTreeSpacing (treeSpacing), getPosterSpacing/setPosterSpacing (posterSpacing), výchozí normal · src/renderer.ts:804 STANDALONE_VIEWS (timeline, fan, map, table), getPosterLayout({spacing}), kotva překreslení (ústřední karta celá v obraze, jinak nejbližší středu; i při změně typu karty) · src/marriage-order.ts (husté: „∞ N“ na okraji karty, bez místa se nekreslí) · src/ui/export-image-ui.ts (řádek za formátem a orientací, skrytý u vějíře a časové osy, sheetsCount) · strings.ts spacing.label, normal, dense, desc, scope, scopeExport, smallHint, marriageOrder.short, poster.menu, poster.sheetsCount, settings.groupCard, cardDensity.settingLabel · commity 68b9dde4, 03918007, 928db183, e2891a8a · spec 069 K1.1, K3.1 -->

<a id="A6.1.3"></a>
### A6.1.3 Dzieci i rodzeństwo naraz

W widoku Rodzina jednym krokiem można pokazać na miejscu dzieci osoby oraz rodzeństwo osoby i jej przodków. Fokus,
głębokość i powiększenie zostają, karta osoby stoi w tym samym miejscu ekranu.

- **Kto dojdzie:**
  - dzieci osoby (nie wnuki);
  - rodzeństwo osoby i każdego jej przodka, który jest w widoku i którego rodzice są w widoku. Górny rząd głębokości
    **Przodkowie** się nie rozwija (jego rodzeństwo przyniosłoby nowe pokolenie, to zadanie głębokości); przy nim
    zostaje „▸ rodzice”;
  - rodzeństwo to dzieci rodziców w widoku ze wszystkich małżeństw, tak samo jak przy pojedynczym „Pokaż rodzeństwo
    tutaj”. Z dziećmi dochodzi ich drugi rodzic, partnerzy, których widok z nimi rysuje, i to, co pod nimi trzyma
    głębokość **Potomkowie**.
- **Liczba +n:** ile kart krok doda; liczy ją ten sam układ co widok, więc po kroku dochodzi dokładnie n kart. Liczy
  się na nowo po każdym rysowaniu.
- **Granice:**
  - krok to jeden układ, jeden krok historii i jeden krok **Ukryj pokazane · n** (n + 1). Cofa go **Wstecz**
    w historii, **Ukryj pokazane** (cofa wszystko pokazane) albo ponownie ta sama opcja („Zwiń dzieci
    i rodzeństwo”);
  - na dotkniętych kartach są zakładki „▾ dzieci” i „▾ rodzeństwo”, a pojedyncze rodziny można dalej zwijać po
    jednej;
  - nowa osoba w fokusie, inny widok lub drzewo krok anulują. Zmiana głębokości **Przodkowie** lub **Potomkowie**
    kończy wszystkie kroki „naraz”: ich karty znikają, rodziny pokazane po jednej zostają, a opcja proponuje „+n”
    nowej głębokości;
  - powyżej 150 osób aplikacja najpierw pyta w dymku: „Dojdzie n osób”, „Drzewo poszerzy się do ok. k szerokości
    ekranu. Powiększenie się nie zmienia.” (k z rzeczywistego układu przy obecnym powiększeniu, zaokrąglone w górę)
    i przyciski **Rozwiń +n**, **Tylko 2 pokolenia przodków +m** (tylko rodzeństwo osoby, rodziców i dziadków; brak,
    gdy m to n lub 0) i **Anuluj**. Esc, kliknięcie obok lub zmiana rozmiaru okna = Anuluj. Do 150 osób bez pytania.
- **Obsługa:** aplikacja, widok Rodzina:
  - pasek widoku, zaraz za opcjami **Przodkowie** i **Potomkowie**: **Dzieci i rodzeństwo +n** dla osoby w fokusie.
    Włączony krok pokazuje ✓, a kliknięcie go cofa; gdy nie ma czego dodać, opcja jest wyciszona („Wszystkie dzieci
    i rodzeństwo są już widoczne”). Na tablecie ikona i „+n”; gdy nie mieści się na pasku, ustępuje (menu osoby ma ją
    nadal). Telefon nie ma opcji na pasku;
  - menu osoby (na dotyku dolny panel osoby) pod wierszami, które pokazują na miejscu rodziców, rodzeństwo i dzieci:
    **Rozwiń dzieci i rodzeństwo · +n** z podwierszem „dzieci osoby, rodzeństwo osoby i jej przodków”, tylko gdy jest
    co dodać; gdy krok osoby stoi, **Zwiń dzieci i rodzeństwo**. U osoby w fokusie to ten sam krok co na pasku.
- **Obowiązuje od:** aplikacja 3.28.0

<!-- zdroj: app:f5d56ed3 src/bulk-family.ts collectBulkFamily (childrenOf osoba; siblingsOf osoba a předci v pohledu s rodiči v pohledu; maxGeneration), bulkParents, bulkNewIds (drawnPersonIds, kroky 1–5 pipeline), BULK_CONFIRM_ABOVE 150, BULK_TWO_GENERATIONS 2 · src/renderer.ts bulkFamilyPlan (jen family), bulkFamilyState (offer/on/none), bulkFamilyScreens (ceil šířka × zoom / plátno), showBulkFamily → showChildrenOf (jeden krok historie, zoom beze změny, kotva), undoBulkFamily, bulkStepOf (jen při stejné hloubce), forgetBulkSteps při změně hloubky, resetChildrenShown při změně fokusu, pohledu, stromu, hiddenShownCount (+1 za krok) · src/ui/bulk-family-ui.ts confirmBulkFamily (Esc, klik vedle, resize = zrušit; two jen m > 0 a m ≠ n), runBulkFamily, updateBulkFamilySwitches (title treeTip/menuOff/treeNone, aria-disabled) · src/ui/context-menu.ts bulkFamilyRows (offer: menu, +n, menuSub; on: menuOff) · src/ui/toolbar-fit.ts (tablet: přepínač ustoupí před hledáním, f5d56ed3) · index.html button.bulk-family (telefon skrytý) · strings.ts bulk.*, menu.showChildrenHere, showSiblingsHere, focusBar hideAllShown, history back · app 2eb013ba, cecea43f, 8dc34565, f5d56ed3 · dirigent:prace/1113-app-drobnosti-1112 · ZADANI_DEV_drobnosti-1112 §3 -->

<a id="A6.1.4"></a>
### A6.1.4 Zdjęcie na karcie

Ustawienie **Zdjęcie na karcie** określa rozmiar i kształt zdjęcia osoby na karcie w drzewie. Domyślne **Małe**
i **Koło** zostawiają kartę jak dotąd.

| | **Małe** | **Średnie** | **Duże** |
|---|---|---|---|
| karta **Normalne** | 188 × 64 px | 200 × 64 px | 236 × 96 px |
| zdjęcie na karcie **Normalne** | 34 px | 48 px | 80 px |
| zdjęcie w nagłówku karty **Szczegółowe**, **Metrykalne**, **Własne** | 30 px | 44 px | 72 px |

- Większa karta jest tylko w widoku, w którym co najmniej jedna pokazana osoba ma zdjęcie. Karty bez zdjęcia są w tym
  widoku tak samo szerokie, z małymi inicjałami, a imiona w rzędzie stoją na tej samej wysokości. Widok bez zdjęć ma
  karty 188 × 64 px.
- Karta **Normalne** ma zdjęcie obok imienia. **Szczegółowe**, **Metrykalne** i **Własne** mają je w nagłówku obok
  imienia i lat, wiersze danych pod nim na pełną szerokość; karta jest wyższa o zdjęcie (**Własne** 70 lub 98 px
  i 17 px na wiersz zamiast 56 px).
- **Od aplikacji 3.30.0:** wybrany rozmiar dotyczy każdej karty z awatarem, ze zdjęciem i bez. Inicjały karty bez
  zdjęcia mają rozmiar i kształt zdjęcia (**Normalne** 48 lub 80 px, w nagłówku karty 44 lub 72 px) i proporcjonalną
  czcionkę (17 i 29 px, w nagłówku 16 i 26 px). Widok ma większe karty, gdy tylko jest w nim co najmniej jedna karta
  z awatarem (wcześniej tylko ze zdjęciem); osoba zastępcza awatara nie ma. Eksport obrazu, plakat i jego PDF rysują
  inicjały tak samo. **Małe** wygląda jak dotąd. Zdanie pod ustawieniem: „Osoby bez zdjęcia mają inicjały w tym samym
  rozmiarze. Dotyczy drzewa, eksportu obrazu i plakatu na tym urządzeniu.”
- **Kształt:** **Koło** albo **Zaokrąglony kwadrat** (zaokrąglenie 12 px przy dużym zdjęciu, 5 px przy małym; tak
  samo inicjały). Znaczniki karty stoją na brzegu zdjęcia w obu kształtach.
- **Eksport:** eksport obrazu, plakat i jego PDF na wielu arkuszach ([A7](A7-book-pages-and-export.md)) rysują karty
  z wybranym rozmiarem i kształtem zdjęcia jak ekran: karta **Normalne** ma wymiar jak na ekranie, **Szczegółowe**
  i **Metrykalne** mają zdjęcie po lewej w nagłówku. Zdjęcie ukryte dla osoby żyjącej zostawia na karcie inicjały.
  Wynik, w którym nikt nie ma zdjęcia, oraz domyślne **Małe** z **Koło** wyglądają jak dotąd. Zdanie pod
  ustawieniem: „Dotyczy drzewa, eksportu obrazu i plakatu na tym urządzeniu.”
- **Granice:** karta **Kompaktowe** nie ma zdjęcia: wiersz zostaje, opcje są wyłączone, a pod nimi jest „Karta
  kompaktowa nie ma zdjęcia.”; wybrany rozmiar się zachowuje. Ustawienie należy do urządzenia i nie zapisuje się
  z drzewem. Podgląd w ustawieniach pokazuje wymiar karty („karta 236 × 96 px”).
- **Obsługa:** **Ustawienia** → **Karta osoby** → **Zdjęcie na karcie** (między **Szczegóły kart** a podglądem):
  **Rozmiar** **Małe** · **Średnie** · **Duże**; **Kształt** **Koło** · **Zaokrąglony kwadrat**.
- **Obowiązuje od:** aplikacja 3.29.0; 3.30.0: inicjały w rozmiarze zdjęcia; 3.37.0: **Zdjęcie** i **Położenie**
- **Od aplikacji 3.37.0:** dwie kolejne opcje; domyślne **Ze zdjęciem** i **Obok imienia** zostawiają kartę jak dotąd:
  - **Zdjęcie**: **Ze zdjęciem** · **Bez zdjęcia**. **Bez zdjęcia** usuwa zdjęcie i inicjały z karty **Normalne**,
    **Szczegółowe**, **Metrykalne** i **Własne**; karta jest jak bez awatara, a znaczniki stoją jako kropka w rogu
    karty, jak przy karcie **Kompaktowe**. Rozmiar, kształt i położenie są wyłączone, ale się zachowują. Zdanie pod
    opcją: „Karty bez zdjęcia i inicjałów. Dotyczy drzewa, jego wydruku, eksportu obrazu i plakatu na tym
    urządzeniu.” Edytor kadrowania portretu mówi wtedy „Karty w drzewie nie pokazują zdjęcia (Ustawienia → Karta
    osoby).”;
  - **Położenie**: **Obok imienia** · **Nad imieniem**. **Nad imieniem** umieszcza zdjęcie pośrodku nad imieniem:
    karta **Normalne** jest węższa, 150 px, i wysoka na 106, 120 lub 152 px według rozmiaru zdjęcia (imię na więcej
    niż dwa wiersze kartę wydłuża); **Szczegółowe**, **Metrykalne** i **Własne** mają w nagłówku zdjęcie, pod nim
    imię;
  - obie opcje obowiązują także w wydruku drzewa, eksporcie obrazu, plakacie i w zapisanym HTML drzewa
    ([A7.7](A7-book-pages-and-export.md#A7.7)); zapisane drzewo bierze je tylko do czasu, aż czytający wybierze
    własne. Zapisany wybór ze starszej wersji czyta się jako **Ze zdjęciem** i **Obok imienia**.

<!-- zdroj: app:28480ea1 src/types.ts NORMAL_PHOTO_BOX (188×64/34, 200×64/48, 236×96/80), src/settings.ts (zařízení, výchozí small + circle), src/ui/card-fields-ui.ts, src/renderer.ts · b71d561a src/card-width.ts cardAvatarSize (30/44/72), výška Vlastní 70/98 + 17 na řádek · strings.ts cardDensity.photoTitle, photoSize, photoSmall, photoMedium, photoLarge, photoShape, photoCircle, photoRounded, photoCompact, size · CHANGELOG.cs.md 3.29.0 „Fotka na kartě“ · dirigent:test/vysledek-1115-app-096-fotka.md · spec 096 P1 · export: app:64ae50ca src/export-image.ts, src/renderer.ts (poster, PDF po listech; výchozí small + circle bajt po bajtu jako dřív), strings.ts cardDensity.photoScope · spec 096 P2 · 3.30.0: app:0bed2a88 src/types.ts NORMAL_PHOTO_BOX (avatar = fotka i iniciály), src/renderer.ts viewHasAvatar (dřív viewHasPhoto), src/card-width.ts normalCardTextWidth (126 px u každého avataru), avatarInitialsSize (avatar × 0,36: 17/29, 16/26), src/export-image.ts getPosterCardPhoto (každá karta s avatarem), strings.ts cardDensity.photoScope · e2e/card-photo.spec.ts, poster-card-photo.spec.ts · CHANGELOG.cs.md 3.30.0 „Fotka na kartě“ · spec 103 K2.1–K2.3 · dirigent:test/vysledek-1116-app-103-tabulka.md -->
<!-- zdroj 3.37.0: app:9e6b9e74 src/layout-config.ts NORMAL_PHOTO_ABOVE_BOX (150 × 106/120/152), NORMAL_PHOTO_ABOVE_PAD · src/settings.ts (show, place; starší volba = s fotkou, vedle jména) · src/ui/card-fields-ui.ts · src/export-image.ts · src/ui/portrait-editor.ts:174 notOnCard · strings.ts cardDensity.photoShow, photoOn, photoOff, photoPlace, photoBeside, photoAbove, photoNone, portrait notOnCard · CHANGELOG.cs.md 3.37.0 „Rodiče na místě a fotka na kartě“ · dirigent:spec/176 K2.1–K2.3 -->

<a id="A6.1.5"></a>
### A6.1.5 Oznaczenie linii

Oznaczenie linii oznacza karty w drzewie według tego, do której linii należy osoba względem osoby w centrum
(w ustawieniach „wybrana osoba”): **ojcowska**, **matczyna**, **potomkowie**. Domyślny jest **Łuk** na lewej krawędzi
karty.

| Opcja | Jak wygląda oznaczenie | Drugi znak oprócz koloru |
|---|---|---|
| **Łuk** (domyślnie) | pasek wzdłuż lewej krawędzi karty | brak |
| **Etykieta z literą** | etykieta nachodząca na lewą krawędź karty | litera: O ojcowska, M matczyna, P potomkowie |
| **Pasek** | pionowy pasek przy lewej krawędzi | ojcowska ciągły, matczyna kreskowany, potomkowie kropkowany |
| **Narożnik** | trójkąt w lewym górnym rogu | ojcowska pełny, matczyna szrafowany, potomkowie konturowy |
| **Bez kształtu** | bez oznaczenia; przy włączonym podbarwieniu linię oznacza tylko tło karty | – |

- **Kolory:** ojcowska niebieska, matczyna różowa, potomkowie ochrowa. Jedna stała paleta, bez wyboru. Kolory różnią
  się też jasnością (ojcowska ciemna, potomkowie średnia, matczyna jasna), więc da się je rozróżnić także przy
  słabszym rozróżnianiu barw i w odcieniach szarości. Ciemny wygląd ma własne odcienie; jego podbarwienia mają
  jasność karty i różnią się odcieniem, więc trzy linie i kartę podbarwioną od niepodbarwionej da się rozróżnić także
  bez kształtu. Tekst karty ma na każdym podbarwieniu kontrast co najmniej 4,5:1.
- **Podbarwiaj karty kolorem linii** (domyślnie wyłączone) lekko podbarwia kartę kolorem linii. To osobny przełącznik,
  działa z każdym kształtem i z **Bez kształtu**:
  - kształt z podbarwieniem: oznaczenie i tło;
  - **Bez kształtu** z podbarwieniem: kartę oznacza tylko tło;
  - **Bez kształtu** bez podbarwienia: karty w ogóle nie oznaczają linii.
- **Kto ma oznaczenie:**
  - linia ojcowska i matczyna: rodzic, wszyscy jego przodkowie i rodzeństwo każdego z nich (ciotki, wujowie,
    rodzeństwo dziadków…);
  - potomkowie: wszyscy potomkowie osoby w centrum;
  - bez oznaczenia są osoba w centrum, partnerzy (także partnerzy potomków i przybrani rodzice), rodzeństwo osoby
    w centrum, kuzyni i kuzynki oraz osoby zastępcze (puste miejsce dla nieznanego rodzica).
- **Osoba w obu liniach** (na przykład przodek z małżeństwa krewnych) ma oba oznaczenia: **Łuk**, **Pasek**
  i **Narożnik** podzielone na połowę ojcowską i matczyną, **Etykieta z literą** dwie etykiety jedna nad drugą. Do
  3.29.0 dostawała tylko ojcowskie.
- **Rodzice tej samej płci** (oboje rodzice osoby w centrum znani, obaj mężczyźni albo obie kobiety): linie nazywają
  się **Linia 1. rodzica** i **Linia 2. rodzica**, etykieta ma 1 i 2, kolory zostają.
- **Legenda drzewa** (widoki Rodzina i Potomkowie, ustawienie **Legenda drzewa**): obwódki płci, próbka każdej linii
  w wybranym kształcie z nazwą i wiersz „Bez oznaczenia: wybrana osoba, partnerzy, rodzeństwo, kuzyni”. Przy
  **Bez kształtu** z podbarwieniem próbki są kwadracikami podbarwienia w ramce w kolorze linii (tak samo
  w Ustawieniach), bez podbarwienia części o liniach nie ma. Zwijanie legendy: [A9.6](A9-using-the-app.md#A9.6).
- **Czytnik ekranu** odczytuje przy karcie linię słowami („linia ojcowska”, „linia ojcowska i matczyna”, „potomek”,
  „linia 1. rodzica”).
- **To samo oznaczenie gdzie indziej:** Oś czasu ma znak linii przed imieniem ([A6.3](#A6.3)), Tabela kolumnę **Linia**
  ([A6.7.2](#A6.7.2)); Wachlarz w kolorach **Linie** ([A6.4](#A6.4)) i droga przodków na Mapie ([A6.5.5](#A6.5.5))
  mają te same odcienie. Przy **Bez kształtu** ani Oś czasu, ani Tabela nie mają znaku.
- **Eksport i druk:** eksport obrazu i plakat rysują wybrany kształt i podbarwienie, zawsze w jasnych kolorach.
  W druku z przeglądarki wszystkie karty mają tę samą szarą ramkę; płeć pokazuje obwódka przy zdjęciu lub
  inicjałach, linię oznaczenie. Oznaczenie drukuje się także bez drukowania tła, podbarwienie się nie drukuje
  (**Bez kształtu** z podbarwieniem w druku nic nie oznacza).
- **Granice:** oznaczenie jest tylko warstwą na brzegu karty, nie zmienia wymiaru ani treści karty. Linia liczy się
  na nowo przy każdej zmianie osoby w centrum. Ustawienie należy do urządzenia i nie zapisuje się z drzewem.
- **Obsługa:** **Ustawienia** → **Wyświetlanie drzewa** → **Oznaczenie linii**: **Łuk** · **Etykieta z literą** ·
  **Pasek** · **Narożnik** · **Bez kształtu**; pod tym **Podbarwiaj karty kolorem linii**. Każda opcja ma podgląd karty.
- **Obowiązuje od:** kolory gałęzi aplikacja 1.8.0 (pomarańczowy, niebieski i zielony); 3.30.0: **Oznaczenie linii**
  zamiast przełącznika **Kolory gałęzi**, nowe kolory, kształty, podbarwienie, oba oznaczenia, linie 1. i 2. rodzica.
  Włączone **Kolory gałęzi** przechodzą jako **Łuk**, wyłączone jako **Bez kształtu** bez podbarwienia.

<!-- zdroj: app:0e403ec6 src/branch-colors.ts classifyBranches (collectAncestorSide: předci + sourozenci každého předka; collectDescendants přes childIds; obě strany se sčítají R4; descendant jen mimo strany; focus smazán; numbered = oba rodiče známí a stejného pohlaví R5), src/settings.ts getBranchMarker (výchozí arc; branchColors false → off), isBranchTintOn (jen se značkou), isBranchTintChosen, save (migrace při prvním zápisu), src/renderer.ts renderCards (!isPlaceholder, viewMode ≠ timeline), src/branch-marker-attrs.ts (čtečka ariaPaternal/ariaBoth/ariaSlot1), index.html tokeny --branch-paternal #234e8c / --branch-maternal #d0679a / --branch-descendant #8a6400, tmavé #9cc2f2 / #f6a9cb / #e3b552, --branch-*-tint, CSS tvarů (arc, tag, stripe, corner; R4 .branch-paternal.branch-maternal) · app:c8afe382 index.html #branch-marker-setting (skupina settings.groupTree), #branch-tint-toggle, src/ui/branch-marker-ui.ts syncBranchLegend, src/ui/misc.ts (legenda jen family/descendants, isBranchLegendEnabled) · app:b94f3816 src/branch-marker-svg.ts, src/ui/export-image-ui.ts treeCardDrawing (branchMarker, branchTint, numbered; světlé hex), index.html @media print (R6: border 2px #999, white background, tiskové --branch-*, print-color-adjust) · strings.ts branchColors.* (settingLabel, markerArc…markerOff, defaultTag, tintLabel, legendPaternal…legendSlot2, legendNone, letterPaternal O, letterMaternal M, letterDescendant P) · barvy větví: app:6f86ad39 (v1.8.0) · CHANGELOG.cs.md 3.30.0 „Značení linií“ · dirigent:spec/112-znaceni-linii K1–K4, app:docs/ZADANI_DEV_linie-na-kartach.md R1–R6 · prace/1119-app-112-linie · Bez tvaru: app:999c373f src/types.ts BRANCH_MARKERS (none), src/settings.ts getBranchMarker (uložené off → none; branchColors false → none), isBranchTintOn (samostatně), isBranchMarkingOn, src/ui/branch-marker-ui.ts syncBranchLegend (none jen s podbarvením), src/branch-marker-attrs.ts, src/export-image.ts buildTreeSvg (none + tint = výplň karty), strings.ts branchColors.markerNone, tintHint · app:34aca82c index.html tmavé --branch-*-tint #172a41 / #3b1e2c / #372600 (světlost karty), světlé --text-faint #6a6254, .branch-swatch[data-shape="none"] rámeček var(--sw), src/__tests__/branch-tint-contrast.test.ts (4,5:1) · test/vysledek-1119-app-112-podbarveni -->

<a id="A6.1.6"></a>
### A6.1.6 Powrót do osoby domyślnej: ⌂

Przycisk ⌂ na początku **W centrum** ustawia w centrum osobę domyślną drzewa ([A6.1.1](#A6.1.1)), gdziekolwiek jest
centrum. Robi to samo co Ustaw w centrum przy karcie: nowy krok historii i powiadomienie „W centrum: {imię}”
z przyciskiem **Wróć** ze strzałką wstecz; **Wróć**, przycisk ze strzałką wstecz w lewym dolnym rogu albo Alt+←
przywraca poprzednie centrum.

| Ustawienie drzewa (**Domyślna osoba i widok**) | Kogo ⌂ ustawi w centrum |
|---|---|
| **Konkretna osoba:** | tę osobę; gdy nie ma jej już w drzewie, pierwszą osobę drzewa |
| **Ostatnio wyświetlana** | osobę, na której drzewo stanęło przy otwarciu (albo przy przełączeniu na to drzewo) |
| bez ustawienia | pierwszą osobę drzewa |

- **Gdzie jest ⌂:**
  - Rodzina: w **W centrum** na komputerze, na pasku na tablecie i na telefonie trzymanym poziomo, w panelu osoby na
    telefonie;
  - Potomkowie: na początku plakietki widoku;
  - Wachlarz: w lewym górnym rogu; przy przypiętym środku ([S4.1.3](S4-research-from-the-app.md#S4.1.3)) przed
    **Środek: {imię} · Odpiąć**, a przypięcie najpierw zwalnia.
- **Osoba domyślna już jest w centrum:** ⌂ zostaje na miejscu, wypełniony i przygaszony, z dymkiem „Osoba domyślna
  jest w centrum: {imię}”. Ani kliknięcie, ani klawisz nic nie robią.
- **Dymek:** „Ustaw w centrum osobę domyślną: {imię}”, przy pierwszej osobie drzewa z dopiskiem „ – pierwsza osoba
  w drzewie”, przy **Ostatnio wyświetlana** „ – w centrum przy otwarciu”, oraz „(H)”.
- **Klawisze:** H (poza polem tekstowym i otwartym menu); do tego ⌘1 na Macu i Ctrl+1 w Windows i Linuksie, gdy
  przeglądarka przekaże je aplikacji. W karcie przeglądarki przeglądarka zwykle używa ich sama do przejścia na
  pierwszą kartę. Przegląd klawiszy: [A9.8](A9-using-the-app.md#A9.8).
- **Podczas śledzenia badania** ⌂ i H działają jak inny wybór osoby: przerywają śledzenie agenta w oknie głównym
  (**Wróć do agenta**, [S4.1.1](S4-research-from-the-app.md#S4.1.1)). Gdy osoba domyślna już jest w centrum, nie
  przerywają.
- **Granice:** puste drzewo ⌂ nie ma. Mapa, Oś czasu, Tabela i kolejne okna ([A6.8](#A6.8)) ⌂ nie mają, a H nic w nich
  nie robi.
- **Obsługa:** ⌂ przy **W centrum** (Potomkowie: w plakietce, Wachlarz: w lewym górnym rogu); klawisz H.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj šipky: app:b6aa60d5 index.html #focus-back-btn, #focus-forward-btn (SVG src/icons.ts back / forward místo znaků ↩ ↪), src/focus-toast.ts showFocusToast (iconSvg back + focusToastBack), strings.ts focus.focusToastBack Zpět / Back / Zurück / Wróć (bez ↩), focus.back, focus.forward · src/__tests__/no-emoji-glyphs.test.ts · dirigent:prace/1129-app-drobnosti-po-prod -->

<!-- zdroj: app:e52adde6 src/default-person.ts defaultTarget (specific, first, opened, fallbackFirst; prázdný strom null), startupPerson · src/ui/default-focus.ts FALLBACK_TO_FIRST = true, rememberOpenedFocus, isAtDefault (Vějíř: liveFollowPinned ?? focus), isDefaultFocusContext (hlavní okno, HOME_VIEWS family/descendants/fan), focusDefaultPerson (unpinFanCenter, TreeRenderer.focusFromTab → showFocusToast) · app:b6df0770 §3 telefon (panel osoby), §6 defaultFocusKey (H/h bez Ctrl/⌘/Alt mimo pole; ⌘1 / Ctrl+1 podle code Digit1 i z pole), src/ui/misc.ts defaultFocusKeyHeld, §7 Potomci (#descendants-badge), Vějíř (pilulka vlevo nahoře, pin), §9 pauza sledování · strings.ts focus.focusedOn, focusHome, focusHomeFirst, focusHomeOpened, focusHomeAt, focusToast, focusToastBack · CHANGELOG.cs.md 3.30.0 „Zpět na výchozí osobu“ · dirigent:spec/111 K1.1–K1.6 · app:docs/ZADANI_DEV_vychozi-osoba.md §1–§9 · ⌘1 / Ctrl+1 v kartě prohlížeče neměřeno (spec 111 Otevřené) -->

<a id="A6.1.7"></a>
### A6.1.7 Kolejność małżeństw

Małżeństwa osoby można ułożyć ręcznie, gdy brakuje ich dat albo kolejność jest znana ze źródła („żonaty po raz
drugi”). Ręczna kolejność należy do osoby: partner może mieć to samo małżeństwo w swojej kolejności gdzie indziej.
Bez ręcznej kolejności obowiązuje kolejność według dat ([A6.4](#A6.4), **Od aplikacji 3.27.0**).

- **Gdzie obowiązuje:** jedna kolejność wszędzie: numery małżeństw na kartach („1. ∞ 1866”, w Gęste „∞ 1”,
  [A6.1.2](#A6.1.2)), partnerzy obok osoby w drzewie i na plakacie, dymek karty, Tabela ([A6.7.1](#A6.7.1)),
  wachlarz w kształcie **Dwustronny** ([A6.4](#A6.4)), strona osoby i opowieść, strony rodzinne, księga, prezent
  i eksport części drzewa, plik GEDCOM ([A2.7](A2-loading-a-family-tree.md#A2.7)) i propozycja nazwiska po ślubie
  ([A4.6.1](A4-surnames-and-families.md#A4.6.1)). Księga i strony rodzinne do aplikacji 3.32.0 układały małżeństwa
  tylko według roku ślubu.
- **Rodzina zastępcza „?”** idzie zawsze na koniec, bez numeru i bez strzałek; do kolejności się nie liczy.
- **Nowe małżeństwo** osoby z ręczną kolejnością trafia na koniec; edytor mówi „Dodano na koniec ręcznie ułożonej
  kolejności.”.
- **Według dat** przywraca kolejność według dat. Ręczna kolejność zostaje tylko do rozstrzygania między
  małżeństwami o tym samym kluczu daty.
- **Kolejność wbrew datom:** ręczna kolejność, w której wcześniejsze małżeństwo stoi za późniejszym, dostaje cichą
  uwagę „Kolejność nie zgadza się z datami ślubów.” i kropkę przy obu małżeństwach. Datę bierze się jak przy
  kolejności według dat: ślub, w przeciwnym razie wcześniejsza z końca związku i urodzenia pierwszego dziecka.
  Małżeństwo bez tych dat z niczym się nie kłóci. Liczą się też daty wpisane w edytorze, dopóki nie są zapisane. Na
  stronie osoby stoi „Małżeństwa ułożone ręcznie · Kolejność nie zgadza się z datami ślubów.”, a **Sprawdź
  drzewo…** podaje taką kolejność jako ostrzeżenie ([A5](A5-tree-check.md)).
- **Scalanie osób:** zachowana osoba zachowuje swoją kolejność; małżeństwa usuniętej osoby trafiają za nie, a jej
  ręczna kolejność nie jest przejmowana. Gdy osobie zostanie najwyżej jedno małżeństwo (usunięty związek, scalenie,
  poprawka), oznaczenie ręcznej kolejności znika.
- **Granice:**
  - ↑ ↓ i **Kolejność małżeństw…** są tylko przy osobie z dwoma i więcej małżeństwami, tylko gdy ani drzewo, ani
    osoba nie są zablokowane, a drzewo nie jest tylko do odczytu;
  - **Kolejność małżeństw…** jest tylko w oknie aplikacji, nigdy w zapisanej stronie ani w druku; tak samo cicha
    uwaga strony osoby;
  - starsza aplikacja ręcznej kolejności nie zna: pokazuje małżeństwa według dat.
- **Obsługa:**
  - **Zarządzaj relacjami** → **Relacje: {imię}**, sekcja **Partnerzy**: małżeństwa z numerami („1.”, „2.” …), ↑ ↓
    przy każdym, stan **Kolejność: według dat** / **Kolejność: ułożona ręcznie** i **Według dat**. **Zapisz**
    zapisuje kolejność z pozostałymi zmianami jednym krokiem, **Anuluj** ją odrzuca;
  - strona osoby, sekcja **Rodzina** → **Kolejność małżeństw…**: okno **Kolejność małżeństw: {imię}** z wierszami
    (numer, ⚭ rok lub ?, partner z latami życia), ↑ ↓, stanem, **Według dat**, uwagą i **Anuluj** / **Zapisz**; Esc
    i × anulują. Na telefonie to arkusz od dołu z wierszami 44 px;
  - każda zmiana kolejności to jeden krok **Cofnij** („Kolejność małżeństw: {imię}”) i wiersz w historii zmian.
- **Dane:** oznaczenie ręcznej kolejności jest w danych osoby (wersja danych 28); kopia zapasowa JSON je niesie.
- **Badanie:** kolejność trafia do badania przy synchronizacji ([S2.3.3](S2-edits-from-the-app.md#S2.3.3)).
- **Obowiązuje od:** aplikacja 3.33.0, badanie 1.38.0
- **Od aplikacji 3.36.0:** kolejność obowiązuje także tam, gdzie jej brakowało:
  - wiersz ślubu na karcie podaje związek oznaczony jako główny, w przeciwnym razie pierwsze małżeństwo w kolejności
    (ślub „ok. 1840” idzie przed ślub w 1845);
  - księga, drzewo rodu i strony rodu mają rodziny rodu, wyboru i członka w kolejności małżeństw; sekcja **Rodzina**
    na stronie osoby ma partnerów w kolejności małżeństw; chroniony wynik bierze kolejność z drzewa przed ochroną,
    jak plakat;
  - eksport CSV, podgląd prezentu, szczegół osoby do czytania ([A9.9.1](A9-using-the-app.md#A9.9.1)) i panel
    relacji mają partnerów w kolejności małżeństw; proponowany partner prezentu
    ([A7.9](A7-book-pages-and-export.md#A7.9)) i imiona partnerów, które w wyborze osoby rozróżniają te same imiona,
    zaczynają od ostatniego małżeństwa;
  - dzieci i rodzeństwo idą według całej daty urodzenia (rok, miesiąc i dzień, gdzie są znane; „ok. 1840” przed
    1845; bez daty urodzenia na końcu).

<!-- zdroj 3.36.0: app:6e910fd8 src/card-fields.ts cardMarriage (isPrimary, jinak unionsInOrder[0]) · app:f08db634 src/lineage.ts (unionsInOrder, sortByBirth přes inBirthOrder), src/book-blocks.ts, src/family-pages-html.ts, src/person-page.ts (partnersInMarriageOrder) · app:57e4ae9d src/csv-export.ts, src/gift-guide.ts (marriagesLatestFirst), src/gift-preview-model.ts, src/picker-distinguish.ts (marriagesLatestFirst), src/ui/person-read-ui.ts, src/ui/relationships-panel.ts · app:1de1446d src/csv-export.ts (pořadí nechráněného stromu) · dirigent:spec/166 C12–C17, N2–N6 -->
<!-- zdroj: app:35ac39dd src/marriage-order.ts marriageOrder (manual: pořadí partnerships, jinak compareMarriages; standIns omit|last), marriagesInOrder, marriageOrderIndex, inMarriageOrder, marriagesLatestFirst, marriageOrderClash (jen ruční, klíč A > klíč B, bez data nikdy), marriageClashDetail, tidyMarriageOrderMark · src/data.ts setMarriageOrder, clearMarriageOrder (Zpět undo.marriageOrder, auditLog.updatedPerson 'Pořadí sňatků'; false jen ke čtení / zamčená osoba; Podle dat ponechá partnerships) · merge: ponechaná osoba drží pořadí, odebrané za ní, manual nepřebírá · extractSubtree (dárek, export části) · src/ui/relationships-panel.ts, src/ui/marriage-order-ui.ts (unionOrdinal, ↑ ↓ jen bez zámku a jen ke čtení, stateAuto/stateManual, byDates, clash s neuloženými daty, added, position) · src/person-page.ts personPage.marriageOrderLink (links==='app', editovatelná osoba, 2+ svazky), dialog dialogTitle (telefon list 44 px, 560 px), clashPage jen v okně · src/book-blocks.ts, src/family-pages-html.ts marriageOrder (do 3.32.0 podle roku), src/fan-chart.ts familiesOf · src/types.ts Person.marriageOrderManual, migrateData v28 · strings.ts marriageOrder.*, undo.marriageOrder · CHANGELOG.cs.md 3.33.0 „Pořadí sňatků“ · dirigent:spec/152 -->

<a id="A6.1.8"></a>
### A6.1.8 Rodzice na miejscu, gdy przodkowie są spokrewnieni przez kilka linii

Gdy do osoby w centrum prowadzą syn i córka tych samych przodków (przodkowie są spokrewnieni przez kilka linii), widok
Rodzina rysuje drugą linię jako potomków. Osoba wżeniona w tę linię stała wtedy bez rodziców, choć należą do widoku;
pokazywało ich dopiero ustawienie jej w centrum. Od aplikacji 3.37.0 pokazuje ich zakładka „▸ rodzice” wprost na
miejscu.

- Karta takiej osoby ma zakładkę „▸ rodzice” jak przodek na krawędzi głębokości **Przodkowie** ([A6.1.3](#A6.1.3)).
  Kliknięcie pokazuje nad kartą jej rodziców z ich rodziną i przodkami; drugie kliknięcie znów ich ukrywa.
- Dymek zakładki wymienia rodziców, mówi, dlaczego ich brakuje („Tu nienarysowani: rodziny są spokrewnione przez kilka
  linii.”), i proponuje jako drugą możliwość **Ustaw w centrum: …** („Nowy środek drzewa ze wszystkimi gałęziami.”).
- **Granice:** osoba w centrum, głębokość i pozostałe karty zostają; dane ani zapisane widoki się nie zmieniają.
  Pokazani rodzice obowiązują jak inne rodziny pokazane na miejscu: anuluje ich nowa osoba w centrum, inny widok lub
  drzewo.
- **Obsługa:** aplikacja, widok Rodzina: zakładka „▸ rodzice” na karcie osoby; w dymku **Ustaw w centrum: …**.
- **Obowiązuje od:** aplikacja 3.37.0

<!-- zdroj: app:4d52c0eb src/layout/pipeline/4-measure.ts parentsWithoutBlock, src/layout/pipeline/index.ts extraDepthFor, types.ts LayoutResult.parentsNotBuilt · src/renderer.ts depthEdge (ancestorDepthEdge + parentsNotBuilt), parentsTab bublina (parentsOtherLine, nestedFocusHtml) · strings.ts focus.parentsOtherLine, nestedFocusRow, nestedFocusHint · e2e/parents-tab.spec.ts · test/implex-inlaws.json · CHANGELOG.cs.md 3.37.0 „Rodiče na místě a fotka na kartě“ · dirigent:spec/176 K1.1–K1.3, tiket K068 (a) -->

<a id="A6.1.9"></a>
### A6.1.9 Duże drzewo

Drzewo z tysiącami kart można przesuwać i powiększać tak samo jak małe, także na telefonie. W tym celu aplikacja rysuje je
oszczędniej.

| Kart w widoku | Co jest inaczej |
|---|---|
| mniej niż 1000 | nic |
| od 1000 | na stronie są tylko karty i linie na ekranie i wokół niego, pozostałe dorysowują się przy przesuwaniu; z daleka całe drzewo pokazuje się jako jeden obraz |
| ponad 3000 | ponadto rodziny stoją bliżej siebie, a dzieci blisko rodziców; dochodzą etykiety dzieci i zakładki zamiast długich linii |

- **Widok z daleka:** karty mają te same kolory, znaki i wyróżnienia co z bliska. Kreski zamiast tekstu mają tylko tam, gdzie
  i tak nie dałoby się go odczytać. Kliknięcie lub dotknięcie otwiera osobę.
- **Etykieta dzieci:** gdy na ekranie nie ma żadnego dziecka pary, pod parą stoi, ile dzieci jest po której stronie
  („◂ 3 dzieci”). Kliknięcie lub Enter prowadzi do najbliższego. Z bardzo daleka etykieta się nie pokazuje.
- **Zakładki zamiast długiej linii:** linię do krewnego, który stoi wiele ekranów dalej, zastępuje zakładka przy obu kartach.
  Dymek mówi „Rodzice są gdzie indziej w drzewie” albo „Dzieci są gdzie indziej w drzewie”, a kliknięcie prowadzi do
  drugiej karty.
- **Obsługa:** żadna: działa samo według liczby kart w widoku.
- **Obowiązuje od:** aplikacja 3.44.0

<!-- zdroj: app:bf6263ff7 CARDS_FROM_LAYOUT 1000 · 5688a7255 LARGE_TREE_CARDS 3000, 0207e0ed4 štítek dětí · 53adeb500, ccf308578 obrázek z dálky · strings.ts linkParentsTooltip, linkChildrenTooltip · CHANGELOG.cs.md 3.44.0 „Stromy s desítkami tisíc osob“ -->

<a id="A6.2"></a>
## A6.2 Widok Potomkowie

Widok Potomkowie pokazuje tylko osobę w centrum i jej potomków do głębokości Potomkowie: bez przodków, ciotek, wujów
i kuzynów.

- **Tylko krewni** (domyślnie): potomkowie osoby w centrum związani krwią.
- **Pełne rodziny**: dodatkowo kolejne związki partnerów i ich dzieci nie z tej krwi, przygaszone.
- **Obsługa:** przełącznik na pasku widoku; opcję domyślną przechowuje ustawienie **Widok Potomkowie**.
- **Obowiązuje od:** widok aplikacja 1.4.0; Pełne rodziny aplikacja 1.9.2

<!-- zdroj: app:src/layout/pipeline/index.ts includeAuntsUncles: !descendantsOnly, expandLineageOnly: descendantsOnly && !isDescendantsFullFamilies() · strings.ts viewModeSwitch.bloodOnly, viewModeSwitch.fullFamilies, viewModeSwitch.settingLabel · settings descendantsFullFamilies (výchozí false) -->

<a id="A6.3"></a>
## A6.3 Oś czasu

Oś czasu pokazuje osoby widoku jako paski życia na osi lat.

- Wiersz dostaje tylko osoba z rokiem urodzenia. Pozostałe widok policzy i napisze „N osoby bez roku urodzenia nie
  są wyświetlane”. Osoby zastępcze (puste miejsce dla nieznanego rodzica) się pomija.
- Kolejność wierszy: rok urodzenia, potem imię i nazwisko bez tytułów.
- Pasek osoby żyjącej sięga do dziś. Zmarła osoba bez daty zgonu ma pasek do ostatniego znanego zdarzenia i otwarty
  koniec.
- Rok ślubu bierze się z daty początku związku. Oś jest zaokrąglona do dziesięcioleci.
- Pod osią lat biegnie wiersz historii ([A6.3.1](#A6.3.1)). Bez badania lub bez wydarzeń historii wiersza nie ma.
- Wspólne wydarzenie dwóch lub więcej wierszy ([A10.2](A10-shared-events.md#A10.2)) jest jednym znacznikiem przez
  wiersze jego osób, z etykietą; najechanie na etykietę podaje osoby. Gdy nad pierwszym wierszem leży wiersz historii,
  etykieta znacznika z pierwszego wiersza nie stoi w nim, lecz niżej obok znacznika.
- **Obowiązuje od:** oś czasu aplikacja 1.5.0; wiersz historii aplikacja 3.19.0, przez całą oś aplikacja 3.31.0;
  znacznik wspólnego wydarzenia aplikacja 3.28.0
- **Od aplikacji 3.31.0:** pasek osi ma przełącznik zakresu **Ten widok** · **Wybór** · **Całe drzewo**. Z **Wybór**
  na osi są tylko osoby wyboru okna ([A6.6](#A6.6)), przy pozostałych zakresach oś wyróżnia wybór („{n} osób · wybór
  wyróżniony”).
- **Od aplikacji 3.35.0:** kliknięcie w pasek życia, imię lub kropkę otwiera szczegóły osoby na osi; oś można
  przybliżać i pokazuje linię czasu ([A6.3.4](#A6.3.4)).
- **Od aplikacji 3.36.0:** szczegóły osoby mają sekcję **Rodzina** z kręgami pokrewieństwa ([A6.3.5](#A6.3.5)).
  Rodzina osoby na osi ma osobę na górze, a przy krewnych wspólny czas; osoby rodziny bez roku urodzenia mają wiersze
  na końcu ([A6.3.6](#A6.3.6)). Wiersze chronologii o innych osobach podają ich relację z osobą ([A6.3.7](#A6.3.7)).
- **Od aplikacji 3.36.0:** osobę żyjącą (pasek do dziś) określa ta sama reguła co w wynikach
  ([S11.1](S11-protecting-living-people.md#S11.1)); ta sama reguła daje znak † na kartach ([A6.1](#A6.1)). Sekcja
  **Historia za życia** w szczegółach osoby ma tylko historię osoby ([A6.3.4](#A6.3.4), [A6.3.8](#A6.3.8)).
- **Od aplikacji 3.37.0:** kolumna imion i nazwisk jest tak szeroka, jak potrzebują imiona i nazwiska; długie imię
  i nazwisko najpierw się skraca (tytuły, imiona), potem przechodzi na dwa wiersze, a nazwisko nie zostaje ucięte. Na
  ekranie dotykowym przytrzymany palec pokazuje całe imię i nazwisko. Plakat i druk także mają kolumnę według imion
  i nazwisk ([A6.3.9](#A6.3.9)).
- **Od aplikacji 3.30.0:** przy włączonym **Oznaczeniu linii** ([A6.1.5](#A6.1.5)) przed imieniem osoby stoi znak
  linii w wybranym kształcie (osoba w obu liniach dwa znaki, przy rodzicach tej samej płci 1 i 2); najechanie na znak
  podaje linię słowami. Pasek życia ma nadal kolor płci i nie jest podbarwiany. Plakat osi czasu rysuje znak tak samo.
  Przy **Bez kształtu** znaku nie ma.

<!-- zdroj: app:src/timeline.ts computeTimelineModel, :59 TimelineHistory · strings.ts timeline.omitted · CHANGELOG.cs.md 3.19.0 -->
<!-- zdroj 3.36.0: app:0231a5b6 src/privacy.ts livingPersonIds (110 let, meze narození stromu), presumedDeceasedSet · app:b7150631 src/history.ts computeTimelineDetailHistory · dirigent:spec/166 C10, K2.8 -->
<!-- zdroj: app:src/ui/timeline-scope-ui.ts (lišta Rozsah, scopeSegHtml, timelineHighlightIds: zvýraznění při Tento pohled a Celý strom, renderTimelineNote rowsHighlighted) · strings.ts scope.*, timeline.rowsHighlighted · CHANGELOG.cs.md 3.31.0 „Výběr osob v pohledech“ · 3.36.0: src/ui/timeline-detail-ui.ts timelineFamilyShared (řádky bez roku narození na konci) · dirigent:spec/164 O3 -->
<!-- zdroj: app:cecd72a4 src/renderer.ts timelineBranchSigns (znak legendy před jménem, title linie slovy, dvě značky R4, číslice R5; plakát SVG) · CHANGELOG.cs.md 3.30.0 „Značení linií“ · dirigent:spec/112-znaceni-linii -->
<!-- zdroj: app:55ac8a08 src/timeline-chart.ts sharedMarkSvg (jedna značka přes řádky, popisek jednou, jména v title) · app:f8531340 placeSharedLabels · app:cc6f3104 placeSharedLabels topTaken (s řádkem dějin popisek značky z prvního řádku níž, ne v řádku dějin) · dirigent:spec/085 §2e -->

<a id="A6.3.1"></a>
### A6.3.1 Wiersz historii przez całą oś

Wiersz historii pokazuje historię całego okresu i wszystkich osób na osi: każde wydarzenie kraju lub regionu, gdzie
w jego roku żyła co najmniej jedna osoba z wierszem.

- **Które wydarzenia:** wydarzenia o zasięgu kraj lub region (**Historia regionu**). Wydarzenie się bierze, gdy
  osoba w roku wydarzenia żyła w miejscu, do którego badanie przypisało wydarzenie. Przy okresie wystarczy jeden jego
  rok i tylko w latach życia osoby. Gdzie osoba w którym roku żyła, określa się tak samo jak przy historii w karcie
  osoby ([A6.3.8](#A6.3.8)); miejsc rodziców wiersz nie bierze.
- Każde wydarzenie jest w wierszu raz, nawet gdy dotyczy więcej osób. Osoba bez wiersza (bez roku urodzenia,
  zastępcza) się nie liczy.
- **Ukrycie:** wydarzenie ukryte w całym drzewie lub dla całego regionu nie ma go nigdzie. Wydarzenie ukryte przy
  jednym miejscu pokaże inne miejsce osoby, które go nie ukrywa.
- **Wygląd:** tło wiersza biegnie przez całą oś. Życie osoby w centrum to cienka linia na dole wiersza. Okresy mają
  paski na dwóch torach.
- **Grupy:** bliskie wydarzenia tworzą grupę (na komputerze 16 px, na telefonie 22 px). Grupa ma symbol rodzaju,
  który jest w niej najczęstszy (przy remisie wcześniejszy), w kolorze pochodzenia. Więcej wydarzeń pokazuje
  plakietkę z liczbą. Dwie grupy, których znaki by się stykały, łączą się.
- **Kraj lub region** podaje się w etykiecie i w szczegółach tylko wtedy, gdy wydarzenia wiersza pochodzą z co
  najmniej dwóch krajów lub regionów.
- **Szczegóły grupy:** najechanie pokazuje wiersz na wydarzenie (rok, rodzaj, kraj lub region, tekst).
  - Komputer: kliknięcie otwiera okienko przy grupie. W nim każde wydarzenie z latami, symbolem, tekstem, „rodzaj ·
    kraj lub region” i „Dotyczy:” z najwyżej dwoma imionami i „i N innych”; osoba w centrum jest pierwsza. Imię
    otwiera kartę osoby na wierszu wydarzenia. Esc, kliknięcie obok lub przewinięcie zamyka okienko.
  - Telefon i ekran dotykowy: dolny arkusz „Historia 1880–1891” z wydarzeniami i pod **Otwórz w karcie osoby**
    wiersz dla każdej osoby, której grupa dotyczy (najwyżej cztery i „i N innych ›”). Osoba otwiera kartę na
    pierwszym wydarzeniu grupy, które jej dotyczy.
- **Kiedy wiersz jest:** drzewo ma badanie z historią, w Ustawieniach jest włączone **Historia na osi czasu życia**,
  a na osi czasu karty osoby chip **Historia**. Pochodzenia wyłączone w Ustawieniach (**Historia regionu**,
  **Historia miejsca**, **Ze źródeł badania**) się nie rysują.
- **Granice:** wiersz historii jest tylko na ekranie. Druk i plakat osi czasu go nie rysują.
- **Obsługa:** aplikacja: widok **Oś czasu**, wiersz **Historia ▾** ([A6.3.2](#A6.3.2))
- **Obowiązuje od:** aplikacja 3.31.0 (do tego czasu wiersz historii tylko osoby w centrum)

<!-- zdroj: app:e843ab70 src/history.ts computeTimelineHistory (místa života personResidence, livedYear v letech života, období jeden rok, jednou na osobu, skrytí treeHidden/regionHidden/hidingFor, scope region → řádek, place/local → čáry; kinds z Nastavení) · src/timeline.ts timelineHistoryRow (jen řádky, které se kreslí; region jen při ≥ 2), timelineClusterKind, timelinePeriodTracks · app:a7391d4f src/timeline-chart.ts historyRowSvg (podklad přes celou osu, tl-hist-life, jen obrazovka) · app:79312e31 clusterTimelineHistory clearance, historyClusterClearance · app:1d2f8b55 src/ui/timeline-history-ui.ts showTimelineHistoryPopover, timelineConcernPersons (max 2, ústřední první), showTimelineHistorySheet, timelineClusterPersons (4 a „a N další ›“) · src/ui/history-ui.ts historyTimelineSource (vrstva, výzkum, čip Dějiny karty) · strings.ts history.timelineRowLabel, timelineClusterAria, timelineEventLine, timelineYearsTitle, timelineConcerns, timelinePeopleMore, openInCard, settingLabel, kindRegion, kindPlace, kindLocal · dirigent:spec/121 K1.1–K1.4, Rozhodnutí 20. 11. · prace/1120-app-121-casova-osa -->

<a id="A6.3.2"></a>
### A6.3.2 Opcje historii: rodzaje i kraj

Etykieta wiersza **Historia ▾** otwiera opcje historii osi czasu. Opcje obowiązują dla drzewa i pamięta je
urządzenie.

- **Rodzaje wydarzeń:** **Wszystko** i dziewięć rodzajów (wojna, epidemia, spis ludności, państwo i granice,
  emigracja, prawo, gospodarka, klęska, inne), każdy z symbolem i liczbą wydarzeń na osi. Liczba sumuje wiersz
  historii i historię lokalną na liniach życia; wydarzenie na kilku liniach to jedno. Rodzaj bez wydarzenia da się
  wybrać, filtr zostaje dla innych osi.
- **Kraj lub region:** tylko przy co najmniej dwóch krajach lub regionach w wierszu. **Wszystkie** i kraje oraz
  regiony według liczby wydarzeń, jeden wybór. Dotyczy tylko wiersza historii.
- **Na liniach życia:** opcja **Historia lokalna na liniach życia** ([A6.3.3](#A6.3.3)).
- **Filtr w etykiecie:** „Historia · 3 rodzaje” (wybrane rodzaje, które oś ma), „Historia · kraj lub region”, przy
  obu „Historia · 2 filtry”. Etykieta z filtrem jest podbarwiona.
- **Nic nie zostaje:** wiersz napisze „Brak wydarzeń dla wybranych rodzajów” (na telefonie „Brak wydarzeń”) i
  **Wyczyść filtr**. **Wyczyść filtr** usuwa rodzaje i kraj naraz; historia lokalna na liniach życia zostaje.
- **Granice:** opcje nie są danymi drzewa: nie idą do eksportu, GEDCOM ani kopii zapasowej. Kraju, którego badanie
  już nie zna, się nie używa. Kolejne okno ([A6.8](#A6.8)) przejmie zmianę.
- **Obsługa:** aplikacja: **Historia ▾** → **Rodzaje wydarzeń**, **Kraj lub region**, **Na liniach życia**,
  **Wyczyść filtr**. Na komputerze okienko pod etykietą, na telefonie i ekranie dotykowym dolny arkusz.
- **Obowiązuje od:** aplikacja 3.31.0

<!-- zdroj: app:3e3e4949 src/ui/timeline-history-ui.ts showTimelineHistoryOptions, drawTimelineHistoryOptions (oblast jen hist.regions ≥ 2 nebo uložená; místní off/none), clearTimelineHistoryFilter · src/timeline.ts filterTimelineHistory (oblast jen řádek), timelineHistoryRowState, toggleTimelineKind, clearTimelineFilter (local zůstane), timelineFilterKindCount · app:601f52d4 timelineHistoryFacets (počty jednou podle id, řádek + místní), .tl-hist-btn.is-filtered · src/timeline-chart.ts historyFilterText · src/settings.ts getTimelineHistory/setTimelineHistory (lifelineByTree.timeline, jen zařízení), TimelineHistoryOptions · src/history.ts timelineHistoryRegion (neznámá oblast → všechny) · strings.ts history.timelineOptKinds, timelineOptRegion, timelineOptAllRegions, timelineOptLines, timelineFilterKinds, timelineFilterBoth, timelineClearFilter, timelineEmptyFilter, timelineEmptyFilterShort, kinds.* · dirigent:spec/121 K3.1 -->

<a id="A6.3.3"></a>
### A6.3.3 Historia lokalna na liniach życia

Opcja **Historia lokalna na liniach życia** rysuje historię miejsca i znaleziska ze źródeł badania wprost na pasku
życia osoby, w roku wydarzenia.

- **Które wydarzenia:** **Historia miejsca** i **Ze źródeł badania** ([R4.7](R4-places.md#R4.7)) w miejscowości,
  w której osoba w roku wydarzenia żyła. Przy okresie od pierwszego roku, w którym tam żyła; pod paskiem biegnie
  wtedy pasek do końca okresu (najdalej do końca paska życia).
- **Wygląd:** symbol rodzaju w ramce w kolorze pochodzenia. Symbol bliżej niż 10 px od kropki wydarzenia lub od
  znacznika wspólnego wydarzenia odsuwa się o 11 px w bok. Bliskie symbole grupują się jak w wierszu historii,
  z plakietką liczby. Poniżej 1,5 px na rok (długa oś na telefonie) linia ma jeden symbol ze wszystkimi wydarzeniami.
- **Szczegóły:** najechanie pokazuje wiersz na wydarzenie z miejscem, a przy znalezisku źródło. Kliknięcie na
  komputerze otwiera kartę osoby na wierszu wydarzenia. Na telefonie i ekranie dotykowym dolny arkusz z wydarzeniami
  i **Otwórz w karcie osoby ›**.
- **Domyślnie:** wyłączone. Opcja obowiązuje dla drzewa i jest zapamiętana ([A6.3.2](#A6.3.2)). Filtr rodzajów
  dotyczy także jej.
- **Granice:** gdy w Ustawieniach są wyłączone **Historia miejsca** i **Ze źródeł badania**, opcji nie da się
  włączyć. Bez historii lokalnej na osi opcja napisze „Na osi nie ma historii lokalnej.” Symbole są tylko na ekranie;
  druk i plakat ich nie rysują. Klawiatura do nich nie dochodzi (Tab).
- **Obsługa:** aplikacja: **Historia ▾** → **Historia lokalna na liniach życia**
- **Obowiązuje od:** aplikacja 3.31.0

<!-- zdroj: app:967b6b97 src/history.ts computeTimelineHistory (place/local → čáry, rok příchodu moved, year2, source) · src/timeline.ts layoutTimelineLocal, timelineLocalX (LOCAL_CLEAR_PX 10, LOCAL_STEP_PX 11), LOCAL_DENSE_PX_PER_YEAR 1.5, timelineLocalOptionState (off/none), timelineHistoryRow (filtr druhů i na čáry) · src/timeline-chart.ts localSvg (jen screen, tl-loc-box, tl-loc-period, title se zdrojem LOCAL_SOURCE_MAX 60, role img mimo Tab) · src/ui/timeline-history-ui.ts openTimelineHistory, showTimelineLocalSheet · src/settings.ts TimelineHistoryOptions.local (výchozí false) · strings.ts history.timelineOptLocal, timelineOptLocalHint, timelineOptLocalOff, timelineOptLocalNone, timelineLocalAria, timelineLocalSource, openInCard · dirigent:spec/121 K2.1–K2.3 -->

<a id="A6.3.4"></a>
### A6.3.4 Szczegóły osoby na osi, przybliżenie i linia czasu

Kliknięcie w pasek życia, imię lub kropkę wydarzenia otwiera szczegóły osoby wprost na osi czasu, zamiast przesuwać
centrum. Lata osi można przybliżać i przesuwać, linia czasu pokazuje rok i wiek pod wskaźnikiem.

- **Szczegóły na osi:** wiersz osoby rozwija się z jej życiem w skali osi, po prawej panel (na telefonie arkusz).
  Sekcje panelu **Chronologia** (rodzina widziana od osoby: „urodził się brat …”, „zmarła matka …”; relacja przy
  wierszach innych osób, [A6.3.7](#A6.3.7)), **Rodzina** (krewni według kręgów pokrewieństwa, [A6.3.5](#A6.3.5)),
  **Historia za życia** i **Miejsca i domy**; rozwinięte sekcje pamięta urządzenie. Działania: **Strona osoby**,
  **Większe szczegóły**, **Przybliż na życie**, **Rodzina na osi**, **Ustaw w centrum**, **Pokaż w drzewie**,
  **Na mapie**, w **Więcej działań** także **Szukaj w badaniu**.
  - **Ustaw w centrum** pokazuje nad osią chip „W centrum: …” z ×; wiersz osoby w centrum zostaje przypięty pod
    linijką lat. **Rodzina na osi** pokazuje rodzinę osoby jako wybór okna ([A6.3.6](#A6.3.6));
  - **Większe szczegóły** to warstwa nad osią z portretem i znakiem linii, dom prowadzi na swoją stronę, dzieci
    „4 dzieci ›”; Escape, **← Wróć do osi** albo × przywracają oś do tych samych lat i przesunięcia.
    **Przybliż na życie** w większych szczegółach zamyka je i wraca do osi przybliżonej na życie osoby, z otwartym
    panelem i jej wierszem w zasięgu wzroku;
  - kółko (i dotyk) nad większymi szczegółami i nad panelem przewija ich zawartość; ani drzewo, ani oś się przy tym
    nie przybliżają. Większe szczegóły mają jeden pionowy pasek przewijania;
  - osoba żyjąca w chronionym widoku: „Osoba żyjąca: tylko inicjały i rok.”;
  - Escape albo × zamyka szczegóły; ↑ i ↓ przechodzą na sąsiedni wiersz, Enter albo spacja otwiera szczegóły. Strona
    osoby otwarta ze szczegółów wraca do osi w takim stanie, w jakim była.
- **Przybliżenie:** − ＋ i **Cała oś** na pasku (na telefonie pływająca kolumna), Ctrl/⌘ + kółko i ściśnięcie na
  touchpadzie wokół wskaźnika, przeciąganie po pustej powierzchni, Shift + kółko przesuwa, na telefonie dwa palce.
  Dwuklik na pasek życia albo **Przybliż na życie** przybliża na życie osoby. Klawisze + − 0 ← →. Podpowiedź
  „Powiększenie: Ctrl + kółko”. Przybliżenie zostaje przy przełączeniu widoku, nie przy przełączeniu drzewa.
- **Linia czasu:** przerywana linia pod wskaźnikiem z rokiem i wiekiem każdej osoby w nim („ok. 34” przy szacowanym
  urodzeniu, † po śmierci). Kliknięcie w linijkę lat przypina rok (najwyżej dwa, trzeci zastępuje starszy); pas
  między dwoma latami „1880 → 1914 · 34 lata”, pasek „W roku 1900 żyły 4 z 12 osób”.
- **Wycinek lat:** przeciągnięcie po linijce przez co najmniej 10 pełnych lat pokazuje tylko te lata; Escape go
  usuwa. Ruch poniżej 6 px (dotykiem 10 px) to kliknięcie.
- **Plakat:** tylko przy przybliżonej osi proponuje **Zakres osi**: **Cała oś** („Cała oś wszystkich lat;
  powiększenie na ekranie zostaje.”) albo **Tylko wycinek 1880–1914** („Tylko lata 1880–1914, wszystkie wiersze
  zakresu.”). Zaczyna za każdym razem od całej osi i się nie zapamiętuje.
- **Najechanie** na wiersz po 300 ms pokazuje kartkę osoby zamiast systemowego opisu.
- **Obsługa:** aplikacja: widok **Oś czasu**; kliknięcie w pasek życia, imię lub kropkę; pasek przybliżenia; linijka
  lat.
- **Obowiązuje od:** aplikacja 3.35.0
- **Od aplikacji 3.36.0:** sekcja **Rodzina** ([A6.3.5](#A6.3.5)) zastąpiła sekcję **Współcześni w rodzinie**
  (krewni, których życie zetknęło się z jej życiem, z **Pokaż ich na osi**). **Rodzina na osi** zamiast chipa
  „Rodzina: …” ustawia wybór okna i zakres osi **Wybór** ([A6.3.6](#A6.3.6)).
- **Od aplikacji 3.36.0:** sekcja **Historia za życia** ma tylko wydarzenia, które dotyczą osoby: z miejsc i lat,
  w których osoba żyła, jak karta osoby ([A6.3.8](#A6.3.8)); wcześniej wszystkie wydarzenia wiersza historii z lat
  życia osoby. Filtr rodzajów osi ([A6.3.2](#A6.3.2)) obowiązuje także w sekcji, filtr kraju lub regionu nie.
  Historia lokalna jest w sekcji tylko z włączoną **Historią lokalną na liniach życia** ([A6.3.3](#A6.3.3)). Gdy
  filtr rodzajów ukrywa część historii osoby, sekcja mówi „Część historii tej osoby ukrywa filtr historii na osi
  czasu; karta osoby pokazuje ją całą.”, a **Filtr historii** otwiera opcje historii osi. Wiersz **Historia** nadal
  pokazuje historię całej osi ([A6.3.1](#A6.3.1)). Przejście do Tabeli zamyka szczegóły (panel, większe szczegóły,
  arkusz na telefonie i dymek historii); po powrocie na Oś czasu szczegóły już się nie otwierają.

<!-- zdroj 3.36.0: app:b7150631, b37cbd6a src/history.ts computeTimelineDetailHistory (parents: true, axisKinds, local jen s volbou, region filtr ne) · app:e1778677 axisHidden, src/ui/timeline-detail-ui.ts:628–634 (axisFilterHides, axisFilterOpen, byParentsNote, stateNoPlace) · app:4ae6e826 (přepnutí na Tabulku zavře panel, větší detail, list a okno dějin; po návratu se neotevře) · strings.ts timeline.detail.secHist, history.axisFilterHides, history.axisFilterOpen · dirigent:spec/166 C24 -->
<!-- zdroj: app:a85c48b3 src/ui/timeline-detail-ui.ts (detail na ose, panel, oddíly pamatované zařízením, Větší detail, čipy, HOVER_DELAY 300, přišpendlený řádek) · src/ui/timeline-zoom-ui.ts (přiblížení, čára času, piny, výřez, DRAG_PX_MOUSE 6, DRAG_PX_TOUCH 10) · src/timeline.ts TIMELINE_MIN_SPAN 10 · src/ui/export-image-ui.ts Úsek osy (jen při přiblížení, nepamatuje se) · strings.ts timeline.detail.*, timeline.actions.*, timeline.chips.*, timeline.zoom.*, timeline.time.*, print range.* · CHANGELOG.cs.md 3.35.0 „Časová osa: detail osoby přímo na ose“ · dirigent:spec/128 · app:e96e1d3d src/zoom.ts STANDALONE_VIEW_SELECTOR (.tld, .tl-hover, .tl-fzoom: kolečko detailu nativně), CSS body.tl-big-on .timeline-container overflow-y hidden, runTimelineDetailAction('life') ve velkém detailu closeTimelineBigDetail + zoomTimelineToLife + revealTimelineRow · e2e/timeline-detail-scroll.spec.ts · spec 128 §4 -->
<!-- zdroj 3.36.0: app:bd9ca3dd src/ui/timeline-detail-ui.ts timelineDetailSections (secFam místo současníků), timelineDetailActions ('family' v ⋯), showFamilyOnAxis · strings.ts timeline.detail.secFam, timeline.chips (bez čipu rodiny) · CHANGELOG.cs.md 3.36.0 „Rodina osoby na časové ose“ · dirigent:spec/164 K1.1 -->

<a id="A6.3.5"></a>
### A6.3.5 Sekcja Rodzina i kręgi pokrewieństwa

Sekcja **Rodzina** w szczegółach osoby na osi ([A6.3.4](#A6.3.4)) pokazuje krewnych osoby według kręgów
pokrewieństwa, od najbliższej rodziny po wszystkich krewnych. Przy każdym krewnym jest relacja, lata i czas, który
przeżył razem z osobą.

- **Krąg:** krewny jest w kręgu według pokoleń do wspólnego przodka (w górę) i od niego w dół. Linia prosta (przodek,
  potomek) ma krąg według liczby pokoleń, linia boczna o jeden mniej. Partnerzy osoby są w kręgu 1, partnerów krewnych
  w kręgach nie ma. Krewny osiągalny dwiema drogami ma mniejszy z kręgów.

| Krąg | Co dodaje | Grupy |
|---|---|---|
| 1 | Najbliższa rodzina | Rodzice, Rodzeństwo, Partnerzy, Dzieci |
| 2 | + dziadkowie, wujowie i ciotki | Dziadkowie, Wujowie i ciotki, Bratankowie i siostrzenice, Wnuki |
| 3 | + kuzyni | Pradziadkowie, Dziadkowie stryjeczni i cioteczni, Kuzyni, Wnukowie rodzeństwa, Prawnuki |
| 4 | + kuzyni rodziców | Prapradziadkowie, Pradziadkowie stryjeczni, Kuzyni rodziców, Dzieci kuzynów, Prawnuki rodzeństwa, Praprawnuki |
| **wszyscy** | Wszyscy krewni | dodatkowo Pozostali krewni |

- Krąg zawiera też wszystkie mniejsze kręgi. Krok prowadzi przez rodziców i dzieci; więź ojczyma, macochy i rodzica
  zastępczego się nie liczy. Przez osobę zastępczą krok przechodzi, w wyniku osoby zastępczej nie ma. W grupie są
  krewni według urodzenia.
- **Obsługa kręgu:** „Krąg − {n} +” i to, co krąg dodaje; krąg, który nikogo nie dodaje, ma „· nikt więcej”.
  − w kręgu 1 i + przy wszystkich krewnych nie działają. Szczegóły zaczynają od kręgu 1; ostatnio wybrany krąg
  obowiązuje do zamknięcia okna. Wiersze, które + dodaje, są na chwilę wyróżnione.
- **Własne osie:** gdy wyborem okna jest rodzina tej samej osoby z własnymi osiami ([A6.6.5](#A6.6.5)), sekcja
  pokazuje ją: „własny” i regułę słowami, grupę **Partnerzy krewnych** przy **+ małżonkowie**. − z własnych osi
  przechodzi na największy krąg, który się w nich cały mieści, + na najmniejszy krąg, który je całe obejmuje.
- **Wiersz krewnego:** relacja z osobą (mąż lub żona w małżeństwie, w przeciwnym razie partner lub partnerka), imię
  z odnośnikiem, lata i wspólny czas ([A6.3.6](#A6.3.6)); „~” przy szacowanym urodzeniu. Osoba żyjąca w chronionym
  widoku ma tylko inicjały, bez lat i wspólnego czasu.
- Grupa pokazuje 12 krewnych, potem „i {n} więcej ›” dodaje kolejnych 50.
- **Działania:** **Edytuj…** otwiera okno **Edytuj rodzinę** ([A6.6.5](#A6.6.5)), **Zastosuj** pokazuje wynik na
  osi. **Pokaż na osi** pokazuje rodzinę w wybranym kręgu na osi ([A6.3.6](#A6.3.6)). **Zapisz jako listę…** otwiera
  nową listę z regułą **Rodzina osoby** ([A11.6](A11-lists-of-people.md#A11.6)).
- **Granice:** osoba bez krewnych w drzewie ma tylko „Brak krewnych w drzewie.” bez sterowania. W drzewie tylko do
  odczytu nie ma **Edytuj…**; w drzewie, którego listy są tylko do odczytu, nie ma **Zapisz jako listę…**.
- **Obsługa:** aplikacja: widok **Oś czasu** → szczegóły osoby → sekcja **Rodzina**.
- **Obowiązuje od:** aplikacja 3.36.0

<!-- zdroj: app:bd9ca3dd src/lineage.ts kinRingOf (a > 0 && b > 0 ? a + b − 1 : a + b), kinRings (descentChildren, ancestorGenerations 'both', zástupné projde, menší kruh vyhraje), ringSet (osoba + kruhy ≤ n; 'all' pokrevní + partneři osoby), ringGroupKey, groupByRing (pořadí podle narození), stepRing (− z vlastních os největší kruh uvnitř, + nejmenší, který obsáhne) · src/ui/timeline-detail-ui.ts familyHtml (famNone bez ovládání, ringStepperHtml nobody, Upravit… ne isReadOnly, Uložit jako seznam… ne listsReadOnly), familySelOf (výběr okna téže osoby, jinak detailRing výchozí 1), familyRowHtml (shielded bez let), FAM_SHOWN 12, FAM_MORE 50, NEW_RING_MS 1600 · src/chronology-kin.ts familyRelTerm, partnerTerm · strings.ts timeline.detail.secFam, famShow, famSave, famNone, famMore, famGroups.*, timeline.ring.*, selection.edit · app:640827fa · CHANGELOG.cs.md 3.36.0 „Rodina osoby na časové ose“ · dirigent:spec/164 K1.1, K1.3 -->

<a id="A6.3.6"></a>
### A6.3.6 Rodzina osoby na osi i wspólny czas

**Pokaż na osi** w sekcji **Rodzina** i **Rodzina na osi** w **Więcej działań** szczegółów ustawiają wybór okna
**Rodzina: {osoba}** ([A6.6.5](#A6.6.5)) i zakres osi **Wybór**. Oś pokazuje wtedy rodzinę tak, by było widać, co
przeżyła razem z osobą.

- **Krąg:** **Pokaż na osi** bierze krąg albo własne osie sekcji, **Rodzina na osi** krąg 1.
- **Oś z rodziną osoby:** obowiązuje, gdy wyborem okna jest rodzina osoby i zakres osi **Wybór**, albo gdy oś wybór
  tylko wyróżnia (**Ten widok**, **Całe drzewo**):
  - wiersz osoby jest przypięty na górze;
  - pasek życia każdego krewnego jest blady, pełny tylko w latach wspólnych z osobą; obok niego stoi krótka notka
    z relacją i wspólnym czasem („ojciec · razem 42 lata”), na telefonie pod imieniem;
  - przez całą oś biegną przerywane linie urodzenia i zgonu osoby, na linijce lat „* 1850” i „† 1920” (linii zgonu
    nie ma przy osobie żyjącej i przy osobie bez daty zgonu);
  - osoby rodziny bez roku urodzenia mają wiersze na końcu, według imienia, bez paska, z „rok urodzenia nieznany”;
  - najechanie na wiersz pokazuje „{relacja} · {imię}: {wspólny czas}”.
- **Wspólny czas** liczy się z dat urodzenia i zgonu; zasady obowiązują w tej kolejności:

| Przypadek | W sekcji Rodzina | Notka na osi |
|---|---|---|
| życia się nie pokrywają | nie spotkali się | nie spotkali się |
| oboje żyją | żyją oboje | żyją oboje |
| zgon jednego nie jest znany (życie kończy się ostatnim zapisem) | razem co najmniej N lat | razem co najmniej N lat |
| krewny urodził się i zmarł za życia osoby | razem N lat | razem N lat |
| krewny urodził się za życia osoby | urodził(a) się, gdy miał(a) N lat | * gdy miał(a) N |
| krewny zmarł za życia osoby, urodził się przed nią | zmarł(a), gdy miał(a) N lat | † gdy miał(a) N |
| w przeciwnym razie (krewny żył przed osobą i po niej) | razem N lat | razem N lat |

- N to wiek osoby albo długość wspólnych lat w pełnych latach. Urodzenie w pierwszym roku osoby: „urodził(a) się
  w roku jego/jej urodzenia”, zgon w nim: „zmarł(a) w roku jego/jej urodzenia”. „~” przed liczbą: urodzenie jednego
  z nich jest szacowane. Przy nieznanym zgonie i wspólnym czasie poniżej 1 roku podaje się, kiedy krewny się urodził.
- Bez roku urodzenia jednego z nich i przy osobie żyjącej w chronionym widoku wspólnego czasu się nie podaje.
- **Krąg na pasku:** od szerokości okna 1024 px na pasku osi obok przełącznika zakresu stoi krąg − / + rodziny i ×.
  − i + na pasku i w sekcji **Rodzina** to jeden stan; zmianę ogłasza czytnik ekranu („Rodzina: {osoba} · krąg 2 ·
  17 osób”).
- **× Wyczyść wybór Rodzina: {osoba}** przywraca wybór i zakres osi, które obowiązywały przed **Pokaż na osi**; gdy
  ich nie ma (wybór zapamiętany albo wybrany gdzie indziej), czyści wybór.
- **Granice:** notki, blade paski oraz linie urodzenia i zgonu są tylko na ekranie, plakat i druk ich nie rysują.
  Usunięcie osoby, której rodzina jest wyborem, przywraca osi zakres sprzed **Pokaż na osi**.
- **Obsługa:** aplikacja: szczegóły osoby na osi → sekcja **Rodzina** → **Pokaż na osi**; **Więcej działań** (⋯, na
  telefonie arkusz szczegółów) → **Rodzina na osi**; pasek osi: krąg − / +, ×.
- **Obowiązuje od:** aplikacja 3.36.0

<!-- zdroj: app:bd9ca3dd src/ui/timeline-detail-ui.ts timelineFamilyShared, showFamilyOnAxis (výběr okna family, rozsah 'sel', familyBack pro ×, scrollTop 0), runTimelineDetailAction 'family' → kruh 1, timelineDetailActions, clearFamilySelection, timelineFamilyGoneScope, timelineRingShown (≥ 1024 px, rozsah sel), renderTimelineRing (živé oznámení), sharedText, sharedShort · src/timeline.ts sharedTime (pořadí pravidel), sharedSpanOf (bez roku narození nebo chráněná žijící → null, unknownEnd poslední záznam) · src/timeline-chart.ts, src/renderer.ts (osoba nahoře, bledá čára mimo společná léta, poznámka u čáry, na telefonu pod jménem, čáry narození a úmrtí s popisky na pravítku, řádky bez roku narození na konci, jen obrazovka) · src/ui/timeline-scope-ui.ts tl-ring · app:1631a97d (smazaná osoba → rozsah předtím) · strings.ts timeline.shared.*, timeline.noBirth, timeline.actions.family, scope.clearFamily, clearFamilyTitle · app:640827fa · dirigent:spec/164 K1.3, §3, §4, O3, O4 -->

<a id="A6.3.7"></a>
### A6.3.7 Relacja z osobą w chronologii

Wiersz chronologii o innej osobie podaje, kim ta osoba jest dla osoby, której życie chronologia opisuje: „Urodził się
syn Josef Horák”, „Zmarła córka Marie Horáková (2 lata)”, „Ślub – żona Anna Vlková”.

- **Gdzie:** chronologia w szczegółach osoby na osi ([A6.3.4](#A6.3.4)), **Oś czasu życia** na karcie osoby i na
  stronie osoby ([A7.6](A7-book-pages-and-export.md#A7.6)), zapisane strony rodzinne i księga.
- **Relacja:** dziecko, rodzic i partner z danych osoby; partner ze ślubu (także rozwiedziony) to mąż lub żona,
  ze związku bez ślubu partner lub partnerka. Pozostali krewni mają te same słowa co sekcja **Rodzina**
  ([A6.3.5](#A6.3.5)). Relacja stoi przygaszona tuż przed imieniem.
- **Czasownik** odpowiada płci drugiej osoby („Urodził się syn”, „Urodziła się córka”, przy niepodanej płci
  „Urodziło się dziecko”), imię się nie odmienia.
- **Takie same imiona:** dwie osoby o tym samym wyświetlanym imieniu w jednej chronologii mają za imieniem rok
  urodzenia („(* 1873)”); przy zgonie dziecka także wiek („(* 1873, 2 lata)”, w przeciwnym razie „(2 lata)”). Osoba
  żyjąca w chronionym widoku nie ma roku ani wieku.
- **Udział w cudzym wydarzeniu** (chrzestny, świadek, [A10.5](A10-shared-events.md#A10.5)) podaje relację tylko przy
  krewnych; osoba, która krewną nie jest, ma tylko imię.
- **Związek bez ślubu:** początek związku, który nigdy nie był małżeństwem, jest początkiem związku, nie ślubem:
  własny wiersz „Początek związku – partnerka Anna Vlková” (bez znanego partnera „Początek związku”), wiersz
  o krewnym „Związała się córka Marie Horáková”. Jego koniec to rozstanie.
- **Obsługa:** bez ustawień; obowiązuje w języku aplikacji.
- **Obowiązuje od:** aplikacja 3.36.0
- **Od aplikacji 3.37.0:** wiek krewnego przy zgonie z niepewną datą to „(ok. 28)”, jak na stronach rodu; gdy daty
  wieku nie dają („>1880”), żaden.

<!-- zdroj 3.37.0: app:c4756970 src/chronology-kin.ts (ageReached, card.ageAbout místo ageBetween) -->
<!-- zdroj: app:bec70eaa, 043aa3cf, d5146892 src/chronology-kin.ts kinWordFor (dítě, rodič, partnerTerm: married/divorced → manžel/manželka, jinak partner; ostatní findRelationship), familyRelTerm, twinNames, afterName (kinTwin, kinAge, shielded bez roku a věku), kinPointHtml, kinCoupleEventHtml, kinNamesHtml (vztah jen u příbuzných), fillKin (span.ev-rel, nezlomitelná mezera) · strings.ts personModal.kinBorn, kinDied, kinDiedBuried, kinBuried, kinMarried, kinDivorced, kinParted, kinAge, kinTwin, lifelineMarried, sectionLifeline · CHANGELOG.cs.md 3.36.0 „Vztah v chronologii“ · app:640827fa · dirigent:spec/164 §12, K1.7 -->
<!-- zdroj: app:82793dbc src/chronology-kin.ts:236 (unmarried → kinPartnered), :241 (lifelinePartnership, lifelinePartnershipUnknown) · strings.ts personModal.kinPartnered, lifelinePartnership, lifelinePartnershipUnknown · dirigent:spec/166 D2 -->

<a id="A6.3.8"></a>
### A6.3.8 Historia za życia osoby

Historia za życia to wydarzenia historyczne, które dotyczą osoby: wydarzenia miejsc, w których osoba żyła, z lat,
w których tam żyła. Ta sama reguła wybiera historię w karcie osoby, w szczegółach osoby na Osi czasu, na stronie
osoby, w księdze, na stronach rodu i w prezencie.

- **Miejsca osoby:** miejsca danych osoby z rokiem: urodzenie, zgon, śluby, rozwody, własne wydarzenia osoby
  i wydarzenia jej związków. Miejsce obrzędu albo dokumentu się nie liczy: **Chrzest**, **Bierzmowanie**,
  **Pierwsza Komunia Święta**, **Bar micwa**, **Bat micwa**, **Święcenia**, **Pochówek**, **Kremacja**, **Testament**,
  **Postępowanie spadkowe**, **Chrzestny** i **Świadek ślubu**, od aplikacji 3.40.0 także **Ekshumacja**. Osobie bez
  urodzenia urodzenie zastępuje pierwszy chrzest: z miejscem urodzenia, gdy jest zapisane, w przeciwnym razie
  z miejscem chrztu.
- **Lata w miejscu:** od 5 lat przed pierwszą daną w miejscu do 5 lat po ostatniej, najwcześniej od 1600 roku
  i najpóźniej do bieżącego roku. Okres (miejsce zamieszkania od–do) liczy się do swojego ostatniego roku. Osoba może
  w jednym roku żyć w dwóch miejscach.
  - Z rokiem zgonu najpóźniej do roku zgonu; miejsce zgonu obowiązuje więc do końca życia.
  - Osoba bez zgonu (bez daty i bez znaku **Nie żyje**), której ostatnia dana jest z ostatnich 30 lat, żyje
    w miejscu ostatnich danych do bieżącego roku.
  - W regionie lub kraju lata liczą się ze wszystkich jego miejsc, tylko w latach, gdy miejsce należało do regionu;
    przeprowadzka wewnątrz regionu ich nie przerywa.
- **Lata życia:** od roku urodzenia (bez niego od pierwszej danej) do roku zgonu. Osoba ze znakiem **Nie żyje** bez
  daty zgonu żyje do ostatniej danej. Osoba bez zgonu żyje do bieżącego roku, gdy jej ostatnia dana jest z ostatnich
  30 lat, w przeciwnym razie do 5 lat po ostatniej danej.
- **Które wydarzenia:** wydarzenie regionu lub kraju według lat w regionie; historia miejsca według lat w miejscu;
  znaleziska ze źródeł badania według lat w miejscu i w jego regionach. Przy okresie wystarczy jeden wspólny rok.
  Zawsze tylko w latach życia osoby. Każde wydarzenie jest przy osobie raz.
- **Miejsca rodziców:** osoba bez własnego miejsca z rokiem dostaje historię według miejsc rodziców (nie dziadków),
  przy każdym rodzicu do końca jego życia i tylko w latach życia osoby. Karta i szczegóły na osi mówią to zdaniem
  „Ta osoba nie ma w danych miejsca z rokiem; historia według miejsc rodziców.”; strona osoby i księga mają przy
  każdym wydarzeniu „według miejsc rodziców”.
- **Bez miejsc:** gdy miejsca z rokiem nie ma ani osoba, ani rodzice, karta, szczegóły na osi, strona osoby i księga
  (pod osią czasu osoby) mówią tylko „Ani ta osoba, ani jej rodzice nie mają w danych miejsca z rokiem; historii
  według miejsc nie da się wybrać.”
- **Gdzie:**
  - karta osoby i sekcja **Historia za życia** w szczegółach osoby na Osi czasu ([A6.3.4](#A6.3.4));
  - strona osoby ([A7.6](A7-book-pages-and-export.md#A7.6)) i księga z częścią **Epoka (historia)**
    ([A7.4](A7-book-pages-and-export.md#A7.4)); księga daje przy osobie najwyżej 3 wydarzenia, przy pełnej
    szczegółowości 6;
  - każda strona osoby na stronach rodu, z włączoną grupą **Historia** w wierszu **Strony osób**
    ([A7.5](A7-book-pages-and-export.md#A7.5));
  - strony i księga prezentu ([A7.9.3](A7-book-pages-and-export.md#A7.9.3));
  - oś czasu rodu: wydarzenia miejsc i lat członków rodu oraz ich żon i mężów
    ([A7.5.1](A7-book-pages-and-export.md#A7.5.1)).
- **Granice:**
  - wiersz historii przez całą oś ([A6.3.1](#A6.3.1)) i oś czasu rodu nie biorą miejsc rodziców;
  - chroniona osoba żyjąca nie ma w wyniku historii według miejsc rodziców ani zdania bez miejsc; prezent nie daje
    jej żadnej historii. Na osi czasu rodu się nie liczy ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Obsługa:** aplikacja: Ustawienia **Historia na osi czasu życia**; Oś czasu → szczegóły osoby → **Historia za
  życia**; okno księgi, część **Epoka (historia)**; okno stron, wiersz **Strony osób**, grupa **Historia**.
- **Obowiązuje od:** aplikacja 3.36.0

<!-- zdroj: app:b7150631, b37cbd6a, 236607e3, 3b9f2791, d45046d1, 1a84d85b (ověřeno na cc8fc500) · src/history.ts residencePoints (RESIDENCE_KINDS, první křest za narození), LIVED_MARGIN 5, PRESENT_YEARS 30, HISTORY_EARLIEST_YEAR 1600, lifeEndYear, livedSpan, placesInYear, personLived (kraj ze všech míst v letech vazby), livedYearOf (jen v lo–hi), parentResidences (jen rodiče, každý do konce svého života), lifeBounds (lo = narození ?? první údaj), computePersonHistory (každá událost jednou), computeTimelineHistory, computeTimelineDetailHistory · src/events.ts:146 NOT_RESIDENCE_EVENT_TYPES · src/person-page.ts:772 (parents jen mimo chráněnou žijící), historyNoPlace · src/book-blocks.ts:629 historyMax 3 / 6 · src/ui/history-card-ui.ts:323 · src/ui/timeline-detail-ui.ts:631–634 · src/rod-timeline.ts buildRodTimeline (členové a manželé, bez rodičů, chráněná osoba se nepočítá) · strings.ts history.byParents, byParentsNote, stateNoPlace, timeline.detail.secHist, eventTypes.* · CHANGELOG.cs.md 3.36.0 „Dějiny za života“ · dirigent:spec/166 K2.6, N8, N9, D7 -->
<!-- zdroj 3.40.0: app:ed9c045b src/events.ts NOT_RESIDENCE_EVENT_TYPES (+exhumation), src/ui/table-view/table-events.ts lifeCategory (exhumation → death) · CHANGELOG.cs.md 3.40.0 „Exhumace“ (místo není místem pobytu) -->

<a id="A6.3.9"></a>
### A6.3.9 Kolumna imion i nazwisk

Kolumna imion i nazwisk na lewo od osi jest tak szeroka, jak potrzebują imiona i nazwiska. Aplikacja mierzy je przed
każdym rysowaniem w czcionce osi; gdy czcionka dopiero się wczytuje, po jej wczytaniu oblicza kolumnę ponownie. Do
aplikacji 3.37.0 kolumna miała stałą szerokość (160 px, na telefonie 96 px), a długie imiona i nazwiska ucinała.

- **Układ:** wszystkie wiersze mają w jednym rysowaniu tę samą wysokość.
  - na komputerze imię i nazwisko oraz lata stoją w jednym wierszu, lata jako kolumna po prawej, gdy tak zmieszczą się
    w całości wszystkie imiona i nazwiska;
  - w przeciwnym razie każde imię i nazwisko ma swój wiersz, a pod nim małym pismem lata. Na telefonie lata są pod
    imieniem i nazwiskiem zawsze; przy rodzinie osoby na osi stoi tam zamiast lat relacja i wspólny czas
    ([A6.3.6](#A6.3.6));
  - lata: „1705–1760”, osoba żyjąca „1950–”, nieznany koniec „1705–?”, bez roku urodzenia „† 1709”.
- **Szerokość kolumny:** na komputerze od 160 px do ćwierci szerokości osi, przy czym ta górna granica wynosi zawsze
  od 220 do 300 px; na telefonie od 96 px do jednej trzeciej szerokości osi; w druku od 160 do 300 px. Szczegóły osoby zabierają
  swój panel przed pomiarem.
- **Skracanie:** imię i nazwisko, które nie mieści się w kolumnie, skraca się w tej kolejności:
  1. bez tytułów;
  2. pierwsze imię w całości, kolejne jako inicjały („Josef V. Horák”);
  3. wszystkie imiona jako inicjały („J. V. Horák”);
  4. dwa wiersze: imiona nad nazwiskiem, potem pierwsze imię z inicjałami nad nazwiskiem, potem nazwisko złamane po
     łączniku („Horáková-” / „Vlková”), na koniec inicjały nad nazwiskiem.

  Nazwisko się nie skraca i łamie się tylko po łączniku. Wielokropek „…” pojawia się tylko tam, gdzie nie mieści się
  żadna forma. Dwa wiersze imię i nazwisko dostaje tylko wtedy, gdy nie mieści się w jednym wierszu nawet skrócone;
  wiersze całej osi są wtedy wyższe.
- **To samo skrócenie:** dwie osoby, których imiona i nazwiska skróciłyby się do tej samej formy, zachowują imiona
  w całości (w jednym wierszu albo nad nazwiskiem).
- **Notka pod imieniem i nazwiskiem:** relacja i wspólny czas na telefonie nie poszerzają kolumny; co się nie mieści,
  kończy się wielokropkiem. Lata pod imieniem i nazwiskiem kolumnę poszerzają.
- **Otwarty wiersz:** w szczegółach na osi ([A6.3.4](#A6.3.4)) imię i nazwisko jest całe, zawinięte w kolumnie,
  a wiersz jest tak wysoki, jak tego imię i nazwisko potrzebuje.
- **Przytrzymanie palca:** na ekranie dotykowym palec przytrzymany pół sekundy na imieniu i nazwisku lub na pasku
  pokazuje kartkę z całym imieniem i nazwiskiem, jak najechanie myszą. Ruch palca o więcej niż 10 px albo drugi palec
  (szczypanie) anuluje przytrzymanie. Podniesienie palca ukrywa kartkę i nie otwiera szczegółów; krótkie stuknięcie
  otwiera szczegóły jak wcześniej.
- **Plakat:** kolumna imion i nazwisk ma szerokość najdłuższego pełnego imienia i nazwiska z latami i znakiem linii,
  od 190 do 360 px; lata stoją jako kolumna po prawej. Wielokropek pojawia się dopiero powyżej 360 px. PDF w arkuszach
  ma tę samą kolumnę co obraz.
- **Druk** (druk przeglądarki, Ctrl+P): cała oś bez szczegółów, kolumna skraca się tak samo jak na ekranie.
- **Obsługa:** aplikacja: widok **Oś czasu**; na ekranie dotykowym przytrzymanie palca na imieniu i nazwisku;
  **Eksport plakatu**.
- **Obowiązuje od:** aplikacja 3.37.0

<!-- zdroj: app:e28aa5cb, fd34000e, 9acab771 src/timeline-names.ts timelineLabelBounds (print 160–300, narrow 96–w/3, jinak 160–min(300, max(220, w/4))), labelYears, nameVariants, twoLineVariants, surnameBreaks, planTimelineLabels (line/under/two, rowH 30/28, 44/40, stejný tvar → celé křestní jméno, ellipsize jen když nic nesedí, poznámka spec 164 sloupec nerozšiřuje), posterLabelW (190–360) · src/renderer.ts timelineNameMeasure, timelineFontsPending, beforeprint timelinePrinting · src/timeline-chart.ts timelineRowSub, plakát labelYears vpravo · src/ui/export-image-ui.ts timelinePosterGeometry(model, meta, branches) · src/ui/timeline-detail-ui.ts wireTimelineHold (HOLD_MS 500, HOLD_MOVE_PX 10, druhý prst, swallow click), timelineOpenRow labelW · v3.36.0 renderer LABEL_W 96/160 · CHANGELOG.cs.md 3.37.0 -->

<a id="A6.4"></a>
## A6.4 Wachlarz

Wachlarz pokazuje przodków osoby w centrum w wycinkach koła, pokolenie po pokoleniu.

- **Kształt:** **Półkole** · **Pełne koło** · **Dwustronny** (przodkowie i potomkowie).
- **Pokolenia** przodków 3–10, domyślnie 5. W kształcie Dwustronny **Potomkowie** 1–5, domyślnie 3.
  - **Aplikacja nowsza niż 3.41.0:** wybór sięga od 3 do najdalszego znanego przodka osoby w centrum, a za nim jest
    **Wszystkie**. **Wszystkie** zależy od osoby w środku: po wyśrodkowaniu innej pokazuje wszystkie jej pokolenia.
    Wybrana liczba zostaje, nawet gdy nowa osoba tylu pokoleń nie ma; zewnętrzne kręgi są wtedy puste. Wydruk i plakat
    mają tyle pokoleń co ekran, wachlarz w prezencie wszystkie ([A7.9](A7-book-pages-and-export.md#A7.9)), wachlarz na
    stronach rodzinnych najwyżej 10 ([A7.4.3](A7-book-pages-and-export.md#A7.4.3)).
- Numeracja przodków: 1 to osoba w centrum, ojciec osoby n ma numer 2n, matka 2n+1. Linia ojca jest po lewej.
  Numery przy wycinkach włącza ustawienie **Wachlarz** „Wyświetlanie numerów Kekulégo (ahnentafel) przodków”
  (domyślnie wyłączone).
- Rodzice to pierwsi dwoje zapisanych rodziców osoby. Relacja, która nie jest biologiczna (adopcja, przybrany
  rodzic, rodzic zastępczy), jest przy wycinku oznaczona.
- Przodek, który pojawia się w wachlarzu drugi raz, jest rysowany ponownie, ale dalej się nie rozwija; legenda
  **↻ powtarza się (implex)**. Opcja **Pokaż pierwsze wystąpienie** przeskakuje do jego pierwszego miejsca.
- Potomkowie (kształt Dwustronny): związki w kolejności ślubów (data ślubu, potem kolejność w danych), dzieci według
  urodzenia. Nieznany partner zbiera dzieci bez drugiego rodzica. Związek bez dzieci jest widoczny tylko przy osobie
  w centrum.
- **Kolory:** **Płeć** · **Linie** (cztery linie dziadków: ojciec ojca, matka ojca, ojciec matki, matka matki) ·
  **Rody** ([A4](A4-surnames-and-families.md)).
  - **Od aplikacji 3.30.0:** **Linie** w kolorach **Oznaczenia linii** ([A6.1.5](#A6.1.5)): strona ojca niebieska
    (ojciec ojca niebieski, matka ojca niebieskozielona), strona matki różowa (ojciec matki różowy, matka matki
    malinowa), rodzice w delikatnym odcieniu swojej strony, potomkowie w kształcie Dwustronny ochrowi. Do 3.29.0 inne
    odcienie.
  - **Od aplikacji 3.30.0:** **Rody** barwią według strony wachlarza, z legendą według stron i wyróżnieniem rodu
    ([A6.4.1](#A6.4.1)).
- **Osoba wyjściowa** wraca wachlarzem do osoby, od której się zaczęło.
- **Obowiązuje od:** wachlarz aplikacja 1.8.0; nowy wachlarz z kształtami, kolorami i implexem aplikacja 3.20.0
- **Od aplikacji 3.27.0:** związek bez daty ślubu jest ustawiany według najpóźniejszej możliwej daty ślubu:
  wcześniejszej z końca związku (rozwodu) i urodzenia pierwszego dziecka związku. Ślub „przed 1982” stoi przed ślubem
  w roku 1982. Związek bez tych dat idzie za pozostałymi. Tę samą kolejność mają partnerzy obok osoby i oznaczenia
  kolejności małżeństw („1. ∞”) na kartach.
- **Od aplikacji 3.33.0:** osoba z ręczną kolejnością małżeństw ma partnerów i numery małżeństw w tej kolejności,
  także w wachlarzu w kształcie **Dwustronny** ([A6.1.7](#A6.1.7)).
- **Od aplikacji 3.34.0:** wachlarz przybliża się (kółko, gest dwoma palcami, **＋**) do 6 pokoleń najwyżej 8×.
  Wachlarz z przodkami w głębszym pokoleniu przybliża się dalej, aż najwęższy wycinek osoby zmieści jeden wiersz
  imienia najmniejszą czcionką (na telefonie 10 px): na telefonie da się więc przeczytać także imiona w zewnętrznym
  kręgu 10 pokoleń. Podwójne stuknięcie przybliża dalej 2,5×. Wachlarze na stronach osób i w zapisanych stronach
  mają tę samą granicę.
- **Od aplikacji 3.35.0:** kliknięcie w wycinek osoby otwiera menu osoby (myszą przy kursorze jak prawy przycisk, na
  ekranie dotykowym i telefonie dolny arkusz): pierwsze jest **Wyśrodkuj ponownie** (Enter), potem **Szczegóły
  osoby**, **Strona osoby** i dalsze. Nagłówek menu podaje pokrewieństwo z osobą centralną, lata i numer przodka.
  Kliknięcie w środek otwiera menu osoby centralnej z „Wstecz: {imię}” na pierwszym miejscu, gdy jest dokąd wrócić.
  Ani dwuklik, ani przeciąganie menu nie otwiera; Esc albo kliknięcie obok je zamyka. Enter na wycinku z klawiatury
  wyśrodkowuje od razu. Do 3.34.0 kliknięcie wyśrodkowywało od razu.
- **Od aplikacji 3.36.0:** menu wycinka ma **Wybierz ›** z tymi samymi wierszami co menu osoby w drzewie (rody,
  przodkowie, potomkowie, **Rodzinę**, [A6.6](#A6.6)); na komputerze jako podmenu, na telefonie jako druga strona
  arkusza. Etykiety wycinków mają szacowany rok krótko („~1880”, „<1798”), całą datę słowami („ok. 1880”).

<!-- zdroj 3.36.0: app:c60ef36f src/ui/fan-view.ts (menuSub Vybrat, řádky nabídky osoby ve stromu, flyout / druhá stránka listu) · app:c638b6a2 src/fan-labels.ts · strings.ts fan.menuSub · dirigent:spec/166 N7, C18 -->
<!-- zdroj: app:d7cbf1b1 src/ui/fan-view.ts tap → openMenu (context/sheet), menu: recenter (Enter), back u středu, detail, page, rod, first; sub vztah · roky · číslo (spec 158 P2); stisk zavře nabídku (K1.4) · strings.ts fan.recenter, fan.backTo · CHANGELOG.cs.md 3.35.0 „Vějíř“ · dirigent:spec/158 -->
<!-- zdroj: app:16701971 src/fan-zoom.ts FAN_ZOOM_MAX 8, FAN_DOUBLE_TAP_ZOOM 2.5, fanZoomMax · src/fan-labels.ts fanNameZoomPpu (FAN_ZOOM_FIXED_GENERATIONS, nejhlubší generace s osobou, min písmo fanScreenSizes) · src/ui/fan-view.ts setBounds(b, namePpu) · src/person-page.ts data-fan-zoom-ppu · e2e/fan-zoom-cap.spec.ts · CHANGELOG.md 3.34.0 „Fan“ -->
<!-- zdroj: app:src/fan-chart.ts FAN_MIN_GENERATIONS, FAN_MAX_GENERATIONS, FAN_DEFAULT_GENERATIONS, parentSlots, repeatOf · strings.ts fan.shapeHalf, fan.shapeFull, fan.shapeTwo, fan.colorGender, fan.colorLine, fan.colorRod, fan.legendRepeats, fan.originPerson, fan.showFirst, fanChart.kekuleHint · settings fanKekule (výchozí false) · spec 029 · CHANGELOG.cs.md 3.20.0 · 3.30.0: app:cecd72a4 src/fan-colors.ts LINE_HUE [258, 232, 352, 5], PARENT_LINE_HUE, DESCENDANT_LINE_HUE 82, parentLineColor, descLineColor (dřív 50/95/215/320, rodiče 70/250, potomci 150) · 3.27.0: app:ad1ca16c src/marriage-order.ts marriageKey (BOUND 0.5, qualifier „<“; bez sňatku min(endDate, narození dětí)), marriageDates, compareMarriages, marriagesInOrder (partneři vedle osoby, značka „1. ∞“) · src/fan-chart.ts familiesOf · CHANGELOG.cs.md 3.27.0 · dirigent:prace/1109-app-tester-vlna1 (T50, T13) -->

<a id="A6.4.1"></a>
### A6.4.1 Kolory rodów i wyróżnienie rodu

W kolorach **Rody** każdy ród w wachlarzu ma własny kolor, a kolor mówi, po której stronie wachlarza ród jest: strona
ojca zimne odcienie niebieskiego i zielonego, strona matki ciepłe różowe i pomarańczowe, potomkowie (kształt
Dwustronny) ochrowe.

- **Strona rodu:** ród osoby w centrum należy do strony ojca. Ród, który jest w wachlarzu tylko wśród potomków, należy
  do potomków. Pozostałe rody należą do strony, po której są najbliżej centrum (w najniższym pierścieniu); przy
  remisie do strony ojca.
- **Kolejność rodów:** według liczby wycinków w wachlarzu (powtórzona osoba liczy się za każdym razem), potem według
  wielkości w drzewie. Pierwszych dziesięć rodów z co najmniej dwoma wycinkami i ród osoby w centrum ma odcień
  wyrazisty, pozostałe przygaszony.
- **Szare** są tylko osoby bez rodu, nieznane osoby (?) i puste miejsca (+). Każdy ród w wachlarzu ma kolor.
- **Sąsiedzi:** gdy odcienie strony się skończą, powtarzają się, ale nigdy na sąsiednich wycinkach (obok siebie, przez
  pokolenie ani przez szew pełnego koła), a nowo przydzielony odcień ani o jeden wycinek dalej. Odcień innej strony
  ród bierze tylko wtedy, gdy żaden własny nie jest dość odmienny.
- **Pamięć kolorów:** okno pamięta odcień każdego rodu, także rodu, którego teraz nie widać. Po zmianie centrum i po
  powrocie do wcześniejszego centrum rody mają te same kolory. Zapamiętany odcień ustępuje tylko sąsiadowi z tym samym
  odcieniem, więc po powrocie ten sam odcień może się pojawić o jeden wycinek dalej. Nowy ród dostaje najpierw
  odcień, którego żaden ród nie pamięta. Pamięć znika po wyjściu z widoku lub z drzewa; kolejne okno
  ([A6.8](#A6.8)) przejmuje ją od okna głównego.
- **Legenda:** grupy **Strona ojca**, **Strona matki** i **Potomkowie**; w każdej najpierw ród osoby w centrum
  („· środek”), potem rody według liczby osób w wachlarzu („7×”). W części głównej jest najwyżej dwadzieścia rodów
  z co najmniej dwoma wycinkami i ród osoby w centrum.
  - **Pozostałe · N rodów** zwija mniejsze rody do jednego wiersza z dwubarwną próbką i liczbą osób (osoby bez rodu
    liczą się tutaj). Rozwinięty pokazuje mniejsze rody w ich kolorach, według liczby i nazwy. Rozwinięcie jest
    zapamiętane na urządzeniu.
  - **bez rodu** jest wewnątrz **Pozostałe**, a gdy **Pozostałe** nie ma, osobnym wierszem.
  - Wiersze są przyciskami w jednym przystanku klawisza Tab (strzałki, Home, End). Najechanie myszą na wiersz
    wyróżnia ród jako podgląd.
- **Wyróżnienie rodu:** kliknięcie wiersza legendy lub **Wyróżnij ród {ród}** w menu wycinka wyróżnia ród drzewa
  ([A6.6](#A6.6)), tak jak w widoku Rodzina. Wycinki rodu mają przerywany obrys, pozostałe są przygaszone.
  Wyróżnienie zostaje po zmianie centrum. Usuwa je drugie kliknięcie, **Usuń wyróżnienie rodu**, × przy etykiecie
  lub Esc. Przy dopasowaniu wachlarz omija pas z etykietą wyróżnienia; powiększony widok zostaje, jak jest. Od
  aplikacji 3.31.0 wyróżniony ród jest wyborem okna ([A6.6](#A6.6)): obowiązuje też w Rodzinie i w Potomkach,
  a wyczyszczenie wyróżnienia czyści wybór okna.
- **Telefon:** dotknięcie wiersza w arkuszu legendy wyróżnia ród (albo usuwa wyróżnienie) i zamyka arkusz. Chip
  kolorów pokazuje wtedy zamiast kropek próbkę i nazwę rodu. **Tablet:** wiersze legendy mają wielkość elementu
  sterującego.
- **Obraz, plakat i druk:** wyróżnienie się przenosi (przerywany obrys, pozostałe wypełnienia jaśniejsze), podtytuł
  podaje „wyróżniony ród {ród}”, gdy narysowana jest któraś osoba rodu. Legenda plakatu jest według stron,
  wyróżniony ród pogrubiony i podkreślony. Etykiety wyróżnienia się nie drukują.
- **Granice:** wachlarz na stronie osoby ma tylko kolory płci.
- **Obsługa:** **Kolory** › **Rody**; wiersze legendy; w menu wycinka **Wyróżnij ród {ród}** / **Usuń wyróżnienie
  rodu**; × przy etykiecie; Esc.
- **Obowiązuje od:** aplikacja 3.30.0 (kolory **Rody** od aplikacji 3.20.0; do 3.29.0 kolorowo tylko dziesięć
  największych rodów, pozostałe szaro)

<!-- zdroj: app:src/fan-rod-assign.ts (strany P/M/D: rod středu P, jen potomci D, jinak nejnižší prstenec, shoda P; pořadí počet výsečí › velikost › id; FAN_ROD_MAX_STRONG 10, FAN_ROD_LEGEND_MAIN 20, tier S/T; opakování odstínů ne na sousedních výsečích ani o jednu dál, výpůjčka jiné strany) · src/fan-colors.ts paleta P/M/D světlá, tmavá, tisk, fanRodLegend, fanRodOtherSwatch (K1.7), legendOther, legendNoRod · src/ui/fan-view.ts legenda (FAN_STORAGE_KEYS.legendOtherOpen, náhled jen při (hover: hover)), setRodSelection(…, 'legend'), forgetRodColors · strings.ts fan.legendFatherSide, legendMotherSide, legendDescendants, legendOther, legendNoRod, legendCentre, colorsChipRod, menuHighlightRod, menuUnhighlightRod, posterHighlighted · app:1d9dad0f, 7231dd13 (legenda po stranách), 77282e4e (telefon, tablet), b31c74a9 (štítky se netisknou), defe20a6, 7821ea72 (vějíř mimo štítek), 1ad91795 (paleta P/M/D), a265a3cc (paměť barev při návratu, další okna) · dirigent:spec/114-vejir-barvy-rodu · test/vysledek-1119-app-vejir-rody, vysledek-1119-app-vejir-barvy-vse · CHANGELOG.cs.md 3.30.0 · 3.31.0: src/ui/rod-view.ts selectRodFromFan → setRodSelection / clearRodSelection = clearSelection (app:51ad8fd6) -->

<a id="A6.4.2"></a>
### A6.4.2 Wygląd wachlarza

Przycisk **Wygląd** na pasku wachlarza (na wąskim pasku tylko ikona) otwiera panel **Wygląd wachlarza**. Zmienia to,
jak wachlarz wygląda, nie drzewo: działa także w drzewie tylko do odczytu, przy śledzeniu badania i w zapisanej
stronie.

- **Styl:**
  - **Kolorowy** (na ekran): domyślny, rysunek jak dotąd;
  - **Pastelowy** (mniej tuszu);
  - **Dawny** (na prezent): sepia i pergamin, czcionka Strom Serif;
  - **Czarno-biały** (drukarka czarno-biała): odcienie szarości i wzory (linie, kratka, kropki, kółka, krzyżyki,
    kreski), żaden ukośny. Ukośne kreskowanie zostaje tylko powtórzonej osobie (implex).

  Każdy styl ma postać dla jasnego i ciemnego wyglądu oraz dla druku.
- **Kolory rodów** (tylko dla kolorów **Rody**, inaczej „Tylko dla kolorów według rodów.”):
  - **Wszystkie rody**: kolory jak w [A6.4.1](#A6.4.1);
  - **Główne rody**: „10 największych w wachlarzu w kolorze, pozostałe szare.” Ród osoby w centrum jest zawsze wśród
    głównych (zastępuje dziesiąty). Legenda ma szary wiersz **Pozostałe rody (N)**, podtytuł plakatu „kolory głównych
    rodów”. Kolory głównych rodów i pamięć kolorów się nie zmieniają.
- **Tekst w polach:** **Imię i lata** (domyślnie) · **Imię, daty i miejsca** (urodzenie i zgon z datą i miejscem,
  z miejsca tylko część przed pierwszym przecinkiem, na przykład „* 22.11.1888 Kessenau”; tylko tam, gdzie się
  zmieści) · **Tylko imiona i nazwiska** (nieco większym pismem). „Gdy tekst się nie mieści, jest skracany.”
- **Portrety** (domyślnie wyłączone): okrągły portret; w aplikacji 3.31.0 („W środku, u rodziców i dziadków”)
  w centrum i w pierwszych dwóch pierścieniach, od 3.32.0 w każdym pierścieniu (**Od aplikacji 3.32.0** niżej).
  Chroniona osoba żyjąca portretu nie ma. Tekst ma pierwszeństwo: portret, na który nie zostałoby
  miejsca, się nie rysuje. W trakcie wczytywania panel mówi „Wczytywanie portretów (k / n)”; „Nikt w wachlarzu nie ma
  jeszcze portretu.”
- **Trzy poziomy wyglądu:**
  - **domyślny** wygląd jest w **Ustawienia → Wachlarz** (styl, kolory rodów, tekst, portrety) i trzyma go
    urządzenie: „Każde uruchomienie zaczyna się od tego wyglądu; w panelu Wygląd można go zmienić tylko na bieżącą
    pracę.” Wachlarz, który pokazuje domyślny wygląd, od razu przejmuje zmianę w Ustawieniach;
  - **bieżący** wygląd z panelu obowiązuje do zamknięcia aplikacji; odświeżenie strony go zachowuje;
  - **wygląd wydruku** (plakat, obraz, druk) nie jest zapamiętywany ([A6.4.3](#A6.4.3)).

  Niższy poziom nigdy nie nadpisuje wyższego, tylko **Zapisz jako domyślny**.
<!-- zdroj 3.32.0: app:a938802d, bcdcab9e, f229be62 src/fan-chart.ts FAN_PORTRAIT_MIN_PX 32, portraitOf (každý prstenec předků i potomků, dPx < portraitMin → nic, fotka se pak ani nežádá; text výseče jako bez portrétu), opts.portrait jen pro výseče v pohledu, ne chráněná osoba · strings.ts fanLook.portraits, portraitsSub · CHANGELOG.cs.md 3.32.0 · dirigent:spec/118 K2.7, K2.8 -->
- **Stopka panelu:** gdy wygląd różni się od domyślnego, „Różni się od domyślnego wyglądu.” z **Zapisz jako
  domyślny** („Zapisano jako domyślny wygląd wachlarza.”) i **Przywróć domyślny**; przycisk **Wygląd** ma wtedy
  kropkę. Inaczej „Domyślny wygląd · można zmienić w Ustawieniach”; odnośnik otwiera Ustawienia przy grupie
  **Wachlarz**.
- Kolejne okno ([A6.8](#A6.8)) zaczyna od bieżącego wyglądu okna głównego i swoje zmiany trzyma tylko u siebie.
- **Telefon:** **Kolory** i **Wygląd** są kartami jednego arkusza od dołu; arkusz otwiera się na ostatnio używanej.
- **Granice:** wachlarz na stronie osoby się nie zmienia (tylko kolory płci).
- **Obsługa:** pasek wachlarza → **Wygląd**; **Ustawienia → Wachlarz**.
- **Obowiązuje od:** aplikacja 3.31.0; 3.32.0: portrety w każdym pierścieniu
- **Od aplikacji 3.32.0:** **Portrety** „Przodkowie i potomkowie tam, gdzie jest miejsce; przybliżenie pokaże
  kolejne”: okrągły portret w centrum i w dowolnym polu dowolnego pierścienia, u przodków i (w kształcie Dwustronny)
  także u potomków i partnerów.
  - Portret rysuje się tylko tam, gdzie przy bieżącym przybliżeniu ma średnicę co najmniej 32 px, a tekst pola obok
    niego mówi to samo co bez niego; inaczej pole portretu nie ma. Tekst nadal ma pierwszeństwo.
  - Przybliżenie pokazuje portrety zewnętrznych pierścieni; zdjęcia wczytują się tylko dla pól, które są widoczne
    i pokazałyby portret.
  - Na plakacie i w druku portret ma na papierze średnicę co najmniej 7 mm ([A6.4.3](#A6.4.3)).

<!-- zdroj: app:53ad42f1 src/fan-look.ts (hlavička: tři úrovně, ne úprava stromu, další okno; FAN_LOOK_DEFAULT color/all/years/portraits false), storage-keys.ts FAN_STORAGE_KEYS, FAN_LOOK_SESSION_KEY · 2236bbd4 src/fan-rod-assign.ts (rodScope main: 10 největších, rod středu vždy), src/fan-colors.ts FAN_STYLES, FAN_PATTERNS (vl, hl, grid, dot, dot2, ring, plus, dash), palety světlá/tmavá/tisk · c2dc2520 src/fan-labels.ts (content years/places/names, místo před čárkou), src/fan-chart.ts portréty prstence 1–2, chránění žijící, text má přednost · 2e9d8ad0 Nastavení → Vějíř (index.html settings-group-fan, setFanDefaultLook; vějíř s výchozím vzhledem změnu převezme) · e07ed419 (stránka osoby) · strings.ts fan.look*, style*, scope*, content*, portraits*, lookDiffers, lookIsDefault, lookSaveDefault, lookResetDefault, lookSavedToast, defaultsDesc, textNote, legendOtherGrey, posterColorsMain · SPEC.md 1120-app-vejir-vzhled · spec 118 K1.1–K2.6 · CHANGELOG.cs.md 3.31.0 -->

<a id="A6.4.3"></a>
### A6.4.3 Wygląd plakatu

Okno **Eksport jako plakat** (menu **Eksport plakatu**: SVG, PNG, Druk / PDF) ma przy wachlarzu grupę **Wygląd
plakatu** z tymi samymi opcjami co panel **Wygląd** ([A6.4.2](#A6.4.2)) i z **Podgląd**.

- Opcje są wstępnie wypełnione wyglądem z ekranu. „Dotyczy tylko tego wydruku; ekran i wygląd domyślny się nie
  zmieniają.” Zmieniona opcja ma „zmienione tylko dla wydruku”; **Jak na ekranie** przywraca wygląd ekranu.
- Rody w innym stylu lub kolorystyce zachowują kolory z ekranu.
- Na telefonie grupa jest zwinięta do jednego wiersza.
- **Granice:** wygląd wydruku nie jest zapamiętywany; następny eksport zaczyna znowu od wyglądu ekranu.
- **Obsługa:** **Eksport plakatu** → **Wygląd plakatu**.
- **Obowiązuje od:** aplikacja 3.31.0
- **Od aplikacji 3.32.0:** przy włączonej opcji **Portrety** plakat i druk wachlarza (także Ctrl+P z widoku na arkusz A4
  poziomo) rysują portret tam, gdzie ma na papierze średnicę co najmniej 7 mm; inaczej obowiązuje to samo co na
  ekranie ([A6.4.2](#A6.4.2)).
- **Od aplikacji 3.33.0:**
  - przy włączonym **Ukryj pozostałe** (tylko przy wyborze **Przodkowie: {osoba}**, [A6.6.2](#A6.6.2)) plakat rysuje
    wycinki osób spoza wyboru jako puste obrysy na ich miejscach. Tytuł, podtytuł i legenda (dziadkowie, rody i ich
    liczby) wymieniają i liczą tylko narysowane osoby. Bez **Ukryj pozostałe** plakat jest jak dotąd;
  - okno **Eksport jako plakat** (każdy widok, nie tylko wachlarz) ma blok **Ochrona osób żyjących**. Zaczyna od
    trybu domyślnego z Ustawień i trzyma ostatni wybór, dopóki strona jest otwarta
    ([S11.3](S11-protecting-living-people.md#S11.3)). Karty, stopka, znak † i znaki stanu pochodzą z chronionych
    danych; podgląd wachlarza po zmianie trybu rysuje się na nowo ([S11.4](S11-protecting-living-people.md#S11.4)).
    Wcześniej plakat podawał osoby żyjące pełnymi imionami i nazwiskami;
  - **plik SVG** (**Eksport plakatu** → **SVG**) i wachlarz przodków w prezencie
    ([A7.9.3](A7-book-pages-and-export.md#A7.9.3)) podają imię każdego przodka, także w wycinku, w którym imię nie
    mieści się najmniejszą czcionką druku (6 pt): mniejszą czcionką, aż do jednego punktu plakatu (0,26 mm), czytaną
    po powiększeniu. Pierwszeństwo ma imię z pierwszą literą nazwiska, dopiero potem skrócone nazwisko albo inicjały.
    To samo dotyczy wąskiego pasa partnera w kształcie **Dwustronny**. Wcześniej zewnętrzne pierścienie półkola
    z dziesięcioma pokoleniami zostawały bez imion;
  - **Druk / PDF**, **PNG** i **Podgląd** dają tylko imiona, które mieszczą się przy 6 pt. Wachlarz w prezencie ma też
    plik PNG narysowany z tego pliku SVG;
  - imiona wzdłuż łuku w pierwszych trzech pierścieniach czytają też starsze przeglądarki SVG (SVG 1.1).
- **Od aplikacji 3.35.0:** w kształcie **Dwustronny** imię ma też pas partnera, który jest poziomy albo na swój łuk
  za wąski: wzdłuż łuku albo, po powiększeniu, wzdłuż promienia, skrócone jak w pozostałych wycinkach. Dotyczy
  ekranu, zapisanego wachlarza i plakatu.

<!-- zdroj 3.35.0: app:3cc07145 src/fan-chart.ts (pás partnera vedle vodorovného nebo úzkého: jméno po oblouku nebo po poloměru, žebříček zkrácení) · CHANGELOG.cs.md 3.35.0 „Vějíř“ -->

<!-- zdroj 3.33.0 SVG: app:a02dcb8a src/fan-chart.ts FAN_SVG_TEXT_FLOOR_PX 1, FanSvgOptions.textFloor (partner row lo), buildFanPosterSvg xlink:href · src/fan-labels.ts fanPrintSizes (min 6 pt), fitBelowMin (BELOW_MIN_STEP 0.9, level ≤ 6 = křestní a iniciála příjmení) · src/ui/export-image-ui.ts buildPosterOutput(look, file) jen u SVG · src/gift-package.ts giftFanPoster textFloor, PNG z téhož SVG (env.png(svg)) · src/__tests__/gift-package.test.ts (10 prstenců, 2046 výsečí se jménem) · CHANGELOG.cs.md 3.33.0 Opravy · dirigent:prace/1129-app-vejir-svg-jmena -->

<!-- zdroj 3.33.0 ochrana: app:bda4fd2c src/ui/export-image-ui.ts posterPrivacyMode, renderPosterPrivacyBlock (origin settings), posterData applyLivingPrivacy keepDeceasedSources, posterFooterMeta, markIds (jen zemřelí podle pravidla), updatePosterSheets schedulePreview · index.html poster-privacy-section -->

<!-- zdroj 3.33.0: app:d27235e5 src/fan-chart.ts keptFanModel, keptRodAssignment, renderFanPoster keepOnly · src/ui/export-image-ui.ts buildCurrentPoster (TreeRenderer.getFanKeepOnly) · src/renderer.ts getFanKeepOnly · e2e/selection-fan.spec.ts · tisk Ctrl+P z pohledu neověřen -->

<!-- zdroj 3.32.0: app:a938802d, bcdcab9e, f229be62 src/fan-chart.ts FAN_PORTRAIT_MIN_MM 7, renderFanPoster portraitMinPx = 7 mm / mmPerPx (0,26), fanPrintPortraitMinPx (A4 na šířku 277 × 0,85·190 mm, ne pod 32 px) · src/ui/fan-view.ts printing → fanPrintPortraitMinPx · dirigent:spec/118 K2.8 -->

<!-- zdroj: app:2e9d8ad0 src/ui/export-image-ui.ts (PosterLook předvyplněný z obrazovky, náhled toutéž funkcí plakátu, Jako na obrazovce, sloty rodů z obrazovky, telefon jeden řádek), src/fan-look.ts (vzhled výstupu se nepamatuje) · e2e/fan-look-output.spec.ts · strings.ts poster.menu, title, lookTitle, lookPreview, lookOnlyHere, lookAsScreen, lookChanged · SPEC.md 1120-app-vejir-vzhled · spec 118 -->

<a id="A6.5"></a>
## A6.5 Mapa

Mapa pokazuje miejsca zdarzeń osób.

- **Zakres:** **Ten widok** (domyślnie, osoby widoku) · **Całe drzewo**. Od aplikacji 3.31.0 jest między nimi
  **Wybór**, osoby wyboru okna ([A6.5.7](#A6.5.7)), a okno główne zapamiętuje wybrany zakres dla każdego drzewa.
- **Rodzaje:** **Urodzenia** · **Zgony** · **Śluby** · **Inne wydarzenia**. Domyślnie włączone są wszystkie; wybór
  zapamiętuje się na urządzeniu.
  - Chrzest liczy się do urodzenia, pochówek i kremacja do zgonu.
  - Zaręczyny, zapowiedzi, zezwolenie na ślub i intercyza liczą się do ślubu. Pozostałe zdarzenia pary to Inne
    wydarzenia.
- Miejsce ślubu pokazuje się, gdy w widoku jest co najmniej jedno z partnerów.
- Miejsce pisze się w najczęstszym zapisie. Miejscowość to jeden punkt także z numerami domów; miejsce z własnymi
  dokładnymi współrzędnymi zostaje osobnym punktem.
- **Migracja w czasie** pokazuje miejsca według lat i drogę przodków do jednej osoby ([A6.5.3](#A6.5.3)).
- **Obowiązuje od:** mapa aplikacja 1.10.0; rodzaje zdarzeń i punkty miejscowości aplikacja 3.21.0

<!-- zdroj: app:src/places.ts collectPlaces, groupTownPoints · src/ui/map-ui.ts (localStorage strom.map.kinds) · strings.ts map.scopeView, map.scopeTree, map.kinds · CHANGELOG.cs.md 3.21.0 · 3.31.0: app:src/settings.ts mapScopeByTree, getMapScopeForTree, setMapScopeForTree · src/ui/map-scope-ui.ts (jen hlavní okno) · spec 098 -->

<a id="A6.5.1"></a>
### A6.5.1 Skąd mapa bierze położenie miejsca

We własnym drzewie (bez badania) położenie miejsc odszukuje sama aplikacja, w usłudze OpenStreetMap (Nominatim).
Wysyła tylko nazwę miejsca tak, jak jest zapisana w drzewie, i tylko za zgodą. W drzewie z badania miejsca identyfikuje
badanie ([R4](R4-places.md)).

- **Granice:**
  - mapa szuka tylko na polecenie człowieka: przyciskiem **Znajdź N miejsc na mapie** na pasku stanu
    ([A6.5.2](#A6.5.2)), **Spróbować ponownie** po błędzie albo przy jednym miejscu w oknie **Miejsca** i w menu
    miejsca ([A6.5.10](#A6.5.10), [A6.5.12](#A6.5.12)). Otwarcie mapy ani okna **Miejsca** samo niczego nie szuka;
  - przed pierwszym wyszukiwaniem aplikacja pyta (**Znaleźć miejsca na mapie online?**, przycisk **Znajdź na mapie**;
    do aplikacji 3.37.0 **Odszukać współrzędne online?**). Wychodzą tylko nazwy miejsc, żadne imiona, daty ani relacje.
    Najwyżej jedno zapytanie mniej więcej na sekundę;
  - współrzędne zapisują się w drzewie: każde miejsce wyszukuje się raz, a mapa działa potem także bez połączenia;
  - automatyczne wyszukiwanie bierze **pierwszy wynik** usługi dla zapisanej nazwy. Do aplikacji 3.23.0 nie
    rozróżniało przy tym miejscowości o tej samej nazwie: miejsce mogło więc trafić do miejscowości o tej samej nazwie
    gdzie indziej. Położenie, które do drzewa nie pasuje, oznacza **Podejrzane położenie** (do aplikacji 3.37.0
    **Do sprawdzenia**, [R4.4.1](R4-places.md#R4.4.1));
  - tylko miejsce z numerem domu, którego usługa nie znalazła, wyszukuje się według miejscowości. Spośród miejscowości
    o tej nazwie wybiera się tę najbliższą innym miejscom drzewa („Miejscowość o tej nazwie występuje kilka razy;
    wybrano tę najbliższą innym miejscom drzewa.”); przy miejscu stoi **Położenie według miejscowości**;
  - **od aplikacji 3.24.0** najbliższą miejscowość wybiera się przy każdym miejscu: gdy dwie lub więcej miejscowości
    nazywa się dokładnie tak jak zapisane miejsce (bez względu na wielkość liter i znaki diakrytyczne), bierze się tę
    najbliższą środka drzewa, nie pierwszy wynik. Środek to mediana położeń wprowadzonych ręcznie lub potwierdzonych
    **Zachowaj**, gdy jest ich co najmniej 3; w przeciwnym razie mediana wszystkich położeń drzewa i miejsc, które
    wyszukiwanie znalazło bez wątpliwości. Miejsce z dalszym określeniem („Lhota u Kolína”, „Lhota 16”), jedyna
    miejscowość lub drzewo bez położeń dostaje pierwszy wynik jak wcześniej. Nadal jest to jedno zapytanie na miejsce;
  - kontrola miejsca mówi, ile miejscowości o tej nazwie mapa znalazła („Mapa znalazła 3 miejscowości o tej nazwie
    i wybrała tę najbliższą innym miejscom drzewa.”); od aplikacji 3.24.0, wcześniej zawsze „dwie”;
  - położenie, które już jest w drzewie, się nie przesuwa: wyszukiwanie szuka tylko miejsc bez położenia. Także
    scalenie z innym drzewem lub plikiem GEDCOM nie nadpisuje położenia wprowadzonego ręcznie lub potwierdzonego
    **Zachowaj**, tylko uzupełnia brakujące. Złe starsze położenie można przesunąć tylko ręcznie;
  - czego się nie znajdzie, zostaje bez położenia. Aplikacja niczego nie zgaduje: „pomoże poprawienie zapisu lub
    dodanie kraju”.
- **Obsługa:** aplikacja: **Ustawienia → Wyszukiwanie miejsc online**; w oknie miejsc **Złe miejsce? Popraw**,
  **Znajdź to miejsce pod inną nazwą** (dołącza się tylko położenie, zapis w drzewie się nie zmienia), **Użyj też dla
  innych numerów domów w miejscowości …**, **Wyczyść osierocone miejsca (n)**.
- **Dlaczego:** wyszukiwanie miejsc to jedyna część aplikacji, która coś wysyła na zewnątrz; dlatego tylko za zgodą,
  tylko nazwy i każde miejsce raz (komentarz w kodzie). Limit jednego zapytania na sekundę to warunek usługi.
- **Obowiązuje od:** aplikacja 1.10.0; **Złe miejsce? Popraw** 1.10.1; **Wyczyść osierocone miejsca** 2.1.0; położenie
  według miejscowości 3.21.0; najbliższa miejscowość o tej samej nazwie przy każdym miejscu i liczba miejscowości
  w kontroli 3.24.0
- **Od aplikacji 3.37.0:**
  - położenie, które mapa znalazła sama, drzewo zapisuje ze źródłem **Mapa (OpenStreetMap)**, a mapa rysuje je
    punktem konturowym, dopóki nikt go nie potwierdzi ([A6.5.9](#A6.5.9)). Do środka drzewa liczą się także położenia
    **Wybrano z mapy**;
  - miejsca, których mapa nie znalazła, drzewo zapamiętuje jako **Mapa nie znalazła** ([A6.5.11](#A6.5.11));
  - po wyszukiwaniu komunikat mówi, ile miejsc mapa znalazła, ile spośród kilku miejscowości o tej samej nazwie i ilu
    nie znalazła („Mapa znalazła 12 miejsc, 2 z nich spośród kilku miejscowości o tej samej nazwie. Nie znalazła:
    3 miejsca.”). Gdy mapa czegoś nie znalazła albo wybierała spośród kilku miejscowości, proponuje **Sprawdź ›**:
    otwiera okno **Miejsca** z chipem **Do decyzji**. W przeciwnym razie proponuje **Miejsca**.

<!-- zdroj 3.37.0: app:721227fd, a53a05b6, 9bf77959 (ověřeno na 9acab771) src/ui/map-ui.ts startGeocoding (jen mapBarAction('geocode') a busy.retry), confirmGeocoding (consentTitle, consentConfirm, consentBody podle výzkumu), stampedGeo 'map', markPlacesMissed, geocodeDone (multi), geocodeCheck → filter decide · src/geocode.ts isPersonsGeo (hand, pick, keptAt) · src/ui/places-identify-ui.ts run · strings.ts map.consentTitle, consentConfirm, geocodeDone, geocodeCheck -->
<!-- zdroj: app:src/geocode.ts hlavička, REQUEST_INTERVAL_MS=1100, geocodePlace (limit 1, parseGeocodeResponse první výsledek), geocodeTown/pickTownHit nearestTo (od v3.21.0), geocodePlaces townFallback · app:src/strings.ts map.consentTitle, consentBody, settingLabel, wrongSpot (v1.10.1), searchLabel, attachOnly, useForOthers, cleanOrphans (v2.1.0), nearestTown, byTown, doneWithMisses · FB podnět 2026-11-04 (stejnojmenná obec) · od 3.24.0: geocode.ts treeCenter (medián, PERSONS_CENTER_MIN=3), sameNamedTowns, pickPlaceHit (townChoices), buildGeocodeUrl limit · place-check.ts multi count · strings.ts checkMulti(n) · merge-executor test (ruční poloha zůstane) · commit 046967d -->

<a id="A6.5.2"></a>
### A6.5.2 Odszukanie miejsc poza mapą w badaniu

Przy drzewie z badaniem pasek stanu mapy oferuje miejsca bez położenia do odszukania w badaniu
([R4.4](R4-places.md#R4.4)). Przycisk otwiera okno **Miejsca** z podglądem; do kolejki badania miejsca trafiają
dopiero po **Dodaj do kolejki**.

- **Pasek stanu:**
  - dopóki mapa nie szukała wszystkich miejsc bez położenia w zakresie: „N miejsc na mapie, K bez położenia.”,
    **⌖ Znajdź K miejsc na mapie**, przy drzewie z badaniem **Ustal w badaniu** i **Miejsca**. Pod przyciskami cichy
    wiersz „Mapa szuka od razu i za darmo, badanie przy swoim uruchomieniu.”;
  - gdy mapa już szukała wszystkich miejsc bez położenia ([A6.5.11](#A6.5.11)): „N miejsc na mapie · mapa nie
    znalazła K”, przy drzewie z badaniem **Ustal w badaniu (n)** i „? N do potwierdzenia ›” (otwiera **Czeka**
    w panelu badania), potem **Miejsca**. **Znajdź … na mapie** już tam nie ma;
  - **Miejsca** jest na pasku zawsze, także gdy wszystko jest na mapie.
- **Granice:**
  - **Ustal w badaniu** jest tylko przy drzewie z badaniem na komputerze, na którym badanie działa, i tylko wtedy, gdy
    jest co ustalić: miejsce bez położenia (**Jeszcze nie szukano**, **Mapa nie znalazła**) albo **Badanie nie
    ustaliło**, którego jeszcze nie ma w kolejce, nad którym się nie pracuje i które nie czeka na odpowiedź;
  - okno **Miejsca** pokazuje podgląd „Odszukaj w badaniu N miejsc poza mapą”. Przed **Dodaj do kolejki N miejsc**
    nic nie trafia do kolejki i żadne miejsce nie trafia tam dwa razy;
  - na innym komputerze i na telefonie przycisku nie ma, a cichy wiersz mówi „Badanie ustala miejsca na komputerze, na
    którym działa.”; w oknie bez otwartego okna głównego „Działania badania idą przez okno główne aplikacji; okno
    główne nie jest teraz otwarte.”; przy starszym badaniu „Ta wersja badania jeszcze nie ustala miejsc; stan miejsc
    z badania jest widoczny.”;
  - przy śledzeniu badania na mapie ([S4.1.3](S4-research-from-the-app.md#S4.1.3)) wiersz „… – bez położenia na
    mapie” oferuje **Otwórz w Miejscach**, a na komputerze z badaniem **Ustal w badaniu**: dodaje to jedno miejsce do
    kolejki od razu, bez podglądu; dodanie można cofnąć w komunikacie. Gdzie indziej jest pod wierszami ten sam cichy
    wiersz co na pasku.
- **Obsługa:** aplikacja: mapa → pasek stanu → **Ustal w badaniu**, po wyszukaniu na mapie **Ustal w badaniu (n)** →
  okno **Miejsca** → **Dodaj do kolejki N miejsc**.
- **Obowiązuje od:** aplikacja 3.25.0
- **Od aplikacji 3.37.0:** przycisk **W badaniu** nazywa się **Ustal w badaniu**, a wyszukiwanie mapą **Znajdź
  K miejsc na mapie**; pasek ma cichy wiersz. Stan po wyszukiwaniu zostaje także po ponownym otwarciu drzewa, bo
  drzewo pamięta, czego mapa nie znalazła. Na innym komputerze i na telefonie zamiast okna z wyjaśnieniem mówi to samo
  cichy wiersz. Przy śledzeniu wiersz miejsca bez położenia proponuje **Otwórz w Miejscach** zamiast **Wyszukać
  położenie**.
- **Od aplikacji 3.44.0 (badanie 1.49.0):** **Ustal w badaniu** i **Sprawdź w badaniu** działają także ze sparowanego
  urządzenia ([S5.12](S5-phone.md#S5.12)).

<!-- zdroj 3.44.0: app:c733ec9f src/research-link.ts DEVICE_ALLOWS places-queue, places-check, places-unqueue: true · dirigent:spec/157 K3.7 -->
<!-- zdroj 3.37.0: app:9bf77959, 43f85293 (ověřeno na 9acab771) src/place-actions.ts mapBarState (after = missingTried >= missing) · src/ui/map-ui.ts renderMapStatus (look jen stepAccess ok, stavy none/missed/undet; confirm jen po hledání; barSub, mapBarAwayLine), map-follow-ui.ts (map.locate, mapFollowAwayHtml) · strings.ts map.lookUp, missing, barSub, barSubAway, places.onMap.notFound, lookResearch, lookResearchShort, confirm; places.dialog.mainClosed, steps.old; map.locate (v3.36.0 „Dohledat polohu“) -->
<!-- zdroj: app:src/ui/map-ui.ts (stavový pruh, lookResearch, lookable), src/ui/place-actions.ts, src/ui/places-research-ui.ts (bulkLook, bulkLookHead, bulkLookGo, nic dvakrát), src/ui/map-follow-ui.ts (noCoords + places.research.look, Undo) · strings.ts map.onMap.notFound, lookResearch, lookResearchShort, lookResearchTitle, confirm; places.dialog.elsewhere, phoneLine, oldResearch · CHANGELOG.cs.md 3.25.0 · commit 2246ca28 · spec 058 -->

<a id="A6.5.3"></a>
### A6.5.3 Migracja w czasie

**Migracja w czasie** pokazuje miejsca według lat. Suwak na osi czasu pod mapą wyznacza rok, a mapa pokazuje miejsca,
które do tego roku przybyły, i linie przeprowadzek rodu.

- **Granice:**
  - na osi czasu są tylko miejsca z rokiem i położeniem. Miejsca z położeniem, ale bez daty pasek stanu liczy („N miejsc
    bez daty nie jest wyświetlanych na osi czasu.”);
  - oś czasu biegnie od najstarszego do najmłodszego roku miejsc w zakresie (**Ten widok** / **Całe drzewo**)
    i włączonych rodzajów ([A6.5](#A6.5)). Bez datowanych miejsc trybu nie można włączyć;
  - punkt, w którym coś się stało w ostatnich dziesięciu latach przed wybranym rokiem, jest wyróżniony;
  - linia prowadzi z miejsca urodzenia rodzica do miejsca urodzenia dziecka, gdy oba mają rok i położenie i się
    różnią. Rodzeństwo z tą samą drogą ma jedną linię. Linia blednie z wiekiem dziecka, po 60 latach do 15 %. Rysowane
    są tylko linie z końcem przy widocznym obszarze mapy, najwyżej 400. Bez rodzaju **Urodzenia** linie się nie
    rysują („Droga rodu jest widoczna tylko z Urodzeniami.”);
  - **Odtwórz** przesuwa rok mniej więcej co 120 ms aż do ostatniego roku. Na ostatnim roku **Odtwórz** zaczyna znowu
    od początku.
- **Od aplikacji 3.28.0:**
  - przycisk **◷ W czasie** ma przy ikonie także tekst;
  - mapa proponuje tryb raz: dopóki nie był włączony, a drzewo ma co najmniej dwa datowane miejsca z położeniem, przy
    przycisku stoi karta **Migracja w czasie** („Odtwarza, jak rody się przemieszczały, i pokazuje drogę przodków do
    jednej osoby.”). **Wypróbuj** włącza tryb, **Nie teraz** zamyka kartę. Po którymkolwiek z nich karta na tym
    urządzeniu już się nie pokazuje;
  - klawisze na suwaku: strzałki o rok, PageUp i PageDown o 10 lat, Home i End na początek i koniec. Spacja
    w dowolnym miejscu mapy (poza polami i przyciskami) odtwarza lub wstrzymuje. Ręczne przesunięcie wstrzymuje
    odtwarzanie;
  - w trybie można wybrać osobę, do której prowadzi droga jej przodków ([A6.5.4](#A6.5.4));
  - **Odtwórz** i **Wstrzymaj** mają tę samą szerokość (dłuższego z obu słów w danym języku), więc suwak, jego znaczniki
    ani rok nie przesuwają się przy uruchomieniu i zatrzymaniu. Telefon ma tylko ikonę.
- **Obsługa:** aplikacja: mapa → **◷ W czasie** (**Migracja w czasie**) → suwak, **Odtwórz** / **Wstrzymaj**.
- **Obowiązuje od:** aplikacja 2.4.0; rodzaje miejsc 3.21.0; tekst przycisku, jednorazowa propozycja, klawisze i stała
  szerokość **Odtwórz** 3.28.0

<!-- zdroj: app:src/map-time.ts collectDatedPlacePoints (undatedPlaceCount, minYear/maxYear) · src/ui/map-ui.ts drawMapTimeLayer (fresh = posledních 10 let, slice(0, 400) s koncem u výřezu), mapMigrationSegments (místa narození rodič → dítě, opacity max(0.15, 1 − věk/60·0.85), bez Narození nic), toggleMapTimePlay (setInterval 120, na konci od začátku), renderMapTimeTip / dismissMapTimeTip (strom.map.timeTipSeen, ≥ 2 datovaná místa s polohou, podklad mapy potvrzený), klávesy na posuvníku a mezerník (setMapTimeYear pozastaví) · strings.ts map.timeMode, timeModeShort, timeModeEmpty, timePlay, timePause, timeUndated, noFamilyPath, timeTipTitle, timeTipText, timeTipTry, timeTipLater · Migrace v čase od v2.4.0 (app 44a903bc) · 3.28.0: app 34e82d43, cce82a89 (app:81f2adf0) · CHANGELOG.cs.md 3.21.0, 3.28.0 · spec 054 P2 · stálá šířka Přehrát/Pozastavit: app 35ed67f9 src/ui/map-ui.ts (obě slova v jedné buňce, map-time-play-word), index.html .map-time-play-text -->

<a id="A6.5.4"></a>
### A6.5.4 Droga przodków do osoby

W Migracji w czasie można wybrać jedną osobę. Mapa pokazuje wtedy tylko jej bezpośrednich przodków, linie od
każdego przodka do jego dziecka aż do wybranej osoby, a oś czasu kończy się na niej.

- **Granice:**
  - przodkowie to rodzice, ich rodzice i dalej, najwyżej 30 pokoleń. Rodziców bierze się jak w wachlarzu
    ([A6.4](#A6.4)). Zastępczy drugi rodzic rodziny z jednym rodzicem przodkiem nie jest: jego gałąź jest nieznana;
  - przodek, do którego prowadzi kilka dróg (implex), jest na mapie jednym punktem, ale liczy się w każdej gałęzi, do
    której należy. W tej samej gałęzi jego przodkowie nie rozwijają się drugi raz;
  - przodek stoi w miejscu urodzenia, bez niego w miejscu chrztu, bez niego w pierwszym datowanym miejscu
    zamieszkania; zawsze tylko w miejscu z położeniem. Jego rok to rok urodzenia, bez niego rok chrztu, bez niego rok
    tego miejsca. Przodka bez roku albo bez miejsca z położeniem na osi czasu nie ma: legenda go liczy, a **Lista ›**
    wymienia go z tym, czego brakuje (**bez daty urodzenia**, **bez miejsca**, **bez daty i miejsca**), oraz
    odnośnik **Strona osoby ›** ([A6.5.5](#A6.5.5));
  - wybrana osoba stoi tak samo. Jest celem: kółko „◎ cel: imię”, na końcu osi czasu pełne kółko „◎ imię · rok” (przy
    miejscu chrztu „· chrzest rok”, przy miejscu zamieszkania „· zamieszkanie rok”). Cel bez miejsca na mapie się
    nie rysuje, a na końcu osi czasu stoi „… nie ma miejsca na mapie.”;
  - oś czasu biegnie od roku najstarszego przodka na mapie do późniejszego z lat ostatniego przodka i celu;
  - droga bierze przodków z całego drzewa: zamiast zakresu stoi chip z osobą, po usunięciu drogi zakres wraca.
    Rodzaje miejsc drogi nie dotyczą. Punkt miejscowości zbiera także jej domy jak bez drogi;
  - dymek miejsca pokazuje tylko ludzi drogi w tym miejscu, przodków do wybranego roku i cel, z etykietami ich rodów;
  - po wybraniu osoby mapa raz się przesuwa i przybliża na całą drogę, potem sama się nie rusza (wyjątek na końcu
    odtwarzania, [A6.5.6](#A6.5.6));
  - linii jest najwyżej 400 jak bez drogi. Gdy jest ich więcej, pierwszeństwo mają: pień (rodzice i dziadkowie), linie
    z ostatnich 10 lat, bliższe pokolenia, koniec w widocznym obszarze mapy, dłuższa linia. Legenda to mówi
    („Pokazano N z M linii”, „Pierwszeństwo mają bliższe pokolenia i nowo dodane linie.”);
  - wyłączenie **W czasie** drogę tylko ukrywa. Po włączeniu wraca i biegnie od pierwszego roku. Usuwa ją **×** na
    chipie;
  - nowe okno z mapą ([A6.8](#A6.8)) przejmuje osobę drogi, ćwiartki lub ósemki i kolory rodów.
- **Wybór osoby:** **Droga do osoby** szuka w całym drzewie („Imię, nazwisko lub rok”), najwyżej 30 osób. Puste pole
  pokazuje osobę centralną (**Ostatnio wybrana**). Przy każdej osobie stoi, ilu jej przodków jest na mapie; osoba bez
  nich jest wyszarzona („przodkowie jeszcze bez miejsc na mapie”) i nie można jej wybrać. Na telefonie i ekranie
  dotykowym wybór otwiera się jako panel wysuwany od dołu. Gdy żaden przodek nie jest na mapie, oś czasu mówi „Żaden
  przodek nie ma jeszcze miejsca na mapie.” i oferuje **Wybierz inną osobę**.
- **Obsługa:** aplikacja:
  - mapa → **◷ W czasie** → na osi czasu **◎ Droga do osoby…** → osoba. Chip **◎ Droga do:** imię otwiera wybór
    ponownie (**Zmień osobę**), **×** usuwa drogę (**Usuń drogę**);
  - w dymku miejsca kliknięcie osoby → **◎ Droga do tej osoby** (obok **Strona osoby ›**), także bez wybranej osoby;
  - na stronie osoby **◎ Droga przodków na mapie ›** ([A7.6](A7-book-pages-and-export.md#A7.6)): strona się zamyka,
    mapa pokazuje drogę od pierwszego roku, a powiadomienie oferuje **‹ Wróć do strony osoby**. Odnośnik jest
    w sekcji **Miejsca życia**. Osoba z najwyżej jednym własnym miejscem tej sekcji nie ma; gdy ma przodków na mapie,
    odnośnik stoi we własnym wierszu tam, gdzie byłaby sekcja. Gdy osoba ma przodków, ale żaden nie jest na mapie,
    odnośnik jest wyszarzony („Żaden przodek nie ma jeszcze miejsca na mapie.”) i tylko w sekcji **Miejsca życia**.
    Bez przodków w drzewie odnośnika nie ma.
- **Obowiązuje od:** aplikacja 3.28.0
- **Od aplikacji 3.39.0:**
  - **◎ Droga do osoby…** stoi także poza trybem W czasie, pod przyciskiem **◷ W czasie** (telefon: **◎ Droga** za
    rodzajami miejsc), dopóki drzewo ma przodka na mapie, a droga nie jest wybrana. Własny przycisk drogi na osi czasu
    zniknął;
  - dymek miejsca wypisuje swoich ludzi jako wiersze; rozwinięty wiersz oferuje **Strona osoby ›**, **◎ Droga do tej
    osoby** i **Pokaż w drzewie ›** (osoba w widoku Rodzina). Dymek domu tak samo;
  - wybrana droga otwiera się z osią czasu na jej końcu w pełnych kolorach. Linie bledną, a punkty są świeże tylko
    przy odtwarzaniu i przed końcem osi czasu; podpis pod suwakiem oferuje wtedy **Do końca ›**;
  - W czasie nie ma paska stanu: oś czasu stoi przy dolnej krawędzi mapy, a jej pierwszy wiersz mówi, co jest
    potrzebne (wyszukiwanie miejsc z **Anuluj**, osoba drogi poza wyborem, droga rodu tylko z rodzajem **Urodzenia**
    z **Włącz Urodzenia**, miejsca bez daty z **Miejsca ›**). Stopka legendy liczy miejsca przodków bez położenia („3
    miejsca przodków bez położenia.”) z **Miejsca ›**;
  - droga może prowadzić po domach przodków ([A6.5.13](#A6.5.13)).

<!-- zdroj 3.39.0: app:bd81f47b src/ui/map-path-ui.ts (vstup pod V čase, hasAncestorOnMap, pathFades, Přehrát na konci překreslí, timeToEnd), src/ui/map-ui.ts (.is-time bez stavového pruhu, první řádek lišty), bublina místa: řádky osob s pathThisPerson, popupShowInTree (app:2cf8bb41), pathUnlocatedPlaces · strings.ts map.pathPick, pathPickShort, timeToEnd, timeBirthsOn, pathNoLocation, popupShowInTree · CHANGELOG.cs.md 3.39.0 „Cesta předků i mimo V čase a po domech“ · dirigent:spec/145 T19 -->

<!-- zdroj: app:src/map-lines.ts buildPathModel (maxGen 30, fatherMother přes parentSlots jako vějíř, isPlaceholder není předek, implex záznam na cestu, expanded podle osoby a větve), placeOf (narození → křest → první datované bydliště, jen s polohou; rok narození → křest → místa), missing (date/place/both), yearFrom/yearTo, links, pathSegments (PATH_LINE_CAP 400, pořadí kmen, fresh < 10 let, generace, výřez, délka) · src/ui/map-path-ui.ts (mapEffectiveScope celý strom, čip místo rozsahu, clearMapPath vrátí rozsah, jednorázový výřez framed, cíl čárkovaný → plný, pathTargetNoPlace, pathNoAncestors + pathOtherPerson) · src/person-picker.ts PathPersonPicker (limit 30, recentId = ústřední osoba, onMapCount 0 = aria-disabled, celý strom) · src/ui/map-lines-legend-ui.ts mapPathBubbleParts · src/ui/map-ui.ts showMapPathPlace, toggleMapTime (vypnutí skryje, zapnutí od začátku) · src/ui/person-page-ui.ts personPageMapPath (on/off/null), openPersonPageMapPath (toast map-path-back) · src/person-page-map.ts (pp-map-path, aria-disabled, jen v okně aplikace; mapPathRowHtml vlastní řádek bez oddílu Místa života jen pro mapPath on, app caea192a) · src/person-page.ts mapPathRow · src/windows/view-window-state.ts MapTimeState path, mode, colors · strings.ts map.pathPick, pathPickTitle, pathPickPlaceholder, pathPickRecent, pathPickOnMap, pathPickNone, pathChip, pathChange, pathClear, pathFromPage, pathThisPerson, pathBackToPage, pathGoal, pathGoalEnd, pathTargetNoPlace, pathNoAncestors, pathOtherPerson, linesCut, linesCutWhy, missingDate, missingPlace, missingBoth · app 388e5a87, b01693bc, 5853882e, 34e82d43 (app:81f2adf0) · dirigent:prace/1113-app-mapa-rody-v-case · ZADANI_UIX_mapa-rody-v-case D3, D4 (ponechat) · spec 054 K2.1, P2 · CHANGELOG.cs.md 3.28.0 -->

<a id="A6.5.5"></a>
### A6.5.5 Kolory rodów i legenda Rody

Droga przodków jest kolorowa według rodów. Ród to tu gałąź jednego z dziadków (ćwiartka) lub jednego z pradziadków
(ósemka) wybranej osoby, nazwana jego nazwiskiem rodowym. Nie jest to ród według nazwiska
([A4](A4-surnames-and-families.md)).

- **Granice:**
  - ćwiartki to ojciec ojca, matka ojca, ojciec matki i matka matki, w tych samych odcieniach co kolory **Linie**
    w wachlarzu ([A6.4](#A6.4)). Każda ćwiartka ma też własny wzór linii (pierwsza ciągłą), więc rody da się
    rozróżnić także przy słabszym rozróżnianiu barw. Dwie ćwiartki tej samej strony (niebieska i niebieskozielona
    ojca, różowa i malinowa matki) różnią się jasnością i wzorem. Jasny i ciemny wygląd mają własne odcienie;
  - ósemka ma kolor swojej ćwiartki, druga ósemka tej samej ćwiartki ciemniejszy odcień. Numer ósemki (1–8) stoi na
    najdłuższej widocznej linii każdej ósemki;
  - linie od rodziców i dziadków to pień: w kolorze tekstu i szersze. Punkty rodziców mają kolor pnia, punkty
    dziadków kolor swojej ćwiartki. Punkt, w którym spotyka się kilka rodów, ma kolory wszystkich;
  - linia z ostatnich 10 lat jest szersza. Starsze linie bledną, najwyżej do 55 %, aby na końcu była widoczna cała
    droga;
  - nazwisko rodu to nazwisko rodowe dziadka lub pradziadka; bez nazwiska jego imię.
- **Legenda Rody** (po prawej pod sterowaniem mapy, gdy na mapie jest co najmniej jeden przodek):
  - **Ćwiartki** · **Ósemki**. **Ósemki** można wybrać, gdy drzewo zna co najmniej dwie ósemki;
  - wiersz rodu: wzór linii, nazwisko, relacja i liczba przodków na mapie („ojciec ojca · 12 przodków”). W ósemkach
    wiersze stoją pod nagłówkiem swojej ćwiartki („1 · nazwisko”). Nieznany dziadek lub babcia ma wiersz bez koloru
    („matka ojca – nieznana”). Ród, którego żaden przodek nie jest na osi czasu (wszyscy bez daty lub miejsca), ma
    wiersz wyciszony jak nieznany, z pustym kreskowanym wzorem i „poza osią czasu” zamiast liczby („matka ojca · poza
    osią czasu”); nie można go wyróżnić ani przypiąć. Ostatni wiersz to **Pień: rodzice i dziadkowie**;
  - najechanie na wiersz na chwilę wyróżnia ród, kliknięcie go przypina i przyciemnia pozostałe rody. Esc albo drugie
    kliknięcie przypięcie usuwa, przełączenie ćwiartek i ósemek też;
  - pod wierszami stoją: pierwsza osoba w dwóch rodach („↻ imię (rok) jest w dwóch rodach: … i ….”), przycięcie
    dużego drzewa ([A6.5.4](#A6.5.4)), przodkowie poza osią czasu („N przodków bez daty lub miejsca nie jest na osi
    czasu.” i **Lista ›**, lista **Przodkowie poza osią czasu**) i **Bez kolorów rodów**;
  - **Bez kolorów rodów** rysuje całą drogę jednym kolorem i ukrywa wiersze rodów. Pień zostaje szerszy, a osoba
    zostaje wybrana;
  - **▴** (**Zwiń**) składa legendę do chipu „Rody (N)” z kolorami rodów. Mapa się przy tym nie przesuwa.
- **Telefon:** legenda otwiera się jako panel wysuwany od dołu z chipu **Rody (N)** nad osią czasu, **Lista ›** także.
  Otwarty jest zawsze tylko jeden panel (legenda, lista, dymek lub wybór osoby). Telefon w poziomie ma chip w górnym
  rzędzie.
- **Obsługa:** aplikacja: mapa → **◷ W czasie** → droga do osoby ([A6.5.4](#A6.5.4)) → legenda **Rody**.
- **Obowiązuje od:** aplikacja 3.28.0
- **Od aplikacji 3.30.0:** ćwiartki w odcieniach **Oznaczenia linii** ([A6.1.5](#A6.1.5)): strona ojca niebieska
  i niebieskozielona, strona matki różowa i malinowa. Do 3.29.0 inne odcienie.
- **Od aplikacji 3.36.0:** obok **Ćwiartki** · **Ósemki** jest **Wszystkie** (podpowiedź „Kolor dla każdego rodu”):
  każdy ród ma swój kolor rodu z wachlarza, jak kolory **Rody** w wachlarzu ([A6.4.1](#A6.4.1)). Legenda wymienia
  najwyżej 10 rodów według liczby przodków na mapie, z liczbą, pozostałe w wierszu „Pozostałe · N rodów”, przodków
  bez rodu w wierszu **Bez rodu**. Pień zostaje pniem. Wybór jest zapamiętany na urządzeniu; domyślne zostają
  **Ćwiartki**.
- **Od aplikacji 3.39.0 – wyróżnić, ukryć i zostawić jeden ród:**
  - przypięty ród już nie wyszarza wierszy legendy. Na mapie pozostałe rody są przygaszone (pień i punkty mniej),
    a pod nagłówkiem stoi wiersz „Wyróżniony ród Horák · **Tylko ten ród** · **Wyczyść** ×”;
  - każdy wiersz rodu ma pole wyboru: odznaczony ród znika z mapy, z dymków, oznaczeń i z odtwarzania; oś czasu trzyma
    lata całej drogi, a mapa się nie przesuwa. Pień zostaje zawsze, przy ukrytym rodzie cieńszy („zawsze widoczny,
    cieńszy”);
  - **Tylko ten ród** (przy wierszu po najechaniu, na ekranie dotykowym w wierszu stanu) ukrywa pozostałe i kadruje
    mapę na resztę. **Wszystkie rody** przywraca wszystkie i kadruje całą drogę. Wiersz „Pozostałe · N rodów” rozwija
    się w swoje rody i ma własne pole wyboru;
  - zwinięta legenda i telefon niosą stan w chipie („tylko Horák”, „Pokazano 2 z 13”, nazwa wyróżnionego rodu) z **×**
    obok;
  - inna osoba, inne kolorowanie albo **Bez kolorów rodów** pokazuje znowu wszystkie rody;
  - stopka legendy idzie w kolejności: domy, implex, przycięcie, przodkowie poza osią czasu, miejsca bez położenia,
    **Bez kolorów rodów**. Przy drodze po domach ([A6.5.13](#A6.5.13)) wiersz rodu wymienia jego główny dom („główny
    dom …”).

<!-- zdroj 3.39.0: app:106d41d8 src/map-lines.ts filterPathModel, src/map-line-colors.ts LINE_FOCUS_DIM (0.35, kmen a body 0.5), tenký kmen, src/ui/map-lines-legend-ui.ts (stav, zaškrtávátka, Jen tento rod, Všechny rody, Ostatní, čip, pořadí paty, hlavní dům) · strings.ts map.linesPinned, linesOnly, linesOnlyShort, linesUnpin, linesShown, linesAllRods, linesShowRod, linesChipOnly, linesChipShown, linesHouseMain, linesTrunkStays, fan.legendOther · CHANGELOG.cs.md 3.39.0 · dirigent:spec/145 T19 doplnění 15. 12. -->

<!-- zdroj 3.36.0: app:8ff70452 src/map-line-colors.ts (all: barva rodu z fan-rod-assign), src/ui/map-ui.ts legenda (10 řádků, fan.legendOther, linesNoRod), localStorage · strings.ts map.linesAll, linesAllTitle, linesNoRod, fan.legendOther · dirigent:spec/166 C34 -->
<!-- zdroj: app:src/map-line-colors.ts (LINE_HUE z fan-colors.ts jako vějíř Linie, tabulka OKLCH světlý/tmavý, QUARTER_DASH, lineCap, LINE_WIDTH base 3 / fresh 4 / trunk 4.5, pathLineOpacity max(0.55, 1 − věk/60·0.45), LINE_FOCUS_DIM, pointFill, lineSwatch; hlavička: dvojice 50↔95 a 215↔320 se liší světlostí i vzorem; app:cecd72a4 LINE_HUE 258/232/352/5, tabulka OKLCH q0–q3, e1–e7 (dvojice téže strany se liší světlostí)) · src/map-lines.ts lineClassOf (gen ≤ 2 kmen), pointClassOf (rodiče kmen), branchSurname (rodné příjmení, jinak křestní), quarters/eighths · src/ui/map-path-ui.ts drawMapPathLayer (čísla osmin na nejdelší viditelné čáře, LEGEND_WIDTH) · src/ui/map-lines-legend-ui.ts mapLinesLegendHtml (eighthsOff < 2 známé osminy, řádky, neznámý, kmen, pata), mapLinesImplexText, toggleMapLineFocus, setMapLineHover, setMapLineMode (připnutí pryč), setMapLineColors, setMapLegendCollapsed, openMapLinesSheet / closeMapLinesSheets, mapLinesUndatedHtml, offTimeline (count 0: is-unknown, is-off-timeline, swatch is-empty, app caea192a) · strings.ts map.linesOffTimeline, map.linesTitle, linesChip, linesQuarters, linesEighths, linesCollapse, linesRow, linesUnknown, linesTrunk, linesOff, linesImplex, pathUndated, pathUndatedList, pathUndatedTitle, lineE8–lineE15; fan.lineFatherFather… · app 388e5a87, b01693bc, 5853882e, 8e27df4a, 34e82d43 (app:81f2adf0) · spec 054 K1.1, K1.2 · CHANGELOG.cs.md 3.28.0 -->

<a id="A6.5.6"></a>
### A6.5.6 Odtwarzanie drogi do osoby

Z wybraną osobą **Odtwórz** przechodzi całą oś czasu w 24 sekundy, od najstarszego przodka do wybranej osoby.

- **Granice:**
  - rok po roku, żaden nie jest pomijany. Rok, w którym przybył przodek lub cel, trwa pięć razy dłużej niż rok bez
    nich;
  - odtwarzanie kończy się na celu. Kolejne **Odtwórz** zaczyna od początku;
  - wstrzymuje je **Wstrzymaj**, suwak, klawisze ([A6.5.3](#A6.5.3)) i znacznik nad suwakiem;
  - znaczniki nad suwakiem: każda znana ćwiartka w roku swojego najstarszego przodka na mapie, w kolorze rodu
    („nazwisko: najstarszy przodek rok”), i cel na końcu. Kliknięcie znacznika przeskakuje na jego rok;
  - wiersz pod suwakiem mówi, co ostatnio przybyło: „rok · imię · miejsce rodzica → miejsce” z próbką koloru rodu,
    cel pogrubiony. Gdy w jednym roku przybyło kilka osób, pokazuje cel, w przeciwnym razie osobę z najbliższego
    pokolenia. Czytnik ekranu odczytuje wiersz przy zmianie. Bez wybranej osoby wiersza nie ma, a zdanie o miejscach
    bez daty zostaje na pasku stanu;
  - mapa się przy odtwarzaniu nie rusza. Tylko gdy od wybrania osoby nikt jej nie przesunął ani nie przybliżył, a cel
    jest na końcu poza widocznym obszarem, przesuwa się do niego raz;
  - na telefonie **▶** jest bez tekstu, a oś czasu w jednym rzędzie.
- **Obsługa:** aplikacja: mapa → **◷ W czasie** → droga do osoby ([A6.5.4](#A6.5.4)) → **Odtwórz**.
- **Obowiązuje od:** aplikacja 3.28.0

<!-- zdroj: app:src/map-lines.ts pathPlaySchedule (PATH_PLAY_MS 24000, PATH_EVENT_WEIGHT 5, krok rok, součet 24 000), pathAddedIn (nejbližší generace, pak rel, cíl poslední), pathLastAdded · src/ui/map-path-ui.ts playMapPath (konec u cíle), panMapToPathEnd (framed, jednou), renderMapTimeMarks (čtvrtiny podle firstYear, cíl), renderMapTimeCaption (cíl, jinak items[0]; aria-live, aria-valuetext; bez cesty skryto) · src/ui/map-ui.ts toggleMapTimePlay (na konci od začátku), setMapTimeYear (pozastaví), značky → setMapTimeYear · strings.ts map.timeMarkTitle, pathGoalEnd · app cce82a89, 34e82d43 (app:81f2adf0) · ZADANI_UIX_mapa-rody-v-case D5 (ponechat) · spec 054 K2.2 · CHANGELOG.cs.md 3.28.0 -->

<a id="A6.5.7"></a>
### A6.5.7 Mapa z zakresem Wybór

Z zakresem **Wybór** mapa pracuje tylko z osobami wyboru okna ([A6.6](#A6.6)).

- **Co liczy się z wyboru:** punkty miejsc, liczby na pasku, miejsca do odszukania w badaniu ([A6.5.2](#A6.5.2)),
  **Migracja w czasie** razem z zakresem lat ([A6.5.3](#A6.5.3)) i droga przodków ([A6.5.4](#A6.5.4)).
- **Część Wybór** w przełączniku zakresu nosi nazwę wyboru i liczbę osób („Ród Horák · 14”); okno bez wyboru ma tylko
  **Wybór ▾**. Kliknięcie części, która nie jest wybrana, od razu przełącza zakres. Kliknięcie wybranej części albo
  części bez wyboru otwiera menu wyboru ([A6.6](#A6.6)). Wybór ustawiony na mapie jest wyborem okna: Rodzina go potem
  wyróżnia.
- **Miejsce z osobami spoza wyboru:** panel miejsca pokazuje tylko osoby wyboru, a pod nimi „i {n} osób poza wyborem ·”
  z **Całe drzewo** (przełącza zakres). Ślub, z którego w wyborze jest tylko jedno z partnerów, pokazuje się na mapie;
  w panelu jest tylko ten partner.
- **Wyszukiwanie osoby na mapie:** osoba spoza wyboru ma w wyniku etykietę „poza wyborem” i odnośnik **Pokaż w całym
  drzewie** (przełącza zakres na **Całe drzewo**).
- **Droga do osoby:** wybór osoby drogi oferuje tylko osoby wyboru. Gdy cel drogi jest poza wyborem, chip drogi jest
  przygaszony z „· poza wyborem”, droga się nie rysuje, a pasek mówi „Osoba ścieżki jest poza wyborem – ścieżka nie
  jest pokazana.”
- **Pusty wybór:** na środku mapy „Wybór jest pusty.”; wybór, z którego nikt nie ma miejsca: „Nikt z wyboru nie ma
  jeszcze miejsca.” z odnośnikiem do osób bez miejsca ([A6.5.8](#A6.5.8)). Pasek stanu się wtedy nie pokazuje.
- **Wyczyszczenie lub zniknięcie wyboru** przywraca zakres **Ten widok**. Zakres **Wybór** zapamiętany dla drzewa
  obowiązuje tylko wtedy, gdy okno po otwarciu drzewa ma wybór.
- **Okno Miejsca** otwarte z mapy ma ten sam przełącznik zakresu (część **Wybór** tylko wtedy, gdy okno ma wybór)
  i zmienia zakres mapy oraz listę miejsc. Otwarte skądinąd pokazuje miejsca całego drzewa.
- **Telefon:** zamiast przełącznika jest przycisk **Zakres: {nazwa} ▾** obok rodzajów zdarzeń. Otwiera arkusz
  **Zakres**: sekcja **Zakres mapy** (trzy zakresy z liczbami osób), **Zmień wybór** (najwyżej 5 wyborów: rody,
  przodkowie osoby w centrum, listy) i **Wszystkie wybory…** (całe menu wyboru). Telefon w poziomie ma przełącznik jak
  komputer.
- **Obsługa:** aplikacja: mapa → przełącznik zakresu **Ten widok** · **Wybór** · **Całe drzewo** (telefon **Zakres:
  … ▾**); **Na mapie** przy liście osób ([A11.3](A11-lists-of-people.md#A11.3)) i w **⋯** Tabeli ([A6.7.19](#A6.7.19)).
- **Obowiązuje od:** aplikacja 3.31.0
- **Od aplikacji 3.36.0:** wśród szybkich wyborów **Zmień wybór** arkusza **Zakres** jest „Rodzina: {osoba w centrum}”
  przed przodkami. Wybór rodziny ma w arkuszu nazwę z kręgiem i blok z kręgiem, **Zmień…**, **Edytuj…** i **Wyczyść
  wybór** ([A6.6.5](#A6.6.5)).

<!-- zdroj: app:src/map-scope.ts mapScopePersonIds · src/ui/map-ui.ts mapScopePersons (body, počty, mapMissingPlaces, mapTimeHarvest, map-lines) · src/ui/map-scope-ui.ts (díl Výběr: nezvolený → rozsah hned, zvolený nebo bez výběru → nabídka; vyprázdnění selEmpty / selNoPlaces; mimo výběr popupOutside, popupWhole, outside, showInTree; zrušený / zaniklý výběr → 'view'; zapamatovaný 'sel' jen s výběrem; list Rozsah s selectionQuickRows(5)) · src/ui/selection-picker-ui.ts selectionQuickRows (2 rody, předci, seznamy, další rody) · src/places.ts collectPlaces (fact.persons.filter(kept): sňatek jen s osobou výběru) · src/ui/map-path-ui.ts (osoby cesty z výběru, pathOutside) · src/ui/places-manager-ui.ts (rozsah okna Místa jen z mapy) · strings.ts map.scopeSel, scopeSelNamed, scopeAria, scopeGroup, scopeBtn, scopeSheet, scopeSheetSec, scopeViewHint, scopeChange, scopeAll, selEmpty, selNoPlaces, selUnplacedLink, outside, showInTree, popupOutside, popupWhole, popupSelCount, pathOutside · app:90c09692, 95752f6d, 74d3a34e · ZADANI_DEV_vyber-osob §3, §4, §10 · spec 098 (spec 120 K1.1–K1.3) · dirigent:test/vysledek-1121-app-098-vyber-p1.md -->

<a id="A6.5.8"></a>
### A6.5.8 Osoby z wyboru bez miejsca

W zakresie **Wybór** pasek stanu mapy ma drugi wiersz „{n} osób z wyboru nie ma miejsca ›”, gdy co najmniej jedna
osoba wyboru nie ma miejsca w żadnym rodzaju mapy (urodzenie, zgon, ślub lub rozwód, inne wydarzenia osoby i pary).
Miejsce bez współrzędnych liczy się jako miejsce.

- Kliknięcie otwiera **Tabelę** z osobami wyboru i z włączonym chipem **Bez miejsca** ([A6.7.6](#A6.7.6)): przy liście
  w zakresie tej listy, przy innym wyborze w zakresie „Wybór: {nazwa}” ([A6.7.19](#A6.7.19)). Chip można wyłączyć jak
  inne filtry.
- **Granice:** wiersz się nie pokazuje, gdy miejsce mają wszyscy, podczas wyszukiwania współrzędnych oraz przy błędzie
  lub bez internetu.
- **Obsługa:** aplikacja: mapa → pasek stanu → „… nie ma miejsca ›”; przy pustej mapie odnośnik „{n} osób bez
  miejsca ›”.
- **Obowiązuje od:** aplikacja 3.31.0

<!-- zdroj: app:src/places.ts personHasMapPlace (narození, úmrtí, události osoby, svazek start/end/události; místo bez souřadnic se počítá) · src/ui/map-ui.ts renderMapStatus (map-status-unplaced, ne při geocodingu, chybě, offline) · src/ui/map-scope-ui.ts (Tabulka v rozsahu výběru s filter noPlace) · src/ui/table-view/table-ui.ts openTableForSelection · src/ui/table-view/table-filter.ts CHIP_ORDER noPlace · strings.ts map.selUnplaced, selUnplacedLink, table.chip.noPlace, chipNoPlaceTitle · app:2a578474, 39020cf1 · ZADANI_DEV_vyber-osob §5 · spec 120 K1.4 -->

<a id="A6.5.9"></a>
### A6.5.9 Źródło położenia

Każde położenie na mapie niesie informację, kto je wybrał. Według źródła aplikacja mówi, jak pewne jest położenie,
i rysuje punkt pełny albo tylko konturowy.

| Źródło (znak) | Kto wybrał położenie | Zdanie w **Dlaczego tutaj** |
|---|---|---|
| ◆ **Ustalone przez badanie {data}** | badanie z aktów ([R4.1](R4-places.md#R4.1)) | uzasadnienie badania |
| ◆ **Rozstrzygnięto w badaniu {data}** | człowiek w odpowiedzi na pytanie badania ([R4.5](R4-places.md#R4.5)) | „Rozstrzygnął człowiek w badaniu; badanie go nie zmieni.” |
| ✛ **Umieszczono ręcznie** | człowiek pod krzyżykiem na mapie | „Umieszczono na mapie {data}. Nic nie nadpisze położenia ustawionego ręcznie.” |
| ⌖ **Wybrano z mapy** | człowiek z wyników wyszukiwania mapy | „Wybrano z wyników mapy {data}.” |
| ⌖ **Mapa (OpenStreetMap)** | mapa sama według nazwy ([A6.5.1](#A6.5.1)) | „Mapa wybrała je sama według nazwy; nikt nie potwierdził.” |
| ⇄ **Przejęto z innego źródła** | badanie przejęło położenie z innego źródła | – |
| **Źródło położenia nieznane** (bez znaku) | nie jest zapisane, na przykład przy położeniu z wcześniejszej wersji aplikacji | „Starsze położenie: nie wiadomo, kto je wybrał; nikt nie potwierdził.” |

- **Punkt pełny i konturowy:** położenie od badania albo od człowieka mapa rysuje jako punkt pełny. Położenie, które
  wybrała sama mapa, i położenie bez źródła, którego nikt nie potwierdził, rysuje jako punkt konturowy, także
  w **Migracji w czasie**. **Zachowaj** przy podejrzanym położeniu ([R4.4.1](R4-places.md#R4.4.1)) je potwierdza:
  punkt jest pełny, a **Dlaczego tutaj** mówi „Pozostawione przez człowieka po sprawdzeniu.” Gdy położenie się
  zmieni, potwierdzenie przestaje obowiązywać.
- **Legenda** **Punkty na mapie** na pasku stanu: punkt pełny „potwierdzone położenie”, konturowy „wybrała sama
  mapa”, punkt z **!** „podejrzane”. Pokazuje się tylko wtedy, gdy mapa pokazuje oba rodzaje punktów albo podejrzane
  położenie.
- **Dymek miejsca** na mapie ma plakietkę stanu i źródła, a przy każdym położeniu **Dlaczego tutaj ›**: kto wybrał
  położenie i zdanie o pewności, przy położeniu od badania jego uzasadnienie. Przy podejrzanym położeniu jest powód
  („Podejrzane położenie: …”) oraz **Zachowaj**, **Zmień położenie** i **Sprawdź w badaniu**. Na telefonie i na innym
  komputerze niż ten, na którym działa badanie, zamiast ostatniego przycisku stoi „Sprawdzenie w badaniu działa na
  komputerze z badaniem.” (na sparowanym urządzeniu tylko do aplikacji 3.43.0).
- **Granice:**
  - źródło zapisuje się w drzewie razem z położeniem: mapa zapisuje **Mapa (OpenStreetMap)**, wybór z wyników
    **Wybrano z mapy**, umieszczenie pod krzyżykiem **Umieszczono ręcznie**; źródło położenia od badania przychodzi
    z jego zapisem;
  - **Sprawdź w badaniu** nie jest proponowane przy położeniu od człowieka (**Umieszczono ręcznie**, **Wybrano
    z mapy**, **Rozstrzygnięto w badaniu**);
  - badanie dostaje tylko współrzędne, źródła położenia nie ([R4.3](R4-places.md#R4.3)).
- **Obsługa:** aplikacja: mapa → punkt → **Dlaczego tutaj ›**, **Zachowaj**, **Zmień położenie**, **Sprawdź
  w badaniu**; okno **Miejsca** → **Dlaczego tutaj** ([A6.5.10](#A6.5.10)); szczegóły osoby → znak źródła
  ([A6.5.12](#A6.5.12)).
- **Obowiązuje od:** aplikacja 3.37.0 (do aplikacji 3.37.0 **Dlaczego tutaj** było tylko przy położeniu od badania,
  a wszystkie punkty były pełne)

<!-- zdroj: app:721227fd, 0f9f5c38, 1f5c4013, a53a05b6, f987f2bb, abf369d6 (ověřeno na 9acab771) src/place-identity.ts PlaceOrigin, isPersonOrigin, isConfirmedLocation (map/unknown jen s keptAt = hash polohy), placeSureText, ORIGIN glyfy · src/types.ts PlaceGeo.origin · src/places-bridge.ts originOfBy (research/person→decided/adopted→other) · src/ui/map-ui.ts startGeocoding stampedGeo 'map', mapPointMarks, mapBarLegendHtml, bublina whyHere, phoneCheck · src/places-dialog.ts canCheck, hasWhyHere · strings.ts places.origin, places.sure, places.onMap.whyHere, checkMark, phoneCheck, map.legend* -->

<a id="A6.5.10"></a>
### A6.5.10 Okno Miejsca: stan i kto jest na kolei

Okno **Miejsca** pokazuje przy każdym miejscu jego stan i to, kto jest na kolei. Położenia szukają trzy drogi, każda
swoim słowem: **Znajdź** szuka mapa, **Ustal** badanie, **Umieść ręcznie** człowiek.

- **U góry:** przełącznik zakresu (tylko otwarte z mapy, [A6.5.7](#A6.5.7)), kroki **Jak miejsce trafia na mapę**,
  podsumowanie z chipami i działania zbiorcze. Kroki:
  - ⌖ „Mapa (OpenStreetMap) szuka po nazwie – od razu, za darmo, wychodzi tylko nazwa.”;
  - „Badanie – czego mapa nie znajdzie lub znajdzie kilka razy, ustali z zapisów (parafia, powiat, lata) podczas
    swojego przebiegu.” (tylko przy drzewie z badaniem, z plakietką AI);
  - ✛ „Człowiek – gdy nic nie pasuje, umieszcza miejsce ręcznie na mapie. Nic nie nadpisze położenia ustawionego
    ręcznie.”; bez badania „Człowiek – czego mapa nie znajdzie lub znajdzie kilka razy, wybiera się z jej wyników
    lub umieszcza ręcznie. …”;
  - na innym komputerze i na telefonie uwaga „Ustalanie i sprawdzanie działa na komputerze, na którym działa badanie;
    na pytania można odpowiedzieć także stąd, w zakładce Czeka.”, przy starszym badaniu „Ta wersja badania jeszcze nie
    ustala miejsc; stan miejsc z badania jest widoczny.”
- **Kroki zwinięte albo rozwinięte:** przy pierwszym otwarciu na urządzeniu rozwinięte; rozwinięte zawsze, gdy jakieś
  miejsce czeka na wyszukanie (**Jeszcze nie szukano**, **Mapa nie znalazła**); zwinięte, gdy wszystko jest na mapie,
  i na telefonie obróconym poziomo. Na telefonie rozwijają się tylko wtedy, gdy ktoś je tam wcześniej rozwinął.
  W pozostałych przypadkach obowiązuje ostatni wybór; zapamiętuje się na urządzeniu.
- **Grupy i chipy:**

| Grupa (chip) | Stany | Zdanie pod nagłówkiem |
|---|---|---|
| **Czeka na decyzję** (**Do decyzji**) | **Mapa nie znalazła**, **Do potwierdzenia**, **Badanie nie ustaliło**, **Podejrzane położenie** | „Mapa ani badanie nie znalazły pewnego położenia. Decyduje człowiek.” |
| **Nie szukano** | **Jeszcze nie szukano** | „Nikt jeszcze nie szukał.” |
| **Czeka na badanie** (**W badaniu**) | **W kolejce badania**, **Badanie szuka…** | „Ruszy przy najbliższym przebiegu badania.” |
| **Gotowe** | **Na mapie**, **Potwierdzone przez badanie {data}**, **Położenie według miejscowości {miejscowość}** | – |

  - grupy idą w tej kolejności. Chipy idą w kolejności **Do decyzji**, **W badaniu**, **Nie szukano**, **Gotowe**;
    chip **W badaniu** jest tylko przy drzewie z badaniem. Chip pokazuje się tylko z niezerową liczbą, **Gotowe**
    zawsze;
  - nagłówki grup z liczbą są tylko przy sortowaniu **Według stanu** (domyślnym). Nagłówek **Czeka na decyzję** ma
    **Rozstrzygnij w zakładce Czeka (N) ›**, gdy są miejsca do potwierdzenia; nagłówek **Czeka na badanie** ma
    **Uruchom teraz**, gdy jest kolejka, a badanie działa na tym komputerze. Grupa zapisów jednego miejsca układa się
    według swojego najpilniejszego zapisu;
  - stan **Na mapie** ma obok siebie źródło jako osobną plakietkę ([A6.5.9](#A6.5.9)).
- **Działania przy miejscu według stanu:**

| Stan | Działania |
|---|---|
| **Jeszcze nie szukano** | **Znajdź na mapie**, **Ustal w badaniu** |
| **Mapa nie znalazła** | **Szukaj inaczej**, **Ustal w badaniu**, **Umieść ręcznie** |
| **W kolejce badania** | **Usuń z kolejki** |
| **Badanie szuka…** | żadne |
| **Do potwierdzenia** | **Odpowiedz w zakładce Czeka ›** |
| **Badanie nie ustaliło** | **Dlaczego tutaj**, **Ustal ponownie**, **Znajdź na mapie**, **Umieść ręcznie** |
| **Podejrzane położenie** | **Zachowaj**, **Zmień położenie**, **Sprawdź w badaniu**, **Dlaczego tutaj** |
| **Na mapie**, **Potwierdzone przez badanie**, **Położenie według miejscowości** | **Dlaczego tutaj**, **Zmień położenie**, **Sprawdź w badaniu**, **Usuń** (nie przy położeniu według miejscowości) |

  Działania badania są tylko przy drzewie z badaniem. Przy miejscach **Gotowe** jest **Sprawdź w badaniu** tylko przy
  położeniu, którego nie wybrał człowiek.
- **Wyszukiwanie przy miejscu:** otwarcie okna na jednym miejscu (z mapy, menu miejsca, wyszukiwania w drzewie,
  historii lub śledzenia) tylko otwiera jego wyszukiwanie; o mapę aplikacja pyta dopiero po **Znajdź na mapie**,
  **Szukaj** albo z menu miejsca. Pod polem wyszukiwania: „⌖ Szuka mapa OpenStreetMap, tylko po nazwie. Po wyborze
  położenie będzie „Wybrano z mapy”, zapis w drzewie się nie zmienia.”
  - wybór wyniku zapisuje położenie ze źródłem **Wybrano z mapy**, tak samo miejscowość w pobliżu. Wynik
    z ostrzeżeniem obowiązuje od razu jak **Zachowaj**;
  - pusty wynik zapisuje **Mapa nie znalazła** ([A6.5.11](#A6.5.11)) i proponuje „Inne drogi, w tej kolejności:” mapę
    inaczej (inną formę nazwy albo miejscowość w pobliżu), badanie i człowieka. Pod wynikami jest **Żaden nie
    pasuje?**;
  - **Umieść ręcznie**: „✛ Umieszcza człowiek: miejsce trafi pod krzyżyk pośrodku mapy.” Miejsce będzie
    **Umieszczono ręcznie** i badanie go nie zmieni.
- **Działania zbiorcze:** **Ustal wszystkie poza mapą (n)** i **Sprawdź wszystkie położenia (n)** (wcześniej
  **Sprawdź wszystkie przypisania**, [R4.4](R4-places.md#R4.4)). Sprawdzenie pomija położenia, które wybrał człowiek,
  a zbiorcze ustalanie bierze także miejsca **Mapa nie znalazła**.
- **Obsługa:** aplikacja: mapa → **Miejsca**; **Sortowanie** → **Według stanu**; chipy **Do decyzji** · **W badaniu** ·
  **Nie szukano** · **Gotowe**.
- **Obowiązuje od:** aplikacja 3.37.0 (wcześniej okno zaczynało się zdaniem wstępnym, a stany nazywały się **Jeszcze
  nie na mapie**, **Trwa wyszukiwanie…**, **Nieustalone** i **Do sprawdzenia**)
- **Od aplikacji 3.37.0:** mała mapa przy podejrzanym położeniu (**Pokaż na mapie**) pokazuje położenie wśród
  pozostałych miejsc drzewa w wycinku wokół miejsca, a nie całego drzewa (wcześniej wycinek wokół wszystkich miejsc
  drzewa). W wycinku są miejsca drzewa do 60 km, a przy położeniu daleko od rodziny ([R4.4.1](R4-places.md#R4.4.1))
  także miejsca rodziny, od których mierzy się odległość: najbliższe z nich i te, które nie są dalej niż dwukrotność
  jego odległości. Gdy nic z tego nie ma, w wycinku jest najbliższe miejsce drzewa do 300 km, w przeciwnym razie samo
  miejsce (wycinek około 40 km). Mapa nie przybliża się bardziej niż do poziomu 13; pozostałe miejsca drzewa są
  narysowane tam, gdzie wypadną w wycinku.

<!-- zdroj: app:82931802 src/place-find.ts checkMapFit, smallMapView, MINI_MAX_ZOOM 13 · src/place-check.ts farComparedPoints (místa rodiny nálezu „daleko“), PLACE_FAR_KM 60 · src/ui/places-find-ui.ts drawPlaceCheckMap · strings.ts places.find.showOnMap, hideMap · test src/__tests__/place-check-map.test.ts · 387db149 (malá mapa u polohy k prověření od 3.25.0) -->
<!-- zdroj: app:1f5c4013, a53a05b6, f987f2bb, abf369d6, c8d6c28e, 3899773a, 9bf77959 (ověřeno na 9acab771) src/place-identity.ts placeTurn, PLACE_TURNS (decide, none, research, done), PLACE_CHIPS (decide, research, none, done), glyfy stavů · src/places-dialog.ts placeRowActions, canCheck, hasWhyHere, placesStepsOpen, DEFAULT_PLACES_SORT='state' · src/ui/places-manager-ui.ts (bez úvodní věty, kroky, nadpisy skupin jen při state, decide → waitingN, research → runNow) · src/ui/places-identify-ui.ts (run/data-run, searchWho, pick, byTown pick, prázdný výsledek → markPlacesMissed, emptyNext, noneFits, pinHead) · strings.ts places.state, places.dialog.chip, turn, turnSub, steps.*, findAgain, hand, searchWho, empty*, pinHead, research.checkAll, lookAll · v3.36.0 strings places.state -->

<a id="A6.5.11"></a>
### A6.5.11 Mapa nie znalazła

Miejsce, którego mapa szukała i nie znalazła, drzewo zapamiętuje jako **Mapa nie znalazła**. Stan zostaje także po
ponownym otwarciu drzewa, więc pasek stanu mapy i okno **Miejsca** pokazują stan po wyszukiwaniu.

- **Kiedy się zapisuje:** po wyszukiwaniu z paska mapy dla każdego miejsca, którego mapa nie znalazła, i po pustym
  wyniku wyszukiwania jednego miejsca w oknie **Miejsca**. Razem z miejscem zapisuje się data i wypróbowane formy
  nazwy (najwyżej 5).
- **Kiedy znika:** miejsce dostaje położenie (z mapy, wyborem, ręcznie albo od badania), miejsce zmienia nazwę albo
  łączy się z innym. Przy ponownym wczytaniu drzewa z badania zostaje, poza miejscami, które badanie w międzyczasie
  umieściło.
- **Granice:**
  - stan **Mapa nie znalazła** obowiązuje tylko przy miejscu, którego badanie nie ma w swoich zapisach; w przeciwnym
    razie miejsce pokazuje stan badania;
  - zapis jest tylko w drzewie: nie trafia do badania, nie ma kroku **Cofnij**, nie zapisuje się w historii zmian
    i w trybie tylko do odczytu się nie zapisuje. Miejsce z położeniem się nie zapisuje. Drzewo trzyma najwyżej
    50 000 takich miejsc;
  - **Znajdź N miejsc na mapie** znika z paska, gdy mapa szukała już wszystkich miejsc bez położenia w zakresie
    ([A6.5.2](#A6.5.2)). Dopóki jest wśród nich miejsce **Jeszcze nie szukano**, wyszukiwanie bierze wszystkie
    miejsca bez położenia w zakresie, także te, których mapa wcześniej nie znalazła.
- **Obsługa:** aplikacja: okno **Miejsca**, chip **Do decyzji**; przy miejscu **Szukaj inaczej**, **Ustal
  w badaniu**, **Umieść ręcznie**.
- **Obowiązuje od:** aplikacja 3.37.0

<!-- zdroj: app:a53a05b6, 9bf77959 (ověřeno na 9acab771) src/types.ts StromData.placesMissed {at, q} · src/data.ts markPlacesMissed (bez Zpět, bez záznamu změn, mimo otisk, readOnly ignoruje, místa s polohou přeskočí), dropPlacesMissed (setPlaceGeos, přejmenování :3198, sjednocení :3229), sanitizePlacesMissed (50 000, 5 tvarů) · src/quality-dismiss.ts carryOverTreeDecisions · src/place-identity.ts (missed && !rec) · src/ui/map-ui.ts startGeocoding (markPlacesMissed), mapMissingPlaces (bez vyloučení missed), renderMapStatus missingTried · src/place-actions.ts mapBarState after · src/ui/places-identify-ui.ts prázdný výsledek -->

<a id="A6.5.12"></a>
### A6.5.12 Miejsce w szczegółach osoby

W wydarzeniach osoby (szczegóły osoby, oś czasu życia) każde miejsce pokazuje, jak jest z jego położeniem, i proponuje
krok, który jest na kolei.

- **Miejsce bez położenia** ma małą plakietkę stanu (**Jeszcze nie szukano**, **Mapa nie znalazła**, **W kolejce
  badania**…), która otwiera menu miejsca.
- **Miejsce z położeniem** ma tylko przygaszony znak źródła (◆, ✛, ⌖, ⇄; nazwa źródła w podpowiedzi). Położenie bez
  podanego źródła znaku nie ma. Podejrzane położenie ma przed znakiem przycisk **! Podejrzane**, który otwiera menu.
  Nazwa miejsca z położeniem nadal otwiera mapę.
- **Menu miejsca:** w nagłówku plakietka stanu i źródła (przy **Badanie nie ustaliło** także powód). Pozycje według
  stanu:

| Stan | Pozycje |
|---|---|
| **Jeszcze nie szukano**, **Mapa nie znalazła** | **Znajdź na mapie** (główna), **Ustal w badaniu**, **✛ Umieść ręcznie**, **Otwórz w Miejscach** |
| **W kolejce badania** | **Usuń z kolejki**, **Otwórz w Miejscach** |
| **Badanie szuka…** | **Otwórz w Miejscach** |
| **Badanie nie ustaliło** | **Otwórz w Miejscach** (główna), **Ustal ponownie**, **Znajdź na mapie**, **Umieść ręcznie** |
| **Podejrzane położenie** | **Pokaż na mapie**, **Zachowaj** (główna), **Zmień położenie**, **Sprawdź w badaniu**, **Otwórz w Miejscach** |

  Na końcu menu jest dom, gdy miejsce go ma. Działania badania są tylko przy drzewie z badaniem na tym komputerze;
  gdzie indziej jest pod pozycjami jedno zdanie, gdzie badanie ustala miejsca. **Sprawdź w badaniu** tylko przy
  położeniu, którego nie wybrał człowiek. **Zachowaj** potwierdza „Położenie zachowano. Znacznik podejrzanego
  położenia (!) wróci tylko wtedy, gdy położenie się zmieni.”
- **Granice:** na telefonie menu otwiera się jako arkusz. W drzewie tylko do odczytu plakietka jest zwykła, a menu się
  nie otwiera.
- **Obsługa:** aplikacja: szczegóły osoby → **Wydarzenia** → plakietka stanu, **! Podejrzane** albo znak źródła przy
  miejscu.
- **Obowiązuje od:** aplikacja 3.37.0

<!-- zdroj: app:d18e3f8d, b8a443ac, da29d24a (ověřeno na 9acab771) src/place-actions.ts (položky menu podle stavu) · src/ui/place-menu-ui.ts (hlavička se stavem a zdrojem, undet důvod, away věta, sheet na telefonu, dialog.kept) · src/ui/person-modal.ts (odznak stavu, značka zdroje s title, dCheck „! Podezřelé“, zamčený strom prostý odznak) · strings.ts places.dialog.dCheck, kept, map.locate -->

<a id="A6.5.13"></a>
### A6.5.13 Droga przodków przez domy

Drogę do osoby ([A6.5.4](#A6.5.4)) można pokazać także po domach przodków ([S10](S10-houses.md)): każdy przodek stoi
w swoim domu, nie w punkcie miejscowości.

- **Przełącznik:** przy chipie drogi stoi **Miejsca** · **Domy** („Droga po”), tylko gdy co najmniej jeden przodek
  drogi ma dom. Przełączenie przerysowuje drogę bez nowego kadru mapy; wybór jest zapamiętany na urządzeniu. Wybór
  osoby dopisuje do liczby przodków na mapie „· N w domach”.
- **Który dom:** dom urodzenia, inaczej dom pierwszego datowanego miejsca zamieszkania, spisu albo zgonu, inaczej dom
  ślubu. Domy połączone ręcznie ([S10.1.2](S10-houses.md#S10.1.2)) są jednym domem. Przodek bez domu stoi w miejscu
  jak przy drodze po miejscach.
- **Na mapie:**
  - dom z położeniem ([S10.3.1](S10-houses.md#S10.3.1)) to etykieta z numerem domu w kolorach rodu: dom dwóch rodów ma
    przejście kolorów w obramowaniu, dom dwóch pokoleń dwie warstwy jedna za drugą, dom osoby docelowej kółko;
  - dom bez położenia to numer w kreskowanej etykiecie obok punktu swojej miejscowości;
  - przy oddaleniu dom blisko swojej miejscowości składa się do punktu miejscowości (od dwóch domów „⌂ N”);
  - rodzic i dziecko z tego samego domu nie mają między sobą linii.
- **Dymki:** dymek domu podaje nazwę domu, „2 pokolenia · 1890–1920 · nazwisko”, relację każdej osoby do celu (**cel
  drogi**, **ojciec**, **matka**, **3. pokolenie**), **Strona domu ›** i domy miejscowości. Dymek miejscowości mówi
  przy każdej osobie jej dom („čp. 30 – położenie domu nieznane”) ze **Strona domu ›** wśród działań wiersza.
- **Legenda:** stopka liczy przodków w domach („12 przodków w domach, 3 tylko w miejscowości.”) i domy z położeniem
  („Położenie jest znane dla 5 z 8 domów.”); dopóki położenia domów z badania się wczytują, mówi „Położenia domów
  z badań się wczytują · 2 z 8.” (droga przerysowuje się z każdym). Klucz punktów: **dom z położeniem**, **dom bez
  położenia, punkt miejscowości**, **tylko miejscowość**.
- **Warstwa Domy rodu:** przy drodze po domach można ją włączyć. Jej domy rysują się pod drogą (dom drogi tylko raz,
  jako etykieta drogi) i otwierają swój dymek; z włączoną warstwą można wyłączyć także ostatni rodzaj miejsc, a droga
  z domami zostaje. Przy drodze po miejscach i w migracji bez drogi przełącznik warstwy jest wyszarzony
  z wyjaśnieniem. Usunięcie drogi zostawia warstwę taką, jak była ustawiona.
- **Obsługa:** aplikacja: mapa → **◎ Droga do osoby…** → osoba → **Miejsca** · **Domy**.
- **Obowiązuje od:** aplikacja 3.39.0

<!-- zdroj: app:6a624521 src/map-lines.ts ancestorHouse(s) (narození → první datované bydliště, sčítání, úmrtí → sňatek; ručně spojené domy jeden), buildPathModel s houseOf, pathHouseGenerations, pathFoldHouses; src/ui/map-path-ui.ts (štítky, čárkovaný štítek, skládání, bez čáry rodič–dítě v jednom domě, bubliny domu a obce, mapPathUnit na zařízení, bez nového výřezu) · app:8462267c (vrstva Domy rodu při cestě po domech, druhy vypnout, po místech zašedlé, zrušení cesty vrstvu nechá) · app:0d46cf06 (dům u obce vlastní štítek při oddálení s vrstvou) · strings.ts map.pathUnitAria, pathUnitPlaces, pathUnitHouses, pathPickInHouses, housesSummary, housesKnown, housesLoading, keyHouse, keyHouseNoLoc, keyTown, houseGens, houseGenLabel, houseNoLoc, pathRelTarget, pathRelFather, pathRelMother, pathRelGen; houses.mapLayer, mapLayerOffWhy, mapMigOff · CHANGELOG.cs.md 3.39.0 „Cesta předků i mimo V čase a po domech“ · dirigent:spec/145 T19 -->

<a id="A6.6"></a>
## A6.6 Wybór osób

Wybór to jedna nazwana grupa osób, którą ma okno. Obowiązuje we wszystkich widokach okna: Rodzina, Potomkowie
i Wachlarz go wyróżniają, Mapa może pokazać go samego ([A6.5.7](#A6.5.7)), a Tabela może mieć go jako zakres
([A6.7.19](#A6.7.19)). Do danych drzewa wybór się nie zapisuje; listy osób ([A11](A11-lists-of-people.md)) zostają
bez zmian.

| Wybór | Kogo obejmuje | Nazwa na etykiecie i w menu |
|---|---|---|
| ród | rzeczywistych członków rodu ([A4](A4-surnames-and-families.md)) | Ród {ród} |
| przodkowie osoby | przodków osoby jak reguła **Przodkowie osoby** ([A11.2](A11-lists-of-people.md#A11.2)): wszystkie pokolenia albo 1 do 10 | Przodkowie: {osoba} |
| potomkowie osoby | potomków osoby jak reguła **Potomkowie osoby**, wszystkie pokolenia albo 1 do 10 | Potomkowie: {osoba} |
| linia badania | osoby linii badania jak reguła **Linia badania** | Linia: {linia} |
| lista osób | osoby listy | Lista: {lista} |
| rodzina osoby (od aplikacji 3.36.0) | osobę i krewnych w kręgu pokrewieństwa albo według własnych osi ([A6.6.5](#A6.6.5)) | Rodzina: {osoba} · krąg {n} |

- Okno ma najwyżej jeden wybór. Osoby wyboru liczą się na nowo po każdej zmianie drzewa (lista automatyczna i reguła
  przodków, potomków i linii). Osoby zastępcze i osoby, których w drzewie już nie ma, do wyboru nie należą.
- **Wyróżnienie** w Rodzinie, Potomkach i Wachlarzu: osoby wyboru w pełni, pozostałe przygaszone. Przy rodzie żony
  i mężowie, którzy weszli do rodu przez małżeństwo, pokazują się słabiej; do wyboru nie należą.
- **Etykieta wyboru** nad drzewem: „{nazwa} · {n} osób ▾” (otwiera menu wyboru, [A6.6.1](#A6.6.1)), **Ukryj pozostałe**
  ([A6.6.2](#A6.6.2)), **Następna osoba ›** (ustawia w fokusie kolejną osobę wyboru) i × **Wyczyść wybór** (także Esc).
  Pusty wybór ma etykietę z liczbą 0, a **Następna osoba ›** nie działa. Na Osi czasu i na Mapie etykieta się nie
  pokazuje.
- **Inne wyróżnienie** (dowody, kontrola, zmiany na żywo) na czas przykrywa wybór, a etykieta należy do niego. Po jego
  końcu wybór wraca; **Ukryj pozostałe** w czasie przykrycia nie obowiązuje. Wybranie wyboru kończy inne wyróżnienie.
- **Z wyboru nic nie jest narysowane** (po wybraniu wyboru, nie po przywróceniu z pamięci):
  - Rodzina i Wachlarz przesuwają osobę w centrum na osobę wyboru najmniej kroków od niej (przez rodziców, dzieci
    i partnerów; przy remisie na wcześniej urodzoną). Gdy wybór nie jest z nią połączony, osobą w centrum staje się
    założyciel rodu albo osoba, której to przodkowie lub potomkowie; przy linii i liście najwcześniej urodzona osoba
    wyboru;
  - Potomkowie przesuwają osobę w centrum zawsze na założyciela rodu, osobę przodków lub potomków, w przeciwnym razie
    na najwcześniej urodzoną;
  - powiadomienie „Fokus: {osoba}, wybór {nazwa}” ma przycisk **Wróć** ze strzałką wstecz.
  - Na Osi czasu, na Mapie i w Tabeli osoba w centrum się nie przesuwa.
- **Obsługa:** aplikacja: **Wybór ▾** na pasku Rodziny, Potomków i Wachlarza; w menu osoby **Wybierz ›**; etykieta
  wyboru; na telefonie **Więcej → Wybór** ([A6.6.1](#A6.6.1)).
- **Obowiązuje od:** aplikacja 3.21.0 (tylko ród: **Rody** na pasku, w menu osoby **Tylko ród …**); 3.31.0: wybór
  osób (ród, przodkowie, potomkowie, linia badania, lista), menu **Wybór ▾**, **Ukryj pozostałe**; 3.36.0: rodzina
  osoby ([A6.6.5](#A6.6.5))

<!-- zdroj: app:src/view-selection.ts (SelectionRef rod / ancestors / descendants / line / list; selectionPersonIds: realRodMembers, rulePersonIds, listPersonIds; cache na lineage index = změnu dat; selectionLabel předpony) · src/ui/view-selection-ui.ts (jeden výběr okna, selectionGroup: rod faint realRodSpouses, zakrytí jinou skupinou a návrat selectionUncovered, setSelection ukončí jinou skupinu, ne přesun při 'restore') · src/ui/evidence-ui.ts (kind 'selection': štítek ▾ otevře nabídku, Skrýt ostatní, Další osoba, × a Esc = clearSelection; prázdný výběr 0 a Další nedostupné) · src/ui/rod-view.ts moveFocusToSelection (ne timeline, map, table) · src/rod-focus.ts selectionFocusTarget (nejméně kroků, shoda dříve narozený; root = zakladatel / osoba předků a potomků; jinak nejdříve narozený; Potomci vždy root) · strings.ts selection.pill, hideOthers, clear, moved, prefix · app:51ad8fd6, cb97070c, 61873988, 39e84ca0, e5da4a61 · ZADANI_DEV_vyber-osob §0, §1, §8, §9, §12 · spec 098 Rozhodnutí 1–5 (Milan 21. 11. „jak doporucujes“) · dřív: src/ui/rod-view.ts, spec 039, CHANGELOG.cs.md 3.21.0 -->

<a id="A6.6.1"></a>
### A6.6.1 Menu Wybór ▾

Jedno menu wybiera wybór okna wszędzie: na pasku drzewa, na etykiecie wyboru, w części **Wybór** przełącznika zakresu
mapy i na telefonie w arkuszu **Więcej**.

- **Zawartość** od góry do dołu:
  1. pole **Szukaj rodu, osoby, listy…**;
  2. przy wyborze przodków lub potomków blok **Wybór okna**: nazwa i liczba, „Osoba: {osoba}” ze **Zmień…**
     i **Pokoleń** (− i +: wszystkie albo 1 do 10);
  3. **Brak wyboru** (całe drzewo, liczba osób drzewa);
  4. sekcja **Rody** jak dawna lista **Rody** ([A4.4](A4-surnames-and-families.md#A4.4)): rody z paskiem okresu
     i liczbą oraz **Inne rodziny**; tylko gdy drzewo ma ród, który nie jest mały;
  5. sekcja **Przodkowie i potomkowie**: „Przodkowie: {osoba w centrum}” i „Potomkowie: {osoba w centrum}” z liczbami,
     w nagłówku **Inna osoba…**;
  6. sekcja **Linie badań**, tylko w drzewie z liniami;
  7. sekcja **Listy**: listy według nazwy z ikoną rodzaju, rodzajem (przy automatycznej z regułą, przy roboczej
     „zostało a z b”) i liczbą; bez list „Drzewo nie ma jeszcze list.”;
  8. **Zapisz wybór jako listę…** (wybór, który nie jest listą; nie w drzewie tylko do odczytu) otwiera nową listę
     z regułą wyboru ([A11.6](A11-lists-of-people.md#A11.6)); **Listy…** otwiera zarządzanie listami.
- **Wyszukiwanie** przechodzi przez rody (także formy nazwiska), linie, listy i osoby, bez względu na znaki
  diakrytyczne. Znalezione osoby (najwyżej 5, z latami i miejscem) są w sekcji **Osoby** z wierszami „Przodkowie: …”
  i „Potomkowie: …”.
- **Menu osoby:** **Wybierz ›** oferuje rody osoby (ród z urodzenia pierwszy, potem rody, do których weszła przez
  małżeństwo, z co najmniej dwoma rzeczywistymi członkami), **Przodków** i **Potomków** z liczbami (bez nich, gdy
  osoba nie ma przodków lub potomków). Gdy osoba należy do wyboru okna, jest pod tym **Wyczyść wybór**.
- **Telefon:** pasek drzewa przycisku nie ma; w Rodzinie, Potomkach i Wachlarzu jest w arkuszu **Więcej** wiersz
  **Wybór** z nazwą wyboru (bez wyboru **Brak wyboru**), na Osi czasu, Mapie i w Tabeli nie. Menu to arkusz z polem
  wyszukiwania na górze. Telefon w poziomie ma wiersz **Wybór** na końcu wiersza **Widok**. Tablet ma **Wybór ▾** po
  prawej na górnym pasku.
- **Obsługa:** aplikacja: **Wybór ▾** na pasku Rodziny, Potomków i Wachlarza; nazwa ▾ na etykiecie wyboru; menu
  osoby **Wybierz ›**; telefon **Więcej → Wybór**.
- **Obowiązuje od:** aplikacja 3.31.0
- **Od aplikacji 3.36.0:** sekcja z osobą w centrum nazywa się **Osoba** i zaczyna się wierszem „Rodzina: {osoba}”;
  także znalezione osoby mają ten wiersz przed „Przodkowie: …”. Przy wyborze rodziny jest blok **Wybór okna**
  z kręgiem i **Edytuj…**, menu osoby ma **Wybierz › Rodzinę** ([A6.6.5](#A6.6.5)).

<!-- zdroj: app:src/ui/selection-picker-ui.ts (lišta Rodiny, Potomků, Vějíře, ne timeline/map/table; tablet vpravo; každý strom s osobami; MAX_GENERATIONS 10 pak všechny; FOUND_LIMIT 5; rody jen když rodPickerOffered – ne jen malé rody; pole hledání vždy (rod-picker.ts:382); canSave ref ≠ list && !listsReadOnly; saveListOptions; Seznamy osob…) · src/rod-picker.ts selectionPickerHtml (pořadí oddílů, patička) · src/ui/rod-picker-ui.ts wireRodPicker (hledání přes oddíly, bez diakritiky) · src/ui/context-menu.ts (Vybrat ›: rodný rod první, rody sňatkem s ≥ 2 skutečnými členy, Předky / Potomky s počty, Zrušit výběr když osoba patří do výběru) · src/ui/bottom-sheet.ts (řádek Výběr v Rodině, Potomcích, Vějíři; na šířku valueInPair na konci řádku Pohled) · strings.ts selection.* · app:61873988, 07fd4946, a273ef05, 1eb97c1f, 8cfb01da · ZADANI_DEV_vyber-osob §2, §10 -->

<a id="A6.6.2"></a>
### A6.6.2 Ukryj pozostałe

**Ukryj pozostałe** na etykiecie wyboru zostawia w Rodzinie i w Potomkach tylko osoby wyboru: pozostałe karty znikają,
a drzewo rozkłada się na nowo tylko z nich, w granicach osoby w centrum i głębokości **Przodkowie** i **Potomkowie**
([A6.1](#A6.1)). Wybór **Przodkowie: {osoba}** pokazuje więc czysty rodowód osoby.

- Osoba w centrum rysuje się zawsze ([A6.6.3](#A6.6.3)). Widok nigdy nie rysuje więcej kart niż bez filtru.
- Przy rodzie żony i mężowie, którzy weszli do rodu przez małżeństwo, zostają przy swoim członku rodu.
- Linie są tylko między osobami, które są narysowane obie. Rodzina, z której narysowany jest tylko jeden rodzic, wisi
  pod nim. Osoby wyboru bez połączenia z pozostałymi stoją w rzędzie swojego pokolenia jako osobne grupy, w kolejności,
  jaką miałyby w pełnym widoku.
- Zakładki ukrytych krewnych na kartach i **Dzieci i rodzeństwo** ([A6.1.3](#A6.1.3)) liczą tylko osoby wyboru.
- Karta najbliżej środka ekranu zostaje po przełożeniu na miejscu (w przeciwnym razie osoba w centrum); powiększenie się
  nie zmienia.
- Opcja zapamiętuje się z wyborem ([A6.6.4](#A6.6.4)) i wyłącza się z wyczyszczeniem wyboru.
- **Wachlarz** oferuje opcję tylko przy wyborze **Przodkowie: {osoba}**. Wycinki pozostałych osób zostają na swoich
  miejscach jako puste przerywane obrysy (bez imienia, lat, wypełnienia i **+**) i nie da się ich otworzyć ani wybrać
  klawiaturą; wycinki wyboru i środek zostają tam, gdzie były.
- **Granice:** przy każdym innym wyborze Wachlarz tej opcji nie ma (wybór tylko wyróżnia); **Ukryj pozostałe**
  włączone w Rodzinie nic tam nie zmienia i zostaje włączone. Wyniki (obraz, druk, eksport) rysują cały widok; od
  aplikacji 3.33.0 poza plakatem wachlarza ([A6.4.3](#A6.4.3)).
- **Obsługa:** aplikacja: etykieta wyboru → **Ukryj pozostałe** (pole wyboru); na telefonie etykieta jest w jednym
  wierszu, a **Ukryj pozostałe** to tylko pole wyboru bez tekstu.
- **Obowiązuje od:** aplikacja 3.31.0

<!-- zdroj: app:src/layout/pipeline/person-filter.ts (filtr při sběru osob: jen osoby celého pohledu a jejich generace a pořadí, ústřední vždy; restrictSelection: čáry jen mezi nakreslenými, rodina s jedním rodičem pod ním; nespojené osoby ve vlastních skupinách vedle sebe v pořadí celého pohledu) · src/layout/pipeline/index.ts drawnOrder · src/renderer.ts setPersonFilter (Rodina a Potomci; záložky a bulk-family jen osoby výběru tabInView; karta nejblíž středu zůstane, jinak ústřední; přiblížení beze změny; výstupy kreslí celý pohled) · src/ui/evidence-ui.ts (rod: faint partneři do filtru; ve vějíři jen předci: setPersonFilter fan = ref.kind ancestors, syncEvidencePillHide evidence-pill--no-hide) · src/fan-chart.ts buildFanSvg keepOnly (offSector: prázdný čárkovaný obrys, bez +, pointer-events none, aria-hidden; střed vždy) · src/ui/fan-view.ts svgExtras keepOnly (jen obrazovka; výstup fan-chart.ts:1249 bez keepOnly), klávesnice přeskočí · app:493f330c · src/ui/view-selection-ui.ts setHideOthers (pamatuje s výběrem, bez výběru vypnuto) · strings.ts selection.hideOthers, hideOthersTitle · app:39e84ca0, e5da4a61 · ZADANI_DEV_vyber-osob §8 · dirigent:prace/1121-app-098-vyber-p1 (telefon: štítek v jednom řádku, Skrýt ostatní čtvereček 44 px), test/vysledek-1121-app-098-vyber-p1.md · 3.33.0: app:d27235e5 src/ui/export-image-ui.ts buildCurrentPoster getFanKeepOnly (plakát vějíře) -->

<a id="A6.6.3"></a>
### A6.6.3 Osoba w centrum poza wyborem

Osoba w centrum, która do wyboru nie należy, zostaje w Rodzinie i w Potomkach w pełni widoczna, także z **Ukryj
pozostałe**. Na górnej krawędzi karty ma etykietę „poza wyborem”; czytnik ekranu odczytuje „{imię} – poza wyborem”.

- W Wachlarzu środek nie jest przygaszony; etykiety nie ma.
- Śledzenie agenta badania ([S4.1.7](S4-research-from-the-app.md#S4.1.7)) zmienia tylko osobę w centrum, wybór zostaje
  i nie opóźnia przeskoków za agentem. Przeskok na osobę spoza wyboru pokazuje się z etykietą „poza wyborem”.
- **Obsługa:** kliknięcie karty osoby spoza wyboru.
- **Obowiązuje od:** aplikacja 3.31.0

<!-- zdroj: app:src/renderer.ts setEvidenceHighlight (ústřední osoba nikdy dim; mimo výběr card-tag „mimo výběr“, aria; ve vějíři jen střed bez dim) · src/layout/pipeline/person-filter.ts (ústřední vždy) · src/ui/live-follow-ui.ts (skok agenta mění zaměření, výběr nechá a skoky nezdržuje) · strings.ts selection.outside, outsideAria · app:39e84ca0, e5da4a61 · ZADANI_DEV_vyber-osob §7 (sledování), §9 -->

<a id="A6.6.4"></a>
### A6.6.4 Wybór w oknach i w pamięci

Wybór należy do okna i obowiązuje w nim we wszystkich widokach. Dla drzewa zapamiętuje się wybór okna głównego.

| Co | Okno główne | Kolejne okno ([A6.8](#A6.8)) |
|---|---|---|
| wybór i **Ukryj pozostałe** | zapamiętuje się dla każdego drzewa na urządzeniu; po otwarciu drzewa wraca, a osoba w centrum się nie rusza | przy otwarciu przejmuje wybór okna, z którego powstało; potem ma własny i trzyma go do zamknięcia (także po F5) |
| zakres mapy ([A6.5](#A6.5)) | zapamiętuje się dla każdego drzewa | przejmuje go przy otwarciu, potem własny |

- Zmiana wyboru w jednym oknie pozostałych okien nie zmienia. Wyjątkiem jest **Na mapie** z Tabeli kolejnego okna:
  wykonuje je okno główne ([A6.7.19](#A6.7.19)).
- **Wybór, który zniknął** (usunięta lista, ród, który przestał istnieć, usunięta linia badania, usunięta osoba
  przodków lub potomków): wybór się czyści, **Ukryj pozostałe** się wyłącza, a zakres mapy **Wybór** wraca na **Ten
  widok**. Gdy wybór był widoczny (wyróżnienie w Rodzinie, Potomkach lub Wachlarzu, Mapa z zakresem **Wybór**),
  powiadomienie mówi dlaczego: „Wybór wyczyszczony: lista „{lista}” została usunięta.”, „Wybór wyczyszczony: ród {ród}
  przestał istnieć.”, „Wybór wyczyszczony: linia badań została usunięta.”, „Wybór wyczyszczony: osoba {osoba} została
  usunięta.”
- Zablokowane drzewo lub drzewo, które jeszcze się wczytuje, zapamiętanego wyboru nie odrzuca; stosuje się on po
  odblokowaniu lub wczytaniu.
- Dawny wybór rodu (do aplikacji 3.30.0) przejmuje się jako wybór rodu.
- **Obowiązuje od:** aplikacja 3.31.0
- **Od aplikacji 3.36.0:** wybór rodziny osoby znika z usunięciem tej osoby („Wybór wyczyszczony: osoba {osoba}
  została usunięta.”); Oś czasu wraca wtedy do zakresu sprzed **Pokaż na osi** ([A6.3.6](#A6.3.6)).

<!-- zdroj: app:src/settings.ts selectionByTree (migrace rodByTree → { ref rod, hideOthers false }), mapScopeByTree · src/ui/view-selection-ui.ts (hlavní okno zapisuje, další okno jen stav okna; adoptWindowSelection; obnova bez přesunu; selectionDataChanged: zaniklý výběr zrušen, hideOthers vypnuto, toast jen když byl vidět; zapomenout jen u skutečně načtených dat; pending u zamčeného stromu) · src/windows/view-window-state.ts (selection, mapScope v přenášeném stavu; F5) · src/windows/window-show-on-map.ts · src/ui/map-scope-ui.ts (zrušený / zaniklý → 'view') · strings.ts selection.goneList, goneRod, goneLine, gonePerson · app:9f1fe7c4, 27e6a511, 287d10d5, f5e531e9 · ZADANI_DEV_vyber-osob §7, §12 -->

<a id="A6.6.5"></a>
### A6.6.5 Rodzina osoby jako wybór

Wybór **Rodzina: {osoba}** obejmuje osobę i jej krewnych w kręgu pokrewieństwa ([A6.3.5](#A6.3.5)) albo według
własnych osi jak reguła **Rodzina osoby** ([A11.2.6](A11-lists-of-people.md#A11.2.6)). Nazwa wyboru niesie krąg:
„Rodzina: {osoba} · krąg 2”, przy własnych osiach „· własny”; na telefonie krótko „Rodzina: J. Horák · 2”.

- **Skąd:**
  - **Wybór ▾** i część **Wybór** przełącznika zakresu: wiersz „Rodzina: {osoba}” („… · krąg 1”) w sekcji **Osoba**
    nad „Przodkowie: …” i „Potomkowie: …”, dla osoby w centrum i dla znalezionych osób ([A6.6.1](#A6.6.1));
  - menu osoby **Wybierz › Rodzinę** z liczbą osób, krąg 1;
  - **⋯** strony osoby, na górze **Rodzina** z notką „zaznacza rodzinę w widoku, z którego otwarto stronę” i liczbą:
    strona się zamyka, a rodzina (krąg 1) zostaje wybrana w widoku pod nią; nad Tabelą z zakresem **Wybór**;
  - szczegóły osoby na Osi czasu: **Pokaż na osi** i **Rodzina na osi** ([A6.3.6](#A6.3.6)).
- **Na Osi czasu** wybranie rodziny skądkolwiek działa jak **Pokaż na osi**: zakres osi **Wybór**, a × na pasku
  przywraca wybór i zakres sprzed. Gdzie indziej rodzina staje się wyborem okna, a zakres widoku się nie zmienia.
- **Blok Wybór okna** w **Wybór ▾**, gdy wyborem jest rodzina: **Rodzina osoby** i liczba osób, „Osoba: {osoba}” ze
  **Zmień…** (inna osoba z tym samym kręgiem lub osiami), krąg − / + jak w sekcji **Rodzina** ([A6.3.5](#A6.3.5))
  i **Edytuj…**.
- **Edytuj rodzinę** (okno z **Edytuj…**): warunek **Rodzina osoby** z osobą, kręgami, szybkim wyborem i osiami
  ([A11.2.6](A11-lists-of-people.md#A11.2.6)), na dole liczba osób, **Anuluj** i **Zastosuj**. **Zastosuj** wybiera
  wynik: krąg, gdy osie dokładnie odpowiadają kręgowi, w przeciwnym razie własne osie.
- **Zapisz wybór jako listę…** zapisuje rodzinę jako listę z regułą **Rodzina osoby** ([A11.6](A11-lists-of-people.md#A11.6)).
- **Telefon:** arkusz **Zakres** (Mapa, Oś czasu, Tabela) ma w wierszu **Wybór** nazwę rodziny, a pod nią „krąg {n} ·
  {co krąg dodaje}” albo „własny · {reguła}”, pod zakresami blok z kręgiem, **Zmień…**, **Edytuj…** i **Wyczyść
  wybór**. Wśród szybkich wyborów **Zmień wybór** jest „Rodzina: {osoba w centrum}” przed przodkami.
- **Zniknięcie:** usunięta osoba rodziny czyści wybór jak przy przodkach i potomkach ([A6.6.4](#A6.6.4)).
- **Granice:** **Wybierz › Rodzinę** i **Rodzina** w ⋯ strony tylko przy osobie, która ma w kręgu 1 co najmniej
  jednego krewnego. W drzewie tylko do odczytu nie ma **Edytuj…**.
- **Obsługa:** aplikacja: **Wybór ▾** → **Rodzina: …**; menu osoby **Wybierz › Rodzinę**; ⋯ strony osoby
  → **Rodzina**; telefon arkusz **Zakres**.
- **Edytor osoby:** **Rodzina** z liczbą osób oferuje także ⋯ w wierszu rodu edytora osoby, za **Stroną osoby**;
  wybiera rodzinę w widoku pod edytorem. Tylko przy osobie, która ma w kręgu 1 co najmniej jednego krewnego.
- **Obowiązuje od:** aplikacja 3.36.0

<!-- zdroj 3.36.0: app:987412b7 src/ui/person-modal.ts personModalFamilyItem (kind family, kruh 1, počet, jen s někým kromě osoby; po item person) · strings.ts personPage.familySel · dirigent:spec/166 C30 -->
<!-- zdroj: app:e3372b02, 1631a97d src/view-selection.ts (kind family: familySpecOf, ringSet přes familySet, selectionLabelText „· kruh N“ / „vlastní“, selectionLabelShort iniciála + příjmení · číslo), src/view-selection-ref.ts (fam:<id>[:2-4|all|:x:<osy>]) · src/ui/selection-picker-ui.ts personRows (Rodina osoby před Předci/Potomci, kruh 1, i nalezené osoby), familyBlock (cond.family, počet, osoba, kruh, Upravit… ne isReadOnly), selectionQuickRows (2 rody, rodina a předci, seznamy, další rody; nejvýš 5), saveListOptions family · src/ui/family-axes-dialog.ts selectPersonFamily (Časová osa → showFamilyOnAxis; jinak setSelection; ze stránky osoby nad Tabulkou rozsah sel), editSelectionFamily, showFamilyAxesDialog (dlgTitle, dlgApply, počet), familyAxesValue (kruh, jinak osy) · src/ui/context-menu.ts selectionMenuRows (menuFam s počtem, jen s někým kromě osoby) · src/ui/person-page-ui.ts personPageFamilyItem (familySel, familySelNote, počet) · src/ui/scope-seg-ui.ts showScopeSheet (familyScopeName, familyScopeBlockHtml) · src/ui/view-selection-ui.ts goneText person · strings.ts selection.famRow, menuFam, edit, changePerson, prefix.family, personPage.familySel, familySelNote, lists.rules.family.dlgTitle, dlgApply, scope.* · app:640827fa · CHANGELOG.cs.md 3.36.0 „Rodina osoby jako výběr“ · dirigent:spec/164 K2.1, K2.2, §5, §6, §8, §9, §10 -->

<a id="A6.7"></a>
## A6.7 Tabela

Tabela pokazuje całe drzewo w wierszach: każdą osobę, każdy związek, każde wydarzenie albo każde źródło, z danymi
w kolumnach. Służy do szukania luk, sprzeczności i ustaleń kontroli w całym drzewie. Nie zależy od głębokości
**Przodkowie** i **Potomkowie**.
Widok Tabela opiera się na tabeli Ondřeja Chrpy.

- **Wiersze:** przełącznik **Wiersze**: **Osoby** · **Związki** · **Wydarzenia** · **Źródła** · **Domy**. Każdy typ
  wierszy ma własne kolumny, filtr i sortowanie.
  - **Osoby:** jeden wiersz na osobę drzewa; osoby zastępcze (puste miejsce dla nieznanego rodzica) się pomija.
  - **Związki:** jeden wiersz na związek, który ma co najmniej jednego rzeczywistego partnera. **Partner 1** to ten
    z pary, kto jest krewnym osoby głównej; w przeciwnym razie pierwszy partner związku.
  - **Wydarzenia:** jeden wiersz na wydarzenie drzewa ([A6.7.10](#A6.7.10)).
  - **Źródła:** jeden wiersz na źródło drzewa ([A6.7.11](#A6.7.11)).
  - **Domy** (aplikacja nowsza niż 3.41.0): jeden wiersz na dom drzewa ([S10](S10-houses.md)), tylko do odczytu.
    Kolumny **Miejscowość**, **Numer domu** (także starsze), **Nazwa domu**, **Mieszkańcy**, **Okres** i **Położenie**
    (dokładne, tylko według miejscowości albo brak); w **Kolumnach** można dodać **Wygląd**, **Rody** i przy drzewie
    z badaniem **Stan badania**. Kliknięcie numeru otwiera stronę domu. Wyszukiwanie, filtry, grupowanie według
    miejscowości, zapisane widoki oraz eksport CSV i XLSX działają jak gdzie indziej, **Zakres** domów nie dotyczy.
    Eksport z ochroną osób żyjących pomija osoby i wydarzenia mniej więcej z ostatnich 100 lat oraz dom, który ma tylko
    niedawne wpisy. Zaznaczone domy idą **Do listy…** ([A11.13](A11-lists-of-people.md#A11.13)).
- **Osoba główna** to osoba w centrum drzewa ([A6.1](#A6.1)). Według niej liczy się kolumnę **Pokrewieństwo z osobą
  główną** i chip **Krewni**: przodkowie osoby głównej (także ona sama) i wszyscy ich potomkowie. Partnerzy, którzy
  weszli do rodziny przez małżeństwo, do nich nie należą.
- **Pokolenie** 1 to najstarsze pokolenie drzewa; partner ma pokolenie swojego partnera.
- **Żyjący** (kolumna, wartość „żyjący”) liczy się jak ochrona osób żyjących
  ([S11.1](S11-protecting-living-people.md#S11.1)).
- Nad tabelą jest liczba („42 z 120 osób”) i sortowanie („Sortowanie: …”). Pole **Szukaj osoby...** na pasku
  narzędzi w tabeli wybiera wiersz osoby i przewija do niego; osoba w centrum się nie zmienia. Od aplikacji 3.36.0
  to pole **Szukaj w drzewie…** ([A9.10](A9-using-the-app.md#A9.10)); znaleziona osoba wybiera się w tabeli tak samo.
- **Osoba w centrum między widokami:** po przełączeniu na Tabelę wiersz osoby w centrum jest aktywnym wierszem
  i tabela przewija się do niego (wybrany wiersz, który jej dotyczy, zostaje; gdy filtr lub wyszukiwanie osobę
  pomija, aktywnego wiersza nie ma). Po przełączeniu z Tabeli osobą w centrum jest osoba aktywnego wiersza: przy
  związku ten partner, który już jest osobą w centrum, w przeciwnym razie **Partner 1**; przy wydarzeniu osoba
  w centrum, gdy jest wśród jego osób, w przeciwnym razie pierwsza osoba; wiersz źródła osoby w centrum nie zmienia.
- **Granice:**
  - wyróżnienie rodu ([A6.6](#A6.6)) w tabeli się nie stosuje; ród można wybrać chipem **Ród** ([A6.7.6](#A6.7.6)), od
    aplikacji 3.31.0 także wybór okna jako zakres ([A6.7.19](#A6.7.19));
  - kolumny, chipy i widoki badania są tylko w drzewie z badania ([A6.7.14](#A6.7.14));
  - drzewo tylko do odczytu (śledzone drzewo, drzewo zapisane nowszą wersją aplikacji, zablokowane drzewo, od
    aplikacji 3.33.0 także drzewo w trybie przeglądania) tabela tylko pokazuje: „Tylko do odczytu: edycji i „To nie
    błąd” tu nie ma.” Przeglądanie, filtr, sortowanie i eksport CSV i XLSX działają; widoku nie można zapisać,
    przemianować ani usunąć;
  - przycisków ze strzałkami wstecz i dalej w lewym dolnym rogu (poprzednia i następna osoba centralna) ani Alt+← / Alt+→ w Tabeli nie ma:
    tabela nie pokazuje osoby centralnej i nie zmienia jej podczas pracy;
  - **od aplikacji 3.30.0** Alt+← / Alt+→ w tabeli prowadzą wstecz i naprzód po skokach przez imiona osób
    ([A6.7.16](#A6.7.16)); osoby centralnej i tak nie zmieniają.
- **Od aplikacji 3.30.0:** **Zakres ▾** zawęża tabelę do listy osób ([A6.7.19](#A6.7.19)), a **⋯** Tabeli (przy każdej
  szerokości; na komputerze ukryte, dopóki tabela nie ma wierszy) oferuje **Grupuj według ›** ([A6.7.20](#A6.7.20))
  i **Zapisz jako listę osób…** ([A11.6](A11-lists-of-people.md#A11.6)).
- **Od aplikacji 3.33.0:** w trybie przeglądania tabela nie ma ponadto kolumn kontroli, wiarygodności i badania,
  kolumn kompletności, oznaczeń w komórkach, wiersza pokrycia ([A6.7.4](#A6.7.4)) ani zapisu reguły; edycja wiersza
  otwiera szczegół osoby do czytania ([A9.9.1](A9-using-the-app.md#A9.9.1)).
- **Obsługa:** w przełączniku widoków **Tabela** (za **Mapa**); na telefonie, tablecie i w oknie do 1024 px **Tabela**
  na dolnym pasku ([A9.5](A9-using-the-app.md#A9.5); do aplikacji 3.27.0 **Więcej → Widok → Tabela**). Widok jest zapamiętywany jak pozostałe ([A6.1.1](#A6.1.1)).
- **Obowiązuje od:** aplikacja 3.27.0

<!-- zdroj: app:78bdac63 src/ui/table-view/table-columns.ts HOUSE_COLUMNS, table-houses.ts, strings.ts table.rows.houses · spec 198 -->
<!-- zdroj: 3.36.0: app:cc8fc500 src/ui/search.ts:100 revealTablePerson (pole placeholderTree) -->
<!-- zdroj: app:src/ui/table-view/table-model.ts ROW_TYPES, buildTableModel (isPlaceholder ven, svazek aspoň s jedním skutečným partnerem), bloodOf (předci hlavní osoby a všichni jejich potomci), makeContext (homeId, isLivingPerson) · table-columns.ts unionPartners (pokrevní partner jako Partner 1), gen (assignGenerations + 1), kin (findRelationship, kinSelf) · src/ui/table-view/table-ui.ts tableReadOnly (isReadOnly: viewMode, isLocked, isNewerData) · src/data.ts:655 isReadOnly · src/ui/bottom-sheet.ts:443 (do 3.27.0 Více → Pohled: Vějíř, Mapa, Tabulka; od 3.28.0 app:4b1373a7 index.html bb-view-table, commit bb5e4d12) · table-bar.ts countText, sortText · perf-budget test 5 000 osob · strings.ts viewModeSwitch.table, table.rows, rowType, rowTypeNote, countOf, sortedBy, readOnly, readOnlyShort · commity c34c47ff, 1b72e6d8 · spec 073 U2 · Události a Prameny (spec 073 U3 P2, K5.1–K5.4): commity 8de751c2, 63ed9def, 1a3a49f1, 3cf69ffa, strings.ts table.rows.events, rows.sources, perf-budget 5 000 osob (Události) a 2 000 pramenů · poděkování: Milan 10. 11. (dirigent:prace/1110-doc-tabulka, bod 4) · CHANGELOG.cs.md 3.27.0 · dirigent:prace/1110-app-tabulka-p1 · Žijící: strings.ts table.col.living, table.living (commit 7e648e24) · ústřední osoba mezi pohledy: commit 75de3a9b (T54 F1) · ↩ ↪ a Alt+šipky v Tabulce skryté: commity 79764eba, b1cbe546 (T54 G14) · režim prohlížení: app:ae207f3a, e8557654 src/ui/table-view/table-columns.ts checkColumn, columnKept, table-ui.ts setChecksOffer(!isBrowse), coverage, conflictAt, issueAt, tableRuleList, tableRowAction edit → detail -->

<a id="A6.7.1"></a>
### A6.7.1 Związki w tabeli osób

Osoba z dwoma i więcej związkami ma w tabeli osób własny wiersz, a pod nim podwiersz dla każdego związku („Związek 2
z 3”). Wiersz osoby ma w kolumnie **Partner** liczbę („3 związki”), a pozostałe kolumny związku puste.

- Związki idą w kolejności ślubów jak w drzewie ([A6.4](#A6.4)): **Związek 1** to ten, który ma na karcie oznaczenie
  „1. ∞”. Związek bez daty ślubu jest ustawiany według najpóźniejszej możliwej daty ślubu (wcześniejszej z rozwodu
  i urodzenia pierwszego dziecka); związek bez tych dat idzie za pozostałymi. Przy remisie decyduje kolejność związków
  osoby w danych. Pusta rodzina zastępcza („?”) idzie na koniec w kolejności zapisu.
  - **Od aplikacji 3.33.0:** u osoby z ręczną kolejnością małżeństw związki idą w ręcznej kolejności ([A6.1.7](#A6.1.7)).
- **Zwinięte:** wiersz osoby pokazuje pierwszy związek i liczbę pozostałych. Domyślnie jest rozwinięte; wbudowany
  widok **Luki** ma związki zwinięte.
- **Filtr w kolumnie związku** ocenia się przy każdym związku osobno. Osoba zostaje, gdy spełnia go co najmniej jeden
  związek; pozostałe chowają się pod wiersz „2 związki poza filtrem · pokaż”. Pokazane są przygaszone do następnej zmiany
  filtru.
- **Sortowanie według kolumny związku** bierze pierwszy związek, który spełnia filtr.
- Osoba z jednym związkiem ma jego dane bezpośrednio w swoim wierszu.
- Podwiersz związku niesie tylko ustalenia swojego związku. Ustalenia osoby (np. wiek matki przy urodzeniu) i paski
  zwiniętych grup zostają w wierszu osoby.
- **Obsługa:** **Rozwiń związki** / **Zwiń związki** (na telefonie w menu **⋯**); klawisze → i ← w kolumnie **Imię
  i nazwisko**, * dla wszystkich osób; menu wiersza. Stan zapisuje się z widokiem ([A6.7.7](#A6.7.7)).

<!-- zdroj: app:src/ui/table-view/table-subrows.ts defaultUnionCollapse (collapsed: false), isExpanded, setAllExpanded, passingUnions, personPassesUnions, sortUnionOf, buildLines · table-model.ts unionsInMarriageOrder (marriagesInOrder z src/marriage-order.ts: Svazek 1 = „1. ∞“; bez data sňatku podle rozvodu nebo prvního dítěte; shoda podle seznamu partnerships osoby; zástupné rodiny „?“ za nimi v pořadí dat; commit 2e0346f9, T13) · table-views.ts BUILTIN_VIEWS gaps (unions collapsed) · strings.ts table.unionsN, unionKofN, hiddenUnions, expandAll, collapseAll · commity 8833da14, 8192621d · nálezy podřádku: commit 75de3a9b (T54 F6) -->

<a id="A6.7.2"></a>
### A6.7.2 Kolumny

Kolumny są w grupach. Które są widoczne i w jakiej kolejności, jest częścią widoku ([A6.7.7](#A6.7.7)).

| Wiersze | Grupy kolumn |
|---|---|
| **Osoby** | **Osoba** · **Urodzenie i chrzest** · **Rodzice** · **Związki** · **Rozwód** · **Zgon i pochówek** · **Wydarzenia** · **Źródła** · **Wiarygodność i badanie** · **Kontrole** |
| **Związki** | **Para** · **Ślub** · **Rozwód** · **Dzieci i źródła** |

- **Imię i nazwisko** (przy związkach **Partner 1**) jest zawsze przypięte po lewej; nie da się go odpiąć ani ukryć.
  Sortuje się według nazwiska, potem imienia. Składa się z części imienia i nazwiska, dlatego jest osobna kolumna **Imię** (domyślnie ukryta), którą
  można edytować w komórce ([A6.7.15](#A6.7.15)). **Nazwisko** to nazwisko po ślubie, w przeciwnym razie rodowe; **Nazwisko rodowe** to zapisane nazwisko.
  **Od aplikacji 3.36.0** **Nazwisko** to nazwisko tak, jak je pokazuje **Wyświetlanie nazwiska**
  ([A4.6](A4-surnames-and-families.md#A4.6)), bez tytułów, jak na kartach; według niego sortuje się także **Imię
  i nazwisko**.
- **ID badania** pokazuje tylko numer osoby z badania (P…). **Nr ref.** to numer referencyjny osoby (REFN), tak jak
  przyniósł go plik GEDCOM (i jak wraca do niego); sortuje się i filtruje jako tekst.
- **Otwarte pytanie**, **⇄ W innym drzewie** (drzewa na tym urządzeniu, w których osoba jest) i **Stan osoby**
  (oznaczenie udokumentowania i wiarygodności z karty, słowami; sortowane od najsilniejszego; od aplikacji 3.27.0 według wiarygodności
  cytatów, [S7.2](S7-reliability-and-verification.md#S7.2)) są w każdym drzewie.
  Grupa **Badanie** jest tylko w drzewie z badania ([A6.7.14](#A6.7.14)).
- **Wydarzenia** (**Zawód**, **Miejsce zamieszkania**, **Wyznanie**, **Służba wojskowa**, **Emigracja**,
  **Wykształcenie**) pokazują każdą wartość raz, najnowszą pierwszą.
- Kolumny **Wiarygodność …** i **Pewność z badania** mają wartość tylko w drzewie z badania
  ([S7](S7-reliability-and-verification.md)).
- Kolumny **Imię**, **Nr ref.**, **Otwarte pytanie**, **⇄ W innym drzewie** i **Stan osoby** są domyślnie ukryte.
- **Od aplikacji 3.36.0:**
  - w grupie **Osoba** kolumna **Inne formy imienia i nazwiska**, domyślnie ukryta: inne formy imienia osoby (inna
    pisownia, przydomek, nazwa od gospodarstwa) oddzielone przecinkami;
  - w grupie **Rodzice** kolumny **Relacja z ojcem** i **Relacja z matką**, domyślnie ukryte: rodzaj więzi
    z rodzicem z edytora osoby (**Biologiczny**, **Adopcyjny** …; bez zapisu **Biologiczny**), bez tego rodzica
    **Nie dotyczy**.
- **Od aplikacji 3.30.0:** przy związkach w grupie **Dzieci i źródła** kolumna **Zdjęcie** z miniaturą zdjęcia pary,
  domyślnie ukryta; filtr **ze zdjęciem** / **bez zdjęcia** ([A12.6](A12-portrait-and-couple-photo.md#A12.6)).
- **Od aplikacji 3.30.0:** przy osobach w grupie **Osoba** kolumna **Dodano**, domyślnie ukryta: dzień, w którym osoba
  doszła do drzewa ([A11.7](A11-lists-of-people.md#A11.7)), w języku aplikacji. Osoba bez tej danej ma „wcześniej”
  szarą kursywą; komórka jest pusta, więc jest na końcu w obu kierunkach sortowania i znajduje ją **Tylko puste**.
  Sortuje się według chwili dodania (w obrębie dnia według czasu), filtr daty według roku.
- **Od aplikacji 3.30.0:** przy osobach w grupie **Osoba** kolumna **Linia**, domyślnie ukryta: linia osoby względem
  osoby w centrum drzewa ([A6.1.5](#A6.1.5)) słowami, **Ojcowska**, **Ojcowska i matczyna**, **Matczyna**, **Potomek**
  (przy rodzicach tej samej płci **Linia 1. rodzica**, **Linia 1. i 2. rodzica**, **Linia 2. rodzica**), przed tekstem
  znak w wybranym kształcie (przy **Bez kształtu** tylko tekst). Osoba bez linii ma pustą komórkę. Sortuje się w tej
  kolejności, puste na końcu; filtr według wartości. Z kolumną **Linia badania** grupy **Badanie** ([A6.7.14](#A6.7.14))
  nie ma związku.
- **Granice:** zwinięta grupa to wąski pasek; pokazuje najwyższy poziom ustalenia w swoich komórkach. Na telefonie
  przypięte imię i nazwisko jest węższe, a nagłówek można tylko czytać, nie zmieniać.
- **Obsługa:**
  - panel **Kolumny** („12 z 58”): **Szukaj kolumny**, grupy z polem wyboru **wszystkie**, przeciąganie kolejności,
    **Wiersz pokrycia**, **Przywróć domyślne**, **Gotowe**;
  - menu w nagłówku kolumny: **Sortuj rosnąco**, **Sortuj malejąco**, **Dodaj do sortowania** (Shift + kliknięcie),
    **Filtr…**, **Przypnij do lewej** / **Odepnij**, **Przesuń w lewo** / **Przesuń w prawo**, **Ukryj kolumnę**,
    **Zwiń grupę …** / **Rozwiń grupę …**; przy kolumnie obliczonej „Obliczono z: …”;
  - szerokość kolumny przez przeciągnięcie krawędzi nagłówka.
- **Kolejność kolumn:**
  - w części przypiętej każdą przypiętą kolumnę można przesunąć na dowolne miejsce wśród przypiętych, także
    **Imię i nazwisko** (nie musi być pierwsze);
  - poza częścią przypiętą kolumna przesuwa się tylko w obrębie swojej grupy;
  - przesunięcie, którego nie da się wykonać, nie jest oferowane: w menu nagłówka brakuje **Przesuń w lewo** albo
    **Przesuń w prawo**, w panelu **Kolumny** strzałki ↑ albo ↓.
- **Od aplikacji 3.28.0:** przypięte kolumny w dowolnej kolejności. Do 3.27.0 **Imię i nazwisko** było zawsze pierwsze
  i nie dało się go przesunąć, przypięte kolumny przesuwały się tylko w obrębie swojej grupy, a przesunięcie, którego
  nie dało się wykonać, było wyszarzone.
- **Od aplikacji 3.33.0:** w drzewie z numerami domów związki mają w grupie **Ślub** kolumnę **Dom ślubu**: dom
  miejsca i adresu ślubu, tak jak go czyta dom wydarzenia ([S10.11](S10-houses.md#S10.11)), z linkiem do strony domu.
  Sortuje się według miejscowości i numeru. „Obliczono z: miejsca i adresu ślubu oraz domów połączonych ręcznie”.
  Drzewo bez domów kolumny nie oferuje.

<!-- zdroj 3.36.0: app:8acad4e9 src/ui/table-view/table-columns.ts:524 shownSurnameCell (shownNameParts), řazení jména · app:cc5dbd22 :528 aka (nameVariants) · app:3d4e93eb :617–618 fRel, mRel, parentRelCell (bez rodiče naCell, jinak parentRelType, výchozí biological) · strings.ts table.cols.aka, fRel, mRel, parentRelType, table.na · dirigent:spec/166 C20, C21, C27 -->
<!-- zdroj: 3.33.0: app:e1d7dc37 src/ui/table-view/table-columns.ts wHouse (group wed, computed, needsHouses, houseCell), isColumnOffered houseOffer / setHouseOffer, table-houses.ts (any, řazení rank obec a číslo) · app:c7af1b3f strings.ts table.computedWhat.wHouse · strings.ts table.col.wHouse · spec 145 T9 §5 -->
<!-- zdroj: app:4b1373a7 src/ui/table-view/table-state.ts normalizeColumns (zamčený sloupec ukotvený, kdekoli v ukotvené části), columnRun (ukotvená část: [0, pinned − 1]; mimo ni skupina), canMoveColumn, moveColumnBy · table-headmenu.ts headMenuItems (moveLeft/moveRight jen canMove; Skrýt ne u zamčeného; Uvolnit ne u zamčeného) · table-colpanel.ts (šipka jen pro možný posun) · commit 19dbb595 (dřív columnRun locked = 1, disabled/aria-disabled) · dirigent:spec/082-tester-3.28 K2.1 -->
<!-- zdroj: app:src/ui/table-view/table-columns.ts PERSON_GROUPS, UNION_GROUPS, katalog sloupců (surname marriedSurname || lastName, birthSurname lastName, researchId /^P\d{1,7}$/, eventValues nejnovější první, sortKey jména), pinnedWidth 156 na telefonu · table-state.ts MIN_COLUMN_WIDTH, BAND_WIDTH, lockedColumn · table-checks.ts bandSeverity · table-colpanel.ts panelGroups · table-headmenu.ts headMenuItems · strings.ts table.group.*, col.*, columns, columnsCount, searchColumn, all, pinnedLabel, resetColumns, done, coverageRow, sortAsc, sortDesc, sortAdd, sortAddHint, filterColumn, pin, unpin, moveLeft, moveRight, hide, collapseGroup, expandGroup, computedFrom · commity 89602f35, 49b96d92, e4a35406 · refn (skupina person, textCell p.refn; commit 7e648e24, T54 F3), question, crossTree (crossTreeCell), personStatus (personStatusCell, cardStatus, CARD_STATUS_CLASSES), strings.ts table.col.refn, question, crossTree, personStatus · „Celé jméno“ (id `name`) a sloupec firstName, záhlaví „Ref. číslo“ bez „(REFN)“: commity 79764eba, 8fdf52ca (T54 G10, G3) · 3.30.0: app:45f7ca2a table-columns.ts:732 uPhoto (group uextra, skrytý) · app:0971647c table-columns.ts addedCell (dateCell, sortKey + zlomek dne, bez údaje emptyCell s textem earlier), sloupec added (group person, nenabízí se ve výchozím stavu), strings.ts table.col.added, table.earlier · e2e/person-list-table.spec.ts, src/__tests__/table-view-added.test.ts · app:cecd72a4 table-columns.ts lineage (group person, skrytý, getFocusPersonId, řazení paternal → both → maternal → descendant, prázdné poslední, filtr hodnot), table-grid.ts lineageHtml (znak ve zvoleném tvaru), strings.ts branchColors.tableColumn, tableBoth, tableDescendant, tableSlotBoth · app:675e1c5e strings.ts table.col.rLine „Linie výzkumu“ (do 3.29.0 „Linie“), src/__tests__/table-column-labels-unique.test.ts -->

<a id="A6.7.3"></a>
### A6.7.3 Wartości obliczone i zastępcze

Czego w drzewie nie zapisano, ale da się to policzyć z danych, tabela oblicza. Niczego przy tym do drzewa nie
zapisuje.

| Wartość | Jak się liczy |
|---|---|
| wiek (przy urodzeniu dziecka, ślubie, zgonie) | z dat z dokładnym dniem („67”); z roku, miesiąca lub zakresu jako zakres („28–29”); z daty z ok., przed lub po jako szacunek („≈ 67”) |
| zastępcza data i miejsce | bez urodzenia chrzest („chrz. 3.5.1850”), bez zgonu pochówek („poch. …”); wiek z nich to szacunek (≈) |
| **Różnica wieku zapisanego** | o ile lat zapisany wiek wychodzi poza zakres wieku z dat („+3”, „−2”); wieku słownego i wieku z ok., przed, po się nie porównuje |
| **Długość związku** | od ślubu do rozwodu, w przeciwnym razie do pierwszego zgonu z pary |
| **Kolejność wśród rodzeństwa**, **Liczba rodzeństwa**, **Liczba dzieci**, **Liczba związków**, **Liczba źródeł** | z powiązań i źródeł drzewa |

- Daty mają przed sobą słowo dokładności (**ok.**, **przed**, **po**). Niepewna data jest podkreślona kropkami; nie
  jest to ustalenie. Datę sortuje się według jej początku.
- **Granice:** wieku się nie liczy, gdy koniec poprzedza początek. Kolumny zgonu mają przy osobie żyjącej **Nie
  dotyczy** (przy **Kompletność zgonu** „żyje”). **Wiek ojca/matki przy urodzeniu** bez zapisanego rodzica to **Nie
  dotyczy**.
- **Obsługa:** podpowiedź przy komórce („Chrzest, urodzenie nieznane”, „Pochówek, zgon nieznany”); przy kolumnie
  obliczonej w menu nagłówka „Obliczono z: …”; legenda **Oznaczenia** ([A6.7.13](#A6.7.13)).

<!-- zdroj: app:src/ui/table-view/table-columns.ts ageCell (přesně / rozsah ageRangeBetween / ≈ approxAgeBetween; nic, když konec před začátkem), dateCell, qualifierWord, birthOrBaptism, deathOrBurial (náhrada, ≈), gapCell (recordedAgeGap), unionLength, naCell, parentsOf · src/dates.ts:448 ageRangeBetween, recordedAgeGap · table-model.ts dateNumber (začátek rozsahu) · strings.ts table.na, living, subst.*, qual.*, computedFrom, from.* · commit 8833da14 -->

<a id="A6.7.4"></a>
### A6.7.4 Kompletność i wiersz pokrycia

Kolumny **Kompletność …** mówią, ile śledzonych pól jest wypełnionych, w procentach.

| Kolumna | Liczy się z |
|---|---|
| **Kompletność urodzenia** | data, miejsce, ojciec, matka, źródło |
| **Kompletność związku** | data, miejsce, partner, źródło ślubu; przy związku bez ślubu (**Partnerzy**, **W separacji**) tylko partner |
| **Kompletność zgonu** | data, miejsce, źródło (nie przy osobie żyjącej) |
| **Kompletność ogółem** | urodzenie, każdy związek i zgon, ważone liczbą pól |

- Wartość zastępcza (chrzest, pochówek) pola nie wypełnia. Podpowiedź przy komórce wypisuje, czego brakuje („brak:
  miejsce urodzenia, źródło urodzenia”).
- **Wiersz pokrycia** pod nagłówkiem pokazuje przy każdej kolumnie, ile procent wierszy ma wartość („wypełniono
  64 %”, podpowiedź „77 z 120”). Słowo „wypełniono” stoi w pierwszej kolumnie, jakakolwiek to jest (od aplikacji 3.28.0;
  wcześniej w kolumnie imienia i nazwiska), także w eksporcie XLSX. Przy kolumnach **Kompletność …** pokazuje średnią kompletność wierszy (podpowiedź
  „średnia z 120”). Liczy tylko wiersze, które są właśnie widoczne (po filtrze i wyszukiwaniu). Komórek
  **Nie dotyczy** się nie liczy; przy kolumnach związku liczą się związki, które spełniają filtr. Poniżej 50 % liczba
  jest pogrubiona; bez komórki, której by dotyczyła, jest „–”.
- **Związek bez ślubu** (typ **Partnerzy** lub **W separacji**): puste komórki ślubu (data, miejsce, wiek i wiek
  zapisany obojga, różnica wieku zapisanego, świadkowie, **Wiarygodność ślubu**) mają „–” z podpowiedzią „Nie dotyczy:
  związek bez ślubu” i nie liczą się ani do wiersza pokrycia, ani do kompletności. Wartość, która mimo to tam jest
  (początek związku z formularza związku), pokazuje się jak dotąd.
- **Obsługa:** **Wiersz pokrycia** w panelu **Kolumny** (na telefonie w **⋯**); zapisuje się z widokiem.

<!-- zdroj: app:src/ui/table-view/table-columns.ts compCell, unionComp (pole a váhy, náhrada nevyplní) · table-coverage.ts cellFilled, columnCoverage, coverageCell, coverageLabel (LOW pod 50 %) · table-subrows.ts coverageUnionsOf · strings.ts table.compList.*, compField.*, missing, missingNone, compCounts, coverage, coverageOf · rozhodnutí Milan 10. 11. (spec 073, bod 5) · commit 8833da14 · průměr u sloupců úplnosti (kind percent): table-coverage.ts columnCoverage average, strings.ts table.coverageAverage, i XLSX, commit 56f3418c (T54 G12) · „vyplněno“ v prvním sloupci: app:4b1373a7 table-ui.ts coverageOf (firstId), table-xlsx.ts labelAt, commit 19dbb595 · svazek bez sňatku: table-columns.ts unionWithoutWedding (partners, separated), weddingCell, oneUnionFields (jen partner), strings.ts table.naNoWedding, compList.unionNoWedding, commit 8fdf52ca (T54 G5, MILAN.md rozhodnutí 21) -->

<a id="A6.7.5"></a>
### A6.7.5 Ustalenia kontroli w komórkach

Tabela pokazuje ustalenia Jakości danych ([A5](A5-tree-check.md)) bezpośrednio przy danej, której dotyczą: komórka
jest podbarwiona i ma oznaczenie poziomu. Kontrola działa nad całym drzewem w tle, gdy aplikacja jest wolna.

| Poziom | Oznaczenie w legendzie |
|---|---|
| **błąd** | „Dane są ze sobą sprzeczne.” |
| **do sprawdzenia** | „Nietypowa wartość warta sprawdzenia.” |
| **trop** | „Trop do poszukiwań, nie błąd.” |
| **nietypowe** (☆) | „Ustalenie oznaczone „To nie błąd”.” |

- Ustalenie trafia do komórki danej: wiek rodzica przy urodzeniu do **Wiek ojca/matki przy urodzeniu** przy dziecku,
  ustalenie dotyczące ślubu do wieku i daty ślubu, zapisany wiek do zapisanego wieku i jego różnicy, zgon przed
  urodzeniem do obu dat i wieku, zdarzenie do kolumny zdarzenia, różnica wieku partnerów do partnera, możliwy
  duplikat do imienia i nazwiska, zapis miejsca do komórek z tym miejscem. Ustalenie bez własnej komórki jest tylko
  w kolumnach kontroli.
- Kolumny grupy **Kontrole**: **Ustalenia** (liczba; „…”, dopóki kontrola trwa), **Najwyższy poziom**, **Nietypowe,
  sprawdzone** (liczba ustaleń oznaczonych **To nie błąd**).
- Ustalenie oznaczone **To nie błąd** ([A5.7](A5-tree-check.md#A5.7)) zostaje w komórce jako **nietypowe**
  („Nietypowe, ale sprawdzone”) i nie liczy się do ustaleń.
- **Granice:** drzewo tylko do odczytu nie pozwala oznaczyć ustalenia („Drzewo tylko do odczytu: nie można oznaczać
  ustaleń.”).
- **Obsługa:** kliknięcie oznaczenia otwiera dymek (na telefonie panel od dołu): poziom, tekst ustalenia, „Ustalenie
  1 z 2” i
  - **To nie błąd** (powiadomienie „Oznaczono: to nie błąd” z **Cofnij**); przy nietypowym **Zgłaszaj ponownie**;
  - **Jakość danych ›** otwiera okno Jakości danych na grupie tego ustalenia; przy nietypowym na liście oznaczonych.

  Komórki **Ustalenia** i **Najwyższy poziom** otwierają listę wszystkich ustaleń osoby (kliknięcie, Enter,
  stuknięcie; na telefonie panel od dołu): przy każdym poziom, tekst i kogo lub czego dotyczy; zgłaszane według
  poziomu, oznaczone **To nie błąd** na końcu.

  Legenda **Oznaczenia** („Oznaczenia w komórkach”) objaśnia też niepewną datę, wiarygodność, wartość zastępczą,
  obliczenie i **Nie dotyczy**. Jak które oznaczenie wygląda: [A6.7.13](#A6.7.13).

<!-- zdroj: app:src/ui/table-view/table-checks.ts severityRank, parentAgeColumn, issueTargets (mapování nálezů na buňky), buildCheckIndex, CHECK_COLUMNS, applyChecks · table-ui.ts whenIdle (validateTreeData jednou), cellFindings · table-bubble.ts bubbleHeading, bubbleHtml, legendHtml, openBubblePanel, sheetElement · src/ui/tree-stats.ts showTreeValidationDialog (focus: skupina otevřená a posunutá; označené → seznam) · strings.ts table.sev.*, unusualChecked, notError, reReport, toQuality, dismissedToast, roNote, checksRunning, findingOf, legend, legendTitle, legendKind.*, legendText.* · commity 19cf28ea, e530019b, 59a8eed0 · seznam nálezů osoby z buněk Nálezy a Nejvyšší úroveň: commit 75de3a9b (T54 F5) -->

<a id="A6.7.6"></a>
### A6.7.6 Filtr, wyszukiwanie i sortowanie

Filtr wybiera wiersze, wyszukiwanie zawęża je dalej, sortowanie ustala kolejność.

- **Chipy** tabeli osób (związki chipów nie mają, wydarzenia i źródła mają własne, [A6.7.10](#A6.7.10), [A6.7.11](#A6.7.11)): **Żyjący**, **Zmarli** (wykluczają się), **Krewni**, **Ród** (wybór rodów),
  **Pokolenie** (zakres), **Kilka związków**, **Bez daty urodzenia**, **Niepewna data** (urodzenia lub zgonu),
  **Bez źródła**, **Z ustaleniami** (błąd lub do sprawdzenia; trop nie), **Nietypowe**, **Niepotwierdzone z badania**
  (tylko drzewo z badania). Chipy ustaleń czekają na kontrolę („Gdy sprawdzanie się skończy”). Co się nie zmieści,
  jest w **Więcej (n)**.
  - **Od aplikacji 3.31.0:** za **Bez daty urodzenia** jest chip **Bez miejsca**: osoby bez miejsca urodzenia, ślubu,
    zgonu ani innego wydarzenia, czyli bez miejsca, które pokazałaby mapa ([A6.5.8](#A6.5.8)).
  - **Od aplikacji 3.33.0:** w drzewie z numerami domów za **Bez miejsca** są chipy **W domu z historią** (urodzenie,
    ślub, spis, zamieszkanie lub zgon w domu powyżej progu, [S10.1](S10-houses.md#S10.1)) i **Bez domu** (żadnej
    takiej danej w żadnym domu). Wykluczają się.
- **Filtr w kolumnie** (**Filtr…** w nagłówku) według rodzaju kolumny:
  - wartości z listy (płeć, stan związku, poziom ustalenia, ród …);
  - zakres **od**–**do** (przy dacie **Rok**, przy wieku, liczbie i procentach liczba);
  - tekst: **zawiera** · **zaczyna się od** · **jest** · **nie jest** (bez względu na wielkość liter i znaki
    diakrytyczne; chip „Kolumna = wartość ×” lub „Kolumna ≠ wartość ×”; szybko z menu komórki,
    [A6.7.15](#A6.7.15));
  - przy każdym **Tylko puste** · **Tylko wypełnione**.
- Obowiązują wszystkie filtry naraz. Liczba filtrów jest na **Filtry (n)**, wszystko anuluje **Wyczyść filtry**. Bez
  wiersza: „Nic nie pasuje do filtru”.
- **Szukaj w tabeli:** od 2 znaków, bez względu na wielkość liter i znaki diakrytyczne, w widocznych kolumnach
  i w podwierszach związków; trafienia są wyróżnione, nad tabelą jest ich liczba.
- **Sortowanie:** kliknięcie nagłówka sortuje rosnąco, kolejne kliknięcie malejąco, trzecie sortowanie anuluje;
  sortuje się tylko według tej kolumny. Shift + kliknięcie dodaje kolumnę jako kolejny klucz (kolejne kliknięcie go
  odwraca, trzecie usuwa). Strzałka ↑ ↓ przy nagłówku ma numer kolejności klucza. Puste wartości są zawsze na końcu,
  w obu kierunkach. Liczby w tekście sortują się jak liczby.
- **Granice:** wyszukiwanie nie zapisuje się w widoku ([A6.7.7](#A6.7.7)).
- **Od aplikacji 3.30.0:**
  - wykluczenia się sumują: każde **Bez „{wartość}”** z menu komórki ([A6.7.15](#A6.7.15)) jest osobnym chipem
    „{Kolumna} ≠ {wartość} ×” obok głównego filtru kolumny, w tej samej i w innej kolumnie. × usuwa tylko swój chip,
    **Wyczyść filtry** wszystkie. Formularz chipu edytuje tylko ten chip, formularz w nagłówku główny filtr kolumny;
  - drugie **Tylko „{wartość}”** w kolumnie dodaje wartość: „Ojciec = A lub B” (od czterech wartości „A, B +2”),
    wiersz przechodzi z dowolną z nich. **Bez** takiej wartości znowu ją usuwa (przy ostatniej staje się z niej
    wykluczenie), **Tylko** wykluczonej wartości wykluczenie usuwa. W kolumnie z wartościami z listy wybrane wartości
    dodają się i ubywają tak samo;
  - chip „= …” (i nagłówek kolumny, dopóki jego filtr to **jest**) ma zamiast pola tekstowego wartości kolumny do
    zaznaczenia: na górze zaznaczone, pod nimi pozostałe w kolejności kolumny, każda raz (ta sama osoba, w przeciwnym
    razie ten sam tekst bez względu na wielkość liter i znaki diakrytyczne). Zaznaczona wartość przybywa, odznaczona
    znika, a z ostatnią znika chip. **zawiera**, **zaczyna się od** lub **nie jest** przywraca pole tekstowe
    z pierwszą zaznaczoną wartością. Na telefonie wiersze listy mają 48 px;
  - osoba, której imię i nazwisko w drzewie pokazuje też inna osoba, ma w chipie, na liście wartości i w podsumowaniu
    filtrów rok urodzenia: „Jan Horák (ur. 1850)”. Pozostałe wartości są bez zmian;
  - widok zapisuje chipy ([A6.7.7](#A6.7.7)), widok zapisany wcześniej otwiera się bez zmian, a wersja danych
    zostaje. Starsza aplikacja stosuje wszystkie wykluczenia, a z „A lub B” tylko pierwszą wartość;
  - wiele chipów skraca się „…”, **Wyczyść filtry** zostaje w wierszu.

<!-- zdroj: 3.33.0: app:e1d7dc37 src/ui/table-view/table-filter.ts CHIP_ORDER (…noPlace, histHouse, noHouse…), HOUSE_CHIPS (jen houses().any()), setChip (histHouse × noHouse), personPassesChip (lived().history, !lived().any), table-houses.ts lived (livedAtHouse, overThreshold) · strings.ts table.chip.histHouse, noHouse · spec 145 T9 §5 -->
<!-- zdroj: app:src/ui/table-view/table-filter.ts CHIP_ORDER, setChip (Žijící × Zemřelí), personPassesChip (finding: chyba nebo k ověření; unusual; unconfirmed jen researchTree, relN/relB/relD), CHECK_CHIPS, rodChoices, generationSpan, filterKindOf, cellPasses, foldText · table-filterbar.ts SEARCH_DELAY_MS, columnFilterForm, chipChoiceForm · table-state.ts řazení (vzestupně → sestupně → vypnuto; Shift přidá, otočí, odebere; prázdné na konci; Intl.Collator numeric) · strings.ts table.chip.*, chipRod, chipGen, moreN, filters, clearFilters, search, matches, noMatch, checksWait, matchContains, matchStarts, rangeFrom, rangeTo, rangeYears, onlyEmpty, onlyFilled · commity dd1d74bc, e64b8b06, fc746037 · je / není: strings.ts table.matchEquals, matchNotEquals (commit 05d9a9ab, T54 F4) · 3.30.0: app:ec39d469 table-filter.ts isExclusionItem, addWithoutFilter, addOnlyFilter (or, picked), removeColumnItemAt, mainItemIndex, setColumnFilter(at), equalValues · strings.ts joinOr (od 4 hodnot „A, B +2“), table.filterOr · app:8891a860 table-filter.ts columnEqualValues, equalChoices, equalsOf, equalValueLabel, namesakes, table.nameBorn (nar.), table-filterbar.ts (.tv-ff-values, 48 px na telefonu) · CHANGELOG.cs.md 3.30.0 „Filtry Tabulky“ · spec 103 K1.1–K1.5 · dirigent:test/vysledek-1116-app-103-tabulka.md, vysledek-1116-app-103-odkazy-083-razeni.md -->

<a id="A6.7.7"></a>
### A6.7.7 Widoki tabeli

Widok to zapisane pod nazwą ustawienie tabeli. Wbudowane widoki to gotowe odczytania drzewa; własny widok zapisuje
sobie człowiek.

| Widok wbudowany | Wiersze | Co pokazuje |
|---|---|---|
| **Przegląd** (domyślny dla osób) | osoby | imię i nazwisko, data i miejsce urodzenia, data zgonu, wiek w chwili zgonu, partner, data ślubu i wiek przy nim, ustalenia, kompletność ogółem; sortowanie według daty urodzenia |
| **Urodzenia i rodzice** | osoby | urodzenie i chrzest, rodzice, ich wiek przy urodzeniu, kompletność urodzenia; sortowanie według daty urodzenia |
| **Śluby** (domyślny dla związków) | związki | para, data i miejsce ślubu, wiek i zapisany wiek obojga, stan, świadkowie, rozwód, dzieci, długość, źródła, kompletność; sortowanie według daty ślubu |
| **Zgony** | osoby | zgon, przyczyna, pochówek, wiek i zapisany wiek w chwili zgonu, kompletność zgonu; chip **Zmarli**; sortowanie według daty zgonu |
| **Źródła i cytaty** | osoby | liczba źródeł, udokumentowanie, wiarygodność urodzenia i zgonu; od najmniejszej liczby źródeł |
| **Luki** | osoby | kompletność ogółem i według części, urodzenie, rodzice, źródła; od najmniej kompletnych; związki zwinięte |
| **Kontrole** | osoby | poziom i liczba ustaleń, daty, wiek rodziców, ślub; chip **Z ustaleniami**; od najwyższego poziomu, potem liczby ustaleń |
| **Wszystkie wydarzenia** (domyślny dla wydarzeń) | wydarzenia | typ, osoba lub para, data, miejsce, wiek w chwili wydarzenia, chrzestni, świadkowie, celebrans, źródło; sortowanie według daty |
| **Wszystkie źródła** (domyślny dla źródeł) | źródła | tytuł, archiwum, księga i sygnatura, online, osób, faktów, przeczytane w badaniu, transkrypcja; sortowanie według tytułu |

- **Widok zapisuje:** typ wierszy, kolumny (kolejność, szerokości, przypięcie, zwinięte grupy), wiersz pokrycia, filtr,
  sortowanie i rozwinięcie związków; od aplikacji 3.30.0 także zakres ([A6.7.19](#A6.7.19)) i grupowanie wierszy
  ze zwiniętymi grupami wierszy ([A6.7.20](#A6.7.20)), przy źródłach nie. Nie zapisuje wyszukiwania, wyboru wiersza
  ani przewinięcia.
- Zmieniony widok ma etykietę **zmieniono** i opcje **Zapisz**, **Zapisz jako nowy**, **Odrzuć zmiany**. Widok
  wbudowany się nie zmienia ani nie można go przemianować czy usunąć; jego zmiany można tylko **Zapisz jako nowy**.
  Własny widok: **Zmień nazwę…**, **Usuń** (z potwierdzeniem). Własne widoki są uporządkowane według nazwy.
- Bieżący stan tabeli aplikacja pamięta dla każdego drzewa na tym urządzeniu; po odświeżeniu strony lub aktualizacji
  aplikacji tabela jest taka, jaka została. Należą do niego niezapisane zmiany każdego widoku, także tego, z którego
  się przełączono: po powrocie widok nadal ma etykietę **zmieniono**. **Zapisz**, **Zapisz jako nowy** i **Odrzuć
  zmiany** je załatwiają. Uszkodzona część bieżącego stanu zostaje pominięta.
- **Zapisane widoki są częścią drzewa** (wersja danych 17): zapisanie, zmiana nazwy i usunięcie mają krok wstecz
  i wpis w historii zmian. Idą z drzewem do kopii zapasowej (JSON), a przy wydzieleniu części drzewa także do nowego
  drzewa. GEDCOM ich nie niesie; drzewo z badania zachowuje je przy wczytaniu nowej wersji. Uszkodzony widok przy
  wczytaniu się pomija.
- **Od aplikacji 3.37.0 (badanie 1.42.0):** widoki idą z wysłaniem do badania, badanie zwraca je w każdej kolejnej
  wersji drzewa, a urządzenie ma je tak jak komputer ([S2.2.4](S2-edits-from-the-app.md#S2.2.4),
  [S5.18](S5-phone.md#S5.18)). Przy wczytaniu wersji z badania widoki są scalane pojedynczo: wygrywa nowsza zmiana,
  usunięcie obowiązuje także po drugiej stronie. GEDCOM niesie je tylko w eksporcie **Do udostępnienia innym**
  w trybie **Pełne dane** z całym drzewem ([S6.6](S6-tree-from-another-program.md#S6.6)).
- **Granice:** starsza aplikacja (od 3.19.0) otwiera drzewo zapisane aplikacją 3.27.0 tylko do odczytu i nigdy go nie
  zapisuje; po aktualizacji aplikacji drzewo można znowu zmieniać.
- **Obsługa:** menu **Widok** na pasku tabeli (**Wbudowane**, **Własne**, **Zapisz jako nowy…**, **Zmień nazwę…**,
  **Usuń**).

<!-- zdroj: app:0a1c0a22, c34a8e7a src/ged-lists.ts _STROM_VIEW, mergeAppItems (_UPD, _DEL), src/data.ts tableViewsDeleted · src/ui/import-export.ts wholeFile · research:9e415881, 1d553cdc src/core/apprecords.ts views.json · spec/168 K1.1, O4 -->
<!-- zdroj: app:src/ui/table-view/table-views.ts BUILTIN_VIEWS (9: overview, births, marriages, deaths, sources, gaps, checks, events, allSources), defaultViewId (události → Všechny události, prameny → Všechny prameny), defaultViewId, viewFromState, viewChanged, uniqueViewName, customViews (podle jména), workStorageKey strom.table.{treeId}, readTableWork, writeTableWork · table-columns.ts výchozí sloupce pohledů (:683 Sňatky, DEFAULT_VIEWS.events, .sources) · src/table-views-data.ts sanitizeTableView, keepTableViews (verze z výzkumu ponechá pohledy) · src/data.ts:298 sanitizeTableViews při načtení, :1720 saveTableView, deleteTableView (krok zpět, historie změn) · src/subtree.ts:148 · src/types.ts STROM_DATA_VERSION 17, StromData.tableViews · src/tree-manager.ts:630 isTreeNewer, src/data.ts:649 isNewerData (jen ke čtení, od aplikace 3.19.0) · src/ui/research-ui.ts, conflict-decide-ui.ts keepTableViews · strings.ts table.view, views.*, viewName.* (events, allSources), changed, save, saveAs, discard, builtinNote, saveAsMenu, renameMenu, deleteMenu, builtinLocked, viewWhat, deleteConfirm · commity d19a5942, c2d48747, 8ca649ff · neuložené změny všech pohledů v pracovním stavu (localStorage) se sanitizací: commit b1cbe546 (T54 G9, varianta c) -->

<a id="A6.7.8"></a>
### A6.7.8 Akcje wiersza i edycja

Kliknięcie wybiera wiersz (także podwiersz związku); strzałki, Page Up/Down i Ctrl+Home/End przesuwają wybór, Esc go
anuluje.

| Akcja | Co zrobi |
|---|---|
| **Pokaż w drzewie** | przełącza na widok Rodzina z osobą jako osobą w centrum, wyśrodkowaną i wyróżnioną |
| **Otwórz osobę** (Enter) | otwiera stronę osoby |
| **Edytuj…** (dwuklik) | otwiera edycję osoby; przy podwierszu związku i w tabeli związków relacje osoby w tym związku |

- W tabeli związków akcje dotyczą osoby **Partner 1**.
- W tabeli wydarzeń dotyczą pierwszej osoby wiersza, a **Edytuj…** otwiera edycję tego wydarzenia ([A6.7.10](#A6.7.10));
  w tabeli źródeł jest **Otwórz źródło** ([A6.7.11](#A6.7.11)).
- Po edycji powiadomienie „Zapisano: …”, wiersz krótko mignie, a wiersze zostają w kolejności. Wiersz, który już nie
  spełnia filtru, zostaje z etykietą „nie pasuje do filtru” do następnej zmiany sortowania, filtru lub widoku. Zmianę
  z badania zgłasza „Badanie zmieniło 3 dane: …”.
- Jedną daną można edytować także bezpośrednio w komórce ([A6.7.15](#A6.7.15)).
- **Od aplikacji 3.30.0:** menu wiersza (i panel wiersza na telefonie) ma **Dodaj do listy ›** dla osób wiersza, wybór
  przez kilka wierszy **Dodaj N osób do listy ›**; w zakresie listy stałej także **Usuń z listy**
  ([A11.5](A11-lists-of-people.md#A11.5), [A6.7.19](#A6.7.19)).
- **Granice:** w drzewie tylko do odczytu **Edytuj…** nie ma ani **Dodaj do listy ›**.
- **Obsługa:** przyciski ⌖ ▤ ✎ na końcu wiersza, nad żadnym tekstem komórki: przy myszy pokażą się, gdy wskaźnik
  był na wierszu poza nimi, przy wybranym wierszu także ze wskaźnikiem gdzie indziej; menu wiersza (prawy przycisk;
  także rozwinięcie związków). Stuknięcie palcem w wiersz (telefon, wąskie okno, urządzenie obsługiwane głównie
  dotykiem) otwiera panel z akcjami i ze związkami („Związek 1: … · Edytuj ›”).
- **Od aplikacji 3.28.0:** kliknięcie myszą lub piórem tylko wybiera wiersz i komórkę na każdym urządzeniu, także na
  laptopie z ekranem dotykowym, tablecie z myszą i w wąskim oknie; decyduje wskaźnik kliknięcia, nie urządzenie. Do
  3.27.0 na urządzeniu dotykowym i w wąskim oknie każde kliknięcie otwierało panel wiersza. Akcje wiersza stoją na
  jego końcu, więc kolumna osób ma na wybranym wierszu całą szerokość.

<!-- zdroj: app:src/ui/table-view/table-ui.ts tableMethods (tableRowAction: tree → Rodina, focus, highlight; open; edit → dialog osoby / panel vztahů na svazku), personOfRow (Partner 1), keepWork · table-refresh.ts keepOrder, watchEdit, changedKeys, bridgeChanges, namesList · table-grid.ts FLASH_MS · strings.ts table.act.*, dblClickHint, actionsOf, unionWith, editMore, staleRow, savedToast, bridgeToast · commity da6b9786, de46ae30, e4a35406 · od 3.28.0: table-grid.ts clickPointerType, isMouseLikePointer, table-ui.ts onRowClick (panel jen klepnutí a isPhoneBar | isCoarsePointer), commit ee38c7a6; rowActions ⌖ ▤ ✎ v .tv-acts-dock, armRowActions (myš a pero), commit 80c2ffb9 -->

<a id="A6.7.9"></a>
### A6.7.9 Eksport CSV i XLSX

Eksport zapisuje tabelę tak, jak jest widoczna, do pliku dla programów arkuszy kalkulacyjnych: **CSV** lub **XLSX**
(skoroszyt Excela).

- **Co trafia do pliku:** widoczne kolumny w kolejności tabeli (kolumny zwiniętej grupy w całości) i wiersze po
  filtrze, wyszukiwaniu i sortowaniu. Wartości są takie, jak pisze je tabela: daty w zapisie aplikacji, „ok. …”,
  „≈ 67”, „chrz. …”, „–”.
- **Wiersze:** bez filtru i wyszukiwania do pliku trafiają wszystkie wiersze („Wszystko widoczne · 120 osób”).
  Z filtrem lub wyszukiwaniem jest wybór:
  - **Widoczne** (domyślnie): tylko wiersze, które tabela pokazuje, z liczbą i przypomnieniem filtru („Widoczne · 28
    z 866 osób (obowiązuje filtr: …)”);
  - **Wszystkie … bez filtru** („Wszystkie osoby bez filtru · 866”): wszystkie wiersze tego typu w kolejności według
    sortowania, bez filtru i wyszukiwania.

  Wiersz z etykietą „nie pasuje do filtru” ([A6.7.8](#A6.7.8)) do widocznych nie należy.
- Osoba z dwoma i więcej związkami: pierwszy związek, który spełnia filtr, jest w jej wierszu, każdy kolejny
  w wierszu kontynuacji z pustymi danymi osoby. Za imieniem i nazwiskiem jest kolumna **Związek** („1 z 3”).
- **CSV:** tekst, UTF-8 ze znacznikiem BOM, separator średnik, końce wierszy CRLF; komórka, która w arkuszu
  kalkulacyjnym uruchomiłaby się jako formuła, jest unieszkodliwiana. Oznaczenia ustaleń i kolory się nie eksportują.
- **XLSX:** jeden arkusz nazwany według widoku.
  - Wiersz 1 to grupy kolumn (scalone komórki), wiersz 2 nagłówek, wiersz 3 wiersz pokrycia ([A6.7.4](#A6.7.4)).
    Przypięte kolumny tabeli i te trzy wiersze są w arkuszu zablokowane.
  - Każda grupa kolumn to konspekt: można ją zwinąć, jej pierwsza kolumna zostaje. Wiersze kontynuacji związków są
    o poziom niżej pod wierszem osoby (poziom 2 konspektu wierszy).
  - Komórka z ustaleniem **błąd** lub **do sprawdzenia** jest podbarwiona, a ustalenia ma w komentarzu. Trop
    i nietypowe nie mają ani koloru, ani komentarza.
  - Liczby, wiek w pełnych latach i kompletność są liczbami (kompletność i pokrycie jako procent); reszta to tekst,
    tak jak pisze go tabela (także „≈ 67”, „28–29”, daty). Tekst nigdy nie staje się formułą. Link źródła jest
    w komórce jako link.
- **Od aplikacji 3.30.0:** w zakresie listy osób pierwsze kolumny to **#** i przy liście roboczej **Gotowe** (✓)
  ([A6.7.19](#A6.7.19)); pogrupowana tabela ma przed nimi kolumnę **Grupa** ([A6.7.20](#A6.7.20)).
- **Plik:** `{drzewo}_{widok}_{RRRR-MM-DD}.csv` lub `.xlsx`, bez znaków diakrytycznych.
- **Obsługa:** **Eksport ▾** na pasku tabeli (na telefonie w **⋯**): **Format** „CSV · dla Excela i Arkuszy Google”
  lub „XLSX · grupy, zablokowane kolumny, kolory kontroli”, **Wiersze**, **Pobierz CSV** / **Pobierz XLSX**;
  powiadomienie „Pobrano: …” z liczbą osób, wierszy i kolumn.
- **Granice:** eksport z menu drzewa (**Tabela osób (CSV)**, [A7](A7-book-pages-and-export.md)) to inny plik
  ze stałymi kolumnami.
- **Obowiązuje od:** aplikacja 3.27.0
- **Od aplikacji 3.33.0:** panel **Eksport ▾** ma blok **Ochrona osób żyjących** z trybem domyślnym z Ustawień
  ([S11.3](S11-protecting-living-people.md#S11.3)). Pod ochroną wiersz osoby żyjącej zostaje z imieniem i nazwiskiem
  według trybu, rokiem urodzenia tylko przy Inicjałach i kolumnami **#** i **Gotowe**; pozostałe kolumny są puste
  („Osoby żyjące: imię według ochrony, pozostałe kolumny puste.”). Związki i wydarzenia pochodzą z chronionych danych.
  Chroniony XLSX nie ma kolorów ani komentarzy ustaleń. Bez osób żyjących nic się nie zmienia
  ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Od aplikacji 3.36.0:** kolumny badania chronionego eksportu czyta się z chronionych danych: chroniona osoba
  żyjąca nie ma w nich ID badania, a teksty oczekiwań, pracy agenta, kolejki i sprzeczności nazywają osoby żyjące jak
  plik ([A6.7.14](#A6.7.14)).

<!-- zdroj: 3.36.0: app:a7493cf5 src/ui/table-view/table-privacy.ts protectTableExport, protectedResearchEnv (livingNames, scrubItem waiting/working/queue/conflictsOf) · dirigent:spec/151 C4, spec/166 K1.5 -->

<!-- zdroj 3.33.0: app:bda4fd2c, fbc447a0 src/ui/table-view/table-privacy.ts protectTableExport (LIVING_KEPT, checks null, blank), src/ui/table-view/table-ui.ts showTableExport (Nastavení, origin settings), table-viewbar.ts exportForm · strings.ts table.exportPrivacyWhat -->

<!-- zdroj: app:src/ui/table-view/table-export.ts tableCsvField (neutralizace vzorců), buildExportTable, buildTableCsv (BOM, ;, CRLF, pokračovací řádky, sloupec Svazek), fileNamePart, tableCsvFileName (csv | xlsx) · table-xlsx.ts buildTableXlsx (řádky 1–3, merges, outline sloupců za ukotvenou částí, pokračovací řádky outline 1, freeze, errorFill/warningFill + findingsComment jen chyba a k ověření, href), xlsxNumber (COUNT_COLUMNS, věk ^\d+$, procento) · src/xlsx.ts (ignoredErrors numberStoredAsText, styl @ pro text) · table-viewbar.ts exportForm (Formát, Řádky: Zobrazené / Všechny bez filtru jen s filtrem nebo hledáním) · table-ui.ts tableExportNow (unfiltered: všechny řádky typu v řazení, stale ven) · strings.ts table.export, exportFormat, exportRows, exportCsv, exportXlsx, exportAll, exportShown, exportFilterNote, exportUnfiltered.*, exportWhat.*, exportWhatAll.*, exportFile, exportDownload, exportDownloadXlsx, csvUnionCol, csvUnionOf, exportedToast · commity 2368683b, 5a67797b, 4308633b, e0ce4ec2, ebc1542f, e5b97725 · dirigent:prace/1110-app-tabulka-p2, 1110-app-tabulka-opravy -->

<a id="A6.7.10"></a>
### A6.7.10 Wydarzenia w wierszach

Tabela wydarzeń ma wiersz dla każdego wydarzenia drzewa: kto, kiedy, gdzie, w jakim wieku i kto przy tym był.

- **Co jest wierszem:**
  - każde wydarzenie osoby (chrzest, zawód, miejsce zamieszkania, służba wojskowa …) i każde wydarzenie pary;
  - urodzenie i zgon z danych osoby, gdy jest przy nich coś zapisane (data, miejsce, adres, źródło; przy zgonie także
    przyczyna lub wiek);
  - ślub związku: przy małżeństwie zawsze, przy innej relacji („Początek związku”) tylko z zapisaną daną; rozwód
    („Koniec związku”), gdy związek jest rozwiedziony albo zapisano jego koniec.
- **Wspólne wydarzenie** (miejsce zamieszkania, spis ludności, służba wojskowa, emigracja, imigracja, naturalizacja, własne
  wydarzenie) zapisane przy kilku osobach tak samo to jeden wiersz ze wszystkimi osobami. Tak samo znaczy: ten sam typ,
  data, miejsce, adres, notatka i źródła; data musi być zapisana, a do niej miejsce lub źródło. Chrzest, zawód lub
  tytuł należy zawsze tylko do jednej osoby.
- **Od aplikacji 3.28.0:**
  - wspólne wydarzenie ([A10.1](A10-shared-events.md#A10.1)) to jeden wiersz ze wszystkimi jego osobami, nawet gdy
    jego kopie się różnią. Takie same kopie bez wspólnego wydarzenia (starsze dane) nadal łączą się w jeden wiersz
    według danych; to tylko widok, zmiana trafia do jednej kopii;
  - komórka osób ma liczbę („N osób”). Wiek pokazuje wiek każdej osoby („42 · 38”) z dymkiem „Wiek według zapisu ·
    każdy własny”; gdy kopie się różnią, komórka ma „różni się u N” ([A10.3](A10-shared-events.md#A10.3));
  - zmiana **Data** lub **Miejsce** bezpośrednio w komórce zmienia wszystkie kopie wspólnego wydarzenia („{Pole}:
    zmieniono u N osób ({wydarzenie}).”), jeden krok **Cofnij**.
- **Kolumny** w grupach **Wydarzenie** · **Uczestnicy** · **Źródło**:
  - **Typ**, **Osoba lub para** (przy parze najpierw krewny osoby głównej), **Data**, **Miejsce**;
  - **Wiek w chwili wydarzenia** jak gdzie indziej ([A6.7.3](#A6.7.3)); do jednego roku z dokładnych dat w dniach
    („12 dn.”); przy kilku osobach wiek każdej w kolejności imion („–” nieznany); przy urodzeniu **Nie dotyczy**;
  - **Wartość**: wartość wydarzenia (zawód, tytuł), w przeciwnym razie przyczyna; przy zgonie przyczyna zgonu;
  - **Chrzestni**, **Świadkowie**, **Celebrans**, **Inni obecni**: uczestnicy według roli; osoba drzewa jest linkiem;
  - **Źródło**: cytowane źródła „tytuł, sygnatura”, kilka oddzielonych średnikiem; **Wiarygodność** danej.
- **Od aplikacji 3.36.0:** kolumna **Notatka** w grupie **Wydarzenie** pokazuje notatkę wydarzenia (na przykład
  gospodarstwo domowe przy spisie ludności); w widoku domyślnym jej nie ma. Przy zawodzie i tytule notatka jest
  wartością w kolumnie **Wartość**, a komórka **Notatka** jest pusta. Zmiana komórki zmienia każdą kopię wspólnego
  wydarzenia, jak przy **Data** i **Miejsce**.
- **Chipy:** **Urodzenia i chrzty** (także urodzenie z danych osoby), **Śluby** (także zaręczyny, zapowiedzi,
  zezwolenie, umowa), **Zgony i pochówki** (także kremacja, od aplikacji 3.40.0 także
  ekshumacja), **Inne wydarzenia**, **Bez źródła**.
- **Filtr według uczestnika:** kliknięcie imienia uczestnika proponuje „Filtr: chrzestny …” (przy osobie drzewa także
  **Otwórz osobę**). Filtr to chip „Chrzestny: … ×” (Świadek, Celebrans, Obecny) i zastępuje poprzedni filtr
  uczestnika. Osobę drzewa szuka według osoby, zapisane imię według liter bez względu na wielkość, znaki diakrytyczne
  i spacje.
  **Od aplikacji 3.30.0** menu (także panel od dołu na telefonie i urządzeniu dotykowym) uczestnika, który jest
  osobą drzewa, zaczyna się pozycją **Przejdź do {imię}**: skok do jego wiersza w tabeli osób ([A6.7.16](#A6.7.16)).
  Imiona w kolumnie **Osoba lub para** zostają, jak były.
- **Chrzestny, który się powtarza** ([A5.5](A5-tree-check.md#A5.5)), jest w komórce uczestnika jako **trop**.
- **Obsługa:** wbudowany widok **Wszystkie wydarzenia**; akcje wiersza ([A6.7.8](#A6.7.8)) dotyczą pierwszej osoby
  wiersza. **Edytuj…** otwiera przy wydarzeniu osoby edycję osoby na tym wydarzeniu (przy wspólnym na pierwszej
  kopii), przy urodzeniu i zgonie edycję osoby, przy wydarzeniu pary jego okno, przy ślubie i rozwodzie relacje osoby
  w tym związku.
- **Granice:** osoby zastępcze nie mają wierszy; urodzenie i zgon bez zapisanej danej nie mają wiersza.
- **Obowiązuje od:** aplikacja 3.27.0; 3.28.0: spis ludności przy osobie jest wspólnym wydarzeniem, wspólne
  wydarzenie to jeden wiersz; 3.30.0: **Przejdź do …** w menu uczestnika

<!-- zdroj 3.36.0: app:88f48b73 src/ui/table-view/table-columns.ts:1052 evNote, eventNoteCell (eventValueIsOnTag → prázdná), úprava všech kopií · strings.ts table.cols.evNote · dirigent:spec/166 B-N1 -->
<!-- zdroj: app:src/ui/table-view/table-events.ts buildEventRows (narození/úmrtí jen se zapsaným údajem, weddingRow: manželství vždy kromě marriageUnrecorded, partnersStart jen se zápisem; divorceRow), SHARED_TYPES (od 3.28.0 i census, app:34b2174c), shareKey (typ, vlastní název, datum, místo, adresa, poznámka, prameny; datum a místo nebo pramen), mergeParticipants, eventEditTarget, MARRIAGE_COUPLE_TYPES · table-columns.ts EVENT_COLUMNS, eventPersons (pokrevní první), eventAgeCell, eventAge (dny < 366), eventValueCell, eventSourceCell, eventPill, DEFAULT_VIEWS.events · table-filter.ts EVENT_CHIP_ORDER, EVENT_KIND_CHIPS, lifeCategory, participantChip, eventHasParticipant (foldName), setParticipantFilter · table-ui.ts tableNameAction, tableRowAction (event → editTableEvent) · table-checks.ts PARTICIPANT_ROLE, recurring (recurringGodparent v buňkách účastníků) · 3.28.0: app:80c2ffb9 table-events.ts (shareId → jeden řádek, bez shareId odhad podle shareKey), strings.ts table agePerPerson, sharedDiffers, events.sharedCellChanged · strings.ts table.rows.events, group.event, participants, source, col.ev*, godparents, witnesses, officiants, others, chip.ev*, chipParticipant.*, filterParticipant.*, evKind.*, ageDays, viewName.events · commity 8de751c2, 63ed9def · spec 073 §14.1 · dirigent:prace/1110-app-tabulka-p2 · 3.30.0: app:0b833e3d table-ui.ts tableNameAction (goTo první, i v listu isPhoneBar | isCoarsePointer; jména Osoba nebo pár beze změny), strings.ts table.link.goTo · spec 103 rozhodnutí D6 c -->

<a id="A6.7.11"></a>
### A6.7.11 Źródła w wierszach

Tabela źródeł ma wiersz dla każdego źródła drzewa (**Akcje → Źródła**, [A3.1](A3-evidence-in-the-app.md#A3.1))
i mówi, ile źródło w drzewie dokumentuje.

- **Kolumny** w grupach **Źródło** · **Użycie**:
  - **Tytuł**, **Archiwum**, **Sygnatura**, **Folio/strona**, **Skan**, **Dalsza lokalizacja**
    ([A3.9](A3-evidence-in-the-app.md#A3.9)), **Online** (adres źródła, w przeciwnym razie strona jego pierwszego wypisu, bez `https://`; adres internetowy jest linkiem ↗ do nowego okna, tylko http i https; zapisany
    bez schematu („www.…”) otwiera się przez https; kliknięcie linku nie zmienia wyboru wiersza);
  - **Osób**: ile osób ma daną, która cytuje to źródło; dana związku dokumentuje obu partnerów;
  - **Faktów**: ile faktów cytuje źródło. Fakt to jedna lista cytowań: cytowania osoby, urodzenia, zgonu, każdego
    wydarzenia osoby, ślubu, rozwodu i każdego wydarzenia pary;
  - **Przeczytane w badaniu**: ilu czytelników przeczytało transkrypcję („1 czytelnik”, „2 czytelników”: człowiek
    w aplikacji i badanie), w przeciwnym razie „nie”;
  - **Transkrypcja**: tak / nie; w katalogu kolumn jest też **Data wpisu**.
- Kolumny domyślne: **Tytuł**, **Archiwum**, **Sygnatura**, **Folio/strona**, **Skan**, **Dalsza lokalizacja**,
  **Online**, **Osób**, **Faktów**. **Przeczytane w badaniu** i **Transkrypcja** są tylko w panelu **Kolumny**.
- Starsze źródło ma całą lokalizację w **Dalsza lokalizacja**, a nowe komórki puste. **Sygnatura**, **Folio/strona**
  i **Skan** sortują się naturalnie (9 przed 10, 57–58 za 34), puste na końcu w obu kierunkach; filtrują się jak tekst.
- Nad tabelą może stać oferta **Podziel według propozycji…** ([A3.9.1](A3-evidence-in-the-app.md#A3.9.1)).
- Cytowania osób zastępczych i źródeł opowieści się nie liczą.
- **Chipy:** **Bez osoby** (żadna osoba go nie cytuje), **Nieprzeczytane**, **Z transkrypcją**, **Online** (tak samo jak
  kolumna **Online**, także z adresem bez `https://`).
- **Obsługa:** wbudowany widok **Wszystkie źródła**. Przy wierszu **Otwórz źródło** i **Edytuj…**; **Pokaż w drzewie**
  tu nie ma.
  - **Otwórz źródło** otwiera podgląd źródła (wycinki, cytowania; w nim **Edytuj**, gdy drzewo można zmieniać).
  - **Edytuj…** (także dwuklik, na telefonie **Edytuj…** w panelu wiersza) otwiera od razu edycję źródła, taką samą
    jak w menedżerze źródeł.
  - Po zamknięciu tabela jest taka, jaka była: wybór, przewinięcie i aktywna komórka. Menedżer źródeł (**Akcje →
    Źródła**) otwiera się dalej z menu.
  - Do aplikacji 3.29.0 **Otwórz źródło** i **Edytuj…** otwierały menedżera źródeł na tym źródle.
- **Granice:** w drzewie tylko do odczytu (także zablokowanym) źródło tylko się pokazuje, bez edycji.
- **Obowiązuje od:** aplikacja 3.27.0; **Sygnatura**, **Folio/strona**, **Skan** i **Dalsza lokalizacja** (wcześniej
  **Księga, sygnatura, folio**) także 3.27.0; podgląd źródła i edycja od razu 3.30.0

<!-- zdroj: app:a97de984 table-columns.ts:898-901 srcSig/srcFolio/srcImageNo, :1026 DEFAULT_VIEWS.sources, přirozené řazení · 8dd21adf table-bar.ts nabídka rozdělení · app:src/ui/table-view/table-sources.ts sourceUsage (PERSON_CITATION_FIELDS, události, PARTNERSHIP_CITATION_FIELDS pro oba partnery, bez zástupných, ne příběh), buildSourceRows (katalog data.sources), sourceReaders (readBy user/research/both) · table-columns.ts SOURCE_COLUMNS, urlCell, shortUrl, readersCell, DEFAULT_VIEWS.sources · table-filter.ts SOURCE_CHIP_ORDER (srcNoPerson persons 0, srcUnread, srcTranscript, srcOnline safeHttpUrl) · table-grid.ts rowTail (source: open + edit) · table-ui.ts tableRowAction (source → openTableSource), openTableSourceId (zamčený strom → showSourceViewer readOnly; od 3.30.0 app:05e24806: bez edit → showSourceViewer, s edit → showEditSourceModal, jen ke čtení → prohlížeč, focusTableAfterSource) · strings.ts table.rows.sources, group.source, group.use, col.src*, chip.src*, readers, act.openSource, viewName.allSources, sources.readBy.* · commity 1a3a49f1, 3cf69ffa · spec 073 §14.2 · dirigent:prace/1110-app-tabulka-p2 · odkaz a čip Online: safeWebUrl (http/https, www. → https, rel noopener noreferrer), commit 7e648e24 (T54 F10, F11) -->

<a id="A6.7.12"></a>
### A6.7.12 Cytowania i chrzestni w tabeli osób

Tabela osób ma kolumny, które pokazują, z jakiego źródła jest urodzenie, ślub i zgon, i kto był chrzestnym.

- **Cytowania** (grupa **Źródła**): **Urodzenie: archiwum**, **Urodzenie: sygnatura**, **Urodzenie: folio/strona**,
  **Urodzenie: skan**, **Urodzenie: dalsza lokalizacja**, **Urodzenie: URL** i to samo dla **Ślub** i **Zgon**, w tej
  kolejności; nie są domyślne. Komórka pokazuje wartość pierwszego cytowanego źródła; kolejne źródła są w przycisku
  „+N”. Starsze źródło ma całą lokalizację w **… dalsza lokalizacja**. Dymek **Pozostałe cytowania**, arkusz wiersza
  źródła na telefonie i kolumna źródła w tabeli wydarzeń podają także sygnaturę, folio i skan. Adres internetowy
  w kolumnie **… URL** jest linkiem do nowego okna, jak w kolumnie **Online** ([A6.7.11](#A6.7.11)).
  - Urodzenie bierze cytowania urodzenia, potem wydarzeń urodzenia i chrztu; zgon cytowania zgonu, potem wydarzeń
    zgonu, pochówku i kremacji; ślub cytowania związku (przy podwierszu związku tego związku). Każde źródło raz.
  - Źródła z pochodzenia danej w badaniu się nie liczą, tylko cytowania w danych.
  - Przy osobie żyjącej kolumny zgonu mają **Nie dotyczy**.
  - Sortuje się i filtruje według pierwszego źródła.
- **Od aplikacji 3.27.0:** kolumny sygnatury, folio/strony, skanu i dalszej lokalizacji (**… sygnatura** wcześniej
  pokazywała całą lokalizację).
- **Chrzestni** (grupa **Urodzenie i chrzest**): chrzestni wydarzeń urodzenia i chrztu, każdy raz; osoba drzewa jest
  linkiem. Chrzestny, który się powtarza ([A5.5](A5-tree-check.md#A5.5)), ma w komórce oznaczenie **trop**.
- **Obsługa:** kolumny włącza się pojedynczo w panelu **Kolumny** ([A6.7.2](#A6.7.2)). Kliknięcie „+N” otwiera dymek
  **Pozostałe cytowania** (na telefonie panel od dołu); kliknięcie źródła w nim otwiera podgląd źródła (w nim
  **Edytuj**), do aplikacji 3.29.0 menedżera źródeł. Po zamknięciu tabela jest taka, jaka była.
- **Obowiązuje od:** aplikacja 3.27.0; podgląd źródła 3.30.0

<!-- zdroj: app:src/ui/table-view/table-sources.ts factCitations (narození: birthSourceIds + birth/baptism; úmrtí: deathSourceIds + death/burial/cremation; sňatek: sourceIds svazku; neznámé id ven, každý jednou) · table-columns.ts citeCell (první pramen, moreSources), bArch…dUrl (group sources, unionScoped, deathOnly → naCell), godparentsCell (group birth), personGodparents · table-checks.ts personRecurring (sloupec godparents) · table-grid.ts moreCitesHtml · table-ui.ts showTableCites, openTableSourceId (od 3.30.0 prohlížeč pramene, app:05e24806) · strings.ts table.col.bArch…dUrl (bUrl „Narození: URL“, commit 7e648e24, T54 F10); 3.27.0: a97de984 bSig/bFolio/bImage/bRef…dRef, table-bubble.ts, table-events source text, godparents, moreCites, citesTitle · commity 208d8b92, 21a132c1 · spec 073 §14.3, §14.5 · dirigent:prace/1110-app-tabulka-p2 (citace: jen citace v datech, ne FactReliability.sourceIds) -->

<a id="A6.7.13"></a>
### A6.7.13 Oznaczenia w komórkach

Przegląd wszystkiego, czym tabela oznacza komórkę lub wiersz. Legenda **Oznaczenia ⓘ** po prawej nad tabelą (dymek
„Oznaczenia w komórkach”, na telefonie panel od dołu) pokazuje dwie pierwsze tabele: cztery poziomy ustalenia i pięć
rodzajów wartości; w drzewie z badania także trzecią, oznaczenia badania.

**Ustalenia kontroli** ([A6.7.5](#A6.7.5)). Oznaczenie stoi na końcu komórki za wartością; kliknięcie komórki
z ustaleniem otwiera dymek ustalenia.

| Oznaczenie | Jak wygląda | Co znaczy (legenda) | Gdzie się pojawia |
|---|---|---|---|
| **błąd** | pełne czerwone kółko z białym „!”; komórka podbarwiona na czerwono | „Dane są ze sobą sprzeczne.” | komórka danej, której dotyczy ustalenie; **Ustalenia**, **Najwyższy poziom**; zwinięta grupa |
| **do sprawdzenia** | pełny bursztynowy kwadracik z zaokrąglonymi rogami i „?”; komórka podbarwiona na bursztynowo | „Nietypowa wartość warta sprawdzenia.” | jak błąd |
| **trop** | mały pusty szary okrąg; komórka bez podbarwienia | „Trop do poszukiwań, nie błąd.” | jak błąd; chrzestny, który się powtarza ([A6.7.10](#A6.7.10), [A6.7.12](#A6.7.12)) |
| **nietypowe** | szara pusta gwiazdka „☆”; komórka bez podbarwienia | „Ustalenie oznaczone „To nie błąd”.” | komórka danej; **Nietypowe, sprawdzone**; **Najwyższy poziom**, gdy wszystkie ustalenia osoby są oznaczone |

- Kółko i kwadrat różnią się kształtem i znakiem, nie tylko kolorem. Czytnik ekranu odczyta oznaczenie jako poziom
  i tekst ustalenia.
- **Ustalenia** ma oznaczenie najwyższego poziomu za liczbą; **Najwyższy poziom** ma je przed słowem. Osoba bez
  ustalenia ma w kolumnie **Ustalenia** blade „0”.
- Zwinięta grupa kolumn (wąski pasek) pokazuje najwyższe oznaczenie ze swoich komórek.

**Rodzaje wartości.** Żaden z nich nie jest ustaleniem.

| Oznaczenie | Jak wygląda | Co znaczy (legenda) | Gdzie się pojawia |
|---|---|---|---|
| **niepewna data** | data podkreślona kropkami; słowo **ok.**, **przed** lub **po** mniejszym szarym pismem przed datą | „Około, przed, po lub zakres; nie jest to ustalenie.” | kolumny dat ([A6.7.3](#A6.7.3)) |
| **wiarygodność** | szara nazwa stopnia (w legendzie **Potwierdzone**): **Potwierdzone**, **Udokumentowane**, **Prawdopodobne**, **Możliwe**, **Z drzewa**, **Wskazówka**, **Bez źródła** | „W kolumnach Wiarygodność i badanie; przy związkach w grupie Ślub, przy wydarzeniach w grupie Źródło.” | **Wiarygodność imienia**, **urodzenia**, **zgonu**, **ślubu** (osoby, związki), **Wiarygodność** (wydarzenia); stopnie: [S7.1](S7-reliability-and-verification.md#S7.1) |
| **wartość zastępcza** | skrót **chrz.** lub **poch.** w małej ramce przed wartością, wartość kursywą; podpowiedź „Chrzest, urodzenie nieznane”, „Pochówek, zgon nieznany” | „Chrzest zamiast urodzenia, pochówek zamiast zgonu.” | data i miejsce urodzenia i zgonu ([A6.7.3](#A6.7.3)) |
| **obliczone** | szare pismo; „≈ 67” szacunek, „28–29” zakres | „Zakres z niedokładnej daty, ≈ z szacunku.” | wiek, różnica wieku zapisanego, długość związku, liczby, pokolenie, kompletność; przy nagłówku „Obliczono z: …” |
| **nie dotyczy** | „–” szarą kursywą, w legendzie tak samo; podpowiedź „Nie dotyczy” | „Nie dotyczy osoby.” | zgon przy osobie żyjącej (przy **Kompletność zgonu** „żyje”), wiek ojca lub matki bez zapisanego rodzica, kolumny związku przy osobie bez związku, komórki ślubu przy związku bez ślubu (podpowiedź „Nie dotyczy: związek bez ślubu”, [A6.7.4](#A6.7.4)), **Wiek w chwili wydarzenia** przy urodzeniu |

- W kolumnach **Wiarygodność …** sortuje się od **Potwierdzone** do **Bez źródła** w kolejności z tabeli.

**Oznaczenia badania** ([A6.7.14](#A6.7.14)), tylko w drzewie z badania. Kółko badania ma wokół siebie obwódkę, więc także
bez koloru różni się od kółka błędu (bez obwódki) i kwadracika do sprawdzenia. Legenda dodaje: „Koło z obwódką oznacza
badanie. ! i ? badania są tylko w kolumnach Badanie, przy danej może być tylko ≠.”

| Oznaczenie | Jak wygląda | Co znaczy (legenda) | Gdzie się pojawia |
|---|---|---|---|
| **czeka** | pełne bursztynowe kółko z obwódką i „!” | „Badanie czeka na decyzję.” | **Badanie**, **Czeka na decyzję** |
| **czeka na innych** | pusty bursztynowy okrąg z „!” | „Oczekuje się odpowiedzi z zewnątrz (list, archiwum); nie ma czego rozstrzygać.” | **Badanie**, **Czeka na decyzję** |
| **sprzeczność** | pełne bursztynowe kółko z obwódką i „≠” | „Źródła się nie zgadzają. To nie błąd w danych: chodzi o to, któremu źródłu zaufać.” | przed wartością w komórce danej (bez podbarwienia, kliknięcie otwiera sprzeczności); **Badanie**, **Sprzeczności** |
| **pytanie** | pełne bursztynowe kółko z obwódką i „?” | „Otwarte pytanie lub hipoteza.” | **Badanie**, **Hipotezy** |
| **agent** | obracający się łuk (przy ograniczonym ruchu stoi) | „Agent pracuje teraz nad osobą (tylko podczas śledzenia).” | **Badanie**, **Agent**; przy imieniu osoby pionowy pasek 3 px |
| **gotowe** | „✓” | „Agent zakończył pracę (przez 4 s).” | za imieniem, **Agent** |

- W kolumnie **Badanie** osoba w kolejce agenta ma szarą kropkę „·” z „w kolejce”; „+2” za oznaczeniem to kolejne
  rodzaje sygnału. Nowe z badania ma w swojej kolumnie kropkę „•”.
- Kolumna, która ma wartość tylko podczas śledzenia badania, ma bez śledzenia „–” z etykietą „na żywo” (podpowiedź
  „Tylko podczas śledzenia badania”). Od aplikacji 3.27.0 tylko wtedy, gdy nie odpowiada też most badania
  ([A6.7.14](#A6.7.14)).

**Inne oznaczenia** (legenda ich nie pokazuje):

| Oznaczenie | Jak wygląda | Co znaczy | Gdzie się pojawia |
|---|---|---|---|
| „…” | blade trzy kropki; podpowiedź „Trwają kontrole…” | kontrola drzewa jeszcze trwa | **Ustalenia**, **Najwyższy poziom**, **Nietypowe, sprawdzone** |
| „◌ Trwają kontrole…” | pusty okrąg i tekst po prawej nad tabelą | to samo dla całej tabeli; chipy ustaleń na razie czekają | nad tabelą, obok **Oznaczenia ⓘ** |
| procent z paskiem | liczba i krótki pasek, którego wypełniona część to wartość | kompletność ([A6.7.4](#A6.7.4)) | kolumny **Kompletność …** |
| pogrubiona liczba, „–” | w wierszu pokrycia | pokrycie poniżej 50 % (przy kolumnach kompletności średnia poniżej 50 %); „–” kolumna bez komórki, której by dotyczyła | **Wiersz pokrycia** ([A6.7.4](#A6.7.4)) |
| „+2” | liczba w owalnej ramce za pierwszym cytowaniem | kolejne cytowane źródła; kliknięcie otwiera **Pozostałe cytowania** | cytowania urodzenia, ślubu, zgonu ([A6.7.12](#A6.7.12)) |
| „↗” | za podkreślonym adresem internetowym | link do nowego okna | **Online**, cytowania „… URL” ([A6.7.11](#A6.7.11), [A6.7.12](#A6.7.12)) |
| obrys komórki | cienki obrys 1 px | aktywna komórka ([A6.7.15](#A6.7.15)) | komórka wybranego wiersza |
| kursor tekstowy | po najechaniu myszą | komórkę można edytować w miejscu ([A6.7.15](#A6.7.15)) | edytowalne komórki |
| ●○, ●● | jedna lub dwie pełne kropki przed „1 czytelnik”, „2 czytelników”; podpowiedź, kto transkrypcję przeczytał | ilu czytelników przeczytało transkrypcję | **Przeczytane w badaniu** ([A6.7.11](#A6.7.11)) |
| „12 dn.” | liczba z „dn.” | wiek do jednego roku w dniach | **Wiek w chwili wydarzenia** ([A6.7.10](#A6.7.10)) |
| ▾, ▸ | trójkąt przed imieniem | związki osoby rozwinięte, zwinięte ([A6.7.1](#A6.7.1)) | **Imię i nazwisko** osoby z dwoma i więcej związkami |
| „3 związki” | przy zwiniętej osobie w owalnej ramce za imieniem; przy rozwiniętej w kolumnie **Partner** szarą kursywą | liczba związków osoby | wiersz osoby |
| „└ Związek 2 z 3” | wcięty podwiersz | jeden związek osoby | podwiersz związku |
| „2 związki poza filtrem · pokaż” | przycisk we wciętym wierszu | związki, które nie spełniają filtru; pokazane są przygaszone | pod podwierszami związków |
| „nie pasuje do filtru” | cały wiersz blady, tekst kursywą na końcu | wiersz po edycji nie spełnia filtru ([A6.7.8](#A6.7.8)) | do następnej zmiany sortowania, filtru lub widoku |
| wyróżnienie | podbarwione pismo trafienia | trafienie wyszukiwania ([A6.7.6](#A6.7.6)) | widoczne kolumny |
| ↑, ↓ (↑1, ↓2) | strzałka w nagłówku, z numerem przy kilku kluczach | kierunek i kolejność klucza sortowania ([A6.7.6](#A6.7.6)) | nagłówek kolumny |
| −, + | znak przy nazwie grupy | zwinięcie, rozwinięcie grupy kolumn ([A6.7.2](#A6.7.2)) | wiersz grup nad nagłówkiem |

- **Granice:** eksport CSV nie niesie oznaczeń ani kolorów; XLSX niesie tylko podbarwienie i komentarz przy błędzie
  i do sprawdzenia ([A6.7.9](#A6.7.9)).
- **Obsługa:** **Oznaczenia ⓘ** po prawej nad tabelą.
- **Obowiązuje od:** aplikacja 3.27.0

<!-- zdroj: app:src/ui/table-view/table-grid.ts MARK_GLYPH (error „!“, warning „?“, info prázdný, unusual „☆“), markHtml (role img, aria-label úroveň: text), cellClasses (aggregate, na, computed, uncertain, subst, ghost, issue), cellText („–“), cellInner (značka za hodnotou; u čísla vpravo za, jinak před slovem), moreCitesHtml „+N“, cellValueCore (tv-comp proužek 30 px, tv-subst, tv-qual), linkHtml „ ↗“, readersHtml (fs-dots), nameCell (▾/▸, tv-unions-pill unionsN, └ unionKofN, hiddenUnions), sort mark ↑/↓ s číslem, tv-group-toggle −/+ · table-bubble.ts legendHtml (4 značky + uncertain „1890–1892“, reliability ✓, subst křt., computed „≈ 67“, na „–“) · table-bar.ts createStatus (◌ checksRunning, legenda „Značky ⓘ“) · table-columns.ts checksPendingCell („…“ ghost), findingsCell („0“ ghost), topSeverityCell, unusualCell (☆), pillCell + reliabilityText + RELIABILITY_RANK (human, proven, probable, possible, import, lead, none), readersCell (dots [true, n > 1]), naCell (relD, fAge, mAge, unionScoped bez svazku, evAge narození), eventAge (ageDays) · table-subrows.ts aggregate „n svazků“ · table-checks.ts bandSeverity · table-coverage.ts LOW pod 50 % · index.html CSS .tv-mark--error (kolečko 16 px, --danger), --warning (čtverec radius 3px, --warning), --info (kroužek 10 px, okraj --text-faint), --unusual, .tv-cell--error/--warning (danger-soft, warning-soft), --uncertain (dotted), --na (kurzíva), --computed, .tv-subst, .tv-cites-more, .tv-row.is-stale, .tv-stale-note, mark.tv-hit · strings.ts table.legend, legendTitle, legendKind.*, legendText.*, sev.*, subst.*, qual.*, na, living, checksRunning, moreCites, citesTitle, readers, ageDays, unionsN, unionKofN, hiddenUnions, staleRow, col.relN/relB/relD/relW/evRel, reliability.human/proven/import/none, factStatus.probable/possible/lead · app f34d41e1 · Milan 10. 11. (dirigent:prace/1110-doc-tabulka-znacky bod 1) · pořadí stupňů podle RELIABILITY_RANK (Z rodokmenu před Vodítko), dirigent:prace/_drobnosti/doc.md · značky výzkumu: table-grid.ts RESEARCH_GLYPH (wait „!“, ext „!“, conf „≠“, q „?“, agent oblouk, done „✓“, queue „·“, new „•“), researchMarkHtml, conflictMarkHtml (≠ před hodnotou) · index.html .tv-rmark--wait/conf/q (kolečko 16 px, --signal-warn, lem box-shadow), --ext (prázdný kroužek), --agent (agSpin, prefers-reduced-motion), --done, .tv-agent-bar (3 px) · strings.ts table.res.legendName, legendText, legendNote, liveTag, liveOnly · aktivní buňka a kurzor: commity 05d9a9ab, be9ca8cd · spec 073 §16.3, U7 -->

<a id="A6.7.14"></a>
### A6.7.14 Badanie w tabeli

W drzewie z badania ([S1](S1-connecting-app-and-research.md)) tabela pokazuje także to, co badanie wie o osobach: co
czeka na decyzję, sprzeczności źródeł, hipotezy, pracę agenta, linie i wymianę z drzewem. Do drzewa niczego nie
zapisuje.

- **Kolumny osób** (grupa **Badanie**, domyślnie ukryta; pole wyboru **wszystkie** włącza **Badanie**, **Czeka na
  decyzję**, **Sprzeczności**, **Hipotezy** i **Agent**):

  | Kolumna | Co pokazuje |
  |---|---|
  | **Badanie** | najpilniejszy sygnał osoby w kolejności czeka › sprzeczność › pytanie lub hipoteza › agent › w kolejce; „+n” kolejne rodzaje |
  | **Czeka na decyzję** | liczba i pierwsza pozycja; przy czekaniu na innych „z zewnątrz: …” (list wysłano, pytanie w rodzinie …) |
  | **Sprzeczności** | liczba otwartych sprzeczności i dane („· urodzenie, …”); „· można rozstrzygnąć w aplikacji”, gdzie się da ([S2](S2-edits-from-the-app.md)) |
  | **Hipotezy** | liczba otwartych hipotez; „rozstrzygnął agent” |
  | **Zadania badania** | zadania osoby w kolejce („2 · najbliższe 3. w kolejce”, „1 · trwa teraz”) |
  | **Agent** | „pracuje: {zadanie}”, „w kolejce”, „gotowe” |
  | **Linia badania** (do aplikacji 3.29.0 **Linia**) | miejsce osoby wśród linii (niżej) |
  | **Materiały**, **Drzewo kończy się tu**, **Szukano bez wyniku**, **Wymiana z badaniem**, **Pierwotnie w drzewie**, **Opowieść**, **Gdzie się załatwia**, **Nowe z badania**, **Dostępność źródeł**, **Parafia (badanie)**, **Szacowane urodzenie** | co badanie wie o materiałach osoby, o krawędzi drzewa, o wymianie z drzewem, o źródłach i miejscach |

- **Związki:** **ID badania** (F…), **Linia badania** (według partnera z linii), **Agent** („pracuje nad parą: …”)
  i **Sprzeczności** (sprzeczności dotyczące ślubu i rozwodu u obu partnerów). **Źródła:** **ID badania** (S…)
  i **Obraz**: „na komputerze badania”, „brak skanu na komputerze badania” (wyróżnione), „online (archiwum)”.
- **Linia badania:** w linii (partner osoby z linii „· partner”; boczna gałąź dodana do linii należy do tej linii),
  „boczna gałąź: {imię}”, „wyspa”, „poza liniami”. **Poza liniami** są boczne gałęzie niedodane do linii, wyspy i
  pozostali ([R2.3](R2-lines-and-queue.md#R2.3)). Linie tabela bierze na żywo z badania, w przeciwnym razie z pliku
  badania; sortuje się w kolejności linii badania, potem gałęzie, wyspy i poza liniami, w ich obrębie według pokolenia.
  Kolumna i chipy linii są tylko przy badaniu z liniami.
- **Sprzeczność przy danej:** komórka danej z otwartą sprzecznością źródeł ma przed wartością „≠”, bez podbarwienia.
  Kliknięcie „≠” otwiera dymek ze sprzecznościami; czytnik ekranu odczyta „{wartość}, sprzeczność źródeł: {dana}”.
  Oznaczenia „!” i „?” badania są tylko w kolumnach badania ([A6.7.13](#A6.7.13)).
- **Chip Badanie ▾:** jeden chip z menu w sekcjach **Sygnały**, **Linie**, **Wymiana, źródła i miejsca**, **Więcej
  filtrów badania** i **Nowe z badania**; „Wybór rozwija blok Badanie w wierszu.” Chipy: **Czeka na decyzję**, **Ze
  sprzecznością**, **Z pytaniem**, **Agent pracuje / w kolejce**, po jednym na każdą linię i **Poza liniami**
  (z liczbami), **Niewysłane**, **Zmienione przez badanie**, **Do rozstrzygnięcia tutaj**, **Czeka na innych**, **Nowe
  z badania** (ostatnie 24 h, ostatnie 7 dni, od ostatniego otwarcia), **Tylko w czytelni**, **Miejsce nieokreślone**,
  **Rozstrzygnął agent**, **Wstrzymane / odłożone**, **Drzewo kończy się tu**. Na telefonie sekcja **Badanie** jest
  w panelu **Filtry**, rzadsze chipy pod **Więcej filtrów badania (n)**.
- **Wbudowane widoki** (sekcja **Badanie** w menu **Widok**; jak inne wbudowane się nie zmieniają, [A6.7.7](#A6.7.7)):

  | Widok | Co pokazuje |
  |---|---|
  | **Badanie** | osoby z sygnałem: imię i nazwisko, Badanie, Czeka na decyzję, Sprzeczności, Hipotezy, Agent, Zadania badania, urodzenie, zgon; sortowane od najpilniejszego, potem według imienia i nazwiska |
  | **Linia: {linia}** (dla każdej linii) i **Poza liniami** | imię i nazwisko, Linia badania, pokolenie, Badanie, urodzenie, zgon, Sprzeczności, Agent; chip linii; sortowane według linii |
  | **Wymiana z badaniem** | osoby z wymianą: imię i nazwisko, Wymiana z badaniem, Pierwotnie w drzewie, Nowe z badania, Sprzeczności, urodzenie |

  Związki są w nich zwinięte, a wiersz pokrycia włączony. Pusty widok powie „Badanie niczego teraz nie potrzebuje”
  lub „Drzewo i badanie są zgodne”.
- **Dymek badania:** kliknięcie komórki badania otwiera dymek (na telefonie panel od dołu) z sekcjami według tego, co
  osoba ma: **Czeka na decyzję · n** (**Porównaj wersje ›**, **Czeka na załatwienie ›**), **Czeka na innych**,
  **Sprzeczności źródeł · n** (**Rozstrzygnij ›**), **Hipotezy** lub **Otwarte pytanie** (**Co wie badanie ›**,
  [S3.5](S3-what-the-research-knows.md#S3.5)), **Agent pracuje** (**Śledź badanie ›**), **Zadania badania w kolejce**
  (**Otwórz zadanie w badaniu**), **Materiały ›**, **Linia** lub **Poza liniami** (**Pokaż linię w drzewie**,
  **Zmień w badaniu**), **Pierwotnie w drzewie** (**Przywróć wartość z drzewa**, tylko z badaniem na tym
  komputerze) i **Dostępność źródeł**. Akcja, którą potwierdza się w badaniu, ma oznaczenie jak gdzie indziej
  ([S4.5.1](S4-research-from-the-app.md#S4.5.1)).
- **Na żywo:** podczas śledzenia badania zmieniają się tylko komórki, których zmiana dotyczy, kolejność wierszy
  zostaje. Przy imieniu osoby, nad którą agent pracuje, biegnie pionowy pasek. Nad tabelą jest „● Badanie śledzone na
  żywo”, w przeciwnym razie „Badanie: stan z {kiedy}”.
- **Eksport:** CSV i XLSX niosą teksty i liczby („czeka; sprzeczność (1)”, „1: urodzenie”, bez sprzeczności „0”), bez
  oznaczeń. Bez śledzenia (od aplikacji 3.27.0 tylko bez odpowiedzi mostu) **Agent** i **Zadania badania** są puste,
  a powiadomienie powie „Agent i Zadania badania są puste: badanie nie jest śledzone.” Wiersz pokrycia ma przy kolumnach
  badania „–”.
- **Granice:**
  - bez agenta (Archiwum Strom) i w drzewie tylko do odczytu nie ma **Czeka na decyzję**, **Zadania badania**
    i **Agent** ani chipów **Niewysłane** i **Do rozstrzygnięcia tutaj**; widok **Wymiana z badaniem** jest tylko
    w badaniu z agentem, które można zmieniać;
  - **Agent** i **Zadania badania** mają wartość tylko podczas śledzenia badania, w przeciwnym razie „–” z etykietą „na
    żywo”; chip **Agent pracuje / w kolejce** bez śledzenia nie filtruje. Od aplikacji 3.27.0 oba obowiązują tylko
    bez odpowiedzi mostu (niżej);
  - w drzewie tylko do odczytu dymek nie ma akcji: „Tylko do odczytu: sprzeczności nie można tu rozstrzygnąć.”
- **Bez śledzenia z mostem:** gdy most badania na tym komputerze odpowiada, **Agent** i **Zadania badania** (także pasek
  przy imieniu, chip **Agent** i eksport) biorą pracę agenta i kolejkę z regularnego zapytania do mostu i wyglądają
  jak podczas śledzenia. Pusta kolejka mostu zostawia komórki puste. Tabela przerysowuje się, gdy odpowiedź mostu się
  zmieni. Telefon nie pyta mostu. Tak samo działa Przegląd badania bez śledzenia
  ([S4.1.5](S4-research-from-the-app.md#S4.1.5)).
- **Obsługa:** panel **Kolumny** → grupa **Badanie**; chip **Badanie ▾**; **Widok** → sekcja **Badanie**;
  **Oznaczenia ⓘ**.
- **Obowiązuje od:** aplikacja 3.27.0 z badaniem 1.31.0
- **Od aplikacji 3.30.0:** badanie w Tabeli innego okna, wiersz agenta i przewinięcie do niego, etykieta „Filtr
  badania nie jest teraz stosowany”: [A6.7.18](#A6.7.18).
- **Od aplikacji 3.36.0:** eksport z ochroną osób żyjących ([A6.7.9](#A6.7.9)) bierze kolumny badania z chronionych
  danych; teksty oczekiwań, pracy agenta, kolejki i sprzeczności nazywają w nich osoby żyjące jak plik
  ([S11.4](S11-protecting-living-people.md#S11.4)).

<!-- zdroj: 3.36.0: app:a7493cf5 src/ui/table-view/table-privacy.ts protectedResearchEnv · dirigent:spec/151 C4 -->

<!-- zdroj: app:src/ui/table-view/table-research.ts RESEARCH_COLUMNS, RESEARCH_DEFAULT_COLUMNS (rSum, rWait, rConf, rHyp, rAgent), LIVE_ONLY (rTasks, rAgent), NEEDS_AGENT (rWait, rTasks, rAgent), rSum pořadí (čeká 5 › rozpor 4 › otázka 3 › agent 2 › fronta 1), researchLinesOf (živě /directions/people, jinak soubor _STROM_DIRECTION), personLineRole, isOffLine, researchChips, RESEARCH_SIGNAL_CHIPS, RESEARCH_MORE_CHIPS, researchChipOffer (xUnsent, xDecideHere jen research a ne jen ke čtení), researchChipActive (live), unionLineRole, unionResearchCell (UNION_FACTS), sourceImageCell, unionResearchIdCell, sourceResearchIdCell · table-views.ts pohledy Výzkum, Linie, Mimo linie, Výměna s výzkumem · table-research-bubble.ts, table-research-ui.ts · table-grid.ts conflictMarkHtml · table-export.ts (exportNotLive) · strings.ts table.res.*, table.col.r*, uResearchId, srcResearchId, srcImage · commity 53137620, 99b60acb, a2e1dc73, 02e88e9a, 32958eb4, fd9c220f, cf9e63d8, 4635c16e, 5857be6b, 970e6b88, 6b66e037, 9e51ff66 · research: GET /directions/people, funkce directions.places, brána APP_SHOWS_RESEARCH_TABLE (src/core/stromapp.ts), CHANGELOG.cs.md 1.31.0 „Výzkum v tabulce aplikace Strom“ · spec 073 §16, K7.1–K7.8 · bez sledování s mostem: app 8d564b35 src/ui/research-ui.ts unfollowedAgentNow (onComputer, researchStatusNow, status.working a queue), src/ui/table-view/table-ui.ts tableResearchAgentChanged · spec 057 K1.12 -->

<a id="A6.7.15"></a>
### A6.7.15 Aktywna komórka, menu komórki i edycja w miejscu

Kliknięcie komórki wybiera wiersz i czyni z komórki aktywną komórkę (cienki obrys); strzałki ją przesuwają. Aktywną
komórkę można skopiować, filtrować według jej wartości i edytować daną w niej bezpośrednio w tabeli.

- **Kopiowanie:** Ctrl/Cmd+C bez zaznaczonego tekstu kopiuje tekst, który aktywna komórka pokazuje, bez oznaczeń,
  ikon i pigułek. Ręcznie zaznaczony tekst kopiuje się jak zwykle.
- **Menu komórki:** menu wiersza (prawy przycisk, Shift+F10) i panel wiersza (stuknięcie palcem w komórkę)
  zaczynają się od opcji komórki **Kopiuj**, **Tylko „{wartość}”** i **Bez „{wartość}”** (wartość skrócona do około
  24 znaków z „…”); pod nimi są akcje wiersza ([A6.7.8](#A6.7.8)). Menu otwiera się przy komórce, także gdy wybrany
  był inny wiersz.
  - **Tylko** i **Bez** ustawiają filtr kolumny **jest** / **nie jest** ([A6.7.6](#A6.7.6)), chip „{Kolumna} =
    {wartość} ×” lub „{Kolumna} ≠ {wartość} ×”; porównuje się bez względu na wielkość liter i znaki diakrytyczne.
    Komórka z imieniem i nazwiskiem osoby porównuje osobę: **Tylko „{ojciec}”** w kolumnie **Ojciec** pokaże
    rodzeństwo, nie dzieci imiennika.
  - Pusta komórka oferuje **Tylko puste** i **Tylko wypełnione**, komórka z listą wartości ustawia filtr wartości.
    Komórka bez jednej wartości do porównania (oznaczenie badań, kilka imion, kompletność, liczba związków) oferuje
    tylko **Kopiuj**; własne imię i nazwisko lub tytuł wiersza ma tylko akcje wiersza.
  - Filtr zapisuje się z widokiem ([A6.7.7](#A6.7.7)).
  - **Od aplikacji 3.30.0:** **Bez** dodaje kolejne wykluczenie obok wcześniejszych, a drugie **Tylko** w kolumnie
    dodaje swoją wartość („= A lub B”), zamiast zastąpić filtr kolumny ([A6.7.6](#A6.7.6)). Komórka z imieniem
    i nazwiskiem osoby jest odnośnikiem do jej wiersza ([A6.7.16](#A6.7.16)); menu wiersza ma dodatkowo **Przypnij
    wiersz** ([A6.7.17](#A6.7.17)).
- **Edycja w miejscu:** edytować można komórkę, która odpowiada jednej danej drzewa:
  - **Imię**, **Nazwisko** (gdy pokazuje nazwisko po ślubie, edytuje je), **Nazwisko rodowe**, **Nazwisko po
    ślubie**;
  - **Płeć** przez wybór (**Mężczyzna**, **Kobieta**, **Nieznana**) i **Nr ref.**;
  - data i miejsce urodzenia, chrztu, zgonu i pochówku, **Przyczyna zgonu** i **Wiek zapisany przy zgonie**;
  - **Zawód**, dopóki osoba ma najwyżej jeden;
  - dane związku (tabela związków, podwiersz związku, wiersz osoby z jednym związkiem): **Stan związku** przez wybór
    (**Małżeństwo**, **Partnerzy**, **Rozwiedzeni**, **W separacji**, jak w formularzu związku), data i miejsce ślubu,
    wiek zapisany każdego z partnerów przy ślubie (**Wiek zapisany przy ślubie**, **Wiek zapisany partnera**, **Wiek
    zapisany 1** i **2**), **Data rozwodu** i **Miejsce rozwodu**. Pusta komórka zakłada daną związku tak, jak zakłada
    ją formularz związku. Przy związku bez ślubu ([A6.7.4](#A6.7.4)) komórek ślubu się nie edytuje.

  **Imię i nazwisko** nie edytuje się w komórce (składa się z kilku części), tak samo jak komórki obliczone,
  kontrole, badanie, cytowania, liczby i relacje; dwuklik na nich otwiera **Edytuj…**.
- **Pole** stoi w komórce. Tylko w kolumnie węższej niż najmniejsza szerokość pola (tekst i data 100 px, miejsce
  140 px, wybór 90 px) pole jest szersze i leży nad wierszem z cieniem (od aplikacji 3.28.0; wcześniej leżało na
  sąsiedniej komórce). **Enter** zapisuje, **Esc** anuluje, **Tab** i **Shift+Tab** zapisują i przechodzą do
  następnej lub poprzedniej edytowalnej komórki wiersza, kliknięcie gdzie indziej zapisuje. W wyborze kliknięcie myszą
  zapisuje wartość od razu; po wyborze strzałkami zapisuje ją Enter, Tab lub kliknięcie gdzie indziej. Datę odczytuje
  się jak
  w formularzu osoby; nieczytelna zostaje w polu z błędem „Nie można odczytać daty (np. 15.5.1880, 1880, ok. 1880)”.
  Miejsce podpowiada miejsca drzewa. Bez imienia i nazwiska nic się nie zapisze: „Imię lub nazwisko musi pozostać”.
- **Zapisanie** idzie tą samą drogą co formularz osoby (dane związku jak formularz związku) i jest jednym krokiem
  wstecz (Ctrl/Cmd+Z), także gdy pusta komórka daną założyła. Chrzest i pochówek
  edytują pierwsze takie wydarzenie (jego pozostałe dane i cytowania zostają) albo je dodają; puste pole usuwa tylko
  tę daną. Potem wiersz mignie, zostanie na miejscu, a powiadomienie powie „Zapisano: {imię}”.
- **Granice:** w miejscu nie można edytować w drzewie tylko do odczytu ani zablokowanym, w Archiwum Strom, na
  telefonie i przy zablokowanej osobie. Na telefonie daną edytuje się przez panel wiersza → **Edytuj…**.
- **Obsługa:** dwuklik, **F2**, **Enter** na aktywnej komórce (przy komórce z ustaleniem Enter najpierw otwiera dymek
  ustalenia), w menu wiersza **Edytuj komórkę** (F2). Edytowalna komórka ma po najechaniu myszą kursor tekstowy.
- **Obowiązuje od:** aplikacja 3.27.0

<!-- zdroj: app:src/ui/table-view/table-grid.ts copyKey (Ctrl/Cmd+C, copyPlainText), F2, Enter (has-issue → onIssue, has-finds → onFindings, jinak startEditAt, jinak open), Escape, Tab · table-ui.ts showTableRowMenu (cellPart, cell-edit „Upravit buňku“ s F2), tableCellChoices, tableCellSheetBlocks, :1663 úprava na místě ne v jen ke čtení, archivu, na telefonu (isPhoneBar) · table-edit.ts editTargetOf, PERSON_FIELDS (surname: marriedSurname || lastName, birthSurname, marriedSurname, bDate…burPlace, occ), UNION_FIELDS (wDate, wPlace), editChangeOf (normalizeDateInput, první křest a pohřeb, prázdné pole smaže jen údaj, beze jména neuloží) · strings.ts table.cell.copy, only, without, edit, badDate, nameNeeded, editLabel, onlyEmpty, onlyFilled, matchEquals, matchNotEquals, savedToast · commity 05d9a9ab, be9ca8cd, 28aabdc8 · spec 073 U9 (T54 F4, F8, F9) · T54 2. kolo: table-edit.ts PERSON_FIELDS (firstName, gender, refn, dCause, dAgeRec), UNION_FIELDS (wAgeRec, pAgeRec, rec1, rec2, divDate, divPlace, uStatus), WEDDING_FIELDS (ne u unionWithoutWedding), editOptionsOf (GENDERS, UNION_STATUSES v pořadí formuláře svazku), table-grid.ts select (klik myší uloží hned), commity 8fdf52ca, 79764eba (T54 G3, G10) · nabídka u buňky jiného řádku: commit 400ccda8 (T54 G7) · pole v buňce: table-grid.ts EDITOR_MIN_WIDTH (text 100, date 100, place 140, select 90), placeEditor, commit 80c2ffb9 · panel klepnutím: commit ee38c7a6 · 3.30.0: app:ec39d469 table-ui.ts tableCellChoices (addOnlyFilter, addWithoutFilter) -->

<a id="A6.7.16"></a>
### A6.7.16 Odnośniki do osób i skoki ‹ ›

W tabeli osób i związków imię i nazwisko osoby drzewa w komórce jest odnośnikiem do jej wiersza. Od ojca, matki,
partnera, chrzestnego lub świadka prowadzi tak do ich wiersza bez szukania i z powrotem.

- **Gdzie:** komórki tabeli osób i związków, które wymieniają osobę drzewa: **Ojciec**, **Matka**, **Partner**,
  chrzestni, świadkowie, partnerzy związku. Własne imię i nazwisko wiersza (**Imię i nazwisko**) odnośnikiem nie jest.
  Imię wygląda jak tekst komórki i podkreśla się tylko pod wskaźnikiem myszy; dymek pokazuje pełne imię i nazwisko.
  Kilka imion w jednej komórce ma każde własny odnośnik.
- **Skok:** prowadzi zawsze do tabeli osób (także z tabeli związków). Wiersz osoby jest pośrodku, kolumna przewija się
  w pole widzenia, komórka jest aktywna, a wiersz krótko mignie. Komórka docelowa:
  - przez partnera komórka **Partner** w wierszu tego związku (związek się rozwija), a w niej jest wyróżnione imię,
    skąd się przyszło, dopóki komórka jest aktywna;
  - w przeciwnym razie komórka **Imię i nazwisko**; także gdy kolumna **Partner** nie jest widoczna.
- **‹ ›:** na początku paska tabeli od pierwszego skoku. ‹ przywraca typ wierszy, przewinięcie i komórkę, z której
  skok wyszedł, i zwija związek, który skok rozwinął; › powtarza skok. Dymek mówi dokąd („Wróć do Jan Horák”,
  „Ponownie do Marie Vlková”); bez kroku w tym kierunku przycisk jest wyłączony. Kroki to tylko skoki przez imiona,
  nie ręczna zmiana typu wierszy, widoku lub filtru. Pamięć ma 50 kroków, a każde okno ([A6.8](#A6.8)) własną; inne
  drzewo zaczyna ją od nowa.
- **Osoba ukryta przez filtr lub wyszukiwanie:** skok się nie wykonuje, a pod paskiem pojawia się komunikat „Ukryte
  przez filtr: {imię}.”:
  - **Pokaż tymczasowo** pokazuje wiersz na jego miejscu w sortowaniu, przygaszony z „poza filtrem”, poza liczbą
    wierszy. Znika przy zmianie filtru, sortowania, widoku lub typu wierszy i po ‹;
  - **Wyczyść filtry** wyłącza filtr i wyszukiwanie i wykonuje skok;
  - × lub Esc zamyka komunikat, nic się nie zmienia.
  - osoba, której wiersz jest przypięty ([A6.7.17](#A6.7.17)): skok prowadzi wprost do jej przypiętego wiersza
    pod nagłówkiem tabeli, bez komunikatu.
- **Wydarzenia:** w tabeli wydarzeń imiona nie są odnośnikami; menu uczestnika zaczyna się od **Przejdź do {imię}**
  ([A6.7.10](#A6.7.10)).
- **Granice:**
  - skok uruchamia tylko zwykłe kliknięcie myszą lub piórem (bez Ctrl, Shift, Alt i bez przeciągania). Zaznaczanie
    tekstu, edycja komórki dwuklikiem w innym miejscu komórki i F2 działają jak dotąd; dwuklik zaraz po skoku nic nie
    robi;
  - stuknięcie palcem otwiera panel wiersza jak dotąd; zaczyna się on sekcją **Osoby w komórce** z wierszem **Przejdź
    do {imię}** dla każdej osoby komórki;
  - osoba w centrum drzewa skokiem się nie zmienia.
- **Obsługa:** kliknięcie imienia; **Enter** na aktywnej komórce z jednym imieniem skacze, z kilkoma imionami
  proponuje **Przejdź do…**; ‹ › na pasku i Alt+← / Alt+→ w tabeli.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:0b833e3d src/ui/table-view/table-grid.ts personLinks (osoba bez role účastníka, ne agregát), namesHtml (tv-nm--jump, title celé jméno), linksIn (ne sloupec name), klik jen isMouseLikePointer bez modifikátorů a e.detail 1, jumpedAt + JUMP_DOUBLE_MS (dvojklik po skoku nic), Enter (tableLinkPick), Alt+←/→ onHistory · table-ui.ts tableNameAction (persons, unions), tableJumpStep (přes p1/p2 nebo partner → via partner), tableJumpBy, tablePersonShown, tableRunJump (rowType persons, setExpanded, flash, jumpTo), tableHistory (rowType, scroll, buňka, zavře rozbalený svazek, ruší dočasné zobrazení), tableLinkPick, showTableRowSheet (link.inCell) · table-jump.ts JUMP_HISTORY_MAX 50, JumpHistory, jumpTargetCell (partner jen je-li sloupec vidět, jinak name) · table-notice.ts (role status, Zobrazit dočasně, Zrušit filtry, ×, Esc) · table-bar.ts updateNav (vidět od prvního skoku, aria-disabled) · strings.ts table.link.goTo, pick, inCell, enterHint, hidden, showTemp; table.nav.back, backTo, forward, forwardTo; table.outsideFilter · e2e/table-view-links.spec.ts · CHANGELOG.cs.md 3.30.0 „Odkazy v Tabulce“ · spec 103 K3.1–K3.3, ZADANI_DEV_tabulka-odkazy-ukotveni D1–D4, D6 · dirigent:test/vysledek-1116-app-103-odkazy-083-razeni.md · ukotvená osoba skrytá filtrem: app:9b2b6dca table-ui.ts tablePersonPinned, grid.jumpToPin (bez pruhu) · spec 103 Rozhodnutí 16. 11. (díl C) -->

<a id="A6.7.17"></a>
### A6.7.17 Przypięte wiersze

Przypięty wiersz zostaje pod nagłówkiem tabeli, gdy tabela się przewija. Służy do porównania wierszy, które są
w tabeli daleko od siebie.

- **Jak się przypina:** menu wiersza → **Przypnij wiersz** (za **Edytuj…**). Tekst zaznaczony przez kilka wierszy
  (przeciąganiem lub Shift+kliknięciem) i kliknięcie w niego prawym przyciskiem proponuje **Przypnij wiersze (n)** dla
  osób tych wierszy; podwiersz związku liczy się jako jego osoba. Na przypiętym wierszu jest zamiast tego **Odepnij
  wiersz**.
- **Jak wyglądają:** pod nagłówkiem w kolejności tabeli, osoba razem z podwierszami związków jak w treści tabeli. Imię
  przypiętego wiersza ma pełną pinezkę, jego własny wiersz w treści tabeli konturową. Zajmują najwyżej jedną trzecią
  wysokości tabeli, więcej wierszy przewija się na własnym pasku przewijania. Aktywna komórka, edycja w komórce,
  klawiatura i akcje wiersza działają w nich.
- **Filtr przypiętego wiersza nie ukrywa:** wiersz, który filtr lub wyszukiwanie ukrywa, zostaje przypięty,
  przygaszony z „poza filtrem”.
- **Chip** „Przypięte wiersze (n) ×” na początku rzędu filtrów: × odpina wszystkie. **Wyczyść filtry** przypięcie
  zostawia.
- **Granice:**
  - najwyżej 10 wierszy; pozycja, która przekroczyłaby limit, jest wyłączona z „Można przypiąć najwyżej 10
    wierszy.”;
  - przypięcie obowiązuje dla jednego drzewa i jednego typu wierszy w tym oknie: inne drzewo lub typ wierszy je
    odpina, widok, filtr ani wyszukiwanie nie. Nie zapisuje się w widoku i widok nie ma przez nie **zmieniono**. Po
    zamknięciu drzewa lub odświeżeniu strony go nie ma;
  - kolejność przypiętych wierszy po edycji się nie zmienia, dopóki nie zmieni się sortowanie, filtr, wyszukiwanie
    lub widok;
  - wiersz, który zniknie z drzewa, odpina się sam;
  - tylko komputer i tablet (na tablecie w panelu wiersza). Telefon, nawet obrócony poziomo, przypinania nie ma.
- **Obsługa:** menu wiersza (prawy przycisk, Shift+F10) **Przypnij wiersz** / **Przypnij wiersze (n)** / **Odepnij
  wiersz**; chip **Przypięte wiersze (n)** z ×.
- **Obowiązuje od:** aplikacja 3.30.0
- **Od aplikacji 3.38.0:** w tabeli Osoby Shift+kliknięcie zaznacza wiersze ([A6.7.21](#A6.7.21)), nie tekst.
  **Przypnij wiersze (n)** i dodanie do listy nadal proponuje tylko tekst zaznaczony przez kilka wierszy
  przeciąganiem; zaznaczenie wierszy ich nie używa.

<!-- zdroj 3.38.0: app:e48cbcd3 src/ui/table-view/table-grid.ts (Shift+mousedown preventDefault, výběr řádků), table-ui.ts tableRowPinEntry a act.toListN dál z tableAreaRowKeys · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p2 -->

<!-- zdroj: app:354e3675 src/ui/table-view/table-pins.ts PIN_MAX 10, TablePins (jeden strom a typ řádků; pohled, filtr, hledání je nechají; jen paměť okna, ne v pohledu), prune, ordered (pořadí do změny řazení, filtru, hledání, pohledu; D7 a), pinRanks · table-ui.ts tableRowPinEntry (ne isPhoneBar; many z tableAreaRowKeys, unpin, disabled + limit), tablePinnedLines (podřádky svazků jako v těle, D5 a; outside), showTableRowSheet (tablet), changeTablePins · table-grid.ts .tv-pinrows (role rowgroup, nejvýš třetina těla s vlastním posuvem), tv-outside · table-filterbar.ts štítek pinRow.chip s × (unpinAll; Zrušit filtry ukotvení nechá) · strings.ts table.pinRow.one, many, unpin, chip, unpinAll, zone, rowSr, limit; table.outsideFilter · e2e/table-view-pins.spec.ts · CHANGELOG.cs.md 3.30.0 „Odkazy v Tabulce“ · spec 103 K4.1–K4.4, D5, D7 · dirigent:test/vysledek-1116-app-103-odkazy-083-razeni.md -->

<a id="A6.7.18"></a>
### A6.7.18 Badanie w tabeli innego okna

Tabela w innym oknie ([A6.8](#A6.8)) pokazuje badanie tak, jak ma je okno główne: kolumny, chipy i widoki badania,
znacznik agenta przy osobie, nad którą pracuje, i jego kolejkę ([A6.7.14](#A6.7.14)). Z badaniem rozmawia tylko okno
główne; inne okno dostaje jego stan. Podczas śledzenia badania Tabela innego okna śledzi agenta
([S4.1.7](S4-research-from-the-app.md#S4.1.7)).

- **Chipy i widoki:** grupa **Badanie** jest w Tabeli każdego okna z drzewem badania. Chipy, które obowiązują tylko
  przy śledzeniu, są żywe, gdy okno główne śledzi badanie, w przeciwnym razie są jak w oknie głównym
  ([A6.7.14](#A6.7.14)). Zapisany widok z filtrami badania otwiera się w obu oknach tak samo.
- **Filtr badania bez badania** (w każdym oknie, także w głównym): widok, który filtruje według badania (chip badania
  lub filtr kolumny badania), gdy tabela nie ma danych badania, pokazuje wszystkie wiersze i obok nazwy widoku mówi
  „Filtr badania nie jest teraz stosowany”. Na telefonie jest tam tylko bursztynowa kropka z tym tekstem w podpowiedzi.
- **Wiersz agenta:** wiersz osoby, nad którą agent pracuje, ma w innym oknie tło w kolorze śledzenia, linię
  w komórce imienia i imię pogrubione, także w odłączonym oknie. Okno główne zachowuje pionowy pasek przy imieniu
  ([A6.7.14](#A6.7.14)).
- **Przewinięcie do agenta:** okno, które śledzi agenta i nie jest wstrzymane, przewija wiersz agenta na środek, gdy
  agent przejdzie do innej osoby, a jej wiersza nie widać w całości. Przewinięcie jest płynne (300 ms, przy
  ograniczonym ruchu od razu); aktywna komórka, zaznaczenie ani fokus się nie zmieniają i nic nie przewija się
  w poziomie. Widoczny wiersz i przypięty wiersz agenta ([A6.7.17](#A6.7.17)) tabeli nie przewijają. Wstrzymane
  i odłączone okno nie przewija.
- **Wstrzymanie:** kółko nad siatką, przeciągnięcie suwaka, naciśnięcie w wierszach (komórka, imię) i klawisze ruchu
  i przewijania w siatce wstrzymują śledzenie w oknie ([S4.1.7](S4-research-from-the-app.md#S4.1.7)). Pasek, nagłówek
  i wiersz stanu Tabeli wstrzymania nie uruchamiają, tylko przedłużają trwające.
- **Wiersz agenta ukryty przez filtr:** w oknie, które śledzi agenta (także wstrzymanym), tabela się nie przewija,
  a wiersz stanu mówi „Wiersz agenta ukrywa filtr” z **Pokaż tymczasowo**. To pokazuje tymczasowy wiersz jak przy
  skoku do osoby ([A6.7.16](#A6.7.16)) i przewija do niego. Uwaga znika, gdy tylko wiersz agenta jest widoczny.
  Dopóki uwaga jest widoczna, stan badania i „Tylko do odczytu” w wierszu stanu ustępują (oba mówi pasek okna);
  w oknie do 400 px ustępują też liczba wierszy i **Oznaczenia ⓘ**. Przypięty wiersz agenta uwagi nie ma.
- **Dymki badania:** akcję z dymka komórki badania ([A6.7.14](#A6.7.14)) wykonuje okno główne: uruchamia ją tylko
  wtedy, gdy jego dymek przy tej osobie właśnie ją proponuje, i przechodzi na wierzch (nie przy akcji, która otwiera
  terminal badania). Źródło w tabeli źródeł i strona archiwum otwierają się w innym oknie. Własna odpowiedź na
  czekającą pozycję nie jest w innym oknie proponowana; **Czeka na załatwienie ›** otwiera panel w oknie głównym. Gdy
  okno główne jest zamknięte, akcji, które by wykonało, w dymku nie ma.
- **Obsługa:** aplikacja: **Pokaż tymczasowo** w wierszu stanu Tabeli; stan śledzenia na pasku okna
  ([S4.1.7](S4-research-from-the-app.md#S4.1.7)).
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:34513c94 src/windows/agent-state.ts, agent-mirror.ts, src/ui/agent-window-ui.ts (zrcadlo stavu agenta, Tabulka čte vstup výzkumu z hlavního okna) · src/ui/table-view/table-filter.ts researchFilterIdle (čip výzkumu nebo sloupec fromResearch, bez ctx.research) · table-viewbar.ts .tv-view-note (role status) · index.html .tv-view-note na telefonu jen tečka · d24ff2ec src/ui/table-view/table-ui.ts tableAgentRow (jen windowAgentFollow, tj. další okno; attached posune, attached/paused poznámka, ukotvený ne), tableShowAgentRow, tableAgentFollowChanged · table-grid.ts revealKey(center, smooth, keepSelection), REVEAL_GLIDE_MS 300, prefers-reduced-motion · index.html .tv-row.is-agent (--follow-c1-soft, linka, font-weight 600, bez tv-agent-bar) · src/ui/live-follow-ui.ts (pauza Tabulky: kolečko, posuvník, stisk v řádcích, klávesy; lišta, hlava, stavový řádek ne) · table-bar.ts updateAgentNote (tv-status-agent, aria-live polite, showTemp) · 18dbb544 (poznámka: stav výzkumu a jen ke čtení ustoupí; do 400 px počet, Značky, ◎) · b8d21457 src/windows/window-table-research.ts (TABLE_BUBBLE_ACTION, bubbleRunsHere source / web, hlavní okno ověří nabídku, do popředí ne u terminálu, bez odpovědi čekající položky, při zavřeném hlavním okně vynechané) · strings.ts table.agentRowHidden, table.researchFilterOff, table.link.showTemp · CHANGELOG.cs.md 3.30.0 „Výzkum v Tabulce dalšího okna“, „Sledování agenta ve všech oknech“ · spec 097 K1.2, K3.1, K3.2, O4, dotaz 6 · app:docs/ZADANI_DEV_sledovani-ve-vsech-oknech.md §5; ZADANI_UIX dotazy 11, 14, 15 · prace/1116-app-097-sledovani-okna -->

<a id="A6.7.19"></a>
### A6.7.19 Zakres: lista osób

Tabela pokazuje całe drzewo albo jedną listę osób ([A11](A11-lists-of-people.md)). Zakres zawęża wiersze do osób
listy; filtr, wyszukiwanie i chipy obowiązują wtedy w jego obrębie.

| Wiersze | W zakresie listy |
|---|---|
| **Osoby** | osoby listy w kolejności listy; pierwsza kolumna **#** to kolejność, sortowanie „Sortowanie: # (kolejność listy)” |
| **Związki** | związki, w których co najmniej jeden partner jest na liście; partner spoza listy jest szary |
| **Wydarzenia** | wydarzenia, w których uczestniczy co najmniej jedna osoba listy |
| **Źródła** | zawsze całe drzewo: „Źródła nie mają zakresu według listy.” |

- Zakres obowiązuje dla Osób, Związków i Wydarzeń naraz. Liczby w przełączniku **Wiersze** i nad tabelą liczą tylko
  zakres. Sortowanie według innej kolumny jest możliwe; po powrocie do całego drzewa kolejność listy znika.
- Zakres nie jest chipem filtru: **Wyczyść filtry** go nie anuluje.
- **Lista robocza** ([A11.8](A11-lists-of-people.md#A11.8)): za **#** jest kolumna **Gotowe** (pole wyboru, kliknięcie
  lub spacja), a wśród chipów **Zostało** i **Gotowe** (wykluczają się).
- **Usuń z listy:** w zakresie listy stałej jest w menu wiersza osoby (także dla wyboru przez kilka wierszy); osoba
  od razu znika z tabeli, powiadomienie ma **Cofnij**.
- **Osoba spoza listy:** skok odnośnikiem ([A6.7.16](#A6.7.16)) do osoby, której nie ma na liście, mówi
  „Nie ma na liście: {imię}.” z **Pokaż tymczasowo** · **Całe drzewo** · ×. Tymczasowo pokazany lub przypięty wiersz
  ([A6.7.17](#A6.7.17)) spoza listy jest przygaszony, ma **#** „–” i etykietę „poza listą”.
- **Usunięta lista:** tabela wraca do całego drzewa i mówi „Listy widoku już nie ma, pokazano całe drzewo.”
- Zakres zapamiętuje się z widokiem ([A6.7.7](#A6.7.7)), z bieżącym stanem tabeli i w nowym oknie (⧉, [A6.8](#A6.8)).
- **Eksport CSV i XLSX** ([A6.7.9](#A6.7.9)) w zakresie niesie kolumny **#** i **Gotowe** jako pierwsze; **Wszystkie …
  bez filtru** znaczy wszystkie wiersze zakresu.
- **Granice:** drzewo bez list ma w **Zakres** tylko **Całe drzewo** i **Zarządzaj listami…**; w drzewie tylko do
  odczytu nie ma ani **Zarządzaj listami…**, ani **Gotowe** i **Usuń z listy** jako edycji.
- **Obsługa:** **Zakres ▾** na pasku tabeli: **Całe drzewo**, **Listy** (ikona rodzaju, liczba osób, ✓ przy
  wybranej), **Zarządzaj listami…**. Na komputerze pierwszy rząd paska zostaje jeden: gdzie jest mało miejsca, napis
  **Zakres** się ukrywa, a całe drzewo jest tylko znakiem. Na telefonie **⋯ → Zakres ›**. Z listy: **Otwórz w tabeli**
  ([A11.3](A11-lists-of-people.md#A11.3)).
- **Obowiązuje od:** aplikacja 3.30.0
- **Od aplikacji 3.31.0:**
  - **Wybór okna** ([A6.6](#A6.6)), który nie jest listą (ród, przodkowie, potomkowie, linia badania), jest w **Zakres ▾**
    jako sekcja **Wybór okna** z wierszem „Wybór: {nazwa} · {liczba}”; pasek tabeli pokazuje wtedy „Wybór: {nazwa}”.
    Wiersze są jak w zakresie listy, tylko bez własnej kolejności: bez kolumn **#** i **Gotowe**. Osoba spoza wyboru:
    „Nie ma w wyborze: {imię}.”;
  - zakres wyboru podąża za wyborem okna: inny wybór go zastępuje, wybór listy przełącza na zakres tej listy,
    wyczyszczony lub znikły wybór przywraca **Całe drzewo**. Zakres wyboru należy do okna, z widokiem Tabeli się nie
    zapisuje;
  - w zakresie listy lub wyboru ostatnim wierszem **⋯** Tabeli jest **Na mapie**: wybór okna ustawia się na tę listę
    lub wybór i otwiera się Mapa z zakresem **Wybór** ([A6.5.7](#A6.5.7)). W kolejnym oknie ([A6.8](#A6.8)) wykonuje
    to okno główne; bez okna głównego wiersz jest niedostępny („Okno główne nie jest otwarte.”).
- **Od aplikacji 3.36.0:** wyborem okna może być także rodzina osoby ([A6.6.5](#A6.6.5)). **Rodzina** w **⋯** strony
  osoby otwartej nad Tabelą przełącza Tabelę na zakres **Wybór**. Wśród szybkich wyborów **Zmień wybór**
  w **Zakres ▾** jest „Rodzina: {osoba w centrum}” przed przodkami.

<!-- zdroj 3.31.0: app:src/ui/table-view/table-scope.ts (kind 'selection', klíč sel:…, jen pos, bez # a Hotovo) · table-ui.ts (oddíl scopeSelGroup jen pro výběr, který není seznam; rozsah sleduje výběr okna; openTableForSelection; ⋯ Na mapě jen v rozsahu seznamu nebo výběru, poslední řádek) · table-views.ts (rozsah výběru se s pohledem neukládá) · table-bar.ts (název výběru a ikona druhu) · table-notice.ts notInSelection · src/windows/window-show-on-map.ts (další okno → hlavní okno) · strings.ts table.scopeSelGroup, scopeSel, notInSelection, onMap, onMapNoMain · app:2a578474, 39020cf1 · ZADANI_DEV_vyber-osob §5, §6 · spec 098 -->
<!-- zdroj: app:src/ui/table-view/table-scope.ts tableScopeOf, scopeRows (Osoby v pořadí, svazek s partnerem, událost s osobou, prameny nikdy), scopeCounts, outsideScope, applyScopeCells · table-ui.ts setTableScope (Osoby, Svazky, Události najednou; LIST_SORT # ↑; zpět bez num), dropGoneScopes + scopeGone, tableScopeRows (Spravovat seznamy… ne v isReadOnly), showTableScopeMenu, tableScopeSheetRows, toggleTableDone, tableRowRemoveIds, hiddenJump.outsideList (:2204), leadColumnsOf (# a Hotovo), export :3125 scopeRows · table-notice.ts:60 (scopeGone, notInList, Celý strom) · table-views.ts:258, :272 view.scope · table-bar.ts tv-scope-btn · strings.ts table.scope, scopeWhole, scopeManage, scopeSources, scopeGone, notInList, outsideList, sortList, col.num, col.done, chip.left, chip.done, lists.toast.removed · app:211323e8, 33fa6cd4 (# a Hotovo v exportu), 9681a1f4 (N1 jeden řádek lišty) · ZADANI_DEV §9, §13d · spec 084 K3.* -->

<a id="A6.7.20"></a>
### A6.7.20 Grupuj według

Wiersze tabeli można pogrupować według jednej wartości. Każda grupa ma nagłówek z wartością i liczbą wierszy i można
ją zwinąć.

| Wiersze | Grupuj według |
|---|---|
| **Osoby** | **Linia badania** (tylko drzewo z liniami), **Ród**, **Nazwisko**, **Miejsce urodzenia**, **Wiek urodzenia**, **Dekada urodzenia**, **Pokolenie**, **Płeć**, **Zawód**, **Dodano – dzień** / **miesiąc** / **rok** ([A11.7](A11-lists-of-people.md#A11.7)), **Gotowe / zostało** (tylko w zakresie listy roboczej) |
| **Związki** | **Dekada ślubu**, **Miejsce ślubu**, **Ród partnerów**, **Liczba dzieci** |
| **Wydarzenia** | **Rodzaj wydarzenia**, **Dekada**, **Miejsce** |
| **Źródła** | nie grupują się |

- Grupuje się tylko na jednym poziomie. Grupy idą rosnąco według wartości (czas, liczba, alfabet); wiersze bez wartości
  są ostatnią grupą „bez wartości” (przy Dodano „wcześniej”). Wewnątrz grupy obowiązuje sortowanie tabeli. Pusta
  grupa się nie pokazuje.
- Wiersz z kilkoma wartościami (kilka linii, kilka zawodów, związek dwóch rodów) jest w każdej swojej grupie. Wiersz
  stanu mówi wtedy „N różnych osób · K grup”.
- Grupowanie jest widoczne jako chip „Pogrupowano: …” z ×; filtr i wyszukiwanie obowiązują dalej. Skok do wiersza
  w zwiniętej grupie ją otwiera.
- Grupowanie zapamiętuje się z widokiem ([A6.7.7](#A6.7.7)). Wartość, której typ wierszy lub drzewo nie oferuje, nie
  jest używana.
- **Eksport CSV i XLSX** pogrupowanej tabeli ma pierwszą kolumnę **Grupa**; wiersz w kilku grupach jest tam w każdej.
- **Obsługa:** **⋯** Tabeli → **Grupuj według ›** (**Bez grupowania** anuluje), **Zwiń wszystkie grupy** /
  **Rozwiń wszystkie grupy**. Nagłówek grupy: kliknięcie, Enter lub spacja zwija i rozwija, ← zwija, → rozwija.
  Na telefonie **⋯ → Grupuj według**; nagłówek grupy zostaje na górze przy przewijaniu.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:src/ui/table-view/table-group.ts PERSON_KEYS, UNION_KEYS, EVENT_KEYS, offeredGroupKeys (lines jen s liniemi, done jen pracovní seznam), multiValued, groupRows (vzestupně, NO_VALUE_KEY poslední, řazení uvnitř, prázdné ne), noValueLabel (lists.earlier), groupKeysOfRow (skok otevře), groupedExportRows · table-export.ts:131 groupCol · table-views.ts:259, :273 view.group, groupingFits · table-ui.ts tableGroupOffer, tableExportGroups, setTableGroupBy, ⋯ Tabulky :3377, telefon :3423 · strings.ts table.groupBy, groupNone, grouped, groupsCollapse, groupsExpand, groupKey.*, groupNoValue, distinct, groupsN, groupCol · app:84331c31 · ZADANI_DEV §10, §11 · spec 084 K4.* -->

<a id="A6.7.21"></a>
### A6.7.21 Zaznaczanie wierszy i Wypełnij u zaznaczonych

W tabeli Osoby można zaznaczyć kilka wierszy i jedną wartością wypełnić jedną kolumnę u wszystkich naraz, np. miejsce
urodzenia u rodzeństwa z jednej księgi metrykalnej.

- **Zaznaczanie wierszy:** Shift+kliknięcie zaznacza wiersze od ostatnio klikniętego, Cmd+kliknięcie
  (Ctrl+kliknięcie) dodaje albo usuwa jeden wiersz; na tablecie to samo robi długie przytrzymanie wiersza. Pierwszy
  dodany wiersz zostawia zaznaczony także dotychczasowy wiersz. Od dwóch wierszy pasek stanu pokazuje
  „3 zaznaczone” · **Wypełnij u zaznaczonych…** · **Wyczyść zaznaczenie** (zaznaczony zostaje tylko aktywny
  wiersz). Bez zaznaczenia wierszy **Wypełnij u zaznaczonych** liczy także wiersze tekstu zaznaczonego przez kilka
  wierszy.
- **Gdzie się otwiera:** pasek stanu; menu wiersza i panel wiersza na tablecie **Wypełnij u zaznaczonych (n)…**
  (wybiera wstępnie kolumnę klikniętej komórki); **⋯** Tabeli jako pierwsza pozycja. Telefon nie ma zaznaczania
  wierszy: **⋯** › **Wypełnij w wierszach filtra…** wypełnia wszystkie wiersze filtra („Wszystkie wiersze filtra
  (12)”, bez filtra „Wszystkie wyświetlone wiersze (12)”), w oknie na całą wysokość.
- **Okno:** **Kolumna** (**Miejsce urodzenia**, **Miejsce zgonu**, **Nazwisko**, **Nazwisko rodowe**, **Miejsce
  zamieszkania**, **Wyznanie**, **Zawód**), **Wartość** z propozycjami wartości drzewa (miejsca, nazwiska według
  częstości, wyznania także zwykłe, zawody) i **Które komórki**: **Tylko puste** (wybrane wstępnie) albo **Nadpisz
  też wypełnione**.
- **Podgląd przed zapisem:** „Zmieni się u 3 osób”, potem wiersze „imię i nazwisko: stare → nowe”; przygaszone te,
  które się nie zmienią: „(bez zmian)”, „(wypełnione, nie zostanie nadpisane)”, „(kilka wartości, bez zmiany)”
  (osoba z kilkoma zawodami, miejscami zamieszkania lub wyznaniami) i „(zablokowane, bez zmiany)”. Najwyżej 100
  wierszy, potem „i n więcej”. Przycisk „Wypełnij u 3 osób” bez zmiany jest wyłączony; Enter wypełnia, Esc, ×
  albo **Anuluj** zamyka.
- **Zapis:** każda komórka jak jej własna edycja ([A6.7.15](#A6.7.15)): **Nazwisko** u osoby z nazwiskiem po ślubie
  zapisuje to nazwisko; **Miejsce zamieszkania** i **Wyznanie** zapisują jedyne wydarzenie osoby, a bez niego je
  dodają. Całe wypełnienie to jeden krok cofania („wypełnienie miejsca urodzenia u 3 osób”); zmienione wiersze
  mrugną, a zaznaczenie zostaje. W oknie Tabeli krok trafia do głównego okna.
- **Granice:**
  - tylko wiersze **Osoby**; zaznaczenie nie zapisuje się w widoku i nie przechodzi do nowego okna; wiersz, którego
    tabela przestanie pokazywać, wypada z zaznaczenia;
  - nie jest proponowane w drzewie tylko do odczytu, w archiwum badania ani w trybie przeglądania;
  - **Przypnij wiersze (n)** i dodanie do listy nie używają zaznaczenia wierszy ([A6.7.17](#A6.7.17)).
- **Obsługa:** aplikacja: Shift+kliknięcie, Cmd/Ctrl+kliknięcie, długie przytrzymanie; **Wypełnij u zaznaczonych…**,
  **Wypełnij u zaznaczonych (n)…**, **Wypełnij w wierszach filtra…** (telefon), **Wyczyść zaznaczenie**.
- **Obowiązuje od:** aplikacja 3.38.0

<!-- zdroj 3.38.0: app:e48cbcd3 src/ui/table-view/table-fill.ts FillStatus, fillPreview, fillCount, fillChanges, writeFill (runBatch undo.fill), table-state.ts (výběr řádků, kotva, jen p, prune), table-grid.ts (Shift+klik, Cmd/Ctrl+klik, dlouhé podržení 500 ms), table-bar.ts (selectedN, fillSelected, clearSelection), table-ui.ts (nabídka řádku fillSelectedN, ⋯ Tabulky, telefon fillFiltered, panel; tableAreaRowKeys; isReadOnly, archiv, prohlížení), table-edit.ts editChangeOf (příjmení → marriedSurname, bydliště a vyznání jedna událost) · strings.ts table.selectedN, fillSelected, fillSelectedN, fillFiltered, clearSelection, table.fill.*, undo.fill · CHANGELOG.cs.md 3.38.0 · dirigent:prace/1210-app-178-p2 -->

<a id="A6.8"></a>
## A6.8 Widok w osobnym oknie

Na komputerze każdy widok można otworzyć w osobnym oknie, na przykład na drugim monitorze, i to w dowolnej liczbie.
Okno główne zostaje przy swoim widoku. Zapisuje tylko okno główne; pozostałe okna wysyłają mu swoje zmiany
i dostają od niego drzewo.

- **Gdzie to działa:** na komputerze (Windows, macOS, Linux, ChromeOS), także z ekranem dotykowym, w oknie szerszym
  niż 640 px. Na telefonie i tablecie (Android, iOS, iPadOS) oraz w wyeksportowanej aplikacji (plik HTML) ⧉ się nie
  pokazuje, a skróty niczego nie otwierają.
- **Co okno przejmuje:** drzewo, osobę w centrum i to, co pokazuje widok: w Tabeli typ wierszy, filtry,
  wyszukiwanie, zapisany widok, sortowanie i wybrany wiersz; w Rodzinie powiększenie, w Wachlarzu kręgi, na Mapie
  miejsca i powiększenie. Potem okno ma własny stan. Odświeżenie okna (F5) zachowuje jego widok i osobę.
- **Co okno ma:** zamiast paska aplikacji nagłówek: nazwę drzewa, przełącznik widoków (poniżej 960 px jako „{widok} ▾”),
  **Śledź wybór** ([A6.8.1](#A6.8.1)), **Cofnij**, **Ponów** i ⧉ **Otwórz kolejne okno**. Przełącznika drzew, menu
  **Badanie**, Ustawień ani małego panelu badania okno nie ma. Od aplikacji 3.30.0 zamiast **Śledź wybór** jest
  przełącznik **Wybór** ([A6.8.4](#A6.8.4)), od aplikacji 3.31.0 nazywa się **Wybrana osoba** ([A6.8.1](#A6.8.1)).
  Wybór osób ([A6.6](#A6.6)) okno ma własny.
- **Zmiany:** w oknie można edytować osobę (menu osoby, **Edytuj**) i komórkę Tabeli. Zapisuje je okno główne, można
  je cofnąć jako jego kroki i od razu pokazują się we wszystkich oknach. **Cofnij** i **Ponów** w nagłówku okna cofają
  i ponawiają kroki okna głównego. Gdy drzewo w międzyczasie zmieniło się w innym oknie, zmiana nie zostaje
  zastosowana: „Drzewo zmieniło się w międzyczasie w innym oknie. Zmiany nie zastosowano, dane odświeżono.”
  Rozpoczęta komórka Tabeli przy tym zostaje („Szkic zachowany · Enter zastosuje, Esc odrzuci”).
- **Badanie:** połączenie z badaniem (most, śledzenie, wysyłanie zmian) obsługuje tylko okno główne. Pozycje badania
  w menu osoby stoją w oknie pod nagłówkiem **Badanie · wykona okno główne** i wykonuje je okno główne. Podczas
  śledzenia badania na żywo ([S1.4](S1-connecting-app-and-research.md#S1.4)) okna są tylko do odczytu jak okno
  główne: „Tylko do odczytu · okno główne śledzi badanie” z **Przejdź do okna głównego**.
- **Granice:**
  - ⧉ w oknie głównym pokazuje liczbę innych okien („2 inne okna”, poniżej 1280 px tylko liczbę). Jego menu ma na
    górze **Otwarte okna** (każde z **Przenieś na wierzch** i ×) oraz **Zamknij wszystkie**;
  - od 5 otwartych okien aplikacja ostrzega, że każde kolejne okno wymaga pamięci; niczego nie zabrania;
  - okno zablokowane przez przeglądarkę zostaje zgłoszone („Przeglądarka zablokowała nowe okno…”) ze **Spróbuj
    ponownie**;
  - tytuł okna podaje widok i drzewo („Tabela – Horákowie – Strom”), tytuł okna głównego drzewo („Horákowie –
    Strom”).
- **Obsługa:** aplikacja: ⧉ **Otwórz w nowym oknie** obok przełącznika widoków (menu sześciu widoków, przy drzewie
  z badania także **Przegląd badania**, [S4.1.6](S4-research-from-the-app.md#S4.1.6)); ⧉ na pasku Tabeli za
  **Eksport ▾**; na karcie widoku Ctrl+klik (macOS ⌘+klik), środkowy przycisk albo prawy klik (Shift+F10) →
  **{widok} w nowym oknie**.
- **Obowiązuje od:** aplikacja 3.28.0
- **Od aplikacji 3.30.0:** podczas śledzenia badania na żywo każde okno śledzi agenta we własnym widoku, a pasek okna
  mówi, jak okno śledzi, zamiast „Tylko do odczytu · okno główne śledzi badanie”
  ([S4.1.7](S4-research-from-the-app.md#S4.1.7)). Tabela w oknie pokazuje badanie jak w oknie głównym
  ([A6.7.18](#A6.7.18)).
- **Od aplikacji 3.35.0:** ⧉ w nagłówku okna otwiera menu z **Otwórz kolejne okno** i **Zapamiętaj to okno**; przy
  drzewie z zapamiętanymi oknami menu ⧉ okna głównego ma pod **Otwarte okna** grupę **Układ okien**
  ([A6.8.5](#A6.8.5)). Okno zapamiętanego rodzaju otwiera się na swoim miejscu, także na innym ekranie
  ([A6.8.6](#A6.8.6)).

<!-- zdroj: app:4b1373a7 src/windows/window-open.ts isDesktopSystem, windowsOffered (role main, ne isViewMode, > MOBILE_MAX 640, ne isPhoneBar), openInNewWindow · src/windows/window-controls.ts openWindow (BLOCKED_TOAST_MS 10 s, win.retry; MANY_WINDOWS 5, manyWindows), INDICATOR_TEXT_MIN_WIDTH 1280, renderMenu (6 pohledů, thisView, overview jen UI.canOpenResearchOverview), wireTabs (ctrl/meta click, auxclick button 1, contextmenu, Shift+F10 / ContextMenu) · src/windows/view-window-state.ts (přenos stavu, F5 satelitu) · src/windows/sat-header.ts · src/windows/satellite.ts readOnly (live, locked) · src/windows/sat-states.ts (live strip readOnlyLive, goToMain; CONFLICT_TOAST_MS) · src/windows/window-drafts.ts (draftKept) · src/windows/window-research-menu.ts (researchInMain) · src/windows/window-title.ts · index.html html.window-satellite .toolbar skryto · strings.ts win.* · CHANGELOG.cs.md 3.28.0 · spec 079 K1.1–K1.4, K1.7 · prace/1112-app-okna-zaklad, 1112-app-okna-pohledy -->

<a id="A6.8.1"></a>
### A6.8.1 Wybrana osoba

Wybrana osoba jest wspólna dla okien. Co wybór w innym oknie zrobi w tym oknie, określa przełącznik **Śledź wybór**
w nagłówku okna.

| Tryb | Co robi osoba wybrana w innym oknie | Domyślnie w widokach |
|---|---|---|
| **przełączaj** | staje się centrum okna jak po Ustaw w centrum: Potomkowie pokazuje jej potomków, Wachlarz przodków, Rodzina jej rodzinę | Rodzina, Potomkowie, Wachlarz |
| **tylko zaznaczaj** | zostaje tylko zaznaczona: karta pierścieniem, w Wachlarzu wycinek, na Osi czasu wiersz, na Mapie jej miejsca, w Tabeli wiersz; centrum zostaje | Oś czasu, Mapa, Tabela |
| **wyłączone** | nic; okno ma własny wybór osoby i swojego wyboru nie wysyła | – |

- **Granice:**
  - **przełączaj** jest tylko w Rodzinie, Potomkach i Wachlarzu; gdzie indziej są tylko **tylko zaznaczaj**
    i **wyłączone**;
  - własne kliknięcie w oknie zmienia centrum tylko w tym oknie; okno, które przełączyło się za innym oknem, nie
    przekazuje wyboru dalej;
  - okno główne śledzi wybór zawsze i przełącznika nie ma;
  - wybór dotyczy jednego okna i przetrwa jego odświeżenie (F5). Wybrany tryb, który nie jest domyślny, obowiązuje
    także po przełączeniu widoku w oknie (**przełączaj** tam, gdzie go nie ma, jak **tylko zaznaczaj**); inaczej
    obowiązuje tryb domyślny nowego widoku.
- **Obsługa:** aplikacja: w nagłówku okna **Śledź wybór: {tryb} ▾**.
- **Obowiązuje od:** aplikacja 3.28.0
- **Od aplikacji 3.30.0:** okno, które podczas śledzenia badania śledzi agenta i nie jest wstrzymane, osobę wybraną
  w innym oknie tylko zaznacza, także w trybie **przełączaj**; przeskok za agentem nie jest wysyłany jako wybór osoby
  ([S4.1.7](S4-research-from-the-app.md#S4.1.7)).
- **Od aplikacji 3.30.0:** przełącznik nazywa się **Wybór ▾**, a te tryby są w jego grupie **To okno** · wybór
  z innych okien. Druga grupa **Okno główne** mówi, co wybór w tym oknie zrobi w oknie głównym ([A6.8.4](#A6.8.4)).
- **Od aplikacji 3.31.0:** przełącznik nazywa się **Wybrana osoba ▾**, a grupy **To okno** · osoba wybrana w innym
  oknie i **Okno główne** · osoba wybrana w tym oknie. Przy **wyłączone** stoi „Okno ma własną wybraną osobę i niczego
  nie wysyła.” Słowo **Wybór** oznacza w aplikacji tylko wybór osób ([A6.6](#A6.6)).

<!-- zdroj: app:4b1373a7 src/windows/follow-mode.ts RECENTERING (family, descendants, fan), defaultFollowMode, followModesFor, effectiveFollowMode, followChoiceToStore (sessionStorage pro okno) · src/windows/window-selection.ts (origin, bez smyčky) · src/windows/sat-header.ts · strings.ts win.followSelectionState, followModeSwitch, followModeMark, followModeOff, followModeSwitchNote, followModeMarkNote, followSelectionOff · spec 079 K1.3, K2.1 · prace/1112-app-okna-sledovat (7bb1b8b2) · 3.31.0: strings.ts satFollow.menu, label, groupThisSub, groupMainSub, recvOffNote, sendDisabled, agentNote (app:51ad8fd6, ZADANI_DEV_vyber-osob §1.1) -->

<a id="A6.8.2"></a>
### A6.8.2 Gdy brakuje okna głównego

Okno bez okna głównego nic nie traci i nic nie zamyka się samo. Zostaje tylko do odczytu z ostatnimi danymi.

| Stan | Co okno pokazuje | Wybór |
|---|---|---|
| okno główne jest zamknięte (3 s bez wiadomości od niego) | pasek „Okno główne jest zamknięte · stan z {czas}, tylko do odczytu”; pozycji badania w menu osoby pod **Badanie · tylko z oknem głównym** nie da się użyć | **Otwórz Strom**, **Ustaw jako główne** |
| drzewo zostało usunięte w oknie głównym | „Drzewo już nie istnieje” zamiast zawartości | **Zamknij okno** |
| drzewo jest zablokowane | „Drzewo jest zablokowane · Hasło wpisuje się w oknie głównym.” | **Przejdź do okna głównego** |
| okno główne przełączyło drzewo | okno przełącza się razem z nim, widok zostaje, wybór się kasuje („{drzewo} → {drzewo}”) | – |

- **Granice:**
  - **Otwórz Strom** otwiera nowe okno główne; okna łączą się z nim i pasek znika;
  - **Ustaw jako główne** robi główne z tego okna: wczytuje drzewo z pamięci (dane w oknie mogły być starsze niż
    zapisane), dostaje pasek aplikacji, a widok zostaje. Gdy w międzyczasie powstało inne okno główne, nic się nie
    dzieje;
  - odświeżenie okna głównego (F5) paska nie pokazuje.
- **Obsługa:** aplikacja: przyciski na pasku i w miejscu zawartości okna.
- **Obowiązuje od:** aplikacja 3.28.0
- **Od aplikacji 3.30.0:** gdy okno główne zamknie się podczas śledzenia badania, jedno z innych okien samo staje się
  oknem głównym i śledzenie trwa w nim ([S4.1.7](S4-research-from-the-app.md#S4.1.7)). Gdy to niemożliwe, okna
  pokazują „Nie można wznowić śledzenia · okno główne zamknięte” z **Ustaw jako główne** i **Otwórz Strom**.

<!-- zdroj: app:4b1373a7 src/windows/satellite.ts MAIN_SILENCE_MS 3000, lastHeardAt, treeGone · src/windows/sat-states.ts (closed strip mainClosed, treeGone, treeLocked, SWITCHED_TOAST_MS) · src/windows/become-main.ts (zámek ifAvailable, znovunačtení jako hlavní z IndexedDB) · src/windows/window-research-menu.ts researchMainOnly · strings.ts win.mainClosed, openStrom, makeMain, treeGone, treeGoneNote, treeLocked, treeLockedNote, closeWindow, goToMain, treeSwitched · spec 079 K1.5 · prace/1112-app-okna-zaklad (stavy 1–6) -->

<a id="A6.8.3"></a>
### A6.8.3 Druga karta aplikacji

Aplikacja otwarta drugi raz w zwykłej karcie lub oknie przeglądarki nie wczytuje drugiej kopii drzewa. Pokazuje
„Strom jest już otwarty w innym oknie” z wyjaśnieniem „Zapisuje tylko jedno okno, aby zmiany się nie nadpisywały.
Kolejne okna łączą się z nim.”

- **Granice:**
  - **Przełącz tam** przenosi okno główne na wierzch. Gdy przeglądarka na to nie pozwala, karta to mówi i dodaje
    „Tę kartę można zamknąć.”;
  - **Otwórz jako kolejne okno** robi z karty okno jak w [A6.8](#A6.8), z Tabelą;
  - link otwarty w drugiej karcie (osoba, wyszukiwanie, linki badania, plik otwarty przez zainstalowaną aplikację)
    trafia do okna głównego dokładnie raz: „Link otworzył się w oknie głównym.”;
  - druga karta nic nie zapisuje do listy drzew ani do Ustawień.
- **Obsługa:** aplikacja: **Przełącz tam**, **Otwórz jako kolejne okno**.
- **Obowiązuje od:** aplikacja 3.28.0

<!-- zdroj: app:4b1373a7 src/windows/window-role.ts (Web Lock strom-main ifAvailable → main, jinak second-tab) · src/windows/second-tab.ts (secondTabSatelliteKind table) · src/windows/window-link.ts (předání odkazu hlavnímu jednou) · src/windows/window-start.ts openLinkFromWindow · strings.ts win.alreadyOpen, alreadyOpenNote, switchThere, openAsWindow, switchFailed, tabCanClose, linkForwarded · CHANGELOG.cs.md 3.28.0 · spec 079 K1.6 · prace/1112-app-okna-zaklad (7d22e396) -->

<a id="A6.8.4"></a>
### A6.8.4 Co wybór w kolejnym oknie zrobi w oknie głównym

Osoba wybrana w Tabeli, na Osi czasu albo na Mapie kolejnego okna zostaje w oknie głównym zaznaczona albo staje się
jego centrum. Określa to grupa **Okno główne** w przełączniku **Wybór** (od aplikacji 3.31.0 **Wybrana osoba**)
w nagłówku kolejnego okna.

| Wybór | Co się dzieje w oknie głównym |
|---|---|
| **tylko zaznaczaj** (domyślnie na Osi czasu i na Mapie) | osoba zostaje zaznaczona jak w trybie **tylko zaznaczaj** ([A6.8.1](#A6.8.1)); centrum zostaje |
| **ustaw w centrum** (domyślnie w Tabeli) | osoba staje się centrum okna głównego jak po Ustaw w centrum przy karcie, a drzewo jest wokół niej przerysowane, także gdy wcześniej jej nie rysowało |

- **Gdzie:** wybór mają Tabela, Oś czasu i Mapa kolejnego okna (na Mapie wybór osoby przy miejscu; kliknięcie samego
  miejsca nic nie wysyła). Rodzina, Potomkowie i Wachlarz kolejnego okna zmieniają kliknięciem własne centrum,
  a w oknie głównym osobę tylko zaznaczają.
- **Przechodzenie po wierszach:** strzałki i kliknięcie robią to samo. Okno główne zaznacza osobę od razu, a centrum
  zmienia dopiero 200 ms po ostatnim wyborze i tylko na ostatnio wybraną osobę. Przejście wierszy strzałkami zmienia
  więc centrum raz.
- **Powiadomienie i powrót:** na dole pośrodku drzewa okna głównego jest „Środek wybrany w innym oknie” z przyciskiem
  **↶ {imię}** (centrum sprzed pierwszego wyboru) i ×. Seria wyborów z jednego okna to w historii okna głównego jeden
  krok: jeden krok wstecz (przycisk ze strzałką wstecz w lewym dolnym rogu, Alt+←) albo ↶ przywraca centrum sprzed niej. Seria kończy się
  własnym krokiem w oknie głównym (Ustaw w centrum, Przejdź do, strzałka wstecz lub dalej, inny widok), zamknięciem powiadomienia,
  przełączeniem wyboru na **tylko zaznaczaj** i zamknięciem kolejnego okna. Przełączenie wyboru centrum nie
  przywraca.
- **Osoba, której okno główne nie rysuje** (przy **tylko zaznaczaj**): widok Rodzina, Potomkowie albo Wachlarz okna
  głównego mówi „{imię} – brak w tym widoku.” z **Przejdź do** (osoba staje się centrum) i ×.
- **Granice:**
  - okno główne, które śledzi agenta badania, osobę tylko zaznacza; centrum zostaje przy agencie
    ([S4.1.7](S4-research-from-the-app.md#S4.1.7)). Raz na serię mówi „Śledzenie agenta – osoba wybrana w innym
    oknie jest tylko zaznaczana.”; kolejne okno ma przy wyborze „(agent)”, a w menu „Okno główne śledzi agenta – wybrana
    osoba jest tam tylko zaznaczana.” Po wstrzymaniu lub końcu śledzenia nic się wstecz nie przełącza: **ustaw w centrum** obowiązuje
    od następnego wyboru;
  - osoba, której tymczasem nie ma w drzewie: centrum zostaje, „Wybranej osoby nie ma już w drzewie.” Powiadomienie
    bez × znika po 6 s;
  - osoba, którą Tabela okna głównego pomija (filtr, wyszukiwanie lub lista; nie przypięty wiersz ani wiersz
    pokazany tylko tymczasowo): centrum zostaje, osoba nie zostaje zaznaczona, a powiadomienie bez imienia „Wybrana
    osoba jest w tym oknie ukryta.” znika po 6 s. Rodzina, Potomkowie i Wachlarz nikogo nie ukrywają;
  - osoba, która już jest centrum: nic się nie dzieje;
  - przy **wyłączone** w grupie **To okno** i gdy okno główne nie jest otwarte, grupa **Okno główne** jest wyszarzona
    z uwagą „Niedostępne – udostępnianie wybranej osoby jest w tym oknie wyłączone.” albo „Okno główne nie jest otwarte.”;
    wybór zostaje zapisany;
  - wybór dotyczy jednego okna i jego Tabeli, Osi czasu i Mapy, przetrwa odświeżenie okna (F5); każde kolejne okno ma
    własny. Dopóki się nie wybierze, decyduje widok: Tabela ustawia w centrum, Oś czasu i Mapa zaznaczają. Wybrane
    **tylko zaznaczaj** obowiązuje także w Tabeli i przetrwa odświeżenie okna.
- **Obsługa:** aplikacja: w nagłówku kolejnego okna **Wybrana osoba ▾** → **Okno główne** · osoba wybrana w tym
  oknie: **tylko zaznaczaj**, **ustaw w centrum**. Zamknięty przełącznik pokazuje, co jest wybrane (w wąskim oknie skrótowo
  ikonami); całe brzmienie ma w dymku.
- **Obowiązuje od:** aplikacja 3.30.0

<!-- zdroj: app:e7d3bb11 src/windows/follow-mode.ts SendMode mark|focus, SENDING table/timeline/map, sendModeKey (sessionStorage okna), getSendModeChoice · src/windows/sat-header.ts followControlParts (FOLLOW_LABEL_MIN_WIDTH 1280, FOLLOW_BOTH_MIN_WIDTH 1100), followSendGroupState (off, no-main, agent), sendModeName = contextMenu.focus malým písmenem, followControlAria · src/windows/satellite.ts sendMode (followSelection && sendModeAvailable), post select intent, seq · app:edaec740 src/windows/window-focus.ts WINDOW_FOCUS_DELAY_MS 200, take (seq), fire (deleted, hidden, followingAgent, focusId), run push/replace, endRun · src/windows/window-selection.ts wireMainSelection (markNotice not-in-view, VIEW_STEP_EVENT, onSendEnded), src/windows/window-start.ts mainFocusDeps (hidden: () => false, drawn family/descendants/fan) · src/ui/window-notice.ts PLAIN_NOTICE_MS 6000 · strings.ts satFollow.*, mainNotice.* · CHANGELOG.cs.md 3.30.0 · dirigent:spec/110 (rozhodnutí 18. 11. 17:35 a 17:45: „Zaměřit“ = nový střed) · app:docs/ZADANI_DEV_vyber-z-okna.md §1–§7 · app:6be873dc src/windows/follow-mode.ts defaultSendMode (table → focus, jinak mark), parseSendMode, setSendMode (ukládá focus i mark) · app:4927ccab src/ui/table-view/table-ui.ts tableHidesPerson (filtr, hledání, seznam; ne pinOutside, tempShown, sources), src/windows/window-start.ts mainFocusDeps hidden, src/windows/window-focus.ts { kind: 'hidden' }, strings.ts mainNotice (skrytá osoba), e2e/windows-send-focus.spec.ts -->

<a id="A6.8.5"></a>
### A6.8.5 Zapamiętane okna

Kolejne okno ([A6.8](#A6.8)), okno Przeglądu badania ([S4.1.6](S4-research-from-the-app.md#S4.1.6)) i okno sekcji
przeglądu ([S4.1.12](S4-research-from-the-app.md#S4.1.12)) aplikacja zapamiętuje na życzenie dla drzewa. Zapamiętane
okno wraca na swoje miejsce po uruchomieniu aplikacji i po przełączeniu na to drzewo. Samo nic się nie zapisuje.

- **Zapamiętać:** ⧉ w nagłówku okna (**Menu okna**) oferuje **Otwórz kolejne okno** (w oknie widoku)
  i **Zapamiętaj to okno**. Zapisuje się rodzaj okna (widok, Przegląd badania, sekcja), miejsce, rozmiar i ekran
  ([A6.8.6](#A6.8.6)), dla drzewa, które okno pokazuje. Treść okna (osoba, przybliżenie, filtry Tabeli) się nie
  zapisuje: okno dostaje ją z okna głównego jak po ⧉ ([A6.8](#A6.8)). Powiadomienie „Okno zapamiętane”.
- **Ponownie i zapomnieć:** zapamiętane okno ma w menu **Zapamiętaj to okno ponownie** (zapisuje, jak okno stoi teraz)
  i **Zapomnij to okno** („Okno zapomniane”). Przesunięcie ani zmiana rozmiaru po zapamiętaniu się nie zapisuje.
- **Jedno na rodzaj:** dla drzewa zapamiętane jest najwyżej jedno okno każdego widoku, jedno okno przeglądu i jedno
  okno każdej sekcji; ponowne zapamiętanie tego samego rodzaju zastępuje stare.
- **Otwarcie na swoim miejscu:** okno zapamiętanego rodzaju otwiera się na zapamiętanym miejscu, jakkolwiek się je
  otworzy (⧉, Ctrl+klik, menu kolejnego okna), w całości na ekranie. Gdy jedno takie okno już działa, następne stoi
  30 px niżej i w prawo.
- **Po uruchomieniu i po przełączeniu drzewa:** aplikacja czeka 2 s, aż odezwą się działające okna, i przywraca
  brakujące zapamiętane okna drzewa:
  - gdy przeglądarka zezwala stronie na wyskakujące okna, otwiera je wszystkie sama;
  - w przeciwnym razie pokazuje pasek „Zapamiętane okna: Tabela, Mapa” (najwyżej trzy nazwy, potem „+ N”)
    z **Przywróć okna (N)**. Na jedno kliknięcie przeglądarka otwiera tylko jedno okno; pasek oferuje wtedy
    **Przywróć kolejne okno (zostało N)** z uwagą „Przeglądarka otwiera tylko jedno okno na kliknięcie. Wszystkie
    naraz otworzy, gdy ta strona ma zezwolenie na wyskakujące okna (ikona obok adresu).”;
  - pasek znika po × (**Ukryj propozycję przywrócenia**), Esc, po otwarciu okna inną drogą i po 60 s. Proponuje się
    go raz na uruchomienie aplikacji i drzewo;
  - okna przeglądu i sekcji wracają tylko przy drzewie, które może otworzyć Przegląd badania (drzewo z badania).
- **Przegląd przynosi swoje sekcje:** otwarty Przegląd badania (w oknie głównym i w oknie) otwiera też zapamiętane
  sekcje, które nie działają, tyle, ile pozwala kliknięcie; resztę proponuje pasek.
- **Okno zamknięte osobno:** zapamiętane okno zamknięte, gdy okno główne działa dalej, wróciło do okna głównego: po
  kolejnym uruchomieniu nie przywraca się go i pasek go nie liczy. Miejsce, rozmiar i ekran zostają; ⧉ otwiera je na
  jego miejscu i od tej chwili znów się przywraca. Okno zamknięte razem z oknem głównym (zamknięcie, odświeżenie
  strony, wyjście z przeglądarki) i odświeżenie samego okna się nie liczą: po uruchomieniu okno wraca.
- **Układ okien:** przy drzewie z zapamiętanymi oknami menu ⧉ okna głównego ma pod **Otwarte okna** grupę **Układ
  okien**: wyliczenie („Tabela, Mapa · 2 okna”), **Przywróć okna (N)** (gdy któregoś brakuje; otwiera je
  w kliknięciu jak pasek) i **Zapomnij układ**. To zapomina wszystkie zapamiętane okna drzewa; powiadomienie „Układ
  okien zapomniany” z **Cofnij**.
- **Granice:**
  - układ należy do drzewa: inne drzewo ma swój albo żaden. Trzyma się w tej przeglądarce na tym komputerze, najwyżej
    dla 20 drzew (odchodzi drzewo zapisane najdawniej); nic nie idzie do drzewa ani do badania;
  - bez okna głównego okna nie można zapamiętać: pozycje są wyszarzone z powodem „Bez okna głównego nie można
    zapamiętać okna.”;
  - telefon, tablet, okno węższe niż 640 px i wyeksportowana aplikacja (plik HTML) nie oferują okien ([A6.8](#A6.8)),
    a więc i układu.
- **Obsługa:** aplikacja: ⧉ w nagłówku kolejnego okna, okna przeglądu i okna sekcji → **Zapamiętaj to okno**,
  **Zapamiętaj to okno ponownie**, **Zapomnij to okno**; ⧉ okna głównego → **Układ okien** → **Przywróć okna (N)**,
  **Zapomnij układ**; pasek **Przywróć okna (N)** po uruchomieniu.
- **Obowiązuje od:** aplikacja 3.35.0

<!-- zdroj: app:d2281cb1 (3.35.0, commity dd4e6dfd, 5aa47a33) src/windows/window-layout.ts (LAYOUT_KEY localStorage, MAX_LAYOUT_TREES 20, LAYOUT_LIST_NAMES 3, layoutKey druh/sekce, rememberWindow nahradí, inMain, missingWindows, forgetLayout/restoreLayout) · src/windows/window-menu.ts windowMenuItems (another, remember, again, forget; rememberNoMain) · src/windows/window-restore.ts (RESTORE_WAIT_MS 2000, RESTORE_OFFER_MS 60 000, offered jednou za běh a strom, první okno bez klepnutí, continueRun, openSections, otherOpened, canOverview) · src/windows/window-registry.ts placeOf (zapamatované místo, +30 px u dalšího téhož druhu), IN_MAIN_DELAY_MS 1500, markInMain/clearInMain, leave (pagehide) · src/windows/window-controls.ts layoutSection (layoutGroup, layoutSummary, restoreWindows, forgetLayout, layoutForgotten s undo), restore.start po spuštění a změně stromu, onResearchOverviewOpened · src/main.ts overviewWindowMenuButton (isDesktopSystem) · src/ui/research-overview-ui.ts windowMenu v hlavičce okna a sekce · strings.ts win.rememberWindow, rememberAgain, forgetWindow, windowRemembered, windowForgotten, rememberNoMain, windowMenu, openAnother, restoreWindows, restoreNext, restoreLead, restoreMore, restoreOnePerClick, restoreHide, layoutGroup, layoutSummary, forgetLayout, layoutForgotten · e2e/windows-layout.spec.ts · CHANGELOG.cs.md 3.35.0 „Okna“ · dirigent:spec/162 (Otevřené 2. 12.: ručně „Pamatovat si toto okno“; Rozhodnutí: vrácené okno) · prace/1202-app-162-okna, 1202-app-162-monitor -->

<a id="A6.8.6"></a>
### A6.8.6 Zapamiętane okno na innym ekranie

Ekran zapamiętanego okna aplikacja zna tylko z uprawnieniem przeglądarki do zarządzania oknami. Sama nigdy o nie nie
prosi: tylko po kliknięciu i zdaniu „Przeglądarka zapyta teraz o uprawnienie do zarządzania oknami. Aplikacja
potrzebuje go tylko do umieszczania okien na drugim ekranie.” z **Dalej** i **Anuluj**. **Dalej** zadaje pytanie
przeglądarki; zgodę daje człowiek.

| Stan | Gdzie otwiera się okno |
|---|---|
| zapamiętane na ekranie okna głównego | tam, w całości na nim |
| na innym ekranie, uprawnienie przyznane | na tym ekranie (po jego nazwie, inaczej po miejscu), w całości na nim |
| ten ekran niepodłączony | na ekranie okna głównego; po przywróceniu „Drugi ekran nie jest podłączony: 1 okno otwarto na tym.” |
| na innym ekranie, uprawnienie jeszcze niewybrane | najpierw zdanie z **Dalej** i **Anuluj**; po przyznaniu na swoim ekranie, po **Anuluj** na ekranie okna głównego |
| uprawnienie odmówione | na ekranie okna głównego ze zdaniem, gdzie się je przyznaje (niżej) |
| przeglądarka bez zarządzania oknami (Firefox, Safari) | na ekranie okna głównego, bez zdania |

- **Zapamiętaj to okno** w oknie poza głównym ekranem przy niewybranym uprawnieniu pyta tak samo. Po przyznaniu
  zapisuje się też ekran; po **Anuluj** okno zapisuje się bez niego. Przy odmówionym uprawnieniu: „Okno zapamiętano
  bez ekranu: bez uprawnienia do zarządzania oknami otworzy się na ekranie głównym. Można je przyznać przez ikonę
  obok adresu › Ustawienia witryny.”
- **⧉ przy oknie z innego ekranu** z odmówionym uprawnieniem: „Bez uprawnienia do zarządzania oknami okno otwarto na
  tym ekranie. Można je przyznać przez ikonę obok adresu › Ustawienia witryny.” Gdy przeglądarka po swoim pytaniu już
  okna nie otworzy (kliknięcie w międzyczasie wygasło): „Przeglądarka nie otworzyła okna po swoim pytaniu: otworzy je
  kolejne kliknięcie.” z **Otwórz okno**.
- **Przywrócenie po uruchomieniu:** okna z innego ekranu przy niewybranym uprawnieniu aplikacja nie otwiera bez
  kliknięcia; pasek je proponuje, a kliknięcie pokazuje zdanie przed pytaniem. Przy odmówionym uprawnieniu pasek mówi
  raz „Odmówiono uprawnienia do zarządzania oknami. Można je przyznać przez ikonę obok adresu › Ustawienia witryny.”,
  albo po przywróceniu „Bez uprawnienia do zarządzania oknami 1 okno z drugiego ekranu otwarto na tym.” ze zdaniem,
  gdzie włącza się zarządzanie oknami.
- **Granice:** okna głównego się nie zapamiętuje; jego rozmiaru ani miejsca aplikacja nie zmienia.
- **Obsługa:** przeglądarka: ikona obok adresu › **Ustawienia witryny** › zarządzanie oknami; aplikacja: **Dalej**,
  **Anuluj**, **Otwórz okno**.
- **Obowiązuje od:** aplikacja 3.35.0

<!-- zdroj: app:d2281cb1 src/windows/window-screens.ts placeRemembered (here, other, missing, ask, denied, silent: bez API), findScreen podle label, clampToScreen, rememberScreenStep, offPrimaryScreen, currentScreenOf (jen granted) · src/windows/window-screen-ask.ts askScreenFirst (screenPermission, continue, cancel; SCREEN_ASK_MS 60 s), openWithScreenAsk (screenDeniedOne, screenOpenClick, openWindowNow; SCREEN_SAY_MS 10 s) · src/windows/window-restore.ts placeOf, showAsk, finish (screenMissing, screenNotAllowed + screenAllowHow), showBar (screenDenied místo restoreOnePerClick) · src/windows/window-menu.ts rememberDeps (rememberedNoScreen) · strings.ts win.screenPermission, continue, screenDenied, screenMissing, screenNotAllowed, screenAllowHow, screenDeniedOne, rememberedNoScreen, screenOpenClick, openWindowNow · e2e/windows-layout.spec.ts (dva podvržené monitory) · dirigent:spec/162 Omezení prohlížeče, Rozhodnutí 2. 12. (monitor) · prace/1202-app-162-monitor -->

<a id="A6.9"></a>
## A6.9 Pokaz drzewa, zdjęć i domów

Pokaz wyświetla na pełnym ekranie osoby, zdjęcia lub domy, jeden przystanek po drugim, na telewizorze lub projektorze
podczas spotkania rodzinnego. Drzewa ani list nie zmienia; po zakończeniu widok i osoba w centrum są jak wcześniej.

| Rodzaj | Skąd |
|---|---|
| **Przelot przez drzewo (TV)** | **Akcje › Dla rodziny › Przelot przez drzewo (TV)…** otwiera okno; menu osoby **Przelot przez drzewo ›** ród / przodkowie / potomkowie uruchamia go od razu z ostatnim wyborem; lista osób **Pokaz slajdów** |
| **Przelot po domach (TV)** | okno **Domy** **Pokaz slajdów** (wyświetlone domy); **Tabela › Domy** z dwoma lub więcej zaznaczonymi wierszami: pasek stanu albo prawy przycisk; lista domów **Pokaz slajdów** |
| **Pokaz zdjęć (TV)** | okno **Materiały** **Pokaz slajdów** (wyświetlone pliki) albo to samo na pasku zaznaczenia (zaznaczone); lista materiałów **Pokaz slajdów** |

- **Polecane listy:** w trybie przeglądania pokaz listy uruchamia także **Pokaz slajdów** we wprowadzeniu i w panelu
  **Polecamy obejrzeć** ([A11.11.5](A11-lists-of-people.md#A11.11.5)).
- **Co pokazać** przy osobach: ród, przodkowie lub potomkowie osoby, **Osoby na ekranie** albo **Lista**. Przy
  domach i zdjęciach pozycje wyświetlone lub zaznaczone, albo
  **Lista**. Pod wyborem widać, ile pozycji ma pokaz, ile z nich to osoby żyjące, ile zostanie pominiętych i ile minut
  potrwa.
- **Lista** w pokazie z menu **Akcje** i z menu osoby proponuje listy wszystkich rodzajów w grupach **Osoby**, **Domy**,
  **Zdjęcia i pliki**. Wybór listy domów lub zdjęć przełącza okno na pokaz tego rodzaju, z jego własnymi opcjami.
- **Osoby, które do listy zaproponował agent,** są liczone i pokazywane tak samo jak potwierdzone.
- **Kolejność:** ród według pokoleń od najstarszego; przodkowie od osoby wstecz; potomkowie od osoby w dół, rodzeństwo
  według urodzenia; osoby na ekranie od najstarszej; lista we własnej kolejności. Każda osoba jest w pokazie raz.
- **Przechodzenie:** **Automatycznie** (domyślnie) albo **Po kliknięciu**: dalej kliknięciem, spacją, strzałką lub
  pilotem do prezentacji.
- **Tempo** przy automatycznym przechodzeniu: **Wolne**, **Średnie** (domyślnie), **Szybkie**. Zdjęcie stoi 15, 8 lub
  5 s, osoba przy średnim tempie od 5 do 12 s zależnie od długości tekstu.
- **Treść i prywatność › Pokazywane dane:** okno proponuje tylko to, co ma co najmniej jedna pozycja, i mówi, ile ich
  jest.

  | Przystanek | Domyślnie | Do włączenia |
  |---|---|---|
  | osoba | **Lata i miejsca**, **Zawód**, **Partner i dzieci**, **Historia** | **Pokrewieństwo**, **Dom**, **Mapa miejsca urodzenia**, **Więcej zdjęć**, **Wpis z księgi metrykalnej**, **Oś czasu** |
  | dom | **Kto tu mieszkał**, **Okres** | **Kto się tu urodził**, **Wcześniejsze numery**, **Historia domu** |
  | zdjęcie | **Data** | **Imiona przy twarzach**, **Zbliżenie na twarze**, **Wiek osób**, **Dom**, **Plansze z rokiem** (tylko przy zdjęciach ułożonych według daty) |

  Imię i nazwisko oraz portret osoba ma zawsze. Z dodatków **Więcej zdjęć**, **Mapa miejsca urodzenia**, **Dom**,
  **Wpis z księgi metrykalnej** i **Oś czasu** przystanek pokazuje najwyżej jeden, w tej kolejności. **Plansza
  początkowa** z nazwą pokazu jest włączona.
- **Historia** to najwyżej dwa pierwsze zdania opowieści osoby, zatwierdzonej lub nie, bez oznaczenia. Gdy obok
  zatwierdzonej opowieści czeka nowa wersja, widać zatwierdzoną. Osoba bez opowieści ma zdanie ułożone z danych.
- **Historia domu** jest odczytywana z działającego badania, nawet gdy strona domu nie była jeszcze otwarta; opcja
  pojawia się w oknie, gdy historia jest odczytana. Pokaz nie czeka na historie, a gdy badanie nie działa, idzie bez
  nich.
- **Czego nie widać nigdy:** cytatów, sygnatur, numerów badania, hipotez, notatek i nazw plików. Dana oznaczona jako
  trop lub tylko możliwa jest pomijana. Imię przy twarzy daje tylko ramka potwierdzona przez człowieka.
- **Osoby żyjące:**

  | Opcja | Co się dzieje |
  |---|---|
  | **Pokaż wszystko** (domyślnie) | osoby żyjące widać jak pozostałe |
  | **Tylko imię i zdjęcie** | przystanek osoby żyjącej ma tylko imię i nazwisko oraz portret |
  | **Pomiń** | osoby żyjące nie mają przystanku, a ich imion i nazwisk nie ma też przy zdjęciach i domach; w opowieściach i tytułach zamiast pełnego imienia i nazwiska jest „osoba żyjąca (pominięta)”. Samo imię lub nazwisko w tekście zostaje, podobnie jak zdjęcia, na których są osoby żyjące |

  Wpisu z księgi, w którym może być osoba żyjąca, nie widać przy żadnej opcji.
- **Lot nad mapą:** między domami pokaz leci nad mapą. Dom bez dokładnego położenia widać tylko w jego miejscowości,
  bez punktu. Bez internetu zamiast mapy są kontury krajów.
- **Zdjęcia, które ma tylko badanie:** gdy badanie działa, widać cały plik (do 40 MB), w przeciwnym razie podgląd.
  Plik bez obu i plik, który nie jest obrazem, jest pomijany.
- **Podczas pokazu:**

  | Co | Klawisz lub ruch |
  |---|---|
  | wstrzymanie i wznowienie | spacja, kliknięcie myszą (przy **Automatycznie**) |
  | następny | →, Page Down; przy **Po kliknięciu** także spacja, kliknięcie i dotknięcie |
  | poprzedni | ←, Page Up; przy **Po kliknięciu** także dotknięcie lewej jednej trzeciej ekranu |
  | przesuwanie na ekranie dotykowym | przeciągnięcie w bok |
  | koniec | Esc, **Zakończ prezentację** |

  Przyciski i pozycja („4 z 21”) pojawiają się po ruchu myszy lub dotyku i znikają po 3 s. Ekran podczas pokazu nie
  gaśnie.
- **Koniec:** ostatnia plansza zostaje z **Ponownie** i **Zakończ** i mówi, ilu zdjęć nie wczytano.
- **Granice:**
  - wybór zapamiętuje urządzenie dla każdego drzewa i rodzaju pokazu; w pliku HTML i w trybie przeglądania tylko do
    zamknięcia strony;
  - przelot przez drzewo działa w widoku **Rodzina**; z Wachlarza, Osi czasu i Mapy przełącza się na niego, a po
    zakończeniu wraca;
  - przy ograniczonym ruchu w systemie lotu nie ma, a plansze tylko się zmieniają;
  - zdjęcia pary w przelocie przez drzewo nie widać ([A12.4](A12-portrait-and-couple-photo.md#A12.4)).
- **Obsługa:** aplikacja: miejsca z pierwszej tabeli; w oknie **Rozpocznij** (Enter). Na telefonie **Pokaz slajdów**
  jest przy liście w ⋯, a w oknach **Domy** i **Materiały** tylko jako ikona.
- **Obowiązuje od:** aplikacja nowsza niż 3.41.0. Do 3.41.0 pokaz szedł tylko po osobach na ekranie, bez okna i bez
  opcji.

<!-- zdroj: app:79039ce6 src/slideshow-items.ts, src/ui/slideshow-dialog.ts (listGroups všech druhů, navržené osoby se počítají), src/ui/slideshow-houses.ts readHousesAhead, src/slideshow-stop.ts houseStory · strings.ts slideshow.* -->
<!-- zdroj: app:6b4f2dde, b62ffe69, c4d391d0, 34abb282, ab430142, 96d8af29, a5266d52, fe8ef202, da1880a3, f4226817, 8d5eb18e, 4c4d3539, 7a1e4444, 9afd6fa0, 0fc7cda0, 56a57c93 src/slideshow-items.ts (pořadí), src/slideshow-stop.ts (SLIDESHOW_DETAILS, SLIDESHOW_DEFAULT_DETAILS, storyLine, isTold, personStop extra, registerEntry), src/slideshow-tempo.ts, src/slideshow-prefs.ts (strom.slideshow.v1), src/slideshow-map.ts, src/ui/slideshow.ts slideshowKey, onSlideshowClick, src/ui/slideshow-dialog.ts, slideshow-files.ts, slideshow-houses.ts · strings.ts slideshow.* · SPEC.md 1225-app-056-* · dirigent:spec/056 -->
