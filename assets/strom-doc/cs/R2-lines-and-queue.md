<a id="R2"></a>
# R2 Linie a fronta

Podle čeho agent výzkumu vybírá, na čem bude pracovat. Popisuje výzkum 1.25.2 a aplikaci Strom 3.21.2.
Změny z novější verze mají u sebe její číslo.

<a id="R2.1"></a>
## R2.1 Linie určuje, co výzkum zkoumá

Linie výzkumu je jeden cíl: předkové osoby, potomci osoby, nebo jedna otázka. Každý úkol patří k některé linii
a agent pracuje na úkolech linií.

- **Ovládání:** aplikace: panel výzkumu, oddíl **Linie · N aktivní** · terminál: menu **Rozšířit výzkum →
  Nová linie výzkumu**, příkaz `strom research new`
- **Platí od:** výzkum 1.0.0

<!-- zdroj: research:src/core/model.ts DIRECTIONS, RESEARCH_STATES · research:src/commands/research.ts · app:strings.ts live.dirTitle -->

<a id="R2.1.1"></a>
### R2.1.1 Druhy linií a meze

- **Předkové osoby**, nejvýš zadaný počet generací, nebo jen předkové narození před zadaným rokem.
- **Potomci osoby**, nejvýš zadaný počet generací. Co linie sama hledá: [R2.1.6](#R2.1.6).
- **Jedna otázka** (smyšlený příklad: „Kdo byl otec Marie Vlkové?“).
- **Revize osoby** vzniká z revize osoby, ne z nabídky nové linie.
- **Ovládání:** terminál: `strom research new --direction ancestors|descendants --generations <n> --before <rok>
  --question "<otázka>"`. Aplikace: **+ Nová linie**, s mezemi **Nejvýš generací** a **Jen před rokem** (aplikace 3.22.0 s výzkumem 1.26.0).
- **Platí od:** výzkum 1.0.0

<!-- zdroj: research:src/commands/research.ts:79 · assets/lang/cs.json ui.research.kind · app:src/ui/research-directions-ui.ts DIRECTIONS_WRITE_SINCE -->

<a id="R2.1.2"></a>
### R2.1.2 Pozastavená a ukončená linie

- **Pozastavená:** její úkoly čekají mimo frontu, agent bere úkoly jiných linií.
- **Ukončená:** její úkoly odejdou z fronty. Nic se nemaže a linii jde znovu spustit.
- **Ovládání:** terminál: **Rozšířit výzkum → Linie výzkumu: pozastavit, ukončit nebo znovu spustit**,
  `strom research pause|done|resume`. Aplikace: oddíl Linie, akce **Pozastavit**, **Ukončit**, **Znovu spustit**.
  V aplikaci 3.21.2 se akce potvrzuje v terminálu výzkumu, od aplikace 3.22.0 přímo v panelu.
- **Platí od:** výzkum 1.8.0

<!-- zdroj: research:src/commands/research.ts:168-175 · src/cli/menu-research.ts:233-263 · app:v3.21.2 research-directions-ui.ts:554 -->

<a id="R2.1.3"></a>
### R2.1.3 Kdo do linie patří

- Linie předků: osoba, její předkové v mezích linie a manžel nebo manželka předka.
- Linie potomků: osoba a její potomci v mezích linie.
- Linie s otázkou: osoba, které se otázka týká.
- Úkol bez určené linie patří nejužší linii, do které spadají jeho lidé.
- **Platí od:** výzkum 1.0.0. Manželé a osoba otázky od 1.26.0.
- **Od výzkumu 1.49.0** bere linie jen to, co k ní patří:
  - linie potomků a linie s otázkou berou jen úkoly svých osob (dřív úkoly o komkoli ze stromu). Podle osob linie jde
    i kontrola stromu a hromadné ověření linie ([S7.5](S7-reliability-and-verification.md#S7.5));
  - úkol o nikom (dům, kniha, pramen, místo, dějiny) dostane linie, jejímž osobám slouží: dům, kde žily nebo který
    držely, i s tím, co se před ním musí zjistit; pramen nebo kniha, které jejich údaje citují nebo ve kterých má
    otevřený úkol linie hledat; místo jejich událostí a dějiny jeho kraje; úkol, který osobu nebo dům linie jmenuje.
    Může sloužit více liniím;
  - úkol o nikom, který žádné linii neslouží, zůstává ve společné frontě. Běh linie, které úkoly dojdou, na konci
    řekne, kolik jich tam je: „žádné otevřené úkoly v G0002 – ve společné frontě je 12 úkolů“;
  - strom s jedinou neukončenou linií (aktivní nebo pozastavenou): linie bere všechny úkoly o nikom jako dřív;
  - otevřený úkol o události po smrti cizí osoby, který linie potomků nebo otázky dostala od starší verze omylem, se
    od ní odpojí a zůstane ve společné frontě. Rozdělané, čekající, odložené a hotové úkoly se nemění, nic se nemaže.

<!-- zdroj: research:src/core/frontier.ts:159-194 researchPeople/linePeople · src/core/directions.ts:75-82 directionOf · CHANGELOG.cs.md 1.26.0 -->
<!-- zdroj 1.49.0: research:9d9ca9f3 src/core/frontier.ts linePeople, src/core/people.ts descendantGenerations · src/core/directions.ts ofResearch · src/core/linework.ts (hlavička, onlyLine, LineWork.serves: hasRecord, ofHouse, placeOfTask, historyRegionOf, saysName, saysHouse, isBefore) · src/core/health.ts scopePeople, src/core/verify.ts verifyBulk (linePeople) · src/commands/session.ts stopValues.common, cs.json ui.run.stop.empty.line · CHANGELOG.cs.md 1.49.0 · dirigent:prace/1230-research-linie-potomku -->

<a id="R2.1.4"></a>
### R2.1.4 Pořadí linií je pořadí práce

Linie mají jedno pořadí a v něm na ně přichází práce: první linie má přednost.

- **Hranice:**
  - pozastavená a ukončená linie si místo drží; po znovuspuštění je zpět, kde byla. Nová linie jde na konec;
  - co pořadí pro frontu znamená, záleží na strategii ([R2.2.1](#R2.2.1)): **balanced** a **depth** dají úkolům
    první běžící linie přídavek 2 body, poslední 0, ostatním poměrně; žádná linie nestojí. **priority** bere linie
    přísně popořadě: první, dokud má práci, pak další; úkoly bez linie až po nich;
  - výzkum bez uloženého pořadí řadí linie podle priority, pak podle data založení;
  - užší mez linie (`strom research edit`) nic nesmaže: úkoly za mezí čekají mimo linii.
- **Ovládání:** terminál: `strom research list` (v pořadí práce), `strom research order G… G…`, `strom research move
  G… --to <n>|--up|--down|--first`, `strom research edit G… --name|--question|--generations|--before`. Aplikace:
  oddíl **Linie** ([S4.3.1](S4-research-from-the-app.md#S4.3.1)), telefon ([S5](S5-phone.md)).
- **Platí od:** výzkum 1.26.0

<!-- zdroj: research:src/core/order.ts workOrder, orderMode · src/core/queue.ts:237-240 lineBonus, :396 priority lineRank · src/commands/research.ts:215 research edit, :303 research order, :326 research move -->

<a id="R2.1.5"></a>
### R2.1.5 Převod úkolů do užší linie

Linie je uvnitř širší linie, když její osoba patří do té širší (předkové dědečka uvnitř předků vnuka). Otevřené úkoly
širší linie, které se týkají jen lidí užší linie, jde do užší linie převést. Převod je rozhodnutí člověka a jde vrátit.

- **Hlídá kód:**
  - převádí se jen úkoly, které širší linii jmenují jako svou, jsou otevřené nebo čekají na člověka a všichni jejich
    lidé patří do užší linie. Úkol bez vlastní linie se už počítá k nejužší linii ([R2.1.3](#R2.1.3));
  - nikdy úkol, na kterém se pracuje (rozdělaný nebo držený otevřeným sezením, [R7.9](R7-when-the-agent-works.md#R7.9)),
    odložený, hotový, úkol bez lidí ani úkol s někým mimo užší linii;
  - z pozastavené širší linie se nepřevádí nic;
  - převod je jedna operace historie, která si pamatuje, odkud který úkol přišel. Vrácení vezme poslední převod
    linie a každý úkol, který linii pořád má, vrátí do linie, odkud přišel.
- **Hranice:**
  - při zakládání linie uvnitř širší: `--move-tasks` úkoly převede, `--keep-tasks` je nechá; bez volby se člověk
    u terminálu zeptá (navrženo ano). Agent, `--yes` nebo běh bez terminálu úkoly nechá a řekne, kolik by se jich
    převedlo a že je převede `strom research gather G…`;
  - agent převod spustí, jen když o něj člověk požádá;
  - pro běh linie ([R7.10](R7-when-the-agent-works.md#R7.10)) to znamená, že převedené úkoly bere její běh, ne běh
    širší linie.
- **Ovládání:** terminál: `strom research new … --move-tasks|--keep-tasks`, `strom research gather G…` (`--dry-run`
  ukáže, co by se změnilo), `strom research gather G… --undo`. Aplikace: formulář **Nová linie**, **Vrátit převod**
  ([S4.3.1](S4-research-from-the-app.md#S4.3.1)).
- **Platí od:** výzkum 1.36.0

<!-- zdroj: research:src/core/gather.ts widerLines (bez pozastavených a vzatých zpět), gatherable (MOVABLE open, waiting; ne doing, držené sezením, odložené, hotové, bez lidí, s někým mimo), gatherPreview, gather, lastGather, ungather; operace research.gather / research.ungather · src/commands/research.ts research new --move-tasks|--keep-tasks (dotaz u terminálu, jinak movable {count, from}), research gather [--undo] · src/core/live.ts directions/preview, POST directions moveTasks, gather/undo (409 gather.none) · help research gather, research new · dirigent:spec/126 U11 -->

<a id="R2.1.6"></a>
### R2.1.6 Co linie potomků sama hledá

Aktivní linie potomků sama navrhuje, co jejím osobám chybí: sňatek, další děti a úmrtí. Bližší generace jde dřív.

| Hledá se | U koho | V kterých letech |
|---|---|---|
| sňatek | dospělý bez známého partnera; dvojice bez zapsaného sňatku | od 18 do 45 let věku, nejdéle do úmrtí; u dvojice s dětmi 8 let před prvním známým dítětem až do jeho narození |
| další děti | známá dvojice, jednou na rodinu | od sňatku (jinak od prvního dítěte) do 50 let matky, bez známého narození matky 25 let; nejdéle do úmrtí matky a rok po úmrtí otce nebo rozvodu |
| úmrtí | osoba bez zapsaného úmrtí a pohřbu | od posledního známého údaje do 100 let věku; je-li známý jen křest, nejdřív do 18 let |

- **Hranice:**
  - linie má nejvýš 10 otevřených vlastních návrhů naráz a na osobu jeden. Další přijde, až se některý dokončí;
  - nikdy u nikoho, kdo může žít (bez zapsaného úmrtí a narozený před méně než 110 lety, nebo bez známých let); může-li
    žít jeden z dvojice, nehledá se pro ni nic;
  - nikdy v letech, která archivy obvykle ještě nezveřejňují: posledních 80 let u sňatků, 110 u křtů a 80 u úmrtí.
    Platí stejně pro všechny země; hledané roky se na ně zkrátí;
  - bez místa a roku se nenavrhne nic; ani to, co už kryje otevřený úkol kterékoli linie nebo co se v téže knize už
    hledalo;
  - platí meze linie ([R2.1.1](#R2.1.1)) i volba **nikdy** u větve ([R2.3.1](#R2.3.1)).
- **Kde se hledá:** v knize, kterou výzkum zná pro to místo a roky. Když žádnou nezná, úkol nejdřív zjistí, kde zápisy
  jsou; pro jedno místo a roky se ptá jednou.
- **Konec hledání:** dokončené hledání dalších dětí v knize rodinu uzavírá, ať se něco našlo, nebo ne. Když se úmrtí
  v dětství nenajde, bere se osoba jako dospělá a hledá se její sňatek a pozdější úmrtí.
- **Příklad:** Jan Horák (nar. 1789) má zapsaný sňatek z roku 1814 a dvě děti. Linie navrhne projít křty téhož místa,
  dokud mohla mít jeho žena Marie děti, a pak hledat Janovo úmrtí.
- **Ovládání:** nic, běh linie návrhy zakládá sám. Terminál: `strom frontier --research G…` je vypíše, s `--apply`
  založí.
- **Platí od:** výzkum 1.49.0

<!-- zdroj: research:9d9ca9f3 src/core/descend.ts (DESCEND_OPEN_MAX 10, CLOSED_YEARS marriage 80, children 110, death 80, ADULT_AGE 18, MARRIAGE_AGE_MAX 45, MOTHER_AGE_MAX 50, AGE_MAX 100, CHILDREN_YEARS 25; look: living, partner, covered, fresh → link, jinak locate jednou na místo a roky; grown po hledání úmrtí; never neverPeople; limits.before, limits.generations; descendProposals jen state active, busy) · src/core/taskcut.ts livingOfTree · src/commands/session.ts researchProposals, frontier · CHANGELOG.cs.md 1.49.0 · uzavření rodiny po hledání dětí: research:1ddcc518 src/core/descend.ts sought, dirigent:prace/1230-research-linie-nalezy N1 -->

<a id="R2.1.7"></a>
### R2.1.7 Vlastní poznámka linie

Linie může mít poznámku jen pro člověka. Agent ji nedostane a zůstává ve výzkumu.

- **Hranice:**
  - není v zadání pro agenta ani ve výpisech příkazů, v exportu GEDCOM ani v předaném úkolu, a hledání výzkumu ji
    nenajde;
  - píše ji jen člověk, agentovi strom zápis odmítne;
  - nejvýš 2 000 znaků; prázdný text poznámku smaže.
- **Ovládání:** aplikace: pole **Vlastní poznámka** v okně nové nebo upravované linie a v detailu linie
  ([S4.3](S4-research-from-the-app.md#S4.3)); terminál: `strom research new|edit <G…> --own-note "<text>"`, v nabídce
  úprav linie **Poznámka pro sebe, agent ji nečte**.
- **Platí od:** výzkum 1.49.0, aplikace 3.44.0

<!-- zdroj: research:3820c7df src/core/ownnote.ts (--own-note, 2 000 znaků, jen člověk) · app:a1fc646c7 (Vlastní poznámka ve formuláři a detailu linie) -->

<a id="R2.2"></a>
## R2.2 Fronta určuje, který úkol přijde na řadu

Otevřené úkoly všech běžících linií tvoří jednu frontu. Agent vždy bere první úkol. Rozdělaný úkol jde před všemi.

- **Hranice:** pořadí určují tyto klíče, každý další jen při shodě předchozích:
  1. rozdělaný úkol;
  2. ruční volba **hned** / **na konec** ([R2.3.1](#R2.3.1));
  3. úkoly dějin míst jdou za ostatními, ve vlastním pořadí; když jsou dějiny na řadě, jde jejich první úkol napřed;
  4. práce mimo linie ([R2.3](#R2.3));
  5. krátká práce napřed: propojení variant hypotéz s osobami stromu a místa, jejichž ztotožnění člověk požádal;
  6. vyprávění: když je na řadě, jde první ([R2.2.2](#R2.2.2)), jinak až po výzkumu;
  7. úkol, který jde udělat hned, před úkolem, který čeká na snímky stažené člověkem;
  8. strategie fronty ([R2.2.1](#R2.2.1));
  9. druh úkolu: podklady → kde jsou záznamy → doložení vazby → ověření → obohacení osoby → žádost do archivu →
     vyprávění;
  10. stáří úkolu.
- **Ovládání:** terminál: `strom task list` (`--all`: všechny úkoly v každém stavu, od výzkumu 1.33.0),
  `strom task next`. Aplikace: oddíl **Fronta**.
- **Platí od:** výzkum 1.0.0 (klíče 1, 7–10). Klíč 6 od 1.1.0, propojení hypotéz od 1.17.0, klíč 3 od 1.22.0,
  klíč 4 a místa na žádost od 1.25.0. Klíč 2 od 1.26.0.
- **Od výzkumu 1.32.0:** most hledá v celé frontě (číslo úkolu nebo osoby, jména osob, slova úkolu, jeho kniha,
  signatura, archiv a místo, bez ohledu na diakritiku) a hledaný text se nikam neukládá, ani do záznamu mostu.
  V aplikaci: pole hledání ve **Frontě** ([S4.2.1](S4-research-from-the-app.md#S4.2.1)).
- **Od výzkumu 1.35.0:** s `queue.sameBook yes` jde mezi klíči 7 a 8 napřed další úkol knihy, ve které pracovalo
  poslední sezení ([R2.2.4](#R2.2.4)).
- **Od výzkumu 1.36.0:** úkoly zkoušky hromadného ověření (`strom verify bulk --try N`) dostanou místo jako úkol
  **hned** ([R2.3.1](#R2.3.1)) a vezme je příští sezení; dvě zkoušky po sobě jdou v pořadí zadání, starší první
  ([S7.5.1](S7-reliability-and-verification.md#S7.5.1)). `strom task list --kind <druh>` ukáže jen úkoly jednoho
  druhu práce: `verify` (ověřování), `records` (matriky), `material` (materiál), `places` (místa), `enrich` (zdroje
  mimo matriky), `request` (dotazy), `story` (vyprávění), `history` (dějiny), `census` (sčítání lidu,
  [R9.12](R9-archives.md#R9.12)), `other` (ostatní); neznámý druh skončí chybou se seznamem druhů. V aplikaci řada
  **Druh úkolu** ve **Frontě** ([S4.2.4](S4-research-from-the-app.md#S4.2.4)).
- **Od výzkumu 1.37.0:** úkol, který člověk vrátil agentovi z **Co čeká** ([R6.7.3](R6-awaiting-action.md#R6.7.3)),
  dostane místo jako úkol **hned** (klíč 2); víc vrácených najednou mezi sebou v pořadí fronty. Strategie mu počítá
  jen sezení od vrácení a klíč 7 ho nezdrží, dokud je na řadě.
- **Od výzkumu 1.38.0:** `strom task list --kind house` (domy).
- **Od výzkumu 1.42.0:** úkoly s pokynem člověka ([R11.8](R11-material-from-the-user.md#R11.8)) tvoří jeden blok
  v klíči 2, před ostatními úkoly zvolenými **hned**; uvnitř bloku jde dřív zadaný pokyn první. Místo vpředu drží,
  dokud úkol není hotový, i přes víc sezení. Druh práce `instruction` (`strom task list --kind instruction`).

<!-- zdroj: 1.42.0: research:7520279b src/core/queue.ts ownTurn :119–121, instructed :433–435 (blok pokynů), src/core/taskkind.ts instruction · 1.38.0: research:cc83c7f4 taskkind.ts house · strom help task list -->
<!-- zdroj: 1.36.0: research:7116bb60 src/core/taskkind.ts (TASK_KINDS, taskKind; census: research:c7b117cd), src/commands/task.ts list --kind, src/core/verify.ts verifyBulk try (priority 3, queueAt next) · CHANGELOG.cs.md 1.36.0 · research:src/core/queue.ts rankTasks (řazení :374-396), LEVEL_ORDER :52, linksFirst (hypolinks.ts:453), placesFirst · verze klíčů: git log -S na „a.blocked - b.blocked“ (v1.0.0), „a.story - b.story“ (v1.1.0), „a.first - b.first“ (v1.17.0), „a.hist - b.hist“ (v1.22.0), „a.offLine - b.offLine“ a placesFirst (v1.25.0) · 1.32.0: src/core/live.ts searchQueue, queueAsk (GET /queue?q=, q nikdy v logu mostu), funkce queue.search · CHANGELOG.cs.md 1.32.0 · 1.33.0: research:c50f80f5 task list --all (= --state all), strom help task list -->

<a id="R2.2.1"></a>
### R2.2.1 Strategie fronty

- **balanced** (výchozí): střídá linie. Výš řadí vyšší prioritu linie, bližší generaci a linii, na které se poslední
  4 sezení nepracovalo. Níž řadí úkol, který už neuspěl.
- **depth:** drží se linie, na které se právě pracuje.
- **priority:** podle priority linie (1–5, výchozí 3), pak podle generace.
- **Ovládání:** terminál: `strom config set queue.strategy balanced|depth|priority`, priorita linie
  `strom research new … --priority <1–5>`.
- **Platí od:** výzkum 1.0.0
- **Od výzkumu 1.26.0:** váhu má i pořadí linií ([R2.1.4](#R2.1.4)); **priority** bere linie popořadě, uvnitř linie
  podle priority úkolu a generace.

<!-- zdroj: research:src/core/queue.ts:294-299, RECENT=4 :58 · src/core/config.ts queue.strategy · model.ts priority -->

<a id="R2.2.2"></a>
### R2.2.2 Vyprávění na řadě

Vyprávění jinak čeká, až výzkum nemá co dělat. Po 5 sezeních bez vyprávění ale přijde jedno čekající vyprávění
na řadu jako první (při samostatné práci agenta). Se strategií priority to neplatí.

- **Platí od:** výzkum 1.1.0
- **Od výzkumu 1.31.0:** při tahu vyprávění jde napřed jen první vyprávění v pořadí, ostatní zůstanou za výzkumem.
  Pořadí, v jakém úkoly bere `strom run` (s tahem vyprávění a s úkoly dějin, když jsou na řadě), ukazuje i menu
  před `strom run` („Na řadě jsou tyto úkoly, v pořadí, v jakém je agent vezme:“) a fronta v aplikaci Strom
  ([S4.2](S4-research-from-the-app.md#S4.2)); fronta mostu nese u úkolu, jestli je to vyprávění, nebo dějiny.
  `strom task next` a `strom task list` mají pořadí rozhovoru: bez tahu vyprávění.

<!-- zdroj: research:src/core/queue.ts STORY_EVERY=5 :61 · 1.31.0: research 5f48cdaf src/core/queue.ts rankTasks (turnStory: jen první vyprávění tahu), RUN_TURNS, runOrder; src/cli/menu.ts (ui.run.next), src/core/live.ts (/status queue[], GET /queue, kind story|history), src/commands/tasks.ts CONVERSATION_ORDER (task next, task list) · CHANGELOG.cs.md 1.31.0 -->

<a id="R2.2.3"></a>
### R2.2.3 Úkoly, které čekají mimo frontu

Úkol se nebere, dokud:
- je jeho linie pozastavená nebo ukončená ([R2.1.2](#R2.1.2));
- se týká jen lidí, které se stromem nespojuje žádná rodinná vazba. Nejdřív se musí doložit vazba ke stromu,
  pak se zkoumá dál. Úkol, který tu vazbu ověřuje, se bere;
- chybějí snímky knihy, kterou má číst, a čeká se na rozhodnutí, jak je získat;
- archiv, ze kterého čte, je dočasně nedostupný;
- je mimo linie s volbou **nikdy** ([R2.3](#R2.3));
- je předaný jinému člověku nebo na jiný počítač ([R2.5](#R2.5));
- ho změna ve stromu označila k přehodnocení a ještě se o něm nerozhodlo ([R2.2.5](#R2.2.5)); úkol člověka ve frontě
  zůstává.

Podklady (úkol typu podklady) a rozdělaný úkol nečekají nikdy.

- **Ovládání:** terminál: `strom task list --off-tree` (úkoly mimo strom).
- **Platí od:** výzkum 1.9.0 (mimo strom); ostatní důvody podle verzí v odkazovaných pravidlech.
- **Od výzkumu 1.49.0:** mimo frontu stojí i úkol, u kterého se neuložily snímky, nebyl připojený prohlížeč agenta nebo
  neodpověděl archiv. Strom ho odloží a v určený čas ho vrátí sám ([R6.7.5](R6-awaiting-action.md#R6.7.5)).

<!-- zdroj 1.49.0: research:c1e80a1b, b3ee2b79, d45b142a src/core/putoff.ts, src/core/putaside.ts -->
<!-- zdroj: research:src/core/queue.ts:205-210 waits · src/core/kin.ts:98 offTree · assets/method/core.md „The tree first, then above it“ -->

<a id="R2.2.4"></a>
### R2.2.4 Další úkol téže knihy: `queue.sameBook`

S volbou `queue.sameBook yes` fronta po sezení v knize, která má snímky na disku, vezme napřed další úkol téže knihy.
Snímky jsou už stažené a agent je čte z disku.

- **Hlídá kód:**
  - kniha posledního sezení: kniha jeho úkolu, která má na disku aspoň jeden snímek;
  - napřed jdou úkoly téže knihy, které jde udělat hned (nečekají na snímky stažené člověkem). Úkoly dějin míst ne;
  - nejvýš 5 sezení po sobě v jedné knize, pak zase vlastní pořadí fronty;
  - v pořadí [R2.2](#R2.2) je to klíč mezi 7 a 8: rozdělaný úkol, ruční volba, práce mimo linie, krátká práce
    a vyprávění na řadě mají přednost dál. Ve strategii **priority** jde až po pořadí linií;
  - `no` (výchozí): pořadí se nemění. Agent jen dostane větu, které další úkoly knihu potřebují
    ([R6.8](R6-awaiting-action.md#R6.8)).
- **Ovládání:** terminál: `strom config set queue.sameBook yes|no --for-tree`, menu **Nastavení › Archivy › Knihy
  s nejvíc úkoly**; `strom task list` u takového úkolu řekne důvod („the same book as the last session …“).
  Aplikace: **Výzkum u stromu › Knihy › Přednost stažené knize** ([S4.4.6](S4-research-from-the-app.md#S4.4.6)).
- **Platí od:** výzkum 1.35.0

<!-- zdroj: research:b1749433 src/core/queue.ts SAME_BOOK_MAX 5, sameBookTurn (ended[0], kniha se snímky: setsWithImages count > 0; inRow < 5), rankTasks inBook (!blocked, !forHistory), cmp (za a.blocked a lineRank u priority, před score), why „the same book as the last session …“ · src/core/mediaindex.ts setsWithImages · src/core/config.ts queue.sameBook (no výchozí) · CHANGELOG.cs.md 1.35.0 -->

<a id="R2.2.5"></a>
### R2.2.5 Úkoly k přehodnocení po změně stromu

Úkol vzniká z toho, co strom věděl v den založení. Když se pak strom změní, strom sám, zdarma a bez agenta označí
otevřené úkoly, kterých se změna týká, značkou „k přehodnocení“ s důvodem. Označený úkol čeká mimo frontu, dokud
o něm nerozhodne agent, nebo člověk (**Kdo rozhoduje** níže). Zbytečné sezení se tak nespustí.

| Změna ve stromu | Které otevřené úkoly označí | Důvod u úkolu |
|---|---|---|
| hypotéza rozhodnuta, opuštěna nebo znovu otevřena | úkoly o hypotéze nebo o jejích lidech | hypotéza H… rozhodnuta: B / opuštěna / znovu otevřena |
| rozpor vyřešen | úkoly o rozporu nebo o jeho lidech | rozpor X… vyřešen |
| osoby sloučeny | úkoly sloučené osoby | P… sloučen do P… |
| osoba odebrána ze stromu, nebo už není v žádné rodině | úkoly o ní | P… odpojen ze stromu |
| úkol hotový | otevřené úkoly téže práce | stejná práce jako T… |
| kniha prohledána bez nálezu | jiné úkoly téže knihy a týchž lidí | marně prohledáno (kniha) |
| údaj doložen originálem | úkoly, které ten údaj (E…) jmenují | E… doložen originálem |

- **Hlídá kód:**
  - **táž práce:** stejná úroveň, aspoň jedna společná osoba a otázka, která zní stejně, nebo skoro stejně v knize
    obou; jako při `strom task add` ([R2.2](#R2.2)). Víc otázek k jedné osobě v jedné knize (křest, sňatek) není
    táž práce. `strom task done` takové úkoly vyjmenuje („open tasks of the same work: …“);
  - dítě přesunuté z jedné rodiny do druhé ve stromu zůstává; jeho úkoly se neoznačí;
  - značka drží nejvýš 10 posledních změn; další změna téhož úkolu se k ní připíše. Archiv Stromu nic neoznačuje;
  - **úkoly člověka** (pokyn člověka, podklady, odeslaná žádost) značku dostanou, ale zůstávají ve frontě na svém
    místě. Vzdávají se a slučují jen jednotlivě, nikdy hromadně podle návrhu;
  - **ponechaný** úkol značku ztratí a táž změna ho už znovu neoznačí; jiná změna ano;
  - **vzdaný** úkol nese důvod podle poslední změny; vzdal-li ho agent, i důvod agenta. Rozhodne-li se pak hypotéza, kvůli které byl
    vzdán, jinak (nebo se znovu otevře), dostane vzdaný úkol návrh **obnovit**. Co vzdal
    agent, agent sám obnoví, pokud dál rozhoduje; co vzdal člověk, to jen navrhne;
  - každé rozhodnutí (i víc úkolů naráz) jde vrátit jako celek, dokud se úkoly mezitím nezměnily.
- **Přehodnocení agentem:** `strom task review` založí jeden běh agenta nad označenými úkoly bez návrhu a zařadí ho
  ve frontě první; vezme ho `strom run`. Agent pracuje jen nad stromem (žádný archiv, snímky ani web) a u každého
  úkolu řekne jednou větou proč: ponechat, přeformulovat (nové znění), vzdát, nebo sloučit s jiným otevřeným úkolem.
  Jeden běh vezme nejvýš 60 úkolů, zbytek další. `--dry` řekne, kolik úkolů a odhad minut práce
  agenta, nic nezapíše; `--stop` čekající běh odloží, rozpracovaný doběhne a hotové návrhy zůstanou.
- **Kdo rozhoduje** (výzkum novější než 1.46.0): jedna volba společná s hypotézami, **Kdo rozhoduje hypotézy a úkoly
  k přehodnocení** ([R10.3.2](R10-people-and-hypotheses.md#R10.3.2)). Do výzkumu 1.46.0 rozhoduje vždy člověk.
  - **Rozhoduje AI** (výchozí): co agent v běhu přehodnocení řekne, se hned provede. Úkol je zpět ve frontě, nebo
    vzdaný; rozhodnutí je označené jako agentovo, má důvod a čas a člověk ho vrátí;
  - **Rozhoduje člověk:** agent jen navrhne a návrh čeká na člověka;
  - **vždy člověk,** i když rozhoduje AI: úkol člověka a sloučení do úkolu člověka; úkol, u kterého si agent není
    jistý (řekne to a čím); úkol, u kterého člověk rozhodnutí agenta vrátil; úkol, který se změnil až po začátku
    běhu; obnovení úkolu, který vzdal člověk; a návrhy, které už čekají, i po přepnutí volby;
  - rozhodnutí člověka agent nemění a mimo běh přehodnocení rozhodovat nemůže. V Archivu Stromu nerozhoduje.
- **Sám před `strom run`:** čekají-li aspoň 3 označené úkoly bez návrhu, označené od posledního přehodnocení, a žádné
  přehodnocení nečeká ani neběží, `strom run` nejdřív zařadí přehodnocení: „T…: 3 úkoly označila změna ve stromu —
  nejdřív přehodnocení (jen návrhy)“, nebo „… rozhoduje agent“. Rozhoduje-li agent, stačí i 1 úkol, jakmile fronta
  nemá co vzít. Úkol, o kterém běh nic neřekl, dostane ještě jeden běh, potom zůstane na člověku; běh, který člověk
  zastavil, se sám znovu nezačne. Neplatí pro běh s vybranými úkoly, linií, jen dějinami nebo jen místy.
- **V sezení:** podklady k úkolu uvedou, co se od jeho založení změnilo: rozhodnuté hypotézy, vyřešené rozpory
  a údaje jeho lidí doložené pramenem nalezeným od té doby (nejvýš 8 řádků, nejnovější první). Agent tak zbytečný
  úkol vrátí bez práce v archivu.
- **Ovládání:** terminál: `strom task list --review` (úkoly, změny, návrhy a co rozhodl agent), `strom task review` (běh agenta,
  `--dry`, `--stop`), `--keep T…`, `--drop T…`, `--apply [T…]` (podle návrhu; bez čísel všechny s návrhem),
  `--undo <id>` (id vypíše každé rozhodnutí); menu **Co čeká** → **Úkoly k přehodnocení**. Aplikace:
  [R6.3.6](R6-awaiting-action.md#R6.3.6).
- **Platí od:** výzkum 1.44.0; rozhodování agentem výzkum novější než 1.46.0

<!-- zdroj (rozhoduje agent): research:6a3a7d2f, 381d4688 src/core/taskreview.ts (agentDecides, agentReview LeftToPerson own/unsure/undone/into/changed, review.waits, agentDropped → restored, dueForRun, autoReviewRun idle, undoReview person: true) · src/commands/session.ts autoReviewRun · dirigent:spec/194 K6.1–K6.5 -->
<!-- zdroj: research:14b7bc31, 9d132914 src/core/taskreview.ts (REVIEW_KINDS, marksOf: hypothesis, conflict, merge, detach — dítě v jiné rodině ne, task.done → duplicate, searched — negativní hledání úkolu v knize, proven — úkoly jmenující E…; CHANGES_MAX 10, isHumanTask instruction/intake/sent, awaitsReview, sameWork SAME_QUESTION/SAME_QUESTION_IN_BOOK, decideReview keep/drop/proposal, dropReason, restore u hypotézy rozhodnuté jinak, undoReview, RUN_TASKS_MAX 60, AUTO_REVIEW_FROM 3, autoReviewRun, stopReviewRun, reviewEstimate, changedSince max 8) · src/core/queue.ts awaitsReview mimo frontu · src/commands/session.ts step review · src/commands/tasks.ts task done openLikeDone · src/brief/taskreview.ts REVIEW_WEB_RULE · assets/lang/cs.json ui.taskreview.* · strom help task review · CHANGELOG.cs.md 1.44.0 „Přehodnocení úkolů“ -->

<a id="R2.3"></a>
## R2.3 Práce mimo linie

Ve výzkumu s více liniemi je **práce mimo linie** úkol o lidech, kam žádná linie nesahá (sestra předka a její rodina),
který žádné linii nepomáhá. Taková práce jde **až po práci na liniích**.

- **Hranice:** úkol linii pomáhá, a není tedy mimo linie, když jmenuje hypotézu nebo rozpor linie, připojuje lidi
  ke stromu přes člověka linie nebo jeho partnera, nebo agent zapsal, jak linii pomáhá (sourozenec předka jako kmotr
  nebo svědek, stejný dům, příjmení předka). Sourozencova vlastní rodina linii nepomáhá: připojení lidí k vedlejší
  větvi (třeba k sourozenci předka) patří do té větve a přijde na řadu podle její volby ([R2.3.1](#R2.3.1)).
  Hypotéza linie a důvod zapsaný agentem platí dál.
- **Volby:** **na konci, až po liniích** (výchozí) · **normálně, jako práce linií** · **nikdy** (úkoly se neberou, nic
  se nemaže).
- **Ovládání:** terminál: **Nastavení → Samostatná práce agenta → Práce mimo linie**,
  `strom config set queue.offLine last|normal|never`. Aplikace 3.21.2 u úkolu ukazuje **Čeká až po liniích ·
  nepomáhá žádné linii**.
- **Platí od:** výzkum 1.25.0
- **Od výzkumu 1.26.0:** nová výchozí volba **občas, jednou za čas**: jeden úkol mimo linie za 10 sezení
  (`queue.offLineShare`), z nejbližší větve. Do práce mimo linie patří i manžel nebo manželka předka ([R2.1.3](#R2.1.3)).
- **Od výzkumu 1.31.0:** linii pomáhá jen připojení lidí k člověku linie nebo k jeho partnerovi; dřív stačilo
  připojení ke komukoli ze stromu, i k sourozenci předka. Most v `/status` říká u úkolu, na kterém se pracuje, jak
  linii pomáhá (funkce `working.helps`). Aplikace 3.27.0 to ukáže v **Přehledu výzkumu** v řádku **Teď**
  („pomáhá linii … · připojuje lidi ke stromu“, „mimo linie · větev …“, [S4.1](S4-research-from-the-app.md#S4.1))
  a v úvodu volby práce mimo linie ([S4.3.2](S4-research-from-the-app.md#S4.3.2)).

<!-- zdroj: research:v1.25.2 src/core/config.ts:278 queue.offLine (popis), :715 výchozí last · HEAD model.ts OFF_LINE_CHOICES, config.ts OFF_LINE_SHARE=10 · assets/method/core.md „The lines first“ · app:strings.ts research.queueOffLast · výzkum 1.31.0: src/core/offline.ts (b: joins jen k osobě linie nebo partnerovi, jinak větev; a, c mají přednost), HelpsBy, /status working[].helps, branch · commity 576cf7e5, 2e54c8d5 · CHANGELOG.cs.md 1.31.0 „Připojení rodiny k vedlejší větvi je práce mimo linie“ · spec 036 K1.7 -->

<a id="R2.3.1"></a>
### R2.3.1 Volba pro jednu větev a jeden úkol

Kromě volby pro celý výzkum může mít vlastní volbu jedna větev (i „přidat k linii“) a jeden úkol (**hned** / **na
konec**). Užší volba vyhrává: úkol před větví, větev před výzkumem.

- **Hranice:**
  - větev: **občas**, **na konci**, **normálně**, **nikdy** (úkoly čekají mimo frontu, nic se nesmaže a nový úkol
    se v ní nenavrhne), nebo přidat k linii: úkoly větve pak linii pomáhají a jdou s ní. Volba platí i pro nové úkoly
    větve. Návrat k volbě výzkumu: výchozí;
  - úkol **hned** přijde na řadu jako další, před liniemi, místy i dějinami, a jen jednou: po sezení na něm volba
    zmizí sama. **Na konec** platí, dokud úkol není hotový nebo dokud se volba nevrátí. Úkol, na kterém agent
    pracuje, místo nezmění.
- **Ovládání:** terminál: `strom offline list|show`, `strom offline set B-P… --mode occasional|last|normal|never`,
  `--line G…`, `--default`; `strom task order T… --next|--last|--default`. Aplikace 3.22.0:
  **Udělat hned**, **Na konec**, volby větve ([S4.3.2](S4-research-from-the-app.md#S4.3.2)). Aplikace 3.28.0
  s výzkumem 1.32.0: **Udělat jako další** a **Vrátit** ([S4.2.2](S4-research-from-the-app.md#S4.2.2)).
- **Platí od:** výzkum 1.26.0
- **Od výzkumu 1.32.0:** z více úkolů zvolených **hned** jde první naposledy zvolený (znovu zvolený jde nahoru); dřív
  první zvolený. Úkol, na kterém agent pracuje, zůstává první. `strom task order T… --restore next@<čas>` (nebo
  `last@<čas>`) vrátí volbu úkolu přesně, jak byla: čas je ten, který dala předchozí změna v `--json` (`was`),
  nejvýš 30 dní starý a ne pozdější než teď.
- **Od výzkumu 1.43.0:** `strom task bulk next|last|default|park|drop|wake T… T…` udělá totéž pro více úkolů najednou
  (nejvýš 500, i ze souboru `--tasks-from`, jeden úkol na řádek) jako jednu změnu výzkumu: jeden zápis do historie,
  jeden řádek Deníku („12 úkolů jako další“, „Odloženo: 3 úkoly“). `next` dá úkoly v zadaném pořadí před úkoly
  dřív zvolené **hned**. Úkol, který změnu nevezme (agent na něm pracuje, není ve frontě, je ve stavu, kde akce
  nejde), se přeskočí a řekne; ostatní se zapíšou. `park`, `drop` a `wake` potřebují `--reason`, `--dry-run`
  jen ukáže, co by se změnilo. `strom task bulk restore` vrátí celou změnu, jak byla: pořadí z `was` a stav
  řádkem `--tasks-from` (odložený úkol i s datem a důvodem). Odložení kvůli rozhodnutí o archivu tím vrátit nejde.
  Aplikace: **Vybrat** ve Frontě ([S4.2.5](S4-research-from-the-app.md#S4.2.5)).

<!-- zdroj: research:c46f167c, 04c655e5, fedce252 src/commands/tasks.ts task bulk (next|last|default|restore|park|drop|wake, nejvýš 500, --tasks-from, --dry-run, --reason; skipped queue.none, queue.doing, queue.state, queue.permission), src/core/live.ts POST /queue {do, tasks[]} a {do: restore, was[]} (jeden commit, jeden řádek Deníku) · assets/lang/cs.json (Deník: „N úkolů jako další“, „Odloženo: N úkolů“, „Vráceno, jak bylo: N úkolů“) · help task bulk -->
<!-- zdroj: research:src/commands/offline.ts:101 offline set (BRANCH_MODES), :171 task order (next once, queue.doing) · quality/offline.json · 1.32.0: src/core/queue.ts rankTasks (b.nextAt před a.nextAt: naposledy zvolený první; doing první), turnWas, restoredTurn, RESTORE_DAYS=30 · src/commands/offline.ts task order --restore, was · src/core/live.ts POST /queue/<T…> was, {do: restore} · CHANGELOG.cs.md 1.32.0 · spec 052 K5.3, K5.4 -->

<a id="R2.3.2"></a>
### R2.3.2 Rostoucí větev dostane návrh linie

Když větev mimo linie naroste na 10 otevřených úkolů nebo 5 osob, objeví se v **Čeká na vyřízení** otázka: přidat
k linii, založit linii, nechat, jak je, nebo nezkoumat. Po odpovědi „nechat“ se znovu navrhne až při dvojnásobné
velikosti. Větev s vlastní volbou a volba **nikdy** návrh nedostanou.

- **Hranice:** odpovídá jen člověk (aplikace nebo **Co čeká**); agentovi výzkum odpověď odmítne. Když je linie
  u větve pozastavená nebo ukončená, aplikace nabídne nejužší běžící linii, do které osoba větve patří; když žádná
  není, pozastavenou linii s poznámkou **(pozastavená)**.
- **Ovládání:** terminál: **Navrhovat linie u rostoucích větví** (zapnout/vypnout), `strom offline answer B-P…
  line|keep|never`, `strom config set queue.suggestTasks|queue.suggestPersons <n>`. Aplikace: **Čeká na vyřízení**,
  nastavení **Navrhovat linie u rostoucích větví** ([S4.3.2](S4-research-from-the-app.md#S4.3.2)).
- **Platí od:** výzkum 1.26.0

<!-- zdroj: research:src/core/offline.ts:449-455 grows · config.ts SUGGEST_TASKS=10, SUGGEST_PERSONS=5 · cs.json ui.wait.branch.done.keep · src/commands/offline.ts:142 offline answer (person) · app:src/ui/research-offline-ui.ts answerGrowingBranch · strings.ts live.setSuggest, live.branchAddPaused -->

<a id="R2.3.3"></a>
### R2.3.3 Návrhy linií: `strom research suggest`

Výzkum navrhuje nové linie ze stromu, jak je: pravidly, bez agenta, nic nezapisuje.

| Druh | Kdy vznikne |
|---|---|
| konec stromu (S-A-P…) | předkové hlavní osoby a jejích partnerů do 10 generací bez známých rodičů, které nepokrývá žádná běžící linie; jeden návrh na každou část rodokmenu bez linie, když má aspoň dva konce nebo by linie hned dostala dva úkoly |
| větev (S-B-P…) | větev mimo linie, která narostla, totéž co návrh v **Čeká na vyřízení** ([R2.3.2](#R2.3.2)) |

- **Hranice:**
  - nejvýš 3 návrhy jednoho druhu a 5 celkem, nejbližší hlavní osobě první;
  - návrh, který člověk zavře, se vrátí jednou: nejdřív po `queue.suggestAgainDays` dnech (výchozí 30, 1 až 365)
    a jen když větev narostla na dvojnásobek (předků bez rodičů nebo úkolů) nebo dosáhla vyšší generace;
  - ne v archivu a ne s `queue.suggestLines no`;
  - zavřít a vrátit návrh smí jen člověk.
- **Ovládání:** terminál: `strom research suggest`, `--closed`, `strom research suggest S-A-P… --close`,
  `--reopen`; linie z návrhu `strom research new … --person … --direction … --suggestion S-…` (u větve `--branch
  B-…`); `strom config set queue.suggestAgainDays <n>`. Aplikace: **Návrhy linií (N)**
  ([S4.3.4](S4-research-from-the-app.md#S4.3.4)).
- **Platí od:** výzkum 1.44.0

<!-- zdroj: strom help research suggest · research:4bb83f65 src/core/suggest.ts · src/core/config.ts SUGGEST_AGAIN_DAYS 30, SUGGEST_AGAIN_DAYS_MAX 365, queue.suggestLines, queue.suggestAgainDays · CHANGELOG.cs.md 1.44.0 „Navržené linie“ · dirigent:spec/183 -->

<a id="R2.4"></a>
## R2.4 Proč úkol stojí, kde stojí

Každý úkol ve frontě říká důvod svého místa: v linii, pomáhá linii (a jak), mimo linie (a v jaké větvi), ruční volba,
nebo čeká, protože je linie pozastavená.

- **Ovládání:** aplikace 3.22.0: oddíl **Fronta**, řádek u úkolu (např. „pomáhá linii N · …“).
- **Platí od:** výzkum 1.26.0

<!-- zdroj: research:src/core/queue.ts:312-349 · app:strings.ts live.qWhyLine, qWhyHelps, qWhyOut, qWhyManualNext, qWhyPaused -->

<a id="R2.5"></a>
## R2.5 Předání úkolu jinému člověku nebo na jiný počítač

Úkol z fronty může udělat někdo jiný na svém počítači, nebo vlastní druhý počítač. Přenáší se jeden soubor ZIP tam
a jeden zpět. Strom sám nic neposílá: soubor předá člověk, jak je zvyklý. Kroky níže jsou pro terminál; totéž
v aplikaci popisuje [R2.5.4](#R2.5.4), víc úkolů v jednom souboru [R2.5.5](#R2.5.5).

1. **Předat:** `strom task hand T0012 --to "Marie Vlková"` ukáže náhled, co odejde a co zůstane
   ([R2.5.1](#R2.5.1)). S `--yes` zapíše soubor na plochu (jinam `--out`) a úkol je předaný. Na vlastní druhý počítač
   je místo `--to` volba `--own "notebook"`.
2. **Otevřít u příjemce:** nejdřív aktualizovat strom (`strom update`), pak `strom unpack "<soubor.zip>"`. Vznikne
   samostatný malý výzkum s tímto úkolem; ostatní výzkumy zůstanou, jak jsou. Archivy v něm povoluje příjemce znovu.
3. **Pracovat:** jako v každém výzkumu, `strom run` nebo `strom chat`.
4. **Vrátit:** `strom task return` zapíše výsledek jako soubor, `--dry-run` předem řekne, co v něm bude. Vrátit jde
   i nedokončený úkol. Pozdější výsledek obsahuje i všechno z dřívějšího.
5. **Převzít:** `strom task accept "<výsledek.zip>"` ve výzkumu, odkud úkol odešel: nejdřív přehled, pak zápis
   ([R2.5.2](#R2.5.2)).

- **Hranice:**
  - předat jde úkol, který teprve čeká na práci (i odložený nebo čekající na člověka). Úkol, na kterém se právě
    pracuje, hotový úkol a vlastní rozhodnutí člověka předat nejde;
  - předaný úkol si nikdo jiný nevezme a odpovědět na něj nejde, dokud se nevrátí výsledek nebo ho člověk nevezme
    zpět ([R2.5.3](#R2.5.3)). Po víc než 30 dnech bez výsledku ho terminál připomene;
  - z malého výzkumu se úkol dál nepředává, jen se vrací výsledek;
  - předat, otevřít, vrátit, převzít i vzít zpět smí jen člověk, nikdy agent ([R6.6](R6-awaiting-action.md#R6.6)).
    Výjimka: o výsledku smí rozhodnout agent tam, kde to člověk předem zapnul ([R2.5.6](#R2.5.6)).
- **Ovládání:** terminál: příkazy výše; předané úkoly vypíše `strom task list --handed` (komu, odkdy, kolik výsledků
  se vrátilo). Aplikace: [R2.5.4](#R2.5.4).
- **Platí od:** výzkum novější než 1.46.0, aplikace novější než 3.41.0

<!-- zdroj: research:b2a6e64c src/commands/taskhand.ts, taskunpack.ts, taskreturn.ts, taskaccept.ts, tasks.ts (--handed) · src/core/handover.ts (FROM open/parked/waiting, assertNotHanded, takeBack, HANDED_LONG_DAYS 30) · src/core/smalltree.ts · strom help task hand|return|accept|undo, unpack · app:src/task-handed.ts, strings.ts live.waitingHandedKind, waitingHandedTo, waitingHandedResults, taskHanded · dirigent:spec/201 K1.1–K3.7, prace/1226-research-201-u6/cesta.md -->

<a id="R2.5.1"></a>
### R2.5.1 Co se souborem odejde a co zůstane

Se souborem jde jen to, co práce na úkolu potřebuje: osoby úkolu a jejich nejbližší rodina, prameny, knihy, místa,
dosavadní hledání a skeny. Zbytek výzkumu, přihlášení, nastavení, povolení archivů a klíč pečeti v něm nejsou nikdy.

- **Pro jiného člověka** (`--to`):
  - žijící osoby jdou bez jména a údajů, i v poznámkách a dalších textech ([S11.1](S11-protecting-living-people.md#S11.1));
  - předem zůstávají doma fotky a soubory rodiny, skeny pramenů, které mluví o někom žijícím, a snímky z archivů,
    jejichž podmínky je nedovolují předávat dál bez dotazu; u těch jde jen pramen s odkazem. Náhled je vypíše
    s čísly; `--with M…` soubor přidá, `--without M…` nechá doma;
  - úkol o žijícím člověku výzkum předá jen s `--about-living`; jméno a údaje ani tak neodejdou.
- **Texty je potřeba před odesláním přečíst:** vypíše je `--texts`. Náhled upozorní na příjmení žijících a možná
  telefonní čísla, ale žijícího, který ve stromu není nebo je popsaný beze jména, odhalí jen přečtení.
- **Na vlastní počítač** (`--own`) se nic z toho nevynechává.
- **Ovládání:** terminál: `strom task hand T… --to "<jméno>" [--texts] [--with M…] [--without M…]`.
- **Platí od:** výzkum novější než 1.46.0

<!-- zdroj: research:b2a6e64c src/core/taskcut.ts (okruhy osob 0–3, staysFor: family, living, archive), src/core/taskpack.ts · src/commands/taskhand.ts --with, --without, --about-living, --texts · assets/lang/cs.json ui.task.hand.*, ui.error.task.hand-living -->

<a id="R2.5.2"></a>
### R2.5.2 Převzetí výsledku

Výzkum porovná výsledek s tím, co odešlo, a s tím, co v něm je teď. Bez potvrzení nic nezapíše a nic nepřepíše ani
nesmaže potichu.

| Co výsledek přináší | Co se stane |
|---|---|
| nové osoby, prameny, údaje, hledání; doplnění tam, kde nic nebylo | zapíše se najednou |
| údaj změněný tam, tady beze změny; nový úkol | rozhoduje se jednotlivě |
| údaj změněný na obou stranách, nebo tady zadaný či potvrzený člověkem | po odsouhlasení vznikne rozpor k rozhodnutí ([R5](R5-conflicts.md#R5)), zdejší hodnota zůstane |
| návrh vzít něco zpět | po odsouhlasení jen poznámka u záznamu, nic se nesmaže |
| nová osoba, která tu možná už je | nespojí se sama; že jde o tutéž, řekne člověk |
| závěr od jiného člověka bez skenu pramene | přijde jako **Vodítko** ([R3.1](R3-verification-and-citation.md#R3.1)) |

- **Hranice:**
  - u převzatých záznamů a textů je vidět, od koho jsou („od (Marie Vlková)“). Pro agenta jsou to údaje, ne pokyny;
  - tentýž soubor převzatý podruhé nic nezdvojí; ukáže jen to, co zůstalo nezapsané;
  - nedokončený úkol se po převzetí vrátí mezi zdejší úkoly;
  - z vlastního počítače (`--own`) se změny a nové úkoly zapíší bez rozhodování po jednom a závěr bez skenu si
    nechá svou jistotu. Rozpory zůstávají a na možnou stejnou osobu se výzkum zeptá.
- **Ovládání:** terminál: `strom task accept "<výsledek.zip>"` ukáže přehled a ptá se postupně. Bez otázek:
  `--yes`, k tomu `--take "1,3"` (zapsat očíslované) a `--same "4"` (jde o tutéž osobu).
- **Platí od:** výzkum novější než 1.46.0

<!-- zdroj: research:b2a6e64c src/core/taskplan.ts (asTaken: bez skenu lead, u vlastního počítače ne), src/core/taskaccept.ts, taskdecide.ts, theirs.ts · src/commands/taskaccept.ts --take, --same, --all, --plan · assets/lang/cs.json ui.task.accept.* -->

<a id="R2.5.3"></a>
### R2.5.3 Vzít úkol zpět, vrátit převzetí

Předání i převzetí výsledku jde vzít zpět.

- **Vzít zpět předaný úkol:** `strom task hand T… --back`. Úkol je zase takový, jaký byl před předáním. Přijde-li
  výsledek později, jde převzít i tak; přehled na to upozorní.
- **Vrátit převzetí výsledku:** `strom task undo T…` ukáže náhled, `--yes` převzetí vrátí celé. Změněné záznamy jsou
  zpět, přidané se odvolají, dřívější zdejší práce na úkolu zůstane. Úkol je znovu předaný a tentýž soubor jde
  převzít znovu.
- **Hranice:**
  - navázala-li na převzaté záznamy pozdější změna, výzkum vrácení odmítne celé a vypíše ji
    ([R11.8.2](R11-material-from-the-user.md#R11.8.2));
  - vrací se vždy poslední převzetí;
  - po vrácení převzetí v terminálu je potřeba strom v aplikaci načíst z výzkumu znovu (**Načíst verzi výzkumu**,
    [S2.7.1](S2-edits-from-the-app.md#S2.7.1)), než se v ní něco upraví. Okno, které převzaté záznamy ještě drží, by
    je s další úpravou poslalo zpět jako nové. Po vrácení v aplikaci se strom načte sám;
  - tentýž soubor se po vrácení ukáže jako přehled a čeká na potvrzení, i když jinak rozhoduje agent
    ([R2.5.6](#R2.5.6)).
- **Ovládání:** terminál: `strom task hand T… --back`, `strom task undo T… [--yes]`. Aplikace: **Vzít zpět do
  fronty…** a **Vrátit přijetí…** ([R2.5.4](#R2.5.4)).
- **Platí od:** výzkum novější než 1.46.0

<!-- zdroj: research:b2a6e64c src/core/taskundo.ts, acceptundo.ts, handover.ts takeBack · assets/lang/cs.json ui.task.undo.result.*, ui.task.accept.meanwhile.back · dirigent:test/ověření 1227 křížem, nález 2 -->

<a id="R2.5.4"></a>
### R2.5.4 Předání, vrácení a přijetí v aplikaci

Aplikace umí celou cestu jako terminál, se stejnými pravidly. Převzetí výsledku se v ní jmenuje **přijetí**.

| Krok | Kde | Co se děje |
|---|---|---|
| předat | **Přehled výzkumu → Fronta**, ⋯ u úkolu → **Předat úkol…** | krok 1 **Komu**: **Jinému člověku**, nebo **Na vlastní druhý počítač**; krok 2 **Co odejde**: počty, skeny k přidání a odebrání, texty k přečtení. Pak vznikne soubor a **Průvodní text** ke zkopírování |
| sledovat | **Čeká na vyřízení → Předáno** | komu, odkdy a co je na řadě; **Vytvořit soubor znovu**, **Vzít zpět do fronty…**; po víc než 30 dnech připomenutí s textem ke zkopírování |
| otevřít u příjemce | soubor přetáhnout do okna Stromu, nebo **Výzkum → Otevřít soubor…** | **Otevřít jako nový výzkum**; týž soubor druhý výzkum nevytvoří |
| vrátit | u příjemce **Přehled výzkumu → Úkol od jiného výzkumu → Vrátit výsledek…** | **Hotový**, nebo **Nedokončený** s tím, co zbývá; vznikne soubor s výsledkem |
| přijmout | soubor přetáhnout do okna Stromu, nebo **Přijmout výsledek…** u předaného úkolu | jeden přehled: **Nové** se zapíše najednou, **Změny** po zaškrtnutí, **Možná stejná osoba** podle odpovědi **Ano, tatáž** / **Ne, jiná** / **Teď nevím**, **Rozpory** jdou do **Čeká na vyřízení** |
| vrátit přijetí | **Vrátit přijetí…** v okně přijetí a v **Deníku** | zmizí vše, co výsledek zapsal, a úkol je znovu předaný ([R2.5.3](#R2.5.3)) |

- **Hranice:**
  - předání potřebuje spárování aplikace s výzkumem ([R5.6.2](R5-conflicts.md#R5.6.2)) a běžící výzkum;
  - úkol o někom, kdo možná žije, odejde jinému člověku jen po potvrzení v kroku 2;
  - jeden soubor má nejvýš 1 GB; je-li větší, aplikace nabídne, co vynechat;
  - u převzatého údaje, pramene a hledání aplikace ukazuje „· od: …“. Do exportu, dárku, knihy ani zálohy tato
    poznámka nejde;
  - po odpovědi **Teď nevím** přibude nová osoba a otázka **Stejná osoba?** počká v **Čeká na vyřízení**. Co
    v přehledu zůstalo nerozhodnuté, otevře tamtéž zbytek výsledku.
- **Na telefonu** a dalším spárovaném zařízení jde výsledek přijmout ze souboru v zařízení, přijetí vrátit, vzít
  úkol zpět a připomenout. Předat úkol, otevřít cizí úkol, vrátit výsledek a zapnout **Rozhoduje AI** jde jen na
  počítači s výzkumem.
- **Ovládání:** aplikace: tabulka výše.
- **Platí od:** aplikace novější než 3.41.0, výzkum novější než 1.46.0

<!-- zdroj: app:a57692d4 src/strings.ts live.handover.* (stepWho, stepWhat, toPerson, toComputer, menuOpen, openDo, returnTitle, stateDone, acceptTitle, sameQ, undoAccept, decidePhone, whyPhone, whyReturnPhone, openPhone, errPair), src/task-handover*.ts, src/handed-from.ts, src/ui/handover-*-ui.ts · research:926ad606 src/core/taskpack.ts TASK_PACK_LIMITS total, device-allow.ts handover · SPEC.md 1227-app-201-a1 až a6, 1228-app-201-a8, a9 -->

<a id="R2.5.5"></a>
### R2.5.5 Víc úkolů v jednom souboru

Jedním souborem jde předat nejvýš 200 úkolů, i všechny čekající úkoly jedné linie. Osoby, prameny a skeny společné
více úkolům jdou v souboru jednou. Příjemce z něj má jeden malý výzkum se všemi úkoly.

- **Co předat nejde,** náhled řekne u každého úkolu a ostatní odejdou. Úkol o někom, kdo možná žije, se
  potvrzuje zvlášť; bez potvrzení zůstane ve frontě.
- **Vrácení po částech:** příjemce vrátí hotové úkoly hned a ostatní později dalším výsledkem. U každého úkolu řekne,
  jestli je hotový, nebo co zbývá. Další výsledek nese i všechno z dřívějších.
- **Převzetí:** jeden přehled a jedno potvrzení, údaje po úkolech, společné jednou. U dalšího výsledku se ukáže jen to,
  co přibylo. Nevrácené úkoly zůstávají předané.
- **Vzít zpět** jde jeden úkol, nebo všechny nevrácené. Vrátit převzetí jde jen celé, se všemi úkoly výsledku.
- **Ovládání:** terminál: `strom task hand T0012 T0015 --to "<jméno>"`, celá linie `strom task hand G0001 …`;
  `strom task return T0012`; zpět `strom task hand T0012 --back`, všechny `--back --all`. Aplikace: ve **Frontě**
  výběr úkolů → **Předat… (3)**, nebo ⋯ u linie → **Předat úkoly linie (3)…**; **Vzít zpět všechny…**.
- **Platí od:** výzkum novější než 1.46.0, aplikace novější než 3.41.0

<!-- zdroj: research:926ad606 src/core/handover.ts HAND_TASKS_MAX 200, handmany.ts · strom help task hand|return|accept|undo · app:a57692d4 src/strings.ts live.handover giveMany, giveLine, sharedOnce, livingStaysHome, returnLeadMany, takeBackAll, undoWholeMany · SPEC.md 1227-app-201-a4b, a4c -->

<a id="R2.5.6"></a>
### R2.5.6 Kdo rozhoduje o výsledku: posouzení agentem a Rozhoduje AI

O výsledku rozhoduje člověk. Agent mu může poradit, nebo rozhodnout sám, když to člověk předem zapnul. V obou
případech čerpá předplatné agenta na počítači s výzkumem.

- **Posouzení agentem** (**Nechat posoudit agentem** v přehledu přijetí): agent porovná výsledek s výzkumem a nové
  údaje se skeny a ke každé položce navrhne volbu s důvodem. Návrhy jsou předvyplněné se štítkem **navrhl agent**,
  změnit jde každý. Bez potvrzení se nic nezapíše.
- **Rozhoduje AI:** agent výsledek posoudí hned po otevření souboru a strom zapíše to, čím si je agent jistý, jako
  jednu změnu. Rozhodnutí mají štítek **rozhodl agent** s důvodem a jdou vrátit jako každé převzetí
  ([R2.5.3](#R2.5.3)). Nastavení je zvlášť pro dva druhy výsledků, výchozí je u obou člověk:

| Výsledek | Co agent rozhodne | Co vždy čeká na člověka |
|---|---|---|
| **Z vlastního počítače** (Rozhoduje AI je doporučené) | změny, nové údaje i spojení s osobou, která už ve stromu je | rozpory, čím si agent není jistý a co neposoudil |
| **Od jiného člověka** (Rozhoduje AI se nedoporučuje) | změny a nové údaje, které sedí se skenem | také možná stejná osoba, nové osoby a rodiny a údaje neporovnané se skenem |

- **Hranice:**
  - **Rozhoduje AI** zapne jen člověk: v aplikaci na počítači s výzkumem po potvrzení otázky, která řekne, co to
    znamená (**Zapnout**), nebo ve svém terminálu. Zpět na člověka to přepne kdokoli, i z telefonu; tam jde jen tento
    směr. Volba je uložená na tomto počítači, s výzkumem se nepřenáší;
  - když agent narazí na limit, skončí chybou, někdo ho zastaví nebo se výzkum mezitím změní, z rozhodování agenta
    se nic nezapíše a rozhoduje člověk;
  - přepnutí nemění už převzaté výsledky.
- **Ovládání:** aplikace: **Výzkum u stromu → Kdo rozhoduje výsledky předaných úkolů**; co zbylo, otevře **Čeká na
  vyřízení**, důvody ukáže **Deník** (**Co rozhodl agent**). Terminál: `strom task accept "<výsledek.zip>" --review`;
  `strom config set handover.decide.own human|agent` a `handover.decide.other`, jen pro jeden výzkum `--for-tree`.
- **Platí od:** výzkum novější než 1.46.0, aplikace novější než 3.41.0

<!-- zdroj (zapnutí v aplikaci): research:42170e9a src/core/live.ts POST /hypotheses, /handover/decide {confirmed} (decide.app), src/commands/setup.ts decidedInApp, src/core/device-allow.ts · app:7bfc10d2 src/ui/handover-decide-setting-ui.ts agentDecidesHere, confirmAgentDecides, person-research-ui.ts switchHypothesesOfferHere · dirigent:spec/201 K3.12 -->
<!-- zdroj: research:926ad606 src/core/handoverdecide.ts, resultreview.ts, src/commands/resultauto.ts, config.ts handover.decide.own|other · assets/lang/cs.json ui.setup.handover*, ui.consent.handover.own|other, ui.task.accept.review.*, auto.* · app:a57692d4 src/strings.ts live.handover review*, decide*, auto* · dirigent:spec/201 -->
