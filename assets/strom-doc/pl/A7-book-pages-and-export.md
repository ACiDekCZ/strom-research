<a id="A7"></a>
# A7 Księga, strony i eksport

Co aplikacja Strom daje z drzewa na zewnątrz (księga rodu, strony, pliki dla rodziny i dla innych programów). Ochronę
osób żyjących we wszystkich wynikach opisuje [S11](S11-protecting-living-people.md). Opisuje aplikację 3.21.2; zmiany
z nowszej wersji mają przy sobie jej numer.

| Wynik | Co to jest |
|---|---|
| **Księga rodu** | księga do czytania od początku, do druku na A4 lub zapisu jako HTML ([A7.4](#A7.4)) |
| **Strony rodu**, **Strony drzewa** | połączony zestaw stron rodów, rodzin i osób ([A7.5](#A7.5)) |
| **Strona osoby** | całe życie jednej osoby, do przeglądania, druku i zapisu jako HTML ([A7.6](#A7.6)) |
| **Aplikacja z danymi (HTML)** | samodzielny plik z aplikacją i drzewem ([A7.7](#A7.7)) |
| **Wyślij rodzinie** | jeden plik e-mailem do otwarcia, uzupełnienia i odesłania ([A7.10](#A7.10), ochrona [S11.4](S11-protecting-living-people.md#S11.4)) |
| **Plakat** | bieżący widok jako SVG, PNG lub wielostronicowy PDF ([S11.4](S11-protecting-living-people.md#S11.4)) |
| **Podarować rodowód** | paczka ZIP z rodowodem jednej osoby lub pary: list przewodni, aplikacja, strony, księga, wachlarz, GEDCOM ([A7.9](#A7.9)) |
| **Kopia zapasowa danych (JSON)**, **GEDCOM**, **Tabela osób (CSV)** | dane do przywrócenia i dla innych programów ([A2](A2-loading-a-family-tree.md)); kopia zapasowa jest wynikiem dla siebie ([S11.5](S11-protecting-living-people.md#S11.5)); własne kolumny, filtr i sortowanie: eksport z widoku Tabela ([A6.7.9](A6-views.md#A6.7.9)) |

- Kopię zapasową i aplikację z danymi można zaszyfrować hasłem (**Zaszyfruj hasłem**); GEDCOM nie. Szyfrowanie działa
  tylko pod bezpiecznym adresem: przez https, na `localhost` lub `127.0.0.1` i w pliku otwartym z dysku; pod adresem
  `http://` w sieci nie, a okno hasła to mówi ([A1.1](A1-the-app-in-brief.md#A1.1)).

<!-- zdroj: app:strings.ts importExport.app, importExport.share, importExport.poster, importExport.book, importExport.backup, importExport.gedcom, importExport.csv · src/ui/import-export.ts (exportTargetTreeJSON, exportTargetTreeApp s heslem; GEDCOM bez hesla) · šifrování jen na zabezpečené adrese: src/crypto.ts isCryptoAvailable, src/crypto-errors.ts resetPasswordError, strings.ts encryptToggle, insecureContext, commit 266d6a76, dirigent:prace/1110-app-github-11-13 -->

<a id="A7.1"></a>
## A7.1 Kto jest osobą żyjącą

Nie obowiązuje od aplikacji 3.33.0, zastępuje ją [S11.1](S11-protecting-living-people.md#S11.1): jedna reguła dla
wszystkich wyników aplikacji i badania.

<!-- zdroj: app:61f9b492 src/privacy.ts isLivingPerson · dirigent:spec/151 K1.1 -->

<a id="A7.2"></a>
## A7.2 Ochrona osób żyjących

Nie obowiązuje od aplikacji 3.33.0, zastępuje ją [S11.2](S11-protecting-living-people.md#S11.2) (tryby ochrony)
i [S11.4](S11-protecting-living-people.md#S11.4) (wyniki na zewnątrz).

<!-- zdroj: app:61f9b492, fe52bfb2 src/privacy.ts PRIVACY_ORDER, applyOutputPrivacy · dirigent:spec/151 K1.2, K1.4 -->

<a id="A7.2.1"></a>
### A7.2.1 Domyślna ochrona według wyniku

Nie obowiązuje od aplikacji 3.33.0, zastępuje ją [S11.3](S11-protecting-living-people.md#S11.3): jeden tryb
domyślny z Ustawień dla wszystkich wyników na zewnątrz.

<!-- zdroj: app:61f9b492 src/settings.ts getOutputPrivacy · dirigent:spec/151 K1.3 -->

<a id="A7.3"></a>
## A7.3 Zawartość pliku

Przy eksporcie obok ochrony wybiera się **Zawartość**: co zapisze się w pliku.

| Ustawienie wstępne | Zdjęcia | Załączniki i wycinki źródeł | Notatki | Źródła i cytaty |
|---|---|---|---|---|
| **Pełne archiwum** | tak | tak | tak | tak |
| **Mały plik do wysłania** | nie | nie | tak | tak |
| **Tylko szkielet** | nie | nie | nie | nie |

- **Granice:** struktura drzewa i imiona z nazwiskami zostają zawsze. Warsztat pracy badania (kolejka, zadania,
  szkice opowieści) nie trafia do eksportu nigdy. Opcja ochrony może pominąć źródła i załączniki także przy Pełnym
  archiwum ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Od aplikacji 3.30.0:** wybór **Co eksportować** ma obok **Całe drzewo** i **Tylko bieżący widok** także
  **Lista osób**: kopia zapasowa JSON i GEDCOM tylko z osobami listy ([A11.9](A11-lists-of-people.md#A11.9)).
- **Od aplikacji 3.33.0:** **Co eksportować** ma także **Rodowód osoby…** ([A7.9.6](#A7.9.6)). **Tylko bieżący
  widok** i Rodowód osoby działają we wszystkich formatach eksportu: **Wyślij rodzinie**, **Aplikacja z danymi
  (HTML)**, **Kopia zapasowa danych (JSON)**, **Plakat**, **Księga rodu**, **Połączone strony**, **GEDCOM** i **Tabela
  osób (CSV)**; wcześniej tylko kopia JSON i plakat. Wynik widoku otwiera się na osobie w centrum. Tylko **Połącz z
  plikiem…** zostaje przy całym drzewie.
- **Od aplikacji 3.30.0:** **Zdjęcia** to także oryginały portretów i zdjęcia par. Bez zdjęć znikają również one,
  także gdy eksportuje się załączniki; bez załączników portrety zostają bez powiązania z oryginałem
  ([A12.7](A12-portrait-and-couple-photo.md#A12.7)).
- **Od aplikacji 3.33.0:** ochrona pomija tylko źródła cytowane wyłącznie przez osoby żyjące oraz załączniki osób
  żyjących i ich związków; źródła, cytaty i załączniki zmarłych zostają we wszystkich formatach
  ([S11.2](S11-protecting-living-people.md#S11.2)). Blok **Ochrona osób żyjących** zaczyna od trybu domyślnego
  z Ustawień, kopia zapasowa JSON od Pełne dane ([S11.3](S11-protecting-living-people.md#S11.3),
  [S11.5](S11-protecting-living-people.md#S11.5)).
- **Aplikacja nowsza niż 3.41.0:** plik niesie także obrazy źródeł, które są tylko w badaniu, gdy badanie działa; tak samo
  księga ([A7.4](#A7.4)), strony rodu ([A7.5](#A7.5)), zapisana strona osoby ([A7.6](#A7.6)) i zapisany HTML
  ([A7.7](#A7.7)). Ilu brakuje, mówi okno ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- **Od aplikacji 3.36.0:** **Lista osób** w **Co eksportować** trafia także do **Wyślij rodzinie**, **Aplikacja
  z danymi (HTML)**, **Plakat**, **Księga rodu**, **Połączone strony** i **Tabela osób (CSV)**, jak **Tylko bieżący
  widok**: wynik ma osoby listy i chroni żyjących tak samo ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Obowiązuje od:** aplikacja 2.4.0

<!-- zdroj: app:src/privacy.ts CONTENT_PRESETS, stripResearchWork · strings.ts privacy.contentLabel, privacy.presetComplete, privacy.presetSmall, privacy.presetSkeleton, privacy.dropsSourcesContent · 3.30.0: app:33fa6cd4 src/ui/import-export.ts scope 'list', strings.ts exportMenu.scopeLabel, scopeWhole, scopeView, scopeList · 3.33.0: app:index.html data-view-ok, data-person-ok (všechny volby kromě Propojit se souborem), src/ui/import-export.ts exportScoped (pohled: defaultPersonId = fokus), commit 6408f8f9, strings.ts exportMenu.scopePerson, familyPages.exportPages · 3.33.0: app:fe52bfb2 src/privacy.ts applyOutputPrivacy (keepDeceasedSources), src/ui/encryption-ui.ts exportPresetPrivacy -->
<!-- zdroj 3.36.0: app:8b732804 src/ui/encryption-ui.ts (rozsah list pro send, app, poster, book, pages, csv) · strings.ts export scope list · dirigent:spec/166 N10 -->

<a id="A7.4"></a>
## A7.4 Księga rodu

Księga rodu to księga do czytania od początku: drzewo genealogiczne, rodziny według pokoleń, opowieści i źródła.

- **Co w księdze:** **Całe drzewo** · **Rody** (jeden lub więcej) · **Przodkowie osoby** · **Potomkowie osoby**
  (wybór osób [A7.4.1](#A7.4.1)).
- **Części księgi** w tej kolejności: **Spis treści**, **Drzewo rodu**, **Rodziny** (zawsze), **Opowieści**,
  **Wykres i oś czasu życia**, **Epoka (historia)**, **Źródła**, **Wycinki zapisów i zdjęcia**, **Inne rodziny (małe
  rody)**, **Indeks osób**.
- Część bez treści się pomija, a okno mówi dlaczego: Opowieści potrzebują opowieści, wykres innej szczegółowości niż
  zwięzła, Epoka historii, Źródła cytowanych źródeł, Wycinki zdjęcia lub wycinka. Inne rodziny są tylko w księdze
  całego drzewa.
- **Ustawienie wstępne:** **Dla rodziny** (wszystkie części, zwykła szczegółowość, bez notatek i danych dla
  badaczy) · **Dla badaczy** (pełna szczegółowość, notatki, dane dla badaczy: stan udokumentowania i sprzeczności,
  [R3.8](R3-verification-and-citation.md#R3.8)) · **Własne**. Domyślnie jest Całe drzewo, Dla rodziny, ochrona
  z Ustawień ([S11.3](S11-protecting-living-people.md#S11.3)) i język aplikacji.
- **Tytuł** tworzy się według wyboru (nazwa drzewa, Ród X, Przodkowie: imię, Potomkowie: imię) i można go zmienić.
- **Język księgi** zmienia nagłówki i opisy; danych z drzewa się nie tłumaczy.
- Wybory zapamiętuje się dla każdego drzewa.
- **Obsługa:** eksport **Księga rodu**; okno księgi: druk na A4 i **Zapisz jako HTML**.
- **Obowiązuje od:** aplikacja 3.19.0; ustawienie wstępne Własne aplikacja 3.21.0
- **Od aplikacji 3.30.0:** część **Wycinki zapisów i zdjęcia** umieszcza w rozdziale rodziny także zdjęcie pary, nad
  wydarzeniami pary; drzewo, którego jedynymi obrazami są zdjęcia par, tę część proponuje
  ([A12.6](A12-portrait-and-couple-photo.md#A12.6)).
- **Od aplikacji 3.33.0:** wybór **Dom** (księga o jednym domu), część **Domy** i **Indeks domów**
  ([S10.10](S10-houses.md#S10.10)); w części **Domy** opowieść o domu (także szkic, bez etykiety), obrazy domu
  i miejscowości, a z przełącznikiem **Położenie i mapa domów** wycinek mapy ([S10.14.2](S10-houses.md#S10.14.2),
  [S10.7.1](S10-houses.md#S10.7.1), [S10.3.4](S10-houses.md#S10.3.4)). W sekcji **Części księgi** część **Domy** ma
  przełącznik **Opowieści o domach z żyjącymi osobami** (domyślnie włączony); wyłączony pomija opowieść, w której
  występuje żyjąca osoba. Jest proponowany tylko wtedy, gdy księga ma taką opowieść.
- **Od aplikacji 3.33.0:** ochrona osób żyjących to blok **Ochrona osób żyjących**
  ([S11.2](S11-protecting-living-people.md#S11.2)). Drzewo bez zapamiętanego wyboru zaczyna od trybu domyślnego
  z Ustawień, w przeciwnym razie „ostatnio dla tego drzewa”; księga dzieli wybór z połączonymi stronami
  ([S11.3](S11-protecting-living-people.md#S11.3)). Osoby żyjące liczy się w całym drzewie; okładka chronionej księgi
  mówi „Dane osób żyjących są skrócone.” Przełącznik **Położenie i mapa domów** jest wstępnie wypełniony z Ustawień
  ([S10.3.4](S10-houses.md#S10.3.4)).
- **Od aplikacji 3.36.0:**
  - **Co w księdze** oferuje także **Rodzina osoby** i **Lista osób** ([A7.4.1](#A7.4.1));
  - po **Wycinki zapisów i zdjęcia** jest część **Materiały**, domyślnie włączona: własne obrazy osoby w siatce po
    trzy (rodzaj, podpis, rok; kafelek nigdy nie dzieli się na dwie strony) i dokumenty PDF według nazwy, w rozdziale
    osoby przy każdej szczegółowości. To te same pliki co w galerii strony osoby; chroniona osoba żyjąca nie ma
    żadnych. Bez obrazów i dokumentów część nie jest oferowana: „Osoby wyboru nie mają obrazów ani dokumentów.”;
  - osoba w księdze ma historię za życia ([A6.3.8](A6-views.md#A6.3.8)) i te same dane co na stronie osoby
    ([A7.4.2](#A7.4.2)).
- **Od aplikacji 3.37.0:** przełącznik **Wiarygodność danych** („Przy danych oznaczenie, kto za nimi stoi; legenda we
  wstępie. Domyślnie według Ustawień.”) stoi razem z **Notatki osób** i **Dane dla badaczy** w wierszu
  **Wiarygodność, notatki i dane dla badaczy**. **Dla rodziny** bierze go z Ustawień, **Dla badaczy** go włącza; stan
  udokumentowania przy danej jest teraz znacznikiem. **Dane dla badaczy** to sprzeczności i sekcja **Dla badaczy**
  ze strony osoby. Księga z wiarygodnością ma za częścią **Spis treści** kartę **Jak czytać tę książkę**
  ([S7.11](S7-reliability-and-verification.md#S7.11), [S7.11.1](S7-reliability-and-verification.md#S7.11.1)).
- **Od aplikacji 3.37.0:** część **Wachlarz przodków** zaraz za częścią **Drzewo rodu**: strona z połową wachlarza
  przodków jednej osoby, domyślnie wyłączona ([A7.4.3](#A7.4.3)).

<!-- zdroj 3.37.0: app:141fe900 src/book-options.ts reliability, applyBookPreset, bookPresetOf, src/book-memory.ts, src/ui/book-ui.ts · strings.ts book.dlg.reliability, reliabilityHint, research, researchHint, notesRow, notesSummary · dirigent:spec/167 §3 -->

<!-- zdroj 3.36.0: app:5e23f5d3 src/book-options.ts (část materials, výchozí zapnutá), src/book-blocks.ts (mřížka po třech, PDF jménem, každá podrobnost, ne chráněná žijící) · strings.ts book.parts.materials, book.unavailable.materials · app:59891c98 · dirigent:spec/166 C33 -->
<!-- zdroj: app:src/book-options.ts (části, předvolby, výchozí :55) · strings.ts book.dlg.kind, book.dlg.parts, book.dlg.preset, book.dlg.lang, book.parts, book.unavailable · CHANGELOG.cs.md 3.19.0, 3.21.0 · 3.33.0 vyprávění o domě: app:28099151 src/book.ts houseStoryForOutput, src/book-houses.ts (bez štítku), src/book-options.ts housesStoryWithLiving, bookHouseStoriesLiving, src/ui/book-ui.ts book-house-stories, strings.ts book.dlg.houseStoriesLiving, houseStoriesLivingHint · ochrana: app:355a550d src/ui/book-ui.ts:1262 (strom.book.{treeId}, jinak Nastavení), strings.ts book.coverProtected · přepínač: app:51223455 src/ui/book-ui.ts:485, :1264 houseMaps, strings.ts outputHouseLocation.housesSwitch -->

<a id="A7.4.1"></a>
### A7.4.1 Wybór osób do księgi i stron

| Wybór | Osoby | Kolejność |
|---|---|---|
| Całe drzewo | wszystkie osoby | według urodzenia |
| Rody | członkowie rodów z rodzinami oraz żony i mężowie członków | rozdział na każdy ród |
| Przodkowie osoby | przodkowie do wybranej liczby pokoleń i związki, z których członkowie pochodzą | pokolenie po pokoleniu, ojciec przed matką |
| Potomkowie osoby | potomkowie do wybranej liczby pokoleń przez synów i córki, z partnerami i wszystkimi związkami | według urodzenia |
| Wybrane osoby (tylko strony) | tylko wybrane osoby; rodzina tylko wtedy, gdy wybrano oboje partnerów | – |
| Rodzina osoby (od aplikacji 3.36.0) | osoba i krewni jej kręgu pokrewieństwa | rodziny według małżeństw, pozostali w **Inne osoby** |
| Lista osób (od aplikacji 3.36.0) | osoby zapisanej listy | rodziny według małżeństw, pozostali w **Inne osoby** |

- **Granice:** linię przodków i potomków niosą rodzice biologiczni i przysposabiający. Przybrany rodzic i rodzic
  zastępczy linii nie niosą. Przez ojca rozumie się rodzica mężczyznę, biologicznego przed przysposabiającym.
- **Obowiązuje od:** aplikacja 3.19.0; Wybrane osoby aplikacja 3.21.0
- **Od aplikacji 3.33.0:** wybór **Rodowód osoby** (przodkowie i ich rodziny) w księdze i stronach: osoby wycinka
  prezentu wybranej osoby z wyborem **Rodziny przodków do** ([A7.9.1](#A7.9.1)); rozdziały rodzin idą według pokoleń
  od najstarszych przodków. Tytuł księgi to „Rodowód: imię”. W rodzinie rozdziału może być wymienione także dziecko
  spoza wycinka.
- **Od aplikacji 3.36.0:** wybór **Rodzina osoby** (najbliżsi krewni, krąg po kręgu) i **Lista osób** (osoby zapisanej
  listy) w księdze i w stronach:
  - **Rodzina osoby** ma osobę i krąg − / + jak wybór okna ([A6.6.5](A6-views.md#A6.6.5)); własne osie z wyboru okna
    przechodzą do najbliższego kręgu. Tytuł księgi to „Rodzina: imię i nazwisko”;
  - **Lista osób** oferuje listy drzewa, w których ktoś jest, z liczbą osób; tylko w drzewie z listą osób. Usunięta
    albo opróżniona lista przywraca wybór do całego drzewa. Tytuł księgi to nazwa listy;
  - tytuł nie podaje osoby, którą księga chroni;
  - w księdze listy, rodziny osoby albo wybranych osób każda wybrana osoba ma swoje miejsce: kogo nie opisuje żaden
    rozdział rodziny (ani jako partnera, ani jako dziecka), ten jest w rozdziale **Inne osoby** po rozdziałach (spis
    treści, boczny spis treści, indeks, szacunek i strony). Strona tytułowa i szacunek liczą wybrane osoby, jak okno;
  - strony z listy, wyboru albo rodziny osoby nie dają strony chronionej osobie żyjącej, a wstęp to mówi
    ([S11.2](S11-protecting-living-people.md#S11.2)).

<!-- zdroj: app:src/lineage.ts selection, :279 isDescentLink · strings.ts book.dlg.kind, book.dlg.kindHint · 3.33.0: app:src/book-model.ts kind 'gift' (giftCutIds, giftLevels: generace od nejstarších), src/book-options.ts titleGift, src/ui/book-ui.ts giftDepth, commity 6408f8f9, 040aaaaf · dirigent:prace/1126-app-093-darovat-rodokmen (B5: kniha jmenuje i dítě mimo výřez) -->
<!-- zdroj 3.36.0: app:59891c98 src/book-options.ts KINDS (family, list), src/book-model.ts, src/ui/book-ui.ts (kruh − / +, vlastní osy → nejbližší kruh, seznamy s osobami, prázdný seznam → celý strom, název), src/family-pages.ts · app:3a173213 src/book.ts (Další osoby, počty) · app:dd03f315 src/family-pages.ts (selLivingNote) · strings.ts book.dlg.kind.family, book.dlg.kind.list, book.dlg.kindHint, book.titleFamily, book.otherPersons, familyPages.selLivingNote · dirigent:spec/166 O7, C29, A1 -->

<a id="A7.4.2"></a>
### A7.4.2 Osoba i rodzina w księdze, na stronach i w prezencie

Księga rodu, strony rodu oraz strony i księga prezentu mówią o osobie i rodzinie to samo co strona osoby
([A7.6](#A7.6)). Rodzina na stronach jest jak rozdział rodziny w księdze.

- **Inne formy imienia i nazwiska** (inna pisownia, przydomek, nazwa od gospodarstwa) stoją pod imieniem: „także Jan,
  Johann”.
- **Historia za życia** osoby ([A6.3.8](A6-views.md#A6.3.8)): w księdze część **Epoka (historia)**, na każdej stronie
  osoby na stronach rodu i w prezencie grupa **Historia**; osoba, której rodzice też nie mają miejsca z rokiem, ma
  tylko zdanie pod osią czasu.
- **Oś czasu osoby** w księdze ma także udział w cudzym wydarzeniu (chrzestny, świadek,
  [A10.5](A10-shared-events.md#A10.5)), jak strona osoby, także wśród głównych wierszy. Przy szczegółowości
  **Standardowo** zostają spisy ludności, służba wojskowa, naturalizacja i każde wydarzenie dzielone z innymi; spis,
  służba i naturalizacja są też wśród danych osoby jako miejsce zamieszkania (miejsce i rok), poza tym, co powie
  wiersz **Rodzina razem**.
- **Rodzina:**
  - dziecko, które nie jest własnym dzieckiem pary, mówi jak: „dziecko adoptowane”, „pasierb (Jan Horák)”,
    „w rodzinie zastępczej”;
  - ślub pokazuje notatkę związku, zgon partnera jego przyczynę;
  - zdjęcie pary stoi pod partnerami z rodzajem i datą;
  - wiersz **Rodzina razem** niesie notatkę wydarzenia. Spis ludności gospodarstwa domowego jest pod **Rodzina
    razem** w rodzinie, która stanowi większość gospodarstwa, nawet gdy nie są w niej wszyscy; osoba spoza rodziny
    jest podana pełnym imieniem i nazwiskiem. Osie czasu partnerów go nie mają;
  - rodziny rodu, wyboru i członka oraz partnerzy idą w kolejności małżeństw ([A6.1.7](A6-views.md#A6.1.7));
  - związek bez ślubu jest związkiem: śluby w księdze i **Inne rodziny** mają przy nim ⚯, nie obrączki. Od aplikacji
    3.37.0 związek zaczyna się na stronach rodu i w księdze słowami („początek związku 1852”), nie znakiem ⚯, który
    drobnym pismem czytał się jak „oo”.
- **Źródła:** cytat główny danej ma ★ i wiarygodność jak na stronie osoby
  ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2)); strony rodu i strony prezentu przejmują ★.
- **Daty:** rok, który nie jest pewny, zostaje zapisany ze swoją niepewnością: „~1798”, „<1798”, „>1919”, rozpiętość
  „1850–1855” (lata życia, śluby, zawody, miejsca zamieszkania, nagłówek drzewa, pokolenia rodu „ur. ~1798”, paski
  wykresów, wiersze osi czasu rodu, **Inne rodziny**, indeks i mapa miejscowości, okładka prezentu). Cała data jest
  słowami w języku wyniku („12 marca 1860”, „ok. 1880”). Wiek przy zgonie z niepewną datą to „ok. 62” albo żaden.
- **Od aplikacji 3.37.0:** zawody i miejsca zamieszkania osoby w księdze idą według daty, nie według kolejności
  zapisu: „parobek (1778), tkacz (1790), chałupnik (1797)”; bez daty na końcu.
- **Imiona i nazwiska** według **Wyświetlanie nazwiska** i **Tytuły** ([A4.6](A4-surnames-and-families.md#A4.6)).
- **Granice:** chroniona osoba żyjąca nie ma nic z tego (formy imienia, relacja dziecka, notatki, zdjęcie pary,
  materiały, historia) ([S11.2](S11-protecting-living-people.md#S11.2)).
- **Obsługa:** okno księgi (**Części księgi**, szczegółowość **Zwięźle** · **Standardowo** · **Wszystko**); okno
  stron, wiersz **Strony osób**; w prezencie **Ustawienia księgi…** i **Ustawienia stron…** ([A7.9.3](#A7.9.3)).
- **Obowiązuje od:** aplikacja 3.36.0

<!-- zdroj: app:cc5dbd22 src/book-blocks.ts:608–611 (book-aka), src/family-pages-html.ts:1100, src/person-page.ts:1500 · strings.ts personPage.alsoKnown · app:3b9f2791, d45046d1 (dějiny, historyNoPlace) · app:4bc0a758 src/book-blocks.ts (kmotr, svědek v ose osoby) · app:592ef990 (Běžně: sčítání, vojsko, naturalizace, sdílené) · app:fe968c07 (vztah dítěte, poznámka sňatku, příčina úmrtí, fotka svazku, Rodina spolu s poznámkou) · app:ceab1338 (sčítání pod Rodina spolu v rodině většiny) · app:f08db634 · app:ca7b442f (⚯ ve sňatcích a Další rodiny) · 3.37.0: app:8ce89328 strings.ts unionStart „začátek vztahu“ · app:57f056f5, 9d1067f8 (★ hlavní citace) · app:94e9ca05, b69a0ca9, c638b6a2 src/dates.ts shownYear, lifeYears, formatFlexDate · strings.ts familyPages.familyTogether, card.ageAbout · dirigent:spec/166 C19, C21, C25, C26, B-N1–B-N5, N1, O3, X2 -->
<!-- zdroj 3.37.0 (pořadí): app:e1f7574b src/book-blocks.ts (povolání a bydliště podle data, bez data na konci), src/person-page.ts (povolání) · src/__tests__/book-occupations-order.test.ts, person-page.test.ts · dirigent:tiket K068 (b), spec/176 -->

<a id="A7.4.3"></a>
### A7.4.3 Wachlarz przodków w księdze i na stronach rodziny

Księga rodu może mieć stronę z połową wachlarza przodków jednej osoby. Strony rodu mają wachlarz nad tabelą strony
**Przodkowie osoby**.

- **Księga:**
  - część **Wachlarz przodków** jest w **Części księgi** zaraz za częścią **Drzewo rodu**; domyślnie jest wyłączona,
    a ustawienia wstępne jej nie zmieniają. **Pokoleń:** 4–6, domyślnie 5 („Połowa wachlarza na stronie A4
    w poziomie.”); przy 6 zewnętrzny pierścień ma tylko imiona;
  - osoba w środku: główna osoba księgi (**Przodkowie osoby**, **Potomkowie osoby**, **Rodowód osoby**, **Rodzina
    osoby**); pozostałe księgi mają wybór **Osoba w środku:**, domyślnie osoba w centrum drzewa. Księga domu
    wachlarza nie ma („Książka domu nie ma wachlarza: dom nie ma jednej osoby w środku.”). Osoba bez znanych rodziców:
    „… nie ma znanych rodziców; wachlarz nie zostanie wydrukowany.”;
  - strona **Wachlarz przodków – imię** stoi za częścią **Spis treści** i kartą **Jak czytać tę książkę**, przed
    pierwszym rozdziałem, z własną pozycją w spisie treści; drukuje się na osobnej stronie A4 w poziomie, czcionką
    co najmniej 6 punktów. Szacunek stron ją liczy;
  - kolory zawsze według rodu z legendą rodów, styl i numery przodków z domyślnego wyglądu wachlarza w Ustawieniach
    ([A6.4.3](A6-views.md#A6.4.3)); imię i lata, bez portretów;
  - wachlarz pokazuje wszystkich znanych przodków drzewa, także tych bez rozdziału w księdze. W oknie księgi wycinek
    z rozdziałem otwiera rozdział („Dotknięcie przodka otwiera jego rozdział.”), ramka ma lupę ＋ − ⛶; w druku
    odnośników nie ma.
- **Strony rodu:** strona **Przodkowie osoby** ma wachlarz nad tabelą od 3 pokoleń. Pierścieni jest tyle, ile pokoleń
  strony i znanych przodków, najwyżej 10; przy wyborze wszystkich pokoleń w drzewie głębszym niż 10 zdanie „Wachlarz
  pokazuje najwyżej 10 pokoleń, kolejne są w tabeli poniżej.” (także w druku). Wycinek prowadzi na stronę przodka;
  lupa ＋ − ⛶.
- **Granice:** ochrona osób żyjących jak w reszcie wyniku ([S11.2](S11-protecting-living-people.md#S11.2)): chroniona
  osoba żyjąca ma w wycinku to samo imię co w tekście (**Inicjały + rok urodzenia** inicjały, **Tylko nazwisko**
  i **Ukryj imiona i nazwiska** „Osoba żyjąca”); **Pomiń żyjących** zostawia ich wycinki puste (osoba żyjąca w środku
  bez imienia w nagłówku); wiersz z liczbami liczy tylko to, co widać.
- **Obsługa:** okno księgi: **Części księgi** → **Wachlarz przodków**, **Pokoleń:**, **Osoba w środku:**; prezent:
  **Ustawienia księgi…** ([A7.9.3](#A7.9.3)); strony rodu: strona **Przodkowie osoby**
- **Obowiązuje od:** aplikacja 3.37.0

<!-- zdroj: app:45b976a7, 3a879886, 10a33a96, ce887c72, 567256c0, 27fa5d5c, 009b2ab8, c126625a src/book-options.ts:36 BOOK_PART_KEYS (fan za tree), :45 OPTIONAL_PARTS, :51 fan vždy vypnutý, :54 generace 4–6 výchozí 5, :304 bookFanCenter (hlavní osoba, fanCenter, focusId), :332 dům bez vějíře · src/book.ts (stránka za Obsahem a Jak číst knihu, #book-fan, @page fan, písmo ≥ 6 pt, odhad +1) · src/family-pages-html.ts:558–640 ancestorsFanFor (FAN_MIN_GENERATIONS 3, FAN_MAX_GENERATIONS 10, rings = min(hloubka, 10, nejhlubší), capped, omitFanData, Žijící osoba), src/fan-chart.ts:54–55 · strings.ts book.parts.fan, book.fanTitle, fanTap, fanNoParents, fanNoParentsTree, book.unavailable.fanHouse, book.dlg.fanCenter, fanGens, fanHint, fanHint6, familyPages.ancFanCap · CHANGELOG.cs.md 3.37.0 „Vějíř předků v rodinné knize“ · dirigent:spec/169 §1–§7, ZADANI_DEV_vejir-v-knize -->

<a id="A7.5"></a>
## A7.5 Strony rodu i strony drzewa

Strony to połączony zestaw stron: ród, rodziny i osoby z odnośnikami między sobą i z indeksami osób, rodzin,
nazwisk i miejscowości.

- **Strony rodu:** jeden lub więcej rodów ([A4](A4-surnames-and-families.md)).
- **Strony drzewa:** **Strony całego drzewa** (wszystkie rody i Inne rodziny), **Wybrane osoby**, przodkowie osoby
  z wybraną liczbą pokoleń.
- Ochrona osób żyjących i źródła według [S11.2](S11-protecting-living-people.md#S11.2); domyślnie z Ustawień
  ([S11.3](S11-protecting-living-people.md#S11.3)).
- Chroniona osoba żyjąca nie ma własnej strony ani odnośnika; w indeksie jest pod chronionym imieniem.
- **Obowiązuje od:** Strony rodu aplikacja 3.20.0; Strony drzewa aplikacja 3.21.0
- **Od aplikacji 3.33.0:** opcja **Domy**: domy z historią, indeks domów i strona każdego domu
  ([S10.10](S10-houses.md#S10.10)), przy domu także opowieść (także szkic, bez etykiety), obrazy domu i miejscowości
  i wycinek mapy z położeniem ([S10.14.2](S10-houses.md#S10.14.2), [S10.7.1](S10-houses.md#S10.7.1),
  [S10.3.4](S10-houses.md#S10.3.4)). Przy opcji **Domy** jest przełącznik **Opowieści o domach z żyjącymi osobami**
  (domyślnie włączony); wyłączony pomija opowieść, w której występuje żyjąca osoba. Jest proponowany tylko wtedy, gdy
  strony domów mają taką opowieść. Szkic opowieści osoby lub pary jest na stronach bez etykiety **Szkic**
  ([A7.8](#A7.8)).
- **Od aplikacji 3.33.0:** ochrona osób żyjących jak w księdze ([A7.4](#A7.4)): blok **Ochrona osób żyjących**, wybór
  wspólny z księgą, w przeciwnym razie tryb domyślny z Ustawień; przy Pełne dane okno ostrzega, że strony będą
  zawierać dane osób żyjących. Okno **Strony rodu** w aplikacji ma wybór w pasku **Ochrona: {tryb} ▾**; okno i wydruk
  za nim idą i nie jest zapisywany z powrotem ([S11.4](S11-protecting-living-people.md#S11.4)). Przełącznik
  **Położenie i mapa domów** jest wstępnie wypełniony z Ustawień ([S10.3.4](S10-houses.md#S10.3.4)).
- **Od aplikacji 3.36.0:** strony można zrobić także z **Rodzina osoby** i z **Lista osób** ([A7.4.1](#A7.4.1)).
  Każda strona osoby ma historię za życia ([A6.3.8](A6-views.md#A6.3.8)), gdy w wierszu **Strony osób** jest włączona
  grupa **Historia**; wcześniej należała do sekcji dla badaczy. Osoba i rodzina mają te same dane co w księdze
  ([A7.4.2](#A7.4.2)).
- **Od aplikacji 3.37.0:** **Strony osób** mają grupę **Wiarygodność danych** (zapamiętywana, domyślnie z Ustawień):
  przy danych na stronach osób znacznik, legenda **Co oznaczają znaczniki** na wstępie („Przy danych na stronach osób
  stoi oznaczenie. Mówi, kto stoi za wartością.”) i odnośnik do niej w stopce stron osób. Okno **Strony rodu**
  w aplikacji idzie za ustawieniem karty osoby ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **Od aplikacji 3.37.0:** strona **Przodkowie osoby** ma nad tabelą wachlarz przodków ([A7.4.3](#A7.4.3)).

- **Aplikacja nowsza niż 3.41.0:** opcja **Także obrazy prywatne** jest zapamiętywana przy drzewie.

<!-- zdroj 3.36.0: app:3b9f2791 src/family-pages.ts (výzkumné dějiny ke každé stránce osoby, skupina history, ne vázané na research) · app:59891c98 src/ui/family-pages-ui.ts · strings.ts familyPages.groupsRow, familyPages.groups.history · dirigent:spec/166 N1, O7 -->
<!-- zdroj: app:src/family-pages.ts · strings.ts familyPages.menuItem, familyPages.treePages, familyPages.treePagesAction, familyPages.indexTitle · spec 026 · CHANGELOG.cs.md 3.20.0, 3.21.0 · 3.33.0 vyprávění: app:28099151 src/family-pages.ts houseStoriesLiving, src/family-pages-html.ts setStoryHouses, coupleChapterHtml bez draftTag, src/house-page.ts storyLiving, src/ui/book-ui.ts syncPages book-house-stories, src/book-memory.ts PagesChoices.houseStoriesLiving · chráněná osoba bez stránky: src/family-pages.ts isProtectedPerson · 3.33.0 ochrana: app:355a550d src/ui/book-ui.ts, src/ui/family-pages-ui.ts windowPagesPrivacyPreset, setWindowPagesMode, strings.ts familyPages.privacyWarn, privacy.compactPrefix · 0ad8f5e9 windowPrintFooterCss · přepínač: app:51223455 -->

<a id="A7.5.1"></a>
### A7.5.1 Historia na osi czasu rodu

Oś czasu rodu (**Oś czasu rodu →** na stronie rodu) pokazuje historię w miejscowościach rodu z symbolem jej rodzaju.

- **Historia kraju lub regionu** to pionowe pasy przez wykres. Ich symbole mają u góry własny wiersz **Historia**.
- **Symbole blisko siebie** łączą się w jeden okrągły znacznik z liczbą; po najechaniu myszą wypisuje wydarzenia.
- **Historia lokalna** (**Historia miejsca**, **Ze źródeł badania**) miejscowości, która ma na wykresie własny
  wiersz, to symbol na wierszu miejscowości w kolorze pochodzenia. Miejscowość bez wiersza ma pionowy pas jak historia
  kraju.
- **Lista:** wiersz historii ma symbol rodzaju w kolorze pochodzenia. Po tekście stoi miejscowość; przy historii
  kraju lub regionu jego nazwa, tylko gdy historia rodu pochodzi z co najmniej dwóch krajów lub regionów.
- **Rodzaje historii:** drugi rząd chipów **Rodzaje wydarzeń** pod pierwszym: **Wszystko** i rodzaje historii na
  stronie, każdy z symbolem. Wybrane rodzaje zostawiają tylko swoje wiersze, pasy i symbole. Rząd jest tylko przy co
  najmniej dwóch rodzajach i tylko ze skryptem strony; przy wyłączonym chipie **Historia** znika.
- Chip **Historia** w **Rodzaje wydarzeń** ma symbol rodzaju „inne”.
- **Obsługa:** strony rodu: **Oś czasu rodu →**, oba rzędy chipów **Rodzaje wydarzeń**
- **Obowiązuje od:** aplikacja 3.31.0
- **Od aplikacji 3.36.0:** historia jest z miejsc i lat, w których żyli członkowie rodu oraz ich żony i mężowie,
  według reguły historii osoby ([A6.3.8](A6-views.md#A6.3.8)), bez miejsc rodziców; każde wydarzenie raz. Wcześniej
  historia każdego miejsca rodu przez cały okres rodu. Chroniona osoba się nie liczy. Wydarzenie kraju lub regionu
  rodzaju „inne” nie jest na osi czasu rodu.

<!-- zdroj 3.36.0: app:1a84d85b src/rod-timeline.ts buildRodTimeline (členové a manželé bez ochrany přes computeTimelineHistory, livedSpan; region kind other vynechán) · dirigent:spec/166 N8 -->
<!-- zdroj: app:6caa471e src/family-pages-html.ts tlSymHtml, tlScopeClass, onRow (scope ≠ region a obec s řádkem → symbol na řádku, jinak pruh se symbolem sp-tl-bandsym), histChips (rodTimelineHistKinds > 1, js-only, Vše + druhy), řádek seznamu (symbol, place ?? region), čip hist se symbolem other, skript data-hk-off · src/rod-timeline.ts RodTimelineHistory scope, region (jen při ≥ 2 regionech), rodTimelineHistKinds · src/family-pages-css.ts (skrytí s vypnutými Dějinami) · strings.ts familyPages.tlLink, tlKindsLabel, tlKinds.hist, tlHistNote, tlHistKindsLabel, history.filterAll · dirigent:spec/121 „Časová osa rodu stejně jako hlavní osa“, Rozhodnutí 20. 11. (místní na řádku obce) -->

<a id="A7.6"></a>
## A7.6 Strona osoby

**Strona osoby** pokazuje całe życie jednej osoby: daty słowami, rodzinę jako małe drzewo genealogiczne, opowieść,
miejsca życia na mapie, oś życia z historią, wycinki z ksiąg metrykalnych i źródła oraz sekcję **Dla badaczy**.

- **Zapisz jako HTML** tworzy jeden samowystarczalny plik, który otwiera się offline w każdej przeglądarce. Grupy
  treści i ochronę osób żyjących można wybrać ([S11.3](S11-protecting-living-people.md#S11.3)); wybór jest
  zapamiętywany.
- **Od aplikacji 3.28.0:** w oknie aplikacji **◎ Droga przodków na mapie ›** prowadzi do drogi przodków osoby
  w Migracji w czasie ([A6.5.4](A6-views.md#A6.5.4)). Zapisana strona tego odnośnika nie ma. Stoi w sekcji
  **Miejsca życia**; osoba z najwyżej jednym własnym miejscem, która ma przodków na mapie, ma go we własnym wierszu
  tam, gdzie byłaby sekcja.
- **Od aplikacji 3.30.0:** galeria **Obrazy i dokumenty** zaczyna się od zdjęcia każdego związku osoby („{A} i {B} ·
  zdjęcie pary”). Powiększenie portretu z oryginałem ma przełącznik **Portret** | **Całe zdjęcie**, zapisana strona
  odnośnik **Całe zdjęcie**, gdy plik to zdjęcie zawiera. ⋯ **Więcej działań** oferuje **Edytuj kadr portretu**
  ([A12.3](A12-portrait-and-couple-photo.md#A12.3), [A12.6](A12-portrait-and-couple-photo.md#A12.6)).
- **Od aplikacji 3.33.0:** opowieść z badania, jeszcze niezatwierdzona, ma etykietę **Szkic** tylko na stronie osoby
  w oknie aplikacji. Zapisana strona podaje ją tak samo jak zatwierdzoną opowieść, bez etykiety; tak samo opowieść
  pary i jej odnośnik ([A7.8](#A7.8)).
- **Od aplikacji 3.33.0:** okno strony osoby ma w pasku przed **Drukuj** wybór **Ochrona: {tryb} ▾** (na telefonie
  pierwsza pozycja **⋯**), tylko gdy na stronie są osoby żyjące. Zaczyna od wyboru z zapisu strony osoby, w przeciwnym
  razie od trybu domyślnego z Ustawień; okno i wydruk za nim idą. Wydruk chronionej strony ma w stopce „chronione:
  {tryb}”. **Zapisz jako HTML** ma blok **Ochrona osób żyjących** za nazwą pliku i wiersz „Dotyczy tylko osób
  żyjących: …”; bez osób żyjących zaczyna od Pełne dane ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Od aplikacji 3.36.0:** ochronę strony osoby drzewo pamięta tylko wtedy, gdy strona miała osoby żyjące; okno
  i zapis zaczynają następnym razem od tego wyboru. Tryb z Ustawień nie jest zapamiętywany, a surowszy tryb
  ustawiony w Ustawieniach po wyborze wygrywa; Inicjały, które aplikacja 3.35.0 zapisała bez wyboru, nie przebijają
  surowszych Ustawień ([S11.3](S11-protecting-living-people.md#S11.3)). Teksty hipotez badania na stronie (tytuł,
  notatka) nazywają osoby żyjące jak strona, oprócz Pełnych danych.
- **Od aplikacji 3.33.0:** w trybie przeglądania stronę otwiera przycisk **Strona osoby** w szczególe osoby do
  czytania; strona jest bez edycji, działań badania i kontroli osoby, zapis i druk zostają
  ([A9.9.1](A9-using-the-app.md#A9.9.1)).
- **Od aplikacji 3.35.0:** osoba z dziećmi ma na stronie osoby dwustronny wachlarz z najwyżej 3 pokoleniami potomków,
  sekcję **Przodkowie i potomkowie** („5 pokoleń przodków · 3 pokolenia potomków · 63 osoby”). Domyślne kolory są
  według linii, gdy wachlarz pokazuje co najmniej dwie linie, w przeciwnym razie według płci; legenda linii stoi pod
  nim. Przełączniki **Kształt wachlarza** (**Przodkowie** · **Dwustronny**) i kolorów (**Rody**, tylko przy co
  najmniej dwóch rodach · **Płeć** · **Linie**) pamięta urządzenie; zapisana strona i wydruk rysują wybrany wachlarz
  bez przełączników. Te same domyślne kolory ma zapisana strona i wachlarz w prezencie. Stuknięcie osoby w wachlarzu
  pokazuje menu z jej stroną ([A6.4](A6-views.md#A6.4)).
- **Od aplikacji 3.36.0:** wiersze sekcji **Oś czasu życia** o innych osobach podają ich relację z osobą („Urodził
  się syn …”, „Ślub – żona …”), a takie same imiona rozróżniają rokiem urodzenia; tak samo zapisana strona, strony
  rodzinne i księga ([A6.3.7](A6-views.md#A6.3.7)). W oknie aplikacji jest na górze **⋯** **Rodzina**: strona się
  zamyka, a rodzina osoby zostaje wybrana w widoku pod nią ([A6.6.5](A6-views.md#A6.6.5)).
- **Od aplikacji 3.36.0:**
  - **Źródła:** przy źródle, które potwierdza dane, cytat główny danej ma ★ i wiarygodność cytatu (**Oryginał**,
    **Odpis / indeks**, **Niepewne**), także w trybie przeglądania i w zapisanym pliku
    ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2)). W oknie aplikacji dana z 2 i więcej cytatami ma po **Otwórz
    źródło ›** przycisk **☆ Oznacz jako główny**; oznaczenie to jeden krok **Cofnij** z komunikatem jak w podglądzie
    źródła. Strony rodu przejmują ★;
  - **Historia za życia** to historia osoby ([A6.3.8](A6-views.md#A6.3.8)): historia według miejsc rodziców ma
    „według miejsc rodziców”, osoba, której rodzice też nie mają miejsca z rokiem, ma tylko zdanie pod osią czasu;
    przełącznik historii ukrywa także je;
  - daty słowami w języku strony („12 marca 1860”, „ok. 1880”), jak strony rodu; lata z niepewnością „~1880”;
  - imiona i nazwiska według **Wyświetlanie nazwiska** ([A4.6](A4-surnames-and-families.md#A4.6)), także inicjały
    portretu i nazwiska na mapie;
  - związek, który nigdy nie był małżeństwem, jest związkiem: wykres życia ma znacznik „⚯ początek związku – Anna
    Vlková”, w legendzie „związek” i „partnerki” / „partnerzy”, mapa mówi, że związek się zaczął, odcinki chronologii
    to „Przed związkiem” i „Od początku związku”;
  - wykres życia ma „po rozstaniu” po końcu związku bez ślubu, „po rozwodzie” po rozwodzie; oba bez kreskowania.
    Kreskowanie i „wdowieństwo” w legendzie są tylko dla wdowieństwa.
- **Od aplikacji 3.37.0:**
  - karty, etykiety i podpisy związków drzewa na stronie osoby oraz wachlarz przodków piszą rok jak inne wyniki
    („~1775–1840”, „1802–1804 – <1850”, „⚭ ~1888”), nie słowami („ok. 1775 – 1840”); wachlarz w aplikacji słowa
    zostawia;
  - wdowieństwo jest tylko po ślubie: po śmierci partnera, z którym osoba nie była w małżeństwie, wykres życia ma „po
    śmierci partnera” („po śmierci partnerki”), bez kreskowania;
  - zawody idą według daty, nie według kolejności zapisu; bez daty na końcu. Tak samo księga, także przy miejscach
    zamieszkania ([A7.4.2](#A7.4.2)).
- **Od aplikacji 3.37.0:** przy imieniu i nazwisku, urodzeniu, zgonie, ślubie i wydarzeniach osi czasu stoi znacznik
  wiarygodności, z wierszem o pochodzeniu osoby i legendą **Co oznaczają znaczniki**; okno idzie za **Ustawienia →
  Karta osoby → Wiarygodność przy danych w karcie osoby**. **Zapisz jako HTML** ma wiersz **Wiarygodność danych**
  (zapamiętywany dla drzewa, w przeciwnym razie z Ustawień). Sekcja **Dla badaczy** ma zamiast pewności danych grupę
  **Udokumentowanie danych** („Potwierdzone źródłami: 12 z 20 informacji”)
  ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **Od aplikacji 3.38.0:** mapa **Miejsc życia** grupuje bliskie miejsca w skupiska według pól siatki: skupisko to
  pigułka z liczbą, opisana największym miejscem „i okolice” (na komputerze z latami); długa nazwa skraca się na końcu
  słowa, a etykiety mieszczą się w wycinku mapy. Kliknięcie znacznika lub skupiska wypisuje jego miejsca w panelu pod
  mapą (**Wyczyść wybór**, **Pokaż na liście**), drugie kliknięcie wybór kasuje. Do druku i bez JavaScriptu pod mapą
  stoi **Grupy na mapie** („Dolní Lhota i okolice (3): 1, 2, 5”). Tak samo na stronach rodu i w zapisanych plikach.
- **Obsługa:** menu karty osoby, **Strona osoby**; także z wachlarza; od aplikacji 3.35.0 także z edytora osoby,
  pierwsza pozycja menu ⋯ przy wierszu **Ród** ([A4.2](A4-surnames-and-families.md#A4.2)).
- **Obowiązuje od:** aplikacja 3.18.0

<!-- zdroj: app:0984be37 src/person-page-map.ts (shluky po polích mřížky, pilulka s počtem, areaMore, panel výběru pickClear/pickShow, klíč keyTitle/keyItem), src/map-label-fit.ts, src/family-pages-html.ts · strings.ts personPage.map.* -->
<!-- zdroj 3.37.0: app:59769ebc, ffcd00aa src/person-page.ts (karty, čipy a štítky svazků, vějíř předků: krátký tvar roku), d28f9c9d (bereaved „po smrti partnera“, bez šrafy) · strings.ts personPage.chart.bereaved · CHANGELOG.cs.md 3.37.0 „Jednotné výstupy“ -->
<!-- zdroj 3.37.0: app:df3582fe src/person-page.ts (značky, řádek původu, legenda, research.certainty), src/ui/person-page-ui.ts:1541 reliability (getPersonPageExport, isOutputReliability) · strings.ts personPage.research.certainty, sourced, reliability.help · dirigent:spec/167 §2 -->

<!-- zdroj: app:5cdc90b1, d57576c1 src/person-page.ts (vějíř: linie při ≥ 2 liniích, jinak pohlaví; oboustranný s ≤ 3 generacemi potomků u osoby s dětmi; přepínač tvaru a barev pamatovaný zařízením, uložená stránka bez přepínače) · strings.ts personPage.ancestors.titleTwo, metaTwo, shapeLabel, tapHintTwo · CHANGELOG.cs.md 3.35.0 „Vějíř“ · dirigent:spec/158 -->
<!-- zdroj: 3.36.0: app:61e88f95 src/ui/person-page-ui.ts:1658 (rememberOutputPrivacy jen s living), :1552 defaultOutputPrivacy('personPage') · src/output-privacy.ts rememberedOutputPrivacy (IMPLICIT_DEFAULT, chosen) · 8073b997 src/output-privacy-default.ts · 4f704057 src/person-page.ts (protectResearchRefs hypotéz) · dirigent:spec/151 N11, C2; spec/166 K1.4 -->
<!-- zdroj 3.36.0 B: app:57f056f5 src/person-page.ts (pp-src-main ★, qualityTag i v režimu prohlížení, cite-main jen v okně s ≥ 2 citacemi faktu), src/ui/person-page-ui.ts (cite-main, citeMainToast, jeden krok) · app:d45046d1 historyNoPlace · app:c638b6a2 formatFlexDate · app:8acad4e9 shownInitials, shownNameOrEmpty · app:ca7b442f src/person-page.ts (mk.partnership, legend.partnership, partners, segRel), src/person-page-map.ts · app:b0c1f4db (chart.separated, šrafa jen vdovství) · strings.ts sources.setMain, personPage.sources.open, personPage.chart.*, personPage.segRel, history.byParents · dirigent:spec/166 B-N5, C11, D7, C18, C20, X2 -->
<!-- zdroj 3.36.0: app:bec70eaa, 043aa3cf src/chronology-kin.ts (stránka osoby, rodinné stránky, kniha) · src/ui/person-page-ui.ts personPageFamilyItem (familySel, familySelNote) · dirigent:spec/164 §8, §12 -->
<!-- zdroj: app:src/person-page.ts · strings.ts personPage.save, fan.personPage · CHANGELOG.cs.md 3.18.0 · 3.28.0: app:src/person-page-map.ts pp-map-path (jen mode app), src/ui/person-page-ui.ts personPageMapPath, commit 34e82d43 · mapPathRowHtml (bez oddílu Místa života), commit caea192a · 3.33.0: app:28099151 src/person-page.ts storyDraftTagged (c.app a links app), draftTag, coupleChapterHtml draftTag, coupleChapterLinkTip · app:43794e42 src/__tests__/couple-story-chapter.test.ts · app:d3e9cdfd e2e/person-page.spec.ts · ochrana: app:355a550d src/ui/person-page-ui.ts:718 (getPersonPageExport, jinak Nastavení), pv-compact, src/person-page.ts personPageExportPrivacy, strings.ts privacy.windowLine, personPage.privacyWho · 0ad8f5e9 windowPrintFooterCss · režim prohlížení: app:73ab67d1 src/person-page.ts ctx.browse, src/ui/person-read-ui.ts (Stránka osoby) -->

<a id="A7.7"></a>
## A7.7 Zapisany HTML (samodzielny plik)

**Aplikacja z danymi (HTML)** zapisuje aplikację i drzewo w jednym pliku, który otwiera się w każdej przeglądarce bez
instalacji. **Eksportuj jako aplikację** w **Eksportuj wszystkie drzewa** umieszcza wszystkie drzewa w jednym pliku.

- Taki plik ma własną pamięć w przeglądarce. Z aplikacją na stromapp.info **się nie synchronizuje**; zmiany
  zachowuje **Zapisz plik** (pobiera kopię), a do aplikacji internetowej przenosi się je importem (**Z pliku HTML
  Strom**).
- **Granice:** plik domyślnie chroni osoby żyjące (Inicjały, [S11.3](S11-protecting-living-people.md#S11.3)).
- **Obowiązuje od:** aplikacja 1.0.0
- **Od aplikacji 3.33.0:** tryb domyślny pochodzi z Ustawień, także przy **Eksportuj jako aplikację** dla wszystkich
  drzew (wcześniej Pełne dane). Chroniony plik nosi oznaczenie ([S11.6](S11-protecting-living-people.md#S11.6)).
  Drzewo z domem z położeniem ma przełącznik **Położenie i mapa domów**, wstępnie wypełniony z Ustawień
  ([S10.3.4](S10-houses.md#S10.3.4)).
- **Od aplikacji 3.33.0:** przełącznik **Otwórz w trybie przeglądania** („Plik otwiera się bez edycji i kontroli;
  edycję można włączyć przyciskiem Edytuj.”), przy drzewie, widoku, osobie i wszystkich drzewach. Domyślnie jest
  wyłączony i nie jest zapamiętywany. Włączony: plik otwiera się w trybie przeglądania
  ([A9.9.3](A9-using-the-app.md#A9.9.3)); wyłączony: jak dotąd, tylko do odczytu z paskiem **Plik na razie tylko do
  odczytu**.
- **Od aplikacji 3.36.0:** plik niesie **Wyświetlanie nazwiska** i **Tytuły** autora
  ([A4.6](A4-surnames-and-families.md#A4.6)), dla drzewa, widoku, gałęzi i aplikacji prezentu. Otwarty plik pokazuje
  imiona i nazwiska tak, jak widział je autor; drzewo zapisane z pliku (nowe drzewo, kopia, każde drzewo
  z **Eksportuj jako aplikację**) to zachowuje. Ustawienia pokazują obowiązujące wartości. Każdy wybór **Wyświetlanie
  nazwiska** albo **Tytuły** w Ustawieniach znosi wyświetlanie autora we wszystkich drzewach i w otwartym pliku:
  obowiązuje wybór czytającego. Własne drzewa idą za Ustawieniami. Starsze pliki idą za Ustawieniami.
- **Od aplikacji 3.37.0:** pole wyboru **Wiarygodność danych** za **Źródła i cytaty** (tylko HTML, nie przy szybkim
  zapisie; zawsze z Ustawień). Włączone: plik niesie znaczniki i pokazuje je według siebie, nie według Ustawień tego,
  kto go otwiera. Wyłączone: stany, pochodzenie, potwierdzenia, weryfikacje i importy danych do pliku nie trafiają;
  wartości i cytaty zostają ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **Aplikacja nowsza niż 3.41.0:** opcja **Otwórz w trybie przeglądania** jest włączona przy każdym otwarciu okna.
  Wyłączona: plik otwiera się od razu do edycji, bez paska **Plik na razie tylko do odczytu**
  ([A9.9.3](A9-using-the-app.md#A9.9.3)).

<!-- zdroj: app:78bdac63 src/ui/encryption-ui.ts setupExportViewMode, strings.ts exportSwitch, exportHint -->
<!-- zdroj 3.37.0: app:3ccfe6ca src/ui/encryption-ui.ts exportReliabilityOn, setupExportReliability, index.html export-content-reliability-row, src/privacy.ts applyReliability, obálka reliability {researchTree}, DataManager.fileReliability · dirigent:spec/167 §4 -->

<!-- zdroj 3.36.0: app:c8d05006 obálka HTML names { surnameDisplay, titlesShown }, TreeMetadata.authorNames, src/person-name.ts setTreeNameDisplaySource · strings.ts settings.surnameDisplay, titles.settingLabel · dirigent:spec/166 C23 -->
<!-- zdroj: app:strings.ts importExport.app, importExport.appDesc, importExport.exportAllApp, importExport.fromHtml, embeddedMode.* · src/ui/import-export.ts · 3.33.0: app:11d35186 src/ui/encryption-ui.ts exportPresetPrivacy (html: Nastavení), src/export.ts exportAllAsApp · 47500acc privacy · 51223455 src/ui/encryption-ui.ts setupExportHouseLocation, index.html export-house-location · 539a937f src/ui/encryption-ui.ts setupExportViewMode, readExportViewMode, src/export.ts exportApp, exportFocusAsApp, exportAllAsApp viewMode, strings.ts viewMode.exportSwitch, exportHint, banner -->

<a id="A7.8"></a>
## A7.8 Opowieść

Opowieść to spójny tekst o osobie albo o małżeństwie, zbudowany na faktach drzewa. Nie jest źródłem: fakty
dokumentują źródła, opowieść je tylko opowiada ([A3.6](A3-evidence-in-the-app.md#A3.6)).

- **Gdzie ją widać:** okno **Opowieść** (z menu karty osoby), strona osoby ([A7.6](#A7.6)) i w Księdze rodu część
  **Opowieści** dopiero po **Rodzinach** ([A7.4](#A7.4)). Opowieść pary, jedna na każde małżeństwo, stoi pod
  opowieścią osoby; w księdze ma własny podrozdział.
- **Format tekstu:** pusty wiersz dzieli akapity; wiersz `## …` to podtytuł; wiersze `- …` to wypunktowanie;
  `**pogrubienie**` i `*kursywa*`. Inne znaki zostają zwykłym tekstem. Ani `* 1831` (urodzenie), ani `1. ledna` na
  początku wiersza nie zaczyna wypunktowania. Początkowe `# …`, które tylko powtarza podtytuł rozdziału, jest
  pomijane. Goły kod źródła w tekście czyta się jako jego tytuł.
- **Granice:**
  - własną opowieść osoby można pisać i zmieniać w edycji osoby, sekcja **Opowieść**: **Podtytuł rozdziału**
    i **Tekst opowieści**. Sekcja jest widoczna, gdy włączone jest **Ustawienia → Karta osoby → Pola zaawansowane**
    albo jakiś tekst już istnieje. Opowieść pary i **Opiera się na** (fakty i zastrzeżenie autora) przychodzą
    z plikiem i są tylko do odczytu;
  - szkic z badania, jeszcze niezatwierdzony, ma etykietę **Szkic** i odnośnik **Zatwierdź w badaniu**. Nowa wersja
    z badania czeka obok zatwierdzonej („Nowa wersja czeka”, **Porównaj**); edycja w aplikacji jej nie usuwa,
    rozstrzyga się w badaniu ([R3.9.1](R3-verification-and-citation.md#R3.9.1));
  - w księdze ani w druku pod tekstem nie ma źródeł; źródła opowieści są ponumerowane w spisie źródeł księgi;
  - w pliku GEDCOM opowieść jest we własnym znaczniku `_STORY`, nie w notatce.
- **Obsługa:** menu karty osoby → **Opowieść**; edycja osoby → sekcja **Opowieść**.
- **Obowiązuje od:** aplikacja 2.8.0; opowieści par i strona osoby 3.18.0; w Księdze rodu 3.19.0
- **Od aplikacji 3.33.0:** etykieta **Szkic** jest tylko w aplikacji. Zapisana strona osoby ([A7.6](#A7.6)) i strony
  rodu ([A7.5](#A7.5)) podają szkic tak samo jak zatwierdzoną opowieść, bez etykiety. Księga szkicu nie oznacza;
  **Zatwierdź w badaniu** jest tylko w oknie księgi, nie w zapisanym pliku. Opowieść o domu zob.
  [S10.14.2](S10-houses.md#S10.14.2).

<!-- zdroj: app:src/story-text.ts:1 storyProseHtml (odstavce, ##, -, **, *) · src/ui/person-modal.ts:662 fillStoryFields · index.html pm-story-section · src/book-blocks.ts:594 storyBlock · src/book.ts proseHtml · src/person-page.ts · src/ged-exporter.ts:449 pushStory _STORY · strings.ts story.* · commit 52000825 (aplikace 2.8.0) · CHANGELOG.cs.md 3.18.0, 3.22.0 · 3.33.0: app:28099151 src/person-page.ts storyDraftTagged, draftTag, coupleChapterHtml draftTag · src/book-blocks.ts storyBlock (bez štítku, approve z extras), src/book.ts extras („on the screen only, never in a saved file“) -->

<a id="A7.9"></a>
## A7.9 Podarować rodowód

**Podarować rodowód…** przygotowuje dla jednej osoby (obdarowanego) lub pary jeden plik ZIP z ich częścią rodowodu:
przodkowie, rodziny wokół nich i własni domownicy, nie całe drzewo właściciela. Kreator ma sześć kroków: **Dla
kogo**, **Kto w nim będzie** ([A7.9.1](#A7.9.1)), **Dane żyjących** ([A7.9.2](#A7.9.2)), **Co będzie w paczce**
([A7.9.3](#A7.9.3)), **List przewodni** ([A7.9.4](#A7.9.4)) i **Podgląd i utworzenie**.

- Osobą startową wycinka jest obdarowany; aplikacja w paczce otwiera się na nim, w trybie przeglądania
  ([A9.9.3](A9-using-the-app.md#A9.9.3)). Dane drzewa się nie zmieniają; wycinek to tylko zakres wyniku, nie nowe
  drzewo.
- **Dla kogo:** **Jedna osoba**, **Para** (jedna paczka dla dwojga; druga osoba jest proponowana jako partner z
  drzewa) albo **Lista osób lub wybór** ([A7.9.5](#A7.9.5)). Akcja jest oferowana tylko przy osobie, która ma w drzewie
  co najmniej rodziców, partnera lub dziecko.
- **Od razu do podglądu ›** przechodzi do kroku 6 z ustawieniami domyślnymi albo z ostatniego razu; każdy krok można
  zmienić także potem.
- Paczka powstaje w całości w przeglądarce; nic nie jest nigdzie wysyłane. Na komputerze ZIP pobiera się zaraz po
  utworzeniu; na telefonie nie pobiera się sam i oferuje **Udostępnij…** oraz **Zapisz w Plikach**. Gdy przeglądarka
  nie pozwoli na pobranie, działa **Pobierz ponownie** bez ponownego tworzenia, dopóki okno jest otwarte.
- Przed utworzeniem sprawdza się, czy przeglądarce wystarczy pamięci ([A9.7.1](A9-using-the-app.md#A9.7.1)). Gdy
  pamięci zabraknie, nic nie powstaje, a kreator proponuje **Spróbuj bez zdjęć** lub **Bez aplikacji**.
- Ustawienia (wycinek, dane żyjących, zawartość, list) zapisują się przy osobie lub parze na tym urządzeniu, nie w
  danych drzewa ani w eksporcie. Następna paczka dla nich zaczyna od nich (**Ustawienia z ostatniego razu**; **Zacznij
  od nowa z domyślnymi**) i mówi, ile osób od tamtej pory do wycinka przybyło lub ubyło. Menu osoby pokazuje przy
  akcji datę ostatniej paczki.
- **Obsługa:** menu karty osoby (prawy przycisk, na telefonie długie naciśnięcie) i ⋯ na stronie osoby: **Podarować
  rodowód…**; **Akcje › Dla rodziny › Podarować rodowód…**; w oknie **Podziel na rodziny** przy **Z perspektywy
  osoby** „Tylko dla jednej osoby, bez dzielenia drzewa: **Podarować rodowód…**”
  ([A14.4](A14-trees-and-structure.md#A14.4)); menu listy osób i wyboru: **Podarować rodowód każdej osobie…**;
  Eksport, zakres **Rodowód osoby…**, odnośnik **Cała paczka prezentowa…** ([A7.9.6](#A7.9.6)). W zapisanym HTML
  i w prezencie akcja nie jest oferowana. W trybie przeglądania własnej aplikacji zostaje w **Akcje › Dla rodziny**,
  w ⋯ na stronie osoby i na telefonie w **Więcej**, nie w szczególe osoby do czytania
  ([A9.9.1](A9-using-the-app.md#A9.9.1)).
- Drzewo z domem z położeniem ma w kroku **Co będzie w paczce** przełącznik **Położenie i mapa domów**, wstępnie
  wypełniony z Ustawień ([S10.3.4](S10-houses.md#S10.3.4)).
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:src/ui/gift-tree-ui.ts (canGiftTree, giftMenuMeta, giftDownload jen na počítači, Sdílet/Uložit do Souborů na telefonu, confirmMemoryForOutput, GiftOutOfMemory → Zkusit bez fotek / Bez aplikace) · src/gift-guide.ts giftHasFamily, giftGuideStart, giftSuggestedPartner · src/gift-memory.ts (localStorage strom.gift.{treeId}, nikdy v datech) · src/gift-tree.ts giftCutData (defaultPersonId = obdarovaný) · src/ui/context-menu.ts gift-tree, src/ui/person-page-ui.ts, index.html Pro rodinu, src/ui/split-families-ui.ts splitfam-gift, src/ui/selection-picker-ui.ts, src/ui/person-list-hooks.ts · strings.ts giftTree.menu, title, stepNames, fast, menuList, splitLead, guide.mode, guide.lastH, restart, guide.cutChanged, make.share, make.saveFiles, make.downloadAgain, make.withoutApp, make.tryWithoutPhotos, review.local · dirigent:spec/093 K1.1, K2.4, K5.1, K5.4, K5.5 · dirigent:prace/1126-app-093-darovat-rodokmen (rozhodnutí B3) · přepínač: app:51223455, 6ec8204e src/ui/gift-tree-ui.ts:752, :1362 (outputHouseLocation.housesSwitch, dataSwitchHint) · režim prohlížení: app:539a937f src/export.ts buildFocusAppBlob viewMode: true, index.html body.view-mode #actions-gift-row, src/ui/person-page-ui.ts isBrowseOwn, bottom-sheet.ts sheet-gift !viewMode, context-menu.ts větev isBrowse bez gift -->

<a id="A7.9.1"></a>
### A7.9.1 Kto w nim będzie (wycinek)

Wycinek to część drzewa z perspektywy obdarowanego.

| W wycinku zawsze | W wycinku nie ma |
|---|---|
| obdarowany, jego partnerzy i wszyscy jego potomkowie z partnerami | przodków partnerów (partnerów obdarowanego i partnerów przodków) |
| jego rodzeństwo ze wszystkimi potomkami i ich partnerami | osób powiązanych z obdarowanym tylko przez partnerów |
| wszyscy dostępni bezpośredni przodkowie i ich partnerzy | osób bez powiązania z obdarowanym (oddzielne części drzewa) |
| rodzeństwo każdego przodka z partnerami (bez rodziny, gdy głębokość jej nie obejmuje) | osób zastępczych |
| pasierbowie obdarowanego (dzieci jego partnerów) z ich rodzinami | |

- **Rodziny przodków do** (głębokość): **Nikt** · **Kuzyni** (rodzeństwo rodziców z rodzinami) · **Kuzyni drugiego
  stopnia** (także rodzeństwo dziadków z rodzinami) · **Wszyscy** (wszyscy krewni przodków). Domyślnie Kuzyni
  drugiego stopnia. Rodzina rodzeństwa przodka to wszyscy jego potomkowie i partnerzy ich wszystkich.
- **Rodziny rodzeństwa przodków:** rodzinę każdego z rodzeństwa przodka można zaznaczyć lub odznaczyć osobno, także
  poza głębokością; odznaczony zostaje w wycinku sam z partnerami. To samo w podglądzie z menu karty (**Usunąć
  rodzinę…**, **Dodać rodzinę…**). Przy przyrodnim rodzeństwie przodka wiersz podaje jego drugiego rodzica.
- Linię przodków i potomków niosą rodzice biologiczni i przysposabiający, nie ojczym, macocha ani rodzic zastępczy
  ([A7.4.1](#A7.4.1)).
- Para: wycinek to suma wycinków obojga.
- **Granice:** osoba bez przodków w drzewie ma wycinek tylko z siebie, partnerów i potomków; kreator to mówi, a
  głębokość nie jest używana. Wycinek od 600 osób kreator zgłasza z szacunkiem wielkości paczki.
- **Obsługa:** krok **Kto w nim będzie**: podgląd z liczbą osób i pokoleń, **Rodziny przodków do**, **Rodziny
  rodzeństwa przodków**.
- **Obowiązuje od:** aplikacja 3.33.0
- **Od aplikacji 3.36.0:** rodziny spoza drzewa, które badanie łączy hipotezą, dodaje do wycinka wybór
  **Rozszerzony – także osoby spoza drzewa do dalszych badań** ([A7.9.7](#A7.9.7)).

<!-- zdroj: app:src/gift-tree.ts recipientCut (familySet up all, down all, width cousins, cousins = hloubka, spouses 'spouses', siblingFamilies = výjimky), stepchildrenOf (D5), giftCutIds (pár = sjednocení), giftBranchCandidates (half, otherParentId), GIFT_DEFAULT_DEPTH = 2 · src/lineage.ts familySet (sourozenci linie vždy, potomci předků do degree + 1, partneři krve), addDescendants, descentParents · src/__tests__/gift-tree.test.ts (hloubky, předci partnerů, ostrov) · strings.ts giftTree.cut.depthH, depth, depthDesc, branchesH, branchesNote, menuRemove, menuAdd, noAncestors, outLine, otherParent, largeLead · src/ui/gift-tree-ui.ts (≥ 600 osob) · dirigent:spec/093 K1.2, K1.3, K1.4 -->

<a id="A7.9.2"></a>
### A7.9.2 Dane żyjących w prezencie

Ochrona osób żyjących ([S11.1](S11-protecting-living-people.md#S11.1),
[S11.2](S11-protecting-living-people.md#S11.2)) jest stosowana raz nad wycinkiem i wszystkie części paczki (aplikacja,
strony, księga, wachlarz, GEDCOM i list przewodni) dostają te same chronione dane. Co jest ukryte w jednej części, nie
ma go w żadnej innej.

- **Domownicy obdarowanego są zawsze w całości:** obdarowany, jego partnerzy poza rozwiedzionymi i żyjącymi w
  separacji oraz jego dzieci. Przy parze oboje i dzieci każdego z nich. Pasierbowie idą w całości tylko jako wyjątek.
- **Wyjątki:** osoba zaznaczona na liście **Żyjący w rodowodzie** jest w całości (zaznaczone = w całości).
- **Pozostali żyjący:** tryby ochrony o tych samych nazwach i w tej samej kolejności co wszędzie
  ([S11.2](S11-protecting-living-people.md#S11.2)). Zaczynają od trybu domyślnego z **Ustawienia › Dane
  i prywatność › Ochrona osób żyjących w eksportach** ([S11.3](S11-protecting-living-people.md#S11.3))
  z „domyślnie z Ustawień” i linkiem do Ustawień. Zapamiętany wybór dla tych obdarowanych ma „ostatnio dla tego
  drzewa”; za pierwszym razem tego nie ma.
- **U żyjących pokazanych w całości** każdy rodzaj można wyłączyć:

| Rodzaj | Domyślnie | Co usuwa wyłączenie |
|---|---|---|
| **Daty urodzenia** | tak | datę urodzenia i chrztu; rok zostaje |
| **Adresy i miejsca zamieszkania** | tak | adresy urodzenia, śmierci i wydarzeń, adres pary, wydarzenia zamieszkania i spisu |
| **Kontakty (e-mail, telefon)** | nie | e-maile osoby ([S6.9](S6-tree-from-another-program.md#S6.9)), wiersze notatek z e-mailem, własne wiersze innego programu (w nich telefony) |
| **Zdjęcia** | tak | portret i załączniki osoby |
| **Notatki i historie** | nie | notatki, opowieści, otwarte pytanie |
| **Wyznanie** | tak | dane o wyznaniu ([R3.11](R3-verification-and-citation.md#R3.11)) i obrzędy: chrzest, bierzmowanie, pierwsza komunia, bar i bat micwa, święcenia |
| **Źródła z danymi osobowymi** | tak | cytaty osoby i jej wydarzeń |

- **U zmarłych:** **Przyczyny śmierci**, **Notatki i historie**, **Źródła i ich skany**; domyślnie wszystko zostaje.
  Źródła zmarłych zostają także przy ochronie żyjących.
- Domyślnie więc domownicy obdarowanego niosą adresy, ale nie e-maile, telefony i notatki; pozostali żyjący według
  Ustawień (bez zmiany w Ustawieniach inicjały i rok urodzenia). Gdy ochrona coś u żyjących skróci, list przewodni mówi to w stopce.
- Bez zdjęć (krok 4) znikają zdjęcia, załączniki i wycinki źródeł u wszystkich osób. Warsztat badania nigdy nie
  trafia do prezentu ([A7.3](#A7.3)).
- **Obsługa:** krok **Dane żyjących**: **Żyjący w rodowodzie**, **Pozostali żyjący**, **U żyjących pokazanych w
  całości**, **U zmarłych**.
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:src/gift-tree.ts defaultGiftPrivacy (others initials; sensitive contacts:false, notes:false, ostatní true; dead vše true), giftHouseholdIds (bez rozvedených a odloučených; pár jen oba; děti každého), giftProtectedData (jednou před výstupy, keepDeceasedSources, stripResearchWork, stripMedia bez fotek), giftShortensLiving · src/privacy.ts LivingSensitive (komentář druhů), maskSensitive, maskSensitiveCouple, maskEvent, keepsEvent RELIGION_EVENTS, RESIDENCE_EVENTS, BIRTH_DATE_EVENTS, maskDeceased · strings.ts giftTree.guide.livingH, checkedFull, othersH, sensitiveH, sensitive, deadH, dead, giftTree.cover.shortened · test/vysledek-1126-app-093.md (Soukromí K6.2, K6.4) · dirigent:spec/093 K6.1–K6.4 · 3.33.0 názvy a pořadí: app:bda4fd2c src/ui/gift-tree-ui.ts (PRIVACY_ORDER, privacyModeLabel, originTree) · dirigent:spec/151 Okrajové případy (dárek jen názvy a pořadí) · app:fbbe874d src/ui/gift-tree-ui.ts othersDefault SettingsManager.getOutputPrivacy(), privacyOriginHtml (memory → tree, Nastavení → settings) -->

<a id="A7.9.3"></a>
### A7.9.3 Co będzie w paczce

ZIP `Drzewo – <imię> – <rok>.zip` zawiera folder `Drzewo – <imię>`:

| Plik | Co to jest |
|---|---|
| `Zacznij tutaj.html` | list przewodni z drogowskazem ([A7.9.4](#A7.9.4)); jest zawsze |
| `Drzewo (aplikacja).html` | aplikacja Strom z wycinkiem w jednym pliku ([A7.7](#A7.7)); otwiera się offline na obdarowanym w trybie przeglądania z powitaniem i wiadomością. Edycję włącza **Edytuj**; zmiany zostają tylko w tej przeglądarce ([A9.9.3](A9-using-the-app.md#A9.9.3)) |
| `Strony rodziny/` | strony wycinka ([A7.5](#A7.5)) |
| `Księga rodu.html` | księga wycinka do druku ([A7.4](#A7.4)); PDF przez drukowanie z przeglądarki |
| `Wachlarz przodków.svg`, `.png` | bezpośredni przodkowie obdarowanego na jednym obrazie, od 3 do 10 pokoleń (aplikacja nowsza niż 3.41.0: wszystkie znane pokolenia, co najmniej 3); przy parze jeden wachlarz dla każdego. Każdy przodek ma imię, w zewnętrznych pierścieniach drobną czcionką do czytania po powiększeniu ([A6.4.3](A6-views.md#A6.4.3)) |
| `Dla innych programów/Drzewo.ged` | wycinek w formacie GEDCOM |

- Każdą część poza listem przewodnim można wyłączyć; domyślnie wszystkie są włączone, ze zdjęciami. Kreator pokazuje
  szacunek rozmiaru po kompresji, także bez zdjęć i bez aplikacji.
- Księga ma ustawienia księgi ([A7.4](#A7.4), **Ustawienia księgi…**), wachlarz swój wygląd (**Wygląd wachlarza…**).
- **Aplikacja nowsza niż 3.41.0:** przełącznik **Dołącz obrazy źródeł z badania (N)** jest przy paczce ze zdjęciami
  z góry włączony. Obrazy, których aplikacja nie ma, wczytują się podczas tworzenia paczki; gdy badanie nie działa, krok
  mówi, ilu w paczce nie będzie, a ilu nie udało się wczytać, mówi zakończenie
  ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- Nazwy plików są w języku listu przewodniego; nazwę ZIP-a można zmienić w kroku 6.
- **Granice:** na Macu ZIP poprawnie rozpakowuje Finder; narzędzie `unzip` w terminalu nie radzi sobie z nazwami ze
  znakami diakrytycznymi.
- **Obsługa:** krok **Co będzie w paczce**: **Części paczki**, **Zdjęcia** (**Ze zdjęciami** / **Bez zdjęć**),
  **Zawartość pliku ZIP**.
- **Obowiązuje od:** aplikacja 3.33.0
- **Od aplikacji 3.35.0 (domy, [S10](S10-houses.md)):**
  - drzewo z domem z numerem ma przy stronach albo księdze przełącznik **Opowieści o domach z żyjącymi osobami**
    (domyślnie wyłączony, zapamiętywany): „Włączone: trafia każda opowieść o domu. Wyłączone: opowieść, w której
    występuje żyjąca osoba, zostaje pominięta.” ([S10.14.2](S10-houses.md#S10.14.2));
  - strony mają obok **Ustawienia stron…**, tak jak księga **Ustawienia księgi…**;
  - rozdział **Domy** i **Indeks domów** w księdze: zapamiętany wybór księgi, w innym razie jak w oknie księgi
    (włączone, gdy badanie ukończyło historię któregoś domu paczki);
  - **Bez zdjęć** pomija też obrazy domów i miejscowości oraz wycinki mapy; położenie domu zostaje tylko
    współrzędnymi, bez pustego miejsca.
- **Od aplikacji 3.36.0:** przy rozszerzonym wycinku ([A7.9.7](#A7.9.7)) rodziny spoza drzewa mają tylko
  aplikacja i GEDCOM; GEDCOM niesie też ślad badania. Strony, księga, wachlarz i list przewodni mają wycinek bez nich.
- **Od aplikacji 3.36.0:**
  - paczka ze zdjęciami czeka na zdjęcia drzewa, które jeszcze nie dotarły, jak księga i pliki: „Oczekiwanie na
    zdjęcia” z **Anuluj**; paczka bez zdjęć nie czeka;
  - szacunek rozmiaru liczy także zdjęcia par tak, jak pokazują je strony; zdjęcie pary z chronionym żyjącym
    partnerem się nie liczy;
  - strony i księga prezentu mają historię za życia ([A6.3.8](A6-views.md#A6.3.8)), a strony ★ cytatu głównego
    ([A7.4.2](#A7.4.2)); osoba żyjąca, którą paczka chroni, nie ma historii. Ze zdjęciami księga prezentu ma także
    część **Materiały** ([A7.4](#A7.4)).
- **Od aplikacji 3.37.0:** przełącznik **Wiarygodność danych** („Aplikacja, strony i księga pokazują przy danych, kto
  za nimi stoi; list przewodni wyjaśni oznaczenia. Domyślnie według Ustawień.”) obowiązuje dla całej paczki; jest
  zapamiętywany dla obdarowanego, przy wielu paczkach naraz jedna wartość dla wszystkich. Włączony: aplikacja,
  strony i księga mają znaczniki. Wyłączony: żadna część nie ma znaczników, a dane aplikacji nie niosą stanów,
  pochodzenia, potwierdzeń, weryfikacji ani importów. Kto jest chroniony albo komu paczka zabrała źródła, nie ma znacznika
  ([S7.11.2](S7-reliability-and-verification.md#S7.11.2)). GEDCOM i wachlarz bez zmian.
- **Od aplikacji 3.37.0:** księga prezentu może mieć część **Wachlarz przodków** z obdarowanym w środku
  ([A7.4.3](#A7.4.3)); jest wyłączona, dopóki darczyńca nie włączy jej w **Ustawienia księgi…**.
- **Od aplikacji 3.39.0:** krok ma sekcję **Wyróżnienia** z listami osób z wyróżnieniem
  ([A11.11](A11-lists-of-people.md#A11.11)): **Dla obdarowanych** (zaznaczone) i **Robocza**, przy każdej liczba
  osób w drzewie („3 z 4 osób w drzewie”) i ile chronionych żyjących zostanie pominiętych; lista automatyczna jest
  „zapisana w stanie z chwili utworzenia”.
  - Wybrane listy dają w aplikacji znaczniki, notatki i **Polecamy obejrzeć**
    ([A11.11.5](A11-lists-of-people.md#A11.11.5)), a na liście przewodnim sekcję **Warto obejrzeć**
    ([A7.9.4](#A7.9.4)).
  - Listy bez wyróżnienia i niewybrane do Prezentu nie trafiają; wybrane trafiają jako listy stałe, bez zlecenia
    i propozycji agenta ([A11.12.2](A11-lists-of-people.md#A11.12.2)).
  - Wybór nie jest zapamiętywany: za każdym razem zaznaczone są listy dla obdarowanych. Bez listy z wyróżnieniem
    sekcja odsyła do okna Listy („… można wyróżnić w **Listach ›**”).
  - Krok 6 podsumowuje „N osób na k listach: …” i „Pominięto: N osób – chronione żyjące (…).” (osoba na kilku
    listach raz), z **Popraw na liście ›**.
  - Chroniona żyjąca osoba nie jest na żadnej liście Prezentu. Notatka listy lub o osobie, która wymienia chronioną
    żyjącą osobę drzewa (z imienia i nazwiska lub numerem P…), zostaje pominięta, a krok 6 to mówi („Notatka listy …
    ukryta – wymienia chronioną żyjącą osobę.”).
- **Od aplikacji 3.40.0:**
  - wybrane listy w sekcji **Wyróżnienia** można ułożyć przyciskami **Wyżej** i **Niżej** (nowo zaznaczona lista
    trafia na koniec; na telefonie przyciski są pod szczegółami listy): „W tej kolejności listy pojawią się
    w aplikacji i na stronie startowej.” W tej kolejności niesie je paczka i podsumowanie w kroku 6 i tak pokaże je
    aplikacja w paczce ([A11.11.5](A11-lists-of-people.md#A11.11.5));
  - **Szczegóły kart** dla aplikacji w paczce: **Kompaktowe**, **Normalne**, **Szczegółowe**, **Metrykalne**, **Jak w
    drzewie** i **Własne…** („Typ kart już wybrany w przeglądarce obdarowanego pozostaje.”). **Własne…** otwiera w kroku
    osobny ekran **Karty w aplikacji** z tymi samymi ustawieniami co **Ustawienia** → **Karta osoby**: typy kart,
    zdjęcie na karcie (wyświetlanie, wielkość, kształt, położenie), podgląd, dane własnej karty, długość daty i wygląd
    karty, a do tego **Odstępy** diagramu (**Normalne**, **Gęste**; „Aplikacja w paczce otworzy się z nimi; odstępy już
    wybrane w przeglądarce obdarowanego pozostają.”). Zaczyna od ostatniego własnego ustawienia Prezentu dla tego
    drzewa, inaczej od ustawień aplikacji. **Gotowe**, ‹ w nagłówku, **Wstecz** w stopce albo Esc wracają do kroku;
    **Ustawienia kart…** otwiera ekran ponownie;
  - ustawienia kart aplikacji darczyńcy się nie zmieniają („Tylko dla tej paczki: ustawienia kart aplikacji pozostają
    bez zmian.”). Aplikacja w paczce otwiera karty z własnym ustawieniem; obdarowany może je przełączyć. Wybór jest
    zapamiętywany dla osoby i drzewa; Prezent dla kolejnego obdarowanego z tego samego drzewa zaczyna od **Własne…** z
    ostatnim ustawieniem, gdy miała je ostatnia paczka, inaczej od **Szczegółowe**; wiersz hurtowego Prezentu
    ([A7.9.5](#A7.9.5)) może mieć własny;
  - wycinek i ochrona żyjących obowiązują bez względu na karty: chroniona osoba żyjąca pokaże tylko to, co zostawi
    jej ochrona z kroku 3 ([A7.9.2](#A7.9.2)).

- **Aplikacja nowsza niż 3.41.0:** opcja **Także obrazy prywatne** i obrazy źródeł z badania są zapamiętywane dla
  obdarowanego. Nowy obdarowany zaczyna od ostatniego wyboru w tym samym drzewie, przy pierwszym prezencie drzewa
  opcja jest wyłączona.
- **Aplikacja nowsza niż 3.41.0:** przełącznik **Uwzględnić uzupełnienia od krewnych** (tylko gdy paczka zawiera
  aplikację):
  - włączone (domyślnie): w przeglądarce zostaje kopia drzewa z chwili prezentu. Z nią porównuje się to, co uzupełnili
    krewni ([A8.5.2](A8-merging-trees.md#A8.5.2));
  - wyłączone: kopia się nie zapisuje, a odpowiedź można tylko scalić, bez porównania. Kopie z wcześniejszych
    prezentów zostają; usunąć je można w oknie **Historia kopii zapasowych**
    ([S6.5](S6-tree-from-another-program.md#S6.5));
  - wybór jest zapamiętywany dla obdarowanego; nowy obdarowany zaczyna od ostatniego wyboru w tym samym drzewie.
    Hurtowy Prezent ma jeden wybór dla wszystkich.
- **Aplikacja nowsza niż 3.41.0:** sekcja **Wyróżnienia** proponuje razem z listami osób także listy domów i
  materiałów z włączonym wyróżnieniem ([A11.13](A11-lists-of-people.md#A11.13)); listy **Dla obdarowanych** są
  zaznaczone.
  - przy liście stoi, ile z niej poniesie Prezent („2 z 4 domów w drzewie”);
  - do Prezentu trafia jako stała i tylko z domami i plikami, które naprawdę są w Prezencie. Żaden plik nie przybywa z
    powodu listy; bez zdjęć w paczce lista materiałów nie ma czego nieść;
  - lista, z której w Prezencie nic nie ma, zostaje pominięta, a jeśli była wybrana, krok 6 to mówi („Lista …
    pominięta – żadnego z jej domów nie ma w prezencie.”);
  - notatka listy, domu lub pliku, która wymienia chronioną żyjącą osobę, zostaje pominięta, a krok 6 to mówi.

<!-- zdroj seznamy domů a materiálů: app:f4c77953, 49f1d534 src/gift-alerts.ts planGiftItemLists (z chráněných dat Dárku), orderedGiftPlans, giftAlertSummary (empty, itemNotesHidden), src/ui/gift-tree-ui.ts (bez fotek media {}) · strings.ts giftTree.alert.countItems, emptyList, itemNotesHidden · dirigent:spec/203 K2.1–K2.3, K4.1 -->
<!-- zdroj: app:79039ce6 src/ui/gift-tree-ui.ts (gift-replies, keepBaseline), src/gift-memory.ts (replies, LAST_REPLIES_KEY) · strings.ts giftTree.pkg.replies, repliesHint -->
<!-- zdroj rozestupy a předvolba: app:b7fdb71e src/ui/gift-tree-ui.ts giftCardSpacingRow, gift-prev (Zpět zavře vlastní obrazovku), src/gift-memory.ts loadGiftLastCustom (@lastCards), src/gift-tree.ts view.treeSpacing · strings.ts spacing.*, giftTree.pkg.customSpacingScope -->
<!-- zdroj 3.40.0: app:dfa25986 src/ui/gift-tree-ui.ts (Výš/Níž v kroku 4, nově zaškrtnutý na konec, telefon pod detailem), src/gift-alerts.ts (pořadí výběru do balíčku a souhrnu), src/person-list-alerts.ts (prohlížení drží pořadí dat) · strings.ts giftTree.alert.moveUp, moveDown, orderNote · app:4832e491 src/gift-tree.ts GIFT_CARDS (compact, normal, detailed, register, tree, custom), src/ui/gift-tree-ui.ts giftCardsSub, giftCardsScreen, src/gift-memory.ts @cardLook (staré a vadné → Podrobná), giftCardView · test gift-package.test.ts (chráněný žijící s Vlastní… = Podrobná) · strings.ts giftTree.pkg.cardsH, cardsNote, asTree, custom, customEdit, customH, customNote, customDone, cardDensity.* · CHANGELOG.cs.md 3.40.0 „Darování rodokmenu“ · dirigent:prace/_drobnosti/app.md ř. 551 -->
<!-- zdroj 3.39.0: app:3b635a9e src/gift-alerts.ts (výběr: gift předvybrané, nepamatuje se; packageLists jen vybrané jako pevné, automatický ve stavu při vytvoření; bez chráněných; poznámka jmenující chráněnou jménem nebo P-číslem vynechána; souhrn osoba jednou), src/ui/gift-tree-ui.ts (oddíl Upozornění v kroku 4, souhrn v kroku 6, Opravit v seznamu) · src/person-lists-data.ts withoutAgentWork · strings.ts giftTree.alert.head, kindGift, kindWork, count, omitted, autoSaved, note, none, noneLink, review, leftOut, noteHidden, personNotesHidden, fix · ZADANI_DEV_seznam-upozornit.md §13, §16 · dirigent:spec/189 K1.6, K1.7 -->
<!-- zdroj 3.37.0: app:001ec1a6 src/ui/gift-tree-ui.ts (krok 4 reliability), src/gift-memory.ts reliability, src/gift-package.ts · app:c87c1c87, b13eda85 src/gift-tree.ts giftSourcesTakenIds · strings.ts giftTree.pkg.reliability, reliabilityHint · dirigent:spec/167 §4 -->

<!-- zdroj: app:src/gift-package.ts giftFileNames (složka, Začít zde, aplikace, stránky, kniha, vějíř na osobu u páru, Pro jiné programy/Rodokmen.ged), buildGiftPackage, estimateGiftSize · src/gift-tree.ts defaultGiftParts · src/filenames.ts unicodeFileName · strings.ts giftTree.files, giftTree.pkg.part, partsH, photosH, bookSettings, fanLook, zipH, zipNote, review.fileName · test/vysledek-1126-app-093.md (ZIP rozbalený ditto, macOS unzip) · dirigent:spec/093 K5.2, K5.3 · režim prohlížení: app:539a937f src/export.ts buildFocusAppBlob viewMode: true, src/ui/gift-tree-ui.ts review.appBrowse, dirigent:spec/153 K2.1 · 3.35.0: app:d51df223 src/ui/gift-tree-ui.ts gift-house-stories (treeHasHouses, pages nebo book; book.dlg.houseStoriesLiving, houseStoriesLivingHint), pagesSettings → showBookDialog(pages), src/gift-package.ts (settings.photos: bez webových obrázků domů a obcí a bez houseShots; bookHouseDefaults finishedHouses), src/gift-memory.ts houseStoriesLiving · strings.ts gift.pagesSettings · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T8 -->
<!-- zdroj 3.36.0: app:5d6819d1 (čekání na fotky, waiting, Zrušit, bez fotek nečeká) · app:c3ba656e src/family-pages.ts (fotky svazků v odhadu, ne s chráněným žijícím partnerem) · app:3b9f2791, 9d1067f8, 5e23f5d3 · strings.ts photos.waiting · dirigent:spec/166 B-N11, D-a, N1, O3, B-N5, C33 · app:270291a6 -->

<a id="A7.9.4"></a>
### A7.9.4 List przewodni (Zacznij tutaj)

`Zacznij tutaj.html` to pierwsza strona paczki: wiadomość, liczby z rodowodu i drogowskaz.

- **Wiadomość:** szablon według języka i motywu, dowolnie do zmiany (**Wstaw szablon ponownie**). Słowo zastępcze
  zwrotu w wiadomości (cs `[oslovení]`, en `[name]`, de `[Name]`, pl `[imię]`) zastępuje **Zwrot**; domyślnie jest to
  imię, przy parze oba. Dalej **Podpis** (widoczny w liście i po otwarciu aplikacji) i **Data** (domyślnie dziś).
- **Język listu:** czeski, angielski, niemiecki, polski; domyślnie język aplikacji. **Motyw:** **Bez motywu**
  (domyślnie) albo **Boże Narodzenie**.
- **Rodowód w liczbach** to liczby z wycinka, nie z całego drzewa: liczba osób i pokoleń, najstarszy przodek, rody,
  miejsca i droga rodziny, najstarszy zapis, osoby według pokoleń.
- **Co jest w paczce:** drogowskaz do części z odnośnikami; kto otworzy je bez rozpakowania ZIP-a, dostaje
  instrukcję rozpakowania.
- List można wydrukować na A4.
- **Obsługa:** krok **List przewodni** z podglądem strony startowej; w kroku 6 **Otwórz w oknie**.
- **Obowiązuje od:** aplikacja 3.33.0
- **Od aplikacji 3.36.0:** przy rozszerzonym wycinku i z aplikacją lub GEDCOM w paczce stopka ma zdanie „rodziny
  spoza drzewa są tylko w aplikacji i w GEDCOM, do dalszych badań”; **Rodowód w liczbach** liczy bez nich
  ([A7.9.7](#A7.9.7)).
- **Od aplikacji 3.37.0:** z włączonym przełącznikiem **Wiarygodność danych** list ma sekcję o znacznikach („Przy
  danych w aplikacji, na stronach i w księdze stoi małe oznaczenie: mówi, kto stoi za wartością.”) z legendą
  znaczników, które paczka ma ([S7.11](S7-reliability-and-verification.md#S7.11)).
- **Od aplikacji 3.39.0:** z wybraną listą z wyróżnieniem ([A7.9.3](#A7.9.3)) list ma sekcję **Warto obejrzeć**:
  dla każdej listy symbol, nazwa i notatka, potem najwyżej 5 osób z latami, pokrewieństwem z obdarowanym i notatką
  o osobie, nazwisko z odnośnikiem do strony osoby. Kolejne osoby jako „i N więcej w aplikacji”, na końcu
  **Obejrzyj w aplikacji ›**. Bez wybranej listy sekcji nie ma.
- **Od aplikacji 3.40.0:**
  - listy stoją w kolejności, którą wybrał darczyńca ([A7.9.3](#A7.9.3)). Z aplikacją w paczce każda lista ma
    odnośnik **Oprowadzanie po liście w aplikacji ›**: otwiera aplikację od razu w oprowadzaniu po tej liście, bez
    wprowadzenia ([A11.11.6](A11-lists-of-people.md#A11.11.6));
  - obok karty aplikacji i w części do druku stoi sekcja **W aplikacji**: osoba otwiera się dotknięciem lub
    kliknięciem, mapa, oś czasu, wachlarz (i domy, gdy wycinek ma domy z numerem), polecane listy pod ⭐ na pasku
    i to, że nic się tam nie zmieni przez pomyłkę; wprowadzenie ([A9.9.4](A9-using-the-app.md#A9.9.4)) otwiera się
    ponownie w menu **Akcje**, na telefonie w arkuszu **Więcej**.
- **Aplikacja nowsza niż 3.41.0:** sekcja ma także wybrane listy domów (najwyżej 5 domów z notatką) i materiałów
  (tylko liczba). Z aplikacją w paczce każda lista ma odnośnik **Pokaz slajdów w aplikacji ›**, który otwiera
  aplikację od razu w pokazie listy ([A6.9](A6-views.md#A6.9)); lista materiałów tylko wtedy, gdy jest na niej co
  najmniej jeden obraz.

<!-- zdroj seznamy domů a materiálů: app:a870f20d src/gift-cover.ts coverLists (plays: aspoň jeden obrázek), recommendSectionHtml, #play= · strings.ts giftTree.cover.recommendPlayGo · dirigent:spec/203 K3.3 -->
<!-- zdroj 3.40.0: app:dfa25986 src/gift-cover.ts (odkaz #tour=<seznam> jen s aplikací, pořadí dárce) · test gift-alerts-189.test.ts · app:06caefdd, 679f9aac src/gift-cover.ts inAppHtml (inApp1–inApp4, domy jen s domem s číslem, ⭐ jen se seznamem) · strings.ts giftTree.cover.recommendListGo, inAppH, inApp1, inApp2, inApp3, inApp4, browseStart.menuIntro -->
<!-- zdroj 3.39.0: app:3b635a9e src/gift-cover.ts recommendSectionHtml (COVER_LIST_PEOPLE 5, cardYears, alertRelations, alertPages, recommendMore jen s aplikací, recommendGo), src/gift-package.ts alertPages · strings.ts giftTree.cover.recommendH, recommendMore, recommendGo · ZADANI_DEV_seznam-upozornit.md §15 · dirigent:spec/189 K1.7 -->
<!-- zdroj 3.37.0: app:001ec1a6 src/gift-cover.ts (oddíl #znacky, outputLegendHtml) · strings.ts giftCover.marksLead · dirigent:spec/167 §4 -->

<!-- zdroj: app:src/gift-cover.ts buildGiftCover, giftFacts, giftLetterTemplate, giftDefaultSalutation, giftMessage (všechny čtyři tokeny) · strings.ts giftTree.salutationToken, template.none, template.xmas, cover.*, letter.langH, langName, motif, salutationH, messageH, reinsert, dateH, numbersH, guide.signature · dirigent:prace/1126-app-093-darovat-rodokmen (rozhodnutí A3, B3b tisk A4) · dirigent:spec/093 K7.1–K7.4 -->

<a id="A7.9.5"></a>
### A7.9.5 Hurtowo dla listy osób lub wyboru

Z listy osób ([A11](A11-lists-of-people.md)) lub wyboru powstaje paczka dla każdej osoby osobno.

- Tabela **Obdarowani** pokazuje każdego ze zwrotem, liczbą osób i żyjących. **Małżonkowie i partnerzy jako jedna
  paczka** łączy pary. Osoba, która w drzewie nie ma rodziców, partnera ani dziecka, paczki nie dostaje.
- Kroki 2–5 ustawiają wszystkich naraz; **Edytuj…** daje jednej osobie własne ustawienia, **Przywróć wspólne** je
  znosi. `[imię]` w wiadomości uzupełnia się zwrotem każdego obdarowanego.
- Wynikiem jest jeden ZIP `Drzewa <rok>.zip` z gotowym ZIP-em dla każdej osoby lub pary albo pojedyncze ZIP-y w
  wybranym folderze (**Zapisz do folderu…**). Paczki powstają osoba po osobie, żeby wystarczyło pamięci; **Anuluj
  wszystko** usuwa także to, co już powstało. Paczka, której nie da się utworzyć, pokazuje się jako wiersz
  ostrzeżenia; pozostałe powstają.
- Ustawienia zapisują się przy każdej osobie.
- **Granice:** tworzenie wielu paczek działa tylko na komputerze; na telefonie powstaje paczka dla jednej osoby lub
  pary.
- **Obsługa:** menu listy osób i wyboru: **Podarować rodowód każdej osobie…**; w kreatorze krok **Dla kogo**,
  **Lista osób lub wybór**.
- **Obowiązuje od:** aplikacja 3.33.0
- **Od aplikacji 3.36.0:** wybór rozszerzonego wycinka ([A7.9.7](#A7.9.7)) jest we wspólnych ustawieniach;
  **Edytuj…** zmienia go jednej osobie.

<!-- zdroj: app:src/gift-batch.ts · src/gift-package.ts buildGiftBatch, giftBatchFileName · src/ui/gift-tree-ui.ts (mode list jen mimo telefon, showDirectoryPicker, Zrušit vše maže zapsané) · src/ui/selection-picker-ui.ts (ne na telefonní liště), src/ui/person-list-hooks.ts · strings.ts giftTree.batch.*, guide.mode.list, guide.listPhoneWhy, guide.listPhoneNote, menuList · dirigent:prace/1126-app-093-darovat-rodokmen (B4: zrušení u složky smaže zapsané ZIPy) · dirigent:spec/093 K8.1–K8.3 -->

<a id="A7.9.6"></a>
### A7.9.6 Zakres eksportu Rodowód osoby

W Eksporcie **Co eksportować** ma wybór **Rodowód osoby…**: wycinek jednej osoby ([A7.9.1](#A7.9.1)) w dowolnym
formacie, bez kreatora.

- Osobą jest ta, która jest właśnie w centrum; można wybrać inną. Głębokość **Rodziny przodków do** pochodzi z
  ostatniego prezentu tej osoby, w przeciwnym razie Kuzyni drugiego stopnia; ręcznych wyjątków rodzeństwa przodków
  Eksport nie używa.
- Formaty: **Wyślij rodzinie**, **Aplikacja z danymi (HTML)**, **Kopia zapasowa danych (JSON)**, **Plakat**,
  **Księga rodu**, **Połączone strony**, **GEDCOM**, **Tabela osób (CSV)**. Wynik otwiera się na wybranej osobie i
  liczy pokrewieństwa i pokolenia od niej.
- Księga i strony dostają wybór **Rodowód osoby** ([A7.4.1](#A7.4.1)). Plakat przełącza widok na wybraną osobę i
  tworzy plakat widoku.
- Ochrona osób żyjących jest wyborem eksportu ([S11.3](S11-protecting-living-people.md#S11.3)) i dotyczy wszystkich
  żyjących, także domowników wybranej osoby. Wybory prezentu ([A7.9.2](#A7.9.2)) ma tylko **Cała paczka prezentowa…**,
  która otwiera kreator z tą samą osobą i głębokością.
- **Granice:** tylko dla otwartego drzewa.
- **Obsługa:** Eksport › **Co eksportować** › **Rodowód osoby…**: **Rodowód osoby** (wybór osoby), **Rodziny przodków
  do**, **Cała paczka prezentowa…**
- **Obowiązuje od:** aplikacja 3.33.0
- **Od aplikacji 3.36.0:** pod **Rodziny przodków do** jest wybór **Rozszerzony – także osoby spoza drzewa do
  dalszych badań** ([A7.9.7](#A7.9.7)). Rodziny spoza drzewa trafiają wtedy do **Wyślij rodzinie**, **Aplikacja
  z danymi (HTML)**, **Kopia zapasowa danych (JSON)** i **GEDCOM** (ze śladem badania); **Plakat**, **Księga rodu**,
  **Połączone strony** i **Tabela osób (CSV)** mają wycinek bez nich.

<!-- zdroj: app:src/ui/import-export.ts showExportDialog (fokus), setExportPerson (hloubka z paměti daru), exportPersonCutIds (branches {}), renderExportScope (scope person jen aktivní strom), exportScoped, shareFromExportDialog, posterFromExportDialog, bookFromExportDialog (selection gift), exportPersonTreeJSON, exportTargetTreeApp (scopedExportData, defaultPersonId), openGiftFromExport · index.html data-person-ok · src/subtree.ts scopedExportData · strings.ts exportMenu.scopePerson, personPick, personFrom, personFull, *PersonDesc, familyPages.exportPages · dirigent:spec/093 K2.1–K2.4 -->

<a id="A7.9.7"></a>
### A7.9.7 Rozszerzony wycinek (osoby spoza drzewa)

Wybór **Rozszerzony – także osoby spoza drzewa do dalszych badań** dodaje do wycinka ([A7.9.1](#A7.9.1)) rodziny,
które badanie znalazło i jeszcze nie połączyło ([R10.4](R10-people-and-hypotheses.md#R10.4)), razem z hipotezą, jak
się łączą. Jest dla tego, kto będzie kontynuował badanie. Domyślnie jest wyłączony; bez niego wycinek jest taki sam
jak wcześniej.

| Osoby spoza wycinka | Z wyborem |
|---|---|
| rodzina spoza drzewa, którą wymienia hipoteza połączenia osoby z wycinka, albo której hipoteza wymienia osobę z wycinka | w wycinku cała |
| taka rodzina pokazana w drzewie jako połączona ([S3.5.1](S3-what-the-research-knows.md#S3.5.1)) | w wycinku; ślad badania wymienia pokazaną wersję |
| rodzina spoza drzewa, której żadna hipoteza nie łączy z wycinkiem | nie |
| przodkowie partnerów i osoby połączone tylko przez partnerów | nie, jak bez wyboru |
| pozostałe osoby bez związku z wycinkiem | nie |

- **Rodzina spoza drzewa** to osoby, które badanie prowadzi jako rodzinę spoza drzewa, połączone więzami rodziców,
  dzieci i partnerów, nie przez osoby z wycinka. Hipoteza wymienia osobę jej numerem badania (P…); numer, który mają
  dwie osoby, nie jest używany. Osoba, która już jest w wycinku, liczy się raz.
- **Oferta:** wybór pokazuje się tylko wtedy, gdy dodaje co najmniej jedną osobę, z liczbą („+ 12 osób spoza
  drzewa”). Drzewo bez badania go nie ma.
- **Rodziny spoza drzewa:** przy włączonym wyborze krok **Kto w nim będzie** ma listę **Rodziny spoza drzewa**.
  Przy każdej rodzinie stoją osoby, które wymienia hipoteza, i „spoza drzewa – możliwe połączenie: Josef Horák”; rodzina
  wymieniona przez kilka hipotez podaje wszystkie osoby z wycinka. Zaznaczone = rodzina idzie z rodowodem. W podglądzie
  osoby spoza drzewa mają przerywaną kartę z etykietą „spoza drzewa”; menu karty ma **Usuń rodzinę spoza drzewa
  (N osób)**. Odznaczona rodzina zostaje odznaczona także po wyłączeniu i włączeniu wyboru. Podsumowanie wycinka
  w pierwszym kroku dopisuje „(+ 12 spoza drzewa)”.
- **Ślad badania** (tylko GEDCOM):
  - osoba z wycinka, której hipoteza łączy rodzinę, dostaje notatkę (NOTE): „Hipoteza badań H… (otwarta) – tytuł”,
    notatkę hipotezy, „Wersje: A – …; B – …”, „Możliwe połączenie: Josef Horák” i przy pokazanej wersji „Pokazane jako
    połączone: wersja B”; stan to *otwarta*, *rozstrzygnięta* albo *porzucona*;
  - osoba z rodziny spoza drzewa, której hipoteza wymienia osobę z wycinka, dostaje „Rodzina spoza drzewa (badania):
    możliwe połączenie – Josef Horák, hipoteza H…”;
  - obok notatek są znaczniki badania `_STROM_EDGE` i `_STROM_ISLAND`, tylko z hipotezami i połączeniami. Zadania,
    oczekiwania, wyszukiwania i notatki robocze badania do pliku nie trafiają.
- **Ochrona osób żyjących** dotyczy dodanych osób tak samo jak pozostałych żyjących z wycinka (w prezencie
  **Pozostali żyjący** [A7.9.2](#A7.9.2), w Eksporcie wybór eksportu). Ma pierwszeństwo przed śladem: połączenie
  z chronioną osobą żyjącą zostaje tylko w notatce, z imieniem i nazwiskiem w postaci z pliku (inicjały, „Osoba
  żyjąca” z nazwiskiem lub bez), przy **Pomiń żyjących** „osoba żyjąca (pominięta)”. Znaczniki badania wymieniają
  tylko osoby, które mają w pliku swój numer. Teksty hipotez chroni [S11.2](S11-protecting-living-people.md#S11.2).
- **Które wyniki:** niepotwierdzone połączenie nie może w księdze, na stronach, w wachlarzu ani na plakacie wyglądać
  jak pewna rodzina.

| Wynik | Rodziny spoza drzewa |
|---|---|
| prezent: aplikacja, GEDCOM | tak |
| prezent: strony, księga, wachlarz, list przewodni | nie |
| Eksport: **Wyślij rodzinie**, **Aplikacja z danymi (HTML)**, **Kopia zapasowa danych (JSON)**, **GEDCOM** | tak |
| Eksport: **Plakat**, **Księga rodu**, **Połączone strony**, **Tabela osób (CSV)** | nie |

- **List przewodni** paczki z aplikacją lub GEDCOM mówi to w stopce: „rodziny spoza drzewa są tylko w aplikacji
  i w GEDCOM, do dalszych badań”. **Rodowód w liczbach** liczy bez nich ([A7.9.4](#A7.9.4)).
- **Pamięć:** wybór i odznaczone rodziny zapisują się z ustawieniami prezentu osoby lub pary ([A7.9](#A7.9)). Eksport
  zaczyna od wyboru z ostatniego prezentu tej osoby, w przeciwnym razie wyłączonego, i zmiany do pamięci prezentu nie
  zapisuje. W Eksporcie idą wszystkie rodziny spoza drzewa; usuwać je po rodzinach można tylko w kreatorze. Hurtowo
  ([A7.9.5](#A7.9.5)) wybór jest we wspólnych ustawieniach, a **Edytuj…** zmienia go jednej osobie.
- **Granice:** aplikacja czyta znaczniki badania tylko z plików, które napisało badanie; z GEDCOM prezentu przy
  imporcie ich nie przejmie. Od badania 1.41.0 badanie przejmuje hipotezy z takiego pliku (`strom intake`,
  [R11.3.1](R11-material-from-the-user.md#R11.3.1)) i samo zapisuje tak samo rozszerzony plik
  ([S11.8.1](S11-protecting-living-people.md#S11.8.1)).
- **Obsługa:** kreator **Podarować rodowód…**, krok **Kto w nim będzie**: **Rozszerzony – także osoby spoza drzewa do
  dalszych badań** pod **Rodziny przodków do**, **Rodziny spoza drzewa**, menu karty w podglądzie; Eksport › **Co
  eksportować** › **Rodowód osoby…**: ten sam wybór pod **Rodziny przodków do**.
- **Obowiązuje od:** aplikacja 3.36.0

<!-- zdroj: app:93007c71 src/gift-tree.ts GiftCut.extended, islandsOff, giftCutIds (bloodCutIds + islandFamiliesOf, jen included), islandFamiliesOf (edge.hypos joins/join přes refnIndex bez dvojích čísel; island.hypos join → osoba výřezu; rodina = ostrovní osoby přes rodiče, děti, partnery mimo výřez), giftTreeCut (kniha, stránky, vějíř, plakát), giftIslandCount, giftIslandsIn · src/privacy.ts stripResearchWork (hypotézy a ostrov zůstanou, úkoly, hledání, čekání pryč) · src/gift-research-trace.ts giftResearchTrace (NOTE head/variants/join/shown/island, _STROM_EDGE/_STROM_ISLAND jen s číslem v souboru, omitted) · src/gift-package.ts:499 (withRefs = rozšířený pro aplikaci a GEDCOM, treeRefs = giftTreeCut pro stránky, knihu, vějíř, list), :689 outsideTree (app || gedcom) · src/gift-cover.ts:524 C.outsideTree, giftFacts z data · src/ui/gift-tree-ui.ts giftExtendedChoice (jen islandAll > 0), giftIslandList, giftSetExtended (islandsOff zůstanou), menu O.menuRemove, previewModel offTree, giftSettingsRows outside.summary, shownJoinsOf · src/gift-memory.ts parseCut extended, islandsOff · src/gift-batch.ts giftOwnDiff · src/ui/import-export.ts exportPersonExtended (z paměti daru, setExportPersonExtended neukládá), exportPersonCut (bez islandsOff), exportScoped byBlood (CSV), bookFromExportDialog (selection gift), posterFromExportDialog, exportTargetTreeGedcom researchTrace · index.html export-person-ext (hidden bez výzkumu) · src/ged-parser.ts:4559 (_STROM_* jen se SOUR STROM_RESEARCH) · strings.ts giftTree.outside.*, giftTree.trace.*, giftTree.cover.outsideTree · dirigent:spec/163 K1.1–K1.6, K2.1, K2.2 · dirigent:prace/1202-app-163-rozsireny-vyrez, 1203-app-163-vyrez-opravy -->

<a id="A7.10"></a>
## A7.10 Wyślij rodzinie

**Wyślij rodzinie** zapisuje drzewo (całe, gałąź, rodowód osoby albo listę osób) jako jeden plik HTML z aplikacją,
który krewny otworzy w przeglądarce, uzupełni i odeśle. Ochronę osób żyjących w pliku opisuje
[S11.4](S11-protecting-living-people.md#S11.4), scalanie odpowiedzi [A8.5.2](A8-merging-trees.md#A8.5.2).

| Kto | Co można wysłać | Opis |
|---|---|---|
| właściciel drzewa | całe drzewo, gałąź, rodowód osoby, lista osób; **Tylko zmiany** do wcześniejszego udostępnienia | [A7.10.1](#A7.10.1) |
| właściciel i krewny | zdjęcia zmniejszone, pełne albo żadne; rozmiar pliku z góry | [A7.10.2](#A7.10.2) |
| krewny, który plik dostał | **Tylko zmiany** albo **Całe drzewo** z powrotem | [A7.10.3](#A7.10.3) |

- **Obsługa:** aplikacja: **Eksport…** › **Wyślij rodzinie**; u krewnego pasek nad drzewem › **Odeślij plik**.
- **Obowiązuje od:** aplikacja 1.6.0 (pakiet zmian 1.8.0); udostępnianie pod nazwą, zdjęcia i **Odeślij** aplikacja
  3.38.0

<!-- zdroj 3.38.0: app:d3d493ae, 36b8c870, 37685130, f3ed60e3 src/ui/share-ui.ts showShareDialog, renderShareChoices, renderShareBack · index.html share-modal · strings.ts share.dialogTitle, scopeLabel, collabSend, backTitle · CHANGELOG.cs.md 3.38.0 „Poslat rodině a zpět“ · dirigent:spec/179 K1.1–K5.3 · dirigent:prace/1210-app-179-poslat-rodine-2 -->

<a id="A7.10.1"></a>
### A7.10.1 Dla kogo i tylko zmiany

Drzewo pamięta każde udostępnienie. Udostępnienie całego drzewa nie musi więc następnym razem iść znowu w całości:
wystarczy plik ze zmianami od ostatniego pliku, który krewny dostał.

- **Dla kogo** (opcjonalne): udostępnienie zostanie zapisane pod tą nazwą („Udostępnienie zostanie zapisane pod tą
  nazwą; następnym razem da się wysłać tylko zmiany.”). Bez nazwy nazywa się według daty („Udostępnienie 3.12”).
  Drzewo pamięta najwyżej 50 udostępnień, najstarsze odchodzi pierwsze.
- **Co wysłać** ma pod opcjami całego drzewa, gałęzi i osoby grupę **Tylko zmiany od wcześniejszego udostępnienia**:
  dla każdego udostępnienia wiersz „Tylko zmiany – Marie · 3.12 · Całe drzewo”. Udostępnienie, do którego da się
  wysłać tylko cały plik, jest tam nieaktywne („Marie · 3.12 · tylko cały plik”).
- **Kiedy idą tylko zmiany:** udostępnienie całego drzewa, którego stan (dane, jakie wyszły) jest zapisany na
  urządzeniu i którego ochrona osób żyjących jest znana. Udostępnienie gałęzi, rodowodu osoby albo listy idzie tylko
  w całości. Zapisany stan drzewo trzyma przy ostatnich 5 zapisanych plikach; udostępnienie ze starszym stanem idzie
  tylko w całości („… nie da się wysłać tylko zmian, stan tego udostępnienia nie jest już zapisany. Zostanie wysłany
  cały plik.”). Przy włączonym szyfrowaniu i zablokowanej sesji stan się nie zapisuje.
- **Zdanie pod opcją:** „Od udostępnienia 3.12 zmieniło się: … (0,4 MB). Plik zostanie dodany do drzewa
  z udostępnienia 3.12.”; gdy nic się nie zmieniło („Od udostępnienia 3.12 nic się nie zmieniło.”), przycisk zapisu
  zostaje nieaktywny. Zmiany liczy się względem ostatniego pliku tego samego udostępnienia (pierwszego udostępnienia
  albo ostatniego pliku ze zmianami).
- **Ochrona:** plik ze zmianami idzie z tą samą ochroną co udostępnienie („Ta sama ochrona co przy udostępnieniu 3.12:
  {tryb}. Nie wybiera się jej ponownie.”). Osoby dodane od udostępnienia idą chronione tak samo, nigdy w całości.
- **Propozycja:** gdy wybrane jest całe drzewo, a w polu **Dla kogo** jest nazwa udostępnienia, do którego idą tylko
  zmiany, okno proponuje „Marie: da się wysłać tylko zmiany od udostępnienia 3.12 (0,4 MB).” z przyciskiem **Wyślij
  tylko zmiany**.
- **Wcześniejsze udostępnienia (N):** lista udostępnień z datą, zakresem, ochroną i informacją, czy idą zmiany.
  **Zmień nazwę** zmienia nazwę na miejscu (Enter albo wyjście z pola zapisuje nazwę, Esc ją przywraca). **Usuń wpis**
  pyta: „Udostępnienie „Marie” zniknie z listy razem z zapisanym stanem; potem da się wysłać tylko cały plik.
  Odpowiedź na jego plik nadal zostanie rozpoznana.”
- **Plik** nazywa się `{drzewo}-{dla kogo}.strom-changes.json` (**Zapisz plik ze zmianami**) i nie ma hasła; pola
  **Dla kogo** przy nim nie ma. Po zapisie kolejnym stanem udostępnienia jest drzewo, jakie wyszło w pliku.
- **U krewnego:** plik ze zmianami dodaje się tylko do drzewa, które powstało z tego udostępnienia, i tylko raz;
  otwarty ponownie mówi „Te zmiany już są w drzewie – nie ma czego przyjąć.” Plik innego udostępnienia tego samego
  nadawcy otwiera okno **Te zmiany należą do innego udostępnienia** („Plik ze zmianami, który wysyła Marie, nawiązuje
  do udostępnienia z 3.12, z którego to drzewo nie pochodzi. …”) tylko z przyciskiem zamknięcia. Osoba, którą krewny
  sam dodał i która wraca do niego chroniona (inicjały, rok), uzupełnia tylko to, czego jego drzewo nie ma; jego
  danych nie nadpisuje.
- **Obsługa:** **Wyślij rodzinie**: **Dla kogo**, **Co wysłać**, **Wcześniejsze udostępnienia (N)** › **Zmień
  nazwę**, **Usuń wpis**.
- **Obowiązuje od:** aplikacja 3.38.0

<!-- zdroj 3.38.0: app:d3d493ae, 36b8c870 src/ui/share-ui.ts renderShareChoices (optgroup changesGroup, changesFor, wholeOnly), renderShareEarlier, startShareRename (Enter/Escape/blur), deleteShareRecord, renderShareScopeSum (changesSince, changesNone → btn.disabled, noBaseline, suggestChanges), submitShareDialog recordShare (každé sdílení; bez jména unnamedShare) · src/tree-manager.ts recordShare (SHARED_EXPORT_IDS_KEPT 50), renameShare, deleteShare (sharedExportIds zůstává) · src/share-owner.ts listShareChoices (scope ≠ whole → jen celý; noBaseline; privacyUnknown), ownerChangePreview (buildProtectedChangePacket addedWhole: false; empty bez heldBack), ownerChangeFileName, advanceShareBaseline, findPacketTarget (otherShare), ownerPacketTaken · src/share-baselines.ts MAX_BASELINES_PER_TREE 5, enforceRetention, pruneShareBaselines, saveBaselineJson (šifrování zamčené → neuloží) · 12bbe53a src/share-diff.ts applyThreeWay mergeObject fill · strings.ts share.recipientLabel, recipientHint, unnamedShare, changesGroup, changesFor, wholeOnly, changesSince, changesNone, samePrivacyAs, suggestChanges, suggestChangesBtn, noBaseline, earlier, rename, deleteRecord, deleteRecordConfirm, recordMeta, saveChanges, shareDiff.alreadyApplied, otherShareTitle, otherShare · dirigent:spec/179 K3.1 -->

<a id="A7.10.2"></a>
### A7.10.2 Zdjęcia i rozmiar pliku

Zdjęcia są w pliku najcięższe. Okno podaje rozmiar pliku, zanim go utworzy.

- **Zdjęcia:** **Zmniejszone** (domyślnie), **Pełne**, **Bez zdjęć**. Zmniejszone: obraz, którego dłuższy bok ma
  ponad 1600 px, trafia do pliku jako JPEG z dłuższym bokiem 1600 px; PDF i inne dokumenty idą bez zmian. Drzewo
  właściciela się nie zmienia, zmniejsza się tylko kopia w pliku. Kadr portretu pasuje także do zmniejszonego zdjęcia.
  Okno pamięta ostatni wybór.
- **Rozmiar:** „Plik będzie miał około 12 MB (aplikacja …, dane i 85 zdjęć …).”; przy gałęzi, osobie i liście tylko
  zdjęcia osób z wycinka („… Tylko zdjęcia osób z tego wycinka.”). W trakcie liczenia „Trwa liczenie rozmiaru…”.
- **Ponad 20 MB:** „Plik ma około 27 MB, e-mail może go nie przenieść.” z przyciskami **Zmniejsz zdjęcia** (przy
  pełnych zdjęciach) i **Bez zdjęć**, przy udostępnieniu, do którego idą tylko zmiany, także **Wyślij tylko zmiany**.
  Plik można zapisać i tak.
- **Plik ze zmianami** niesie tylko nowe i zmienione zdjęcia („Tylko nowe i zmienione zdjęcia: 3 zdjęcia,
  zmniejszone.”), z **Bez zdjęć** żadnych („Nowe i zmienione zdjęcia nie trafią do pliku.”). Zmniejszona kopia
  zdjęcia, które w drzewie się nie zmieniło, nie jest zmianą.
- **Obrazów źródeł,** które są tylko w badaniu, plik nie niesie ([A3.8](A3-evidence-in-the-app.md#A3.8)).
- **Obsługa:** **Wyślij rodzinie** › **Zdjęcia**; u krewnego **Odeślij** tak samo.
- **Obowiązuje od:** aplikacja 3.38.0

<!-- zdroj 3.38.0: app:37685130, 12bbe53a src/share-photos.ts shrinkMediaForShare (ATTACHMENT_MAX_SIDE 1600, JPEG, shrunkFrom, PDF beze změny, strom beze změny), sharePacketMedia (jen nové a změněné; zmenšená kopie není změna), estimateShareData, SHARE_SIZE_WARN_BYTES 20 MB, shareSizeText · src/attachments.ts ATTACHMENT_MAX_SIDE · src/settings.ts getSharePhotos (výchozí small, poslední volba) · src/ui/share-ui.ts renderSharePhotos, onSharePhotosChange, showSharePacketPhotos, size line (sizeWarn + shrinkPhotos jen u full, noPhotos ne u none) · strings.ts share.photosLabel, photosSmall, photosFull, photosNone, sizeSummary, sizeScoped, sizeCounting, sizeWarn, shrinkPhotos, noPhotos, packetPhotos, packetPhotosNone, packetPhotosOff · dirigent:spec/179 K4.1 -->

<a id="A7.10.3"></a>
### A7.10.3 Odeślij

Krewny, który plik dostał, odsyła go przyciskiem **Odeślij plik** w pasku nad drzewem. Okno **Odeślij: {nadawca}** ma
dwie opcje i o ochronę nie pyta.

| Opcja | Co wychodzi |
|---|---|
| **Tylko zmiany** (domyślnie) | plik ze zmianami od otrzymania; wiersz „Od otrzymania: 0,4 MB” |
| **Całe drzewo (około 12 MB)** | całe drzewo jako jeden plik; „Tylko gdy zmian nie da się wysłać, np. dla starszej aplikacji po drugiej stronie.” |

- **Zdanie na górze** mówi, co wychodzi: „Plik zawiera 2 nowe osoby, 1 zmieniona osoba i 3 zdjęcia (0,4 MB). Zostanie
  dodany do drzewa, z którego przyszło udostępnienie.”; przy całym drzewie „Całe drzewo pójdzie jako jeden plik,
  około 12 MB. Otworzy się także w starszej aplikacji; odesłany plik zostanie dodany do drzewa przez kreator
  scalania.” Bez zmian: „Od otrzymania nic się nie zmieniło.” i przycisk zostaje nieaktywny.
- **Ochrona:** nie wybiera się jej, a domyślna z Ustawień nie jest używana. Osoby żyjące, które udostępnienie
  chroniło, zostają chronione jak w otrzymanym pliku; osoby dodane przez krewnego idą w całości. Gdy udostępnienie
  chroniło osoby żyjące, okno to mówi: „Chronione żyjące osoby pozostają chronione jak w otrzymanym pliku; osoby
  dodane tutaj idą w całości.” Dotyczy obu rodzajów pliku ([S11.4](S11-protecting-living-people.md#S11.4)).
- **Zdjęcia** jak w [A7.10.2](#A7.10.2). Hasło można podać tylko przy całym drzewie; plik ze zmianami hasła nie ma.
- **Bez stanu otrzymania** (drzewo ze starszej wersji, usunięty stan): „Nie znaleziono stanu, w jakim drzewo dotarło;
  wysyłane jest całe drzewo.”
- **Obsługa:** pasek nad drzewem › **Odeślij plik** › **Tylko zmiany** (**Zapisz plik ze zmianami**) / **Całe
  drzewo**.
- **Obowiązuje od:** aplikacja 3.38.0

<!-- zdroj 3.38.0: app:f3ed60e3, 12bbe53a src/ui/share-ui.ts renderShareBack (backTitle, dlaždice changes/whole, fotky pod rozsahem), renderShareBackTexts (backSummary, backWholeSummary, backNothing → btn.disabled, backCounting), refreshShareScopeOption (bez baseline jen whole, backNoBaseline), submitShareDialog (keepFull addedSinceShare, heldBack) · src/share-owner.ts relativeBackPacket (ochrana sdílení, ne Nastavení; neznámá → data jak přišla, přidaní celí) · strings.ts share.collabSend, backTitle, backChanges, backChangesSize, backWhole, backWholeWhy, backSummary, backWholeSummary, backKeep, backNoBaseline, backNothing, backSave · dirigent:spec/179 K1.1–K1.3 -->
