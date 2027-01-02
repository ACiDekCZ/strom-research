<a id="S10"></a>
# S10 Domy

Dům je obec a číslo domu. Aplikace skládá domy ze zápisů stromu: z narození, sňatků, sčítání, bydlišť a úmrtí,
u kterých je číslo domu. Výzkum k domu na požádání zjistí jeho historii: čísla v čase, polohu, co se s domem dělo,
držitele, obyvatele a podobu, každé tvrzení s pramenem a jistotou. Výsledek je v aplikaci v okně **Domy** a na
stránce domu, v knize a ve stránkách rodu. Kapitola popisuje aplikaci Strom 3.33.0 a výzkum 1.38.0.

| Co | Aplikace | Terminál |
|---|---|---|
| domy stromu | okno **Domy** ([S10.2](#S10.2)), stránka domu ([S10.3](#S10.3)) | `strom house list`, `strom house show` |
| portréty domů po obcích | **Galerie** v okně **Domy** ([S10.2.3](#S10.2.3)) | – |
| které domy okno ukazuje | **Zobrazit** ([S10.2.4](#S10.2.4)) | – |
| výzkum jednoho domu | **Prozkoumat dům…** ([S10.4](#S10.4)) | `strom house request` ([S10.4.1](#S10.4.1)) |
| výzkum zobrazených domů | **⋯** v liště a u obce ([S10.2.5](#S10.2.5)) | `strom house request --town` |
| lidé domu mimo strom, kteří mohou být rodina | **· možná rodina ›**, **Najít rodinu mimo strom** ([S10.3.8](#S10.3.8)) | `strom house family find` ([S10.6.6](#S10.6.6)) |
| držitel nebo obyvatel, který už ve stromu je | **Je to osoba ze stromu…**, **Zrušit propojení** ([S10.3.10](#S10.3.10)) | `strom house family link --same`, `--unlink` ([S10.6.7](#S10.6.7)) |
| historie domu za dobou rodiny | **Dál do minulosti**, **Dál do budoucnosti** ([S10.3.9](#S10.3.9)) | `strom house extend` ([S10.6.5](#S10.6.5)) |
| pramen, který dům nejspíš přehlédl | **Přečíst znovu…**, **Vyřešeno** v **Co nevíme** ([S10.3.11](#S10.3.11)) | `strom house reread` |
| domy samy | **Výzkum u stromu › Historie domů** ([S10.5.1](#S10.5.1)) | **Nastavení › Historie domů v tomto výzkumu** |
| odkud se čerpá historie domů, podle území | **Výzkum u stromu › Prameny k domům** ([S10.5.2](#S10.5.2)) | `strom house sources`, `strom house sources find` |
| vlastní rešerše domu | **Převzít rešerši ze souboru…** ([S10.8](#S10.8)) | `strom house import` |
| rozhovor o domě | **Probrat s agentem** ([S10.9](#S10.9)) | `strom chat --house` |
| vyprávění o domě | ⋯ **Napsat vyprávění o domě** ([S10.14](#S10.14)) | `strom house story` |
| kniha a stránky | výběr **Dům**, kapitola **Domy** ([S10.10](#S10.10)) | – |
| slovo člověka o domě mezi aplikací a výzkumem | poslání do výzkumu, GEDCOM ([S10.15](#S10.15)) | `strom sync`, `strom intake` |

<!-- zdroj: dirigent:spec/030-historie-domu, spec/145-rozsireni-domu (T1, T2, T5, T6, T7) · app:src/houses.ts, src/ui/houses-ui.ts, src/house-page.ts · research:src/core/houses.ts, src/core/houseauto.ts, src/commands/house.ts, assets/method/house.md · CHANGELOG.cs.md aplikace 3.33.0, výzkum 1.38.0 „Historie domů“, „Výzkum domu“ -->

<a id="S10.1"></a>
## S10.1 Dům: obec a číslo

Dům se pozná podle obce a čísla domu. Aplikace domy neukládá, skládá je ze zápisů stromu. Do domu patří osoba,
která v něm má narození, sňatek, sčítání, bydliště nebo úmrtí. Ukládá se jen to, co k domu řekl člověk: jméno
po chalupě, spojení a oddělení domů, poloha a události odkryté pro výstupy.

- **Dům s historií:** v domě žily aspoň **2 generace** (rodič a dítě), **nebo** zápisy domu pokrývají aspoň
  **30 let**. Partneři jsou jedna generace. „Jedna rodina N let“ je nejdelší rozpětí jedné propojené rodiny
  (aspoň dva lidé).
- U domu se ukazuje sled příjmení mužů v čase („Horák → Vlk → Horák“) a štítky **přiženil se** / **přivdala se**:
  osoba se v domě nenarodila a je partnerem člověka z domu. U osoby bez známého pohlaví štítek není.
- Výzkum vede dům jako záznam `A…` (`A0001`). Záznam vznikne s prvním zápisem nebo úkolem. Do té doby je dům jen
  ve faktech stromu.
- **Hranice:**
  - okno **Domy** a vše kolem domů je jen ve stromu, který má aspoň jeden dům s číslem;
  - zástupci osob (osoby bez údajů, jen na místo) se do domu nepočítají;
  - u výzkumu musí být obec domu místem výzkumu ([R4](R4-places.md)), jinak výzkum k domu nic nezapíše a poradí
    `strom place add`.
- **Platí od:** aplikace 3.33.0, výzkum 1.38.0

<!-- zdroj: app:src/houses.ts houseOfFact, collectHouses, LIVED_FACT_KINDS, houseIdOf, isOverThreshold (HOUSE_THRESHOLD_GENERATIONS 2, HOUSE_THRESHOLD_YEARS 30), generationsOf, familyYearsOf, marriedInOf, hasNumberedHouse · StromData.houses (datová verze 27) · dirigent:spec/030 rozhodnutí 26. 11. · research:src/core/model.ts House (A…), src/core/houses.ts recordOf (house.town), townRecord · commity app 94ed2240, research dea67112, 54ed35c7 -->

<a id="S10.1.1"></a>
### S10.1.1 Jak se čte číslo domu

Číslo domu se bere z místa faktu a pole čísla domu nebo adresy. Značky před číslem se nepočítají: „16“, „čp. 16“,
„č. p. 16“, „č.p.16“, „Nr. 16“, „Haus Nr. 16“, „House No. 16“ a „nr domu 16“ jsou týž dům.

- „Bělokamen čp. 16“ je obec Bělokamen a dům 16; „Bělokamen, Kopřivná 12“ je dům podle ulice; „Lhota, okres
  Horní, čp. 3“ je obec „Lhota, okres Horní“. Holé „Bělokamen 16“ je dům jen tam, kde holé číslo nabízí i okno
  **Místa**; „Praha 5“ dům není (číslo patří k názvu obce).
- Ulice se porovnává bez diakritiky a velikosti písmen. „13/2“ je jedno číslo.
- Domy v obci jdou po řadě: čísla (4, 12, 12a, 13/2, 100), potom domy podle ulice, potom ostatní.
- **Hranice:**
  - bez čísla („mlýn“, „Kopřivná“) dům nevznikne;
  - „12a“ a „12 a“ jsou dva domy; spojí je člověk ([S10.1.2](#S10.1.2));
  - evidenční číslo nemá vlastní řadu: „č. ev. 5“ je týž dům jako „čp. 5“.
- **Platí od:** aplikace 3.33.0, výzkum 1.38.0
- **Od výzkumu 1.38.0:** domy zapsané dřív dvojím způsobem srovná `strom fixes house-numbers` ([S10.12](#S10.12)).
- **Od výzkumu 1.40.0:** adresa ze stromu aplikace převzatá do výzkumu čte i „dom nr 31“, „No 31“ a „№ 31“ jako
  dům 31, ne jako další dům vedle něj. „No“ a „Nr“ bez tečky jsou značka jen před číslem („Nordweg 5“ zůstane
  ulicí).
- **Od aplikace 3.40.0 (výzkum 1.45.0):** samotný stát obcí není („Polsko, Tykocin“ není dům Tykocin v obci Polsko,
  „Polsko, čp. 12“ se značkou čísla domu dál ano) a výzkum pozná dům podle celého místa jako aplikace, takže dvě
  obce jednoho státu se stejným číslem jsou dva domy.

<!-- zdroj 3.40.0: app:2a1592c4 src/streets.ts splitStreet (stát jen se značkou čísla), src/terms/streets.json states · research:89130d1d src/core/houses.ts (klíč z celého místa jako placeKey aplikace, starý klíč v keys, joined), src/core/streets.ts splitStreet, assets/terms/streets.json states · CHANGELOG.cs.md 3.40.0 Drobné opravy, výzkum 1.45.0 Opravy -->
<!-- zdroj: app:src/places.ts townOfPlace, houseKey, houseOrder, compareHouses (466–545) · research:src/core/house.ts houseKey, HOUSE_WORDS · 1.40.0: research:c3f8ab81 src/core/import.ts houseOf (dom nr, No/Nr bez tečky jen před číslem, №), test/unit/import-house-of.test.ts · nález: ev. č. bez vlastní řady (app), „12a“ ≠ „12 a“ -->

<a id="S10.1.2"></a>
### S10.1.2 Čísla v čase, spojení a jméno po chalupě

Čísla domů se v minulosti měnila. Dům proto má seznam čísel: ze zápisů stromu a od výzkumu. Starší číslo se ukazuje
v závorce („(dříve 12)“). Zápisy z doby před potvrzeným přečíslováním jsou jen pravděpodobné.

- **Přečíslování** výzkum jen navrhne („návrh výzkumu: týž dům před přečíslováním“). Potvrdí ho člověk
  (**Potvrdit**), nebo odmítne (**Není to tentýž dům**). Odpověď „není to tentýž dům“ se výzkumu už nikdy znovu
  nepošle.
- **Spojit s jiným domem…** spojí dva zápisy jednoho domu (nabídne domy téže obce). **Je to jiný dům…** oddělí
  číslo, které k domu nepatří; s výzkumem, který to umí, jde výzkumu rovnou poslat odpověď „není to tentýž dům“.
  Spojení platí jen pro rejstřík domů a stránku domu; údaje osob se nemění. Každé spojení a oddělení je jeden krok
  **Zpět** a jde do historie změn.
- **Jméno po chalupě** (nejvýš 80 znaků) se píše na stránce domu. Jméno od člověka výzkum nepřepíše.
- **Hranice:**
  - přečíslování, polohu a „není to tentýž dům“ potvrzuje jen člověk (v aplikaci, v terminálu nebo v okně systému),
    nikdy agent;
  - údaj, který člověk potvrdil nebo dal, výzkum nepřepíše; nový údaj výzkumu jde vedle;
  - při slučování stromů se slovo o domech přenáší; do GEDCOM jde jen jméno domu a spojení ([S10.11](#S10.11)).
- **Ovládání:** aplikace: stránka domu → **Čísla v čase** → **Potvrdit** / **Není to tentýž dům**; ⋯ domu →
  **Spojit s jiným domem…**, **Je to jiný dům…**, **Jméno po chalupě…**. Terminál:
  `strom house confirm <dům> renumber|location|not-same`.
- **Platí od:** aplikace 3.33.0, výzkum 1.38.0
- **Od aplikace 3.35.0:** okno **Domy** ukáže „(dříve …)“ jen u čísla, které se od dnešního liší. Číslo, které výzkum
  píše bez ulice („2“ u domu „Jalovcová 2“), je totéž číslo.
- **Od aplikace 3.37.0 a výzkumu 1.42.0:** GEDCOM nese i oddělení, polohu, ruční skrytí polohy a odkryté události;
  výzkum je čte jako slovo člověka a oddělený dům s domem už nikdy nespojí ([S10.15](#S10.15)).

<!-- zdroj: app:src/houses.ts withResearchNumbers · src/ui/houses-ui.ts merge, split (houses.splitSend jen s house.confirm) · DataManager.setHousesUserData (Zpět, záznam změn) · src/ui/house-page-ui.ts startHouseNameEdit (80 znaků) · 3.35.0: app:07f6de9e src/places.ts sameHouseNumber, src/houses.ts, src/houses-view.ts · src/ged-houses.ts keepHouses · strings.ts houses.was, merge, mergeNote, split, splitSend, farmName · research:src/core/houses.ts confirmHouse (HOUSE_CONFIRMS renumber, location, notSame), replaceHouseItem (house.confirmed) · src/commands/house.ts confirm (člověk, STROM_FOR_APP) · commit app 94ed2240 -->

<a id="S10.2"></a>
## S10.2 Okno Domy

Okno **Domy** ukazuje domy stromu po obcích. Nahoře je věta „Domy podle zápisů ve stromu. Čísla domů se
v minulosti měnila; zápisy z doby před potvrzeným přečíslováním jsou jen pravděpodobné.“ a tlačítko **Pojmy**
se slovníčkem (grunt, chalupník, výměnek, podruh, čeleď, čp.).

- **Lišta:** **Zobrazit** (od aplikace 3.40.0: domy předků, domy linie, **Všechny domy**, [S10.2.4](#S10.2.4));
  hledání **Hledat obec, číslo, příjmení** (číslo napsané jakkoli najde dům, jména i rodná a po
  sňatku, bez diakritiky); čip obce **Obec: …**; **Jen s historií**; **Prozkoumané** (jen s výzkumem, který domy
  posílá); **Řadit**: **Číslo**, **Nejstarší**, **Nejvíc osob**, **Naposledy prozkoumané** (jen s výzkumem).
  Souhrn „{N} domů v {M} obcích“.
- **Obce** jdou podle počtu domů, pak podle názvu; u obce okres (z míst výzkumu), počet domů s historií, čísel domů
  a osob.
- **Řádek domu:** číslo (a starší číslo), jméno po chalupě, roky, sled příjmení, „N osob · N generací“, štítky
  přiženění a stav výzkumu ([S10.4](#S10.4)). Domy s historií ([S10.1](#S10.1)) jsou nahoře; ostatní ve skupině
  **Další domy (N)** („pod prahem 2 generací nebo 30 let“). Načítá se po 40 domech (**Zobrazit další**).
- **Vyprávění a podoba v řádku** (od aplikace 3.35.0, s výzkumem 1.40.0 a novějším): pod stavem výzkumu nejvýš jedna
  tlumená značka vyprávění ([S10.14](#S10.14)) a jedna podoby domu ([S10.7](#S10.7)):
  - vyprávění: **Vyprávění** (schválené), **Vyprávění – návrh**, **Vyprávění ve frontě**, **Vyprávění se píše**;
  - podoba: **Podoba** (známá), **Podoba – neví se**, **Podoba ve frontě**, **Podoba se hledá**;
  - živý úkol má přednost před tím, co je zapsané (návrh a běžící úkol: **Vyprávění se píše**); úkol, který čeká na
    člověka nebo je odložený, je **ve frontě**;
  - úkol podoby, který řádek už hlásí stavem **ve frontě: podoba domu**, druhou značku nedá; dům bez vyprávění
    a podoby značku nemá, se starším výzkumem žádný dům. Filtry a řazení okna se nemění. Údaje dává seznam domů
    výzkumu ([S10.12](#S10.12)).
- **Rozbalený dům:** zajímavosti (jedna rodina N let, počet čísel, nejstarší zápis), zápisy lidí (8, pak „a N
  dalších zápisů…“) a **Stránka domu ›**. Klik na osobu zavře okno a ukáže osobu ve stromu.
- **⋯ u domu:** **Stránka domu**, **Na mapě**; akce výzkumu ([S10.4](#S10.4), [S10.9](#S10.9)), i u domu pod
  prahem; **Spojit s jiným domem…** a **Je to jiný dům…** ([S10.1.2](#S10.1.2)). Od aplikace 3.40.0 ve skupinách
  (v okně **Domy** i na stránce domu): hlavní akce výzkumu domu ([S10.4](#S10.4)); další akce výzkumu (**Dohledat
  polohu domu**, ne u domu ve frontě, zkoumaného ani s polohou nenalezenou; portrét; převzetí obrázku na stránce
  domu; **Napsat vyprávění o domě** u prozkoumaného domu; **Určit polohu ručně…**, [S10.6.4](#S10.6.4); **Probrat
  s agentem**); materiál a vlastní rešerše; nakonec změny stromu.
- **Hranice:** prázdné výběry řeknou proč („Žádný dům nemá historii přes 2 generace nebo 30 let.“, „Žádný dům zatím
  není prozkoumaný.“).
- **Ovládání:** aplikace: **Akce › Strom › Domy…** a ve **Správě stromů** ⋯ u otevřeného stromu (za Místy);
  **Domy ›** ve **Výzkum u stromu**; **Domy obce ›** v okně **Místa** a v bublině domu na mapě (otevře okno
  s čipem obce); **‹ Domy** ze stránky domu.
- **Platí od:** aplikace 3.33.0; značky vyprávění a podoby 3.35.0
- **Od aplikace 3.38.0 (výzkum 1.43.0):** u čísla domu stojí malý tlumený domeček, když má dům sám obrázek své podoby
  ([S10.7](#S10.7)); popisek „Obrázek podoby domu“. Hledání najde dům i podle kódu domu ve výzkumu (`a0043`
  i `A0043`). Se starším výzkumem bez značky a bez hledání podle kódu.
- **Od aplikace 3.39.0:** řádek domu ukazuje malý portrét domu ([S10.3.5](#S10.3.5)); domeček u čísla znamená
  fotku domu uloženou ve výzkumu, jen u domu bez portrétu. Obec s domem s polohou má **Na mapě**
  ([S10.2.1](#S10.2.1)). Obec s domy bez portrétu má v upravitelném stromu s výzkumem **⋯** u názvu:
  **Dohledat portréty** a **Vytvořit ruční úkoly: snímky z panoramatu** ([S10.3.6](#S10.3.6)). Před nimi stojí
  **Dohledat polohu domů**, **Zjistit historii domů…** a **Napsat vyprávění o domech** ([S10.2.2](#S10.2.2)).
- **Od aplikace 3.40.0:** **Galerie** v hlavičce okna a u obce otevře galerii portrétů domů ([S10.2.3](#S10.2.3)).
  Okno se otevře na domech předků osoby uprostřed stromu (**Zobrazit**, [S10.2.4](#S10.2.4)); akce výzkumu pro víc
  domů berou jen zobrazené domy ([S10.2.5](#S10.2.5)). Rozbalený dům ukáže výzkum domu: stav, hlavní akci
  ([S10.4](#S10.4)), tichou větu, co výzkum udělá (u domu pod prahem, že ho výzkum sám nezpracuje; u domu, který
  výzkum nezná, proč), polohu nenalezenou s **Určit polohu ručně…** ([S10.6.4](#S10.6.4)) a další akce výzkumu jako
  odkazy. Jednoduchý řádek pod prahem ukáže stav domu, když ho výzkum zkoumá nebo má hotový.
- **Možná rodina v seznamu** (od aplikace 3.40.0, s výzkumem 1.45.0): dům s možnou rodinou mimo strom
  ([S10.3.8](#S10.3.8)) nese štítek **možná rodina N**, v řádku (i jednoduchém pod prahem) i na dlaždici galerie.
  Počítají se jen otevřené hypotézy, ne zamítnuté ani rozhodnuté. Filtr **S možnou rodinou** v liště nechá jen takové
  domy, i ty pod prahem; bez nich „Žádný dům nemá možnou rodinu mimo strom.“ Uložená galerie štítek nemá.

<!-- zdroj možná rodina N: app:0acb4ae3 src/houses-view.ts HouseFamilyOf (summary.family), housesActionScope, src/ui/houses-ui.ts renderHousesFamilyChip, houseFamilyTagHtml, src/houses-gallery-html.ts (jen mode app) · strings.ts houses.familyOnly, familyTag, emptyFamily · dirigent:spec/145 T34 -->

<!-- zdroj: 3.40.0: app:fdff31f0 src/ui/houses-ui.ts openHouseRowMenu (skupiny: hlavní akce, další akce výzkumu, materiál a rešerše, změny stromu; poloha ne při queued/running/nenalezeno), app:406c7e7a src/ui/house-state-ui.ts (výzkum v rozbaleném řádku: stav, hlavní akce, tichá věta, nenalezená poloha, odkazy; jednoduchý řádek pod prahem se stavem running/done) · CHANGELOG.cs.md 3.40.0 -->
<!-- zdroj: app:b9a5ad6c src/ui/houses-ui.ts (summary.lookImage, house.lookImage; plný i jednoduchý řádek), strings.ts houses.lookImage · app:b8cfeb67 src/houses-view.ts (hledání podle id záznamu domu z GET /houses) -->

<!-- zdroj: 3.35.0: app:56f6db78 src/ui/house-state-ui.ts houseStoryLookHtml (jedna značka na druh, task před status, waiting/held → queued, úkol podoby se stavem řádku queued bez druhé značky), src/house-bridge.ts rowWork (neznámá hodnota nic), src/research-link.ts house.storyState · strings.ts houses.st.story, storyDraft, storyQueued, storyRunning, look, lookUnknown, lookQueued, lookRunning · e2e/houses-research.spec.ts · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T12 -->
<!-- zdroj: app:src/ui/houses-ui.ts (lišta, obce, řádek, HOUSES_BATCH 40, openHouseRowMenu, akce výzkumu i pod prahem 96c78f0a) · src/houses-view.ts (hledání) · src/ui/tree-actions.ts housesRows (isActive && hasNumberedHouse, 0c97014e) · strings.ts houses.menu, intro, terms, searchPh, townOnly, onlyHistory, researchedOnly (169c35b0), sortLabel, sortNumber, sortOldest, sortPeople, sortResearched, count, townMeta, more, moreWhy, emptyHistory, emptyResearched, townHouses, pageItem · nález N3: okno i u adresy s ulicí a číslem -->

<a id="S10.2.1"></a>
### S10.2.1 Domy obce na mapě

Obec v okně **Domy**, která má aspoň jeden dům s polohou, má u nadpisu **Na mapě**. Otevře **Mapu** na domech obce:
výřez je na ně, domy obce jsou zvýrazněné a domy jiných obcí tlumené.

- Nad mapou je pruh „Domy obce Lhota“ s „3 domy bez polohy ›“ (zpět na obec v okně **Domy**) a **×** (**Zavřít
  pohled obce**).
- Vrstva **Domy rodu** se zapne jen pro tento pohled; uložená volba vrstev se nemění. Pohled skončí **×**,
  vypnutím vrstvy, **Migrací v čase** nebo jiným pohledem.
- **Ovládání:** **Akce › Strom › Domy…** › **Na mapě** u nadpisu obce.
- **Platí od:** aplikace 3.39.0

<!-- zdroj: app:59d37588, 7bd0d4bf, 9d9fbfeb src/ui/houses-ui.ts (Na mapě u nadpisu obce s domem s bodem), mapa: pohled obce (výřez, zvýraznění, vrstva Rodinné domy jen pro pohled) · strings.ts houses.townOnMapAria, townMapTitle, townMapWithout, townMapList, townMapClose · CHANGELOG.cs.md 3.39.0 „Všechny domy obce na mapě“ · dirigent:spec/145 T13 -->

<a id="S10.2.2"></a>
### S10.2.2 Domy obce najednou: poloha, historie, vyprávění

Obec v okně **Domy** má v upravitelném stromu s výzkumem v **⋯** u názvu akce pro všechny své domy najednou,
v tomto pořadí: **Dohledat polohu domů**, **Zjistit historii domů…**, **Napsat vyprávění o domech**, **Dohledat
portréty** a **Vytvořit ruční úkoly: snímky z panoramatu** ([S10.3.6](#S10.3.6)). Každá je v nabídce, jen když ji
výzkum umí; první čtyři dělá agent výzkumu (značka AI), úkoly jdou přes most bez okna terminálu.

- **Nejdřív náhled:** výzkum spočítá, co by udělal, a nic nezapíše. Dialog („Dohledat polohu domů · Lhota“) řekne,
  kolik domů práci dostane, včetně domů, které úkol ve frontě už mají („2 domy už mají úkol ve frontě.“), kolik
  nových sezení výzkumu to bude, zhruba jak dlouho a cenu v USD, jen když je změřená. Pod tím **Vynechané domy:**
  s důvody a počty. Teprve **Dohledat** / **Zjistit historii** / **Napsat** úkoly zapíše; oznámení pak řekne, kolik
  domů je ve frontě („Historie domů ve frontě: 3 domy.“).
- **Které domy která akce bere:**
  - **Dohledat polohu domů:** domy bez polohy ([S10.6.3](#S10.6.3)). Vynechá dům, jehož poloha už je známá; dům,
    který se dřív nenašel a od té doby není nic nového; a dům, jehož historie čeká ve frontě (ta dohledá i polohu);
  - **Zjistit historii domů…:** sousední domy jedné rodiny se zpracují spolu jako u jednoho domu ([S10.4](#S10.4)).
    Vynechá dům s hotovou historií (znovu jen po jednom domě). Volba **Na vršek fronty** je zaškrtnutá; bez ní jdou
    úkoly v běžném pořadí fronty;
  - **Napsat vyprávění o domech:** domy s hotovou historií a bez vyprávění ([S10.14](#S10.14)). Vynechá dům, jehož
    historie ještě není probraná, dům, který vyprávění už má (nová verze po jednom domě), a dům bez záznamu;
  - poloha a vyprávění jdou vždy na vršek fronty výzkumu. Každá akce vynechá dům, který výzkum nezná, a obec místo
    domu.
- **Nic k udělání:** místo dialogu jen oznámení s důvody, každý jako samostatná věta s počtem („Žádný z domů obce
  není připravený na vyprávění. Historie domu ještě není probraná: 2.“). Není to chyba.
- **Hranice:** v jednom požadavku nejvýš 100 domů; obec s víc domy aplikace pošle po částech. Převzetí obrázku domu
  a vložení snímku ze schránky jsou jen u jednoho domu ([S10.3.6](#S10.3.6)).
- **Ovládání:** aplikace: **Akce › Strom › Domy…** › **⋯** u názvu obce. Terminál: `strom house locate --town
  <obec>`, `strom house request --town <obec>` (`--next` na vršek fronty), `strom house story --town <obec>`; místo
  `--town` jde vyjmenovat domy. Napřed ukáže, co udělá, a zeptá se; `--yes` otázku přeskočí.
- **Od aplikace 3.40.0:** akce berou jen domy obce v pohledu **Zobrazit**, které projdou čipy, a nesou jejich počet:
  **Dohledat polohu domů (N)**, **Prozkoumat domy obce (N)…** (dřív **Zjistit historii domů…**; tlačítko
  **Prozkoumat**, výzkum domů dohledá historii, polohu a podobu), **Napsat vyprávění o domech (N)**, **Dohledat
  portréty (N)**; s **I domy pod prahem** a „Velká práce“ od 20 sezení jako nad zobrazenými domy
  ([S10.2.5](#S10.2.5)).
- **Aplikace novější než 3.42.0:** místo **Prozkoumat domy obce (N)…** je **Prozkoumat neprozkoumané (N)…**
  ([S10.2.5](#S10.2.5)).
- **Platí od:** aplikace 3.39.0, výzkum 1.44.0; aplikace 3.40.0: jen domy pohledu, počty, nové názvy

<!-- zdroj: app:2cf8bb41 src/ui/houses-ui.ts houseTownMenuItems (HOUSE_MANY_ORDER, houseManyFeature, housesReadOnly, isBrowse; AI značka researchBridgeActionLabel), askTownHousesMany (preview: true → showConfirm s body/alive/cost/queueTop, list skippedLead, checkbox top jen request, pak bez preview; none → toast), src/house-bridge.ts requestHousesMany (house.locate, house.requestMany, house.storyMany; po částech nad 100) · app:8e2e606d houseManyNoneText (reasonSentence) · strings.ts houses.many.* (locate, request, story, title, body, alive, cost, queueTop, top, topHint, go, skippedLead, reason, reasonSentence, none, toast) · research:618edd3f, cf8a5f9c src/commands/house.ts bulkHouses (locate|request|story, --town nebo domy, HOUSE_BULK_MAX = HOUSE_FIND_MAX 100, top = kind ≠ request || --next, previewHouses, --yes) · CHANGELOG.cs.md 3.39.0 „Dohledání portrétu domu a domy obce najednou“, research CHANGELOG 1.44.0 „Where the house stands“ · dirigent:spec/145 T18 -->

<a id="S10.2.3"></a>
### S10.2.3 Galerie domů

**Galerie domů** ukazuje portréty domů ([S10.3.5](#S10.3.5)) po obcích, v pořadí okna **Domy**: obce podle počtu
domů, pak podle názvu; v obci domy v pořadí seznamu, domy pod prahem ([S10.1](#S10.1)) až za ostatními. Dům bez
portrétu, který má uložený pohled shora, ukáže ten.

- **Co ukazuje:** nahoře „12 domů s obrázkem ve 3 obcích“ (u jedné obce „5 ze 7 domů s obrázkem“). Obec bez domu
  s obrázkem v galerii není; celá galerie je spočítá („Další obce bez obrázků domů: 2“). Pod obcí „2 domy bez
  obrázku“ a v upravitelném stromu **Projít domy obce**. Galerie bez obrázku: „Žádný dům zatím nemá obrázek.“
  s **Otevřít seznam Domy**.
- **Zvětšení:** klik na dlaždici otevře obrázek velký s ‹ › (i šipkami a přejetím), s číslem domu, jménem po chalupě
  v uvozovkách, autorem a zdrojem a se **Stránka domu ›**; zpět z ní vede na tutéž dlaždici. Velký obrázek je vlastní
  fotka (nejvýš 1600 px, celá), jinak obrázek výzkumu, ze kterého portrét vznikl (náhled 512 px, když výzkum běží),
  jinak portrét, nejvýš ve dvojnásobku své velikosti.
- **Jméno domu** pod dlaždicí otevře stránku domu nad galerií (i klávesou Enter). **‹ Galerie domů** vrátí galerii na
  totéž místo s vybranou dlaždicí; **Stránka domu ›** ze zvětšení také. Klik na obrázek ho dál zvětší. Platí i v režimu
  prohlížení. Uložená galerie má jména jako text (stránky domů v ní nejsou); v galerii rodinných stránek vede na stránku
  domu jeho číslo.
- **Tisk** a **Uložit HTML:** uložení je jeden soubor s galerií a zvětšeními, bez stránek domů („Jeden soubor: galerie
  a zvětšení. Stránky domů v něm nejsou.“). Ve stromu s obrázky jen pro soukromé použití má dialog **Uložit galerii
  domů** přepínač **I soukromé obrázky** (výchozí vypnutý, [S10.7.4](#S10.7.4)).
- **Co soubor vynechá:** soubor má jen domy, které ukazují výstupy ([S10.10](#S10.10)): dům jen žijících osob nebo
  lidí posledních zhruba 100 let a dům pod prahem v něm nejsou. Dům, který výstupy chrání, je v něm bez jména po
  chalupě. Každý dům má obrázek jako jeho uložená stránka: soukromý obrázek jen s **I soukromé obrázky**, jinak pohled
  shora, jinak dům v souboru není.
- **Rodinné stránky:** mají pod **Rejstříkem domů** stránku **Galerie domů**, když je v sadě stránka domu
  s obrázkem. Má tytéž domy a tytéž obrázky jako stránky domů sady, tedy i tutéž ochranu žijících
  ([S11](S11-protecting-living-people.md)); s **Fotky a portréty** › **Bez**, s **Jen zmínka o domě bez jeho stránek** a **Bez
  domů** ji sada nemá. Vede na ni řádek „Galerie domů › 3 domy s obrázkem“ v rejstříku domů a **Galerie domů ›** na
  stránce domu s obrázkem; číslo domu v galerii je odkaz na stránku domu. V souboru má každý dům zvětšení (‹ ›,
  šipky, přejetí, **Zavřít**, **Stránka domu ›**). Dárek, uložené HTML i ZIP ji dostanou se sadou.
- **Mapa:** bublina domu s portrétem ho ukazuje jako pruh pod nadpisem; klik ho otevře velký jako v galerii, jen
  s tímto domem (jméno, zdroj, **Stránka domu ›**, bez počítadla). Dům bez portrétu pruh nemá.
- **Hranice:** **Projít domy obce** jen v upravitelném stromu, ne ve stromu jen ke čtení ani v režimu prohlížení.
  Galerie, která je otevřená, přidá nebo ubere dlaždici, když se portrét domu uloží nebo odebere.
- **Ovládání:** aplikace: **Akce › Strom › Domy…** › **Galerie** v hlavičce okna a **Galerie** u obce (na telefonu
  v **⋯** obce); stránka domu › **Galerie domů ›** pod portrétem (galerie obce domu s jeho dlaždicí, **Všechny
  obce**); **Pro rodinu › Rodinné stránky** › **Rejstřík domů** › **Galerie domů ›**; bublina domu na mapě.
- **Platí od:** aplikace 3.40.0
- **Od aplikace 3.44.0:** obrázek uložený jen ve výzkumu galerie v aplikaci ukazuje, ale netiskne ani neukládá: na
  tisku je místo něj domeček. Když galerie jiný obrázek nemá, soubor se neuloží: „Galerie nemá žádný obrázek, který se
  ukládá do souboru. Obrázky uložené jen ve výzkumu se v aplikaci pouze ukazují.“

<!-- zdroj 3.44.0: app:2a9c0b0be · strings.ts houses.gallery -->
<!-- zdroj: app:6b7c7a19 src/houses-gallery.ts galleryModel (pořadí seznamu Domy, pod prahem za, pohled shora O1, restTowns), galleryZoomSource (vlastní 1600 px, náhled výzkumu 512 px, capTwice), galleryOutputModel (jen domy se stránkou ve výstupu, obrázek houseFilePortrait) · 72e6e9b7 src/ui/houses-gallery-ui.ts (Galerie v hlavičce a u obce, Galerie domů › na stránce domu, zvětšení ‹ › šipky přejetí, Stránka domu ›, walk jen editable, Tisk, Uložit HTML s gallery-private), houses-gallery-html.ts · 5f1cd82a src/family-pages*.ts (PageKind housesGallery, galerie-domu, řádek rejstříku, Galerie domů › na stránce domu, zvětšení v souboru, zoomFamilyPagesGallery) · e24983d1 (telefon: ⋯ obce) · e35425c3 galleryFileModel (outputHouses, protectedHouseIds; prázdná galerie bez restTowns) · 551d27a8 mapa: galleryItemOf, pruh v bublině domu · strings.ts houses.gallery.* (action, title, lede, ledeTown, missing, restTowns, empty, openList, houseLink, saveTitle, saveFile, indexLine), houses.street.walk, houses.portrait.privateOut, familyPages.galleryTitle, townAll · CHANGELOG.cs.md 3.40.0 „Galerie domů“, „Portrét domu na mapě“ · dirigent:spec/145 T29 -->
<!-- zdroj jméno domu: app:cc1a7c21 src/ui/houses-gallery-ui.ts housesGalleryOpenPage (pageScroll, pageFromName), housesGalleryReturn (stejné místo, vybraná dlaždice, fokus na jméno), .hg-page; src/houses-gallery-html.ts (aplikace odkaz, uložený soubor text, rodinné stránky číslo) · strings.ts houses.gallery.pageOf · dirigent:prace/_drobnosti/app.md ř. 528 -->

<a id="S10.2.4"></a>
### S10.2.4 Zobrazit: domy předků, linie, všechny domy

Nabídka **Zobrazit** v liště okna **Domy** vybírá, které domy okno ukazuje. Výchozí jsou domy předků osoby uprostřed
stromu.

- **Domy předků: <osoba>** (výchozí): domy, kde žila osoba ve středu stromu nebo její přímý
  předek, po obou rodičích a ve všech generacích. Manžel nebo manželka předka, kteří sami předky nejsou, se
  nepočítají. Dům patří do pohledu, když v něm má zápis aspoň jedna z těchto osob.
- **Domy předků: <výchozí osoba stromu>:** druhá volba, když je ve středu někdo jiný než výchozí osoba stromu (cíl
  tlačítka ⌂, [A6.1.6](A6-views.md#A6.1.6)). Pravidla jsou stejná, jen pro předky výchozí osoby. Když je výchozí osoba
  sama ve středu, je v nabídce jen jedna volba domů předků.
- **Linie výzkumu › Domy linie <značka> <jméno>:** domy lidí jedné linie výzkumu, i postranní větve přidané k linii;
  kdo v linii stojí jen jako partner, se nepočítá. Jen u stromu s výzkumem; bez něj nabídka má jen domy předků
  a všechny domy.
- **Všechny domy:** každý dům stromu, jako do aplikace 3.39.0.
- **Paměť:** volba se pamatuje pro každý strom na tomto zařízení; do dat stromu, JSON, GEDCOM ani výstupů nejde.
  Zapamatovaná linie, která už v nabídce není, začne na domech předků; stejně tak domy předků výchozí osoby, dokud
  je ve středu ona sama.
- **S ostatními filtry:** hledání, čip obce, **Jen s historií**, **Prozkoumané** a **S možnou rodinou** se s pohledem
  kombinují. Obce a skupina **Další domy** počítají jen domy pohledu; souhrn má vedle počtu „· z <N>“ (všechny domy
  stromu).
- **Dům nebo obec odjinud:** dům nebo obec otevřené ze stránky domu, z mapy nebo z okna **Místa**, které v pohledu
  nejsou, okno ukáže mezi všemi domy s větou („Dům čp. 12 není mezi domy předků osoby Jan Horák; zobrazeny jsou všechny
  domy.“) a **Zpět na domy předků**. Platí jen pro toto otevření, zapamatovaná volba se nemění.
- **Prázdný pohled:** „U předků osoby Jan Horák není zapsaný žádný dům.“ (u linie „V linii … není zapsaný žádný
  dům.“) s **Zobrazit všechny domy**; hledání bez výsledku v pohledu nabídne **Hledat ve všech domech**. Strom bez
  osoby ve středu: „Strom nemá osobu ve středu, domy předků nejde určit.“
- **Pojmy:** slovníček okna má **domy předků** a **domy linie**.
- **Ovládání:** aplikace: **Akce › Strom › Domy…** › **Zobrazit**.
- **Platí od:** aplikace 3.40.0

<!-- zdroj výchozí osoba: app:317803c1 src/ui/houses-ui.ts housesMainNow (resolveDefaultTarget, jiná než osoba ve středu), src/houses-view-memory.ts home (nenabízená → ancestors, hodnota zůstává) -->
<!-- zdroj: app:7fe7a729 src/houses-view.ts HousesView, ancestorsViewSet (domovská osoba + ancestorGenerations both/all, bez partnera), lineViewSet (role line|branch, partner ne), houseInView (personIds), src/houses-view-memory.ts (localStorage strom.housesView.{treeId}, výchozí ancestors, neplatná linie → ancestors), src/ui/houses-ui.ts (Zobrazit, bez výzkumu jen předci a všechny, mimo pohled jen pro otevření, prázdné stavy) · strings.ts houses.view.* (aria, ancestors, linesGroup, line, all, countOf, outside, outsideTown, back, emptyAncestors, emptyLine, emptyNoHome, emptyQuery, showAll, searchAll, termAncestors, termLine) · CHANGELOG.cs.md 3.40.0 „Co okno Domy ukazuje a zkoumá“ · ověření test/vysledek-1220-145-t31-domy.md · dirigent:spec/145 T31 rozhodnutí 1–4 -->

<a id="S10.2.5"></a>
### S10.2.5 Zobrazené domy najednou

Akce výzkumu pro víc domů najednou berou od aplikace 3.40.0 jen domy pohledu **Zobrazit** ([S10.2.4](#S10.2.4)).
Nad všemi zobrazenými domy přes obce jsou v **⋯** v liště okna (**Akce: zobrazené domy**), nad domy jedné obce
v **⋯** u názvu obce ([S10.2.2](#S10.2.2)).

- **⋯ v liště:** **Prozkoumat zobrazené domy (N)…**, **Dohledat polohu zobrazených domů**, **Dohledat portréty
  zobrazených domů** (jen když některému domu portrét chybí) a **Napsat vyprávění o zobrazených domech**, se značkou
  AI. Pod první je tichý řádek s pohledem a počtem obcí („Domy předků: Jan Horák · 4 obce“); když je v hledání text, „… · bez
  ohledu na hledání“.
- **⋯ u obce:** popisky nesou počet domů, které akce vezme: **Dohledat polohu domů (N)**, **Prozkoumat domy obce
  (N)…** s řádkem „jen domy předků v obci“, **Napsat vyprávění o domech (N)**, **Dohledat portréty (N)**. Akce
  s nulou se nenabízí.
- **Rodina a doba domů** (s výzkumem 1.45.0): ⋯ v liště i u obce mají navíc **Najít rodinu mimo strom (N)…**
  ([S10.3.8](#S10.3.8)) a **Rozšířit historii domů (N)…** ([S10.3.9](#S10.3.9)), se stejným dialogem s náhledem.
- **Které domy:** domy pohledu, které projdou čipy **Jen s historií**, **Prozkoumané** a **S možnou rodinou**; hledání
  nikdy. Napřed domy nad prahem ([S10.1](#S10.1)); když v pohledu žádný není, domy pod prahem.
- **I domy pod prahem (N):** u **Prozkoumat…** zaškrtávátko pro domy pod prahem, které výzkum sám nezpracuje
  ([S10.5](#S10.5)). Jeho řádek řekne, kolik domů, sezení, času a ceny to s nimi bude. Aplikace načte oba náhledy
  najednou; zaškrtnutí přepne zprávu dialogu na druhý.
- **Dialog** („Prozkoumat domy · Domy předků: Jan Horák“): „Výzkum prozkoumá N domů ve M obcích: historii, polohu a podobu;
  sousední domy jedné rodiny se zpracují spolu.“, kolik domů už úkol ve frontě má, nová sezení, doba a cena, jen
  když je změřená, a **Vynechané domy:** s důvody. **Na vršek fronty** je zaškrtnuté („Jinak v běžném pořadí
  fronty.“). Od **20** nových sezení začne zpráva „Velká práce: …“ a **Na vršek fronty** je nezaškrtnuté („Tolik
  práce by na vršku fronty odsunulo ostatní úkoly výzkumu.“).
- **Dům, který výzkum nezná:** je mezi vynechanými a pod nimi stojí „Dům, který výzkum nezná, přibyl ve stromu; po
  poslání úprav do výzkumu ho akce vezme.“
- **Náhled se nenačetl:** dialog se neotevře a oznámení řekne proč: „Náhled se nepodařilo načíst, výzkum
  neodpověděl.“, „Výzkum je zaneprázdněný, náhled se nenačetl. Za chvíli to půjde.“ nebo „Náhled se nepodařilo
  načíst: výzkum požadavek nepřijal.“ Nic se nezapíše.
- **Hranice:**
  - ⋯ v liště jen s výzkumem, který tyto akce umí, nikdy v režimu prohlížení ani u stromu jen ke čtení;
  - když výzkum neběží, ⋯ v liště i u obce zůstanou a akce výzkumu jsou šedé s důvodem v popisku; nic se nespustí;
  - v jednom požadavku nejvýš 100 domů, víc aplikace pošle po částech ([S10.2.2](#S10.2.2)).
- **Ovládání:** aplikace: **Akce › Strom › Domy…** › **⋯** v liště nebo u názvu obce. Terminál: `strom house request
  <dům…>` nebo `--town <obec>` (`--next` na vršek fronty), `strom house locate`, `strom house story`.
- **Aplikace novější než 3.42.0:** výzkum víc domů se v liště i u obce jmenuje **Prozkoumat neprozkoumané (N)…** (dřív
  **Prozkoumat zobrazené domy (N)…** a **Prozkoumat domy obce (N)…**) a v liště okna **Domy** je i jako viditelné
  tlačítko se značkou AI.
  - N jsou domy pohledu a čipů bez prozkoumané historie a bez jejího úkolu ve frontě. Dům, kde čeká jen úkol polohy,
    podoby nebo převzetí rešerše, se počítá;
  - když nad prahem není co zkoumat, N jsou domy pod prahem a dialog začne se zaškrtnutými **I domy pod prahem**;
  - prozkoumané domy akce vynechá; znovu jdou jen po jednom (**Znovu prozkoumat…**, [S10.4](#S10.4));
  - když není co zkoumat, tlačítko chybí, stejně jako u stromu jen pro čtení a v režimu prohlížení. Když výzkum
    neběží, je šedé, bez počtu a s důvodem.
- **Platí od:** aplikace 3.40.0 (s výzkumem 1.44.0 a novějším)

<!-- zdroj: app:4e8114e7, 08cf7e99, 5a91be2b src/houses-view.ts housesActionScope (inView + čipy, ne hledání), housesByThreshold (main nad prahem, jinak pod prahem; extra), src/ui/houses-ui.ts openHousesBarMenu (barMore, shown.request/locate/find/story, note/noteSearch), townNote, askTownHousesMany (oba náhledy najednou, HOUSES_BIG_TASKS 20, top nezaškrtnutý při heavy, below + belowHint, onCheck, unknownAfter, previewFailed/Busy/Refused), houseOffItem (šedé s důvodem), reference domů z řádků seznamu · strings.ts houses.many.* (barMore, requestN, locateN, storyN, townNote, shown.*, verb, body, big, below, belowHint, top, topHint, topBigHint, previewFailed, previewBusy, previewRefused, unknownAfter, alive, cost) · CHANGELOG.cs.md 3.40.0 · ověření test/vysledek-1220-145-t31-domy.md, test/vysledek-1220-145-t31-hromadne.md · dirigent:spec/145 T31 rozhodnutí 5 -->

<!-- zdroj: app:003bfc49, b5b3aca3 src/strings.ts houses.unresearched, src/ui (tlačítko v liště, N = houseHistoryDone ne a bez úkolu historie, pod prahem předem zaškrtnuté) · dirigent:spec/208 -->

<a id="S10.3"></a>
## S10.3 Stránka domu

Stránka domu má tvar stránky osoby: **‹ Domy**, **Uložit HTML**, ⋯ a zavřít. Od tří oddílů má obsah.

- **Oddíly v pořadí:** hlavička (obec a číslo, jméno po chalupě, obec s okresem, farnost, „Ve stromu“: roky,
  generace, osoby; „Výzkum“: stav) · **V kostce** · **Vyprávění** ([S10.14](#S10.14)) · **Čísla v čase** · **Časová osa** · **Držitelé a obyvatelé** ·
  **Podoba domu** ([S10.7](#S10.7)) · **Mapa** ([S10.3.1](#S10.3.1)) · **Co nevíme** (s **Odpovědět**) · **Co se
  prošlo** (s **Jen v badatelně**) · **Prameny a materiály**.
- **Časová osa** má u řádku původ: **z výzkumu**, **z vlastní rešerše**, **domněnka**, **pravděpodobné**. Řádky
  ze zápisů stromu popisuje [S10.3.3](#S10.3.3).
- **Držitelé a obyvatelé** jsou oddělení: „Obyvatel není totéž co majitel.“ Mezery ukazují „nezjištěno · viz Co
  nevíme“, lidé mimo strom mají „mimo strom“. Od aplikace 3.40.0 jdou řádky podle let: podle roku „od“, při
  shodě podle „do“, jinak jak je zapsal výzkum, řádky bez roku „od“ na konci; stejně v uložené stránce, daru,
  rodinných stránkách a knize. Mezera „nezjištěno“ se počítá od nejpozdějšího dosavadního „do“, takže držitel
  uvnitř let jiného žádnou mezeru nedělá. Čísla pramenů u řádků: [S10.3.7](#S10.3.7); možná rodina:
  [S10.3.8](#S10.3.8); **Zkoumáno od–do**: [S10.3.9](#S10.3.9).
- **Stav prozkoumáno:** ✓ a den („hotovo 12. 3. 2026“) v hlavičce, v okně **Domy** i v bublině na mapě.
- **Bez výsledku výzkumu** má stránka hlavičku, **V kostce**, **Čísla v čase**, **Časovou osu**, **Obyvatele ze
  stromu**, **Mapu** a větu, odkud je („Stránka je sestavená ze zápisů ve stromu.“, nebo že je dům ve frontě).
- **⋯ stránky:** **Uložit HTML** ([S10.3.2](#S10.3.2)) · **Otevřít v knize…** ([S10.10](#S10.10)) · **Na mapě** ·
  **Jméno po chalupě…** · akce výzkumu ([S10.4](#S10.4)) · **Napsat vyprávění o domě** ([S10.14](#S10.14)) ·
  **Probrat s agentem** ([S10.9](#S10.9)) · **Přiložit
  materiál…** · **Převzít rešerši ze souboru…** ([S10.8](#S10.8)) · **Spojit s jiným domem…** · **Je to jiný dům…**;
  od aplikace 3.40.0 i **Najít rodinu mimo strom** ([S10.3.8](#S10.3.8)), **Dál do minulosti** a **Dál do
  budoucnosti** ([S10.3.9](#S10.3.9)).
- **Aplikace novější než 3.41.0:** ⋯ má i **Do seznamu…**. Dům ze seznamu, který upozorňuje, má za číslem symbol; klik
  otevře poznámku k domu ([A11.13](A11-lists-of-people.md#A11.13)).
- **Ovládání:** aplikace: **Stránka domu ›** v okně **Domy**, v bublině domu na mapě a u odkazu na dům ve stránce
  osoby ([S10.11](#S10.11)).
- **Aplikace novější než 3.42.0 s výzkumem novějším než 1.47.0:** rozpor v **Co nevíme** má **Přečíst znovu…**
  a **Vyřešeno** ([S10.3.11](#S10.3.11)); u „prošlo se“ stojí i rozsah čtení ([S10.6](#S10.6)).
- **Ještě neprošlé prameny** (aplikace novější než 3.42.0 s výzkumem novějším než 1.47.0): u prozkoumaného domu končí
  **Co se prošlo** seznamem **Ještě neprošlé prameny území <název>**. Jsou v něm i prameny, které prochází ručně
  člověk, s důvodem; co se v nich najde, jde k domu přiložit. Pod seznamem je **Znovu prozkoumat…** ([S10.4](#S10.4)).
  Na připojeném zařízení seznam není.
- **Platí od:** aplikace 3.33.0; aplikace 3.40.0: držitelé a obyvatelé podle let

<!-- zdroj: app:2e7b08de..aa4b1675 src/house-page.ts unpassedHtml, src/ui/house-page-ui.ts, strings unpassedTitle · dirigent:spec/210 -->

<!-- zdroj 3.40.0: app:e4345dcd src/house-privacy.ts houseHoldersChronological (od, do, pořadí výzkumu; bez od na konci), src/house-page.ts holdersOf, residentsOf, src/book-houses.ts · app:bc3c7cb8 src/house-page.ts holdersTable (lastTo = nejvyšší dosavadní do; bez do aspoň od) · CHANGELOG.cs.md 3.40.0 „Kdo dům držel a kdo v něm žil“ -->
<!-- zdroj: app:src/house-page.ts buildHousePage (houses.page.sec.* kicker, sum, numbers, timeline, people, look, map, unknown, passed, archiveOnly, sources; treeResidents, page.queued, page.treeOnly, page.noResearch, origin.*, notOwner) · src/ui/house-page-ui.ts toggleHousePageMenu · strings.ts houses.st.done, houses.page.* · commity 53d23b9f, 6cbffa3b, 169c35b0 · nález N4: pořadí proti spec 030 K3.1 (V kostce, Podoba, Mapa, Co se prošlo navíc) -->

<a id="S10.3.1"></a>
### S10.3.1 Mapa a poloha domu

Oddíl **Mapa** ukáže dům (přiblížení 17), nebo obec, když poloha domu není známá (přiblížení 14). Věta pod mapou
říká, odkud poloha je.

| Věta | Kdy |
|---|---|
| **Poloha zadaná ručně** | bod posunul člověk |
| **Poloha potvrzená** | bod výzkumu potvrdil člověk |
| **Poloha podle dnešního čísla domu · jistota vysoká** | výzkum našel dům v dnešním adresním registru |
| **Poloha podle výzkumu · jistota vysoká** | jiný jistý bod výzkumu (katastr, stará mapa, popis) |
| **Poloha podle výzkumu · jistota střední** | bod výzkumu se střední jistotou (aplikace novější než 3.41.0) |
| **Poloha nejistá (číslo se mohlo změnit)** | jen odhad nebo bod obce; do aplikace 3.41.0 každý bod výzkumu bez vysoké jistoty |
| **Poloha domu není známá, ukázaná je obec.** | bez bodu |

- **Vrstva mapy:** **Dnes** a vrstvy, které výzkum pro místo domu dodal: **Ortofoto dnes** a **Letecké 50. léta**
  (Česko). Bez nich „Jen dnešní mapa; další vrstvy výzkum pro tuto zemi nedodal.“
- **Potvrdit polohu** je jen u bodu výzkumu bez vysoké jistoty, ke kterému člověk ještě nic neřekl. **Posunout bod** posune
  bod tažením. Obojí se uloží do stromu (jeden krok **Zpět**) a s výzkumem, který to umí, i do výzkumu jako slovo
  člověka.
- **Otevřít jinde:** OpenStreetMap, Mapy.com, Google Mapy, Street View a dnešní pohled, s poznámkou „Poloha i fotky
  jsou dnešní; historické číslo domu nemusí sedět.“
- **Hranice:**
  - polohu, kterou potvrdil člověk, výzkum nepřepíše;
  - **Otevřít jinde** je jen u domu s vlastním bodem;
  - uložená stránka domu, kniha, stránky rodu, dar a export HTML ukážou polohu jako výřez mapy nebo souřadnice,
    dokud ji člověk neskryje u domu nebo ve výstupu ([S10.3.4](#S10.3.4)).
- **Ovládání:** aplikace: stránka domu → **Mapa** → **Vrstva mapy**, **Potvrdit polohu**, **Posunout bod**, **Skrýt
  polohu ve výstupech** ([S10.3.4](#S10.3.4)); terminál
  `strom house confirm <dům> location`.
- **Reliéf terénu** (výzkum novější než 1.47.0): poslední volba ve **Vrstva mapy** u domu v Česku se známou polohou.
  Je to stínovaný model terénu ČÚZK (DMR 5G, CC BY 4.0). Ve výstupech HTML platí jako letecké snímky 50. let; kniha má
  jen dnešní mapu.
- **Platí od:** aplikace 3.33.0, výzkum 1.38.0

<!-- zdroj: app:src/house-map.ts (zoom 17/14, min 12, max 18), src/ui/house-map-ui.ts (page.map.layers today, ortho, aerial, onlyToday; posManual, posConfirmed, posHigh, posSure, posUnsure, noPos; confirmPos, move, saveHousePoint s house.confirm; Otevřít jinde) · commity 90c54cc6, 307c3a8f, bc1833b9 · research:assets/maplayers.json cz-ortho, cz-ortho-1950 · src/core/houses.ts confirmHouse location (jistota high, původ user), house add location odmítnuto po potvrzení -->

<!-- zdroj: research:1e9a0fa8, 6eccbba9 assets/maplayers.json cz-relief · app:9e6f14cb src/strings.ts layers.relief · dirigent:spec/208 -->

<a id="S10.3.2"></a>
### S10.3.2 Uložená stránka domu a ochrana lidí

**Uložit HTML** na stránce domu otevře dialog **Uložit stránku domu**. **Uložit** uloží stránku jako jeden soubor
(např. `belokamen-cp-16.html`) bez mapových dlaždic ze sítě; poloha je výřez mapy přímo v souboru
([S10.3.4](#S10.3.4)), fotky domu a obce se vloží do souboru, načtou z webu, nebo jsou jen odkazem
([S10.7.1](#S10.7.1)). Uložená
stránka domu, kniha a stránky rodu chrání žijící a lidi posledních zhruba 100 let.

- **Dialog Uložit stránku domu:**
  - blok **Ochrana žijících osob** s režimem z Nastavení („výchozí z Nastavení“,
    [S11.3](S11-protecting-living-people.md#S11.3); režimy [S11.2](S11-protecting-living-people.md#S11.2)). Má-li dům
    žijící nebo lidi posledních zhruba 100 let, stojí pod ním „Platí pro jména žijících a lidí posledních ~100 let;
    jejich ostatní údaje se ukazují jako dnes (jen jméno). Vyprávění domu se nepřepisuje.“;
  - přepínač **Fotky domů z webu**: „Při ukládání se vloží do souboru; fotka, kterou se stáhnout nepodaří, se načte
    z webu při otevření souboru.“, s **Načíst z webu** v Nastavení „Načtou se při otevření souboru; bez internetu
    zůstane popisek s odkazem.“ ([S10.7.1](#S10.7.1));
  - přepínač **Poloha a mapa domu**, jen u domu s polohou: „Výřezy vrstev mapy jako obrázky v souboru, bod,
    souřadnice a odkazy na jiné mapy; vypnuto: jen obec.“ U ručně skryté polohy místo něj „Poloha domu je skrytá
    ručně; soubor uvede jen obec.“;
  - každé otevření začne z Nastavení; volba platí jen pro tento soubor a Nastavení nemění.
- **Jména** podle režimu ochrany: žijící jako v režimu ([S11.2](S11-protecting-living-people.md#S11.2)); zemřelí
  lidé posledních zhruba 100 let stejně, jen bez roku narození a jako „Osoba“ místo „Žijící osoba“. S **Plná data**
  jsou všechna jména celá. Kdo je žijící osoba: [S11.1](S11-protecting-living-people.md#S11.1).
- **Nikdy:** dnešní vlastníci a obyvatelé (držitel nebo obyvatel s roky v posledních zhruba 100 letech, kterého strom
  nezná, se vynechá); jméno pamětníka.
- **Lidé posledních zhruba 100 let** jen jménem a rolí, bez let.
- **Lidé mimo strom** (od aplikace 3.40.0): jméno kurzívou, bez štítku „mimo strom“. Nad tabulkami, které mají lidi
  stromu i jiné, stojí jednou „Jména kurzívou: lidé z pramenů domu, kteří nejsou v rodokmenu.“ Možná rodina,
  dovýzkum, **Zkoumáno od–do** a akce výstupy nikdy nemají ([S10.3.8](#S10.3.8)); čísla pramenů u řádků ano
  ([S10.3.7](#S10.3.7)). Řádek, který člověk přidal do stromu, je ve výstupu osoba stromu.
- **Události výzkumu z posledních zhruba 100 let a citlivé události** (konfiskace, odsun) se vynechají, dokud je
  člověk neodkryje (**Ukázat ve výstupech**).
- **Poloha** jen bez ručního skrytí a se zapnutým **Poloha a mapa domu** ([S10.3.4](#S10.3.4)). Jméno po chalupě
  u domu s lidmi posledních zhruba 100 let se vynechá.
- **Vyprávění o domě** vždy celé, schválené i koncept, bez štítku konceptu. Lidé posledních zhruba 100 let ani
  položky, které stránka skrývá, ho nevynechají ([S10.14.2](#S10.14.2)).
- Stránka domu řekne, co ve výstupech chybí: „Ve výstupech (HTML, kniha) se 3 události neukazují.“, „… ; poloha domu
  je skrytá ručně.“, nebo „Ve výstupech (HTML, kniha) je poloha domu skrytá ručně.“
- **Ovládání:** aplikace: stránka domu → **Uložit HTML** → **Uložit stránku domu**; u události **Ukázat ve
  výstupech**.
- **Platí od:** aplikace 3.33.0; aplikace 3.40.0: lidé mimo strom kurzívou

<!-- zdroj 3.40.0: app:b3ad421c src/house-page.ts holderName (c.out: kurzíva bez štítku), peopleHtml (pp-legend jen s oběma druhy), strings.ts houses.page.outLegend · app:d70c18df, bca03c74 (výstupy bez podrobnosti, štítku, okna a akcí) · app:d27ebd82 houseRowPerson (přidaný řádek osobou i ve výstupu) · e2e/house-family-window.spec.ts (uložená stránka) -->
<!-- zdroj: app:src/house-privacy.ts, src/privacy.ts RECENT_YEARS 100, buildHousePageDocument, housePageFileName · strings.ts houses.reveal, houses.hiddenSummary, houses.page.save · commit 6f8a9d88 · T3: app:438de916 src/house-privacy.ts houseOutputFilter (locationBy recent|manual), strings.ts houses.hiddenSummary · T4: app:3473602e src/house-privacy.ts houseStoryForOutput · T8: app:45d99711 src/house-privacy.ts houseStoryForOutput (draft s příznakem), src/house-page.ts storyHtml, pictureImg (webPhotos) · 1128: app:28099151 src/house-privacy.ts houseStoryForOutput (bez podmínky recent a skrytých položek), src/house-page.ts shownStory (storyLiving jen z hromadného výstupu), storyHtml (štítek jen c.app) · T10: app:51223455 src/ui/house-page-ui.ts showHouseSaveDialog (privacyBlockHtml mode SettingsManager.getOutputPrivacy origin settings, living named.size, strings.privacy.houseLine; outputSwitchHtml house-photos outputWebPhotos.bookSwitch/fileHint, house-location outputHouseLocation.switch/switchHint jen hasLocation, byHand → handHidden; HouseSaveChoice), src/house-page.ts houseFileNames (applyLivingPrivacy podle režimu, recent → privacy.namedAsLiving bez birthDate, label privacy.recentPerson, full beze změny), shownHouseName (recentHouse), src/house-privacy.ts houseOutputFilter (holderOf: neznámý z posledních ~100 let → null; locationBy manual|output), strings.ts houses.page.saveTitle, houses.hiddenSummary · app:4c403da2 · CHANGELOG.cs.md 3.33.0 -->

<a id="S10.3.3"></a>
### S10.3.3 Časová osa ze zápisů stromu

Řádky **Časové osy** ze zápisů stromu jdou po rocích, jeden na zápis; společný zápis dvojice je jeden řádek. Co už
říká jeden řádek, se neopakuje.

- **Narození a křest** téže osoby ve stejném roce jsou jeden řádek „narozen“ / „narozena“. Křest bez narození má
  řádek „pokřtěn“ / „pokřtěna“.
- **Bydliště:** víc bydlišť téže osoby ve stejném roce je jeden řádek „bydliště“. Bydliště partnerů ve stejném roce
  je taky jeden řádek s oběma jmény, jako sňatek.
- Úmrtí, sňatky, sčítání a zápisy výzkumu zůstávají řádek za zápisem.
- **Hranice:**
  - bydliště bez roku se nespojují;
  - strom ani výzkum se nemění: spojí se jen řádky, které časová osa ukáže;
  - stejně se řádky skládají ve stránce domu, v uložené stránce ([S10.3.2](#S10.3.2)) a v knize domů
    ([S10.10](#S10.10)).
- **Ovládání:** aplikace: stránka domu → **Časová osa**.
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:3dc5647c src/house-page.ts houseTreeRows → joinRepeatedRows (narození jedné osoby a roku jednou, narození před křtem; bydliště s rokem a sdílenou osobou nebo partnery partnersIn), factLabel isBaptism (událost baptism → baptizedM/F) · src/book-houses.ts houseTreeRows · strings.ts houses.ev.bornM, bornF, baptizedM, baptizedF, residence · src/__tests__/house-page.test.ts · dirigent:prace/1127-app-147-materialy (Přibaleno, schválená tabulka) -->

<a id="S10.3.4"></a>
### S10.3.4 Poloha domu ve výstupech

Uložená stránka domu, kniha rodu, stránky rodu, dar a export HTML ukazují, kde dům stojí. V knize je to výřez dnešní
mapy s bodem a číslem domu, pod ním souřadnice, jak jistá je shoda čísla, a atribuce mapy. Poloha domu není osobní
údaj: ukáže se, ať v domě žil kdokoli, i lidé posledních zhruba 100 let, dokud ji člověk neskryje u domu nebo ve
výstupu. Jména, roky a události těch lidí chrání výstupy dál ([S10.3.2](#S10.3.2)).

- **Kdy se poloha ukáže:** jen u domu s bodem (zadaným ručně nebo od výzkumu) a jen když platí obojí:
  - člověk polohu u domu neskryl (**Skrýt polohu ve výstupech**);
  - výstup má zapnutý přepínač polohy (**Poloha a mapa domu**, **Poloha a mapa domů**).
- **Nastavení:** **Nastavení → Data a soukromí → Poloha domů ve výstupech**: **Ukázat** (výchozí) nebo **Skrýt**.
  „Uložená stránka domu, kniha rodu, propojené stránky, dárek a export HTML ukazují, kde domy stojí: výřezy mapy,
  souřadnice a odkazy na jiné mapy. Každý z nich to může změnit. Dům s ručně skrytou polohou zůstává bez ní.“
- **Přepínače ve výstupech** (předvyplněné z Nastavení; vypnuto: jen obec):

  | Výstup | Přepínač | Kdy je vidět | Odkud začíná |
  |---|---|---|---|
  | Uložit stránku domu | **Poloha a mapa domu** | dům má polohu; u ručně skryté místo něj „Poloha domu je skrytá ručně; soubor uvede jen obec.“ | vždy z Nastavení ([S10.3.2](#S10.3.2)) |
  | Kniha rodu | **Poloha a mapa domů** | část **Domy** a v kapitole dům s polohou, která není skrytá ručně | naposledy pro tento strom, jinak z Nastavení |
  | Stránky rodu | **Poloha a mapa domů** | domy jako stránky a stránka domu s polohou, která není skrytá ručně | naposledy pro tento strom, jinak z Nastavení |
  | Darovat rodokmen | **Poloha a mapa domů** | strom má dům s polohou, která není skrytá ručně | naposledy pro tyto příjemce, jinak z Nastavení; **Začít znovu s výchozím** z Nastavení |
  | Export HTML | **Poloha a mapa domů** | formát HTML, ne rychlé uložení; u aktivního stromu jen s domem s polohou, která není skrytá ručně | vždy z Nastavení |

  Přepínač v knize: „Výřez dnešní mapy s bodem každého domu, souřadnice a jistota shody čísla; vypnuto: jen obec. Dům
  s ručně skrytou polohou zůstává bez ní.“ V daru a exportu HTML: „Souřadnice domů jdou do souboru; vypnuto: jen
  obec. Dům s ručně skrytou polohou zůstává bez nich.“ Volba ve výstupu Nastavení nemění.
- **Jistota:** „Dnešní poloha · shoda čísla ověřená“, když bod zadal nebo potvrdil člověk (v aplikaci nebo ve
  výzkumu); jinak „Dnešní poloha · shoda čísla předpokládaná“.
- **Obrázek:** dnešní mapa OpenStreetMap s atribucí „© přispěvatelé OpenStreetMap, licence ODbL“.
  - HTML (uložená stránka domu, stránky rodu i jako ZIP, stránky v daru) přidá další obrázky: historické vrstvy, které
    výzkum pro místo domu dodal ([S10.3.1](#S10.3.1)), nejvýš 8 obrázků s přepínačem vrstev bez skriptu. Prohlížeč
    bez této podpory a tisk ukážou všechny obrázky pod sebou.
  - Kniha (i kniha v daru) dává jen dnešní mapu a výřez nerozdělí mezi stránky. Odkazy **Otevřít jinde** jsou jen
    na obrazovce, v tisku ne.
  - Dar dělá výřezy z dat balíčku a z výsledků domů od výzkumu, které si přečte přes most ([S10.10](#S10.10)); bez
    mostu má polohu jen dům, jehož bod zadal nebo potvrdil člověk. Poloha jen od výzkumu do exportu HTML nejde.
    Od aplikace 3.35.0 dar s **Bez fotek** výřezy mapy nedělá: poloha jen souřadnicemi, bez prázdného místa.
- **Bez sítě:** výřez se udělá jednou a aplikace si ho uloží v tomto prohlížeči; další kniha, PDF nebo dar vezme
  uložený. Bez sítě a bez uloženého výřezu, nebo dokud mapa není povolená (**Zobrazit mapu**), dá výstup jen
  souřadnice a jistotu, bez chyby. Na jeden obrázek se čeká nejvýš 10 s.
- **Stránka domu**, oddíl **Mapa:** u domu s polohou řádek „Ve výstupech (HTML, kniha) se ukazuje poloha domu.“
  a **Skrýt polohu ve výstupech**. Po skrytí „Ve výstupech (HTML, kniha) je poloha domu skrytá ručně.“ a **Ukázat
  polohu ve výstupech**. Obojí je jeden krok **Zpět**.
- **Hranice:**
  - ruční skrytí u domu vyhraje vždy, i když je přepínač výstupu zapnutý;
  - **Poslat rodině** přepínač nemá a Nastavení nečte; záloha a export JSON bez ochrany nesou data stromu, jak
    jsou;
  - ruční skrytí je jen ve stromu aplikace (soubor JSON), do výzkumu ani do GEDCOM nejde;
  - strom jen ke čtení ukáže jen stav, bez tlačítka.
- **Ovládání:** aplikace: **Nastavení → Data a soukromí → Poloha domů ve výstupech**; stránka domu → **Mapa** →
  **Skrýt polohu ve výstupech** / **Ukázat polohu ve výstupech**; **Uložit stránku domu** → **Poloha a mapa domu**;
  **Kniha a stránky**, **Darovat rodokmen** a export HTML → **Poloha a mapa domů**.
- **Platí od:** aplikace 3.33.0
- **Od aplikace 3.35.0:** dům s ručně skrytou polohou ji nepředá ani v exportu JSON nebo HTML s ochranou žijících
  (každá volba ochrany kromě plných dat), ani v **Poslat rodině** a jeho balíčku změn, i s plnými daty. Záloha
  a export plných dat pro sebe polohu zachovají.
- **Od aplikace 3.37.0 a výzkumu 1.42.0:** ruční skrytí polohy a odkryté události jdou i do GEDCOM a do výzkumu;
  výzkum je drží a vrací aplikaci, která je umí číst ([S10.15](#S10.15)).

<!-- zdroj: app:438de916 src/house-privacy.ts houseOutputFilter (do 3.33.0 před T10 location jen bez recentPeople; locationBy recent|manual; locationSure confirmed: user.location nebo research.location.confirmed), src/house-map-shot.ts (HOUSE_SHOT_TIMEOUT_MS 10 000, today = OSM dlaždice, vrstvy výzkumu jen HTML, ShotCache), src/ui/house-map-shots.ts (IndexedDB strom-map-shots, tilesAllowed: isMapTilesAcknowledged), src/book-houses.ts (figure, houseCoordsText, houseSureText), src/book-options.ts bookHouseMaps (výchozí zapnuto), src/book-memory.ts houseMaps, src/ui/book-ui.ts book-house-maps, src/types.ts HouseUserData.hideLocation (ne v ged-houses.ts) · strings.ts houses.page.map.outShown, outHidden, hideOut, showOut, sureConfirmed, sureAssumed, osmAttribution; book.dlg.houseMaps, houseMapsHint; book.houseChapterProtected; map.tilesNoticeOk · 3.35.0: app:2352da98 src/privacy.ts applyLivingPrivacy (mode !== 'full' || gift || options.shared → applyHouseLocations), applyOutputPrivacy opts.shared, src/export.ts share.shared, src/ui/share-ui.ts shared: true, src/__tests__/house-location-outputs.test.ts · dirigent:spec/145 T10 · dirigent:spec/145 T3 · prace/1127-app-145-vypraveni-poloha Výsledek · T10: app:51223455 src/house-privacy.ts houseOutputFilter (locationBy manual|output, HouseOutputChoice.location; „Not personal data“), src/settings.ts isOutputHouseLocation/setOutputHouseLocation (výchozí !== false), index.html output-house-location-setting, src/ui/book-ui.ts sw houseMaps outputHouseLocation.housesSwitch/housesSwitchHint (bookHouseMapsState shown; stránky: housesWithLocation u domů jako stránky; opts.houseMaps z book-memory, jinak isOutputHouseLocation), src/ui/gift-tree-ui.ts gift-house-location (jen dům s location a bez hideLocation, dataSwitchHint, giftRestart → Nastavení), src/gift-memory.ts houseLocations, src/ui/encryption-ui.ts setupExportHouseLocation (jen html, ne rychlý export; vždy z Nastavení), src/ui/house-page-ui.ts showHouseSaveDialog house-location · app:6ec8204e src/gift-package.ts houseShots (stránky a kniha daru, ne při houseLocations false; kniha houseMaps podle přepínače balíčku), src/ui/gift-tree-ui.ts giftHouseShots (vrstvy z houseStatus), src/book-css.ts (Otevřít jinde jen na obrazovce) · app:4c403da2 · src/house-map.ts HOUSE_SHOT_SWITCH_MAX 8, src/house-page-css.ts .hmap-sw (:has, bez skriptu) · strings.ts outputHouseLocation.*, houses.page.map.outShown, houses.hiddenSummary, book.houseChapterProtected · CHANGELOG.cs.md 3.33.0 -->

<a id="S10.3.5"></a>
### S10.3.5 Portrét domu

Stránka domu má nahoře čtvercový portrét domu, vyříznutý jako portrét osoby ([A12](A12-portrait-and-couple-photo.md)).
Pod ním je autor, licence a odkaz na původní zdroj („Zdroj: commons.wikimedia.org ↗“). Klik ho zvětší; ve zvětšení
jde přepnout **Portrét · Celý obrázek**.

| Odkud portrét je | Co výběr **Portrét domu** nabízí |
|---|---|
| **Obrázky domu z výzkumu** | obrázky domu uložené ve výzkumu ([S10.7.2](#S10.7.2)) a obrázky podoby, které jdou načíst; když výzkum neběží, jen jejich počet |
| **Materiály domu** | obrázky z materiálů domu, nejnovější první; tentýž obrázek jednou |
| **Z počítače…** (na dotykovém zařízení **Ze zařízení…**) | vlastní fotka; s **Také do výzkumu jako materiál domu** jde celá fotka i do výzkumu |

- **Výřez:** čtverec v editoru s náhledem řádku **Domy**, stránky domu a rodinných stránek. Malý obrázek: „Obrázek je
  malý, portrét může být neostrý.“ Dům, který portrét už má: „Hotovo ho nahradí; jde to vrátit.“ Uložení, nový
  výřez i odebrání jsou jeden krok zpět.
- **Automatický portrét:** když výzkum uloží obrázek domu, aplikace z něj portrét vyřízne sama („Výřez vznikl sám
  z obrázku domu ve výzkumu.“); po jednom, nejvýš pět za minutu, ne ve stromu, který nejde měnit. Portrét vybraný
  ručně má vždy přednost.
- **Jen odkaz:** dům, u kterého výzkum zná jen stránku obrázku, má **Převzít obrázek domu**: úkol výzkumu obrázek
  stáhne ([S10.7.2](#S10.7.2)). Obrázek obce ani webová stránka portrétem být nemůže.
- **Okno Domy:** sloupec s malým portrétem, jen když ho má aspoň jeden dům seznamu; domeček u čísla teď znamená fotku
  domu uloženou ve výzkumu („Fotka domu ve výzkumu“), jen u domu bez portrétu.
- **Výstupy:** uložená stránka domu má portrét vždy (vložený do souboru). Rodinné stránky, dárek a kapitola **Domy**
  knihy (pod nadpisem domu, s autorem, licencí a zdrojem v popisku) se řídí nastavením fotek. Obrázek domu uložený ve
  výzkumu jde do výstupů nejvýš v 800 px a jen s **Fotky z webu ve výstupech** ([S10.7.1](#S10.7.1)); jinak popisek
  s odkazem.
- **Hranice:**
  - verze dat 31: starší aplikace otevře strom s portrétem domu jen ke čtení;
  - telefon a další zařízení přes bránu: jen **Ze zařízení…**;
  - převzetí obrázku potřebuje výzkum 1.44.0 nebo novější.
- **Ovládání:** stránka domu: **Přidat portrét domu…** (je-li z čeho), **⋯** › **Přidat portrét domu…**, **Změnit
  portrét domu…**, **Upravit výřez portrétu**, **Odebrat portrét**, **Převzít obrázek domu**, **Dohledat portrét
  domu** ([S10.3.6](#S10.3.6)).
- **Platí od:** aplikace 3.39.0 (převzetí obrázku výzkum 1.44.0)
- **Od aplikace 3.40.0:** pod portrétem stojí **Galerie domů ›** a bublina domu na mapě ukazuje portrét jako pruh pod
  nadpisem ([S10.2.3](#S10.2.3)). Nový portrét domu se uloží s tolika pixely, kolik výřez ve zdroji pokrývá,
  nejvýš 1200 a nejméně 256 (portrét osoby zůstává 256 px), takže ho zvětšení ukáže ostře.
- **Od aplikace 3.44.0:**
  - **Obrázek z výzkumu:** dům bez portrétu ukáže obrázek domu z výzkumu, i ve stromu sledovaném živě. Jen se ukazuje:
    do stromu se neuloží a do tisku a výstupů nejde. Po odebrání portrétu rukou se neukáže;
  - **Pohled shora vedle snímku z ulice:** když snímek z ulice nahradí portrét, kterým byl pohled shora, zůstane
    pohled pod portrétem jako menší obrázek **Pohled shora** se zdrojem, i v uložené stránce domu a po novém otevření.
    Klik ho zvětší. Po odebrání snímku je zase portrétem;
  - **Na všech zařízeních** je portrét vybraný rukou stejný ([S10.3.12](#S10.3.12)).

<!-- zdroj 3.44.0: app:a24d0a9c4, d85391a6d src/ui/house-portrait-ui.ts housePortraitAfterPick, housePortraitAfterRemove · house-page.ts topViewHtml · dirigent:spec/145 T38 -->
<!-- zdroj 3.40.0: app:7d76b417 src/photo.ts (HOUSE_PORTRAIT_MAX_SIDE 1200, PHOTO_SIZE 256 nejméně, bez zvětšení), src/ui/portrait-editor.ts, src/houses-gallery.ts (zvětšení: portrét od 512 px sám) · src/__tests__/house-portrait-size.test.ts · CHANGELOG.cs.md 3.40.0 Drobné opravy -->
<!-- zdroj: app:e6b1954a (verze dat 31, portrét, zdroj, vlastní fotka, automatický portrét, POST /houses/picture) · 267b716d src/ui/portrait-picker-ui.ts, portrait-editor.ts, house-portrait-ui.ts (jeden krok zpět) · a6078140 hlavička, zvětšení, automatické portréty (po jednom, nejvýš 5 za minutu, ne ve stromu, který nejde měnit) · 5eb616d9 seznam Domy · 0ce14a33 výstupy (800 px, náhled 512, Fotky z webu ve výstupech) · d9352eb2 · strings.ts houses.portrait.*, portrait.fromComputer, fromDevice · CHANGELOG.cs.md 3.39.0 „Portrét domu“ · dirigent:spec/145 T14 -->

<a id="S10.3.6"></a>
### S10.3.6 Dohledat portrét domu

Dům bez portrétu může dostat od výzkumu úkol, který hledá jen obrázek domu: co výzkum prohledá a v jakém pořadí, říká
[S10.7.3](#S10.7.3). Úkol jde na začátek fronty výzkumu, pro každý dům jeden. Dům bez známé polohy dostane nejdřív
úkol polohy, jeden pro domy obce; hledání obrázku na něj počká ([S10.6.3](#S10.6.3)).

- **Jeden dům:** **⋯** stránky domu › **Dohledat portrét domu** (se značkou AI). Hláška „Hledání portrétu domu je ve
  frontě.“; v oddílu **Podoba domu** pak stojí „Hledání portrétu ve frontě.“ nebo „Hledání portrétu běží.“.
- **Obec:** okno **Domy** › **⋯** u názvu obce › **Dohledat portréty** (se značkou AI). Bere všechny domy obce bez
  portrétu, i ty, které filtr okna skrývá. Před odesláním se zeptá („Dohledat portréty · <obec>“: „N domů bez portrétu.
  Pro každý dům jeden úkol na začátek fronty výzkumu.“, s odhadem práce agenta) a **Dohledat** pošle jeden požadavek.
  Hláška „Hledání portrétu ve frontě: N domů.“. Obec, jejíž domy portrét mají všechny, **⋯** nemá.
- **Bod domu:** **Dohledat portrét domu**, **Dohledat portréty** i **Vytvořit ruční úkol: snímek z panoramatu**
  posílají jen bod, který domu dal člověk. Výzkum podle něj hledá, do domu ho nezapíše; dům s takovým bodem úkol
  polohy nedostane. Bod výzkumu (s jakoukoli jistotou) se neposílá: výzkum ho zná sám. Dům, jehož bod je jen odhad
  výzkumu, tak dostane nejdřív úkol polohy ([S10.6.3](#S10.6.3)). Bez bodu od člověka jde požadavek bez bodu.
- **Portrét nenalezen:** úkol skončil bez obrázku a dům portrét nemá. V oddílu **Podoba domu** (i u domu, o kterém
  výzkum zatím nic jiného nemá) stojí „Portrét nenalezen: <co agent prošel>.“ a pod tím:
  - **Panorama u domu**: odkazy **Street View** a **Mapy.com** u bodu domu (Mapy.com otevřou mapu u domu, panorama se
    zapne tam); dům bez bodu má jen **Mapa obce** na Mapy.com; bez bodu domu i obce žádný odkaz. Jsou to jen odkazy:
    aplikace ani výzkum z těchto služeb nic nestahují;
  - **Vložit snímek ze schránky**: snímek obrazovky, který člověk udělal v panoramatu, otevře v editoru výřezu
    portrétu ([S10.3.5](#S10.3.5)). Když ve schránce obrázek není (nebo k ní prohlížeč nepustí): „Ve schránce není
    obrázek. Jde vybrat soubor s obrázkem.“ a výběr souboru. Snímek se uloží jen do stromu (bez **Také do výzkumu**)
    jako obrázek pro soukromé použití ([S10.7.4](#S10.7.4)); zdrojem je odkaz panoramatu otevřený naposled u tohoto domu
    (jinak Street View), autor „Google Street View“ nebo „Mapy.com“. Hláška „Snímek z panoramatu uložen jako portrét
    domu.“; výzkum, který ruční úkoly zná, pak ruční úkol domu sám uzavře;
  - **Vytvořit ruční úkol: snímek z panoramatu**.
- **Ruční úkol: snímek z panoramatu:** čekající úkol jen pro člověka, s odkazem na panorama u bodu domu (bez bodu
  hledání obce a čísla na mapě) ([R6](R6-awaiting-action.md)). `strom run` ho nikdy nevezme, žádný agent ho
  neprobudí, nic se nestahuje: služby pouličních panoramat stahování obrázků žádným nástrojem nedovolují. U domu žije
  jeden. Hláška „Ruční úkol založen.“, pro obec „Ruční úkoly založeny: N.“, nebo „Žádný ruční úkol se nezaložil.“.
  Výzkum ho sám nezakládá: vzniká jen na slovo člověka.
- **Popisek portrétu:** výřez z mapy má „Pohled z mapy · ČÚZK – on-line · CC BY 4.0“, obrázek pro soukromé použití
  „<autor> · licence neznámá · soukromé použití“. Totéž u obrázků v oddílu **Podoba domu**.
- **Hranice:**
  - **Dohledat portrét domu** a **Dohledat portréty** jen s výzkumem, ve kterém pracuje agent (ne Archiv Stromu), jen
    v upravitelném stromu, jen u domu bez portrétu a bez běžícího hledání;
  - **Vytvořit ruční úkol…** jen v upravitelném stromu a u domu bez portrétu; **Vložit snímek ze schránky** jen
    v upravitelném stromu;
  - se starším výzkumem tyto položky nejsou.
- **Ovládání:** aplikace: stránka domu › **⋯** › **Dohledat portrét domu**, **Vytvořit ruční úkol: snímek
  z panoramatu**; **Domy** › **⋯** u obce › **Dohledat portréty**, **Vytvořit ruční úkoly: snímky z panoramatu**;
  terminál: `strom house picture <dům> --find`, `strom house picture --find --town <obec>`,
  `strom house manual <dům> --panorama` (`--done`: snímek vložen, úkol se uzavře).
- **Platí od:** aplikace 3.39.0, výzkum 1.44.0
- **Od aplikace 3.44.0:** odkazy na panorama a mapu jsou u domu i ve stromu sledovaném živě a ve stromu, který nejde
  měnit. U sledovaného stojí: „Strom se sleduje živě a je jen pro čtení. Snímek jde vložit po ukončení sledování.“
  S výzkumem 1.49.0 snímek nezůstává jen ve stromu: jde na vlastní zařízení téhož výzkumu ([S10.3.12](#S10.3.12)).

<!-- zdroj 3.44.0: app:d85391a6d streetFollowed · app:3ffef0473 · research:b3693090 -->
<!-- zdroj: app:849ade8b src/ui/house-page-ui.ts housePageFindOffered (house.findPicture, upravitelný, bez portrétu, bez hledání), housePageManualOffered (house.manualTask), houseLookFind (stav z lookState.find, actionsHtml paste-panorama, manual-task) · src/house-page.ts portraitFindHtml (pictureSearch.found false a bez portrétu; notFoundWhy; Panorama u domu, data-pano), portraitFindSection (sekce look i bez jiných výsledků), housePanoramaLinks (streetview, mapy u bodu; bez bodu Mapa obce na Mapy.com; nic se nestahuje), houseShownPoint, housePortraitCredit (Pohled z mapy, licence neznámá · soukromé použití) · src/ui/house-portrait-ui.ts askHousePortraitFind (refs + points, findQueuedToast / findTownToast), askHouseManualTask (manualToast, manualNone), pasteHousePanorama (clipboardImage, pasteNone + výběr souboru, treeOnly, private, credit Google Street View / Mapy.com, manual done) · src/ui/houses-ui.ts houseTownMenuItems (most, ne housesReadOnly, ne prohlížení, domy bez portrétu všechny), askTownPortraitFind (findTownBody, odhad estimate.perPicture, findTownStart) · app:5b402529 (id výzkumu A… s body) · strings.ts houses.portrait.find* , notFound*, panorama*, mapyNote, paste*, manual*, mapView, privateUse · research:e859671f src/core/live.ts AGENT_FEATURES house.findPicture (ne house.manualTask) · strom help house picture, house manual · cs.json house.panorama.why · app:20d47d21 src/house-page.ts housePersonPoint · src/ui/house-portrait-ui.ts houseTaskRefs (jen bod člověka, pro askHousePortraitFind i askHouseManualTask) · dirigent:spec/145 T15, T17 -->

<a id="S10.3.7"></a>
### S10.3.7 Prameny u držitelů a obyvatel

Řádek držitele nebo obyvatele s pramenem nese za jménem čísla svých pramenů. Číslo vede na pramen v oddílu
**Prameny a materiály**; text pramene v tabulce není.

- **Čísla:** prameny v **Prameny a materiály** mají čísla 1…n v pořadí seznamu. Jeden pramen má na celé stránce
  jedno číslo, i když ho řádky citují s různými stranami. Výstup čísluje to, co ukazuje; řádek, který vynechá,
  žádné číslo neposune.
- **Proklik v aplikaci:** klik na číslo sjede na pramen, na 1,6 s ho zvýrazní a do pramene dá **↩ Zpět k řádku**,
  které vrátí na řádek (na jeho číslo).
- **Ve výstupech** (uložená stránka domu, dar, rodinné stránky) je číslo odkaz na pramen v téže stránce, který se
  po prokliku zvýrazní.
- **Hranice:**
  - řádek bez pramene nemá žádné číslo ani značku;
  - kniha čísla stránky domu nemá: prameny držitelů a obyvatel jsou dál číslované poznámky kapitoly **Domy**
    ([S10.10](#S10.10)).
- **Ovládání:** aplikace: stránka domu → **Držitelé a obyvatelé** → číslo u řádku; **↩ Zpět k řádku**.
- **Platí od:** aplikace 3.40.0

<!-- zdroj: app:b3ad421c src/house-page.ts sourceNumbers (1…n v pořadí seznamu, jeden pramen jedno číslo, po filtru výstupu), citeMarksHtml (odkaz #hp-src-N s názvem pramene, řádky hp-row-<id>), src/ui/house-page-ui.ts (posun, is-flash 1600 ms, citeBack, zpět na číslo; uložená stránka :target), src/book-houses.ts (kniha bez čísel stránky, notes.cite) · app:5e2eb47f strings.ts houses.page.citeBack (↩ U+FE0E) · e2e/house-family-window.spec.ts · dirigent:spec/145 T33 (rozhodnutí 20. 12.) -->

<a id="S10.3.8"></a>
### S10.3.8 Možná rodina mimo strom

Držitel nebo obyvatel domu, který ve stromu není, může patřit do rodiny někoho ze stromu. Výzkum to zapíše jako
hypotézu ([S10.6.6](#S10.6.6)) a aplikace ji ukáže u řádku jako **možná rodina**. Rozhoduje vždy člověk; výzkum ani
agent do stromu nikoho nepřidá.

- **Štítek u jména:** jméno mimo strom je tlačítko se štítkem **· možná rodina ›** (hypotéza otevřená, výzkum ji
  nenavrhl zamítnout), jinak **· mimo strom ›**. Vedle nadpisu **Obyvatelé** stojí počet („2 možní příbuzní mimo
  strom“). Klik otevře podrobnost pod řádkem, Esc ji zavře.
- **Podrobnost řádku:**
  - **Prameny** řádku s čísly ([S10.3.7](#S10.3.7));
  - **Výzkum**: vztah slovem podle pohlaví řádku („sestra“, „bratr“; neznámé pohlaví obecně), jistota (**jistota
    vysoká**, **jistota střední**, **odhad**), **k osobě** <osoba ze stromu>, **podle:** další prameny hypotézy
    a zdůvodnění výzkumu. Pramen je číslem ze seznamu, jinak názvem, nikdy interním označením výzkumu. Když osoba
    hypotézy ve stromu už není: „osoba, ke které se hypotéza váže, už ve stromu není“;
  - **Dovýzkum**: **neproběhl**, **ve frontě**, **zkoumá se**, **čeká na odpověď** (s **Odpovědět**), nebo hotovo
    s výsledkem **jistota zvýšena**, **jistota snížena**, **vyvráceno**; u vyvrácené „výzkum navrhuje zamítnout“;
  - zamítnutá hypotéza je jeden tichý řádek „možná rodina zamítnuta“.
- **Akce v podrobnosti:**
  - **Dovyzkoumat** (značka AI): dovýzkum hypotézy jako úkol na vršku fronty výzkumu („Dovýzkum je ve frontě
    výzkumu.“); jen dokud dovýzkum neproběhl, a s agentem výzkumu;
  - **Přidat do stromu…**: dialog níže; i u řádku mimo strom bez hypotézy;
  - **Je to osoba ze stromu…**: řádek je někdo, kdo už ve stromu je ([S10.3.10](#S10.3.10));
  - **Zamítnout**: řádek hned ukáže „možná rodina zamítnuta“ a oznámení s **Vrátit**; výzkumu jde zamítnutí (výzkum
    hypotézu opustí), až oznámení zmizí. Když ho výzkum odmítne, řádek se vrátí s důvodem;
  - **Ukázat v Co ví výzkum ›**: hypotéza u osoby ve stromu ([S3.5](S3-what-the-research-knows.md#S3.5)).
- **Zamítnout a spárování:** **Zamítnout** je jen u výzkumu, který rozhoduje v aplikaci ([R10.3.3](R10-people-and-hypotheses.md#R10.3.3)).
  Stránka nespárovaná s výzkumem má místo něj pole na kód z okna **Strom** a **Spárovat a odeslat**, se stejnými
  texty a kroky jako karta hypotézy ([R5.6.2](R5-conflicts.md#R5.6.2)). Když spárování při odeslání už neplatí,
  řádek je zpět **možná rodina** a stránka řekne „Spárování s výzkumem už neplatí, rozhodnutí se neodeslalo.“
- **Přidat do stromu** (dialog jako **Přidat příbuzného**): jméno a příjmení z řádku (právě dvě slova se rozdělí,
  jinak je vše křestní jméno), „z výzkumu domu …“, pohlaví odhadnuté ze jména, **Bydliště v domě** **Od**–**Do**
  z řádku; **Vztah k osobě ze stromu**: **Osoba ze stromu** (nejdřív osoba hypotézy, pak držitelé a obyvatelé ze
  stromu) a **Vztah** (otec / matka jen na volné místo, syn / dcera, bratr / sestra, partner / partnerka, nebo „bez
  vztahu, jen dům“), předvybraný podle hypotézy; „příbuzný“ nepředvybere nic. Sourozenec osoby bez rodičů: „… nemá ve
  stromu rodiče: oba dostanou společné neznámé rodiče, jako u Přidat sourozence.“ **Připojí se** prameny řádku jako
  citace bydliště (pramen, který strom nemá, jako kopie záznamu), prameny hypotézy a řádek bydliště.
  - Kontrola duplicit jako u **Přidat příbuzného**. Osoba, vztah, bydliště v domě a propojení řádku jsou jeden krok
    **Zpět**. Oznámení „Jan Horák je ve stromu.“ s **Otevřít osobu**.
  - Řádek je hned osobou stromu na stránce i ve všech výstupech. Výzkumu jde propojení, až osoba dostane číslo
    výzkumu (po poslání stromu); výzkum pak otevřenou hypotézu rozhodne jako slovo člověka: patří do rodiny, nebo
    s „bez vztahu, jen dům“ nepatří.
- **Najít rodinu mimo strom** v ⋯ domu (stránka domu i řádek okna **Domy**), značka AI, druhý řádek „z uložených
  obyvatel a držitelů; nalezené dovyzkoumá v matrikách“: výzkum hned projde uložené držitele a obyvatele domu
  ([S10.6.6](#S10.6.6)), založí hypotézy a dovýzkum. Oznámení „Možná rodina nalezena: 2 řádky.“, nebo „Rodina mimo
  strom: nic nového.“ To druhé si aplikace pamatuje na tomto zařízení pro strom a dům: za stavem domu stojí „rodina
  mimo strom: nic nového (<den>)“ a položka zmizí, dokud nepřibude nový řádek mimo strom. Do dat stromu ani do
  výstupů to nejde.
- **Najít rodinu mimo strom (N)…** v ⋯ obce a v ⋯ v liště ([S10.2.5](#S10.2.5)): dialog s náhledem „Výzkum projde
  uložené obyvatele a držitele N domů v M obcích a u lidí mimo strom se stejným příjmením založí „možná rodina“.“,
  zaškrtnuté **I dovýzkum v matrikách** („agent výzkumu ověří nalezenou možnou rodinu; bez něj jen hypotézy, bez
  AI“), doba dovýzkumů a **Vynechané domy:** („nemá obyvatele mimo strom“, „dům ještě není prozkoumaný“). **Najít**;
  oznámení „Možná rodina nalezena: 3 domy.“ Bez dovýzkumu se v archivech nic nehledá a žádné sezení nezačne.
- **Hranice:**
  - **Najít rodinu mimo strom** u domu jen u prozkoumaného domu s řádkem mimo strom bez hypotézy, který nesahá do
    posledních zhruba 100 let;
  - akce jen v upravitelném stromu mimo režim prohlížení a jen s výzkumem, který je umí; **Dovyzkoumat** a hledání
    s dovýzkumem jen s agentem výzkumu, **Přidat do stromu…** i bez něj;
  - řádek z posledních 100 let výzkum nedovyzkoumá: „Řádek je z posledních 100 let; jeho rodinu výzkum nezkoumá.“;
    rozhodnutou hypotézu taky ne: „Výzkum už hypotézu rozhodl.“;
  - výstupy (uložená stránka domu, dar, rodinné stránky, kniha) štítek, podrobnost ani hypotézy nemají; jméno mimo
    strom je v nich kurzívou ([S10.3.2](#S10.3.2)).
- **Ovládání:** aplikace: stránka domu → **Držitelé a obyvatelé** → jméno se štítkem → **Dovyzkoumat**, **Přidat do
  stromu…**, **Zamítnout**; ⋯ domu → **Najít rodinu mimo strom**; ⋯ obce a ⋯ v liště okna **Domy** → **Najít rodinu
  mimo strom (N)…**. Terminál: [S10.6.6](#S10.6.6).
- **Platí od:** aplikace 3.40.0, výzkum 1.45.0

<!-- zdroj: app:4090dfee src/house-bridge.ts houseFamily, houseFamilyCount, requestHouseFamilyCheck ({house, hypothesis, check: true}), requestHouseFamilyFind (check false), linkHouseResident (404 house.person.unknown), features house.family, house.familyCheck, house.familyFind, house.residentLink, značky RESEARCH_BRIDGE_MARKS · app:d70c18df src/house-page.ts personRow, houseRowDetailHtml, familyCheckHtml (houses.st.*), familyOpenCount, src/ui/house-page-ui.ts (canAct canEdit, agent, link, reject jen here|device|pair) · app:bc3c7cb8 familyRelWord (pohlaví řádku), familyTextHtml (číslo pramene, bez S…/P…), zamítnutá jedním řádkem · app:1481d7dd houseFamilyPairHtml, pairLost · app:d27ebd82 src/ui/house-add-ui.ts (Přidat do stromu, rozdělení jména, odhad pohlaví, links[rowId], applyRelation, jeden krok Zpět, odeslání po čísle výzkumu), app:391aecf4 toast · app:bca03c74 src/ui/house-page-ui.ts, src/ui/houses-ui.ts (Najít rodinu mimo strom: house.familyFind, agent, canEdit, ne prohlížení; strom.houseFamilyNothing.{treeId}; HouseManyAsk family, I dovýzkum v matrikách → check false) · strings.ts houses.page.maybeFamily, familySummary, dt.*, familyRel, certainty, toPerson, basedOn, check.*, rejected, personGone, act.*; houses.add.*, familyFind, familyFindNote, familyNothing, familyNothingToast, familyFound, familyCheckToast, errFamilyDone, errFamilyRecent; houses.many.familyN, body family, familyCheck, familyCheckHint, familyPlain, reason.house.family.* · research:6d9adcdb src/core/housefamily.ts familyOut, familyLink (rozhodnutí jako uživatel, none → B), src/core/live.ts POST /houses/family, /houses/resident · research:7770f13a (texty bez čísel výzkumu) · CHANGELOG.cs.md 3.40.0 „Kdo dům držel a kdo v něm žil“ · dirigent:spec/145 T34 -->

<a id="S10.3.9"></a>
### S10.3.9 Zkoumáno od–do: historie dál na vyžádání

Výzkum domu prochází jen dobu rodiny v domě ([S10.6.5](#S10.6.5)). Pod tabulkou **Držitelé** stránka řekne, která
léta prošel („Zkoumáno 1820–1910“), a nabídne jít dál.

- **Věta pod Držiteli:** **Zkoumáno <od>–<do>**, případně s „dřív nic nenalezeno“, „později nic nenalezeno“ nebo „dřív
  ani později nic nenalezeno“; během rozšíření „rozšiřuje se do minulosti“, „… do budoucnosti“, „… oběma směry“,
  nebo **čeká na odpověď**.
- **Dál do minulosti** / **Dál do budoucnosti** (značka AI) vedle věty: úkol, který historii posune o jednoho
  držitele dál, jde na vršek fronty („Rozšíření historie domu 12, Lhota do minulosti je ve frontě výzkumu.“). Jen na
  straně, kde může ještě něco být, a když se historie zrovna nerozšiřuje. Totéž je v ⋯ domu s druhým řádkem „o
  jednoho držitele před rokem 1820“ / „o jednoho držitele po roce 1910“.
- **Rozšířit historii domů (N)…** v ⋯ obce a v ⋯ v liště ([S10.2.5](#S10.2.5)): dialog s náhledem „Výzkum prodlouží
  historii N domů v M obcích o jednoho držitele dál, než sahá zkoumané období; co už se prošlo, se znovu
  neprochází.“, **Do minulosti** (zaškrtnuté, „před prvního zkoumaného držitele“) a **Do budoucnosti** („za
  posledního zkoumaného držitele“); bez směru **Rozšířit** nejde stisknout. **Vynechané domy:** „dům ještě není
  prozkoumaný“, „dál není co hledat“.
- **Hranice:**
  - věta je jen u domu s prozkoumanou historií a jen v aplikaci; výstupy ji ani akce nemají, ukazují jen nalezené;
  - před prvním držitelem žádná mezera „nezjištěno“ není: dřív se nehledalo;
  - akce jen v upravitelném stromu, s výzkumem, který je umí, a s jeho agentem. Odmítnutí výzkumu: „Historie domu
    zatím není prozkoumaná.“, „Tím směrem už není co hledat.“
- **Ovládání:** aplikace: stránka domu → **Držitelé** → **Dál do minulosti**, **Dál do budoucnosti**; ⋯ domu; ⋯ obce
  a ⋯ v liště okna **Domy** → **Rozšířit historii domů (N)…**. Terminál: `strom house extend` ([S10.6.5](#S10.6.5)).
- **Platí od:** aplikace 3.40.0, výzkum 1.45.0

<!-- zdroj: app:4090dfee src/house-bridge.ts houseWindow (from, to, past|future more|none, extending dir, queued|running|waiting), requestHouseExtend · app:d70c18df src/house-page.ts houseWindowHtml (edgePast/Future/Both, extending, st.waiting, Dál jen more a bez extending; canExtend = canEdit && house.extend && agent), holdersTable (žádné nezjištěno před prvním) · app:bca03c74 ⋯ domu extend-past|extend-future (extendNotePast/Future), HouseManyAsk extend (past zaškrtnuté, both, bez směru disabled), extendToast · strings.ts houses.page.window, extendPast, extendFuture, edge*, extending.*; houses.extendToast, extendNote*, errUnresearched, errWindowNone; houses.many.extendN, body extend, past, pastHint, future, futureHint, reason.house.unresearched, house.window.none · research:e4bb1e2b src/core/housewindow.ts houseWindowView, src/core/live.ts POST /houses/extend (top výchozí true) · research:6350b5f1 status waiting · dirigent:spec/145 T35 -->

<a id="S10.3.10"></a>
### S10.3.10 Řádek domu je osoba ze stromu

Držitel nebo obyvatel, který ve stromu už je, se s touto osobou propojí a možnou rodinou není. Jistou shodu propojí
výzkum sám ([S10.6.7](#S10.6.7)), ostatní člověk; jeho rozhodnutí výzkum nikdy nepřepíše. Kdo se shoduje jen jménem,
obcí a roky, je pouze v nabídce.

- **Je to osoba ze stromu…** v podrobnosti řádku mimo strom ([S10.3.8](#S10.3.8)), s možnou rodinou i bez ní. Dialog
  **Propojit s osobou ze stromu**:
  - **Návrhy výzkumu**: nejvýš 5 osob téhož jména a příjmení, nejpravděpodobnější první, každá s důvodem „shoda:“
    (jméno, manžel/ka, údaj v tomto domě, údaj v téže obci, doba života). Předem není vybrán nikdo. Bez návrhu oddíl
    chybí;
  - **Jiná osoba ze stromu**: hledání mezi osobami, které výzkum zná; „Osoby, které výzkum ještě nemá, jde vybrat až
    po odeslání stromu.“;
  - **Propojit**: propojení jde hned do výzkumu. „Propojí se jen řádek domu; k osobě se nic nezapíše.“, tedy ani
    bydliště.
- **Propojený řádek:** jméno je jméno osoby ze stromu a odkaz na ni, vedle stojí **· propojeno ›**. Možná rodina
  i její akce zmizí a hypotéza se odloží, nerozhodne. Klik na štítek otevře podrobnost: **Prameny** a **Propojení**,
  tedy kdo propojil (**propojil výzkum**, **propojeno ručně**) a kdy, u výzkumu shoda, a jméno „v zápisu“.
- **Zrušit propojení** v téže podrobnosti jde u každého propojeného řádku, i u propojeného výzkumem, agentem nebo přes
  **Přidat do stromu…**. Řádek je zase mimo strom a odložená možná rodina se znovu otevře. Osoba, její bydliště
  a prameny ve stromu zůstanou.
- **Najít rodinu mimo strom** ([S10.3.8](#S10.3.8)) propojí jisté shody také: „Propojeno s osobami ze stromu:
  2 řádky.“; náhled u víc domů řekne „Řádky, které výzkum sám propojí s osobami ze stromu: 2.“
- **Hranice:**
  - jen s výzkumem, který propojení umí, a propojit nebo zrušit jen v upravitelném stromu mimo režim prohlížení; agent
    k tomu potřeba není;
  - řádek, který agent nebo člověk propojil s jinou osobou, je potřeba nejdřív odpojit;
  - výstupy štítek **propojeno** ani podrobnost nemají; propojený řádek je v nich osoba stromu.
- **Ovládání:** aplikace: stránka domu → **Držitelé a obyvatelé** → jméno mimo strom → **Je to osoba ze stromu…**;
  **propojeno ›** → **Zrušit propojení**. Terminál: [S10.6.7](#S10.6.7).
- **Platí od:** aplikace 3.40.0, výzkum 1.45.0

<!-- zdroj: app:626f5407 src/house-page.ts linkedMarkHtml (ne ve výstupu), linkedRowDetailHtml (dt.link, linkBy, linkMatch, linkRecord), houseRowDetailHtml (family-same), src/ui/house-same-ui.ts showHouseSameDialog (candidates, nikdo předem, PersonPicker jen personResearchRef), linkHouseRowSame, unlinkHouseRow (i links[řádek] stromu; osoba, bydliště a prameny zůstanou), src/ui/house-page-ui.ts familyLinked, src/ui/houses-ui.ts familyLinks · strings.ts houses.same.*, houses.page.act.same, unlink, linked, linkBy, linkWhy · research:176cc69d src/core/housepeople.ts CANDIDATES_MAX 5, sameLink (house.row.linked), unlinkItem; feature house.residentSame · dirigent:spec/145 T36 -->


<a id="S10.3.11"></a>
### S10.3.11 Rozpor s tím, co se prošlo, a opětovné čtení

Když nález ukazuje, že v pramenu prošlém bez nálezu dům být měl, zapíše agent rozpor do **Co nevíme**: „… – rozpor
s tím, co se prošlo bez nálezu: „…“. Mohlo jít o přehlédnutí; znovu se čte jen na pokyn člověka.“ Úkol, otázka ani
čtení z toho samy nevzniknou.

- **Přečíst znovu…** u rozporu otevře dialog:
  - **Pramen**: ten, v němž se nic nenašlo;
  - **Roky od** a **do**: předvyplněné, potřeba jsou oba, celé, první nejvýš jako druhý;
  - odhad: 15 minut, dokud výzkum nemá změřeno;
  - „Znovu se přečte jen tento pramen a jen zadané roky. Historie domu se nezmění; co se najde, zapíše se pod rozpor.“;
  - tlačítko **Přečíst znovu**, se značkou AI a bez terminálu.
- **Jeden úkol:** jde na vršek fronty a agent v něm čte jen daný pramen a roky; další úkol z něj nezaloží. Stejné
  čtení podruhé nevznikne: „Toto čtení už je ve frontě výzkumu.“
- **Stav** pod rozporem: „pramen se přečte znovu: ve frontě výzkumu“, „pramen se čte znovu“, „opětovné čtení čeká na
  odpověď“, „opětovné čtení je odložené“.
- **Výsledek** pod rozporem: „přečteno znovu <den>“, roky, **nalezeno** nebo **nenalezeno**, text a u nálezu pramen.
  Původní „prošlo se“ i rozpor zůstanou, jak byly.
- **Vyřešeno** zapíše jen člověk, hned a bez dialogu: „vyřešeno <den>“. **Vzít vyřešení zpět** rozpor znovu otevře.
- **Hranice:**
  - se starším výzkumem nebo aplikací je rozpor jen text;
  - **Přečíst znovu…** jen tam, kde je agent výzkumu povolený; na jiném zařízení podle svolení k domům;
  - ne v Archivu Stromu a u kostry obce;
  - uložená stránka domu, kniha a Dárek mají jen text rozporu.
- **Ovládání:** aplikace: stránka domu → **Co nevíme** → **Přečíst znovu…**, **Vyřešeno**. Terminál: `strom house
  reread <dům> --item u… --from <rok> --to <rok>` (`--in-turn` v pořadí fronty místo vršku), `--settled yes|no`.
- **Platí od:** aplikace novější než 3.42.0, výzkum novější než 1.47.0
- **Hlídá kód:** jeden úkol, jeho pramen a roky, zavření až s výsledkem, spuštění a **Vyřešeno** jen člověkem.

<!-- zdroj: app:03b0e1dd, f825f1c2 src/strings.ts houses reread, rereadState, settle, unsettle · research:cdc73f52, 2fc51ef3, eb089ff6 src/core/housereread.ts, src/commands/house.ts, assets/method/house.md (house-reread) · dirigent:spec/208 -->


<a id="S10.3.12"></a>
### S10.3.12 Portrét domu na všech zařízeních

Portrét domu vybraný rukou je stejný na všech zařízeních téhož výzkumu, i s výřezem, zdrojem, autorem a pohledem
shora. Totéž platí pro jeho odebrání.

- **Dva výběry:** platí pozdější. Výběr, u kterého se neví, kdy vznikl, nenahradí výběr z jiného zařízení.
- **Dřívější portréty:** výběr portrétu nabízí skupinu **Dřívější portréty**, nejvýš 5 na dům. Vybraný z nich platí
  zase na všech zařízeních.
- **Hranice:**
  - portrét, který aplikace vyřízla sama, se neposílá: každé zařízení si ho najde samo;
  - bez spojení se výběr pošle, až výzkum zase odpoví;
  - na zařízení, které portrét přijalo, to není krok zpět; vrátit ho jde z **Dřívějších portrétů**;
  - soukromý portrét jde jen na vlastní zařízení téhož výzkumu a zůstává označený jako soukromý; do výstupů pro jiné
    nejde ([S10.7.4](#S10.7.4));
  - do jiného výzkumu portréty samy nejdou.
- **Ovládání:** stránka domu › **⋯** › **Změnit portrét domu…** › **Dřívější portréty**.
- **Platí od:** aplikace 3.44.0, výzkum 1.49.0

<!-- zdroj: app:3ffef0473, 89827f6a0 (společný portrét, dřívější portréty, soukromý) · research:b3693090, 24f0bffc house.portrait · strings.ts houses.portrait.groupEarlier · dirigent:spec/145 T38 -->

<a id="S10.4"></a>
## S10.4 Prozkoumat dům

Výzkum jde vyžádat u každého domu stromu, i u domu pod prahem ([S10.1](#S10.1)) a u domu, který výzkum ještě nezná
([S10.4.2](#S10.4.2)), ať je **Historie domů** ([S10.5](#S10.5)) zapnutá, nebo ne. Výzkum domu dohledá jeho
historii, polohu a podobu ([S10.6](#S10.6)).

- **Stav domu** u řádku, na stránce, v bublině na mapě a v okně **Místa**: **nezkoumáno**, **ve frontě**, **zkoumá
  se**, **hotovo <den>**, **čeká na odpověď** (s **Odpovědět**), **odloženo**, **rešerše čeká na převzetí**, **ve
  frontě: podoba domu**; od aplikace 3.40.0 i **výzkum ho zatím nezná** (jakmile aplikace načte seznam domů
  výzkumu) a **poloha nenalezena** ([S10.6.4](#S10.6.4)).
- **Hlavní akce podle stavu** (od aplikace 3.40.0), každá s tichým druhým řádkem:
  - nezkoumáno, odloženo a dům, který výzkum nezná → **Prozkoumat dům…** („historie, poloha a podoba domu“);
  - ve frontě → **Prozkoumat hned** (jen se zapnutou Historií domů): úkol domu jde hned na vršek fronty, bez
    dialogu; druhý řádek „teď 3. ve frontě“, když výzkum pořadí řekne;
  - hotovo → **Znovu prozkoumat…** („jen nové prameny“);
  - zkoumá se, čeká na odpověď a rešerše čeká na převzetí → žádná.
  Do aplikace 3.39.0 se akce jmenovaly **Zjistit historii domu…**, **Na vršek fronty** a **Znovu vyžádat…**.
- **Okno Prozkoumat dům <číslo>, <obec>** (u hotového **Znovu prozkoumat dům …**): „Výzkum dohledá historii domu
  (matriky, kroniky, mapy a další povolené prameny), jeho polohu a podobu.“, u znovu prozkoumaného „Prošlé prameny
  se znovu neprocházejí; hledá se jen v nových a dosud neprošlých pramenech.“; u domu pod prahem „Dům je pod prahem
  automatické Historie domů (2 generace nebo 30 let), výzkum ho sám nezpracuje.“; odhad; **Sousední domy rodiny
  v obci se zpracují spolu** (nejvýš 3 domy, předvybrané domy s historií); **Přiložit materiál… (nepovinné)**;
  **Na vršek fronty** (níže); **Zrušit** / **Prozkoumat** (**Znovu prozkoumat**). Potom „Dům 12 se bude
  zkoumat jako další.“, nebo bez vršku fronty „Dům 12 je ve frontě výzkumu.“
- **Na vršek fronty, nebo v pořadí** (aplikace 3.40.0, výzkum 1.45.0): zaškrtávátko **Na vršek fronty** („Jinak
  v běžném pořadí fronty.“) je zaškrtnuté. Zaškrtnuté: úkol domu jde na vršek fronty. Nezaškrtnuté: úkol počká,
  až na něj ve frontě přijde řada. Zaškrtávátko je jen se zapnutou Historií domů a s výzkumem, který to umí; jinak
  jde vyžádaný dům vždy na vršek, jako dřív.
- **Pořadí ve frontě** (výzkum 1.45.0): dům ve frontě nese své místo ve frontě v pořadí, v jakém úkoly bere `strom
  run`; aplikace ho ukáže u **Prozkoumat hned**.
- **Odhad:** medián změřených sezení domů v tomto výzkumu; dokud nejsou změřená aspoň 3, je to 30 minut na dům
  a 20 minut na kostru obce a cena se neukazuje.
- **Kudy to jde:** se zapnutou Historií domů jde úkol přes most, bez terminálu („Úkol půjde přes most do fronty
  výzkumu, bez okna terminálu.“), se značkou AI. S vypnutou: „Historie domů je ve výzkumu vypnutá: výzkum se zeptá
  v terminálu, ukáže odhad a po „ano“ dům hned zkoumá.“ ([S10.4.1](#S10.4.1)); akce má značku **AI + terminál**
  ([S4.5.1](S4-research-from-the-app.md#S4.5.1)). **Prozkoumat hned** jde vždy přes most.
- **Ve frontě:** úkol domu je vyžádaný a nikdy se neodkládá. Kostra obce ([S10.5](#S10.5)), když ji obec ještě nemá,
  jde před dům. Dům čeká na kostru své obce i po posunutí na vršek. Živý úkol se jen posune a přidají se k němu
  sousedé. Hotový dům se hledá znovu jen v nových pramenech, s novějším výzkumem podle rozsahu (níže).
- **Hranice:**
  - jen dům, kde žil někdo ze stromu; obec musí být místem výzkumu, nebo ji výzkum přidá s domem
    ([S10.4.2](#S10.4.2)); sousední domy jen z téže obce;
  - sousedé se nenabízejí u domu ve frontě, zkoumaného nebo čekajícího a u znovu prozkoumaného;
  - ne v Archivu Stromu ani u výzkumu, který čeká na agenta;
  - s vypnutou Historií domů jen tam, kde aplikace umí otevřít terminál výzkumu; **Prozkoumat hned** s vypnutou
    vůbec;
  - odmítnutí (výzkum zaneprázdněný, zamčený, plný disk, bez spojení) řekne důvod a nic nezmění.
- **Ovládání:** aplikace: hlavní akce v rozbaleném domě a ⋯ u domu v okně **Domy**, na stránce domu, v bublině na
  mapě, v okně **Místa** (**Historie domu <číslo>**); terminál: [S10.4.1](#S10.4.1).
- **Kdy je dům prozkoumaný** (aplikace novější než 3.42.0 s výzkumem novějším než 1.47.0): jen s dohledanou historií.
  Poloha nebo podoba nestačí, a to ani pro čip **Prozkoumané**, počty, Dárek a knihu. Prozkoumaný dům, kterému se
  dohledává poloha nebo podoba, zůstane **hotovo** (bez dne) a vedle má „ve frontě: poloha domu“, „hledá se poloha
  domu“ nebo „ve frontě: podoba domu“; **Znovu prozkoumat…** zůstává.
- **Rozsah zkoumání** (aplikace novější než 3.42.0 s výzkumem novějším než 1.47.0, ne na připojeném zařízení):
  - bez volby se neprozkoumaný dům projde ve všech pramenech, dům i obyvatelé; prozkoumaný jen v neprošlých (nové,
    přečtené zčásti, neotevřené) a jen dům. Druhý řádek akce je „jen neprošlé prameny“, nebo „prošlo se vše“; pak úkol
    bez volby rozsahu nevznikne;
  - **Změnit rozsah…** nabídne prameny: **Jen neprošlé prameny**, **Vybrané prameny**, **Všechno znovu**; a co se
    hledá: **Jen dům** (stavba, poloha, mapy, kroniky, pozemkové knihy, držitelé), nebo **Dům i obyvatelé** (navíc
    matriky a sčítání). **Vrátit výchozí rozsah** volbu zruší;
  - **Všechno znovu** nic nemaže: zjištění, poloha, podoba, vyprávění a zápisy člověka zůstávají, nové se doplní a
    rozpor se zapíše jako rozpor;
  - prameny, které prochází ručně člověk, vybrat nejde; okno řekne jejich počet.
- **Platí od:** aplikace 3.33.0, výzkum 1.38.0; aplikace 3.40.0: názvy akcí, **Prozkoumat dům…** u každého domu
  stromu, stavy **výzkum ho zatím nezná** a **poloha nenalezena**; výzkum 1.45.0: **Na vršek fronty** jako volba
  a pořadí ve frontě

<!-- zdroj: app:088d4657, aa4b1675 src/ui/house-request-ui.ts, src/ui/house-scope-view.ts, src/house-bridge.ts (house.request.scope; ne na připojeném zařízení) · research:67ba89a8, 17f3d86f · dirigent:spec/210 -->

<!-- zdroj: app:fdff31f0, 406c7e7a src/ui/house-request-ui.ts houseActionOf (none/held → research, queued → next jen on, done → again, takeover nic), houseActionMark (next nebo on: AI; off: AI + terminál), renderHouseRequest (title/titleAgain, what/againWhat, below, neighbours, attach, top jen on && house.request.top, M.top/topHint), toastNext/toastQueue · src/ui/house-state-ui.ts (st.unknown po načtení seznamu, locate-none) · strings.ts houses.req.* (research, next, again, note.*, title, titleAgain, what, below, modeQueue, modeTerminal, go, goAgain, toastQueue, toastNext), houses.st.unknown, locateNone · research:d1cadd2e src/core/live.ts POST /houses/request top (house.request.top), GET /houses queuePos (house.queuePos), src/core/houseauto.ts askHouse (top !== false → queueAt next) · dřívější zdroj: src/core/houseauto.ts houseEstimate (HOUSE_MEASURED_MIN 3, HOUSE_MINUTES 30, TOWN_MINUTES 20), src/core/live.ts houseRequestWrite (403 house.link, 404 house.unknown, 409 house.archive, 503 research.busy) · CHANGELOG.cs.md aplikace 3.40.0, výzkum 1.45.0 „Domy“ · dirigent:spec/145 T31 -->

<!-- zdroj: app:b5b3aca3 houseHistoryDone, houseResultDone, houseStateShown, strings.ts queuedLocation, runningLocation, queuedLook · dirigent:spec/208 -->

<a id="S10.4.1"></a>
### S10.4.1 Vyžádání v terminálu a z odkazu

V terminálu se dům vyžádá příkazem `strom house request <dům> [--with <dům>,<dům>]`. Výzkum vypíše odhad („Asi N minut
práce agenta; bere čas agenta a čerpá předplatné.“, cena jen změřená) a zeptá se **Hledat historii domu <dům>
(jedno sezení agenta)?** (Enter = ne). Po ano: „Historie domu <dům> přijde na řadu první, při nejbližším sezení
výzkumu.“

- **Z aplikace** (s vypnutou Historií domů) otevře odkaz terminál s nadpisem **Aplikace Strom žádá:** „hledat
  historii domu <dům> – čísla, držitelé a obyvatelé, co se s ním dělo“. Terminál nejdřív ověří, že je agent na
  počítači, ukáže odhad a zeptá se. Pak „Historie domu <dům> je ve frontě první.“ a **Spustit práci agenta hned?**
- **Bez potvrzení:** se spouštěním agenta z aplikace bez potvrzení ([S4.5.5](S4-research-from-the-app.md#S4.5.5))
  vypíše odhad jednou řádkou, i s cenou, a spustí práci bez otázky.
- **Hranice:**
  - agent sám dům nevyžádá, je to slovo člověka; bez terminálu chce příkaz `--yes`;
  - dům bez lidí stromu, obec, která není místem výzkumu, nebo sousedé z jiné obce: „Nic se neudělalo.“ s důvodem;
  - potvrzení z telefonu jen bez ceny; s cenou se ptá počítač;
  - `strom house request` není v nápovědě `strom help house`; volá ho odkaz z aplikace.
- **Na řadu, ne na vršek** (výzkum 1.45.0): `--in-turn` u jednoho domu nechá jeho úkol čekat v běžném pořadí fronty
  („… waits in the queue in its own turn“); bez něj jde jeden dům vždy na vršek. Víc domů (`--town`, výčet) jde na
  vršek jen s `--next`.
- **I s obcí** (výzkum 1.45.0): `--add-town` u jednoho domu, jehož obec ještě není místem výzkumu, nejdřív založí
  místo obce z názvu v údajích ([S10.4.2](#S10.4.2)); místo toho jména už zapsané: odmítnuto. Odkaz z aplikace to
  dělá na **Prozkoumat i s obcí**.
- **Ovládání:** terminál: `strom house request A0001`, `strom house request "Lhota 16" --with "Lhota 17"`,
  `strom house request A0001 --in-turn --yes`, `strom house request "lhota|16" --add-town --yes`.
- **Rozsah** (výzkum novější než 1.47.0, [S10.4](#S10.4)), jen u jednoho domu: `--scope new` (nové prameny), `rest`
  (nedokončené), `unpassed` (obojí) nebo `all` (všechno znovu); `--source <id>,<id>` vybrané prameny; `--house-only`
  jen dům, `--with-people` dům i obyvatelé. Bez volby se u prozkoumaného domu projdou nové prameny, a když žádné
  nejsou, nedokončené. Prameny domu s ID a stavem ukáže `strom house sources A0001`.
- **Platí od:** výzkum 1.38.0; `--in-turn` a `--add-town` výzkum 1.45.0

<!-- zdroj: research:67ba89a8, 17f3d86f src/commands/house.ts request --scope, --source, --house-only, --with-people · dirigent:spec/210 -->

<!-- zdroj: research:src/commands/house.ts request (hidden, L232; ui.house.ask, ui.house.minutes, ui.house.usd, ui.house.asked, ui.house.again, ui.house.kept, --yes) · src/cli/menu-links.ts 436–482 (ui.link.asks, ui.link.what.house.search, ui.link.house.none/with/town, ui.link.noconfirm, ui.link.house.done, ui.link.house.now → strom run --task) · src/core/links.ts 525–546 · src/commands/links.ts 164–176 · commit 226f86e1 (K6.3a) · nález: house request skrytý v helpu · research:d1cadd2e src/commands/house.ts request --in-turn, --add-town (jen jeden dům, house.body), src/cli/menu-links.ts houseSearch addTown -->

<a id="S10.4.2"></a>
### S10.4.2 Dům, který výzkum nezná, a obec, kterou nemá

**Prozkoumat dům…** jde i u domu, který výzkum ještě nezná, a u domu v obci, kterou výzkum nemá mezi místy. Dialog
řekne, co se stane, než se něco pošle.

- **Dům přibyl ve stromu po posledním poslání do výzkumu:** „Výzkum dům zatím nezná: přibyl ve stromu a úpravy ještě
  nejsou ve výzkumu.“ a „Úpravy stromu se nejdřív pošlou do výzkumu; jakmile je výzkum načte, dům se zařadí.“
  Tlačítko **Poslat do výzkumu a prozkoumat**.
- **Výzkum dům ve své kopii stromu nenašel:** dialog řekne proč („Adresa domu je ve stromu zapsaná jinak, než ji
  výzkum čte, nebo je dům jen ručně spojený z více čísel. Pomůže opravit adresu u osoby; …“) a má jen **Zavřít**.
- **Obec, kterou výzkum nemá mezi místy:** „Obec Lhota výzkum zatím nemá mezi místy.“ a „Prozkoumání obec přidá
  a dům zařadí i s ní. První dům obce stojí navíc rámec obce, zhruba 20 min.“ Tlačítko **Prozkoumat i s obcí**.
  Výzkum založí místo obce s názvem, jak ho píšou údaje domu, nic dalšího nedomýšlí (bez souřadnic a druhu místa;
  obec určí kostra obce, [S10.5](#S10.5)), a zařadí dům.
- **Místo toho jména ve výzkumu už je:** výzkum obec podruhé nezaloží; které místo údaje myslí, rozhodne člověk.
  Aplikace řekne „Obec Lhota je ve výzkumu vícekrát; které místo fakta myslí, je třeba určit ve výzkumu.“
- **Starší výzkum** bez přidání obce: dialog má stejné věty a jen **Zavřít**.
- **Odmítnutí** výzkumu (dům nebo obec, které nezná, materiál, vyprávění, poloha, obrázek, potvrzení) aplikace řekne
  vlastními slovy, nikdy anglickou větou mostu.
- **Ovládání:** aplikace: **Prozkoumat dům…** v okně **Domy** a na stránce domu. Terminál: `strom house request
  <dům> --add-town` (s ním i z odkazu aplikace).
- **Platí od:** aplikace 3.40.0; přidání obce výzkum 1.45.0

<!-- zdroj: app:fdff31f0, 4619e5ce src/ui/house-request-ui.ts (phase unsent/missing/town, goSend, goTown, town: "add" jen s house.request.town, bez něj jen Zavřít), house-bridge.ts (town-same vlastním textem) · strings.ts houses.req.unknownUnsent, unknownUnsentHow, unknownMissing, unknownMissingWhy, townArea, townHow, townSame, goSend, goTown · research:d1cadd2e src/core/houseauto.ts askHouse addTown → townOfFacts (název z údajů, bez souřadnic a druhu), townOfFactsName (house.town, house.town.same), src/commands/house.ts request --add-town, src/cli/menu-links.ts houseSearch (town=add), src/core/live.ts POST /houses/request town: "add" (house.request.town) · test/cli/house-request-town.test.ts · dirigent:spec/145 T31 Z2 -->

<a id="S10.5"></a>
## S10.5 Historie domů: domy samy

Se zapnutou **Historií domů** zakládá výzkum úkoly domů sám. Výchozí je vypnutá; zapnout ji smí jen člověk.

- **Který dům:** má zápis aspoň jednoho **přímého předka**; žily v něm **2 generace nebo** zápisy pokrývají **30
  let**; nejstarší zápis je **starší než 100 let**; obec je místem výzkumu. Napřed domy s nejvíc předky, pak
  nejstarší.
- **Kolik najednou:** nejvýš **3** otevřené skupiny úkolů domů. Skupina je dům a sousední domy téže obce se
  společným příjmením, nejvýš 3 domy.
- **Kostra obce:** jednou na obec, před jejími domy: panství a velkostatek, farnost, katastrální území, staré názvy,
  kde jsou pozemkové knihy a sčítací archy. Domy obce na ni čekají.
- **Řetěz:** kostra obce → dům → podoba domu ([S10.7](#S10.7)). Od výzkumu novějšího než 1.47.0 stojí před kostrou
  jednou prameny území ([S10.5.2](#S10.5.2)).
- **Pořadí ve frontě:** úkoly domů vzniklé samy až po výzkumu rodiny; `strom queue` to řekne. Vyžádané domy jdou na
  vršek ([S10.4](#S10.4)).
- **Hranice:**
  - dům bez živého úkolu, ještě neprozkoumaný; úkol, který člověk zahodil, se sám nezaloží znovu;
  - ne v Archivu Stromu ani u výzkumu, který čeká na agenta;
  - hotový úkol domu nebo kostry agent zavře, jen když je zapsané, co úkol má mít ([S10.6](#S10.6)).
- **Platí od:** výzkum 1.38.0
- **Hlídá kód:** výběr domů, počet skupin, kostra a řetěz.

<!-- zdroj: research:src/core/houseauto.ts qualifies (přímý předek, HOUSE_SPAN 30, HOUSE_AGE 100, obec = místo), raiseHouseTasks (HOUSE_AUTO_OPEN 3, HOUSE_GROUP_MAX 3), townTask, createTownTask/createHouseTask/createLookTask (priorita 1, enrich, původ house:town:L…, house:A…, house:look:A…) · src/core/houses.ts houseChain · src/core/queue.ts houseOrder, 493, 546–548 · src/core/config.ts houses (nenastaveno = off) · cs.json house.town.what/why, house.research.what/why · commity 80bd90e2, f325b1c1, 1abbdd7f · dirigent:spec/030 rozhodnutí 26. 11. -->

<a id="S10.5.1"></a>
### S10.5.1 Zapnout a vypnout Historii domů

**Historie domů** a **Podoba domů** jsou nastavení výzkumu: pro všechny výzkumy na počítači, nebo pro jeden strom
(hodnota stromu vyhrává). Historie domů je výchozí vypnutá, Podoba domů zapnutá.

- **V aplikaci:** **Výzkum u stromu › Prameny › Historie domů** pod **Sčítání lidu**: „Výzkum sám zpracuje domy
  přímých předků, kde rodina žila aspoň dvě generace nebo 30 let a nejstarší zápis je starší než 100 let. Ostatní
  domy jen na vyžádání.“ Vypnuté ukazuje odhad („Úkol dostane N domů v M obcích · asi <doba> práce agenta · čerpá
  předplatné AI“). Zapnutí se ptá (**Zapnout historii domů?**), vypnutí taky (**Vypnout historii domů?**: „Čekající
  úkoly domů se odloží, hotové výsledky zůstanou.“). Zapnuté ukazuje „Zapnuto · N domů: N hotovo, N zkoumá se,
  N ve frontě“ a **Domy ›**, a **I podoba domů: zapnuto** / **vypnuto** (mění se v terminálu). Zapisuje se přes
  most, bez terminálu: je to rozhodnutí člověka v aplikaci.
- **V terminálu:** **Nastavení › Historie domů v tomto výzkumu** (zapnuto, „zapnuto, bez podoby domů“, vypnuto,
  „vypnuto, odloženo N úkolů domů“). Před zapnutím řekne, co výzkum bude dělat („Jednotlivý dům jde vyžádat
  vždy.“), počet domů a odhad („N domů v M obcích, celkem asi N minut práce agenta“) a zeptá se (Enter = ne).
  Zapnuté nabízí **I podoba domů** a **Vypnout historii domů**.
- **Vypnutí** odloží jen čekající úkoly domů, které vznikly samy (kostra, dům, podoba). Vyžádané, rozpracované,
  odložené člověkem, převzetí rešerše a úkoly s materiálem zůstanou. Po zapnutí se odložené vrátí; hotové výsledky
  zůstanou. `strom task list` je značí „held: houses off“; na člověka nečekají.
- **Podoba domů vypnutá:** úkol domu zapíše jen krátkou podobu, úkol podoby nenásleduje.
- **Hranice:**
  - zapnout smí jen člověk: v terminálu, v menu, v okně systému nebo v aplikaci; když to zkusí agent, zeptá se okno
    systému, které agent nevidí; vypnout smí kdokoli;
  - v aplikaci řádek není u Archivu Stromu ani u výzkumu, který čeká na agenta;
  - **Domy ›** je jen u otevřeného stromu.
- **Ovládání:** aplikace: **Výzkum → Další → Výzkum u tohoto stromu… → Prameny → Historie domů**; terminál:
  **Nastavení › Historie domů v tomto výzkumu**, `strom config set houses on|off --for-tree`,
  `strom config set houses.look on|off --for-tree`.
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0
- **Hlídá kód:** zapnutí jen člověkem; co vypnutí odloží.

<!-- zdroj: research:src/core/config.ts houses (housesSwitch, nenastaveno off), houses.look (housesLook, nenastaveno on) · src/commands/setup.ts housesDecision 1679–1697 (requireHuman, okno systému, STROM_FOR_APP; vypnout kdokoli), ui.consent.houses(.tree) · src/cli/menu-settings.ts housesLabel/housesStep 253–297 (ui.settings.houses*, --for-tree) · src/core/live.ts housesWrite POST /houses (409 house.archive) · src/core/houses.ts houseHeld (jen vzniklé samy, af7194c5) · src/commands/tasks.ts 979–1045 (held: houses off) · src/core/waiting.ts 458–460 · app:src/ui/research-tree-settings-ui.ts renderResearchHousesRow (house.auto, researchHousesShown: ne archiv, ne čekající na agenta), src/ui/houses-auto-view.ts · strings.ts houses.auto.* · commity app 3ea32837, research 80bd90e2, 3c9e4853, 9242429a · nález: vypnutí odkládá jen úkoly vzniklé samy (spec 030 K6.1) -->

<a id="S10.5.2"></a>
### S10.5.2 Prameny k domům podle území

Odkud se dá čerpat historie domů, zjistí výzkum sám, jednou pro každé území; seznam pak platí pro všechny jeho obce a
domy. Funguje pro každou zemi. Prameny dodané se Stromem jsou jen výchozí vodítko: úkol je ověří, opraví a doplní.

- **Území** je oblast se společnými prameny (Čechy, Morava, Sasko, Halič), ne dnešní kraj. Výzkum ho určí ze záznamu
  obce (stát, kraj, okres, názvy, archiv matrik), pak z mapy míst výzkumu, naposled z bodu. Když okres
  obce ležel ve dvou zemích, rozhodne mezi nimi mapa míst, pak bod; do dvou území patří obec jen tam, kde to nerozhodne
  ani jedno.
- **Totéž území pod více názvy:** jeho seznamy se spojí samy a žádný pramen se neztratí. Co není jisté, zůstane zvlášť;
  ukáže to `strom house sources` s příkazem ke spojení.
- **Obec bez určeného místa** do žádného území nepatří a na žádný úkol nečeká. Platí pro ni obecný seznam, u nejisté
  prameny všech možných území, a agent má její místo nejdřív určit. Do území se pak zařadí sama.
- **Úkol „Prameny pro historii domů“** s názvem území vznikne se zapnutou Historií domů, jednou pro každé území, kde se domy
  zkoumají nebo už zkoumaly, i po aktualizaci výzkumu. Bez běhu výzkumu nic nezačne.
- **Co zjišťuje:** registr adres, topografie a místopisy, katastr a staré mapy, pozemkové knihy a jejich archiv, pomístní
  jména, letecké snímky, volné obrázky, pravidla číslování domů. Úkol jde zavřít, až je ke každému druhu zapsaný pramen,
  nebo že nic není.
- **Kdo čeká:** kostry obcí a domy území, které ještě nemá seznam. Domy jiných území a výzkum rodiny nečekají. Úkoly
  území jdou po jednom, nejdřív území s nejvíc domy. Když pokus skončí bez výsledku, domy pokračují s dosavadními
  prameny.
- **Kdy se seznam sám obnoví** (se zapnutou Historií domů), jen v dotčené části:
  - nová verze výzkumu dodává pro území jiné prameny;
  - pramen neodpovídal ve dvou dnech aspoň **7 dní** od sebe; jeden výpadek ani odmítnutí webu se nepočítá;
  - výzkum narazil na obec nebo dobu, kterou seznam nepokrývá.
- **Kdy ne:** kvůli stáří; ze stejného důvodu dřív než za **30 dní**; dokud má území živý úkol; z důvodu, jehož úkol
  člověk zahodil. Při obnově platí dosavadní seznam a domy nečekají.
- **Hotové domy a obce** se kvůli novému seznamu samy znovu neotevřou. Nové prameny přijdou na řadu, až se dům znovu
  zadá.
- **V aplikaci:** řádek **Prameny k domům** pod Historií domů ukazuje stav území: „zjištěno“ s datem, „zjištěno …,
  doplňuje se“, „zatím výchozí“, „ve frontě“, „zjišťuje se“, případně „pokus se nedokončil“; od čtyř území jen počty.
  **Území a prameny…** (se starším výzkumem **Zjistit prameny…**) otevře okno s výběrem území; předvybraná jsou ta bez
  seznamu. Zjištěné území jde zjistit znovu, to ve frontě ne. **Zařadit do fronty** dá úkoly na začátek fronty, kde
  počkají na další běh výzkumu: hned se nic nespustí.
- **V terminálu:** `strom house sources` ukáže území a jejich stav, `--region <území>` celý seznam. `strom house sources
  find --region <území>` dá úkol na začátek fronty; předem řekne odhad a zeptá se (Enter = ne).
- **Hranice:**
  - na žádost člověka jde úkol zařadit i s vypnutou Historií domů (prameny se jen připraví, domy se zkoumat nezačnou)
    a bez čekání 30 dní; druhý úkol pro totéž území nevznikne;
  - odhad je 20 minut práce agenta na území, dokud výzkum nemá vlastní měření;
  - co v seznamu zapsal nebo vyřadil člověk, agent nepřepíše;
  - seznam nic nepovoluje: nový web má neznámé podmínky a platí pro něj opatrná pravidla ([R9](R9-archives.md)),
    souhlas dává jen člověk;
  - řádek v aplikaci není na telefonu ani jiném připojeném zařízení, v Archivu Stromu, u výzkumu, který čeká na agenta,
    u staršího výzkumu a u stromu bez domu s obcí; když výzkum neběží, je tlačítko neaktivní.
- **Ovládání:** aplikace: **Výzkum → Další → Výzkum u tohoto stromu… → Prameny → Prameny k domům**; terminál:
  `strom house sources`, `strom house sources find --region <území>`.
- **Seznam pramenů území v aplikaci:** v okně **Prameny k domům** ho otevře počet pramenů u území. Prameny jsou podle
  druhu, u každého roky, kdo ho projde a původ (dodaný, zjištěný výzkumem, přidaný člověkem); dole **Vyřazené a
  neplatné**.
  - **Přidat pramen…**: druh, co obsahuje, adresa, roky a kdo ho projde (**Výzkum** / **Ručně člověk**); pro výzkum je
    adresa povinná;
  - vlastní pramen jde **Upravit…** a **Smazat…**, u ostatních jen **Opravit adresu a roky…**; každý jde **Vyřadit…**
    a **Vrátit**;
  - změna platí pro všechny domy území a použije ji až další zkoumání; nic se nespustí a historie domů se nemění;
  - filtr podle stavu má stavy jako okno **Archivy** ([R9.2.1](R9-archives.md#R9.2.1)) a **Vyřazené**;
  - když výzkum neběží, jde seznam jen číst; na připojeném zařízení není.
- **Kdo pramen projde**, určuje nastavení jeho webu, stejně jako u archivů ([R9.2](R9-archives.md#R9.2)); u vlastního
  pramene má přednost volba člověka, zakázaný web ale nepovolí. U ručního pramene stojí důvod „ručně: …“: podmínky
  webu, nastavení webu, volba člověka, pramen mimo web, přihlášení, placený přístup, ověření, že jde o člověka,
  panorama ulice, web agenta odmítl, nebo agent nemá připojený prohlížeč.
- **Úpravy v terminálu:** `strom house sources add`, `edit`, `mark --off`, `mark --on` a `remove` (jen vlastní).
- **Platí od:** výzkum novější než 1.47.0, aplikace novější než 3.42.0
- **Hlídá kód:** určení území, jeden úkol na území, čekání, důvody a lhůty obnovy, slovo člověka v seznamu. **Jen
  metodika:** do seznamu jde jen pramen, který agent otevřel; co může projít jen člověk, označí k ručnímu projití.

<!-- zdroj: app:97129a3d, 8619b33b, eb60e0e1 src/ui/house-regions-ui.ts, strings houses.regions · research:42116b83, b25d2083 src/commands/house.ts sources add/edit/mark/remove · dirigent:spec/210 -->

<!-- zdroj: research:90400e5b src/core/sourceregion.ts ofTwo, sameRegions · src/core/regionsources.ts listsApart · research:10c035ac src/core/houseregions.ts raiseRegions, refreshDue (REFRESH_DAYS 30), askRegions, regionEstimate (REGION_MINUTES 20) · src/core/regionsources.ts REGION_KIND_SAID, markRegionSource (FAILED_DAYS 7), addRegionGap · src/core/sourceregion.ts placeRegions · src/core/houses.ts houseChain, regionsTried · src/core/queue.ts houseOrder · src/commands/house.ts house sources, find · assets/method/house.md house-region, house-region-refresh · assets/housesources.json · app:d07eb0e0 src/ui/house-regions-ui.ts, src/ui/houses-regions-view.ts, strings houses.regions · dirigent:spec/209 -->

<a id="S10.6"></a>
## S10.6 Jak agent zkoumá dům

Úkol domu dostane od výzkumu zadání: lidi stromu v domě s roky a fakty, kostru obce, co se prošlo, co je k ručnímu
projití, co nevíme, převzaté údaje k přečtení ([S10.6.2](#S10.6.2)), dosavadní podobu, materiál, sousední domy
a seznam pramenů podle země ([S10.6.1](#S10.6.1)). Seznam je pracovní seznam agenta; do domu jdou jen nálezy
s pramenem a jedna řádka „prošlo se“ se seznamem.

1. **Který dům a kde:** napřed ztotožnit dům; dům bez známé polohy nejdřív polohu ([S10.6.3](#S10.6.3)). Dnešní
   číslo podle adresního registru; vesnice číslování většinou držely, města přečíslovala asi 1805–1815 a 1884.
   Přečíslování agent jen navrhne, potvrdí ho člověk ([S10.1.2](#S10.1.2)). Když dům ztotožnit nejde, úkol počká na odpověď a agent dál nehledá.
2. **Seznam pramenů ze zadání:** adresní registr, pomístní jména, vodní toky, ortofoto dnes a staré letecké snímky,
   topografie z kostry, místní weby. U zvláštní stavby (mlýn, hospoda, kovárna, fara, škola) i jiné stavby téhož
   druhu v obci, vodní tok a náhon a odkud přišel držitel.
3. **Časová osa, držitelé, obyvatelé:** sčítání po číslech domů (kde je má povolený archiv), matriky po číslech,
   pozemkové knihy. Držitelé (od–do, jak dům nabyli) zvlášť od obyvatel (hospodář, výměnkář, podruh, čeledín,
   nájemník). Sčítání jmenuje držitele jen 1910 a 1921. Lidé mimo strom jsou obyvatelé, nikdy nové osoby stromu.
   Od výzkumu 1.45.0 jen v době rodiny v domě ([S10.6.5](#S10.6.5)); koho záznam spojuje s rodinou (kmotr, svědek,
   nevěsta z domu), zapíše agent jako možnou rodinu ([S10.6.6](#S10.6.6)).
4. **Krátká podoba** vždy ([S10.7](#S10.7)); mapová vrstva jménem.
5. **Konec:** co nevíme, co je jen v badatelně, co je k ručnímu projití, a kontrola podoby. Ruční kroky a badatelna
   jsou seznam pro člověka, nikdy nový úkol. Znovu vyžádaný dům doplní jen chybějící, v rozsahu svého úkolu
   ([S10.4](#S10.4)). Slepé uličky (kdy dům vznikl, staré číslo před přečíslováním, doba před prvním číslováním) jen v
   úkolu, který historii rozšiřuje do minulosti.

- **Hotový úkol:** agent úkol domu nebo kostry zavře, jen když je zapsané: řádka „prošlo se“ se seznamem; u domu
  krátká podoba, nebo že se o podobě nic neví; s Podobou domů kontrola podoby; žádný nepřečtený převzatý údaj
  z webu. U agentů, jejichž hledání výzkum vidí (Claude, Grok), navíc aspoň 3 hledání a stránky. Jinak „úkol ještě
  není hotový – seznam pramenů domu není prošlý“.
- **Jistota** každého údaje: **jisté**, **pravděpodobné**, **odhad** (u čísla navíc **nejspíš**); agent ji nikdy
  nezvyšuje. Původ: výzkum, z vlastní rešerše, zadáno ručně.
- **Hranice:**
  - kontrolu hotového úkolu má úkol domu a kostry, ne úkol podoby; běží, jen když úkol zavírá agent;
  - ze seznamu nevznikají nové úkoly ani otázky.
- **Rozsah čtení** (výzkum novější než 1.47.0): u „prošlo se“ agent zapíše, kolik přečetl: „přečteno celé“, „čteno
  cíleně: roky …, s. …“ nebo „přečtena jen část“. Bez nálezu stojí „nedoloženo v přečteném rozsahu“ a platí to jen
  pro přečtené roky a strany. Starší zápisy zůstanou bez rozsahu.
- **Rozpor** (výzkum novější než 1.47.0): nález, který odporuje tomu, co se prošlo bez nálezu, jde do **Co nevíme**
  jako rozpor; pramen se znovu čte jen na pokyn člověka ([S10.3.11](#S10.3.11)).
- **Přečíslování a stěhování** (výzkum novější než 1.47.0, jen metodika): víc rodin, které během pár let změní číslo
  a sousedé drží pořadí, znamená přečíslování, jedna rodina spíš stěhování. Staré číslo se k novému přiřadí až po dvou
  nezávislých shodách se stejným posunem. Nízké číslo stáří domu nedokládá.
- **Platí od:** výzkum 1.38.0
- **Hlídá kód:** kontrola hotového úkolu, návrh přečíslování jen jako návrh. **Jen metodika:** kroky 1–5.

<!-- zdroj: research:assets/method/house.md (house-research, house-town) · src/core/houseauto.ts houseBrief, houseDoneLacks (HOUSE_CHECK_MIN 3, claude a grok) · src/commands/tasks.ts 425–431 (house.checklist, isAgent) · src/core/model.ts HOUSE_CERTAINTIES, RESIDENT_ROLES · cs.json ui.house.certainty.*, ui.house.origin.*, house.research.done · commity 8561e5b1, 202c0927, 8a2d4dd6 · dirigent:spec/145 T5 · nález: počet hledání jen u claude a grok, úkol podoby bez kontroly -->

<!-- zdroj: research:1ec2d6aa src/commands/house.ts (--range, --years, --pages), src/core/phrases.ts house.range.* · cdc73f52 house.against · 6b6e0afc assets/method/house.md (přečíslování a stěhování, jen metodika) · dirigent:spec/208 -->

<a id="S10.6.1"></a>
### S10.6.1 Prameny domu a co nejde ven

Seznam pramenů je podle země, podle bodu obce: obecná část a část pro oblast. Jen veřejné prameny a archivy
povolené ve výzkumu ([R9](R9-archives.md)).

- **Česko:** obec – topografie Schaller (1785–1791) a Sommer (1833–1849), pomístní jména ČÚZK, web, kronika a
  Wikipedie obce, volné obrázky (Wikimedia Commons, volná díla v Krameriovi, Europeana), Památkový katalog, mapy
  stabilního katastru, pozemkové knihy online. Dům – adresní registr RÚIAN, pomístní jméno u bodu, vodní toky,
  ortofoto dnes a z 50. let, topografie z kostry, místní weby, indikační skica, památky, pozemkové knihy. Mlýny:
  vodnimlyny.cz.
- **Rakousko:** Františkův katastr (1817–1861), Tyrolsko, Hofnamen Horních Rakous. **Bavorsko:** Häuserbuch,
  Urkataster 1812 a obnova 1861/62.
- **Mapové vrstvy:** Ortofoto ČR (dnes) a Letecké snímky ČR (50. léta); nabídnou se, když vrstva pokrývá místo
  domu, a jen z hostů povolených ve výzkumu.
- **Co nejde ven:** jen obec, číslo domu, souřadnice a jména lidí zemřelých před víc než 100 lety. Nic se
  nepřihlašuje, nekupuje, neobjednává ani neodesílá. Web, který má podle svého nastavení projít člověk (např. jeho
  podmínky zakazují AI), jen jako odkaz k ručnímu projití. Stahují se jen díla s volnou licencí, jinak odkaz.
- **Dnešní lidé:** dnešní držitelé a obyvatelé se nehledají ani nezapisují. Citlivá událost 20. století
  (konfiskace, odsun) se zapíše jako citlivá ([S10.3.2](#S10.3.2)).
- **Hranice:**
  - držitele nebo obyvatele z posledních 100 let agent zapíše jen s doloženým úmrtím (ve stromu s pramenem, nebo z
    pramene samotného), bez jakéhokoli roku jen s výslovným údajem, že doba není známa; do výzkumu 1.47.0 se odmítal
    jen záznam bez konce, který začíná v posledních 100 letech, pokud to není osoba stromu;
  - pamětník jménem jen se souhlasem;
  - obrázek u podoby domu a obrázek obce jen s volnou licencí (CC0, CC BY, CC BY-SA, volné dílo, GFDL, Free Art
    License, OGL; ne NC, ND, „všechna práva vyhrazena“).
- **Ovládání:** terminál: `strom house sources <dům>`, `--town <obec>`, `--look`.
- **Topografie podle země** (výzkum novější než 1.47.0): výzkum určí zemi obce z jejího záznamu (stát, kraj, okres,
  názvy, archiv matrik); když záznam nic neříká nebo okres ležel ve dvou zemích, rozhodne mapa míst výzkumu, pak bod.
  U nejisté dá prameny všech možných zemí a u každého zemi uvede.
  - **Čechy:** Schaller (1785–1791), Sommer (1833–1849), Sedláčkův Místopisný slovník (1908);
  - **Morava:** Wolný, Die Markgrafschaft Mähren (1835–1842); Vlastivěda moravská, Místopis (jen veřejné svazky
    1897–1926, asi 17 soudních okresů);
  - **Slezsko:** Kneifl (1804–1806); Ens, Das Oppaland (1835–1837, jen Opavsko); Wolný jen u moravských enkláv;
  - ze skenů jen pro nekomerční užití (Wolný, Kneifl, Ens) jdou do domu jen fakta se svazkem a stranou, nikdy obraz
    strany;
  - hotová kostra obce se sama neotevře. Chybějící prameny země projde agent jednou, v úkolu domu, který vyžádal
    člověk.
- **Seznam území** (výzkum novější než 1.47.0): obec i dům dostanou seznam svého území, jakmile ho výzkum zjistí
  ([S10.5.2](#S10.5.2)); do té doby platí dodané prameny, jinde obecná část. Dodané jsou nově i pro Sasko a Malopolsko.
- **Reliéf terénu** (výzkum novější než 1.47.0): vrstva pro celé Česko ([S10.3.1](#S10.3.1)). U zaniklého domu je pro
  agenta vodítkem (zdi, náhon, hráz, cesta); sama polohu nedokládá.
- **Kdo pramen projde** (výzkum novější než 1.47.0), určuje nastavení webu ([S10.5.2](#S10.5.2)). Staré mapy archivu
  ÚAZK (stabilní katastr, indikační skica) projde agent sám ve svém prohlížeči, list po listu lidským tempem, a uloží
  přiblížený výřez místa domu s citací. Ručně zůstává jeho digitální badatelna a vše, co chce přihlášení, platbu nebo
  ověření člověka, a panorama ulice.
- **Platí od:** výzkum 1.38.0
- **Hlídá kód:** dnešní držitelé a obyvatelé (jen ta část v Hranicích), pamětník, licence obrázků. **Jen
  metodika:** co jde ven, podmínky webů, citlivé události, ostatní ochrana dnešních lidí.

<!-- zdroj: research:10dd8b16, 1ad31f4c, 9537cf51, a2fabdf4 assets/housesources.json, assets/method/house.md, src/commands/house.ts · dirigent:spec/210, 211 -->

<!-- zdroj: research:src/core/housesources.ts, assets/housesources.json (cz, at, by; town, house, special, look) · assets/maplayers.json (cz-ortho, cz-ortho-1950, CC BY 4.0) · assets/method/house.md (Prameny, never out) · src/commands/house.ts notToday 416–419 (HOUSE_RECENT 100, --person), material --witness --witness-consent 809–830, notFree 344 · src/core/houses.ts freeLicence 875 · commity 3c9e4853, c96eb4e8, 648b7f1b · nálezy: ochrana dnešních lidí hlídaná jen částečně (spec 030 K1.4a, K6.7), licence materiálu nehlídá kód (K8.5), robots.txt přes strom net web --check neověřeno -->

<!-- zdroj: research:90400e5b src/core/sourceregion.ts ofTwo · b23897aa src/core/housesources.ts landsOf, assets/housesources.json · 1e9a0fa8, 6b6e0afc (reliéf jako vodítko) · dirigent:spec/208 -->

<a id="S10.6.2"></a>
### S10.6.2 Převzaté údaje s pramenem na webu

Údaj domu (časová osa, držitelé, obyvatelé, čísla, poloha), jehož pramen je jen adresa na webu a který nikdo
nečetl, je **nepřečtený převzatý údaj**. Typicky přišel z vlastní rešerše ([S10.8](#S10.8)). Agent ho v příštím
úkolu domu přečte na adrese a údaj potvrdí, upřesní nebo opraví, s místem v prameni (strana, oddíl).

- Jistota podle druhu pramene: historie obce a kronika nanejvýš **pravděpodobné**.
- Po přečtení jedna řádka „prošlo se“. Dokument se neukládá, adresa zůstává.
- Nedostupná adresa: jen řádka v „prošlo se“, údaj zůstane, jak byl.
- **Hranice:**
  - nepřečtený údaj brání agentovi zavřít úkol domu nebo kostry ([S10.6](#S10.6));
  - údaj od člověka se nikdy nenahradí, nový pramen jde vedle;
  - z toho nevzniká úkol ani otázka.
- **Platí od:** výzkum 1.38.0
- **Hlídá kód:** co je nepřečtené, zavření úkolu. **Jen metodika:** čtení a jistota.

<!-- zdroj: research:src/core/houseunread.ts (pramen S… s webovou adresou, bez obrázků, záznamu a výřezu, bez přepisu a čtení, ne v prošlo se, nečetlo sezení) · assets/method/house.md „Taken over, never read“ · src/core/houses.ts replaceHouseItem (--replaces jen u položek výzkumu) · commit e4ec6ff8 · dirigent:spec/145 T7 -->

<a id="S10.6.3"></a>
### S10.6.3 Poloha domu před obrázkem: `strom house add location --none`, `strom house add street`

Obrázek domu se hledá u bodu domu. Dům, jehož poloha známá není, dostane nejdřív úkol, který zjistí jen, kde dům
stojí; hledání jeho obrázku na ten úkol počká.

- **Známá poloha:** bod, který dal nebo potvrdil člověk, bod, který přišel s požadavkem (z aplikace jen bod od
  člověka, [S10.3.6](#S10.3.6)), nebo bod výzkumu s jistotou vysokou nebo střední. Bod s jistotou odhad ani bod obce
  polohou domu nejsou.
- **Úkol polohy** („Poloha domů: <obec> <čísla>“): vznikne s požadavkem na portrét domu ([S10.3.6](#S10.3.6)) pro
  domy bez známé polohy, jeden pro obec, nejvýš 20 domů (víc domů: další úkol). Další domy obce se přidají do jejího
  úkolu polohy, který ještě neběží. Úkol polohy jde ve frontě před hledáním obrázků. Agent v něm z domu nedělá nic
  jiného: ani obrázek, ani podobu, ani historii.
- **Po ulicích:** domy jdou v úkolu po ulicích, ulice najednou; co agent zjistí o ulici, slouží každému jejímu domu.
- **Co agent dostane:** dosavadní bod domu a bod obce (ten nikdy jako bod domu), čísla domu v čase a co se dřív
  nenašlo. Jako první přejmenování a přečíslování ulice z kostry obce, pak domy téže ulice s bodem (nejvýš 5
  nejbližších podle čísla, s jistotou, způsobem a zdrojem) a domy téže ulice, jejichž poloha se nenašla (nejvýš 3,
  s tím, co se prošlo; to se znovu neprochází). Dům bez ulice, jen s číslem, dostane ostatní domy obce jen s číslem.
- **Kde agent hledá:** adresáře a seznamy domů té doby, plány měst, katastr (dnešní podle čísla, mapa stabilního
  katastru a indikační skica), staré mapy, přejmenování ulic a přečíslování domů. Jen weby, které výzkum smí
  použít; ostatní jako odkaz k ručnímu projití.
- **Výsledek pro každý dům zvlášť:** bod se zdrojem, způsobem (dnešní číslo, katastr, stará mapa, popis, jiné)
  a jistotou, nebo „Poloha domu neurčena: <proč>“ mezi tím, co o domě nevíme. Bod odvozený jen z čísel sousedů je
  odhad a pro obrázek neplatí.
- **Ulice v kostře obce:** přejmenování ulice nebo přečíslování jejích domů, zjištěné u jednoho domu, se zapíše
  jednou do kostry obce a poslouží každému domu té ulice. `strom house show --town` ho ukáže v oddílu „Ulice
  (přejmenování, přečíslování)“.
- **Dům bez známé polohy:** obrázek se hledá jen podle ulice a čísla v kategoriích obce na Wikimedia Commons
  ([S10.7.3](#S10.7.3)). Strom to prohledá sám mezi sezeními `strom run` (nejvýš 3 domy najednou; služba
  neodpověděla: znovu za hodinu). Nic nenašel: úkol skončí „nenalezeno – chybí poloha“ bez sezení agenta a stránka
  domu ukáže **Portrét nenalezen** ([S10.3.6](#S10.3.6)). Něco našel: vybere agent.
- **Znovu jen s novou informací:** dům, jehož poloha se nenašla, dostane úkol polohy znovu, jen když se od té doby
  objevilo něco nového: dům téže ulice s bodem, záznam jeho ulice v kostře obce, mapa obce, další číslo domu. Jinak
  hledání obrázku skončí bez sezení: „nenalezeno – chybí poloha (neurčena <den>, od té doby nic nového)“.
  Požadavek, se kterým přišel bod, se hledá vždy, u toho bodu.
- **Nenalezeno:** od výzkumu 1.45.0 dostane dům ruční úkol pro člověka s kroky agenta ([S10.6.4](#S10.6.4)).
- **Výzkum domu** ([S10.6](#S10.6)) u domu bez známé polohy zkusí polohu jako první krok, stejným postupem; další
  úkoly domu pak bod mají.
- **Hledání obrázku založené starší verzí výzkumu:** `strom run` pro jeho domy nejdřív založí úkol polohy. Ten
  dostane pořadí těchto hledání ve frontě (i na konci, kam je dal člověk), nikdy sám nejvýš.
- **Hotový úkol:** agent úkol polohy zavře, jen když u každého jeho domu zapsal bod, nebo proč se poloha nenašla.
- **Hranice:**
  - bod, který potvrdil člověk, výzkum nepřepíše, ani zápisem „neurčena“;
  - „neurčena“ jen s důvodem, nikdy spolu s bodem.
- **Hlídá kód:** úkol polohy, jeho domy a pořadí, co agent dostane, hledání bez polohy jen podle ulice a čísla,
  uzavření bez sezení, znovu jen s novou informací, hotový úkol. **Jen metodika:** kde agent hledá, bod z čísel
  sousedů jako odhad.
- **Ovládání:** aplikace: **Dohledat portrét domu**, **Dohledat portréty** ([S10.3.6](#S10.3.6)); terminál:
  `strom house picture <dům…> --find`, `strom house add location <dům> --lat … --lon … --how … --certainty …`,
  `strom house add location <dům> --none --text "<co se prošlo>" [--steps "<co může udělat člověk>"]`, `strom house
  add street --town <obec> --name
  "<dnes>" --was "<dřív>" | --renumbered "<staré → nové>" [--since …] --source S… | --url …`.
- **Platí od:** výzkum 1.44.0; aplikace 3.39.0 (s požadavkem jen bod od člověka)

<!-- zdroj: research:a0646e8e, 44138ec8, 7f866176, f9128362 · src/core/housefind.ts houseLocated, mapPointOk (člověk, jistota high/medium; ne guess, ne bod obce), commonsAddress (kategorie obce, hledání ulice+číslo+obec, jen co jmenuje obojí) · src/core/houseauto.ts LOCATE_MAX 20, locateHouses (po obci, přidat do živého neběžícího, řazení compareHouses), createLocateTask (house.locate.*), inheritedTurn (starší strom: pořadí hledání, nikdy next samo), askHousePictureFind (houseLocated s lookPoint, locateAgain), houseBrief/locateLines (bod obce never the house's, zdroje, sousedé, --none), houseDoneLacks lookLocate · src/core/housestreet.ts STREET_POINTS_MAX 5, STREET_NOT_FOUND_MAX 3, streetLines (kostra first, čísla bez ulice: ostatní jen s číslem, odhad z čísel sousedů), locateBasis (body ulice, ulice kostry, mapy obce, čísla), locateAgain, locateNothingNew · src/core/houselocate.ts ADDRESS_STEP_MAX 3, ADDRESS_RETRY_MS 1 h, houseAddressStep (bez sezení, house.look.find.noplace / nonew, pictureSearch) · src/commands/house.ts add location --none (house.locate.none, locationSearch; potvrzený bod: house.confirmed), add street, show --town ui.house.streets · cs.json house.locate.*, house.look.find.* · strom help house add location, house add street · CHANGELOG.cs.md 1.44.0 „Kde dům stojí“ · ověření test/vysledek-1214-vyzkum-145-t17*.md · dirigent:spec/145 T17 + doplnění 14. 12. · app:20d47d21 src/ui/house-portrait-ui.ts houseTaskRefs (bod výzkumu se neposílá) -->

<a id="S10.6.4"></a>
### S10.6.4 Poloha nenalezena: ruční úkol

Když výzkum polohu domu nenajde ([S10.6.3](#S10.6.3)), dostane dům jeden ruční úkol **Určit polohu domu ručně:
<dům>** pro člověka. Agent ho nebere; úkol čeká v **K vyřízení**, dokud dům nemá bod.

- **Kdy vznikne:** agent zapíše, že polohu nenašel (`strom house add location --none`), a dům nemá dost dobrý bod.
  Dost dobrý je bod, který dal nebo potvrdil člověk, nebo bod výzkumu s jistotou vysokou nebo střední; odhad ne.
  Domy, jejichž poloha se nenašla už se starším výzkumem, dostanou úkol při nejbližším `strom run`, i když je
  Historie domů vypnutá.
- **Co úkol nese:** proč („Výzkum polohu domu nenašel: <co se prošlo>“) a co může udělat člověk: kroky, které agent
  zapsal (`--steps`: která mapa, plán nebo seznam a co v nich hledat), jinak „Bod domu určený na jeho mapě
  v aplikaci Strom (stránka domu, mapa)“.
- **Jeden úkol na dům:** živý úkol se jen doplní o nové kroky. Úkol, který člověk uzavřel nebo zahodil, se znovu
  nezaloží, dokud výzkum polohu znovu nehledá.
- **Uzavře se sám,** jakmile má dům dost dobrý bod (bod z aplikace, ze synchronizace nebo jistý bod výzkumu):
  „Poloha domu je teď určená“.
- **V aplikaci:** stav domu **poloha nenalezena**; v řádku domu **Poloha nenalezena** místo **Poloha**. Rozbalený
  dům, ⋯ u domu a položka v **K vyřízení** mají **Určit polohu ručně…**: otevře mapu domu k zadání bodu. Rozbalený dům
  ukáže kroky agenta („Agent: …“) a „Úkol čeká v K vyřízení.“ **Dohledat polohu domu** se u takového domu
  nenabízí.
- **Poloha jen podle obce** (aplikace novější než 3.41.0 s výzkumem novějším než 1.46.0): štítek domu v seznamu domů
  místo **Poloha**, když má dům jen hrubý bod (bod obce nebo odhad), ne dost dobrý. Klepnutí otevře mapu domu k zadání
  bodu, stejně jako **Určit polohu ručně…**; tam, kde strom nejde měnit, je štítek jen ke čtení. Dům s hrubým bodem
  se počítá mezi domy k dohledání polohy ([S10.2.2](#S10.2.2)).
- **Hranice:** ne v Archivu Stromu; bod dává jen člověk, agent úkol nebere.
- **Ovládání:** aplikace: **Určit polohu ručně…**, mapa domu ([S10.3.1](#S10.3.1)). Terminál: `strom house add
  location <dům> --none --text "<co se prošlo>" --steps "<co může udělat člověk>"`.
- **Platí od:** výzkum 1.45.0, aplikace 3.40.0

<!-- zdroj (jen podle obce): app:a6307581, 9af6abea src/house-bridge.ts houseLocationOk, housePointState (exact, rough, none), src/ui/house-state-ui.ts house-locate-hand, src/ui/houses-ui.ts houseLocateHandOffered, src/house-map.ts posMedium · research:27d54d14 summary.locationOk, feature house.locationOk -->
<!-- zdroj: research:d1cadd2e src/core/houseauto.ts locateHand (wait.human, poznámka = steps nebo house.locate.hand.note, jeden živý, uzavřený od posledního hledání znovu ne, archiv/dry run ne), raiseLocateHand (bez ohledu na nastavení houses), src/core/houses.ts LOCATE_HAND_PREFIX manual:locate:, ownPointOk (user, confirmed, high, medium), locateNotFound, closeLocateHand (house.locate.hand.done), HouseRow.locateTask · src/commands/house.ts add location --none --steps (max 1000) · cs.json house.locate.hand.what/why/why.none/note/done · app:406c7e7a src/ui/house-state-ui.ts (locate-none, locateHand, locateSteps, locateTaskWaits), src/ui/research-overview-ui.ts (Určit polohu ručně… u položky polohy domu), houses-ui.ts (Poloha nenalezena), fdff31f0 ⋯ (poloha ne při nenalezeno) · ověření test/vysledek-1220-145-t31-domy.md (9 úkolů na kopii, druhé volání 0) · dirigent:spec/145 T31 Z3 -->

<a id="S10.6.5"></a>
### S10.6.5 Okno doby rodiny

Výzkum domu prochází dobu, kdy v domě žila rodina stromu, ne celou historii domu. Co dál, rozhoduje člověk.

- **Doba rodiny** jsou roky od prvního do posledního faktu lidí stromu v domě. Agent v ní hledá držitele
  a obyvatele té doby, jednoho držitele před ní (od koho rodina dům měla) a jednoho po ní (komu přešel); nic
  dřívějšího ani pozdějšího. Zadání úkolu tu dobu uvádí.
- **Zkoumané období** (okno) zapíše výzkum, když úkol historie domu skončí jako hotový: doba rodiny a roky držitelů
  a obyvatel, které úkol zapsal. Okno se jen rozšiřuje, nikdy nezmenší.
- **Do budoucnosti** se nehledá, jakmile okno sahá do posledních zhruba 100 let: dnešní držitelé a obyvatelé nikdy.
- **Dům prozkoumaný starším výzkumem** má okno spočítané (rozsah faktů rodiny a všech držitelů a obyvatel), dál
  žádným směrem; jeho výzkum nebyl ohraničený.
- **Rozšíření** (jen na slovo člověka): úkol jde o jednoho držitele dál zvoleným směrem a k obyvatelům jeho doby;
  nic uvnitř okna znovu nehledá. Oba směry se zúží na ten, kde ještě něco může být. Slepé uličky (kdy dům vznikl,
  staré číslo, doba před prvním číslováním) hledá jen rozšíření do minulosti. Když agent tím směrem nic dalšího
  nenajde (dosáhl vzniku domu nebo prvního číslování), zapíše konec okna a tím směrem se už nenabízí nic.
- **Hranice:** rozšířit jde jen dům s prozkoumanou historií („Historie domu zatím není prozkoumaná.“) a jen tam, kde
  ještě něco může být („Tím směrem už není co hledat.“). Živý úkol historie domu se vrátí a posune na začátek. Ne
  v Archivu Stromu.
- **Ovládání:** aplikace: [S10.3.9](#S10.3.9). Terminál: `strom house extend <dům…> --dir past|future|both`; jeden
  dům jde na vršek fronty, s `--in-turn` v běžném pořadí; víc domů nebo `--town <obec>` (nejvýš 100) s `--next` na
  vršek fronty. Napřed se zeptá; `--yes` otázku přeskočí. Agent: `strom house add window-end <dům> --dir past|future
  --text "<co se prošlo>"`.
- **Platí od:** výzkum 1.45.0
- **Hlídá kód:** zápis okna, jen rozšíření, konec do budoucnosti u posledních 100 let, rozšíření jen na slovo člověka.
  **Jen metodika:** jeden držitel před a po, slepé uličky jen při rozšíření do minulosti.

<!-- zdroj: research:e4bb1e2b src/core/housewindow.ts houseWindowOf (spočítané okno: past/future none), extendWay (both zúžit), recordWindows (doba rodiny + roky zapsané v sezeních úkolu + dosavadní okno, jen rozšířit), futureClosed (HOUSE_AGE 100), endWindow; src/core/houseauto.ts houseTaskDone, askHouseExtend; src/commands/house.ts house extend (--dir, --town, --next, --in-turn, --many, house.unresearched, house.window.none; jeden dům na vršek, víc nejvýš 100), house add window-end · assets/method/house.md krok 3 „Its time“, krok 5 „Dead ends … only in a task that extends its time to the past“ · research:6350b5f1 (zadání rozšíření s vlastním koncem) · cs.json house.extend.* · strom help house extend · dirigent:spec/145 T35 -->

<a id="S10.6.6"></a>
### S10.6.6 Rodina domu mimo strom: hypotézy a dovýzkum

Držitel nebo obyvatel domu, kterého strom nezná, může být příbuzný někoho ze stromu. Výzkum ho do stromu nikdy
nepřidá: zapíše hypotézu, kterou rozhoduje jen člověk ([S10.3.8](#S10.3.8)).

- **Kdo už ve stromu je,** hypotézu nedostane: jistou shodu výzkum nejdřív propojí ([S10.6.7](#S10.6.7)).
- **Podle příjmení (strom sám, bez agenta):** když úkol historie domu skončí jako hotový, výzkum projde jeho
  držitele a obyvatele bez osoby a bez hypotézy. Vezme ty, kteří:
  - mají roky a nesahají do posledních zhruba 100 let;
  - spadají do doby rodiny v domě ±30 let ([S10.6.5](#S10.6.5));
  - mají příjmení (slova jména domu se nepočítají) stejné jako někdo ze stromu v domě: rodné i po sňatku, mužský
    i ženský tvar, bez ohledu na diakritiku.
- **K osobě** nejbližší v čase. **Vztah:** držitel, který dům té osobě předal dědictvím nebo sňatkem (do 2 let), je
  **rodič** s jistotou střední; držitel, který dům od ní převzal dědictvím (do 2 let), **dítě** s jistotou střední;
  jinak **příbuzný** s odhadem.
- **Podle záznamu (agent):** koho záznam s rodinou spojuje (kmotr, svědek, nevěsta z domu), zapíše agent jako
  hypotézu s pramenem, vztahem a jistotou. Samotné stejné příjmení najde strom sám.
- **Hypotéza** má dvě varianty: A patří do rodiny osoby, B je jen obyvatel nebo držitel domu. Rozhoduje ji jen
  člověk; agent ne, ani když jinak hypotézy rozhodovat smí ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)).
- **Dovýzkum:** dům s neověřenými hypotézami dostane hned jeden úkol ověření („Rodina domu <dům>: lidé z jeho
  historie mimo strom“). Agent čte jen záznamy doby rodiny (křest nebo narození v domě, rodiče v zápisu, sňatek,
  úmrtí) a každou hypotézu zavře výsledkem: **jistota zvýšena** (záznam je spojuje), **jistota snížena** (nic je
  nespojuje), **vyvráceno** (záznam říká, že příbuzní nejsou). Bez výsledku u každé hypotézy úkol nezavře.
  Vyvrácenou hypotézu výzkum nechá otevřenou a navrhne ji zamítnout.
- **Slovo člověka:** propojení řádku s osobou stromu rozhodne hypotézu (vztah: A; „bez vztahu“: B). Dovýzkum jedné
  hypotézy jde na vršek fronty. **Najít rodinu** udělá totéž co strom po výzkumu domu i pro domy prozkoumané dřív,
  s dovýzkumem nebo bez něj; vynechá neprozkoumaný dům a dům, kde nic nenajde.
- **Hranice:**
  - nic nového do stromu: žádná osoba, rodina ani fakt; řádek s osobou propojí jen člověk, nebo výzkum u jisté
    shody ([S10.6.7](#S10.6.7));
  - dovýzkum ne u rozhodnuté ani opuštěné hypotézy a ne u řádku z posledních 100 let;
  - texty hypotéz jmenují osobu jménem a roky, nikdy číslem výzkumu; standardní GEDCOM hypotézy domu nenese;
  - doba dovýzkumu se odhaduje na 15 minut na dům, dokud ji výzkum nezměří; cenu ukazuje, jen když je změřená.
- **Ovládání:** aplikace: [S10.3.8](#S10.3.8). Terminál: `strom house family link <dům> --item <řádek> --person
  <osoba> [--relation sibling|parent|child|partner|relative|none]`, `strom house family check <hypotéza>
  [--in-turn]`, `strom house family find <dům…> [--without-check] [--preview] [--next]`. Agent: `strom house family
  add <dům> --item <řádek> --to <osoba> --relation … --basis record --certainty … --text "…" --source …`, `strom
  house family result <hypotéza> --outcome up|down|refuted --certainty … --text "…"`.
- **Platí od:** výzkum 1.45.0
- **Hlídá kód:** hledání podle příjmení, ±30 let, posledních 100 let bez hypotézy, úkol ověření na dům, výsledek
  u každé hypotézy, rozhodnutí jen člověkem. **Jen metodika:** které záznamy agent čte.

<!-- zdroj: research:6d9adcdb src/core/housefamily.ts findFamily (bez osoby a hypotézy, s roky, ne recentItem HOUSE_AGE 100, ± HOUSE_SPAN 30, surnameWords bez slov jména domu, surnamesOf rodné i po sňatku, sameFamilyName, foldText), relationOf (parent/child medium do 2 let, jinak relative guess), addFamilyHypothesis (varianty A/B), familyCheckTask (level verify), familyResult, familyLink, familyFind (house.family.unresearched, house.family.none), house.family.done, house.family.recent; src/core/houseauto.ts houseTaskDone → houseFamilyAfter; src/commands/house.ts house family add|result|link|check|find; houseEstimate perFamilyCheck · assets/method/house.md krok 3, „for house-family“ · research:7770f13a familyText, personLabel (bez P…) · research:6350b5f1 · cs.json house.family.* · strom help house family · dirigent:spec/145 T34 -->

<a id="S10.6.7"></a>
### S10.6.7 Lidé domu, kteří už ve stromu jsou

Než výzkum v domě hledá možnou rodinu ([S10.6.6](#S10.6.6)), propojí držitele a obyvatele, kteří jsou s jistotou
osobou ze stromu. Dělá to sám, bez agenta: když skončí úkol historie domu a při **Najít rodinu mimo strom**.

- **Jistá shoda** je jméno a příjmení a k nim jedno z toho:
  - manžel nebo manželka, které zápis u řádku jmenuje;
  - roky řádku uvnitř života osoby (tolerance 2 roky) a zároveň její údaj v tomto domě, nejvýš 30 let od let řádku.
    Osoba musí mít známé narození a příjmení jako své, ne jen po manželovi.
- **Jen jméno, obec a roky** nestačí, stejně by seděl i jmenovec. Výzkum takový řádek nepropojí a osobu jen nabídne
  v **Je to osoba ze stromu…** ([S10.3.10](#S10.3.10)).
- **Jen jediný možný:** když řádku odpovídají dva lidé, výzkum nepropojí nikoho; rozhodnout mezi nimi smí jen
  manžel/ka shodného jména i rodného příjmení.
- **Jiný manžel/ka propojení vylučuje:** osobu, jejíž známí manželé neodpovídají tomu, koho jmenuje zápis, výzkum
  nepropojí ani při údaji v tomto domě.
- **Bez manžela/ky výzkum nepropojí** řádek, který mluví o synovi nebo dceři, uvádí jiný rok úmrtí (rozdíl nad 2 roky),
  ani „st.“ a „ml.“ téhož domu k jedné osobě. „st.“ a „ml.“ samy shodě jména nebrání.
- **Nikdy nepropojí:** řádek z posledních zhruba 100 let, řádek více lidí nebo s nejistým čtením jména a řádek, jehož
  zápis sám nechává osobu ze stromu otevřenou.
- **Shoda jen v příjmení** propojení není; řádek zůstává možnou rodinou.
- **Co propojení změní:** řádek má osobu, jeho otevřená hypotéza se odloží bez rozhodnutí. Dovýzkum, který ještě
  nezačal a nemá co jiného ověřit, se zruší. K osobě se nic nezapíše.
- **Slovo člověka má přednost:** ruční propojení výzkum nezmění; řádek, u kterého člověk propojení zrušil nebo o jeho
  možné rodině rozhodl, už sám nepropojí. Vlastní propojení výzkumu smí člověk potvrdit nebo dát jiné osobě.
- **Historie domů z dřívějška** opraví `house-people`: propojí jen jisté shody podle stejných pravidel, zdarma a na
  slovo člověka. `strom fixes show house-people` vypíše všechny řádky s důvodem, `run` po potvrzení propojí, `undo`
  propojení opravy zruší a hypotézy otevře; co se mezitím změnilo, nechá. V archivu se nenabízí.
- **Ovládání:** aplikace: [S10.3.10](#S10.3.10). Terminál: `strom house family link <dům> --item <řádek> --person
  <osoba> --same` (řádek je tato osoba), `strom house family link <dům> --item <řádek> --unlink` (zrušit),
  `strom fixes show|run|undo house-people`.
- **Platí od:** výzkum 1.45.0
- **Hlídá kód:** celé pravidlo.

<!-- zdroj: research:7b24b313, 176cc69d, 33b5e001 src/core/housepeople.ts saidName (několik lidí, nejisté čtení → nic; open P…; st./ml.), judge (±2 roky, narození, own, child, died, near HOUSE_SPAN 30), sureOf (manžel/ka, nebo told + years + near; spouse „no“ vyloučen; jediný kandidát nebo jediný manžel/ka s rodným příjmením; jen obec → personCandidates), sureLinks (ne recentItem, ne unlinked, ne rozhodnutá hypotéza, st. × ml.), link (aside, úkol dropped), unlinkItem, applyHousePeople, undoHousePeople; src/core/houseauto.ts houseTaskDone → linkSure; src/core/housefamily.ts familyFind → linkSure; src/commands/house.ts link --same|--unlink; src/commands/fixchecks.ts HOUSE_PEOPLE (agentWork); src/commands/fixes.ts whole (show vypíše vše) · assets/terms/spouses.json · cs.json ui.fixes.house-people.* · CHANGELOG.cs.md 1.45.0 „Domy“ · dirigent:spec/145 T36 -->

<a id="S10.7"></a>
## S10.7 Podoba domu

Úkol domu zapíše vždy **krátkou podobu** domu (popis s jistotou a pramenem, případně obrázek), nebo jednou „podoba:
víc automaticky nejde – <proč>“. Pak řekne, jestli je o podobě co dohledat: **materiál k přečtení**, **obrázek
obce**, na kterém dům nejspíš je, **pramen v ruce**, který stavení popisuje, nebo **víc automaticky nejde**.

- **Úkol podoby** („Podoba domu <dům>“) následuje po úkolu domu jen tam, kde je co dohledat, a jen s Podobou domů
  zapnutou ([S10.5.1](#S10.5.1)). Agent v něm čte jen materiál, obrázek, pramen v ruce a starý letecký snímek u bodu
  domu; co jde jen ručně (např. panorama ulice), zapíše k ručnímu projití.
- **Obrázky obce** a **pomístní jména** zapisuje kostra obce jednou pro všechny domy obce; obrázky jen s volnou
  licencí, s licencí a autorem.
- **V aplikaci:** oddíl **Podoba domu** na stránce domu: popis s jistotou a původem, obrázky domu s licencí,
  **Obrázky obce**, **Pomístní jména** (to u tohoto domu první). Když se nic neví: „Jak dům vypadal, není známo.“,
  ruční postup a **Přiložit materiál…**. Stav **ve frontě: podoba domu**.
- **Materiál k hotovému domu** (se zapnutou Historií domů a Podobou domů) založí úkol podoby („k domu přibyl
  materiál po jeho rešerši“).
- **Ve výstupech:** podoba je i v uložené stránce domu, v kapitole **Domy** knihy a ve stránkách rodu; obrázky domu
  s licencí a obrázky obce podle nastavení **Fotky z webu ve výstupech**: vložené do souboru, načtené z webu, nebo
  jen popisek s odkazem ([S10.7.1](#S10.7.1)).
- **Hranice:**
  - úkol podoby po vyžádaném domu je také vyžádaný (neodkládá se), na vršek fronty ale nejde; od výzkumu 1.40.0
    jde podoba domu, který člověk poslal na vršek fronty ([S10.4](#S10.4)), na řadu hned po něm, na jeho místo;
  - s Podobou domů vypnutou zůstane jen krátká podoba;
  - **Přiložit materiál…** pod neznámou podobou jen v upravitelném stromu.
- **Ovládání:** aplikace: stránka domu → **Podoba domu**; terminál: `strom house show <dům>` (**Podoba**, **Další
  o podobě**, **Obrázky**, **Pomístní jména**), nastavení [S10.5.1](#S10.5.1).
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0
- **Hlídá kód:** úkol podoby jen kde je co dohledat, licence obrázků, jedno „víc automaticky nejde“.
- **Od aplikace 3.38.0:** v **Pomístních jménech** zůstávají jména u tohoto domu nahoře v řádcích s druhem
  a číslem; ostatní pomístní jména obce stojí pod „Pomístní jména obce (12)“ v jednom zalomeném řádku menším
  tlumeným písmem, oddělená „ · “ a bez druhu. Stejně v aplikaci, v uložené stránce i v tisku.

<!-- zdroj: app:63a3b803 src/house-page.ts (pomístní jména domu nahoře, ostatní jedním řádkem), strings.ts houses.page.lookTownFieldNames -->

<!-- zdroj: research:src/core/houseauto.ts houseTaskDone 334, createLookTask (asked bez top; 1.40.0 b6ca9b0b: queueAt next v místě historie, když historie byla vyžádaná jako další), houseTaskForMaterial 484 (house.look.material) · src/commands/house.ts look, look-check (--next material|picture|source|none, house.look.unknown), picture, field-name · cs.json ui.house.look, lookCheck, lookNext.*, pictures, fieldNames, house.look.what/why/done · assets/method/house.md house-look · app:src/house-page.ts sec.look, lookUnknown · strings.ts houses.st.queuedLook · commity research 8561e5b1, 202c0927, 9242429a, app 21584d89 · dirigent:spec/145 T1 · nález: úkol podoby vyžádaný, ale ne na vršek -->

<a id="S10.7.1"></a>
### S10.7.1 Fotky domu a obce ve výstupech

Uložená stránka domu ([S10.3.2](#S10.3.2)), kapitola **Domy** v knize a stránky domů ve stránkách rodu
([S10.10](#S10.10)) ukážou obrázky domu s volnou licencí a **Obrázky obce** ([S10.7](#S10.7)). Každý obrázek má
popisek: co ukazuje (u obrázku obce), autor, licence a odkaz na jeho adresu na webu.

- **Nastavení Fotky z webu ve výstupech** platí pro všechny tři výstupy jako výchozí a pamatuje si ho tento prohlížeč:
  - **Vložit do souboru** (výchozí): obrázky se při ukládání stáhnou a vloží do souboru, takže se ukážou i bez sítě,
    třeba v náhledu souboru v telefonu. Vložený obrázek má nejvýš 800 px na delší straně (JPEG, s průhledností PNG,
    nebo původní soubor, když je menší). Každá adresa se při jednom uložení stahuje jednou, nejvýš 10 s;
  - **Načíst z webu**: soubor obrázek při otevření načte z jeho adresy na webu, nad popiskem s odkazem;
  - **Jen odkaz**: jen popisek a odkaz.
- **Obrázek, který se stáhnout nepodaří** (bez sítě, chyba, web ho nevydá, déle než 10 s), zůstane v souboru jako
  obrázek z webu a načte se při otevření souboru; ukládání pokračuje bez dotazu. Popisek s autorem, licencí
  a odkazem zůstává u každého obrázku.
- **Kdy se vkládá:** při uložení souboru: **Uložit** v **Uložit stránku domu**, **Uložit jako HTML** a sdílení
  z okna knihy, soubor rodinných stránek (jeden soubor i sada ZIP). Okno knihy a tisk z něj načítají obrázky z webu.
- **Dialog Kniha a stránky** má přepínač **Fotky domů z webu**: zapnuto = **Vložit do souboru** (nebo **Načíst
  z webu**, když je to zvolené v Nastavení), vypnuto = **Jen odkaz**. Je to totéž nastavení: přepnutí v dialogu
  změní i Nastavení. Ukáže se jen, když dům výběru má obrázek:
  - kniha: v **Části knihy** pod **Poloha a mapa domů**, jen s částí **Domy**;
  - stránky rodu: u volby **Domy**, jen s **V rodinných stránkách, propojené s osobami**.
- **Dialog Uložit stránku domu** má přepínač **Fotky domů z webu** vždy: „Při ukládání se vloží do souboru; fotka,
  kterou se stáhnout nepodaří, se načte z webu při otevření souboru.“ (s **Načíst z webu** v Nastavení „Načtou se
  při otevření souboru; bez internetu zůstane popisek s odkazem.“). Každé otevření začne z Nastavení; volba platí
  jen pro tento soubor a Nastavení nemění ([S10.3.2](#S10.3.2)). Během stahování ukazuje tlačítko **Ukládá se…**.
- **Bez sítě** obrázek z webu v souboru nezabere místo a zůstane popisek s odkazem.
- **Hranice:**
  - volba uložená dřív jako **Načíst z webu** zůstane **Načíst z webu**;
  - dar ([A7.9](A7-book-pages-and-export.md#A7.9)) bere výsledky domů od výzkumu přes most a fotky domů z webu
    podle tohoto Nastavení, i **Vložit do souboru** ([S10.10](#S10.10)); od aplikace 3.35.0 s **Bez fotek** žádné
    obrázky domů ani obcí;
  - obrázek domu jen s licencí; obrázek domu i obce jen s adresou `http` nebo `https`;
  - kniha dá každý obrázek jednou: obrázek obce, který už stojí u dřívějšího domu kapitoly, se neopakuje;
  - soubor nenačítá skripty, písma ani rámce zvenku; obrázek se načítá i stahuje bez údaje, odkud se otevírá, a bez
    přihlašovacích údajů;
  - v okně aplikace se obrázky načítají vždy, nastavení platí jen pro soubory.
- **Ovládání:** aplikace: **Nastavení → Data a soukromí → Fotky z webu ve výstupech** (**Vložit do souboru** /
  **Načíst z webu** / **Jen odkaz**); dialog **Kniha a stránky** → **Fotky domů z webu**; **Uložit stránku domu** → **Fotky domů z webu**.
- **Platí od:** aplikace 3.33.0

<!-- zdroj Vložit do souboru: app:cec37037 src/web-pictures.ts (WEB_PICTURE_TIMEOUT_MS 10 s, WEB_PICTURE_EDGE_PX 800, WEB_PICTURE_PARALLEL 4, JPEG / PNG s průhledností / vlastní bajty, cache na jedno uložení, referrerPolicy no-referrer, credentials omit, nepřišlý obrázek zůstane <img> z webu; Commons přes API origin=*) · src/settings.ts getOutputWebPhotos (undefined → embed, true → load, false → link), setOutputWebPhotos (přepínač: zapnuto embed, kromě load), isOutputWebPhotosEmbed · src/ui/house-page-ui.ts (fileHintEmbed / fileHint podle Nastavení, runBusy busy.saving) · src/ui/book-ui.ts saveOrShareBook (jen soubor z okna knihy) · src/ui/family-pages-ui.ts buildPagesFile webPictureEmbedder (jeden soubor i ZIP) · src/gift-package.ts bez embed (houseResearch null) · index.html output-web-photos embed · strings.ts outputWebPhotos.embed, settingHint, fileHintEmbed, bookSwitchHint · CHANGELOG.cs.md 3.33.0 Domy · dirigent:spec/145 T8 -->

<!-- zdroj: app:51223455 src/ui/house-page-ui.ts showHouseSaveDialog house-photos (outputWebPhotos.bookSwitch, fileHint, z isOutputWebPhotos, HouseSaveChoice.webPhotos) · app:45d99711 src/settings.ts isOutputWebPhotos (výchozí true), setOutputWebPhotos · index.html output-web-photos-setting (settings.groupData) · src/ui/misc.ts output-web-photos · src/house-page.ts housePicturesOf, webPictures (c.app vždy), pictureImg (alt "", referrerpolicy no-referrer, bez onerror), look.images jen s license, town.pictures safeHttpUrl · src/book-houses.ts picturesHtml (seen: obrázek jednou za kapitolu, P.lookPictures) · src/ui/book-ui.ts book-house-photos (kniha: avail.houses && parts.houses && housePicturesOf; stránky: houses === 'pages'), data-switch webPhotos → SettingsManager · strings.ts outputWebPhotos.setting, load, link, settingHint, bookSwitch, bookSwitchHint; book.dialogTitle, dlg.parts, dlg.houseMaps · dirigent:spec/145 T8, prace/1128-app-dum-export-navrh-fotky -->

<a id="S10.7.2"></a>
### S10.7.2 Obrázek domu ve výzkumu: `strom house add look-picture`, `strom house picture`

Obrázek, který ukazuje dům sám, si výzkum uloží do materiálů domu, s autorem, licencí a odkazem na zdroj. Obrázek, na
kterém je dům mezi jinými (náves, ulice), zůstane jen odkazem.

- **Převzetí:** strom soubor stáhne sám: jeden požadavek v tempu webu, podle jeho robots.txt, jen https, jen obrázek
  (JPEG, PNG, WebP, GIF, TIFF), nejvýš 25 MB; kde zdroj nabízí menší verzi, vezme ji (asi 1920 px; kde web nabízí jen své pevné šířky, nejbližší
  z nich). Uloží ho jako
  fotku domu a obrázek jeho podoby. Licence a autor se zapíšou, jak je zdroj uvádí; o převzetí nerozhodují. Stejná
  stránka znovu obrázek nahradí, nikdy dva.
- **Úkol podoby** ([S10.7](#S10.7)) převezme obrázek domu sám.
- **Dřív nalezené obrázky** převezme `strom house picture` na slovo člověka: úkol podoby, který jen převezme obrázky,
  jde ve frontě první. Výzkum odmítne dům bez adresy obrázku domu a dům, jehož obrázek už je převzatý.
- **V aplikaci:** **Převzít obrázek domu** v oddílu **Podoba domu** a v **⋯** stránky domu; stav „Převzetí obrázku ve
  frontě.“ nebo „Převzetí obrázku běží.“. Z uloženého obrázku vznikne portrét domu ([S10.3.5](#S10.3.5)).
  **Převzít obrázek domu** zůstane i po kontrole podoby, která skončila „víc automaticky nejde“.
- **Ovládání:** terminál: `strom house add look-picture <dům> --url <stránka> --file <soubor> --credit … --license …`
  (`--overview`: jen odkaz), `strom house picture <dům> [--yes]`.
- **Platí od:** výzkum 1.44.0 (aplikace 3.39.0)

<!-- zdroj: strom help house add look-picture, strom help house picture · research:4bb83f65 CHANGELOG.cs.md 1.44.0 „Obrázek domu“ · app:e6b1954a, a6078140 strings.ts houses.portrait.take, takeQueued, takeRunning, notTaken · dirigent:spec/145 T14 -->

<a id="S10.7.3"></a>
### S10.7.3 Hledání obrázku domu: `strom house candidates`, `strom house add look-map`

Obrázek domu hledá úkol podoby ([S10.7](#S10.7)) i úkol, který hledá jen obrázek („Dohledání obrázku domu <dům>“,
[S10.3.6](#S10.3.6)). Otevřené služby se ptá strom sám (`strom house candidates`), nikdy webové nástroje agenta;
agent jen vybere a převezme.

| Krok | Co strom prohledá |
|---|---|
| 1 | Wikimedia Commons: volné obrázky do 150 m od bodu domu a z kategorie obce, které jmenují číslo domu |
| 2 | Wikidata: položky blízko bodu (300 m, s bodem obce 1500 m) s obrázkem: památka, kostel, mlýn |
| 3 | staré volné obrázky obce: grafika a pohlednice v Krameriu Moravské zemské knihovny; jen v Česku, pro obec jednou za měsíc |
| 4 | pohled z mapy: zda jde u domu vyříznout ortofoto (`strom house add look-map`) |

- **Kandidáti:** nejdřív ti s číslem domu, pak nejbližší. U každého stránka, adresa souboru (zmenšeného na 1920 px,
  kde je větší), licence a autor, jak je zdroj uvádí, a zda je licence volná.
- **Tempo:** dotazy jdou jeden po druhém v tempu služby (nejméně 2 s, podle robots.txt a pravidel služby); Wikimedia
  Commons a Wikidata jen přes jejich API, jak to jejich pravidla pro roboty dovolují. Přetíženou službu strom chvíli
  počká, pak řekne, že je přetížená.
- **Bod:** bod, který přišel s požadavkem, jinak bod domu se známou polohou ([S10.6.3](#S10.6.3)). Dům bez známé
  polohy: kroky 1–4 odpadnou a strom hledá jen podle ulice a čísla, v kategorii obce a hledáním ulice, čísla
  a názvu obce na Wikimedia Commons; bere jen obrázky, které jmenují obojí. Nikdy nic u bodu obce.
- **Výběr:** agent převezme obrázek, který jistě ukazuje tento dům (číslo v názvu nebo v kategorii, nejbližší, co
  říká podoba), přes `strom house add look-picture` ([S10.7.2](#S10.7.2)).
- **Pohled z mapy:** když dům žádný obrázek neukazuje, strom vyřízne dnešní ortofoto ČÚZK u bodu domu: 120 × 90 m
  v terénu, 1024 × 768 px, jeden požadavek. Uloží ho jako materiál domu a obrázek podoby druhu mapa, s popiskem
  „ČÚZK – on-line“ a licencí CC BY 4.0. Nový výřez starý nahradí, nikdy dva. Nikdy místo obrázku samotného domu.
- **Konec úkolu:** obrázek převzatý, pohled z mapy, nebo kontrola podoby „víc automaticky nejde“ s tím, co agent
  prošel. Pak aplikace ukáže **Portrét nenalezen** ([S10.3.6](#S10.3.6)). Úkol, který hledá jen obrázek, nedělá nic
  jiného; krátkou podobu zapíše jen tam, kde žádná není.
- **Pouliční panorama** (Street View, Mapy.com) nevezme žádný nástroj; snímek z něj je ruční úkol člověka
  ([S10.3.6](#S10.3.6)).
- **Hranice:**
  - pohled z mapy jen u domu, jehož bod dal člověk nebo ho výzkum má aspoň se střední jistotou, a jen v oblasti
    služby; odhadnutý bod by ukázal dům souseda;
  - `strom house picture --find`: nejvýš 100 domů najednou, na začátek fronty v zadaném pořadí; dům s převzatým
    obrázkem přeskočí (pohled z mapy se nepočítá); v terminálu se zeptá, bez terminálu je potřeba `--yes`;
  - obrázek bez volné licence jen se zapnutým nastavením [S10.7.4](#S10.7.4).
- **Hlídá kód:** dotazy na služby, tempo, kandidáti, výřez mapy a jeho podmínky. **Jen metodika:** výběr kandidáta.
- **Ovládání:** terminál: `strom house candidates <dům>`, `strom house add look-map <dům>`,
  `strom house picture <dům…> --find [--town <obec>] [--points <json>]`; aplikace [S10.3.6](#S10.3.6).
- **Platí od:** výzkum 1.44.0

<!-- zdroj: research:e859671f src/core/housefind.ts (COMMONS_RADIUS_M 150, WIKIDATA_RADIUS_M 300, WIKIDATA_TOWN_RADIUS_M 1500, THUMB_WIDTH 1920, Kramerius jednou za měsíc pro obec, kroky 1–4, bod pro výřez: člověk nebo jistota medium/high), assets/housesources.json (cz: old-pictures Kramerius MZK, ortho-cut), assets/maplayers.json attribution „ČÚZK – on-line“, assets/archives.json automatedUse Commons a Wikidata · src/core/houseauto.ts recordPictureSearch (pictureSearch found/text) · assets/method/house.md „Looking for a picture of the house“ · cs.json house.look.find.what/why/done · strom help house candidates, house add look-map, house picture (--find, --town, max 100, has) · dirigent:spec/145 T15 rozhodnutí 14. 12. (N1 API Wikimedie, 1 dotaz, 2 s) -->

<a id="S10.7.4"></a>
### S10.7.4 Obrázky pro soukromé použití

Nastavení výzkumu **Obrázky bez volné licence pro soukromé použití** (`houses.privatePictures`, výchozí vypnuto).
Zapnuté dovolí agentovi převzít obrázek domu odkudkoli z webu i bez známé licence (`strom house add look-picture
--private`); obrázek se označí jako soukromý. Weby, které automatické nástroje odmítají, zůstanou stranou: jen odkaz.

- **Označení:** popisek „<autor> · licence neznámá · soukromé použití“ v aplikaci, v knize a v uložené stránce domu,
  vždy se zdrojem.
- **Výstupy pro druhé:** **Poslat rodině**, **Darovat rodokmen** a stránky rodu (**Kniha a stránky**) nesou takový
  obrázek jen jako odkaz: „Obrázek jen pro soukromé použití · Zdroj: <web> ↗“; ze souboru vypadne portrét i fotka, ze
  které je vyříznutý, zdroj zůstane. Přepínač **I soukromé obrázky** („Obrázky bez známé licence jdou standardně jen
  jako odkaz.“) je jen u stromu s takovým obrázkem; výchozí vypnuto, volba se nepamatuje.
- **Snímek z panoramatu** vložený člověkem ([S10.3.6](#S10.3.6)) je také obrázek pro soukromé použití.
- **V aplikaci:** **Výzkum u stromu › Prameny** pod **Historie domů**: **Pro soukromé použití: i obrázky bez volné
  licence** („Takové obrázky se označí; výstupy pro druhé je nesou jen jako odkaz.“). Zapíše se hned přes most; když
  výzkum odmítne, pod řádkem stojí proč („Nastavení se nepodařilo změnit.“).
- **V terminálu:** před zapnutím se zeptá („Převzít v tomto výzkumu i obrázky domů bez volné licence? …“).
- **Hranice:**
  - zapnout smí jen člověk: v terminálu, v okně systému, které agent nevidí, nebo v aplikaci; agent nikdy. Vypnout
    smí kdokoli. Nastavení se čte jen ze souborů nastavení, ne z proměnné ani z přepínače příkazu;
  - řádek v aplikaci jen s výzkumem, který nastavení zná, a ne na spárovaném zařízení (je to nastavení počítače); bez
    spojení s mostem je neaktivní.
- **Hlídá kód:** zapnutí jen člověkem, označení a odkaz místo obrázku ve výstupech pro druhé.
- **Ovládání:** aplikace: **Výzkum → Další → Výzkum u tohoto stromu… → Prameny**; terminál:
  `strom config set houses.privatePictures on|off [--for-tree]`.
- **Platí od:** výzkum 1.44.0, aplikace 3.39.0
- **Od aplikace 3.44.0:** soukromý portrét se netiskne ani v knize rodu; místo něj je v ní pohled shora, nebo nic.
  Soukromý pohled shora nejde do žádného výstupu.

<!-- zdroj 3.44.0: app:89827f6a0 -->
<!-- zdroj: research:e859671f src/core/config.ts houses.privatePictures (choice off|on, tree, env „“: jen soubory), privatePictures() · src/commands/setup.ts privatePicturesDecision (requireHuman, STROM_FOR_APP bez agenta, vypnout kdokoli; ui.consent.pictures(.tree)) · cs.json log.setting.name.houses.privatePictures, ui.consent.pictures.tree · assets/method/house.md (--private, web, který automatické nástroje odmítá: jen odkaz) · app:849ade8b src/ui/research-tree-settings-ui.ts researchPrivatePicturesHtml (settings.privatePictures, ne researchDeviceState, pod Historií domů, !up disabled), setResearchPrivatePictures (privateSettingErr, held, locked) · src/privacy.ts applyPrivatePictures (portrait i photo pryč, portraitSource zůstane) · src/house-page.ts privatePortraitLinkHtml, pictureCredit · src/ui/share-ui.ts (share-private, při každém otevření vypnuto), src/ui/gift-tree-ui.ts, src/ui/book-ui.ts (jen pages, volba souboru, nepamatuje se), houses.ts treeHasPrivatePictures · strings.ts houses.portrait.privateSetting*, privateOut*, privateOnlyLink, privateUse -->

<a id="S10.8"></a>
## S10.8 Vlastní rešerše a materiál k domu

Vlastní rešerši domu (poznámky, výpisy, odkazy) jde dát výzkumu. Text se uloží beze změny jako materiál
„vlastní rešerše“ a úkol převzetí ho zapíše do domu bez nového hledání.

- **Co bere:** `.md`, `.markdown`, `.txt`, soubor nebo složku. Dům pozná z prvního nadpisu, jinak z názvu souboru;
  dvě čísla jsou dva domy. Stejný soubor podruhé: „už převzato“.
- **Nejasné** (obec není místem výzkumu, víc míst téhož jména, dům ve stromu není) se zeptá v terminálu
  („Který dům?“, **přidat dům …**, **soubor nepřevzít**); nic nehádá.
- **Odkazy v textu** se označí jako prošlé; odkazy v oddílu s nadpisem „ručně“ nebo „badatelna“ zůstanou k ručnímu
  projití.
- **Úkol převzetí** („Převzít rešerši domu <dům>“): jeden na dům, další soubor se přidá. Agent nic nehledá, jistotu
  dá, jak ji dává text (nikdy vyšší), přečíslování jen jako návrh. Údaje s pramenem na webu přečte až úkol domu
  ([S10.6.2](#S10.6.2)). Stav domu **rešerše čeká na převzetí**.
- **Materiál k domu** (soubor nebo vzpomínka): **Přiložit materiál…**. Pamětník jménem jen se souhlasem. Se zapnutou
  Historií domů založí úkol domu (u hotového domu úkol podoby, [S10.7](#S10.7)); s vypnutou se jen uloží.
- **Soubor, který výzkum už má:** dávka z domu ho do výzkumu znovu neposílá. Po uzavření dávky ho aplikace připojí
  k domu sama, po nejvýš 500 souborech. Když dům soubory nepřijme, konec dávky to řekne: „Co už výzkum měl, není
  připojeno k domu <dům>: <důvod>“. Dávka, ve které nic nového není, končí „Už v Materiálech“ s titulkem souboru
  a „Připojen k domu <dům>.“ ([A3.5](A3-evidence-in-the-app.md#A3.5)).
- **Soubor z Materiálů:** soubor výzkumu jde k domu připojit i v okně **Materiály**: **Připojit k…** → **Dům**
  ([A3.5.4](A3-evidence-in-the-app.md#A3.5.4)). Pak je v **Materiály domu** u domu v okně **Domy** a v **Kde je
  použit** u souboru ([A3.5.3](A3-evidence-in-the-app.md#A3.5.3)).
- **Z domu do Materiálů:** **Ukázat v Materiálech ›** vedle **Materiály domu** na stránce domu otevře okno
  **Materiály** s filtrem **Dům** na tom domě ([A3.5.1](A3-evidence-in-the-app.md#A3.5.1)); jen v aplikaci, s
  výzkumem, který říká, ke kterým domům soubor patří.
- **Hranice:**
  - `.html`, `.htm` a soubory v podsložkách nebere, jen je vypíše;
  - úkol převzetí se při vypnuté Historii domů neodkládá;
  - agent bez terminálu nejasný soubor nepřevezme, vrátí příkazy k doplnění;
  - přílohy (obrázky, data map) jen s volnou licencí.
- **Ovládání:** aplikace: ⋯ u domu → **Převzít rešerši ze souboru…** (otevře terminál), **Přiložit materiál…**;
  okno **Materiály** → **Připojit k…** → **Dům**; terminál: `strom house import <soubor|složka> [--house <soubor>=<dům>] [--skip <soubor>]`,
  `strom house add material <dům> --input I…` nebo `--memory "<text>"`.
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0
- **Hlídá kód:** dotaz na nejasné, souhlas pamětníka, úkol převzetí. **Jen metodika:** jistota z textu, licence
  příloh.

<!-- zdroj: research:src/commands/house.ts import 927, material 809–830 · src/core/houseimport.ts · assets/terms/houses.json (ručně, badatelna) · cs.json ui.house.import.*, house.takeover(.why), ui.link.what.house.import · src/core/houseauto.ts houseTaskForMaterial (top false) · assets/method/house.md house-takeover · app:strings.ts houses.st.takeover, takeoverNote · commity 5703ae19, 4a6869fd, f766c63f · nálezy: materiál k domu nejde na vršek (komentář × kód), licence materiálu jen metodika · 1128: app:fc290355 src/ui/batch-ui.ts noteHad (media/known, PUT /media, batch/done known, zip known), batchHadToHouse (POST /houses/material po 500, house.material, hadHouseFailed), batchNothingNew, batchHadHtml · strings.ts batch.hadTitle, hadOne, hadHouse, hadHouseFailed · app:7389ceb2 src/ui/material-attach-ui.ts (záložka Dům) · src/ui/house-material-ui.ts renderHouseMaterialsHtml (houses.materials) · app:f527db12 src/ui/material-uses-ui.ts materialHouseRow · 145 T9: app:dd4b37f4 src/ui/house-page-ui.ts, src/house-page.ts showInMaterials, src/ui/materials-window.ts (okno na domě) -->

<a id="S10.9"></a>
## S10.9 Probrat dům s agentem

**Probrat s agentem** otevře rozhovor s agentem o jednom domě. Agent si napřed načte dům, kostru obce, metodiku
domu a seznam pramenů; zapisuje jen to, co zjistí, s pramenem, a navazující úkol založí, jen když o něj člověk řekne.

- Před startem se terminál zeptá: „rozhovor s agentem (<agent>) o domě <dům>: co zjistí, zapíše k domu.“
  a řekne, že agent pracuje na předplatné nebo kredit AI.
- **Hranice:**
  - jen s výzkumem, kde agent pracuje: ne v Archivu Stromu, u výzkumu, který čeká na agenta, ani u ukázky
    ([S9.4](S9-trying-the-sample.md#S9.4));
  - dům musí mít záznam nebo lidi stromu.
- **Ovládání:** aplikace: ⋯ u domu v okně **Domy** a ⋯ stránky domu → **Probrat s agentem** (značka **AI +
  terminál**); terminál: `strom chat --house <dům>`.
- **Platí od:** aplikace 3.33.0, výzkum 1.38.0

<!-- zdroj: app:src/ui/house-material-ui.ts houseChatPossible, houseChatLink (do=chat) · strings.ts houses.discuss · commit 955323be · research:src/core/links.ts 525–546 (chat bez with), src/cli/menu-links.ts houseChat, src/commands/start.ts 165–235 (strom chat --house, ui.chat.house.say) · cs.json ui.link.what.chat.house, ui.link.cost · src/core/live.ts AGENT_FEATURES house.chat, forDemo · commity 8561e5b1, 9242429a · dirigent:spec/145 T2 · nález N5: ve stromu jen ke čtení akce zůstává, když ji výzkum dovolí -->

<a id="S10.10"></a>
## S10.10 Domy v knize a ve stránkách

- **Kniha domu:** výběr **Dům** („rodina domu přes generace“) dá knihu o jednom domě: všichni se zápisem v domě,
  podle narození, s rodinami („Rodina domu přes generace: N osob z let …–…, s manžely a dětmi narozenými v domě.“).
  Výchozí je dům osoby v centru, jinak dům s historií s nejvíc lidmi; **Vybrat dům** nabídne **Domy s historií**
  a **Další domy**. Volba **Posledních 100 let jen jménem** (výchozí zapnutá): lidé posledních zhruba 100 let jen
  jménem a rolí, bez dat. Ze stránky domu **Otevřít v knize…** otevře knihu na tomto domě.
- **Kapitola Domy** v knize: domy lidí knihy s historií ([S10.1](#S10.1)) nebo s hotovou historií z výzkumu; u domu
  vyprávění ([S10.14.2](#S10.14.2)), jméno, podoba s obrázky domu a obce ([S10.7.1](#S10.7.1)), čísla v čase,
  časová osa, držitelé, obyvatelé, pozoruhodnosti, poloha ([S10.3.4](#S10.3.4)) a prameny jako číslované poznámky.
  Výchozí zapnutá, jen když má strom aspoň jeden dům s hotovou historií. **Rejstřík domů** jen s kapitolou Domy.
- **Stránky rodu a stránky stromu** ([A7.5](A7-book-pages-and-export.md#A7.5)): volba **Domy**: **V rodinných
  stránkách, propojené s osobami** (výchozí; domy s historií s obdobím a generacemi, **Rejstřík domů** za obcemi
  a stránka každého domu), **Jen zmínka o domě bez jeho stránek**, **Bez domů**. Nabídne se, když lidé výběru žili
  v domě s historií. Časová osa rodu má čip **Domy ⌂** ([S10.11](#S10.11)).
- **Hranice:**
  - kniha i stránky uvedou polohu s přepínačem **Poloha a mapa domů** u každého domu, jehož poloha není skrytá ručně
    ([S10.3.4](#S10.3.4)); citlivé události a události výzkumu posledních zhruba 100 let vynechají
    ([S10.3.2](#S10.3.2)), kniha pak u domu napíše „Události po roce <rok> se v knize neuvádějí.“;
  - stránky nedávají o domech nic z posledních zhruba 100 let, kromě vyprávění o domě a polohy;
  - vyprávění se žijící osobou kniha i stránky vynechají jen s vypnutým **Vyprávění o domech se žijícími osobami**
    ([S10.14.2](#S10.14.2));
  - stránky berou domy s historií podle prahu ([S10.1](#S10.1)), kniha i domy s hotovou historií z výzkumu;
  - výběr **Dům** jen ve stromu s domem s číslem a jen pro knihu; dar ([A7.9](A7-book-pages-and-export.md#A7.9))
    ani obrázek ho nemají;
  - stránky a kniha v daru berou domy podle zapamatované volby knihy a stránek a s mostem k výzkumu i výsledky domů
    od výzkumu (podoba, obrázky, fotky z webu, [S10.7.1](#S10.7.1)); polohu a mapu domů dají podle přepínače daru
    **Poloha a mapa domů**, ne podle volby knihy ([S10.3.4](#S10.3.4));
  - od aplikace 3.35.0 má kniha v daru bez zapamatované volby kapitolu **Domy** a **Rejstřík domů** jako dialog knihy:
    zapnuté, když výzkum dokončil historii některého domu balíčku. Vyprávění o domech řídí přepínač daru
    ([S10.14.2](#S10.14.2)).
- **Ovládání:** aplikace: export **Kniha rodu** → **Dům**, část **Domy**, **Rejstřík domů**, **Poloha a mapa
  domů**, **Fotky domů z webu**, **Vyprávění o domech se žijícími osobami**; stránky rodu a stránky stromu →
  **Domy**, **Poloha a mapa domů**, **Fotky domů z webu**, **Vyprávění o domech se žijícími osobami**;
  **Darovat rodokmen** → **Poloha a mapa domů**, **Vyprávění o domech se žijícími osobami**, **Nastavení knihy…**,
  **Nastavení stránek…**.
- **Platí od:** aplikace 3.33.0
- **Od aplikace 3.40.0:** rodinné stránky se stránkami domů mají pod **Rejstříkem domů** stránku **Galerie domů**
  s týmiž domy a obrázky ([S10.2.3](#S10.2.3)).
- **Od aplikace 3.40.0:** držitelé a obyvatelé jdou v knize podle let ([S10.3](#S10.3)); jméno mimo strom je kurzívou
  a u domu s takovým jménem stojí pod jeho první tabulkou lidí jednou „Jména kurzívou nejsou v rodokmenu.“ Možnou rodinu
  ani okno zkoumaného období kniha nemá ([S10.3.2](#S10.3.2)).

<!-- zdroj 3.40.0: app:b3ad421c src/book-houses.ts who (kurzíva bez osoby), outside (u každého domu: book.housesOutside pod tabulkou držitelů, jinak obyvatel) · app:e4345dcd houseHoldersChronological -->
<!-- zdroj: app:src/book-options.ts (book.dlg.kind.house, kindHint.house, chooseHouse, housesHistory, housesOther, dlg.houseScope, houseRecent, bookHouseRecent, parts.houses, parts.houseIndex, bookHouseDefaults, unavailable.houses, unavailable.houseIndexChapter, unavailable.houseIndex), src/book-houses.ts, src/book.ts houseOutputFilter, book.houseIndexProtected, src/lineage.ts case 'house' · src/family-pages.ts 709 outputHouses (overThreshold), src/ui/book-ui.ts 521 familyPages.housesRow, housesOpt.pages/mention/none · page.openInBook · commity 26a28e96, ffc93153, a9f8f9cd, d7db62b4, 5b4d880a, 230afefd, f5b46c5b, 8d93f0d5 · dirigent:spec/145 T6 · T3 poloha v knize: app:438de916 (book.houseChapterProtected) · T4 vyprávění v knize: app:d7f65e13 src/book-houses.ts · T8 koncept a fotky: app:45d99711 src/book-houses.ts picturesHtml, src/book.ts webPhotos, src/family-pages.ts webPhotos · nález N10 (výstupy podle prahu × kniha i s hotovou historií) · 1128: app:28099151 src/book.ts houseStoryForOutput (houseStoriesLiving), src/family-pages-html.ts setStoryHouses, src/ui/book-ui.ts book-house-stories · T10: app:51223455 src/ui/book-ui.ts book-house-maps (outputHouseLocation.housesSwitch; kniha bookHouseMapsState, stránky housesWithLocation), src/house-privacy.ts houseOutputFilter (locationBy manual|output), book.houseChapterProtected · app:6ec8204e src/gift-package.ts (env.pages, env.book z paměti knihy, houseMaps: settings.houseLocations), src/ui/gift-tree-ui.ts giftHouseShots (houseResearch () => null) · 3.33.0: app:a2df1910 src/gift-package.ts houseResearch (most, loadBookHouseResearch), houseShots s výsledky výzkumu (houseOutputFilter: user.location, jinak research.location), webPhotos a embedWeb podle Nastavení, houseStoriesLiving false · 3.35.0: app:d51df223 src/gift-package.ts (settings.photos: bez webových obrázků a výřezů; houseStoriesLiving z GiftSettings; kniha bookHouseDefaults finishedHouses), src/ui/gift-tree-ui.ts gift-house-stories (treeHasHouses, pages nebo book), pagesSettings, src/gift-memory.ts, src/__tests__/gift-houses-outputs.test.ts · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T8 -->

<a id="S10.11"></a>
## S10.11 Domy jinde v aplikaci

| Kde | Co |
|---|---|
| stránka osoby | adresa události v domě je odkaz na dům; v **Místech** řádek **Domy** s „Dům <číslo> ›“ a roky osoby v domě |
| editor osoby | od aplikace 3.35.0 za řádkem **Rod** dům, kde osoba žila naposledy, „+N“ a ostatní domy v nabídce ⋯ ([A4.2](A4-surnames-and-families.md#A4.2)) |
| časová osa | bublina události jmenuje dům |
| časová osa rodu | čip **Domy ⌂**: přiženění a přivdání, odchod z domu, poslední v domě |
| mapa | vrstva **Domy rodu** (výchozí zapnutá, jen když má nějaký dům bod); dům blíž než 30 px k bodu obce zůstane v obci, dokud se mapa nepřiblíží; v migraci domy nejsou |
| okno **Místa** | u obce **Domy rodu** se seznamem; **Domy obce ›**; položka **Historie domu <číslo>** |
| Tabulka | sloupec **Dům** (dům narození nebo události, odkaz na stránku, starší číslo v závorce); u svazků **Dům sňatku**; čipy **S domem s historií** a **Bez domu** ([A6.7.2](A6-views.md#A6.7.2), [A6.7.6](A6-views.md#A6.7.6)); řádky **Domy** v aplikaci novější než 3.41.0 ([A6.7](A6-views.md#A6.7)) |
| seznamy osob | podmínky **Žil(a) v domě**, **Má dům**, **Žil(a) v domě s historií** a **Přiženil(a) se / přivdala se do domu** (i v letech), podle narození, sňatku, sčítání, bydliště a úmrtí ([A11.2.5](A11-lists-of-people.md#A11.2.5)) |
| Statistiky | téma **Domy** **Po domech** (s **Období**, **Dům ›**) nebo **Po obcích** (**Domy obce ›**); nejdéle jedna rodina, přiženění a přivdání ([A13.6](A13-tree-statistics.md#A13.6)) |
| **Přehled stromu** | **Zajímavosti** začínají blokem **Domy** (s historií, nejdéle jedna rodina, [A13.6](A13-tree-statistics.md#A13.6)); detail rodu má údaj **Domy** s hlavním domem rodu ([A4.1](A4-surnames-and-families.md#A4.1)) |
| **Kvalita dat** | kontroly domů ve **Zkontrolovat strom…** ([A5.8](A5-tree-check.md#A5.8)) |
| **Co ví výzkum** | pruh **Domy** s držiteli, obyvateli a podobou, i v samostatném okně Přehledu ([S3.7.2](S3-what-the-research-knows.md#S3.7.2)) |
| hledání | skupina **Domy** nad osobami (nejvýš 5); u osoby nalezené číslem domu **Dům ›** |
| fronta a **Čeká na vyřízení** | úkoly **Historie domu <číslo>, <obec>**, **Převzít rešerši domu <číslo>**, **Kostra obce <obec> pro domy**; **Stránka domu ›**; otázka domu s „Dům <číslo> ›“; nová verze vyprávění „Vyprávění o domě <číslo> čeká na schválení“ ([S10.14](#S10.14)) |
| okno **Materiály** | **Připojit k…** → **Dům** připojí soubor výzkumu k domu ([A3.5.4](A3-evidence-in-the-app.md#A3.5.4)); **Kde je použit** má řádek **Dům** s odkazem na stránku domu ([A3.5.3](A3-evidence-in-the-app.md#A3.5.3)); filtr **Dům** a na stránce domu **Ukázat v Materiálech ›** ([A3.5.1](A3-evidence-in-the-app.md#A3.5.1)) |
| vyprávění osoby | v aplikaci odkaz **Dům <číslo> ›** na dům se schváleným vyprávěním (aplikace novější než 3.41.0: i s návrhem) ([S10.14](#S10.14)); v knize a ve stránkách rodu i na koncept ([S10.14.2](#S10.14.2)) |
| GEDCOM | záznam `_HOUSE` jen pro dům se jménem nebo spojený (obec, čísla s datem, jméno, „tentýž dům“); oddělení, poloha, ruční skrytí polohy a odkryté události jen v JSON (od aplikace 3.37.0 i v GEDCOM, [S10.15](#S10.15)); vyprávění o domě GEDCOM nenese |

- **Výzkum a `_HOUSE`:** `strom sync` čte domy z GEDCOM aplikace jako slovo člověka: jméno, chybějící číslo
  a „tentýž dům“. Nic neubírá; obec, která není místem výzkumu, jen ohlásí. Výzkum `_HOUSE` do souboru nepíše; od
  výzkumu 1.42.0 ho píše do souboru pro aplikaci a čte i oddělení, polohu, skrytí a odkryté události
  ([S10.15](#S10.15)).
- **Seznam domů výzkumu:** řádek domu v `GET /houses` a `strom house list --json` má v `summary` i `located` (výzkum
  dal domu polohu, i potvrzený bod člověka) a `look` (podoba domu je známá); funkce mostu `house.located`
  a `house.lookKnown`. Aplikace z nich bere „podoba známá“ ([S3.7.2](S3-what-the-research-knows.md#S3.7.2)) a dům
  s historií bez polohy v kontrole stromu; u staršího výzkumu bez nich se to neví.
- **Platí od:** aplikace 3.33.0, výzkum 1.38.0

<!-- zdroj: app:src/person-page.ts, src/person-houses.ts (integration.ppHouses, 4bb8b52e) · src/rod-timeline.ts, src/house-events.ts (integration.chip, f5b46c5b) · src/map-houses.ts, src/ui/map-houses-ui.ts (houses.mapLayer, 30 px, mapMigOff; 20f6ef91, 31130150, cef1ed0f) · src/ui/house-request-ui.ts familyHouses.* (fa5df8fb) · Tabulka integration.tableCol (fc7aced0) · ruleLivedIn, ruleYears (9cfd8ef1) · src/ui/tree-stats-ui.ts statsHouses, statsLongest, statsMarriedIn (6acc0762) · src/house-search.ts searchGroup, searchHouse (dfe6c13d) · src/house-tasks.ts taskHouse, taskImport, taskSkeleton (4e322dec) · src/ged-houses.ts (d3fd1e86) · research:src/core/housesync.ts planHouses, applyHouseChange (3fbde6b7), ui.sync.house.* · nález: _HOUSE jen jedním směrem · 145 T9: app:597a5e13, e80dd3bc, 6919edc8 (Statistiky), 9398ed69 (Přehled stromu, rod), 8808026a (pravidla seznamů), e1d7dc37, c7af1b3f (Tabulka), dd498b1f, a82334f1 (Co ví výzkum, okno Přehledu), dd4b37f4 (Materiály), 385cce37 src/house-bridge.ts located, look · src/validation.ts checkHouses · research:3bfe7c4f src/core/houses.ts, src/core/live.ts summary.located, summary.look, /status house.located, house.lookKnown · CHANGELOG.cs.md 3.33.0 „Domy v celém stromu“ · 1128: app:7389ceb2 src/ui/material-attach-ui.ts (attachTarget.house), app:f527db12 src/ui/material-uses-ui.ts materialHouseRow, app:28099151 src/book.ts storyHouses, src/ui/house-page-ui.ts houseHasStory (status final) · 3.35.0 editor osoby: app:09c7afac src/ui/person-modal.ts, src/person-houses.ts lastPersonHouse -->

<a id="S10.12"></a>
## S10.12 Příkazy `strom house`

| Příkaz | Co dělá |
|---|---|
| `strom house list [--town <obec>]` | domy stromu, se záznamem i jen z faktů: dům, obec, číslo, jméno, lidé, roky, stav |
| `strom house show <dům>` / `--town <obec>` | celý dům / kostra obce |
| `strom house sources` | území domů výzkumu a stav jejich pramenů; `--region <území>` celý seznam území (výzkum novější než 1.47.0, [S10.5.2](#S10.5.2)) |
| `strom house sources <dům>` | seznam pramenů úkolu ([S10.6.1](#S10.6.1)) |
| `strom house sources find --region <území>` | zjistit prameny území, i znovu, na slovo člověka (výzkum novější než 1.47.0, [S10.5.2](#S10.5.2)) |
| `strom house add <obec> <číslo> [--name]` | nový dům, i bez lidí stromu |
| `strom house add <druh> <dům> …` | zápis do domu: událost, držitel, obyvatel, číslo (`--proposed`), poloha (i `--none`: neurčena, [S10.6.3](#S10.6.3)), prošlo se, k ručnímu projití, nevíme, jen v badatelně, podoba, kontrola podoby, obrázek, obrázek domu (`look-picture`), pohled z mapy (`look-map`), pomístní jméno, mapa, shrnutí, materiál, jméno |
| `strom house add street --town <obec>` | přejmenování ulice nebo přečíslování jejích domů v kostře obce (od výzkumu 1.44.0, [S10.6.3](#S10.6.3)) |
| `strom house confirm <dům> renumber\|location\|not-same` | slovo člověka ([S10.1.2](#S10.1.2)) |
| `strom house import` | vlastní rešerše ([S10.8](#S10.8)) |
| `strom house request` | vyžádání domu ([S10.4.1](#S10.4.1)) |
| `strom house story <dům>` | vyžádání vyprávění o domě ([S10.14.1](#S10.14.1)) |
| `strom house picture <dům>` | převzetí obrázků domu (od výzkumu 1.44.0, [S10.7.2](#S10.7.2)); `--find`: hledání obrázku domu ([S10.7.3](#S10.7.3)) |
| `strom house candidates <dům>` | obrázky domu z otevřených služeb a zda jde pohled z mapy (od výzkumu 1.44.0, [S10.7.3](#S10.7.3)) |
| `strom house manual <dům> --panorama` | ruční úkol: snímek z pouličního panoramatu (od výzkumu 1.44.0, [S10.3.6](#S10.3.6)) |
| `strom house extend <dům…> --dir past\|future\|both` | historie domu o jednoho držitele dál, na slovo člověka (od výzkumu 1.45.0, [S10.6.5](#S10.6.5)); agent zapíše konec okna `strom house add window-end` |
| `strom house family add\|result` | agent: možná rodina podle záznamu, výsledek dovýzkumu (od výzkumu 1.45.0, [S10.6.6](#S10.6.6)) |
| `strom house family link\|check\|find` | člověk: propojit řádek s osobou stromu (`--same` je to ona, `--unlink` zrušit, [S10.6.7](#S10.6.7)), dovýzkum hypotézy, najít rodinu v prozkoumaných domech (od výzkumu 1.45.0, [S10.6.6](#S10.6.6)) |
| `strom house reread <dům> --item u…` | člověk: přečíst znovu pramen rozporu v zadaných letech, `--settled yes\|no` vyřešeno; agent: `strom house reread result` (výzkum novější než 1.47.0, [S10.3.11](#S10.3.11)) |
| `strom house add passed\|unknown <dům> …` | agent: rozsah čtení (`--range whole\|targeted\|part`, `--years`, `--pages`) a rozpor s prošlým (`--against`) (výzkum novější než 1.47.0, [S10.6](#S10.6)) |
| `strom fixes show\|run\|undo house-people` | dřív zapsaní lidé domů, kteří už ve stromu jsou (od výzkumu 1.45.0, [S10.6.7](#S10.6.7)) |
| `strom fixes house-numbers` | domy zapsané dvojím způsobem |

- **Odkaz na dům:** `A0001`, klíč (`lhota|16`), `L12 16` nebo `Lhota 16`. Nejednoznačný odkaz výzkum odmítne.
- **Vyprávění a podoba v seznamu** (`strom house list --json`, pro aplikaci i most `GET /houses`; od výzkumu 1.40.0):
  - u každého domu `story`: vyprávění schválené (`final`), koncept (`draft`, i nová verze vedle schváleného) nebo
    žádné (`null`);
  - a `look`: podoba známá (`known`), neznámá (`unknown`: výzkum nebo člověk zapsal, že ji nezná) nebo nic
    (`null`);
  - u obojího úkol (`task`), dokud žije: ve frontě (`queued`), běží (`running`), čeká na člověka (`waiting`),
    odložený (`held`). Dům jen z údajů stromu má obojí `null`; Archiv Stromu ukáže jen stav, bez úkolu;
  - výpis bez `--json` tyto údaje nemá. Aplikace z nich od verze 3.35.0 dělá značky v okně **Domy**
    ([S10.2](#S10.2)).
- **Pramen** zápisu: `--source S… --locator … --url … --from I…`; `--replaces <id>` nahradí jen položku výzkumu.
- **`strom fixes house-numbers`** srovná domy zapsané před výzkumem 1.38.0 tak, že z jednoho domu byly dva:
  poznámka, která je jen číslem domu („čp. 13“), jde do pole domu (poznámka zůstane); značka před číslem
  („čp. 16“ → „16“) a před ulicí („čp. Dlouhá 12“ → „Dlouhá 12“) zmizí. Poznámka s víc čísly zůstane a výzkum
  řekne proč. Na slovo člověka, zdarma, i v Archivu Stromu; vrátit jde `strom fixes undo house-numbers`
  ([R13](R13-reporting-a-problem.md)).
- **Hranice:** u kostry obce (`--town`) jen prošlo se, k ručnímu projití, nevíme, jen v badatelně, mapa, shrnutí,
  obrázek, pomístní jméno, ulice; shrnutí, obrázek, pomístní jméno a ulice jen u obce.
- **Platí od:** výzkum 1.38.0
- **Od výzkumu 1.42.0:**
  - `strom house show` u jména domu řekne, kdo ho dal („pojmenováno člověkem“, „pojmenováno importem“), a má oddíly
    **Spojeno člověkem (tentýž dům)** a **Odlišeno člověkem (jiný dům)** ([S10.15](#S10.15));
  - `strom house add number --proposed` s číslem domu, který člověk od tohoto domu oddělil, výzkum odmítne: člověk
    řekl, že je to jiný dům, a návrh se znovu nedělá.

<!-- zdroj 1.42.0: research:784474b3 src/commands/house.ts show (nameBy user|import, same, notSame), cs.json ui.house.nameBy.user, nameBy.import, same, notSame · research:8fbc7093 src/commands/house.ts add number --proposed (notSameAs, numbers[].notSame, appHouseKey → house.body) -->
<!-- zdroj: research:762a82f2, 7b7548b9 src/core/houses.ts HouseRow story/look, HouseStoryState, HouseLookState, taskState (stateOf: doing → running, waiting, open → queued, parked/held → held), houseRows (příběhy jedním průchodem fronty), listRow (bez záznamu null), archiveRow (jen status) · src/core/live.ts GET /houses, BRIDGE_FEATURES house.storyState · app 56f6db78 houseStoryLookHtml (house.storyState) · research:100aee43 src/commands/house.ts house story · research:src/commands/house.ts list 152, show 181, sources 203, add 280/367, confirm 868, import 927, request 232 (hidden) · src/core/houses.ts findHouse 359 (house.unknown, house.ambiguous) · src/core/housenumberfix.ts, src/commands/fixes.ts 1106–1111, ui.fixes.house-numbers.name · cs.json ui.house.head · strom help house (přes guard) · commity 3c69f16c, bd81894a -->

<a id="S10.13"></a>
## S10.13 Strom jen ke čtení a ukázka

- **Strom jen ke čtení** (sledovaný strom, zamčený strom, náhled): okno **Domy** jde otevřít (jediný řádek ve
  skupině nastavení stromu) a domy, stránky a mapy jdou prohlížet. Chybí: **Spojit s jiným domem…**, **Je to
  jiný dům…**, jméno po chalupě, **Ukázat ve výstupech**, **Potvrdit** / **Není to tentýž dům**, **Posunout bod**,
  **Potvrdit polohu** a **Přiložit materiál…** pod neznámou podobou. Akce výzkumu (vyžádání, **Probrat s
  agentem**, **Přiložit materiál…**) zůstávají, jak je výzkum nabízí.
- **Ukázka z webu** ([S9.1.3](S9-trying-the-sample.md#S9.1.3)): akce domů jsou skryté.
- **Ukázkový výzkum `strom demo`** ([S9.4](S9-trying-the-sample.md#S9.4)): bez vyžádání domu, převzetí rešerše,
  rozhovoru o domě a vyprávění o domě; domy, stránky domů a nastavení jdou prohlížet.
- **Platí od:** aplikace 3.33.0, výzkum 1.38.0

<!-- zdroj: app:src/data.ts 2549 housesReadOnly (isReadOnly || isTreeLocked) · src/ui/tree-actions.ts housesRows (read-only: jediný řádek skupiny, 1127) · src/research-link.ts SHOWCASE_ALLOWS house: 'hide' · research:src/core/live.ts forDemo (bez house.request, house.import, house.chat, house.story – AGENT_FEATURES; house, house.material, house.confirm, house.auto, house.look zůstávají) · nálezy N5 (Probrat s agentem ve stromu jen ke čtení), N6 (řádek Historie domů se nejspíš nabídne i u strom demo, neověřeno) -->

<a id="S10.14"></a>
## S10.14 Vyprávění o domě

Vyprávění o domě je souvislý text pro rodinu: držitelé a rodiny v domě přes generace, co se s domem dělo, čísla
v čase a kde dům stál, jeho podoba a z čeho obec žila. Píše ho agent výzkumu jen z toho, co výzkum o domě a jeho obci
zjistil; nic znovu nehledá. Jako vyprávění osoby ([A7.8](A7-book-pages-and-export.md#A7.8)) to není pramen: jen
převypráví, co doložil výzkum.

- **Hlídá kód:**
  - vyprávění si drží, o co se opírá: položky domu (čísla, události, držitelé, obyvatelé) a údaje lidí stromu
    v domě;
  - je to koncept, dokud ho neschválí člověk; schválené vyprávění je zamčené a nikdy se nepřepíše. Nová verze vznikne
    vedle něj a schválený text platí, dokud člověk nerozhodne ([R6.3.2](R6-awaiting-action.md#R6.3.2));
  - schválit, nebo novou verzi zahodit smí jen člověk ([R6.6](R6-awaiting-action.md#R6.6)).
- **Jen metodika:**
  - co výzkum zná jen se střední jistotou, jako domněnku nebo vodítko, text řekne jako nejisté („nejspíš“, „podle
    rejstříku zatím neověřeného“); číslo, které není týž dům, vynechá; co se nenašlo, řekne;
  - lidé posledních sta let jen jménem a rolí v domě (bez nemoci, soudu, rozvodu). O tom, co ze žijících ukáže nebo
    sdílí, rozhoduje aplikace ([S10.14.2](#S10.14.2));
  - život osoby patří do jejího vyprávění; ve vyprávění o domě má osoba jednu větu s roky v domě.
- **Stránka domu**, oddíl **Vyprávění** hned za **V kostce**:
  - schválený text s nadpisem a prameny;
  - koncept se štítkem „koncept, čeká na schválení“ a tlačítkem **Schválit ve výzkumu** (odkaz do terminálu); štítek
    i tlačítko jsou jen v aplikaci, výstupy dají koncept bez nich ([S10.14.2](#S10.14.2));
  - nová verze vedle schválené: „Nová verze vyprávění (den) čeká na schválení; stránka ukazuje schválený text.“
    s **Porovnat**;
  - dokud se píše, stav úkolu: „Vyprávění o domě je ve frontě výzkumu.“, „Vyprávění o domě se právě píše.“, „Úkol
    vyprávění je ve výzkumu odložený.“, „Úkol vyprávění ve výzkumu čeká na odpověď.“
- **Čeká na vyřízení:** jen nová verze vedle schválené: v aplikaci „Vyprávění o domě <číslo> čeká na schválení“
  s odkazem **Dům <číslo> ›** na oddíl **Vyprávění**, v terminálu „Nová verze vyprávění o domě <dům> – schválené
  zůstává až do rozhodnutí“. První koncept tam není: schvaluje se na stránce domu, nebo `strom story approve A…`.
- **Vyprávění osoby**, která v domě žila, má v aplikaci pod textem odkaz **Dům <číslo> ›** na vyprávění domu, jen
  když dům má schválené vyprávění (v aplikaci novější než 3.41.0 i návrh); text domu se neopakuje. V knize a ve stránkách rodu viz [S10.14.2](#S10.14.2).
- **Hranice:** aplikace bere vyprávění o domě jen z mostu výzkumu (GEDCOM ho nenese); bez spojení s výzkumem oddíl
  ani odkaz není.
- **Ovládání:** aplikace: stránka domu → **Vyprávění**, **Schválit ve výzkumu**, **Porovnat**; terminál:
  `strom story show A…`, `strom story approve A…`, `strom story discard A…`, menu **Co čeká**.
- **Platí od:** aplikace 3.33.0, výzkum 1.38.0

<!-- zdroj: research:100aee43 src/core/housestory.ts (House.story jako Story osoby; facts n…, e…, h…, r…, E…; draft vedle final), src/core/storykeep.ts, src/commands/story.ts (approve|discard A…, person only), src/core/waiting.ts (kind story s house jen pro novou verzi; APP_SHOWS_HOUSE_STORY), assets/method/narrate.md „for house-story“ · cs.json ui.waiting.story.house · app:3473602e src/house-page.ts storyHtml (sec.story za sum; storyDraft, storyNew, storyTask), src/ui/house-page-ui.ts (research.approveStory, story.compare, story?house=&do=final|keep), src/ui/research-overview-ui.ts houses.storyWaiting · app:3080a121 src/person-page.ts storyHousesHtml (houseLink) · zadání aplikace ↔ výzkum ZADANI_VYZKUM_145-domy.md „T4 vyprávění o domě“, „Odpověď stromu k T4“ (první koncept bez položky Co čeká – záměr) -->

<a id="S10.14.1"></a>
### S10.14.1 Kdy vyprávění vznikne: samo a na požádání

- **Samo:** se zapnutými vyprávěními (nastavení `stories`, výchozí zapnuto), po posledním kroku výzkumu domu (výzkum
  domu, případně jeho podoba, [S10.7](#S10.7)), když dům řekne dost: **2 generace stromu** v domě (rodič a dítě),
  nebo **3 držitelé a obyvatelé s prameny**. Další verze jen tehdy, když dům od poslední verze přinesl aspoň **2 nové
  údaje**.
- **Na požádání:** ⋯ na stránce domu nebo v okně **Domy** → **Napsat vyprávění o domě** (když už vyprávění je,
  **Napsat novou verzi vyprávění**); v terminálu `strom house story <dům>` (zeptá se, `--yes` bez otázky). Úkol jde
  na začátek fronty výzkumu a vezme ho nejbližší sezení `strom run`; agent se tím nespouští. Platí bez ohledu na
  práh i na nastavení `stories`. Úkol, který už je, se jen posune: „Úkol už existoval; posunul se na začátek fronty
  výzkumu.“
- **Hranice:**
  - jen dům, o kterém výzkum už něco zapsal; jinak „Ve výzkumu zatím o domě nic není; vyprávění se píše z jeho
    výzkumu.“ (nejdřív historie domu, [S10.4](#S10.4));
  - jen výzkum se svým agentem: v Archivu Stromu, ve výzkumu, který čeká na agenta, a v `strom demo`
    ([S10.13](#S10.13)) se nenabízí;
  - úkol vyprávění jde frontou jako ostatní vyprávění ([R2.2.2](R2-lines-and-queue.md#R2.2.2)); stav domu nemění
    a vypnutá Historie domů ([S10.5.1](#S10.5.1)) ho neodloží;
  - úkol, který člověk zrušil, se sám znovu nezaloží (do nové verze ne).
- **Ovládání:** aplikace: ⋯ stránky domu nebo okna **Domy**; terminál: `strom house story <dům>`,
  `strom config set stories no` (vyprávění samo vypne).
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0

<!-- zdroj: research:100aee43 src/core/housestory.ts HOUSE_STORY_GENERATIONS 2, HOUSE_STORY_PEOPLE 3, houseStoryReach, houseStoryDue (STORY_NEW_FACTS 2 ze src/core/stories.ts; dropped od posledního textu → nic), raiseHouseStories (stories on, ne actsAsArchive, row.state done), askHouseStory (queueAt next, parked → open, house.story.none, house.archive), createStoryTask level narrate · src/commands/house.ts house story (--yes, NeedsInputError) · src/core/live.ts AGENT_FEATURES house.story, POST /houses/story · src/core/config.ts stories (yes výchozí) · strom help house story · app:3473602e strings.ts houses.writeStory, writeStoryAgain, storyAsked, storyMoved, errStoryNone -->

<a id="S10.14.2"></a>
### S10.14.2 Vyprávění ve výstupech a ochrana lidí

- Kniha rodu (část **Domy**), uložená stránka domu a stránky rodu dají schválený text. Dokud vyprávění schválené
  není, dají koncept stejně jako schválený text: bez štítku „koncept, čeká na schválení“, bez jiného vzhledu a bez
  tlačítek. Štítek, **Schválit ve výzkumu** a **Porovnat** jsou jen v aplikaci. U nové verze vedle schválené jde do
  souboru schválený text, nová verze ne. V knize stojí vyprávění před oddíly domu a jeho prameny jsou mezi
  číslovanými poznámkami kapitoly.
- Vyprávění jde do výstupu celé, nebo vůbec; text se nepřepisuje. Lidé posledních zhruba 100 let, osoby výzkumu,
  které strom nezná, ani položky domu, které výstup skrývá ([S10.3.2](#S10.3.2)), ho nevynechají. Ostatní ochrana
  domu platí dál.
- **Uložená stránka domu** nese vyprávění vždy.
- **Kniha rodu a stránky rodu** mají přepínač **Vyprávění o domech se žijícími osobami** (výchozí zapnutý, pamatuje
  se s ostatními volbami dialogu): „Zapnuto: vloží se každé vyprávění o domě. Vypnuto: vyprávění, ve kterém
  vystupuje žijící osoba, se vynechá.“
  - žijící osoba je osoba stromu, kterou aplikace považuje za žijící
    ([S11.1](S11-protecting-living-people.md#S11.1));
    osoba výzkumu, kterou strom nezná, se za žijící nepočítá;
  - přepínač platí bez ohledu na volbu ochrany žijících a vynechá jen takové vyprávění, ne ostatní;
  - kniha: v **Části knihy** pod **Poloha a mapa domů** a **Fotky domů z webu**, jen s částí **Domy**; stránky rodu: u volby
    **Domy**, jen s **V rodinných stránkách, propojené s osobami**;
  - nabídne se, jen když dům výběru má vyprávění, ve kterém vystupuje žijící osoba. Výsledky domů od výzkumu si
    dialog načte hned při otevření.
- **Dar** ([A7.9](A7-book-pages-and-export.md#A7.9)) bere vyprávění o domech z výsledků domů od výzkumu přes most;
  vyprávění, ve kterém vystupuje žijící osoba, vynechá.
- **Od aplikace 3.35.0:** v daru o tom rozhoduje přepínač **Vyprávění o domech se žijícími osobami** v kroku 4
  (výchozí vypnutý, pamatuje se). Nabídne se u stromu s domem s číslem, když balíček má stránky nebo knihu.
- Odkaz **Dům <číslo> ›** z vyprávění osoby na dům je v knize a ve stránkách rodu jen tehdy, když výstup vyprávění
  domu ukazuje, i když je to koncept.
- **Ovládání:** aplikace: export **Kniha rodu** → část **Domy**, **Vyprávění o domech se žijícími osobami**; stránka
  domu → **Uložit HTML** → **Uložit stránku domu**; stránky rodu → **Domy**, **Vyprávění o domech se žijícími
  osobami**; **Darovat rodokmen** → **Co v balíčku bude** → **Vyprávění o domech se žijícími osobami**.
- **Platí od:** aplikace 3.33.0

<!-- zdroj: app:3473602e src/house-privacy.ts houseStoryForOutput · app:d7f65e13 src/book-houses.ts (vyprávění před oddíly, prameny v poznámkách kapitoly) · app:3080a121 src/family-pages-html.ts setStoryHouses · research:src/core/housestory.ts houseStoryView people {id, died} · T8: app:45d99711 src/house-privacy.ts houseStoryForOutput (nová verze vedle final → final) · 1128: app:28099151 src/house-privacy.ts houseStoryForOutput (bez recent, osob bez úmrtí a skrytých položek; leaveOutLiving), houseStoryNamesLiving (personOfRef a ctx.living, osoba mimo strom ne), src/book-houses.ts (bez book-house-story-tag), src/house-page.ts storyHtml (štítek a Schválit jen c.app), shownStory (storyLiving), src/book.ts (opts.houseStoriesLiving), src/book-options.ts housesStoryWithLiving, bookHouseStoriesLiving (výchozí zapnuto), src/book-memory.ts houseStoriesLiving (kniha i PagesChoices), src/ui/book-ui.ts book-house-stories (kniha: parts.houses a chapterHouses; stránky: houses pages), readDialogHouses, src/family-pages-html.ts setStoryHouses (houseStoriesLiving) · strings.ts book.dlg.houseStoriesLiving, houseStoriesLivingHint · src/gift-package.ts (bez houseResearch) · dirigent:prace/1128-app-dum-vypraveni-ochrana Výsledek (dárek vyprávění domů nenese; osoba mimo strom bez úmrtí není žijící) · 3.33.0: app:a2df1910 src/gift-package.ts houseResearch (most, loadBookHouseResearch), houseShots s výsledky výzkumu (houseOutputFilter: user.location, jinak research.location), webPhotos a embedWeb podle Nastavení, houseStoriesLiving false · 3.35.0: app:d51df223 src/gift-package.ts (settings.photos: bez webových obrázků a výřezů; houseStoriesLiving z GiftSettings; kniha bookHouseDefaults finishedHouses), src/ui/gift-tree-ui.ts gift-house-stories (treeHasHouses, pages nebo book), pagesSettings, src/gift-memory.ts, src/__tests__/gift-houses-outputs.test.ts · CHANGELOG.cs.md 3.35.0 · dirigent:spec/145 T8 -->

<a id="S10.15"></a>
## S10.15 Domy mezi aplikací a výzkumem

Co člověk řekne o domě v aplikaci, je jeho slovo a jde do výzkumu i zpět: jméno po chalupě, čísla, spojení
(„tentýž dům“), oddělení („není to tentýž dům“), bod na mapě, který zadal nebo potvrdil, ruční skrytí polohy ve
výstupech a události odkryté pro výstupy ([S10.1.2](#S10.1.2), [S10.3.4](#S10.3.4), [S10.3.2](#S10.3.2)).

- **Aplikace píše:** GEDCOM aplikace (vlastní soubor i soubor pro výzkum) má záznam `_HOUSE` pro každý dům, o kterém
  člověk něco řekl, i jen o poloze, skrytí nebo odkryté události. Oddělený dům záznam nepotřebuje: záznam domu ho
  jmenuje. Soubor pro jiný program, ze kterého strom přišel, domy nenese.
- **Aplikace čte** ze souboru všechno, co záznam nese; soubor bez nových údajů se čte jako dřív. Bod bez údaje, jak
  vznikl, je zadaný ručně; poloha jen se šířkou nebo jen s délkou není poloha. Když jeden záznam dům spojuje a druhý
  odděluje, vyhraje oddělení. Verze z výzkumu bere domy jako slovo člověka: polohu ze souboru, oddělené domy, skrytí
  a odkryté události přidá; co soubor nemá, neubere.
- **Výzkum čte** domy aplikace při `strom sync` (GEDCOM i JSON aplikace) a při `strom intake` souboru aplikace.
  Zapíše je jako slovo člověka:
  - výpis synchronizace má řádky „{obec} {dům}: není tentýž dům jako {jiný}“, „poloha na mapě {bod}“, „poloha se ve
    výstupech neukáže“ a „ve výstupech se přesto ukáže: {události}“; dům, který výzkum nemá: „dům {jiný} ve výzkumu
    není“ a „nic se nezapíše: dům ve výzkumu není“;
  - `strom intake` stromu z aplikace řekne „Domy, jak byly pojmenovány v aplikaci, převzaty: {N}“ a co se
    nezapsalo („nezapsáno (taková obec nebo dům ve výzkumu není): …“). Obec bez záznamu místa ve výzkumu ho
    dostane, s názvem, jak ho píšou údaje.
- **Dvě okna aplikace:** `strom sync` váží, co aplikace o domě říká (jméno, čísla, spojení, oddělení, bod, skrytí,
  odkrytí), proti stavu, který kopie z výzkumu dostala, stejně jako údaje osob ([S2.3](S2-edits-from-the-app.md#S2.3)).
  Okno, které na domě nic nezměnilo, nevrátí, co člověk změnil v jiném okně.
- **Výzkum vrací** v souboru pro aplikaci `_HOUSE` se slovem člověka: jméno, čísla a spojení aplikaci, která domy
  čte (od aplikace 3.33.0); oddělení, bod, skrytí a odkryté události jen aplikaci, která tyto údaje umí číst.
  Starší aplikaci je nepošle. Soubor výzkumu pro jiné programy domy nenese.
- **Oddělený dům** výzkum nikdy nespojí s domem, od kterého ho člověk oddělil, a přečíslování mezi nimi už
  nenavrhne ([S10.12](#S10.12)).
- **Brief osoby** pro agenta vypíše domy osoby: záznam domu, co o něm řekl člověk (jméno, další čísla, spojení,
  oddělení, bod), jak daleko je výzkum a jak domu dát pramen (`strom house add event|holder|resident … --source
  S…`). Slovo člověka agent nemění.
- **Hranice:** agent slovo člověka o domě nepřepíše, nový údaj výzkumu jde vedle ([S10.1.2](#S10.1.2)).
- **Ovládání:** aplikace: stránka domu (⋯ **Spojit s jiným domem…**, **Je to jiný dům…**, **Jméno po chalupě…**,
  **Mapa** → **Skrýt polohu ve výstupech**, **Ukázat ve výstupech**); poslání do výzkumu; export GEDCOM. Terminál:
  `strom sync`, `strom intake`, `strom house show`.
- **Platí od:** aplikace 3.37.0, výzkum 1.42.0

<!-- zdroj: app:50736636 src/ged-houses.ts (_NOTSAME, _LOC LATI/LONG/_HOW manual|confirmed, _HIDE_LOC Y, _REVEAL; saysSomething; oddělený dům bez záznamu; čtení: oddělení vyhraje nad spojením, _LOC bez _HOW = manual, půl polohy = žádná), src/ged-exporter.ts HOUSES (!options.backTo), src/houses.ts keepHouses (přidá, neubere) · research:8fbc7093 src/core/housesync.ts (gedHouses, jsonHouses, takeHouses, writeHouses), src/core/import.ts houses, src/commands/intake.ts ui.intake.houses, notWritten, src/core/sync.ts jsonHouses, src/core/stromapp.ts APP_READS_HOUSES 3.33.0, APP_READS_HOUSE_MORE (zatím nenastaveno), src/commands/output.ts (jen for strom), src/gedcom/export.ts (!strict), src/brief/brief.ts houseLines, src/core/model.ts House.notSameAs, hideLocation, reveal, confirmedPoint · research:bd32d508 appFrom (nenastavená brána zavřená) · research:784474b3 planHouses proti _STROM_HEAD, _SAME jako ukazatel · cs.json ui.sync.house.notSame, location, hideLocation, reveal, unknown, ui.sync.do.house.unknown · dirigent:spec/170 · app:docs/ZADANI_VYZKUM_dum-house.md -->
