<a id="S10"></a>
# S10 Domy

Dom to miejscowość i numer domu. Aplikacja składa domy z zapisów drzewa: z urodzeń, ślubów, spisów, miejsc
zamieszkania i zgonów, przy których jest numer domu. Badanie na żądanie ustala historię domu: numery w czasie,
położenie, co się z domem działo, właścicieli, mieszkańców i wygląd, każde twierdzenie ze źródłem i pewnością. Wynik
jest w aplikacji w oknie **Domy** i na stronie domu, w księdze i na stronach rodu. Rozdział opisuje aplikację Strom
3.33.0 i badania 1.38.0.

| Co | Aplikacja | Terminal |
|---|---|---|
| domy drzewa | okno **Domy** ([S10.2](#S10.2)), strona domu ([S10.3](#S10.3)) | `strom house list`, `strom house show` |
| portrety domów według miejscowości | **Galeria** w oknie **Domy** ([S10.2.3](#S10.2.3)) | – |
| które domy pokazuje okno | **Pokaż** ([S10.2.4](#S10.2.4)) | – |
| badanie jednego domu | **Zbadaj dom…** ([S10.4](#S10.4)) | `strom house request` ([S10.4.1](#S10.4.1)) |
| badanie wyświetlonych domów | **⋯** na pasku i przy miejscowości ([S10.2.5](#S10.2.5)) | `strom house request --town` |
| osoby domu spoza drzewa, które mogą być rodziną | **· może rodzina ›**, **Znajdź rodzinę poza drzewem** ([S10.3.8](#S10.3.8)) | `strom house family find` ([S10.6.6](#S10.6.6)) |
| właściciel lub mieszkaniec, który już jest w drzewie | **To osoba z drzewa…**, **Usuń powiązanie** ([S10.3.10](#S10.3.10)) | `strom house family link --same`, `--unlink` ([S10.6.7](#S10.6.7)) |
| historia domu poza czas rodziny | **Dalej w przeszłość**, **Dalej w przyszłość** ([S10.3.9](#S10.3.9)) | `strom house extend` ([S10.6.5](#S10.6.5)) |
| źródło, w którym dom zapewne przeoczono | **Przeczytaj ponownie…**, **Rozstrzygnięte** w **Czego nie wiemy** ([S10.3.11](#S10.3.11)) | `strom house reread` |
| domy same | **Badanie dla drzewa › Historia domów** ([S10.5.1](#S10.5.1)) | **Ustawienia › Historia domów w tym badaniu** |
| skąd czerpie się historię domów, według krain | **Badanie dla drzewa › Źródła do historii domów** ([S10.5.2](#S10.5.2)) | `strom house sources`, `strom house sources find` |
| własna kwerenda domu | **Przejmij kwerendę z pliku…** ([S10.8](#S10.8)) | `strom house import` |
| rozmowa o domu | **Omów z agentem** ([S10.9](#S10.9)) | `strom chat --house` |
| opowieść o domu | ⋯ **Napisz opowieść o domu** ([S10.14](#S10.14)) | `strom house story` |
| księga i strony | wybór **Dom**, rozdział **Domy** ([S10.10](#S10.10)) | – |
| słowo człowieka o domu między aplikacją a badaniem | wysłanie do badania, GEDCOM ([S10.15](#S10.15)) | `strom sync`, `strom intake` |

<!-- zdroj: dirigent:spec/030-historie-domu, spec/145-rozsireni-domu (T1, T2, T5, T6, T7) · app:src/houses.ts, src/ui/houses-ui.ts, src/house-page.ts · research:src/core/houses.ts, src/core/houseauto.ts, src/commands/house.ts, assets/method/house.md · CHANGELOG.cs.md aplikace 3.33.0, výzkum 1.38.0 „Historie domů“, „Výzkum domu“ -->

<a id="S10.1"></a>
## S10.1 Dom: miejscowość i numer

Dom rozpoznaje się po miejscowości i numerze domu. Aplikacja domów nie zapisuje, składa je z zapisów drzewa. Do domu
należy osoba, która ma w nim urodzenie, ślub, spis, miejsce zamieszkania lub zgon. Zapisuje się tylko to, co o domu
powiedział człowiek: nazwa domu, połączenie i rozdzielenie domów, położenie i wydarzenia odkryte dla wyników.

- **Dom z historią:** w domu mieszkały co najmniej **2 pokolenia** (rodzic i dziecko) **lub** zapisy domu obejmują co
  najmniej **30 lat**. Partnerzy to jedno pokolenie. „Jedna rodzina N lat” to najdłuższy okres jednej połączonej
  rodziny (co najmniej dwie osoby).
- Przy domu widać ciąg nazwisk mężczyzn w czasie („Horák → Vlk → Horák”) i etykiety **wżenił się** / **wżeniła się**:
  osoba nie urodziła się w domu i jest partnerem kogoś z domu. Przy osobie o nieznanej płci etykiety nie ma.
- Badanie prowadzi dom jako zapis `A…` (`A0001`). Zapis powstaje z pierwszym wpisem lub zadaniem. Do tego czasu dom jest
  tylko w faktach drzewa.
- **Granice:**
  - okno **Domy** i wszystko wokół domów jest tylko w drzewie, które ma co najmniej jeden dom z numerem;
  - zastępcy osób (osoby bez danych, tylko na miejsce) nie liczą się do domu;
  - w badaniu miejscowość domu musi być miejscem badania ([R4](R4-places.md)), inaczej badanie nic do domu nie zapisze
    i doradzi `strom place add`.
- **Obowiązuje od:** aplikacja 3.33.0, badanie 1.38.0

<!-- zdroj: app:src/houses.ts houseOfFact, collectHouses, LIVED_FACT_KINDS, houseIdOf, isOverThreshold (HOUSE_THRESHOLD_GENERATIONS 2, HOUSE_THRESHOLD_YEARS 30), generationsOf, familyYearsOf, marriedInOf, hasNumberedHouse · StromData.houses (datová verze 27) · dirigent:spec/030 rozhodnutí 26. 11. · research:src/core/model.ts House (A…), src/core/houses.ts recordOf (house.town), townRecord · commity app 94ed2240, research dea67112, 54ed35c7 -->

<a id="S10.1.1"></a>
### S10.1.1 Jak odczytuje się numer domu

Numer domu bierze się z miejsca faktu i pola numeru domu lub adresu. Oznaczenia przed numerem się nie liczą: „16”,
„čp. 16”, „č. p. 16”, „č.p.16”, „Nr. 16”, „Haus Nr. 16”, „House No. 16” i „nr domu 16” to ten sam dom.

- „Bělokamen čp. 16” to miejscowość Bělokamen i dom 16; „Bělokamen, Kopřivná 12” to dom według ulicy; „Lhota, okres
  Horní, čp. 3” to miejscowość „Lhota, okres Horní”. Gołe „Bělokamen 16” jest domem tylko tam, gdzie goły numer
  proponuje także okno **Miejsca**; „Praha 5” domem nie jest (numer należy do nazwy miejscowości).
- Ulica jest porównywana bez znaków diakrytycznych i wielkości liter. „13/2” to jeden numer.
- Domy w miejscowości idą po kolei: numery (4, 12, 12a, 13/2, 100), potem domy według ulicy, potem pozostałe.
- **Granice:**
  - bez numeru („mlýn”, „Kopřivná”) dom nie powstaje;
  - „12a” i „12 a” to dwa domy; łączy je człowiek ([S10.1.2](#S10.1.2));
  - numer ewidencyjny nie ma własnej serii: „č. ev. 5” to ten sam dom co „čp. 5”.
- **Obowiązuje od:** aplikacja 3.33.0, badanie 1.38.0
- **Od badania 1.38.0:** domy zapisane wcześniej na dwa sposoby porządkuje `strom fixes house-numbers`
  ([S10.12](#S10.12)).
- **Od badania 1.40.0:** adres z drzewa aplikacji przejęty do badania czyta także „dom nr 31”, „No 31” i „№ 31” jako
  dom 31, nie jako kolejny dom obok niego. „No” i „Nr” bez kropki są oznaczeniem tylko przed numerem („Nordweg 5”
  zostaje ulicą).
- **Od aplikacji 3.40.0 (badanie 1.45.0):** samo państwo nie jest miejscowością („Polska, Tykocin” nie jest domem
  Tykocin w miejscowości Polska, „Polska, nr domu 12” z oznaczeniem numeru domu nadal tak), a badanie rozpoznaje dom
  po całym miejscu jak aplikacja, więc dwie miejscowości jednego państwa z tym samym numerem to dwa domy.

<!-- zdroj 3.40.0: app:2a1592c4 src/streets.ts splitStreet (stát jen se značkou čísla), src/terms/streets.json states · research:89130d1d src/core/houses.ts (klíč z celého místa jako placeKey aplikace, starý klíč v keys, joined), src/core/streets.ts splitStreet, assets/terms/streets.json states · CHANGELOG.cs.md 3.40.0 Drobné opravy, výzkum 1.45.0 Opravy -->
<!-- zdroj: app:src/places.ts townOfPlace, houseKey, houseOrder, compareHouses (466–545) · research:src/core/house.ts houseKey, HOUSE_WORDS · 1.40.0: research:c3f8ab81 src/core/import.ts houseOf (dom nr, No/Nr bez tečky jen před číslem, №), test/unit/import-house-of.test.ts · nález: ev. č. bez vlastní řady (app), „12a“ ≠ „12 a“ -->

<a id="S10.1.2"></a>
### S10.1.2 Numery w czasie, połączenie i nazwa domu

Numery domów w przeszłości się zmieniały. Dom ma więc listę numerów: z zapisów drzewa i z badania. Starszy numer jest
pokazywany w nawiasie („(dawniej 12)”). Zapisy sprzed potwierdzonej zmiany numeracji są tylko prawdopodobne.

- **Zmianę numeracji** badanie tylko proponuje („propozycja badań: ten sam dom przed zmianą numeracji”). Potwierdza ją
  człowiek (**Potwierdź**) albo odrzuca (**To nie ten sam dom**). Odpowiedź „to nie ten sam dom” nie jest już nigdy
  ponownie wysyłana do badania.
- **Połącz z innym domem…** łączy dwa zapisy jednego domu (proponuje domy tej samej miejscowości). **To inny dom…**
  oddziela numer, który do domu nie należy; z badaniem, które to umie, można od razu wysłać do badania odpowiedź „to
  nie ten sam dom”. Połączenie dotyczy tylko spisu domów i strony domu; dane osób się nie zmieniają. Każde połączenie
  i rozdzielenie to jeden krok **Cofnij** i trafia do historii zmian.
- **Nazwę domu** (najwyżej 80 znaków) wpisuje się na stronie domu. Nazwy od człowieka badanie nie nadpisuje.
- **Granice:**
  - zmianę numeracji, położenie i „to nie ten sam dom” potwierdza tylko człowiek (w aplikacji, w terminalu lub w oknie
    systemu), nigdy agent;
  - danej, którą człowiek potwierdził lub podał, badanie nie nadpisuje; nowa dana badania trafia obok;
  - przy scalaniu drzew słowo człowieka o domach jest przenoszone; do GEDCOM trafia tylko nazwa domu i połączenie
    ([S10.11](#S10.11)).
- **Obsługa:** aplikacja: strona domu → **Numery w czasie** → **Potwierdź** / **To nie ten sam dom**; ⋯ domu →
  **Połącz z innym domem…**, **To inny dom…**, **Nazwa domu…**. Terminal:
  `strom house confirm <dom> renumber|location|not-same`.
- **Obowiązuje od:** aplikacja 3.33.0, badanie 1.38.0
- **Od aplikacji 3.35.0:** okno **Domy** pokazuje „(dawniej …)” tylko przy numerze, który różni się od dzisiejszego.
  Numer, który badanie pisze bez ulicy („2” przy domu „Jalovcová 2”), to ten sam numer.
- **Od aplikacji 3.37.0 i badania 1.42.0:** GEDCOM niesie także rozdzielenie, położenie, ręczne ukrycie położenia
  i odkryte wydarzenia; badanie czyta je jako słowo człowieka, a oddzielonego domu z domem już nigdy nie połączy
  ([S10.15](#S10.15)).

<!-- zdroj: app:src/houses.ts withResearchNumbers · src/ui/houses-ui.ts merge, split (houses.splitSend jen s house.confirm) · DataManager.setHousesUserData (Zpět, záznam změn) · src/ui/house-page-ui.ts startHouseNameEdit (80 znaků) · 3.35.0: app:07f6de9e src/places.ts sameHouseNumber, src/houses.ts, src/houses-view.ts · src/ged-houses.ts keepHouses · strings.ts houses.was, merge, mergeNote, split, splitSend, farmName · research:src/core/houses.ts confirmHouse (HOUSE_CONFIRMS renumber, location, notSame), replaceHouseItem (house.confirmed) · src/commands/house.ts confirm (člověk, STROM_FOR_APP) · commit app 94ed2240 -->

<a id="S10.2"></a>
## S10.2 Okno Domy

Okno **Domy** pokazuje domy drzewa według miejscowości. Na górze jest zdanie „Domy według zapisów w drzewie. Numery
domów w przeszłości się zmieniały; zapisy sprzed potwierdzonej zmiany numeracji są tylko prawdopodobne.” i przycisk
**Pojęcia** ze słowniczkiem (gospodarstwo, chałupnik, wymowa (dożywocie), komornik, czeladź, nr domu).

- **Pasek:** **Pokaż** (od aplikacji 3.40.0: domy przodków, domy linii, **Wszystkie domy**, [S10.2.4](#S10.2.4));
  wyszukiwanie **Szukaj miejscowości, numeru, nazwiska** (numer zapisany jakkolwiek znajduje dom, nazwiska
  także rodowe i po ślubie, bez znaków diakrytycznych); chip miejscowości **Miejscowość: …**; **Tylko z historią**;
  **Zbadane** (tylko z badaniem, które wysyła domy); **Sortuj**: **Numer**, **Najstarsze**, **Najwięcej osób**,
  **Ostatnio zbadane** (tylko z badaniem). Podsumowanie „{N} domów w {M} miejscowościach”.
- **Miejscowości** idą według liczby domów, potem według nazwy; przy miejscowości powiat (z miejsc badania), liczba
  domów z historią, numerów domów i osób.
- **Wiersz domu:** numer (i starszy numer), nazwa domu, lata, ciąg nazwisk, „N osób · N pokoleń”, etykiety wżenienia
  i stan badania ([S10.4](#S10.4)). Domy z historią ([S10.1](#S10.1)) są na górze; pozostałe w grupie **Pozostałe
  domy (N)** („poniżej progu 2 pokoleń lub 30 lat”). Wczytuje się po 40 domów (**Pokaż więcej**).
- **Opowieść i wygląd w wierszu** (od aplikacji 3.35.0, z badaniem 1.40.0 lub nowszym): pod stanem badania najwyżej
  jedna stonowana etykieta opowieści ([S10.14](#S10.14)) i jedna wyglądu domu ([S10.7](#S10.7)):
  - opowieść: **Opowieść** (zatwierdzona), **Opowieść – wersja robocza**, **Opowieść w kolejce**, **Opowieść w trakcie
    pisania**;
  - wygląd: **Wygląd** (znany), **Wygląd – nieznany**, **Wygląd w kolejce**, **Wygląd w trakcie wyszukiwania**;
  - żywe zadanie ma pierwszeństwo przed tym, co zapisane (wersja robocza i trwające zadanie: **Opowieść w trakcie
    pisania**); zadanie, które czeka na człowieka albo jest odłożone, jest **w kolejce**;
  - zadanie wyglądu, które wiersz już podaje stanem **w kolejce: wygląd domu**, drugiej etykiety nie daje; dom bez
    opowieści i wyglądu etykiety nie ma, ze starszym badaniem żaden dom. Filtry i sortowanie okna się nie zmieniają.
    Dane daje lista domów badania ([S10.12](#S10.12)).
- **Rozwinięty dom:** ciekawostki (jedna rodzina N lat, liczba numerów, najstarszy zapis), zapisy osób (8, potem „i N
  kolejnych zapisów…”) i **Strona domu ›**. Kliknięcie osoby zamyka okno i pokazuje osobę w drzewie.
- **⋯ przy domu:** **Strona domu**, **Na mapie**; działania badania ([S10.4](#S10.4), [S10.9](#S10.9)), także przy
  domu poniżej progu; **Połącz z innym domem…** i **To inny dom…** ([S10.1.2](#S10.1.2)). Od aplikacji 3.40.0
  w grupach (w oknie **Domy** i na stronie domu): główne działanie badania domu ([S10.4](#S10.4)); dalsze działania
  badania (**Wyszukaj położenie domu**, nie przy domu w kolejce, w badaniu ani z położeniem nieznalezionym; portret;
  przejęcie zdjęcia na stronie domu; **Napisz opowieść o domu** przy zbadanym domu; **Ustal położenie ręcznie…**,
  [S10.6.4](#S10.6.4); **Omów z agentem**); materiał i własna kwerenda; na końcu zmiany drzewa.
- **Granice:** puste wybory mówią dlaczego („Żaden dom nie ma historii 2 pokoleń lub 30 lat.”, „Żaden dom nie został
  jeszcze zbadany.”).
- **Obsługa:** aplikacja: **Akcje › Drzewo › Domy…** i w **Zarządzaniu drzewami** ⋯ przy otwartym drzewie (za
  Miejscami); **Domy ›** w **Badanie dla drzewa**; **Domy w miejscowości ›** w oknie **Miejsca** i w dymku domu na
  mapie (otwiera okno z chipem miejscowości); **‹ Domy** ze strony domu.
- **Obowiązuje od:** aplikacja 3.33.0; etykiety opowieści i wyglądu 3.35.0
- **Od aplikacji 3.38.0 (badanie 1.43.0):** przy numerze domu stoi mały przygaszony domek, gdy dom sam ma obraz
  swojego wyglądu ([S10.7](#S10.7)); etykieta „Obraz wyglądu domu”. Wyszukiwanie znajduje dom także po kodzie domu
  w badaniu (`a0043` i `A0043`). Ze starszym badaniem bez znacznika i bez wyszukiwania po kodzie.
- **Od aplikacji 3.39.0:** wiersz domu pokazuje mały portret domu ([S10.3.5](#S10.3.5)); domek przy numerze oznacza
  zdjęcie domu zapisane w badaniu, tylko przy domu bez portretu. Miejscowość z domem z położeniem ma **Na mapie**
  ([S10.2.1](#S10.2.1)). Miejscowość z domami bez portretu ma w drzewie z badaniem, które można zmieniać, **⋯** przy
  nazwie: **Wyszukaj portrety** i **Utwórz zadania ręczne: zrzuty z panoramy** ([S10.3.6](#S10.3.6)). Przed nimi
  stoją **Wyszukaj położenie domów**, **Ustal historię domów…** i **Napisz opowieści o domach** ([S10.2.2](#S10.2.2)).
- **Od aplikacji 3.40.0:** **Galeria** w nagłówku okna i przy miejscowości otwiera galerię portretów domów
  ([S10.2.3](#S10.2.3)). Okno otwiera się na domach przodków osoby w środku drzewa (**Pokaż**, [S10.2.4](#S10.2.4));
  działania badania dla wielu domów biorą tylko wyświetlone domy ([S10.2.5](#S10.2.5)). Rozwinięty dom pokazuje
  badanie domu: stan, główne działanie ([S10.4](#S10.4)), stonowane zdanie, co badanie zrobi (przy domu poniżej
  progu, że badanie nie weźmie go samo; przy domu, którego badanie nie zna, dlaczego), nieznalezione położenie
  z **Ustal położenie ręcznie…** ([S10.6.4](#S10.6.4)) i dalsze działania badania jako odnośniki. Prosty wiersz
  poniżej progu pokazuje stan domu, gdy badanie go bada albo ma gotowy.
- **Możliwa rodzina na liście** (od aplikacji 3.40.0, z badaniem 1.45.0): dom z możliwą rodziną spoza drzewa
  ([S10.3.8](#S10.3.8)) ma etykietę **może rodzina N**, w wierszu (także prostym poniżej progu) i na kafelku galerii.
  Liczą się tylko otwarte hipotezy, nie odrzucone ani rozstrzygnięte. Filtr **Z możliwą rodziną** na pasku zostawia
  tylko takie domy, także te poniżej progu; gdy ich nie ma: „Żaden dom nie ma możliwej rodziny spoza drzewa.” Zapisana
  galeria etykiety nie ma.

<!-- zdroj možná rodina N: app:0acb4ae3 src/houses-view.ts HouseFamilyOf (summary.family), housesActionScope, src/ui/houses-ui.ts renderHousesFamilyChip, houseFamilyTagHtml, src/houses-gallery-html.ts (jen mode app) · strings.ts houses.familyOnly, familyTag, emptyFamily · dirigent:spec/145 T34 -->

<!-- zdroj: 3.40.0: app:fdff31f0 src/ui/houses-ui.ts openHouseRowMenu (skupiny: hlavní akce, další akce výzkumu, materiál a rešerše, změny stromu; poloha ne při queued/running/nenalezeno), app:406c7e7a src/ui/house-state-ui.ts (výzkum v rozbaleném řádku: stav, hlavní akce, tichá věta, nenalezená poloha, odkazy; jednoduchý řádek pod prahem se stavem running/done) · CHANGELOG.cs.md 3.40.0 -->
<!-- zdroj: app:b9a5ad6c src/ui/houses-ui.ts (summary.lookImage, house.lookImage; plný i jednoduchý řádek), strings.ts houses.lookImage · app:b8cfeb67 src/houses-view.ts (hledání podle id záznamu domu z GET /houses) -->

<!-- zdroj: 3.35.0: app:56f6db78 src/ui/house-state-ui.ts houseStoryLookHtml (jedna značka na druh, task před status, waiting/held → queued, úkol podoby se stavem řádku queued bez druhé značky), src/house-bridge.ts rowWork (neznámá hodnota nic), src/research-link.ts house.storyState · strings.ts houses.st.story, storyDraft, storyQueued, storyRunning, look, lookUnknown, lookQueued, lookRunning · e2e/houses-research.spec.ts · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T12 -->
<!-- zdroj: app:src/ui/houses-ui.ts (lišta, obce, řádek, HOUSES_BATCH 40, openHouseRowMenu, akce výzkumu i pod prahem 96c78f0a) · src/houses-view.ts (hledání) · src/ui/tree-actions.ts housesRows (isActive && hasNumberedHouse, 0c97014e) · strings.ts houses.menu, intro, terms, searchPh, townOnly, onlyHistory, researchedOnly (169c35b0), sortLabel, sortNumber, sortOldest, sortPeople, sortResearched, count, townMeta, more, moreWhy, emptyHistory, emptyResearched, townHouses, pageItem · nález N3: okno i u adresy s ulicí a číslem -->

<a id="S10.2.1"></a>
### S10.2.1 Domy miejscowości na mapie

Miejscowość w oknie **Domy**, która ma co najmniej jeden dom z położeniem, ma przy nagłówku **Na mapie**. Otwiera to
**Mapę** na domach miejscowości: kadr jest na nich, domy miejscowości są wyróżnione, a domy innych miejscowości
przygaszone.

- Nad mapą jest pasek „Domy w miejscowości Lhota” z „3 domy bez położenia ›” (z powrotem do miejscowości w oknie
  **Domy**) i **×** (**Zamknij widok miejscowości**).
- Warstwa **Domy rodu** włącza się tylko dla tego widoku; zapisany wybór warstw się nie zmienia. Widok kończy **×**,
  wyłączenie warstwy, **Migracja w czasie** albo inny widok.
- **Obsługa:** **Akcje › Drzewo › Domy…** › **Na mapie** przy nagłówku miejscowości.
- **Obowiązuje od:** aplikacja 3.39.0

<!-- zdroj: app:59d37588, 7bd0d4bf, 9d9fbfeb src/ui/houses-ui.ts (Na mapě u nadpisu obce s domem s bodem), mapa: pohled obce (výřez, zvýraznění, vrstva Rodinné domy jen pro pohled) · strings.ts houses.townOnMapAria, townMapTitle, townMapWithout, townMapList, townMapClose · CHANGELOG.cs.md 3.39.0 „Všechny domy obce na mapě“ · dirigent:spec/145 T13 -->

<a id="S10.2.2"></a>
### S10.2.2 Domy miejscowości naraz: położenie, historia, opowieść

Miejscowość w oknie **Domy** ma w drzewie z badaniem, które można zmieniać, w **⋯** przy nazwie działania dla
wszystkich swoich domów naraz, w tej kolejności: **Wyszukaj położenie domów**, **Ustal historię domów…**, **Napisz
opowieści o domach**, **Wyszukaj portrety** i **Utwórz zadania ręczne: zrzuty z panoramy** ([S10.3.6](#S10.3.6)).
Każde jest w menu tylko wtedy, gdy badanie je umie; pierwsze cztery wykonuje agent badania (oznaczenie AI), zadania
idą przez most bez okna terminala.

- **Najpierw podgląd:** badanie policzy, co by zrobiło, i nic nie zapisuje. Okno („Wyszukaj położenie domów · Lhota”)
  mówi, ile domów dostanie pracę, łącznie z domami, które już mają zadanie w kolejce („2 domy mają już zadanie
  w kolejce.”), ile to będzie nowych sesji badania, mniej więcej jak długo i koszt w USD, tylko gdy jest zmierzony.
  Pod tym **Pominięte:** z powodami i liczbami. Dopiero **Wyszukaj** / **Ustal historię** / **Napisz** zadania
  zapisuje; komunikat mówi potem, ile domów jest w kolejce („Historia domów w kolejce: 3 domy.”).
- **Które domy bierze które działanie:**
  - **Wyszukaj położenie domów:** domy bez położenia ([S10.6.3](#S10.6.3)). Pomija dom, którego położenie jest już
    znane; dom, którego wcześniej nie znaleziono i od tego czasu nie ma nic nowego; oraz dom, którego historia czeka
    w kolejce (ta wyszuka też położenie);
  - **Ustal historię domów…:** sąsiednie domy jednej rodziny przetwarza się razem jak przy jednym domu
    ([S10.4](#S10.4)). Pomija dom z gotową historią (ponownie tylko pojedynczo). Opcja **Na początek kolejki** jest
    zaznaczona; bez niej zadania idą w zwykłej kolejności kolejki;
  - **Napisz opowieści o domach:** domy z gotową historią i bez opowieści ([S10.14](#S10.14)). Pomija dom, którego
    historia nie jest jeszcze zbadana, dom, który opowieść już ma (nowa wersja pojedynczo), i dom bez zapisu;
  - położenie i opowieść idą zawsze na początek kolejki badania. Każde działanie pomija dom, którego badanie nie zna,
    i miejscowość zamiast domu.
- **Nic do zrobienia:** zamiast okna tylko komunikat z powodami, każdy jako osobne zdanie z liczbą („Żaden dom
  miejscowości nie jest gotowy na opowieść. Historia jeszcze nie zbadana: 2.”). To nie jest błąd.
- **Granice:** w jednym żądaniu najwyżej 100 domów; miejscowość z większą liczbą domów aplikacja wyśle w częściach.
  Przejęcie zdjęcia domu i wklejenie zrzutu ze schowka są tylko przy pojedynczym domu ([S10.3.6](#S10.3.6)).
- **Obsługa:** aplikacja: **Akcje › Drzewo › Domy…** › **⋯** przy nazwie miejscowości. Terminal: `strom house locate
  --town <miejscowość>`, `strom house request --town <miejscowość>` (`--next` na początek kolejki), `strom house story
  --town <miejscowość>`; zamiast `--town` można wymienić domy. Najpierw pokaże, co zrobi, i zapyta; `--yes` pytanie
  pomija.
- **Od aplikacji 3.40.0:** działania biorą tylko domy miejscowości w widoku **Pokaż**, które przejdą przez chipy,
  i niosą ich liczbę: **Wyszukaj położenie domów (N)**, **Zbadaj domy miejscowości (N)…** (dawniej **Ustal historię
  domów…**; przycisk **Zbadaj**, badanie domów ustali historię, położenie i wygląd), **Napisz opowieści o domach
  (N)**, **Wyszukaj portrety (N)**; z **Także domy poniżej progu (N)** i „Duża praca” od 20 sesji jak przy
  wyświetlonych domach ([S10.2.5](#S10.2.5)).
- **Aplikacja nowsza niż 3.42.0:** zamiast **Zbadaj domy miejscowości (N)…** jest **Zbadaj niezbadane (N)…**
  ([S10.2.5](#S10.2.5)).
- **Obowiązuje od:** aplikacja 3.39.0, badanie 1.44.0; aplikacja 3.40.0: tylko domy widoku, liczby, nowe nazwy

<!-- zdroj: app:2cf8bb41 src/ui/houses-ui.ts houseTownMenuItems (HOUSE_MANY_ORDER, houseManyFeature, housesReadOnly, isBrowse; AI značka researchBridgeActionLabel), askTownHousesMany (preview: true → showConfirm s body/alive/cost/queueTop, list skippedLead, checkbox top jen request, pak bez preview; none → toast), src/house-bridge.ts requestHousesMany (house.locate, house.requestMany, house.storyMany; po částech nad 100) · app:8e2e606d houseManyNoneText (reasonSentence) · strings.ts houses.many.* (locate, request, story, title, body, alive, cost, queueTop, top, topHint, go, skippedLead, reason, reasonSentence, none, toast) · research:618edd3f, cf8a5f9c src/commands/house.ts bulkHouses (locate|request|story, --town nebo domy, HOUSE_BULK_MAX = HOUSE_FIND_MAX 100, top = kind ≠ request || --next, previewHouses, --yes) · CHANGELOG.cs.md 3.39.0 „Dohledání portrétu domu a domy obce najednou“, research CHANGELOG 1.44.0 „Where the house stands“ · dirigent:spec/145 T18 -->

<a id="S10.2.3"></a>
### S10.2.3 Galeria domów

**Galeria domów** pokazuje portrety domów ([S10.3.5](#S10.3.5)) według miejscowości, w kolejności okna **Domy**:
miejscowości według liczby domów, potem według nazwy; w miejscowości domy w kolejności listy, domy poniżej progu
([S10.1](#S10.1)) dopiero za pozostałymi. Dom bez portretu, który ma zapisany widok z góry, pokazuje ten widok.

- **Co pokazuje:** na górze „12 domów ze zdjęciem w 3 miejscowościach” (przy jednej miejscowości „5 z 7 domów ze
  zdjęciem”). Miejscowości bez domu ze zdjęciem w galerii nie ma; cała galeria je policzy („Pozostałe miejscowości bez
  zdjęć domów: 2”). Pod miejscowością „2 domy bez zdjęcia” i w drzewie, które można zmieniać, **Przejrzyj domy
  miejscowości**. Galeria bez zdjęcia: „Żaden dom nie ma jeszcze zdjęcia.” z **Otwórz listę Domy**.
- **Powiększenie:** kliknięcie kafelka otwiera zdjęcie w dużym rozmiarze z ‹ › (także strzałkami i przesunięciem
  palcem), z numerem domu, nazwą domu w cudzysłowie, autorem i źródłem oraz ze **Strona domu ›**; powrót z niej
  prowadzi na ten sam kafelek. Duże zdjęcie to własne zdjęcie (najwyżej 1600 px, całe), inaczej zdjęcie badania,
  z którego powstał portret (podgląd 512 px, gdy badanie działa), inaczej portret, najwyżej w podwójnej wielkości.
- **Nazwa domu** pod kafelkiem otwiera stronę domu nad galerią (także klawiszem Enter). **‹ Galeria domów** przywraca
  galerię w to samo miejsce z wybranym kafelkiem; **Strona domu ›** z powiększenia też. Kliknięcie zdjęcia dalej je
  powiększa. Działa także w trybie przeglądania. Zapisana galeria ma nazwy jako tekst (stron domów w niej nie ma);
  w galerii stron rodu do strony domu prowadzi jego numer.
- **Drukuj** i **Zapisz HTML:** zapis daje jeden plik z galerią i powiększeniami, bez stron domów („Jeden plik:
  galeria i powiększenia. Stron domów w nim nie ma.”). W drzewie z obrazami tylko do użytku prywatnego okno **Zapisz
  galerię domów** ma przełącznik **Także obrazy prywatne** (domyślnie wyłączony, [S10.7.4](#S10.7.4)).
- **Co plik pomija:** plik ma tylko domy, które pokazują wyniki ([S10.10](#S10.10)): nie ma w nim domu tylko żyjących
  osób lub ludzi z mniej więcej ostatnich 100 lat ani domu poniżej progu. Dom, który wyniki chronią, jest w nim bez
  nazwy domu. Każdy dom ma obraz jak jego zapisana strona: obraz prywatny tylko z **Także obrazy prywatne**, inaczej
  widok z góry, inaczej domu w pliku nie ma.
- **Strony rodu:** mają pod **Indeksem domów** stronę **Galeria domów**, gdy w zestawie jest strona domu ze zdjęciem.
  Ma te same domy i te same zdjęcia co strony domów zestawu, a więc i tę samą ochronę żyjących
  ([S11](S11-protecting-living-people.md)); przy **Zdjęcia i portrety** ustawionym na **Bez**, przy **Tylko wzmianka
  o domu, bez jego stron** i przy **Bez domów** zestaw jej nie ma. Prowadzi do niej wiersz „Galeria domów › 3 domy ze
  zdjęciem” w indeksie domów i **Galeria domów ›** na stronie domu ze zdjęciem; numer domu w galerii jest odnośnikiem
  do strony domu. W pliku każdy dom ma powiększenie (‹ ›, strzałki, przesunięcie palcem, **Zamknij**, **Strona
  domu ›**). Prezent, zapisany HTML i ZIP dostają ją razem z zestawem.
- **Mapa:** dymek domu z portretem pokazuje go jako pasek pod nagłówkiem; kliknięcie otwiera go w dużym rozmiarze jak
  w galerii, tylko z tym domem (nazwa, źródło, **Strona domu ›**, bez licznika). Dom bez portretu paska nie ma.
- **Granice:** **Przejrzyj domy miejscowości** tylko w drzewie, które można zmieniać, nie w drzewie tylko do odczytu
  ani w trybie przeglądania. Otwarta galeria doda lub usunie kafelek, gdy portret domu zostanie zapisany lub usunięty.
- **Obsługa:** aplikacja: **Akcje › Drzewo › Domy…** › **Galeria** w nagłówku okna i **Galeria** przy miejscowości
  (na telefonie w **⋯** miejscowości); strona domu › **Galeria domów ›** pod portretem (galeria miejscowości domu z jego
  kafelkiem, **Wszystkie miejscowości**); **Dla rodziny › Strony rodu** › **Indeks domów** › **Galeria domów ›**;
  dymek domu na mapie.
- **Obowiązuje od:** aplikacja 3.40.0
- **Od aplikacji 3.44.0:** obraz zapisany tylko w badaniu galeria pokazuje w aplikacji, ale go nie drukuje ani nie
  zapisuje: na wydruku zamiast niego jest domek. Gdy galeria nie ma innego obrazu, plik się nie zapisuje: „Galeria nie
  ma obrazu, który trafia do pliku. Obrazy zapisane tylko w badaniu są w aplikacji jedynie pokazywane.”

<!-- zdroj 3.44.0: app:2a9c0b0be · strings.ts houses.gallery -->
<!-- zdroj: app:6b7c7a19 src/houses-gallery.ts galleryModel (pořadí seznamu Domy, pod prahem za, pohled shora O1, restTowns), galleryZoomSource (vlastní 1600 px, náhled výzkumu 512 px, capTwice), galleryOutputModel (jen domy se stránkou ve výstupu, obrázek houseFilePortrait) · 72e6e9b7 src/ui/houses-gallery-ui.ts (Galerie v hlavičce a u obce, Galerie domů › na stránce domu, zvětšení ‹ › šipky přejetí, Stránka domu ›, walk jen editable, Tisk, Uložit HTML s gallery-private), houses-gallery-html.ts · 5f1cd82a src/family-pages*.ts (PageKind housesGallery, galerie-domu, řádek rejstříku, Galerie domů › na stránce domu, zvětšení v souboru, zoomFamilyPagesGallery) · e24983d1 (telefon: ⋯ obce) · e35425c3 galleryFileModel (outputHouses, protectedHouseIds; prázdná galerie bez restTowns) · 551d27a8 mapa: galleryItemOf, pruh v bublině domu · strings.ts houses.gallery.* (action, title, lede, ledeTown, missing, restTowns, empty, openList, houseLink, saveTitle, saveFile, indexLine), houses.street.walk, houses.portrait.privateOut, familyPages.galleryTitle, townAll · CHANGELOG.cs.md 3.40.0 „Galerie domů“, „Portrét domu na mapě“ · dirigent:spec/145 T29 -->
<!-- zdroj jméno domu: app:cc1a7c21 src/ui/houses-gallery-ui.ts housesGalleryOpenPage (pageScroll, pageFromName), housesGalleryReturn (stejné místo, vybraná dlaždice, fokus na jméno), .hg-page; src/houses-gallery-html.ts (aplikace odkaz, uložený soubor text, rodinné stránky číslo) · strings.ts houses.gallery.pageOf · dirigent:prace/_drobnosti/app.md ř. 528 -->

<a id="S10.2.4"></a>
### S10.2.4 Pokaż: domy przodków, linie, wszystkie domy

Menu **Pokaż** na pasku okna **Domy** wybiera, które domy okno pokazuje. Domyślnie są to domy przodków osoby w środku
drzewa.

- **Domy przodków: <osoba>** (domyślnie): domy, w których mieszkała osoba w środku drzewa lub jej
  bezpośredni przodek, po obojgu rodzicach i we wszystkich pokoleniach. Mąż lub żona przodka, którzy sami przodkami
  nie są, się nie liczą. Dom należy do widoku, gdy ma w nim zapis co najmniej jedna z tych osób.
- **Domy przodków: <osoba domyślna drzewa>:** drugi wybór, gdy w środku jest ktoś inny niż osoba domyślna drzewa (tę
  ustawia w centrum ⌂, [A6.1.6](A6-views.md#A6.1.6)). Reguły są te same, tylko dla przodków osoby domyślnej. Gdy to ona
  jest w środku, menu ma tylko jeden wybór domów przodków.
- **Linie badania › Domy linii <znak> <nazwa>:** domy osób jednej linii badania, także bocznych gałęzi dodanych do
  linii; kto jest w linii tylko jako partner, się nie liczy. Tylko w drzewie z badaniem; bez niego menu ma tylko domy
  przodków i wszystkie domy.
- **Wszystkie domy:** każdy dom drzewa, jak do aplikacji 3.39.0.
- **Pamięć:** wybór jest zapamiętywany dla każdego drzewa na tym urządzeniu; nie trafia do danych drzewa, JSON,
  GEDCOM ani wyników. Zapamiętana linia, której w menu już nie ma, zaczyna na domach przodków; tak samo
  domy przodków osoby domyślnej, dopóki to ona jest w środku.
- **Z pozostałymi filtrami:** wyszukiwanie, chip miejscowości, **Tylko z historią**, **Zbadane** i **Z możliwą rodziną**
  łączą się z widokiem. Miejscowości i grupa **Pozostałe domy** liczą tylko domy widoku; podsumowanie ma obok liczby „·
  z <N>” (wszystkie domy drzewa).
- **Dom lub miejscowość skądinąd:** dom lub miejscowość otwarte ze strony domu, z mapy lub z okna **Miejsca**, których
  nie ma w widoku, okno pokaże wśród wszystkich domów ze zdaniem („Domu čp. 12 nie ma wśród domów przodków osoby Jan
  Horák; wyświetlono wszystkie domy.”) i **Wróć do domów przodków**. Dotyczy tylko tego otwarcia, zapamiętany wybór
  się nie zmienia.
- **Pusty widok:** „U przodków osoby Jan Horák nie zapisano żadnego domu.” (przy linii „W linii … nie zapisano
  żadnego domu.”) z **Pokaż wszystkie domy**; wyszukiwanie bez wyniku w widoku proponuje **Szukaj we wszystkich
  domach**. Drzewo bez osoby w środku: „Drzewo nie ma osoby w środku; domów przodków nie da się ustalić.”
- **Pojęcia:** słowniczek okna ma **domy przodków** i **domy linii**.
- **Obsługa:** aplikacja: **Akcje › Drzewo › Domy…** › **Pokaż**.
- **Obowiązuje od:** aplikacja 3.40.0

<!-- zdroj výchozí osoba: app:317803c1 src/ui/houses-ui.ts housesMainNow (resolveDefaultTarget, jiná než osoba ve středu), src/houses-view-memory.ts home (nenabízená → ancestors, hodnota zůstává) -->
<!-- zdroj: app:7fe7a729 src/houses-view.ts HousesView, ancestorsViewSet (domovská osoba + ancestorGenerations both/all, bez partnera), lineViewSet (role line|branch, partner ne), houseInView (personIds), src/houses-view-memory.ts (localStorage strom.housesView.{treeId}, výchozí ancestors, neplatná linie → ancestors), src/ui/houses-ui.ts (Zobrazit, bez výzkumu jen předci a všechny, mimo pohled jen pro otevření, prázdné stavy) · strings.ts houses.view.* (aria, ancestors, linesGroup, line, all, countOf, outside, outsideTown, back, emptyAncestors, emptyLine, emptyNoHome, emptyQuery, showAll, searchAll, termAncestors, termLine) · CHANGELOG.cs.md 3.40.0 „Co okno Domy ukazuje a zkoumá“ · ověření test/vysledek-1220-145-t31-domy.md · dirigent:spec/145 T31 rozhodnutí 1–4 -->

<a id="S10.2.5"></a>
### S10.2.5 Wyświetlone domy naraz

Działania badania dla wielu domów naraz biorą od aplikacji 3.40.0 tylko domy widoku **Pokaż** ([S10.2.4](#S10.2.4)).
Dla wszystkich wyświetlonych domów ponad miejscowościami są w **⋯** na pasku okna (**Działania: wyświetlone domy**),
dla domów jednej miejscowości w **⋯** przy nazwie miejscowości ([S10.2.2](#S10.2.2)).

- **⋯ na pasku:** **Zbadaj wyświetlone domy (N)…**, **Wyszukaj położenie wyświetlonych domów**, **Wyszukaj portrety
  wyświetlonych domów** (tylko gdy któremuś domowi brakuje portretu) i **Napisz opowieści o wyświetlonych domach**,
  z oznaczeniem AI. Pod pierwszym jest stonowany wiersz z widokiem i liczbą miejscowości („Domy przodków: Jan Horák · 4
  miejscowości”); gdy w wyszukiwaniu jest tekst, „… · bez względu na wyszukiwanie”.
- **⋯ przy miejscowości:** etykiety niosą liczbę domów, które działanie weźmie: **Wyszukaj położenie domów (N)**,
  **Zbadaj domy miejscowości (N)…** z wierszem „tylko domów przodków w miejscowości”, **Napisz opowieści o domach
  (N)**, **Wyszukaj portrety (N)**. Działanie z zerem nie jest proponowane.
- **Rodzina i czas domów** (z badaniem 1.45.0): ⋯ na pasku i przy miejscowości mają ponadto **Znajdź rodzinę poza
  drzewem (N)…** ([S10.3.8](#S10.3.8)) i **Poszerz historię domów (N)…** ([S10.3.9](#S10.3.9)), z tym samym oknem
  z podglądem.
- **Które domy:** domy widoku, które przejdą przez chipy **Tylko z historią**, **Zbadane** i **Z możliwą rodziną**;
  wyszukiwanie nigdy. Najpierw domy powyżej progu ([S10.1](#S10.1)); gdy w widoku żadnego nie ma, domy poniżej progu.
- **Także domy poniżej progu (N):** przy **Zbadaj … (N)…** pole wyboru dla domów poniżej progu, których badanie nie
  weźmie samo ([S10.5](#S10.5)). Jego wiersz mówi, ile to z nimi będzie domów, sesji, czasu i jaki koszt. Aplikacja
  wczytuje oba podglądy naraz; zaznaczenie przełącza komunikat okna na drugi.
- **Okno** („Zbadaj domy · Domy przodków: Jan Horák”): „Badanie zbada N domów w M miejscowościach: historię, położenie i wygląd;
  sąsiednie domy jednej rodziny zostaną opracowane razem.”, ile domów ma już zadanie w kolejce, nowe sesje, czas
  i koszt tylko wtedy, gdy jest zmierzony, oraz **Pominięte:** z powodami. **Na początek kolejki** jest zaznaczone
  („W przeciwnym razie w zwykłej kolejności.”). Od **20** nowych sesji komunikat zaczyna się od „Duża praca: …”, a **Na
  początek kolejki** jest niezaznaczone („Tyle pracy na początku kolejki odsunęłoby pozostałe zadania badania.”).
- **Dom, którego badanie nie zna:** jest wśród pominiętych, a pod nimi stoi „Dom nieznany badaniu został dodany
  w drzewie; po wysłaniu zmian do badania działanie go uwzględni.”
- **Podgląd się nie wczytał:** okno się nie otwiera, a komunikat mówi dlaczego: „Nie udało się wczytać podglądu:
  badanie nie odpowiedziało.”, „Badanie jest zajęte, podgląd się nie wczytał. Za chwilę się uda.” albo „Nie udało się
  wczytać podglądu: badanie nie przyjęło żądania.” Nic nie zostaje zapisane.
- **Granice:**
  - ⋯ na pasku tylko z badaniem, które te działania umie, nigdy w trybie przeglądania ani w drzewie tylko do odczytu;
  - gdy badanie nie działa, ⋯ na pasku i przy miejscowości zostają, a działania badania są szare z powodem
    w etykiecie; nic się nie uruchamia;
  - w jednym żądaniu najwyżej 100 domów, więcej aplikacja wyśle w częściach ([S10.2.2](#S10.2.2)).
- **Obsługa:** aplikacja: **Akcje › Drzewo › Domy…** › **⋯** na pasku lub przy nazwie miejscowości. Terminal: `strom
  house request <dom…>` lub `--town <miejscowość>` (`--next` na początek kolejki), `strom house locate`, `strom house
  story`.
- **Aplikacja nowsza niż 3.42.0:** badanie wielu domów nazywa się na pasku i przy miejscowości **Zbadaj niezbadane
  (N)…** (dawniej **Zbadaj wyświetlone domy (N)…** i **Zbadaj domy miejscowości (N)…**), a na pasku okna **Domy** jest
  także widocznym przyciskiem z oznaczeniem AI.
  - N to domy widoku i chipów bez zbadanej historii i bez jej zadania w kolejce. Dom, przy którym czeka tylko zadanie
    położenia, wyglądu albo przejęcia, jest liczony;
  - gdy powyżej progu nie ma czego badać, N to domy poniżej progu, a okno zaczyna z zaznaczonym **Także domy poniżej
    progu**;
  - zbadane domy działanie pomija; ponownie idą tylko pojedynczo (**Zbadaj ponownie…**, [S10.4](#S10.4));
  - gdy nie ma czego badać, przycisku nie ma, tak samo w drzewie tylko do odczytu i w trybie przeglądania. Gdy badanie
    nie działa, jest szary, bez liczby i z powodem.
- **Obowiązuje od:** aplikacja 3.40.0 (z badaniem 1.44.0 lub nowszym)

<!-- zdroj: app:4e8114e7, 08cf7e99, 5a91be2b src/houses-view.ts housesActionScope (inView + čipy, ne hledání), housesByThreshold (main nad prahem, jinak pod prahem; extra), src/ui/houses-ui.ts openHousesBarMenu (barMore, shown.request/locate/find/story, note/noteSearch), townNote, askTownHousesMany (oba náhledy najednou, HOUSES_BIG_TASKS 20, top nezaškrtnutý při heavy, below + belowHint, onCheck, unknownAfter, previewFailed/Busy/Refused), houseOffItem (šedé s důvodem), reference domů z řádků seznamu · strings.ts houses.many.* (barMore, requestN, locateN, storyN, townNote, shown.*, verb, body, big, below, belowHint, top, topHint, topBigHint, previewFailed, previewBusy, previewRefused, unknownAfter, alive, cost) · CHANGELOG.cs.md 3.40.0 · ověření test/vysledek-1220-145-t31-domy.md, test/vysledek-1220-145-t31-hromadne.md · dirigent:spec/145 T31 rozhodnutí 5 -->

<!-- zdroj: app:003bfc49, b5b3aca3 src/strings.ts houses.unresearched, src/ui (tlačítko v liště, N = houseHistoryDone ne a bez úkolu historie, pod prahem předem zaškrtnuté) · dirigent:spec/208 -->

<a id="S10.3"></a>
## S10.3 Strona domu

Strona domu ma postać strony osoby: **‹ Domy**, **Zapisz HTML**, ⋯ i zamknij. Od trzech sekcji ma spis treści.

- **Sekcje w kolejności:** nagłówek (miejscowość i numer, nazwa domu, miejscowość z powiatem, parafia, „W drzewie”:
  lata, pokolenia, osoby; „Badania”: stan) · **W skrócie** · **Opowieść** ([S10.14](#S10.14)) · **Numery w czasie** · **Oś czasu** · **Właściciele
  i mieszkańcy** · **Wygląd domu** ([S10.7](#S10.7)) · **Mapa** ([S10.3.1](#S10.3.1)) · **Czego nie wiemy**
  (z **Odpowiedz**) · **Co przeszukano** (z **Tylko w czytelni**) · **Źródła i materiały**.
- **Oś czasu** ma przy wierszu pochodzenie: **z badań**, **z własnej kwerendy**, **przypuszczenie**,
  **prawdopodobne**.
  Wiersze z zapisów drzewa opisuje [S10.3.3](#S10.3.3).
- **Właściciele i mieszkańcy** są rozdzieleni: „Mieszkaniec to nie to samo co właściciel.” Luki pokazują
  „nieustalone · zob. Czego nie wiemy”, osoby spoza drzewa mają „spoza drzewa”. Od aplikacji 3.40.0 wiersze idą
  według lat: według roku „od”, przy równości według „do”, poza tym tak, jak zapisało je badanie, wiersze bez roku
  „od” na końcu; tak samo w zapisanej stronie, w prezencie, na stronach rodu i w księdze. Luka „nieustalone” liczy się
  od najpóźniejszego dotychczasowego „do”, więc właściciel w latach innego nie tworzy luki. Numery źródeł przy
  wierszach: [S10.3.7](#S10.3.7); może rodzina: [S10.3.8](#S10.3.8); **Zbadano od–do**: [S10.3.9](#S10.3.9).
- **Stan zbadano:** ✓ i dzień („gotowe 12.03.2026”) w nagłówku, w oknie **Domy** i w dymku na mapie.
- **Bez wyniku badania** strona ma nagłówek, **W skrócie**, **Numery w czasie**, **Oś czasu**, **Mieszkańców
  z drzewa**, **Mapę** i zdanie, skąd jest („Strona jest zbudowana z zapisów w drzewie.” albo że dom jest w kolejce).
- **⋯ strony:** **Zapisz HTML** ([S10.3.2](#S10.3.2)) · **Otwórz w książce…** ([S10.10](#S10.10)) · **Na mapie** ·
  **Nazwa domu…** · działania badania ([S10.4](#S10.4)) · **Napisz opowieść o domu** ([S10.14](#S10.14)) ·
  **Omów z agentem** ([S10.9](#S10.9)) · **Dołącz
  materiał…** · **Przejmij kwerendę z pliku…** ([S10.8](#S10.8)) · **Połącz…** · **To inny dom…**; od aplikacji
  3.40.0 także **Znajdź rodzinę poza drzewem** ([S10.3.8](#S10.3.8)), **Dalej w przeszłość** i **Dalej
  w przyszłość** ([S10.3.9](#S10.3.9)).
- **Aplikacja nowsza niż 3.41.0:** ⋯ ma także **Do listy…**. Dom z listy, która wyróżnia, ma za numerem symbol;
  kliknięcie otwiera notatkę do domu ([A11.13](A11-lists-of-people.md#A11.13)).
- **Obsługa:** aplikacja: **Strona domu ›** w oknie **Domy**, w dymku domu na mapie i przy linku do domu na stronie
  osoby ([S10.11](#S10.11)).
- **Aplikacja nowsza niż 3.42.0 z badaniem nowszym niż 1.47.0:** sprzeczność w **Czego nie wiemy** ma **Przeczytaj
  ponownie…** i **Rozstrzygnięte** ([S10.3.11](#S10.3.11)); przy tym, co przeszukano, stoi też zakres czytania
  ([S10.6](#S10.6)).
- **Jeszcze nieprzejrzane źródła** (aplikacja nowsza niż 3.42.0 z badaniem nowszym niż 1.47.0): przy zbadanym domu to,
  co przeszukano, kończy się listą **Jeszcze nieprzejrzane źródła krainy <nazwa>**. Są na niej także źródła, które
  przegląda ręcznie człowiek, z powodem; to, co się w nich znajdzie, można dołączyć do domu. Pod listą jest **Zbadaj
  ponownie…** ([S10.4](#S10.4)). Na połączonym urządzeniu listy nie ma.
- **Obowiązuje od:** aplikacja 3.33.0; aplikacja 3.40.0: właściciele i mieszkańcy według lat

<!-- zdroj: app:2e7b08de..aa4b1675 src/house-page.ts unpassedHtml, src/ui/house-page-ui.ts, strings unpassedTitle · dirigent:spec/210 -->

<!-- zdroj 3.40.0: app:e4345dcd src/house-privacy.ts houseHoldersChronological (od, do, pořadí výzkumu; bez od na konci), src/house-page.ts holdersOf, residentsOf, src/book-houses.ts · app:bc3c7cb8 src/house-page.ts holdersTable (lastTo = nejvyšší dosavadní do; bez do aspoň od) · CHANGELOG.cs.md 3.40.0 „Kdo dům držel a kdo v něm žil“ -->
<!-- zdroj: app:src/house-page.ts buildHousePage (houses.page.sec.* kicker, sum, numbers, timeline, people, look, map, unknown, passed, archiveOnly, sources; treeResidents, page.queued, page.treeOnly, page.noResearch, origin.*, notOwner) · src/ui/house-page-ui.ts toggleHousePageMenu · strings.ts houses.st.done, houses.page.* · commity 53d23b9f, 6cbffa3b, 169c35b0 · nález N4: pořadí proti spec 030 K3.1 (V kostce, Podoba, Mapa, Co se prošlo navíc) -->

<a id="S10.3.1"></a>
### S10.3.1 Mapa i położenie domu

Sekcja **Mapa** pokazuje dom (przybliżenie 17) albo miejscowość, gdy położenie domu nie jest znane (przybliżenie 14).
Zdanie pod mapą mówi, skąd jest położenie.

| Zdanie | Kiedy |
|---|---|
| **Położenie ustawione ręcznie** | punkt przesunął człowiek |
| **Położenie potwierdzone** | punkt badania potwierdził człowiek |
| **Położenie według dzisiejszego numeru domu · wysoka pewność** | badanie znalazło dom w dzisiejszym rejestrze adresów |
| **Położenie według badań · wysoka pewność** | inny pewny punkt badania (kataster, stara mapa, opis) |
| **Położenie według badania · średnia pewność** | punkt badania o średniej pewności (aplikacja nowsza niż 3.41.0) |
| **Położenie niepewne (numer mógł się zmienić)** | tylko szacunek albo punkt gminy; do aplikacji 3.41.0 każdy punkt badania bez wysokiej pewności |
| **Położenie domu nie jest znane; pokazano miejscowość.** | bez punktu |

- **Warstwa mapy:** **Dziś** i warstwy, które badanie dostarczyło dla miejsca domu: **Ortofotomapa dziś** i **Zdjęcia
  lotnicze lat 50.** (Czechy). Bez nich „Tylko dzisiejsza mapa; badania nie dostarczyły innych warstw dla tego kraju.”
- **Potwierdź położenie** jest tylko przy punkcie badania bez wysokiej pewności, do którego człowiek jeszcze nic nie powiedział.
  **Przesuń punkt** przesuwa punkt przeciąganiem. Jedno i drugie zapisuje się w drzewie (jeden krok **Cofnij**),
  a z badaniem, które to umie, także w badaniu jako słowo człowieka.
- **Otwórz gdzie indziej:** OpenStreetMap, Mapy.com, Mapy Google, Street View i dzisiejszy widok, z uwagą „Położenie
  i zdjęcia są dzisiejsze; historyczny numer domu może się nie zgadzać.”
- **Granice:**
  - położenia, które potwierdził człowiek, badanie nie nadpisuje;
  - **Otwórz gdzie indziej** jest tylko przy domu z własnym punktem;
  - zapisana strona domu, księga, strony rodu, prezent i eksport HTML pokazują położenie jako wycinek mapy albo
    współrzędne, dopóki człowiek go nie ukryje przy domu lub w wyniku ([S10.3.4](#S10.3.4)).
- **Obsługa:** aplikacja: strona domu → **Mapa** → **Warstwa mapy**, **Potwierdź położenie**, **Przesuń punkt**,
  **Ukryj położenie w wynikach** ([S10.3.4](#S10.3.4));
  terminal `strom house confirm <dom> location`.
- **Rzeźba terenu** (badanie nowsze niż 1.47.0): ostatni wybór w **Warstwa mapy** przy domu w Czechach ze znanym
  położeniem. To cieniowany model terenu ČÚZK (DMR 5G, CC BY 4.0). W wynikach HTML traktowana jest jak zdjęcia lotnicze
  z lat 50.; księga ma tylko dzisiejszą mapę.
- **Obowiązuje od:** aplikacja 3.33.0, badanie 1.38.0

<!-- zdroj: app:src/house-map.ts (zoom 17/14, min 12, max 18), src/ui/house-map-ui.ts (page.map.layers today, ortho, aerial, onlyToday; posManual, posConfirmed, posHigh, posSure, posUnsure, noPos; confirmPos, move, saveHousePoint s house.confirm; Otevřít jinde) · commity 90c54cc6, 307c3a8f, bc1833b9 · research:assets/maplayers.json cz-ortho, cz-ortho-1950 · src/core/houses.ts confirmHouse location (jistota high, původ user), house add location odmítnuto po potvrzení -->

<!-- zdroj: research:1e9a0fa8, 6eccbba9 assets/maplayers.json cz-relief · app:9e6f14cb src/strings.ts layers.relief · dirigent:spec/208 -->

<a id="S10.3.2"></a>
### S10.3.2 Zapisana strona domu i ochrona osób

**Zapisz HTML** na stronie domu otwiera okno **Zapisz stronę domu**. **Zapisz** zapisuje stronę jako jeden plik (np.
`belokamen-cp-16.html`) bez kafelków mapy z sieci; położenie jest wycinkiem mapy wprost w pliku ([S10.3.4](#S10.3.4)),
zdjęcia domu i miejscowości są osadzone w pliku, wczytują się z internetu albo są tylko linkiem ([S10.7.1](#S10.7.1)). Zapisana strona domu,
księga i strony rodu chronią żyjących i osoby z mniej więcej ostatnich 100 lat.

- **Okno Zapisz stronę domu:**
  - blok **Ochrona osób żyjących** z trybem z Ustawień („domyślnie z Ustawień”,
    [S11.3](S11-protecting-living-people.md#S11.3); tryby [S11.2](S11-protecting-living-people.md#S11.2)). Gdy dom ma
    żyjących lub osoby z mniej więcej ostatnich 100 lat, pod nim stoi „Dotyczy imion osób żyjących i osób z ostatnich
    ~100 lat; pozostałe ich dane jak dotąd (tylko imię). Historia domu nie jest przepisywana.”;
  - przełącznik **Zdjęcia domów z internetu**: „Przy zapisie trafiają do pliku; zdjęcie, którego nie udało się
    pobrać, wczytuje się z internetu przy otwarciu pliku.”, z **Wczytaj z internetu** w Ustawieniach „Wczytują się przy
    otwarciu pliku; bez internetu zostaje podpis z odnośnikiem.” ([S10.7.1](#S10.7.1));
  - przełącznik **Położenie i mapa domu**, tylko przy domu z położeniem: „Wycinki warstw mapy jako obrazy w pliku,
    punkt, współrzędne i odnośniki do innych map; wyłączone: tylko miejscowość.” Przy położeniu ukrytym ręcznie
    zamiast niego „Położenie domu jest ukryte ręcznie; plik poda tylko miejscowość.”;
  - każde otwarcie zaczyna od Ustawień; wybór dotyczy tylko tego pliku i Ustawień nie zmienia.
- **Imiona** według trybu ochrony: żyjący jak w trybie ([S11.2](S11-protecting-living-people.md#S11.2)); zmarłe osoby
  z mniej więcej ostatnich 100 lat tak samo, tylko bez roku urodzenia i jako „Osoba” zamiast „Osoba żyjąca”. Przy
  **Pełne dane** wszystkie imiona są pełne. Kto jest żyjącą osobą: [S11.1](S11-protecting-living-people.md#S11.1).
- **Nigdy:** dzisiejsi właściciele i mieszkańcy (właściciel lub mieszkaniec z latami w mniej więcej ostatnich 100
  latach, którego drzewo nie zna, jest pomijany); nazwisko świadka.
- **Osoby z mniej więcej ostatnich 100 lat** tylko z imienia, nazwiska i roli, bez lat.
- **Osoby spoza drzewa** (od aplikacji 3.40.0): imię kursywą, bez etykiety „spoza drzewa”. Nad tabelami, które mają
  osoby drzewa i inne, stoi raz „Imiona kursywą: osoby ze źródeł domu, których nie ma w drzewie.” „Może rodzina”,
  dalsze badanie, **Zbadano od–do** i działania wyniki nie mają nigdy ([S10.3.8](#S10.3.8)); numery źródeł przy
  wierszach tak ([S10.3.7](#S10.3.7)). Wiersz, który człowiek dodał do drzewa, jest w wyniku osobą drzewa.
- **Wydarzenia badania z mniej więcej ostatnich 100 lat i wydarzenia wrażliwe** (konfiskata, wysiedlenie) są
  pomijane, dopóki człowiek ich nie odkryje (**Pokaż w wynikach**).
- **Położenie** tylko bez ręcznego ukrycia i z włączonym **Położenie i mapa domu** ([S10.3.4](#S10.3.4)). Nazwa domu
  przy domu z osobami z mniej więcej ostatnich 100 lat jest pomijana.
- **Opowieść o domu** zawsze w całości, zatwierdzona albo szkic, bez etykiety szkicu. Osoby z mniej więcej ostatnich
  100 lat ani pozycje, które strona ukrywa, jej nie pomijają ([S10.14.2](#S10.14.2)).
- Strona domu mówi, czego brakuje w wynikach: „W wynikach (HTML, książka) 3 wydarzenia nie są pokazywane.”, „…;
  położenie domu jest ukryte ręcznie.” albo „W wynikach (HTML, książka) położenie domu jest ukryte ręcznie.”
- **Obsługa:** aplikacja: strona domu → **Zapisz HTML** → **Zapisz stronę domu**; przy wydarzeniu **Pokaż
  w wynikach**.
- **Obowiązuje od:** aplikacja 3.33.0; aplikacja 3.40.0: osoby spoza drzewa kursywą

<!-- zdroj 3.40.0: app:b3ad421c src/house-page.ts holderName (c.out: kurzíva bez štítku), peopleHtml (pp-legend jen s oběma druhy), strings.ts houses.page.outLegend · app:d70c18df, bca03c74 (výstupy bez podrobnosti, štítku, okna a akcí) · app:d27ebd82 houseRowPerson (přidaný řádek osobou i ve výstupu) · e2e/house-family-window.spec.ts (uložená stránka) -->
<!-- zdroj: app:src/house-privacy.ts, src/privacy.ts RECENT_YEARS 100, buildHousePageDocument, housePageFileName · strings.ts houses.reveal, houses.hiddenSummary, houses.page.save · commit 6f8a9d88 · T3: app:438de916 src/house-privacy.ts houseOutputFilter (locationBy recent|manual), strings.ts houses.hiddenSummary · T4: app:3473602e src/house-privacy.ts houseStoryForOutput · T8: app:45d99711 src/house-privacy.ts houseStoryForOutput (draft s příznakem), src/house-page.ts storyHtml, pictureImg (webPhotos) · 1128: app:28099151 src/house-privacy.ts houseStoryForOutput (bez podmínky recent a skrytých položek), src/house-page.ts shownStory (storyLiving jen z hromadného výstupu), storyHtml (štítek jen c.app) · T10: app:51223455 src/ui/house-page-ui.ts showHouseSaveDialog (privacyBlockHtml mode SettingsManager.getOutputPrivacy origin settings, living named.size, strings.privacy.houseLine; outputSwitchHtml house-photos outputWebPhotos.bookSwitch/fileHint, house-location outputHouseLocation.switch/switchHint jen hasLocation, byHand → handHidden; HouseSaveChoice), src/house-page.ts houseFileNames (applyLivingPrivacy podle režimu, recent → privacy.namedAsLiving bez birthDate, label privacy.recentPerson, full beze změny), shownHouseName (recentHouse), src/house-privacy.ts houseOutputFilter (holderOf: neznámý z posledních ~100 let → null; locationBy manual|output), strings.ts houses.page.saveTitle, houses.hiddenSummary · app:4c403da2 · CHANGELOG.cs.md 3.33.0 -->

<a id="S10.3.3"></a>
### S10.3.3 Oś czasu z zapisów drzewa

Wiersze **Osi czasu** z zapisów drzewa idą według lat, jeden na zapis; wspólny zapis pary to jeden wiersz. Co mówi
już jeden wiersz, się nie powtarza.

- **Urodzenie i chrzest** tej samej osoby w tym samym roku to jeden wiersz „urodzony” / „urodzona”. Chrzest bez
  urodzenia ma wiersz „ochrzczony” / „ochrzczona”.
- **Zamieszkanie:** kilka zamieszkań tej samej osoby w tym samym roku to jeden wiersz „zamieszkanie”. Zamieszkania
  partnerów w tym samym roku to także jeden wiersz, z oboma imionami, jak ślub.
- Zgony, śluby, spisy ludności i zapisy badania zostają wierszem na zapis.
- **Granice:**
  - zamieszkania bez roku się nie łączą;
  - ani drzewo, ani badanie się nie zmienia: łączą się tylko wiersze, które pokazuje oś czasu;
  - tak samo powstają wiersze na stronie domu, w zapisanej stronie ([S10.3.2](#S10.3.2)) i w książce domów
    ([S10.10](#S10.10)).
- **Obsługa:** aplikacja: strona domu → **Oś czasu**.
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:3dc5647c src/house-page.ts houseTreeRows → joinRepeatedRows (narození jedné osoby a roku jednou, narození před křtem; bydliště s rokem a sdílenou osobou nebo partnery partnersIn), factLabel isBaptism (událost baptism → baptizedM/F) · src/book-houses.ts houseTreeRows · strings.ts houses.ev.bornM, bornF, baptizedM, baptizedF, residence · src/__tests__/house-page.test.ts · dirigent:prace/1127-app-147-materialy (Přibaleno, schválená tabulka) -->

<a id="S10.3.4"></a>
### S10.3.4 Położenie domu w wynikach

Zapisana strona domu, księga rodu, strony rodu, prezent i eksport HTML pokazują, gdzie stoi dom. W księdze jest to
wycinek dzisiejszej mapy z punktem i numerem domu, pod nim współrzędne, jak pewna jest zgodność numeru, i atrybucja
mapy. Położenie domu nie jest daną osobową: pokazuje się bez względu na to, kto w domu mieszkał, także osoby z mniej
więcej ostatnich 100 lat, dopóki człowiek go nie ukryje przy domu lub w wyniku. Imiona, lata i wydarzenia tych osób
wyniki chronią dalej ([S10.3.2](#S10.3.2)).

- **Kiedy położenie się pokazuje:** tylko przy domu z punktem (ustawionym ręcznie lub przez badanie) i tylko gdy
  zachodzi jedno i drugie:
  - człowiek nie ukrył położenia przy domu (**Ukryj położenie w wynikach**);
  - wynik ma włączony przełącznik położenia (**Położenie i mapa domu**, **Położenie i mapa domów**).
- **Ustawienie:** **Ustawienia → Dane i prywatność → Położenie domów w wynikach**: **Pokaż** (domyślnie) albo
  **Ukryj**. „Zapisana strona domu, księga rodu, strony rodzinne, prezent i eksport HTML pokazują, gdzie stoją domy:
  wycinki mapy, współrzędne i odnośniki do innych map. Każdy z nich może to zmienić. Dom z ręcznie ukrytym położeniem
  pozostaje bez niego.”
- **Przełączniki w wynikach** (wstępnie ustawione z Ustawień; wyłączone: tylko miejscowość):

  | Wynik | Przełącznik | Kiedy jest widoczny | Od czego zaczyna |
  |---|---|---|---|
  | Zapisz stronę domu | **Położenie i mapa domu** | dom ma położenie; przy ukrytym ręcznie zamiast niego „Położenie domu jest ukryte ręcznie; plik poda tylko miejscowość.” | zawsze od Ustawień ([S10.3.2](#S10.3.2)) |
  | Księga rodu | **Położenie i mapa domów** | część **Domy** i w rozdziale dom z położeniem, które nie jest ukryte ręcznie | od ostatniego wyboru dla tego drzewa, inaczej od Ustawień |
  | Strony rodu | **Położenie i mapa domów** | domy jako strony i strona domu z położeniem, które nie jest ukryte ręcznie | od ostatniego wyboru dla tego drzewa, inaczej od Ustawień |
  | Podarować rodowód | **Położenie i mapa domów** | drzewo ma dom z położeniem, które nie jest ukryte ręcznie | od ostatniego wyboru dla tych obdarowanych, inaczej od Ustawień; **Zacznij od nowa z domyślnymi** od Ustawień |
  | Eksport HTML | **Położenie i mapa domów** | format HTML, nie szybki zapis; przy aktywnym drzewie tylko z domem z położeniem, które nie jest ukryte ręcznie | zawsze od Ustawień |

  Przełącznik w księdze: „Wycinek dzisiejszej mapy z punktem każdego domu, współrzędne i pewność dopasowania numeru;
  wyłączone: tylko miejscowość. Dom z ręcznie ukrytym położeniem pozostaje bez niego.” W prezencie i eksporcie HTML:
  „Współrzędne domów trafiają do pliku; wyłączone: tylko miejscowość. Dom z ręcznie ukrytym położeniem pozostaje bez
  nich.” Wybór w wyniku Ustawień nie zmienia.
- **Pewność:** „Dzisiejsze położenie · zgodność numeru potwierdzona”, gdy punkt ustawił lub potwierdził człowiek
  (w aplikacji lub w badaniu); w przeciwnym razie „Dzisiejsze położenie · zgodność numeru zakładana”.
- **Obraz:** dzisiejsza mapa OpenStreetMap z atrybucją „© współtwórcy OpenStreetMap, licencja ODbL”.
  - HTML (zapisana strona domu, strony rodu także jako ZIP, strony w prezencie) dodaje kolejne obrazy: warstwy
    historyczne, które badanie dostarczyło dla miejsca domu ([S10.3.1](#S10.3.1)), najwyżej 8 obrazów
    z przełącznikiem warstw bez skryptu. Przeglądarka bez tej obsługi i druk pokazują wszystkie obrazy jeden pod
    drugim.
  - Księga (także księga w prezencie) daje tylko dzisiejszą mapę i nie dzieli wycinka między strony. Odnośniki
    **Otwórz gdzie indziej** są tylko na ekranie, w druku nie.
  - Prezent robi wycinki z danych paczki i z wyników domów z badania, które odczyta przez most ([S10.10](#S10.10));
    bez mostu położenie ma tylko dom, którego punkt ustawił lub potwierdził człowiek. Położenie tylko z badania nie
    trafia do eksportu HTML. Od aplikacji 3.35.0 prezent z **Bez zdjęć** nie robi wycinków mapy: położenie tylko
    współrzędnymi, bez pustego miejsca.
- **Bez sieci:** wycinek powstaje raz i aplikacja zachowuje go w tej przeglądarce; kolejna księga, PDF czy prezent
  bierze zachowany. Bez sieci i bez zachowanego wycinka albo dopóki mapa nie jest dozwolona (**Pokaż mapę**), wynik
  daje tylko współrzędne i pewność, bez błędu. Na jeden obraz czeka się najwyżej 10 s.
- **Strona domu**, sekcja **Mapa:** przy domu z położeniem wiersz „Wyniki (HTML, książka) pokazują położenie domu.”
  i **Ukryj położenie w wynikach**. Po ukryciu „W wynikach (HTML, książka) położenie domu jest ukryte ręcznie.”
  i **Pokaż położenie w wynikach**. Jedno i drugie to jeden krok **Cofnij**.
- **Granice:**
  - ręczne ukrycie przy domu wygrywa zawsze, także gdy przełącznik wyniku jest włączony;
  - **Wyślij rodzinie** nie ma przełącznika i nie czyta Ustawień; kopia zapasowa i eksport JSON bez ochrony niosą dane
    drzewa takie, jakie są;
  - ręczne ukrycie jest tylko w drzewie aplikacji (plik JSON), nie trafia do badania ani do GEDCOM;
  - drzewo tylko do odczytu pokazuje tylko stan, bez przycisku.
- **Obsługa:** aplikacja: **Ustawienia → Dane i prywatność → Położenie domów w wynikach**; strona domu → **Mapa** →
  **Ukryj położenie w wynikach** / **Pokaż położenie w wynikach**; **Zapisz stronę domu** → **Położenie i mapa
  domu**; **Księga i strony**, **Podarować rodowód** i eksport HTML → **Położenie i mapa domów**.
- **Obowiązuje od:** aplikacja 3.33.0
- **Od aplikacji 3.35.0:** dom z ręcznie ukrytym położeniem nie przekazuje go ani w eksporcie JSON lub HTML z ochroną
  żyjących (każdy wybór ochrony poza pełnymi danymi), ani w **Wyślij rodzinie** i jego paczce zmian, także z pełnymi
  danymi. Kopia zapasowa i eksport pełnych danych dla siebie zachowują położenie.
- **Od aplikacji 3.37.0 i badania 1.42.0:** ręczne ukrycie położenia i odkryte wydarzenia trafiają także do GEDCOM
  i do badania; badanie je przechowuje i zwraca aplikacji, która umie je czytać ([S10.15](#S10.15)).

<!-- zdroj: app:438de916 src/house-privacy.ts houseOutputFilter (do 3.33.0 před T10 location jen bez recentPeople; locationBy recent|manual; locationSure confirmed: user.location nebo research.location.confirmed), src/house-map-shot.ts (HOUSE_SHOT_TIMEOUT_MS 10 000, today = OSM dlaždice, vrstvy výzkumu jen HTML, ShotCache), src/ui/house-map-shots.ts (IndexedDB strom-map-shots, tilesAllowed: isMapTilesAcknowledged), src/book-houses.ts (figure, houseCoordsText, houseSureText), src/book-options.ts bookHouseMaps (výchozí zapnuto), src/book-memory.ts houseMaps, src/ui/book-ui.ts book-house-maps, src/types.ts HouseUserData.hideLocation (ne v ged-houses.ts) · strings.ts houses.page.map.outShown, outHidden, hideOut, showOut, sureConfirmed, sureAssumed, osmAttribution; book.dlg.houseMaps, houseMapsHint; book.houseChapterProtected; map.tilesNoticeOk · 3.35.0: app:2352da98 src/privacy.ts applyLivingPrivacy (mode !== 'full' || gift || options.shared → applyHouseLocations), applyOutputPrivacy opts.shared, src/export.ts share.shared, src/ui/share-ui.ts shared: true, src/__tests__/house-location-outputs.test.ts · dirigent:spec/145 T10 · dirigent:spec/145 T3 · prace/1127-app-145-vypraveni-poloha Výsledek · T10: app:51223455 src/house-privacy.ts houseOutputFilter (locationBy manual|output, HouseOutputChoice.location; „Not personal data“), src/settings.ts isOutputHouseLocation/setOutputHouseLocation (výchozí !== false), index.html output-house-location-setting, src/ui/book-ui.ts sw houseMaps outputHouseLocation.housesSwitch/housesSwitchHint (bookHouseMapsState shown; stránky: housesWithLocation u domů jako stránky; opts.houseMaps z book-memory, jinak isOutputHouseLocation), src/ui/gift-tree-ui.ts gift-house-location (jen dům s location a bez hideLocation, dataSwitchHint, giftRestart → Nastavení), src/gift-memory.ts houseLocations, src/ui/encryption-ui.ts setupExportHouseLocation (jen html, ne rychlý export; vždy z Nastavení), src/ui/house-page-ui.ts showHouseSaveDialog house-location · app:6ec8204e src/gift-package.ts houseShots (stránky a kniha daru, ne při houseLocations false; kniha houseMaps podle přepínače balíčku), src/ui/gift-tree-ui.ts giftHouseShots (vrstvy z houseStatus), src/book-css.ts (Otevřít jinde jen na obrazovce) · app:4c403da2 · src/house-map.ts HOUSE_SHOT_SWITCH_MAX 8, src/house-page-css.ts .hmap-sw (:has, bez skriptu) · strings.ts outputHouseLocation.*, houses.page.map.outShown, houses.hiddenSummary, book.houseChapterProtected · CHANGELOG.cs.md 3.33.0 -->

<a id="S10.3.5"></a>
### S10.3.5 Portret domu

Strona domu ma u góry kwadratowy portret domu, wycięty jak portret osoby ([A12](A12-portrait-and-couple-photo.md)).
Pod nim są autor, licencja i odnośnik do pierwotnego źródła („Źródło: commons.wikimedia.org ↗”). Kliknięcie go
powiększa; w powiększeniu można przełączyć **Portret · Całe zdjęcie**.

| Skąd jest portret | Co oferuje wybór **Portret domu** |
|---|---|
| **Zdjęcia domu z badań** | zdjęcia domu zapisane w badaniu ([S10.7.2](#S10.7.2)) i obrazy wyglądu, które da się wczytać; gdy badanie nie działa, tylko ich liczba |
| **Materiały domu** | zdjęcia z materiałów domu, najnowsze najpierw; to samo zdjęcie raz |
| **Z komputera…** (na urządzeniu dotykowym **Z tego urządzenia…**) | własne zdjęcie; z **Także do badania jako materiał domu** całe zdjęcie trafia też do badania |

- **Kadr:** kwadrat w edytorze z podglądem wiersza **Lista domów**, strony domu i stron rodziny. Małe zdjęcie:
  „Zdjęcie jest małe, portret może być nieostry.” Dom, który ma już portret: „Dom ma już portret. Gotowe go zastąpi;
  można to cofnąć.” Zapisanie, nowy kadr i usunięcie to każdorazowo jeden krok wstecz.
- **Portret automatyczny:** gdy badanie zapisze zdjęcie domu, aplikacja sama wytnie z niego portret („Wycięty
  automatycznie ze zdjęcia domu w badaniach.”); po jednym, najwyżej pięć na minutę, nie w drzewie, którego nie można
  zmieniać. Portret wybrany ręcznie ma zawsze pierwszeństwo.
- **Tylko odnośnik:** dom, przy którym badanie zna tylko stronę zdjęcia, ma **Przejmij zdjęcie domu**: zadanie badania
  pobierze zdjęcie ([S10.7.2](#S10.7.2)). Zdjęcie miejscowości ani strona internetowa nie mogą być portretem.
- **Okno Domy:** kolumna z małym portretem, tylko gdy ma go co najmniej jeden dom listy; domek przy numerze oznacza
  teraz zdjęcie domu zapisane w badaniu („Zdjęcie domu w badaniach”), tylko przy domu bez portretu.
- **Wyniki:** zapisana strona domu ma portret zawsze (wbudowany w plik). Strony rodziny, prezent i rozdział **Domy**
  księgi (pod nagłówkiem domu, z autorem, licencją i źródłem w podpisie) kierują się ustawieniem zdjęć. Zdjęcie domu
  zapisane w badaniu trafia do wyników najwyżej w 800 px i tylko przy włączonym **Zdjęcia z internetu w wynikach**
  ([S10.7.1](#S10.7.1)); inaczej podpis z odnośnikiem.
- **Granice:**
  - wersja danych 31: starsza aplikacja otworzy drzewo z portretem domu tylko do odczytu;
  - telefon i inne urządzenia przez bramkę: tylko **Z tego urządzenia…**;
  - przejęcie zdjęcia wymaga badania 1.44.0 lub nowszego.
- **Obsługa:** strona domu: **Dodaj portret domu…** (gdy jest z czego), **⋯** › **Dodaj portret domu…**, **Zmień
  portret domu…**, **Edytuj kadr portretu**, **Usuń portret**, **Przejmij zdjęcie domu**, **Wyszukaj portret
  domu** ([S10.3.6](#S10.3.6)).
- **Obowiązuje od:** aplikacja 3.39.0 (przejęcie zdjęcia badanie 1.44.0)
- **Od aplikacji 3.40.0:** pod portretem stoi **Galeria domów ›**, a dymek domu na mapie pokazuje portret jako pasek
  pod nagłówkiem ([S10.2.3](#S10.2.3)). Nowy portret domu zapisuje się z tyloma pikselami, ile wycinek obejmuje
  w źródle, najwyżej 1200 i najmniej 256 (portret osoby zostaje 256 px), więc powiększenie pokazuje go ostro.
- **Od aplikacji 3.44.0:**
  - **Obraz z badania:** dom bez portretu pokazuje obraz domu z badania, także w drzewie śledzonym na żywo. Jest tylko
    pokazywany: nie zapisuje się w drzewie i nie trafia do druku ani wyników. Po ręcznym usunięciu portretu się nie
    pokazuje;
  - **Widok z góry obok zrzutu z ulicy:** gdy zrzut z ulicy zastąpi portret, którym był widok z góry, widok zostaje
    pod portretem jako mniejszy obraz **Widok z góry** ze źródłem, także w zapisanej stronie domu i po ponownym
    otwarciu. Kliknięcie go powiększa. Po usunięciu zrzutu znów jest portretem;
  - **Na wszystkich urządzeniach** portret wybrany ręcznie jest taki sam ([S10.3.12](#S10.3.12)).

<!-- zdroj 3.44.0: app:a24d0a9c4, d85391a6d src/ui/house-portrait-ui.ts housePortraitAfterPick, housePortraitAfterRemove · house-page.ts topViewHtml · dirigent:spec/145 T38 -->
<!-- zdroj 3.40.0: app:7d76b417 src/photo.ts (HOUSE_PORTRAIT_MAX_SIDE 1200, PHOTO_SIZE 256 nejméně, bez zvětšení), src/ui/portrait-editor.ts, src/houses-gallery.ts (zvětšení: portrét od 512 px sám) · src/__tests__/house-portrait-size.test.ts · CHANGELOG.cs.md 3.40.0 Drobné opravy -->
<!-- zdroj: app:e6b1954a (verze dat 31, portrét, zdroj, vlastní fotka, automatický portrét, POST /houses/picture) · 267b716d src/ui/portrait-picker-ui.ts, portrait-editor.ts, house-portrait-ui.ts (jeden krok zpět) · a6078140 hlavička, zvětšení, automatické portréty (po jednom, nejvýš 5 za minutu, ne ve stromu, který nejde měnit) · 5eb616d9 seznam Domy · 0ce14a33 výstupy (800 px, náhled 512, Fotky z webu ve výstupech) · d9352eb2 · strings.ts houses.portrait.*, portrait.fromComputer, fromDevice · CHANGELOG.cs.md 3.39.0 „Portrét domu“ · dirigent:spec/145 T14 -->

<a id="S10.3.6"></a>
### S10.3.6 Wyszukaj portret domu

Dom bez portretu może dostać od badania zadanie, które szuka tylko zdjęcia domu: co badanie przeszukuje i w jakiej
kolejności, mówi [S10.7.3](#S10.7.3). Zadanie trafia na początek kolejki badania, dla każdego domu jedno. Dom bez
znanego położenia dostaje najpierw zadanie położenia, jedno dla domów miejscowości; wyszukiwanie zdjęcia na nie czeka
([S10.6.3](#S10.6.3)).

- **Jeden dom:** **⋯** strony domu › **Wyszukaj portret domu** (z oznaczeniem AI). Komunikat „Wyszukiwanie portretu
  domu jest w kolejce.”; w sekcji **Wygląd domu** stoi potem „Wyszukiwanie portretu w kolejce.” albo „Wyszukiwanie
  portretu trwa.”.
- **Miejscowość:** okno **Domy** › **⋯** przy nazwie miejscowości › **Wyszukaj portrety** (z oznaczeniem AI). Bierze
  wszystkie domy miejscowości bez portretu, także te, które ukrywa filtr okna. Przed wysłaniem pyta („Wyszukaj
  portrety · <miejscowość>”: „N domów bez portretu. Dla każdego domu jedno zadanie na początek kolejki badania.”,
  z szacunkiem pracy agenta), a **Wyszukaj** wysyła jedno żądanie. Komunikat „Wyszukiwanie portretu w kolejce: N
  domów.”. Miejscowość, której domy wszystkie mają portret, **⋯** nie ma.
- **Punkt domu:** **Wyszukaj portret domu**, **Wyszukaj portrety** i **Utwórz zadanie ręczne: zrzut z panoramy**
  wysyłają tylko punkt, który domowi dał człowiek. Badanie według niego szuka, do domu go nie zapisuje; dom z takim
  punktem zadania położenia nie dostaje. Punktu badania (z jakąkolwiek pewnością) się nie wysyła: badanie zna go samo.
  Dom, którego punkt jest tylko przypuszczeniem badania, dostaje więc najpierw zadanie położenia
  ([S10.6.3](#S10.6.3)). Bez punktu od człowieka żądanie idzie bez punktu.
- **Nie znaleziono portretu:** zadanie skończyło się bez zdjęcia i dom nie ma portretu. W sekcji **Wygląd domu**
  (także przy domu, o którym badanie nie ma jeszcze nic innego) stoi „Nie znaleziono portretu: <co agent
  przejrzał>.” a pod tym:
  - **Panorama przy domu**: odnośniki **Street View** i **Mapy.com** przy punkcie domu (Mapy.com otwiera mapę przy
    domu, panoramę włącza się tam); dom bez punktu ma tylko **Mapa miejscowości** na Mapy.com; bez punktu domu
    i miejscowości żadnego odnośnika. To tylko odnośniki: ani aplikacja, ani badanie nic z tych serwisów nie pobierają;
  - **Wklej zrzut ze schowka**: zrzut ekranu, który człowiek zrobił w panoramie, otwiera się w edytorze kadru portretu
    ([S10.3.5](#S10.3.5)). Gdy w schowku nie ma obrazu (albo przeglądarka nie daje do niego dostępu): „W schowku nie
    ma obrazu. Można wybrać plik z obrazem.” i wybór pliku. Zrzut zapisuje się tylko w drzewie (bez **Także do badania
    jako materiał domu**) jako obraz do użytku prywatnego ([S10.7.4](#S10.7.4)); źródłem jest odnośnik panoramy
    otwarty ostatnio przy tym domu (inaczej Street View), autor „Google Street View” albo „Mapy.com”. Komunikat „Zrzut
    z panoramy zapisany jako portret domu.”; badanie, które zna zadania ręczne, samo zamknie potem zadanie ręczne
    domu;
  - **Utwórz zadanie ręczne: zrzut z panoramy**.
- **Zadanie ręczne: zrzut z panoramy:** czekające zadanie tylko dla człowieka, z odnośnikiem do panoramy przy punkcie
  domu (bez punktu wyszukiwanie miejscowości i numeru na mapie) ([R6](R6-awaiting-action.md)). `strom run` nigdy go
  nie weźmie, żaden agent go nie obudzi, nic się nie pobiera: serwisy panoram ulic nie pozwalają pobierać zdjęć żadnym
  narzędziem. Przy domu żyje jedno. Komunikat „Zadanie ręczne utworzone.”, dla miejscowości „Utworzone zadania
  ręczne: N.” albo „Nie utworzono żadnego zadania ręcznego.”. Badanie samo go nie zakłada: powstaje tylko na słowo
  człowieka.
- **Podpis portretu:** wycinek z mapy ma „Widok z mapy · ČÚZK – on-line · CC BY 4.0”, obraz do użytku prywatnego
  „<autor> · licencja nieznana · użytek prywatny”. Tak samo przy obrazach w sekcji **Wygląd domu**.
- **Granice:**
  - **Wyszukaj portret domu** i **Wyszukaj portrety** tylko z badaniem, w którym pracuje agent (nie Archiwum Strom),
    tylko w drzewie, które można zmieniać, tylko przy domu bez portretu i bez trwającego wyszukiwania;
  - **Utwórz zadanie ręczne…** tylko w drzewie, które można zmieniać, i przy domu bez portretu; **Wklej zrzut ze
    schowka** tylko w drzewie, które można zmieniać;
  - ze starszym badaniem tych pozycji nie ma.
- **Obsługa:** aplikacja: strona domu › **⋯** › **Wyszukaj portret domu**, **Utwórz zadanie ręczne: zrzut
  z panoramy**; **Domy** › **⋯** przy miejscowości › **Wyszukaj portrety**, **Utwórz zadania ręczne: zrzuty
  z panoramy**; terminal: `strom house picture <dom> --find`, `strom house picture --find --town <miejscowość>`,
  `strom house manual <dom> --panorama` (`--done`: zrzut wstawiony, zadanie się zamyka).
- **Obowiązuje od:** aplikacja 3.39.0, badanie 1.44.0
- **Od aplikacji 3.44.0:** odnośniki do panoramy i mapy są przy domu także w drzewie śledzonym na żywo i w drzewie,
  którego nie można zmieniać. Przy śledzonym stoi: „Drzewo jest śledzone na żywo i jest tylko do odczytu. Zrzut można
  wkleić po zakończeniu śledzenia.” Z badaniem 1.49.0 zrzut nie zostaje tylko w drzewie: trafia na własne urządzenia
  tego samego badania ([S10.3.12](#S10.3.12)).

<!-- zdroj 3.44.0: app:d85391a6d streetFollowed · app:3ffef0473 · research:b3693090 -->
<!-- zdroj: app:849ade8b src/ui/house-page-ui.ts housePageFindOffered (house.findPicture, upravitelný, bez portrétu, bez hledání), housePageManualOffered (house.manualTask), houseLookFind (stav z lookState.find, actionsHtml paste-panorama, manual-task) · src/house-page.ts portraitFindHtml (pictureSearch.found false a bez portrétu; notFoundWhy; Panorama u domu, data-pano), portraitFindSection (sekce look i bez jiných výsledků), housePanoramaLinks (streetview, mapy u bodu; bez bodu Mapa obce na Mapy.com; nic se nestahuje), houseShownPoint, housePortraitCredit (Pohled z mapy, licence neznámá · soukromé použití) · src/ui/house-portrait-ui.ts askHousePortraitFind (refs + points, findQueuedToast / findTownToast), askHouseManualTask (manualToast, manualNone), pasteHousePanorama (clipboardImage, pasteNone + výběr souboru, treeOnly, private, credit Google Street View / Mapy.com, manual done) · src/ui/houses-ui.ts houseTownMenuItems (most, ne housesReadOnly, ne prohlížení, domy bez portrétu všechny), askTownPortraitFind (findTownBody, odhad estimate.perPicture, findTownStart) · app:5b402529 (id výzkumu A… s body) · strings.ts houses.portrait.find* , notFound*, panorama*, mapyNote, paste*, manual*, mapView, privateUse · research:e859671f src/core/live.ts AGENT_FEATURES house.findPicture (ne house.manualTask) · strom help house picture, house manual · cs.json house.panorama.why · app:20d47d21 src/house-page.ts housePersonPoint · src/ui/house-portrait-ui.ts houseTaskRefs (jen bod člověka, pro askHousePortraitFind i askHouseManualTask) · dirigent:spec/145 T15, T17 -->

<a id="S10.3.7"></a>
### S10.3.7 Źródła przy właścicielach i mieszkańcach

Wiersz właściciela lub mieszkańca ze źródłem ma za imieniem numery swoich źródeł. Numer prowadzi do źródła w części
**Źródła i materiały**; tekstu źródła nie ma w tabeli.

- **Numery:** źródła w **Źródła i materiały** mają numery 1…n w kolejności listy. Jedno źródło ma na całej stronie
  jeden numer, także gdy wiersze cytują je z różnymi stronami. Wynik numeruje to, co pokazuje; wiersz, który
  pomija, nie przesuwa żadnego numeru.
- **Kliknięcie w aplikacji:** kliknięcie numeru przewija do źródła, wyróżnia je na 1,6 s i wstawia do źródła **↩ Wróć
  do wiersza**, które prowadzi z powrotem do wiersza (do jego numeru).
- **W wynikach** (zapisana strona domu, prezent, strony rodu) numer jest odnośnikiem do źródła na tej samej stronie,
  które po kliknięciu się wyróżnia.
- **Granice:**
  - wiersz bez źródła nie ma numeru ani znacznika;
  - księga nie ma numerów strony domu: źródła właścicieli i mieszkańców pozostają numerowanymi przypisami rozdziału
    **Domy** ([S10.10](#S10.10)).
- **Obsługa:** aplikacja: strona domu → **Właściciele i mieszkańcy** → numer przy wierszu; **↩ Wróć do wiersza**.
- **Obowiązuje od:** aplikacja 3.40.0

<!-- zdroj: app:b3ad421c src/house-page.ts sourceNumbers (1…n v pořadí seznamu, jeden pramen jedno číslo, po filtru výstupu), citeMarksHtml (odkaz #hp-src-N s názvem pramene, řádky hp-row-<id>), src/ui/house-page-ui.ts (posun, is-flash 1600 ms, citeBack, zpět na číslo; uložená stránka :target), src/book-houses.ts (kniha bez čísel stránky, notes.cite) · app:5e2eb47f strings.ts houses.page.citeBack (↩ U+FE0E) · e2e/house-family-window.spec.ts · dirigent:spec/145 T33 (rozhodnutí 20. 12.) -->

<a id="S10.3.8"></a>
### S10.3.8 Może rodzina spoza drzewa

Właściciel lub mieszkaniec domu, którego nie ma w drzewie, może należeć do rodziny kogoś z drzewa. Badanie zapisuje
to jako hipotezę ([S10.6.6](#S10.6.6)), a aplikacja pokazuje ją przy wierszu jako **może rodzina**. Zawsze decyduje
człowiek; ani badanie, ani agent nikogo nie dodaje do drzewa.

- **Etykieta przy imieniu:** imię spoza drzewa jest przyciskiem z etykietą **· może rodzina ›** (hipoteza jest
  otwarta, a badanie nie zaproponowało jej odrzucenia), w przeciwnym razie **· spoza drzewa ›**. Obok nagłówka
  **Mieszkańcy** stoi liczba („2 możliwi krewni poza drzewem”). Kliknięcie otwiera szczegóły pod wierszem, Esc je
  zamyka.
- **Szczegóły wiersza:**
  - **Źródła** wiersza z numerami ([S10.3.7](#S10.3.7));
  - **Badanie**: relacja jako słowo według płci wiersza („siostra”, „brat”; przy nieznanej płci ogólnie), pewność
    (**pewność wysoka**, **pewność średnia**, **przypuszczenie**), **do** <osoba z drzewa>, **na podstawie:** dalsze
    źródła hipotezy i uzasadnienie badania. Źródło jest numerem z listy, w przeciwnym razie swoją nazwą, nigdy
    wewnętrznym oznaczeniem badania. Gdy osoby hipotezy nie ma już w drzewie: „osoby, której dotyczy hipoteza, nie
    ma już w drzewie”;
  - **Dalsze badanie**: **nie przeprowadzono**, **w kolejce**, **w badaniu**, **czeka na odpowiedź** (z
    **Odpowiedz**) albo gotowe z wynikiem **pewność wzrosła**, **pewność spadła**, **obalono**; przy obalonej
    „badanie proponuje odrzucić”;
  - odrzucona hipoteza to jeden stonowany wiersz „»może rodzina« odrzucono”.
- **Działania w szczegółach:**
  - **Zbadaj dalej** (oznaczenie AI): dalsze badanie hipotezy jako zadanie na wierzchu kolejki badania („Dalsze
    badanie jest w kolejce badania.”); tylko dopóki dalszego badania nie przeprowadzono, i z agentem badania;
  - **Dodaj do drzewa…**: okno poniżej; także przy wierszu spoza drzewa bez hipotezy;
  - **To osoba z drzewa…**: wiersz to ktoś, kto już jest w drzewie ([S10.3.10](#S10.3.10));
  - **Odrzuć**: wiersz od razu pokazuje „»może rodzina« odrzucono” i komunikat z **Cofnij**; do badania odrzucenie
    trafia (badanie porzuca hipotezę), gdy komunikat zniknie. Gdy badanie je odmówi, wiersz wraca z przyczyną;
  - **Pokaż w „Co wie badanie” ›**: hipoteza przy osobie z drzewa ([S3.5](S3-what-the-research-knows.md#S3.5)).
- **Odrzucenie i parowanie:** **Odrzuć** jest tylko przy badaniu, które rozstrzyga w aplikacji
  ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3)). Strona niesparowana z badaniem ma zamiast tego pole na kod
  z okna **Strom** i **Sparuj i wyślij**, z tymi samymi tekstami i krokami co karta hipotezy
  ([R5.6.2](R5-conflicts.md#R5.6.2)). Gdy parowanie przy wysyłaniu już nie obowiązuje, wiersz jest znów **może
  rodzina**, a strona mówi „Parowanie z badaniem już nie obowiązuje; rozstrzygnięcie nie zostało wysłane.”
- **Dodaj do drzewa** (okno jak przy dodawaniu krewnego): imię i nazwisko z wiersza (dokładnie dwa słowa są
  dzielone, w przeciwnym razie wszystko jest imieniem), „z badania domu …”, płeć szacowana z imienia, **Miejsce
  zamieszkania w domu** **Od**–**Do** z wiersza; **Relacja z osobą z drzewa**: **Osoba z drzewa** (najpierw osoba
  hipotezy, potem właściciele i mieszkańcy z drzewa) i **Relacja** (ojciec / matka tylko na wolne miejsce, syn /
  córka, brat / siostra, partner / partnerka albo „bez relacji, tylko dom”), wstępnie wybrana według hipotezy;
  „krewny” niczego wstępnie nie wybiera. Rodzeństwo osoby bez rodziców: „… nie ma w drzewie rodziców: oboje dostaną
  wspólnych nieznanych rodziców, jak przy „Dodaj rodzeństwo”.” **Zostanie dołączone**: źródła wiersza jako cytaty
  miejsca zamieszkania (źródło, którego drzewo nie ma, jako kopia zapisu), źródła hipotezy i wiersz miejsca
  zamieszkania.
  - Kontrola duplikatów jak przy dodawaniu krewnego. Osoba, relacja, miejsce zamieszkania w domu i powiązanie
    wiersza to jeden krok **Cofnij**. Komunikat „Jan Horák jest w drzewie.” z **Otwórz osobę**.
  - Wiersz jest od razu osobą drzewa na stronie i we wszystkich wynikach. Do badania powiązanie trafia, gdy osoba
    ma numer badania (po wysłaniu drzewa); badanie rozstrzyga wtedy otwartą hipotezę jako słowo człowieka: należy do
    rodziny, albo przy „bez relacji, tylko dom” nie.
- **Znajdź rodzinę poza drzewem** w ⋯ domu (strona domu i wiersz w oknie **Domy**), oznaczenie AI, drugi wiersz
  „z zapisanych mieszkańców i właścicieli; znalezione sprawdzi w księgach metrykalnych”: badanie od razu przechodzi
  zapisanych właścicieli i mieszkańców domu ([S10.6.6](#S10.6.6)), zakłada hipotezy i dalsze badanie. Komunikat
  „Znaleziono „może rodzina”: 2 wiersze.” albo „Rodzina poza drzewem: nic nowego.” To drugie aplikacja pamięta na
  tym urządzeniu dla drzewa i domu: za stanem domu stoi „rodzina poza drzewem: nic nowego (<dzień>)”, a pozycja
  znika, dopóki nie przybędzie nowy wiersz spoza drzewa. Do danych drzewa ani do wyników to nie trafia.
- **Znajdź rodzinę poza drzewem (N)…** w ⋯ miejscowości i w ⋯ na pasku ([S10.2.5](#S10.2.5)): okno z podglądem
  „Badanie przejrzy zapisanych mieszkańców i właścicieli N domów w M miejscowościach i dla osób spoza drzewa o tym
  samym nazwisku założy „może rodzina”.”, zaznaczone **Także dalsze badanie w księgach metrykalnych** („agent badania
  sprawdzi znalezioną możliwą rodzinę; bez tego tylko hipotezy, bez AI”), czas dalszych badań i **Pominięte:** („brak
  mieszkańców spoza drzewa”, „dom nie jest jeszcze zbadany”). **Znajdź**; komunikat „Znaleziono „może rodzina”: 3
  domy.” Bez dalszego badania nic nie jest szukane w archiwach i nie zaczyna się żadna sesja.
- **Granice:**
  - **Znajdź rodzinę poza drzewem** przy domu tylko przy zbadanym domu z wierszem spoza drzewa bez hipotezy, który
    nie sięga w mniej więcej ostatnie 100 lat;
  - działania tylko w drzewie, które można zmieniać, poza trybem przeglądania i tylko z badaniem, które je umie;
    **Zbadaj dalej** i wyszukiwanie z dalszym badaniem tylko z agentem badania, **Dodaj do drzewa…** także bez niego;
  - wiersza z ostatnich 100 lat badanie dalej nie bada: „Wiersz pochodzi z ostatnich 100 lat; badanie nie bada jego
    rodziny.”; rozstrzygniętej hipotezy też nie: „Badanie już rozstrzygnęło tę hipotezę.”;
  - wyniki (zapisana strona domu, prezent, strony rodu, księga) nie mają etykiety, szczegółów ani hipotez; imię spoza
    drzewa jest w nich kursywą ([S10.3.2](#S10.3.2)).
- **Obsługa:** aplikacja: strona domu → **Właściciele i mieszkańcy** → imię z etykietą → **Zbadaj dalej**, **Dodaj
  do drzewa…**, **Odrzuć**; ⋯ domu → **Znajdź rodzinę poza drzewem**; ⋯ miejscowości i ⋯ na pasku okna **Domy** →
  **Znajdź rodzinę poza drzewem (N)…**. Terminal: [S10.6.6](#S10.6.6).
- **Obowiązuje od:** aplikacja 3.40.0, badanie 1.45.0

<!-- zdroj: app:4090dfee src/house-bridge.ts houseFamily, houseFamilyCount, requestHouseFamilyCheck ({house, hypothesis, check: true}), requestHouseFamilyFind (check false), linkHouseResident (404 house.person.unknown), features house.family, house.familyCheck, house.familyFind, house.residentLink, značky RESEARCH_BRIDGE_MARKS · app:d70c18df src/house-page.ts personRow, houseRowDetailHtml, familyCheckHtml (houses.st.*), familyOpenCount, src/ui/house-page-ui.ts (canAct canEdit, agent, link, reject jen here|device|pair) · app:bc3c7cb8 familyRelWord (pohlaví řádku), familyTextHtml (číslo pramene, bez S…/P…), zamítnutá jedním řádkem · app:1481d7dd houseFamilyPairHtml, pairLost · app:d27ebd82 src/ui/house-add-ui.ts (Přidat do stromu, rozdělení jména, odhad pohlaví, links[rowId], applyRelation, jeden krok Zpět, odeslání po čísle výzkumu), app:391aecf4 toast · app:bca03c74 src/ui/house-page-ui.ts, src/ui/houses-ui.ts (Najít rodinu mimo strom: house.familyFind, agent, canEdit, ne prohlížení; strom.houseFamilyNothing.{treeId}; HouseManyAsk family, I dovýzkum v matrikách → check false) · strings.ts houses.page.maybeFamily, familySummary, dt.*, familyRel, certainty, toPerson, basedOn, check.*, rejected, personGone, act.*; houses.add.*, familyFind, familyFindNote, familyNothing, familyNothingToast, familyFound, familyCheckToast, errFamilyDone, errFamilyRecent; houses.many.familyN, body family, familyCheck, familyCheckHint, familyPlain, reason.house.family.* · research:6d9adcdb src/core/housefamily.ts familyOut, familyLink (rozhodnutí jako uživatel, none → B), src/core/live.ts POST /houses/family, /houses/resident · research:7770f13a (texty bez čísel výzkumu) · CHANGELOG.cs.md 3.40.0 „Kdo dům držel a kdo v něm žil“ · dirigent:spec/145 T34 -->

<a id="S10.3.9"></a>
### S10.3.9 Zbadano od–do: historia dalej na żądanie

Badanie domu przechodzi tylko czas rodziny w domu ([S10.6.5](#S10.6.5)). Pod tabelą **Właściciele** strona mówi,
jakie lata przeszło („Zbadano 1820–1910”), i proponuje iść dalej.

- **Zdanie pod Właścicielami:** **Zbadano <od>–<do>**, ewentualnie z „wcześniej nic nie znaleziono”, „później nic
  nie znaleziono” albo „ani wcześniej, ani później nic nie znaleziono”; w trakcie poszerzania „poszerza się
  w przeszłość”, „poszerza się w przyszłość”, „poszerza się w obie strony” albo **czeka na odpowiedź**.
- **Dalej w przeszłość** / **Dalej w przyszłość** (oznaczenie AI) obok zdania: zadanie, które przesuwa historię
  o jednego właściciela dalej, trafia na wierzch kolejki („Poszerzenie historii domu 12, Lhota w przeszłość jest
  w kolejce badania.”). Tylko po stronie, gdzie jeszcze coś może być, i gdy historia akurat nie jest poszerzana. To
  samo jest w ⋯ domu z drugim wierszem „o jednego właściciela przed 1820” / „o jednego właściciela po 1910”.
- **Poszerz historię domów (N)…** w ⋯ miejscowości i w ⋯ na pasku ([S10.2.5](#S10.2.5)): okno z podglądem „Badanie
  poszerzy historię N domów w M miejscowościach o jednego właściciela poza zbadany okres; tego, co już przejrzano,
  nie przegląda ponownie.”, **W przeszłość** (zaznaczone, „przed pierwszego zbadanego właściciela”) i **W przyszłość**
  („po ostatnim zbadanym właścicielu”); bez kierunku **Poszerz** nie da się nacisnąć. **Pominięte:** „dom nie jest
  jeszcze zbadany”, „dalej nie ma czego szukać”.
- **Granice:**
  - zdanie jest tylko przy domu ze zbadaną historią i tylko w aplikacji; wyniki nie mają ani jego, ani działań,
    pokazują tylko to, co znaleziono;
  - przed pierwszym właścicielem nie ma luki „nieustalone”: wcześniej nie szukano;
  - działania tylko w drzewie, które można zmieniać, z badaniem, które je umie, i z jego agentem. Odmowy badania:
    „Historia domu nie jest jeszcze zbadana.”, „W tym kierunku nie ma już czego szukać.”
- **Obsługa:** aplikacja: strona domu → **Właściciele** → **Dalej w przeszłość**, **Dalej w przyszłość**; ⋯ domu;
  ⋯ miejscowości i ⋯ na pasku okna **Domy** → **Poszerz historię domów (N)…**. Terminal: `strom house extend`
  ([S10.6.5](#S10.6.5)).
- **Obowiązuje od:** aplikacja 3.40.0, badanie 1.45.0

<!-- zdroj: app:4090dfee src/house-bridge.ts houseWindow (from, to, past|future more|none, extending dir, queued|running|waiting), requestHouseExtend · app:d70c18df src/house-page.ts houseWindowHtml (edgePast/Future/Both, extending, st.waiting, Dál jen more a bez extending; canExtend = canEdit && house.extend && agent), holdersTable (žádné nezjištěno před prvním) · app:bca03c74 ⋯ domu extend-past|extend-future (extendNotePast/Future), HouseManyAsk extend (past zaškrtnuté, both, bez směru disabled), extendToast · strings.ts houses.page.window, extendPast, extendFuture, edge*, extending.*; houses.extendToast, extendNote*, errUnresearched, errWindowNone; houses.many.extendN, body extend, past, pastHint, future, futureHint, reason.house.unresearched, house.window.none · research:e4bb1e2b src/core/housewindow.ts houseWindowView, src/core/live.ts POST /houses/extend (top výchozí true) · research:6350b5f1 status waiting · dirigent:spec/145 T35 -->

<a id="S10.3.10"></a>
### S10.3.10 Wiersz domu to osoba z drzewa

Właściciel lub mieszkaniec, który już jest w drzewie, zostaje powiązany z tą osobą i nie jest możliwą rodziną. Pewną
zgodność badanie wiąże samo ([S10.6.7](#S10.6.7)), pozostałe człowiek; jego decyzji badanie nigdy nie nadpisuje.
Kto pasuje tylko imieniem i nazwiskiem, miejscowością i latami, jest jedynie w propozycjach.

- **To osoba z drzewa…** w szczegółach wiersza spoza drzewa ([S10.3.8](#S10.3.8)), z „może rodzina” i bez. Okno
  **Powiąż z osobą z drzewa**:
  - **Propozycje badania**: najwyżej 5 osób o tym samym imieniu i nazwisku, najbardziej prawdopodobna pierwsza, każda
    z powodem „zgodność:” (imię i nazwisko, małżonek, dane w tym domu, dane w tej samej miejscowości, lata życia). Nikt
    nie jest wybrany z góry. Bez propozycji sekcji nie ma;
  - **Inna osoba z drzewa**: wyszukiwanie wśród osób, które badanie zna; „Osoby, których badanie jeszcze nie ma, można
    wybrać po wysłaniu drzewa.”;
  - **Powiąż**: powiązanie od razu trafia do badania. „Powiązany zostanie tylko wiersz domu; przy osobie nic nie
    zostanie zapisane.”, a więc także miejsce zamieszkania nie.
- **Powiązany wiersz:** imię i nazwisko to dane osoby z drzewa i odnośnik do niej, obok stoi **· powiązane ›**. „Może
  rodzina” i jej działania znikają, a hipoteza zostaje odłożona, nie rozstrzygnięta. Kliknięcie etykiety otwiera
  szczegóły: **Źródła** i **Powiązanie**, czyli kto powiązał (**powiązane przez badanie**, **powiązane ręcznie**)
  i kiedy, przy badaniu zgodność, oraz imię i nazwisko „w zapisie”.
- **Usuń powiązanie** w tych samych szczegółach działa przy każdym powiązanym wierszu, także powiązanym przez badanie,
  przez agenta albo przez **Dodaj do drzewa…**. Wiersz jest znów spoza drzewa, a odłożona hipoteza znów się otwiera.
  Osoba, jej miejsce zamieszkania i źródła zostają w drzewie.
- **Znajdź rodzinę poza drzewem** ([S10.3.8](#S10.3.8)) też wiąże pewne zgodności: „Powiązano z osobami z drzewa:
  2 wiersze.”; podgląd dla wielu domów mówi „Wiersze, które badanie samo powiąże z osobami z drzewa: 2.”
- **Granice:**
  - tylko z badaniem, które umie wiązać; powiązanie i jego usunięcie tylko w drzewie, które można zmieniać, poza trybem
    przeglądania; agent nie jest do tego potrzebny;
  - gdy agent albo człowiek powiązał wiersz z inną osobą, najpierw trzeba usunąć to powiązanie;
  - wyniki nie mają etykiety **powiązane** ani szczegółów; powiązany wiersz jest w nich osobą drzewa.
- **Obsługa:** aplikacja: strona domu → **Właściciele i mieszkańcy** → imię spoza drzewa → **To osoba z drzewa…**;
  **powiązane ›** → **Usuń powiązanie**. Terminal: [S10.6.7](#S10.6.7).
- **Obowiązuje od:** aplikacja 3.40.0, badanie 1.45.0

<!-- zdroj: app:626f5407 src/house-page.ts linkedMarkHtml (ne ve výstupu), linkedRowDetailHtml (dt.link, linkBy, linkMatch, linkRecord), houseRowDetailHtml (family-same), src/ui/house-same-ui.ts showHouseSameDialog (candidates, nikdo předem, PersonPicker jen personResearchRef), linkHouseRowSame, unlinkHouseRow (i links[řádek] stromu; osoba, bydliště a prameny zůstanou), src/ui/house-page-ui.ts familyLinked, src/ui/houses-ui.ts familyLinks · strings.ts houses.same.*, houses.page.act.same, unlink, linked, linkBy, linkWhy · research:176cc69d src/core/housepeople.ts CANDIDATES_MAX 5, sameLink (house.row.linked), unlinkItem; feature house.residentSame · dirigent:spec/145 T36 -->


<a id="S10.3.11"></a>
### S10.3.11 Sprzeczność z tym, co przejrzano, i ponowne czytanie

Gdy znalezisko pokazuje, że dom powinien być w źródle przejrzanym bez wyniku, agent zapisuje sprzeczność w **Czego nie
wiemy**: „… – sprzeczność z tym, co przejrzano bez wyniku: „…”. Mogło to zostać przeoczone; ponowne czytanie tylko na
życzenie człowieka.” Zadanie, pytanie ani czytanie samo z tego nie powstaje.

- **Przeczytaj ponownie…** przy sprzeczności otwiera okno:
  - **Źródło**: to, w którym nic nie znaleziono;
  - **Lata od** i **do**: wypełnione z góry; potrzebne są oba, pełne, pierwszy nie późniejszy niż drugi;
  - szacunek: 15 minut, dopóki badanie nie ma własnego pomiaru;
  - „Ponownie czytane jest tylko to źródło i tylko podane lata. Historia domu się nie zmienia; to, co się znajdzie,
    zostanie zapisane pod sprzecznością.”;
  - przycisk **Przeczytaj ponownie**, z oznaczeniem AI i bez terminala.
- **Jedno zadanie:** idzie na początek kolejki, a agent czyta w nim tylko dane źródło i lata; kolejnego zadania z niego
  nie zakłada. To samo czytanie nie powstanie drugi raz: „To czytanie jest już w kolejce badania.”
- **Stan** pod sprzecznością: „źródło będzie czytane ponownie: w kolejce badania”, „trwa ponowne czytanie źródła”,
  „ponowne czytanie czeka na odpowiedź”, „ponowne czytanie jest odłożone”.
- **Wynik** pod sprzecznością: „przeczytano ponownie <dzień>”, lata, **znaleziono** albo **nie znaleziono**, tekst,
  a przy znalezisku źródło. To, co przejrzano wcześniej, i sprzeczność zostają, jak były.
- **Rozstrzygnięte** zapisuje tylko człowiek, od razu i bez okna: „rozstrzygnięto <dzień>”. **Cofnij rozstrzygnięcie**
  otwiera sprzeczność ponownie.
- **Granice:**
  - ze starszym badaniem lub aplikacją sprzeczność jest tylko tekstem;
  - **Przeczytaj ponownie…** tylko tam, gdzie agent badania jest dozwolony; na innym urządzeniu według zgody na domy;
  - nie w Archiwum Stromu i nie przy szkielecie miejscowości;
  - zapisana strona domu, księga i Prezent mają tylko tekst sprzeczności.
- **Obsługa:** aplikacja: strona domu → **Czego nie wiemy** → **Przeczytaj ponownie…**, **Rozstrzygnięte**. Terminal:
  `strom house reread <dom> --item u… --from <rok> --to <rok>` (`--in-turn` w kolejności kolejki zamiast na początek),
  `--settled yes|no`.
- **Obowiązuje od:** aplikacja nowsza niż 3.42.0, badanie nowsze niż 1.47.0
- **Pilnuje kod:** jedno zadanie, jego źródło i lata, zamknięcie dopiero z wynikiem, uruchomienie i **Rozstrzygnięte**
  tylko przez człowieka.

<!-- zdroj: app:03b0e1dd, f825f1c2 src/strings.ts houses reread, rereadState, settle, unsettle · research:cdc73f52, 2fc51ef3, eb089ff6 src/core/housereread.ts, src/commands/house.ts, assets/method/house.md (house-reread) · dirigent:spec/208 -->


<a id="S10.3.12"></a>
### S10.3.12 Portret domu na wszystkich urządzeniach

Portret domu wybrany ręcznie jest taki sam na wszystkich urządzeniach tego samego badania, wraz z kadrem, źródłem,
autorem i widokiem z góry. To samo dotyczy jego usunięcia.

- **Dwa wybory:** obowiązuje późniejszy. Wybór, którego czas nie jest znany, nie zastępuje wyboru z innego urządzenia.
- **Wcześniejsze portrety:** wybór portretu proponuje grupę **Wcześniejsze portrety**, najwyżej 5 na dom. Wybrany
  z niej znów obowiązuje na wszystkich urządzeniach.
- **Granice:**
  - portret, który aplikacja wycięła sama, nie jest wysyłany: każde urządzenie znajduje go samo;
  - bez połączenia wybór zostaje wysłany, gdy badanie znów odpowie;
  - na urządzeniu, które otrzymało portret, nie jest to krok wstecz; przywrócić go można z grupy **Wcześniejsze
    portrety**;
  - portret prywatny trafia tylko na własne urządzenia tego samego badania i pozostaje oznaczony jako prywatny; do
    wyników dla innych nie trafia ([S10.7.4](#S10.7.4));
  - do innego badania portrety same nie trafiają.
- **Obsługa:** strona domu › **⋯** › **Zmień portret domu…** › **Wcześniejsze portrety**.
- **Obowiązuje od:** aplikacja 3.44.0, badanie 1.49.0

<!-- zdroj: app:3ffef0473, 89827f6a0 (společný portrét, dřívější portréty, soukromý) · research:b3693090, 24f0bffc house.portrait · strings.ts houses.portrait.groupEarlier · dirigent:spec/145 T38 -->

<a id="S10.4"></a>
## S10.4 Zbadać dom

Badanie można zamówić przy każdym domu drzewa, także przy domu poniżej progu ([S10.1](#S10.1)) i przy domu, którego
badanie jeszcze nie zna ([S10.4.2](#S10.4.2)), czy **Historia domów** ([S10.5](#S10.5)) jest włączona, czy nie.
Badanie domu ustali jego historię, położenie i wygląd ([S10.6](#S10.6)).

- **Stan domu** przy wierszu, na stronie, w dymku na mapie i w oknie **Miejsca**: **niezbadany**, **w kolejce**,
  **w badaniu**, **gotowe <dzień>**, **czeka na odpowiedź** (z **Odpowiedz**), **odłożone**, **własna kwerenda czeka
  na przejęcie**, **w kolejce: wygląd domu**; od aplikacji 3.40.0 także **jeszcze nieznany badaniu** (gdy tylko
  aplikacja wczyta listę domów badania) i **położenia nie znaleziono** ([S10.6.4](#S10.6.4)).
- **Główne działanie według stanu** (od aplikacji 3.40.0), każde ze stonowanym drugim wierszem:
  - niezbadany, odłożone i dom, którego badanie nie zna → **Zbadaj dom…** („historia, położenie i wygląd domu”);
  - w kolejce → **Zbadaj teraz** (tylko z włączoną Historią domów): zadanie domu idzie od razu na początek kolejki,
    bez okna; drugi wiersz „teraz 3. w kolejce”, gdy badanie poda kolejność;
  - gotowe → **Zbadaj ponownie…** („tylko nowe źródła”);
  - w badaniu, czeka na odpowiedź i własna kwerenda czeka na przejęcie → żadne.
  Do aplikacji 3.39.0 działania nazywały się **Ustal historię domu…**, **Na początek kolejki** i **Zleć ponownie…**.
- **Okno Zbadaj dom <numer>, <miejscowość>** (przy gotowym **Zbadaj ponownie dom …**): „Badanie ustali historię domu
  (księgi metrykalne, kroniki, mapy i inne dozwolone źródła), jego położenie i wygląd.”, przy zbadanym ponownie
  „Przeszukane źródła nie są przeszukiwane ponownie; tylko nowe i jeszcze nieprzeszukane.”; przy domu poniżej progu
  „Dom jest poniżej progu automatycznej Historii domów (2 pokolenia lub 30 lat); badanie nie weźmie go samo.”;
  szacunek; **Sąsiednie domy rodziny w miejscowości zostaną opracowane razem** (najwyżej 3 domy, wstępnie wybrane
  domy z historią); **Dołącz materiał… (opcjonalnie)**; **Na początek kolejki** (niżej); **Anuluj** / **Zbadaj**
  (**Zbadaj ponownie**). Potem „Dom 12 zostanie zbadany jako następny.”, albo bez początku kolejki „Dom 12 jest
  w kolejce badania.”
- **Na początek kolejki albo w kolejności** (aplikacja 3.40.0, badanie 1.45.0): pole wyboru **Na początek kolejki**
  („W przeciwnym razie w zwykłej kolejności.”) jest zaznaczone. Zaznaczone: zadanie domu idzie na początek kolejki.
  Niezaznaczone: zadanie poczeka, aż przyjdzie na nie kolej w kolejce. Pole wyboru jest tylko z włączoną Historią
  domów i z badaniem, które to umie; inaczej zamówiony dom idzie zawsze na początek, jak dotąd.
- **Miejsce w kolejce** (badanie 1.45.0): dom w kolejce niesie swoje miejsce w kolejce, w porządku, w jakim zadania
  bierze `strom run`; aplikacja pokazuje je przy **Zbadaj teraz**.
- **Szacunek:** mediana zmierzonych sesji domów w tym badaniu; dopóki nie są zmierzone co najmniej 3, to 30 minut na
  dom i 20 minut na szkielet miejscowości, a cena nie jest pokazywana.
- **Którędy to idzie:** z włączoną Historią domów zadanie idzie przez most, bez terminala („Zadanie trafi przez most
  do kolejki badania, bez okna terminala.”), z oznaczeniem AI. Z wyłączoną: „Historia domów jest w badaniu wyłączona:
  badanie zapyta w terminalu, pokaże szacunek i po „tak” od razu zbada dom.” ([S10.4.1](#S10.4.1)); działanie ma
  oznaczenie **AI + terminal** ([S4.5.1](S4-research-from-the-app.md#S4.5.1)). **Zbadaj teraz** idzie zawsze przez
  most.
- **W kolejce:** zadanie domu jest zamówione i nigdy nie jest odkładane. Szkielet miejscowości ([S10.5](#S10.5)), gdy
  miejscowość jeszcze go nie ma, idzie przed dom. Dom czeka na szkielet swojej miejscowości także po przesunięciu na
  początek. Żywe zadanie jest tylko przesuwane i dochodzą do niego sąsiedzi. Gotowy dom jest szukany ponownie tylko w
  nowych źródłach, z nowszym badaniem według zakresu (niżej).
- **Granice:**
  - tylko dom, w którym mieszkał ktoś z drzewa; miejscowość musi być miejscem badania, albo badanie doda ją razem
    z domem ([S10.4.2](#S10.4.2)); sąsiednie domy tylko z tej samej miejscowości;
  - sąsiedzi nie są proponowani przy domu w kolejce, w badaniu lub czekającym i przy zbadanym ponownie;
  - nie w Archiwum Strom ani przy badaniu, które czeka na agenta;
  - z wyłączoną Historią domów tylko tam, gdzie aplikacja umie otworzyć terminal badania; **Zbadaj teraz** z wyłączoną
    wcale;
  - odmowa (badanie zajęte, zablokowane, pełny dysk, bez połączenia) podaje powód i niczego nie zmienia.
- **Obsługa:** aplikacja: główne działanie w rozwiniętym domu i ⋯ przy domu w oknie **Domy**, na stronie domu,
  w dymku na mapie, w oknie **Miejsca** (**Historia domu <numer>**); terminal: [S10.4.1](#S10.4.1).
- **Kiedy dom jest zbadany** (aplikacja nowsza niż 3.42.0 z badaniem nowszym niż 1.47.0): tylko z ustaloną historią.
  Położenie lub wygląd nie wystarczą, także dla chipu **Zbadane**, liczb, Prezentu i księgi. Zbadany dom, którego
  położenie lub wygląd jest jeszcze szukany, pozostaje **gotowe** (bez dnia), a obok ma „w kolejce: położenie domu”,
  „trwa wyszukiwanie położenia domu” albo „w kolejce: wygląd domu”; **Zbadaj ponownie…** zostaje.
- **Zakres badania domu** (aplikacja nowsza niż 3.42.0 z badaniem nowszym niż 1.47.0, nie na połączonym urządzeniu):
  - bez wyboru dom niezbadany jest przeglądany we wszystkich źródłach, dom i mieszkańcy; zbadany tylko w
    nieprzejrzanych (nowe, przeczytane częściowo, nieotwarte) i tylko dom. Drugi wiersz działania to „tylko
    nieprzejrzane źródła” albo „przejrzano wszystko”; wtedy bez wyboru zakresu zadanie nie powstaje;
  - **Zmień zakres…** proponuje źródła: **Tylko nieprzejrzane źródła**, **Wybrane źródła**, **Wszystko od nowa**; oraz
    to, czego się szuka: **Tylko dom** (budynek, położenie, mapy, kroniki, księgi gruntowe, właściciele) albo **Dom i
    mieszkańcy** (dodatkowo metryki i spisy). **Przywróć domyślny zakres** cofa wybór;
  - **Wszystko od nowa** niczego nie usuwa: ustalenia, położenie, wygląd, opowieść i zapisy człowieka zostają, nowe są
    dodawane, a sprzeczność jest zapisywana jako sprzeczność;
  - źródeł, które przegląda ręcznie człowiek, nie można wybrać; okno podaje ich liczbę.
- **Obowiązuje od:** aplikacja 3.33.0, badanie 1.38.0; aplikacja 3.40.0: nazwy działań, **Zbadaj dom…** przy każdym
  domu drzewa, stany **jeszcze nieznany badaniu** i **położenia nie znaleziono**; badanie 1.45.0: **Na początek
  kolejki** jako wybór i miejsce w kolejce

<!-- zdroj: app:088d4657, aa4b1675 src/ui/house-request-ui.ts, src/ui/house-scope-view.ts, src/house-bridge.ts (house.request.scope; ne na připojeném zařízení) · research:67ba89a8, 17f3d86f · dirigent:spec/210 -->

<!-- zdroj: app:fdff31f0, 406c7e7a src/ui/house-request-ui.ts houseActionOf (none/held → research, queued → next jen on, done → again, takeover nic), houseActionMark (next nebo on: AI; off: AI + terminál), renderHouseRequest (title/titleAgain, what/againWhat, below, neighbours, attach, top jen on && house.request.top, M.top/topHint), toastNext/toastQueue · src/ui/house-state-ui.ts (st.unknown po načtení seznamu, locate-none) · strings.ts houses.req.* (research, next, again, note.*, title, titleAgain, what, below, modeQueue, modeTerminal, go, goAgain, toastQueue, toastNext), houses.st.unknown, locateNone · research:d1cadd2e src/core/live.ts POST /houses/request top (house.request.top), GET /houses queuePos (house.queuePos), src/core/houseauto.ts askHouse (top !== false → queueAt next) · dřívější zdroj: src/core/houseauto.ts houseEstimate (HOUSE_MEASURED_MIN 3, HOUSE_MINUTES 30, TOWN_MINUTES 20), src/core/live.ts houseRequestWrite (403 house.link, 404 house.unknown, 409 house.archive, 503 research.busy) · CHANGELOG.cs.md aplikace 3.40.0, výzkum 1.45.0 „Domy“ · dirigent:spec/145 T31 -->

<!-- zdroj: app:b5b3aca3 houseHistoryDone, houseResultDone, houseStateShown, strings.ts queuedLocation, runningLocation, queuedLook · dirigent:spec/208 -->

<a id="S10.4.1"></a>
### S10.4.1 Zamówienie w terminalu i z linku

W terminalu dom zamawia się poleceniem `strom house request <dom> [--with <dom>,<dom>]`. Badanie wypisuje szacunek
(„Około N minut pracy agenta; zajmuje czas agenta i wykorzystuje limit planu.”, cena tylko zmierzona) i pyta
**Szukać historii domu <dom> (jedna sesja agenta)?** (Enter = nie). Po tak: „Historia domu <dom> będzie pierwsza
w kolejce przy najbliższej sesji badania.”

- **Z aplikacji** (z wyłączoną Historią domów) link otwiera terminal z nagłówkiem **Prośba z aplikacji Strom:**
  „szukać historii domu <dom> – numerów, właścicieli i mieszkańców, tego, co się z nim działo”. Terminal najpierw
  sprawdza, czy agent jest na komputerze, pokazuje szacunek i pyta. Potem „Historia domu <dom> jest pierwsza
  w kolejce.” i **Uruchomić pracę agenta od razu?**
- **Bez potwierdzenia:** przy uruchamianiu agenta z aplikacji bez potwierdzenia
  ([S4.5.5](S4-research-from-the-app.md#S4.5.5)) wypisuje szacunek jednym wierszem, także z ceną, i uruchamia pracę
  bez pytania.
- **Granice:**
  - agent sam domu nie zamawia, to słowo człowieka; bez terminala polecenie wymaga `--yes`;
  - dom bez osób drzewa, miejscowość, która nie jest miejscem badania, lub sąsiedzi z innej miejscowości: „Nic nie
    zrobiono.” z powodem;
  - potwierdzenie z telefonu tylko bez ceny; z ceną pyta komputer;
  - `strom house request` nie ma w pomocy `strom help house`; wywołuje go link z aplikacji.
- **W kolejności, nie na początku** (badanie 1.45.0): `--in-turn` przy jednym domu każe jego zadaniu czekać w zwykłej
  kolejności kolejki („… waits in the queue in its own turn”); bez niego jeden dom idzie zawsze na początek. Wiele
  domów (`--town`, wyliczenie) idzie na początek tylko z `--next`.
- **Razem z miejscowością** (badanie 1.45.0): `--add-town` przy jednym domu, którego miejscowość nie jest jeszcze
  miejscem badania, najpierw zakłada miejsce miejscowości z nazwy w danych ([S10.4.2](#S10.4.2)); miejsce o tej
  nazwie już zapisane: odmowa. Link z aplikacji robi to przy **Zbadaj razem z miejscowością**.
- **Obsługa:** terminal: `strom house request A0001`, `strom house request "Lhota 16" --with "Lhota 17"`,
  `strom house request A0001 --in-turn --yes`, `strom house request "lhota|16" --add-town --yes`.
- **Zakres** (badanie nowsze niż 1.47.0, [S10.4](#S10.4)), tylko przy jednym domu: `--scope new` (nowe źródła), `rest`
  (niedokończone), `unpassed` (jedne i drugie) albo `all` (wszystko od nowa); `--source <id>,<id>` wybrane źródła;
  `--house-only` tylko dom, `--with-people` dom i mieszkańcy. Bez wyboru przy zbadanym domu przeglądane są nowe
  źródła, a gdy ich nie ma, niedokończone. Źródła domu z ID i stanem pokazuje `strom house sources A0001`.
- **Obowiązuje od:** badanie 1.38.0; `--in-turn` i `--add-town` badanie 1.45.0

<!-- zdroj: research:67ba89a8, 17f3d86f src/commands/house.ts request --scope, --source, --house-only, --with-people · dirigent:spec/210 -->

<!-- zdroj: research:src/commands/house.ts request (hidden, L232; ui.house.ask, ui.house.minutes, ui.house.usd, ui.house.asked, ui.house.again, ui.house.kept, --yes) · src/cli/menu-links.ts 436–482 (ui.link.asks, ui.link.what.house.search, ui.link.house.none/with/town, ui.link.noconfirm, ui.link.house.done, ui.link.house.now → strom run --task) · src/core/links.ts 525–546 · src/commands/links.ts 164–176 · commit 226f86e1 (K6.3a) · nález: house request skrytý v helpu · research:d1cadd2e src/commands/house.ts request --in-turn, --add-town (jen jeden dům, house.body), src/cli/menu-links.ts houseSearch addTown -->

<a id="S10.4.2"></a>
### S10.4.2 Dom nieznany badaniu i miejscowość, której nie ma

**Zbadaj dom…** działa także przy domu, którego badanie jeszcze nie zna, i przy domu w miejscowości, której badanie
nie ma wśród miejsc. Okno mówi, co się stanie, zanim cokolwiek zostanie wysłane.

- **Dom został dodany w drzewie po ostatnim wysłaniu do badania:** „Badanie jeszcze nie zna domu: został dodany
  w drzewie, a zmiany nie trafiły jeszcze do badania.” i „Zmiany drzewa najpierw trafią do badania; gdy je wczyta, dom
  zostanie dodany do kolejki.” Przycisk **Wyślij do badania i zbadaj**.
- **Badanie nie znalazło domu w swojej kopii drzewa:** okno mówi dlaczego („Adres domu jest zapisany w drzewie
  inaczej, niż odczytuje go badanie, albo dom jest tylko ręcznie połączony z kilku numerów. Pomoże poprawić adres
  u osoby; …”) i ma tylko **Zamknij**.
- **Miejscowość, której badanie nie ma wśród miejsc:** „Badanie nie ma jeszcze Lhota wśród miejsc.” i „Zbadanie doda
  miejscowość i doda dom do kolejki razem z nią. Pierwszy dom miejscowości wymaga dodatkowo ramy miejscowości, około
  20 min.” Przycisk **Zbadaj razem z miejscowością**. Badanie zakłada miejsce miejscowości z nazwą, jak ją piszą dane
  domu, niczego więcej nie dopowiada (bez współrzędnych i rodzaju miejsca; miejscowość określi szkielet miejscowości,
  [S10.5](#S10.5)) i dodaje dom do kolejki.
- **Miejsce o tej nazwie w badaniu już jest:** badanie nie założy miejscowości drugi raz; które miejsce mają na myśli
  dane, rozstrzyga człowiek. Aplikacja mówi „Miejscowość Lhota jest w badaniu kilka razy; które miejsce mają na myśli
  fakty, trzeba ustalić w badaniu.”
- **Starsze badanie** bez dodawania miejscowości: okno ma te same zdania i tylko **Zamknij**.
- **Odmowę** badania (dom lub miejscowość, których nie zna, materiał, opowieść, położenie, zdjęcie, potwierdzenie)
  aplikacja podaje własnymi słowami, nigdy angielskim zdaniem mostu.
- **Obsługa:** aplikacja: **Zbadaj dom…** w oknie **Domy** i na stronie domu. Terminal: `strom house request <dom>
  --add-town` (z nim także z linku aplikacji).
- **Obowiązuje od:** aplikacja 3.40.0; dodanie miejscowości badanie 1.45.0

<!-- zdroj: app:fdff31f0, 4619e5ce src/ui/house-request-ui.ts (phase unsent/missing/town, goSend, goTown, town: "add" jen s house.request.town, bez něj jen Zavřít), house-bridge.ts (town-same vlastním textem) · strings.ts houses.req.unknownUnsent, unknownUnsentHow, unknownMissing, unknownMissingWhy, townArea, townHow, townSame, goSend, goTown · research:d1cadd2e src/core/houseauto.ts askHouse addTown → townOfFacts (název z údajů, bez souřadnic a druhu), townOfFactsName (house.town, house.town.same), src/commands/house.ts request --add-town, src/cli/menu-links.ts houseSearch (town=add), src/core/live.ts POST /houses/request town: "add" (house.request.town) · test/cli/house-request-town.test.ts · dirigent:spec/145 T31 Z2 -->

<a id="S10.5"></a>
## S10.5 Historia domów: domy same

Z włączoną **Historią domów** badanie samo zakłada zadania domów. Domyślnie jest wyłączona; włączyć ją może tylko
człowiek.

- **Który dom:** ma zapis co najmniej jednego **bezpośredniego przodka**; mieszkały w nim **2 pokolenia lub** zapisy
  obejmują **30 lat**; najstarszy zapis jest **starszy niż 100 lat**; miejscowość jest miejscem badania. Najpierw domy
  z największą liczbą przodków, potem najstarsze.
- **Ile naraz:** najwyżej **3** otwarte grupy zadań domów. Grupa to dom i sąsiednie domy tej samej miejscowości ze
  wspólnym nazwiskiem, najwyżej 3 domy.
- **Szkielet miejscowości:** raz na miejscowość, przed jej domami: dobra i majątek, parafia, obręb katastralny, dawne
  nazwy, gdzie są księgi gruntowe i arkusze spisowe. Domy miejscowości na niego czekają.
- **Łańcuch:** szkielet miejscowości → dom → wygląd domu ([S10.7](#S10.7)). W badaniu nowszym niż 1.47.0 przed szkieletem
  są raz źródła krainy ([S10.5.2](#S10.5.2)).
- **Kolejność w kolejce:** zadania domów powstałe same dopiero po badaniu rodziny; `strom queue` to mówi. Zamówione
  domy idą na początek ([S10.4](#S10.4)).
- **Granice:**
  - dom bez żywego zadania, jeszcze niezbadany; zadanie, które człowiek odrzucił, samo nie powstaje ponownie;
  - nie w Archiwum Strom ani przy badaniu, które czeka na agenta;
  - gotowe zadanie domu lub szkieletu agent zamyka tylko wtedy, gdy jest zapisane, co zadanie ma mieć
    ([S10.6](#S10.6)).
- **Obowiązuje od:** badanie 1.38.0
- **Pilnuje kod:** wybór domów, liczba grup, szkielet i łańcuch.

<!-- zdroj: research:src/core/houseauto.ts qualifies (přímý předek, HOUSE_SPAN 30, HOUSE_AGE 100, obec = místo), raiseHouseTasks (HOUSE_AUTO_OPEN 3, HOUSE_GROUP_MAX 3), townTask, createTownTask/createHouseTask/createLookTask (priorita 1, enrich, původ house:town:L…, house:A…, house:look:A…) · src/core/houses.ts houseChain · src/core/queue.ts houseOrder, 493, 546–548 · src/core/config.ts houses (nenastaveno = off) · cs.json house.town.what/why, house.research.what/why · commity 80bd90e2, f325b1c1, 1abbdd7f · dirigent:spec/030 rozhodnutí 26. 11. -->

<a id="S10.5.1"></a>
### S10.5.1 Włączanie i wyłączanie Historii domów

**Historia domów** i **Wygląd domów** to ustawienia badania: dla wszystkich badań na komputerze albo dla jednego
drzewa (wartość drzewa wygrywa). Historia domów jest domyślnie wyłączona, Wygląd domów włączony.

- **W aplikacji:** **Badanie dla drzewa › Źródła › Historia domów** pod **Spisy ludności**: „Badania same opracują
  domy bezpośrednich przodków, w których rodzina mieszkała co najmniej dwa pokolenia lub 30 lat, a najstarszy zapis ma
  ponad 100 lat. Pozostałe domy tylko na żądanie.” Wyłączona pokazuje szacunek („Zadanie obejmie N domów
  w M miejscowościach · około <czas> pracy agenta · korzysta z subskrypcji AI”). Włączenie pyta (**Włączyć historię
  domów?**), wyłączenie także (**Wyłączyć historię domów?**: „Oczekujące zadania domów zostaną odłożone, gotowe wyniki
  zostają.”). Włączona pokazuje „Włączone · N domów: N gotowe, N w badaniu, N w kolejce” i **Domy ›**, oraz **Także
  wygląd domów: włączone** / **wyłączone** (zmienia się w terminalu). Zapis idzie przez most, bez terminala: to decyzja
  człowieka w aplikacji.
- **W terminalu:** **Ustawienia › Historia domów w tym badaniu** (włączone, „włączone, bez wyglądu domów”, wyłączone,
  „wyłączone, odłożone N zadań domów”). Przed włączeniem mówi, co badanie będzie robić („Pojedynczy dom można zawsze
  zamówić.”), liczbę domów i szacunek („N domów w M miejscowościach, łącznie około N minut pracy agenta”) i pyta
  (Enter = nie). Włączona proponuje **Także wygląd domów** i **Wyłączyć historię domów**.
- **Wyłączenie** odkłada tylko oczekujące zadania domów, które powstały same (szkielet, dom, wygląd). Zamówione,
  rozpoczęte, odłożone przez człowieka, przejęcie kwerendy i zadania z materiałem zostają. Po włączeniu odłożone
  wracają; gotowe wyniki zostają. `strom task list` oznacza je „held: houses off”; nie czekają na człowieka.
- **Wygląd domów wyłączony:** zadanie domu zapisuje tylko krótki wygląd, zadanie wyglądu nie następuje.
- **Granice:**
  - włączyć może tylko człowiek: w terminalu, w menu, w oknie systemu lub w aplikacji; gdy spróbuje agent, pyta okno
    systemu, którego agent nie widzi; wyłączyć może każdy;
  - w aplikacji wiersza nie ma przy Archiwum Strom ani przy badaniu, które czeka na agenta;
  - **Domy ›** jest tylko przy otwartym drzewie.
- **Obsługa:** aplikacja: **Badanie → Więcej → Badanie dla tego drzewa… → Źródła → Historia domów**; terminal:
  **Ustawienia › Historia domów w tym badaniu**, `strom config set houses on|off --for-tree`,
  `strom config set houses.look on|off --for-tree`.
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0
- **Pilnuje kod:** włączenie tylko przez człowieka; co wyłączenie odkłada.

<!-- zdroj: research:src/core/config.ts houses (housesSwitch, nenastaveno off), houses.look (housesLook, nenastaveno on) · src/commands/setup.ts housesDecision 1679–1697 (requireHuman, okno systému, STROM_FOR_APP; vypnout kdokoli), ui.consent.houses(.tree) · src/cli/menu-settings.ts housesLabel/housesStep 253–297 (ui.settings.houses*, --for-tree) · src/core/live.ts housesWrite POST /houses (409 house.archive) · src/core/houses.ts houseHeld (jen vzniklé samy, af7194c5) · src/commands/tasks.ts 979–1045 (held: houses off) · src/core/waiting.ts 458–460 · app:src/ui/research-tree-settings-ui.ts renderResearchHousesRow (house.auto, researchHousesShown: ne archiv, ne čekající na agenta), src/ui/houses-auto-view.ts · strings.ts houses.auto.* · commity app 3ea32837, research 80bd90e2, 3c9e4853, 9242429a · nález: vypnutí odkládá jen úkoly vzniklé samy (spec 030 K6.1) -->

<a id="S10.5.2"></a>
### S10.5.2 Źródła do historii domów według krain

Skąd można czerpać historię domów, badanie ustala samo, raz dla każdej krainy; lista obowiązuje potem dla wszystkich jej
miejscowości i domów. Działa to dla każdego państwa. Źródła dostarczone ze Stromem są tylko punktem wyjścia: zadanie je
sprawdza, poprawia i uzupełnia.

- **Kraina** to obszar ze wspólnymi źródłami (Czechy, Morawy, Saksonia, Galicja), a nie dzisiejsze województwo. Badanie
  ustala ją z zapisu miejscowości (państwo, region, powiat, nazwy, archiwum ksiąg metrykalnych), potem z mapy miejsc
  badania, na końcu z punktu. Gdy powiat miejscowości leżał w dwóch krajach historycznych, rozstrzyga między nimi mapa
  miejsc, potem punkt; do dwóch krain miejscowość należy tylko tam, gdzie nie rozstrzygnie żadne z nich.
- **Ta sama kraina pod kilkoma nazwami:** jej listy łączą się same i żadne źródło nie ginie. To, co niepewne, zostaje
  osobno; pokazuje to `strom house sources` z poleceniem połączenia.
- **Miejscowość bez ustalonego miejsca** nie należy do żadnej krainy i nie czeka na żadne zadanie. Obowiązuje dla niej
  lista ogólna, przy niepewnej źródła wszystkich możliwych krain, a agent ma najpierw ustalić jej miejsce. Do krainy
  przypisze się potem sama.
- **Zadanie „Źródła do historii domów”** z nazwą krainy powstaje przy włączonej Historii domów, raz dla każdej krainy, w której
  domy są lub były badane, także po aktualizacji badania. Bez uruchomienia badania nic się nie zaczyna.
- **Co ustala:** rejestr adresów, topografie i opisy miejscowości, kataster i stare mapy, księgi gruntowe i ich archiwum,
  nazwy terenowe, zdjęcia lotnicze, wolne obrazy, zasady numeracji domów. Zadanie można zamknąć dopiero wtedy, gdy przy
  każdym rodzaju jest zapisane źródło albo to, że niczego nie ma.
- **Co czeka:** szkielety miejscowości i domy krainy, która nie ma jeszcze listy. Domy innych krain i badanie rodziny nie
  czekają. Zadania krain idą pojedynczo, najpierw kraina z największą liczbą domów. Gdy próba kończy się bez wyniku, domy
  są badane dalej z dotychczasowymi źródłami.
- **Kiedy lista odnawia się sama** (przy włączonej Historii domów), tylko w części, której to dotyczy:
  - nowa wersja badania dostarcza dla krainy inne źródła;
  - źródło nie odpowiadało w dwóch dniach odległych o co najmniej **7 dni**; jedna awaria ani odmowa strony się nie
    liczy;
  - badanie trafiło na miejscowość lub okres, których lista nie obejmuje.
- **Kiedy nie:** z powodu wieku; z tego samego powodu wcześniej niż po **30 dniach**; dopóki kraina ma żywe zadanie;
  z powodu, którego zadanie człowiek odrzucił. Podczas odnawiania obowiązuje dotychczasowa lista, a domy nie czekają.
- **Gotowe domy i miejscowości** nie otwierają się same ponownie z powodu nowej listy. Nowe źródła zostaną przejrzane, gdy
  dom zostanie zamówiony ponownie.
- **W aplikacji:** wiersz **Źródła do historii domów** pod Historią domów pokazuje stan krain: „ustalone” z datą,
  „ustalone …, uzupełniane”, „na razie domyślne”, „w kolejce”, „w ustalaniu”, ewentualnie „ostatnia próba
  niedokończona”; od czterech krain tylko liczby. **Krainy i źródła…** (przy starszym badaniu **Ustal źródła…**)
  otwiera okno z wyborem krain; wstępnie zaznaczone są te bez listy. Ustaloną krainę można ustalić ponownie, tej w
  kolejce nie. **Dodaj do kolejki** umieszcza zadania na początku kolejki, gdzie czekają na następne uruchomienie
  badania: nic nie rusza od razu.
- **W terminalu:** `strom house sources` pokazuje krainy i ich stan, `--region <kraina>` całą listę. `strom house sources
  find --region <kraina>` umieszcza zadanie na początku kolejki; najpierw podaje szacunek i pyta (Enter = nie).
- **Granice:**
  - na żądanie człowieka zadanie można dodać do kolejki także przy wyłączonej Historii domów (źródła zostaną tylko
    przygotowane, domy nie będą badane) i bez czekania 30 dni; drugie zadanie dla tej samej krainy nie powstaje;
  - szacunek to 20 minut pracy agenta na krainę, dopóki badanie nie ma własnego pomiaru;
  - tego, co człowiek zapisał na liście lub z niej usunął, agent nie nadpisuje;
  - lista na nic nie zezwala: nowa strona ma nieznane warunki i obowiązują dla niej ostrożne zasady
    ([R9](R9-archives.md)); zgodę daje tylko człowiek;
  - wiersza w aplikacji nie ma na telefonie ani innym połączonym urządzeniu, w Archiwum Strom, przy badaniu, które czeka
    na agenta, przy starszym badaniu i przy drzewie bez domu z miejscowością; gdy badanie nie działa, przycisk jest
    nieaktywny.
- **Obsługa:** aplikacja: **Badanie → Więcej → Badanie dla tego drzewa… → Źródła → Źródła do historii domów**; terminal:
  `strom house sources`, `strom house sources find --region <kraina>`.
- **Lista źródeł krainy w aplikacji:** w oknie **Źródła do historii domów** otwiera ją liczba źródeł przy krainie.
  Źródła są według rodzaju, przy każdym lata, kto je przejrzy i pochodzenie (dostarczone, ustalone przez badanie,
  dodane przez człowieka); na dole **Wykluczone i nieważne**.
  - **Dodaj źródło…**: rodzaj, co zawiera, adres, lata i kto je przejrzy (**Badanie** / **Człowiek ręcznie**); dla
    badania adres jest obowiązkowy;
  - własne źródło ma **Edytuj…** i **Usuń…**, pozostałe tylko **Popraw adres i lata…**; każde ma **Wyklucz…** i
    **Przywróć**;
  - zmiana obowiązuje dla wszystkich domów krainy, a użyje jej dopiero następne badanie domu; nic nie rusza i historia
    domów się nie zmienia;
  - filtr według stanu ma stany okna **Archiwa** ([R9.2.1](R9-archives.md#R9.2.1)) i **Wykluczone**;
  - gdy badanie nie działa, listę można tylko czytać; na połączonym urządzeniu jej nie ma.
- **Kto przejrzy źródło**, rozstrzyga ustawienie jego strony, tak jak przy archiwach ([R9.2](R9-archives.md#R9.2));
  przy własnym źródle pierwszeństwo ma wybór człowieka, ale zakazanej strony nie dopuszcza. Przy źródle ręcznym stoi
  powód „ręcznie: …”: warunki strony, jej ustawienie, wybór człowieka, źródło poza internetem, logowanie, płatny
  dostęp, sprawdzanie, czy to człowiek, panorama ulicy, strona odmówiła agentowi albo agent nie ma połączonej
  przeglądarki.
- **Zmiany w terminalu:** `strom house sources add`, `edit`, `mark --off`, `mark --on` i `remove` (tylko własne).
- **Obowiązuje od:** badanie nowsze niż 1.47.0, aplikacja nowsza niż 3.42.0
- **Pilnuje kod:** ustalenie krainy, jedno zadanie na krainę, czekanie, powody i terminy odnawiania, słowo człowieka
  na liście. **Tylko metodyka:** na listę trafia tylko źródło, które agent otworzył; to, co może przejrzeć tylko
  człowiek, oznacza do ręcznego przejrzenia.

<!-- zdroj: app:97129a3d, 8619b33b, eb60e0e1 src/ui/house-regions-ui.ts, strings houses.regions · research:42116b83, b25d2083 src/commands/house.ts sources add/edit/mark/remove · dirigent:spec/210 -->

<!-- zdroj: research:90400e5b src/core/sourceregion.ts ofTwo, sameRegions · src/core/regionsources.ts listsApart · research:10c035ac src/core/houseregions.ts raiseRegions, refreshDue (REFRESH_DAYS 30), askRegions, regionEstimate (REGION_MINUTES 20) · src/core/regionsources.ts REGION_KIND_SAID, markRegionSource (FAILED_DAYS 7), addRegionGap · src/core/sourceregion.ts placeRegions · src/core/houses.ts houseChain, regionsTried · src/core/queue.ts houseOrder · src/commands/house.ts house sources, find · assets/method/house.md house-region, house-region-refresh · assets/housesources.json · app:d07eb0e0 src/ui/house-regions-ui.ts, src/ui/houses-regions-view.ts, strings houses.regions · dirigent:spec/209 -->

<a id="S10.6"></a>
## S10.6 Jak agent bada dom

Zadanie domu dostaje od badania opis: osoby drzewa w domu z latami i faktami, szkielet miejscowości, co przejrzano,
co jest do ręcznego przejrzenia, czego nie wiadomo, przejęte dane do przeczytania ([S10.6.2](#S10.6.2)), dotychczasowy
wygląd, materiał, sąsiednie domy i listę źródeł według kraju ([S10.6.1](#S10.6.1)). Lista to robocza lista agenta;
do domu trafiają tylko znaleziska ze źródłem i jeden wiersz „przejrzano” z listą.

1. **Który dom i gdzie:** najpierw zidentyfikować dom; przy domu bez znanego położenia najpierw położenie ([S10.6.3](#S10.6.3)). Dzisiejszy numer według rejestru adresów; wsie numerację
   zwykle zachowały, miasta zmieniały numerację mniej więcej w latach 1805–1815 i 1884. Zmianę numeracji agent tylko
   proponuje, potwierdza ją człowiek ([S10.1.2](#S10.1.2)). Gdy domu nie da się zidentyfikować, zadanie czeka na
   odpowiedź i agent dalej nie szuka.
2. **Lista źródeł z opisu:** rejestr adresów, nazwy terenowe, cieki wodne, ortofotomapa dziś i stare zdjęcia lotnicze,
   topografia ze szkieletu, lokalne strony. Przy szczególnej budowli (młyn, gospoda, kuźnia, plebania, szkoła) także
   inne budowle tego samego rodzaju w miejscowości, ciek wodny i młynówka oraz skąd przyszedł właściciel.
3. **Oś czasu, właściciele, mieszkańcy:** spisy według numerów domów (gdzie ma je dozwolone archiwum), metryki według
   numerów, księgi gruntowe. Właściciele (od–do, jak nabyli dom) osobno od mieszkańców (gospodarz, wymownik, komornik,
   czeladź, najemca). Spis wymienia właściciela tylko w 1910 i 1921. Osoby spoza drzewa są mieszkańcami, nigdy nowymi
   osobami drzewa. Od badania 1.45.0 tylko w czasie rodziny w domu ([S10.6.5](#S10.6.5)); kogo zapis łączy z rodziną
   (chrzestny, świadek, panna młoda z domu), agent zapisuje jako możliwą rodzinę ([S10.6.6](#S10.6.6)).
4. **Krótki wygląd** zawsze ([S10.7](#S10.7)); warstwa mapy z nazwy.
5. **Koniec:** czego nie wiadomo, co jest tylko w czytelni, co jest do ręcznego przejrzenia, i kontrola wyglądu. Kroki
   ręczne i czytelnia to lista dla człowieka, nigdy nowe zadanie. Dom zamówiony ponownie uzupełnia tylko brakujące, w
   zakresie swojego zadania ([S10.4](#S10.4)). Ślepe zaułki (kiedy dom powstał, stary numer sprzed przenumerowania,
   czas przed pierwszą numeracją) tylko w zadaniu, które poszerza historię w przeszłość.

- **Gotowe zadanie:** agent zamyka zadanie domu lub szkieletu tylko wtedy, gdy jest zapisane: wiersz „przejrzano”
  z listą; przy domu krótki wygląd albo to, że o wyglądzie nic nie wiadomo; z Wyglądem domów kontrola wyglądu; żadna
  nieprzeczytana przejęta dana z sieci. U agentów, których wyszukiwania badanie widzi (Claude, Grok), dodatkowo co
  najmniej 3 wyszukiwania i strony. Inaczej „zadanie nie jest jeszcze gotowe – lista źródeł domu nie została
  przejrzana”.
- **Pewność** każdej danej: **pewne**, **prawdopodobne**, **przypuszczenie** (przy numerze dodatkowo **zapewne**);
  agent nigdy jej nie podwyższa. Pochodzenie: badanie, z własnej kwerendy, wpisano ręcznie.
- **Granice:**
  - kontrolę gotowego zadania ma zadanie domu i szkieletu, nie zadanie wyglądu; działa tylko wtedy, gdy zadanie
    zamyka agent;
  - z listy nie powstają nowe zadania ani pytania.
- **Zakres czytania** (badanie nowsze niż 1.47.0): przy tym, co przejrzano, agent zapisuje, ile przeczytał:
  „przeczytano w całości”, „czytano wybiórczo: lata …, s. …” albo „przeczytano tylko część”. Bez wyniku stoi
  „nieudokumentowane w przeczytanym zakresie” i dotyczy to tylko przeczytanych lat i stron. Starsze zapisy zostają bez
  zakresu.
- **Sprzeczność** (badanie nowsze niż 1.47.0): znalezisko sprzeczne z tym, co przejrzano bez wyniku, trafia do **Czego
  nie wiemy** jako sprzeczność; źródło jest czytane ponownie tylko na życzenie człowieka ([S10.3.11](#S10.3.11)).
- **Przenumerowanie i przeprowadzka** (badanie nowsze niż 1.47.0, tylko metodyka): kilka rodzin, którym w ciągu paru lat
  zmienia się numer, a sąsiedzi zachowują kolejność, oznacza przenumerowanie, jedna rodzina raczej przeprowadzkę. Stary
  numer przypisuje się do nowego dopiero po dwóch niezależnych zgodnościach z tym samym przesunięciem. Niski numer nie
  dowodzi wieku domu.
- **Obowiązuje od:** badanie 1.38.0
- **Pilnuje kod:** kontrola gotowego zadania, propozycja zmiany numeracji tylko jako propozycja. **Tylko metodyka:**
  kroki 1–5.

<!-- zdroj: research:assets/method/house.md (house-research, house-town) · src/core/houseauto.ts houseBrief, houseDoneLacks (HOUSE_CHECK_MIN 3, claude a grok) · src/commands/tasks.ts 425–431 (house.checklist, isAgent) · src/core/model.ts HOUSE_CERTAINTIES, RESIDENT_ROLES · cs.json ui.house.certainty.*, ui.house.origin.*, house.research.done · commity 8561e5b1, 202c0927, 8a2d4dd6 · dirigent:spec/145 T5 · nález: počet hledání jen u claude a grok, úkol podoby bez kontroly -->

<!-- zdroj: research:1ec2d6aa src/commands/house.ts (--range, --years, --pages), src/core/phrases.ts house.range.* · cdc73f52 house.against · 6b6e0afc assets/method/house.md (přečíslování a stěhování, jen metodika) · dirigent:spec/208 -->

<a id="S10.6.1"></a>
### S10.6.1 Źródła domu i co nie wychodzi na zewnątrz

Lista źródeł jest według kraju, według punktu miejscowości: część ogólna i część dla obszaru. Tylko publiczne źródła
i archiwa dozwolone w badaniu ([R9](R9-archives.md)).

- **Czechy:** miejscowość – topografia Schaller (1785–1791) i Sommer (1833–1849), nazwy terenowe ČÚZK, strona, kronika
  i Wikipedia miejscowości, wolne obrazy (Wikimedia Commons, wolne dzieła w Krameriusie, Europeana), Památkový
  katalog, mapy katastru stabilnego, księgi gruntowe online. Dom – rejestr adresów RÚIAN, nazwa terenowa przy punkcie,
  cieki wodne, ortofotomapa dziś i z lat 50., topografia ze szkieletu, lokalne strony, szkic indykacyjny, zabytki,
  księgi gruntowe. Młyny: vodnimlyny.cz.
- **Austria:** kataster franciszkański (1817–1861), Tyrol, Hofnamen Górnej Austrii. **Bawaria:** Häuserbuch,
  Urkataster 1812 i odnowienie 1861/62.
- **Warstwy mapy:** Ortofoto ČR (dziś) i Letecké snímky ČR (lata 50.); są proponowane, gdy warstwa obejmuje miejsce
  domu, i tylko z hostów dozwolonych w badaniu.
- **Co nie wychodzi na zewnątrz:** tylko miejscowość, numer domu, współrzędne i imiona i nazwiska osób zmarłych ponad
  100 lat temu. Nic nie jest logowane, kupowane, zamawiane ani wysyłane. Strona, którą według jej ustawienia ma
  przejrzeć człowiek (np. jej warunki zabraniają AI), tylko jako link do ręcznego przejrzenia. Pobierane są tylko
  dzieła z wolną licencją, inaczej link.
- **Dzisiejsze osoby:** dzisiejszych właścicieli i mieszkańców się nie szuka ani nie zapisuje. Wrażliwe wydarzenie
  XX wieku (konfiskata, wysiedlenie) zapisuje się jako wrażliwe ([S10.3.2](#S10.3.2)).
- **Granice:**
  - właściciela lub mieszkańca z ostatnich 100 lat agent zapisuje tylko z udokumentowaną śmiercią (w drzewie ze
    źródłem albo z samego źródła), bez żadnego roku tylko z wyraźną informacją, że czas nie jest znany; do badania
    1.47.0 odrzucany był tylko zapis bez końca, który zaczyna się w ostatnich 100 latach, jeśli to nie jest osoba
    drzewa;
  - świadek z nazwiska tylko za zgodą;
  - obraz przy wyglądzie domu i obraz miejscowości tylko z wolną licencją (CC0, CC BY, CC BY-SA, wolne dzieło, GFDL,
    Free Art License, OGL; nie NC, ND, „wszelkie prawa zastrzeżone”).
- **Obsługa:** terminal: `strom house sources <dom>`, `--town <miejscowość>`, `--look`.
- **Topografie według kraju historycznego** (badanie nowsze niż 1.47.0): badanie ustala kraj gminy z jej zapisu
  (państwo, region, powiat, nazwy, archiwum ksiąg metrykalnych); gdy zapis nic nie mówi albo powiat leżał w dwóch
  krajach, rozstrzyga mapa miejsc badania, potem punkt. Gdy jest niepewny, podaje źródła wszystkich możliwych krajów
  i przy każdym nazywa kraj.
  - **Czechy właściwe:** Schaller (1785–1791), Sommer (1833–1849), Místopisný slovník Sedláčka (1908);
  - **Morawy:** Wolný, Die Markgrafschaft Mähren (1835–1842); Vlastivěda moravská, Místopis (tylko publiczne tomy
    1897–1926, około 17 powiatów sądowych);
  - **Śląsk:** Kneifl (1804–1806); Ens, Das Oppaland (1835–1837, tylko Opawskie); Wolný tylko przy morawskich enklawach;
  - ze skanów tylko do użytku niekomercyjnego (Wolný, Kneifl, Ens) do domu trafiają tylko fakty z tomem i stroną, nigdy
    obraz strony;
  - gotowy szkielet miejscowości sam się nie otwiera. Brakujące źródła kraju agent przegląda raz, w zadaniu domu, który
    zamówił człowiek.
- **Lista krainy** (badanie nowsze niż 1.47.0): miejscowość i dom dostają listę swojej krainy, gdy tylko badanie ją ustali
  ([S10.5.2](#S10.5.2)); do tego czasu obowiązują źródła dostarczone, gdzie indziej część ogólna. Dostarczone źródła mają
  teraz także Saksonia i Małopolska.
- **Rzeźba terenu** (badanie nowsze niż 1.47.0): warstwa dla całych Czech ([S10.3.1](#S10.3.1)). Przy domu, którego już
  nie ma, jest dla agenta wskazówką (mury, młynówka, grobla, droga); sama położenia nie dowodzi.
- **Kto przejrzy źródło** (badanie nowsze niż 1.47.0), rozstrzyga ustawienie strony ([S10.5.2](#S10.5.2)). Stare mapy
  czeskiego archiwum map ÚAZK (kataster stabilny, szkic indykacyjny) agent przegląda sam w swojej przeglądarce, arkusz
  po arkuszu w ludzkim tempie, i zapisuje powiększony wycinek miejsca domu z cytatem źródła. Ręcznie zostają cyfrowa
  czytelnia tego archiwum, wszystko, co wymaga logowania, zapłaty lub sprawdzenia, czy to człowiek, oraz panoramy
  ulic.
- **Obowiązuje od:** badanie 1.38.0
- **Pilnuje kod:** dzisiejsi właściciele i mieszkańcy (tylko ta część w Granicach), świadek, licencje obrazów.
  **Tylko metodyka:** co wychodzi na zewnątrz, warunki stron, wrażliwe wydarzenia, pozostała ochrona dzisiejszych osób.

<!-- zdroj: research:10dd8b16, 1ad31f4c, 9537cf51, a2fabdf4 assets/housesources.json, assets/method/house.md, src/commands/house.ts · dirigent:spec/210, 211 -->

<!-- zdroj: research:src/core/housesources.ts, assets/housesources.json (cz, at, by; town, house, special, look) · assets/maplayers.json (cz-ortho, cz-ortho-1950, CC BY 4.0) · assets/method/house.md (Prameny, never out) · src/commands/house.ts notToday 416–419 (HOUSE_RECENT 100, --person), material --witness --witness-consent 809–830, notFree 344 · src/core/houses.ts freeLicence 875 · commity 3c9e4853, c96eb4e8, 648b7f1b · nálezy: ochrana dnešních lidí hlídaná jen částečně (spec 030 K1.4a, K6.7), licence materiálu nehlídá kód (K8.5), robots.txt přes strom net web --check neověřeno -->

<!-- zdroj: research:90400e5b src/core/sourceregion.ts ofTwo · b23897aa src/core/housesources.ts landsOf, assets/housesources.json · 1e9a0fa8, 6b6e0afc (reliéf jako vodítko) · dirigent:spec/208 -->

<a id="S10.6.2"></a>
### S10.6.2 Przejęte dane ze źródłem w sieci

Dana domu (oś czasu, właściciele, mieszkańcy, numery, położenie), której źródłem jest tylko adres w sieci i której nikt
nie czytał, to **nieprzeczytana przejęta dana**. Zwykle przyszła z własnej kwerendy ([S10.8](#S10.8)). Agent
w następnym zadaniu domu czyta ją pod adresem i daną potwierdza, uściśla lub poprawia, z miejscem w źródle (strona,
sekcja).

- Pewność według rodzaju źródła: historia miejscowości i kronika najwyżej **prawdopodobne**.
- Po przeczytaniu jeden wiersz „przejrzano”. Dokument nie jest zapisywany, adres zostaje.
- Niedostępny adres: tylko wiersz w „przejrzano”, dana zostaje taka, jaka była.
- **Granice:**
  - nieprzeczytana dana nie pozwala agentowi zamknąć zadania domu lub szkieletu ([S10.6](#S10.6));
  - dana od człowieka nigdy nie jest zastępowana, nowe źródło trafia obok;
  - nie powstaje z tego zadanie ani pytanie.
- **Obowiązuje od:** badanie 1.38.0
- **Pilnuje kod:** co jest nieprzeczytane, zamknięcie zadania. **Tylko metodyka:** czytanie i pewność.

<!-- zdroj: research:src/core/houseunread.ts (pramen S… s webovou adresou, bez obrázků, záznamu a výřezu, bez přepisu a čtení, ne v prošlo se, nečetlo sezení) · assets/method/house.md „Taken over, never read“ · src/core/houses.ts replaceHouseItem (--replaces jen u položek výzkumu) · commit e4ec6ff8 · dirigent:spec/145 T7 -->

<a id="S10.6.3"></a>
### S10.6.3 Położenie domu przed jego zdjęciem: `strom house add location --none`, `strom house add street`

Zdjęcia domu szuka się przy punkcie domu. Dom, którego położenie nie jest znane, dostaje najpierw zadanie, które
ustala tylko, gdzie dom stoi; wyszukiwanie jego zdjęcia czeka na to zadanie.

- **Znane położenie:** punkt, który dał albo potwierdził człowiek, punkt, który przyszedł z żądaniem (z aplikacji
  tylko punkt od człowieka, [S10.3.6](#S10.3.6)), albo punkt badania z pewnością pewne albo prawdopodobne. Punkt
  z pewnością przypuszczenie ani punkt miejscowości nie są położeniem domu.
- **Zadanie położenia** („Położenie domów: <miejscowość> <numery>”): powstaje z żądaniem portretu domu
  ([S10.3.6](#S10.3.6)) dla domów bez znanego położenia, jedno dla miejscowości, najwyżej 20 domów (więcej domów:
  kolejne zadanie). Kolejne domy miejscowości dołączają do jej zadania położenia, które jeszcze nie trwa. Zadanie
  położenia idzie w kolejce przed wyszukiwaniem zdjęć. Agent nie robi w nim z domem nic innego: ani zdjęcia, ani
  wyglądu, ani historii.
- **Według ulic:** domy idą w zadaniu według ulic, ulica naraz; co agent ustali o ulicy, służy każdemu jej domowi.
- **Co agent dostaje:** dotychczasowy punkt domu i punkt miejscowości (nigdy jako punkt domu), numery domu w czasie
  i to, czego wcześniej nie znaleziono. Najpierw zmiany nazwy i przenumerowania ulicy ze szkieletu miejscowości,
  potem domy tej samej ulicy z punktem (najwyżej 5 najbliższych według numeru, z pewnością, sposobem i źródłem)
  i domy tej samej ulicy, których położenia nie znaleziono (najwyżej 3, z tym, co przejrzano; tego nie przegląda się
  ponownie). Dom bez ulicy, tylko z numerem, dostaje pozostałe domy miejscowości tylko z numerem.
- **Gdzie agent szuka:** księgi adresowe i spisy domów z epoki, plany miast, kataster (dzisiejszy według numeru, mapa
  katastru stabilnego i szkic indykacyjny), stare mapy, zmiany nazw ulic i przenumerowania domów. Tylko strony, z
  których badanie może korzystać; pozostałe jako link do ręcznego przejrzenia.
- **Wynik dla każdego domu osobno:** punkt ze źródłem, sposobem (dzisiejszy numer, kataster, stara mapa, opis, inny)
  i pewnością albo „Położenie domu nieustalone: <dlaczego>” wśród tego, czego o domu nie wiadomo. Punkt wyprowadzony
  tylko z numerów sąsiadów jest przypuszczeniem i dla zdjęcia się nie liczy.
- **Ulice w szkielecie miejscowości:** zmiana nazwy ulicy albo przenumerowanie jej domów, ustalone przy jednym domu,
  zapisuje się raz do szkieletu miejscowości i służy każdemu domowi tej ulicy. `strom house show --town` pokazuje je
  w sekcji „Ulice (zmiany nazw, przenumerowania)”.
- **Dom bez znanego położenia:** zdjęcia szuka się tylko według ulicy i numeru w kategoriach miejscowości na Wikimedia
  Commons ([S10.7.3](#S10.7.3)). strom przeszukuje to sam między sesjami `strom run` (najwyżej 3 domy naraz; usługa
  nie odpowiedziała: ponownie za godzinę). Nic nie znalazł: zadanie kończy się „nie znaleziono – brak położenia” bez
  sesji agenta, a strona domu pokazuje **Nie znaleziono portretu** ([S10.3.6](#S10.3.6)). Coś znalazł: wybiera agent.
- **Ponownie tylko z nową informacją:** dom, którego położenia nie znaleziono, dostaje zadanie położenia ponownie
  tylko wtedy, gdy od tego czasu pojawiło się coś nowego: dom tej samej ulicy z punktem, wpis jego ulicy w szkielecie
  miejscowości, mapa miejscowości, kolejny numer domu. Inaczej wyszukiwanie zdjęcia kończy się bez sesji: „nie
  znaleziono – brak położenia (nieustalone <dzień>, od tego czasu nic nowego)”. Żądanie, z którym przyszedł punkt,
  wyszukuje się zawsze, przy tym punkcie.
- **Nie znaleziono:** od badania 1.45.0 dom dostaje zadanie ręczne dla człowieka z krokami agenta
  ([S10.6.4](#S10.6.4)).
- **Badanie domu** ([S10.6](#S10.6)) przy domu bez znanego położenia próbuje położenia jako pierwszego kroku, tym
  samym sposobem; kolejne zadania domu mają wtedy punkt.
- **Wyszukiwanie zdjęcia założone przez starszą wersję badania:** `strom run` dla jego domów najpierw zakłada zadanie
  położenia. To dostaje miejsce tych wyszukiwań w kolejce (także na końcu, gdzie umieścił je człowiek), nigdy samo
  na samej górze.
- **Gotowe zadanie:** agent zamyka zadanie położenia tylko wtedy, gdy przy każdym jego domu zapisał punkt albo
  dlaczego położenia nie znaleziono.
- **Granice:**
  - punktu, który potwierdził człowiek, badanie nie nadpisuje, ani wpisem „nieustalone”;
  - „nieustalone” tylko z powodem, nigdy razem z punktem.
- **Pilnuje kod:** zadanie położenia, jego domy i kolejność, co agent dostaje, wyszukiwanie bez położenia tylko według
  ulicy i numeru, zamknięcie bez sesji, ponownie tylko z nową informacją, gotowe zadanie. **Tylko metodyka:** gdzie
  agent szuka, punkt z numerów sąsiadów jako przypuszczenie.
- **Obsługa:** aplikacja: **Wyszukaj portret domu**, **Wyszukaj portrety** ([S10.3.6](#S10.3.6)); terminal:
  `strom house picture <dom…> --find`, `strom house add location <dom> --lat … --lon … --how … --certainty …`,
  `strom house add location <dom> --none --text "<co przejrzano>" [--steps "<co może zrobić człowiek>"]`,
  `strom house add street --town <miejscowość> --name "<dziś>" --was "<dawniej>" | --renumbered
  "<stary → nowy>" [--since …] --source S… | --url …`.
- **Obowiązuje od:** badanie 1.44.0; aplikacja 3.39.0 (z żądaniem tylko punkt od człowieka)

<!-- zdroj: research:a0646e8e, 44138ec8, 7f866176, f9128362 · src/core/housefind.ts houseLocated, mapPointOk (člověk, jistota high/medium; ne guess, ne bod obce), commonsAddress (kategorie obce, hledání ulice+číslo+obec, jen co jmenuje obojí) · src/core/houseauto.ts LOCATE_MAX 20, locateHouses (po obci, přidat do živého neběžícího, řazení compareHouses), createLocateTask (house.locate.*), inheritedTurn (starší strom: pořadí hledání, nikdy next samo), askHousePictureFind (houseLocated s lookPoint, locateAgain), houseBrief/locateLines (bod obce never the house's, zdroje, sousedé, --none), houseDoneLacks lookLocate · src/core/housestreet.ts STREET_POINTS_MAX 5, STREET_NOT_FOUND_MAX 3, streetLines (kostra first, čísla bez ulice: ostatní jen s číslem, odhad z čísel sousedů), locateBasis (body ulice, ulice kostry, mapy obce, čísla), locateAgain, locateNothingNew · src/core/houselocate.ts ADDRESS_STEP_MAX 3, ADDRESS_RETRY_MS 1 h, houseAddressStep (bez sezení, house.look.find.noplace / nonew, pictureSearch) · src/commands/house.ts add location --none (house.locate.none, locationSearch; potvrzený bod: house.confirmed), add street, show --town ui.house.streets · cs.json house.locate.*, house.look.find.* · strom help house add location, house add street · CHANGELOG.cs.md 1.44.0 „Kde dům stojí“ · ověření test/vysledek-1214-vyzkum-145-t17*.md · dirigent:spec/145 T17 + doplnění 14. 12. · app:20d47d21 src/ui/house-portrait-ui.ts houseTaskRefs (bod výzkumu se neposílá) -->

<a id="S10.6.4"></a>
### S10.6.4 Położenia nie znaleziono: zadanie ręczne

Gdy badanie nie znajdzie położenia domu ([S10.6.3](#S10.6.3)), dom dostaje jedno zadanie ręczne **Ustalić położenie
domu ręcznie: <dom>** dla człowieka. Agent go nie bierze; zadanie czeka w **Do załatwienia**, dopóki dom nie ma punktu.

- **Kiedy powstaje:** agent zapisze, że położenia nie znalazł (`strom house add location --none`), a dom nie ma
  dostatecznie dobrego punktu. Dostatecznie dobry jest punkt, który dał lub potwierdził człowiek, albo punkt badania
  z pewnością wysoką lub średnią; przypuszczenie nie. Domy, których położenia nie znaleziono już ze starszym
  badaniem, dostaną zadanie przy najbliższym `strom run`, nawet gdy Historia domów jest wyłączona.
- **Co zadanie niesie:** dlaczego („Badanie nie znalazło położenia domu: <co przejrzano>”) i co może zrobić człowiek:
  kroki, które zapisał agent (`--steps`: która mapa, plan lub spis i czego w nich szukać), inaczej „Punkt domu
  ustalony na jego mapie w aplikacji Strom (strona domu, mapa)”.
- **Jedno zadanie na dom:** żywe zadanie jest tylko uzupełniane o nowe kroki. Zadanie, które człowiek zamknął lub
  odrzucił, nie zostanie założone ponownie, dopóki badanie nie zacznie znowu szukać położenia.
- **Zamyka się samo,** gdy tylko dom ma dostatecznie dobry punkt (punkt z aplikacji, z synchronizacji albo pewny punkt
  badania): „Położenie domu jest teraz ustalone”.
- **W aplikacji:** stan domu **położenia nie znaleziono**; w wierszu domu **Położenia nie znaleziono** zamiast
  **Położenie**. Rozwinięty dom, ⋯ przy domu i pozycja w **Do załatwienia** mają **Ustal położenie ręcznie…**: otwiera
  mapę domu do wskazania punktu. Rozwinięty dom pokazuje kroki agenta („Agent: …”) i „Zadanie czeka w Do
  załatwienia.” **Wyszukaj położenie domu** przy takim domu nie jest proponowane.
- **Położenie tylko według gminy** (aplikacja nowsza niż 3.41.0 z badaniem nowszym niż 1.46.0): etykieta domu na liście
  domów zamiast **Położenie**, gdy dom ma tylko przybliżony punkt (punkt gminy albo szacunek), a nie dostatecznie dobry.
  Kliknięcie otwiera mapę domu do wskazania punktu, tak jak **Ustal położenie ręcznie…**; tam, gdzie drzewa nie można
  zmieniać, etykieta jest tylko do odczytu. Dom z przybliżonym punktem liczy się do domów, których położenia trzeba
  szukać ([S10.2.2](#S10.2.2)).
- **Granice:** nie w Archiwum Strom; punkt daje tylko człowiek, agent zadania nie bierze.
- **Obsługa:** aplikacja: **Ustal położenie ręcznie…**, mapa domu ([S10.3.1](#S10.3.1)). Terminal: `strom house add
  location <dom> --none --text "<co przejrzano>" --steps "<co może zrobić człowiek>"`.
- **Obowiązuje od:** badanie 1.45.0, aplikacja 3.40.0

<!-- zdroj (jen podle obce): app:a6307581, 9af6abea src/house-bridge.ts houseLocationOk, housePointState (exact, rough, none), src/ui/house-state-ui.ts house-locate-hand, src/ui/houses-ui.ts houseLocateHandOffered, src/house-map.ts posMedium · research:27d54d14 summary.locationOk, feature house.locationOk -->
<!-- zdroj: research:d1cadd2e src/core/houseauto.ts locateHand (wait.human, poznámka = steps nebo house.locate.hand.note, jeden živý, uzavřený od posledního hledání znovu ne, archiv/dry run ne), raiseLocateHand (bez ohledu na nastavení houses), src/core/houses.ts LOCATE_HAND_PREFIX manual:locate:, ownPointOk (user, confirmed, high, medium), locateNotFound, closeLocateHand (house.locate.hand.done), HouseRow.locateTask · src/commands/house.ts add location --none --steps (max 1000) · cs.json house.locate.hand.what/why/why.none/note/done · app:406c7e7a src/ui/house-state-ui.ts (locate-none, locateHand, locateSteps, locateTaskWaits), src/ui/research-overview-ui.ts (Určit polohu ručně… u položky polohy domu), houses-ui.ts (Poloha nenalezena), fdff31f0 ⋯ (poloha ne při nenalezeno) · ověření test/vysledek-1220-145-t31-domy.md (9 úkolů na kopii, druhé volání 0) · dirigent:spec/145 T31 Z3 -->

<a id="S10.6.5"></a>
### S10.6.5 Okno czasu rodziny

Badanie domu przechodzi czas, w którym rodzina z drzewa żyła w domu, nie całą historię domu. O tym, co dalej,
decyduje człowiek.

- **Czas rodziny** to lata od pierwszego do ostatniego faktu osób drzewa w domu. Agent szuka w nim właścicieli
  i mieszkańców tego czasu, jednego właściciela przed nim (od kogo rodzina dom miała) i jednego po nim (na kogo
  przeszedł); nic wcześniejszego ani późniejszego. Opis zadania ten czas podaje.
- **Zbadany okres** (okno) badanie zapisuje, gdy zadanie historii domu kończy się jako gotowe: czas rodziny i lata
  właścicieli i mieszkańców, które zadanie zapisało. Okno tylko się poszerza, nigdy nie zmniejsza.
- **W przyszłość** się nie szuka, gdy okno sięga w mniej więcej ostatnie 100 lat: dzisiejszych właścicieli
  i mieszkańców nigdy.
- **Dom zbadany przez starsze badanie** ma okno obliczone (zakres faktów rodziny i wszystkich właścicieli
  i mieszkańców), dalej w żadną stronę; jego badanie nie było ograniczone.
- **Poszerzenie** (tylko na słowo człowieka): zadanie idzie o jednego właściciela dalej w wybranym kierunku i do
  mieszkańców jego czasu; wewnątrz okna niczego nie szuka ponownie. Oba kierunki zawęża się do tego, w którym jeszcze
  coś może być. Ślepe zaułki (kiedy dom powstał, stary numer, czas przed pierwszą numeracją) szuka tylko poszerzenie
  w przeszłość. Gdy agent w danym kierunku nic dalej nie znajdzie (doszedł do powstania domu albo do pierwszej
  numeracji), zapisze koniec okna i w tym kierunku nic się już nie proponuje.
- **Granice:** poszerzyć można tylko dom ze zbadaną historią („Historia domu nie jest jeszcze zbadana.”) i tylko
  tam, gdzie jeszcze coś może być („W tym kierunku nie ma już czego szukać.”). Żywe zadanie historii domu jest
  cofane i przesuwane na początek. Nie w Archiwum Strom.
- **Obsługa:** aplikacja: [S10.3.9](#S10.3.9). Terminal: `strom house extend <dom…> --dir past|future|both`; jeden
  dom trafia na wierzch kolejki, z `--in-turn` w zwykłej kolejności; kilka domów albo `--town <miejscowość>`
  (najwyżej 100) z `--next` na wierzch kolejki. Najpierw pyta; `--yes` pomija pytanie. Agent: `strom house add
  window-end <dom> --dir past|future --text "<co przejrzano>"`.
- **Obowiązuje od:** badanie 1.45.0
- **Pilnuje kod:** zapis okna, tylko poszerzanie, koniec w przyszłość przy ostatnich 100 latach, poszerzenie tylko na
  słowo człowieka. **Tylko metodyka:** jeden właściciel przed i po, ślepe zaułki tylko przy poszerzeniu w przeszłość.

<!-- zdroj: research:e4bb1e2b src/core/housewindow.ts houseWindowOf (spočítané okno: past/future none), extendWay (both zúžit), recordWindows (doba rodiny + roky zapsané v sezeních úkolu + dosavadní okno, jen rozšířit), futureClosed (HOUSE_AGE 100), endWindow; src/core/houseauto.ts houseTaskDone, askHouseExtend; src/commands/house.ts house extend (--dir, --town, --next, --in-turn, --many, house.unresearched, house.window.none; jeden dům na vršek, víc nejvýš 100), house add window-end · assets/method/house.md krok 3 „Its time“, krok 5 „Dead ends … only in a task that extends its time to the past“ · research:6350b5f1 (zadání rozšíření s vlastním koncem) · cs.json house.extend.* · strom help house extend · dirigent:spec/145 T35 -->

<a id="S10.6.6"></a>
### S10.6.6 Rodzina domu spoza drzewa: hipotezy i dodatkowe badanie

Właściciel lub mieszkaniec domu, którego drzewo nie zna, może być spokrewniony z kimś z drzewa. Badanie nigdy nie
dodaje go do drzewa: zapisuje hipotezę, którą rozstrzyga tylko człowiek ([S10.3.8](#S10.3.8)).

- **Kto już jest w drzewie,** nie dostaje hipotezy: pewną zgodność badanie najpierw wiąże ([S10.6.7](#S10.6.7)).
- **Według nazwiska (sam Strom, bez agenta):** gdy zadanie historii domu kończy się jako gotowe, badanie przechodzi
  jego właścicieli i mieszkańców bez osoby i bez hipotezy. Bierze tych, którzy:
  - mają lata i nie sięgają w mniej więcej ostatnie 100 lat;
  - mieszczą się w czasie rodziny w domu ±30 lat ([S10.6.5](#S10.6.5));
  - mają nazwisko (słowa nazwy domu się nie liczą) takie samo jak ktoś z drzewa w domu: rodowe i po ślubie, forma
    męska i żeńska, bez względu na znaki diakrytyczne.
- **Do osoby** najbliższej w czasie. **Relacja:** właściciel, który przekazał dom tej osobie przez dziedziczenie albo
  ślub (w ciągu 2 lat), jest **rodzicem** z pewnością średnią; właściciel, który przejął dom od niej przez
  dziedziczenie (w ciągu 2 lat), **dzieckiem** z pewnością średnią; w przeciwnym razie **krewnym**
  z przypuszczeniem.
- **Według zapisu (agent):** kogo zapis łączy z rodziną (chrzestny, świadek, panna młoda z domu), agent zapisuje jako
  hipotezę ze źródłem, relacją i pewnością. Samo to samo nazwisko Strom znajduje sam.
- **Hipoteza** ma dwa warianty: A należy do rodziny osoby, B jest tylko mieszkańcem lub właścicielem domu.
  Rozstrzygnąć ją może tylko człowiek; agent nie, nawet gdy poza tym hipotezy rozstrzygać może
  ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)).
- **Dalsze badanie:** dom z niesprawdzonymi hipotezami od razu dostaje zadanie sprawdzające („Rodzina domu <dom>:
  ludzie z jego historii spoza drzewa”). Agent czyta tylko zapisy z czasu rodziny (chrzest albo urodzenie w domu,
  rodzice w zapisie, ślub, zgon) i zamyka każdą hipotezę wynikiem: **pewność wzrosła** (zapis ją łączy), **pewność
  spadła** (nic jej nie łączy), **obalono** (zapis mówi, że nie są spokrewnieni). Bez wyniku przy każdej hipotezie
  zadania nie zamknie. Obaloną hipotezę badanie zostawia otwartą i proponuje ją odrzucić.
- **Słowo człowieka:** powiązanie wiersza z osobą drzewa rozstrzyga hipotezę (relacja: A; „bez relacji”: B); powiązanie
  jako ta sama osoba tylko ją odkłada ([S10.6.7](#S10.6.7)). Dalsze badanie hipotezy trafia na wierzch kolejki. **Znajdź
  rodzinę** robi to samo co Strom po badaniu domu, także dla domów zbadanych wcześniej, z dalszym badaniem albo bez;
  pomija dom niezbadany i dom, w którym nic nie znajdzie.
- **Granice:**
  - nic nowego do drzewa: żadnej osoby, rodziny ani faktu; wiersz z osobą wiąże tylko człowiek albo
    badanie przy pewnej zgodności ([S10.6.7](#S10.6.7));
  - żadnego dalszego badania przy hipotezie rozstrzygniętej lub porzuconej ani przy wierszu z ostatnich 100 lat;
  - teksty hipotez wymieniają osobę z imienia i lat, nigdy numerem badania; standardowy GEDCOM hipotez domu nie
    przenosi;
  - czas dalszego badania szacuje się na 15 minut na dom, dopóki badanie go nie zmierzy; cenę pokazuje dopiero
    zmierzoną.
- **Obsługa:** aplikacja: [S10.3.8](#S10.3.8). Terminal: `strom house family link <dom> --item <wiersz> --person
  <osoba> [--relation sibling|parent|child|partner|relative|none]`, `strom house family check <hipoteza>
  [--in-turn]`, `strom house family find <dom…> [--without-check] [--preview] [--next]`. Agent: `strom house family
  add <dom> --item <wiersz> --to <osoba> --relation … --basis record --certainty … --text "…" --source …`, `strom
  house family result <hipoteza> --outcome up|down|refuted --certainty … --text "…"`.
- **Obowiązuje od:** badanie 1.45.0
- **Pilnuje kod:** wyszukiwanie według nazwiska, ±30 lat, ostatnie 100 lat bez hipotezy, jedno zadanie sprawdzające
  na dom, wynik przy każdej hipotezie, rozstrzygnięcie tylko przez człowieka. **Tylko metodyka:** które zapisy agent
  czyta.

<!-- zdroj: research:6d9adcdb src/core/housefamily.ts findFamily (bez osoby a hypotézy, s roky, ne recentItem HOUSE_AGE 100, ± HOUSE_SPAN 30, surnameWords bez slov jména domu, surnamesOf rodné i po sňatku, sameFamilyName, foldText), relationOf (parent/child medium do 2 let, jinak relative guess), addFamilyHypothesis (varianty A/B), familyCheckTask (level verify), familyResult, familyLink, familyFind (house.family.unresearched, house.family.none), house.family.done, house.family.recent; src/core/houseauto.ts houseTaskDone → houseFamilyAfter; src/commands/house.ts house family add|result|link|check|find; houseEstimate perFamilyCheck · assets/method/house.md krok 3, „for house-family“ · research:7770f13a familyText, personLabel (bez P…) · research:6350b5f1 · cs.json house.family.* · strom help house family · dirigent:spec/145 T34 -->

<a id="S10.6.7"></a>
### S10.6.7 Ludzie domu, którzy już są w drzewie

Zanim badanie szuka w domu możliwej rodziny ([S10.6.6](#S10.6.6)), wiąże właścicieli i mieszkańców, którzy na pewno są
osobą z drzewa. Robi to samo, bez agenta: gdy kończy się zadanie historii domu i przy **Znajdź rodzinę poza drzewem**.

- **Pewna zgodność** to imię i nazwisko, a do nich jedno z tego:
  - mąż lub żona, których zapis przy wierszu wymienia;
  - lata wiersza w granicach życia osoby (tolerancja 2 lata), a zarazem jej dane w tym domu, najwyżej 30 lat od lat
    wiersza. Urodzenie osoby musi być znane, a nazwisko jej własne, nie tylko po mężu.
- **Samo imię i nazwisko, miejscowość i lata** nie wystarczą, tak samo pasowałby imiennik. Takiego wiersza badanie nie
  wiąże, a osobę tylko proponuje w **To osoba z drzewa…** ([S10.3.10](#S10.3.10)).
- **Tylko jedna możliwa osoba:** gdy do wiersza pasują dwie osoby, badanie nie wiąże nikogo; rozstrzygnąć między nimi
  może tylko małżonek o zgodnym imieniu i nazwisku rodowym.
- **Inny małżonek wyklucza powiązanie:** osoby, której znani małżonkowie nie zgadzają się z tym, kogo wymienia zapis,
  badanie nie wiąże nawet przy danych w tym domu.
- **Bez małżonka badanie nie wiąże** wiersza, który mówi o synu albo córce lub podaje inny rok zgonu (różnica ponad
  2 lata), ani starszego i młodszego („st.”, „ml.”) z jednego domu z jedną osobą. Same „st.” i „ml.” nie przeszkadzają
  w zgodności imienia i nazwiska.
- **Nigdy nie wiąże:** wiersza z mniej więcej ostatnich 100 lat, wiersza kilku osób albo z niepewnym odczytem nazwiska
  i wiersza, którego zapis sam zostawia osobę z drzewa otwartą.
- **Zgodność samego nazwiska** nie jest powiązaniem; wiersz zostaje jako „może rodzina”.
- **Co powiązanie zmienia:** wiersz ma osobę, a jego otwarta hipoteza zostaje odłożona bez rozstrzygnięcia. Dalsze
  badanie, które się jeszcze nie zaczęło i nie ma nic innego do sprawdzenia, odpada. Przy osobie nic się nie zapisuje.
- **Słowo człowieka ma pierwszeństwo:** powiązania ręcznego badanie nie zmienia; wiersza, przy którym człowiek usunął
  powiązanie albo rozstrzygnął możliwą rodzinę, już nigdy samo nie powiąże. Własne powiązanie badania człowiek może
  potwierdzić albo dać innej osobie.
- **Historie domów z wcześniejszego czasu** poprawia `house-people`: wiąże tylko pewne zgodności według tych samych
  reguł, bezpłatnie i na słowo człowieka. `strom fixes show house-people` wypisuje wszystkie wiersze z powodem, `run` po
  potwierdzeniu je wiąże, `undo` usuwa powiązania tej poprawki i otwiera hipotezy; co się tymczasem zmieniło, zostaje.
  W archiwum nie jest proponowana.
- **Obsługa:** aplikacja: [S10.3.10](#S10.3.10). Terminal: `strom house family link <dom> --item <wiersz> --person
  <osoba> --same` (wiersz to ta osoba), `strom house family link <dom> --item <wiersz> --unlink` (usunięcie), `strom
  fixes show|run|undo house-people`.
- **Obowiązuje od:** badanie 1.45.0
- **Pilnuje kod:** cała reguła.

<!-- zdroj: research:7b24b313, 176cc69d, 33b5e001 src/core/housepeople.ts saidName (několik lidí, nejisté čtení → nic; open P…; st./ml.), judge (±2 roky, narození, own, child, died, near HOUSE_SPAN 30), sureOf (manžel/ka, nebo told + years + near; spouse „no“ vyloučen; jediný kandidát nebo jediný manžel/ka s rodným příjmením; jen obec → personCandidates), sureLinks (ne recentItem, ne unlinked, ne rozhodnutá hypotéza, st. × ml.), link (aside, úkol dropped), unlinkItem, applyHousePeople, undoHousePeople; src/core/houseauto.ts houseTaskDone → linkSure; src/core/housefamily.ts familyFind → linkSure; src/commands/house.ts link --same|--unlink; src/commands/fixchecks.ts HOUSE_PEOPLE (agentWork); src/commands/fixes.ts whole (show vypíše vše) · assets/terms/spouses.json · cs.json ui.fixes.house-people.* · CHANGELOG.cs.md 1.45.0 „Domy“ · dirigent:spec/145 T36 -->

<a id="S10.7"></a>
## S10.7 Wygląd domu

Zadanie domu zapisuje zawsze **krótki wygląd** domu (opis z pewnością i źródłem, ewentualnie obraz) albo jednorazowo
„wygląd: automatycznie więcej się nie da – <dlaczego>”. Potem mówi, czy o wyglądzie jest co znaleźć: **materiał do
przeczytania**, **zdjęcie miejscowości**, na którym dom prawdopodobnie jest, **źródło pod ręką**, które opisuje
budynek, albo **automatycznie nic więcej**.

- **Zadanie wyglądu** („Wygląd domu <dom>”) następuje po zadaniu domu tylko tam, gdzie jest co znaleźć, i tylko z
  włączonym Wyglądem domów ([S10.5.1](#S10.5.1)). Agent czyta w nim tylko materiał, obraz, źródło pod ręką i stare
  zdjęcie lotnicze przy punkcie domu; to, co da się tylko ręcznie (np. panorama ulicy), zapisuje do ręcznego
  przejrzenia.
- **Obrazy miejscowości** i **nazwy terenowe** zapisuje szkielet miejscowości raz dla wszystkich domów miejscowości;
  obrazy tylko z wolną licencją, z licencją i autorem.
- **W aplikacji:** sekcja **Wygląd domu** na stronie domu: opis z pewnością i pochodzeniem, obrazy domu z licencją,
  **Obrazy miejscowości**, **Nazwy terenowe** (ta przy tym domu pierwsza). Gdy nic nie wiadomo: „Nie wiadomo, jak dom
  wyglądał.”, ręczny sposób i **Dołącz materiał…**. Stan **w kolejce: wygląd domu**.
- **Materiał do gotowego domu** (z włączoną Historią domów i Wyglądem domów) zakłada zadanie wyglądu („po badaniu domu
  dodano do niego materiał”).
- **W wynikach:** wygląd jest też na zapisanej stronie domu, w rozdziale **Domy** księgi i na stronach rodu; obrazy
  domu z licencją i obrazy miejscowości według ustawienia **Zdjęcia z internetu w wynikach**: osadzone w pliku,
  wczytane z internetu albo tylko podpis z linkiem ([S10.7.1](#S10.7.1)).
- **Granice:**
  - zadanie wyglądu po zamówionym domu jest też zamówione (nie jest odkładane), ale nie idzie na początek kolejki; od
    badania 1.40.0 wygląd domu, który człowiek wysłał na początek kolejki ([S10.4](#S10.4)), przychodzi zaraz po nim,
    na jego miejsce;
  - z wyłączonym Wyglądem domów zostaje tylko krótki wygląd;
  - **Dołącz materiał…** pod nieznanym wyglądem tylko w drzewie, które można edytować.
- **Obsługa:** aplikacja: strona domu → **Wygląd domu**; terminal: `strom house show <dom>` (**Wygląd**, **Więcej
  o wyglądzie**, **Obrazy**, **Nazwy miejscowe**), ustawienia [S10.5.1](#S10.5.1).
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0
- **Pilnuje kod:** zadanie wyglądu tylko tam, gdzie jest co znaleźć, licencje obrazów, jedno „automatycznie więcej się
  nie da”.
- **Od aplikacji 3.38.0:** w **Nazwach terenowych** nazwy przy tym domu zostają na górze w wierszach z rodzajem
  i numerem; pozostałe nazwy terenowe miejscowości stoją pod „Nazwy terenowe miejscowości (12)” w jednym zawiniętym
  wierszu mniejszym przygaszonym pismem, oddzielone „ · ” i bez rodzaju. Tak samo w aplikacji, w zapisanej stronie
  i w druku.

<!-- zdroj: app:63a3b803 src/house-page.ts (pomístní jména domu nahoře, ostatní jedním řádkem), strings.ts houses.page.lookTownFieldNames -->

<!-- zdroj: research:src/core/houseauto.ts houseTaskDone 334, createLookTask (asked bez top; 1.40.0 b6ca9b0b: queueAt next v místě historie, když historie byla vyžádaná jako další), houseTaskForMaterial 484 (house.look.material) · src/commands/house.ts look, look-check (--next material|picture|source|none, house.look.unknown), picture, field-name · cs.json ui.house.look, lookCheck, lookNext.*, pictures, fieldNames, house.look.what/why/done · assets/method/house.md house-look · app:src/house-page.ts sec.look, lookUnknown · strings.ts houses.st.queuedLook · commity research 8561e5b1, 202c0927, 9242429a, app 21584d89 · dirigent:spec/145 T1 · nález: úkol podoby vyžádaný, ale ne na vršek -->

<a id="S10.7.1"></a>
### S10.7.1 Zdjęcia domu i miejscowości w wynikach

Zapisana strona domu ([S10.3.2](#S10.3.2)), rozdział **Domy** w księdze i strony domów na stronach rodu
([S10.10](#S10.10)) pokazują obrazy domu na wolnej licencji i **Obrazy miejscowości** ([S10.7](#S10.7)). Każdy obraz
ma podpis: co przedstawia (przy obrazie miejscowości), autor, licencja i link do jego adresu w internecie.

- **Ustawienie Zdjęcia z internetu w wynikach** dotyczy wszystkich trzech wyników jako domyślne i zapamiętuje je ta
  przeglądarka:
  - **Osadź w pliku** (domyślnie): obrazy pobierają się przy zapisie i trafiają do pliku, więc widać je także bez
    sieci, na przykład w podglądzie pliku w telefonie. Osadzony obraz ma najwyżej 800 px na dłuższym boku (JPEG,
    z przezroczystością PNG albo oryginalny plik, gdy jest mniejszy). Każdy adres pobiera się przy jednym zapisie
    raz, najwyżej 10 s;
  - **Wczytaj z internetu**: plik po otwarciu wczytuje obraz z jego adresu w internecie, nad podpisem
    z linkiem;
  - **Tylko odnośnik**: tylko podpis i link.
- **Obraz, którego nie udało się pobrać** (bez sieci, błąd, strona go nie wydaje, dłużej niż 10 s), zostaje w pliku
  jako obraz z internetu i wczytuje się przy otwarciu pliku; zapis idzie dalej bez pytania. Podpis z autorem,
  licencją i linkiem zostaje przy każdym obrazie.
- **Kiedy się osadza:** przy zapisie pliku: **Zapisz** w **Zapisz stronę domu**, **Zapisz jako HTML** i udostępnianie
  z okna księgi, plik stron rodzinnych (jeden plik i zestaw ZIP). Okno księgi i druk z niego wczytują obrazy
  z internetu.
- **Okno Księga i strony** ma przełącznik **Zdjęcia domów z internetu**: włączony = **Osadź w pliku** (albo **Wczytaj
  z internetu**, gdy tak wybrano w Ustawieniach), wyłączony = **Tylko odnośnik**. To samo ustawienie: przełączenie
  w oknie zmienia też Ustawienia. Pokazuje się tylko, gdy dom wyboru ma obraz:
  - księga: w sekcji **Części księgi** pod **Położenie i mapa domów**, tylko z częścią **Domy**;
  - strony rodu: przy opcji **Domy**, tylko z **W stronach rodzinnych, powiązane z osobami**.
- **Okno Zapisz stronę domu** ma przełącznik **Zdjęcia domów z internetu** zawsze: „Przy zapisie trafiają do pliku;
  zdjęcie, którego nie udało się pobrać, wczytuje się z internetu przy otwarciu pliku.” (z **Wczytaj z internetu**
  w Ustawieniach „Wczytują się przy otwarciu pliku; bez internetu zostaje podpis z odnośnikiem.”). Każde otwarcie
  zaczyna od Ustawień; wybór dotyczy tylko tego pliku i Ustawień nie zmienia ([S10.3.2](#S10.3.2)). Podczas
  pobierania przycisk pokazuje **Zapisywanie…**.
- **Bez sieci** obraz z internetu w pliku nie zajmuje miejsca i zostaje podpis z linkiem.
- **Granice:**
  - wybór zapisany wcześniej jako **Wczytaj z internetu** zostaje **Wczytaj z internetu**;
  - prezent ([A7.9](A7-book-pages-and-export.md#A7.9)) bierze wyniki domów z badania przez most i zdjęcia domów
    z internetu według tego Ustawienia, także **Osadź w pliku** ([S10.10](#S10.10)); od aplikacji 3.35.0 z **Bez
    zdjęć** żadnych obrazów domów ani miejscowości;
  - obraz domu tylko z licencją; obrazy domu i miejscowości tylko z adresem `http` lub `https`;
  - księga daje każdy obraz raz: obraz miejscowości, który już stoi przy wcześniejszym domu rozdziału, się nie
    powtarza;
  - plik nie wczytuje z zewnątrz skryptów, czcionek ani ramek; obraz wczytuje się i pobiera bez informacji, skąd plik
    jest otwierany, i bez danych logowania;
  - w oknie aplikacji obrazy wczytują się zawsze; ustawienie dotyczy tylko plików.
- **Obsługa:** aplikacja: **Ustawienia → Dane i prywatność → Zdjęcia z internetu w wynikach** (**Osadź w pliku** /
  **Wczytaj z internetu** / **Tylko odnośnik**); okno **Księga i strony** → **Zdjęcia domów z internetu**; **Zapisz stronę domu** → **Zdjęcia
  domów z internetu**.
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj Vložit do souboru: app:cec37037 src/web-pictures.ts (WEB_PICTURE_TIMEOUT_MS 10 s, WEB_PICTURE_EDGE_PX 800, WEB_PICTURE_PARALLEL 4, JPEG / PNG s průhledností / vlastní bajty, cache na jedno uložení, referrerPolicy no-referrer, credentials omit, nepřišlý obrázek zůstane <img> z webu; Commons přes API origin=*) · src/settings.ts getOutputWebPhotos (undefined → embed, true → load, false → link), setOutputWebPhotos (přepínač: zapnuto embed, kromě load), isOutputWebPhotosEmbed · src/ui/house-page-ui.ts (fileHintEmbed / fileHint podle Nastavení, runBusy busy.saving) · src/ui/book-ui.ts saveOrShareBook (jen soubor z okna knihy) · src/ui/family-pages-ui.ts buildPagesFile webPictureEmbedder (jeden soubor i ZIP) · src/gift-package.ts bez embed (houseResearch null) · index.html output-web-photos embed · strings.ts outputWebPhotos.embed, settingHint, fileHintEmbed, bookSwitchHint · CHANGELOG.cs.md 3.33.0 Domy · dirigent:spec/145 T8 -->

<!-- zdroj: app:51223455 src/ui/house-page-ui.ts showHouseSaveDialog house-photos (outputWebPhotos.bookSwitch, fileHint, z isOutputWebPhotos, HouseSaveChoice.webPhotos) · app:45d99711 src/settings.ts isOutputWebPhotos (výchozí true), setOutputWebPhotos · index.html output-web-photos-setting (settings.groupData) · src/ui/misc.ts output-web-photos · src/house-page.ts housePicturesOf, webPictures (c.app vždy), pictureImg (alt "", referrerpolicy no-referrer, bez onerror), look.images jen s license, town.pictures safeHttpUrl · src/book-houses.ts picturesHtml (seen: obrázek jednou za kapitolu, P.lookPictures) · src/ui/book-ui.ts book-house-photos (kniha: avail.houses && parts.houses && housePicturesOf; stránky: houses === 'pages'), data-switch webPhotos → SettingsManager · strings.ts outputWebPhotos.setting, load, link, settingHint, bookSwitch, bookSwitchHint; book.dialogTitle, dlg.parts, dlg.houseMaps · dirigent:spec/145 T8, prace/1128-app-dum-export-navrh-fotky -->

<a id="S10.7.2"></a>
### S10.7.2 Zdjęcie domu w badaniu: `strom house add look-picture`, `strom house picture`

Zdjęcie, które pokazuje sam dom, badanie zapisuje w materiałach domu, z autorem, licencją i odnośnikiem do źródła.
Zdjęcie, na którym dom jest wśród innych (nawsie, ulica), zostaje tylko odnośnikiem.

- **Przejęcie:** strom sam pobiera plik: jedno żądanie w tempie strony, według jej robots.txt, tylko https, tylko
  obraz (JPEG, PNG, WebP, GIF, TIFF), najwyżej 25 MB; gdzie źródło oferuje mniejszą wersję, bierze ją (około 1920 px;
  gdzie strona oferuje tylko swoje stałe szerokości, najbliższą z nich). Zapisuje go jako zdjęcie domu i obraz jego
  wyglądu. Licencja i autor zapisują się tak, jak podaje je źródło; o przejęciu nie decydują. Ta sama strona ponownie
  zastępuje zdjęcie, nigdy dwa.
- **Zadanie wyglądu** ([S10.7](#S10.7)) przejmuje zdjęcie domu samo.
- **Wcześniej znalezione zdjęcia** przejmuje `strom house picture` na słowo człowieka: zadanie wyglądu, które tylko
  przejmuje zdjęcia, idzie w kolejce pierwsze. Badanie odrzuca dom bez adresu zdjęcia domu i dom, którego zdjęcie
  jest już przejęte.
- **W aplikacji:** **Przejmij zdjęcie domu** w sekcji **Wygląd domu** i w **⋯** strony domu; stan „Przejęcie zdjęcia
  w kolejce.” albo „Przejęcie zdjęcia trwa.”. Z zapisanego zdjęcia powstaje portret domu ([S10.3.5](#S10.3.5)).
  **Przejmij zdjęcie domu** zostaje także po kontroli wyglądu, która skończyła się „automatycznie więcej się nie da”.
- **Obsługa:** terminal: `strom house add look-picture <dom> --url <strona> --file <plik> --credit … --license …`
  (`--overview`: tylko odnośnik), `strom house picture <dom> [--yes]`.
- **Obowiązuje od:** badanie 1.44.0 (aplikacja 3.39.0)

<!-- zdroj: strom help house add look-picture, strom help house picture · research:4bb83f65 CHANGELOG.cs.md 1.44.0 „Obrázek domu“ · app:e6b1954a, a6078140 strings.ts houses.portrait.take, takeQueued, takeRunning, notTaken · dirigent:spec/145 T14 -->

<a id="S10.7.3"></a>
### S10.7.3 Wyszukiwanie zdjęcia domu: `strom house candidates`, `strom house add look-map`

Zdjęcia domu szuka zadanie wyglądu ([S10.7](#S10.7)) i zadanie, które szuka tylko zdjęcia („Odszukanie zdjęcia domu
<dom>”, [S10.3.6](#S10.3.6)). Otwarte serwisy pyta strom sam (`strom house candidates`), nigdy narzędzia sieciowe
agenta; agent tylko wybiera i przejmuje.

| Krok | Co strom przeszukuje |
|---|---|
| 1 | Wikimedia Commons: wolne obrazy do 150 m od punktu domu i z kategorii miejscowości, które podają numer domu |
| 2 | Wikidata: obiekty blisko punktu (300 m, z punktem miejscowości 1500 m) z obrazem: zabytek, kościół, młyn |
| 3 | stare wolne obrazy miejscowości: grafiki i pocztówki w Krameriusie Morawskiej Biblioteki Krajowej; tylko w Czechach, dla miejscowości raz w miesiącu |
| 4 | widok z mapy: czy przy domu da się wyciąć ortofotomapę (`strom house add look-map`) |

- **Kandydaci:** najpierw ci z numerem domu, potem najbliżsi. Przy każdym strona, adres pliku (zmniejszonego do
  1920 px, gdzie jest większy), licencja i autor tak, jak podaje je źródło, i czy licencja jest wolna.
- **Tempo:** zapytania idą jedno po drugim w tempie serwisu (co najmniej 2 s, według robots.txt i zasad serwisu);
  Wikimedia Commons i Wikidata tylko przez ich API, tak jak pozwalają na to ich zasady dla botów. Na przeciążony
  serwis strom chwilę poczeka, potem powie, że jest przeciążony.
- **Punkt:** punkt, który przyszedł z żądaniem, inaczej punkt domu ze znanym położeniem ([S10.6.3](#S10.6.3)). Dom
  bez znanego położenia: kroki 1–4 odpadają i strom szuka tylko według ulicy i numeru, w kategorii miejscowości
  i wyszukiwaniem ulicy, numeru i nazwy miejscowości na Wikimedia Commons; bierze tylko zdjęcia, które wymieniają
  jedno i drugie. Nigdy nic przy punkcie miejscowości.
- **Wybór:** agent przejmuje obraz, który na pewno pokazuje ten dom (numer w nazwie lub w kategorii, najbliższy, co
  mówi wygląd), przez `strom house add look-picture` ([S10.7.2](#S10.7.2)).
- **Widok z mapy:** gdy żaden obraz nie pokazuje domu, strom wycina dzisiejszą ortofotomapę ČÚZK przy punkcie domu:
  120 × 90 m w terenie, 1024 × 768 px, jedno żądanie. Zapisuje ją jako materiał domu i obraz wyglądu rodzaju mapa,
  z podpisem „ČÚZK – on-line” i licencją CC BY 4.0. Nowy wycinek zastępuje stary, nigdy dwa. Nigdy zamiast obrazu
  samego domu.
- **Koniec zadania:** przejęte zdjęcie, widok z mapy albo kontrola wyglądu „automatycznie więcej się nie da” z tym, co
  agent przejrzał. Wtedy aplikacja pokaże **Nie znaleziono portretu** ([S10.3.6](#S10.3.6)). Zadanie, które szuka
  tylko zdjęcia, nie robi nic innego; krótki wygląd zapisuje tylko tam, gdzie żadnego nie ma.
- **Panoramy ulic** (Street View, Mapy.com) nie weźmie żadne narzędzie; zrzut z nich jest zadaniem ręcznym człowieka
  ([S10.3.6](#S10.3.6)).
- **Granice:**
  - widok z mapy tylko przy domu, którego punkt podał człowiek albo badanie ma go co najmniej ze średnią pewnością,
    i tylko na obszarze serwisu; punkt szacowany pokazałby dom sąsiada;
  - `strom house picture --find`: najwyżej 100 domów naraz, na początek kolejki w podanej kolejności; dom
    z przejętym zdjęciem pomija (widok z mapy się nie liczy); w terminalu pyta, bez terminala trzeba `--yes`;
  - obraz bez wolnej licencji tylko z włączonym ustawieniem [S10.7.4](#S10.7.4).
- **Pilnuje kod:** zapytania do serwisów, tempo, kandydaci, wycinek mapy i jego warunki. **Tylko metodyka:** wybór
  kandydata.
- **Obsługa:** terminal: `strom house candidates <dom>`, `strom house add look-map <dom>`,
  `strom house picture <dom…> --find [--town <miejscowość>] [--points <json>]`; aplikacja [S10.3.6](#S10.3.6).
- **Obowiązuje od:** badanie 1.44.0

<!-- zdroj: research:e859671f src/core/housefind.ts (COMMONS_RADIUS_M 150, WIKIDATA_RADIUS_M 300, WIKIDATA_TOWN_RADIUS_M 1500, THUMB_WIDTH 1920, Kramerius jednou za měsíc pro obec, kroky 1–4, bod pro výřez: člověk nebo jistota medium/high), assets/housesources.json (cz: old-pictures Kramerius MZK, ortho-cut), assets/maplayers.json attribution „ČÚZK – on-line“, assets/archives.json automatedUse Commons a Wikidata · src/core/houseauto.ts recordPictureSearch (pictureSearch found/text) · assets/method/house.md „Looking for a picture of the house“ · cs.json house.look.find.what/why/done · strom help house candidates, house add look-map, house picture (--find, --town, max 100, has) · dirigent:spec/145 T15 rozhodnutí 14. 12. (N1 API Wikimedie, 1 dotaz, 2 s) -->

<a id="S10.7.4"></a>
### S10.7.4 Obrazy do użytku prywatnego

Ustawienie badania **Obrazy bez wolnej licencji do użytku prywatnego** (`houses.privatePictures`, domyślnie
wyłączone). Włączone pozwala agentowi przejąć zdjęcie domu z dowolnego miejsca w sieci także bez znanej licencji
(`strom house add look-picture --private`); zdjęcie zostaje oznaczone jako prywatne. Strony, które odmawiają
narzędziom automatycznym, zostają pominięte: tylko odnośnik.

- **Oznaczenie:** podpis „<autor> · licencja nieznana · użytek prywatny” w aplikacji, w księdze i w zapisanej stronie
  domu, zawsze ze źródłem.
- **Wyniki dla innych:** **Wyślij rodzinie**, **Podarować rodowód** i strony rodu (**Księga i strony**) niosą taki
  obraz tylko jako odnośnik: „Obraz tylko do użytku prywatnego · Źródło: <strona> ↗”; z pliku wypada portret i zdjęcie,
  z którego jest wycięty, źródło zostaje. Przełącznik **Także obrazy prywatne** („Obrazy bez znanej licencji domyślnie
  idą tylko jako link.”) jest tylko przy drzewie z takim obrazem; domyślnie wyłączony, wybór się nie zapamiętuje.
- **Zrzut z panoramy** wstawiony przez człowieka ([S10.3.6](#S10.3.6)) jest także obrazem do użytku prywatnego.
- **W aplikacji:** **Badanie dla drzewa › Źródła** pod **Historia domów**: **Do użytku prywatnego: także obrazy bez
  wolnej licencji** („Takie obrazy są oznaczane; materiały dla innych zawierają tylko link do nich.”). Zapisuje się od
  razu przez most; gdy badanie odmówi, pod wierszem stoi dlaczego („Nie udało się zmienić ustawienia.”).
- **W terminalu:** przed włączeniem pyta („Przejmować w tym badaniu także zdjęcia domów bez wolnej licencji? …”).
- **Granice:**
  - włączyć może tylko człowiek: w terminalu, w oknie systemu, którego agent nie widzi, albo w aplikacji; agent
    nigdy. Wyłączyć może każdy. Ustawienie czyta się tylko z plików ustawień, nie ze zmiennej ani z przełącznika
    polecenia;
  - wiersz w aplikacji tylko z badaniem, które zna to ustawienie, i nie na sparowanym urządzeniu (to ustawienie
    komputera); bez połączenia z mostem jest nieaktywny.
- **Pilnuje kod:** włączenie tylko przez człowieka, oznaczenie i odnośnik zamiast obrazu w wynikach dla innych.
- **Obsługa:** aplikacja: **Badanie → Więcej → Badanie dla tego drzewa… → Źródła**; terminal:
  `strom config set houses.privatePictures on|off [--for-tree]`.
- **Obowiązuje od:** badanie 1.44.0, aplikacja 3.39.0
- **Od aplikacji 3.44.0:** portret prywatny nie jest drukowany także w księdze rodu; zamiast niego jest tam widok
  z góry albo nic. Prywatny widok z góry nie trafia do żadnego wyniku.

<!-- zdroj 3.44.0: app:89827f6a0 -->
<!-- zdroj: research:e859671f src/core/config.ts houses.privatePictures (choice off|on, tree, env „“: jen soubory), privatePictures() · src/commands/setup.ts privatePicturesDecision (requireHuman, STROM_FOR_APP bez agenta, vypnout kdokoli; ui.consent.pictures(.tree)) · cs.json log.setting.name.houses.privatePictures, ui.consent.pictures.tree · assets/method/house.md (--private, web, který automatické nástroje odmítá: jen odkaz) · app:849ade8b src/ui/research-tree-settings-ui.ts researchPrivatePicturesHtml (settings.privatePictures, ne researchDeviceState, pod Historií domů, !up disabled), setResearchPrivatePictures (privateSettingErr, held, locked) · src/privacy.ts applyPrivatePictures (portrait i photo pryč, portraitSource zůstane) · src/house-page.ts privatePortraitLinkHtml, pictureCredit · src/ui/share-ui.ts (share-private, při každém otevření vypnuto), src/ui/gift-tree-ui.ts, src/ui/book-ui.ts (jen pages, volba souboru, nepamatuje se), houses.ts treeHasPrivatePictures · strings.ts houses.portrait.privateSetting*, privateOut*, privateOnlyLink, privateUse -->

<a id="S10.8"></a>
## S10.8 Własna kwerenda i materiał do domu

Własną kwerendę domu (notatki, wypisy, linki) można przekazać badaniu. Tekst zostaje zapisany bez zmian jako materiał
„własna kwerenda”, a zadanie przejęcia wpisuje go do domu bez ponownego szukania.

- **Co przyjmuje:** `.md`, `.markdown`, `.txt`, plik lub folder. Dom rozpoznaje po pierwszym nagłówku, inaczej po
  nazwie pliku; dwa numery to dwa domy. Ten sam plik drugi raz: „już przejęto”.
- **Niejasne** (miejscowość nie jest miejscem badania, kilka miejsc o tej samej nazwie, domu nie ma w drzewie) pyta
  w terminalu („Który dom?”, **dodać dom …**, **nie przejmować pliku**); niczego nie zgaduje.
- **Linki w tekście** są oznaczane jako przejrzane; linki w sekcji z nagłówkiem „ručně” lub „badatelna” zostają do
  ręcznego przejrzenia.
- **Zadanie przejęcia** („Przejąć kwerendę domu <dom>”): jedno na dom, kolejny plik jest dodawany. Agent niczego nie
  szuka, pewność daje taką, jaką daje tekst (nigdy wyższą), zmianę numeracji tylko jako propozycję. Dane ze źródłem
  w sieci czyta dopiero zadanie domu ([S10.6.2](#S10.6.2)). Stan domu **własna kwerenda czeka na przejęcie**.
- **Materiał do domu** (plik lub wspomnienie): **Dołącz materiał…**. Świadek z nazwiska tylko za zgodą. Z włączoną
  Historią domów zakłada zadanie domu (przy gotowym domu zadanie wyglądu, [S10.7](#S10.7)); z wyłączoną jest tylko
  zapisywany.
- **Plik, który badanie już ma:** partia z domu nie wysyła go do badania ponownie. Po zamknięciu partii aplikacja sama
  dołącza go do domu, najwyżej po 500 plików naraz. Gdy dom plików nie przyjmie, mówi to koniec partii: „To, co badanie
  już miało, nie jest dołączone do domu <dom>: <powód>”. Partia, w której nie ma nic nowego, kończy się „Już
  w Materiałach” z tytułem pliku i „Dołączony do domu <dom>.” ([A3.5](A3-evidence-in-the-app.md#A3.5)).
- **Plik z Materiałów:** plik badania można dołączyć do domu także w oknie **Materiały**: **Połącz z…** → **Dom**
  ([A3.5.4](A3-evidence-in-the-app.md#A3.5.4)). Wtedy jest w **Materiały domu** przy domu w oknie **Domy** i w **Gdzie
  użyto** przy pliku ([A3.5.3](A3-evidence-in-the-app.md#A3.5.3)).
- **Z domu do Materiałów:** **Pokaż w Materiałach ›** obok **Materiały domu** na stronie domu otwiera okno
  **Materiały** z filtrem **Dom** na tym domu ([A3.5.1](A3-evidence-in-the-app.md#A3.5.1)); tylko w aplikacji,
  z badaniem, które mówi, do których domów plik należy.
- **Granice:**
  - `.html`, `.htm` i plików w podfolderach nie przyjmuje, tylko je wypisuje;
  - zadanie przejęcia przy wyłączonej Historii domów nie jest odkładane;
  - agent bez terminala niejasnego pliku nie przejmie, zwraca polecenia do uzupełnienia;
  - załączniki (obrazy, dane map) tylko z wolną licencją.
- **Obsługa:** aplikacja: ⋯ przy domu → **Przejmij kwerendę z pliku…** (otwiera terminal), **Dołącz materiał…**;
  okno **Materiały** → **Połącz z…** → **Dom**; terminal: `strom house import <plik|folder> [--house <plik>=<dom>] [--skip <plik>]`,
  `strom house add material <dom> --input I…` lub `--memory "<tekst>"`.
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0
- **Pilnuje kod:** pytanie o niejasne, zgoda świadka, zadanie przejęcia. **Tylko metodyka:** pewność z tekstu,
  licencje załączników.

<!-- zdroj: research:src/commands/house.ts import 927, material 809–830 · src/core/houseimport.ts · assets/terms/houses.json (ručně, badatelna) · cs.json ui.house.import.*, house.takeover(.why), ui.link.what.house.import · src/core/houseauto.ts houseTaskForMaterial (top false) · assets/method/house.md house-takeover · app:strings.ts houses.st.takeover, takeoverNote · commity 5703ae19, 4a6869fd, f766c63f · nálezy: materiál k domu nejde na vršek (komentář × kód), licence materiálu jen metodika · 1128: app:fc290355 src/ui/batch-ui.ts noteHad (media/known, PUT /media, batch/done known, zip known), batchHadToHouse (POST /houses/material po 500, house.material, hadHouseFailed), batchNothingNew, batchHadHtml · strings.ts batch.hadTitle, hadOne, hadHouse, hadHouseFailed · app:7389ceb2 src/ui/material-attach-ui.ts (záložka Dům) · src/ui/house-material-ui.ts renderHouseMaterialsHtml (houses.materials) · app:f527db12 src/ui/material-uses-ui.ts materialHouseRow · 145 T9: app:dd4b37f4 src/ui/house-page-ui.ts, src/house-page.ts showInMaterials, src/ui/materials-window.ts (okno na domě) -->

<a id="S10.9"></a>
## S10.9 Omówić dom z agentem

**Omów z agentem** otwiera rozmowę z agentem o jednym domu. Agent najpierw wczytuje dom, szkielet miejscowości, metodę
domów i listę źródeł; zapisuje tylko to, co ustali, ze źródłem, a zadanie następcze zakłada tylko wtedy, gdy człowiek
o nie poprosi.

- Przed startem terminal pyta: „rozmowa z agentem (<agent>) o domu <dom>: co znajdzie, zapisze przy domu.” i mówi, że
  agent pracuje w ramach subskrypcji lub kredytu AI.
- **Granice:**
  - tylko z badaniem, w którym pracuje agent: nie w Archiwum Strom, przy badaniu, które czeka na agenta, ani przy
    przykładzie ([S9.4](S9-trying-the-sample.md#S9.4));
  - dom musi mieć zapis lub osoby drzewa.
- **Obsługa:** aplikacja: ⋯ przy domu w oknie **Domy** i ⋯ strony domu → **Omów z agentem** (oznaczenie **AI +
  terminal**); terminal: `strom chat --house <dom>`.
- **Obowiązuje od:** aplikacja 3.33.0, badanie 1.38.0

<!-- zdroj: app:src/ui/house-material-ui.ts houseChatPossible, houseChatLink (do=chat) · strings.ts houses.discuss · commit 955323be · research:src/core/links.ts 525–546 (chat bez with), src/cli/menu-links.ts houseChat, src/commands/start.ts 165–235 (strom chat --house, ui.chat.house.say) · cs.json ui.link.what.chat.house, ui.link.cost · src/core/live.ts AGENT_FEATURES house.chat, forDemo · commity 8561e5b1, 9242429a · dirigent:spec/145 T2 · nález N5: ve stromu jen ke čtení akce zůstává, když ji výzkum dovolí -->

<a id="S10.10"></a>
## S10.10 Domy w księdze i na stronach

- **Księga domu:** wybór **Dom** („rodzina domu przez pokolenia”) daje księgę o jednym domu: wszyscy z zapisem w domu,
  według urodzenia, z rodzinami („Rodzina domu przez pokolenia: N osób z lat …–…, z małżonkami i dziećmi urodzonymi
  w domu.”). Domyślnie dom osoby w centrum, inaczej dom z historią z największą liczbą osób; **Wybierz dom** proponuje
  **Domy z historią** i **Pozostałe domy**. Opcja **Ostatnie 100 lat tylko z nazwiska** (domyślnie włączona): osoby
  z mniej więcej ostatnich 100 lat tylko z imienia, nazwiska i roli, bez dat. Ze strony domu **Otwórz w książce…**
  otwiera księgę na tym domu.
- **Rozdział Domy** w księdze: domy osób księgi z historią ([S10.1](#S10.1)) lub z gotową historią z badania; przy
  domu opowieść ([S10.14.2](#S10.14.2)), nazwa, wygląd z obrazami domu i miejscowości ([S10.7.1](#S10.7.1)), numery
  w czasie, oś czasu, właściciele,
  mieszkańcy, osobliwości, położenie ([S10.3.4](#S10.3.4)) i źródła jako numerowane przypisy. Domyślnie włączony, tylko gdy drzewo ma co najmniej jeden dom z gotową historią. **Indeks domów** tylko
  z rozdziałem Domy.
- **Strony rodu i Strony drzewa** ([A7.5](A7-book-pages-and-export.md#A7.5)): opcja **Domy**: **W stronach
  rodzinnych, powiązane z osobami** (domyślnie; domy z historią z okresem i pokoleniami, **Indeks domów** za
  miejscowościami i strona każdego domu), **Tylko wzmianka o domu, bez jego stron**, **Bez domów**. Jest proponowana,
  gdy osoby wyboru mieszkały w domu z historią. Oś czasu rodu ma chip **Domy ⌂** ([S10.11](#S10.11)).
- **Granice:**
  - księga i strony podają położenie z przełącznikiem **Położenie i mapa domów** przy każdym domu, którego położenie
    nie jest ukryte ręcznie ([S10.3.4](#S10.3.4)); wydarzenia wrażliwe i wydarzenia badania z mniej więcej ostatnich
    100 lat pomijają ([S10.3.2](#S10.3.2)), a księga pisze wtedy przy domu „Wydarzenia po <rok> r. nie są podawane
    w książce.”;
  - strony nie podają o domach niczego z mniej więcej ostatnich 100 lat, poza opowieścią o domu i położeniem;
  - opowieść z żyjącą osobą księga i strony pomijają tylko przy wyłączonym **Opowieści o domach z żyjącymi osobami**
    ([S10.14.2](#S10.14.2));
  - strony biorą domy z historią według progu ([S10.1](#S10.1)), księga także domy z gotową historią z badania;
  - wybór **Dom** tylko w drzewie z domem z numerem i tylko dla księgi; prezent
    ([A7.9](A7-book-pages-and-export.md#A7.9)) ani obraz go nie mają;
  - strony i księga w prezencie biorą domy według zapamiętanego wyboru księgi i stron, a z mostem do badania także
    wyniki domów z badania (wygląd, obrazy, zdjęcia z internetu, [S10.7.1](#S10.7.1)); położenie i mapę domów dają
    według przełącznika prezentu **Położenie i mapa domów**, nie według wyboru księgi ([S10.3.4](#S10.3.4));
  - od aplikacji 3.35.0 księga w prezencie bez zapamiętanego wyboru ma rozdział **Domy** i **Indeks domów** jak okno
    księgi: włączone, gdy badanie ukończyło historię któregoś domu paczki. Opowieściami o domach rządzi przełącznik
    prezentu ([S10.14.2](#S10.14.2)).
- **Obsługa:** aplikacja: eksport **Księga rodu** → **Dom**, część **Domy**, **Indeks domów**, **Położenie i mapa
  domów**, **Zdjęcia domów z internetu**, **Opowieści o domach z żyjącymi osobami**; Strony rodu i Strony drzewa →
  **Domy**, **Położenie i mapa domów**, **Zdjęcia domów z internetu**, **Opowieści o domach z żyjącymi osobami**;
  **Podarować rodowód** → **Położenie i mapa domów**, **Opowieści o domach z żyjącymi osobami**, **Ustawienia
  księgi…**, **Ustawienia stron…**.
- **Obowiązuje od:** aplikacja 3.33.0
- **Od aplikacji 3.40.0:** strony rodu ze stronami domów mają pod **Indeksem domów** stronę **Galeria domów**
  z tymi samymi domami i zdjęciami ([S10.2.3](#S10.2.3)).
- **Od aplikacji 3.40.0:** właściciele i mieszkańcy idą w księdze według lat ([S10.3](#S10.3)); imię spoza drzewa
  jest kursywą, a przy domu z takim imieniem pod jego pierwszą tabelą osób stoi raz „Imiona zapisane kursywą nie
  występują w drzewie.” Możliwej rodziny ani okna zbadanego okresu księga nie ma ([S10.3.2](#S10.3.2)).

<!-- zdroj 3.40.0: app:b3ad421c src/book-houses.ts who (kurzíva bez osoby), outside (u každého domu: book.housesOutside pod tabulkou držitelů, jinak obyvatel) · app:e4345dcd houseHoldersChronological -->
<!-- zdroj: app:src/book-options.ts (book.dlg.kind.house, kindHint.house, chooseHouse, housesHistory, housesOther, dlg.houseScope, houseRecent, bookHouseRecent, parts.houses, parts.houseIndex, bookHouseDefaults, unavailable.houses, unavailable.houseIndexChapter, unavailable.houseIndex), src/book-houses.ts, src/book.ts houseOutputFilter, book.houseIndexProtected, src/lineage.ts case 'house' · src/family-pages.ts 709 outputHouses (overThreshold), src/ui/book-ui.ts 521 familyPages.housesRow, housesOpt.pages/mention/none · page.openInBook · commity 26a28e96, ffc93153, a9f8f9cd, d7db62b4, 5b4d880a, 230afefd, f5b46c5b, 8d93f0d5 · dirigent:spec/145 T6 · T3 poloha v knize: app:438de916 (book.houseChapterProtected) · T4 vyprávění v knize: app:d7f65e13 src/book-houses.ts · T8 koncept a fotky: app:45d99711 src/book-houses.ts picturesHtml, src/book.ts webPhotos, src/family-pages.ts webPhotos · nález N10 (výstupy podle prahu × kniha i s hotovou historií) · 1128: app:28099151 src/book.ts houseStoryForOutput (houseStoriesLiving), src/family-pages-html.ts setStoryHouses, src/ui/book-ui.ts book-house-stories · T10: app:51223455 src/ui/book-ui.ts book-house-maps (outputHouseLocation.housesSwitch; kniha bookHouseMapsState, stránky housesWithLocation), src/house-privacy.ts houseOutputFilter (locationBy manual|output), book.houseChapterProtected · app:6ec8204e src/gift-package.ts (env.pages, env.book z paměti knihy, houseMaps: settings.houseLocations), src/ui/gift-tree-ui.ts giftHouseShots (houseResearch () => null) · 3.33.0: app:a2df1910 src/gift-package.ts houseResearch (most, loadBookHouseResearch), houseShots s výsledky výzkumu (houseOutputFilter: user.location, jinak research.location), webPhotos a embedWeb podle Nastavení, houseStoriesLiving false · 3.35.0: app:d51df223 src/gift-package.ts (settings.photos: bez webových obrázků a výřezů; houseStoriesLiving z GiftSettings; kniha bookHouseDefaults finishedHouses), src/ui/gift-tree-ui.ts gift-house-stories (treeHasHouses, pages nebo book), pagesSettings, src/gift-memory.ts, src/__tests__/gift-houses-outputs.test.ts · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T8 -->

<a id="S10.11"></a>
## S10.11 Domy w innych miejscach aplikacji

| Gdzie | Co |
|---|---|
| strona osoby | adres wydarzenia w domu to link do domu; w **Miejscach** wiersz **Domy** z „Dom <numer> ›” i latami osoby w domu |
| edytor osoby | od aplikacji 3.35.0 za wierszem **Ród** dom, w którym osoba mieszkała ostatnio, „+N” i pozostałe domy w menu ⋯ ([A4.2](A4-surnames-and-families.md#A4.2)) |
| oś czasu | dymek wydarzenia podaje dom |
| oś czasu rodu | chip **Domy ⌂**: wżenienie, wyjście z domu, ostatni w domu |
| mapa | warstwa **Domy rodu** (domyślnie włączona, tylko gdy któryś dom ma punkt); dom bliżej niż 30 px od punktu miejscowości zostaje w miejscowości, dopóki mapa się nie przybliży; w migracji domów nie ma |
| okno **Miejsca** | przy miejscowości **Domy rodu** z listą; **Domy w miejscowości ›**; pozycja **Historia domu <numer>** |
| Tabela | kolumna **Dom** (dom urodzenia lub wydarzenia, link do strony, starszy numer w nawiasie); przy związkach **Dom ślubu**; chipy **W domu z historią** i **Bez domu** ([A6.7.2](A6-views.md#A6.7.2), [A6.7.6](A6-views.md#A6.7.6)); wiersze **Domy** w aplikacji nowszej niż 3.41.0 ([A6.7](A6-views.md#A6.7)) |
| listy osób | warunki **Mieszkał(a) w domu**, **Ma dom**, **Mieszkał(a) w domu z historią** i **Wszedł(a) do domu przez ślub** (także w latach), według urodzenia, ślubu, spisu, miejsca zamieszkania i zgonu ([A11.2.5](A11-lists-of-people.md#A11.2.5)) |
| Statystyki | temat **Domy** **Według domu** (z **Okres**, **Dom ›**) albo **Według miejscowości** (**Domy miejscowości ›**); najdłużej jedna rodzina, wżenienie ([A13.6](A13-tree-statistics.md#A13.6)) |
| **Przegląd drzewa** | **Ciekawostki** zaczynają się blokiem **Domy** (z historią, najdłużej jedna rodzina, [A13.6](A13-tree-statistics.md#A13.6)); szczegóły rodu mają daną **Domy** z głównym domem rodu ([A4.1](A4-surnames-and-families.md#A4.1)) |
| **Jakość danych** | kontrole domów w **Sprawdź drzewo…** ([A5.8](A5-tree-check.md#A5.8)) |
| **Co wie badanie** | pas **Domy** z właścicielami, mieszkańcami i wyglądem, także w osobnym oknie Przeglądu ([S3.7.2](S3-what-the-research-knows.md#S3.7.2)) |
| wyszukiwanie | grupa **Domy** nad osobami (najwyżej 5); przy osobie znalezionej po numerze domu **Dom ›** |
| kolejka i **Czeka na załatwienie** | zadania **Historia domu <numer>, <miejscowość>**, **Przejmij kwerendę domu <numer>**, **Szkielet miejscowości <miejscowość> dla domów**; **Strona domu ›**; pytanie domu z „Dom <numer> ›”; nowa wersja opowieści „Opowieść o domu <numer> czeka na zatwierdzenie” ([S10.14](#S10.14)) |
| okno **Materiały** | **Połącz z…** → **Dom** dołącza plik badania do domu ([A3.5.4](A3-evidence-in-the-app.md#A3.5.4)); **Gdzie użyto** ma wiersz **Dom** z linkiem do strony domu ([A3.5.3](A3-evidence-in-the-app.md#A3.5.3)); filtr **Dom** i na stronie domu **Pokaż w Materiałach ›** ([A3.5.1](A3-evidence-in-the-app.md#A3.5.1)) |
| opowieść osoby | w aplikacji link **Dom <numer> ›** do domu z zatwierdzoną opowieścią (aplikacja nowsza niż 3.41.0: także ze szkicem) ([S10.14](#S10.14)); w księdze i na stronach rodu także do szkicu ([S10.14.2](#S10.14.2)) |
| GEDCOM | zapis `_HOUSE` tylko dla domu z nazwą lub połączonego (miejscowość, numery z datą, nazwa, „ten sam dom”); rozdzielenie, położenie, ręczne ukrycie położenia i odkryte wydarzenia tylko w JSON (od aplikacji 3.37.0 także w GEDCOM, [S10.15](#S10.15)); opowieści o domu GEDCOM nie przenosi |

- **Badanie i `_HOUSE`:** `strom sync` czyta domy z GEDCOM aplikacji jako słowo człowieka: nazwę, brakujący numer
  i „ten sam dom”. Niczego nie usuwa; miejscowość, która nie jest miejscem badania, tylko zgłasza. Badanie nie zapisuje
  `_HOUSE` do pliku; od badania 1.42.0 zapisuje go do pliku dla aplikacji i czyta także rozdzielenie, położenie,
  ukrycie i odkryte wydarzenia ([S10.15](#S10.15)).
- **Lista domów badania:** wiersz domu w `GET /houses` i `strom house list --json` ma w `summary` też `located`
  (badanie dało domowi położenie, także potwierdzony punkt człowieka) i `look` (wygląd domu jest znany); funkcje
  mostu `house.located` i `house.lookKnown`. Aplikacja bierze z nich „wygląd znany”
  ([S3.7.2](S3-what-the-research-knows.md#S3.7.2)) i dom z historią bez położenia w kontroli drzewa; przy starszym
  badaniu bez nich tego nie wiadomo.
- **Obowiązuje od:** aplikacja 3.33.0, badanie 1.38.0

<!-- zdroj: app:src/person-page.ts, src/person-houses.ts (integration.ppHouses, 4bb8b52e) · src/rod-timeline.ts, src/house-events.ts (integration.chip, f5b46c5b) · src/map-houses.ts, src/ui/map-houses-ui.ts (houses.mapLayer, 30 px, mapMigOff; 20f6ef91, 31130150, cef1ed0f) · src/ui/house-request-ui.ts familyHouses.* (fa5df8fb) · Tabulka integration.tableCol (fc7aced0) · ruleLivedIn, ruleYears (9cfd8ef1) · src/ui/tree-stats-ui.ts statsHouses, statsLongest, statsMarriedIn (6acc0762) · src/house-search.ts searchGroup, searchHouse (dfe6c13d) · src/house-tasks.ts taskHouse, taskImport, taskSkeleton (4e322dec) · src/ged-houses.ts (d3fd1e86) · research:src/core/housesync.ts planHouses, applyHouseChange (3fbde6b7), ui.sync.house.* · nález: _HOUSE jen jedním směrem · 145 T9: app:597a5e13, e80dd3bc, 6919edc8 (Statistiky), 9398ed69 (Přehled stromu, rod), 8808026a (pravidla seznamů), e1d7dc37, c7af1b3f (Tabulka), dd498b1f, a82334f1 (Co ví výzkum, okno Přehledu), dd4b37f4 (Materiály), 385cce37 src/house-bridge.ts located, look · src/validation.ts checkHouses · research:3bfe7c4f src/core/houses.ts, src/core/live.ts summary.located, summary.look, /status house.located, house.lookKnown · CHANGELOG.cs.md 3.33.0 „Domy v celém stromu“ · 1128: app:7389ceb2 src/ui/material-attach-ui.ts (attachTarget.house), app:f527db12 src/ui/material-uses-ui.ts materialHouseRow, app:28099151 src/book.ts storyHouses, src/ui/house-page-ui.ts houseHasStory (status final) · 3.35.0 editor osoby: app:09c7afac src/ui/person-modal.ts, src/person-houses.ts lastPersonHouse -->

<a id="S10.12"></a>
## S10.12 Polecenia `strom house`

| Polecenie | Co robi |
|---|---|
| `strom house list [--town <miejscowość>]` | domy drzewa, z zapisem i tylko z faktów: dom, miejscowość, numer, nazwa, osoby, lata, stan |
| `strom house show <dom>` / `--town <miejscowość>` | cały dom / szkielet miejscowości |
| `strom house sources` | krainy domów badania i stan ich źródeł; `--region <kraina>` cała lista krainy (badanie nowsze niż 1.47.0, [S10.5.2](#S10.5.2)) |
| `strom house sources <dom>` | lista źródeł zadania ([S10.6.1](#S10.6.1)) |
| `strom house sources find --region <kraina>` | ustalić źródła krainy, także ponownie, na słowo człowieka (badanie nowsze niż 1.47.0, [S10.5.2](#S10.5.2)) |
| `strom house add <miejscowość> <numer> [--name]` | nowy dom, także bez osób drzewa |
| `strom house add <rodzaj> <dom> …` | wpis do domu: wydarzenie, właściciel, mieszkaniec, numer (`--proposed`), położenie (także `--none`: nieustalone, [S10.6.3](#S10.6.3)), przejrzano, do ręcznego przejrzenia, nie wiadomo, tylko w czytelni, wygląd, kontrola wyglądu, obraz, zdjęcie domu (`look-picture`), widok z mapy (`look-map`), nazwa terenowa, mapa, podsumowanie, materiał, nazwa |
| `strom house add street --town <miejscowość>` | zmiana nazwy ulicy albo przenumerowanie jej domów w szkielecie miejscowości (od badania 1.44.0, [S10.6.3](#S10.6.3)) |
| `strom house confirm <dom> renumber\|location\|not-same` | słowo człowieka ([S10.1.2](#S10.1.2)) |
| `strom house import` | własna kwerenda ([S10.8](#S10.8)) |
| `strom house request` | zamówienie domu ([S10.4.1](#S10.4.1)) |
| `strom house story <dom>` | zamówienie opowieści o domu ([S10.14.1](#S10.14.1)) |
| `strom house picture <dom>` | przejęcie zdjęć domu (od badania 1.44.0, [S10.7.2](#S10.7.2)); `--find`: wyszukiwanie zdjęcia domu ([S10.7.3](#S10.7.3)) |
| `strom house candidates <dom>` | zdjęcia domu z otwartych serwisów i czy da się widok z mapy (od badania 1.44.0, [S10.7.3](#S10.7.3)) |
| `strom house manual <dom> --panorama` | zadanie ręczne: zrzut z panoramy ulicy (od badania 1.44.0, [S10.3.6](#S10.3.6)) |
| `strom house extend <dom…> --dir past\|future\|both` | historia domu o jednego właściciela dalej, na słowo człowieka (od badania 1.45.0, [S10.6.5](#S10.6.5)); agent zapisuje koniec okna przez `strom house add window-end` |
| `strom house family add\|result` | agent: może rodzina według zapisu, wynik dalszego badania (od badania 1.45.0, [S10.6.6](#S10.6.6)) |
| `strom house family link\|check\|find` | człowiek: powiązanie wiersza z osobą drzewa (`--same` to ona, `--unlink` usunięcie, [S10.6.7](#S10.6.7)), dalsze badanie hipotezy, znalezienie rodziny w zbadanych domach (od badania 1.45.0, [S10.6.6](#S10.6.6)) |
| `strom house reread <dom> --item u…` | człowiek: ponowne czytanie źródła sprzeczności w podanych latach, `--settled yes\|no` rozstrzygnięte; agent: `strom house reread result` (badanie nowsze niż 1.47.0, [S10.3.11](#S10.3.11)) |
| `strom house add passed\|unknown <dom> …` | agent: zakres czytania (`--range whole\|targeted\|part`, `--years`, `--pages`) i sprzeczność z przejrzanym (`--against`) (badanie nowsze niż 1.47.0, [S10.6](#S10.6)) |
| `strom fixes show\|run\|undo house-people` | zapisani wcześniej ludzie domów, którzy już są w drzewie (od badania 1.45.0, [S10.6.7](#S10.6.7)) |
| `strom fixes house-numbers` | domy zapisane na dwa sposoby |

- **Odwołanie do domu:** `A0001`, klucz (`lhota|16`), `L12 16` lub `Lhota 16`. Niejednoznaczne odwołanie badanie
  odrzuca.
- **Opowieść i wygląd na liście** (`strom house list --json`, dla aplikacji także most `GET /houses`; od badania
  1.40.0):
  - każdy dom ma `story`: opowieść zatwierdzona (`final`), szkic (`draft`, także nowa wersja obok zatwierdzonej) albo
    żadna (`null`);
  - i `look`: wygląd znany (`known`), nieznany (`unknown`: badanie albo człowiek zapisał, że go nie zna) albo nic
    (`null`);
  - przy obu zadanie (`task`), dopóki żyje: w kolejce (`queued`), trwa (`running`), czeka na człowieka (`waiting`),
    odłożone (`held`). Dom tylko z danych drzewa ma oba `null`; Archiwum Strom pokazuje tylko stan, bez zadania;
  - wypis bez `--json` ich nie ma. Aplikacja robi z nich od wersji 3.35.0
    etykiety w oknie **Domy** ([S10.2](#S10.2)).
- **Źródło** wpisu: `--source S… --locator … --url … --from I…`; `--replaces <id>` zastępuje tylko pozycję badania.
- **`strom fixes house-numbers`** porządkuje domy zapisane przed badaniem 1.38.0 tak, że z jednego domu powstały dwa:
  notatka, która jest tylko numerem domu („čp. 13”), trafia do pola domu (notatka zostaje); oznaczenie przed numerem
  („čp. 16” → „16”) i przed ulicą („čp. Dlouhá 12” → „Dlouhá 12”) znika. Notatka z kilkoma numerami zostaje, a badanie
  mówi dlaczego. Na słowo człowieka, bezpłatnie, także w Archiwum Strom; cofnąć można `strom fixes undo house-numbers`
  ([R13](R13-reporting-a-problem.md)).
- **Granice:** przy szkielecie miejscowości (`--town`) tylko przejrzano, do ręcznego przejrzenia, nie wiadomo, tylko
  w czytelni, mapa, podsumowanie, obraz, nazwa terenowa, ulica; podsumowanie, obraz, nazwa terenowa i ulica tylko przy
  miejscowości.
- **Obowiązuje od:** badanie 1.38.0
- **Od badania 1.42.0:**
  - `strom house show` przy nazwie domu mówi, kto ją nadał („nazwane przez osobę”, „nazwane przez import”), i ma
    sekcje **Połączone przez osobę (ten sam dom)** i **Rozróżnione przez osobę (inny dom)** ([S10.15](#S10.15));
  - `strom house add number --proposed` z numerem domu, który człowiek od tego domu oddzielił, badanie odrzuca:
    człowiek powiedział, że to inny dom, i propozycji się już nie robi.

<!-- zdroj 1.42.0: research:784474b3 src/commands/house.ts show (nameBy user|import, same, notSame), cs.json ui.house.nameBy.user, nameBy.import, same, notSame · research:8fbc7093 src/commands/house.ts add number --proposed (notSameAs, numbers[].notSame, appHouseKey → house.body) -->

<!-- zdroj: research:762a82f2, 7b7548b9 src/core/houses.ts HouseRow story/look, HouseStoryState, HouseLookState, taskState (stateOf: doing → running, waiting, open → queued, parked/held → held), houseRows (příběhy jedním průchodem fronty), listRow (bez záznamu null), archiveRow (jen status) · src/core/live.ts GET /houses, BRIDGE_FEATURES house.storyState · app 56f6db78 houseStoryLookHtml (house.storyState) · research:100aee43 src/commands/house.ts house story · research:src/commands/house.ts list 152, show 181, sources 203, add 280/367, confirm 868, import 927, request 232 (hidden) · src/core/houses.ts findHouse 359 (house.unknown, house.ambiguous) · src/core/housenumberfix.ts, src/commands/fixes.ts 1106–1111, ui.fixes.house-numbers.name · cs.json ui.house.head · strom help house (přes guard) · commity 3c69f16c, bd81894a -->

<a id="S10.13"></a>
## S10.13 Drzewo tylko do odczytu i przykład

- **Drzewo tylko do odczytu** (śledzone drzewo, zablokowane drzewo, podgląd): okno **Domy** można otworzyć (jedyny
  wiersz w grupie ustawień drzewa), a domy, strony i mapy można przeglądać. Brakuje: **Połącz z innym domem…**, **To
  inny dom…**, nazwy domu, **Pokaż w wynikach**, **Potwierdź** / **To nie ten sam dom**, **Przesuń punkt**,
  **Potwierdź położenie** i **Dołącz materiał…** pod nieznanym wyglądem. Działania badania (zamówienie, **Omów
  z agentem**, **Dołącz materiał…**) zostają takie, jakie proponuje badanie.
- **Przykład ze strony** ([S9.1.3](S9-trying-the-sample.md#S9.1.3)): działania domów są ukryte.
- **Przykładowe badanie `strom demo`** ([S9.4](S9-trying-the-sample.md#S9.4)): bez zamówienia domu, przejęcia
  kwerendy, rozmowy o domu i opowieści o domu; domy, strony domów i ustawienia można przeglądać.
- **Obowiązuje od:** aplikacja 3.33.0, badanie 1.38.0

<!-- zdroj: app:src/data.ts 2549 housesReadOnly (isReadOnly || isTreeLocked) · src/ui/tree-actions.ts housesRows (read-only: jediný řádek skupiny, 1127) · src/research-link.ts SHOWCASE_ALLOWS house: 'hide' · research:src/core/live.ts forDemo (bez house.request, house.import, house.chat, house.story – AGENT_FEATURES; house, house.material, house.confirm, house.auto, house.look zůstávají) · nálezy N5 (Probrat s agentem ve stromu jen ke čtení), N6 (řádek Historie domů se nejspíš nabídne i u strom demo, neověřeno) -->

<a id="S10.14"></a>
## S10.14 Opowieść o domu

Opowieść o domu to ciągły tekst dla rodziny: właściciele i rodziny w domu przez pokolenia, co działo się z domem,
numery w czasie i gdzie dom stał, jego wygląd i z czego żyła miejscowość. Pisze ją agent badania tylko z tego, co
badanie ustaliło o domu i jego miejscowości; niczego nie szuka od nowa. Tak jak opowieść osoby
([A7.8](A7-book-pages-and-export.md#A7.8)) nie jest źródłem: tylko opowiada to, co udokumentowało badanie.

- **Pilnuje kod:**
  - opowieść zachowuje, na czym się opiera: pozycje domu (numery, wydarzenia, właściciele, mieszkańcy) i dane osób
    drzewa w domu;
  - jest szkicem, dopóki nie zatwierdzi jej człowiek; zatwierdzona opowieść jest zablokowana i nigdy nie zostaje
    nadpisana. Nowa wersja powstaje obok niej, a zatwierdzony tekst obowiązuje, dopóki człowiek nie zdecyduje
    ([R6.3.2](R6-awaiting-action.md#R6.3.2));
  - zatwierdzić albo odrzucić nową wersję może tylko człowiek ([R6.6](R6-awaiting-action.md#R6.6)).
- **Tylko metodyka:**
  - to, co badanie zna tylko ze średnią pewnością, jako przypuszczenie lub wskazówkę, tekst podaje jako niepewne
    („najpewniej”, „według rejestru jeszcze niesprawdzonego”); numer, który nie jest tym samym domem, pomija; czego
    nie znaleziono, mówi;
  - osoby z ostatnich stu lat tylko z imienia i roli w domu (bez choroby, sądu, rozwodu). O tym, co z żyjących pokazać
    lub udostępnić, decyduje aplikacja ([S10.14.2](#S10.14.2));
  - życie osoby należy do jej opowieści; w opowieści o domu osoba ma jedno zdanie z latami w domu.
- **Strona domu**, sekcja **Opowieść** zaraz za **W skrócie**:
  - zatwierdzony tekst z nagłówkiem i źródłami;
  - szkic z etykietą „szkic, czeka na zatwierdzenie” i przyciskiem **Zatwierdź w badaniu** (link do terminala);
    etykieta i przycisk są tylko w aplikacji, wyniki podają szkic bez nich ([S10.14.2](#S10.14.2));
  - nowa wersja obok zatwierdzonej: „Nowa wersja opowieści (dzień) czeka na zatwierdzenie; strona pokazuje
    zatwierdzony tekst.” z **Porównaj**;
  - dopóki się pisze, stan zadania: „Opowieść o domu czeka w kolejce badań.”, „Opowieść o domu jest właśnie
    pisana.”, „Zadanie opowieści jest w badaniach odłożone.”, „Zadanie opowieści czeka w badaniach na odpowiedź.”
- **Czeka na załatwienie:** tylko nowa wersja obok zatwierdzonej: w aplikacji „Opowieść o domu <numer> czeka na
  zatwierdzenie” z linkiem **Dom <numer> ›** do sekcji **Opowieść**, w terminalu „Nowa wersja opowieści o domu <dom> –
  do czasu decyzji obowiązuje wersja zatwierdzona”. Pierwszego szkicu tam nie ma: zatwierdza się go na stronie domu
  albo `strom story approve A…`.
- **Opowieść osoby**, która w domu mieszkała, ma w aplikacji pod tekstem link **Dom <numer> ›** do opowieści domu,
  tylko gdy dom ma zatwierdzoną opowieść (w aplikacji nowszej niż 3.41.0 także szkic); tekst domu się nie powtarza. W
  księdze i na stronach rodu zob. [S10.14.2](#S10.14.2).
- **Granice:** aplikacja bierze opowieść o domu tylko z mostu badania (GEDCOM jej nie przenosi); bez połączenia
  z badaniem nie ma sekcji ani linku.
- **Obsługa:** aplikacja: strona domu → **Opowieść**, **Zatwierdź w badaniu**, **Porównaj**; terminal:
  `strom story show A…`, `strom story approve A…`, `strom story discard A…`, menu **Co czeka**.
- **Obowiązuje od:** aplikacja 3.33.0, badanie 1.38.0

<!-- zdroj: research:100aee43 src/core/housestory.ts (House.story jako Story osoby; facts n…, e…, h…, r…, E…; draft vedle final), src/core/storykeep.ts, src/commands/story.ts (approve|discard A…, person only), src/core/waiting.ts (kind story s house jen pro novou verzi; APP_SHOWS_HOUSE_STORY), assets/method/narrate.md „for house-story“ · cs.json ui.waiting.story.house · app:3473602e src/house-page.ts storyHtml (sec.story za sum; storyDraft, storyNew, storyTask), src/ui/house-page-ui.ts (research.approveStory, story.compare, story?house=&do=final|keep), src/ui/research-overview-ui.ts houses.storyWaiting · app:3080a121 src/person-page.ts storyHousesHtml (houseLink) · zadání aplikace ↔ výzkum ZADANI_VYZKUM_145-domy.md „T4 vyprávění o domě“, „Odpověď stromu k T4“ (první koncept bez položky Co čeká – záměr) -->

<a id="S10.14.1"></a>
### S10.14.1 Kiedy powstaje opowieść: sama i na żądanie

- **Sama:** przy włączonych opowieściach (ustawienie `stories`, domyślnie włączone), po ostatnim kroku badania domu
  (badanie domu, ewentualnie jego wygląd, [S10.7](#S10.7)), gdy dom mówi dość: **2 pokolenia drzewa** w domu (rodzic
  i dziecko) albo **3 właścicieli i mieszkańców ze źródłami**. Kolejna wersja tylko wtedy, gdy dom od ostatniej wersji
  przyniósł co najmniej **2 nowe dane**.
- **Na żądanie:** ⋯ na stronie domu lub w oknie **Domy** → **Napisz opowieść o domu** (gdy opowieść już jest,
  **Napisz nową wersję opowieści**); w terminalu `strom house story <dom>` (zapyta, `--yes` bez pytania). Zadanie
  trafia na początek kolejki badań i weźmie je najbliższa sesja `strom run`; agent się przez to nie uruchamia. Działa
  niezależnie od progu i od ustawienia `stories`. Zadanie, które już jest, tylko się przesuwa: „Zadanie już istniało;
  przesunęło się na początek kolejki badań.”
- **Granice:**
  - tylko dom, o którym badanie już coś zapisało; w przeciwnym razie „W badaniach nie ma jeszcze nic o tym domu;
    opowieść powstaje z jego badań.” (najpierw historia domu, [S10.4](#S10.4));
  - tylko badanie z własnym agentem: w Archiwum Strom, w badaniu, które czeka na agenta, i w `strom demo`
    ([S10.13](#S10.13)) nie jest proponowana;
  - zadanie opowieści idzie kolejką jak inne opowieści ([R2.2.2](R2-lines-and-queue.md#R2.2.2)); nie zmienia stanu
    domu, a wyłączona Historia domów ([S10.5.1](#S10.5.1)) go nie odkłada;
  - zadanie, które człowiek porzucił, samo nie powstaje ponownie (aż do nowej wersji nie).
- **Obsługa:** aplikacja: ⋯ strony domu lub okna **Domy**; terminal: `strom house story <dom>`,
  `strom config set stories no` (wyłącza opowieści same z siebie).
- **Obowiązuje od:** badanie 1.38.0, aplikacja 3.33.0

<!-- zdroj: research:100aee43 src/core/housestory.ts HOUSE_STORY_GENERATIONS 2, HOUSE_STORY_PEOPLE 3, houseStoryReach, houseStoryDue (STORY_NEW_FACTS 2 ze src/core/stories.ts; dropped od posledního textu → nic), raiseHouseStories (stories on, ne actsAsArchive, row.state done), askHouseStory (queueAt next, parked → open, house.story.none, house.archive), createStoryTask level narrate · src/commands/house.ts house story (--yes, NeedsInputError) · src/core/live.ts AGENT_FEATURES house.story, POST /houses/story · src/core/config.ts stories (yes výchozí) · strom help house story · app:3473602e strings.ts houses.writeStory, writeStoryAgain, storyAsked, storyMoved, errStoryNone -->

<a id="S10.14.2"></a>
### S10.14.2 Opowieść w wynikach i ochrona osób

- Księga rodu (część **Domy**), zapisana strona domu i strony rodu podają zatwierdzony tekst. Dopóki opowieść nie jest
  zatwierdzona, podają szkic tak samo jak zatwierdzony tekst: bez etykiety „szkic, czeka na zatwierdzenie”, bez innego
  wyglądu i bez przycisków. Etykieta, **Zatwierdź w badaniu** i **Porównaj** są tylko w aplikacji. Przy nowej wersji
  obok zatwierdzonej do pliku trafia zatwierdzony tekst, nowa wersja nie. W księdze opowieść stoi przed sekcjami domu,
  a jej źródła są wśród numerowanych przypisów rozdziału.
- Opowieść trafia do wyniku w całości albo wcale; tekst nie jest przerabiany. Osoby z mniej więcej ostatnich 100 lat,
  osoby badania, których drzewo nie zna, ani pozycje domu, które wynik ukrywa ([S10.3.2](#S10.3.2)), jej nie pomijają.
  Pozostała ochrona domu obowiązuje dalej.
- **Zapisana strona domu** zawiera opowieść zawsze.
- **Księga rodu i strony rodu** mają przełącznik **Opowieści o domach z żyjącymi osobami** (domyślnie włączony,
  zapamiętywany z pozostałymi opcjami okna): „Włączone: trafia każda opowieść o domu. Wyłączone: opowieść, w której
  występuje żyjąca osoba, zostaje pominięta.”
  - żyjąca osoba to osoba drzewa, którą aplikacja uważa za żyjącą
    ([S11.1](S11-protecting-living-people.md#S11.1)); osoba
    badania, której drzewo nie zna, nie liczy się jako żyjąca;
  - przełącznik działa niezależnie od ustawienia ochrony żyjących i pomija tylko taką opowieść, nic więcej;
  - księga: w sekcji **Części księgi** pod **Położenie i mapa domów** i **Zdjęcia domów z internetu**, tylko z częścią
    **Domy**;
    strony rodu: przy opcji **Domy**, tylko z **W stronach rodzinnych, powiązane z osobami**;
  - jest proponowany tylko wtedy, gdy dom wyboru ma opowieść, w której występuje żyjąca osoba. Wyniki domów z badania
    okno wczytuje zaraz po otwarciu.
- **Prezent** ([A7.9](A7-book-pages-and-export.md#A7.9)) bierze opowieści o domach z wyników domów z badania przez
  most; opowieść, w której występuje żyjąca osoba, pomija.
- **Od aplikacji 3.35.0:** w prezencie decyduje o tym przełącznik **Opowieści o domach z żyjącymi osobami** w kroku 4
  (domyślnie wyłączony, zapamiętywany). Pojawia się przy drzewie z domem z numerem, gdy paczka ma strony albo księgę.
- Link **Dom <numer> ›** z opowieści osoby do domu jest w księdze i na stronach rodu tylko wtedy, gdy wynik pokazuje
  opowieść domu, także gdy jest to szkic.
- **Obsługa:** aplikacja: eksport **Księga rodu** → część **Domy**, **Opowieści o domach z żyjącymi osobami**; strona
  domu → **Zapisz HTML** → **Zapisz stronę domu**; strony rodu → **Domy**, **Opowieści o domach z żyjącymi osobami**;
  **Podarować rodowód** → **Co będzie w paczce** → **Opowieści o domach z żyjącymi osobami**.
- **Obowiązuje od:** aplikacja 3.33.0

<!-- zdroj: app:3473602e src/house-privacy.ts houseStoryForOutput · app:d7f65e13 src/book-houses.ts (vyprávění před oddíly, prameny v poznámkách kapitoly) · app:3080a121 src/family-pages-html.ts setStoryHouses · research:src/core/housestory.ts houseStoryView people {id, died} · T8: app:45d99711 src/house-privacy.ts houseStoryForOutput (nová verze vedle final → final) · 1128: app:28099151 src/house-privacy.ts houseStoryForOutput (bez recent, osob bez úmrtí a skrytých položek; leaveOutLiving), houseStoryNamesLiving (personOfRef a ctx.living, osoba mimo strom ne), src/book-houses.ts (bez book-house-story-tag), src/house-page.ts storyHtml (štítek a Schválit jen c.app), shownStory (storyLiving), src/book.ts (opts.houseStoriesLiving), src/book-options.ts housesStoryWithLiving, bookHouseStoriesLiving (výchozí zapnuto), src/book-memory.ts houseStoriesLiving (kniha i PagesChoices), src/ui/book-ui.ts book-house-stories (kniha: parts.houses a chapterHouses; stránky: houses pages), readDialogHouses, src/family-pages-html.ts setStoryHouses (houseStoriesLiving) · strings.ts book.dlg.houseStoriesLiving, houseStoriesLivingHint · src/gift-package.ts (bez houseResearch) · dirigent:prace/1128-app-dum-vypraveni-ochrana Výsledek (dárek vyprávění domů nenese; osoba mimo strom bez úmrtí není žijící) · 3.33.0: app:a2df1910 src/gift-package.ts houseResearch (most, loadBookHouseResearch), houseShots s výsledky výzkumu (houseOutputFilter: user.location, jinak research.location), webPhotos a embedWeb podle Nastavení, houseStoriesLiving false · 3.35.0: app:d51df223 src/gift-package.ts (settings.photos: bez webových obrázků a výřezů; houseStoriesLiving z GiftSettings; kniha bookHouseDefaults finishedHouses), src/ui/gift-tree-ui.ts gift-house-stories (treeHasHouses, pages nebo book), pagesSettings, src/gift-memory.ts, src/__tests__/gift-houses-outputs.test.ts · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T8 -->

<a id="S10.15"></a>
## S10.15 Domy między aplikacją a badaniem

To, co człowiek powie o domu w aplikacji, jest jego słowem i trafia do badania i z powrotem: nazwa domu, numery,
połączenie („ten sam dom”), rozdzielenie („to nie ten sam dom”), punkt na mapie, który wskazał lub potwierdził, ręczne
ukrycie położenia w wynikach i wydarzenia odkryte dla wyników ([S10.1.2](#S10.1.2), [S10.3.4](#S10.3.4),
[S10.3.2](#S10.3.2)).

- **Aplikacja zapisuje:** GEDCOM aplikacji (własny plik i plik dla badania) ma zapis `_HOUSE` dla każdego domu,
  o którym człowiek coś powiedział, także tylko o położeniu, ukryciu albo odkrytym wydarzeniu. Oddzielony dom zapisu
  nie potrzebuje: wymienia go zapis domu. Plik dla innego programu, z którego drzewo przyszło, domów nie niesie.
- **Aplikacja czyta** z pliku wszystko, co zapis niesie; plik bez nowych danych czyta się jak dotąd. Punkt bez
  informacji, jak powstał, jest wpisany ręcznie; położenie tylko z szerokością albo tylko z długością nie jest
  położeniem. Gdy jeden zapis dom łączy, a drugi rozdziela, wygrywa rozdzielenie. Wersja z badania bierze domy jako
  słowo człowieka: położenie z pliku, oddzielone domy, ukrycie i odkryte wydarzenia dodaje; czego plik nie ma, nie
  usuwa.
- **Badanie czyta** domy aplikacji przy `strom sync` (GEDCOM i JSON aplikacji) i przy `strom intake` pliku aplikacji.
  Zapisuje je jako słowo człowieka:
  - wypis synchronizacji ma wiersze „{miejscowość} {dom}: to nie ten sam dom co {inny}”, „położenie na mapie
    {punkt}”, „położenie nie pojawi się w wynikach” i „mimo to pojawi się w wynikach: {wydarzenia}”; dom, którego
    badanie nie ma: „domu {inny} nie ma w badaniu” i „nic nie zostanie zapisane: domu nie ma w badaniu”;
  - `strom intake` drzewa z aplikacji mówi „Domy, tak jak nazwano je w aplikacji, przejęte: {N}” i co się nie
    zapisało („nie zapisano (takiej miejscowości lub domu nie ma w badaniu): …”). Miejscowość bez zapisu miejsca
    w badaniu go dostaje, z nazwą, jak ją piszą dane.
- **Dwa okna aplikacji:** `strom sync` waży to, co aplikacja mówi o domu (nazwa, numery, połączenie, rozdzielenie,
  punkt, ukrycie, odkrycie), wobec stanu, który kopia dostała z badania, tak samo jak dane osób
  ([S2.3](S2-edits-from-the-app.md#S2.3)). Okno, które w domu nic nie zmieniło, nie cofa tego, co człowiek zmienił
  w innym oknie.
- **Badanie zwraca** w pliku dla aplikacji `_HOUSE` ze słowem człowieka: nazwę, numery i połączenie aplikacji, która
  czyta domy (od aplikacji 3.33.0); rozdzielenie, punkt, ukrycie i odkryte wydarzenia tylko aplikacji, która umie te
  dane czytać. Starszej aplikacji ich nie wysyła. Plik badania dla innych programów domów nie niesie.
- **Oddzielonego domu** badanie nigdy nie połączy z domem, od którego człowiek go oddzielił, i zmiany numeracji
  między nimi już nie zaproponuje ([S10.12](#S10.12)).
- **Brief osoby** dla agenta wypisuje domy osoby: zapis domu, co o nim powiedział człowiek (nazwa, inne numery,
  połączenie, rozdzielenie, punkt), jak daleko jest badanie i jak dać domowi źródło (`strom house add
  event|holder|resident … --source S…`). Słowa człowieka agent nie zmienia.
- **Granice:** agent słowa człowieka o domu nie nadpisuje, nowa dana badania trafia obok ([S10.1.2](#S10.1.2)).
- **Obsługa:** aplikacja: strona domu (⋯ **Połącz z innym domem…**, **To inny dom…**, **Nazwa domu…**, **Mapa** →
  **Ukryj położenie w wynikach**, **Pokaż w wynikach**); wysłanie do badania; eksport GEDCOM. Terminal: `strom sync`,
  `strom intake`, `strom house show`.
- **Obowiązuje od:** aplikacja 3.37.0, badanie 1.42.0

<!-- zdroj: app:50736636 src/ged-houses.ts (_NOTSAME, _LOC LATI/LONG/_HOW manual|confirmed, _HIDE_LOC Y, _REVEAL; saysSomething; oddělený dům bez záznamu; čtení: oddělení vyhraje nad spojením, _LOC bez _HOW = manual, půl polohy = žádná), src/ged-exporter.ts HOUSES (!options.backTo), src/houses.ts keepHouses (přidá, neubere) · research:8fbc7093 src/core/housesync.ts (gedHouses, jsonHouses, takeHouses, writeHouses), src/core/import.ts houses, src/commands/intake.ts ui.intake.houses, notWritten, src/core/sync.ts jsonHouses, src/core/stromapp.ts APP_READS_HOUSES 3.33.0, APP_READS_HOUSE_MORE (zatím nenastaveno), src/commands/output.ts (jen for strom), src/gedcom/export.ts (!strict), src/brief/brief.ts houseLines, src/core/model.ts House.notSameAs, hideLocation, reveal, confirmedPoint · research:bd32d508 appFrom (nenastavená brána zavřená) · research:784474b3 planHouses proti _STROM_HEAD, _SAME jako ukazatel · cs.json ui.sync.house.notSame, location, hideLocation, reveal, unknown, ui.sync.do.house.unknown · dirigent:spec/170 · app:docs/ZADANI_VYZKUM_dum-house.md -->
