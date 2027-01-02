<a id="S2"></a>
# S2 Úpravy z aplikace ve výzkumu

Co se z aplikace posílá do výzkumu, kdy, co s tím výzkum udělá a co nepřijme. Popisuje aplikaci Strom 3.21.2
(a výzkum 1.25.2). Jak se aplikace s výzkumem spojí, popisuje
[S1](S1-connecting-app-and-research.md). Co se z úpravy doloženého údaje stane, popisuje
[R5.2](R5-conflicts.md#R5.2).

<a id="S2.1"></a>
## S2.1 Hlavní je strom v aplikaci

Strom v aplikaci a strom ve výzkumu jsou dvě kopie. Úpravy z aplikace jdou do výzkumu posláním celého stromu.
Výzkum porovná, co aplikaci dal, co přišlo a co má teď, a zapíše jen to, co se v aplikaci změnilo. Co výzkum
nezapíše, zůstává v aplikaci a je vidět.

- **Hranice:**
  - Co výzkum mezitím udělal sám, nikdy nebere jako úpravu z aplikace, která by to vracela.
  - Strom z jiného programu nebo starší export bez údaje, ze které verze výzkumu vznikl: výzkum vezme jen nové
    údaje a rozdíly jen ukáže.
  - Jedno poslání je v historii výzkumu jeden záznam s jedním pramenem a jde vrátit ([S2.7](#S2.7)).
- **Platí od:** výzkum 1.0.0

<!-- zdroj: research:src/core/sync.ts (v1.25.2) :1-19 · app:strings.ts treeSettings.principles -->

<a id="S2.2"></a>
## S2.2 Kdy se úpravy posílají

Každý strom z výzkumu má svůj způsob posílání. Volí se v okně **Výzkum u stromu**, oddíl **Posílat úpravy**.

| Volba | Co se děje |
|---|---|
| **Ručně** | posílá se až tlačítkem **Poslat**; předtím je vidět **Co se pošle** |
| **Automaticky** | úpravy se pošlou samy po chvíli klidu |
| **Jen načítat z výzkumu (nic neposílat)** | nic se neposílá, z výzkumu se jen načítá |

- **Hranice:**
  - Výchozí volba: **Ručně** u výzkumu s agentem, **Automaticky** u Archivu Stromu a u výzkumu, který čeká na
    agenta. Strom spojený s výzkumem před aplikací 3.9.0 posílá automaticky. U takového stromu a u stromu otevřeného
    z výzkumu se aplikace jednou zeptá **Jak posílat úpravy do výzkumu?**; dosavadní způsob je označený **(dosud)**.
  - **Automaticky** pošle úpravy po 2 minutách bez další úpravy, při přepnutí na jiný strom a při opuštění
    stránky. Posílá jen do běžícího výzkumu a vždy jen za jeden strom naráz.
  - Strom, který se sleduje živě, je jen pro čtení a nic neposílá ([S1](S1-connecting-app-and-research.md)).
  - Výzkum neběží: úpravy počkají a pošlou se po jeho spuštění. **Poslat** ho umí spustit odkazem v terminálu.
  - Na odpověď výzkumu čeká aplikace nejvýš 2 minuty. Pak ukáže **Výzkum včas neodpověděl**; úpravy zůstanou
    v aplikaci.
  - Po přepnutí z **Jen načítat** jde první poslání vždy ručně přes **Co se pošle**.
  - Posílá se jen z počítače, na kterém výzkum běží, a od výzkumu 1.38.0 (aplikace 3.33.0) i ze zařízení
    s výzkumem v aplikaci Strom ([S5.14](S5-phone.md#S5.14)). Aplikace otevřená v telefonu z webu úpravy neposílá
    ([S5.7](S5-phone.md#S5.7)).
- **Ovládání:** aplikace: **Výzkum → Další → Výzkum u tohoto stromu… → Posílat úpravy**; tlačítko **Poslat**
  (**Poslat do výzkumu**); **Poslat teď**; **Příště posílat bez náhledu**
- **Platí od:** aplikace 3.9.0 (výzkum 1.12.0); posílání při opuštění stránky od aplikace 3.16.0

<!-- zdroj: app:src/research-sync.ts:43 newTieSendMode · src/types.ts:1735 ResearchLink.sendMode · src/ui/research-sync-ui.ts (v3.21.2) AUTO_QUIET_MS :136, SEND_TIMEOUT_MS :130, pagehide :428, researchAutoSend :1438, researchSendNow · src/ui/research-tree-settings-ui.ts researchSendModeCardsHtml, maybeAskResearchSendMode · strings.ts treeSettings.sending, auto, manual, off, askTitle, askWas, deviceNote · changes.skipPreview · sync.sendNoAnswer, sync.sendWhenRunning · CHANGELOG.cs.md 3.16.0 -->

<a id="S2.2.1"></a>
### S2.2.1 Co se pošle

Před ručním posláním ukáže aplikace seznam **Co se pošle**: změněné osoby (nová osoba, smazána, jméno, narození,
úmrtí, sňatek, událost, kmotři, svědci), změněné prameny s místy, kde jsou citované, páry, místa s novými
souřadnicemi a varianty příjmení. Každá skupina má vlastní oddíl. Po zápisu ukáže stejným způsobem **Co se zapsalo**
s oddíly **Zapsáno** a **Nezapsáno**.

- **Každé smazání jmenovitě (aplikace novější než 3.40.0):** i odebraný soubor, dům, seznam a pohled (oddíly **Domy ·
  N**, **Seznamy a pohledy · N**). Osoba sloučená s jinou má „sloučeno s: …“.
- **Hranice:** když přesný seznam nejde spočítat, pošle se strom, jak je, a výzkum zapíše jen rozdíly.
- **Platí od:** aplikace 3.14.0
- **Od aplikace 3.32.0 (výzkum 1.37.0):** poslání říká, ze kterého prohlížeče přišlo: trvalé náhodné id uložené
  v tom prohlížeči a čitelné jméno z prohlížeče a systému (např. „Chrome · Mac“, nepřekládá se, nic osobního).
  Obojí jde jen s posláním do výzkumu, exportovaný soubor ho nikdy nenese. Změna v historii výzkumu poslaná z jiného
  prohlížeče má za sebou „z Chrome · Mac“; vrácené poslání z jiného prohlížeče řekne „Posláno z Chrome · Mac.“. Prohlížeč bez
  jména zastoupí prvních 8 znaků jeho id. Se starším výzkumem se vše čte jako dosud.

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 strings.ts againSection, sectionHouses, sectionLists, mergedInto, asksSection · 3.32.0: app:src/device-client.ts (DEVICE_ID_KEY strom-device-id, browserOf, systemOf, deviceNameOf „Chrome · Mac“), src/research-link.ts:5883-5957 1 _STROM_CLIENT / 2 NAME jen při poslání do mostu, src/conflict-devices.ts otherDeviceWords, deviceWords (ID_SHOWN 8), src/ui/research-ui.ts:838-842, src/ui/research-sync-ui.ts:3556-3560 · strings.ts research.fromDevice, research.sentFromDevice · research:3856505e src/core/sync.ts _STROM_CLIENT · spec 094 K2.4 -->
<!-- zdroj: app:strings.ts changes.willSendTitle, changes.kind*, changes.inexact, changes.writtenSection, changes.notWrittenSection · CHANGELOG.cs.md 3.14.0 -->
- **Výzkum novější než 1.45.0 (aplikace novější než 3.40.0):** oddíl **Dříve nezapsané, pošle se znovu · N** ukáže
  změny, které výzkum z dřívějšího odeslání nezapsal: osobu, údaj a důvod. Počítají se i do čísla u tlačítka
  **Odeslat**, a dokud trvají, aplikace neřekne, že je vše v souladu. Věc mezitím znovu upravená má jen svůj běžný
  řádek. Po zápisu přibude oddíl **Čeká na rozhodnutí · N**.

<a id="S2.2.2"></a>
### S2.2.2 Folium, snímek a signatura z aplikace

Aplikace, která pole pramene uchovává ([A3.9](A3-evidence-in-the-app.md#A3.9)), posílá výzkumu signaturu, folium,
snímek a další umístění po polích. Výzkum je porovná po polích a úpravu zapíše jako úpravu strany pramene.

- **Smazání:** folium, snímek nebo signatura, které člověk v aplikaci smaže, smaže i výzkum. Vrátí je vrácení
  synchronizace ([S2.7](#S2.7)).
- **Hranice:**
  - starší aplikace, která pole nezná, nesmaže nic. Úprava celé strany ze starší aplikace nahradí umístění a smaže
    zadané folium a snímek (vrácení je vrátí);
  - nesmaže se hodnota, kterou soubor aplikace ještě jmenuje: folium nebo snímek ve straně (`PAGE`), signatura jako
    celá strana nebo na vlastním řádku poznámky pramene („Signatura: …“, v jakémkoli jazyce). Raději zůstane, než aby
    se smazalo, co aplikace jako pole neviděla;
  - signatura knihy a číslo snímku z evidovaných skenů nejsou pole pramene: smazání v aplikaci je nemění;
  - u pramene, který přečetl výzkum, se úprava ani smazání nezapíše do pramene; zapíše se poznámka vedle
    („folio/strana: odstraněno v aplikaci Strom (bylo fol. 12v)“).
- **V seznamu Co se pošle** ([S2.2.1](#S2.2.1)) je změněná signatura, folium nebo snímek jako změna strany pramene.
- **Platí od:** aplikace 3.27.0 s výzkumem 1.31.0

<!-- zdroj: research:337787ff, 87785596 src/core/sync.ts:3534 SOURCE_EDITS, SOURCE_FIELDS, :3551 removedFields (fieldsKept, entryWords, locatorOverlap, isValue, noteCallNumbers, CALL_NUMBER_LABELS), removedLine (sync.reading.removed) · 4de28f00 (úprava celé PAGE ze starší aplikace nahradí locator a smaže folio/snímek, undo vrátí) · app:c3278633 src/research-changes.ts (změna signatury, folia, snímku jako strana), src/ged-exporter.ts sourceFields · CHANGELOG.cs.md 1.31.0 · dirigent:prace/1111-vyzkum-citace-most-n1, prace/1111-vyzkum-citace-pole · spec 075 U1c B -->

<a id="S2.2.3"></a>
### S2.2.3 Který strom se pošle

Do výzkumu odchází vždy strom, který je s ním propojený, se svými vlastními daty. Přepnutí na jiný strom na tom nic
nemění.

- **Přepnutí stromu:** neodeslané úpravy stromu, ze kterého se odchází, odejdou hned ([S2.2](#S2.2)). Strom, na
  který se přepíná, se pošle až otevřený, při nejbližší odpovědi mostu. Úprava uložená během přepínání zůstane ve
  stromu, ve kterém vznikla.
- **Kopie bez osob výzkumu:** aplikace nepošle kopii, která skoro nenese osoby výzkumu: verze výzkumu, ze které
  strom vychází, má aspoň 10 osob s číslem výzkumu, v poslání by z nich bylo méně než 10 % a méně než 10 % posílaných
  osob by takové číslo neslo. Nepošle ji sama, tlačítkem **Poslat** ani při opuštění stránky; úpravy zůstanou
  v aplikaci neodeslané. Poslání tlačítkem to řekne hláškou „Neodesláno: otevřený strom skoro nemá osoby tohoto
  výzkumu, četl by se tam jako jiný rodokmen. Úpravy zůstávají tady.“, **Poslat znovu** vráceného poslání
  hláškou „Znovu neodesláno: to poslání neneslo osoby tohoto stromu. Úpravy zůstávají tady.“ Samo poslání a odchod
  ze stránky nic nehlásí; čekající úpravy ukazuje značka.
- **Ukázkový strom** se do výzkumu nikdy nepošle ([S1.3.1](S1-connecting-app-and-research.md#S1.3.1)).
- **Od aplikace 3.32.0:** kopie stromu z výzkumu se do výzkumu nepošle vůbec, ani tlačítkem. Když si výzkum o úpravy
  řekne odkazem, pošle se strom, který k výzkumu patří ([S1.10](S1-connecting-app-and-research.md#S1.10)).
- **Hranice:** malý jiný strom pod propojením výzkumu odmítne od výzkumu 1.34.0 i výzkum sám ([S2.5](#S2.5)).
  Vrácené poslání, které neneslo osoby stromu, aplikace znovu nenabízí ([S2.7](#S2.7)).
- **Platí od:** aplikace 3.29.0

<!-- zdroj: app:7e92c784 src/data.ts switchTree/loadStartupTree (switchSeq, id stromu spolu s daty), getDataFor(treeId), save() páruje id s daty · 92f9e978 DataManager.isSwitchingTo(treeId) (odkládá se jen poslání stromu, na který se přepíná; autoDue při odpovědi mostu) · bbcc2b17 src/research-foreign-send.ts foreignSendCheck (FOREIGN_SEND_MIN_BASE 10, FOREIGN_SEND_SHARE 0.1, čísla REFN P…), src/ui/research-sync-ui.ts (auto, ruční, odchod ze stránky) · 302a2d3d (bez navigator.locks bez zámku) · CHANGELOG.cs.md 3.29.0 „Přepnutí stromu“ · prace/1115-app-prepnuti-stromu, prace/1115-app-odeslani-pred-prepnutim · hláška ručního poslání: app:65e7cba0 strings.ts sync.foreignNotSent, sync.undoneForeignNotSent (jen ručně a Poslat znovu) -->

<a id="S2.2.4"></a>
### S2.2.4 Seznamy osob, pohledy tabulky a výřezy portrétů ve výzkumu

Některé záznamy má jen aplikace: seznamy osob ([A11](A11-lists-of-people.md)), uložené pohledy tabulky
([A6.7.7](A6-views.md#A6.7.7)) a výřez portrétu z celé fotky ([A12.3](A12-portrait-and-couple-photo.md#A12.3)).
Aplikace je posílá s celým stromem i výzkumu, který je umí uložit. Výzkum je uloží tak, jak přišly, a vrátí je
v každé další verzi stromu. Proto je má i zařízení, které strom otevře z výzkumu ([S5.18](S5-phone.md#S5.18)).

- **Hlídá kód:**
  - aplikace je pošle jen výzkumu, který řekne, že je ukládá. Starší výzkum dostane strom jako dřív, bez nich;
  - výzkum je ukládá zvlášť od stromu a nečte je. Agent je nevidí: podklady, hledání, přehled ani historie výzkumu
    seznam nejmenují. Převede v nich jen odkazy na osoby a rodiny na čísla výzkumu. Osoba, kterou výzkum nenajde,
    ze seznamu vypadne; ve vlastním pravidle seznamu zůstane jako chybějící;
  - výzkum je vrací jen verzi aplikace, o které ví, že je umí číst. Soubor pro jiný program, chráněný soubor a část
    stromu je nenesou nikdy ([S6.6](S6-tree-from-another-program.md#S6.6));
  - každý seznam a pohled se slučuje zvlášť: vyhraje novější změna. Smazání je značka, která vyhraje jako každá
    jiná změna. Seznam, který v souboru chybí, se nemaže: starší soubor bez těchto záznamů nic neodebere;
  - výřez portrétu vrací výzkum až po prvním poslání stromu, které výřezy neslo. Do té doby si aplikace nechá
    vlastní;
  - výzkum nevezme seznam ani pohled, který nejde přečíst, a seznam nebo pohled nad svůj limit: 256 KiB jednoho
    záznamu, nejvýš 1000 seznamů a 200 pohledů na strom (i se značkami smazání). Takový záznam zůstane jen
    v aplikaci a přehled změn ho jmenuje ([S2.5.1](#S2.5.1)).
- **Značky Není chyba** ([A5.7](A5-tree-check.md#A5.7)) do souboru stromu nejdou. Výzkum je dostává zvlášť,
  od výzkumu 1.42.0 i značky u domu, které osoby nemají.
- **Aplikace novější než 3.41.0 (výzkum novější než 1.46.0):** stejně se posílají a vracejí i seznamy domů a materiálů
  ([A11.13](A11-lists-of-people.md#A11.13)). Starší výzkum je nedostane.
- **Platí od:** aplikace 3.37.0, výzkum 1.42.0

<!-- zdroj: app:0a1c0a22, c34a8e7a, 4017e647 src/ged-lists.ts (hlavička _STROM_LISTS/_VIEWS/_CROPS/_NOTERRS, _STROM_LIST, _STROM_VIEW, _STROM_CROP pod OBJE, MAX_LISTS 1000, MAX_VIEWS 200, MAX_DATA_CHARS, mergeAppItems novější _UPD, _DEL, MISSING_PERSON_ID) · src/research-link.ts APP_RECORDS_FEATURE app.records, researchMediaOut · src/ged-exporter.ts:1274 appRecords jen bez privacy a backTo · src/quality-dismiss.ts QUALITY_HOUSE_FEATURE · research:9e415881 src/core/apprecords.ts (data/app/lists.json, views.json, crops.json; APP_LISTS_MAX 1000, APP_VIEWS_MAX 200, APP_DATA_MAX 256 KiB UTF-8; agent nevidí; _STROM_NOTERR projde, značky jen /quality; app.unreadable, app.tooLarge) · src/core/stromapp.ts appReadsAppRecords (brána APP_READS_APP_RECORDS) · src/gedcom/export.ts:186 · 1d553cdc (_STROM_CROPS Y až po první synchronizaci s výřezy, 168 D1) · src/core/live.ts:710 quality.house · CHANGELOG.cs.md 3.37.0 „Domy, seznamy a výzkum“ · dirigent:spec/168 K1.1, P2, O3–O5 · prace/1206-app-168-u3, 1207-app-168-u4, 1206-vyzkum-168-u2, 1207-vyzkum-168-d1 -->

<a id="S2.3"></a>
## S2.3 Co výzkum s poslanými úpravami udělá

Výzkum s agentem zapíše poslání hned. Nový údaj nebo osoba z aplikace je vždy **Vodítko** s pramenem „Úpravy
v aplikaci Strom“, nikdy Doložené. Změna údaje doloženého záznamem se stane rozporem;
ve výzkumu novějším než 1.46.0 platí hned a otázka vznikne jen výjimečně. Podrobná pravidla jsou
v [R5.2](R5-conflicts.md#R5.2); přepisy pramenů z aplikace v [R3.5.1](R3-verification-and-citation.md#R3.5.1).

- **Hranice:**
  - S volbou výzkumu `sync.review on` výzkum poslání nezapíše hned. Čeká na slovo člověka v terminálu
    ([R6](R6-awaiting-action.md)); aplikace mezitím ukazuje **Čeká na potvrzení ve výzkumu.**
  - Po zápisu aplikace sama načte novou verzi výzkumu, když by se tím v aplikaci nic neztratilo.
  - Rozpory vzniklé posláním ukáže aplikace hláškou **Zapsáno, N rozporů k rozhodnutí** s **Ukázat**. Rozhoduje
    se ve výzkumu (**Rozhodnout ve výzkumu**); hodnota z aplikace do té doby v aplikaci zůstává.
- **Ovládání:** terminál: `strom config set sync.review on|off`, `strom config set sync.edits conflict|user`
  ([R5.2.1](R5-conflicts.md#R5.2.1)). Aplikace: okno **Výzkum u stromu** ukáže, co volba znamená
  („Úpravy se ve výzkumu zapíšou až po potvrzení.“).
- **Platí od:** výzkum 1.5.0; `sync.review` od 1.12.0
- **Od výzkumu 1.32.0:** `strom sync` stromu z aplikace (JSON i GEDCOM) drží společné události, role, vlastní
  události **Kmotrovství** a **Svědek při sňatku** a účastníky událostí ([A10](A10-shared-events.md)), jako převzetí
  rodokmenu ([R11.3](R11-material-from-the-user.md#R11.3)). Výzkum, který strom z aplikace převzal dřív, se sám
  neopraví; další `strom sync` z aplikace doplní, co chybí:
  - poznámku osoby nebo rodiny, kterou dřívější převzetí zkrátilo na 500 znaků, na celou (jde vrátit);
  - chybějící vlastní události kmotrovství a svědka jako nové údaje a chybějící účastníky událostí;
  - osobu nebo rodinu, kterou převzetí GEDCOM ve výzkumu 1.31 vynechalo kvůli dlouhé poznámce se znakem mimo
    základní sadu (emoji), nabídne jako novou.

  Poznámky událostí a poznámky účastníků `strom sync` ve výzkumu 1.32.0 a 1.33.0 neporovnává, a tak je nedoplní;
  aplikace je drží celé.
- **Od aplikace 3.28.0:** výzkum starší než 1.32.0 společné události a vlastní události kmotrovství a svědka
  nevrací. Aplikace je při načtení nové verze takového výzkumu převezme z předchozího stavu stromu: osobu pozná podle
  čísla ve výzkumu, událost podle typu, data, místa a hodnoty, jen když je shoda jediná. Událost, kterou výzkum
  změnil, je obyčejná událost své osoby; ostatní kopie zůstanou spojené.
- **Od výzkumu 1.34.0:** `strom sync` porovnává i poznámku události, ze souboru GEDCOM i JSON aplikace, třícestně: poznámku, kterou výzkum nemá, doplní; poznámku, kterou uživatel od
  posledního předání změnil, opraví (předchozí zůstane v historii poznámky); poznámku změněnou na obou stranách nechá
  na volbě. Odebraná poznámka nic neodebere (od výzkumu 1.44.0 ano, [S2.3.4](#S2.3.4)). Řádky, které do poznámky píše export (stav, slova záznamu, věky), vlastní
  řádky výzkumu a poznámka, kterou aplikace dává každé kopii společné události, se za úpravu nepočítají. Úpravu jde
  vrátit. Sync spuštěný agentem poznámku uživatele ani importovaného údaje nemění. Nový údaj z aplikace poznámku zatím
  nepřenáší.
  - **Která událost:** událost ze souboru se páruje s událostí výzkumu nejdřív podle jejího čísla ve výzkumu (E…),
    které soubor aplikace nese, pak podle podrobností a názvu. Poznámka jedné události nikdy neopraví jinou; u dvou
    stejných událostí jedné osoby (stejný typ, den a pramen), které nic z toho nerozliší, se poznámka nebere u žádné.
    Strom z aplikace bez úprav žádnou poznámku nezmění.
  - **Popis pojmenované události a vojenské služby (výzkum novější než 1.46.0):** do aplikace jde jako řádek poznámky
    události. Popis přepsaný v aplikaci nahradí ve výzkumu starý, smazaný zmizí i tam a řádek připsaný k němu je
    poznámka. Když popis mezitím změnil i výzkum, rozhodne člověk. Popis chybějící v souboru, který ho nikdy nenesl, se
    neodebere.
  - **Poznámka účastníka:** poznámku účastníka události (kmotra, svědka…) z aplikace výzkum 1.34.0 nebere; od
    výzkumu 1.35.0 ji bere podle [S2.3.2](#S2.3.2).
  - **Poznámky zapsané k podobné události:** `strom sync` výzkumu staršího než 1.34.0 mohl k události zapsat poznámku
    jiné události téže osoby nebo rodiny se stejným druhem, dnem, místem a hodnotou, a k účastníkovi jeho poznámku
    zkrácenou aplikací 3.28.0. Výzkum 1.34.0 to opraví sám a jednou, při prvním spuštění nové verze nebo při startu
    mostu, když na stromu nikdo nepracuje; je-li co opravit, výzkum předtím zálohuje. Vrátí poznámku, jaká byla před
    posláním, a zapsaná zůstane v historii poznámky. Poznámku události, která se od toho poslání změnila, nechá, jak je.
    - **Od výzkumu 1.35.0:** na každou takovou ponechanou poznámku čeká úkol na člověka, v **Co čeká** i v aplikaci
      ([R6.2](R6-awaiting-action.md#R6.2), [S4.4](S4-research-from-the-app.md#S4.4)): „Zkontrolovat poznámku
      {událost} ({osoba}): odeslání z aplikace Strom do ní zapsalo poznámku podobného údaje“. Úkol uvádí poznámku
      před posláním, co poslání zapsalo, a poznámku teď. Dřív o tom zůstal jen řádek v historii.

<!-- zdroj: research:src/core/sync.ts (v1.25.2) :1-19 · src/core/config.ts:285 sync.review · src/core/live.ts accepts() :1455 sync.auto write|off|mirror · app:src/ui/research-sync-ui.ts :1-21 · strings.ts sync.statePendingSub, sync.flyConflict, sync.showConflicts, sync.decideInResearch, sync.writtenConflictsSub, treeSettings.effectReview · 1.32.0: research:ac489205 src/core/sync.ts readStromJson (appPersonEvent, appParticipants; fact.new, fact.part, fact.share), research:f8eb2032 note.correct (zkrácená poznámka → celá), research:01125661 (NFD zkrácená poznámka), dirigent:prace/1113-vyzkum-json-intake-drobnosti bod 5 (vynechané osoby 1.31 → nové), postřeh 2 (sync poznámek událostí a účastníků) · 3.28.0: app:80c2ffb9 src/research-link.ts keepEventShares, EVENT_SHARE_FEATURE event.share, eventMatchKey · 1.34.0: research:4cfc233c src/core/sync.ts fact.note, fact.part.note (noteEdits, pick, smazání nic), dirigent:prace/1115-vyzkum-095-cli-drobnosti B1 · párování podle čísla: src/core/sync.ts planSync (byId `2 _STROM_EID`, sure), poznámka účastníka: src/core/stromapp.ts APP_SENDS_PART_NOTES undefined (dirigent:prace/1115-release-vyzkum-1.34.0 Průběh 22:02) · poznámky k podobné události: research:7a556be2 src/core/notefix.ts settleNotes, noteFixes (alike: druh, datum, místo, hodnota; wrongPartNote cut: aplikace před 3.29.0, poznámka > 200 B), applyNoteFixes (noteEdits, marker twin-notes-1), backupBeforeNotes; src/cli/main.ts (první spuštění verze), src/core/live.ts (start mostu) · 1.35.0: research:bb79ee54 askLeftNotes (origin sync:notes-left, waiting, kind other), assets/lang/cs.json notes.left.* · CHANGELOG.cs.md 1.35.0 „Poznámka změněná po odeslání z aplikace“ · dirigent:prace/1116-vyzkum-po-134 bod 2 -->

<a id="S2.3.1"></a>
### S2.3.1 Hlavní citace a odebraná citace z aplikace

Hlavní citaci ([A3.2.2](A3-evidence-in-the-app.md#A3.2.2)) a citaci odebranou od údaje
([A3.2.3](A3-evidence-in-the-app.md#A3.2.3)) výzkum převezme jako úpravu uživatele. Každou jde vrátit
([S2.7](#S2.7)) a historie výzkumu říká kdo a kdy.

- **Hlavní citace:**
  - citace označená v aplikaci je hlavní i ve výzkumu ([R3.4.5](R3-verification-and-citation.md#R3.4.5)); jiná
    citace téhož údaje hlavní přestane být;
  - zrušení výzkum pozná, když soubor z aplikace vychází z verze výzkumu, ve které hlavní citace byla, a u citace už
    není. U souboru, kterému výzkum nic nedal, se hlavní citace bere jen jako nastavení;
  - hlavní citaci u citace, kterou výzkum nemá, výzkum nejdřív přidá a pak označí. Když citaci nepřidá, hlavní
    nenastaví a řekne to ([S2.5.1](#S2.5.1));
  - hlavní citaci u údaje, kterému uživatel ve stejném poslání změnil datum nebo druh, výzkum nezapíše (údaj
    nespáruje); stačí ji po dalším načtení poslat znovu.
- **Odebraná citace:**
  - výzkum ji od údaje odebere a odebrání si pamatuje ([R3.4.6](R3-verification-and-citation.md#R3.4.6)). Pramen
    a jeho snímky zůstanou. Odebraná hlavní citace zruší i hlavní;
  - u společné události se odebere jednou, z té jedné společné události výzkumu;
  - odebere se jen citace, kterou údaj měl ve verzi výzkumu, ze které soubor aplikace vychází. Citace téhož pramene,
    kterou agent přidal později, zůstane.
- **Hranice:**
  - odebrání výzkum bere jen ze souboru GEDCOM, který aplikace posílá přes most, a jen u narození, úmrtí, událostí
    osoby, sňatku, událostí páru a rozvodu. Na odebranou citaci osoby, jména nebo páru se výzkum novější než 1.45.0
    vždy zeptá ([S2.6](#S2.6)), starší ji ponechá;
  - chybí-li v souboru celý pramen, nic se neodebere: pramen zůstane ve výzkumu i s citacemi a maže se ve výzkumu;
  - aplikace, která odebrání ještě neposílá, nic neodebere; citace ve výzkumu zůstane;
  - ze souboru JSON aplikace výzkum čte hlavní citaci (od verze dat 21), odebrání ne;
  - aplikace nabízí hlavní citaci jen u výzkumu, který ji drží, a u výzkumu, který odebrání nepřebírá, to řekne
    ([A3.2.3](A3-evidence-in-the-app.md#A3.2.3)). Výzkum píše `_STROM_MAIN` a `1 DATA` › `2 EVEN` jen aplikaci, která
    je čte ([A2.7](A2-loading-a-family-tree.md#A2.7)).
- Co z toho výzkum nepřevzal, aplikace vypíše jmenovitě ([S2.5.1](#S2.5.1)).
- **Platí od:** aplikace 3.29.0 s výzkumem 1.34.0

<!-- zdroj: research:355df0a5 src/core/sync.ts fact.main (op event.main, _STROM_HEAD: zrušení), fact.uncite (jen s HEAD, APP_SENDS_UNCITE, BIRT/DEAT/LifeEvent/MARR/události páru/DIV; cite.notCarried, cite.sourceRemoved, cite.olderApp, fact.noMatch, main.notCarried), :5268 · src/core/stromapp.ts:806-820 APP_READS_MAIN_CITATION, APP_SENDS_UNCITE, APP_DATA_MAIN_CITATION 21 · src/core/live.ts features citations.order, citations.main, citations.remove, sync.notWritten.codes · 4cd81f14 (vrácení) · app:src/citation-gates.ts · ZADANI_VYZKUM_hlavni-citace.md 3.2, 4.1, Upřesnění 3 a 5, V6, V7 · spec 095 K2, K3 -->

<a id="S2.3.2"></a>
### S2.3.2 Poznámka účastníka z aplikace

Bližší určení kmotra, svědka nebo jiného účastníka události (pole **Bližší určení (řemeslo, „soused“…)**,
[A10.5](A10-shared-events.md#A10.5)) upravené v aplikaci výzkum převezme jako úpravu uživatele, stejně jako poznámku
události ([S2.3](#S2.3)): poznámku, kterou výzkum u účastníka nemá, doplní; poznámku, kterou uživatel od posledního
předání změnil, opraví; poznámku změněnou od té doby i ve výzkumu, nebo bez známého předání, nechá na volbě. Úpravu
jde vrátit ([S2.7](#S2.7)).

- **Odkud:** ze souboru GEDCOM aplikace 3.29.0 a novější a ze souboru JSON aplikace s verzí dat 21 a vyšší, ze
  souboru i z toho, co aplikace posílá rovnou přes most. Ze starší aplikace, nebo ze souboru, který verzi neříká, se
  poznámka účastníka nebere.
- **Kratší poznámka:** poznámka, která je jen začátkem poznámky výzkumu, se sama nikdy nepřevezme. Strom uložený
  v aplikaci 3.28 nese delší poznámku účastníka zkrácenou i v novější aplikaci a výzkum nepozná, zda ji zkrátila
  aplikace, nebo uživatel. Za začátek se počítá i řez mezi písmenem a jeho čárkou („sedla“ ze „sedlák“) a rozlomený
  znak na konci.
  - kratší než poznámka výzkumu: `strom sync` to řekne řádkem „nepřevezme se: je kratší než ve výzkumu — zda ji
    převzít, čeká v Čeká“ a zápis založí úkol čekající na člověka „Poznámka z aplikace Strom u {událost} ({osoba}),
    {kdo}, je kratší než ve výzkumu – převzít, nebo ponechat?“ s oběma poznámkami. Úkol je v **Co čeká** i v aplikaci
    ([S4.4](S4-research-from-the-app.md#S4.4)). Aplikace 3.30.0 má v **Co se zapsalo** ([S2.5.1](#S2.5.1)) řádek
    „kratší bližší určení kmotra či svědka nepřevzato: výzkum se v Čeká na vyřízení ptá, zda ho vzít“;
  - kratší jen než to, co aplikace od výzkumu dostala (výzkum poznámku mezitím změnil): nic se nezapíše a nikdo se
    neptá.
- **Ptá se jednou:** stejný strom poslaný znovu úkol znovu nezaloží, ani po rozhodnutí. Vrácení poslání
  ([S2.7](#S2.7)) zahodí úkol, který ještě čeká.
- **Otázka není změna:** `strom sync` počítá otázku zvlášť od změn výzkumu („N změn proti výzkumu, N otázek
  k rozhodnutí“; když je jen otázka, „Z … se ve výzkumu nic nezměnilo: N otázka čeká v Čeká“). Stejný strom poslaný
  znovu, dokud otázka čeká, řekne „Otázka z dřívějšího poslání dál čeká v Čeká“ s číslem úkolu.
- **Rozhoduje člověk:** **Převzít kratší poznámku z aplikace** zapíše kratší poznámku u účastníka, **Ponechat poznámku
  výzkumu** nechá poznámku výzkumu; úkol je v obou případech hotový. Agent rozhodnutí provede jen podle odpovědi
  člověka na úkol ([R6.6](R6-awaiting-action.md#R6.6)). Když se poznámka výzkumu od dotazu změnila, převzetí nic
  nezapíše a řekne to.
- **Hranice:** poznámka, kterou soubor už nemá, nic neodebere. Poznámka se bere jen u účastníka ve stejné roli a jen
  u události, kterou výzkum spáruje jistě ([S2.3](#S2.3), Která událost).
- **Ovládání:** terminál: **Co čeká** → úkol → **Převzít kratší poznámku z aplikace** nebo **Ponechat poznámku
  výzkumu**; `strom sync note T… take|keep`.
- **Platí od:** výzkum 1.35.0 (aplikace 3.29.0, data 21); řádek v **Co se zapsalo** od aplikace 3.30.0

<!-- zdroj: research:bb79ee54 src/core/stromapp.ts APP_SENDS_PART_NOTES "3.29.0", appSendsPartNotes · research:28237d57 APP_DATA_PART_NOTES 21, appDataPartNotes · src/core/sync.ts planSync partNotes, partNoteDiff (add / correct / pick; mine podle role a osoby; given; p.note povinná: odebraná nic; jen sure), cutShort (noteLine, NFD), sentNote (U+FFFD, půlka páru) · research:fb94435f src/core/shorternote.ts SHORTER_ORIGIN sync:note-shorter, shorterAsked (jednou, dropped ne), askShorterNote (waiting, kind other), decideShorterNote (personWrites nebo answers; shorter.changed) · src/commands/sync.ts sync note (person, agentMay s odpovědí) · src/cli/menu-waiting.ts shorterNote (take/keep) · assets/lang/cs.json ui.sync.do.note.shorter, note.shorter.*, ui.wait.a.shorter.* · CHANGELOG.cs.md 1.35.0 „Poznámka účastníka z aplikace Strom“ · app:2c2cec57 strings.ts sync.nw note.shorter, participantNote · dirigent:prace/1116-vyzkum-po-134, 1116-vyzkum-poznamka-kratsi, 1116-vyzkum-app-data-part-notes · research:7a4b3e5c src/commands/sync.ts asksPerson (otázka ≠ změna), ui.sync.title.asks / title.both / done.asks / done.asked, ui.sync.waiting; src/core/sync.ts planSync waiting (shorterWaiting) -->

<a id="S2.3.3"></a>
### S2.3.3 Pořadí sňatků z aplikace

Ruční pořadí sňatků osoby ([A6.1.7](A6-views.md#A6.1.7)) výzkum při `strom sync` převezme jako slovo uživatele.
Zapíše ho k osobě jako pořadí jejích rodin s ruční značkou a podle něj pak řadí rodiny osoby ve svých souborech.

- **Odkud:** ze souboru GEDCOM aplikace (řádky `FAMS` a `_STROM_FAMS_ORDER MANUAL`,
  [A2.7](A2-loading-a-family-tree.md#A2.7)) a ze souboru JSON (pořadí svazků a značka ručního pořadí). Pořadí bez
  značky (jiný program, starší aplikace) nic neupraví; strom bez úpravy pořadí nic nezmění.
- **Řádky `strom sync`:**
  - „{n}. {kdo}: sňatky v pořadí zadaném ručně — 1. {partner} · 2. {partner}“ → „zapsáno jako pořadí sňatků“;
  - bez kopie, kterou výzkum aplikaci dal, a s vlastním ručním pořadím výzkumu: „jen po výběru (--only)“;
  - „{n}. {kdo}: sňatky znovu v pořadí podle dat“ → „ruční pořadí zrušeno (v aplikaci podle dat)“. Pořadí rodin
    zůstane, zmizí jen ruční značka.
- **Podle dat** se do výzkumu vrátí jen tehdy, když aplikace značku zná (soubor JSON s verzí dat 28 a vyšší, nebo
  aplikace, kterou výzkum zná jako takovou), kopie od výzkumu měla pořadí ruční, výzkum ho má ruční a poslání není
  jen část stromu. Zapíše se jen při `strom sync` člověka (terminál nebo most aplikace). Agent ho nezapíše:
  „nezapsáno: zpět na pořadí podle dat vrací jen uživatel“.
- **Výstupy výzkumu:** soubor GEDCOM píše rodiny osoby (`FAMS`) v jejím pořadí. `_STROM_FAMS_ORDER MANUAL` je jen
  v souboru pro aplikaci Strom (`output/tree-strom.ged`, `strom export gedcom --for strom`, most), nikdy
  v souboru pro jiné programy (`output/tree.ged`). Příjmení po posledním sňatku se u osoby s ručním pořadím bere
  z posledního v pořadí ([A4.6.1](A4-surnames-and-families.md#A4.6.1)).
- **Starší výzkum:** výzkum bez pořadí sňatků (most bez funkce `person.marriageOrder`) pořadí nezná. Aplikace pak
  při načtení verze výzkumu, při navazujícím načtení i při rozhodnutí rozporu nechá osobě dosavadní pořadí a značku:
  osoby páruje podle REFN, sňatky podle REFN partnera, nové sňatky z výzkumu jdou za ostatní. S novějším výzkumem
  rozhoduje pořadí výzkumu.
- **Hranice:** soubor rodokmenu z aplikace a strom JSON převzaté do výzkumu ruční pořadí drží. Vrátit jde jako jiné
  poslání ([S2.7](#S2.7)): krok `person.order` vrátí předchozí stav.
- **Ovládání:** aplikace: **Poslat** ([S2.2](#S2.2)); terminál: `strom sync`, `strom sync --only <čísla>`.
- **Platí od:** výzkum 1.38.0, aplikace 3.33.0

<!-- zdroj: research:c738aa1c src/core/sync.ts planSync marriage.order (famsManual, user / pick bez base s vlastním ručním; remove jen knows: strom-json dataVersion ≥ APP_DATA_FAMS_ORDER 28 nebo appKnowsFamsOrder, !partial, b.famsManual, o.famsManual), apply (remove jen person = tree.personWrites, jinak kept; families zůstanou, manual pryč; undo person.order) · src/commands/sync.ts:237 ui.sync.do.order(.dates|.kept), ui.sync.do.pick · assets/lang/cs.json ui.sync.marriage.order, marriage.order.dates, do.order* · src/gedcom/export.ts familiesInOrder, _STROM_FAMS_ORDER jen Strom soubor (appKnowsFamsOrder, liveged.ts unknown true) · src/core/stromapp.ts APP_KNOWS_FAMS_ORDER · research:583fde87, 1d4311d0, d0b1974e (importGedcom fromApp, importStromJson manualOrder; married.ts; live.ts BRIDGE_FEATURES person.marriageOrder) · app:81fd1055 src/research-link.ts keepMarriageOrder (MARRIAGE_ORDER_FEATURE; REFN osob a partnerů; načtení, navazující načtení, rozpor) · spec 152 -->

<a id="S2.3.4"></a>
### S2.3.4 Odebrané a přepsané v aplikaci: poznámky, jména, vyprávění, materiály a pramen

Výzkum porovná poslaný strom třícestně: se stavem, který aplikace od výzkumu naposledy dostala, a se stavem výzkumu
teď. Co uživatel v aplikaci odebral nebo přepsal a výzkum od té doby nezměnil, výzkum zapíše jako úpravu uživatele.
Nic se nemaže natrvalo: předchozí znění zůstane v historii a jde vrátit.

| Údaj | Odebrán v aplikaci | Přepsán v aplikaci | Vrátí ve výzkumu |
|---|---|---|---|
| poznámka osoby a páru | stažena s důvodem „odebráno v aplikaci Strom“; odebrané jen některé řádky = oprava | oprava na místě, nikdy druhá poznámka vedle | `strom note restore` |
| poznámka události | odebrané řádky ubudou; žádný řádek = poznámka pryč | oprava ([S2.3](#S2.3)) | `strom sync undo` |
| poznámka účastníka | stažena | oprava ([S2.3.2](#S2.3.2)) | `strom sync undo` |
| další jméno, které dal uživatel nebo převzatý rodokmen | staženo s historií | nové zapsáno, staré staženo, nikdy dvě jména | `strom name restore` |
| vyprávění osoby nebo rodiny | odloženo s důvodem | nahradí vyprávění výzkumu, předchozí odloženo | `strom story restore` |
| poznámka materiálu | stažena s důvodem | oprava s historií | `strom note restore` |
| poznámka pramene (od výzkumu 1.49.0) | odvolána, když ji výzkum mezitím nezměnil; jinak jen nahlášena | oprava | `strom sync undo` |
| autor a archiv pramene | odebrán (archiv jen vlastní archiv pramene, ne archiv knihy) | zapsán, předchozí v historii | `strom sync undo` |

- **Hlídá kód:**
  - **změněno na obou stranách:** co výzkum od předání změnil, se nestáhne ani nepřepíše. Přepsaná poznámka (i
    poznámka pramene), vyprávění, autor nebo archiv pramene jsou pak volba ve výzkumu; na odebrané se výzkum zeptá
    ([S2.6](#S2.6)); ve výzkumu to jde odebrat i příkazem (`strom note retract …`, `strom name retract …`, `strom
    story retract …`, `strom input edit I… --title ""`);
  - **bez stavu, ze kterého odeslání vychází** (starší výzkum, první odeslání): nic se nestáhne, jen nahlásí; přepsané
    vyprávění, autor a archiv pramene jsou volba ve výzkumu;
  - na jméno ze záznamu, přepis a stranu pramene odebrané v aplikaci se výzkum zeptá: slova záznamu odeslání samo
    nikdy nestáhne;
  - za úpravu se nepočítá poznámka zkrácená aplikací ani poznámka narození, kterou aplikace drží v poznámce osoby.
    Soubor aplikace, který nenese datum žádného materiálu (třeba poslaný ručně přes `strom sync`), žádné datum
    materiálu neodebere;
  - odeslání, ve kterém něco chybí a výzkum to nestáhl, nikdy neřekne „nic nového“: řekne počet nezapsaných změn
    s důvodem a počet otázek. Nezměněný strom je 0 změn bez hlášky;
  - **synchronizace spuštěná agentem** poznámku události, poznámku účastníka ani další jméno uživatele nestáhne
    a nepřepíše: na odebrané se zeptá člověka, přepsané jen řekne. Vyprávění, které přinese soubor, zapíše jako
    koncept ke schválení člověkem ([R6.3.2](R6-awaiting-action.md#R6.3.2)); náhled to řekne předem („zapíše se jako
    koncept příběhu – schválí ho uživatel“).
- **Pramen má autora:** `strom source add|edit --author "…"` (prázdný ho smaže), `strom source show`; export ho nese
  jako autora pramene. Z aplikace ho výzkum čte z pole autora, nebo z řádku poznámky pramene „Autor: …“.
- **V aplikaci:** nezapsaná změna v **Co se zapsalo** ([S2.5.1](#S2.5.1)) řekne, čeho se týká: **Vyprávění**,
  **Autor pramene**, **Archiv pramene**, **Údaj přílohy (název)** nebo **Údaje přílohy (datum, poznámka)**.
- **Ovládání:** terminál: `strom note restore`, `strom name restore`, `strom story restore P…`,
  `strom story show P… --history`, `strom person show P…` (vyprávění osoby), `strom sync undo I…`. Aplikace: jen
  odeslání.
- **Platí od:** výzkum 1.44.0; otázka na odebrané ve výzkumu novějším než 1.45.0 (do té doby se jen nahlásilo); druh
  údaje u nezapsané změny od aplikace 3.39.0; poznámka pramene od výzkumu 1.49.0 s aplikací 3.44.0 (**Co se pošle**
  i nezapsané změny ji jmenují **Poznámka pramene**)

<!-- zdroj 1.49.0: research:7ec14315 (source.note; sync undo) · app:635b7cad strings.ts sourceNote · app:docs/ZADANI_VYZKUM_214-ged-citace.md §4 -->

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 · research:d2c532b8 (hláška místo „nic nového“), 54b21fae, 76d6d840 (poznámka osoby a páru), 2aecce96 (starší kopie bez _STROM_HEAD), 6bbfc776 (poznámka faktu a účastníka, další jméno, přepis a strana pramene), 10f73327 (agentův sync: poznámka faktu, účastníka, jméno uživatele jen sync.origin), f2c08123, 6902b7ed (materiály, datum jen s daty souborů), 1735c17a (vyprávění: story restore|retract, story show --history, person show), 234da68c (autor a archiv pramene, source add|edit --author, AUTH, řádek „Author|Autor:“), f6279a60, fc6a7170 (agentův sync: vyprávění jako koncept, náhled) · src/core/sync.ts storyDiff, notesDiff, mediaGone · assets/lang/cs.json ui.sync.do.story.draft · app:9d01c92f strings.ts sync.nwWhat · CHANGELOG.cs.md 1.44.0 · dirigent:spec/195 -->

<a id="S2.4"></a>
## S2.4 Archiv Stromu a výzkum bez agenta

Archiv Stromu a výzkum, který čeká na svého agenta, strom z aplikace zrcadlí: platí slovo z aplikace. Zapíší
každé poslání hned, i když je zapnuté `sync.review`.

- **Hranice:**
  - Změna údaje doloženého záznamem nezaloží rozpor; údaj ze záznamu se stáhne s důvodem. Rozpor rodičů a rozpor
    odebrané osoby vznikají i tady ([R5.2.1](R5-conflicts.md#R5.2.1)).
  - Co se v aplikaci smaže, výzkum odloží s důvodem a jde to vrátit.
  - Co Archiv Stromu má a toto okno aplikace nikdy nemělo, archiv nesmaže. Aplikace to u nezapsaných úprav
    uvede: **Archiv Stromu ji pořád drží: toto okno tyto údaje nikdy nemělo**.
  - Úkoly ověřit přepis z aplikace tu nevznikají, protože nikdo nečte
    ([R3.5.1](R3-verification-and-citation.md#R3.5.1)).
- **Platí od:** výzkum 1.12.0

<!-- zdroj: research:src/core/sync.ts (v1.25.2) :2283-2287 mirror = actsAsArchive, gone :2355 · app:strings.ts treeSettings.effectArchive, sync.notWrittenKept, sync.archiveBridgeDownSub · spec 002 -->

<a id="S2.5"></a>
## S2.5 Co výzkum nepřijme

Výzkum může poslání odmítnout celé, nebo zapsat jen část. Úpravy, které nezapsal, zůstávají v aplikaci a nic se
neztratí.

| Kdy | Co aplikace řekne |
|---|---|
| strom je větší než 200 MB | strom je na poslání takto příliš velký; lze ho vyexportovat jako GEDCOM a načíst ve výzkumu |
| strom patří jinému výzkumu | tento strom patří jinému výzkumu |
| strom nevypadá jako rodokmen tohoto výzkumu | lze ho vyexportovat a načíst ve výzkumu jako jiný rodokmen |
| strom přišel prázdný nebo nečitelný | strom přišel prázdný nebo nečitelný |
| výzkum strom právě přebírá | výzkum tento strom právě přebírá |
| kopie stromu ještě nemá čísla osob výzkumu | **Neodesláno.** Nejdřív je potřeba **Načíst verzi výzkumu** |

- **Hranice:**
  - Zápis výzkum odloží, když je strom zapečetěný na jiném počítači (**Převzít na tomto počítači**), když soubory
    ve složce v cloudu ještě nejsou stažené, nebo když je plný disk. Úpravy do té doby čekají neodeslané.
  - Zapíše-li výzkum jen část, aplikace ukáže **Zapsáno N, nezapsáno M** a u každé nezapsané úpravy důvod
    (například „nemá společný základ: je potřeba vybrat ve výzkumu“).
  - Po odmítnutí se automatické posílání zastaví. Samo se znovu pošle až po další úpravě.
- **Ovládání:** aplikace: **Výzkum úpravy nepřijal** v panelu výzkumu, **Zkusit znovu**, **Podrobnosti (k předání)**
- **Platí od:** aplikace 3.11.0 (výzkum 1.12.0); odložený zápis od výzkumu 1.20.0
- **Od výzkumu 1.26.0:** velký rodokmen (zhruba 1 500 osob a víc) převzatý ve Windows se zapíše celý. Dřív skončil
  chybou gitu o příliš dlouhém příkazu (ENAMETOOLONG) a nezapsalo se nic.
- **Od výzkumu 1.34.0:** výzkum odmítne i malý jiný strom poslaný pod jeho propojením (třeba ukázkový strom), ve
  kterém z rodokmenu výzkumu zůstala méně než polovina osob: z poslaných osob má číslo výzkumu méně než 10 % (při
  10 a více poslaných) nebo žádná (při 5 a více). Nic se nezapíše a úpravy zůstanou v aplikaci. Je-li to záměr, vezme takový soubor
  terminál: `strom sync <soubor> --force`.

<!-- zdroj: research:src/core/sync.ts (v1.25.2) SYNC_MAX_BYTES :1325, tree.empty :1218, tree.other-research :2038, tree.foreign :2068, tree.no-ids :2345 · src/core/live.ts seal.foreign, tree.not-downloaded, disk.full · app:src/research-write-held.ts · strings.ts sync.refusedCodes, sync.refusedDetails, sync.noIdsToast, sync.held, sync.writtenCount, sync.notWrittenPick, sync.rejectedAutoSub · 1.26.0: research:src/core/git.ts commitAll po částech (commit 0e7238fc) · 1.34.0: research:4a5887dc src/core/sync.ts planSync (jiný strom: poslaných ≥ 10 a s id výzkumu < 10 %, nebo ≥ 5 a žádná; kept < given/2, strangers > 0; --force) · CHANGELOG.cs.md 1.34.0 „Jiný rodokmen pod jménem výzkumu“ · prace/1115-vyzkum-cizi-strom -->

<a id="S2.5.1"></a>
### S2.5.1 Nepřevzaté změny jmenovitě

Výzkum, který ke každé nepřevzaté změně posílá důvod jako kód, dostane v aplikaci u každé takové změny vlastní řádek
s důvodem jejími slovy.

- **Hláška:** když výzkum z poslání nic nepřevzal, ale změny pojmenoval: „Výzkum nepřevzal 3 změny. Zůstávají tady
  v aplikaci.“ s **Ukázat**. Oddíl poslání v panelu výzkumu má nadpis „Výzkum nepřevzal 3 změny“. Takové poslání
  nikdy neříká „nic nového“.
- **Seznam:** **Co se zapsalo** ([S2.2.1](#S2.2.1)) má u každé nepřevzaté změny řádek osoba · údaj · pramen (osoba
  a pramen se dají otevřít, co není známé, se vynechá; „Změna“, když není známá osoba ani pramen) a důvod:

| Kdy | Co aplikace řekne |
|---|---|
| starší aplikace, která odebrání citace neposílá | citace ve výzkumu zůstává: tato verze aplikace odebrání ještě neposílá |
| v souboru chybí celý pramen | pramen zůstává ve výzkumu i s citacemi; pramen se maže ve výzkumu |
| pramen zmizel z celé osoby nebo rodiny | citace ve výzkumu zůstává; odebrat ji jde tam |
| hlavní citace u citace, kterou výzkum nepřidal | hlavní citace nenastavena: výzkum tuto citaci nepřevzal |
| údaj se nespároval | výzkum tento fakt nenašel (změnilo se datum nebo druh) |
| výzkum údaj mezitím stáhl | výzkum tento fakt mezitím stáhl; do aplikace se už nevrátí |
| v souboru chybí osoba, údaj, jméno, dítě nebo partner a výzkum to neodvolal ([S2.6](#S2.6)) | odebráno tady, ve výzkumu zůstává: toto okno údaj nemělo, nebo výzkum tento druh neodebírá |
| osoba sloučená v aplikaci s jinou | osoba je tady sloučená s jinou; ve výzkumu jsou zatím dvě |
| osoba odebraná mezitím jinde | osoba byla mezitím odebrána jinde; po načtení výzkumu zmizí i zde |
| svědci páru, u kterého výzkum svatbu nemá | svědci nezapsáni: výzkum u tohoto páru svatbu nemá |
| na totéž už čeká rozpor | na totéž už čeká otevřený rozpor |
| pozdější poslání z jiného okna | pozdější poslání z jiného okna fakt změnilo; tato kopie je starší |
| potvrzení údaje, který výzkum mezitím změnil | potvrzení nepřevzato: výzkum fakt mezitím změnil |
| vztah dítěte slovem, které výzkum nezná | vztah dítěte: výzkum toto slovo nezná |
| skupinu tvarů příjmení výzkum mezitím změnil | skupinu tvarů příjmení výzkum drží (mezitím ji změnil) |
| skupina tvarů příjmení s varováním | skupina tvarů příjmení: ve výzkumu jen s varováním |
| hodnota z importu nebo od uživatele, kterou agent jen navrhne | hodnota z importu nebo od uživatele: výzkum ji jen navrhne |
| osoba se nespárovala | výzkum osobu nespároval |
| zápis, který výzkum chtěl udělat a nepovedl se | zápis ve výzkumu se nepovedl |
| kód, který aplikace nezná | nepřevzato |

- Změny, které výzkum zapsat chtěl a nepovedlo se, jsou ve stejném seznamu, ne ve vlastní hlášce. Důvody, které
  aplikace uváděla už dřív (čeká na volbu, archiv ji drží, osoba odebraná, vzato zpět), zůstávají jejich dosavadními
  slovy.
- **Údaj, který výzkum mezitím stáhl** (`strom event retract`, [R3.1](R3-verification-and-citation.md#R3.1)) po verzi,
  ze které soubor aplikace vychází: odebrání citace, hlavní citace, nová citace, poznámka, podrobnost ani potvrzení
  takového údaje se nezapíší a každá z nich má v seznamu řádek s tímto důvodem. Citace staženého údaje ve výzkumu
  zůstanou. Terminál při `strom sync` píše „nezapíše se: výzkum tento údaj mezitím stáhl (do aplikace se už
  nevrátí)“.
- Řádek nové citace, kterou výzkum nepřevzal, uvádí všechny citované prameny, které strom má, i pramen v aplikaci
  nový.
- Co výzkum nezapsal, zkusí se s dalším odesláním znovu ([S2.2.1](#S2.2.1)) a důvod se řekne pokaždé. Kolik smazání
  výzkum převzal, na kolik se ptá a kolik jich ponechal, řekne **Odvoláno ve výzkumu: N**, **Čeká na rozhodnutí: N**
  a **Ponecháno ve výzkumu podle dřívějšího rozhodnutí: N**.
- Pozdější stav výzkumu doplní tentýž seznam bez hlášky.
- **Čeho se změna týká:** od aplikace 3.39.0 řádek nezapsané změny pojmenuje i vyprávění, autora pramene, archiv
  pramene a údaje přílohy ([S2.3.4](#S2.3.4)).
- **Seznam osob a pohled tabulky** ([S2.2.4](#S2.2.4)), které výzkum nevzal, mají řádek „seznam osob“ nebo „pohled
  tabulky“ · název a důvod: „výzkum ho nedokázal přečíst; zůstává jen tady v aplikaci“, nebo „přes limit výzkumu
  (velikost nebo počet seznamů a pohledů); zůstává jen tady v aplikaci“. Platí od aplikace 3.37.0 s výzkumem 1.42.0.
- **Zeptat se agenta:** aplikace novější než 3.41.0 má u nepřevzatých změn odkaz, který otázku na ně předá agentovi
  výzkumu ([A1.7](A1-the-app-in-brief.md#A1.7)).
- **Hranice:** výzkum bez kódů se chová jako dřív: poslání, ze kterého nic nepřevzal, hlásí „Výzkum z tohoto
  poslání nic nového nepřevzal.“ Důvody u citací (první tři řádky tabulky) posílá výzkum jen aplikaci, která hlavní
  citaci čte; starší aplikace je nedostane.
- **Platí od:** aplikace 3.29.0 s výzkumem 1.34.0; seznamy osob a pohledy tabulky aplikace 3.37.0 s výzkumem 1.42.0;
  důvody a počty u smazání aplikace novější než 3.40.0 s výzkumem novějším než 1.45.0

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 strings.ts notWrittenGone, person.merged, witness.noMarriage, cite.notCarried, asksToDecide, goneRemovedN, goneKeptN · app:42743a55 src/ui/research-changes-ui.ts nwAppRecordRow · strings.ts sync.nw.app.unreadable, app.tooLarge, typeList, typeView · research:9e415881, 1d553cdc src/core/apprecords.ts notWritten app.unreadable, app.tooLarge -->
<!-- zdroj: app:1e10a1dd src/ui/research-sync-ui.ts:1985-2005 (SYNC_NW_CODES_FEATURE, notTakenToast, nothingTakenToast), :2849 notTakenTitle · src/ui/research-changes-ui.ts nwReason, NW_TODAY_WHY · strings.ts sync.notTakenToast, notTakenTitle, nw.*, nwUnknown, nothingTakenToast · research:355df0a5 src/core/sync.ts notWritten codes, skipped codes, /status sends[].notWritten (nejvýš 50) · ZADANI_VYZKUM_hlavni-citace.md V4, V5 · spec 095 K3.4 · event.retracted: app:bcf456ee strings.ts sync.nw.event.retracted (notWritten i skipped), src/ui/research-changes-ui.ts nwRowParts more (cites) · research:4a5887dc src/core/sync.ts retractedDiff (code event.retracted: fact.uncite, fact.main, fact.cite s cites, fact.note, fact.detail, fact.confirm), cli/ui.ts + cs/de/pl.json ui.sync.do.event.retracted · prace/1115-vyzkum-095-retract · app:abfaf2ea -->

<a id="S2.6"></a>
## S2.6 Osoba odebraná v aplikaci

Co se v aplikaci smaže, přenese se s dalším odesláním do výzkumu: osoba, údaj, jeho podrobnost, účastník, dítě,
partner, pár, další jméno, poznámka i vyprávění. Výzkum to odvolá a v historii ponechá i s důvodem; natrvalo nezmizí
nic a odeslání jde vrátit (`strom sync undo`). Kde údaj dokládá záznam nebo není jisté, že smazání platí, výzkum se
zeptá. Co neodvolal, aplikace jmenuje s důvodem ([S2.5.1](#S2.5.1)). Archiv Stromu odebrání zrcadlí ([S2.4](#S2.4)).

- **Hlídá kód:** co výzkum se smazáním udělá:
  - **odvolá ho sám**, když údaj nedokládá záznam, výzkum ho mezitím nezměnil a okno aplikace, které posílá, ho
    prokazatelně mělo (byl ve verzi, ze které jeho data vycházejí);
  - **zeptá se** v **Čeká na vyřízení** ([R5.6.1](R5-conflicts.md#R5.6.1)), když údaj dokládá záznam, když ho výzkum
    mezitím změnil, nebo když není jisté, že ho okno mělo. Zeptá se i na každou osobu, když najednou zmizelo víc než
    10 osob a zároveň víc než desetina stromu, a na každé smazání, když synchronizaci spustil agent. Přepis a stranu
    pramene a citaci osoby, jména nebo páru nikdy neodebere bez otázky;
  - **jen to nahlásí**, když okno údaj nikdy nemělo, soubor je jen část stromu, nebo odeslání nenese verzi, ze které
    vychází.
- Osoba sloučená v aplikaci s jinou není smazaná osoba; výzkum ji neodvolá.
- Na totéž smazání se výzkum ptá jednou. Co se rozhodne ponechat, zůstane.
- **Vrácení:** smazání vrácené v aplikaci přes **Zpět** a odeslané z okna, které o smazání ví, vrátí údaj i ve výzkumu
  a čekající otázka se uzavře. Okno, které o smazání neví, odvolaný údaj nevrátí.
- Co se smazalo dřív a ve výzkumu zůstalo, čeká v jedné položce ([R6.1](R6-awaiting-action.md#R6.1)).
- **Hranice:** když jedno okno aplikace osobu odebere a jinde se mezitím upraví, výzkum se zeptá, zda osoba ve
  stromu zůstane ([R5.2](R5-conflicts.md#R5.2), bod 6). Aplikace ukáže jednu otázku na osobu:
  - **Odebráno v jiném okně:** **Vrátit do stromu**, nebo **Nechat odebranou**;
  - **Upraveno jinde:** **Odebrat ze stromu**, nebo **Nechat ve stromu**.
  Rozhodnutí potvrzuje výzkum. Pak aplikace načte jeho verzi.
- **Platí od:** výzkum novější než 1.45.0 s aplikací novější než 3.40.0. Starší výzkum osobu ani údaj sám nesmaže, jen
  si odstranění poznamená; poznámky, další jména, vyprávění, údaje materiálů a autora a archiv pramene stáhne od verze
  1.44.0 ([S2.3.4](#S2.3.4)). Otázka odebrané osoby od aplikace 3.16.0 (výzkum 1.20.0)
- **Od aplikace 3.32.0:** totéž platí pro osoby z vráceného sloučení stromů ([A8.12](A8-merging-trees.md#A8.12)).
  Sloučení, které do výzkumu ještě neodešlo, se vrátí jen v aplikaci a výzkum nedostane nic. Sloučení už odeslané
  aplikace vrátí hned a co odebrala, přejde do výzkumu s dalším odesláním podle pravidel výše. Celé odeslání jde vzít
  zpět i krokem v terminálu výzkumu `strom sync undo I…` s **Kopírovat**; když aplikace číslo toho odeslání nezná,
  odkáže sem. U výzkumu 1.45.0 a staršího je ten krok potřeba: do té doby výzkum při příští verzi osoby vrátí
  a aplikace je nabídne k odebrání ([A8.13](A8-merging-trees.md#A8.13)).
- **Od výzkumu 1.39.0:** chybějící údaj se hlásí („… už v něm není — …“) jen tam, kde ho aplikace mohla poslat:
  - narození a bydliště osoby, které nemají datum, místo, hodnotu, příčinu, věk, dům, účastníky ani pramen
    (poznámka nanejvýš se stavem údaje), aplikace neposílá; jejich chybění se už nehlásí. Smrt bez ničeho a každý
    jiný prázdný údaj aplikace posílá, takže jejich chybění dál znamená smazání v aplikaci;
  - absolvování (GEDCOM `GRAD`), které aplikace drží jako **Vzdělání**, se nepočítá za nové vzdělání ani za
    smazané absolvování;
  - hodnota bydliště páru, kterou aplikace drží v poznámce, se nepočítá za poznámku upravenou v aplikaci.

<!-- zdroj: research:3adc67c5, 8e4dce94, 0ed4359b, e04f4a89, 2fc267b1 src/core/sync.ts deletedHere, backedDeletion, src/core/deletions.ts · app:649036d0, da6facd5, b11e8a01, 6c6b1651, 51ae307f, 33791ed8, 3b6d04f1 src/deleted-things.ts · research:a164e67c, ca288746 src/core/sync.ts bareFact (BARE_DROPPED BIRT, RESI; ne rodina; STATUS_WORDS lead/possible), planned fact.gone !bareFact, kindOf GRAD → EDUC, snapshotOfTree coupleResi · assets/lang/cs.json ui.sync.fact.gone · test/cli/sync-bare-facts.test.ts · CHANGELOG.md 1.39.0 „Sending the tree from the Strom app“ · app:7508fd23 src/merge/undo-view.ts undoResearchView (deletionsGo: resSentGoes, resUndoStepChoice; jinak resSent, resUndoStep, resComesBack), src/ui/deleted-things-ui.ts deletionsTakenByResearch (sync.deleted) -->
<!-- zdroj: research:src/core/sync.ts (v1.25.2) :1-19 „What the app no longer has is only reported“, gone :2355 · app:src/ui/research-removed-ui.ts :1-14 · strings.ts sync.notWrittenReport, conflict.person.* · CHANGELOG.cs.md 3.16.0 · 3.32.0: app:debf50cc src/ui/merge-history-ui.ts (resSent, resUndoStep / resUndoHelp), undoResearchStep (jen záznam I\d+), src/help/topics.ts:38 HELP_LINKS.mergeUndoResearch = 'S2.6' · strings.ts mergeWizard.resSent, resUndoStep, resUndoHelp, resUndoHelpLink, resComesBack, copy · research:src/commands/sync.ts:627 sync undo · spec 134 K9.3 -->

<a id="S2.6.1"></a>
### S2.6.1 Pramen smazaný v aplikaci

Pramen, který člověk smaže v aplikaci u stromu z výzkumu, který upravuje (ne sleduje), výzkum s dalším zápisem změn
odvolá ([R3.10](R3-verification-and-citation.md#R3.10)): citace se v prameni uchovají a `strom source restore` ho
vrátí. Sledovaný strom maže pramen rovnou ve výzkumu ([A3.1.2](A3-evidence-in-the-app.md#A3.1.2)).

- **Co aplikace při smazání ukáže:**
  - výzkum, který smazání pramene umí, s běžícím mostem: dialog **Smazat pramen?** s náhledem z výzkumu jako u
    sledovaného stromu. Pramen se smaže jen v aplikaci a jde vrátit přes **Zpět**;
  - výzkum, který to umí, bez mostu: dosavadní potvrzení a věta „Výzkum pramen odvolá při dalším zápisu změn.“;
  - výzkum, který to neumí: dosavadní potvrzení a věta „Výzkum pramen ponechá a při dalším načtení se vrátí.“;
  - když aplikace výzkum nezná, dosavadní potvrzení.
- Soubor pro výzkum smazané prameny jmenuje: jen prameny výzkumu, které v souboru chybí, nejvýš 50. Pramen vrácený
  přes **Zpět** se nejmenuje.
- **Hlídá kód:** výzkum pramen odvolá, jen když:
  - zápis spustil člověk, ne agent;
  - soubor je celý strom, který výzkum aplikaci dal, a nese stav výzkumu, ze kterého vznikl;
  - pramen v souboru nikdo necituje;
  - výzkum pramen má a ještě ho neodvolal.

  Jinak nesmaže nic. Smazaný pramen se už nevrátí s pozdějším souborem z aplikace ani importem.
- **Změny** a **Co se zapsalo:**
  - řádek **Smazaný pramen**; když poslání čeká ve výzkumu na potvrzení, s poznámkou „čeká ve výzkumu na potvrzení“;
  - nepřevzaté smazání s důvodem: „pramen neodvolán: soubor je jen část stromu“, „… ve stromu je dál citovaný“,
    „… ve výzkumu není“, „… už je odvolaný“, „… soubor nenese stav výzkumu, ze kterého vznikl“, „… zápis nespustil
    člověk“;
  - citace na pramen, který výzkum už odvolal, se nezapíše („pramen je ve výzkumu odvolaný; citace na něj se
    nezapíše“). U takového řádku je **Obnovit pramen ve výzkumu** (přes most), bez mostu věta „pramen jde obnovit
    ve výzkumu“.
- **Ovládání:** aplikace: **Prameny** → koš u pramene, pak **Poslat** ([S2.2](#S2.2)).
- **Platí od:** aplikace 3.31.0 s výzkumem 1.36.0

<!-- zdroj: app:810319cb src/source-retract.ts sourceRetractEditModeIn (preview / plain / old / unknown), ResearchLink.deletedSources, deletedSourcesToSend (_STROM_SOURCE_DELETED, jen chybějící, max 50, zapomene se po Zpět a po odvolání) · src/ui/research-changes-ui.ts (sourceDeleted, reviewWait při sent.state pending, nwSourceRow, restoreTail now/later) · strings.ts sources.retract.editMode, editModeOld, changes.sourceDeleted, reviewWait, restoreSource, restoreLater, sync.notWritten source.retract-skipped:*, source.retracted · research:e6bbfb40 src/core/sync.ts sourcesDeleted, plan source.retract (notPerson, noHead, partial, stillCited, unknown, retracted), withholdDeleted (spec 117 J6) · SPEC.md 1120-app-117-smazani · spec 117 K1.4, §4 -->

<a id="S2.7"></a>
## S2.7 Vrácení poslání

Poslání jde ve výzkumu vrátit. Úpravy v aplikaci přitom zůstanou; z výzkumu odejdou jen změny toho poslání.

- **Hranice:**
  - Z aplikace jde vrátit poslední poslání do 7 dní. Potvrzuje se v terminálu výzkumu.
  - Po vrácení aplikace nic dalšího nepošle, dokud se nezvolí: **Poslat znovu**, nebo vrácení ponechat volbou
    **Načíst verzi výzkumu** (nahradí úpravy z aplikace, záloha zůstane).
  - Načtení verze výzkumu jde vrátit volbou **Vrátit stav před načtením**.
- **Ovládání:** aplikace: **Výzkum → Další → Vrátit poslední poslání** · terminál: `strom sync undo`
- **Platí od:** aplikace 3.4.0, výzkum 1.0.0
- **Od výzkumu 1.26.0:** vrátit poslání (`strom sync undo`) a zahodit poslaný strom, který čeká (`strom sync
  discard`), smí jen člověk; agentovi výzkum odmítne. Úpravy v aplikaci po zahození zůstanou a jdou poslat znovu.
- **Od aplikace 3.29.0:** vrácené poslání, které neneslo osoby tohoto stromu (záznam výzkumu o poslání jmenuje jiný
  strom aplikace, nebo poslaná verze skoro nejmenuje jeho osoby), se znovu nenabízí ani nepošle. Panel výzkumu
  řekne „To poslání neneslo osoby tohoto stromu, proto se znovu neposílá. Načtením verze výzkumu vrácení zůstane.“
  a hlavní akcí je **Načíst verzi výzkumu**. Kde to aplikace poznat nemůže, platí dosavadní volba.

<!-- zdroj: app:src/ui/research-actions-ui.ts (v3.21.2) :448 researchActionUndoSend, UNDO_MAX_AGE_MS :152 · src/research-link.ts:73 sync-undo terminal · strings.ts research.undoSend, sync.undoneSub, sync.sendAgain, sync.loadVersion, sync.againNothing, sync.restoreBeforeLoad · research:src/core/sync.ts :19 strom sync undo · 1.26.0: src/commands/sync.ts:503 sync discard (person), sync undo (person) (commit 942c56f9) · 3.29.0: app:bbcc2b17 src/ui/research-changes-ui.ts researchUndoneForeign (záznam poslání jmenuje jiný strom aplikace, nebo uložená verze poslání skoro nejmenuje osoby druhé uložené verze), strings.ts sync.undoneForeignSub -->

<a id="S2.7.1"></a>
### S2.7.1 Načíst verzi výzkumu?

Než verze výzkumu nahradí strom v aplikaci, aplikace se zeptá **Načíst verzi výzkumu?** a ukáže, co se v aplikaci
změní nebo zmizí.

- **Seznam:** řádek na každou hodnotu: osoba · údaj · **tady → z výzkumu**. Prvních 8 řádků, další pod „a dalších
  N“. Pod seznamem, co z výzkumu přibude („Z výzkumu přibude: + 2 osoby, 3 údaje“), a „Před načtením se uloží
  záloha, půjde vrátit.“
- **Poznámka po řádcích:** když poznámku mají obě verze, společné řádky zůstanou obyčejné, odebrané jsou
  přeškrtnuté a přidané nebo změněné zvýrazněné (změněný řádek: starý přeškrtnutý, pak nový). Odstavec, který
  výzkum jen přidal, nic nepřeškrtne. Mezery na konci řádku a konce řádků z Windows nejsou změna. Poznámka jen na
  jedné straně má dál **tady → z výzkumu**. Načtou se tatáž data jako dřív.
- **Číslo snímku nebo folium navíc:** pramen, kterému verze výzkumu k umístění jen přidala číslo snímku nebo folium
  (tady chybělo, umístění je jinak stejné), nedá řádek u žádné své citace. Pod seznamem je jen věta „U 3 pramenů
  přibylo číslo snímku.“ (u folia „U 3 pramenů přibylo folium.“) a mezi změny se nepočítá. Změněné umístění, změněné
  číslo snímku i jeho odebrání dávají řádek dál.
- **Hranice:** u stromu, který z výzkumu jen načítá ([S2.2](#S2.2)), a když se z posledního poslání něco
  nezapsalo, dialog řekne, že načtení tyto úpravy přepíše; tlačítka jsou **Načíst a přepsat** a **Otevřít jako
  kopii**.
- **Ovládání:** aplikace: **Načíst verzi výzkumu**
- **Platí od:** aplikace 3.9.0; poznámka po řádcích od 3.29.0; číslo snímku nebo folium navíc od 3.31.0
- **Od aplikace 3.32.0:** sčítání osoby, které výzkum zapsal jako vlastní událost „Sčítání lidu“ (s výzkumem 1.37.0
  přichází jako sčítání, [R9.12.3](R9-archives.md#R9.12.3)), se čte jako sčítání, které má strom
  ([A10.7](A10-shared-events.md#A10.7)). Seznam ho už neukazuje přeškrtnuté a tatáž verze se načte bez dotazu.

<!-- zdroj: app:src/ui/research-load-ui.ts askResearchLoad (ROWS_SHOWN 8, overwrite: sendMode off nebo nezapsané z posledního poslání → loadOverwrite + research.openCopy), src/ui/research-ui.ts:2377 · 03352a9c src/line-diff.ts diffLines (LCS po řádcích, mezery na konci a CRLF nejsou změna), research-load-ui.ts notes · strings.ts sync.loadTitle, loadColChange, loadMore, loadAdded, loadBackupNote, loadOverwrite, loadOverNotWritten · CHANGELOG.cs.md 3.29.0 „Načíst verzi výzkumu?“ · v3.9.0 (loadColChange) · 3.31.0: app:2e68d373 src/research-changes.ts placeNumberAdded, pageMoved, diffValues numbersAdded; src/ui/research-load-ui.ts (věta pod seznamem, nepočítá se); strings.ts sync.loadImageNumbers, loadFolioNumbers · CHANGELOG.cs.md 3.31.0 „Načtení verze výzkumu“ · 3.32.0: app:1319a508 src/ged-parser.ts (EVEN / TYPE Sčítání lidu → census), src/research-changes.ts pairEvents · dirigent:K052 -->
- **Od aplikace 3.44.0:** neodeslaná úprava poznámky pramene při načtení verze výzkumu zůstane. Když tentýž řádek
  změnily obě strany, zůstanou obě znění.
- **Od aplikace novější než 3.40.0:** dialog vyjmenuje i to, co je smazané jen tady: „Smazáno tady, výzkum to
  ponechal: načtením se vrátí.“
